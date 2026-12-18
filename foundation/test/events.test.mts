import test from 'node:test'
import assert from 'node:assert/strict'
import { eventStart,incident,responseMenu,rivalResponse } from '../play/events.mts'
import { commerceStart,workshopTrial } from '../play/commerce.mts'
import { closeMonth,startGame,draft,standing,activityNow } from '../play/game.mts'
import { finalMonth,seasonProgress } from '../play/season.mts'
import { lastChallenge } from '../play/founding.mts'
import { P } from '../../playtests/h.mts'

function trial(seed=42,start=eventStart){
  let g=startGame(seed,start)
  for(const p of workshopTrial().plays)g=closeMonth(g,p.orders,p.tax)
  return g
}
test('each event appears once for two months, with a single response window',()=>{
  const old=trial(42,commerceStart)
  assert.equal(finalMonth(old),10)
  assert.equal(incident(old.opening),undefined)
  assert.throws(()=>draft(old,['recruit']))
  let g=trial()
  assert.equal(lastChallenge(g),14)
  const events=new Set()
  while(!g.finished){
    const e=incident(g.opening),m=g.opening.turn
    if(e){
      events.add(e.id)
      if(m===e.end)assert.deepEqual(responseMenu(g,0),[])
      else assert.equal(e.start,m)
    }
    const cash=g.opening.balances['town-A']
    g=closeMonth(g,m===7?['mill']:[],9)
    const h=g.history.at(-1)!
    assert.equal(h.cash,cash+h.net+h.other-h.projects)
    assert.doesNotThrow(()=>activityNow(g))
    if(m<14)assert.deepEqual(seasonProgress(g).rounds,[])
    if(m<16)assert.equal(standing(g),0)
  }
  assert.equal(events.size,4)
  assert.equal(g.history.length,16)
  assert.deepEqual(seasonProgress(g).rounds.map(r=>r.month),[14,15,16])
  assert.ok(standing(g)>0)
})
test('a single award, one fee, independent rival choices and two payrolls',()=>{
  const g=trial()
  assert.throws(()=>draft(g,['recruit','retrain']),/one regional/)
  const won=closeMonth(g,['recruit'],9),pass=closeMonth(g,[],9)
  assert.deepEqual(won,closeMonth(g,['recruit'],9))
  assert.equal(won.towns.filter(t=>t.policy?.contract).length,1)
  assert.equal(won.towns[0].policy?.contract,true)
  assert.equal(won.history.at(-1)!.projects,20000)
  assert.deepEqual(won.towns.slice(1).map(t=>t.policy?.choice),pass.towns.slice(1).map(t=>t.policy?.choice))
  assert.equal(pass.towns[0].policy?.contract,undefined)
  assert.throws(()=>draft(won,['recruit']))
  const second=closeMonth(won,[],9),expired=closeMonth(second,[],9)
  assert.equal(second.history.at(-1)!.projects,0)
  for(const state of [won,second])assert.equal(state.history.at(-1)!.jobs!.slots.find(s=>s.sector==='contract')?.filled,5)
  assert.ok(!expired.history.at(-1)!.jobs!.slots.some(s=>s.sector==='contract'))
  g.opening.balances['town-B']=0
  assert.equal(rivalResponse(g,1),undefined)
})
test('training increases skilled staffing but creates no new positions',()=>{
  const g=trial()
  const hires=(orders:string[])=>closeMonth(closeMonth(g,['studio',...orders],9),[],9).history.at(-1)!.jobs!.slots.find(s=>s.sector==='studio')!
  assert.equal(hires([]).filled,4)
  assert.equal(hires(['retrain']).filled,5)
  assert.equal(hires([]).count,hires(['retrain']).count)
})
test('freight protection preserves store orders and workshop capacity',()=>{
  const g=trial(44)
  const outcome=(orders:string[])=>closeMonth(closeMonth(g,['mill',...orders],9),[],9).history.at(-1)!
  assert.ok(outcome(['freight']).jobs!.purchases>outcome([]).jobs!.purchases)
  assert.deepEqual([[],['pool'],['freight']].map(ids=>outcome(ids).jobs!.slots.find(s=>s.sector==='mill')?.count),[5,7,8])
})
test('a festival cannot create visitors without access and job matching needs a ramp',()=>{
  const g=trial(43)
  assert.equal(closeMonth(g,['fair'],9).history.at(-1)!.visits,0)
  assert.throws(()=>draft(trial(45),['placement']))
  let town=startGame(45,eventStart)
  for(let m=0;m<6;m++)town=closeMonth(town,P.regional.orders[m]??[],9)
  assert.ok(responseMenu(town,0).includes('placement'))
})
