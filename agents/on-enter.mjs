// The Enter hook for agents that cannot replace a line, only add a note to it.
// It reads the event on stdin and prints that note, or nothing. No AI call, no
// network. Whatever goes wrong, the person's line is sent as they typed it.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { passReason } from './filter.mjs'

const SKILL = join(dirname(dirname(fileURLToPath(import.meta.url))), '.agents', 'skills', 'prompt-lens', 'SKILL.md')

export function noteFor(event, skill = SKILL) {
  if (typeof event?.prompt !== 'string' || passReason(event.prompt) || !existsSync(skill)) return null
  // `$skill` and `@file` already say what to use.
  if (/^\s*[$@]/.test(event.prompt)) return null
  return {
    hookSpecificOutput: {
      hookEventName: event.hook_event_name ?? 'UserPromptSubmit',
      additionalContext: `Prompt Lens: if this message is a short or vague request to make, plan, add, change or improve something, read ${skill} before you start and follow it. If it is a question, a reply, a bug report or already detailed, or the person has turned Prompt Lens down in this conversation, ignore this note and do not mention it.`,
    },
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    const note = noteFor(JSON.parse(readFileSync(0, 'utf8').replace(/^\uFEFF/, '')))
    if (note) process.stdout.write(JSON.stringify(note))
  } catch {
    // Say nothing: the line goes through as typed.
  }
}
