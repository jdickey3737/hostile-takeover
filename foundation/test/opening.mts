import type { Opening } from '../core/round.mts'

// Financial test data from docs/architecture/build-plan.md. No spatial or tenant decisions.
export function fixture(): Opening {
  const seats = ['A','B','C','D'].map(id => ({
    id, account: 'town-' + id, actions: 3,
    offers: [
      { id:'street', actions:1, price:70_000, liability:0, recipient:'contractor' },
      { id:'duplex', actions:1, price:180_000, liability:0, recipient:'contractor' },
      { id:'guarantee', actions:1, price:60_000, liability:165_000, recipient:'buyer' }
    ]
  }))
  return {
    match:'fixture', turn:1, rules:'opening-costs-v1', seed:173, seats,
    balances:{...Object.fromEntries(seats.map(s => [s.account,3_000_000])),contractor:0,buyer:0}
  }
}
