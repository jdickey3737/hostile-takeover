import test from 'node:test'
import assert from 'node:assert/strict'
import { startGame,closeMonth,draft,options,goalNet,bridge } from '../play/game.mts'
import { localStart,townStart,revised } from '../play/founding.mts'

// Revised rules (central-park-4) answer the December playtest issues.
// Earlier rule versions must keep replaying exactly as before.
export const first=['infill@36:0','street@15,27,39,51,63,75,87']
export const shop=[first,['market@88:2'],['duplex@72:3','services@4:3'],['coop']]
export const regional=[first,['market@88:2'],['duplex@72:3','connect','ramp-west'],['services@4:3','coop']]
export function run(start:number,orders:string[][],seed=42,tax=9,pay=50,monthsToPlay=6){
  let g=startGame(seed,start)
  for(let i=0;i<monthsToPlay&&!g.finished;i++){
    g.publicPay=pay
    g=closeMonth(g,orders[i]??[],i<2?9:tax)
  }
  return g
}

test('revised rules are a separate version that inherits the local rehearsal',()=>{
  const g=startGame(42,townStart)
  assert.equal(g.opening.rules,'central-park-4')
  assert.ok(revised(g.opening))
  assert.equal(startGame(42,localStart).opening.rules,'central-park-3')
  assert.equal(g.publicPay,50)
})

test('issue 1: a town whose receipts cover next month is not ended over a few dollars',()=>{
  // Seed 3, 6% wage tax, $80 public pay: the local rules end this town after
  // month 5 with 31 residents because cash is $12.20 under month 6 bills.
  const old=run(localStart,regional,3,6,80)
  assert.equal(old.history.length,5)
  assert.equal(old.shortfall,1220)
  const now=run(townStart,regional,3,6,80)
  assert.equal(now.history.length,6)
  assert.equal(now.shortfall,undefined)
})
test('issue 1: only last month\'s receipts bridge the gap, and only under revised rules',()=>{
  const old=run(localStart,[first],42,9,50,3),now=run(townStart,[first],42,9,50,3)
  assert.equal(bridge(old),0)
  const h=now.history.at(-1)!
  assert.equal(bridge(now),h.property+h.tax+h.sales)
  assert.equal(bridge(startGame(42,townStart)),0)
})
