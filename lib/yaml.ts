// A small reader for the plain YAML the packs use: maps, lists, [inline lists],
// quoted strings and comments. Mods run without Node or npm packages, so this
// stays self-contained. tests/yaml.spec.ts checks it against PyYAML.

export type Yaml = string | boolean | Yaml[] | { [key: string]: Yaml }

type Line = { indent: number; text: string; no: number }

const KEY = /^([A-Za-z0-9_-]+):(?:\s+(.*))?$/

export function parseYaml(source: string, name = 'yaml'): Yaml {
  const lines: Line[] = []
  source.split(/\r?\n/).forEach((raw, i) => {
    if (/^\s*\t/.test(raw)) throw new Error(`${name}:${i + 1}: use spaces, not tabs`)
    const text = stripComment(raw).trimEnd()
    if (text.trim()) lines.push({ indent: text.length - text.trimStart().length, text: text.trim(), no: i + 1 })
  })
  if (lines.length === 0) return {}
  const [value, next] = block(lines, 0, lines[0]!.indent, name)
  if (next < lines.length) throw new Error(`${name}:${lines[next]!.no}: unexpected indentation`)
  return value
}

function block(lines: Line[], at: number, indent: number, name: string): [Yaml, number] {
  return lines[at]!.text.startsWith('- ') || lines[at]!.text === '-'
    ? list(lines, at, indent, name)
    : map(lines, at, indent, name)
}

function list(lines: Line[], at: number, indent: number, name: string): [Yaml[], number] {
  const out: Yaml[] = []
  while (at < lines.length && lines[at]!.indent === indent && /^-(\s|$)/.test(lines[at]!.text)) {
    const line = lines[at]!
    const rest = line.text.slice(1).trimStart()
    const inner = indent + (line.text.length - rest.length)
    if (rest === '') {
      if (at + 1 >= lines.length || lines[at + 1]!.indent <= indent) throw new Error(`${name}:${line.no}: empty list item`)
      const [value, next] = block(lines, at + 1, lines[at + 1]!.indent, name)
      out.push(value)
      at = next
    } else if (KEY.test(rest)) {
      // "- key: value" opens a map whose other keys line up with `key`.
      lines[at] = { indent: inner, text: rest, no: line.no }
      const [value, next] = map(lines, at, inner, name)
      out.push(value)
      at = next
    } else {
      out.push(scalar(rest, `${name}:${line.no}`))
      at += 1
    }
  }
  return [out, at]
}

function map(lines: Line[], at: number, indent: number, name: string): [{ [key: string]: Yaml }, number] {
  const out: { [key: string]: Yaml } = {}
  while (at < lines.length && lines[at]!.indent === indent) {
    const line = lines[at]!
    const hit = KEY.exec(line.text)
    if (!hit) throw new Error(`${name}:${line.no}: expected "key: value"`)
    const [, key = '', rest] = hit
    if (key in out) throw new Error(`${name}:${line.no}: "${key}" appears twice`)
    if (rest !== undefined && rest !== '') {
      out[key] = scalar(rest, `${name}:${line.no}`)
      at += 1
      continue
    }
    const child = lines[at + 1]
    const isList = child?.text.startsWith('- ')
    if (child && (child.indent > indent || (isList && child.indent === indent))) {
      const [value, next] = block(lines, at + 1, child.indent, name)
      out[key] = value
      at = next
    } else {
      out[key] = ''
      at += 1
    }
  }
  return [out, at]
}

function scalar(text: string, where: string): Yaml {
  if (text.startsWith('[')) {
    if (!text.endsWith(']')) throw new Error(`${where}: a [list] must close on the same line`)
    return splitInline(text.slice(1, -1), where).map(item => scalar(item, where))
  }
  const quote = text[0]
  if (quote === '"' || quote === "'") {
    if (text.length < 2 || !text.endsWith(quote)) throw new Error(`${where}: unclosed quote`)
    const body = text.slice(1, -1)
    return quote === '"' ? body.replace(/\\(["\\])/g, '$1') : body.replace(/''/g, "'")
  }
  if (/:\s/.test(text)) throw new Error(`${where}: put quotes around text that contains ": "`)
  if (text === 'true' || text === 'false') return text === 'true'
  return text
}

function splitInline(text: string, where: string): string[] {
  const out: string[] = []
  let current = ''
  let quote = ''
  for (const c of text) {
    if (quote) {
      if (c === quote) quote = ''
      current += c
    } else if ((c === '"' || c === "'") && current.trim() === '') {
      quote = c
      current += c
    } else if (c === ',') {
      out.push(current.trim())
      current = ''
    } else current += c
  }
  if (quote) throw new Error(`${where}: unclosed quote`)
  if (current.trim()) out.push(current.trim())
  return out.filter(Boolean)
}

function stripComment(line: string): string {
  let quote = ''
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (quote) {
      if (c === quote) quote = ''
    } else if ((c === '"' || c === "'") && /(^|[\s\[,])$/.test(line.slice(0, i))) quote = c
    else if (c === '#' && (i === 0 || /\s/.test(line[i - 1]!))) return line.slice(0, i)
  }
  return line
}

/** Text as a YAML scalar, quoted only where it has to be. */
export function quoteYaml(text: string): string {
  const flat = text.replace(/\s+/g, ' ').trim()
  const isPlain = /^[A-Za-z0-9(]/.test(flat) && !/[:#,\[\]{}"]/.test(flat) && !/^(true|false|yes|no|on|off|null)$/i.test(flat) && !/^[\d.]+$/.test(flat)
  return isPlain ? flat : `"${flat.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
}
