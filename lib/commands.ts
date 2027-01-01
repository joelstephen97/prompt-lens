import type { Session } from './flow.ts'
import { titleOf } from './packs.ts'
import type { Pack } from './packs.ts'

/** Kept for every session, under one key in the plugin's store. */
export type Settings = { questions: boolean; review: boolean; history: boolean; project: boolean }
export const DEFAULTS: Settings = { questions: true, review: false, history: true, project: true }

/** How many lines became briefs, by domain. It never leaves the computer. */
export type Stats = { [domain: string]: number }

type Simple = 'status' | 'on' | 'off' | 'forget' | 'last' | 'undo' | 'domains' | 'stats' | 'help'
type Named = 'domain' | 'new' | 'approve'
export type Command = { kind: Simple } | { kind: Named; name: string } | { kind: 'set'; setting: keyof Settings; value: boolean }

export const HELP = `/lens                       what is on, the domain, and what happened to your last line
/lens on | off              turn it on or off in every session
/lens questions on | off    off: no questions, it takes the recommended answers
/lens review on | off       on: the brief waits in your prompt box until you send it
/lens history on | off      off: it never reads earlier messages
/lens project on | off      off: it never reads your project's README and design notes
/lens domains               the domains you have
/lens domain <name>         choose the domain yourself, such as: web game
/lens last                  your last line beside what was sent
/lens undo                  put your last line back in the box, to send as you typed it
/lens stats                 how many briefs it has written
/lens forget                forget this session's domain, decisions and project facts
/lens new <domain>          draft a new domain
/lens approve <domain>      start using a draft
ask: <line>                 in a project: ask me what only I can decide first
raw: <line>                 send one line exactly as typed`

const SIMPLE: readonly string[] = ['status', 'on', 'off', 'forget', 'last', 'undo', 'domains', 'stats', 'help'] satisfies Simple[]
const NAMED: readonly string[] = ['domain', 'new', 'approve'] satisfies Named[]

export function readCommand(args: string): Command {
  const [first = '', ...rest] = args.trim().split(/\s+/)
  const word = first.toLowerCase()
  const name = rest.join(' ')
  if (!word) return { kind: 'status' }
  if (SIMPLE.includes(word)) return { kind: word as Simple }
  if (NAMED.includes(word) && name) return { kind: word as Named, name }
  if (word in DEFAULTS && /^(on|off)$/i.test(name)) return { kind: 'set', setting: word as keyof Settings, value: name.toLowerCase() === 'on' }
  return { kind: 'help' }
}

const SAID: Record<keyof Settings, [on: string, off: string]> = {
  questions: ['It asks before it writes a brief.', 'It asks nothing it can guess. It takes the recommended answers and lists them in the brief as assumptions.'],
  review: ['The brief waits in your prompt box. Read it, change it, then press Enter.', 'The brief goes to Claude as soon as it is ready.'],
  history: ['It reads short parts of your last six messages, so it knows what "it" means.', 'It does not read earlier messages.'],
  project: ['It reads the README, agent rules and design notes of the open project, and asks first when your line would break a rule in them.', 'It opens no files in your project, so it cannot check your rules.'],
}

export function saySetting(setting: keyof Settings, value: boolean): string {
  return `${setting} is ${value ? 'on' : 'off'}. ${SAID[setting][value ? 0 : 1]}`
}

/** Why the last line was or was not changed, in words. */
export function explain(why: string): string {
  if (why.startsWith('failed: ')) return `sent as typed, because something failed (${why.slice(8)})`
  if (/^sorted: \w+\/none$/.test(why)) return 'sent as typed, because no domain covers it'
  if (why.startsWith('sorted: ')) return 'sent as typed, because it is a question, a reply, a fix or already detailed'
  const known: Record<string, string> = {
    raw: 'you asked for it as typed',
    brief: 'it was already a brief',
    quiet: 'you said no earlier in this session',
    'nothing to ask': 'there was nothing only you could decide',
    'questions off': 'questions are off, and in a project with notes it only ever asks',
    'no rules': 'the notes of this project hold no rules to check',
    'changes nothing': 'it is a question or a command, so it breaks no rule',
    'no rule broken': 'it breaks no rule in the notes of this project',
    'no check': 'the rule check gave no answer in time',
    reply: 'it is a short reply',
    link: 'it is only a link',
    long: 'it is already long',
    dismissed: 'you closed the question',
    'said no': 'you said no',
    'switch declined': 'you kept it as typed',
    'no such pack': 'there is no domain with that name',
    'no packs': 'no domain loaded',
  }
  if (why === 'rule') return 'sent with your answer about a rule in your notes'
  return known[why] ? `sent as typed, because ${known[why]}` : 'turned into a brief'
}

export type Now = { session: Session; settings: Settings; isOff: boolean; packs: Pack[]; drafts: Pack[]; problems: string[] }

export function showStatus(now: Now): string {
  const { session, packs, settings } = now
  const pack = packs.find(one => one.id === session.domain)
  const facts = Object.entries(session.facts)
  const lines = [
    `Prompt Lens: ${now.isOff ? 'off' : session.isQuiet ? 'quiet for this session (you said no)' : 'on'}`,
    `Domain: ${pack ? titleOf(pack, packs) : 'not chosen yet'}`,
    `Settings: ${Object.entries(settings).map(([name, value]) => `${name} ${value ? 'on' : 'off'}`).join(', ')}`,
  ]
  if (session.why) lines.push(`Last line: ${explain(session.why)}`)
  if (session.project) lines.push(`Project: ${session.project}`)
  if (facts.length) lines.push(`Remembered: ${facts.map(([id, value]) => `${id} = ${value}`).join(', ')}`)
  if (now.drafts.length) lines.push(`Drafts to approve: ${now.drafts.map(one => one.name).join(', ')}`)
  if (now.problems.length) lines.push('Domains that did not load:', ...now.problems.map(one => `- ${one}`))
  lines.push('', HELP)
  return lines.join('\n')
}

export function showDomains(packs: Pack[], drafts: Pack[]): string {
  return [
    ...packs.map(one => `${titleOf(one, packs)} (${one.topics.length} ${one.topics.length === 1 ? 'topic' : 'topics'})\n  ${one.description}`),
    ...drafts.map(one => `${one.name} (draft: /lens approve ${one.id})`),
    'To add one: /lens new <domain>',
  ].join('\n')
}

export function showStats(stats: Stats, packs: Pack[]): string {
  const rows = Object.entries(stats).sort(([, a], [, b]) => b - a)
  const total = rows.reduce((sum, [, count]) => sum + count, 0)
  if (!total) return 'No briefs yet. Type a rough line, such as: add a health bar'
  const name = (id: string) => { const pack = packs.find(one => one.id === id); return pack ? titleOf(pack, packs) : id === 'rule' ? 'Rules in your notes' : id }
  return [`${total} ${total === 1 ? 'brief' : 'briefs'} written on this computer.`, ...rows.map(([id, count]) => `- ${name(id)}: ${count}`)].join('\n')
}
