// Compare explicit orders on paired seeds. No invalid actions are silently dropped.
import { first,P } from './h.mts'
import { startGame, closeMonth, standing } from '../foundation/play/game.mts'
import { affordabilityStart } from '../foundation/play/affordability.mts'
import { budgetStart } from '../foundation/play/household-budget.mts'

const plans:Record<string,string[][]>=Object.fromEntries(Object.entries(P).map(([id,p])=>[id,p.orders]))
for(const offer of ['grant','rebate','payroll','guarantee'])
  plans[offer]=[first,['market@88:2'],[offer,'services@4:3','duplex@72:3']]
const seeds=20
console.log('Plan | Tax | Completed | Municipal goal | Half of households cover costs | Both | Median pay (mean across seeds)')
for(const [name,plan] of Object.entries(plans))for(const rate of [6,9,12]){
  let wins=0,stable=0,both=0,median=0,done=0
  for(let seed=1;seed<=seeds;seed++){
    let g=startGame(seed,process.argv.includes('--affordability')?affordabilityStart:budgetStart)
    for(let i=0;i<6&&!g.finished;i++)g=closeMonth(g,plan[i]??[],i<2?9:rate)
    if(g.history.length<6)continue
    const h=g.history.at(-1)!,s=h.economy!.standards!
    const won=standing(g)>0,covered=s.count>0&&s.stable*2>=s.count
    done++
    wins+=+won
    stable+=+covered
    both+=+(won&&covered)
    median+=s.median??0
  }
  console.log([name,rate+'%',done,wins,stable,both,done?(median/done/100).toFixed(2):'—'].join(' | '))
}
