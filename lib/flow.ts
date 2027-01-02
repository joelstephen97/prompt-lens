// One prompt from Enter to what is sent. Everything outside comes in through
// `Host`, so the mod, the tests and the evaluation all run this same code.

import { DRAFT_SCHEMA, QUESTION_SCHEMA, RULE_SCHEMA, RULE_SYSTEM, SORT_SCHEMA, draftSystem, nudge, questionSystem, sortSystem, userMessage } from './ask.ts'
import type { Clash, Draft, Sorted } from './ask.ts'
import { assemble, isRisky, oneLine, shown, withAnswers, withNudge, withRule } from './assemble.ts'
import type { Answer } from './assemble.ts'
import { BRIEF_START, RULE_WORDS, changesNothing, isAskedFor, isRaw, maskKeys, passReason, withoutAsk, withoutRaw } from './filter.ts'
import { findPack, titleOf } from './packs.ts'
import type { Pack } from './packs.ts'
import { NO_NOTES } from './project.ts'
import type { Notes } from './project.ts'
import type { Session } from '../types/index.d.ts'

export type { Session }

export const NEW_SESSION: Session = { domain: null, isQuiet: false, project: '', facts: {}, settled: [], last: null }

export type Call = { model: 'haiku' | 'sonnet'; system: string; prompt: string; schema: Record<string, unknown>; maxTokens: number; timeoutMs: number }

export type Host = {
  /** The parsed reply; throws when the model gave none. */
  complete(call: Call): Promise<unknown>
  /** The label chosen or the words typed; throws when dismissed. */
  ask(question: string, options: string[], header: string): Promise<string>
  progress(text: string | null): void
  recent(): Promise<{ role: string; text: string }[]>
  /** The conversation is under way, even when its messages may not be read. */
  isRunning?(): Promise<boolean>
  /** What the open project's own notes say; left out when there are none to read. */
  notes?(request: string): Promise<Notes>
  /** Facts kept for a project from earlier sessions. */
  factsFor(project: string): Promise<{ [id: string]: string }>
  saveFacts(project: string, facts: { [id: string]: string }): Promise<void>
  /** False: take the recommended answers and list them as assumptions. */
  isAsking?: boolean
}

export type Outcome = {
  text: string
  isRefined: boolean
  session: Session
  /** A line for the person, when there is something they should know. */
  note?: string
  why: string
  /** How many questions were put to the person, and how many they answered. */
  asked: number
  answered: number
}

export const QUICK = 'Quick: small, with the usual mistakes avoided'
export const SOLID = 'Solid: cover what an expert would insist on'
export const AS_TYPED = 'As typed'
const MOST_QUESTIONS = 2
const RECOMMENDED = ' (recommended)'

class Dismissed extends Error {}

