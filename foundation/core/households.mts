import { available, money, payroll, post } from './ledger.mts'
import type { Balances, Hold, Transfer } from './ledger.mts'

// Trusted rules supply opening residence, actual destination and exact cents.
export type Shift = {
  localContract?: boolean; id: string; employer: string; worker: string; home: string; gross: number; withheld: number
}
export type Purchase = {
  id: string; site?: string; buyer: string; seller: string; destination: string; price: number; tax: number
}
export type Activity = { shifts?: Shift[]; purchases?: Purchase[] }
export type TaxReceipt = { account: string; kind: 'wages' | 'sales' | 'retained'; amount: number }

function ordered<T extends {id:string}>(rows: T[]) {
  if (rows.some(r => !r.id.trim()) || new Set(rows.map(r => r.id)).size !== rows.length)
    throw new Error('Missing or duplicate activity ID')
  return [...rows].sort((a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
}

export function householdEntries(opening: Balances, holds: Hold[], commitments: Transfer[],
                                 treasuries: string[], activity: Activity) {
  const wages: Transfer[] = [], checkout: Transfer[] = [], taxes: TaxReceipt[] = []
  const takeHome: Transfer[] = []
  const budget = available(opening, holds)
  function spend(account: string, amount: number) {
    if (!Object.hasOwn(budget, account)) throw new Error('Unknown account')
    if (budget[account] < money(amount)) throw new Error('Insufficient funds')
    budget[account] -= amount
  }
  for (const e of commitments) spend(e.from, e.amount)
  for (const s of ordered(activity.shifts ?? [])) {
    if (!treasuries.includes(s.home)) throw new Error('Unknown home treasury')
    spend(s.employer, s.gross)
    const [net, tax] = payroll(JSON.stringify(['shift',s.id]), s.employer, s.worker,
                               s.home, s.gross, s.withheld)
    wages.push(net)
    takeHome.push(net)
    // When a town employs its resident the withholding stays in its treasury.
    if (tax.amount && tax.from !== tax.to) wages.push(tax)
    if (tax.amount) taxes.push({account:s.home, kind:tax.from === tax.to ? 'retained' : 'wages', amount:tax.amount})
  }
  // Validate gross funding for all shifts before crediting anyone. Neither
  // ordinary incoming transfers nor shop receipts increase a shopping budget.
  post(opening, [...commitments, ...wages], holds)
  for (const w of takeHome) budget[w.to] = money(budget[w.to] + w.amount)
  for (const p of ordered(activity.purchases ?? [])) {
    if (!treasuries.includes(p.destination)) throw new Error('Unknown sales treasury')
    if (!Object.hasOwn(opening,p.seller)) throw new Error('Unknown seller')
    if (!p.price && p.tax) throw new Error('Free visits cannot generate tax')
    spend(p.buyer, money(p.price) + money(p.tax))
    const id = JSON.stringify(['purchase',p.id])
    if (p.price) checkout.push({id:id+'/price', from:p.buyer, to:p.seller, amount:p.price})
    if (p.tax) {
      checkout.push({id:id+'/tax', from:p.buyer, to:p.destination, amount:p.tax})
      taxes.push({account:p.destination, kind:'sales', amount:p.tax})
    }
  }
  return { wages, checkout, taxes }
}
