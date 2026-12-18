import { first,closeMonth,startGame } from './h.mts'
import { standing } from '../foundation/play/game.mts'
import { commerceStart } from '../foundation/play/commerce.mts'
console.log('Site | Tenant | Completed | Wins | Mean shifts | Mean stable households | Mean M10 cash after debt')
for(const south of [false,true])for(const firm of ['mill','studio','vacant']){
 let wins=0,jobs=0,stable=0,cash=0,count=0
 for(let seed=1;seed<=60;seed++){
  let g=startGame(seed,commerceStart)
  const plan=[first,['market@88:2'],['guarantee','duplex@72:3','services@4:3'],[],
    south?['annex']:[],south?['connect','workshop@149:0','street@136,148']:['workshop@12:0'],
    firm==='vacant'?[]:[firm],[],[],[]]
  for(const orders of plan){
    g=closeMonth(g,orders,g.opening.turn===3?6:9)
    if(g.finished)break
  }
  if(g.history.length<10)continue
  const h=g.history.at(-1)!
  count++
  wins+=+(standing(g)>0)
  jobs+=h.jobs!.slots.find(s=>s.sector===firm)?.filled??0
  stable+=h.economy!.standards!.stable
  cash+=h.cash-(g.towns[0].debt??0)
 }
 console.log([south?'South':'Original',firm,count,wins,...[jobs,stable,cash/100].map(n=>(n/count).toFixed(2))].join(' | '))
}
