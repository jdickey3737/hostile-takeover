import test from 'node:test'
import assert from 'node:assert/strict'
import { draft,startGame,closeMonth,options } from '../play/game.mts'
import { eventStart } from '../play/events.mts'
import { housingQuote,housingBalance,housingPayment } from '../play/housing-loans.mts'
import { P } from '../../playtests/h.mts'

function setup(){
  let g=startGame(42,eventStart,undefined,true)
  for(const orders of P.regional.orders.slice(0,2))g=closeMonth(g,orders,9)
  return g
}
test('Month 12 can finance four duplexes through Month 16, with exact cents',()=>{
  const g=setup(),o=options(g).find(o=>o.id==='duplex')!
  const l=housingQuote({...o,price:183297},4,12,16)
  assert.equal(l.down,18330)
  assert.deepEqual(l.payments,[42892,42892,42891,42891])
  assert.equal(housingBalance([l],12),l.total)
  assert.equal(housingBalance([l],16),0)
  assert.throws(()=>housingQuote(o,6,12,16))
  assert.throws(()=>draft(g,['market@88:2~loan3']))
  assert.throws(()=>draft(g,['services@4:3~loan3']))
  assert.throws(()=>draft(g,['duplex@72:3~loan7']))
})
test('two loans combine, charge once per month, preserve construction and replay',()=>{
  const g=setup(),tokens=['duplex@72:3~loan4','cottage@0:0~loan3']
  const p=draft(g,tokens)
  assert.equal(draft(g,[]).loans.length,0)
  assert.equal(p.newLoans.length,2)
  const a=closeMonth(g,tokens,9)
  assert.deepEqual(closeMonth(g,tokens,9),a)
  assert.equal(a.history.at(-1)!.projects,p.cost)
  assert.equal(a.towns[0].work.find(w=>w.id==='duplex')!.price,p.newLoans[0].upfront)
  let next=a,total=p.cost
  for(let m=4;m<=7;m++){
    const bill=draft(next,[])
    assert.equal(bill.housingDue,housingPayment(p.loans,m))
    next=closeMonth(next,[],9)
    assert.equal(next.history.at(-1)!.projects,bill.housingDue)
    total+=bill.housingDue
  }
  assert.equal(total,p.newLoans.reduce((s,l)=>s+l.upfront+l.fee,0))
  assert.equal(draft(next,[]).housingDue,0)
})
test('new homes can be financed with limited funds while highway payments are also due',()=>{
  const g=setup()
  const q=draft(g,['connect@split','duplex@72:3~loan6'])
  g.opening.balances['town-A']=q.cost+q.bills
  assert.throws(()=>draft(g,['duplex@72:3']))
  const next=closeMonth(g,['connect@split','duplex@72:3~loan6'],9)
  assert.equal(draft(next,[]).installment,q.highwayNext+q.newLoans[0].payments[0])
})
