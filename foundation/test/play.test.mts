import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { activityNow, closeMonth, draft, startGame } from '../play/game.mts'

const access=['connect','ramp-west']
function run(seed:number,orders:string[][]){
  let g=startGame(seed)
  for(let m=1;m<=6;m++){
    const prior=g.opening.balances['town-A']
    g=closeMonth(g,orders[m-1]??[],m===6?12:6)
    const row=g.history.at(-1)!
    assert.equal(row.cash,prior+row.net-row.projects+row.other)
    assert.equal(g.opening.households!.reduce((n,h)=>n+h.size,0),120)
    activityNow(g)
  }
  assert.ok(g.finished)
  return g
}

test('a six-month opening supports market-first and housing-first plans on the same seed',()=>{
  const a=run(42,[['guarantee',...access],['infill','street','park']])
  const b=run(42,[['infill','street','park'],['coop',...access]])
  for(const g of [a,b]){
    assert.ok(g.history[5].net>0)
    assert.ok(g.history[5].residents>=36)
  }
  assert.equal(a.towns[0].tenant,'Grocer')
  assert.equal(b.towns[0].tenant,'Co-op')
  assert.deepEqual(a,run(42,[['guarantee',...access],['infill','street','park']]))
})

test('a finished idle duplex can be repaired and reach both goals',()=>{
  const g=run(18,[['duplex','guarantee'],access,[],['street']])
  assert.ok(g.history[2].news.some(n=>n.includes('idle')))
  assert.equal(g.history[3].projects,70000)
  assert.ok(g.history[5].residents>=36&&g.history[5].net>0)
})

test('a draft can be undone, sites are reserved once, taxes and upkeep follow completion',()=>{
  const g=startGame(42)
  assert.equal(draft(g,['duplex']).reserved.vacantLots,57)
  assert.equal(draft(g,[]).reserved.vacantLots,69)
  assert.throws(()=>draft(g,['park','duplex']),/overlap/)
  const m1=closeMonth(g,['duplex'],9)
  assert.equal(m1.history[0].projects,180000)
  assert.throws(()=>draft(m1,['infill']),/unavailable/)
  const m2=closeMonth(JSON.parse(JSON.stringify(m1)),[],9)
  assert.equal(m2.history[1].operations,107500)
  assert.equal(draft(m2,[]).live.homes,9)
  const m3=closeMonth(m2,[],9)
  assert.equal(m3.history[2].operations,127500)
  assert.equal(m3.history[2].projects,0)
  assert.equal(draft(m3,['street']).live.homes,17)
  assert.equal(draft(m3,[]).live.homes,9)
})

test('no regional travel before ramp completion and no charge for an unaffordable challenge',()=>{
  const g=closeMonth(startGame(42),access,9)
  assert.equal(g.history[0].visits,0)
  assert.equal(g.opening.seats[0].neighborhood!.ramp,undefined)
  assert.equal(draft(g,[]).live.regionalAccess,true)
  const c=closeMonth(g,['challenge-C'],9)
  assert.equal(c.opening.balances['regional-challenge-escrow'],600000)
  assert.equal(c.opening.challenges![0].end,4)
  const tight=closeMonth(startGame(42),[...access,'duplex'],9)
  assert.throws(()=>draft(tight,['challenge-C']),/cash/)
  assert.equal(tight.opening.balances['regional-challenge-escrow'],0)
})

test('offline build has one executable script and no required remote resources',()=>{
  const page=readFileSync(new URL('../../Play.html',import.meta.url),'utf8')
  assert.ok(!page.includes('/* GAME */'))
  assert.doesNotMatch(page,/<(?:link|script|img) [^>]*(?:src|href)=["']https?:/)
  const scripts=page.match(/<script>[\s\S]*?<\/script>/g)!
  assert.equal(scripts.length,1)
  assert.doesNotThrow(()=>new Function(scripts[0].slice(8,-9)))
})
