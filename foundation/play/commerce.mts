import { eventRules } from './events.mts'
import type { Game } from './game.mts'
import type { Opening } from '../core/round.mts'
import type { Neighborhood } from '../core/neighborhood.mts'
import { develop } from '../core/neighborhood.mts'
import { roadCells } from '../core/roads.mts'
import { rampSite } from '../core/region.mts'

export const commerceStart=-10
export const commerceRules=(o:Opening)=>eventRules(o)||o.rules==='central-park-10'
export const firms={
  mill:{name:'Furniture mill',pay:225,jobs:6,fee:350,detail:'Open to all workers. Gains two extra shifts on the southern strip.'},
  studio:{name:'Design studio',pay:320,jobs:4,fee:150,detail:'Only qualified primary workers can take these jobs. Gains one extra position on the southern strip.'}
}
export type Firm=keyof typeof firms
export const isFirm=(id:string):id is Firm=>Object.hasOwn(firms,id)
export const workshopOffer=(id:string)=>isFirm(id)||id==='millLater'
export function workshopJobs(map:Neighborhood,id:Firm){
  const shop=map.buildings.find(b=>b.id==='workshop')
  return firms[id].jobs+(shop?.improved?2:0)+(shop?.lots.every(i=>i>=144)?id==='mill'?2:1:0)
}

// Rows 13 and 14 border the public highway. Preserve both possible ramp mouths.
export function southLand(o:Opening){
  const r=o.region!,town=r.towns.find(t=>t.seat==='A')!
  const roads=new Set([...r.highways,...r.towns.map(t=>t.approach)].flatMap(a=>roadCells(r,a)))
  for(const side of ['east','west'] as const)
    for(const cell of rampSite(r,town,side)?.footprint??[])roads.add(cell)
  const reserved=Array.from({length:24},(_,i)=>144+i).filter(i=>
    roads.has((town.y+Math.floor(i/12))*r.width+town.x+i%12))
  return {reserved,available:24-reserved.length}
}
export function landStatus(g:Game){
  const d=develop(g.opening.seats[0].neighborhood!,[]),h=g.history.at(-1)
  const people=h?.residents??0,used=d.map.width*d.map.height-(d.map.reserved?.length??0)-d.vacantLots
  const surplus=g.history.filter(row=>row.net>row.supportReserve).length
  const owned=d.map.height>12
  return {owned,people,used,surplus,ready:!owned&&g.opening.turn>=5&&g.opening.turn<(eventRules(g.opening)?16:10)&&people>=9&&used>=30&&surplus>=2}
}

// A reproducible jump-in point for comparing employers without overwriting a regular town.
export function workshopTrial(){
  const orders=[['infill@36:0','street@15,27,39,51,63,75,87'],['market@88:2'],
    ['guarantee','duplex@72:3','services@4:3'],[],['annex'],['connect','workshop@149:0','street@136,148']]
  return {start:commerceStart,pay:50,seed:42,orders:[],tax:9,extended:true,
    plays:orders.map((orders,i)=>({orders,tax:i===2?6:9,pay:50,frontage:true,expandedHomes:true}))}
}
