// "/lens new <domain>": the model fills in a pack, this writes it as the same
// plain text a person would. A draft is never used until it is approved.

import { quoteYaml } from './yaml.ts'

const object = (properties: Record<string, unknown>) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false })
const string = { type: 'string' }
const strings = { type: 'array', items: string }

export const PACK_SCHEMA = object({
  description: string,
  expert: string,
  aliases: strings,
  signals: strings,
  misleading: strings,
  areas: {
    type: 'array',
    items: object({
      title: string,
      done_when: strings,
      topics: { type: 'array', items: object({ topic: string, you_might_say: strings, experts_say: strings, must_cover: strings, often_forgotten: strings, decisions: strings }) },
    }),
  },
  decisions: { type: 'array', items: object({ id: string, header: string, ask: string, when: string, options: { type: 'array', items: object({ label: string, effect: string }) } }) },
})

export function packSystem(): string {
  return `You write a "domain pack": what a specialist knows that lets a crude request be turned into a precise brief. Write as a practitioner with decades in the domain.

- description: one sentence on what belongs in the domain and what does not.
- expert: who would write the brief, as in "a senior gameplay programmer who has shipped several games".
- signals: 8 to 15 words or phrases that suggest the domain. misleading: words that look like it but usually are not.
- areas: 4 to 8, each with 3 to 6 topics and 2 or 3 done_when checks someone could carry out.
- topic: a short id. you_might_say: how a beginner puts it. experts_say: the precise terms. must_cover: what a good brief states, with typical numbers where they exist. often_forgotten: what beginners miss.
- decisions: 8 to 20 questions whose answer changes the work. header: at most 12 characters. ask: ends with a question mark. when: the situation that calls for it. 2 to 4 options, the recommended one first; label under 40 characters; effect: the instruction to follow if chosen.
- Every topic decision must be the id of a decision you define, and every decision must be used by a topic.
- Plain wording. No filler. If the domain is medical, legal, financial or safety-critical, include when to consult a professional.`
}

export function slugOf(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)
}

export function packFiles(reply: unknown, name: string): Record<string, string> {
  const raw = record(reply)
  const areas = rows(raw.areas)
  if (areas.length === 0) throw new Error('the draft had no areas')
  const decisions = rows(raw.decisions).map(one => ({ ...one, id: slugOf(word(one.id)) })).filter(one => one.id)
  const known = new Set(decisions.map(one => one.id))
  const files: Record<string, string> = {}

  files['pack.yaml'] = [
    `name: ${quoteYaml(name.charAt(0).toUpperCase() + name.slice(1))}`,
    'draft: true',
    `description: ${quoteYaml(word(raw.description))}`,
    `expert: ${quoteYaml(word(raw.expert))}`,
    `aliases: ${inline(raw.aliases)}`,
    `signals: ${inline(raw.signals)}`,
    `misleading: ${inline(raw.misleading)}`,
    '',
  ].join('\n')

  const checks: string[] = []
  for (const area of areas) {
    const id = slugOf(word(area.title))
    if (!id) continue
    const lines = [`title: ${quoteYaml(word(area.title))}`, 'topics:']
    for (const topic of rows(area.topics)) {
      lines.push(`  - topic: ${slugOf(word(topic.topic))}`)
      for (const key of ['you_might_say', 'experts_say', 'must_cover', 'often_forgotten'] as const) lines.push(`    ${key}: ${inline(topic[key])}`)
      lines.push(`    decisions: ${inline(list(topic.decisions).map(slugOf).filter(one => known.has(one)))}`)
    }
    files[`topics/${id}.yaml`] = `${lines.join('\n')}\n`
    checks.push(`${id}:`, ...list(area.done_when).map(one => `  - ${quoteYaml(one)}`))
  }
  files['checks.yaml'] = `${checks.join('\n')}\n`

  files['decisions.yaml'] = `${decisions
    .flatMap(one => [
      `- id: ${one.id}`,
      `  header: ${quoteYaml(word((one as Record<string, unknown>).header).slice(0, 12))}`,
      `  ask: ${quoteYaml(word((one as Record<string, unknown>).ask))}`,
      `  when: ${quoteYaml(word((one as Record<string, unknown>).when))}`,
      '  options:',
      ...rows((one as Record<string, unknown>).options).slice(0, 4).map(each => `    - ${quoteYaml(`${word(each.label).replace(/\|/g, '/')} | ${word(each.effect)}`)}`),
    ])
    .join('\n')}\n`
  return files
}

function inline(value: unknown): string {
  return `[${list(value).map(quoteYaml).join(', ')}]`
}
function record(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {}
}
function rows(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value) ? value.map(record) : []
}
function list(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((one): one is string => typeof one === 'string' && one.trim() !== '') : []
}
function word(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}
