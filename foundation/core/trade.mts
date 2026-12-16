// One round, one compatible cargo unit. Rules supply usable routes and allocations.
// Validating the whole manifest avoids giving the first submitted route priority.
export type Hub = { id: string; kind: 'seaport' | 'airport' | 'train-depot'; capacity: number }
export type Route = { id: string; supply: string; demand: string; hub: string }
export type Market = {
  hubs: Hub[]
  routes: Route[]
  supply: Record<string, number>
  demand: Record<string, number>
}
export type Shipment = { route: string; units: number }

function units(n: number) {
  if (!Number.isSafeInteger(n) || n < 0) throw new Error('Invalid trade quantity')
  return n
}

export function checkShipments(market: Market, shipments: Shipment[]) {
  const supply = new Map(Object.entries(market.supply))
  const demand = new Map(Object.entries(market.demand))
  const capacity = new Map(market.hubs.map(h => [h.id, h.capacity]))
  const routes = new Map(market.routes.map(r => [r.id, r]))
  if (capacity.size !== market.hubs.length || routes.size !== market.routes.length)
    throw new Error('Duplicate hub or route')
  for (const pool of [supply,demand,capacity]) {
    for (const [id,n] of pool) {
      if (!id.trim()) throw new Error('Missing trade ID')
      units(n)
    }
  }
  for (const r of routes.values()) {
    if (!r.id.trim() || !supply.has(r.supply) || !demand.has(r.demand) || !capacity.has(r.hub))
      throw new Error('Invalid trade route')
  }
  function consume(pool: Map<string,number>, id: string, n: number, label: string) {
    const remaining = pool.get(id)! - units(n)
    if (remaining < 0) throw new Error('Exceeded ' + label)
    pool.set(id, remaining)
  }
  const used = new Set<string>()
  let volume = 0
  for (const shipment of [...shipments].sort((a,b) => a.route < b.route ? -1 : a.route > b.route ? 1 : 0)) {
    const r = routes.get(shipment.route)
    if (!r || used.has(r.id)) throw new Error('Unknown or repeated route')
    used.add(r.id)
    consume(supply,r.supply,shipment.units,'supply')
    consume(demand,r.demand,shipment.units,'demand')
    consume(capacity,r.hub,shipment.units,'capacity')
    volume = units(volume + shipment.units)
  }
  return { volume, remainingSupply:Object.fromEntries(supply), unmetDemand:Object.fromEntries(demand),
           spareCapacity:Object.fromEntries(capacity) }
}
