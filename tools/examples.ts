// node tools/examples.ts [name]: writes examples/*.md from real runs, uses your plan.
// Nothing is edited afterwards: what is in the files is what was sent.
import { writeFile } from 'node:fs/promises'
import { NEW_SESSION, refine, SOLID } from '../lib/flow.ts'
import { loadPacks } from '../lib/packs.ts'
import { complete, pool } from './live.ts'
import { ROOT, reader, templateAsPack } from './node.ts'

// The first question gets "Solid". `pick`: which option to choose for each later question, the first when left out.
const EXAMPLES: { file: string; domain: string; line: string; pick?: number[] }[] = [
  { file: 'snake-game', domain: 'game-dev', line: 'make a snake game' },
  { file: 'jumping-game', domain: 'game-dev/web', line: 'make a one-button jumping game for phones' },
  { file: 'rename-photos', domain: 'software-dev', line: 'make a script that renames my photos by date' },
  { file: 'booking-page', domain: 'software-dev/web-apps', line: 'make a page where customers can book a time' },
  { file: 'quant-backtest', domain: 'quant', line: 'backtest my moving average strategy' },
  { file: 'photography-portrait', domain: 'photography', line: 'plan a nice portrait photo of my friend' },
]
const { packs } = await loadPacks(reader, `${ROOT}/packs`)
packs.push(...(await templateAsPack()))

const only = process.argv[2]
await pool(EXAMPLES.filter(one => !only || one.file === only), 5, async ({ file, domain, line, pick = [] }) => {
  const asked: string[] = []
  const out = await refine(line, packs, { ...NEW_SESSION, domain }, {
    complete,
    ask: async (question, options) => {
      const answer = options.includes(SOLID) ? SOLID : options[pick[asked.length - 1] ?? 0] ?? options[0]
      asked.push(`| ${question} | ${options.map(each => (each === answer ? `**${each}**` : each)).join('<br>')} |`)
      return answer
    },
    progress() {}, recent: async () => [], factsFor: async () => ({}), saveFacts: async () => {},
  })
  if (!out.isRefined) throw new Error(`${line}: ${out.why}`)
  const title = packs.find(pack => pack.id === domain)?.name
  await writeFile(`${ROOT}/examples/${file}.md`, `# ${line}\n\nDomain: ${title}\n\n## Asked\n\n${asked.length ? `| Question | Answer in bold |\n|---|---|\n${asked.join('\n')}` : 'Nothing. The request left no decision worth asking about.'}\n\n## Sent instead\n\n${out.text}\n`)
  console.log(`${file}: ${asked.length} questions, ${out.text.length} characters`)
})
