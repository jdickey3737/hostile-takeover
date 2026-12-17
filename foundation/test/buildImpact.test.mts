import test from 'node:test'
import assert from 'node:assert/strict'
import { parkStart } from '../play/founding.mts'
import { buildImpact,monthlyEstimate,closeMonth,draft,startGame } from '../play/game.mts'

test('a home and its street share income once and match the first tax month',()=>{
  const g=startGame(42,parkStart),orders=['infill@60:3','street@75,87']
  const before=structuredClone(g)
  const forecast=buildImpact(g,draft(g,orders),9)
  assert.deepEqual(g,before)
  assert.equal(forecast.spend,160000)
  assert.deepEqual(forecast.total,{property:27000,wages:21600,services:8100,upkeep:8500,net:32000})
  assert.deepEqual(forecast.items.map(i=>i.net),[32000,40500])
  const first=closeMonth(g,orders,9)
  assert.equal(first.history[0].projects,forecast.spend)
  assert.equal(first.history[0].property,0)
  const second=closeMonth(first,[],9)
  assert.equal(second.history[1].net+draft(g,[]).bills,forecast.total.net)
  assert.equal(buildImpact(g,draft(g,orders),6).total.wages,14400)
})
test('idle homes cost upkeep until a new road unlocks occupancy',()=>{
  const g=startGame(42,parkStart),home=['infill@60:3']
  assert.equal(buildImpact(g,draft(g,home),9).total.net,-8500)
  const idle=closeMonth(g,home,9)
  const road=buildImpact(idle,draft(idle,['street@75,87']),9)
  assert.equal(road.total.net,40500)
  assert.equal(road.total.upkeep,0)
  assert.equal(road.spend,30000)
})
test('dependent ramps and long builds are priced once, excluding prior commitments',()=>{
  const g=startGame(42,1),orders=['duplex@84:3','connect','ramp-west']
  const estimate=buildImpact(g,draft(g,orders),9)
  assert.deepEqual(estimate.items.map(a=>a.due),[3,1,2])
  assert.equal(estimate.total.net,-20000)
  const next=closeMonth(g,orders,9)
  assert.equal(buildImpact(next,draft(next,[]),9).total.net,0)
})

test('monthly net separates upfront costs and excludes arrivals until the following month',()=>{
  const g=startGame(42,parkStart),orders=['infill@60:3','street@75,87']
  const opening=monthlyEstimate(g,draft(g,orders),9)
  assert.equal(opening.net,-18500)
  assert.equal(opening.sales,null)
  const next=closeMonth(g,orders,9)
  assert.equal(next.history[0].net,opening.net)
  const forecast=monthlyEstimate(next,draft(next,[]),9)
  const settled=closeMonth(next,[],9).history[1]
  assert.equal(forecast.net,settled.net)
  assert.equal(settled.services+settled.maintenance.reduce((n,b)=>n+b.cost,0),settled.operations)
  assert.equal(settled.net,22000)
})
