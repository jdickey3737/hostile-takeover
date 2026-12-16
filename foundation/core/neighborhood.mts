import { money } from './ledger.mts'

// Lots use row-major local indices. A shared street consumes an edge, not a lot.
export type Street = { kind:'street'; from:number; to:number }
export type Building = {
  kind:'building'; id:string; type:string; lots:number[]; entrance:number
  homes:number; placesPerHome:number; servicePlaces:number; upkeep:number
}
export type Project = Street | Building
export type Neighborhood = {
  width:number; height:number; anchor:number; streets:Street[]; buildings:Building[]
  upkeepRecipient?:string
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
    else if (p.kind === 'building') map.buildings.push(p)
    else throw new Error('Unknown project')
  }
  const occupied = new Map<number,string>()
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
  const reached = distances(map.anchor, lot => graph.get(lot) ?? [])
  let homes = 0, housingPlaces = 0, servicePlaces = 0, upkeep = 0
  const sites = map.buildings.map(b => {
    const connected = reached.has(b.entrance)
    const places = money(money(b.homes) * money(b.placesPerHome))
    money(b.servicePlaces)
    upkeep = money(upkeep + money(b.upkeep))
    if (connected) {
      homes = money(homes + b.homes)
      housingPlaces = money(housingPlaces + places)
      servicePlaces = money(servicePlaces + b.servicePlaces)
    }
    return {id:b.id, connected, distance:reached.get(b.entrance) ?? null}
  })
  const access = [...reached.keys()].sort((a,b) => a-b)
  return {map, sites, access, homes, housingPlaces, servicePlaces, upkeep,
          vacantLots:map.width * map.height - occupied.size}
}

export type Development = ReturnType<typeof develop>

// Show only new adjacent links to the existing network. Longer chains can
// be planned one edge at a time by re-running the same preview.
export function connections(view: Development, lot: number) {
  if (view.access.includes(lot)) return []
  return neighbors(view.map,lot).filter(n => view.access.includes(n.to) &&
    !view.map.buildings.some(b => b.lots.includes(lot) && b.lots.includes(n.to)))
}
