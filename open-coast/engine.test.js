const test = require('node:test')
const assert = require('node:assert/strict')
const C = require('./engine')
const next=(g,orders=[],extra={})=>C.resolve(g,{turn:g.turn,orders,tax:9,...extra})
const dock={k:0,site:1},buyer={k:12}
test('dock upkeep is real even without a tenant, buyer changes decision',()=>{
 const start=C.newGame(),empty=next(start,[dock])
 assert.equal(start.sites[1].owner,-1)
 assert.equal(empty.towns[0].cash,23920)
 assert.deepEqual(empty.towns[0].firms,[])
 assert.deepEqual(next(empty).towns[0].firms,[])
 const signed=next(empty,[buyer])
 assert.deepEqual(signed.towns[0].firms,[0])
 assert.equal(signed.towns[0].due,0)
 const first=next(signed)
 assert.equal(C.score(first.towns[0]).b,0)
 assert.equal(C.score(next(first).towns[0]).b,100)
 assert.equal(C.renew[0],7)
})
test('private orders lock once, cannot overspend or duplicate work',()=>{
 const g=C.newGame()
 assert.throws(()=>next(g,[dock,dock]))
 assert.throws(()=>next(g,[dock,buyer,{k:6},{k:7}]))
 assert.throws(()=>C.resolve(next(g),{turn:1,orders:[],tax:9}))
 g.towns[0].cash=100
 assert.throws(()=>next(g,[dock]))
})
test('a contested site goes to one town, losing bid is released',()=>{
 const g=C.newGame()
 const win=next(g,[{k:0,site:2,premium:1000}])
 assert.equal(win.sites[2].owner,0)
 assert.equal(win.towns[1].cash,30000-2700+3600-2010+16)
 assert.equal(win.towns[1].build.includes(0),false)
 assert.ok(win.towns[1].report.news.some(n=>n.includes('Bid released')))
})
test('level 2 director escalates a booked gym, level 3 can act',()=>{
 const g=next(next(C.newGame()))
 const gym=x=>x.towns[0].report.ledger.some(([n])=>n==='Cooling gym')
 assert.equal(gym(next(g,[],{level:2})),false)
 assert.equal(gym(next(g,[],{level:3})),true)
 assert.equal(gym(next(g,[],{level:3,veto:true})),false)
})
test('all seats across 25 seeds close once, balance and replay exactly',()=>{
 for(let seed=1;seed<=25;seed++)for(let seat=0;seat<4;seat++){
  let g=C.newGame(seed,seat)
  for(let i=0;i<20;i++){
   const begin=g;g=next(g)
   if(i===8)assert.deepEqual(g,next(JSON.parse(JSON.stringify(begin))))
   let seen=new Set()
   for(const t of g.towns){
    const rep=t.report
    assert.equal(t.cash,rep.ledger.reduce((s,x)=>s+x[1],rep.before))
    assert.ok(t.pop<=C.housing(t)&&t.pop>=0&&t.cash>=0)
    assert.ok(C.score(t).total>=0&&C.score(t).total<=100)
    for(const k of t.firms){assert.ok(!seen.has(k));seen.add(k)}
   }
   for(const s of g.sites)assert.ok(s.stock>=0&&s.stock<=100)
  }
  assert.equal(g.logs.length,20)
  assert.throws(()=>next(g))
 }
})
