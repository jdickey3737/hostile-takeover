import { neighbors,frontage } from './neighborhood.mts'
import type { Development } from './neighborhood.mts'
import type { Household } from './housing.mts'

type Trip = {id:string; from:string; to:string}
type Tenant = {site:string; business:string}

// Routes describe observed one-way trips. No trips are inferred from capacity.
export function activityView(town:Development, seat:string, residents:Household[], tenants:Tenant[], trips:Trip[]){
  const map=town.map
  const streets=new Set(town.access)
  const local=residents.filter(h=>h.home.seat===seat)
  const occupied=new Map(local.map(h=>[JSON.stringify([h.home.building,h.home.unit]),h.size]))
  const sites=map.buildings.map(b=>({
    id:b.id,units:Array.from({length:b.homes},(_,i)=>occupied.has(JSON.stringify([b.id,i]))),
    residents:Array.from({length:b.homes},(_,i)=>occupied.get(JSON.stringify([b.id,i]))??0),
    businesses:tenants.filter(t=>t.site===b.id).map(t=>t.business).sort()
  }))
  const loads:Record<number,number>={}
  for(const cell of streets)loads[cell]=0
  function doors(site:string){
    if(site==='outside')return town.regionalAccess && map.gateway!==undefined?[map.gateway]:[]
    const b=map.buildings.find(b=>b.id===site)
    return b?frontage(map,b).filter(i=>streets.has(i)):[]
  }
  const ids=new Set<string>()
  for(const trip of trips){
    if(!trip.id || ids.has(trip.id))throw new Error('Duplicate or missing trip')
    ids.add(trip.id)
    const queue=doors(trip.from),goals=new Set(doors(trip.to))
    const previous=new Map(queue.map(i=>[i,-1]))
    let end=-1
    for(const cell of queue){
      if(goals.has(cell)){end=cell;break}
      for(const {to} of neighbors(map,cell)){
        if(!streets.has(to)||previous.has(to))continue
        previous.set(to,cell)
        queue.push(to)
      }
    }
    if(end===-1)throw new Error('No street route for trip')
    while(end!==-1){loads[end]++;end=previous.get(end)!}
  }
  return {sites,loads,trips:trips.length,occupied:occupied.size}
}
