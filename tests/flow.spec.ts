import assert from 'node:assert/strict'
import { test } from 'node:test'
import { inventedTokens, maskKeys, passReason } from '../lib/filter.ts'
import { NEW_SESSION, parseReply, refine } from '../lib/flow.ts'
import type { Call, Host, Session } from '../lib/flow.ts'
import { loadPacks } from '../lib/packs.ts'
import { ROOT, reader } from '../tools/node.ts'

const { packs } = await loadPacks(reader, `${ROOT}/packs`)
const RUN = 'character should be able to run'
const SORT = { action: 'refine', fit: 'sure', domains: ['game-dev/web'], project: '' }
const DRAFT = {
  action: 'refine', switch_to: '', goal: 'Add a run state.', sections: [{ title: 'Movement', points: ['Define every transition.'] }],
  decisions: [{ id: 'run-input', header: 'Run input', question: 'How to run?', options: [{ label: 'Hold a key', effect: 'Run while held.' }, { label: 'Toggle', effect: 'Press to switch.' }] }],
  facts: [], assumptions: ['A walk exists.'], out_of_scope: ['dash'], done_when: ['No pop.'], project: '',
}

/** A host that replays `replies` and `answers`, and records what was asked. */
function fake(replies: unknown[], answers: (string | Error)[] = [], extra: Partial<Host> = {}) {
  const calls: Call[] = []
  const asked: { question: string; options: string[] }[] = []
  const saved: Record<string, unknown> = {}
  const host: Host = {
    async complete(call) {
      calls.push(call)
      const reply = replies.shift()
      if (reply instanceof Error) throw reply
      return reply
    },
    async ask(question, options) {
      asked.push({ question, options })
      const answer = answers.shift()
      if (answer === undefined || answer instanceof Error) throw answer ?? new Error('dismissed')
      return answer
    },
    progress() {},
    recent: async () => [],
    factsFor: async () => ({}),
    async saveFacts(project, facts) { saved[project] = facts },
    ...extra,
  }
  return { host, calls, asked, saved }
}
const inGame: Session = { ...NEW_SESSION, domain: 'game-dev' }

test('the free filter lets replies and commands through, and stops short requests', () => {
  for (const one of ['yes', 'continue', '1', 'do it', 'ok go ahead', 'Do all this', 'b', '/plan', '!ls', '', 'https://a.b/c', 'yes, go ahead please!']) assert.ok(passReason(one), one)
  for (const one of ['add double jump', 'make enemies smarter', 'add coins', RUN, 'yes add coins']) assert.equal(passReason(one), null, one)
  assert.equal(passReason('word '.repeat(301)), 'long')
})

test('filtered prompts cost nothing', async () => {
  for (const [text, session] of [['yes', NEW_SESSION], [RUN, { ...NEW_SESSION, isQuiet: true }]] as const) {
    const { host, calls, asked } = fake([])
    const out = await refine(text, packs, session, host)
    assert.deepEqual([out.text, out.isRefined, calls.length, asked.length], [text, false, 0, 0])
  }
})

test('raw: sends one prompt untouched', async () => {
  const { host, calls } = fake([])
  assert.equal((await refine('raw: add coins', packs, NEW_SESSION, host)).text, 'add coins')
  assert.equal(calls.length, 0)
})

test('first refine: confirms the domain, asks, then sends the brief', async () => {
  const { host, calls, asked } = fake([SORT, DRAFT], ['Yes', 'Hold a key (recommended)'])
  const out = await refine(RUN, packs, NEW_SESSION, host)
  assert.equal(out.isRefined, true)
  assert.deepEqual(calls.map(call => call.model), ['haiku', 'sonnet'])
  assert.equal(asked[0].question, 'Refine this as Game development > Web game?')
  assert.deepEqual(asked[0].options, ['Yes', 'Game development, not web game', 'Another area', 'No, send as typed'])
  for (const part of [RUN, 'Add a run state.', '- Run input: Hold a key. Run while held.', '- A walk exists.', '**Out of scope:** dash.', '- No pop.', "don't ask about them again"]) assert.ok(out.text.includes(part), part)
  assert.ok(out.text.includes('Check any existing code first'))
  assert.equal(out.session.domain, 'game-dev/web')
  assert.equal(out.session.last?.original, RUN)
})

