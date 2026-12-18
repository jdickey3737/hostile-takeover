import test from 'node:test'
import assert from 'node:assert/strict'
import { startGame,closeMonth,standing,options,draft } from '../play/game.mts'
import { seasonStart,seasonProgress } from '../play/season.mts'
import { affordabilityStart } from '../play/affordability.mts'
import { P } from '../../playtests/h.mts'

function run(orders:string[][],count:number,freight=false){
  let g=startGame(42,seasonStart)
  for(let m=1;m<=count;m++){
    g.publicPay=freight?80:50
    const before=g.opening.balances['town-A']
    g=closeMonth(g,orders[m-1]??(freight&&m>=7?['dispatch']:[]),freight&&m>=3?6:9)
    const h=g.history.at(-1)!
    assert.equal(h.cash,before+h.net-h.projects+h.other)
    assert.equal(g.finished,m===10)
  }
  return g
}
test('both employment paths can win, with household stability in two distinct months',()=>{
  const local=run(P.shop.orders,10,true)
  assert.ok(standing(local))
  assert.equal(seasonProgress(local).local,3)
  const regional=run(P.regional.orders,10)
  assert.ok(standing(regional))
  assert.equal(seasonProgress(regional).regional,3)
  for(const row of regional.history.slice(-2))row.economy!.standards!.stable=0
  assert.equal(standing(regional),0)
  assert.equal(seasonProgress(regional).regional,1)
})
test('regional orders require a shop, charge freight once and pay only filled shifts',()=>{
  const before=run(P.shop.orders,5)
  assert.throws(()=>draft(before,['dispatch']))
  assert.throws(()=>draft(run(P.idle.orders,6),['dispatch']))
  const g=run(P.shop.orders,6)
  const plan=draft(g,['dispatch'])
  assert.equal(plan.cost,12500)
  const after=closeMonth(g,['dispatch'],9)
  const h=after.history.at(-1)!
  assert.equal(h.delivered,6)
  assert.equal(g.opening.balances.buyer-after.opening.balances.buyer,h.delivered*22500)
  assert.equal(h.projects,12500)
  assert.deepEqual(closeMonth(g,['dispatch'],9),after)
  assert.equal(seasonProgress(after).rounds.length,0)
})
test('month eight Northgate challenge settles in month ten and old saves still finish at six',()=>{
  const base=[P.idle.orders[0],[],['connect','ramp-west'],[],[],[],[]]
  const g=run([...base,['challenge-C']],10)
  assert.match(g.history.at(-1)!.news.join(' '),/Northgate · failed.*received \$2,400/)
  assert.ok(!options(run(base,8)).some(o=>o.id==='challenge-C'))
  let old=startGame(42,affordabilityStart)
  for(const orders of [...P.shop.orders,[],[]])old=closeMonth(old,orders,9)
  assert.equal(old.finished,true)
  assert.equal(old.history.length,6)
})
