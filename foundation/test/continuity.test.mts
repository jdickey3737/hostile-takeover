import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { nextOpening } from '../core/round.mts'
import type { Command, Opening } from '../core/round.mts'
import { digest, session } from '../local/session.mts'
import { fixture } from './opening.mts'

function signed(cash = 3_000_000) {
  const opening = fixture()
  opening.balances['town-A'] = cash
  opening.balances.buyer = 1_000_000
  const game = session(':memory:', opening)
  try {
    assert.throws(() => nextOpening(game.inspect(), [], digest), /still open/)
    const command: Command = { kind:'save', seat:'A', revision:0, orders:['guarantee'] }
    const saved = game.submit('save', command)
    assert.deepEqual(game.submit('save', command), saved)
    const lock: Command = { kind:'lock', seat:'A', revision:1, hash:saved.receipt.plan.hash }
    const locked = game.submit('lock', lock)
    assert.deepEqual(game.submit('lock', lock), locked)
    assert.throws(() => game.submit('different', lock), /locked/)
    game.submit('freeze', {kind:'cutoff'})
    game.submit('close', {kind:'settle'})
    const seats = opening.seats.map(s => ({...s, offers:s.offers.filter(o => o.id !== 'guarantee')}))
    return nextOpening(game.inspect(), seats, digest)
  } finally { game.close() }
}

// Only the fixture knows about shipment terms. No tenant selection is simulated.
function shipment(opening: Opening, units: number): Command {
  return {
    kind:'settle',
    due:[{id:opening.holds![0].id, amount:55_000, charge:(10-units)*5_500, recipient:'buyer'}],
    transfers:units ? [{id:'shipment-' + opening.turn, from:'buyer', to:'town-A', amount:units*16_000}] : []
  }
}

for (const [units, net] of [[10,420_000],[6,162_000],[0,-225_000]]) {
  test('three shipments of ' + units + ' units survive restarts and balance both accounts', t => {
    const dir = mkdtempSync(join(tmpdir(),'turf-chain-'))
    t.after(() => rmSync(dir,{recursive:true,force:true}))
    let opening = signed()
    for (let turn=2; turn<=4; turn++) {
      assert.equal(opening.turn, turn)
      const path = join(dir,turn + '.sqlite')
      const command = shipment(opening, units)
      const game = session(path, opening)
      game.submit('freeze', {kind:'cutoff'})
      const first = game.submit('settle', command)
      game.close()
      assert.throws(() => session(path,{...opening,previousClose:'wrong'}), /Incompatible/)
      const recovered = session(path, opening)
      try {
        assert.deepEqual(recovered.submit('settle', command), first)
        const state = recovered.inspect()
        const result = state.result!
        const report = recovered.report('A')
        assert.deepEqual(report.reservations, {
          added:0, charged:(10-units)*5_500, released:units*5_500
        })
        assert.equal(report.payments.incoming, units*16_000)
        assert.equal(report.closing.available, result.available['town-A'])
        const held = (4-turn)*55_000
        assert.equal(result.closing['town-A'] - result.available['town-A'], held)
        assert.equal(result.holds.length, held ? 1 : 0)
        assert.equal(result.closing['town-A'] + result.closing.buyer, 4_000_000)
        opening = nextOpening(state, opening.seats, digest)
      } finally { recovered.close() }
    }
    assert.equal(opening.balances['town-A'], 3_000_000 + net)
  })
}

test('new orders and automatic charges respect existing reservations until the next opening', t => {
  const opening = signed(240_000)
  const game = session(':memory:', opening)
  t.after(() => game.close())
  assert.equal(game.preview('A', []).available, 15_000)
  assert.throws(() => game.preview('A', ['street']), /Insufficient/)
  game.submit('freeze', {kind:'cutoff'})
  const frozen = game.inspect()
  const due = {id:opening.holds![0].id, amount:55_000, charge:0, recipient:'buyer'}
  for (const invalid of [[due,due],[{...due,id:'missing'}],[{...due,amount:170_000}],[{...due,charge:55_001}]]) {
    assert.throws(() => game.submit('close', {kind:'settle',due:invalid}))
  }
  const upkeep = {id:'upkeep', from:'town-A', to:'contractor', amount:15_001}
  assert.throws(() => game.submit('close', {kind:'settle',due:[due],transfers:[upkeep]}), /Insufficient/)
  assert.deepEqual(game.inspect(), frozen)
  game.submit('close', {kind:'settle',due:[due]})
  const next = session(':memory:', nextOpening(game.inspect(), opening.seats, digest))
  t.after(() => next.close())
  assert.equal(next.preview('A', ['street']).available, 0)
})
