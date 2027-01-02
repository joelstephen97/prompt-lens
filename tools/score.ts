// node tools/score.ts <cases.json> <folder of an older version> [out.jsonl]: is this version better?
// Every line is built from the line alone, from the free rivals, from the older version
// (twice, which shows how much is luck) and from this version. Uses your plan, a lot of it.
// A cases file holds code, and this runs it. Use only a file that you wrote or read.
// Each result is saved as it comes, so run the same command again to go on after a stop.
import { appendFile, readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { build, mark, prefer } from './build.ts'
import type { Case } from './build.ts'
import { complete, pool } from './live.ts'
import { ROOT } from './node.ts'

const [file = `${ROOT}/eval/scored.json`, older = '', save = ''] = process.argv.slice(2)
const cases = JSON.parse(await readFile(file, 'utf8')) as Case[]
const EXPERT = 'Work as a senior expert in this field. Before you write anything, think of what an expert would check that I forgot to mention, and build it in. Keep it as small as the request, and tell me what you assumed.'
const REPEATS = 2
const AT_ONCE = Number(process.env.AT_ONCE ?? 12)

type Version = { refine: Function; packs: unknown[]; NEW_SESSION: object }
async function version(folder: string): Promise<Version> {
  const from = (path: string) => import(pathToFileURL(`${folder}/${path}`).href)
  const [{ refine, NEW_SESSION }, { loadPacks }, { reader, ROOT: root }] = await Promise.all([from('lib/flow.ts'), from('lib/packs.ts'), from('tools/node.ts')])
  return { refine, NEW_SESSION, packs: (await loadPacks(reader, `${root}/packs`)).packs }
}
const now = await version(ROOT)
const before = older ? await version(older.replace(/\\/g, '/')) : null

const ARMS = ['rough', 'expert', ...(before ? ['older 1', 'older 2'] : []), 'quick', 'solid']
type Row = { id: string; repeat: number; arm: string; text: string; asked: number; wishes: string; code: string; yes: number; of: number; lines: number; alone: number | null; told: number | null }

/** What is sent when the person takes the first answer each time, and how far they want it to go. */
async function send(one: Case, arm: string): Promise<{ text: string; asked: number; wishes: string }> {
  if (arm === 'rough') return { text: one.line, asked: 0, wishes: '' }
  if (arm === 'expert') return { text: `${one.line}\n\n${EXPERT}`, asked: 0, wishes: '' }
  const { refine, packs, NEW_SESSION } = arm.startsWith('older') ? before! : now
  let asked = 0
  const out = await refine(one.line, packs, NEW_SESSION, {
    complete,
    ask: async (_: string, options: string[]) => ((asked += 1), options.find(each => each.toLowerCase().startsWith(`${arm}:`)) ?? options[0]),
    progress() {}, recent: async () => [], factsFor: async () => ({}), saveFacts: async () => {},
    notes: async () => ({ about: '', full: '', isOpen: false, hasCode: one.base !== undefined }),
  })
  if (out.why.startsWith('failed')) throw new Error(out.why)
  const decided = /\*\*Decided by me\*\*\n((?:- .*\n?)+)/.exec(out.text)?.[1]!.trim() ?? ''
  const far = arm === 'solid' && asked ? '- How far: solid, so that it covers what an expert would insist on.' : ''
  return { text: out.text, asked, wishes: [far, decided].filter(Boolean).join('\n') }
}

const key = (row: { id: string; repeat: number; arm: string }) => `${row.id} ${row.repeat} ${row.arm}`
// A later entry for the same build replaces the one before it.
const saved = save ? await readFile(save, 'utf8').catch(() => '') : ''
const done = new Map(saved.split('\n').filter(Boolean).map(line => JSON.parse(line) as Row).map(row => [key(row), row]))
const keep = async (row: Row) => {
  done.set(key(row), row)
  if (save) await appendFile(save, `${JSON.stringify(row)}\n`)
}

const jobs = cases.flatMap(one => Array.from({ length: REPEATS }, (_, repeat) => ARMS.map(arm => ({ one, id: one.id, repeat, arm })))).flat()
await pool(jobs.filter(job => !done.has(key(job))), AT_ONCE, async ({ one, repeat, arm }) => {
  const sent = await send(one, arm)
  const code = await build(sent.text, one)
  const marks = await mark(one, code)
  await keep({ id: one.id, repeat, arm, ...sent, code, yes: marks.filter(Boolean).length, of: marks.length, lines: code.split('\n').length - (one.base?.split('\n').length ?? 0), alone: null, told: null })
})
const rows = jobs.map(job => done.get(key(job))!)
await pool(rows.filter(row => row.arm !== 'rough' && row.alone === null), AT_ONCE, async row => {
  const rough = done.get(key({ ...row, arm: 'rough' }))!
  const { line } = cases.find(one => one.id === row.id)!
  ;[row.alone, row.told] = await Promise.all([prefer(line, '', row.code, rough.code), row.wishes ? prefer(line, row.wishes, row.code, rough.code) : null])
  await keep(row)
})

const sum = (list: Row[], of: (row: Row) => number) => list.reduce((total, row) => total + of(row), 0)
const groups: [string, (one: Case) => boolean][] = [['all lines', () => true], ['new work', one => one.kind === 'read' && !one.base], ['code exists', one => one.base !== undefined], ['tests that run the code', one => one.kind === 'run']]
for (const [name, isIn] of groups) {
  const ids = cases.filter(isIn).map(one => one.id)
  if (!ids.length) continue
  console.log(`\n${name} (${ids.length} lines, ${REPEATS} builds each)`)
  for (const arm of ARMS) {
    const mine = rows.filter(row => row.arm === arm && ids.includes(row.id))
    const score = (100 * sum(mine, row => row.yes)) / sum(mine, row => row.of)
    const wins = arm === 'rough' ? '' : ` | beats the line alone: ${sum(mine, row => row.alone!)} of ${mine.length}, knowing the answers ${sum(mine, row => row.told ?? row.alone!)}`
    console.log(`  ${arm.padEnd(8)} checks ${score.toFixed(0).padStart(3)} of 100 | ${String(Math.round(sum(mine, row => row.lines) / mine.length)).padStart(4)} lines | ${(sum(mine, row => row.asked) / mine.length).toFixed(1)} questions${wins}`)
  }
}
