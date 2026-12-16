import test from 'node:test'
import assert from 'node:assert/strict'
import { digest, session } from '../local/session.mts'
import { nextOpening } from '../core/round.mts'
import { neighborhoodOpening } from './neighborhood.mts'

const move = {household:'B-family-0',to:{seat:'A',building:'duplex',unit:0}}
const shift = {id:'commute',worker:move.household,employer:'employer',home:'town-B',gross:3000,withheld:270}

test('a vacancy is distinct from spare places in occupied homes', t => {
  const game = session(':memory:',neighborhoodOpening())
  t.after(() => game.close())
  game.submit('freeze',{kind:'cutoff'})
  game.submit('close',{kind:'settle'})
  assert.deepEqual(game.report('A').housing,{
    residents:30,households:8,arrivedHouseholds:0,departedHouseholds:0,
    vacantHomes:1,vacantBySize:{4:1},spareInOccupied:2,serviceShortfall:0
  })
})

test('a move updates next-round tax residence and never creates a resident', t => {
  const opening = neighborhoodOpening()
  opening.balances.employer = 6000
  const game = session(':memory:',opening)
  t.after(() => game.close())
  game.submit('project',{kind:'save',seat:'A',revision:0,orders:['street','duplex']})
  game.submit('freeze',{kind:'cutoff'})
  assert.throws(() => game.submit('close',{kind:'settle',moves:[move],
    activity:{shifts:[{...shift,home:'town-A'}]}}),/residence/)
  game.submit('close',{kind:'settle',moves:[move],activity:{shifts:[shift]}})
  assert.equal(game.report('B').taxes.wages,270)
  assert.equal(game.report('A').housing!.residents,32)
  assert.equal(game.report('B').housing!.departedHouseholds,1)
  assert.equal(game.report('A').housing!.arrivedHouseholds,1)
  assert.deepEqual(game.report('A').housing!.vacantBySize,{3:7,4:1})
  assert.equal(opening.seats.reduce((n,s) => n+game.report(s.id).housing!.residents,0),120)
  assert.doesNotMatch(JSON.stringify(game.report('A')),/family/)
  const second = session(':memory:',nextOpening(game.inspect(),opening.seats,digest))
  t.after(() => second.close())
  second.submit('freeze',{kind:'cutoff'})
  assert.throws(() => second.submit('close',{kind:'settle',activity:{shifts:[shift]}}),/residence/)
  second.submit('close',{kind:'settle',activity:{shifts:[{...shift,home:'town-A'}]}})
  assert.equal(second.report('A').taxes.wages,270)
  assert.equal(second.report('A').housing!.arrivedHouseholds,0)
})

test('reject impossible moves without committing a charge', t => {
  const game = session(':memory:',neighborhoodOpening())
  t.after(() => game.close())
  game.submit('project',{kind:'save',seat:'A',revision:0,orders:['street','duplex']})
  game.submit('freeze',{kind:'cutoff'})
  const frozen = game.inspect()
  for (const moves of [
    [move,move], [{...move,household:'B-family-1'}], [move,{...move,household:'C-family-0'}],
    [{...move,to:{...move.to,unit:8}}], [{...move,household:'nobody'}]
  ]) assert.throws(() => game.submit('close',{kind:'settle',moves}))
  assert.deepEqual(game.inspect(),frozen)
})

test('two families can exchange homes regardless of storage and submission order', () => {
  function swap(reverse:boolean) {
    const opening = neighborhoodOpening()
    const moves = [
      {household:'A-family-0',to:{seat:'B',building:'homes-6',unit:0}},
      {household:'B-family-0',to:{seat:'A',building:'homes-6',unit:0}}
    ]
    if (reverse) {
      opening.households!.reverse()
      moves.reverse()
    }
    const game = session(':memory:',opening)
    try {
      game.submit('freeze',{kind:'cutoff'})
      game.submit('close',{kind:'settle',moves})
      return game.inspect()
    } finally { game.close() }
  }
  assert.deepEqual(swap(true),swap(false))
})

test('a service shortfall is visible without inventing a migration penalty', t => {
  const opening = neighborhoodOpening()
  const moves = []
  for (const seat of ['B','C','D']) {
    for (let i=0; i<2; i++) {
      const resident = opening.households!.find(h => h.id === seat+'-family-'+i)!
      resident.size = 3
      moves.push({household:resident.id,to:{seat:'A',building:'duplex',unit:moves.length}})
    }
  }
  const game = session(':memory:',opening)
  t.after(() => game.close())
  game.submit('new',{kind:'save',seat:'A',revision:0,orders:['duplex','street']})
  game.submit('freeze',{kind:'cutoff'})
  game.submit('settle',{kind:'settle',moves})
  const report = game.report('A')
  assert.equal(report.construction!.housingPlaces,60)
  assert.equal(report.housing!.residents,48)
  assert.equal(report.housing!.serviceShortfall,3)
})

test('disconnected homes remain unavailable to arriving households', t => {
  const game = session(':memory:',neighborhoodOpening())
  t.after(() => game.close())
  game.submit('new',{kind:'save',seat:'A',revision:0,orders:['duplex']})
  game.submit('freeze',{kind:'cutoff'})
  assert.throws(() => game.submit('settle',{kind:'settle',moves:[move]}),/Unavailable home/)
})
