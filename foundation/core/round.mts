import { escrow, challengeResult, temporaryRoute, validateChallenge } from './challenge.mts'
import type { Challenge, Terms } from './challenge.mts'
import { regionalRoutes, rampSite } from './region.mts'
import type { Region } from './region.mts'
import { available, money, post } from './ledger.mts'
import type { Balances, Hold, Transfer } from './ledger.mts'
import { householdEntries } from './households.mts'
import type { Activity, TaxReceipt } from './households.mts'
import { develop } from './neighborhood.mts'
import type { Development, Neighborhood, Project } from './neighborhood.mts'
import { house } from './housing.mts'
import type { Household, Move } from './housing.mts'

// Order references point to prevalidated, seat-local offers, never client prices.
// The fixture has one of each offer. Later rules can issue distinct IDs per site.
export type Offer = { id: string; actions: number; price: number; liability: number; recipient: string; project?: Project; challenge?: Terms }
export type Opening = {
  horizon?:number
  departed?:string[]
  match: string; turn: number; rules: string; seed: number
  seats: { id: string; account: string; actions: number; offers: Offer[]; neighborhood?: Neighborhood }[]
  balances: Balances
  holds?: Hold[]
  region?: Region
  challenges?: Challenge[]
  previousClose?: string
  households?: Household[]
}
// Trusted simulation inputs at close. A due amount can be partly charged
// and partly released. Any amount not yet due stays reserved.
export type Due = { id: string; amount: number; charge: number; recipient: string }
export type Command =
  | { kind: 'save'; seat: string; revision: number; orders: string[] }
  | { kind: 'lock'; seat: string; revision: number; hash: string }
  | { kind: 'cutoff' }
  | { kind: 'settle'; due?: Due[]; transfers?: Transfer[]; activity?: Activity; moves?: Move[]; arrivals?: Household[] }
export type Digest = (value: unknown) => string
type Plan = {
  seat: string; revision: number; hash: string; locked: boolean; orders: string[]
  actions: number; immediate: number; liability: number; available: number
  development?: Development
  afterUpkeep?: number
}
type VisitorFlow = { seat:string; visitorSpending:number; residentSpendingAway:number; visitorTax:number }
export type Round = {
  opening: Opening; openingHash: string; phase: 'planning' | 'frozen' | 'settled'
  plans: Plan[]
  manifest?: { seat: string; revision: number; hash: string }[]
  result?: { entries: Transfer[]; holds: Hold[]; closing: Balances; available: Balances;
             due?: Due[]; taxes?: TaxReceipt[]; households?: Household[]; flows?: VisitorFlow[]; challenges?: Challenge[] }
}

function unique(ids: string[]) {
  if (ids.some(id => typeof id !== 'string' || !id.trim()) || new Set(ids).size !== ids.length)
    throw new Error('Invalid or duplicate ID')
}
function count(n: number) {
  if (!Number.isSafeInteger(n) || n < 1) throw new Error('Invalid count')
}
const byId = (a: {id:string}, b: {id:string}) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0

export function openRound(input: Opening, digest: Digest): Round {
  const opening = structuredClone(input)
  const { seats, balances } = opening
  if (!opening.match || !opening.rules || !Number.isSafeInteger(opening.seed) || !seats.length)
    throw new Error('Invalid opening')
  count(opening.turn)
  opening.holds?.sort(byId)
  available(balances, opening.holds ?? [])
  unique(seats.map(s => s.id))
  unique(seats.map(s => s.account))
  seats.sort(byId)
  for (const seat of seats) {
    if (seat.account===escrow || !Object.hasOwn(balances, seat.account)) throw new Error('Missing treasury')
    count(seat.actions)
    unique(seat.offers.map(o => o.id))
    seat.offers.sort(byId)
    for (const offer of seat.offers) {
      if (offer.project && !seat.neighborhood) throw new Error('Project requires a neighborhood')
      if (Boolean(offer.challenge)!==(offer.recipient===escrow)) throw new Error('Invalid escrow recipient')
      money(offer.price)
      money(offer.liability)
      count(offer.actions)
      if (offer.recipient === seat.account || !Object.hasOwn(balances, offer.recipient))
        throw new Error('Invalid counterparty')
    }
  }
  if (opening.households) {
    const towns = seats.map(s => ({seat:s.id,development:s.neighborhood && develop(s.neighborhood,[])}))
    opening.households = house(towns, opening.households)
    for (const h of opening.households) {
      if (!Object.hasOwn(balances,h.account) || seats.some(s => s.account === h.account))
        throw new Error('Invalid household account')
    }
  }
  const openingHash = digest(opening)
  const plans = seats.map(s => quote(opening, openingHash, s.id, [], 0, digest))
  return { opening, openingHash, phase: 'planning', plans }
}

