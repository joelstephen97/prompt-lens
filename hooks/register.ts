// The Claude Code side: hears Enter, runs the flow, answers /lens.

import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import { HELP, readCommand, showStatus } from '../lib/commands.ts'
import { NEW_SESSION, parseReply, refine } from '../lib/flow.ts'
import type { Host, Session } from '../lib/flow.ts'
import { PACK_SCHEMA, packFiles, packSystem, slugOf } from '../lib/newpack.ts'
import { checkPack, findPack, loadPacks, titleOf } from '../lib/packs.ts'
import type { Pack, Reader } from '../lib/packs.ts'
import type {} from '../types'

const session = atom({ plugin: 'prompt-lens', key: 'session' } as const, NEW_SESSION)

type $ = EngineInterface
type Library = { packs: Pack[]; drafts: Pack[]; problems: string[]; userRoot: string }

// Read once, and again after any /lens command.
let library: Promise<Library> | null = null

function packsOf($: $): Promise<Library> {
  library ??= openLibrary($)
  return library
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'lens',
      description: 'Prompt Lens: turn crude prompts into expert ones',
      argumentHint: '[on|off|domain <name>|last|forget|new <domain>|approve <domain>]',
    })
    return next(e)
  })

  on('prompt.submit', async ($, e, next) => {
    // Only what the person typed: not notifications, schedules, other agents,
    // `claude -p` runs, or a message steering a turn already under way.
    if (e.command || e.isMeta || e.turnId || !(await isTyped($, e.origin.kind))) return next(e)
    if ((await $.store.get('isOff')) === true) return next(e)

    const { packs } = await packsOf($)
    const before = await read($, session)
    const outcome = await refine(e.text, packs, before, hostOf($, before, packs))

    if (outcome.session !== before) await update($, session, () => outcome.session)
    showDomain($, outcome.session, packs)
    if (outcome.note) $.ui.toast(outcome.note)
    $.ui.log(`${outcome.isRefined ? 'refined' : 'as typed'} (${outcome.why})`, { to: 'debug' })
    return next(outcome.text === e.text ? e : { ...e, text: outcome.text })
  }).catch(($, e, next) => next(e))

  on('command.run', { command: 'lens' }, async ($, e) => {
    library = null // Picks up packs edited since the last look.
    const { packs, drafts, problems, userRoot } = await packsOf($)
    const now = await read($, session)
    const isOff = (await $.store.get('isOff')) === true
    const command = readCommand(e.args)
    const save = async (next: Session) => {
      await update($, session, () => next)
      showDomain($, next, packs)
    }

    switch (command.kind) {
      case 'status':
        return { text: showStatus({ session: now, isOff, packs, drafts, problems }) }
      case 'on':
        await $.store.set('isOff', false)
        await save({ ...now, isQuiet: false })
        return { text: 'Prompt Lens is on.' }
      case 'off':
        await $.store.set('isOff', true)
        $.ui.status(undefined)
        return { text: 'Prompt Lens is off in every session. /lens on brings it back.' }
      case 'domain': {
        const pack = findPack(command.name, packs)
        if (!pack) return { text: `No pack called "${command.name}". You have: ${packs.map(one => titleOf(one, packs)).join(', ')}.` }
        await $.store.set('isOff', false)
        await save({ ...now, domain: pack.id, isQuiet: false })
        return { text: `Domain: ${titleOf(pack, packs)}.` }
      }
      case 'forget':
        if (now.project) await $.store.delete(`facts:${now.project}`)
        await save(NEW_SESSION)
        return { text: `Forgot this session's domain and decisions${now.project ? `, and the saved facts for ${now.project}` : ''}.` }
      case 'last':
        return { text: now.last ? `You typed:\n${now.last.original}\n\nSent instead:\n${now.last.refined}` : 'Nothing refined in this session yet.' }
      case 'new':
        return { text: await draftPack($, command.name, userRoot, [...packs, ...drafts]) }
      case 'approve': {
        const draft = findPack(command.name, drafts)
        if (!draft) return { text: drafts.length ? `No draft called "${command.name}". Drafts: ${drafts.map(one => one.name).join(', ')}.` : 'There are no drafts waiting.' }
        const file = `${userRoot}/${draft.id}/pack.yaml`
        await $.fs.write(file, (await $.fs.read(file)).replace(/^draft: true\r?\n/m, ''))
        library = null
        return { text: `${draft.name} is ready to use.` }
      }
      default:
        return { text: HELP }
    }
  })
}

