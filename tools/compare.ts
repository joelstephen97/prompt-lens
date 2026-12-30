// node tools/compare.ts [first|fresh|lost] [part/parts]: the same crude line built with and
// without Prompt Lens, judged blind, in both orders.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { NEW_SESSION, refine } from '../lib/flow.ts'
import { loadPacks } from '../lib/packs.ts'
import { complete, pool } from './live.ts'
import { ROOT, reader } from './node.ts'

const SETS: Record<string, string[]> = {
  first: ['character should be able to run', 'add double jump', 'make enemies smarter', 'add coins', 'add shooting', 'camera should follow the player', 'add a dash', 'add a health bar', 'enemies keep coming in waves', 'make hitting the enemy feel good'],
  fresh: ['add a boss', 'add stamina', 'player can pick up a key and open a door', 'enemy should shoot back', 'add score and game over', 'add moving platforms', 'jump feels floaty make it better', 'add a pause menu', 'add checkpoints', 'make it work on phones'],
  lost: ['add double jump', 'add coins', 'make hitting the enemy feel good'],
}
const [set = 'first', part = '1/1'] = process.argv.slice(2)
const LINES = SETS[set]
const [mine, parts] = part.split('/').map(Number)
const { packs } = await loadPacks(reader, `${ROOT}/packs`)
const base = await readFile(`${ROOT}/eval/base.js`, 'utf8')
const CODE = { type: 'object', properties: { code: { type: 'string' } }, required: ['code'], additionalProperties: false }
const VERDICT = { type: 'object', properties: { reason: { type: 'string' }, better: { type: 'string', enum: ['A', 'B', 'same'] } }, required: ['reason', 'better'], additionalProperties: false }

const build = async (request: string) =>
  ((await complete({ model: 'sonnet', system: 'You are a coding assistant. Return the complete updated game.js in "code".', prompt: `<game.js>\n${base}\n</game.js>\n\n${request}`, schema: CODE, maxTokens: 16000, timeoutMs: 170000 })) as { code: string }).code
// `wishes` are the answers the person gave: what they want beyond the line.
const judge = async (line: string, wishes: string, a: string, b: string) =>
  (await complete({
    model: 'sonnet',
    system: 'You review two versions of a small browser game, both changed from the same original for the same request. Pick the one a player and the game\'s owner would be happier with. Trace the code: does it work, does it handle the awkward cases, does it do what was asked without unwanted extras? Do not reward length, comments or style. Say "same" if there is no real difference.',
    prompt: `Request: ${line}${wishes ? `\nWhat the person said when asked:\n${wishes}` : ''}\n\n<A>\n${a}\n</A>\n\n<B>\n${b}\n</B>`, schema: VERDICT, maxTokens: 1500, timeoutMs: 90000,
  })) as { reason: string; better: 'A' | 'B' | 'same' }

const results = await pool(LINES.filter((_, i) => i % parts === mine - 1), 5, async line => {
  try {
    const out = await refine(line, packs, { ...NEW_SESSION, domain: 'game-dev/web', facts: { engine: 'Plain canvas', dimension: '2D', view: 'Side view' } }, {
      complete, ask: async (_, options) => options[0], progress() {}, recent: async () => [], factsFor: async () => ({}), saveFacts: async () => {},
    })
    if (!out.isRefined) throw new Error(out.why)
    const [plain, lens] = await Promise.all([build(line), build(out.text)])
    const wishes = /\*\*Decided by me\*\*\n((?:- .*\n?)+)/.exec(out.text)?.[1].trim() ?? ''
    const verdicts = await Promise.all([judge(line, '', plain, lens), judge(line, '', lens, plain), judge(line, wishes, plain, lens), judge(line, wishes, lens, plain)])
    const votes = verdicts.map(({ better }, i) => (better === 'same' ? 'same' : (better === 'B') === (i % 2 === 0) ? 'lens' : 'plain'))
    console.log(`${line}: line alone ${votes.slice(0, 2).join('/')}, with their answers ${votes.slice(2).join('/')}  (${plain.length} and ${lens.length} characters)`)
    return { line, votes, reasons: verdicts.map(each => each.reason), brief: out.text, plain, lens }
  } catch (error) {
    console.log(`${line}: failed, ${error}`)
    return { line, votes: [], error: String(error) }
  }
})
await mkdir(`${ROOT}/eval/out`, { recursive: true })
await writeFile(`${ROOT}/eval/out/compare-${set}-${mine}.json`, JSON.stringify(results, null, 2))
