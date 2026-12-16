/* The engine has no DOM, network, clock or mutable global game state. */
const City = (() => {
  const households=typeof module!=='undefined'?require('./economy'):Economy
  const tripCount=trips=>trips.reduce((n,v)=>n+(v.count??10),0)
  const towns = ['Elm Heights','Eastgate','Northside','West End']
  const colors = ['#08796a','#be4c2e','#665499','#94611c']
  const width=5, gap=15, margin=4, radius=(width-1)/2, size=width**2
  const pitch=width+gap, side=margin*2+width+pitch
  const low=margin+radius, high=low+pitch
  const homes=[[low,high],[high,high],[high,low],[low,low]]
  const firms=['Retail','Manufacturing','Design','Food service','Hospitality']
  const owners = ['Mara Silva','Finn Wells','Nora Bell','Sam Cho','Imani Reed']
  const buyers=['Metro Retail','Vale Builders','Studio Union','City Schools','Rail Tours']
  const homesByType={
    6:{units:3,perUnit:4,cost:1300,upkeep:85,afford:0,description:'$90 property tax per occupied home'},
    21:{units:8,perUnit:3,cost:1800,upkeep:130,afford:5,description:'4 duplexes · Lower rents'},
    22:{units:28,perUnit:2,cost:3000,upkeep:260,afford:1,description:'Urban blocks by the hall or a business'},
    23:{units:42,perUnit:2,cost:5100,upkeep:460,afford:-5,description:'Downtown transit · Higher tax yield'}
  }
  const residential=k=>Object.hasOwn(homesByType,k)
  const homePlaces=k=>homesByType[k].units*homesByType[k].perUnit
  function zoning(g,id,q,k){
    if(k!==22&&k!==23)return ''
    const near=g.sites.filter(v=>v.owner===id&&Math.abs(v.x-q.x)+Math.abs(v.y-q.y)<=2)
    const center=near.some(v=>v.k===-1)
    const business=near.some(v=>v.k!==null&&v.k>=0&&v.k<=4)
    if(k===22&&!center&&!business)return 'Needs town hall or a business building within two blocks'
    if(k===23){
      if(g.towns[id].stage<3)return 'Unlocks at City stage'
      if(!center||!near.some(v=>v.k===11))return 'Needs both town hall and transit within two blocks'
    }
    return ''
  }
  const works=['Market hall','Workshop','Design studios','Shared kitchen','Hotel district','Service center','Single homes','Park','Cooling gym','Water station','Festival','Transit station',null,null,null,null,null,'Street','School','Clinic','Fire station','Duplexes','Apartments','Luxury condos']
  const cost=[3600,3400,3300,3200,3700,3000,1300,1900,1200,550,1200,2800,0,0,0,0,0,700,2200,2400,2600]
  const upkeep=[300,310,280,270,330,250,85,170,0,0,0,260,0,0,0,0,0,70,170,200,190]
  for(const [k,h] of Object.entries(homesByType)){cost[k]=h.cost;upkeep[k]=h.upkeep}
  const events = {
    3:'A heat wave is coming.',5:'Freight trains face delays.',7:'The regional fair opens tomorrow.',
    9:'A power cut hits production.',11:'A heat wave is coming.',13:'A storm is approaching the city.',
    15:'The regional fair opens tomorrow.',17:'A heat wave is coming.',19:'Freight trains face delays.'
  }
  const waves = [3,11,17]
  const clamp = (x,l=0,h=100)=>Math.min(h,Math.max(l,x))
  function rand(seed,...keys){
    let n=seed|0
    for(const k of keys){ n=Math.imul(n^(k+0x91e10da5),0x45d9f3b);n^=n>>>16 }
    n=Math.imul(n^(n>>>16),0x45d9f3b)
    return ((n^(n>>>16))>>>0)/4294967296
  }
  const plots=[6,21,22,23,5,18,19,20,17,11,7,0,1,2,3,4]
  const fixed=k=>plots.includes(k)
  const coordinate=(x,y)=>(x>=26?String.fromCharCode(64+Math.floor(x/26)):'')+String.fromCharCode(65+x%26)+(y+1)
  const neighbors=(g,q)=>[q.i-side,q.i+side,q.i-1,q.i+1].map(i=>g.sites[i]).filter(v=>v&&Math.abs(v.x-q.x)+Math.abs(v.y-q.y)===1)
  function fill(g,id){
    const [x,y]=homes[id]
    let n=0
    for(let v=y-radius;v<=y+radius;v++)
      for(let u=x-radius;u<=x+radius;u++)if(g.sites[v*side+u].k!==null)n++
    return n
  }
  const expanded=(g,id)=>fill(g,id)===size
  function newGame(seed=173,seat=0,fledgling=false){
    const sites=Array.from({length:side**2},(_,i)=>{
      let x=i%side,y=Math.floor(i/side)
      let home=homes.findIndex(([a,b])=>Math.max(Math.abs(x-a),Math.abs(y-b))<=radius)
      let hall=home>=0&&homes[home][0]===x&&homes[home][1]===y
      return {i,x,y,name:coordinate(x,y),home,owner:home,k:hall?-1:null,open:0}
    })
    const g={seed,seat,fledgling,turn:1,sites,logs:[],towns:towns.map((name,id)=>({
      name,id,cash:30000,pop:fledgling?30:200,tax:9,happy:65,build:[],firms:[],contracts:[],decisions:{},visits:0,
      delivered:0,due:0,personTurns:0,wellbeing:0,served:0,need:0,level:1,report:null,stage:0,streak:0,ready:0,history:[],reach:[]
    }))}
    if(fledgling)for(const t of g.towns){
      const [x,y]=homes[t.id]
      const hall=sites[y*side+x]
      t.roads=[...edges(hall),edges(sites[hall.i-1])[3]]
      for(const [dx,dy,k] of [[-1,-1,6],[0,-1,6],[-1,0,6],[1,0,0],[0,1,5]]){
        sites[(y+dy)*side+x+dx].k=k
        t.build.push(k)
      }
    }
    for(const t of g.towns)t.net=network(g,t.id)
    if(fledgling)households.seed(g,homesByType)
    return g
  }
  function lock(g,id,q,full){
    if(!q)return 'Select a square'
    if(q.owner!==-1&&q.owner!==id)return 'Reserved for '+towns[q.owner]
    if(q.k!==null)return 'Already built'
    if(q.home===id)return ''
    if(!(full??expanded(g,id)))return 'Fill your starting squares first'
    if(!neighbors(g,q).some(v=>v.owner===id))return 'Expand along a shared edge'
    return ''
  }
  const held=(g,id,k)=>g.sites.find(q=>q.owner===id&&q.k===k)
  function adjacent(g,q,k){
    return neighbors(g,q).filter(v=>v.owner===q.owner&&v.k===k&&online(g.towns[q.owner],v)).length
  }
  function layout(g,id){
    let green=0,noise=0
    for(let q of g.sites)if(q.owner===id&&q.anchor==null&&residential(q.k)&&online(g.towns[id],q)){
      green+=Number(adjacent(g,q,7)>0)
      noise+=Number(adjacent(g,q,1)>0)
    }
    return {green,noise}
  }
  function parcelEdge(a,b){
    return -1-2*Math.min(a,b)-Number(Math.abs(a-b)===side)
  }
  function extensions(g,id,q,reserved=[]){
    return neighbors(g,q).filter(v=>v.owner===id&&v.k===null&&
      !g.towns[id].roads.includes(parcelEdge(q.i,v.i))&&
      !reserved.some(a=>a.site===v.i||a.second===v.i||a.site===parcelEdge(q.i,v.i)))
  }
  function choices(g,id,k,reserved=[]){
    if(g.fledgling&&k===STREET)return g.sites.filter(q=>q.owner===id)
      .flatMap(q=>edges(q).slice(0,2)).filter(i=>!reserved.some(a=>a.site===i||a.second!=null&&parcelEdge(a.site,a.second)===i)&&!order(g,id,{k,site:i}).error)
      .map(i=>edge(g,i))
    if(!fixed(k))return []
    const full=expanded(g,id)
    return g.sites.filter(q=>!lock(g,id,q,full)&&!reserved.some(a=>a.site===q.i||a.second===q.i)&&(!g.fledgling||k!==23||extensions(g,id,q,reserved).length)&&!order(g,id,{k,site:q.i}).error)
  }
  // A promotion tests the closing city. Expansion checks the opening map instead.
  // Pilot targets represent relative development compressed into 20 rounds.
  const stages=[
    ['Neighborhood',1,200,0,0,0,0,0,0,'Three actions and the local building catalog'],
    ['Ward',3,205,85,62,10,1,20,1,'Save $20 in upkeep per housing square'],
    ['Borough',5,212,90,65,10,1,30,1,'Service centers support 10 more people each'],
    ['City',7,220,90,67,20,1,40,1,'Local buyer guarantees cost $400 instead of $600'],
    ['Metropolis',9,228,92,69,20,2,50,2,'New land costs $1,000 instead of $1,500'],
    ['Regional Hub',10,238,93,70,30,2,60,2,'Freight disruptions no longer delay deliveries'],
    ['Province',11,246,94,71,30,2,70,2,'Operating costs fall by $1 per resident'],
    ['State',12,255,95,72,40,2,80,2,'Four actions per round'],
    ['Nation',14,265,96,73,50,3,100,2,'Employers reach two additional units of demand'],
    ['Federation',16,275,98,75,60,3,120,2,'Expansion fee waived for all future builds']
  ].map(([name,plots,pop,coverage,happy,trade,green,visits,hold,reward])=>
    ({name,plots,pop,coverage,happy,trade,green,visits,hold,reward}))
  const smallStages=stages.map((s,i)=>({...s,pop:[30,36,45,55,65,75,85,95,110,125][i],plots:[6,7,8,9,10,11,12,13,14,16][i]}))
  const stagesFor=g=>g.fledgling?smallStages:stages
  const actions=t=>t.stage>=7?4:3
  const readiness={rounds:2,coverage:95,reserve:4000,premium:3000}
  const coverage=t=>Math.min(100,100*supported(t)/t.pop)
  const stable=t=>coverage(t)>=readiness.coverage&&t.cash>=readiness.reserve
  const rush=t=>t.ready>=readiness.rounds?0:readiness.premium
  const land=t=>t.stage>=9?0:t.stage>=4?1000:1500
  const maintenance=(t,k)=>upkeep[k]-(t.stage>=1&&residential(k)?20:0)
  const operating=t=>(t.roads?t.roads.length-5:0)*upkeep[STREET]+t.pop*(t.stage>=6?8:9)+t.build.reduce((v,k)=>v+maintenance(t,k),0)
  const guarantee=t=>t.stage>=3?400:600
  function progress(g,id){
    const t=g.towns[id],goal=stagesFor(g)[t.stage+1]
    if(!goal)return null
    const basics=[
      ['Occupied squares',1+t.build.length+g.sites.filter(q=>q.owner===id&&q.anchor!=null).length,goal.plots],
      ['Residents',t.pop,goal.pop],
      ['Services %',Math.min(100,100*supported(t)/t.pop),goal.coverage],
      ['Satisfaction',t.happy,goal.happy],
      ['Cash after settlement',t.cash,1]
    ]
    const paths=[
      ['Units delivered',t.delivered,goal.trade],
      ['Housing next to parks',layout(g,id).green,goal.green],
      ['Outside visits in 3 rounds',t.history.reduce((a,b)=>a+b,0),goal.visits]
    ]
    const passes=([,v,n])=>v>=n
    return {basics,paths,goal,qualifies:basics.every(passes)&&paths.some(passes)}
  }
  // Origin-specific influence is an observation, never a claim on the origin.
  function influence(g,id,origin){
    const town=g.towns[id]
    const visits=town.reach.reduce((n,row)=>n+row[origin].visits,0)
    const spending=town.reach.reduce((n,row)=>n+row[origin].sales,0)
    const outbound=g.towns.filter(t=>t.id!==origin).reduce((n,t)=>
      n+t.reach.reduce((a,row)=>a+row[origin].visits,0),0)
    return {visits,spending,outbound,share:outbound?100*visits/outbound:null}
  }
  function promote(g,t){
    t.reach.push(g.towns.map(origin=>{
      const trips=t.report.trips.filter(v=>v.from===origin.id)
      return {visits:tripCount(trips),sales:trips.reduce((sum,v)=>sum+v.spend,0)}
    }))
    if(t.reach.length>3)t.reach.shift()
    t.history.push(tripCount(t.report.trips.filter(v=>v.from!==t.id)))
    if(t.history.length>3)t.history.shift()
    const p=progress(g,t.id)
    if(!p)return
    t.streak=p.qualifies?t.streak+1:0
    if(t.streak>=p.goal.hold){
      t.stage++;t.streak=0;t.cash+=2000;t.report.ledger.push(['Promotion grant',2000]);t.report.after=t.cash
      t.report.news.unshift('Promoted to '+p.goal.name+' · '+p.goal.reward)
    }
  }
  // Town hall represents the founding settlement. New facilities must be
  // on a local street connected to the hall or within a transit catchment.
  const STREET=17,SCHOOL=18,CLINIC=19,FIRE=20
  const repeatable=k=>residential(k)||[5,6,7,11,STREET,SCHOOL,CLINIC,FIRE].includes(k)
  const services=[
    {k:5,label:'Basic services',base:200,places:45},
    {k:SCHOOL,label:'Education',base:220,places:120},
    {k:CLINIC,label:'Healthcare',base:240,places:100},
    {k:FIRE,label:'Fire protection',base:280,places:150}
  ]
  const smallServices=services.map((s,i)=>({...s,base:[0,60,80,120][i]}))
  const placesPer=(t,s)=>s.k===5&&t.stage>=2?55:s.places
  const drives=k=>k===STREET||k===11||k===-1
  // Assign daily trips from each occupied block and attraction to the nearest hub.
  // Process streets farthest first so merged flows share every downstream segment.
  function traffic(g,t,net=t.net,visits=t.visits,pop=t.pop){
    const flow=new Map(net.links.map(e=>[e.i,{...e,trips:0}]))
    function send(to,trips){
      for(const i of to)flow.get(i).trips+=trips/to.length
    }
    const occupied=occupancy(net,pop)
    for(const lot of net.origins){
      send(lot.to,lot.places?lot.places*occupied:lot.venue?visits/net.venues:0)
    }
    for(const e of [...flow.values()].reverse())send(e.to,e.trips)
    const links=[...flow.values()].filter(e=>e.k!==-1).map(e=>{
      const capacity=e.k===11?85:40
      return {i:e.i,name:e.name||g.sites[e.i].name,k:e.k,trips:Math.round(e.trips),capacity,load:e.trips/capacity}
    }).sort((a,b)=>b.load-a.load)
    const city=(pop+visits)/net.mobility,peak=links[0]?.load||0
    return {links,city,peak,load:Math.max(city,peak)}
  }
  // A negative site id identifies a shared edge by its western or northern lot.
  function edges(q){
    return [-1-2*q.i,-2-2*q.i,-1-2*(q.i-1),-2-2*(q.i-side)]
  }
  function edge(g,i){
    if(!Number.isInteger(i)||i>=0)return null
    const vertical=(-i)%2===1,a=g.sites[Math.floor((-i-1)/2)]
    if(!a||vertical&&a.x===side-1)return null
    const b=g.sites[a.i+(vertical?1:side)]
    if(!b)return null
    const start=(a.y+(vertical?0:1))*(side+1)+a.x+(vertical?1:0)
    return {i,a,b,vertical,name:a.name+' / '+b.name,ends:[start,start+(vertical?side+1:1)]}
  }
  function edgeNetwork(g,t,lots,orders){
    const roads=[...t.roads,...orders.filter(a=>a.k===STREET).map(a=>a.site)].map(i=>edge(g,i))
    const hubs=lots.filter(q=>q.k===-1||q.k===11)
    const served=new Set(),routes=new Map(),links=[],dist=new Map()
    function serve(i,via,d){
      served.add(i)
      if(!routes.has(i)||routes.get(i).d>d)routes.set(i,{d,to:[]})
      if(routes.get(i).d===d)routes.get(i).to.push(via)
    }
    for(const hub of hubs){
      links.push({i:hub.i,k:hub.k,to:[]})
      serve(hub.i,hub.i,0)
      if(hub.k===11)for(const q of g.sites)if(q.i!==hub.i&&Math.abs(q.x-hub.x)+Math.abs(q.y-hub.y)<=2)serve(q.i,hub.i,0)
    }
    const touches=(r,v)=>r.ends.some(p=>v.ends.includes(p))
    const bordering=(r,q)=>q.i===r.a.i||q.i===r.b.i
    let layer=roads.filter(r=>hubs.some(q=>bordering(r,q)))
    for(let d=1;layer.length;d++){
      for(const r of layer){
        const to=d===1?hubs.filter(q=>bordering(r,q)).map(q=>q.i):
          roads.filter(v=>dist.get(v.i)===d-1&&touches(r,v)).map(v=>v.i)
        dist.set(r.i,d)
        links.push({i:r.i,k:STREET,to,name:r.name})
        serve(r.a.i,r.i,d);serve(r.b.i,r.i,d)
      }
      layer=roads.filter(r=>!dist.has(r.i)&&layer.some(v=>touches(r,v)))
    }
    const offline=roads.filter(r=>!dist.has(r.i)).map(r=>({i:r.i,k:STREET,name:r.name}))
    return {links,served,offline,routes,added:dist.size-5}
  }
  function network(g,id,orders=[]){
    const t=g.towns[id],built=new Map()
    for(const q of g.sites)if(q.owner===id&&q.k!==null&&q.anchor==null)built.set(q.i,q)
    for(const a of orders)if(fixed(a.k)&&a.site>=0)built.set(a.site,{...g.sites[a.site],owner:id,k:a.k})
    const lots=[...built.values()],front=lots.filter(q=>q.k===-1||q.k===11)
    const connected=new Set(front.map(q=>q.i)),served=new Set(connected)
    const distance=new Map(front.map(q=>[q.i,0])),stations=front.filter(q=>q.k===11)
    const streets=g.fledgling?edgeNetwork(g,t,lots,orders):null
    if(streets)for(const i of streets.served)served.add(i)
    // Bus stations link to town hall, including across a gap in the street grid.
    for(const q of streets?[]:stations){
      for(let y=Math.max(0,q.y-2);y<=Math.min(side-1,q.y+2);y++){
        for(let x=Math.max(0,q.x-2);x<=Math.min(side-1,q.x+2);x++){
          if(Math.abs(x-q.x)+Math.abs(y-q.y)<=2)served.add(y*side+x)
        }
      }
    }
    for(const q of streets?[]:front){
      for(const v of neighbors(g,q)){
        served.add(v.i)
        if(built.get(v.i)?.k===STREET&&!connected.has(v.i)){
          connected.add(v.i)
          distance.set(v.i,distance.get(q.i)+1)
          front.push(built.get(v.i))
        }
      }
    }
    const reachable=q=>q.k===STREET?connected.has(q.i):served.has(q.i)
    const count=k=>lots.filter(q=>q.k===k&&reachable(q)).length
    const offline=lots.filter(q=>!reachable(q)).map(q=>({i:q.i,name:q.name,k:q.k}))
    if(streets)offline.push(...streets.offline)
    const limits=(g.fledgling?smallServices:services).map(s=>{
      const n=count(s.k),each=placesPer(t,s)
      return {...s,each,n,limit:s.base+n*each}
    })
    const housingLots=lots.filter(q=>residential(q.k)&&reachable(q))
    const baseHomes=g.fledgling?0:200
    const homes=baseHomes+housingLots.reduce((n,q)=>n+homePlaces(q.k),0)
    const affordability=clamp(housingLots.reduce((n,q)=>n+homesByType[q.k].afford,0),-15,15)
    const singleHomes=count(6)*homesByType[6].units,premiumPlaces=count(23)*homePlaces(23)
    const mobility=(streets?40+40*streets.added:200)+count(STREET)*40+count(11)*85
    const civic=Math.min(...limits.map(s=>s.limit))
    const links=streets?streets.links:front.map(q=>({i:q.i,k:q.k,to:neighbors(g,q).filter(v=>distance.get(v.i)===distance.get(q.i)-1).map(v=>v.i)}))
    const origins=lots.filter(q=>reachable(q)&&!drives(q.k)&&(residential(q.k)||q.k<=4||q.k===7)).map(q=>{
      if(streets)return {to:streets.routes.get(q.i).to,places:residential(q.k)?homePlaces(q.k):0,venue:!residential(q.k)}
      const nearby=neighbors(g,q).filter(v=>connected.has(v.i)).map(v=>v.i)
      for(const v of stations)if(Math.abs(v.x-q.x)+Math.abs(v.y-q.y)===2)nearby.push(v.i)
      const min=Math.min(...nearby.map(i=>distance.get(i)))
      return {to:nearby.filter(i=>distance.get(i)===min),places:residential(q.k)?homePlaces(q.k):0,venue:!residential(q.k)}
    })
    return {baseHomes,links,origins,venues:origins.filter(o=>o.venue).length,homes,mobility,civic,affordability,singleHomes,premiumPlaces,limits,offline,access:[...served],routes:links.map(e=>e.i),
      growth:Math.min(homes,mobility,civic),parks:count(7),stations:count(11)}
  }
  function occupancy(net,pop){
    const base=net.baseHomes??200
    return clamp((pop-base)/Math.max(1,net.homes-base),0,1)
  }
  function propertyTax(t){
    if(t.households){
      const occupied=t.households.filter(h=>h.home.k===6).length
      const premium=t.households.reduce((n,h)=>n+(h.home.k===23?h.members.length:0),0)
      return {occupied,total:t.net.singleHomes,income:occupied*90,condos:premium*8}
    }
    const n=t.net,share=occupancy(n,t.pop)
    const occupied=Math.floor(n.singleHomes*share)
    return {occupied,total:n.singleHomes,income:occupied*90,condos:Math.floor(n.premiumPlaces*share)*8}
  }
  function requirements(net,target){
    return net.limits.map(s=>({...s,required:Math.max(0,Math.ceil((target-s.base)/s.each)),
      missing:Math.max(0,Math.ceil((target-s.limit)/s.each)),short:Math.max(0,target-s.limit)}))
  }
  function bottlenecks(net,target){
    const needs=requirements(net,target).filter(s=>s.missing).map(s=>s.missing+' × '+works[s.k])
    if(net.homes<target)needs.push((target-net.homes)+' housing places')
    if(net.mobility<target)needs.push((target-net.mobility)+' daily trips')
    return needs
  }
  const capacity=t=>t.net?.civic??200
  const housing=t=>t.net?.homes??200
  const supported=t=>Math.min(capacity(t),t.net?.mobility??200)
  const online=(t,q)=>!!q&&!t.net?.offline.some(v=>v.i===q.i)
  const heat=g=>waves.includes(g.turn)
  const conflict=g=>g.turn===3||g.turn===17
  function order(g,id,a){
    const t=g.towns[id],q=g.sites[a.site],k=a.k
    if(!Number.isInteger(k)||k<0||k>=works.length)return {error:'Unknown order'}
    if(k>=12&&k<=16){
      let f=k-12
      if(t.contracts.some(c=>c.k===f&&c.end>=g.turn))return {error:'Agreement already in force'}
      if(g.turn===20)return {error:'No delivery rounds left'}
      return {k,name:buyers[f],fee:guarantee(t),detail:'10 units per round · From round '+(g.turn+1)}
    }
    if(g.fledgling&&k===STREET){
      const r=edge(g,a.site)
      if(!r||r.a.owner!==id||r.b.owner!==id)return {error:'Choose a shared edge inside your town'}
      if(r.a.anchor===r.b.i||r.b.anchor===r.a.i)return {error:'A building spans this edge'}
      if(t.roads.includes(a.site))return {error:'Street already built'}
      return {k,site:a.site,name:works[k],fee:cost[k],detail:r.name}
    }
    if(fixed(k)){
      if(!Number.isInteger(a.site))return {error:'Select a square'}
      let error=lock(g,id,q)
      if(error)return {error}
      const restricted=zoning(g,id,q,k)
      if(restricted)return {error:restricted}
      if(!repeatable(k)&&held(g,id,k))return {error:'Already built in your city'}
      if(g.fledgling&&k===23){
        const options=extensions(g,id,q)
        const other=a.second===undefined?options[0]:options.find(v=>v.i===a.second)
        if(!other||q.owner!==id)return {error:'Needs two adjoining owned lots without a street between them'}
        return {k,site:q.i,second:other.i,name:works[k],fee:cost[k],detail:q.name+' + '+other.name}
      }
      const outside=q.home<0,premium=a.premium??0
      if(!(outside?[0,1000,2000]:[0]).includes(premium))return {error:'Invalid land offer'}
      return {k,site:q.i,premium,name:works[k],fee:cost[k]+(outside?land(t)+rush(t)+premium:0),detail:q.name+(outside?' · Expansion':' · Home grid')}
    }
    if([8,9].includes(k)&&!heat(g))return {error:'Only during a heat wave'}
    return {k,name:works[k],fee:cost[k],detail:upkeep[k]?'Ongoing upkeep $'+upkeep[k]:'This round only'}
  }
  function plan(g,id,orders){
    if(g.turn>20)throw Error('Match complete')
    if(!Array.isArray(orders)||orders.length>actions(g.towns[id]))throw Error('No actions left')
    const result=orders.map(a=>order(g,id,a))
    if(result.some(a=>a.error))throw Error(result.find(a=>a.error).error)
    const unique=result.filter(a=>!fixed(a.k)||!repeatable(a.k))
    if(new Set(unique.map(a=>a.k)).size!==unique.length)throw Error('One order of this kind per round')
    const slots=result.filter(a=>fixed(a.k)).flatMap(a=>a.second==null?[a.site]:[a.site,a.second])
    if(result.some(a=>a.second!=null&&slots.includes(parcelEdge(a.site,a.second))))throw Error('A building cannot span a street')
    if(new Set(slots).size!==slots.length)throw Error('One project per square')
    if(result.reduce((x,a)=>x+a.fee,0)>g.towns[id].cash)throw Error('Insufficient funds')
    return result
  }
  function hasFacility(g,t,k){return k<3?!!held(g,t.id,k):t.build.includes(k)}
  function contract(t,k,r){return t.contracts.find(c=>c.k===k&&c.end>=r)}
  function estimate(g,id,k){
    const t=g.towns[id],q=held(g,id,k),buyer=contract(t,k,g.turn)
    const blocked=!hasFacility(g,t,k)?'I need a local '+works[k].toLowerCase()+'.':!online(t,q)?'Customers need a connected street or station to reach this site.':k===3&&!t.firms.includes(0)?'I need an active local retailer.':k===4&&!t.build.includes(2)?'I need a local design district.':''
    const demand=(t.stage>=8?2:0)+Math.floor(t.pop/(g.fledgling?10:40))+(buyer?10:0)+(t.build.includes(11)?3:0)
    const margin=demand*100-800-t.tax*20+(q&&adjacent(g,q,11)?200:0)+(t.firms.includes(k)?590:0)
    return {blocked,margin,reason:blocked||(margin<=0?(buyer?'My costs still exceed expected sales.':'Local demand is too small. I need a buyer like '+buyers[k]+'.'):'The numbers work. I will compare offers before I commit.')}
  }
  function bot(g,id){
    const t=g.towns[id],list=[],primary=(id+g.seed)%3
    // Two transit catchments serve a 5x5 neighborhood. Extend only as needed.
    function add(k){
      if(list.length>=actions(t))return false
      let a={k}
      if(fixed(k)){
        if(expanded(g,id)&&rush(t))return false
        const net=network(g,id,list)
        const options=choices(g,id,k,list).filter(q=>k===11||net.access.includes(q.i))
        const value=q=>{
          if(k===11){
            const [x,y]=homes[id]
            const right=net.stations%2?1:-1
            return -Math.abs(q.x-x-right)-Math.abs(q.y-y)
          }
          return (residential(k)?adjacent(g,q,7)-adjacent(g,q,1):k===7?neighbors(g,q).filter(v=>v.owner===id&&residential(v.k)).length:0)+
            (k<=4?adjacent(g,q,11):0)+rand(g.seed,g.turn,q.i,id)
        }
        let q=options.sort((a,b)=>value(b)-value(a))[0]
        if(k===11&&net.stations>=2)q=options.find(v=>!net.access.includes(v.i))
        if(!q)return false
        a.site=q.i
      }
      try{plan(g,id,[...list,a]);list.push(a);return true}catch{return false}
    }
    if(g.fledgling&&t.cash<3500){
      if(!contract(t,primary,g.turn)&&held(g,id,primary))add(12+primary)
      return plan(g,id,list)
    }
    if(g.fledgling&&g.turn===1&&id===1){
      const r=choices(g,id,STREET).find(e=>t.net.access.includes(e.a.i)!==t.net.access.includes(e.b.i))
      if(r)list.push({k:STREET,site:r.i})
    }else if(!t.net.stations)add(11)
    if(!held(g,id,primary))add(primary)
    if(t.due<60&&!contract(t,primary,g.turn))add(12+primary)
    if(g.turn===2&&t.net.stations===1)add(11)
    const target=t.pop+12
    if(t.net.homes<target||g.fledgling&&households.vacancies(g,t,homesByType).length<3){
      if(!add(id===1?21:22))add(21)
    }
    for(const s of requirements(t.net,target))if(s.missing)add(s.k)
    if(network(g,id,list).mobility<target)add(11)
    if(heat(g))add(id%2?9:8)
    if(t.cash>4800&&(!expanded(g,id)||g.turn%3===0)){
      if(!add(7)&&!expanded(g,id))add(11)
    }
    if(g.turn%5===0&&t.cash>6000)add(10)
    return plan(g,id,list)
  }
  function score(t){
    const a=t.wellbeing/(t.personTurns||1),b=t.due>=20?100*t.delivered/t.due:0,c=100*t.served/(t.need||1)
    return {id:t.id,a,b,c,total:(a+b+c)/3}
  }
  const ranking=g=>g.towns.map(score).sort((a,b)=>b.total-a.total||b.a-a.a)
  function resolve(original,request){
    const g=JSON.parse(JSON.stringify(original)),T=g.towns,r=g.turn,me=T[g.seat]
    if(request.turn!==r||r>20)throw Error('Turn no longer open')
    const plans=T.map(t=>t.id===g.seat?plan(g,t.id,request.orders):bot(g,t.id))
    if(!Number.isInteger(request.tax)||request.tax<0||request.tax>15)throw Error('Invalid tax rate')
    me.tax=request.tax
    me.level=clamp(Math.floor(request.level||0),0,3)
    if(heat(g)&&me.level>=(conflict(g)?3:2)&&!request.veto&&!plans[me.id].some(a=>a.k===8||a.k===9)){
      try{plans[me.id]=plan(g,me.id,[...plans[me.id],{k:8}])}catch{}
    }
    const active=(t,k)=>plans[t.id].some(a=>a.k===k)
    for(let t of T){
      t.report={before:t.cash,ledger:[],news:[],trips:[],change:0,output:[0,0,0,0,0]}
      t.visits=0
      t.contracts=t.contracts.filter(c=>c.end>=r)
    }
    function pay(t,label,n){t.cash+=n;t.report.ledger.push([label,n])}
    const wins=new Map()
    for(let i=0;i<g.sites.length;i++){
      const bids=plans.flatMap((p,id)=>p.filter(a=>a.site===i).map(a=>({id,bid:a.premium,tie:rand(g.seed,r,i,id)})))
      bids.sort((a,b)=>b.bid-a.bid||b.tie-a.tie)
      if(bids.length)wins.set(i,bids[0].id)
    }
    for(let t of T)for(let a of plans[t.id]){
      let k=a.k
      if(g.fledgling&&k===STREET){
        t.roads.push(a.site)
        pay(t,'Street',-a.fee)
        continue
      }
      if(fixed(k)){
        if(wins.get(a.site)!==t.id){t.report.news.push(a.detail+' went to '+towns[wins.get(a.site)]+'. Bid released.');continue}
        Object.assign(g.sites[a.site],{owner:t.id,open:r,k})
        if(a.second!=null)Object.assign(g.sites[a.second],{open:r,k,anchor:a.site})
      }
      if(k>=12&&k<=16)t.contracts.push({k:k-12,start:r+1,end:Math.min(r+3,20)})
      else if(fixed(k))t.build.push(k)
      pay(t,a.name,-a.fee)
    }
    for(const t of T)if(!expanded(original,t.id)&&expanded(g,t.id))
      t.report.news.unshift('Home grid full · Expand early for a surcharge or stabilize for two rounds.')
    for(const t of T)t.net=network(g,t.id)
    // One mobile venture per industry chooses among viable hosts, including its incumbent.
    const incoming=T.map(()=>[])
    for(let k=0;k<5;k++){
      let candidates=T.map(t=>({id:t.id,...estimate(g,t.id,k),tie:rand(g.seed,k,r,t.id)}))
      let best=candidates.filter(x=>!x.blocked&&x.margin>0).sort((a,b)=>b.margin-a.margin||b.tie-a.tie)[0]
      for(let v of candidates){
        let t=T[v.id],was=t.firms.includes(k),won=best?.id===v.id
        let reason=won?'I chose '+t.name+'. '+(contract(t,k,r)?'A signed buyer covers my costs.':'My local customers cover my costs.'):v.blocked||v.margin<=0?v.reason:'I chose '+towns[best.id]+' for a better operating margin.'
        t.decisions[k]=reason
        if(won)incoming[t.id].push(k)
        if(won&&!was||was&&!won||(!won&&active(t,k)))t.report.news.push(owners[k]+' · '+reason)
      }
    }
    if(g.fledgling)households.settle(g,active,heat(g),rand,traffic)
    // Existing tenants deliver before relocating. New arrivals start next round.
    for(let t of T){
      let out=t.report.output
      for(let k of t.firms){
        out[k]=r===9&&k===1?5:r===13&&k===0?4:12
        if(k===3&&!t.firms.includes(0))out[k]=0
      }
      for(let c of t.contracts.filter(c=>c.start<=r)){
        let n=Math.min([5,19].includes(r)&&t.stage<5&&!t.build.includes(11)?7:10,out[c.k])
        t.due+=10;t.delivered+=n
        pay(t,buyers[c.k]+' · '+n+'/10 units',n*160-(10-n)*55)
      }
      pay(t,'Resident taxes',t.report.economy?.tax??t.pop*t.tax*2)
      const tax=propertyTax(t)
      if(tax.total)pay(t,'Single-home property tax',tax.income)
      if(tax.condos)pay(t,'Occupied condo levy',tax.condos)
      const other=t.build.filter(k=>k!==6&&k!==STREET).length
      if(other)pay(t,'Other property taxes',other*85)
      pay(t,'Public services & upkeep',-operating(t))
      if(out.some(Boolean))pay(t,'Business taxes',out.reduce((a,b)=>a+b,0)*t.tax*4)
    }
    const congestion=T.map(t=>Math.max(0,traffic(g,t,t.net,0).peak-1)*4)
    // Classic mode uses cohorts. Fledgling purchases already generated trips.
    if(!g.fledgling)for(let t of T){
      let groups=Math.floor(Math.min(t.pop,t.net.mobility)/10)
      for(let i=0;i<groups;i++){
        let needsCooling=heat(g)&&rand(g.seed,r,t.id,i,1)<.46
        let winner=-1,utility=4+rand(g.seed,r,t.id,i,6)*6
        for(let v of T){
          let trip=Math.hypot(homes[t.id][0]-homes[v.id][0],homes[t.id][1]-homes[v.id][1])/pitch*(v.build.includes(11)?1.82:3.2)
          let late=i%2===1
          let relief=needsCooling?(active(v,8)&&!late?10:active(v,9)?5:0):0
          let crowding=congestion[v.id]+Math.max(0,v.pop+v.visits-v.net.mobility)/25
          let choice=relief-crowding+Math.min(v.net.parks,5)*1.2+(v.firms.includes(4)?5:0)+(active(v,10)?(r%8===7?9:5):0)+rand(g.seed,r,t.id,i,v.id,4)*5-trip-v.visits/45
          if(choice>utility){winner=v.id;utility=choice}
        }
        if(winner!==-1){
          let dest=T[winner];dest.visits+=10
          let spend=rand(g.seed,r,t.id,i,9)<.48?0:200
          dest.report.trips.push({from:t.id,spend,cooling:needsCooling&&active(dest,8)&&i%2===0})
        }
      }
    }
    for(let t of T){
      let rep=t.report
      const sales=rep.trips.reduce((sum,v)=>sum+v.spend,0)
      if(sales)pay(t,g.fledgling?'Local & visitor sales tax':'Visitor sales tax',Math.floor(sales*.08))
      if(rep.economy){
        const e=rep.economy
        rep.news.push(e.leakage+'% of household spending left town. Visitors spent $'+e.inbound+' here.')
        const example=t.households.find(h=>h.last.purchases.some(p=>p.dest>=0&&p.dest!==t.id))
        if(example){
          const p=example.last.purchases.find(p=>p.dest>=0&&p.dest!==t.id)
          rep.news.push(example.name+' household · '+p.reason+' in '+T[p.dest].name+' · $'+p.cost+' spent.')
        }
      }
      if(active(t,8))rep.news.push('Gym · '+tripCount(rep.trips.filter(v=>v.cooling))+' cooling visits.'+(conflict(g)?' Practice was canceled.':''))
      if(t.cash<0){pay(t,'Emergency grant',-t.cash);rep.news.push('Emergency administration cut service coverage.')}
      let supply=Math.min(t.pop,Math.floor(supported(t)*(t.cash===0 ? .65 : 1)))
      t.need+=t.pop;t.served+=supply
      let parks=t.net.parks,homesFree=housing(t)-t.pop
      let jobs=t.firms.length*7,service=100*supply/t.pop,hot=heat(g)?(active(t,8)?4:active(t,9)?6:11):0
      const {green,noise}=layout(g,t.id)
      const road=traffic(g,t),load=road.load
      rep.traffic=road
      if(road.peak>1)rep.news.push('Congestion at '+road.links[0].name+' · '+Math.round(road.peak*100)+'% of capacity. Add another route or nearby transit.')
      const mobility=clamp(Math.round(100-50*Math.max(0,load-.65)))
      const quality=k=>clamp(76+6*t.net.limits.find(s=>s.k===k).n)
      t.factors=[clamp(55+homesFree),clamp(99-t.tax*3+t.net.affordability),54+jobs,56+jobs,mobility,clamp(86-Math.max(0,load-1)*35),quality(CLINIC)-hot,quality(SCHOOL),quality(FIRE),clamp(78-10*noise),clamp(49+parks*14),service,active(t,10)?93:60,t.cash?78:42,65-hot]
      if(rep.economy){
        const e=rep.economy,w=e.work
        t.factors[1]=clamp(t.factors[1]-Math.round(30*e.stress/t.households.length))
        t.factors[2]=Math.round(100*(w.local+w.away)/Math.max(1,w.local+w.away+w.seeking))
        t.factors[3]=clamp(Math.round(70+e.change/t.households.length/15))
      }
      t.happy=clamp(Math.round(t.factors.reduce((a,b)=>a+b,0)/15+(9-t.tax)*1.45+jobs*.41-hot*.5-12*(1-supply/t.pop)+Math.min(6,green*2)-noise*2))
      t.wellbeing+=t.happy*t.pop;t.personTurns+=t.pop
      t.firms=incoming[t.id]
      rep.after=t.cash
    }
    if(g.fledgling)households.migrate(g,homesByType,rand)
    else {
      const places=T.map(t=>Math.max(0,t.net.growth-t.pop)),moves=T.map(()=>0)
      for(let t of T){
        let dest=T.filter(v=>v.happy>=t.happy+5&&places[v.id]>0).sort((a,b)=>b.happy-a.happy)[0]
        if(dest){let n=Math.min(places[dest.id],Math.floor(t.pop*.035));moves[t.id]-=n;moves[dest.id]+=n;places[dest.id]-=n}
      }
      for(let t of T){
        const n=moves[t.id]+Math.min(places[t.id],Math.max(0,Math.floor((t.happy-62)/2)))
        t.pop+=n;t.report.change=n
      }
    }
    for(const t of T){
      const blockers=bottlenecks(t.net,t.pop+1)
      if(blockers.length)t.report.news.push('Growth paused at '+t.pop+' · Need '+blockers.join(', ')+'.')
      if(t.net.offline.length)t.report.news.push('No route to '+t.net.offline.map(v=>v.name).join(', ')+'.')
    }
    for(const t of T){
      // Only complete rounds after the initial build count. Grants cannot qualify a town.
      const wasReady=!rush(t)
      t.ready=expanded(original,t.id)&&stable(t)?Math.min(t.ready+1,readiness.rounds):0
      if(wasReady!==!rush(t))t.report.news.push(rush(t)?'Expansion surcharge restored. Rebuild reserves and service coverage.':'Expansion ready. The early fee has expired.')
      promote(g,t)
      t.net=network(g,t.id)
    }
    g.logs.push({turn:r,news:me.report.news.slice(),balance:me.cash,happy:me.happy,plans:plans.map(p=>p.map(a=>a.name))})
    g.turn++
    return g
  }
  return {households,tripCount,extensions,edges,edge,stagesFor,maintenance,traffic,propertyTax,homesByType,residential,homePlaces,zoning,network,services,requirements,bottlenecks,repeatable,drives,width,gap,readiness,coverage,rush,influence,operating,guarantee,stages,actions,land,progress,towns,colors,homes,side,size,fixed,plots,neighbors,lock,fill,layout,expanded,choices,firms,owners,buyers,works,cost,upkeep,events,rand,newGame,capacity,housing,held,heat,conflict,order,plan,estimate,contract,score,ranking,resolve}
})()
if(typeof module!=='undefined')module.exports=City
