import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { connections, develop, neighbors } from '../core/neighborhood.mts'
import { nextOpening } from '../core/round.mts'
import { digest, session } from '../local/session.mts'
import { block, building, neighborhoodOpening, street } from './neighborhood.mts'

test('the starter grid keeps its lots, three housing blocks and service ceiling', () => {
  const map = block()
  const start = develop(map,[])
  assert.deepEqual([start.vacantLots,start.homes,start.housingPlaces,start.servicePlaces],[19,9,36,45])
  assert.deepEqual(connections(start,13),[{direction:'west',to:12}])
  assert.deepEqual(neighbors(map,0).map(n => n.to),[1,5])
  assert.equal(develop(map,[street(13,12)]).vacantLots,19)
  assert.throws(() => develop(map,[street(4,5)]),/adjacent/)
  assert.throws(() => develop(map,[street(7,12)]),/Duplicate/)
  assert.throws(() => develop(map,[building('outside',25)]),/unavailable/)
  assert.deepEqual(map,block())
})

test('multi-lot buildings have one entrance and one upkeep bill in either order', () => {
  const map = block()
  const buildingA = building('large',13,{lots:[14,13],homes:10,placesPerHome:3,upkeep:400})
  const connected = develop(map,[street(12,13),buildingA])
  assert.deepEqual(connected,develop(map,[buildingA,street(13,12)]))
  assert.deepEqual([connected.vacantLots,connected.upkeep,connected.homes],[17,400,19])
  assert.throws(() => develop(map,[buildingA,street(13,14)]),/crosses/)
  assert.throws(() => develop(map,[street(13,14),buildingA]),/crosses/)
  assert.throws(() => develop(map,[buildingA,building('overlap',14)]),/unavailable/)
  assert.throws(() => develop(map,[building('gap',13,{lots:[13,15]})]),/footprint/)
  const away = develop(map,[buildingA,street(14,9)])
  assert.equal(away.homes,9)
  assert.equal(away.upkeep,400)
})

test('an isolated chain opens only when its missing link is supplied', () => {
  const end = building('end',14,{homes:2,placesPerHome:4})
  const island = develop(block(),[street(13,14),end])
  assert.equal(island.homes,9)
  const reachable = develop(island.map,[street(12,13)])
  assert.equal(reachable.sites.find(s => s.id === 'end')?.distance,2)
  assert.equal(reachable.homes,11)
})

test('undo, reload, settle and repair preserve the same duplex and charge each order once', t => {
  const dir = mkdtempSync(join(tmpdir(),'turf-access-'))
  t.after(() => rmSync(dir,{recursive:true,force:true}))
  const path = join(dir,'first.sqlite')
  const opening = neighborhoodOpening()
  const game = session(path,opening)
  const plan = game.preview('A',['duplex','street'])
  assert.deepEqual(plan,game.preview('A',['street','duplex']))
  assert.equal(plan.development!.housingPlaces,60)
  assert.equal(plan.development!.servicePlaces,45)
  assert.equal(plan.afterUpkeep,2_730_000)
  game.submit('both',{kind:'save',seat:'A',revision:0,orders:plan.orders})
  game.submit('undo',{kind:'save',seat:'A',revision:1,orders:['duplex']})
  game.close()
  const resumed = session(path,opening)
  t.after(() => resumed.close())
  assert.equal(resumed.inspect().plans[0].available,plan.available+70_000)
  resumed.submit('freeze',{kind:'cutoff'})
  resumed.submit('close',{kind:'settle'})
  const first = resumed.report('A')
  assert.deepEqual(first.construction?.disconnected,['duplex'])
  assert.equal(first.construction?.addedHomes,0)
  assert.equal(first.construction?.addedUpkeep,20_000)
  assert.equal(first.payments.orders,180_000)
  assert.equal(first.payments.upkeep,20_000)
  assert.deepEqual(resumed.report('B').construction?.disconnected,[])
  const second = session(':memory:',nextOpening(resumed.inspect(),opening.seats,digest))
  t.after(() => second.close())
  assert.throws(() => second.preview('A',['duplex']),/Invalid building/)
  second.submit('fix',{kind:'save',seat:'A',revision:0,orders:['street']})
  second.submit('freeze',{kind:'cutoff'})
  second.submit('close',{kind:'settle'})
  const repaired = second.report('A')
  assert.equal(repaired.payments.orders,70_000)
  assert.deepEqual(repaired.construction,{
    homes:17,housingPlaces:60,addedHomes:8,addedUpkeep:0,servicePlaces:45,
    vacantLots:18,disconnected:[],restored:['duplex']
  })
  assert.equal(second.inspect().result!.closing.contractor,250_000)
  assert.equal(second.inspect().result!.closing.maintenance,40_000)
})

test('the preview protects upkeep even for a disconnected project', t => {
  const opening = neighborhoodOpening()
  opening.balances['town-A'] = 199_999
  const game = session(':memory:',opening)
  t.after(() => game.close())
  assert.throws(() => game.preview('A',['duplex']),/upkeep/)
  assert.equal(game.inspect().plans[0].orders.length,0)
})
