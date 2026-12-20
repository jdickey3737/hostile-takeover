import test from 'node:test'
import assert from 'node:assert/strict'
import { balanceDefaults,serviceBill,townRent,validateBalance } from '../play/balance.mts'
import { draft,startGame,closeMonth,monthlyEstimate } from '../play/game.mts'
import { eventStart } from '../play/events.mts'
import { growthTrial } from '../play/growth.mts'
import { financeOverview } from '../play/overview.mts'
import { loanKey,payoffQuote,plannedLoans,housingPayment } from '../play/housing-loans.mts'
import { recruitmentHint } from '../play/advice.mts'

function town(){
  const g=startGame(growthTrial().seed,eventStart,undefined,true)
  g.balance=balanceDefaults()
  g.localPayroll=true
  return g
}
test('economies of scale stop at coverage, protect staffing costs, and rent is capped',()=>{
  const b=balanceDefaults()
  assert.equal(serviceBill(b,900,8,45).saved,0)
  assert.equal(serviceBill(b,900,22,12).saved,1440)
  assert.equal(serviceBill({...b,saving:75},900,20,20).reduced,500)
  assert.equal(townRent(b,0,7500),0)
  assert.equal(townRent(b,100000,7500),7500)
  assert.throws(()=>validateBalance({...b,base:NaN}))
  assert.throws(()=>validateBalance({...b,penalty:-1}))
  assert.deepEqual(validateBalance(b),b)
})
test('a Month 6 duplex loan leaves room for a connected shop in Month 7',()=>{
  let g=town()
  for(const p of growthTrial().plays.slice(0,5))g=closeMonth(g,p.orders,p.tax)
  g=closeMonth(g,['duplex@103:0~loan6'],9)
  g.publicPay=65
  const p=draft(g,['bakery@49:0'])
  assert.ok(p.free>=0&&p.reserved.sites.some(b=>b.id==='bakery'&&b.connected))
  const l=p.loans[0]
  assert.ok(l.payments[0]<l.payments[2])
  assert.equal(l.payments.reduce((n,v)=>n+v,0),l.principal+l.fee)
  const e=monthlyEstimate(g,p,9)
  assert.equal(e.net,e.property+e.tax+(e.sales??0)+e.rentIncome-e.operations)
  const h=g.history.at(-1)!
  assert.ok(h.rentIncome!>0)
  assert.equal(h.net,h.property+h.tax+h.sales+h.rentIncome!-h.operations)
})
test('depot jobs cannot replace shopping, a bakery unlocks the duplexes',()=>{
  let g=town()
  const steps=growthTrial().plays.slice(0,5).map(p=>p.orders)
  steps[3]=['mill']
  for(const a of [...steps,['duplex@103:0~loan6'],['depot'],[]])g=closeMonth(g,a,9)
  assert.ok(g.history.at(-1)!.blocked.some(b=>b.building==='duplex'&&b.reason==='recruitment'))
  assert.match(recruitmentHint(g,draft(g,[]).live,'duplex'),/parcel depot/)
  g=closeMonth(g,['sponsor','bakery@49:0'],9)
  g=closeMonth(g,[],9)
  assert.ok(g.history.at(-1)!.arrivals.some(b=>b.building==='duplex'))
})
test('early settlement replaces one installment, clears future bills and replays once',()=>{
  let g=town()
  for(const p of growthTrial().plays.slice(0,2))g=closeMonth(g,p.orders,p.tax)
  g=closeMonth(g,['workshop@100:0','threestory2@2:0~loan6','threestory3@0:0~loan4'],9)
  const [l,other]=draft(g,[]).loans
  const key=loanKey(l),m=g.opening.turn,q=payoffQuote(l,m)
  assert.equal(q.cost+q.saved,l.total)
  assert.ok(q.penalty>0)
  assert.throws(()=>plannedLoans([l],m,[key,key]))
  assert.throws(()=>plannedLoans([],m,[key]))
  assert.throws(()=>payoffQuote(l,l.start+l.term))
  assert.equal(payoffQuote({...l,penalty:undefined},m).penalty,0)
  g.balance!.penalty=15
  g.payoffs=[key]
  const f=financeOverview(g,[])
  assert.equal(f.schedule[0].housing,q.cost+other.payments[0])
  assert.equal(f.outstanding,q.cost+other.total)
  const next=closeMonth(g,[],9)
  assert.deepEqual(next,closeMonth(g,[],9))
  assert.equal(next.history.at(-1)!.projects,q.cost+other.payments[0])
  assert.equal(draft(next,[]).housingDue,housingPayment([other],m+1))
  assert.deepEqual(draft(next,[]).loans,[other])
  assert.deepEqual(draft({...g,payoffs:[]},[]).loans,[l,other])
  g.opening.balances['town-A']=f.plan!.cost+f.plan!.bills-1
  assert.throws(()=>closeMonth(g,[],9),/early payoff/)
})
