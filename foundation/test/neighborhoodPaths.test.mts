import test from 'node:test'
import assert from 'node:assert/strict'
import { startGame,closeMonth,draft,jobSupport,monthlyEstimate,previewJobs,goalNet,progress,options } from '../play/game.mts'
import { localStart,parkStart } from '../play/founding.mts'
import { housingOutlook } from '../play/advice.mts'
import { shoppingBudget } from '../play/employment.mts'

const first=['infill@36:0','street@15,27,39,51,63,75,87']
const market=['market@88:2']
const plan=['duplex@72:3','services@4:3']
const shop=[first,market,plan,['coop'],[],[]]
const regional=[first,market,['duplex@72:3','connect','ramp-west'],['services@4:3','coop'],[],[]]
const homes=[['infill@36:0','street@15,27,31,39,43,51,55,63,67,75,79,87,88,89,90,91'],
  ['threestory@1:0'],['services@4:3','threestory2@73:0','threestory3@100:0'],['threestory4@32:0','threestory5@68:0'],[],[]]

function run(orders:string[][],pay=50,seed=42){
  let g=startGame(seed,localStart)
  const total=()=>Object.values(g.opening.balances).reduce((a,b)=>a+b,0)
  const funds=total()
  for(const [i,a] of orders.entries()){
    g.publicPay=pay
    const oldCash=g.opening.balances['town-A']
    g=closeMonth(g,a,i<2?9:12)
    const h=g.history.at(-1)!
    assert.equal(total(),funds)
    assert.equal(h.cash,oldCash+h.net-h.projects+h.other)
    assert.equal(h.tax,h.jobs!.withheld)
    assert.equal(h.sales,h.jobs!.turnover*8/100)
    assert.equal(h.net,h.property+h.sales+h.tax-h.operations)
  }
  return g
}
test('the same opening supports local retail and regional recruitment',()=>{
  for(const path of [shop,regional,homes]){
    const g=run(path),last=g.history.at(-1)!
    assert.ok(last.residents>=28&&goalNet(last)>0)
    assert.equal(last.jobs!.outside>0,path===regional)
    assert.equal(progress(g,[]).qualifying,goalNet(last))
  }
  const town=run(shop)
  assert.equal(town.history[3].residents,9)
  assert.equal(town.history[4].residents,28)
  assert.ok(town.history[5].jobs!.slots.some(slot=>slot.sector==='shop'&&slot.filled>0))
  assert.deepEqual(town,run(shop))
})
test('a co-op is not active before the lease opens, or offered after the last viable start',()=>{
  const g=run([first,market,plan,[]])
  const empty=housingOutlook(g,draft(g,[]))
  assert.ok(empty.waiting.some(b=>b.reason==='recruitment'))
  assert.equal(empty.incoming,0)
  const withLease=housingOutlook(g,draft(g,['coop']))
  assert.equal(withLease.finish,6)
  assert.equal(withLease.incoming,19)
  const leased=closeMonth(g,['coop'],12)
  assert.equal(leased.history[4].residents,9)
  assert.equal(closeMonth(leased,[],12).history[5].residents,28)
  const last=closeMonth(g,[],12)
  assert.ok(!options(last).some(o=>o.id==='coop'))
  assert.throws(()=>draft(last,['coop']))
})
test('partly full services can still block a household and the forecast explains it',()=>{
  const g=run([first,['cottage@2:0']])
  assert.equal(g.history[1].residents,11)
  const order=['cottage2@25:1']
  const outlook=housingOutlook(g,draft(g,order))
  assert.equal(outlook.service?.size,2)
  assert.equal(outlook.room,1)
  assert.equal(outlook.incoming,0)
  const next=closeMonth(g,order,9)
  assert.equal(next.history[2].blocked[0].reason,'services')
  assert.equal(next.history[2].residents,11)
})
test('idle jobs trigger support after two closes, without double-charging it',()=>{
  const town=run([first,[],[]])
  assert.equal(town.history[2].support,0)
  assert.equal(jobSupport(town),5000)
  const h=closeMonth(town,[],12).history[3]
  assert.ok(h.net<0)
  assert.equal(h.support,5000)
  const final=run([first,[],[],[],[],[]]).history[5]
  assert.equal(final.supportReserve,0)
})
test('an increase in future support affects the last goal and never debits cash twice',()=>{
  const g=run(homes.slice(0,5),80)
  const prediction=monthlyEstimate(g,draft(g,[]),12)
  const last=run(homes,80).history[5]
  assert.equal(last.supportReserve,14000)
  assert.equal(goalNet(prediction),goalNet(last))
  assert.ok(last.net>0&&goalNet(last)<0)
})
test('raising pay can fill a public position and reduce the local service bill',()=>{
  const normal=run(regional).history[5],raised=run(regional,65).history[5]
  assert.ok(raised.jobs!.staffed>normal.jobs!.staffed)
  assert.ok(raised.jobs!.savings>normal.jobs!.savings)
  assert.ok(raised.net>normal.net)
})
test('basket spending protects savings plus taxes, and prior sales inform jobs',()=>{
  assert.equal(shoppingBudget(50000,3,0),27000)
  assert.equal(shoppingBudget(50000,3,3),7400)
  assert.equal(shoppingBudget(10000,3,1),0)
  const g=run(shop.slice(0,5))
  const p=draft(g,[]),jobs=previewJobs(g,p,12)
  assert.ok(jobs.turnover>g.history[4].jobs!.turnover)
  const estimate=monthlyEstimate(g,p,12)
  assert.equal(estimate.sales,jobs.turnover*8/100)
  assert.equal(estimate.net,closeMonth(g,[],12).history[5].net)
  assert.equal(jobs.construction,0)
})
test('earlier employment games retain commute pay and per-purchase pricing',()=>{
  let g=startGame(42,parkStart,undefined,true)
  for(const a of regional)g=closeMonth(g,a,g.history.length<2?9:12)
  const h=g.history[5]
  assert.equal(h.net,25340)
  assert.equal(h.supportReserve,0)
  assert.equal(h.sales,h.jobs!.purchases*200)
})
