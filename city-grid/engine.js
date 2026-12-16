/* The engine has no DOM, network, clock or mutable global game state. */
const City = (() => {
  const towns = ['Elm Heights','Eastgate','Northside','West End']
  const colors = ['#08796a','#be4c2e','#665499','#94611c']
  const width=5, gap=15, margin=4, radius=(width-1)/2, size=width**2
  const pitch=width+gap, side=margin*2+width+pitch
  const low=margin+radius, high=low+pitch
  const homes=[[low,high],[high,high],[high,low],[low,low]]
  const firms=['Retail','Manufacturing','Design','Food service','Hospitality']
  const owners = ['Mara Silva','Finn Wells','Nora Bell','Sam Cho','Imani Reed']
  const buyers=['Metro Retail','Vale Builders','Studio Union','City Schools','Rail Tours']
  const works=['Market hall','Workshop','Design studios','Shared kitchen','Hotel district','Service center','Housing','Park','Cooling gym','Water station','Festival','Transit station']
  const cost=[3600,3400,3300,3200,3700,3000,2600,1900,1200,550,1200,2800]
  const upkeep=[300,310,280,270,330,250,160,170,0,0,0,260]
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
  const plots=[0,1,2,3,4,5,6,7,11]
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
  function newGame(seed=173,seat=0){
    const sites=Array.from({length:side**2},(_,i)=>{
      let x=i%side,y=Math.floor(i/side)
      let home=homes.findIndex(([a,b])=>Math.max(Math.abs(x-a),Math.abs(y-b))<=radius)
      let hall=home>=0&&homes[home][0]===x&&homes[home][1]===y
      return {i,x,y,name:coordinate(x,y),home,owner:home,k:hall?-1:null,open:0}
    })
    return {seed,seat,turn:1,sites,logs:[],towns:towns.map((name,id)=>({
      name,id,cash:30000,pop:200,tax:9,happy:65,build:[],firms:[],contracts:[],decisions:{},visits:0,
      delivered:0,due:0,personTurns:0,wellbeing:0,served:0,need:0,level:1,report:null,stage:0,streak:0,ready:0,history:[],reach:[]
    }))}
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
    return neighbors(g,q).filter(v=>v.owner===q.owner&&v.k===k).length
  }
  function layout(g,id){
    let green=0,noise=0
    for(let q of g.sites)if(q.owner===id&&q.k===6){
      green+=Number(adjacent(g,q,7)>0)
      noise+=Number(adjacent(g,q,1)>0)
    }
    return {green,noise}
  }
  function choices(g,id,k,reserved=[]){
    if(!fixed(k))return []
    const full=expanded(g,id)
    return g.sites.filter(q=>!lock(g,id,q,full)&&!reserved.some(a=>a.site===q.i)&&!order(g,id,{k,site:q.i}).error)
  }
  // A promotion tests the closing city. Expansion checks the opening map instead.
  // Pilot targets represent relative development compressed into 20 rounds.
  const stages=[
    ['Neighborhood',1,200,0,0,0,0,0,0,'Three actions and the local building catalog'],
    ['Ward',3,205,85,62,10,1,20,1,'Housing gains 5 places per block'],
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
  const actions=t=>t.stage>=7?4:3
  const readiness={rounds:2,coverage:95,reserve:4000,premium:3000}
  const coverage=t=>Math.min(100,100*capacity(t)/t.pop)
  const stable=t=>coverage(t)>=readiness.coverage&&t.cash>=readiness.reserve
  const rush=t=>t.ready>=readiness.rounds?0:readiness.premium
  const land=t=>t.stage>=9?0:t.stage>=4?1000:1500
  const operating=t=>t.pop*(t.stage>=6?8:9)+t.build.reduce((v,k)=>v+upkeep[k],0)
  const guarantee=t=>t.stage>=3?400:600
  function progress(g,id){
    const t=g.towns[id],goal=stages[t.stage+1]
    if(!goal)return null
    const basics=[
      ['Occupied squares',1+t.build.length,goal.plots],
      ['Residents',t.pop,goal.pop],
      ['Services %',Math.min(100,100*capacity(t)/t.pop),goal.coverage],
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
      return {visits:trips.length*10,sales:trips.reduce((sum,v)=>sum+v.spend,0)}
    }))
    if(t.reach.length>3)t.reach.shift()
    t.history.push(t.report.trips.filter(v=>v.from!==t.id).length*10)
    if(t.history.length>3)t.history.shift()
    const p=progress(g,t.id)
    if(!p)return
    t.streak=p.qualifies?t.streak+1:0
    if(t.streak>=p.goal.hold){
      t.stage++;t.streak=0;t.cash+=2000;t.report.ledger.push(['Promotion grant',2000]);t.report.after=t.cash
      t.report.news.unshift('Promoted to '+p.goal.name+' · '+p.goal.reward)
    }
  }
  const capacity=t=>200+(t.stage>=2?55:45)*t.build.filter(k=>k===5).length
  const housing=t=>220+(t.stage>=1?45:40)*t.build.filter(k=>k===6).length
  const heat=g=>waves.includes(g.turn)
  const conflict=g=>g.turn===3||g.turn===17
  function order(g,id,a){
    const t=g.towns[id],q=g.sites[a.site],k=a.k
    if(!Number.isInteger(k)||k<0||k>16)return {error:'Unknown order'}
    if(k>=12){
      let f=k-12
      if(t.contracts.some(c=>c.k===f&&c.end>=g.turn))return {error:'Agreement already in force'}
      if(g.turn===20)return {error:'No delivery rounds left'}
      return {k,name:buyers[f],fee:guarantee(t),detail:'10 units per round · From round '+(g.turn+1)}
    }
    if(fixed(k)){
      if(!Number.isInteger(a.site))return {error:'Select a square'}
      let error=lock(g,id,q)
      if(error)return {error}
      if(![5,6,7].includes(k)&&held(g,id,k))return {error:'Already built in your city'}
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
    const unique=result.filter(a=>!fixed(a.k)||![5,6,7].includes(a.k))
    if(new Set(unique.map(a=>a.k)).size!==unique.length)throw Error('One order of this kind per round')
    const slots=result.filter(a=>fixed(a.k)).map(a=>a.site)
    if(new Set(slots).size!==slots.length)throw Error('One project per square')
    if(result.reduce((x,a)=>x+a.fee,0)>g.towns[id].cash)throw Error('Insufficient funds')
    return result
  }
  function hasFacility(g,t,k){return k<3?!!held(g,t.id,k):t.build.includes(k)}
  function contract(t,k,r){return t.contracts.find(c=>c.k===k&&c.end>=r)}
  function estimate(g,id,k){
    const t=g.towns[id],q=held(g,id,k),buyer=contract(t,k,g.turn)
    const blocked=!hasFacility(g,t,k)?'I need a local '+works[k].toLowerCase()+'.':k===3&&!t.firms.includes(0)?'I need an active local retailer.':k===4&&!t.build.includes(2)?'I need a local design district.':''
    const demand=(t.stage>=8?2:0)+Math.floor(t.pop/40)+(buyer?10:0)+(t.build.includes(11)?3:0)
    const margin=demand*100-800-t.tax*20+(q&&adjacent(g,q,11)?200:0)+(t.firms.includes(k)?590:0)
    return {blocked,margin,reason:blocked||(margin<=0?(buyer?'My costs still exceed expected sales.':'Local demand is too small. I need a buyer like '+buyers[k]+'.'):'The numbers work. I will compare offers before I commit.')}
  }
  function bot(g,id){
    let t=g.towns[id],list=[],primary=(id+g.seed)%3
    function add(k){
      let a={k}
      if(fixed(k)){
        if(expanded(g,id)&&rush(t))return
        const options=choices(g,id,k,list)
        const value=q=>(k===6?adjacent(g,q,7)-adjacent(g,q,1):k===7?adjacent(g,q,6):0)+
          (k<=4?adjacent(g,q,11):0)+rand(g.seed,g.turn,q.i,id)
        const q=options.sort((a,b)=>value(b)-value(a))[0]
        if(!q)return
        a.site=q.i
        if(q.home<0&&id===2&&t.cash>8000)a.premium=1000
      }
      try{plan(g,id,[...list,a]);list.push(a)}catch{}
    }
    for(let f of t.firms)if(!contract(t,f,g.turn)&&t.due<60)add(12+f)
    if(!held(g,id,primary))add(primary)
    if(t.due===0&&!contract(t,primary,g.turn))add(12+primary)
    if(t.pop>=capacity(t)-5)add(5)
    if(heat(g))add(id%2?9:8)
    if(t.pop>=housing(t)-10)add(6)
    if(!t.build.includes(11))add(11)
    if(g.turn>2&&!held(g,id,3)&&t.build.includes(0))add(3)
    if(g.turn>2&&!held(g,id,4)&&t.build.includes(2))add(4)
    if(t.cash>5000&&(!expanded(g,id)||g.turn%3===0))add(7)
    if(t.cash>6500&&g.turn%2===0)add(6)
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
      if(fixed(k)){
        if(wins.get(a.site)!==t.id){t.report.news.push(a.detail+' went to '+towns[wins.get(a.site)]+'. Bid released.');continue}
        Object.assign(g.sites[a.site],{owner:t.id,open:r,k})
      }
      if(k>=12)t.contracts.push({k:k-12,start:r+1,end:Math.min(r+3,20)})
      else if(k<8||k===11)t.build.push(k)
      pay(t,a.name,-a.fee)
    }
    for(const t of T)if(!expanded(original,t.id)&&expanded(g,t.id))
      t.report.news.unshift('Home grid full · Expand early for a surcharge or stabilize for two rounds.')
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
      pay(t,'Resident taxes',t.pop*t.tax*2)
      if(t.build.length)pay(t,'Property taxes',t.build.length*85)
      pay(t,'Public services & upkeep',-operating(t))
      if(out.some(Boolean))pay(t,'Business taxes',out.reduce((a,b)=>a+b,0)*t.tax*4)
    }
    // Each cohort chooses one accessible destination or stays home.
    for(let t of T){
      let groups=Math.floor(t.pop/10)
      for(let i=0;i<groups;i++){
        let needsCooling=heat(g)&&rand(g.seed,r,t.id,i,1)<.46
        let winner=-1,utility=4+rand(g.seed,r,t.id,i,6)*6
        for(let v of T){
          let trip=Math.hypot(homes[t.id][0]-homes[v.id][0],homes[t.id][1]-homes[v.id][1])/pitch*(v.build.includes(11)?1.82:3.2)
          let late=i%2===1
          let relief=needsCooling?(active(v,8)&&!late?10:active(v,9)?5:0):0
          let choice=relief+v.build.filter(k=>k===7).length*1.2+(v.firms.includes(4)?5:0)+(active(v,10)?(r%8===7?9:5):0)+rand(g.seed,r,t.id,i,v.id,4)*5-trip-v.visits/45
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
      if(sales)pay(t,'Visitor sales tax',Math.floor(sales*.08))
      if(active(t,8))rep.news.push('Gym · '+rep.trips.filter(v=>v.cooling).length*10+' cooling visits.'+(conflict(g)?' Practice was canceled.':''))
      if(t.cash<0){pay(t,'Emergency grant',-t.cash);rep.news.push('Emergency administration cut service coverage.')}
      let supply=Math.min(t.pop,Math.floor(capacity(t)*(t.cash===0 ? .65 : 1)))
      t.need+=t.pop;t.served+=supply
      let parks=t.build.filter(k=>k===7).length,homesFree=housing(t)-t.pop
      let jobs=t.firms.length*7,service=100*supply/t.pop,hot=heat(g)?(active(t,8)?4:active(t,9)?6:11):0
      const {green,noise}=layout(g,t.id)
      t.factors=[clamp(55+homesFree),clamp(99-t.tax*3),54+jobs,56+jobs,t.build.includes(11)?85:58,clamp(81-t.visits/10),78-hot,77,75,clamp(78-10*noise),clamp(49+parks*14),service,active(t,10)?93:60,t.cash?78:42,65-hot]
      t.happy=clamp(Math.round(t.factors.reduce((a,b)=>a+b,0)/15+(9-t.tax)*1.45+jobs*.41-hot*.5-12*(1-supply/t.pop)+Math.min(6,green*2)-noise*2))
      t.wellbeing+=t.happy*t.pop;t.personTurns+=t.pop
      t.firms=incoming[t.id]
      rep.after=t.cash
    }
    const places=T.map(t=>housing(t)-t.pop),moves=T.map(()=>0)
    for(let t of T){
      let dest=T.filter(v=>v.happy>=t.happy+5&&places[v.id]>0).sort((a,b)=>b.happy-a.happy)[0]
      if(dest){let n=Math.min(places[dest.id],Math.floor(t.pop*.035));moves[t.id]-=n;moves[dest.id]+=n;places[dest.id]-=n}
    }
    for(let t of T){
      const n=moves[t.id]+Math.min(places[t.id],Math.max(0,Math.floor((t.happy-62)/2)))
      t.pop+=n;t.report.change=n
    }
    for(const t of T){
      // Only complete rounds after the initial build count. Grants cannot qualify a town.
      const wasReady=!rush(t)
      t.ready=expanded(original,t.id)&&stable(t)?Math.min(t.ready+1,readiness.rounds):0
      if(wasReady!==!rush(t))t.report.news.push(rush(t)?'Expansion surcharge restored. Rebuild reserves and service coverage.':'Expansion ready. The early fee has expired.')
      promote(g,t)
    }
    g.logs.push({turn:r,news:me.report.news.slice(),balance:me.cash,happy:me.happy,plans:plans.map(p=>p.map(a=>a.name))})
    g.turn++
    return g
  }
  return {width,gap,readiness,coverage,rush,influence,operating,guarantee,stages,actions,land,progress,towns,colors,homes,side,size,fixed,plots,neighbors,lock,fill,layout,expanded,choices,firms,owners,buyers,works,cost,upkeep,events,rand,newGame,capacity,housing,held,heat,conflict,order,plan,estimate,contract,score,ranking,resolve}
})()
if(typeof module!=='undefined')module.exports=City
