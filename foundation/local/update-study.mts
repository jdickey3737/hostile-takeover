import { readFileSync, writeFileSync } from 'node:fs'
import { budgetStudy } from './budget.mts'
import { rivalry } from './rivalry.mts'
import { activityStudy } from './activity.mts'
import { landStudy } from './land.mts'
import { startingRegion, competingFrontage } from '../core/region.mts'
const file = new URL('../../Roads.html',import.meta.url)
let source = readFileSync(file,'utf8')
const renderer = readFileSync(new URL('../visual/town.mjs',import.meta.url),'utf8')
function embed(id:string,text:string) {
  const pattern = new RegExp('(<script [^>]*id="'+id+'">)[\\s\\S]*?</script>')
  if (!pattern.test(source)) throw new Error('Missing '+id)
  source=source.replace(pattern,(_,tag)=>tag+text+'</script>')
}
embed('layouts',JSON.stringify(landStudy().map(({sites,gateway,...view})=>view)))
embed('rivalry',JSON.stringify(rivalry().map(({homeIds,...r})=>r)))
embed('budgetData',JSON.stringify(budgetStudy()))
embed('activityData',JSON.stringify(activityStudy()))
embed('region',JSON.stringify([startingRegion(6),startingRegion(15),startingRegion(6,false),startingRegion(15,false)].map(region=>({
  ...region, contested:competingFrontage(region,4)
}))))
embed('renderer','\n'+renderer.replace('export function renderTown','function renderTown'))
writeFileSync(file,source)
