import { money } from './ledger.mts'
import { roadNetwork,roadCells } from './roads.mts'
import type { Road } from './roads.mts'

// Lots use row-major local indices. A shared street consumes an edge, not a lot.
export type Street = { kind:'street'; from:number; to:number }
export type Building = {
  kind:'building'; improved?:boolean; rotation?:number; id:string; type:string; lots:number[]; entrance:number
  homes:number; placesPerHome:number; servicePlaces:number; upkeep:number
}
export type Ramp = {kind:'ramp'; side:'west'|'east'}
export type Project = Street | Road | Building | Ramp | {kind:'streetPlan';cells:number[]}
export type Neighborhood = {
  width:number; height:number; anchor:number; streets:Street[]; buildings:Building[]
  upkeepRecipient?:string
  allowEmptyRoads?:boolean
  streetFrontage?:boolean
  roads?:Road[]
  reserved?:number[] // Public land excluded from construction and vacancy counts.
  gateway?:number
  ramp?:Ramp
}

function valid(map: Neighborhood, lot: number) {
  return Number.isSafeInteger(lot) && lot >= 0 && lot < map.width * map.height
}

export function neighbors(map: Neighborhood, lot: number) {
  if (!valid(map,lot)) throw new Error('Outside neighborhood')
  const x = lot % map.width
  return [
    {direction:'north',to:lot-map.width},
    {direction:'east',to:x+1 === map.width ? -1 : lot+1},
    {direction:'south',to:lot+map.width},
    {direction:'west',to:x === 0 ? -1 : lot-1}
  ].filter(n => valid(map,n.to))
}

// One shared access rule for placement, settlement and route endpoints.
export function frontage(map:Neighborhood,b:Building){
  const lots=map.streetFrontage?b.lots:[b.entrance]
  return [...new Set(lots.flatMap(i=>neighbors(map,i).map(n=>n.to)))].filter(i=>!b.lots.includes(i))
}

function distances(start: number, links: (lot:number) => number[]) {
  const distance = new Map([[start,0]])
  const queue = [start]
  for (const lot of queue) {
    for (const next of links(lot)) {
      if (distance.has(next)) continue
      distance.set(next, distance.get(lot)! + 1)
      queue.push(next)
    }
  }
  return distance
}

