import test from 'node:test'
import assert from 'node:assert/strict'
import { eventStart } from '../play/events.mts'
import { startGame,closeMonth,draft,options } from '../play/game.mts'
import { streetQuote } from '../play/streets.mts'
import { P } from '../../playtests/h.mts'
import { homeAppeal,walks } from '../play/preferences.mts'

const route='street@3,15,27,39,51,63,75'
test('route lengths, disconnected sections and price rounding',()=>{
  const map=startGame(42,eventStart).opening.seats[0].neighborhood!
  for(const [length,duration] of [[1,1],[5,1],[6,2],[11,2],[12,2],[13,3],[20,3],[21,4]]){
    const cells=Array.from({length},(_,i)=>i)
    for(const split of [true,false]){
      const q=streetQuote(map,cells,0,15000,split)
      assert.equal(q.phases.length,duration)
      assert.equal(q.upfront,10000+7500*length)
      assert.equal(q.phases.reduce((n,p)=>n+p.payment,0),q.total)
      assert.equal(q.phases.reduce((n,p)=>n+p.laborBase,0),q.upfront)
      assert.deepEqual(q.phases.flatMap(p=>p.cells).sort((a,b)=>a-b),cells)
    }
  }
  assert.equal(streetQuote(map,[11,12,13],13,15000,false).sections,2)
  const q=streetQuote(map,[36,37,51,57,63,69,75,81,87,93,105],57,15000,false)
  assert.equal(q.sections,3)
  assert.equal(q.total,112500)
})
test('only first phase opens, remaining land stays reserved, next payment is automatic',()=>{
  const g=startGame(42,eventStart)
  const plans=[route+'~75~split','infill@36:0']
  const a=closeMonth(g,plans,9)
  assert.deepEqual(a.opening.seats[0].neighborhood!.roads!.map(r=>r.from),[39,51,63,75])
  assert.equal(a.history[0].projects,130000+32812)
  assert.ok(!options(a).some(o=>o.id==='street'))
  assert.throws(()=>draft(a,['cottage@3:0']))
  const p=draft(a,['market@88:2'])
  assert.equal(p.installment,32813)
  const b=closeMonth(a,['market@88:2'],9)
  assert.equal(b.history[1].projects,p.cost)
  assert.equal(b.opening.seats[0].neighborhood!.roads!.length,7)
  assert.equal(draft(b,[]).installment,0)
  assert.ok(options(b).some(o=>o.id==='street'))
  assert.deepEqual(closeMonth(a,['market@88:2'],9),b)
  assert.equal(closeMonth(closeMonth(g,[route+'~75~pay'],9),[],9).history[1].projects,0)
})
test('start controls access, late work requires upfront payment, old orders replay',()=>{
  let g=startGame(42,eventStart)
  assert.equal(draft(g,[route]).cost,105000)
  assert.throws(()=>draft(g,[route+'~3~pay']),/park/)
  assert.throws(()=>draft(g,[route+'~99~pay']),/starting cell/)
  assert.throws(()=>draft(g,[route+'~75~later']))
  assert.ok(draft(g,[route+'~51~pay']).live.access.includes(27))
  assert.ok(!draft(g,[route+'~75~pay']).live.access.includes(27))
  for(let m=1;m<16;m++)g=closeMonth(g,[],9)
  assert.throws(()=>draft(g,[route+'~75~split']),/upfront/)
  assert.ok(closeMonth(g,[route+'~75~pay'],9).finished)
})
test('noise affects adjacent home appeal and store disruption changes actual sales tax',()=>{
  let g=startGame(42,eventStart)
  for(const orders of P.regional.orders)g=closeMonth(g,orders,9)
  const base=closeMonth(g,[],9).history.at(-1)!
  const works=closeMonth(g,['street@92~92~pay'],9).history.at(-1)!
  assert.equal(base.sales-works.sales,1376)
  assert.ok(works.events.some(e=>e.text.includes('$13.76')))
  const h=g.opening.households!.find(h=>h.home.seat==='A')!
  const town={walk:walks(draft(g,[]).live),tax:9,work:1,office:false,shop:true,music:false,museum:false,roadwork:[h.home.building]}
  const noise=(roadwork:string[])=>homeAppeal(h,42,true,100000,{...town,roadwork},h.home.building,9000)['less street construction']
  assert.ok(noise(town.roadwork)<0)
  assert.equal(noise([]),0)
})

test('split highway payments preserve opening dates, jobs, and one charge per installment',()=>{
  let g=startGame(42,eventStart)
  for(const orders of P.regional.orders.slice(0,2))g=closeMonth(g,orders,9)
  assert.throws(()=>draft(g,['ramp-east@split']),/access road/)
  assert.throws(()=>draft(g,['connect','connect@split']))
  assert.throws(()=>draft(g,['services@split']))
  for(const ramp of ['ramp-east','ramp-west']){
    const ids=['connect',ramp],tokens=ids.map(id=>id+'@split')
    const p=draft(g,tokens)
    assert.ok(p.live.approachReady&&!p.live.regionalAccess)
    assert.equal(p.highwayNext+ p.cost,draft(g,ids).chosen.reduce((n,q)=>n+Math.round(q.price*1.05),0))
    const a=closeMonth(g,tokens,9),cash=closeMonth(g,ids,9)
    assert.equal(a.history.at(-1)!.projects,p.cost)
    assert.deepEqual(a.history.at(-1)!.jobs,cash.history.at(-1)!.jobs)
    assert.equal(draft(a,[]).cost,p.highwayNext)
    const b=closeMonth(a,[],9)
    assert.equal(b.history.at(-1)!.projects,p.highwayNext)
    assert.ok(draft(b,[]).live.regionalAccess)
    assert.equal(draft(b,[]).cost,0)
    assert.deepEqual(closeMonth(closeMonth(g,tokens,9),[],9),b)
  }
})
test('a completed access road still owes its second payment and canceling a draft costs nothing',()=>{
  let g=startGame(42,eventStart)
  for(const orders of P.regional.orders.slice(0,2))g=closeMonth(g,orders,9)
  const p=draft(g,['connect@split'])
  g.opening.balances['town-A']=p.bills+p.cost
  assert.throws(()=>draft(g,['connect']),/Short by/)
  assert.equal(draft(g,['connect@split']).free,0)
  assert.equal(draft(g,[]).highwayNext,0)
  const a=closeMonth(g,['connect@split'],9)
  assert.ok(draft(a,[]).live.approachReady)
  assert.equal(draft(a,[]).installment,p.highwayNext)
})
