import test from 'node:test'
import assert from 'node:assert/strict'
import { budgetStart,referenceBudget,livingStandards,planHousehold,providerJobs } from '../play/household-budget.mts'
import { conditions,economyStart } from '../play/economy.mts'
import { startGame,closeMonth,draft,previewJobs } from '../play/game.mts'
import { defaultTuning } from '../play/settings.mts'

const first=['infill@36:0','street@15,27,39,51,63,75,87']
test('the benchmark allocates exactly 100% and the town median includes zero wages',()=>{
  const ref=referenceBudget()
  assert.equal(Object.values(ref).reduce((a,b)=>a+b),41000)
  assert.equal(ref.housing,12300)
  assert.equal(livingStandards([]).median,null)
  const row={wages:45000,withheld:4000,housing:3300,bill:9000,change:0}
  const zero={...row,wages:0,withheld:0,change:-1}
  const stats=livingStandards([row,zero])
  assert.equal(stats.median,20500)
  assert.equal(stats.affordable,1)
  assert.equal(stats.stable,1)
  assert.equal(livingStandards([zero,row,zero]).median,0)
  assert.equal(livingStandards([{...row,unmet:1}]).stable,0)
})
test('discretionary shopping follows prior take-home pay and respects protected funds',()=>{
  const budget=(cash:number,pay:number)=>planHousehold(410,conditions(1),3,cash,12300,3,pay,100)
  assert.ok(budget(150000,41000).order>budget(150000,0).order)
  const tight=budget(52000,41000)
  assert.equal(tight.bills,100)
  assert.equal(tight.order,0)
  assert.equal(providerJobs(90000,25500),2)
  assert.equal(providerJobs(0,100000),0)
})
test('an adjusted benchmark changes demand but grants no money and preserves old saves',()=>{
  const tuning=defaultTuning()
  tuning.household.income=500
  const result=(start:number,custom=false)=>closeMonth(closeMonth(startGame(42,start,custom?tuning:undefined),first,9),[],9)
  const a=result(budgetStart),b=result(budgetStart,true)
  assert.equal(a.history[1].jobs!.earned,b.history[1].jobs!.earned)
  assert.ok(b.history[1].economy!.households[0].bills!>a.history[1].economy!.households[0].bills!)
  assert.equal(result(economyStart).history[1].economy!.standards,undefined)
  assert.equal(result(economyStart).history[1].economy!.households[0].bills,undefined)
})
test('job support reaches last month’s eligible households without a second treasury debit',()=>{
  let g=startGame(42,budgetStart)
  for(const orders of [first,[],[],[]])g=closeMonth(g,orders,9)
  const row=g.history.at(-1)!,households=row.economy!.households
  assert.equal(row.support,12500)
  assert.equal(households.reduce((n,h)=>n+h.benefit!,0),row.support)
  assert.equal(g.history[2].cash+row.net,row.cash)
  assert.equal(row.economy!.standards!.median,0)
  for(const h of households)assert.equal(h.closing,h.opening+h.wages-h.withheld+h.benefit!-h.housing-h.bill-h.bills!-h.spending)
})
test('local providers use opening reserves, forecast increases with new households, replay is stable',()=>{
  const run=()=>{
    let g=startGame(42,budgetStart)
    for(const orders of [first,['market@88:2'],['services@4:3','duplex@72:3'],['coop'],[]])g=closeMonth(g,orders,9)
    const jobs=previewJobs(g,draft(g,[]),9)
    const slots=jobs.slots.find(s=>s.sector==='provider')!
    assert.ok(slots.count>2)
    assert.ok(slots.count*10000<=g.opening.balances['provider-A'])
    const last=closeMonth(g,[],9)
    const report=last.history.at(-1)!
    const paid=report.jobs!.slots.find(s=>s.sector==='provider')!
    assert.equal(paid.count,slots.count)
    assert.equal(report.economy!.standards!.short,0)
    assert.ok(report.net>0)
    assert.ok(report.economy!.households.filter(h=>h.wages).length>=paid.filled)
    return last
  }
  assert.deepEqual(run(),run())
})

test('shipment crew divides one export payment and reprices only when confirmed',()=>{
  let g=startGame(42,budgetStart)
  assert.throws(()=>draft(g,['packing']))
  for(const orders of [first,['market@88:2'],['guarantee','services@4:3','duplex@72:3'],[],[]])
    g=closeMonth(g,orders,g.history.length<2?9:6)
  const original=structuredClone(g)
  const p=draft(g,['packing'])
  const crew=previewJobs(g,p,6).slots.find(s=>s.sector==='packing')!
  assert.equal(crew.filled,6)
  assert.deepEqual(g,original)
  const keep=closeMonth(g,[],6),hire=closeMonth(g,['packing'],6)
  const a=keep.history.at(-1)!,b=hire.history.at(-1)!
  assert.equal(a.other,90000)
  assert.equal(b.other,0)
  assert.equal(keep.opening.balances.buyer,hire.opening.balances.buyer)
  assert.equal(b.jobs!.earned-a.jobs!.earned,90000)
  assert.equal(b.tax-a.tax,5400)
  assert.equal(a.cash-b.cash,84600)
  assert.ok(b.economy!.standards!.median!>a.economy!.standards!.median!)
})
