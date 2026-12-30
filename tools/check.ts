// node tools/check.ts [folder of packs]: is every pack complete and consistent?
import { checkPack, loadPacks, renderPack, titleOf } from '../lib/packs.ts'
import { ROOT, reader } from './node.ts'

const { packs, problems } = await loadPacks(reader, process.argv[2] ?? `${ROOT}/packs`)
const issues = [...problems, ...packs.flatMap(pack => checkPack(pack, packs))]
for (const pack of packs) {
  console.log(`${titleOf(pack, packs)}: ${pack.areas.length} areas, ${pack.topics.length} topics, ${pack.decisions.length} decisions, ${renderPack(pack).length} characters`)
}
for (const issue of issues) console.error(`! ${issue}`)
console.log(issues.length ? `${issues.length} to fix` : 'All packs are complete.')
process.exitCode = issues.length ? 1 : 0
