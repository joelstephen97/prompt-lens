// Real model calls outside a session, through `claude -p` on the same plan.
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Call } from '../lib/flow.ts'

const dir = join(tmpdir(), 'prompt-lens-eval')
mkdirSync(dir, { recursive: true })

export function complete({ model, system, prompt, schema, timeoutMs }: Call): Promise<unknown> {
  const file = join(dir, `${createHash('sha1').update(system).digest('hex')}.txt`)
  if (!existsSync(file)) writeFileSync(file, system)
  const args = ['-p', '--model', model, '--effort', 'low', '--system-prompt-file', file, '--json-schema', JSON.stringify(schema), '--output-format', 'json', '--setting-sources', '', '--tools', '', '--no-session-persistence']
  return new Promise((resolve, reject) => {
    const child = spawn('claude', args, { cwd: dir, env: { ...process.env, VERIFY_CLAIMS: '0' } })
    const timer = setTimeout(() => child.kill(), timeoutMs + 20000)
    let out = ''
    let err = ''
    child.stdout.on('data', data => (out += data))
    child.stderr.on('data', data => (err += data))
    child.on('error', reject)
    child.on('close', () => {
      clearTimeout(timer)
      try {
        const reply = JSON.parse(out)
        if (reply.is_error || !reply.structured_output) throw new Error(String(reply.result).slice(0, 200))
        resolve(reply.structured_output)
      } catch (error) {
        reject(new Error(`no answer: ${error instanceof Error ? error.message : error} ${err.slice(0, 200)}`))
      }
    })
    child.stdin.end(prompt)
  })
}

/** Runs `work` over `items`, a few at a time, keeping their order. */
export async function pool<T, R>(items: T[], size: number, work: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = []
  let next = 0
  await Promise.all(Array.from({ length: size }, async () => {
    while (next < items.length) {
      const at = next++
      out[at] = await work(items[at])
    }
  }))
  return out
}
