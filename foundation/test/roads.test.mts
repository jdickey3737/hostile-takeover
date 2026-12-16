import test from 'node:test'
import assert from 'node:assert/strict'
import { develop, connections } from '../core/neighborhood.mts'
import { roadCells } from '../core/roads.mts'
import { scaleLayout } from '../core/scale.mts'
import { roadOpening } from './neighborhood.mts'
import { session, digest } from '../local/session.mts'
import { nextOpening } from '../core/round.mts'

const grid = {width:5,height:4}
const road = {kind:'road',axis:'horizontal',type:'freeway',from:1,to:3} as const
test('both widths are direction independent and stay inside the grid', () => {
  assert.deepEqual(roadCells(grid,road),[1,2,3,6,7,8])
  assert.deepEqual(roadCells(grid,{...road,from:3,to:1}),[1,2,3,6,7,8])
  assert.deepEqual(roadCells(grid,{...road,type:'street'}),[1,2,3])
  const vertical = {...road,axis:'vertical',from:11,to:1} as const
  assert.deepEqual(roadCells(grid,vertical),[1,2,6,7,11,12])
  assert.deepEqual(roadCells(grid,{...vertical,type:'street'}),[1,6,11])
  for (const bad of [{...road,to:6},{...road,from:15,to:19},{...vertical,from:4,to:14},
    {...road,from:-1},{...road,to:1.5}]) assert.throws(() => roadCells(grid,bad))
})

test('a freeway reserves both columns and does not provide front-door access', () => {
  const map = roadOpening().seats[0].neighborhood!
  const {extension,corridor} = scaleLayout()
  const duplex = roadOpening().seats[0].offers.find(o => o.id === 'duplex')!.project!
  const base = develop(map,[])
  const wide = develop(map,[corridor])
  assert.equal(wide.vacantLots,base.vacantLots-6)
  assert.equal(wide.land!.freeways,6)
  assert.equal(develop(map,[{...corridor,type:'street'}]).vacantLots,base.vacantLots-3)
  assert.throws(() => develop(map,[corridor,{...extension,from:11,to:11}]),/reserved/)
  assert.throws(() => develop(map,[{...corridor,from:7,to:31}]),/building/)
  const isolated = develop(map,[duplex,{...extension,type:'freeway',from:8,to:32,axis:'vertical'}])
  assert.equal(isolated.homes,9)
  assert.equal(develop(map,[duplex,extension]).homes,17)
  assert.equal(connections(base,68)[0].to,80)
})

test('overlaps fail before saving and both freeway columns survive the next opening', t => {
  const opening = roadOpening()
  const seat = opening.seats[0]
  const {corridor} = scaleLayout()
  seat.offers.push({id:'wide',actions:1,price:0,liability:0,project:corridor,recipient:'contractor'})
  seat.offers.push({id:'conflict',actions:1,price:0,liability:0,project:{...corridor,type:'street',from:11,to:35},recipient:'contractor'})
  const game = session(':memory:',opening)
  t.after(() => game.close())
  assert.throws(() => game.submit('bad',{kind:'save',seat:'A',orders:['wide','conflict'],revision:0}),/reserved/)
  const orders = ['duplex','street','wide']
  const preview = game.preview('A',orders)
  assert.deepEqual(preview,game.preview('A',[...orders].reverse()))
  game.submit('save',{kind:'save',seat:'A',orders,revision:0})
  game.submit('freeze',{kind:'cutoff'})
  game.submit('settle',{kind:'settle'})
  const report = game.report('A').construction!
  assert.deepEqual(report.land,{buildings:76,streets:12,freeways:6})
  assert.equal(report.vacantLots,50)
  const later = session(':memory:',nextOpening(game.inspect(),opening.seats,digest))
  t.after(() => later.close())
  assert.throws(() => later.preview('A',['conflict']),/reserved/)
  assert.equal(later.preview('A',[]).development!.homes,17)
})
