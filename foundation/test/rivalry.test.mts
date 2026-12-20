import test from 'node:test'
import assert from 'node:assert/strict'
import {startGame,draft,options,closeMonth,standing} from '../play/game.mts'
import {takeoverTrial} from '../play/rivalry.mts'
import {eventStart} from '../play/events.mts'

function trial(defense=false,count=8){
 const s=takeoverTrial(defense)
 let g=startGame(s.seed,eventStart,undefined,true)
 for(const p of s.plays.slice(0,count))g=closeMonth(g,p.orders,p.tax)
 return g
}
const money=(g:ReturnType<typeof trial>)=>Object.values(g.opening.balances).reduce((s,n)=>s+n,0)
test('two-way hiring requires access, an employer and one campaign at a time',()=>{
 assert.throws(()=>draft(trial(false,2),['hire-3']))
 const start=trial(false,4)
 assert.throws(()=>draft(start,['hire-1','hire-3']))
 assert.throws(()=>draft(start,['hire-2']))
 const town=closeMonth(start,['hire-3'],9)
 assert.equal(money(start),money(town))
 assert.throws(()=>draft(town,['hire-1']))
 const row=town.history.at(-1)!.competition!.find(r=>r.origin==='Fairview')!
 assert.ok(row.hires!>0&&row.hires!<=12)
 assert.equal(row.work,row.minutes!/row.totalMinutes!)
 assert.throws(()=>draft(town,['bid-3']))
})
test('a bid reserves cash, survives replay, pays the target once and earns tax revenue',()=>{
 const g=trial(),funds=money(g)
 const plan=draft(g,['bid-3'])
 assert.equal(plan.reserve,118000)
 assert.equal(draft(g,[]).free-plan.free,plan.reserve)
 const notice=closeMonth(g,['bid-3'],9)
 assert.equal(notice.rivalry!.notice!.target,3)
 assert.equal(draft(notice,[]).held,plan.reserve)
 assert.throws(()=>draft(notice,['bid-3']))
 const acquired=closeMonth(notice,[],9)
 assert.deepEqual(acquired,closeMonth(structuredClone(notice),[],9))
 assert.equal(acquired.rivalry!.borough!.paid,118000)
 assert.equal(draft(acquired,[]).held,0)
 assert.equal(money(acquired),funds)
 assert.throws(()=>draft(acquired,['rate-6','rate-12']))
 let next=closeMonth(acquired,['hire-3','rate-6'],9)
 assert.equal(next.towns[3].tax,6)
 assert.ok(next.history.at(-1)!.boroughIncome!>0)
 assert.equal(next.opening.balances['town-A'],next.history.at(-1)!.cash)
 while(!next.finished)next=closeMonth(next,next.opening.turn>=14?['dispatch']:[],9)
 assert.equal(next.rivalry!.borough!.owner,0)
 assert.ok(standing(next)>0)
 assert.equal(money(next),funds)
})
test('a defender can break pressure, remain in play under control or buy independence',()=>{
 const g=trial(true)
 assert.equal(g.rivalry!.notice!.target,0)
 const defended=closeMonth(g,['stayLocal'],9)
 assert.ok(!defended.rivalry!.borough&&!defended.rivalry!.notice)
 assert.equal(money(defended),money(g))
 const lost=closeMonth(g,[],9)
 assert.equal(lost.rivalry!.borough!.owner,1)
 const managed=closeMonth(lost,[],12)
 assert.equal(managed.towns[0].tax,9)
 assert.ok(managed.history.at(-1)!.boroughIncome!<0)
 const back=closeMonth(lost,['buyback'],9)
 assert.ok(!back.rivalry!.borough&&!back.rivalry!.notice)
 assert.equal(money(back),money(g))
 assert.ok(!closeMonth(back,[],9).rivalry!.notice)
})
test('three weak months restore independence without a buyback',()=>{
 let g=closeMonth(closeMonth(trial(),['bid-3'],9),[],9)
 for(let i=1;i<=2;i++){
  g=closeMonth(g,[],9)
  assert.equal(g.rivalry!.borough!.weak,i)
 }
 g=closeMonth(g,[],9)
 assert.equal(g.rivalry!.borough,undefined)
 assert.equal(g.history.at(-1)!.boroughIncome,0)
})
test('a road project remains visible with the next start month while work is underway',()=>{
 const g=closeMonth(startGame(42,eventStart),takeoverTrial().plays[0].orders,9)
 assert.ok(!options(g).some(o=>o.id==='street'))
 assert.match(options(g,0,[],true).find(o=>o.id==='street')!.locked!,/Month 3/)
 assert.ok(options(closeMonth(g,[],9)).some(o=>o.id==='street'&&o.name==='Regular road'))
})
