const test=require('node:test'),assert=require('node:assert/strict'),C=require('./engine')
const at=(k,x,y)=>({k,site:x+y*C.side})
const next=(g,orders=[])=>C.resolve(g,{turn:g.turn,tax:9,orders})
test('four protected 5×5 neighborhoods with exactly 15 empty rows and columns',()=>{
 const g=C.newGame()
 assert.equal(C.side,33)
 assert.equal(new Set(g.sites.map(q=>q.name)).size,33*33)
 for(let id=0;id<4;id++){
   const lots=g.sites.filter(q=>q.home===id)
   assert.equal(lots.length,25)
   assert.equal(new Set(lots.map(q=>q.x)).size,5)
   assert.equal(new Set(lots.map(q=>q.y)).size,5)
   assert.equal(C.fill(g,id),1)
   assert.equal(C.choices(g,id,6).length,24)
   for(const q of g.sites.filter(q=>q.owner>=0&&q.owner!==id))assert.ok(C.lock(g,id,q))
 }
 for(let y of [4,5,6,7,8,24,25,26,27,28]){
   for(let d of ['x','y']){
     const row=g.sites.filter(q=>(d==='x'?q.y:q.x)===y)
     const gap=row.slice(9,24)
     assert.ok(row[8].owner>=0&&row[24].owner>=0)
     assert.equal(gap.length,15)
     assert.ok(gap.every(q=>q.owner===-1&&q.k===null))
   }
 }
 assert.throws(()=>next(g,[at(6,4,24),at(5,4,24)]),/square/)
 assert.throws(()=>next(g,[at(6,6,26)]),/built/)
 assert.throws(()=>next(g,[at(6,24,24)]),/Reserved/)
 assert.equal(C.fill(next(g,[{k:10},{k:12}]),0),1)
})
test('no expansion until close 8, then two complete stable rounds remove the fee',()=>{
 let g=C.newGame()
 const lots=C.choices(g,0,7)
 g.towns[0].cash=100000
 for(let i=0;i<24;i+=3){
   const orders=lots.slice(i,i+3).map((q,j)=>({k:j===0?5:7,site:q.i}))
   assert.throws(()=>next(g,[...orders.slice(0,2),at(6,9,26)]),/starting/)
   g=next(g,orders)
 }
 assert.equal(C.fill(g,0),25)
 assert.equal(g.turn,9)
 assert.equal(g.towns[0].ready,0)
 assert.throws(()=>next(g,[at(6,9,29)]),/edge/)
 assert.throws(()=>next(g,[at(6,9,26),at(6,10,26)]),/edge/)
 const outside=at(6,9,26),early=next(g,[outside])
 assert.equal(early.sites[outside.site].owner,0)
 assert.equal(early.towns[0].report.ledger[0][1],-2600-C.land(g.towns[0])-3000)
 g=next(g)
 assert.equal(g.towns[0].ready,1)
 const poor=structuredClone(g)
 poor.towns[0].cash=100
 assert.equal(C.resolve(poor,{turn:10,tax:0,orders:[]}).towns[0].ready,0)
 g=next(g)
 assert.equal(C.rush(g.towns[0]),0)
 assert.equal(C.order(g,0,outside).fee,2600+C.land(g.towns[0]))
 const strained=structuredClone(g)
 strained.towns[0].pop=1000
 strained.towns[0].build.push(...Array(20).fill(6))
 assert.equal(next(strained).towns[0].ready,0)
})
test('a self-financed neighborhood can qualify, expand and reach all ten stages',()=>{
 const layout=[[6,7,5,6,7],[6,11,0,6,7],[7,6,-1,7,6],[5,7,6,5,7],[7,6,7,7,7]]
 const queue=layout.flatMap((row,y)=>row.map((k,x)=>at(k,x+4,y+24))).filter(a=>a.k>=0)
 queue.splice(8,0,{k:12})
 let g=C.newGame(),levels=new Set([0])
 while(g.turn<=20){
   let orders=[8,12,16].includes(g.turn)?[{k:12}]:[]
   while(queue.length&&orders.length<C.actions(g.towns[0])){
     if(C.order(g,0,queue[0]).fee+C.plan(g,0,orders).reduce((n,o)=>n+o.fee,0)>g.towns[0].cash)break
     orders.push(queue.shift())
   }
   if(g.turn===17){
     assert.equal(C.rush(g.towns[0]),0)
     orders.push(at(5,9,26))
   }
   g=C.resolve(g,{turn:g.turn,orders,tax:g.turn<13?9:8})
   assert.ok(!g.towns[0].report.ledger.some(([k])=>k==='Emergency grant'))
   levels.add(g.towns[0].stage)
 }
 assert.equal(g.sites[26*C.side+9].owner,0)
 assert.equal(levels.size,10)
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
