import type { Development } from './neighborhood.mts'

export type Address = { seat:string; building:string; unit:number }
export type Household = { id:string; account:string; size:number; home:Address }
export type Move = { household:string; to:Address }
type Town = { seat:string; development?:Development }

function key(a:Address) {
  return JSON.stringify([a.seat,a.building,a.unit])
}

// The simulation supplies cleared moves. Apply the whole allocation before
// checking occupancy so swaps are independent of submission order.
export function house(towns:Town[], residents:Household[], moves:Move[] = []) {
  const assignments = new Map(moves.map(m => [m.household,m.to]))
  if (assignments.size !== moves.length) throw new Error('Household moved twice')
  const households = residents.map(h => ({
    ...h, home:structuredClone(assignments.get(h.id) ?? h.home)
  })).sort((a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  const ids = new Set<string>(), accounts = new Set<string>(), occupied = new Set<string>()
  const bySeat = new Map(towns.map(t => [t.seat, t.development]))
  for (const h of households) {
    if (!h.id.trim() || !h.account.trim() || ids.has(h.id) || accounts.has(h.account) ||
        !Number.isSafeInteger(h.size) || h.size < 1) throw new Error('Invalid household')
    ids.add(h.id)
    accounts.add(h.account)
    const {seat,building,unit} = h.home
    const town = bySeat.get(seat)
    const site = town?.map.buildings.find(b => b.id === building)
    if (!site || !town?.sites.some(s => s.id === building && s.connected) ||
        !Number.isSafeInteger(unit) || unit < 0 || unit >= site.homes)
      throw new Error('Unavailable home')
    if (h.size > site.placesPerHome) throw new Error('Household does not fit')
    const address = key(h.home)
    if (occupied.has(address)) throw new Error('Home already occupied')
    occupied.add(address)
  }
  for (const id of assignments.keys()) if (!ids.has(id)) throw new Error('Unknown household')
  return households
}

export function housingReport(seat:string, town:Development, before:Household[], after:Household[]) {
  const local = after.filter(h => h.home.seat === seat)
  const start = new Set(before.filter(h => h.home.seat === seat).map(h => h.id))
  const staying = local.filter(h => start.has(h.id)).length
  const residents = local.reduce((n,h) => n+h.size,0)
  const occupied = new Map<string,number>()
  for (const h of local) occupied.set(h.home.building,(occupied.get(h.home.building) ?? 0)+1)
  const vacantBySize: Record<number,number> = {}
  let spareInOccupied = 0
  for (const b of town.map.buildings) {
    if (!b.homes || !town.sites.some(s => s.id === b.id && s.connected)) continue
    const used = occupied.get(b.id) ?? 0
    spareInOccupied += used*b.placesPerHome
    if (b.homes > used) vacantBySize[b.placesPerHome] = (vacantBySize[b.placesPerHome] ?? 0) + b.homes-used
  }
  return {
    residents, households:local.length, arrivedHouseholds:local.length-staying,
    departedHouseholds:start.size-staying, vacantHomes:town.homes-local.length, vacantBySize,
    spareInOccupied:spareInOccupied-residents, serviceShortfall:Math.max(0,residents-town.servicePlaces)
  }
}
