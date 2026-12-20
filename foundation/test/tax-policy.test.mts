import test from 'node:test'
import assert from 'node:assert/strict'
import { balanceDefaults,purchaseTaxes,retailReceipt } from '../play/balance.mts'
import { startGame,closeMonth,draft,monthlyEstimate,propertyDue,options } from '../play/game.mts'
import { growthTrial } from '../play/growth.mts'
import { eventStart } from '../play/events.mts'
import { planHousehold } from '../play/household-budget.mts'
import { conditions } from '../play/economy.mts'
import { P } from '../../playtests/h.mts'

function open(){
  const trial=growthTrial()
  let g=startGame(trial.seed,eventStart,undefined,true)
  for(const p of trial.plays){
    g.publicPay=p.pay
    g=closeMonth(g,p.orders,p.tax)
  }
  g.balance=balanceDefaults()
  g.localPayroll=true
  return g
}
test('service tax flows from households to town once and leaves provider receipts intact',()=>{
  const g=open()
  const h=closeMonth(g,[],9)
  g.taxes=purchaseTaxes(8,0)
  const without=closeMonth(g,[],9)
  assert.deepEqual(h.opening.balances,without.opening.balances)
  g.taxes=purchaseTaxes(8,8)
  const e=monthlyEstimate(g,draft(g,[]),9)
  const next=closeMonth(g,[],9),row=next.history.at(-1)!
  const total=row.economy!.households.reduce((n,h)=>n+(h.serviceTax??0),0)
  assert.ok(total>0)
  assert.equal(row.serviceTax,total)
  assert.equal(e.serviceTax,total)
  assert.equal(next.opening.balances['provider-A'],without.opening.balances['provider-A'])
  assert.equal(row.net,row.property+row.tax+row.sales+total+row.rentIncome!-row.operations)
  assert.equal(row.cash-g.opening.balances['town-A'],row.net+row.other-row.projects+(row.bankChange??0))
  assert.deepEqual(next,closeMonth(g,[],9))
})
test('odd retail rates split each rebate in cents without counting tax as sales',()=>{
  assert.deepEqual(retailReceipt(10100,7,true),{price:10453,tax:354,rebate:353})
  const g=open()
  g.taxes=purchaseTaxes(7,5)
  g.balance!.threestory=100
  assert.equal(propertyDue(g,'threestory2'),10000)
  assert.equal(propertyDue(g,'threestory2',1),12000)
  const h=closeMonth(g,[],7).history.at(-1)!
  const shop=h.economy!.shop!
  assert.equal(h.tax,h.jobs!.earned*7/100)
  assert.equal(shop.sales*7/100,h.sales+shop.rebate)
  assert.equal(h.sales,h.shops!.reduce((n,s)=>n+s.tax,0))
  assert.ok(h.shops![0].buyers>0)
  assert.ok(shop.rebate>0)
})
test('zero tax is valid and an unfunded service bill cannot create revenue',()=>{
  const g=open()
  g.taxes=purchaseTaxes(0,0)
  const h=closeMonth(g,[],0).history.at(-1)!
  assert.equal(h.tax+h.sales+h.serviceTax!,0)
  assert.ok(h.economy!.shop!.sales>0)
  assert.equal(planHousehold(410,conditions(1),3,1000,0,2,0,100,0,false,10,10).serviceTax,0)
  for(const bad of [-1,1.1,21,NaN]){
    assert.throws(()=>purchaseTaxes(bad,0))
    assert.throws(()=>purchaseTaxes(8,bad))
    assert.throws(()=>closeMonth(g,[],bad))
  }
})
test('visitors pay the destination rate and shop totals reconcile across a season',()=>{
  let g=startGame(42,eventStart,undefined,true)
  g.localPayroll=true
  g.taxes=purchaseTaxes(11,3)
  g.balance=balanceDefaults()
  let visitors=0
  while(!g.finished){
    const m=g.opening.turn
    const a=P.regional.orders[m-1]??(m===5?['bakery@1:0']:[])
    g=closeMonth(g,a,9)
    const h=g.history.at(-1)!
    visitors+=h.economy!.visitingSales
    for(const shop of h.shops??[])assert.equal(shop.tax,shop.sales*11/100)
    assert.equal(h.sales,(h.shops??[]).reduce((n,s)=>n+s.tax,0))
  }
  assert.ok(visitors>0)
})
test('ramps have no last start but still require an access road',()=>{
  let g=open()
  while(g.opening.turn<14)g=closeMonth(g,[],9)
  assert.ok(options(g).some(o=>o.id==='ramp-east'))
  g=closeMonth(g,[],9)
  assert.equal(options(g,0,[],true).find(o=>o.id==='ramp-east')!.locked,undefined)
  assert.throws(()=>draft(g,['ramp-east']),/access road/)
})
