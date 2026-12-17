import type { Game,draft } from './game.mts'
import type { Barrier } from './founding.mts'
import { localRules,settleApplicants,parkGame } from './founding.mts'

// Read the same application queue as settlement. A forecast never decides a rival move,
// merchant bid or shopping outcome, and never turns empty beds into applications.
export function housingOutlook(g:Game,p:ReturnType<typeof draft>){
  const d=p.reserved,t=g.towns[0],month=g.opening.turn
  const opening=t.tenant?month:t.lease??(p.co?month+1:0)
  const finish=Math.min(6,Math.max(opening,...[...p.finished,...p.pending].map(w=>w.due),month))
  const tenant=opening>0&&opening<=finish
  const blocked:Barrier[]=[]
  const arrivals=parkGame(g)?settleApplicants(g.opening,g.opening.households!,d,[],tenant,blocked):[]
  const locals=g.opening.households!.filter(h=>h.home.seat==='A')
  const people=locals.reduce((n,h)=>n+h.size,0)
  const incoming=arrivals.reduce((n,h)=>n+h.size,0)
  const occupied=locals.concat(arrivals)
  const vacancy=(id:string)=>d.map.buildings.find(b=>b.id===id)!.homes>occupied.filter(h=>h.home.building===id).length
  const waiting=blocked.filter(b=>vacancy(b.building))
  const service=waiting.filter(b=>b.reason==='services').sort((a,b)=>a.size-b.size)[0]

  return {people,incoming,waiting,service,finish,tenant,room:d.servicePlaces-people-incoming,
    local:localRules(g.opening),capacity:Math.min(d.housingPlaces,d.servicePlaces)}
}
