// The rule check as a few sentences for the agent's own notes. It costs nothing and works
// in every agent. In our test it stopped almost as many lines as the check on Enter.

import type { Reader } from './packs.ts'

export const RULE_LINE = "Before you change anything, compare my request with the rules in this project's README and design notes (look in docs/ too). If it breaks one of them, don't start. Quote the rule and ask me which way to go: bend the rule, keep it, or drop it. If it breaks no rule, just do the work and don't mention this check."
const HEADING = '## Check my request against the rules'

export type Change = { path: string; name: string; text: string }

/** What to write so that every agent in this project reads the line once. It changes files
 *  that exist, and starts a CLAUDE.md only when there is none of them. Writes nothing. */
export async function ruleLineChanges(reader: Reader, root: string): Promise<{ changes: Change[]; isThere: boolean }> {
  const top = await reader.list(root).catch(() => [])
  const found: Change[] = []
  for (const wanted of ['AGENTS.md', 'CLAUDE.md']) {
    const file = top.find(one => !one.isDirectory && one.name.toLowerCase() === wanted.toLowerCase())
    // A link can lead out of the project, so its target is not ours to change.
    if (!file) continue
    if (file.isLink) return { changes: [], isThere: false }
    found.push({ path: `${root}/${file.name}`, name: file.name, text: await reader.read(`${root}/${file.name}`) })
  }
  const agents = found.find(one => /^agents/i.test(one.name))
  // A CLAUDE.md that imports AGENTS.md already passes everything on.
  const needed = found.filter(one => !(agents && one !== agents && /(^|\s)@(\.\/)?AGENTS\.md\b/i.test(one.text)))
  const missing = needed.filter(one => !one.text.includes(RULE_LINE))
  if (found.length === 0) return { changes: [{ path: `${root}/CLAUDE.md`, name: 'CLAUDE.md', text: `${HEADING}\n\n${RULE_LINE}\n` }], isThere: false }
  return {
    isThere: missing.length === 0,
    changes: missing.map(one => {
      const end = one.text.includes('\r\n') ? '\r\n' : '\n'
      const body = one.text.replace(/\s+$/, '')
      return { ...one, text: `${body}${body ? end + end : ''}${HEADING}${end}${end}${RULE_LINE}${end}` }
    }),
  }
}