function selected(opening: Opening, seatId: string, orders: string[]) {
  const seat = opening.seats.find(s => s.id === seatId)
  if (!seat) throw new Error('Unknown seat')
  if (!Array.isArray(orders)) throw new Error('Invalid orders')
  unique(orders)
  const offers = seat.offers.filter(o => orders.includes(o.id))
  if (offers.length !== orders.length) throw new Error('Unknown offer')
  return { seat, offers }
}

function quote(opening: Opening, openingHash: string, seatId: string, orders: string[],
               revision: number, digest: Digest): Plan {
  const { seat, offers } = selected(opening, seatId, orders)
  const actions = offers.reduce((a,o) => a + o.actions, 0)
  if (actions > seat.actions) throw new Error('Too many actions')
  const immediate = money(offers.reduce((a,o) => a + o.price, 0))
  const liability = money(offers.reduce((a,o) => a + o.liability, 0))
  const free = available(opening.balances, opening.holds ?? [])[seat.account] - immediate - liability
  if (free < 0) throw new Error('Insufficient funds')
  const hash = digest({ openingHash, seat: seatId, revision, offers })
  const development = seat.neighborhood && develop(seat.neighborhood,offers.flatMap(o => o.project ? [o.project] : []))
  if (development?.map.ramp) {
    const region = opening.region
    const town = region?.towns.find(t => t.seat === seatId)
    if (!region || !town || !rampSite(region,town,development.map.ramp.side))
      throw new Error('Ramp must be next to a highway')
  }
  for (const offer of offers) {
    if (!offer.challenge) continue
    const terms=offer.challenge
    const target=opening.seats.find(s=>s.id===terms.target)?.neighborhood
    if (!opening.households || offer.project || offers.filter(o=>o.challenge?.target===terms.target).length>1 ||
        opening.challenges?.some(c=>c.sponsor===seatId && c.target===terms.target))
      throw new Error('Invalid or duplicate challenge')
    validateChallenge(opening.region,{seat:seatId,development},target && develop(target,[]),terms,opening.turn,offer.price)
  }
  if (development?.upkeep) {
    const recipient = development.map.upkeepRecipient
    if (!recipient || !Object.hasOwn(opening.balances,recipient) || recipient === seat.account)
      throw new Error('Missing upkeep recipient')
    if (development.upkeep > free) throw new Error('Insufficient funds for upkeep')
  }
  return { seat: seatId, revision, hash, locked: false, orders: offers.map(o => o.id),
           ...(development ? {development, afterUpkeep:free-development.upkeep} : {}),
           actions, immediate, liability, available: free }
}

export function preview(state: Round, seatId: string, orders: string[], digest: Digest): Plan {
  const plan = state.plans.find(p => p.seat === seatId)
  if (!plan) throw new Error('Unknown seat')
  if (state.phase !== 'planning' || plan.locked) throw new Error('Plan closed')
  return quote(state.opening, state.openingHash, seatId, orders, plan.revision + 1, digest)
}

