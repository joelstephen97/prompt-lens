// One prompt from Enter to what is sent. Everything outside comes in through
// `Host`, so the mod, the tests and the evaluation all run this same code.

import { DRAFT_SCHEMA, SORT_SCHEMA, draftSystem, sortSystem, userMessage } from './ask.ts'
import type { Draft, Sorted } from './ask.ts'
import { assemble } from './assemble.ts'
import type { Answer } from './assemble.ts'
import { isRaw, maskKeys, passReason, withoutRaw } from './filter.ts'
import { findPack, titleOf } from './packs.ts'
import type { Pack } from './packs.ts'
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
}

const YES = 'Yes'
const OTHER = 'Another area'
const NO = 'No, send as typed'
const RECOMMENDED = ' (recommended)'

class Dismissed extends Error {}

export async function refine(text: string, packs: Pack[], before: Session, host: Host): Promise<Outcome> {
  let session = before
  const asTyped = (why: string, note?: string): Outcome => ({ text, isRefined: false, session, why, note })

  if (isRaw(text)) return { ...asTyped('raw'), text: withoutRaw(text) }
  if (session.isQuiet) return asTyped('quiet')
  const passed = passReason(text)
  if (passed) return asTyped(passed)
  if (packs.length === 0) return asTyped('no packs')

  const ask = async (question: string, options: string[], header: string) => {
    try {
      return await host.ask(question, options, header)
    } catch {
      throw new Dismissed()
    }
  }

  try {
    const recent = (await host.recent()).map(one => ({ role: one.role, text: maskKeys(one.text) }))
    const masked = maskKeys(text)
    let pack = packs.find(one => one.id === session.domain)

    if (!pack) {
      host.progress('checking')
      const sorted = tidySort(
        await host.complete({ model: 'haiku', system: sortSystem(packs), prompt: userMessage({ text: masked, recent }), schema: SORT_SCHEMA, maxTokens: 300, timeoutMs: 12000 }),
        packs,
      )
      if (sorted.action === 'pass' || sorted.fit === 'none') return asTyped(`sorted: ${sorted.action}/${sorted.fit}`)
      host.progress(null)
      const choice = await chooseDomain(sorted, packs, ask, host.isAsking !== false)
      if (choice.kind === 'no') {
        session = { ...session, isQuiet: true }
        return asTyped('said no', 'Staying quiet for this session. Type /lens on to bring it back.')
      }
      if (choice.kind === 'unknown') return asTyped('no such pack', `No pack for "${choice.words}" yet. /lens new ${choice.words} drafts one.`)
      pack = choice.pack
      session = await withProject({ ...session, domain: pack.id }, sorted.project, `${text}\n${recent.map(one => one.text).join('\n')}`, host)
    }

    let draft = await draftWith(pack, packs, masked, recent, session, host)
    if (draft.action === 'switch') {
      const target = packs.find(one => one.id === draft.switch_to)
      if (!target || target.id === pack.id) return asTyped('sorted: unknown switch')
      host.progress(null)
      const stay = `Stay in ${pack.name}`
      const answer = await ask(`This looks like ${titleOf(target, packs)}. Switch to it?`, ['Yes, switch', stay, 'Send this one as typed'], 'Area')
      if (answer === 'Yes, switch') {
        pack = target
        session = { ...session, domain: target.id }
      } else if (answer !== stay) return asTyped('switch declined')
      draft = await draftWith(pack, packs, masked, recent, session, host)
    }
    if (draft.action !== 'refine') return asTyped('sorted: pass')
    host.progress(null)

    const source = `${text}\n${recent.map(one => one.text).join('\n')}`
    session = await withProject(session, draft.project, source, host)
    const facts = { ...session.facts }
    for (const fact of draft.facts) if (isProjectFact(pack, fact.id) && fact.value) facts[fact.id] = fact.value

    const answers: Answer[] = []
    const guesses: string[] = []
    for (const one of draft.decisions.filter(each => !(each.id in facts)).slice(0, 4)) {
      if (host.isAsking === false) {
        const best = one.options[0]!
        guesses.push(`${one.header}: ${best.label}.${best.effect ? ` ${best.effect}` : ''}`)
        continue
      }
      const labels = one.options.map((each, i) => (i === 0 ? each.label + RECOMMENDED : each.label))
      const said = await ask(one.question, labels, chip(one.header))
      const picked = one.options[labels.indexOf(said)]
      const answer = picked ? { id: one.id, header: one.header, ...picked } : { id: one.id, header: one.header, label: said, effect: '' }
      answers.push(answer)
      if (isProjectFact(pack, one.id)) facts[one.id] = answer.label
    }

    session = {
      ...session,
      facts,
      settled: [...session.settled, ...answers.map(one => `${one.header}: ${one.label}`)].slice(-20),
    }
    if (session.project && JSON.stringify(facts) !== JSON.stringify(before.facts)) await host.saveFacts(session.project, facts)

    const refined = assemble(text, { ...draft, assumptions: [...guesses, ...draft.assumptions] }, answers, facts, source, pack.existing)
    // The original goes in whole, so paths, links, keys and flags cannot change.
    if (!refined.includes(text)) return asTyped('lost text', 'Could not keep your exact wording, so it was sent as typed.')
    session = { ...session, last: { original: text, refined } }
    return { text: refined, isRefined: true, session, why: pack.id }
  } catch (error) {
    if (error instanceof Dismissed) return asTyped('dismissed', 'Sent as typed.')
    return asTyped(`failed: ${error instanceof Error ? error.message : String(error)}`, 'Could not refine this one, so it was sent as typed.')
  } finally {
    host.progress(null)
  }
}

