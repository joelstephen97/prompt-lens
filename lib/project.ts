// What the open project says about itself: its README, agent rules and design
// notes. Only those files are read, never code, settings or anything else.

import { RULE_WORDS, visible } from './filter.ts'
import type { Reader } from './packs.ts'

export type Notes = {
  /** A few lines on what the project is, enough to choose a domain. */
  about: string
  /** The start of each file, its rules, and the parts that mention the request. */
  full: string
  /** This project has notes, so the assistant has something better than a brief to go by. */
  isOpen: boolean
  /** There is code here already, so the line changes something and starts nothing new. */
  hasCode: boolean
}

export const NO_NOTES: Notes = { about: '', full: '', isOpen: false, hasCode: false }

const ABOUT = 1200
const INTRO = 1500
const RULES = 3500
const RELATED = 5000
const WHOLE = 16000
const HUGE = 1_000_000
/** Folders opened in the search for design notes. */
const FOLDERS = 40

const TOP = /^(readme|claude|agents|design|spec|gdd|game[-_ ]design.*|product|rules)\.md$/i
const DESIGN = /design|spec|gdd|rules/i
const RULE_HEADING = /goals?\b|rules|principles|constraints|scope|must|never|core|overview|how it works|gameplay/i
const PLAIN = new Set('a an and are as at be better by can do does for from get give have help how i if in into is it its just let like made make me more my new nice of off on one or our out page people person please should show so some than that the their them then there they thing this to up use user users want we when while who will with work you your'.split(' '))

type Listing = Awaited<ReturnType<Reader['list']>>
type Block = { file: number; heading: string; text: string }

/** What a folder holds, without huge files, and without links: one could lead to a
 *  private file elsewhere. */
async function listOf(reader: Reader, path: string): Promise<Listing> {
  return (await reader.list(path).catch(() => [])).filter(one => !one.isLink && (one.size ?? 0) <= HUGE)
}

const CODE = /\.([cm]?[jt]sx?|py|go|rs|java|kt|cs|cpp|cc?|h|hpp|rb|php|swift|dart|lua|gd|vue|svelte|astro|html|css|sql|ipynb|sh|ps1|tf)$|^(package\.json|pyproject\.toml|cargo\.toml|go\.mod|gemfile|composer\.json|makefile|dockerfile|project\.godot)$/i

/** What kind of folder this is, from file names alone. Reads no file. */
export async function lookAt(reader: Reader, root: string): Promise<Pick<Notes, 'isOpen' | 'hasCode'>> {
  return kindOf(reader, root, await listOf(reader, root))
}

async function kindOf(reader: Reader, root: string, top: Listing): Promise<Pick<Notes, 'isOpen' | 'hasCode'>> {
  const has = (names: Listing, kind: RegExp) => names.some(one => !one.isDirectory && kind.test(one.name))
  const isOpen = has(top, TOP)
  if (has(top, CODE)) return { isOpen, hasCode: true }
  const below = top.filter(one => one.isDirectory && !/^(\.|node_modules$)/.test(one.name)).slice(0, 30)
  return { isOpen, hasCode: (await Promise.all(below.map(one => listOf(reader, `${root}/${one.name}`)))).some(names => has(names, CODE)) }
}

export async function projectNotes(reader: Reader, root: string, request: string): Promise<Notes> {
  const top = await listOf(reader, root)
  const files = (await Promise.all((await find(reader, root, top)).map(path => reader.read(path).then(clean, () => '')))).filter(Boolean)
  const { isOpen: isNamed, hasCode } = await kindOf(reader, root, top)
  const isOpen = isNamed || files.length > 0
  if (files.length === 0) return { ...NO_NOTES, isOpen, hasCode }
  const about = files[0]!.slice(0, ABOUT)
  const whole = files.join('\n\n')
  if (whole.length <= WHOLE) return { about, full: whole, isOpen, hasCode }

  const blocks = files.flatMap(split)
  const chosen = new Set<Block>()
  const take = (from: Block[], room: number) => {
    for (const one of from) {
      if (chosen.has(one)) continue
      room -= one.text.length + one.heading.length + 2
      if (room < 0) break
      chosen.add(one)
    }
  }
  files.forEach((_, file) => take(blocks.filter(one => one.file === file), INTRO))
  take(blocks.filter(one => RULE_HEADING.test(one.heading)), RULES)
  take(blocks.filter(one => RULE_WORDS.test(one.text)), RULES)
  take(related(blocks, request, about.split('\n', 1)[0]!), RELATED)

  let heading = ''
  const full = blocks.filter(one => chosen.has(one)).map(one => {
    const isNew = one.heading !== heading
    heading = one.heading
    return isNew && heading ? `\n${heading}\n${one.text}` : one.text
  })
  return { about, full: full.join('\n').trim().slice(0, WHOLE), isOpen, hasCode }
}

