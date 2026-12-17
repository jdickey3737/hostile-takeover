import test from 'node:test'
import assert from 'node:assert/strict'
import { startGame,closeMonth,draft,options,goalNet,bridge } from '../play/game.mts'
import { localStart,townStart,revised } from '../play/founding.mts'
import { housingOutlook } from '../play/advice.mts'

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

test('issue 2: the month-4 checkpoint treats a fast and a slow start alike',()=>{
  const pass=(g:ReturnType<typeof run>)=>goalNet(g.history[3])>0
  const fast=[first],slow=[['infill@36:0'],['street@15,27,39,51,63,75,87']]
  // Local rules fail the town that housed families a month sooner.
  assert.equal(pass(run(localStart,fast,42,9,50,4)),false)
  assert.equal(pass(run(localStart,slow,42,9,50,4)),true)
  // Revised rules reserve the job support that is already certain for next month.
  const a=run(townStart,fast,42,9,50,4),b=run(townStart,slow,42,9,50,4)
  assert.equal(pass(a),pass(b))
  assert.equal(goalNet(a.history[3]),goalNet(b.history[3]))
  assert.equal(b.history[3].supportReserve,5000)
})

const menu=(g:ReturnType<typeof run>)=>options(g).map(o=>o.id)
test('issue 3: the cooling center is offered once a service center can exist',()=>{
  const old=run(localStart,shop,42,9,50,2)
  assert.ok(!menu(old).includes('cool'))                 // month 3: services cannot be connected yet
  const now=run(townStart,shop,42,9,50,4)
  assert.equal(now.opening.turn,5)
  assert.ok(menu(now).includes('cool'))
  const cooled=closeMonth(now,['cool'],9)
  assert.ok(cooled.history.at(-1)!.news.some(n=>n.includes('used cooling')))
})
test('issue 4: a town with homes can afford the Northgate challenge',()=>{
  const plan=[first,['market@88:2'],['connect','ramp-west'],['challenge-C']]
  assert.throws(()=>run(localStart,plan),/Keep enough cash/)
  const g=run(townStart,plan)
  assert.ok(g.history[3].orders.includes('challenge-C'))
  assert.ok(g.history.flatMap(h=>h.news).some(n=>n.startsWith('Northgate ·')))
})
test('issue 6: the revised menu hides what cannot work and names unmet requirements',()=>{
  const m3=run(townStart,shop,42,9,50,2)
  assert.ok(!menu(m3).includes('challenge-C'))           // no ramp can be open yet
  assert.match(options(m3).find(o=>o.id==='ramp-west')!.needs!,/access road/)
  const m5=run(townStart,shop,42,9,50,4)
  assert.ok(!menu(m5).some(id=>id.startsWith('ramp-')))  // would open in month 6 with nothing after it
  assert.ok(!menu(m5).includes('connect'))
  const m6=run(townStart,shop,42,9,50,5)
  for(const o of options(m6))assert.ok(m6.opening.turn+o.months-1<=6,o.id)
  // The local rules still list them.
  assert.ok(menu(run(localStart,shop,42,9,50,5)).includes('ramp-west'))
})
test('issue 7: home cards say who moves in',()=>{
  const g=startGame(42,townStart)
  assert.match(options(g).find(o=>o.id==='cottage')!.detail,/one family of 2/)
  assert.match(options(g).find(o=>o.id==='infill')!.detail,/9 or 10 people/)
  assert.match(options(startGame(42,localStart)).find(o=>o.id==='cottage')!.detail,/Up to 3 people/)
})

test('issue 7: capacity counts homes, so a full block does not look like six openings',()=>{
  const cap=(start:number)=>{const g=run(start,[first],42,9,50,1);return housingOutlook(g,draft(g,[])).capacity}
  assert.equal(cap(localStart),12)   // service places cap the old figure of 15 beds
  assert.equal(cap(townStart),9)     // nine people live in three full homes
})
