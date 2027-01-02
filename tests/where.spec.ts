import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Reader } from '../lib/packs.ts'
import { projectFolder } from '../lib/where.ts'

/** A computer where these folders hold a `.git`. */
function computer(...repos: string[]) {
  const listed: string[] = []
  const reader: Reader = {
    async list(path) { listed.push(path); return [{ name: 'a.txt', isDirectory: false }, ...(repos.includes(path) ? [{ name: '.git', isDirectory: true }] : [])] },
    read: async () => { throw new Error('it reads no file') },
  }
  return { reader, listed }
}
const HOME = 'C:/Users/me'
const find = (reader: Reader, start: string, now = start, home = HOME) => projectFolder(reader, { start, now, home })

test('it finds the project that Claude moved into, from any folder inside it', async () => {
  const { reader } = computer(`${HOME}/Desktop/repos/game`)
  for (const now of ['Desktop/repos/game', 'Desktop/repos/game/src/deep/er', 'Desktop\\repos\\game\\src\\']) assert.equal(await find(reader, HOME, `${HOME}/${now}`), `${HOME}/Desktop/repos/game`, now)
})

test('home, a drive and folders that only hold projects are no project', async () => {
  const { reader } = computer(HOME, 'C:')
  for (const path of [HOME, `${HOME}/`, 'C:/', 'C:/Users', `${HOME}/Desktop`, `${HOME}/Desktop/repos`, `${HOME}/Documents/GitHub`]) assert.equal(await find(reader, path), null, path)
  assert.equal(await find(reader, HOME, `${HOME}/Desktop/repos`), null)
  const mac = computer('/Users/me')
  for (const path of ['/', '/Users', '/Users/me', '/Users/me/Downloads']) assert.equal(await find(mac.reader, path, path, '/Users/me'), null, path)
})

test('it never goes above the top folder of the project', async () => {
  const { reader, listed } = computer(`${HOME}/repos/big`, `${HOME}/repos/big/parts/one`)
  assert.equal(await find(reader, HOME, `${HOME}/repos/big/parts/one/src`), `${HOME}/repos/big/parts/one`)
  assert.deepEqual(listed, [`${HOME}/repos/big/parts/one/src`, `${HOME}/repos/big/parts/one`])
})

test('a stranger\'s copy in a temporary, hidden or package folder is not read', async () => {
  for (const path of [`${HOME}/AppData/Local/Temp/clone`, '/tmp/clone', '/private/tmp/clone', `${HOME}/.cache/clone`, `${HOME}/repos/game/node_modules/thing`]) {
    assert.equal(await find(computer(path).reader, HOME, path), null, path)
  }
  // The name of the home folder itself says nothing.
  assert.equal(await find(computer('/home/temp/game').reader, '/home/temp', '/home/temp/game', '/home/temp'), '/home/temp/game')
  // Started there by the person, it is theirs to trust.
  assert.equal(await find(computer('/tmp/clone').reader, '/tmp/clone'), '/tmp/clone')
})

test('the folder the session started in needs no git, and a folder next to it does', async () => {
  const { reader } = computer()
  assert.equal(await find(reader, `${HOME}/Desktop/novel`), `${HOME}/Desktop/novel`)
  assert.equal(await find(reader, `${HOME}/Desktop/novel`, `${HOME}/Desktop/novel/drafts`), `${HOME}/Desktop/novel`)
  assert.equal(await find(reader, HOME, `${HOME}/Desktop/novel`), null)
  assert.equal(await find(reader, `${HOME}/Desktop/novel`, `${HOME}/Desktop/other`), `${HOME}/Desktop/novel`)
})

test('an odd path or an unreadable folder costs little', async () => {
  const { reader, listed } = computer()
  await find(reader, HOME, `${HOME}/${'a/'.repeat(500)}`)
  assert.ok(listed.length < 30, String(listed.length))
  const broken: Reader = { list: async () => { throw new Error('no access') }, read: async () => '' }
  assert.equal(await find(broken, HOME, `${HOME}/x`), null)
  assert.equal(await find(broken, '', '', ''), null)
})
