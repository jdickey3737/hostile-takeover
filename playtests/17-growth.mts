// Paired openings with identical regional policies. No tuning, gifts or changes to the save.
import {startGame,closeMonth,standing,draft,activityNow,type Game} from '../foundation/play/game.mts'
import {eventStart} from '../foundation/play/events.mts'
import {P} from './h.mts'

function firstFit(g:Game,kind:string){
 for(let lot=0;lot<144;lot++)for(const rotation of [0,1]){
  const order=kind+'@'+lot+':'+rotation+(kind==='flats'?'~loan6':'')
  try{
   if(draft(g,[order]).reserved.sites.some(b=>b.id===kind&&b.connected))return order
  }catch(e){
   if(!(e instanceof Error))throw e
  }
 }
 throw Error('No eligible placement for '+kind+' on seed '+g.opening.seed)
}
const n=24
for(const project of ['none','bakery','flats']){
 let wins=0,sales=0,visitor=0,pop=0,cash=0,pressure=0,worked=0
 for(let seed=1;seed<=n;seed++){
  let g=startGame(seed,eventStart)
  for(const a of P.regional.orders)g=closeMonth(g,a.map(x=>x==='coop'?'shareShop':x),9)
  if(project!=='none'){
   if(project==='flats')g=closeMonth(g,[],9)
   g=closeMonth(g,[firstFit(g,project)],9)
  }
  while(!g.finished){
   g=closeMonth(g,[],9)
   activityNow(g)
  }
  if(standing(g))wins++
  const last=g.history.at(-1)!
  pop+=last.residents
  cash+=last.cash-(g.towns[0].debt??0)
  worked+=last.jobs!.local
  for(const h of g.history.slice(5)){
   sales+=h.economy!.shop?.sales??0
   visitor+=h.economy!.visitingSales
   if(h.competition!.some(v=>v.rival==='Elm Heights'&&v.held>=2))pressure++
  }
 }
 console.log({project,wins,n,sales:Math.round(sales/n/100),visitor:Math.round(visitor/n/100),
  cash:Math.round(cash/n/100),population:pop/n,localJobs:worked/n,monthsWithTwoMeasures:pressure})
}