export async function refine(typed: string, packs: Pack[], before: Session, host: Host): Promise<Outcome> {
  const isWanted = isAskedFor(typed)
  const text = isWanted ? withoutAsk(typed) : typed
  let session = isWanted ? { ...before, isQuiet: false } : before
  let asked = 0
  let answered = 0
  const end = (text: string, isRefined: boolean, why: string, note?: string): Outcome => ({ text, isRefined, session, why, note, asked, answered })
  const asTyped = (why: string, note?: string) => end(text, false, why, note)
  const sent = (refined: string, why: string, note?: string) => {
    session = { ...session, last: { original: text, refined } }
    return end(refined, true, why, note)
  }

  if (isRaw(text)) return { ...asTyped('raw'), text: withoutRaw(text) }
  if (session.isQuiet) return asTyped('quiet')
  const passed = passReason(text)
  if (passed) return asTyped(passed)
  if (packs.length === 0) return asTyped('no packs')

  const ask = async (question: string, options: string[], header: string) => {
    asked += 1
    const said = await host.ask(question, options, header).catch(() => { throw new Dismissed() })
    answered += 1
    return said
  }

  // In a project with notes, the assistant reads those and the code, and a brief from
  // here made results worse. So it gets the line as typed, unless that line would break
  // a rule the person wrote down.
  const guard = async (text: string, masked: string, notes: Notes, recent: { role: string; text: string }[]): Promise<Outcome> => {
    if (host.isAsking === false) return asTyped('questions off')
    if (!RULE_WORDS.test(notes.full)) return asTyped('no rules')
    if (changesNothing(text)) return asTyped('changes nothing')
    host.progress('checking your rules')
    // A check nobody asked for fails in silence.
    const clash = await checkRules(masked, notes.full, recent, session.settled, call => host.complete(call)).catch(() => undefined)
    host.progress(null)
    if (clash === undefined) return asTyped('no check')
    if (!clash || session.settled.some(one => one.includes(clash.rule))) return asTyped('no rule broken')
    // Once a session: the answer is in the conversation from here on.
    session = { ...session, settled: [...session.settled, `Rule "${clash.rule}": the assistant asked about it`].slice(-20) }
    return sent(withRule(text, clash), 'rule', 'This may break a rule in your notes, so Claude asks you first.')
  }

  try {
    const recent = (await host.recent()).map(one => ({ role: one.role, text: maskKeys(one.text) }))
    const masked = maskKeys(text)
    const found = (await host.notes?.(text).catch(() => NO_NOTES)) ?? NO_NOTES
    const notes: Notes = { ...found, about: maskKeys(found.about), full: maskKeys(found.full) }
    if (notes.isOpen && !isWanted) return await guard(text, masked, notes, recent)
    const source = `${text}\n${recent.map(one => one.text).join('\n')}`
    let pack = packs.find(one => one.id === session.domain)
    let project = ''

    if (!pack || !isWanted) {
      host.progress('checking')
      const sorted = tidySort(
        await host.complete({ model: 'haiku', system: sortSystem(packs, notes.about !== ''), prompt: userMessage({ text: masked, project: notes.about, recent }), schema: SORT_SCHEMA, maxTokens: 300, timeoutMs: 12000 }),
        packs,
      )
      host.progress(null)
      // A guess is not worth a question, so an unclear line goes as typed.
      if (sorted.action === 'pass' || sorted.fit === 'none' || sorted.fit === 'unclear') return asTyped(`sorted: ${sorted.action}/${sorted.fit}`)
      const likely = packs.find(one => one.id === sorted.domains[0])
      if (!pack || sorted.fit === 'sure') pack = likely ?? pack
      if (!pack) return asTyped('sorted: unclear')
      project = sorted.project

      if (!isWanted) {
        // The assistant can read the code and this cannot: there a brief lost to the line
        // itself, and a few sentences that make it think first did better than both.
        if (notes.hasCode) return sent(withNudge(text, nudge(pack)), 'nudge', session.last ? undefined : 'Added a few sentences that make Claude check like an expert. /lens last shows them.')
        const isRunning = recent.length > 0 || (await host.isRunning?.().catch(() => false)) === true
        if (isRunning && sorted.starts !== 'new') return asTyped('under way')
      }
    }

    const draftNow = (area: Pack) => draftWith(area, packs, masked, notes, recent, session, host)
    let drafting: Promise<Draft>
    if (notes.isOpen || host.isAsking === false || isWanted) {
      session = { ...session, domain: pack.id }
      drafting = draftNow(pack)
    } else {
      // Written while the person reads the question, so that they wait for less.
      drafting = draftNow(pack)
      drafting.catch(() => undefined)
      const said = await ask(`${titleOf(pack, packs)}: how far should this go? To change the area, type its name.`, [QUICK, SOLID, AS_TYPED], 'Prompt Lens')
      if (said === AS_TYPED || /^(no|nope|raw|skip)\b/i.test(said.trim())) {
        session = { ...session, isQuiet: true }
        return asTyped('said no', 'Staying quiet for this session. Type /lens on to bring it back.')
      }
      const other = said === QUICK || said === SOLID ? null : findPack(said, packs)
      if (other === undefined) return asTyped('no such pack', `No domain for "${said.trim()}" yet. /lens new ${said.trim()} drafts one.`)
      if (other && other.id !== pack.id) {
        pack = other
        drafting = draftNow(pack)
      }
      session = { ...session, domain: pack.id }
      if (said === QUICK) return sent(withNudge(text, nudge(pack)), pack.id)
    }
    // Only the person can name the project: kept facts open by name. Facts are kept for
    // later sessions, and a stranger's notes must not reach those.
    const own = `${text}\n${recent.filter(one => one.role === 'user' && !one.text.startsWith(BRIEF_START)).map(one => one.text).join('\n')}`
    if (!notes.isOpen) session = await withProject(session, project, own, host)
    host.progress('refining')
    const draft = await drafting
    host.progress(null)
    if (!notes.isOpen && draft.points.length === 0) return asTyped('failed: an empty brief', 'Could not refine this one, so it was sent as typed.')

    const answers: Answer[] = []
    const guesses: string[] = []
    const settle = async (one: Draft['decisions'][number]) => {
      const best = one.options[0]!
      if (host.isAsking === false) {
        guesses.push(`${one.header}: ${best.label}.${best.effect ? ` ${best.effect}` : ''}`)
        return best.label
      }
      const labels = one.options.map((each, i) => (i === 0 ? each.label + RECOMMENDED : each.label))
      const said = await ask(one.question, labels, chip(one.header))
      const picked = one.options[labels.indexOf(said)]
      answers.push(picked ? { ...one, ...picked } : { ...one, label: said, effect: '' })
      return picked?.label ?? said
    }

    const facts = { ...session.facts }
    if (!notes.isOpen) for (const fact of draft.facts) if (isProjectFact(pack, fact.id) && fact.value) facts[fact.id] = fact.value

    const decisions = notes.isOpen ? draft.decisions.map(one => safe(one, text)).filter(one => one !== null) : draft.decisions
    for (const one of decisions.filter(each => !(each.id in facts)).slice(0, MOST_QUESTIONS)) {
      const label = await settle(one)
      if (host.isAsking !== false && !notes.isOpen && isProjectFact(pack, one.id)) facts[one.id] = label
    }

    session = {
      ...session,
      facts,
      settled: [...session.settled, ...answers.map(one => `${one.header}: ${one.label}`)].slice(-20),
    }
    if (!notes.isOpen && session.project && JSON.stringify(facts) !== JSON.stringify(before.facts)) await host.saveFacts(session.project, facts)

    if (notes.isOpen && answers.length === 0) return asTyped('nothing to ask', 'Nothing here needs your decision, so it was sent as typed.')
    const refined = notes.isOpen ? withAnswers(text, answers) : assemble(text, { ...draft, assumptions: [...guesses, ...draft.assumptions] }, answers, facts, source)
    // The original goes in whole, so paths, links, keys and flags cannot change.
    if (!refined.includes(text)) return asTyped('lost text', 'Could not keep your exact wording, so it was sent as typed.')
    return sent(refined, pack.id)
  } catch (error) {
    if (error instanceof Dismissed) return asTyped('dismissed', 'Sent as typed.')
    return asTyped(`failed: ${error instanceof Error ? error.message : String(error)}`, 'Could not refine this one, so it was sent as typed.')
  } finally {
    host.progress(null)
  }
}

