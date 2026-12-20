import test from 'node:test'
import assert from 'node:assert/strict'
import { startGame,closeMonth,draft,options } from '../play/game.mts'
import { rescueTrial,recoveryState,isRecovery } from '../play/recovery.mts'
import { residentOverview } from '../play/overview.mts'
import { eventStart } from '../play/events.mts'

function opening(){
 const save=rescueTrial()
 let g=startGame(save.seed,eventStart,undefined,true)
 for(const p of save.plays)g=closeMonth(g,p.orders,p.tax)
 return g
}
test('the recovery rehearsal is isolated and only one offer can fund a plan',()=>{
 const g=opening()
 g.legacyDeals=true
 assert.equal(options(g).some(o=>isRecovery(o.id)),false)
 assert.throws(()=>draft(g,['illicit']))
 g.recoveryTrial=true
 assert.throws(()=>draft(g,['illicit','sponsor']))
 assert.throws(()=>draft(g,['mill']))
 assert.equal(draft(g,['sponsor','mill']).free,7346)
 assert.equal(draft(g,['illicit','mill']).free,47346)
 assert.equal(draft(g,[]).free,-17654)
 const safe=closeMonth(g,['sponsor','mill'],9)
 const risk=closeMonth(g,['illicit','mill'],9)
 assert.deepEqual(closeMonth(g,['illicit','mill'],9),risk)
 assert.ok(!recoveryState(risk).available)
 assert.throws(()=>draft(safe,['illicit']))
 assert.equal(risk.history.at(-1)!.cash-safe.history.at(-1)!.cash,40000)
 assert.equal(risk.opening.balances.buyer-safe.opening.balances.buyer,-40000)
 assert.ok(residentOverview(risk).quality!<residentOverview(safe).quality!)
})
test('the one-time payout is separate from recurring income and trust recovers after three months',()=>{
 let g=opening()
 g.recoveryTrial=true
 for(let i=7;i<=10;i++){
  const cash=g.opening.balances['town-A']
  g=closeMonth(g,i===7?['illicit','mill']:[],9)
  const h=g.history.at(-1)!
  assert.equal(h.net+h.other-h.projects+(h.bankChange??0)+(h.rescueCash??0),h.cash-cash)
  assert.equal(!!h.blackMarket,i<10)
  assert.equal(h.rescueCash??0,i===7?100000:0)
  if(i===9)assert.equal(g.towns[0].debt,45000)
 }
})
