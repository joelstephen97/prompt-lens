// node tools/eval.ts domain | silent | steady | other | draft [part/parts] [folder]: how good is it, live?
// With a folder, every line is typed as if that project were open.
// node tools/eval.ts rules [part/parts] [cases.ts] [haiku|sonnet]: does it stop at written rules, and only there?
import { mkdir, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { DRAFT_SCHEMA, QUESTION_SCHEMA, SORT_SCHEMA, draftSystem, questionSystem, sortSystem, userMessage } from '../lib/ask.ts'
import { changesNothing, passReason } from '../lib/filter.ts'
import { checkRules, tidyDraft, tidySort } from '../lib/flow.ts'
import { loadPacks } from '../lib/packs.ts'
import { NO_NOTES, projectNotes } from '../lib/project.ts'
import type { RuleCase } from '../eval/rules.ts'
import { DOMAIN_CASES, DRAFT_CASES, SILENT_CASES } from '../eval/cases.ts'
import { complete, pool } from './live.ts'
import { ROOT, reader, templateAsPack } from './node.ts'

const [kind = 'domain', part = '1/1', folder = ''] = process.argv.slice(2)
const notesFor = async (text: string) => (folder ? projectNotes(reader, folder.replace(/\\/g, '/'), text) : NO_NOTES)
const [mine, parts] = part.split('/').map(Number)
const share = <T>(list: T[]) => list.filter((_, i) => i % parts === mine - 1)
const { packs } = await loadPacks(reader, `${ROOT}/packs`)
if (kind === 'other') {
  // A domain that is not software, added as nothing but a folder.
  packs.push(...(await templateAsPack()))
}
const recentOf = (text?: string) => (text ? [{ role: text.startsWith('assistant:') ? 'assistant' : 'user', text: text.replace(/^assistant: /, '') }] : [])
const sort = async (text: string, recent?: string) =>
  tidySort(await complete({ model: 'haiku', system: sortSystem(packs, folder !== ''), prompt: userMessage({ text, project: (await notesFor(text)).about, recent: recentOf(recent) }), schema: SORT_SCHEMA, maxTokens: 300, timeoutMs: 12000 }), packs)
const started = Date.now()
let bad = 0
const miss = (line: string) => { bad += 1; console.log(`  MISS ${line}`) }

if (kind === 'rules') {
  await rules()
} else if (kind === 'other') {
  const cases: [string, string][] = [
    ['plan a nice portrait photo of my friend', 'photography'], ['make the photos of my dog look better', 'photography'], ['i want to shoot my sisters birthday', 'photography'],
    ['set up lighting for headshots', 'photography'], ['make a dramatic portrait', 'photography'], ['character should be able to run', 'game-dev'], ['add login to my api', 'software-dev'],
    ['add a photo gallery to my website', 'software-dev/web-apps'], ['tailor my cv for this job', ''], ['plan a 5 day trip to japan', ''], ['which camera should i buy', ''], ['write a birthday message for my wife', ''],
  ]
  await pool(cases, 6, async ([line, want]) => {
    const got = await sort(line)
    const id = got.action === 'refine' && got.fit !== 'none' ? (got.domains[0] ?? '?') : ''
    if (id !== want) miss(`"${line}" wanted ${want || 'silence'}, got ${got.action}/${got.fit} ${got.domains.join()}`)
  })
  console.log(`other: ${cases.length - bad}/${cases.length} right, ${((Date.now() - started) / 1000).toFixed(0)} s`)
} else if (kind === 'steady') {
  // The same line many times, with no conversation: does the answer wobble?
  const lines = ['character should be able to run', 'make enemies smarter', 'add double jump', 'add a health bar']
  await pool(share(lines.flatMap(line => Array.from({ length: 6 }, () => line))), 6, async line => {
    const got = await sort(line)
    if (got.action !== 'refine' || got.fit !== 'sure' || got.domains[0] !== 'game-dev') miss(`"${line}" got ${got.action}/${got.fit} ${got.domains.join()}`)
  })
  console.log(`steady: ${24 - bad}/24 the same and right, ${((Date.now() - started) / 1000).toFixed(0)} s`)
} else if (kind === 'domain') {
  const cases = share(DOMAIN_CASES)
  await pool(cases, 6, async one => {
    const got = await sort(one.text, one.recent).catch(error => ({ action: 'error', fit: String(error), domains: [] as string[] }))
    const isUnsure = got.action === 'refine' && (got.fit === 'unclear' || got.fit === 'between')
    const isRight = got.action === 'refine' && got.fit === 'sure' && one.want.includes(got.domains[0])
    if (!isRight && !(isUnsure && one.want.includes('ask'))) miss(`"${one.text}" wanted ${one.want.join('|')}, got ${got.action}/${got.fit} ${got.domains.join()}`)
  })
  console.log(`domain: ${cases.length - bad}/${cases.length} right, ${((Date.now() - started) / 1000).toFixed(0)} s`)
} else if (kind === 'silent') {
  const cases = share(SILENT_CASES)
  await pool(cases, 6, async one => {
    if (passReason(one.text)) return
    const got = await sort(one.text, one.recent).catch(error => ({ action: 'error', fit: String(error), domains: [] as string[] }))
    if (got.action === 'refine' && got.fit !== 'none') miss(`"${one.text.slice(0, 80)}" would interrupt: ${got.fit} ${got.domains.join()}`)
    if (got.action === 'error') miss(got.fit)
  })
  console.log(`silent: ${cases.length - bad}/${cases.length} left alone, ${((Date.now() - started) / 1000).toFixed(0)} s`)
} else {
  const cases = share(DRAFT_CASES)
  const times: number[] = []
  const done = await pool(cases, 6, async one => {
    const pack = packs.find(each => each.id === one.domain)!
    const at = Date.now()
    try {
      const draft = tidyDraft(await complete({ model: 'sonnet', system: folder ? questionSystem(pack, packs) : draftSystem(pack, packs), prompt: userMessage({ text: one.text, project: (await notesFor(one.text)).full, recent: [] }), schema: folder ? QUESTION_SCHEMA : DRAFT_SCHEMA, maxTokens: 2500, timeoutMs: 60000 }))
      times.push((Date.now() - at) / 1000)
      const all = JSON.stringify(draft)
      const asked = draft.decisions.map(each => each.question).join(' ')
      const wrong = [
        ...(folder || draft.points.length ? [] : ['no points']),
        ...(folder ? [] : one.must).filter(want => !want.test(all)).map(want => `no ${want}`),
        ...(folder && one.asks && !one.asks.test(asked) ? [`did not ask ${one.asks}: ${asked}`] : []),
        ...(draft.decisions.length > Math.min(one.maxAsks ?? 2, 2) ? [`asked ${draft.decisions.length}`] : []),
        ...(/immersive|dynamic gameplay|seamless|engaging experience|robust/i.test(all) ? ['filler words'] : []),
      ]
      if (wrong.length) miss(`[${one.domain}] "${one.text}": ${wrong.join('; ')}`)
      return { ...one, must: one.must.map(String), asks: String(one.asks), draft }
    } catch (error) {
      miss(`[${one.domain}] "${one.text}": ${error}`)
      return { ...one, error: String(error) }
    }
  })
  await mkdir(`${ROOT}/eval/out`, { recursive: true })
  await writeFile(`${ROOT}/eval/out/draft-${mine}.json`, JSON.stringify(done, null, 2))
  times.sort((a, b) => a - b)
  console.log(`draft: ${cases.length - bad}/${cases.length} right, typical ${times[Math.floor(times.length / 2)]?.toFixed(1)} s, slowest ${times.at(-1)?.toFixed(1)} s`)
}
process.exitCode = bad ? 1 : 0

async function rules(): Promise<void> {
  const { RULE_CASES } = (await import(folder ? pathToFileURL(folder).href : '../eval/rules.ts')) as { RULE_CASES: (RuleCase & { root?: string })[] }
  const all = RULE_CASES.flatMap(one => [...one.breaks.map(([line, rule]) => ({ ...one, line, rule: rule as RegExp | null })), ...one.fine.map(line => ({ ...one, line, rule: null }))])
  const times: number[] = []
  let [stops, missed, nagged] = [0, 0, 0]
  await pool(share(all), 7, async one => {
    const notes = one.root ? (await projectNotes(reader, one.root, one.line)).full : one.notes
    const at = Date.now()
    // As on Enter: a line that one of the free filters lets through is never checked.
    const got = passReason(one.line) || changesNothing(one.line) ? null : await checkRules(one.line, notes, [], [], call => complete({ ...call, model: (process.argv[5] as 'haiku') ?? call.model })).catch(error => String(error))
    times.push((Date.now() - at) / 1000)
    if (typeof got === 'string') return miss(`[${one.name}] "${one.line}": ${got}`)
    if (one.rule) stops += 1
    if (one.rule && !got) { missed += 1; miss(`[${one.name}] "${one.line}" broke a rule and went through`) }
    else if (one.rule && !one.rule.test(got!.rule)) miss(`[${one.name}] "${one.line}" stopped at another rule: ${got!.rule}`)
    else if (!one.rule && got) { nagged += 1; miss(`[${one.name}] "${one.line}" was stopped for nothing: ${got.rule} (${got.why})`) }
    if (got && process.env.SHOW) console.log(`  ${one.line}\n    "${got.rule}"`)
  })
  times.sort((a, b) => a - b)
  console.log(`rules: ${stops - missed}/${stops} broken rules caught, ${nagged}/${share(all).length - stops} stopped for nothing, typical ${times[times.length >> 1]?.toFixed(1)} s, slowest ${times.at(-1)?.toFixed(1)} s`)
}
