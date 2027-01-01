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

const RULES = `0. If you are in a project that has a README, agent rules or design notes, don't write a brief, unless the person asks for one. Read those notes and the code, then do the request. But if the request would break a rule or a non-goal written there, stop first: quote that rule, offer two or three ways to go, and wait for the answer. Skip the steps below.
1. Decide if the request needs a brief. It does when it is short or vague, and asks you to make, plan, add, change or improve something. It does not when it is a question, a reply or a bug report, or when it already says what finished looks like. If it does not, do the request and say nothing about Prompt Lens.
2. Pick the domain from the request and the conversation. Tell the person which one you picked and ask if it is right. Offer "no, take it as written". If they say no, do the request as written and do not offer again. If they say yes, do not ask again in this conversation.
3. Ask at most 4 questions. Ask only what changes the result and has no answer yet. Use the decision bank and put the recommended option first.
4. Show the brief in this order: the original request word for word, the goal, sections of precise points, what the person decided, what you assumed, what is out of scope, and the "done when" checks.
5. Do the work from that brief.

How to write the brief: keep to what the person asked for. A point belongs only if the result is wrong or unfinished without it. Put extra features and polish in "out of scope". Give a starting number where an expert has one. Copy paths, links, code and names exactly. When something already exists, fit the change into it and leave the rest as it was.`

files[`${SKILL}/SKILL.md`] = `---
name: prompt-lens
description: Expert knowledge for a short or vague request. Use when someone asks to make, plan, add, change or improve something in a few words, such as "character should be able to run" or "add login", and the subject is ${packs.map(pack => pack.name.toLowerCase()).join(', ')}. Gives the expert terms, the details people forget and the questions to ask, so the first result is closer to what they want.
---

# Prompt Lens

${RULES}

## Domains

Read the one file that fits before writing the brief.

${packs.map(pack => `- **${titleOf(pack, packs)}** (\`references/${slug(pack)}.md\`): ${pack.description} Suggested by: ${pack.signals.join(', ')}.`).join('\n')}
`
for (const pack of packs) {
  files[`${SKILL}/references/${slug(pack)}.md`] = `# ${titleOf(pack, packs)}\n\nWrite as ${pack.expert}.\n\n${renderPack(pack)}\n\n# Worked examples\n\n${pack.examples.trim()}\n`
  const parent = packs.find(one => one.id === pack.parent)
  const own = parent ? pack.topics.filter(topic => !parent.topics.some(one => one.topic === topic.topic)) : pack.topics
  files[`exports/${slug(pack)}.txt`] = `You are ${pack.expert}. Before acting on a request about ${titleOf(pack, packs)}, turn it into the brief you would have written.

${RULES}

What to cover, by topic${parent ? ` (use together with the ${parent.name} text)` : ''}:
${own.map(topic => `- ${topic.topic}: ${topic.must_cover.join(', ')}.${topic.often_forgotten.length ? ` Often forgotten: ${topic.often_forgotten.join(', ')}.` : ''}`).join('\n')}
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