/** README first, then agent rules, then up to three design notes, newest name first. */
async function find(reader: Reader, root: string, top: Listing): Promise<string[]> {
  const order = ['readme', 'claude', 'agents']
  const rank = (name: string) => (order.indexOf(name.toLowerCase().replace(/\.md$/, '')) + order.length + 1) % (order.length + 1)
  const main = top.filter(one => !one.isDirectory && TOP.test(one.name)).map(one => one.name).sort((a, b) => rank(a) - rank(b))

  const found: string[] = []
  let left = FOLDERS
  const visit = async (dir: string, depth: number, isDesign: boolean): Promise<void> => {
    if (left-- <= 0) return
    for (const one of (await listOf(reader, dir)).slice(0, 200)) {
      const path = `${dir}/${one.name}`
      if (one.isDirectory) {
        if (depth < 3 && !one.name.startsWith('.')) await visit(path, depth + 1, isDesign || DESIGN.test(one.name))
      } else if (/\.md$/i.test(one.name) && (isDesign || DESIGN.test(one.name))) found.push(path)
    }
  }
  for (const one of top) if (one.isDirectory && /^(docs?|design|specs?)$/i.test(one.name)) await visit(`${root}/${one.name}`, 1, DESIGN.test(one.name))
  const name = (path: string) => path.slice(path.lastIndexOf('/') + 1)
  found.sort((a, b) => name(b).localeCompare(name(a)))
  return [...main.slice(0, 8).map(one => `${root}/${one}`), ...found.slice(0, 3)]
}

/** Terms for other people, not rules for the product. */
const LEGAL = /^(licen[cs]|credits|acknowledg|code of conduct)/i
const LONGEST = 100_000
const LINE = 1000

/** The text without badges, tags, comments and legal parts. The notes can come from
 *  anyone, so it goes line by line, and no odd document can make it slow. */
function clean(text: string): string {
  const lines = text.slice(0, LONGEST).replace(/\r/g, '').split('\n')
  const end = lines[0] === '---' ? lines.indexOf('---', 1) : -1
  const kept: string[] = []
  let legal = 0
  let isComment = false
  for (let line of lines.slice(end + 1)) {
    line = visible(line.slice(0, LINE).replace(/\t/g, '  '))
    const wasComment = isComment
    let rest = line
    line = ''
    while (rest) {
      const at = rest.indexOf(isComment ? '-->' : '<!--')
      if (!isComment) line += at < 0 ? rest : rest.slice(0, at)
      if (at < 0) break
      rest = rest.slice(at + (isComment ? 3 : 4))
      isComment = !isComment
    }
    if (wasComment && !line) continue
    const level = /^#{1,6}(?= )/.exec(line)?.[0].length ?? 0
    if (level && (!legal || level <= legal)) legal = LEGAL.test(line.slice(level).replace(/^[^\p{L}]+/u, '')) ? level : 0
    if (!legal) kept.push(withoutTags(line.replace(/!?\[!\[.*?\)\]\(.*?\)|!\[.*?\]\(.*?\)/g, '')))
  }
  return kept.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

/** "a <b>c</b>" is "a c", and "a < b" stays, because no tag starts with a space. */
function withoutTags(line: string): string {
  let out = ''
  let from = 0
  for (let at = line.indexOf('<'); at >= 0; at = line.indexOf('<', from)) {
    const end = line.indexOf('>', at)
    if (end < 0) break
    const isTag = /[a-z/!]/i.test(line[at + 1]!)
    out += line.slice(from, isTag ? at : at + 1)
    from = isTag ? end + 1 : at + 1
  }
  return out + line.slice(from)
}

/** Paragraphs and top-level list items, each with the heading above it. */
function split(text: string, file: number): Block[] {
  const blocks: Block[] = []
  let heading = ''
  let lines: string[] = []
  const close = () => {
    if (lines.length) blocks.push({ file, heading, text: lines.join('\n').slice(0, 900) })
    lines = []
  }
  for (const line of text.split('\n')) {
    if (/^#{1,6} /.test(line)) {
      close()
      heading = line.slice(0, 200)
    } else if (!line.trim()) close()
    else {
      if (/^([-*]|\d+\.) /.test(line)) close()
      lines.push(line)
    }
  }
  close()
  return blocks
}

const stems = (text: string) =>
  new Set((text.toLowerCase().match(/[a-z]{3,}/g) ?? []).filter(word => !PLAIN.has(word)).map(word => word.replace(/(ings?|ers?|ed|es|s|e)$/, '')).filter(word => word.length > 2))

/** Blocks that share words with the request, rare words counting for more. The
 *  project's own name is in every other line, so it says nothing. */
function related(blocks: Block[], request: string, title: string): Block[] {
  const own = stems(title)
  const wanted = [...stems(request)].filter(word => !own.has(word))
  const words = blocks.map(one => [...stems(`${one.heading} ${one.text}`)])
  // "scorecard" finds "score", and "leaderboard" finds "boards".
  const isNear = (a: string, b: string) => a === b || (b.length > 3 && a.length > 3 && (a.startsWith(b) || b.startsWith(a) || a.endsWith(b) || b.endsWith(a)))
  const hits = wanted.map(word => words.map(one => one.some(each => isNear(word, each))))
  const weight = hits.map(row => 1 / (1 + row.filter(Boolean).length))
  return blocks
    .map((block, i) => ({ block, score: hits.reduce((sum, row, at) => sum + (row[i] ? weight[at]! : 0), 0) }))
    .filter(one => one.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(one => one.block)
}
