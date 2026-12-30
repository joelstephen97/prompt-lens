// Puts the draft and the person's answers together. No AI call: what they chose
// is what gets sent, word for word, and so is their original request.

import type { Draft } from './ask.ts'
import { BRIEF_START, inventedTokens } from './filter.ts'

export type Answer = { id: string; header: string; label: string; effect: string }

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
    parts.push(`**Decided by me**\n${bullets(answers.map(one => `${one.header}: ${sentence(one.label)}${one.effect ? ` ${sentence(one.effect)}` : ''}`))}`)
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

function sentence(text: string): string {
  const trimmed = text.trim()
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`
}
