// Reproducible mistake and recovery tests. No browser saves are read or changed.
import assert from 'node:assert/strict'
import { startGame,closeMonth,draft,options,standing,bridge,goalNet, type Game } from '../foundation/play/game.mts'
import { eventStart } from '../foundation/play/events.mts'
import { rescueTrial } from '../foundation/play/recovery.mts'
import { P } from './h.mts'

const recent=[
 ['infill@4:0','street@36,37,38,39,40,41,42,43,44,45,46,47~39~pay'],
 ['market@56:0','threestory@10:0'],
 ['duplex@0:0','services@84:0','street@51,63,75,87~51~pay'],
 ['threestory2@7:0','twostory@9:0']
]
const ramp=['connect@split','ramp-west@split']
type Plan={name:string;opening?:string[][];changes?:Record<number,string[]>;tax?:number;trial?:boolean;bank?:boolean;share?:boolean;regional?:boolean;skipFreight?:boolean}
const cases:Plan[]=[
 {name:'Wait'},
 {name:'Cut tax to 9%',tax:9},
 {name:'Cut tax to 6%',tax:6},
 {name:'Prevent · co-op instead of one home',changes:{4:['coop',recent[3][1]]}},
 {name:'Trial · $600 sponsor',trial:true,changes:{8:['sponsor']}},
 {name:'Trial · $1000 black market',trial:true,changes:{8:['illicit']}},
 {name:'Trial · black market and co-op',trial:true,changes:{8:['illicit','coop']}},
 {name:'Trial · black market and highway',trial:true,changes:{8:['illicit',...ramp]}},
 {name:'What if · share shop taxes',share:true},
 {name:'What if · bank funds co-op',bank:true,changes:{8:['coop']}},
 {name:'What if · bank funds highway',bank:true,changes:{8:ramp}},
 {name:'What if · sponsor and bank fund highway',trial:true,bank:true,changes:{8:['sponsor',...ramp]}},
 {name:'What if · sponsor and bank fund co-op',trial:true,bank:true,changes:{8:['sponsor','coop']}},
]
const earlier=rescueTrial().plays.map(p=>p.orders)
const builders:Plan[]=[
 {name:'Builder · empty workshop',opening:earlier},
 {name:'Builder · lease and skip duplexes',opening:earlier,changes:{4:[...earlier[3],'mill'],5:earlier[4].slice(1)}},
 {name:'Builder · sponsor and mill',opening:earlier,trial:true,changes:{7:['sponsor','mill']}},
 {name:'Builder · black market and mill',opening:earlier,trial:true,changes:{7:['illicit','mill']}}
]
const borrowed=recent[3].map(id=>id+'~loan9')
const borrowers:Plan[]=[
 {name:'Borrower · finance both homes',changes:{4:borrowed}},
 {name:'Borrower · wait for M6 co-op',changes:{4:borrowed,6:['coop']}},
 {name:'Borrower · hire immediately',changes:{4:[...borrowed,'coop']}},
 {name:'Borrower · hire and build jobs',changes:{4:[...borrowed,'coop'],13:['workshop@88:0'],14:['mill','dispatch'],15:['freight','dispatch'],16:['dispatch']},skipFreight:true}
]
const regional=P.regional.orders.slice(0,2).map(o=>[...o])
regional.push(['duplex@72:3~loan9','connect','ramp-west'],['services@4:3'])
const rivals:Plan[]=[
 {name:'Challenger · wait',opening:regional,regional:true},
 {name:'Challenger · co-op',opening:regional,regional:true,changes:{4:['services@4:3','coop']}},
 ...[9,6,12].map(tax=>({name:'Challenger · challenge then '+tax+'%',opening:regional,regional:true,tax,changes:{4:['services@4:3','challenge-C']}}))
]
// Only the bank counterfactual changes the town's balance directly. Advance the exact
// gap and charge the existing 10% fee. The same bill cannot trigger a second advance.
function advance(g:Game,orders:string[]){
 const key='town-A',limit=bridge(g),test=structuredClone(g)
 test.opening.balances[key]+=limit
 const amount=Math.max(0,limit-draft(test,orders).free)
 g.opening.balances[key]+=amount
 g.towns[0].debt=(g.towns[0].debt??0)+Math.round(amount*1.1)
 return amount
}
function play(plan:Plan,seed:number){
 let g=startGame(seed,eventStart,undefined,true),run=0,longest=0,loan=0
 g.legacyDeals=true
 if(plan.trial)g.recoveryTrial=true
 while(!g.finished){
  const m=g.opening.turn
  let orders=plan.changes?.[m]??(plan.opening??recent)[m-1]??[]
  const tax=plan.regional?(m>=7?plan.tax??9:9):plan.opening?9:m<6?9:m<8?12:plan.tax??12
  if(plan.skipFreight&&m===15&&!options(g).some(a=>a.id==='freight'))orders=orders.filter(id=>id!=='freight')
  if(plan.share&&m===8){
   // Hypothetical 1-action deal (only decision this month). The existing rebate
   // returns four of eight sales tax points through M15. No treasury grant.
   assert.equal(orders.length,0)
   assert.ok(options(g).some(o=>o.id==='coop'))
   g.towns[0].lease=9
   g.towns[0].deal='rebate'
  }
  if(!plan.opening&&seed===866895&&m===8&&!plan.changes?.[4]){
   assert.equal(g.opening.balances['town-A'],73400)
   assert.equal(g.towns[0].debt,12089)
   assert.equal(draft(g,[]).free,-11720)
  }
  // Negative free cash rejects even a zero-price order in the main rules.
  run=draft(g,[]).free<0&&!orders.some(o=>o==='sponsor'||o==='illicit')?run+1:0
  longest=Math.max(longest,run)
  try{
   if(plan.bank&&m===8)loan=advance(g,orders)
   draft(g,orders)
  }catch(e){
   if(!(e instanceof Error)||!e.message.includes('Short by'))throw e
   return {blocked:'M'+m+' '+e.message.split('Short by ')[1]}
  }
  g=closeMonth(g,orders,tax)
 }
 const h=g.history.at(-1)!,stats=h.economy!.standards!
 return {finish:h.month===16,win:standing(g)>0,loan,month:h.month,longest,people:h.residents,
  reserve:h.cash-(g.towns[0].debt??0),net:h.net,scored:goalNet(h),jobs:h.jobs!.local,stable:stats.stable+'/'+stats.count,
  debt:g.towns[0].debt??0}
}
function report(plans:Plan[],seed:number){
 console.log('Game',seed)
 console.log('Plan | Month | People | Cash less bank debt | Monthly net | Balance for goal | Local jobs | Stable homes | Won | Bank test loan')
 for(const p of plans){
  const r=play(p,seed)
  if(r.month===undefined){console.log(p.name+' | blocked '+r.blocked);continue}
  console.log([p.name,r.month,r.people,(r.reserve/100).toFixed(2),(r.net/100).toFixed(2),(r.scored/100).toFixed(2),r.jobs,r.stable,r.win?'yes':'no',(r.loan/100).toFixed(2)].join(' | '))
 }
}
report(cases,866895)
report(builders,375109)
report(borrowers,866895)
report(rivals,42)
console.log('Same plans on seeds 1–16. Blocked plans stop immediately. They are not replaced with a pass.')
console.log('Plan | Blocked | Finished | Won | Ended owing bank | 3+ consecutive months below bills without relief')
for(const p of [...cases,...builders,...borrowers,...rivals]){
 const batch=Array.from({length:16},(_,i)=>play(p,i+1))
 console.log([p.name,batch.filter(r=>r.blocked).length,batch.filter(r=>r.finish).length,batch.filter(r=>r.win).length,batch.filter(r=>r.debt).length,batch.filter(r=>r.longest!==undefined&&r.longest>=3).length].join(' | '))
}
