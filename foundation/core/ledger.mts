// Integer minor units only. A transfer always has both sides.
export type Balances = Record<string, number>
export type Transfer = { id: string; from: string; to: string; amount: number }
export type Hold = { id: string; account: string; amount: number }

export function money(n: number): number {
  if (!Number.isSafeInteger(n) || n < 0) throw new Error('Invalid monetary amount')
  return n
}

function reserve(balances: Balances, account: string, amount: number) {
  if (!Object.hasOwn(balances, account)) throw new Error('Unknown account')
  if (balances[account] < money(amount)) throw new Error('Insufficient funds')
  balances[account] -= amount
}

export function available(opening: Balances, holds: Hold[]): Balances {
  const free = { ...opening }
  const seen = new Set<string>()
  for (const value of Object.values(free)) money(value)
  for (const h of holds) {
    if (!h.id || seen.has(h.id)) throw new Error('Duplicate or missing reservation')
    seen.add(h.id)
    reserve(free, h.account, h.amount)
  }
  return free
}

// Validate all debits against opening funds. Receipts cannot fund their own inputs.
export function post(opening: Balances, entries: Transfer[], holds: Hold[] = []): Balances {
  const free = available(opening, holds)
  const closing = { ...opening }
  const seen = new Set<string>()
  for (const e of entries) {
    if (!e.id || seen.has(e.id)) throw new Error('Duplicate or missing transfer')
    seen.add(e.id)
    if (e.from === e.to || !Object.hasOwn(opening, e.to)) throw new Error('Invalid recipient')
    reserve(free, e.from, e.amount)
    closing[e.from] -= e.amount
  }
  for (const e of entries) closing[e.to] = money(closing[e.to] + e.amount)
  return closing
}

// The rules supply withholding. This module neither computes nor chooses a tax rate.
export function payroll(id: string, employer: string, worker: string, treasury: string,
                        gross: number, withheld: number): Transfer[] {
  const net = money(money(gross) - money(withheld))
  return [
    { id: id + '/net', from: employer, to: worker, amount: net },
    { id: id + '/tax', from: employer, to: treasury, amount: withheld }
  ]
}
