import test from 'node:test'
import assert from 'node:assert/strict'
import { startGame,closeMonth,draft,options,activityNow,propertyDue } from '../play/game.mts'
import { eventStart } from '../play/events.mts'
import { residentOverview } from '../play/overview.mts'
import { P } from '../../playtests/h.mts'

const steps=[['infill@0:0','street@36,37,38,39,40,41,42,43,44,45,46,47~39~pay'],['cottage@15:0'],[],
 ['bakery@16:0','clinic@18:0','deli@20:0'],[],['flats@10:0~loan6','improve-bakery','improve-clinic'],[],[]]
function play(n:number){
 let g=startGame(42,eventStart,undefined,true)
 for(const a of steps.slice(0,n))g=closeMonth(g,a,9)
 return g
}
test('repeatable buildings follow construction, street and service rules',()=>{
 const g=play(3)
 assert.equal(draft(play(2),['bakery@16:0']).pending[0].due,4)
 assert.equal(draft(g,['flats@10:0']).pending[0].due,6)
 const build=['clinic@16:0','clinic2@18:0','bakery@20:0']
 const started=closeMonth(g,build,9)
 assert.equal(residentOverview(started).capacity,12)
 assert.ok(options(started).some(o=>o.id==='clinic3'))
 assert.throws(()=>draft(started,['clinic3@16:0']))
 const done=closeMonth(started,[],9)
 assert.equal(residentOverview(done).capacity,44)
 assert.equal(done.history.at(-1)!.shops!.length,1)
 assert.ok(done.history.flatMap(h=>h.events).every(e=>!e.text.includes('undefined')))
 const idle=closeMonth(closeMonth(g,['deli@96:0','clinic@100:0'],9),[],9)
 assert.equal(residentOverview(idle).capacity,12)
 assert.equal(idle.history.at(-1)!.shops,undefined)
})
test('each purchase goes to one shop and branch upgrades apply once',()=>{
 const g=play(5)
 const row=g.history.at(-1)!
 assert.equal(row.shops!.length,2)
 assert.equal(row.shops!.reduce((n,s)=>n+s.sales,0),row.economy!.shop!.sales)
 assert.equal(row.shops!.reduce((n,s)=>n+s.buyers,0),row.jobs!.purchases)
 assert.equal(row.sales,row.economy!.shop!.sales*.08)
 assert.throws(()=>draft(g,['replace-bakery','improve-bakery']))
 const upgraded=closeMonth(g,steps[5],9)
 assert.equal(residentOverview(upgraded).capacity,44)
 assert.throws(()=>draft(upgraded,['improve-clinic']))
 assert.throws(()=>draft(upgraded,['improve-bakery']))
 assert.equal(propertyDue(g,'flats2'),5500)
})
test('demolition protects residents, frees land at close and keeps loan payments',()=>{
 assert.throws(()=>draft(play(3),['replace-cottage']),/vacant home/)
 const g=play(8)
 const orders=['replace-cottage','replace-deli']
 const before=structuredClone(g)
 assert.throws(()=>draft(g,['replace-clinic']),/capacity/)
 assert.throws(()=>draft(g,[...orders,'replace-flats']),/vacant home/)
 const plan=draft(g,orders)
 assert.equal(plan.transfersHome.length,1)
 assert.deepEqual(g,before)
 const after=closeMonth(g,orders,9)
 assert.deepEqual(after,closeMonth(before,orders,9))
 assert.ok(after.opening.households!.every(h=>h.home.seat!=='A'||h.home.building!=='cottage'))
 assert.ok(after.opening.households!.some(h=>h.id===plan.transfersHome[0].id))
 assert.ok(draft(after,[]).housingDue>0)
 assert.doesNotThrow(()=>activityNow(after))
 assert.doesNotThrow(()=>draft(after,['deli@20:0','cottage@15:0']))
})
test('retail expansion preserves the main lease and reconciles visitor money',()=>{
 let g=startGame(42,eventStart)
 for(const a of P.regional.orders)g=closeMonth(g,a.map(o=>o==='coop'?'shareShop':o),9)
 let token=''
 for(let i=0;i<132;i++){
  try{
   const id='bakery@'+i+':0'
   if(draft(g,[id]).reserved.sites.some(b=>b.id==='bakery'&&b.connected)){token=id;break}
  }catch{}
 }
 assert.ok(token)
 g=closeMonth(g,[token],9)
 while(!g.finished){
  g=closeMonth(g,[],9)
  const h=g.history.at(-1)!,rows=h.shops!
  assert.equal(rows.length,2)
  assert.equal(rows.reduce((n,r)=>n+r.visitors,0),h.economy!.visitingSales)
  assert.equal(h.sales,rows.find(r=>r.id==='market')!.sales*.04+rows.find(r=>r.id==='bakery')!.sales*.08)
  assert.doesNotThrow(()=>activityNow(g))
 }
})
