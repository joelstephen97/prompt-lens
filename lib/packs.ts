// Domain packs: folders of plain text, read here and turned into one value.
// Nothing in this file (or any other) knows the name of a domain.

import { parseYaml } from './yaml.ts'
import type { Yaml } from './yaml.ts'

export type Topic = {
  topic: string
  area: string
  you_might_say: string[]
  experts_say: string[]
  must_cover: string[]
  often_forgotten: string[]
  decisions: string[]
  related: string[]
}

export type Option = { label: string; effect: string }

export type Decision = {
  id: string
  header: string
  ask: string
  when: string
  /** `project`: the answer is remembered for the whole project. */
  scope: 'request' | 'project'
  options: Option[]
}

export type Pack = {
  id: string
  name: string
  parent: string | null
  description: string
  aliases: string[]
  signals: string[]
  misleading: string[]
  expert: string
  /** What a change here is made to, such as `code`. */
  existing: string
  isDraft: boolean
  areas: { id: string; title: string }[]
  topics: Topic[]
  decisions: Decision[]
  checks: { [area: string]: string[] }
  examples: string
}

/** What packs are read through: the mod's `$.fs`, or Node's in the tools. */
export type Reader = {
  list(path: string): Promise<{ name: string; isDirectory: boolean; isLink?: boolean; size?: number }[]>
  read(path: string): Promise<string>
}

const LISTS = ['you_might_say', 'experts_say', 'must_cover', 'often_forgotten', 'decisions', 'related'] as const

/** Every pack under `root`, sub-packs included, each merged with its parent. */
export async function loadPacks(reader: Reader, root: string): Promise<{ packs: Pack[]; problems: string[] }> {
  const problems: string[] = []
  const own: Pack[] = []

  const visit = async (dir: string, id: string, parent: string | null): Promise<void> => {
    const entries = await reader.list(dir)
    const has = (name: string) => entries.some(entry => entry.name === name)
    let here = parent
    if (id && has('pack.yaml')) {
      try {
        own.push(await readPack(reader, dir, id, parent, entries))
        here = id
      } catch (error) {
        // One broken pack never takes the others down.
        problems.push(error instanceof Error ? error.message : String(error))
        return
      }
    }
    const folders = entries.filter(entry => entry.isDirectory && entry.name !== 'topics' && !/^[._]/.test(entry.name))
    for (const folder of folders) await visit(`${dir}/${folder.name}`, id ? `${id}/${folder.name}` : folder.name, here)
  }

  await visit(root, '', null)
  const byId = new Map(own.map(pack => [pack.id, pack]))
  return { packs: own.map(pack => inherit(pack, byId)), problems }
}

async function readPack(
  reader: Reader,
  dir: string,
  id: string,
  parent: string | null,
  entries: { name: string; isDirectory: boolean }[],
): Promise<Pack> {
  const has = (name: string) => entries.some(entry => entry.name === name)
  const load = async (file: string) => parseYaml(await reader.read(`${dir}/${file}`), `${id}/${file}`)
  const head = asMap(await load('pack.yaml'), `${id}/pack.yaml`)
  const pack: Pack = {
    id,
    parent,
    name: text(head.name) || id,
    description: text(head.description),
    aliases: strings(head.aliases),
    signals: strings(head.signals),
    misleading: strings(head.misleading),
    expert: text(head.expert),
    existing: text(head.existing),
    isDraft: head.draft === true,
    areas: [],
    topics: [],
    decisions: [],
    checks: {},
    examples: has('examples.md') ? await reader.read(`${dir}/examples.md`) : '',
  }

  if (has('topics')) {
    const files = (await reader.list(`${dir}/topics`)).map(file => file.name).filter(name => name.endsWith('.yaml')).sort()
    for (const file of files) {
      const where = `${id}/topics/${file}`
      const area = asMap(await load(`topics/${file}`), where)
      const areaId = file.replace(/\.yaml$/, '')
      pack.areas.push({ id: areaId, title: text(area.title) || areaId })
      for (const entry of asList(area.topics, where)) {
        const row = asMap(entry, where)
        const topic: Topic = { topic: text(row.topic), area: areaId, you_might_say: [], experts_say: [], must_cover: [], often_forgotten: [], decisions: [], related: [] }
        if (!topic.topic) throw new Error(`${where}: a topic has no "topic" name`)
        for (const key of LISTS) topic[key] = strings(row[key])
        pack.topics.push(topic)
      }
    }
  }

  if (has('decisions.yaml')) {
    const where = `${id}/decisions.yaml`
    for (const entry of asList(await load('decisions.yaml'), where)) {
      const row = asMap(entry, where)
      pack.decisions.push({
        id: text(row.id),
        header: text(row.header),
        ask: text(row.ask),
        when: text(row.when),
        scope: row.scope === 'project' ? 'project' : 'request',
        options: strings(row.options).map(option),
      })
    }
  }

  if (has('checks.yaml')) {
    const checks = asMap(await load('checks.yaml'), `${id}/checks.yaml`)
    for (const [area, list] of Object.entries(checks)) pack.checks[area] = strings(list)
  }
  return pack
}