test('once confirmed, one call and no domain question', async () => {
  const { host, calls, asked } = fake([{ ...DRAFT, decisions: [] }])
  const out = await refine('add coins', packs, inGame, host)
  assert.deepEqual([out.isRefined, calls.length, asked.length], [true, 1, 0])
  assert.doesNotMatch(out.text, /Decided by me/)
})

test('"no" sends the original and stays quiet; the next prompt asks nothing', async () => {
  const first = await refine(RUN, packs, NEW_SESSION, fake([SORT], ['No, send as typed']).host)
  assert.deepEqual([first.text, first.session.isQuiet], [RUN, true])
  const { host, calls } = fake([])
  await refine('add coins', packs, first.session, host)
  assert.equal(calls.length, 0)
})

test('Esc sends the original without going quiet', async () => {
  const out = await refine(RUN, packs, NEW_SESSION, fake([SORT, DRAFT], ['Yes', new Error('esc')]).host)
  assert.deepEqual([out.text, out.isRefined, out.session.isQuiet], [RUN, false, false])
})

test('the parent, another area and a typed name can all be chosen', async () => {
  const plain = { ...DRAFT, decisions: [] }
  for (const [answers, id] of [
    [['Game development, not web game'], 'game-dev'],
    [['Another area', 'Software development'], 'software-dev'],
    [['Another area', 'web apps'], 'software-dev/web-apps'],
    [['software'], 'software-dev'],
  ] as const) {
    const out = await refine(RUN, packs, NEW_SESSION, fake([SORT, plain], [...answers]).host)
    assert.equal(out.session.domain, id, answers.join())
  }
  const none = await refine(RUN, packs, NEW_SESSION, fake([SORT], ['cooking']).host)
  assert.equal(none.text, RUN)
  assert.match(none.note!, /\/lens new cooking/)
})

