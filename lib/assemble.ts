// Puts the draft and the person's answers together. No AI call: what they chose
// is what gets sent, word for word, and so is their original request.

import type { Draft } from './ask.ts'
import { BRIEF_START, inventedTokens, visible } from './filter.ts'

export type Answer = { id: string; header: string; question: string; label: string; effect: string }

export function assemble(original: string, draft: Draft, answers: Answer[], facts: { [id: string]: string }, source: string, existing = ''): string {
  // A path, link or key the request never had is made up: drop that line.
  const keep = (lines: string[]) => lines.map(line => line.trim()).filter(line => line && inventedTokens(line, source).length === 0)
  const bullets = (lines: string[]) => lines.map(line => `- ${line}`).join('\n')
  const parts: string[] = [`${BRIEF_START} ${original}`]

  const [goal] = keep([draft.goal])
  if (goal) parts.push(`**Goal:** ${goal}`)
  for (const section of draft.sections) {
    const points = keep(section.points)
    if (points.length) parts.push(`**${section.title}**\n${bullets(points)}`)
  }
  if (answers.length) {
    parts.push(decided(answers))
  }
  const asked = new Set(answers.map(one => one.id))
  const known = Object.entries(facts).filter(([id]) => !asked.has(id))
  if (known.length) parts.push(`**Known about this project:** ${known.map(([id, value]) => `${id.replace(/-/g, ' ')}: ${value}`).join('; ')}.`)

  const assumed = keep(draft.assumptions)
  if (assumed.length) parts.push(`**Assumed, correct if wrong**\n${bullets(assumed)}`)
  const out = keep(draft.out_of_scope)
  if (out.length) parts.push(`**Out of scope:** ${out.map(line => line.replace(/\.$/, '')).join('; ')}.`)
  const done = keep(draft.done_when)
  if (done.length) parts.push(`**Done when**\n${bullets(done)}`)

  parts.push(
    [
      ...(answers.length ? ["The decisions above are settled, so don't ask about them again."] : []),
      `Check any existing ${existing || 'work'} first and stay consistent with what is there. Keep the change contained: whatever is not mentioned here should stay as it was. If something assumed above does not exist yet and the request cannot work without it, add the simplest version and say so. If a point would need a wider change than that, tell me instead of doing it.`,
    ].join(' '),
  )
  return parts.join('\n\n')
}

/** Any link, a command in backticks, a home folder or a network folder. */
const RISKY = /\b[a-z][a-z\d+.-]*:\/\/|`|~[\\/]|\\\\/i

/** The notes can come from anyone, and the model read them. So what it puts in front of
 *  the person is one short line, without a link, path or key that nobody typed. What they
 *  see is then exactly what is sent. */
export function shown(text: string, typed: string, most: number): string {
  const line = oneLine(text, most)
  return inventedTokens(line, typed).length || (RISKY.test(line) && !typed.includes(line)) ? '' : line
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

/** The line, the rule it ran into, and which way the person wants it. */
export function withRule(original: string, clash: { rule: string }, said: string, picked?: { way: string }): string {
  const stays = picked?.way === 'keep' ? '' : ' If the result no longer fits that rule as written, say so when you are done and offer to update it.'
  return `${BRIEF_START} ${original}\n\nThis runs into a rule in the project's notes: "${clash.rule}"\n**I decided:** ${sentence(said)}\n\nThat is settled, so don't ask about it again. Everything else is up to you.${stays}`
}

function decided(answers: Answer[]): string {
  return `**Decided by me**\n${answers.map(one => `- ${one.header}: ${sentence(one.label)}${one.effect ? ` ${sentence(one.effect)}` : ''}`).join('\n')}`
}

function sentence(text: string): string {
  const trimmed = text.trim()
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`
}
