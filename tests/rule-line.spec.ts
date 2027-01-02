import assert from 'node:assert/strict'
import test from 'node:test'
import { RULE_LINE, ruleLineChanges } from '../lib/rule-line.ts'
import type { Reader } from '../lib/packs.ts'

const folder = (files: Record<string, string>, links: string[] = []): Reader => ({
  list: async () => Object.keys(files).map(name => ({ name, isDirectory: false, isLink: links.includes(name) })),
  read: async path => files[path.split('/').pop()!]!,
})
const names = async (reader: Reader) => (await ruleLineChanges(reader, '/p')).changes.map(one => one.name)

test('the line goes into every notes file there is, once', async () => {
  assert.deepEqual(await names(folder({ 'AGENTS.md': 'a', 'CLAUDE.md': 'b', 'README.md': 'c' })), ['AGENTS.md', 'CLAUDE.md'])
  const { changes } = await ruleLineChanges(folder({ 'AGENTS.md': '# Mine\n\nKeep it small.\n\n' }), '/p')
  assert.equal(changes[0]!.text, `# Mine\n\nKeep it small.\n\n## Check my request against the rules\n\n${RULE_LINE}\n`)
  assert.deepEqual(await ruleLineChanges(folder({ 'AGENTS.md': changes[0]!.text }), '/p'), { changes: [], isThere: true })
})
test('a CLAUDE.md that imports AGENTS.md is left alone', async () => {
  assert.deepEqual(await names(folder({ 'AGENTS.md': 'a', 'CLAUDE.md': '@AGENTS.md\n' })), ['AGENTS.md'])
  assert.deepEqual(await names(folder({ 'CLAUDE.md': '@AGENTS.md\n' })), ['CLAUDE.md'])
})
test('with no notes file it starts a CLAUDE.md', async () => {
  assert.deepEqual((await ruleLineChanges(folder({ 'README.md': 'x' }), '/p')).changes.map(one => one.path), ['/p/CLAUDE.md'])
})
test('it never writes through a link, and keeps Windows line ends', async () => {
  assert.deepEqual(await ruleLineChanges(folder({ 'CLAUDE.md': 'x' }, ['CLAUDE.md']), '/p'), { changes: [], isThere: false })
  const { changes } = await ruleLineChanges(folder({ 'CLAUDE.md': 'a\r\nb\r\n' }), '/p')
  assert.equal(/[^\r]\n/.test(changes[0]!.text), false)
})
