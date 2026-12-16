import test from 'node:test'
import assert from 'node:assert/strict'
import { checkShipments } from '../core/trade.mts'
import type { Market } from '../core/trade.mts'

const market: Market = {
  hubs:[{id:'port',kind:'seaport',capacity:4},{id:'air',kind:'airport',capacity:4},
        {id:'rail',kind:'train-depot',capacity:4}],
  routes:['port','air','rail'].map(hub => ({id:hub,hub,supply:'farm',demand:'shop'})),
  supply:{farm:10}, demand:{shop:9}
}
const loads = [{route:'port',units:4},{route:'air',units:2},{route:'rail',units:3}]

test('three hubs can share a market without creating demand or duplicating stock', () => {
  assert.equal(checkShipments(market,[]).volume,0)
  const result = checkShipments(market,loads)
  assert.deepEqual(result,{volume:9,remainingSupply:{farm:1},unmetDemand:{shop:0},spareCapacity:{port:0,air:2,rail:1}})
  assert.deepEqual(checkShipments(market,[...loads].reverse()),result)
  assert.throws(() => checkShipments({...market,supply:{farm:8}},loads),/supply/)
  assert.throws(() => checkShipments({...market,demand:{shop:8}},loads),/demand/)
})

test('routes sharing a hub compete for its capacity and offline hubs cannot ship', () => {
  const shared = {...market,routes:market.routes.map(r => ({...r,hub:'port'}))}
  assert.throws(() => checkShipments(shared,loads),/capacity/)
  assert.throws(() => checkShipments({...market,hubs:market.hubs.map(h => ({...h,capacity:0}))},loads),/capacity/)
  assert.throws(() => checkShipments(market,[loads[0],loads[0]]),/repeated/)
  assert.throws(() => checkShipments(market,[{route:'air',units:-1}]),/quantity/)
})
