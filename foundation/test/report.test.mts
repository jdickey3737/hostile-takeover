import test from 'node:test'
import assert from 'node:assert/strict'
import { treasuryReport } from '../core/report.mts'
import { session } from '../local/session.mts'
import { fixture } from './opening.mts'

test('report shows only the accepted revision and waits for a successful close', t => {
  const game = session(':memory:', fixture())
  t.after(() => game.close())
  game.submit('first',{kind:'save',seat:'A',revision:0,orders:['street','duplex']})
  game.submit('undo',{kind:'save',seat:'A',revision:1,orders:['duplex']})
  assert.throws(() => game.report('A'), /still open/)
  game.submit('freeze',{kind:'cutoff'})
  assert.throws(() => game.submit('bad',{kind:'settle',transfers:[
    {id:'bad',from:'town-A',to:'buyer',amount:3_000_000}
  ]}), /Insufficient/)
  assert.throws(() => game.report('A'), /still open/)
  game.submit('close',{kind:'settle',transfers:[
    {id:'external',from:'town-A',to:'buyer',amount:500}
  ]})
  assert.throws(() => game.report('missing'), /Unknown seat/)
  const report = game.report('A')
  assert.equal(report.revision, 2)
  assert.equal(report.locked, false)
  assert.deepEqual(report.orders,[{order:'duplex',cost:180_000,reserved:0}])
  assert.equal(report.payments.other,500)
  assert.equal(report.closing.cash,2_819_500)
  const inconsistent = game.inspect()
  inconsistent.result!.available['town-A']++
  assert.throws(() => treasuryReport(inconsistent,'A'), /reconcile/)
})

test('changing a rival order leaves the entire unrelated report identical', () => {
  function run(secret: string) {
    const opening = fixture()
    opening.seats[1].offers[0].id = secret
    const game = session(':memory:',opening)
    try {
      const saved = game.submit('own',{kind:'save',seat:'A',revision:0,orders:['guarantee']})
      game.submit('lock',{kind:'lock',seat:'A',revision:1,hash:saved.receipt.plan.hash})
      game.submit('private',{kind:'save',seat:'B',revision:0,orders:[secret]})
      game.submit('freeze',{kind:'cutoff'})
      game.submit('close',{kind:'settle'})
      const report = game.report('A')
      assert.equal(report.locked,true)
      assert.deepEqual(report.closing,{cash:2_940_000,held:165_000,available:2_775_000})
      assert.doesNotMatch(JSON.stringify(report), /private|town-B|contractor|buyer/)
      return report
    } finally { game.close() }
  }
  assert.deepEqual(run('private-one'),run('private-two'))
})

test('a direct payment reveals the amount without the rival offer identifier', t => {
  const opening = fixture()
  opening.seats[1].offers[0].recipient = 'town-A'
  const game = session(':memory:',opening)
  t.after(() => game.close())
  game.submit('rival',{kind:'save',seat:'B',revision:0,orders:['street']})
  game.submit('freeze',{kind:'cutoff'})
  game.submit('close',{kind:'settle'})
  const report = game.report('A')
  assert.equal(report.payments.incoming,70_000)
  assert.equal(report.closing.available,3_070_000)
  assert.doesNotMatch(JSON.stringify(report), /street|town-B/)
})
