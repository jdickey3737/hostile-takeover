import test from 'node:test'
import assert from 'node:assert/strict'
import { conditions,economyStart,householdBudget,indexed,outsideOffer,shopCosts } from '../play/economy.mts'
import { startGame,closeMonth,draft,options } from '../play/game.mts'
import { defaultTuning } from '../play/settings.mts'
import { livingStart } from '../play/founding.mts'
import { movingBudget,rankMoves } from '../play/preferences.mts'

const first=['infill@36:0','street@15,27,39,51,63,75,87']
function play(deal:string){
  let g=startGame(42,economyStart)
  for(const orders of [first,['market@88:2'],[deal,'duplex@72:3','services@4:3'],[],[],[]])
    g=closeMonth(g,orders,g.history.length<2?9:6)
  return g
}

test('market prices compound monthly, keep past bids fixed and accept zero inflation',()=>{
  assert.equal(indexed(250000,conditions(13)),255000)
  assert.equal(indexed(250000,conditions(25)),260100)
  const base=defaultTuning()
  base.region.inflation=0
  for(const tuning of [undefined,base]){
    const g=closeMonth(startGame(42,economyStart,tuning),first,9)
    const price=options(g).find(q=>q.id==='market')!.price
    assert.equal(price,tuning?90000:indexed(90000,conditions(2)))
    assert.equal(draft(g,['market@88:2']).cost,price)
    const build=closeMonth(closeMonth(g,['market@88:2'],9),['duplex@72:3'],9)
    const quote=build.towns[0].work[0].price
    assert.equal(closeMonth(build,[],9).towns[0].work[0].price,quote)
  }
})
test('outside offers converge on the regional benchmark without imposing a local quota',()=>{
  const market=conditions(1)
  assert.ok(Math.abs(.95*market.separation-.05*market.search)<1e-9)
  assert.equal(outsideOffer(market,true,.9),true)
  assert.equal(outsideOffer(market,false,.9),false)
  assert.equal(outsideOffer(conditions(1,{inflation:2,unemployment:40}),true,.9),false)
})
test('grocer accounts reconcile for each incentive and preserve fixed household payments',()=>{
  for(const deal of ['grant','payroll','rebate']){
    const g=play(deal),rows=g.history.map(h=>h.economy!)
    assert.equal(g.towns[0].deal,deal)
    assert.deepEqual(play(deal),g)
    assert.equal(rows[0].households.length,0)
    assert.ok(rows[1].listings[0].value>rows[0].listings[0].value)
    assert.equal(rows[1].households[0].housing,rows[0].listings[0].payment)
    for(const r of rows){
      for(const h of r.households)
        assert.equal(h.opening+h.wages-h.withheld-h.bill-h.housing-h.spending,h.closing)
      if(!r.shop)continue
      const s=r.shop
      assert.equal(s.closing,s.opening+s.sales+s.aid+s.rebate-s.rent-s.supplies-s.payroll)
      assert.equal(s.profit,s.change-s.rebate-s.aid)
    }
    assert.equal(rows[3].shop!.opening,150000)
    assert.equal(rows[5].shop!.closing,g.opening.balances['shop-A'])
    assert.equal(g.opening.balances.shops,0)
    assert.equal(rows[3].shop!.rebate,deal==='rebate'?rows[3].shop!.sales*.04:0)
    assert.ok(rows[3].shop!.aid>0||deal==='rebate')
  }
})
test('funded retail shifts and purchases cannot draw against anticipated sales or protected cash',()=>{
  assert.equal(shopCosts(20000,25000,conditions(1)).jobs,0)
  assert.equal(shopCosts(30000,25000,conditions(1)).jobs,1)
  assert.equal(householdBudget(25108,4,10000,120,conditions(1)),100)
})
test('price can rule out a desirable home even if it fits and has a route',()=>{
  const h={id:'A',account:'a',size:2,home:{seat:'A',building:'old',unit:0}}
  const town={tax:9,work:0,shop:false,office:false,museum:false,music:false,walk:()=>Infinity}
  const candidates=(cash:number)=>rankMoves([h],['A','B'],[2,0],[4,4],[[],[{seat:'B',building:'new',unit:0,places:3}]],
    ()=>true,[town,{...town,work:1}],42,[],()=>cash,()=>3000,2,{current:{A:6000},quote:()=>4000})
  const need=movingBudget(4000,3000,2)
  assert.equal(candidates(need-1).length,0)
  assert.ok(candidates(need)[0].gain>0)
})
test('previous household rules keep their prices and pooled retail account',()=>{
  const g=closeMonth(startGame(42,livingStart),first,9)
  assert.equal(g.history[0].economy,undefined)
  assert.equal(g.opening.balances['shop-A'],undefined)
  assert.equal(draft(g,['market@88:2']).cost,90000)
})
