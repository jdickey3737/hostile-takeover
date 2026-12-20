import { retailSites } from './growth.mts'
import { finalMonth } from './season.mts'
import type { Game,draft } from './game.mts'
import type { Barrier } from './founding.mts'
import type { Development } from '../core/neighborhood.mts'
import { localRules,revised,settleApplicants,parkGame } from './founding.mts'
import { houseType } from './placement.mts'

// Read the same application queue as settlement. A forecast never decides a rival move,
// merchant bid or shopping outcome, and never turns empty beds into applications.
export function housingOutlook(g:Game,p:ReturnType<typeof draft>){
  const d=p.reserved,t=g.towns[0],month=g.opening.turn
  const opening=t.tenant?month:t.lease??(p.co?month+1:0)
  const finish=Math.min(finalMonth(g),Math.max(opening,...[...p.finished,...p.pending].map(w=>w.due),month))
  const tenant=opening>0&&opening<=finish||retailSites(d,false,g.opening.households!.filter(h=>h.home.seat==='A').reduce((n,h)=>n+h.size,0)).length>0
  const blocked:Barrier[]=[]
  const arrivals=parkGame(g)?settleApplicants(g.opening,g.opening.households!,d,[],tenant,blocked):[]
  const locals=g.opening.households!.filter(h=>h.home.seat==='A')
  const people=locals.reduce((n,h)=>n+h.size,0)
  const incoming=arrivals.reduce((n,h)=>n+h.size,0)
  const occupied=locals.concat(arrivals)
  const vacancy=(id:string)=>d.map.buildings.find(b=>b.id===id)!.homes>occupied.filter(h=>h.home.building===id).length
  const waiting=blocked.filter(b=>vacancy(b.building))
  const service=waiting.filter(b=>b.reason==='services').sort((a,b)=>a.size-b.size)[0]

  // Revised rules count a home as full once a family lives there. Spare beds are not openings.
  const open=d.map.buildings.reduce((n,b)=>n+(b.homes-occupied.filter(h=>h.home.building===b.id).length)*
    (houseType(b.type)?.household??b.placesPerHome),0)
  return {layout:d,people,incoming,waiting,service,finish,tenant,room:d.servicePlaces-people-incoming,
    local:localRules(g.opening),capacity:Math.min(revised(g.opening)?people+incoming+open:d.housingPlaces,d.servicePlaces)}
}

// People the connected homes hold when each is home to one family.
export function homePlaces(g:Game,d:Development){
  const here=g.opening.households!.filter(h=>h.home.seat==='A')
  return d.map.buildings.filter(b=>b.homes&&d.sites.some(s=>s.id===b.id&&s.connected)).reduce((n,b)=>{
    const living=here.filter(h=>h.home.building===b.id)
    return n+living.reduce((sum,h)=>sum+h.size,0)+(b.homes-living.length)*(houseType(b.type)?.household??b.placesPerHome)
  },0)
}

// Explain the missing half of local recruitment, independently of unemployment.
export function recruitmentHint(g:Game,d:Development,building:string){
  const t=g.towns[0]
  const count=g.opening.households!.filter(h=>h.home.seat==='A').reduce((n,h)=>n+h.size,0)
  const shop=retailSites(d,!!t.tenant,count).length>0
  const service=building.startsWith('tower')||building.startsWith('flats')||d.map.buildings.some(b=>(b.id==='services'||b.type==='clinic')&&d.sites.some(s=>s.id===b.id&&s.connected))
  if(d.regionalAccess||shop&&service)return 'Check the next move-in report.'
  const missing=[...(!shop?['an open shop (bakery or deli)']:[]),...(!service?['a connected service center or branch']:[])]
  return (!shop&&t.depot?'The parcel depot provides jobs but no shopping. ':'')+
    'Open a highway ramp or provide '+missing.join(' and ')+'. An access road alone does not open the highway.'
}
