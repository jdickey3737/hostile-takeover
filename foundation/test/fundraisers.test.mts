import test from 'node:test'
import assert from 'node:assert/strict'
import { fundraisers,fundraiserTarget,fundraiserReturn,parkBooking,runFundraiser } from '../play/fundraisers.mts'
import { eventStart } from '../play/events.mts'
import { activityNow,closeMonth,draft,startGame } from '../play/game.mts'
import { workshopTrial } from '../play/commerce.mts'
import { P } from '../../playtests/h.mts'
function trial(seed=42){
  let g=startGame(seed,eventStart)
  for(const p of workshopTrial().plays)g=closeMonth(g,p.orders,p.tax)
  return g
}
test('the two events share a calendar-year limit and reset in month 13',()=>{
  let g=trial()
  assert.throws(()=>draft(g,['picnic','benefit']),/calendar year/)
  draft(g,['benefit'])
  assert.ok(parkBooking(g).available)
  while(g.opening.turn<12)g=closeMonth(g,[],9)
  g=closeMonth(g,['picnic'],9)
  assert.equal(g.opening.turn,13)
  assert.ok(parkBooking(g).available)
  g=closeMonth(g,['benefit'],9)
  assert.equal(parkBooking(g).used?.month,13)
  assert.throws(()=>draft(g,['picnic']))
  assert.throws(()=>draft(g,['benefit']))
})
test('forecast examples match attendance thresholds and sponsor transfers',()=>{
  assert.equal(fundraiserTarget('picnic',false),10)
  assert.equal(fundraiserTarget('benefit',true),16)
  assert.equal(fundraiserTarget('benefit',false),17)
  const g=trial()
  for(const id of ['picnic','benefit'] as const){
    const x=closeMonth(g,[id],9),h=x.history.at(-1)!,result=h.fundraiser!
    assert.equal(result.visitors,0)
    assert.ok(result.count<=fundraisers[id].capacity)
    assert.equal(h.projects,fundraisers[id].cost)
    assert.equal(h.other,result.receipts)
    assert.equal(result.profit,fundraiserReturn(id,result.count,true).profit)
    assert.equal(x.opening.balances.buyer,g.opening.balances.buyer-result.receipts)
    assert.equal(h.cash,g.opening.balances['town-A']+h.net+result.profit)
    assert.deepEqual(closeMonth(g,[id],9),x)
    assert.doesNotThrow(()=>activityNow(x))
  }
})
test('rain can lose the entire booking, publicity can increase attendance, access brings visitors',()=>{
  let g=startGame(42,eventStart)
  for(const orders of P.regional.orders)g=closeMonth(g,orders,9)
  const locals=g.opening.seats.map(s=>g.opening.households!.filter(h=>h.home.seat===s.id))
  const event=(weather:number,publicity:number)=>runFundraiser(g,'benefit',draft(g,[]).live,locals,[true,true,true,true],true,[],
    key=>key==='weather'?weather:key==='publicity'?publicity:.3)
  assert.equal(event(.1,.9).profit,-20000)
  assert.ok(event(.9,.1).count>event(.9,.9).count)
  const visitors=closeMonth(g,['benefit'],9)
  assert.ok(visitors.history.at(-1)!.fundraiser!.visitors>0)
  assert.doesNotThrow(()=>activityNow(visitors))
})
test('a rainy loss consumes the annual slot across both choices',()=>{
  const g=closeMonth(trial(5),['benefit'],9)
  const result=parkBooking(g).used!.fundraiser!
  assert.ok(result.rain && result.profit<0)
  assert.equal(parkBooking(g).available,false)
  for(const id of ['picnic','benefit'])assert.throws(()=>draft(g,[id]))
})
