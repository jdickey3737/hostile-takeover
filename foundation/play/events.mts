import { retailSites } from './growth.mts'
import type { Opening } from '../core/round.mts'
import type { Game } from './game.mts'
import { develop } from '../core/neighborhood.mts'

export const eventStart=-11
export const eventRules=(o:Opening)=>o.rules==='central-park-11'
export const responses={
  retrain:{name:'Retrain residents',price:320,detail:'Teach current primary workers office skills for the rest of the game. The studio and office contract still need to offer jobs.'},
  recruit:{name:'Bid for emergency orders',price:200,detail:'Compete for one regional work contract. An available workforce, a trading shop and low taxes help. The bid costs money even on a loss.'},
  shuttle:{name:'Run shopping shuttles',price:160,detail:'Draw shoppers to your store. Visitors need a highway connection. Other towns can compete for the same shoppers.'},
  fair:{name:'Host a night market',price:260,detail:'Invite shoppers and music fans. Quiet households may move away. A trading shop is required.'},
  freight:{name:'Reserve freight capacity',price:250,detail:'Protect store inventory, workshop shifts and regional orders from delivery delays. Unfilled jobs still earn nothing.'},
  pool:{name:'Share deliveries',price:100,detail:'Reduce disruption to inventory, workshop shifts and regional orders. Your shop also shares customers with other reachable stores.'},
  placement:{name:'Fund job matching',price:180,detail:'Help residents secure outside work during the hiring rush. A ramp is required. Local employers may lose staff.'},
  retain:{name:'Support local hiring',price:290,detail:'Attract regional contract jobs to town for two months. Compete with outside wages for the same workers.'}
}
export type ResponseId=keyof typeof responses
export const responseOrder=(id:string):id is ResponseId=>Object.hasOwn(responses,id)
const incidents=[
  {id:'closure',title:'Factory closure',story:'A regional plant has closed. Commuters face layoffs and towns are competing for a single replacement contract.',choices:['recruit','retrain']},
  {id:'festival',title:'Festival crowds',story:'A touring festival is drawing shoppers across town lines. Households are reconsidering where to spend their money.',choices:['fair','shuttle']},
  {id:'delay',title:'Freight disruption',story:'Delayed deliveries threaten store inventory, workshop shifts and regional orders.',choices:['freight','pool']},
  {id:'boom',title:'Regional hiring rush',story:'Outside employers are hiring at higher wages. Local businesses risk losing experienced workers.',choices:['placement','retain']}
] as const
export function incident(o:Opening){
  if(!eventRules(o))return
  const starts=[7,10,13,15]
  if(o.horizon)for(let m=18;m<o.horizon;m+=3)starts.push(m)
  const start=starts.find(m=>o.turn===m||o.turn===m+1)
  if(!start)return
  const index=starts.indexOf(start)
  // Rotate the next sequence after each full cycle.
  const offset=(o.seed+2+2*Math.floor(index/4))%4
  return {...incidents[(offset+index*(o.seed%8>=4?3:1))%4],start,end:start+1}
}
export type Policy={choice?:ResponseId;until:number;contract?:boolean}
export function responseMenu(g:Game,i:number):ResponseId[]{
  const e=incident(g.opening)
  if(!e||e.start!==g.opening.turn)return []
  const d=develop(g.opening.seats[i].neighborhood!,[]),t=g.towns[i]
  const ready=(id:string)=>d.sites.some(s=>s.id===id&&s.connected)
  const retail=retailSites(d,!!t.tenant,g.opening.households!.filter(h=>h.home.seat===g.opening.seats[i].id).reduce((n,h)=>n+h.size,0)).length>0
  return e.choices.filter(id=>{
    if(id==='fair'||id==='shuttle')return retail
    if(id==='placement')return !!d.regionalAccess
    if(id==='retrain')return ready('services')
    if(id==='pool'||id==='freight')return !!(t.firm||t.tenant||retail)
    return true
  })
}
// Rivals see only opening conditions. A financially strained rival can pass.
export function rivalResponse(g:Game,i:number){
  const t=g.towns[i],cash=g.opening.balances[g.opening.seats[i].account]
  const choices=responseMenu(g,i).filter(id=>cash>=responses[id].price*100+180000)
  if(choices.includes('recruit')&&(!t.office&&t.firm?.id!=='studio'))return 'recruit'
  if(choices.includes('fair')&&!g.opening.seats[i].neighborhood?.ramp)return undefined
  const best:ResponseId[]=(t.jobless??0)>=3?['recruit','retain','shuttle','pool']:['retrain','placement','fair','freight']
  return choices.find(id=>best.includes(id))??choices[0]
}
export function eventLabor(g:Game,i:number,preview:boolean){
  const o=g.opening,e=incident(o),town=g.towns[i]
  if(!eventRules(o))return {}
  const p=town.policy?.until===e?.end?town.policy:undefined
  const disruption=e?.id==='delay'&&p?.choice!=='freight'
  const lost=disruption?(p?.choice==='pool'?1:2+(o.seed+o.turn)%3):0
  return {trained:g.trained,boom:e?.id==='boom',match:p?.choice==='placement',
    contract:p?.contract?5:p?.choice==='retain'?3:0,lost:preview?0:lost}
}
