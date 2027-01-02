// The parts every comparison needs: write the code for a line, run its tests, mark it, and vote on it.
import { execFile } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { complete } from './live.ts'
import type { Call } from '../lib/flow.ts'

/** `run` is judged by tests that run the code, `read` by a list of yes-or-no checks. */
export type Case = {
  id: string
  area: string
  kind: 'run' | 'read'
  line: string
  /** What the code must export. Every version gets it, and it gives nothing away. */
  contract: string
  /** The code the line is about, when there is some. */
  base?: string
  tests?: string
  /** Which entries of `tests` the checks stand for, when it is not all of them. */
  keep?: number[]
  checks: string[]
}

const text = { type: 'string' }
export const shape = (properties: Record<string, unknown>) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false })

export async function retry<T>(call: Omit<Call, 'model'> & { model: string }): Promise<T> {
  for (let left = 2; ; left--) {
    try {
      return (await complete(call as Call)) as T
    } catch (error) {
      if (left === 0) throw error
    }
  }
}

export async function build(request: string, one: Case): Promise<string> {
  const system = one.base
    ? 'You are a coding assistant. Return the complete updated file in "code".'
    : 'You are a coding assistant. There is no existing code to read, so write a small, complete, self-contained version in one file. Return all of it in "code" and a short message to the person in "note".'
  const frame = one.contract ? `\n\n<frame>\n${one.contract}\n</frame>` : ''
  const base = one.base ? `<file>\n${one.base}\n</file>\n\n` : ''
  const reply = await retry<{ code: string }>({ model: 'sonnet', system, prompt: `${base}${request}${frame}`, schema: shape({ code: text, note: text }), maxTokens: 24000, timeoutMs: 280000 })
  return reply.code.replace(/^```\w*\n|\n```\s*$/g, '')
}

/** Runs the tests in a folder of their own. `--permission` stops honest mistakes, such as
 *  a write outside that folder. It does not stop an attack: the code can still use the
 *  network and reach other Node programs. So use only cases that you wrote or read. */
export async function runTests(one: Case, code: string): Promise<boolean[]> {
  const dir = await mkdtemp(join(realpathSync(tmpdir()), 'lens-run-'))
  try {
    await writeFile(join(dir, 'solution.mjs'), code)
    await writeFile(join(dir, 'tests.mjs'), one.tests!)
    await writeFile(join(dir, 'go.mjs'), `const say = rows => { console.log('@@' + JSON.stringify(rows)); process.exit(0) }
process.on('unhandledRejection', () => {}); process.on('uncaughtException', () => {})
let mod, tests
try { tests = (await import('./tests.mjs')).default } catch (e) { console.log('BROKEN TESTS ' + e); process.exit(1) }
try { mod = await import('./solution.mjs') } catch (e) { say(tests.map(() => 'load: ' + e)) }
const rows = []
for (const one of tests) rows.push(await Promise.race([(async () => { try { return (await one.check(mod)) === true || 'no' } catch (e) { return 'threw: ' + e } })(), new Promise(done => setTimeout(() => done('slow'), 4000))]))
say(rows)`)
    const out = await new Promise<string>(done => execFile(process.execPath, ['--permission', `--allow-fs-read=${dir}`, join(dir, 'go.mjs')], { cwd: dir, timeout: 50000, env: {} }, (_, stdout, stderr) => done(stdout + stderr)))
    const found = out.split('\n').find(line => line.startsWith('@@'))
    if (!found) return one.checks.map(() => false)
    const rows = (JSON.parse(found.slice(2)) as (true | string)[]).map(row => row === true)
    return one.keep ? one.keep.map(at => rows[at]!) : rows
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

export async function mark(one: Case, code: string): Promise<boolean[]> {
  if (one.kind === 'run') return runTests(one, code)
  const { answers } = await retry<{ answers: { yes: boolean }[] }>({
    model: 'sonnet',
    system: 'You review code strictly. Answer each check from the code alone. Say yes only if the code really does it, and no if it is missing, partial or only mentioned in a comment.',
    prompt: `Request: ${one.line}\n\n<code>\n${code}\n</code>\n\nChecks:\n${one.checks.map((check, i) => `${i + 1}. ${check}`).join('\n')}`,
    schema: shape({ answers: { type: 'array', items: shape({ n: { type: 'integer' }, why: text, yes: { type: 'boolean' } }), minItems: one.checks.length, maxItems: one.checks.length } }),
    maxTokens: 4000, timeoutMs: 200000,
  })
  return answers.map(answer => answer.yes)
}

/** How much the person would prefer `ours`: 1, 0.5 or 0. Asked in both orders. */
export async function prefer(line: string, wishes: string, ours: string, other: string): Promise<number> {
  const ask = async (a: string, b: string) =>
    (await retry<{ better: string }>({
      model: 'sonnet',
      system: 'Two assistants were given the same request and wrote code. You are the person who asked. Pick the result you would be happier to receive and keep: it does what you asked, it works, it does not fail later in a way you would hate, and it is no more than you wanted. Do not reward or punish length, comments or style by themselves. Say "same" if there is no real difference.',
      prompt: `What you asked for: ${line}${wishes ? `\nWhat you said when asked:\n${wishes}` : ''}\n\n<A>\n${a}\n</A>\n\n<B>\n${b}\n</B>`,
      schema: shape({ reason: text, better: { type: 'string', enum: ['A', 'B', 'same'] } }), maxTokens: 1500, timeoutMs: 150000,
    })).better
  const [first, second] = await Promise.all([ask(ours, other), ask(other, ours)])
  return ((first === 'A' ? 1 : first === 'same' ? 0.5 : 0) + (second === 'B' ? 1 : second === 'same' ? 0.5 : 0)) / 2
}
