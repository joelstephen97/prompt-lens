// Runs under `claude plugin test .`: the real engine around the mod, with the
// model, the dialog and the files answered here.
import { expect, mock, test } from 'claude-code/testing'

const PACK: Record<string, string> = {
  'pack.yaml': 'name: Tiny games\ndescription: d\nexpert: an expert\nsignals: [t]\n',
  'topics/one.yaml': 'title: One\ntopics:\n  - topic: a\n    you_might_say: [x]\n    experts_say: [y]\n    must_cover: [z]\n',
}
const SORT = { action: 'refine', fit: 'sure', starts: 'new', domains: ['tiny'], project: '' }
const QUICK = 'Quick: small, with the usual mistakes avoided'
const SOLID = 'Solid: cover what an expert would insist on'
const DRAFT = { points: ['Define every transition.'], decisions: [], facts: [], assumptions: [] }
const CLASH = { rule: 'No timer.', why: 'w', breaks: true }

function engine(on: any, { answer = SOLID, surfaces = ['terminal'] as string[], isFilled = true, isOpen = false, root = '/work/tidewell', cwd = root } = {}) {
  const clock = mock.clock(on)
  const seen = { models: [] as string[], asked: [] as string[], status: [] as (string | undefined)[], filled: [] as string[], prompts: [] as string[], reads: 0, box: '', clock }
  mock.store(on)
  on('command.register', () => ({ value: { command: 'lens' } }))
  on('env.get', (_: any, e: any) => ({ value: e.name === 'HOME' ? '/home/me' : undefined }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  on('session.surfaces', () => ({ value: surfaces }))
  on('session.messages', () => { seen.reads += 1; return { value: [] } })
  on('prompt.fill', (_: any, e: any) => { if (isFilled) { seen.filled.push(e.text); seen.box = e.text } return { isFilled } })
  on('prompt.read', () => ({ value: { text: seen.box, cursor: 0 } }))
  on('ui.status', (_: any, e: any) => { seen.status.push(e.text); return { value: undefined } })
  on('ui.toast', () => ({ value: undefined }))
  on('ui.log', () => ({ value: undefined }))
  on('session.root', () => ({ value: root }))
  on('session.cwd', () => ({ value: cwd }))
  on('session.turns', () => ({ value: 0 }))
  on('fs.exists', () => ({ value: false }))
  on('fs.list', (_: any, e: any) => {
    const dir = (name: string) => ({ name, kind: 'dir', size: 0, mtimeMs: 0, isLink: false })
    const file = (name: string) => ({ ...dir(name), kind: 'file' })
    const path = e.path.replace(/\\/g, '/')
    if (path.endsWith('/work/tidewell')) return { value: isOpen ? [file('README.md'), file('.env'), dir('.git')] : [] }
    if (path === '/home/me') return { value: [file('README.md')] }
    if (path.endsWith('/packs')) return { value: [dir('tiny')] }
    if (path.endsWith('/tiny')) return { value: [file('pack.yaml'), dir('topics')] }
    return { value: [file('one.yaml')] }
  })
  on('fs.read', (_: any, e: any) => ({ value: e.path.endsWith('README.md') ? '# Tidewell\nA water puzzle.\n\n- No timer.' : PACK[e.path.replace(/\\/g, '/').split('/tiny/')[1]] }))
  on('model.complete', (_: any, e: any) => {
    seen.models.push(e.model)
    seen.prompts.push(JSON.stringify(e))
    const text = JSON.stringify(isOpen ? CLASH : e.model === 'haiku' ? SORT : DRAFT)
    return { value: { isAnswered: true, text, usage: { input_tokens: 1, output_tokens: 1, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } } }
  })
  on('tool.call', { tool: 'AskUserQuestion' }, (_: any, e: any) => {
    const { question } = e.questions[0]
    seen.asked.push(question)
    return { result: { questions: e.questions, answers: { [question]: answer } } }
  })
  on('prompt.submit', (_: any, e: any) => ({ text: e.text }))
  return seen
}
const typed = (text: string, kind = 'composer', more = {}) => ({ text, wait: false, origin: { kind }, ...more }) as any

test('a typed line gets a brief, after one question', async ($, on) => {
  const seen = engine(on)
  const first: any = await $.prompt.submit(typed('character should be able to run'))
  expect(first.text).toContain('**Original request:** character should be able to run')
  expect(first.text).toContain('Define every transition.')
  expect(seen.asked).toEqual(['Tiny games: how far should this go? To change the area, type its name.'])
  expect(seen.models).toEqual(['haiku', 'sonnet'])
  expect(seen.status.at(-1)).toBe('Tiny games')
})

test('quick adds a few sentences, and stats count the question', async ($, on) => {
  engine(on, { answer: QUICK })
  expect(((await $.prompt.submit(typed('add a boss fight'))) as any).text).toContain('Work as an expert.')
  expect(await run($, 'stats')).toContain('Questions: 1 asked, 1 answered, 0 closed with Esc.')
})

test('"as typed" means quiet for the session, and /lens on undoes it', async ($, on) => {
  const seen = engine(on, { answer: 'As typed' })
  const text = 'character should be able to run'
  expect(((await $.prompt.submit(typed(text))) as any).text).toBe(text)
  await $.prompt.submit(typed(text))
  expect(seen.models).toEqual(['haiku', 'sonnet'])
  await $.command.run({ command: 'lens', args: 'on', origin: { kind: 'composer' } } as any)
  await $.prompt.submit(typed(text))
  expect(seen.models.length).toBe(4)
})

test('it checks the rules of the project that Claude moved into', async ($, on) => {
  const seen = engine(on, { isOpen: true, root: '/home/me', cwd: '/work/tidewell' })
  expect(((await $.prompt.submit(typed('add a timer'))) as any).text).toContain('"No timer"')
  expect(seen.models).toEqual(['haiku'])
})

test('only prompts a person typed are touched', async ($, on) => {
  const seen = engine(on, { surfaces: [] })
  for (const kind of ['task-notification', 'scheduled-trigger', 'peer', 'sdk', 'auto-continuation', 'unclassified']) {
    expect(((await $.prompt.submit(typed('add a boss fight', kind))) as any).text).toBe('add a boss fight')
  }
  await $.prompt.submit(typed('add a boss fight', 'composer', { turnId: 't1' }))
  expect(seen.models).toEqual([])
})

test('desktop and VS Code prompts are refined too', async ($, on) => {
  const seen = engine(on, { surfaces: ['desktop'] })
  expect(((await $.prompt.submit(typed('add a boss fight', 'sdk'))) as any).text).toContain('Original request')
  expect(seen.models.length).toBe(2)
})

test('/lens off, status, domain, last and forget', async ($, on) => {
  const seen = engine(on)
  const run = async (args: string) => ((await $.command.run({ command: 'lens', args, origin: { kind: 'composer' } } as any)) as any).text as string
  await run('off')
  await $.prompt.submit(typed('add a boss fight'))
  expect(seen.models).toEqual([])
  expect(await run('')).toContain('Prompt Lens: off')
  expect(await run('domain tiny games')).toBe('Domain: Tiny games.')
  await $.prompt.submit(typed('add a boss fight'))
  expect(seen.models).toEqual(['haiku', 'sonnet'])
  expect(await run('last')).toContain('You typed:\nadd a boss fight')
  expect(await run('domain cooking')).toContain('No domain called "cooking"')
  await run('forget')
  expect(await run('')).toContain('not chosen yet')
  expect(await run('what')).toContain('/lens last')
})

const run = async ($: any, args: string) => ((await $.command.run({ command: 'lens', args, origin: { kind: 'composer' } })) as any).text as string

test('review holds the brief in the box, and sending it costs nothing more', async ($, on) => {
  const seen = engine(on)
  expect(await run($, 'review on')).toContain('review is on')
  const held: any = await $.prompt.submit(typed('add a boss fight'))
  expect(held.drop).toContain('in the prompt box')
  expect(seen.filled[0]).toContain('**Original request:** add a boss fight')
  // Claude Code puts the held line back after the brief; it is taken out again.
  seen.box = `${seen.filled[0]}\nadd a boss fight`
  await seen.clock.advance(100)
  expect(seen.box).toBe(seen.filled[0]!)
  seen.box += ' and make him fast'
  await seen.clock.advance(1000)
  expect(seen.box).toContain('and make him fast')
  const calls = seen.models.length
  const sent: any = await $.prompt.submit(typed(seen.filled[0]!))
  expect(sent.text).toBe(seen.filled[0])
  expect(seen.models.length).toBe(calls)
})

test('review never loses a brief: no box, or files attached, sends it', async ($, on) => {
  const seen = engine(on, { isFilled: false })
  await run($, 'review on')
  expect(((await $.prompt.submit(typed('add a boss fight'))) as any).text).toContain('Original request')
  expect(seen.filled).toEqual([])
})

test('a line with files attached is never held for review', async ($, on) => {
  const seen = engine(on)
  await run($, 'review on')
  const attachments = [{ id: 'a1', type: 'image' }]
  expect(((await $.prompt.submit(typed('add a boss fight', 'composer', { attachments }))) as any).text).toContain('Original request')
  expect(seen.filled).toEqual([])
})

test('history off reads no earlier messages, and questions off asks nothing', async ($, on) => {
  const seen = engine(on)
  await run($, 'history off')
  await run($, 'questions off')
  expect(((await $.prompt.submit(typed('add a boss fight'))) as any).text).toContain('Original request')
  expect([seen.reads, seen.asked.length]).toEqual([0, 0])
  expect(await run($, '')).toContain('questions off, review off, history off, project on')
})

test('undo gives the line back, and status says what happened to it', async ($, on) => {
  const seen = engine(on)
  expect(await run($, 'undo')).toContain('no brief to undo')
  await $.prompt.submit(typed('add a boss fight'))
  expect(await run($, 'stats')).toContain('Tiny games: 1')
  expect(await run($, '')).toContain('Last line: sent the way you chose')
  await run($, 'undo')
  expect(seen.filled).toEqual(['raw: add a boss fight'])
  expect(((await $.prompt.submit(typed('raw: add a boss fight'))) as any).text).toBe('add a boss fight')
  expect(await run($, 'domains')).toContain('Tiny games (1 topic)')
})

test('in an open project it speaks up about a broken rule, until project is off', async ($, on) => {
  const seen = engine(on, { isOpen: true })
  const first: any = await $.prompt.submit(typed('add a timer'))
  expect(first.text).toContain('I think this goes against a rule in this project\'s notes, under "Tidewell".')
  expect(first.text).toContain('"No timer"')
  expect(seen.asked).toEqual([])
  expect(await run($, '')).toContain('a request to ask you first')
  expect(await run($, 'stats')).toContain('- Rules in your notes: 1')
  await run($, 'project off')
  expect(((await $.prompt.submit(typed('add a timer'))) as any).text).toBe('add a timer')
  expect(seen.models).toEqual(['haiku'])
})

test('/lens rules writes to the notes only after a yes', async ($, on) => {
  const wrote: string[] = []
  on('fs.write', (_: any, e: any) => { wrote.push(e.path.replace(/\\/g, '/')); return { value: undefined } })
  const seen = engine(on, { isOpen: true, answer: 'No' })
  const said = await $.command.run({ command: 'lens', args: 'rules' } as any)
  expect(said.text.includes('Nothing changed')).toBe(true)
  expect(seen.asked.length).toBe(1)
  expect(wrote).toEqual([])
})

test('/lens rules adds the sentences after a yes', async ($, on) => {
  const wrote: string[] = []
  on('fs.write', (_: any, e: any) => { wrote.push(e.path.replace(/\\/g, '/')); return { value: undefined } })
  engine(on, { isOpen: true, answer: 'Add them to CLAUDE.md' })
  await $.command.run({ command: 'lens', args: 'rules' } as any)
  expect(wrote.length).toBe(1)
  expect(wrote[0]!.endsWith('/work/tidewell/CLAUDE.md')).toBe(true)
})
