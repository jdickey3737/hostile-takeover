import test from 'node:test'
import assert from 'node:assert/strict'
import { startGame,closeMonth,draft,bridge } from '../play/game.mts'
import { eventStart } from '../play/events.mts'
import { demographics,financeOverview,residentOverview,townFlows } from '../play/overview.mts'
import { workshopTrial } from '../play/commerce.mts'
import { P } from '../../playtests/h.mts'

test('the cash report reconciles bank advances and explains the exact losing cutoff',()=>{
  const orders=[
    ['infill@4:0','street@39,40,41,42,43,51,55,63,67,75,79,87,88,89,90,91~41~split'],
    ['threestory@7:0','threestory2@2:0'],['services@56:0','workshop@92:0'],
    ['street@36,37,38,44,45,46,47~44~pay'],
    ['duplex@48:1','threestory3@0:0~loan9'],['threestory4@9:0~loan9']
  ]
  let g=startGame(375109,eventStart,undefined,true)
  for(let i=0;i<11;i++){
    const cash=g.opening.balances['town-A'],choices=orders[i]??[]
    const f=financeOverview(g,choices)
    assert.equal(f.schedule.find(r=>r.due===i+1)?.total??0,draft(g,choices).installment)
    g=closeMonth(g,choices,9)
    const h=g.history.at(-1)!
    assert.equal(h.cash-cash,h.net+h.other-h.projects+(h.bankChange??0))
    assert.equal(h.competition!.length,6)
    assert.equal(f.advance-f.repayment,h.bankChange??0)
    assert.equal(f.projectedDebt,g.towns[0].debt??0)
    assert.equal(f.advance+f.fee,Math.round(f.advance*1.1))
  }
  const snapshot=structuredClone(g),f=financeOverview(g,[])
  assert.equal(f.cash,76800)
  assert.equal(f.gap-bridge(g),16764)
  assert.equal(f.advance,0)
  assert.equal(f.outstanding,44202)
  assert.equal(f.loans.length,2)
  assert.equal(g.history.at(-1)!.bankChange,34758)
  assert.equal(residentOverview(g).stability,0)
  assert.deepEqual(snapshot,g)
})

test('age bands count everyone once and follow households when they move',()=>{
  const g=startGame(42,eventStart)
  assert.equal(residentOverview(g).quality,null)
  const families=g.opening.households!
  const result=demographics(families,42)
  assert.equal(result.ages.reduce((a,b)=>a+b,0),families.reduce((n,f)=>n+f.size,0))
  assert.deepEqual(result,demographics(families.map(f=>({...f,home:{...f.home,building:'other'}})).reverse(),42))
})

test('live, shop and work measure distinct flows without counting local moves as new residents',()=>{
  for(const orders of [workshopTrial().plays,P.regional.orders.map(orders=>({orders,tax:9}))]){
    let g=startGame(42,eventStart)
    while(!g.finished){
      const step=orders[g.history.length]
      g=closeMonth(g,step?.orders??[],step?.tax??9)
      const h=g.history.at(-1)!,f=townFlows(h),r=residentOverview(g)
      assert.equal(f.stayed+f.left,h.openingResidents)
      assert.equal(f.stayed+f.incoming,h.residents)
      assert.ok(f.rivals<=f.incoming&&f.left>=0)
      assert.equal(f.visiting+f.local,h.economy!.shop?.sales??0)
      assert.equal(f.localJobs+f.outsideJobs,h.jobs!.workers-h.jobs!.unemployed)
      assert.equal(r.people,h.residents)
      assert.equal(r.factors.length,15)
      if(r.quality!==null)assert.ok(r.quality>=0&&r.quality<=1)
    }
    assert.equal(financeOverview(g,[]).outstanding,0)
  }
})
