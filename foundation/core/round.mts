import { available, money, post } from './ledger.mts'
import type { Balances, Hold, Transfer } from './ledger.mts'

// Order references point to prevalidated, seat-local offers, never client prices.
// The fixture has one of each offer. Later rules can issue distinct IDs per site.
export type Offer = { id: string; actions: number; price: number; liability: number; recipient: string }
export type Opening = {
  match: string; turn: number; rules: string; seed: number
  seats: { id: string; account: string; actions: number; offers: Offer[] }[]
  balances: Balances
  holds?: Hold[]
  previousClose?: string
}
// Trusted simulation inputs at close. A due amount can be partly charged
// and partly released. Any amount not yet due stays reserved.
export type Due = { id: string; amount: number; charge: number; recipient: string }
export type Command =
  | { kind: 'save'; seat: string; revision: number; orders: string[] }
  | { kind: 'lock'; seat: string; revision: number; hash: string }
  | { kind: 'cutoff' }
  | { kind: 'settle'; due?: Due[]; transfers?: Transfer[] }
export type Digest = (value: unknown) => string
type Plan = {
  seat: string; revision: number; hash: string; locked: boolean; orders: string[]
  actions: number; immediate: number; liability: number; available: number
}
export type Round = {
  opening: Opening; openingHash: string; phase: 'planning' | 'frozen' | 'settled'
  plans: Plan[]
  manifest?: { seat: string; revision: number; hash: string }[]
  result?: { entries: Transfer[]; holds: Hold[]; closing: Balances; available: Balances; due?: Due[] }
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
    if (!Object.hasOwn(balances, seat.account)) throw new Error('Missing treasury')
    count(seat.actions)
    unique(seat.offers.map(o => o.id))
    seat.offers.sort(byId)
    for (const offer of seat.offers) {
      money(offer.price)
      money(offer.liability)
      count(offer.actions)
      if (offer.recipient === seat.account || !Object.hasOwn(balances, offer.recipient))
        throw new Error('Invalid counterparty')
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
  return { seat: seatId, revision, hash, locked: false, orders: offers.map(o => o.id),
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
  return structuredClone({
    match, turn: turn + 1, rules, seed, seats, previousClose: digest(state),
    balances: state.result.closing, holds: state.result.holds
  })
}

// A single transition returns a new state. Persistence and request retries live outside.
export function apply(state: Round, cmd: Command, digest: Digest): Round {
  if (cmd.kind === 'settle') {
    if (state.phase !== 'frozen' || !state.manifest) throw new Error('No frozen round')
    if (digest(state.opening) !== state.openingHash) throw new Error('Opening changed')
    const entries: Transfer[] = [], holds: Hold[] = []
    for (const ref of state.manifest) {
      const p = state.plans.find(p => p.seat === ref.seat)
      if (!p || p.revision !== ref.revision ||
          quote(state.opening,state.openingHash,p.seat,p.orders,p.revision,digest).hash !== ref.hash)
        throw new Error('Frozen plan changed')
      const { seat, offers } = selected(state.opening, p.seat, p.orders)
      for (const o of offers) {
        const id = JSON.stringify([state.opening.match, state.opening.turn, seat.id, o.id])
        if (o.price) entries.push({ id, from: seat.account, to: o.recipient, amount: o.price })
        if (o.liability) holds.push({ id, account: seat.account, amount: o.liability })
      }
    }
    const carried = structuredClone(state.opening.holds ?? [])
    const due = structuredClone(cmd.due ?? []).sort(byId)
    unique(due.map(d => d.id))
    entries.push(...structuredClone(cmd.transfers ?? []).sort(byId))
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
    const closing = post(state.opening.balances, entries, holds)
    return { ...state, phase: 'settled', result: {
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
