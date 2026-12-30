import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { packFiles } from '../lib/newpack.ts'
import { checkPack, findPack, loadPacks, titleOf } from '../lib/packs.ts'
import type { Reader } from '../lib/packs.ts'
import { ROOT, reader } from '../tools/node.ts'

const { packs, problems } = await loadPacks(reader, `${ROOT}/packs`)

/** A folder held in memory. */
export function memory(files: Record<string, string>): Reader {
  return {
    async list(path) {
      const names = new Map<string, boolean>()
      for (const file of Object.keys(files)) {
        if (!file.startsWith(`${path}/`)) continue
        const [name, ...rest] = file.slice(path.length + 1).split('/')
        names.set(name, rest.length > 0 || (names.get(name) ?? false))
      }
      return [...names].map(([name, isDirectory]) => ({ name, isDirectory }))
    },
    async read(path) {
      if (!(path in files)) throw new Error(`missing ${path}`)
      return files[path]
    },
  }
}

const TINY = {
  'p/tiny/pack.yaml': 'name: Tiny\ndescription: d\nexpert: an expert\nsignals: [t]\n',
  'p/tiny/topics/one.yaml': 'title: One\ntopics:\n  - topic: a\n    you_might_say: [x]\n    experts_say: [y]\n    must_cover: [z]\n    decisions: [q]\n',
  'p/tiny/decisions.yaml': '- id: q\n  header: Q\n  ask: Which?\n  options:\n    - L | do l\n    - R | do r\n',
  'p/tiny/checks.yaml': 'one:\n  - works\n',
}

test('every shipped pack is complete', () => {
  assert.deepEqual(problems, [])
  assert.deepEqual(packs.flatMap(pack => checkPack(pack, packs)), [])
  assert.deepEqual(packs.map(pack => pack.id).sort(), ['game-dev', 'game-dev/web', 'quant', 'software-dev', 'software-dev/web-apps'])
})

test('a sub-pack adds to its parent', () => {
  const web = packs.find(pack => pack.id === 'game-dev/web')!
  const game = packs.find(pack => pack.id === 'game-dev')!
  assert.ok(web.topics.some(topic => topic.topic === 'run') && web.topics.some(topic => topic.topic === 'touch-controls'))
  assert.ok(!game.topics.some(topic => topic.topic === 'touch-controls'))
  assert.match(web.decisions.find(one => one.id === 'engine')!.options[0].label, /Phaser/)
  assert.match(game.decisions.find(one => one.id === 'engine')!.options[0].label, /Godot/)
})

test('the same topic in a sub-pack is merged, not replaced', async () => {
  const { packs: two } = await loadPacks(memory({ ...TINY,
    'p/tiny/sub/pack.yaml': 'name: Sub\ndescription: d\nsignals: [s]\n',
    'p/tiny/sub/topics/one.yaml': 'title: One\ntopics:\n  - topic: a\n    must_cover: [extra]\n',
  }), 'p')
  assert.deepEqual(two.find(one => one.id === 'tiny/sub')!.topics[0].must_cover, ['z', 'extra'])
  assert.deepEqual(two.find(one => one.id === 'tiny')!.topics[0].must_cover, ['z'])
})

test('a new domain needs only a folder, and no code names a domain', async () => {
  const { packs: one } = await loadPacks(memory(TINY), 'p')
  assert.deepEqual(checkPack(one[0], one), [])
  for (const dir of ['lib', 'hooks']) {
    for (const file of readdirSync(`${ROOT}/${dir}`).filter(name => name.endsWith('.ts') && !name.endsWith('.test.ts'))) {
      assert.doesNotMatch(readFileSync(`${ROOT}/${dir}/${file}`, 'utf8'), /game-dev|software-dev|web-apps|quant/, file)
    }
  }
})

test('one broken pack does not take the others down', async () => {
  const loaded = await loadPacks(memory({ ...TINY, 'p/bad/pack.yaml': 'name: [oops' }), 'p')
  assert.equal(loaded.packs.length, 1)
  assert.match(loaded.problems[0], /bad\/pack\.yaml:1/)
})

test('the checker names what is missing', async () => {
  const { packs: one } = await loadPacks(memory({ ...TINY, 'p/tiny/decisions.yaml': '- id: other\n  header: A header too long\n  ask: Which\n  options:\n    - only\n' }), 'p')
  const said = checkPack(one[0], one).join('\n')
  for (const part of [/not in decisions\.yaml/, /question mark/, /1 to 12/, /2 to 4 options/, /not used by any topic/]) assert.match(said, part)
})

test('packs are found by the names people use', () => {
  for (const [said, id] of [['web game', 'game-dev/web'], ['game', 'game-dev'], ['Game development > Web game', 'game-dev/web'], ['web-apps', 'software-dev/web-apps'], ['software', 'software-dev']]) {
    assert.equal(findPack(said, packs)?.id, id, said)
  }
  assert.equal(findPack('cooking', packs), undefined)
  assert.equal(titleOf(packs.find(pack => pack.id === 'game-dev/web')!, packs), 'Game development > Web game')
})

test('a drafted pack loads, passes the checker and stays a draft', async () => {
  const files = packFiles({
    description: 'Cooking: at home', expert: 'a chef', aliases: ['food'], signals: ['recipe'], misleading: [],
    areas: [{ title: 'Heat & time', done_when: ['centre is 74 C'], topics: [{ topic: 'Sear', you_might_say: ['brown it'], experts_say: ['Maillard reaction'], must_cover: ['pan heat, oil'], often_forgotten: [], decisions: ['Doneness'] }] }],
    decisions: [{ id: 'Doneness', header: 'Doneness level', ask: 'How done?', when: 'cooking: meat', options: [{ label: 'Medium', effect: 'Stop at 60 C.' }, { label: 'Well', effect: 'Stop at 71 C.' }] }],
  }, 'cooking')
  const { packs: made, problems: bad } = await loadPacks(memory(Object.fromEntries(Object.entries(files).map(([name, text]) => [`p/cooking/${name}`, text]))), 'p')
  assert.deepEqual(bad, [])
  assert.deepEqual(checkPack(made[0], made), [])
  assert.equal(made[0].isDraft, true)
  assert.equal(made[0].decisions[0].options[0].effect, 'Stop at 60 C.')
})

test('exports are up to date with the packs', () => {
  execFileSync(process.execPath, ['--no-warnings', `${ROOT}/tools/export.ts`, '--check'])
})
