// The free check, before any AI call: is this a prompt worth looking at?

/** Words that only ever make up a reply: "yes go ahead", "ok do it", "next". */
const REPLY = new Set(
  `yes y yep yeah yup no n nope ok okay k sure fine good great nice cool perfect thanks thank you ty please pls
  continue go ahead on do it that this all them both same again next done stop wait start proceed implement
  approved approve confirmed confirm correct right agreed looks lgtm the above changes a b c d e f and so then now
  i have restarted retry try`.split(/\s+/),
)

const MAX_WORDS = 300

/** How every brief starts, so one that comes back is never refined again. */
export const BRIEF_START = '**Original request:**'

export type Passed = 'empty' | 'command' | 'raw' | 'brief' | 'reply' | 'link' | 'long'

/** Why the prompt goes straight through, or null when it is worth a look. */
export function passReason(text: string): Passed | null {
  const trimmed = text.trim()
  if (!trimmed) return 'empty'
  if (isRaw(trimmed)) return 'raw'
  if (trimmed.startsWith(BRIEF_START)) return 'brief'
  if (/^[\/!#]/.test(trimmed)) return 'command'
  const words = trimmed.toLowerCase().split(/\s+/)
  if (words.every(word => /^(https?:\/\/|[a-z]:\\)\S+$/.test(word))) return 'link'
  const bare = words.map(word => word.replace(/[^a-z0-9]/g, '')).filter(Boolean)
  if (bare.length === 0 || bare.every(word => REPLY.has(word) || /^\d+$/.test(word))) return 'reply'
  // A long prompt is already a brief, and a pasted document is not a request.
  if (words.length > MAX_WORDS || /```[\s\S]{400,}```/.test(trimmed)) return 'long'
  return null
}

export function isRaw(text: string): boolean {
  return /^\s*raw:/i.test(text)
}

export function withoutRaw(text: string): string {
  return text.replace(/^\s*raw:\s*/i, '')
}

/** "ask: add a shop" wants the questions, wherever it is typed. */
export function isAskedFor(text: string): boolean {
  return /^\s*ask:\s*\S/i.test(text)
}

export function withoutAsk(text: string): string {
  return text.replace(/^\s*ask:\s*/i, '')
}

/** A plain question, or running what exists: neither can break a written rule.
 *  "why not add tabs" and "how about a timer" are requests, so they stay. */
export function changesNothing(text: string): boolean {
  const line = text.trim().toLowerCase()
  if (/^(how about|what about|what if|why not|why don'?t|why can'?t)\b/.test(line)) return false
  // "when someone wins show a star" is a request, and "when does it save" is not.
  if (/^(when|where|who|which)\b/.test(line) && !/\?$/.test(line) && !/^(when|where|who|which)('s)?( \w+)? (is|are|was|were|do|does|did|can|could|should|will|would|has|have)\b/.test(line)) return false
  return /^(what|why|how|where|when|who|which|explain)\b/.test(line) || /^(commit|git|run the (tests?|build|linter?|app|game))\b/.test(line)
}

/** Words that state a rule. Notes without one have nothing to break. */
export const RULE_WORDS = /\b(never|must|no|not|only|always|cannot|without|avoid|non-goals?|anti-goals?|rules?|principles?)\b|n['\u2019]t\b/i

/** Long tokens mixing letters and digits: API keys, hashes, tokens. */
const KEYLIKE = /\b(?=[A-Za-z0-9_-]*\d)(?=[A-Za-z0-9_-]*[A-Za-z])[A-Za-z0-9_-]{16,}\b/g
const URL = /\bhttps?:\/\/[^\s<>"'`)\]]+/g
const WINPATH = /\b[A-Za-z]:[\\/][^\s"'`<>|*?]+/g

/** Without the characters that no screen shows: text from a stranger can hide words in them. */
export function visible(text: string): string {
  return text.replace(/[\p{C}\p{Default_Ignorable_Code_Point}]/gu, '')
}

/** Keys are hidden from the extra AI calls; the real text is still sent. */
export function maskKeys(text: string): string {
  const kept: string[] = []
  const hidden = text.replace(new RegExp(`${URL.source}|${WINPATH.source}`, 'g'), hit => `\u0000${kept.push(hit) - 1}\u0000`).replace(KEYLIKE, '[key]')
  return hidden.replace(/\u0000(\d+)\u0000/g, (_, i) => kept[Number(i)]!)
}

/** No hyphens here: "60-frames-per-second" in a brief is not a key. */
const SECRET = /\b(?=\w*\d)(?=\w*[A-Za-z])\w{20,}\b/g

/** Links, paths and keys in `text` that `source` never contained. */
export function inventedTokens(text: string, source: string): string[] {
  const hits = [URL, WINPATH, SECRET].flatMap(pattern => text.match(pattern) ?? [])
  return hits.map(hit => hit.replace(/[.,;:!?]+$/, '')).filter(hit => !source.includes(hit))
}
