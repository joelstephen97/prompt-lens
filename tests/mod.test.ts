// Runs under `claude plugin test .`: the real engine around the mod, with the
// model, the dialog and the files answered here.
import { expect, mock, test } from 'claude-code/testing'

const PACK: Record<string, string> = {
  'pack.yaml': 'name: Tiny games\ndescription: d\nexpert: an expert\nsignals: [t]\n',
  'topics/one.yaml': 'title: One\ntopics:\n  - topic: a\n    you_might_say: [x]\n    experts_say: [y]\n    must_cover: [z]\n',
}
const SORT = { action: 'refine', fit: 'sure', domains: ['tiny'], project: '' }
const DRAFT = {
  action: 'refine', switch_to: '', goal: 'Add a run state.', sections: [{ title: 'Movement', points: ['Define every transition.'] }],
  decisions: [], facts: [], assumptions: [], out_of_scope: [], done_when: [], project: '',
}

function engine(on: any, { answer = 'Yes', surfaces = ['terminal'] as string[] } = {}) {
  const seen = { models: [] as string[], asked: [] as string[], status: [] as (string | undefined)[] }
  mock.store(on)
  on('command.register', () => ({ value: { command: 'lens' } }))
  on('env.get', () => ({ value: undefined }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  on('session.surfaces', () => ({ value: surfaces }))
  on('session.messages', () => ({ value: [] }))
  on('ui.status', (_: any, e: any) => { seen.status.push(e.text); return { value: undefined } })
  on('ui.toast', () => ({ value: undefined }))
  on('ui.log', () => ({ value: undefined }))
  on('fs.exists', () => ({ value: false }))
  on('fs.list', (_: any, e: any) => {
    const dir = (name: string) => ({ name, kind: 'dir', size: 0, mtimeMs: 0, isLink: false })
    const file = (name: string) => ({ ...dir(name), kind: 'file' })
    const path = e.path.replace(/\\/g, '/')
    if (path.endsWith('/packs')) return { value: [dir('tiny')] }
    if (path.endsWith('/tiny')) return { value: [file('pack.yaml'), dir('topics')] }
    return { value: [file('one.yaml')] }
  })
  on('fs.read', (_: any, e: any) => ({ value: PACK[e.path.replace(/\\/g, '/').split('/tiny/')[1]] }))
  on('model.complete', (_: any, e: any) => {
    seen.models.push(e.model)
    const text = JSON.stringify(e.model === 'haiku' ? SORT : DRAFT)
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

test('a typed prompt is replaced; the next one skips the domain question', async ($, on) => {
  const seen = engine(on)
  const first: any = await $.prompt.submit(typed('character should be able to run'))
  expect(first.text).toContain('**Original request:** character should be able to run')
  expect(first.text).toContain('Define every transition.')
  expect(seen.asked).toEqual(['Refine this as Tiny games?'])
  const second: any = await $.prompt.submit(typed('add coins'))
  expect(second.text).toContain('**Original request:** add coins')
  expect(seen.models).toEqual(['haiku', 'sonnet', 'sonnet'])
  expect(seen.asked.length).toBe(1)
  expect(seen.status.at(-1)).toBe('Tiny games')
})

test('no means quiet for the session, and /lens on undoes it', async ($, on) => {
  const seen = engine(on, { answer: 'No, send as typed' })
  const text = 'character should be able to run'
  expect(((await $.prompt.submit(typed(text))) as any).text).toBe(text)
  await $.prompt.submit(typed(text))
  expect(seen.models).toEqual(['haiku'])
  await $.command.run({ command: 'lens', args: 'on', origin: { kind: 'composer' } } as any)
  await $.prompt.submit(typed(text))
  expect(seen.models).toEqual(['haiku', 'haiku'])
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
  expect(seen.models).toEqual(['sonnet'])
  expect(await run('last')).toContain('You typed:\nadd a boss fight')
  expect(await run('domain cooking')).toContain('No pack called "cooking"')
  await run('forget')
  expect(await run('')).toContain('not chosen yet')
  expect(await run('what')).toContain('/lens last')
})