/** "Hold a key | Run while it is held" is a label and what choosing it means. */
export function option(line: string): Option {
  const cut = line.indexOf('|')
  return cut < 0 ? { label: line.trim(), effect: '' } : { label: line.slice(0, cut).trim(), effect: line.slice(cut + 1).trim() }
}

function inherit(pack: Pack, byId: Map<string, Pack>): Pack {
  const above = pack.parent ? byId.get(pack.parent) : undefined
  if (!above) return pack
  const parent = inherit(above, byId)

  const topics = parent.topics.map(topic => ({ ...topic }))
  for (const topic of pack.topics) {
    const base = topics.find(one => one.topic === topic.topic)
    // The same topic in a sub-pack adds to the parent's; it does not replace it.
    if (base) for (const key of LISTS) base[key] = [...new Set([...base[key], ...topic[key]])]
    else topics.push(topic)
  }
  const checks = { ...parent.checks }
  for (const [area, list] of Object.entries(pack.checks)) checks[area] = [...(checks[area] ?? []), ...list]
  const areas = [...parent.areas, ...pack.areas.filter(area => !parent.areas.some(one => one.id === area.id))]
  const decisions = [...parent.decisions.filter(one => !pack.decisions.some(mine => mine.id === one.id)), ...pack.decisions]

  return {
    ...pack,
    topics,
    checks,
    areas,
    decisions,
    expert: pack.expert || parent.expert,
    existing: pack.existing || parent.existing,
    examples: [parent.examples, pack.examples].filter(Boolean).join('\n\n'),
  }
}

/** What is wrong with a merged pack, in words its author can act on. */
export function checkPack(pack: Pack, all: Pack[]): string[] {
  const out: string[] = []
  const say = (message: string) => out.push(`${pack.id}: ${message}`)
  if (!pack.description) say('pack.yaml needs a "description"')
  if (!pack.expert) say('pack.yaml needs an "expert" line, such as "a senior gameplay programmer"')
  if (pack.signals.length === 0) say('pack.yaml needs "signals", the words that suggest this domain')
  if (pack.topics.length === 0) say('no topics')
  if (pack.parent && !all.some(one => one.id === pack.parent)) say(`parent "${pack.parent}" did not load`)

  const ids = new Set(pack.decisions.map(one => one.id))
  const names = new Set(pack.topics.map(one => one.topic))
  for (const topic of pack.topics) {
    for (const key of ['you_might_say', 'experts_say', 'must_cover'] as const) {
      if (topic[key].length === 0) say(`topic "${topic.topic}" has no ${key}`)
    }
    for (const id of topic.decisions) if (!ids.has(id)) say(`topic "${topic.topic}" uses decision "${id}", which is not in decisions.yaml`)
    for (const name of topic.related) if (!names.has(name)) say(`topic "${topic.topic}" is related to "${name}", which does not exist`)
  }
  const used = new Set(pack.topics.flatMap(topic => topic.decisions))
  for (const one of pack.decisions) {
    if (!one.id || !one.ask) say(`a decision is missing its "id" or "ask"`)
    if (!one.ask.endsWith('?')) say(`decision "${one.id}": "ask" should end with a question mark`)
    if (!one.header || one.header.length > 12) say(`decision "${one.id}": "header" must be 1 to 12 characters`)
    if (one.options.length < 2 || one.options.length > 4) say(`decision "${one.id}": needs 2 to 4 options`)
    if (one.options.some(each => !each.effect)) say(`decision "${one.id}": every option needs "label | what it means"`)
    if (one.options.some(each => each.label.length > 45)) say(`decision "${one.id}": keep option labels under 45 characters`)
    if (one.scope === 'request' && !used.has(one.id)) say(`decision "${one.id}" is not used by any topic`)
  }
  const areas = new Set(pack.areas.map(area => area.id))
  for (const area of Object.keys(pack.checks)) if (!areas.has(area)) say(`checks.yaml names area "${area}", which has no topics file`)
  for (const area of areas) if (!pack.checks[area]?.length) say(`area "${area}" has no "done when" checks`)
  if (renderPack(pack).length > 60000) say('over 60,000 characters: split part of it into a sub-pack')
  return out
}

