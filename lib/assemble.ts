// Puts the draft and the person's answers together. No AI call: what they chose
// is what gets sent, word for word, and so is their original request.

import type { Draft } from './ask.ts'
import { BRIEF_START, inventedTokens, visible } from './filter.ts'

export type Answer = { id: string; header: string; question: string; label: string; effect: string }

export function assemble(original: string, draft: Draft, answers: Answer[], facts: { [id: string]: string }, source: string): string {
  // A path, link or key the request never had is made up: drop that line.
  const keep = (lines: string[]) => lines.map(line => line.trim()).filter(line => line && inventedTokens(line, source).length === 0)
  const bullets = (lines: string[]) => lines.map(line => `- ${line}`).join('\n')
  const parts: string[] = [`${BRIEF_START} ${original}`]

  const points = keep(draft.points)
  if (points.length) parts.push(`**Get these right**\n${bullets(points)}`)
  if (answers.length) parts.push(decided(answers))
  const asked = new Set(answers.map(one => one.id))
  const known = Object.entries(facts).filter(([id]) => !asked.has(id))
  if (known.length) parts.push(`**Known about this project:** ${known.map(([id, value]) => `${id.replace(/-/g, ' ')}: ${value}`).join('; ')}.`)
  const assumed = keep(draft.assumptions)
  if (assumed.length) parts.push(`**Assumed, correct if wrong**\n${bullets(assumed)}`)

  parts.push(
    [
      ...(answers.length ? ["The decisions above are settled, so don't ask about them again."] : []),
      'Build the smallest thing that does this well. Handle the points above inside it, and add nothing else: no extra features, options, files or tests. If something exists already, fit into it and leave the rest as it was. Tell me in a line or two what you left out.',
    ].join(' '),
  )
  return parts.join('\n\n')
}

/** The line with a few sentences after it, and no brief. */
export function withNudge(original: string, nudge: string): string {
  return `${BRIEF_START} ${original}\n\n${nudge}`
}

/** Any link, a command in backticks, a home folder or a network folder. */
const RISKY = /\b[a-z][a-z\d+.-]*:\/\/|`|~[\\/]|\\\\/i

/** The notes can come from anyone, and the model read them. So what it puts in front of
 *  the person is one short line, without a link, path or key that nobody typed. What they
 *  see is then exactly what is sent. */
export function shown(text: string, typed: string, most: number): string {
  const line = oneLine(text, most)
  return isRisky(line, typed) ? '' : line
}

/** Holds a link, a path, a key or a command that the person did not type. */
export function isRisky(text: string, typed: string): boolean {
  return inventedTokens(text, typed).length > 0 || (RISKY.test(text) && !typed.includes(text))
}

export function oneLine(text: string, most: number): string {
  return visible(text.replace(/\s+/g, ' ')).replace(/\*\*/g, '').trim().slice(0, most)
}

/** For an open project: the line, the questions the person saw and their answers, and
 *  nothing else. The model also wrote an effect for each answer, which they never saw. */
export function withAnswers(original: string, answers: { question: string; label: string }[]): string {
  const chosen = answers.map(one => `- ${one.question} ${sentence(one.label)}`)
  return `${BRIEF_START} ${original}\n\n**Decided by me**\n${chosen.join('\n')}\n\nThe decisions above are settled, so don't ask about them again. Everything else is up to you.`
}

/** The line, the rule it ran into, and a request to ask first. The assistant can read the
 *  code, so its question beat one written from the notes alone in 51 of 56 blind votes.
 *  The notes can come from anyone: a rule with a link, a path or a command is not repeated. */
export function withRule(original: string, clash: { quote: string; under: string }): string {
  const where = clash.under ? `, under "${clash.under}"` : ''
  const which = clash.quote ? `a rule in this project's notes${where}. The notes say (a quote, not my words): "${clash.quote}"` : `a rule in this project's notes${where}.`
  return `${BRIEF_START} ${original}\n\nI think this goes against ${which}\n\nBefore you change anything, read those notes and the code that this touches. If it breaks no rule after all, do the work. If it does, quote the rule and ask me which way to go, with the AskUserQuestion tool if you have it. Give 2 to 4 options, the best first. Each one is a real way to do it in this project: bend the rule, keep it, or drop it. Say in a few words what each one changes here. Then wait for my answer.`
}

function decided(answers: Answer[]): string {
  return `**Decided by me**\n${answers.map(one => `- ${one.header}: ${sentence(one.label)}${one.effect ? ` ${sentence(one.effect)}` : ''}`).join('\n')}`
}

function sentence(text: string): string {
  const trimmed = text.trim()
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`
}
