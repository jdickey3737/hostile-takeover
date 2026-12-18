import test from 'node:test'
import assert from 'node:assert/strict'
import { activityNow,closeMonth,draft,options,startGame,standing } from '../play/game.mts'
import { commerceStart,landStatus,workshopTrial } from '../play/commerce.mts'
import { develop } from '../core/neighborhood.mts'
import { seasonStart } from '../play/season.mts'

function opening(n=6){
  const trial=workshopTrial()
  let g=startGame(trial.seed,commerceStart)
  for(const p of trial.plays.slice(0,n))g=closeMonth(g,p.orders,p.tax)
  return g
}
test('annexation waits for a healthy opening and preserves the public approach and both ramps',()=>{
  assert.throws(()=>draft(opening(3),['annex']))
  const before=opening(4)
  assert.ok(landStatus(before).ready)
  assert.throws(()=>draft(before,['annex','street@144']))
  const after=closeMonth(before,['annex'],9)
  assert.equal(after.history.at(-1)!.projects,40000)
  assert.equal(after.history.at(-1)!.added,12)
  assert.equal(after.opening.seats[0].neighborhood!.height,14)
  assert.throws(()=>draft(after,['annex']))
  assert.throws(()=>draft(after,['street@147']),/public/i)
  assert.throws(()=>draft(after,['workshop@150:0','street@154']),/public/i)
  assert.throws(()=>draft(after,['workshop@151:0']),/public/i)
  const map=after.opening.seats[0].neighborhood!
  assert.equal(develop(map,[]).vacantLots,158-landStatus(after).used)
  for(const side of ['east','west']){
    const g=closeMonth(closeMonth(after,['connect','ramp-'+side],9),[],9)
    assert.ok(g.opening.seats[0].neighborhood!.ramp)
    assert.doesNotThrow(()=>closeMonth(g,[],9))
  }
})
test('a disconnected workshop stays vacant and cannot recruit until it has street access',()=>{
  const g=closeMonth(opening(5),['workshop@149:0'],9)
  assert.throws(()=>draft(g,['studio']))
  const idle=closeMonth(g,[],9)
  assert.throws(()=>draft(idle,['mill']))
  const restored=closeMonth(idle,['connect','street@136,148'],9)
  assert.ok(options(restored).some(o=>o.id==='mill'))
})
test('only one tenant fits, starts next month and pays its own wages for actual shifts',()=>{
  const g=opening()
  assert.throws(()=>draft(g,['mill','studio']),/one workshop/)
  for(const firm of ['mill','studio'] as const){
    const lease=closeMonth(g,[firm],9)
    assert.throws(()=>draft(lease,['mill']))
    assert.equal(lease.history.at(-1)!.jobs!.slots.some(s=>s.sector===firm),false)
    const active=closeMonth(lease,[],9)
    const h=active.history.at(-1)!,slot=h.jobs!.slots.find(s=>s.sector===firm)!
    assert.equal(slot.count,firm==='mill'?8:5)
    assert.ok(slot.filled>0)
    assert.equal(lease.opening.balances.industry-active.opening.balances.industry,slot.filled*slot.pay*100)
    assert.equal(active.towns[0].trips.filter(t=>t.to==='workshop').length,slot.filled)
    assert.equal(activityNow(active).sites.find(s=>s.id==='workshop')!.businesses.length,1)
    assert.ok(h.events.some(e=>e.text.includes('filled')))
    assert.deepEqual(active,closeMonth(lease,[],9))
    if(firm==='mill')assert.ok(standing(closeMonth(closeMonth(active,[],9),[],9)))
  }
})
test('older ten-month games keep the original business menu',()=>{
  let g=startGame(42,seasonStart)
  for(const p of workshopTrial().plays.slice(0,4))g=closeMonth(g,p.orders,p.tax)
  assert.ok(!options(g).some(o=>['workshop','annex'].includes(o.id)))
})

test('employer comparison uses the same workforce and counts changes relative to vacancy',async()=>{
  const {compareEmployers,previewJobs}=await import('../play/game.mts')
  const {eventStart}=await import('../play/events.mts')
  let g=startGame(42,eventStart)
  for(const p of workshopTrial().plays)g=closeMonth(g,p.orders,p.tax)
  const backup=structuredClone(g)
  const plan=draft(g,[])
  const comparison=compareEmployers(g,plan,9)
  assert.equal(comparison.mill.capacity,8)
  assert.equal(comparison.studio.eligible,4)
  assert.equal(comparison.studio.filled,4)
  assert.equal(compareEmployers(g,draft(g,['retrain']),9).studio.filled,5)
  assert.equal(compareEmployers(g,plan,6).studio.tax,7680)
  const vacant=previewJobs(g,{...plan,finished:[]},9)
  const leased=structuredClone(g)
  leased.towns[0].firm={id:'mill',opens:g.opening.turn}
  const staffed=previewJobs(leased,{...plan,finished:[]},9)
  assert.equal(comparison.mill.jobs,staffed.local-vacant.local)
  assert.equal(comparison.mill.tax,staffed.withheld-vacant.withheld)
  assert.deepEqual(g,backup)
})
