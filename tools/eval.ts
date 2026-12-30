// node tools/eval.ts domain | silent | steady | other | draft [part/parts]: how good is it, live?
import { mkdir, writeFile } from 'node:fs/promises'
import { DRAFT_SCHEMA, SORT_SCHEMA, draftSystem, sortSystem, userMessage } from '../lib/ask.ts'
import { passReason } from '../lib/filter.ts'
import { tidyDraft, tidySort } from '../lib/flow.ts'
import { loadPacks } from '../lib/packs.ts'
import { DOMAIN_CASES, DRAFT_CASES, SILENT_CASES } from '../eval/cases.ts'
import { complete, pool } from './live.ts'
import { ROOT, reader, templateAsPack } from './node.ts'

const [kind = 'domain', part = '1/1'] = process.argv.slice(2)
const [mine, parts] = part.split('/').map(Number)
const share = <T>(list: T[]) => list.filter((_, i) => i % parts === mine - 1)
const { packs } = await loadPacks(reader, `${ROOT}/packs`)
if (kind === 'other') {
  // A domain that is not software, added as nothing but a folder.
  packs.push(...(await templateAsPack()))
}
const recentOf = (text?: string) => (text ? [{ role: text.startsWith('assistant:') ? 'assistant' : 'user', text: text.replace(/^assistant: /, '') }] : [])
const sort = async (text: string, recent?: string) =>
  tidySort(await complete({ model: 'haiku', system: sortSystem(packs), prompt: userMessage({ text, recent: recentOf(recent) }), schema: SORT_SCHEMA, maxTokens: 300, timeoutMs: 12000 }), packs)
const started = Date.now()
let bad = 0
const miss = (line: string) => { bad += 1; console.log(`  MISS ${line}`) }

if (kind === 'other') {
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
    const isAsking = got.action === 'refine' && (got.fit === 'unclear' || got.fit === 'between')
    const isRight = got.action === 'refine' && got.fit === 'sure' && one.want.includes(got.domains[0])
    if (!isRight && !(isAsking && one.want.includes('ask'))) miss(`"${one.text}" wanted ${one.want.join('|')}, got ${got.action}/${got.fit} ${got.domains.join()}`)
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
      const draft = tidyDraft(await complete({ model: 'sonnet', system: draftSystem(pack, packs), prompt: userMessage({ text: one.text, recent: [] }), schema: DRAFT_SCHEMA, maxTokens: 4000, timeoutMs: 60000 }))
      times.push((Date.now() - at) / 1000)
      const all = JSON.stringify(draft)
      const asked = draft.decisions.map(each => each.question).join(' ')
      const wrong = [
        ...(draft.action === 'refine' ? [] : [`action ${draft.action}`]),
        ...one.must.filter(want => !want.test(all)).map(want => `no ${want}`),
        ...(one.asks && !one.asks.test(asked) ? [`did not ask ${one.asks}: ${asked}`] : []),
        ...(draft.decisions.length > (one.maxAsks ?? 4) ? [`asked ${draft.decisions.length}`] : []),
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
