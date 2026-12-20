import { develop } from '../core/neighborhood.mts'
import type { Neighborhood, Project } from '../core/neighborhood.mts'
import type { Offer } from '../core/round.mts'

export type Work = { installment?:number; phase?:number; id:string; started:number; price?:number; due:number; project:Project }
export type Order = Offer & { housingLoan?:import('./housing-loans.mts').HousingLoan; highway?:ReturnType<typeof import('./streets.mts').highwayTerms>; phases?:import('./streets.mts').StreetPhase[]; months:number; name:string; detail:string; needs?:string; locked?:string }
export function workPlan(map:Neighborhood, month:number, pending:Work[], orders:Order[]){
  const work=structuredClone(pending)
  for(const o of orders){
    if(!Number.isSafeInteger(o.months)||o.months<1)throw new Error('Invalid duration')
    if(!o.project) continue
    if(work.some(w=>w.id===o.id))throw new Error('Already under construction')
    if(o.phases){
      o.phases.forEach((phase,k)=>work.push({id:o.id,started:month,due:month+k,phase:k+1,
        price:phase.laborBase,installment:phase.payment,project:{kind:'streetPlan',cells:phase.cells}}))
      continue
    }
    work.push({id:o.id,started:month,price:o.housingLoan?.upfront??o.highway?.upfront??o.price,due:month+o.months-1,project:o.project})
  }
  work.sort((a,b)=>a.due-b.due||a.id.localeCompare(b.id))
  // Reserve every footprint now, including projects not yet ready for use.
  const reserved=develop(map,work.map(w=>w.project))
  const finished=work.filter(w=>w.due===month)
  const live=develop(map,finished.map(w=>w.project))
  return {reserved,live,finished,pending:work.filter(w=>w.due>month)}
}
