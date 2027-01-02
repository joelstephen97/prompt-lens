// node tools/codex.ts: installs the plugin in a throwaway Codex profile and reads
// what Codex would send to its model. The model is a stand-in on this computer, so
// it needs the `codex` command but no account, and nothing is sent anywhere.
import { spawn } from 'node:child_process'
import { appendFile, mkdir, mkdtemp, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ROOT } from './node.ts'

const home = await mkdtemp(join(tmpdir(), 'prompt-lens-codex-'))
const work = join(home, 'work')
await mkdir(work)
const env = { ...process.env, CODEX_HOME: home, STAND_IN_KEY: 'none' }

let seen = ''
const model = createServer((request, response) => {
  let body = ''
  request.on('data', part => { body += part })
  request.on('end', () => {
    seen += body
    // A refusal Codex does not retry, so the run ends here.
    response.writeHead(400, { 'content-type': 'application/json' }).end('{"error":{"message":"stand-in model","type":"invalid_request_error"}}')
  })
})
await new Promise<void>(done => model.listen(0, '127.0.0.1', done))

/** Through a shell, because npm installs `codex` as a .cmd file on Windows. */
function codex(args: string, input = ''): Promise<string> {
  return new Promise(done => {
    const child = spawn(`codex ${args}`, { cwd: work, env, shell: true, stdio: 'pipe' })
    child.stdin.end(input)
    let out = ''
    const timer = setTimeout(() => child.kill(), 40000)
    child.stdout.on('data', part => { out += part })
    child.stderr.on('data', part => { out += part })
    child.on('close', () => { clearTimeout(timer); done(out) })
  })
}

// Codex puts the plugin's name in front of the skill's name.
const NAMED = '$prompt-lens:prompt-lens add a health bar'
const problems: string[] = []
try {
  await codex(`plugin marketplace add "${ROOT}"`)
  await codex('plugin add prompt-lens@prompt-lens')
  const list = await codex('plugin list')
  if (!/prompt-lens@prompt-lens\s+installed, enabled/.test(list)) problems.push(`the plugin did not install:\n${list}`)

  const { port } = model.address() as AddressInfo
  await appendFile(join(home, 'config.toml'), `\n[model_providers.stand-in]\nname = "stand-in"\nbase_url = "http://127.0.0.1:${port}/v1"\nenv_key = "STAND_IN_KEY"\nwire_api = "responses"\nrequest_max_retries = 0\nstream_max_retries = 0\nsupports_websockets = false\n`)
  // The trust question is skipped for this throwaway profile only: the one hook in it is ours.
  const run = (line: string) => codex(`exec --dangerously-bypass-hook-trust --skip-git-repo-check -c model_provider=stand-in -m stand-in -`, line)

  const out = await run('character should be able to run')
  if (!seen.includes('character should be able to run')) problems.push(`Codex never reached the stand-in model:\n${out.slice(0, 1500)}`)
  if (!seen.includes('prompt-lens:prompt-lens')) problems.push('the skill is not in the list Codex gives its model')
  if (!seen.includes('Prompt Lens: if this message is a short')) problems.push('the Enter hook added no note to a rough line')
  seen = ''
  await run('yes')
  if (!seen) problems.push('the second run never reached the stand-in model')
  if (seen.includes('Prompt Lens: if this message is a short')) problems.push('the Enter hook added a note to a reply')
  seen = ''
  await run(NAMED)
  if (!seen.includes('ask one question first, and only if the request is short or vague')) problems.push(`"${NAMED}" did not load the skill`)
} finally {
  model.close()
  await rm(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
console.log(problems.length ? problems.join('\n') : 'Codex: the plugin installs, the skill is listed, a rough line gets the note, a reply does not, and asking for the skill by name loads it.')
process.exit(problems.length ? 1 : 0)
