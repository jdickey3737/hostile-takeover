const test=require('node:test'),assert=require('node:assert/strict'),C=require('./engine')
const at=(k,x,y)=>({k,site:x+y*C.side})
const next=(g,orders=[])=>C.resolve(g,{turn:g.turn,tax:9,orders})
const opening=[
 [at(6,3,7),at(7,4,7),at(5,5,7)],
 [at(6,5,8),at(7,5,9),at(0,3,9)],
 [at(6,4,9),at(11,3,8),{k:12}]
]
test('each protected allotment starts with only a town hall',()=>{
 const g=C.newGame()
 for(let id=0;id<4;id++){
  assert.equal(C.fill(g,id),1)
  assert.equal(C.choices(g,id,6).length,8)
  assert.ok(C.choices(g,id,6).every(q=>q.home===id))
 }
 assert.throws(()=>next(g,[at(6,3,7),at(5,3,7)]),/square/)
 assert.throws(()=>next(g,[at(6,4,8)]),/built/)
 assert.throws(()=>next(g,[at(6,7,7)]),/Reserved/)
 assert.equal(C.fill(next(g,[{k:10},{k:12}]),0),1)
})
test('the last home lot must settle before outside orders, including chains',()=>{
 let g=next(next(C.newGame(),opening[0]),opening[1])
 assert.equal(C.fill(g,0),7)
 assert.throws(()=>next(g,[...opening[2].slice(0,2),at(6,4,10)]),/starting/)
 g=next(g,opening[2])
 assert.equal(C.fill(g,0),9)
 assert.throws(()=>next(g,[at(6,2,10)]),/edge/)
 assert.throws(()=>next(g,[at(6,4,10),at(6,4,11)]),/edge/)
 const n=next(g,[at(6,4,10)])
 assert.equal(n.sites[134].owner,0)
 assert.equal(n.towns[0].report.ledger[0][1],-4100)
})
test('all ten stages are reachable and the match ends after 20 closes',()=>{
 const plans=[...opening,[at(7,4,10)],[at(5,3,10)],[at(6,5,10)],[at(7,2,10)],[],[at(5,2,9)],[],[at(7,2,8)],[],[at(7,2,7)]]
 let g=C.newGame(),levels=new Set([0])
 while(g.turn<=20){
  g=next(g,plans[g.turn-1])
  levels.add(g.towns[0].stage)
  if(g.turn===5)assert.equal(g.towns[0].streak,1)
  if(g.turn===16)assert.equal(g.towns[0].stage,9)
 }
 assert.equal(levels.size,10)
 assert.equal(C.land(g.towns[0]),0)
 assert.equal(C.actions(g.towns[0]),4)
 assert.throws(()=>next(g))
})
test('specialties are alternative paths and do not bypass basics',()=>{
 const g=C.newGame(),t=g.towns[0]
 t.build=[0,5];t.pop=210
 assert.equal(C.progress(g,0).qualifies,false)
 t.delivered=10;assert.ok(C.progress(g,0).qualifies)
 t.delivered=0;t.history=[20];assert.ok(C.progress(g,0).qualifies)
 t.cash=0;assert.equal(C.progress(g,0).qualifies,false)
})
test('100 seeded matches enforce expansion, ledger and replay for all seats',()=>{
 for(let seed=1;seed<=25;seed++)for(let seat=0;seat<4;seat++){
  let g=C.newGame(seed,seat)
  for(let i=0;i<20;i++){
   const begin=g;g=next(g)
   if(i===8)assert.deepEqual(g,next(JSON.parse(JSON.stringify(begin))))
   for(const q of g.sites)if(q.home<0&&q.open===i+1)assert.equal(C.lock(begin,q.owner,begin.sites[q.i]),'')
   for(const t of g.towns){
    assert.equal(t.cash,t.report.ledger.reduce((s,x)=>s+x[1],t.report.before))
    assert.equal(t.build.length+1,g.sites.filter(q=>q.owner===t.id&&q.k!==null).length)
    assert.ok(t.pop<=C.housing(t)&&t.pop>=0&&t.cash>=0)
    assert.ok(C.score(t).total>=0&&C.score(t).total<=100)
   }
  }
 }
})
test('influence follows actual away trips, excludes locals and expires',()=>{
 let g=C.newGame()
 const row=()=>g.towns.map(()=>({visits:0,sales:0}))
 for(const t of g.towns)t.reach=[row()]
 assert.equal(C.influence(g,0,1).share,null)
 g.towns[0].reach[0][1]={visits:30,sales:0}
 g.towns[1].reach[0][1].visits=80
 g.towns[2].reach[0][1].visits=10
 assert.deepEqual(C.influence(g,0,1),{visits:30,spending:0,outbound:40,share:75})
 g=next(next(next(g)))
 assert.equal(g.towns[0].reach.length,3)
 assert.equal(C.influence(g,0,1).visits,g.towns[0].reach.reduce((a,r)=>a+r[1].visits,0))
})
