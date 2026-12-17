import test from 'node:test'
import assert from 'node:assert/strict'
import { startGame,closeMonth,draft,monthlyEstimate,previewJobs } from '../play/game.mts'
import { parkStart } from '../play/founding.mts'

const build=['infill@36:0','street@15,27,39,51,63,75,87']
const plan=[build,['market@88:2'],['duplex@72:3','connect','ramp-west'],['services@4:3','coop'],[],[]]
function play(seed=42,pay=50){
  let g=startGame(seed,parkStart,undefined,true)
  const total=()=>Object.values(g.opening.balances).reduce((a,b)=>a+b,0)
  const funds=total()
  for(const [i,orders] of plan.entries()){
    if(i===5)g.publicPay=pay
    const before=g.opening.balances['town-A']
    g=closeMonth(g,orders,i<2?9:12)
    assert.equal(total(),funds)
    const h=g.history.at(-1)!,jobs=h.jobs!
    assert.equal(h.cash,before+h.net+h.other-h.projects)
    assert.equal(h.tax,jobs.withheld)
    assert.equal(jobs.earned,jobs.slots.reduce((n,s)=>n+s.filled*s.pay*100,0))
    assert.equal(jobs.local+jobs.outside+jobs.unemployed,jobs.workers)
    assert.equal(h.developed,(g.history[i-1]?.developed??9)+h.added)
    if(!h.departures)assert.equal(h.openingResidents+h.arrivals.reduce((n,a)=>n+a.size,0),h.residents)
  }
  return g
}

test('construction creates temporary jobs and an empty storefront has no permanent staff',()=>{
  let g=closeMonth(startGame(42,parkStart,undefined,true),build,9)
  const first=g.history[0]
  assert.equal(first.jobs!.workers,0)
  assert.equal(first.arrivals.length,3)
  assert.equal(first.added,16)
  assert.equal(first.tax,0)
  const market=['market@88:2']
  const estimate=monthlyEstimate(g,draft(g,market),9)
  g=closeMonth(g,market,9)
  assert.equal(g.history[1].tax,estimate.tax)
  assert.equal(g.history[1].jobs!.local,4)
  const after=previewJobs(g,draft(g,[]),9)
  assert.deepEqual(after.slots.map(s=>s.sector),['park'])
  assert.equal(after.local,1)
  assert.equal(after.outside,0)
  assert.equal(after.unemployed,5)
  assert.equal(after.withheld,450)
})

test('higher public pay retains workers and the premium reduces the surplus',()=>{
  const base=play(),raised=play(42,65)
  assert.deepEqual(raised,play(42,65))
  assert.equal(base.history[2].jobs!.outside,0)
  assert.ok(base.history[3].jobs!.outside>0)
  assert.equal(base.history[4].jobs!.slots.some(s=>s.sector==='construction'),true)
  const low=base.history[5],high=raised.history[5]
  assert.equal(low.jobs!.slots.some(s=>s.sector==='construction'),false)
  assert.equal(high.jobs!.local-low.jobs!.local,2)
  assert.equal(high.jobs!.outside-low.jobs!.outside,-2)
  assert.equal(high.operations-low.operations,1500)
  assert.ok(high.jobs!.slots.some(s=>s.sector==='shop'&&s.filled>0))
  assert.ok(high.residents>=28&&high.net>0&&high.net<low.net)
})

test('earlier saves replay the original job rules',()=>{
  const old=closeMonth(closeMonth(startGame(42,parkStart),build,9),[],9)
  assert.equal(old.history[1].jobs,undefined)
  assert.equal(old.history[1].tax,21600)
})

test('a town can cut public pay to cover the next month before submitting',()=>{
  let g=startGame(1,parkStart,undefined,true)
  g.publicPay=80
  for(const [i,orders] of plan.slice(0,5).entries())g=closeMonth(g,orders,i<2?9:12)
  assert.equal(g.finished,false)
  assert.ok(draft(g,[]).free<0)
  assert.throws(()=>closeMonth(g,[],12),/Lower public pay/)
  g.publicPay=50
  assert.ok(draft(g,[]).free>=0)
  assert.equal(closeMonth(g,[],12).history.length,6)
})
