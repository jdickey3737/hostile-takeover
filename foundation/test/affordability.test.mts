import test from 'node:test'
import assert from 'node:assert/strict'
import { affordabilityStart,nextStrain,stressed } from '../play/affordability.mts'
import { budgetStart,planHousehold } from '../play/household-budget.mts'
import { conditions } from '../play/economy.mts'
import { startGame,closeMonth,draft,propertyRelief,monthlyEstimate } from '../play/game.mts'
import { rankMoves } from '../play/preferences.mts'

const first=['infill@36:0','street@15,27,39,51,63,75,87']
function setup(start=affordabilityStart){
  let g=startGame(42,start)
  for(const orders of [first,['market@88:2'],['guarantee','services@4:3','duplex@72:3'],[],['office']]){
    g.publicPay=80
    g=closeMonth(g,orders,g.history.length<2?9:6)
  }
  return g
}

test('two declines or unmet essentials trigger pressure, one covered month resets it',()=>{
  assert.equal(stressed(nextStrain(0,-1,0)),false)
  assert.equal(stressed(nextStrain(1,-1,0)),true)
  assert.equal(stressed(nextStrain(0,0,1)),true)
  assert.equal(stressed(nextStrain(2,0,0)),false)
  const plan=(strained:boolean)=>planHousehold(410,conditions(1),3,150000,12300,3,50000,100,0,strained)
  assert.ok(plan(true).order<plan(false).order)
  assert.equal(plan(true).grocery,plan(false).grocery)
  assert.equal(plan(true).bills,plan(false).bills)
})

test('local moves use cheaper, fitting homes and leave service demand unchanged',()=>{
  const household={id:'A',account:'a',size:3,home:{seat:'A',building:'infill',unit:0}}
  const town={tax:9,work:0,shop:false,office:false,museum:false,music:false,walk:()=>1}
  const rank=(strain:number,price:number,places:number)=>rankMoves([household],['A'],[3],[3],
    [[{seat:'A',building:'duplex',unit:0,places}]],()=>false,[town],42,[],()=>100000,()=>3000,2,
    {current:{A:6000},quote:()=>price,strain:{A:strain}})
  assert.equal(rank(1,1500,4).length,0)
  assert.equal(rank(2,1500,2).length,0)
  assert.equal(rank(2,6000,4).length,0)
  assert.ok(rank(2,1500,4)[0].gain>0)
})

test('three families downsize without creating migration or blocking new applications',()=>{
  const g=setup(),h=g.history.at(-1)!
  assert.equal(h.economy!.pressure!.localMoves,3)
  assert.equal(h.events.filter(e=>e.text.includes('moved locally')).length,3)
  assert.equal(h.arrivals.length,8)
  assert.equal(h.departures,0)
  assert.equal(h.residents,h.openingResidents+h.arrivals.reduce((n,a)=>n+a.size,0))
  assert.equal(h.arrivals.filter(a=>a.building==='infill').length,3)
  assert.equal(new Set(g.opening.households!.map(h=>JSON.stringify(h.home))).size,g.opening.households!.length)
  assert.ok(h.pressure!.every(p=>!p.people))
  assert.deepEqual(setup(),g)
})

test('relief matches its quote, reduces taxes only once and can be removed',()=>{
  const g=setup(),snapshot=structuredClone(g)
  const full=draft(g,['packing']),reduced=draft(g,['packing','relief'])
  assert.equal(reduced.cost,full.cost)
  assert.equal(propertyRelief(g).total,4500)
  assert.equal(monthlyEstimate(g,full,6).property-monthlyEstimate(g,reduced,6).property,4500)
  assert.deepEqual(g,snapshot)
  const normal=closeMonth(g,['packing'],6),plan=closeMonth(g,['packing','relief'],6)
  const a=normal.history.at(-1)!,b=plan.history.at(-1)!
  assert.equal(a.cash-b.cash,4500)
  assert.equal(a.property-b.property,4500)
  assert.equal(b.economy!.pressure!.total,4500)
  assert.equal(b.economy!.households.reduce((s,r)=>s+r.bill,0),b.property)
  assert.equal(b.economy!.households.reduce((s,r)=>s+r.change,0)-a.economy!.households.reduce((s,r)=>s+r.change,0),4500)
  assert.equal(b.economy!.standards!.stable,6)
  assert.ok(b.economy!.pressure!.recovered>0)
  assert.throws(()=>draft(g,['relief','relief']))
})

test('relief expires and previous rules keep the old behavior',()=>{
  let g=startGame(42,affordabilityStart)
  assert.throws(()=>draft(g,['relief']))
  for(const orders of [first,[],[],['relief'],[]])g=closeMonth(g,orders,9)
  assert.equal(g.history[3].property,13500)
  assert.equal(g.history[4].property,27000)
  const old=setup(budgetStart)
  assert.equal(old.history.at(-1)!.economy!.pressure,undefined)
  assert.throws(()=>draft(old,['relief']))
})
