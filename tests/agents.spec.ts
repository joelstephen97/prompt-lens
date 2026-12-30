// The Enter hook other agents run, as they run it: a process fed JSON on stdin.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { ROOT } from '../tools/node.ts'

const enter = (input: string) => {
  const out = spawnSync(process.execPath, [`${ROOT}/agents/on-enter.mjs`], { input, encoding: 'utf8' })
  assert.equal(out.status, 0, out.stderr)
  assert.equal(out.stderr, '')
  return out.stdout
}
const event = (prompt: string) => JSON.stringify({ hook_event_name: 'UserPromptSubmit', session_id: 's', cwd: '/', prompt })
const json = (file: string) => JSON.parse(readFileSync(`${ROOT}/${file}`, 'utf8'))

test('a short request gets a note that points at the skill', () => {
  const { hookSpecificOutput: out } = JSON.parse(enter(event('character should be able to run')))
  assert.equal(out.hookEventName, 'UserPromptSubmit')
  const file = /read (.+SKILL\.md) before/.exec(out.additionalContext)?.[1]
  assert.ok(file && existsSync(file), out.additionalContext)
})

test('replies, commands, raw lines, named skills and bad input add nothing', () => {
  for (const line of ['yes', '/status', 'raw: add coins', '$prompt-lens add coins', '@file.ts add a test', '**Original request:** add coins']) assert.equal(enter(event(line)), '', line)
  for (const input of ['', 'not json', '{}', 'null', '{"prompt":5}']) assert.equal(enter(input), '', input)
})

test('every manifest names the same version, and every file it points at is there', () => {
  const { version } = json('.claude-plugin/plugin.json')
  const codex = json('.codex-plugin/plugin.json')
  assert.equal(codex.version, version)
  for (const file of [codex.skills, codex.hooks, codex.interface.logo, codex.interface.composerIcon]) assert.ok(existsSync(`${ROOT}/${file}`), file)
  for (const words of [codex.interface.shortDescription, codex.interface.displayName]) assert.ok(words.length <= 30, words)
  assert.match(readFileSync(`${ROOT}/CHANGELOG.md`, 'utf8'), new RegExp(`^## ${version.replaceAll('.', '\\.')}$`, 'm'))
})

test('the skill follows the open format', () => {
  const text = readFileSync(`${ROOT}/.agents/skills/prompt-lens/SKILL.md`, 'utf8')
  const [, name, description] = /^---\nname: (.+)\ndescription: (.+)\n---\n/.exec(text.replace(/\r\n/g, '\n')) ?? []
  assert.equal(name, 'prompt-lens')
  assert.ok(description && description.length <= 1024, `${description?.length} characters`)
  for (const [, file] of text.matchAll(/`(references\/[^`]+)`/g)) assert.ok(existsSync(`${ROOT}/.agents/skills/prompt-lens/${file}`), file)
})

test('links and anchors in the front pages work', () => {
  const slug = (title: string) => title.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s/g, '-')
  for (const page of ['README.md', 'INSTALL.md', 'AGENTS.md', 'CHANGELOG.md']) {
    const text = readFileSync(`${ROOT}/${page}`, 'utf8')
    for (const [, link] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?|mailto):/.test(link!)) continue
      const [file, anchor] = link!.split('#')
      const target = `${ROOT}/${file || page}`
      assert.ok(existsSync(target), `${page}: ${link}`)
      if (anchor) assert.ok([...readFileSync(target, 'utf8').matchAll(/^#+ (.+)$/gm)].some(([, title]) => slug(title!) === anchor), `${page}: ${link}`)
    }
  }
})