test('two likely domains, and none it can tell, are asked differently', async () => {
  const both = fake([{ ...SORT, fit: 'between', domains: ['game-dev', 'software-dev'] }])
  await refine('add a leaderboard', packs, NEW_SESSION, both.host)
  assert.deepEqual(both.asked[0].options, ['Game development', 'Software development', 'Another area', 'No, send as typed'])
  const unsure = fake([{ ...SORT, fit: 'unclear', domains: [] }])
  await refine('make it faster', packs, NEW_SESSION, unsure.host)
  assert.match(unsure.asked[0].question, /can't tell which area/)
})

test('outside every domain it says nothing', async () => {
  const { host, asked } = fake([{ ...SORT, fit: 'none', domains: [] }])
  assert.equal((await refine('make my cv two pages', packs, NEW_SESSION, host)).text, 'make my cv two pages')
  assert.equal(asked.length, 0)
})

test('it asks before switching domain', async () => {
  const change = { ...DRAFT, action: 'switch', switch_to: 'software-dev', sections: [] }
  const yes = await refine('add login to the api', packs, inGame, fake([change, { ...DRAFT, decisions: [] }], ['Yes, switch']).host)
  assert.deepEqual([yes.session.domain, yes.isRefined], ['software-dev', true])
  const no = await refine('add login to the api', packs, inGame, fake([change], ['Send this one as typed']).host)
  assert.deepEqual([no.session.domain, no.isRefined], ['game-dev', false])
})

test('every failure sends the original', async () => {
  for (const replies of [[new Error('529')], [SORT, new Error('timeout')], ['not json'], [SORT, null], [SORT, { action: 'refine' }]]) {
    const out = await refine(RUN, packs, NEW_SESSION, fake(replies, ['Yes']).host)
    assert.deepEqual([out.text, out.isRefined], [RUN, false], JSON.stringify(replies))
  }
})

test('paths, links, keys and flags reach Claude exactly; keys are hidden from the extra calls', async () => {
  const text = 'add coins to C:\\Users\\me\\My-Game\\src using https://a.dev/x?y=1 key iDPkU1UsYfr4MKZ5abc "keep THIS" /plan ultrathink'
  const { host, calls } = fake([{ ...DRAFT, decisions: [] }])
  const out = await refine(text, packs, inGame, host)
  assert.ok(out.text.includes(text))
  assert.ok(!calls[0].prompt.includes('iDPkU1UsYfr4MKZ5abc'))
  assert.ok(calls[0].prompt.includes('C:\\Users\\me\\My-Game\\src') && calls[0].prompt.includes('https://a.dev/x?y=1'))
  assert.equal(maskKeys('60-frames'), '60-frames')
})

test('made-up links and paths are dropped from the brief', async () => {
  const sections = [{ title: 'S', points: ['Real point at 60-frames-per-second-cap.', 'See https://fake.example/doc.', 'Edit C:\\made\\up.ts'] }]
  const out = await refine('add coins', packs, inGame, fake([{ ...DRAFT, decisions: [], sections }]).host)
  assert.ok(out.text.includes('Real point') && !/fake\.example|made/.test(out.text))
  assert.deepEqual(inventedTokens('see https://a.b/c.', 'https://a.b/c'), [])
})

test('project facts are saved, reused and not asked twice', async () => {
  const engine = { id: 'engine', header: 'Engine', question: 'Built with?', options: [{ label: 'Godot', effect: 'Use Godot.' }, { label: 'Unity', effect: 'Use Unity.' }] }
  const one = fake([{ ...DRAFT, project: 'Sky Hopper', decisions: [engine] }], ['Unity'])
  const first = await refine('add coins to sky hopper', packs, inGame, one.host)
  assert.deepEqual(one.saved, { 'sky hopper': { engine: 'Unity' } })
  const two = fake([{ ...DRAFT, decisions: [engine] }])
  const next = await refine('add a boss', packs, first.session, two.host)
  assert.equal(two.asked.length, 0)
  assert.match(two.calls[0].prompt, /engine: Unity/)
  assert.match(next.text, /Known about this project:\*\* engine: Unity/)
  const later = fake([{ ...DRAFT, project: 'sky hopper', decisions: [engine] }], [], { factsFor: async () => ({ engine: 'Unity' }) })
  await refine('sky hopper needs a boss', packs, inGame, later.host)
  assert.equal(later.asked.length, 0)
})

test('a project the person never named is ignored', async () => {
  const { host, saved } = fake([{ ...DRAFT, project: 'Imaginary', decisions: [] }])
  assert.equal((await refine('add coins', packs, inGame, host)).session.project, '')
  assert.deepEqual(saved, {})
})

test('a typed answer is used word for word, and never more than four questions', async () => {
  const many = Array.from({ length: 6 }, (_, i) => ({ ...DRAFT.decisions[0], id: `d${i}`, header: `D${i}` }))
  const { host, asked } = fake([{ ...DRAFT, decisions: many }], ['only in combat', 'Toggle', 'Toggle', 'Toggle', 'Toggle'])
  const out = await refine(RUN, packs, inGame, host)
  assert.equal(asked.length, 4)
  assert.ok(out.text.includes('- D0: only in combat.'))
})

test('a long label is cut at a word', async () => {
  const headers: string[] = []
  const { host } = fake([{ ...DRAFT, decisions: [{ ...DRAFT.decisions[0], header: 'While running' }] }], [], { ask: async (_q, options, header) => (headers.push(header), options[0]) })
  await refine(RUN, packs, inGame, host)
  assert.deepEqual(headers, ['While'])
})

test('a reply is read with or without a code fence', () => {
  assert.deepEqual(parseReply('```json\n{"a":1}\n```'), { a: 1 })
  assert.throws(() => parseReply('sorry'))
})

test('questions off: the recommended answers become assumptions, and nothing is remembered', async () => {
  const { host, asked, saved } = fake([SORT, DRAFT], [], { isAsking: false })
  const out = await refine(RUN, packs, NEW_SESSION, host)
  assert.equal(asked.length, 0)
  assert.match(out.text, /Assumed, correct if wrong\*\*\n- Run input: Hold a key\. Run while held\./)
  assert.doesNotMatch(out.text, /Decided by me/)
  assert.deepEqual([out.session.settled, saved], [[], {}])
})

test('a brief that comes back is not refined again', async () => {
  const { host } = fake([SORT, DRAFT], ['Yes', 'Hold a key (recommended)'])
  const brief = (await refine(RUN, packs, NEW_SESSION, host)).text
  const again = fake([])
  assert.equal((await refine(brief, packs, inGame, again.host)).text, brief)
  assert.equal(again.calls.length, 0)
})
