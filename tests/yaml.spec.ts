import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { parseYaml, quoteYaml } from '../lib/yaml.ts'
import { ROOT } from '../tools/node.ts'

test('reads maps, lists, inline lists, quotes and comments', () => {
  const text = `# top\nname: Web game # note\nlist: [a b, "c, d", 'it''s']\nrows:\n  - id: x\n    n: 1.5\n  - id: y\nplain:\n  - one | two\n  - "with: colon"\non: true\n`
  assert.deepEqual(parseYaml(text), {
    name: 'Web game', list: ['a b', 'c, d', "it's"], rows: [{ id: 'x', n: '1.5' }, { id: 'y' }], plain: ['one | two', 'with: colon'], on: true,
  })
})

test('says where a mistake is', () => {
  assert.throws(() => parseYaml('a: 1\na: 2', 'p.yaml'), /p\.yaml:2: "a" appears twice/)
  assert.throws(() => parseYaml('a: [b', 'p.yaml'), /p\.yaml:1: a \[list\] must close/)
  assert.throws(() => parseYaml('- see: this: that', 'p.yaml'), /put quotes/)
  assert.throws(() => parseYaml('a:\n\t- b', 'p.yaml'), /tabs/)
})

test('text written by quoteYaml reads back the same', () => {
  for (const one of ['plain', 'a: b', 'x, y', 'say "hi"', 'back\\slash', '# no', 'yes', '12', '[a]']) {
    assert.deepEqual(parseYaml(`k: ${quoteYaml(one)}\nl: [${quoteYaml(one)}, z]`), { k: one, l: [one, 'z'] })
  }
})

test('agrees with PyYAML on every pack file', () => {
  const files = readdirSync(`${ROOT}/packs`, { recursive: true, encoding: 'utf8' }).filter(name => name.endsWith('.yaml')).map(name => `${ROOT}/packs/${name}`)
  assert.ok(files.length > 25)
  // Numbers and dates stay text here, so PyYAML is told to do the same.
  const script = `import sys,json,yaml
class L(yaml.SafeLoader): pass
L.yaml_implicit_resolvers={k:[r for r in v if r[0]=='tag:yaml.org,2002:bool'] for k,v in yaml.SafeLoader.yaml_implicit_resolvers.items()}
print(json.dumps([yaml.load(open(f,encoding='utf-8'),L) for f in json.load(sys.stdin)]))`
  const theirs = JSON.parse(execFileSync('python', ['-c', script], { input: JSON.stringify(files), encoding: 'utf8', maxBuffer: 1e8 }))
  files.forEach((file, i) => assert.deepEqual(parseYaml(readFileSync(file, 'utf8'), file), theirs[i], file))
})
