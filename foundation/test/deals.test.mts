import test from 'node:test'
import assert from 'node:assert/strict'
import {startGame,closeMonth,draft,standing,previewJobs} from '../play/game.mts'
import {eventStart} from '../play/events.mts'
import {rescueTrial,recoveryState} from '../play/recovery.mts'
import {seasonProgress} from '../play/season.mts'
import {employment} from '../play/employment.mts'
import {P} from '../../playtests/h.mts'

function stalled(seed=866895){
 const base=[['infill@4:0','street@36,37,38,39,40,41,42,43,44,45,46,47~39~pay'],
  ['market@56:0','threestory@10:0'],['duplex@0:0','services@84:0','street@51,63,75,87~51~pay'],
  ['threestory2@7:0','twostory@9:0']]
 let g=startGame(seed,eventStart,undefined,true)
 for(let i=0;i<7;i++)g=closeMonth(g,base[i]??[],i<5?9:12)
 return g
}
test('a vacant shop can recover without a grant or outside funding',()=>{
 const g=stalled()
 assert.equal(draft(g,[]).free,-11720)
 assert.throws(()=>draft(g,['coop']))
 assert.throws(()=>draft(g,['shareShop','depot']))
 assert.equal(draft(g,['depot']).free,-11720)
 const coop=closeMonth(closeMonth(g,['shareShop'],12),[],12)
 const h=coop.history.at(-1)!
 assert.ok(h.sales>0)
 assert.equal(h.sales,h.jobs!.turnover*.04)
 let town=closeMonth(g,['depot'],12)
 assert.throws(()=>draft(town,['shareShop']))
 while(!town.finished)town=closeMonth(town,[],12)
 assert.equal(town.history[8].jobs!.local,19)
 assert.equal(town.history[8].sales,0)
 assert.ok(standing(town)>0)
})
test('relief is exclusive, temporary work expires, and the rival is paid from actual receipts',()=>{
 const g=stalled(2)
 assert.throws(()=>draft(g,['partner','sponsor']))
 const cleaned=closeMonth(g,['cleanup'],12)
 assert.equal(cleaned.history.at(-1)!.jobs!.slots.find(s=>s.sector==='cleanup')?.filled,3)
 assert.ok(!previewJobs(cleaned,draft(cleaned,[]),12).slots.some(s=>s.sector==='cleanup'))
 let town=closeMonth(g,['partner','connect@split','ramp-west@split'],12)
 assert.ok(!recoveryState(town).available)
 assert.throws(()=>draft(town,['illicit']))
 while(!town.finished)town=closeMonth(town,[],12)
 for(const h of town.history.slice(7)){
  assert.equal(h.partnerPayment??0,h.month<=11?Math.floor(h.jobs!.withheld/4):0)
  assert.equal(h.tax,h.jobs!.withheld-(h.partnerPayment??0))
 }
 assert.equal(town.history.at(-1)!.cash,town.opening.balances['town-A'])
 assert.ok(town.history.slice(13).some(h=>h.jobs!.outside>=8))
 assert.equal(seasonProgress(town).regional,0)
 town.legacyGoals=true
 assert.ok(seasonProgress(town).regional>=2)
})
test('workshop can delay hiring to avoid the grant',()=>{
 const save=rescueTrial()
 let g=startGame(save.seed,eventStart,undefined,true)
 for(const p of save.plays)g=closeMonth(g,p.orders,p.tax)
 assert.throws(()=>draft(g,['millLater','studio']))
 g=closeMonth(g,['millLater'],9)
 assert.deepEqual(g.towns[0].firm,{id:'mill',opens:10})
 assert.ok(!g.history.at(-1)!.jobs!.slots.some(s=>s.sector==='mill'))
})
test('outside work alone earns nothing toward the goal without a local alternative',()=>{
 let town=startGame(2,eventStart)
 for(let i=0;i<16;i++)town=closeMonth(town,P.regional.orders[i]??[],9)
 const family=town.opening.households!.find(h=>h.home.seat==='A')!
 const d=draft(startGame(2,eventStart),[]).live
 const noJobs=employment([family],{...d,sites:[]},[],9,50,0,true)
 assert.ok(noJobs.summary.outside>0)
 assert.equal(noJobs.betterOffers.length,0)
 assert.ok(seasonProgress(town).regional>=2)
 for(const h of town.history){
  assert.ok(h.jobs!.spentHere<=h.jobs!.betterPay&&h.jobs!.betterPay<=h.jobs!.outside)
 }
})

test('physical projects can start in the first or last month without bypassing build times',async()=>{
 const {options}=await import('../play/game.mts')
 let g=startGame(42,eventStart)
 for(const turn of [1,16]){
  while(g.opening.turn<turn)g=closeMonth(g,[],9)
  const catalog=options(g,0,[],true).filter(o=>o.project)
  for(const id of ['market','services','duplex','workshop','flats','bakery','deli','clinic']){
   assert.ok(catalog.some(o=>o.id===id&&!o.locked),id)
   assert.equal(draft(g,[id+'@0:0']).chosen[0].id,id)
  }
  const next=closeMonth(g,['flats@0:0'],9)
  assert.equal(next.finished,turn===16)
  assert.equal(next.towns[0].work.find(w=>w.id==='flats')?.due,turn+2)
  assert.ok(next.history.at(-1)!.projects>0)
  assert.equal(next.history.at(-1)!.residents,0)
 }
})
