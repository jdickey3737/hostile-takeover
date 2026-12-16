import test from 'node:test'
import assert from 'node:assert/strict'
import { session } from '../local/session.mts'
import { fixture } from './opening.mts'
import type { Activity } from '../core/households.mts'

const shift = {id:'work',employer:'firm',worker:'resident',home:'town-A',gross:3000,withheld:270}
const shop = {id:'groceries',buyer:'resident',seller:'firm',destination:'town-B',price:2500,tax:200}
function frozen(funds=3000) {
  const opening = fixture()
  Object.assign(opening.balances,{firm:funds,resident:0})
  const game = session(':memory:',opening)
  game.submit('freeze',{kind:'cutoff'})
  return game
}
test('funded wages support cross-town shopping after essentials and taxes settle once', t => {
  const game = frozen()
  t.after(() => game.close())
  const command = {kind:'settle' as const,activity:{shifts:[shift],purchases:[
    shop,{...shop,id:'essentials',price:30,tax:0,seller:'buyer'}
  ]}}
  const receipt = game.submit('close',command)
  assert.deepEqual(game.submit('close',command),receipt)
  const result = game.inspect().result!
  assert.equal(result.closing.resident,0)
  assert.equal(result.closing.firm,2500)
  assert.equal(result.closing.buyer,30)
  assert.deepEqual(game.report('A').taxes,{wages:270,sales:0,retained:0})
  assert.deepEqual(game.report('B').taxes,{wages:0,sales:200,retained:0})
  assert.equal(game.report('B').payments.incoming,200)
  assert.doesNotMatch(JSON.stringify(game.report('B')), /resident|firm|groceries/)
})

test('no unfunded payroll, circular funding, duplicate shifts or double spending', t => {
  const game = frozen(), poor = frozen(2999)
  t.after(() => { game.close(); poor.close() })
  assert.throws(() => poor.submit('close',{kind:'settle',activity:{shifts:[shift],purchases:[shop]}}),/Insufficient/)
  const invalid: Activity[] = [
    {shifts:[shift,shift]}, {purchases:[shop]}, {shifts:[shift],purchases:[shop,shop]},
    {shifts:[shift],purchases:[shop,{...shop,id:'extra',price:31,tax:0}]},
    {shifts:[shift],purchases:[{...shop,price:0}]}
  ]
  for (const activity of invalid) assert.throws(() => game.submit('close',{kind:'settle',activity}))
  assert.throws(() => game.submit('close',{kind:'settle',activity:{purchases:[shop]},
    transfers:[{id:'pending',from:'firm',to:'resident',amount:3000}]}),/Insufficient/)
  assert.equal(game.inspect().phase,'frozen')
  game.submit('close',{kind:'settle',activity:{purchases:[{...shop,price:0,tax:0}]}})
  assert.deepEqual(game.inspect().result!.entries,[])
  assert.equal(game.report('B').taxes.sales,0)
})

test('local public payroll retains withholding without a payment to itself', t => {
  const game = frozen()
  t.after(() => game.close())
  game.submit('close',{kind:'settle',activity:{shifts:[{...shift,employer:'town-A'}]}})
  const report = game.report('A')
  assert.equal(report.payments.incoming,0)
  assert.equal(report.taxes.retained,270)
  assert.equal(report.payments.outgoing,2730)
  assert.equal(game.inspect().result!.closing.resident,2730)
})