export function develop(base: Neighborhood, projects: Project[]) {
  const map = structuredClone(base)
  if (money(map.width) < 1 || money(map.height) < 1 ||
      !Number.isSafeInteger(map.width * map.height) || !valid(map,map.anchor))
    throw new Error('Invalid neighborhood')
  for (const p of structuredClone(projects)) {
    if (p.kind === 'street') map.streets.push(p)
    else if (p.kind === 'streetPlan' && map.roads) {
      if (!p.cells.length) throw Error('Empty street plan')
      for (const cell of p.cells) map.roads.push({kind:'road',type:'street',axis:'horizontal',from:cell,to:cell})
    }
    else if (p.kind === 'road' && map.roads) map.roads.push(p)
    else if (p.kind === 'ramp') {
      if (map.ramp) throw new Error('Only one ramp pair fits this approach')
      map.ramp = p
    }
    else if (p.kind === 'building') map.buildings.push(p)
    else throw new Error('Unknown project')
  }
  const occupied = new Map<number,string>()
  for(const lot of map.reserved??[]){
    if(!valid(map,lot)||occupied.has(lot))throw Error('Invalid public reservation')
    occupied.set(lot,'')
  }
  const ids = new Set<string>()
  map.buildings.sort((a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  for (const b of map.buildings) {
    if (!b.id.trim() || ids.has(b.id) || !b.lots.includes(b.entrance)) throw new Error('Invalid building')
    ids.add(b.id)
    b.lots.sort((a,b) => a-b)
    for (const lot of b.lots) {
      if (!valid(map,lot) || occupied.has(lot)) throw new Error('Lot unavailable')
      occupied.set(lot,b.id)
    }
    const footprint = distances(b.entrance, lot => neighbors(map,lot)
      .map(n => n.to).filter(n => occupied.get(n) === b.id))
    if (footprint.size !== b.lots.length) throw new Error('Disconnected footprint')
  }
  if (map.roads && map.streets.length) throw new Error('Cannot mix road layouts')
  for (const road of map.roads ?? []) {
    if (road.from > road.to) [road.from,road.to] = [road.to,road.from]
  }
  map.roads?.sort((a,b) => a.from-b.from || a.to-b.to)
  if(map.streetFrontage&&map.allowEmptyRoads&&!base.roads?.length&&map.roads?.length){
    const park=map.buildings.find(b=>b.id==='park')!
    const perimeter=new Set(frontage(map,park))
    const starts=map.roads.filter(r=>r.type==='street').flatMap(r=>roadCells(map,r)).filter(c=>perimeter.has(c))
    if(!starts.length)throw Error('Place at least one street cell beside the park.')
    // Prefer the original anchor when available. Keep the first network on later turns.
    if(!starts.includes(map.anchor))map.anchor=Math.min(...starts)
  }
  const network = map.roads && roadNetwork(map,map.roads,new Set(occupied.keys()),map.anchor)
  if (map.gateway !== undefined && (!network || !valid(map,map.gateway) ||
      neighbors(map,map.gateway).every(n=>!map.reserved?.includes(n.to)) && neighbors(map,map.gateway).length === 4)) throw new Error('Regional gateway must be a boundary cell')
  const graph = new Map<number,number[]>()
  for (const edge of map.streets) {
    if (edge.from > edge.to) [edge.from,edge.to] = [edge.to,edge.from]
    const {from,to} = edge
    if (!neighbors(map,from).some(n => n.to === to)) throw new Error('Street requires adjacent lots')
    if (graph.get(from)?.includes(to)) throw new Error('Duplicate street')
    if (occupied.has(from) && occupied.get(from) === occupied.get(to))
      throw new Error('Street crosses building')
    graph.set(from,[...(graph.get(from) ?? []),to])
    graph.set(to,[...(graph.get(to) ?? []),from])
  }
  map.streets.sort((a,b) => a.from-b.from || a.to-b.to)
  const reached = network?.distance ?? distances(map.anchor, lot => graph.get(lot) ?? [])
  if (map.ramp && (map.gateway === undefined || !reached.has(map.gateway) ||
      !['west','east'].includes(map.ramp.side))) throw new Error('Ramp requires a connected approach road')
  let homes = 0, housingPlaces = 0, servicePlaces = 0, upkeep = 0
  const sites = map.buildings.map(b => {
    const steps=network?frontage(map,b).flatMap(i=>reached.has(i)?[reached.get(i)!+1]:[]):[]
    const distance=network?(steps.length?Math.min(...steps):undefined):reached.get(b.entrance)
    const connected = distance !== undefined
    const places = money(money(b.homes) * money(b.placesPerHome))
    money(b.servicePlaces)
    upkeep = money(upkeep + money(b.upkeep))
    if (connected) {
      homes = money(homes + b.homes)
      housingPlaces = money(housingPlaces + places)
      servicePlaces = money(servicePlaces + b.servicePlaces)
    }
    return {id:b.id, connected, distance:distance ?? null}
  })
  const access = [...reached.keys()].sort((a,b) => a-b)
  const roadArea = network ? network.streets.size + network.freeways.size : 0
  return {map, sites, ...(map.gateway === undefined ? {} : {approachReady:reached.has(map.gateway),regionalAccess:Boolean(map.ramp)}), access, homes, housingPlaces, servicePlaces, upkeep,
          ...(network ? {land:{streets:network.streets.size,freeways:network.freeways.size,buildings:occupied.size}} : {}),
          vacantLots:map.width * map.height - occupied.size - roadArea}
}

export type Development = ReturnType<typeof develop>

// Show only new adjacent links to the existing network. Longer chains can
// be planned one edge at a time by re-running the same preview.
export function connections(view: Development, lot: number) {
  if (view.map.roads) {
    const taken = new Set(view.map.buildings.flatMap(b => b.lots))
    const network = roadNetwork(view.map,view.map.roads,taken,view.map.anchor)
    if (network.entrance(lot) !== undefined) return []
    return neighbors(view.map,lot).filter(n => !taken.has(n.to) && !network.freeways.has(n.to) &&
      network.entrance(n.to) !== undefined)
  }
  if (view.access.includes(lot)) return []
  return neighbors(view.map,lot).filter(n => view.access.includes(n.to) &&
    !view.map.buildings.some(b => b.lots.includes(lot) && b.lots.includes(n.to)))
}