type Choice = { kind: 'pack'; pack: Pack } | { kind: 'no' } | { kind: 'unknown'; words: string }
type Asker = (question: string, options: string[], header: string) => Promise<string>

async function chooseDomain(sorted: Sorted, packs: Pack[], ask: Asker, isAsking: boolean): Promise<Choice> {
  const likely = sorted.domains.map(id => packs.find(one => one.id === id)).filter((one): one is Pack => one !== undefined)
  const short = (pack: Pack) => titleOf(pack, packs)
  const read = (said: string): Choice => {
    if (said === NO || /^(no|nope|raw|skip)\b/i.test(said.trim())) return { kind: 'no' }
    const pack = packs.find(one => short(one) === said) ?? findPack(said, packs)
    return pack ? { kind: 'pack', pack } : { kind: 'unknown', words: said.trim() }
  }

  let shown: Pack[]
  let said: string
  if (sorted.fit === 'sure' && likely[0]) {
    const top = likely[0]
    if (!isAsking) return { kind: 'pack', pack: top }
    const parent = packs.find(one => one.id === top.parent)
    const plain = parent ? `${parent.name}, not ${top.name.toLowerCase()}` : null
    shown = parent ? [top, parent] : [top]
    said = await ask(`Refine this as ${short(top)}?`, [YES, ...(plain ? [plain] : []), OTHER, NO], 'Prompt Lens')
    if (said === YES) return { kind: 'pack', pack: top }
    if (parent && said === plain) return { kind: 'pack', pack: parent }
  } else if (sorted.fit === 'between' && likely.length > 1) {
    shown = likely.slice(0, 2)
    said = await ask('Which area should I refine this for?', [...shown.map(short), OTHER, NO], 'Prompt Lens')
  } else {
    const roots = packs.filter(one => one.parent === null)
    shown = [...new Set([...likely, ...roots])].slice(0, 2)
    const isMore = packs.length > shown.length
    said = await ask("I can't tell which area this is. Refine it for one of these?", [...shown.map(short), ...(isMore ? [OTHER] : []), NO], 'Prompt Lens')
  }
  if (said !== OTHER) return read(said)

  const rest = packs.filter(one => !shown.includes(one)).slice(0, 3)
  if (rest.length === 0) return { kind: 'no' }
  return read(await ask('Which area? You can also type a name.', [...rest.map(short), NO], 'Area'))
}

async function draftWith(pack: Pack, packs: Pack[], text: string, recent: { role: string; text: string }[], session: Session, host: Host): Promise<Draft> {
  host.progress('refining')
  const reply = await host.complete({
    model: 'sonnet',
    system: draftSystem(pack, packs),
    prompt: userMessage({ text, recent, facts: session.facts, settled: session.settled }),
    schema: DRAFT_SCHEMA,
    maxTokens: 4000,
    timeoutMs: 60000,
  })
  return tidyDraft(reply)
}

/** Picks up what earlier sessions learnt, once the project's name is known. */
async function withProject(session: Session, name: string, source: string, host: Host): Promise<Session> {
  const project = name.trim().toLowerCase()
  if (!project || project === session.project || !source.toLowerCase().includes(project)) return session
  const kept = await host.factsFor(project)
  // Facts from another named project must not follow the person here.
  return { ...session, project, facts: session.project ? kept : { ...kept, ...session.facts }, settled: session.project ? [] : session.settled }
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

// The schema is only a request to some providers, so read replies with care.
export function tidySort(reply: unknown, packs: Pack[]): Sorted {
  const raw = record(reply)
  const domains = texts(raw.domains).filter(id => packs.some(one => one.id === id))
  const fit = (['sure', 'between', 'unclear', 'none'] as const).find(one => one === raw.fit) ?? 'none'
  return {
    action: raw.action === 'refine' ? 'refine' : 'pass',
    fit: fit !== 'none' && fit !== 'unclear' && domains.length === 0 ? 'unclear' : fit,
    domains,
    project: typeof raw.project === 'string' ? raw.project : '',
  }
}

export function tidyDraft(reply: unknown): Draft {
  const raw = record(reply)
  const rows = (value: unknown) => (Array.isArray(value) ? value.map(record) : [])
  const word = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
  const sections = rows(raw.sections).map(one => ({ title: word(one.title), points: texts(one.points) })).filter(one => one.title && one.points.length)
  const action = raw.action === 'switch' ? 'switch' : raw.action === 'refine' && sections.length > 0 ? 'refine' : 'pass'
  return {
    action,
    switch_to: word(raw.switch_to),
    goal: word(raw.goal),
    sections,
    decisions: rows(raw.decisions)
      .map(one => ({
        id: word(one.id),
        header: word(one.header) || 'Decision',
        question: word(one.question),
        options: rows(one.options).map(each => ({ label: word(each.label), effect: word(each.effect) })).filter(each => each.label).slice(0, 4),
      }))
      .filter(one => one.id && one.question && new Set(one.options.map(each => each.label)).size === one.options.length && one.options.length > 1),
    facts: rows(raw.facts).map(one => ({ id: word(one.id), value: word(one.value) })),
    assumptions: texts(raw.assumptions),
    out_of_scope: texts(raw.out_of_scope),
    done_when: texts(raw.done_when),
    project: word(raw.project),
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
