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
 assert.equal(early.towns[0].report.ledger[0][1],-C.cost[6]-C.land(g.towns[0])-3000)
 g=next(g)
 assert.equal(g.towns[0].ready,1)
 const poor=structuredClone(g)
 poor.towns[0].cash=100
 assert.equal(C.resolve(poor,{turn:10,tax:0,orders:[]}).towns[0].ready,0)
 g=next(g)
 assert.equal(C.rush(g.towns[0]),0)
 assert.equal(C.order(g,0,outside).fee,C.cost[6]+C.land(g.towns[0]))
 const strained=structuredClone(g)
 strained.towns[0].pop=1000
 strained.towns[0].build.push(...Array(20).fill(6))
 assert.equal(next(strained).towns[0].ready,0)
})
test('a self-financed neighborhood can qualify, expand and reach all ten stages',()=>{
 const queue=[
   at(11,5,26),at(22,5,25),at(5,4,25),
   at(11,7,26),at(18,6,25),at(7,5,24),
   at(19,7,27),at(0,5,27),{k:12},
   at(5,6,27),at(21,7,25),at(7,7,24),
   at(17,8,26),at(5,8,25),at(6,5,28),
   at(17,4,26),at(17,4,27),at(17,8,27),
   at(7,4,28),at(7,4,24),at(7,6,28),
   at(11,6,24),at(20,8,28),at(7,8,24),at(11,7,28)
 ]
 let g=C.newGame(),levels=new Set([0])
 while(g.turn<=20){
   let orders=[7,11,15].includes(g.turn)?[{k:12}]:[]
   while(queue.length&&orders.length<C.actions(g.towns[0])){
     if(C.order(g,0,queue[0]).fee+C.plan(g,0,orders).reduce((n,o)=>n+o.fee,0)+1000>g.towns[0].cash)break
     orders.push(queue.shift())
   }
   if(g.turn===19){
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
test('connected services are cumulative and each threshold is inclusive',()=>{
 const g=C.newGame(),base=g.towns[0].net
 assert.deepEqual(C.requirements(base,200).map(s=>s.required),[0,0,0,0])
 for(const s of base.limits){
   assert.equal(C.requirements(base,s.base).find(v=>v.k===s.k).missing,0)
   assert.equal(C.requirements(base,s.base+1).find(v=>v.k===s.k).missing,1)
 }
 const n=C.network(g,0,[at(11,5,26),at(5,5,25),at(5,4,26),at(22,6,25),at(19,4,24)])
 assert.equal(n.growth,220)
 assert.deepEqual(C.requirements(n,341).map(s=>s.missing),[2,2,2,1])
 assert.equal(n.offline[0].k,19)
 const open=C.network(g,0,[at(11,5,26),at(5,5,25),at(5,4,26),at(22,6,25),at(18,5,27)])
 assert.equal(open.growth,240)
})
test('housing zoning, affordability and occupied single-home tax',()=>{
 let g=C.newGame()
 assert.match(C.order(g,0,at(22,4,24)).error,/business/)
 assert.match(C.order(g,0,at(23,6,25)).error,/City/)
 assert.equal(C.network(g,0,[at(21,6,25)]).affordability,5)
 assert.equal(C.network(g,0,[at(6,4,24)]).singleHomes,0)
 g=next(g,[at(6,6,25),at(5,7,26),at(17,5,26)])
 const t=g.towns[0],ledger=Object.fromEntries(t.report.ledger)
 assert.equal(ledger['Single-home property tax'],0)
 assert.equal(ledger['Other property taxes'],85)
 t.pop=t.net.homes
 assert.equal(C.propertyTax(t).income,270)
 assert.equal(Object.fromEntries(next(g).towns[0].report.ledger)['Single-home property tax'],270)
 t.stage=3
 assert.match(C.order(g,0,at(23,6,27)).error,/transit/)
 g=next(g,[at(11,5,27)])
 assert.equal(C.order(g,0,at(23,6,27)).error,undefined)
})
test('equal routes split traffic, gaps break streets and a station bypasses congestion',()=>{
 const g=C.newGame(),t=g.towns[0],street=at(17,5,26),home=at(22,5,25)
 const flow=orders=>C.traffic(g,t,C.network(g,0,orders),0,256)
 assert.equal(flow([home,street]).peak,1.4)
 assert.deepEqual(flow([home,street,at(17,6,25)]).links.map(e=>e.trips),[28,28])
 assert.equal(flow([home,street,at(11,5,24)]).links.find(e=>e.k===17).trips,0)
 const tail=[at(17,4,26),at(7,4,25)]
 assert.equal(C.network(g,0,tail).offline.length,2)
 assert.deepEqual(flow([...tail,street]).links.map(e=>e.trips),[0,0])
 assert.deepEqual(C.traffic(g,t,C.network(g,0,[...tail,street]),60).links.map(e=>e.trips),[60,60])
})
test('each housing type has a fixed maximum across all ten stages',()=>{
 const g=C.newGame()
 for(let stage=0;stage<10;stage++){
   const t=g.towns[0];t.stage=stage
   for(const [k,units,perUnit] of [[6,3,4],[21,8,3],[22,28,2],[23,42,2]]){
     assert.equal(C.homesByType[k].units,units)
     assert.equal(C.homesByType[k].perUnit,perUnit)
     assert.equal(C.network(g,0,[at(k,6,25),at(11,5,25)]).homes,200+units*perUnit)
     assert.equal(C.maintenance(t,k),C.upkeep[k]-(stage?20:0))
   }
 }
})
test('fledgling starts house all residents on the map and balance the opening budget',()=>{
 for(let seat=0;seat<4;seat++){
   let g=C.newGame(173,seat,true)
   for(const t of g.towns){
     assert.equal(C.fill(g,t.id),6)
     assert.equal(C.choices(g,t.id,6).length,19)
     assert.equal(C.choices(g,t.id,17).length,35)
     assert.deepEqual([t.pop,t.net.homes,t.net.civic,t.net.mobility],[30,36,45,40])
     assert.equal(t.net.offline.length,0)
     assert.equal(C.propertyTax(t).income,720)
     assert.equal(C.progress(g,t.id).goal.pop,36)
   }
   for(let i=0;i<6;i++){
     g=next(g)
     for(const t of g.towns){
       assert.ok(t.pop<=t.net.growth)
       assert.ok(t.cash>0)
       assert.equal(t.cash,t.report.ledger.reduce((s,x)=>s+x[1],t.report.before))
     }
   }
 }
})
test('streets connect adjacent lots without taking land, including queued chains',()=>{
 const g=C.newGame(173,0,true)
 const a=at(21,7,25),b=at(6,8,25)
 const first={k:17,site:C.edges(g.sites[a.site])[2]},second={k:17,site:C.edges(g.sites[a.site])[0]}
 const middle={k:17,site:C.edges(g.sites[a.site])[3]}
 assert.equal(C.network(g,0,[a]).homes,36)
 assert.equal(C.network(g,0,[b,second]).homes,36)
 assert.equal(C.network(g,0,[b,second,middle,first]).homes,48)
 assert.throws(()=>next(g,[first,first]),/square/)
 assert.throws(()=>next(g,[at(17,7,25)]),/edge/)
 const planned=C.network(g,0,[first,a])
 const after=next(g,[a,first])
 assert.equal(C.fill(after,0),7)
 assert.equal(after.towns[0].net.homes,60)
 assert.equal(after.towns[0].net.mobility,80)
 assert.equal(after.towns[0].net.homes,planned.homes)
 assert.throws(()=>next(after,[first]),/already/)
 assert.equal(after.towns[0].report.ledger.find(([k])=>k==='Public services & upkeep')[1],-1275)
})
test('a condo occupies two lots and conflicts with streets and other orders on either lot',()=>{
 let g=next(C.newGame(173,0,true),[at(11,7,27)])
 g.towns[0].stage=3
 const a=at(23,7,25),b=at(6,8,25),road={k:17,site:C.edges(g.sites[a.site])[0]}
 a.second=b.site
 assert.throws(()=>next(g,[a,b]),/square/)
 assert.throws(()=>next(g,[road,a]),/span/)
 assert.throws(()=>next(g,[{...a,second:at(6,8,24).site}]),/adjoining/)
 assert.throws(()=>next(next(g,[road]),[a]),/adjoining/)
 const result=next(g,[a]),t=result.towns[0]
 assert.equal(result.sites[b.site].anchor,a.site)
 assert.equal(C.fill(result,0),9)
 assert.equal(t.net.homes,120)
 assert.equal(t.build.filter(k=>k===23).length,1)
 assert.equal(t.report.ledger.filter(([label])=>label===C.works[23]).length,1)
 assert.throws(()=>next(result,[road]),/spans/)
})
test('eight budgets occupy eight homes, with 30 residents and one vacancy',()=>{
 const g=C.newGame(173,0,true),t=g.towns[0],s=C.households.census(t)
 assert.deepEqual([s.local,s.away,s.seeking],[5,9,2])
 assert.equal(t.households.length,8)
 assert.equal(C.households.vacancies(g,t,C.homesByType).length,1)
 assert.equal(C.propertyTax(t).occupied,8)
 const a=next(g),b=C.resolve(g,{turn:1,orders:[],tax:0})
 assert.equal(Object.fromEntries(b.towns[0].report.ledger)['Resident taxes'],0)
 assert.ok(a.towns[0].report.economy.tax>0)
 assert.equal(a.towns[0].households.length,9)
 assert.equal(a.towns[0].report.economy.region,30*48)
 assert.equal(g.towns[0].households.length,8)
})
test('a working market captures purchases from rivals and a cooling gym offers free visits',()=>{
 let g=C.newGame(173,0,true)
 g.towns[0].firms=[0]
 g=next(g)
 const e=g.towns[0].report.economy
 assert.ok(e.local>0&&e.inbound>0)
 assert.equal(e.inbound,g.towns.slice(1).reduce((n,t)=>n+t.report.economy.byTown[0],0))
 g=next(g)
 const hot=next(g,[{k:8}])
 // Residents can all prefer a rival's gym even though the city paid for its own.
 assert.equal(hot.towns[0].report.trips.filter(v=>v.cooling).length,0)
 assert.ok(hot.towns[0].report.ledger.some(([k,v])=>k===C.works[8]&&v===-C.cost[8]))
 const visits=hot.towns.flatMap(t=>t.report.trips).filter(v=>v.cooling)
 assert.ok(visits.length&&visits.every(v=>v.spend===0))
 const other=C.newGame(1,0,true)
 other.towns[0].firms=[0]
 assert.ok(next(next(next(other)),[{k:8}]).towns[0].report.trips.some(v=>v.cooling&&v.spend===0))
 assert.equal(hot.towns[0].households.find(h=>h.id===0).last.utilities,131)
})
test('household migration, cash flows and dwelling assignments reconcile across whole matches',()=>{
 let moves=0
 for(let seat=0;seat<4;seat++){
   let g=C.newGame(17+seat,seat,true)
   for(let round=1;round<=20;round++){
     const before=g
     g=next(g)
     if(round===6)assert.deepEqual(g,next(JSON.parse(JSON.stringify(before))))
     const ids=new Set(),units=new Set()
     let away=0,inbound=0
     for(const t of g.towns){
       const e=t.report.economy,ledger=Object.fromEntries(t.report.ledger)
       away+=e.rivals;inbound+=e.inbound
       assert.equal(ledger['Resident taxes'],e.tax)
       assert.equal(ledger['Local & visitor sales tax']||0,Math.floor((e.local+e.inbound)*.08))
       assert.equal(t.pop,t.households.reduce((n,h)=>n+h.members.length,0))
       assert.ok(t.pop<=t.net.growth)
       assert.equal(t.visits,C.tripCount(t.report.trips))
       assert.equal(t.report.trips.reduce((n,v)=>n+v.spend,0),e.local+e.inbound)
       for(const h of t.households){
         assert.ok(!ids.has(h.id)&&!units.has(h.home.key))
         ids.add(h.id);units.add(h.home.key)
         assert.ok(h.members.length<=h.home.size)
         assert.equal(g.sites[h.home.site].owner,t.id)
         const b=h.last
         if(!b)continue
         if(b.moving)moves++
         assert.equal(b.opening+b.income-b.tax-b.rent-b.utilities-b.travel-(b.moving||0)-b.purchases.reduce((n,p)=>n+p.cost,0),h.savings)
         assert.equal(b.closing,h.savings)
       }
     }
     assert.equal(ids.size,g.nextFamily)
     assert.equal(away,inbound)
   }
 }
 assert.ok(moves>0)
})
