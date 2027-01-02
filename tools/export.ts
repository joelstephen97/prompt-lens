// node tools/export.ts: writes the packs for places that have no Enter hook.
// .agents/skills/prompt-lens: a skill for any AI agent. exports/*.txt: text for a
// tool's custom instructions. agents/filter.mjs: the free check, as plain
// JavaScript for the Enter hooks of other agents. --check fails if they are out of date.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { stripTypeScriptTypes } from 'node:module'
import { dirname } from 'node:path'
import { loadPacks, renderPack, titleOf } from '../lib/packs.ts'
import type { Pack } from '../lib/packs.ts'
import { ROOT, reader } from './node.ts'

const { packs, problems } = await loadPacks(reader, `${ROOT}/packs`)
if (problems.length) throw new Error(problems.join('\n'))
const files: Record<string, string> = {}
const slug = (pack: Pack) => pack.id.replace(/\//g, '-')

// Where agents look for skills. Not `skills/`: Claude Code would load it beside the
// Enter hook, and one request could get two briefs.
const SKILL = '.agents/skills/prompt-lens'

const RULES = `1. **In a project with a README, agent rules or design notes:** read them and the code, then do the request. Write no brief. But if the request would break a rule or a non-goal written there, stop before you change anything. Quote that rule, offer two or three ways to go (bend the rule, keep it, or drop it), and wait for the answer.
2. **Where code exists but no notes:** write no brief and ask nothing. First find what usually goes wrong with exactly this, and where it meets the code that is there. Handle that inside the thing they asked for, and add nothing else.
3. **For something new:** ask one question first, and only if the request is short or vague. "Quick" means small, with the usual mistakes avoided. "Solid" means you cover what an expert would insist on. "As typed" means you leave it alone, and do not offer again.
4. **For "solid":** ask at most 2 more questions, and only where two people who type this same line would want clearly different results. Use the decision bank, recommended option first. Then tell them in 3 to 6 short points what you will get right, and do the work.
5. Say nothing about Prompt Lens for a question, a reply, a bug report, a go-ahead, or a request that already says what finished looks like.

Each point is about the very thing they asked for. Leave out what any strong programmer does anyway, and never add a feature, page, setting or file that they did not ask for. Build the smallest thing that does it well. Copy paths, links, code and names exactly.`

files[`${SKILL}/SKILL.md`] = `---
name: prompt-lens
description: Expert knowledge for a short or vague request. Use when someone asks to make, plan, add, change or improve something in a few words, such as "character should be able to run" or "add login", and the subject is ${packs.map(pack => pack.name.toLowerCase()).join(', ')}. Gives what an expert would check, what people forget and the questions to ask, so the first result is closer to what they want.
---

# Prompt Lens

${RULES}

## Domains

Read the one file that fits before you start.

${packs.map(pack => `- **${titleOf(pack, packs)}** (\`references/${slug(pack)}.md\`): ${pack.description} Suggested by: ${pack.signals.join(', ')}.`).join('\n')}
`
for (const pack of packs) {
  files[`${SKILL}/references/${slug(pack)}.md`] = `# ${titleOf(pack, packs)}\n\nWrite as ${pack.expert}.\n\n${renderPack(pack)}\n${pack.examples.trim() ? `\n# Worked examples\n\n${pack.examples.trim()}\n` : ''}`
  const parent = packs.find(one => one.id === pack.parent)
  const own = parent ? pack.topics.filter(topic => !parent.topics.some(one => one.topic === topic.topic)) : pack.topics
  files[`exports/${slug(pack)}.txt`] = `You are ${pack.expert}. Before acting on a request about ${titleOf(pack, packs)}, think of what you would insist on.

${RULES}

What people often miss, by topic${parent ? ` (use together with the ${parent.name} text)` : ''}:
${own.map(topic => ({ name: topic.topic, lines: [...topic.must_cover, ...topic.often_forgotten] })).filter(one => one.lines.length).map(one => `- ${one.name}: ${one.lines.join(', ')}.`).join('\n')}
`
}

const filter = await readFile(`${ROOT}/lib/filter.ts`, 'utf8')
files['agents/filter.mjs'] = `// Written by tools/export.ts from lib/filter.ts. Change that file, not this one.\n${stripTypeScriptTypes(filter.replace(/\r\n/g, '\n')).replace(/[ \t]+$/gm, '')}`

const isCheck = process.argv.includes('--check')
if (!isCheck) for (const old of ['exports', SKILL]) await rm(`${ROOT}/${old}`, { recursive: true, force: true })
for (const [name, text] of Object.entries(files)) {
  const path = `${ROOT}/${name}`
  if (isCheck) {
    const now = await readFile(path, 'utf8').catch(() => '')
    if (now.replace(/\r\n/g, '\n') !== text) throw new Error(`${name} is out of date: run node tools/export.ts`)
  } else {
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, text)
  }
}
console.log(isCheck ? 'exports are current' : Object.entries(files).map(([name, text]) => `${name} (${text.length} characters)`).join('\n'))