/** The pack as the translator reads it: every line carries information. */
export function renderPack(pack: Pack): string {
  const out: string[] = []
  for (const area of pack.areas) {
    out.push(`## ${area.title}`)
    for (const topic of pack.topics.filter(one => one.area === area.id)) {
      out.push(`### ${topic.topic}`)
      out.push(`said as: ${topic.you_might_say.join(', ')}`)
      out.push(`expert terms: ${topic.experts_say.join(', ')}`)
      out.push(`must cover: ${topic.must_cover.join(', ')}`)
      if (topic.often_forgotten.length) out.push(`often forgotten: ${topic.often_forgotten.join(', ')}`)
      if (topic.decisions.length) out.push(`decisions: ${topic.decisions.join(', ')}`)
      if (topic.related.length) out.push(`related: ${topic.related.join(', ')}`)
    }
    if (pack.checks[area.id]?.length) out.push(`done when: ${pack.checks[area.id]!.join('; ')}`)
    out.push('')
  }
  out.push('## Decision bank (recommended option first)')
  for (const one of pack.decisions) {
    out.push(`- ${one.id} [${one.header}]${one.scope === 'project' ? ' (project fact)' : ''} ${one.ask}${one.when ? ` Ask when: ${one.when}.` : ''}`)
    for (const each of one.options) out.push(`  - ${each.label} | ${each.effect}`)
  }
  return out.join('\n')
}

/** "Game development > Web game" */
export function titleOf(pack: Pack, all: Pack[]): string {
  const parent = all.find(one => one.id === pack.parent)
  return parent ? `${titleOf(parent, all)} > ${pack.name}` : pack.name
}

/** The pack a person means: by id, name, alias or full title. */
export function findPack(words: string, packs: Pack[]): Pack | undefined {
  const plain = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  const want = plain(words)
  if (!want) return undefined
  const names = (pack: Pack) => [pack.id, pack.name, pack.id.split('/').pop() ?? '', ...pack.aliases, titleOf(pack, packs)].map(plain)
  return packs.find(pack => names(pack).includes(want)) ?? packs.find(pack => names(pack).some(name => want.length > 3 && name.includes(want)))
}

function text(value: Yaml | undefined): string {
  return typeof value === 'string' ? value : ''
}
function strings(value: Yaml | undefined): string[] {
  if (value === undefined || value === '') return []
  return (Array.isArray(value) ? value : [value]).filter((one): one is string => typeof one === 'string')
}
function asMap(value: Yaml, where: string): { [key: string]: Yaml } {
  if (typeof value !== 'object' || Array.isArray(value)) throw new Error(`${where}: expected "key: value" lines`)
  return value
}
function asList(value: Yaml | undefined, where: string): Yaml[] {
  if (!Array.isArray(value)) throw new Error(`${where}: expected a list of "- " items`)
  return value
}
