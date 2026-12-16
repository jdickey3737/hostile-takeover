import test from 'node:test'
import assert from 'node:assert/strict'
import { activityStudy } from '../local/activity.mts'
import { budgetTrial } from '../local/budget.mts'
import { activityView } from '../core/activity.mts'
import { develop } from '../core/neighborhood.mts'
import { roadOpening } from './neighborhood.mts'

test('opening occupancy, market activity, traffic and later departure are distinct',()=>{
  const samples=activityStudy()
  const base=samples.find(s=>s.plan==='opening'&&!s.linked&&s.trading&&!s.moved)!
  assert.equal(base.occupied,8)
  assert.equal(base.trips,8)
  assert.deepEqual(base.sites.find(s=>s.id==='homes-17')!.units,[true,true,false])
  assert.deepEqual(base.sites.find(s=>s.id==='market')!.businesses,['Bakery','Grocer'])
  const busy=samples.find(s=>s.plan==='opening'&&s.linked&&s.trading&&!s.moved)!
  assert.equal(busy.trips,12)
  assert.equal(busy.loads[135],4)
  assert.ok(Math.max(...Object.values(busy.loads))>Math.max(...Object.values(base.loads)))
  for(const s of samples){
    assert.equal(s.occupied,s.moved?7:8)
    if(!s.trading)assert.equal(s.sites.find(site=>site.id==='market')!.businesses.length,0)
  }
  const town=develop(roadOpening().seats[0].neighborhood!,[])
  assert.throws(()=>activityView(town,'A',[],[],[{id:'trip',from:'outside',to:'market'}]),/No street route/)
})
test('round one taxes exclude vacant homes, unfunded shifts and construction from recurring income',()=>{
  const slow=budgetTrial(900000,8,5,0,0)
  assert.equal(slow.property,72000)
  assert.equal(slow.net,-17500)
  const busy=budgetTrial(900000,8,11,6,4)
  assert.equal(busy.net,6100)
  assert.equal(busy.sales,2000)
  assert.equal(busy.wages,39600)
  const growing=budgetTrial(900000,8,11,6,4,true)
  assert.equal(growing.net,-13900)
  assert.equal(growing.closing,636100)
  assert.equal(budgetTrial(900000,7,11,6,4).property,63000)
  assert.throws(()=>budgetTrial(1000,8,11,6,4),/Insufficient/)
})