async function draftWith(pack: Pack, packs: Pack[], text: string, notes: Notes, recent: { role: string; text: string }[], session: Session, host: Host): Promise<Draft> {
  const reply = await host.complete({
    model: 'sonnet',
    system: notes.isOpen ? questionSystem(pack, packs) : draftSystem(pack, packs),
    prompt: userMessage({ text, project: notes.full, recent, facts: session.facts, settled: session.settled }),
    schema: notes.isOpen ? QUESTION_SCHEMA : DRAFT_SCHEMA,
    maxTokens: 2500,
    timeoutMs: 60000,
  })
  return tidyDraft(reply)
}

/** Picks up what earlier sessions learnt, once the project's name is known. */
async function withProject(session: Session, name: string, own: string, host: Host): Promise<Session> {
  const project = name.trim().toLowerCase()
  if (!project || project === session.project || !own.toLowerCase().includes(project)) return session
  const kept = await host.factsFor(project)
  // Facts from another named project must not follow the person here.
  return { ...session, project, facts: session.project ? kept : { ...kept, ...session.facts }, settled: session.project ? [] : session.settled }
}

/** A question as the person will see it, or null when it cannot be shown safely. */
function safe(one: Draft['decisions'][number], typed: string): Draft['decisions'][number] | null {
  const question = shown(one.question, typed, 200)
  const options = one.options.map(each => ({ label: shown(each.label, typed, 100), effect: '' }))
  const isWhole = question && options.every(each => each.label) && new Set(options.map(each => each.label)).size === options.length
  return isWhole ? { ...one, question, header: shown(one.header, typed, 40) || 'Decision', options } : null
}

/** The dialog's label holds 12 characters: drop whole words, never half of one. */
function chip(header: string): string {
  if (header.length <= 12) return header
  const cut = header.slice(0, 13).lastIndexOf(' ')
  return header.slice(0, cut > 0 ? cut : 12)
}

function isProjectFact(pack: Pack, id: string): boolean {
  return pack.decisions.some(one => one.id === id && one.scope === 'project')
}

/** The written rule a request would break, or null. A quote that is not in the
 *  notes, word for word, was made up, so it stops nobody. */
