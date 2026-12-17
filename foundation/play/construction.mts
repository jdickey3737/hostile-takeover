import { develop } from '../core/neighborhood.mts'
import type { Neighborhood, Project } from '../core/neighborhood.mts'
import type { Offer } from '../core/round.mts'

export type Work = { id:string; started:number; price?:number; due:number; project:Project }
export type Order = Offer & { months:number; name:string; detail:string; needs?:string }
export function workPlan(map:Neighborhood, month:number, pending:Work[], orders:Order[]){
  const work=structuredClone(pending)
  for(const o of orders){
    if(!Number.isSafeInteger(o.months)||o.months<1)throw new Error('Invalid duration')
    if(!o.project) continue
    if(work.some(w=>w.id===o.id))throw new Error('Already under construction')
    work.push({id:o.id,started:month,price:o.price,due:month+o.months-1,project:o.project})
  }
  work.sort((a,b)=>a.due-b.due||a.id.localeCompare(b.id))
  // Reserve every footprint now, including projects not yet ready for use.
  const reserved=develop(map,work.map(w=>w.project))
  const finished=work.filter(w=>w.due===month)
  const live=develop(map,finished.map(w=>w.project))
  return {reserved,live,finished,pending:work.filter(w=>w.due>month)}
}
