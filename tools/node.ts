import { cp, mkdtemp, readFile, readdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadPacks } from '../lib/packs.ts'
import type { Pack, Reader } from '../lib/packs.ts'

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/')
export const reader: Reader = {
  list: async path => (await readdir(path, { withFileTypes: true })).map(one => ({ name: one.name, isDirectory: one.isDirectory(), isLink: one.isSymbolicLink() })),
  read: path => readFile(path, 'utf8'),
}

/** The template as a photography pack, loaded the way a person's own pack is. */
export async function templateAsPack(): Promise<Pack[]> {
  const folder = await mkdtemp(join(tmpdir(), 'prompt-lens-packs-'))
  await cp(`${ROOT}/packs/_template`, join(folder, 'photography'), { recursive: true })
  return (await loadPacks(reader, folder.replace(/\\/g, '/'))).packs
}
