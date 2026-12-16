import { challengeResult } from './challenge.mts'
import type { Round } from './round.mts'
import { available, money } from './ledger.mts'
import { develop } from './neighborhood.mts'
import { housingReport } from './housing.mts'

// The host selects the viewer. Build an explicit projection rather than exposing
// journal records, whose IDs and hashes can encode other players' decisions.
export function treasuryReport(state: Round, viewer: string) {
  const { opening, result, manifest } = state
  const seat = opening.seats.find(s => s.id === viewer)
  const plan = state.plans.find(p => p.seat === viewer)
  if (!seat || !plan) throw new Error('Unknown seat')
  if (state.phase !== 'settled' || !result) throw new Error('Round still open')
  const frozen = manifest?.find(p => p.seat === viewer)
  if (!frozen || frozen.hash !== plan.hash || frozen.revision !== plan.revision)
    throw new Error('Plan does not match cutoff')

  const account = seat.account
  const start = opening.balances[account]
  const free = available(opening.balances, opening.holds ?? [])[account]
  const carried = new Set(opening.holds?.filter(h => h.account === account).map(h => h.id))
  const orders = seat.offers.filter(o => plan.orders.includes(o.id))
    .map(o => ({ order:o.id, cost:o.price, reserved:o.liability }))
  const incoming = result.entries.filter(e => e.to === account).reduce((n,e) => money(n + e.amount), 0)
  const outgoing = result.entries.filter(e => e.from === account).reduce((n,e) => money(n + e.amount), 0)
  const taxes = { wages:0, sales:0, retained:0 }
  for (const tax of result.taxes ?? []) {
    if (tax.account === account) taxes[tax.kind] = money(taxes[tax.kind] + tax.amount)
  }
  const cost = orders.reduce((n,o) => money(n + o.cost), 0)
  const reserved = orders.reduce((n,o) => money(n + o.reserved), 0)
  const due = result.due?.filter(d => carried.has(d.id)) ?? []
  const charged = due.reduce((n,d) => money(n + d.charge), 0)
  const released = due.reduce((n,d) => money(n + (d.amount - d.charge)), 0)
  const upkeep = plan.development?.upkeep ?? 0
  const other = money(outgoing - cost - charged - upkeep)
  const cash = result.closing[account]
  const spendable = available(result.closing, result.holds)[account]
  if (orders.length !== plan.orders.length || cost !== plan.immediate || reserved !== plan.liability ||
      free - cost - reserved !== plan.available || start - outgoing + incoming !== cash ||
      free - cost - reserved - other - upkeep + incoming + released !== spendable ||
      spendable !== result.available[account])
    throw new Error('Treasury report does not reconcile')

  const before = seat.neighborhood && develop(seat.neighborhood,[])
  const after = plan.development
  const flow = result.flows?.find(f=>f.seat===viewer)
  const challenges = result.challenges?.filter(c=>c.target===viewer || c.sponsor===viewer)
    .map(c=>challengeResult(c,opening.turn,result.households ?? []))
  const temporary = challenges?.some(c=>c.target===viewer) ?? false
  const construction = before && after && {
    homes:after.homes, housingPlaces:after.housingPlaces, servicePlaces:after.servicePlaces,
    addedHomes:after.homes-before.homes, addedUpkeep:after.upkeep-before.upkeep,
    vacantLots:after.vacantLots,
    ...(after.regionalAccess === undefined ? {} : {regionalAccess:after.regionalAccess || temporary,temporary:temporary && !after.regionalAccess,approachReady:after.approachReady,ramp:after.map.ramp?.side ?? null}),
    ...(after.land ? {land:{...after.land}} : {}),
    disconnected:after.sites.filter(s => !s.connected).map(s => s.id),
    restored:after.sites.filter(s => s.connected && before.sites.some(old =>
      old.id === s.id && !old.connected)).map(s => s.id)
  }
  return {
    ...(challenges?.length ? {challenges} : {}),
    ...(construction ? {construction} : {}),
    ...(flow ? {visitors:{incoming:flow.visitorSpending,outgoing:flow.residentSpendingAway,
      net:flow.visitorSpending-flow.residentSpendingAway,salesTax:flow.visitorTax}} : {}),
    ...(after && opening.households && result.households ?
      {housing:housingReport(viewer,after,opening.households,result.households)} : {}),
    turn:opening.turn, seat:viewer, revision:plan.revision, locked:plan.locked,
    opening:{cash:start, held:start-free, available:free},
    orders,
    taxes,
    payments:{incoming, orders:cost, fromReserves:charged, upkeep, other, outgoing},
    reservations:{added:reserved, charged, released},
    closing:{cash, held:cash-spendable, available:spendable}
  }
}