export async function checkRules(text: string, notes: string, recent: { role: string; text: string }[], settled: string[], complete: Host['complete']): Promise<Clash | null> {
  const raw = record(await complete({ model: 'haiku', system: RULE_SYSTEM, prompt: userMessage({ text, project: notes, recent, settled }), schema: RULE_SCHEMA, maxTokens: 400, timeoutMs: 10000 }))
  const word = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
  const rule = word(raw.rule).replace(/^([-*]|\d+\.)\s+/, '')
  const plain = (value: string) => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
  if (raw.breaks !== true || plain(rule).length < 4 || !plain(notes).includes(plain(rule))) return null
  const clean = oneLine(bare(rule).replace(/"/g, "'"), 300)
  const heading = placeOf(rule, notes)
  const place = oneLine(title(heading), 60)
  // The markdown is gone from both, and with it the sign of a command. So look at them as
  // the notes have them: the model may have left the backticks out of its quote.
  const source = linesOf(rule, notes)
  const safe = (tidy: string, asWritten: string[]) => (asWritten.every(one => !isRisky(one, text)) ? shown(tidy, text, 300) : '')
  return { rule: clean, place, why: word(raw.why), quote: source.length ? safe(clean, [rule, ...source]) : '', under: safe(place, [heading]) }
}

const wordsOf = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []

/** Every line of the notes that the rule touches, whole, wherever it starts and ends.
 *  A rule can stand there more than once, so this gives the lines of each place. */
function linesOf(rule: string, notes: string): string[] {
  const lines = notes.split('\n')
  const all = lines.flatMap((line, at) => wordsOf(line).map(word => ({ word, at })))
  const wanted = wordsOf(rule)
  const touched = new Set<number>()
  for (let from = 0; from + wanted.length <= all.length; from++) {
    if (!wanted.every((word, i) => all[from + i]!.word === word)) continue
    for (let at = all[from]!.at; at <= all[from + wanted.length - 1]!.at; at++) touched.add(at)
  }
  return [...touched].map(at => lines[at]!)
}

const bare = (text: string) => text.replace(/[*_`]/g, '').replace(/^\s*((#+|[-*]|\d+[.)])\s+)+/, '').replace(/[.:;,]\s*$/, '').trim()

/** "**Never do this.** It spoils" is "Never do this", and "Levels (forty ponds)" is "Levels". */
function title(line: string): string {
  const text = bare(line).replace(/\s*\(.*?\)/g, '').split(/[.:!?] /)[0]!.replace(/"/g, "'")
  return text.length <= 50 ? text : `${text.slice(0, 50).replace(/\s+\S*$/, '')}...`
}

/** The heading, or the list item, that the rule sits under, as it stands in the notes. */
function placeOf(rule: string, notes: string): string {
  const lines = notes.slice(0, notes.indexOf(rule) + 1).split('\n')
  const indent = /^\s*/.exec(notes.slice(notes.lastIndexOf('\n', notes.indexOf(rule)) + 1))![0].length
  for (const line of lines.slice(0, -1).reverse()) {
    const isParent = /^\s*[-*] /.test(line) && /^\s*/.exec(line)![0].length < indent
    if (/^#+ /.test(line) || isParent) return line
  }
  return ''
}

// The schema is only a request to some providers, so read replies with care.
export function tidySort(reply: unknown, packs: Pack[]): Sorted {
  const raw = record(reply)
  const domains = texts(raw.domains).filter(id => packs.some(one => one.id === id))
  const fit = (['sure', 'between', 'unclear', 'none'] as const).find(one => one === raw.fit) ?? 'none'
  return {
    action: raw.action === 'refine' ? 'refine' : 'pass',
    fit: fit !== 'none' && fit !== 'unclear' && domains.length === 0 ? 'unclear' : fit,
    starts: raw.starts === 'new' ? 'new' : 'change',
    domains,
    project: typeof raw.project === 'string' ? raw.project : '',
  }
}

export function tidyDraft(reply: unknown): Draft {
  const raw = record(reply)
  const rows = (value: unknown) => (Array.isArray(value) ? value.map(record) : [])
  const word = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
  return {
    points: texts(raw.points).slice(0, 6),
    decisions: rows(raw.decisions)
      .map(one => ({
        id: word(one.id),
        header: word(one.header) || 'Decision',
        question: word(one.question),
        options: rows(one.options).map(each => ({ label: word(each.label), effect: word(each.effect) })).filter(each => each.label).slice(0, 4),
      }))
      .filter(one => one.id && one.question && new Set(one.options.map(each => each.label)).size === one.options.length && one.options.length > 1),
    facts: rows(raw.facts).map(one => ({ id: word(one.id), value: word(one.value) })),
    assumptions: texts(raw.assumptions).slice(0, 2),
  }
}

function record(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {}
}
function texts(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((one): one is string => typeof one === 'string' && one.trim() !== '') : []
}

/** A model's reply as JSON, with or without a code fence round it. */
export function parseReply(text: string): unknown {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end < start) throw new Error('the reply held no JSON')
  return JSON.parse(text.slice(start, end + 1))
}
