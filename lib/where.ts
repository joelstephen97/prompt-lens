// Which project is the line about? The one Claude is working in now, which is often not
// the folder that the session started in.

import type { Reader } from './packs.ts'

/** Deeper than any real project, so that an odd path costs little. */
const DEEPEST = 12
/** Downloaded, generated or temporary: nobody works there, and a stranger may have written it. */
const NOT_WORK = /\/(node_modules|site-packages|vendor|temp|tmp|appdata|\.[^/]+)(\/|$)/i

/** Folders that hold projects, and are not one. */
const SHELF = /\/(desktop|documents|downloads|onedrive[^/]*|projects|repos(itories)?|workspaces?|code|git|github)$/i

const tidy = (path: string) => path.replace(/\\/g, '/').replace(/(?<=[^/:])\/+$/, '')
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()
const isInside = (path: string, top: string) => same(path, top) || path.toLowerCase().startsWith(`${top.toLowerCase().replace(/\/$/, '')}/`)

export type Places = {
  /** Where the session started. The person trusted this folder. */
  start: string
  /** Where Claude is now. */
  now: string
  home: string
}

/** The top folder of the open project, or null.
 *
 *  A folder is a project when it has its own `.git`. The folder that the session started
 *  in also counts without one, unless it holds the person's whole computer. */
export async function projectFolder(reader: Reader, places: Places): Promise<string | null> {
  const [start, now, home] = [places.start, places.now, places.home].map(tidy) as [string, string, string]
  const isTooWide = (path: string) => /^([a-z]:)?\/?$/i.test(path) || (home !== '' && isInside(home, path))
  // What lies below the start folder was trusted with it. Anything else must look like work.
  const isFair = (path: string) => {
    if (isInside(path, start) && !isTooWide(start)) return !/\/node_modules(\/|$)/i.test(path.slice(start.length))
    return !NOT_WORK.test(home !== '' && isInside(path, home) ? path.slice(home.length) : path)
  }

  for (const from of same(now, start) ? [start] : [now, start]) {
    let path = from
    for (let left = DEEPEST; left > 0 && !isTooWide(path); left--) {
      if (!isFair(path)) break
      if (await hasGit(reader, path)) return path
      const up = path.slice(0, path.lastIndexOf('/'))
      if (!up || up === path) break
      path = up
    }
    if (isInside(from, start) && !isTooWide(start) && !SHELF.test(start) && isFair(from)) return start
  }
  return null
}

async function hasGit(reader: Reader, path: string): Promise<boolean> {
  // In a worktree or a submodule, `.git` is a file.
  return (await reader.list(path).catch(() => [])).some(one => one.name === '.git' && !one.isLink)
}
