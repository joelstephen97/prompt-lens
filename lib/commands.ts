import type { Session } from './flow.ts'
import { titleOf } from './packs.ts'
import type { Pack } from './packs.ts'

export type Command =
  | { kind: 'status' | 'on' | 'off' | 'forget' | 'last' | 'help' }
  | { kind: 'domain' | 'new' | 'approve'; name: string }

export const HELP = `/lens                    what is on, the domain, and remembered facts
/lens on | off           turn it on or off everywhere
/lens domain <name>      choose the domain yourself, such as: web game
/lens last               your last line beside what was sent
/lens forget             forget this session's domain, decisions and project facts
/lens new <domain>       draft a pack for a new domain
/lens approve <domain>   start using a draft
raw: <prompt>            send one prompt exactly as typed`

export function readCommand(args: string): Command {
  const [word = '', ...rest] = args.trim().split(/\s+/)
  const name = rest.join(' ')
  switch (word.toLowerCase()) {
    case '':
    case 'status':
      return { kind: 'status' }
    case 'on':
    case 'off':
    case 'forget':
    case 'last':
      return { kind: word.toLowerCase() as 'on' | 'off' | 'forget' | 'last' }
    case 'domain':
    case 'new':
    case 'approve':
      return name ? { kind: word.toLowerCase() as 'domain' | 'new' | 'approve', name } : { kind: 'help' }
    default:
      return { kind: 'help' }
  }
}

export function showStatus(now: { session: Session; isOff: boolean; packs: Pack[]; drafts: Pack[]; problems: string[] }): string {
  const { session, packs } = now
  const pack = packs.find(one => one.id === session.domain)
  const facts = Object.entries(session.facts)
  const lines = [
    `Prompt Lens: ${now.isOff ? 'off' : session.isQuiet ? 'quiet for this session (you said no)' : 'on'}`,
    `Domain: ${pack ? titleOf(pack, packs) : 'not chosen yet'}`,
  ]
  if (session.project) lines.push(`Project: ${session.project}`)
  if (facts.length) lines.push(`Remembered: ${facts.map(([id, value]) => `${id} = ${value}`).join(', ')}`)
  lines.push(`Packs: ${packs.map(one => titleOf(one, packs)).join(', ')}`)
  if (now.drafts.length) lines.push(`Drafts to approve: ${now.drafts.map(one => one.name).join(', ')}`)
  if (now.problems.length) lines.push('Packs that did not load:', ...now.problems.map(one => `- ${one}`))
  lines.push('', HELP)
  return lines.join('\n')
}