export function nextOpening(state: Round, seats: Opening['seats'], digest: Digest): Opening {
  if (state.phase !== 'settled' || !state.result) throw new Error('Round still open')
  const { match, turn, rules, seed } = state.opening
  const continuing = state.result.challenges?.filter(c=>c.end>turn)
  return structuredClone({
    ...(continuing?.length ? {challenges:continuing} : {}),
    ...(state.opening.region ? {region:state.opening.region} : {}),
    ...(state.opening.departed?{departed:state.opening.departed}:{}),
    ...(state.opening.horizon?{horizon:state.opening.horizon}:{}),
    match, turn: turn + 1, rules, seed, previousClose: digest(state),
    ...(state.result.households ? {households:state.result.households} : {}),
    seats:seats.map(s => {
      const neighborhood = state.plans.find(p => p.seat === s.id)?.development?.map
      return neighborhood ? {...s, neighborhood} : s
    }),
    balances: state.result.closing, holds: state.result.holds
  })
}

// A single transition returns a new state. Persistence and request retries live outside.
export function apply(state: Round, cmd: Command, digest: Digest): Round {
  if (cmd.kind === 'settle') {
    if (state.phase !== 'frozen' || !state.manifest) throw new Error('No frozen round')
    if (digest(state.opening) !== state.openingHash) throw new Error('Opening changed')
    const entries: Transfer[] = [], holds: Hold[] = []
    const challenges = [...(state.opening.challenges ?? [])]
    for (const ref of state.manifest) {
      const p = state.plans.find(p => p.seat === ref.seat)
      if (!p || p.revision !== ref.revision) throw new Error('Frozen plan changed')
      const accepted = quote(state.opening,state.openingHash,p.seat,p.orders,p.revision,digest)
      if (accepted.hash !== ref.hash || digest({...accepted,locked:p.locked}) !== digest(p))
        throw new Error('Frozen plan changed')
      const { seat, offers } = selected(state.opening, p.seat, p.orders)
      if (accepted.development?.upkeep) {
        entries.push({
          id:JSON.stringify(['upkeep',state.opening.turn,seat.id]),
          from:seat.account, to:accepted.development.map.upkeepRecipient!,
          amount:accepted.development.upkeep
        })
      }
      for (const o of offers) {
        const id = JSON.stringify([state.opening.match, state.opening.turn, seat.id, o.id])
        if (o.challenge) challenges.push({
          ...o.challenge,sponsor:seat.id,fee:o.price,start:state.opening.turn,end:state.opening.turn+o.challenge.duration-1,
          origins:state.opening.households!.map(h=>({id:h.id,seat:h.home.seat}))
        })
        if (o.price) entries.push({ id, from: seat.account, to: o.recipient, amount: o.price })
        if (o.liability) holds.push({ id, account: seat.account, amount: o.liability })
      }
    }
    const carried = structuredClone(state.opening.holds ?? [])
    const due = structuredClone(cmd.due ?? []).sort(byId)
    unique(due.map(d => d.id))
    entries.push(...structuredClone(cmd.transfers ?? []).sort(byId))
    const residents = state.opening.households
    if (cmd.moves?.length && !residents) throw new Error('Missing households')
    const travel = challenges.reduce<{seat:string;development?:Development}[]>((towns,c)=>
      temporaryRoute(state.opening.region!,towns,c),state.plans)
    const route = state.opening.region && regionalRoutes(state.opening.region,travel)
    for (const move of cmd.moves ?? []) {
      const home = residents?.find(h => h.id === move.household)?.home.seat
      if (route && home && !route(home,move.to.seat)) throw new Error('No regional route for move')
    }
    let households = residents && house(state.plans,residents,cmd.moves)
    if(cmd.arrivals?.length){
      if(!households||cmd.arrivals.some(h=>!Object.hasOwn(state.opening.balances,h.account)||
         state.opening.seats.some(s=>s.account===h.account)))throw Error('Invalid applicant account')
      households=house(state.plans,[...households,...cmd.arrivals])
    }
    for (const shift of cmd.activity?.shifts ?? []) {
      const worker = residents?.find(h => h.account === shift.worker)
      if (worker && !state.opening.seats.some(s => s.id === worker.home.seat && s.account === shift.home))
        throw new Error('Withholding must use opening residence')
    }
    const flows = state.plans.map(p => ({seat:p.seat,visitorSpending:0,residentSpendingAway:0,visitorTax:0}))
    // Physical visits on regional maps require both a source and a reachable destination.
    for (const purchase of cmd.activity?.purchases ?? []) {
      const destination = state.opening.seats.find(s => s.account === purchase.destination)
      const town = travel.find(p => p.seat === destination?.id)?.development
      if (town?.regionalAccess === undefined) continue
      if (!town.sites.some(s => s.id === purchase.site && s.connected))
        throw new Error('Visit needs a connected destination')
      const home = residents?.find(h => h.account === purchase.buyer)?.home.seat
      if (home === destination?.id) continue
      const origin = travel.find(p => p.seat === home)?.development
      if (!town.regionalAccess || (home && !origin?.regionalAccess) ||
          (route && destination && !route(destination.id,home)))
        throw new Error('No regional route for visit')
      const receiving = flows.find(f=>f.seat===destination?.id)!
      const sending = flows.find(f=>f.seat===home)
      const paid = money(money(purchase.price)+money(purchase.tax))
      receiving.visitorSpending = money(receiving.visitorSpending+paid)
      receiving.visitorTax = money(receiving.visitorTax+purchase.tax)
      if (sending) sending.residentSpendingAway = money(sending.residentSpendingAway+paid)
    }
    const activity = cmd.activity && householdEntries(state.opening.balances, [...carried, ...holds],
      entries, state.opening.seats.map(s => s.account), cmd.activity)
    if (activity) entries.push(...activity.wages)
    // Ordinary spending cannot borrow against this close's releases or income.
    if (due.length) post(state.opening.balances, entries, [...carried, ...holds])
    for (const d of due) {
      const hold = carried.find(h => h.id === d.id)
      count(d.amount)
      if (!hold || d.amount > hold.amount || money(d.charge) > d.amount)
        throw new Error('Invalid reservation settlement')
      hold.amount -= d.amount
      if (d.charge) entries.push({
        id: JSON.stringify(['charge',state.opening.turn,d.id]),
        from: hold.account, to: d.recipient, amount: d.charge
      })
    }
    holds.push(...carried.filter(h => h.amount > 0))
    let closing = post(state.opening.balances, entries, holds)
    if (activity) {
      entries.push(...activity.checkout)
      unique(entries.map(e => e.id))
      closing = post(closing, activity.checkout, holds)
    }
    if(entries.some(e=>e.from===escrow))throw new Error('Challenge funds are reserved')
    const payouts: Transfer[]=[]
    for(const challenge of challenges){
      const {sponsor,target,start,defenderAward}=challengeResult(challenge,state.opening.turn,households ?? [])
      if (!defenderAward) continue
      const defender=state.opening.seats.find(s=>s.id===target)!
      payouts.push({id:JSON.stringify(['defense',start,sponsor,target]),from:escrow,to:defender.account,amount:defenderAward})
    }
    if(payouts.length){
      closing=post(closing,payouts,holds)
      entries.push(...payouts)
      unique(entries.map(e=>e.id))
    }
    return { ...state, phase: 'settled', result: {
      ...(challenges.length ? {challenges} : {}),
      ...(route ? {flows} : {}),
      ...(households ? {households} : {}),
      ...(activity ? {taxes:activity.taxes} : {}),
      entries, holds, closing, available: available(closing,holds), ...(due.length ? {due} : {})
    } }
  }
  if (state.phase !== 'planning') throw new Error('Round closed')
  if (cmd.kind === 'cutoff') {
    const manifest = state.plans.map(({seat,revision,hash}) => ({seat,revision,hash}))
    return { ...state, phase: 'frozen', manifest }
  }
  const p = state.plans.find(p => p.seat === cmd.seat)
  if (!p || cmd.revision !== p.revision) throw new Error('Unknown seat or stale revision')
  if (p.locked) throw new Error('Plan locked')
  let replacement: Plan
  if (cmd.kind === 'save') replacement = preview(state,cmd.seat,cmd.orders,digest)
  else if (cmd.kind === 'lock' && p.hash === cmd.hash) replacement = { ...p, locked: true }
  else throw new Error('Invalid command or plan hash')
  return { ...state, plans: state.plans.map(v => v.seat === p.seat ? replacement : v) }
}