async function isTyped($: $, kind: string): Promise<boolean> {
  if (kind === 'composer' || kind === 'bridge') return true
  // Desktop and VS Code drive the session through the SDK, as `claude -p`
  // does; only they have a surface to show a question on.
  return kind === 'sdk' && (await $.session.surfaces()).length > 0
}

function showDomain($: $, now: Session, packs: Pack[]): void {
  const pack = packs.find(one => one.id === now.domain)
  $.ui.status(pack && !now.isQuiet ? pack.name : undefined)
}

function hostOf($: $, before: Session, packs: Pack[]): Host {
  return {
    async complete({ model, system, prompt, schema, maxTokens, timeoutMs }) {
      const reply = await $.model.complete({ model, system: [{ text: system, cache: true }], prompt, schema, maxTokens, timeoutMs, effort: 'low' })
      if (!reply.isAnswered) throw new Error(`the model gave no answer (${reply.reason})`)
      return parseReply(reply.text)
    },
    ask: (question, options, header) => $.ui.ask(question, { options, header }),
    progress: text => (text ? $.ui.status(`${text}...`) : showDomain($, before, packs)),
    async recent() {
      const rows = await $.session.messages()
      return rows
        .filter(row => row.text.trim())
        .slice(-6)
        .map(row => ({ role: row.role, text: row.text.replace(/\s+/g, ' ').slice(0, 700) }))
    },
    async factsFor(project) {
      const kept = await $.store.get(`facts:${project}`)
      return typeof kept === 'object' && kept !== null && !Array.isArray(kept) ? (kept as { [id: string]: string }) : {}
    },
    saveFacts: (project, facts) => $.store.set(`facts:${project}`, facts).then(() => undefined),
  }
}

async function openLibrary($: $): Promise<Library> {
  const reader: Reader = {
    list: async path => (await $.fs.list(path)).map(entry => ({ name: entry.name, isDirectory: entry.kind === 'dir' })),
    read: path => $.fs.read(path),
  }
  const home = (await $.env.get('CLAUDE_CONFIG_DIR')) ?? `${(await $.env.get('USERPROFILE')) ?? (await $.env.get('HOME')) ?? '.'}/.claude`
  // Your own packs live outside the plugin, so an update never removes them.
  const userRoot = `${home.replace(/\\/g, '/')}/prompt-lens/packs`
  const shipped = await loadPacks(reader, `${$.plugin.root.replace(/\\/g, '/')}/packs`)
  const mine = (await $.fs.exists(userRoot)) ? await loadPacks(reader, userRoot) : { packs: [], problems: [] }
  const all = [...shipped.packs.filter(one => !mine.packs.some(own => own.id === one.id)), ...mine.packs]
  return {
    packs: all.filter(one => !one.isDraft),
    drafts: all.filter(one => one.isDraft),
    problems: [...shipped.problems, ...mine.problems],
    userRoot,
  }
}

async function draftPack($: $, name: string, userRoot: string, all: Pack[]): Promise<string> {
  const slug = slugOf(name)
  if (!slug) return 'Name the domain, for example: /lens new photography'
  if (all.some(one => one.id === slug) || findPack(name, all)) return `There is already a pack for ${name}.`
  $.ui.status(`drafting the ${name} pack...`)
  try {
    const reply = await $.model.complete({ model: 'sonnet', system: packSystem(), prompt: `Domain: ${name}`, schema: PACK_SCHEMA, maxTokens: 12000, timeoutMs: 180000, effort: 'low' })
    if (!reply.isAnswered) return `Could not draft it: the model gave no answer (${reply.reason}).`
    const files = packFiles(parseReply(reply.text), name)
    for (const [file, text] of Object.entries(files)) await $.fs.write(`${userRoot}/${slug}/${file}`, text)
    const { packs, problems } = await loadPacks(
      { list: async path => (await $.fs.list(path)).map(entry => ({ name: entry.name, isDirectory: entry.kind === 'dir' })), read: path => $.fs.read(path) },
      userRoot,
    )
    const pack = packs.find(one => one.id === slug)
    const issues = pack ? checkPack(pack, packs) : problems
    return [
      `Drafted ${name}: ${pack?.topics.length ?? 0} topics and ${pack?.decisions.length ?? 0} decisions.`,
      `Read and edit it here: ${userRoot}/${slug}`,
      ...(issues.length ? ['To fix:', ...issues.map(one => `- ${one}`)] : []),
      `It stays unused until you run: /lens approve ${slug}`,
    ].join('\n')
  } catch (error) {
    return `Could not draft it: ${error instanceof Error ? error.message : String(error)}`
  } finally {
    $.ui.status(undefined)
  }
}
