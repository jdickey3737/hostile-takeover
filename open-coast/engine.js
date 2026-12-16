/* The engine has no DOM, network, clock or mutable global game state. */
const Coast = (() => {
  const towns = ['Harbor Heights','Eastgate','Northbank','West End']
  const leaders = ['James','Nick','Maya','Lou']
  const colors = ['#08796a','#be4c2e','#665499','#94611c']
  const homes = [[297,523],[711,493],[664,223],[225,232]]
  const resources = ['Fish','Timber','Crops']
  const firms = ['Fishing','Forestry','Farming','Food processing','Hospitality']
  const owners = ['Mara Silva','Finn Wells','Nora Bell','Sam Cho','Imani Reed']
  const buyers = ['Seafarers Co-op','Vale Builders','County Schools','Bay Grocers','Rail Tours']
  const works = ['Public dock','Forest access','Irrigation','Shared kitchen','Visitor pier','Service grid','New homes','Public park','Cooling gym','Water station','Festival','Transit link']
  const cost = [6600,4800,5100,4600,5000,4200,3500,2700,1200,550,1200,3400]
  const upkeep = [510,390,460,320,430,340,180,210,0,0,0,300]
  const renew = [7,4,10]
  const events = {
    3:'A heat wave is coming.',5:'The trade fleet is delayed.',7:'The regional fair opens tomorrow.',
    9:'The river is running low.',11:'A heat wave is coming.',13:'A storm is approaching the coast.',
    15:'The regional fair opens tomorrow.',17:'A heat wave is coming.',19:'The trade fleet is delayed.'
  }
  const waves = [3,11,17]
  const clamp = (x,l=0,h=100)=>Math.min(h,Math.max(l,x))
  function rand(seed,...keys){
    let n=seed|0
    for(const k of keys){ n=Math.imul(n^(k+0x91e10da5),0x45d9f3b);n^=n>>>16 }
    n=Math.imul(n^(n>>>16),0x45d9f3b)
    return ((n^(n>>>16))>>>0)/4294967296
  }
  function coast(x,seed){
    return 677+67*Math.sin(x*.008)+35*Math.sin(x*.021+seed%5)+14*Math.cos(x*.046)+8*Math.cos(x*.094)
  }
  function river(y,seed){return 486+51*Math.sin(y*.011+seed%4)+19*Math.sin(y*.033)}
  function newGame(seed=173,seat=0){
    const sites=[]
    for(let [i,x] of [116,316,616,842].entries()){
      x+=Math.round(rand(seed,i,99)*44-22)
      sites.push({x,y:Math.round(coast(x,seed))-8,type:0,name:['Seal Point','Lantern Cove','Reef Bay','Cape Rose'][i]})
    }
    const land=[[104,374],[354,327],[597,386],[864,360],[379,144],[814,127],[165,597],[846,553],[543,514],[536,125]]
    for(let [i,[x,y]] of land.entries()){
      x+=Math.floor(rand(seed,i,41)*50)-25
      y=Math.min(coast(x,seed)-61,y+Math.floor(rand(seed,i,43)*36)-18)
      const type=1+((i%2)^Math.floor(rand(seed,Math.floor(i/2),42)*2))
      sites.push({x,y,type,name:['Willow Bend','Maple Hollow','Fox Run','Stone Hill','High Vale','The Ridge','Sage Plain','Orchard Hill','Riverbend','North Fork'][i]})
    }
    sites.forEach((v,j)=>Object.assign(v,{stock:68+Math.floor(rand(seed,j,17)*33),owner:-1,open:0,rest:false}))
    return {seed,seat,turn:1,sites,logs:[],towns:towns.map((name,id)=>({
      name,id,cash:30000,pop:200,tax:9,happy:65,build:[],firms:[],contracts:[],decisions:{},visits:0,
      delivered:0,due:0,personTurns:0,wellbeing:0,served:0,need:0,level:1,
      report:null
    }))}
  }
  function distance(id,q){return Math.round(Math.hypot(homes[id][0]-q.x,homes[id][1]-q.y))}
  function reach(g,id,q){
    const origins=[{x:homes[id][0],y:homes[id][1]},...g.sites.filter(s=>s.owner===id)]
    return Math.round(Math.min(...origins.map(v=>Math.hypot(v.x-q.x,v.y-q.y))))
  }
  const capacity=t=>200+45*t.build.filter(k=>k===5).length
  const housing=t=>220+40*t.build.filter(k=>k===6).length
  const held=(g,id,k)=>g.sites.find(q=>q.owner===id&&q.type===k)
  const heat=g=>waves.includes(g.turn)
  const conflict=g=>g.turn===3||g.turn===17
  function order(g,id,a){
    const t=g.towns[id],q=g.sites[a.site],k=a.k
    if(!Number.isInteger(k)||k<0||k>16)return {error:'Unknown order'}
    if(k>=12){
      let f=k-12
      if(t.contracts.some(c=>c.k===f&&c.end>=g.turn))return {error:'Agreement already in force'}
      if(g.turn===20)return {error:'No delivery rounds left'}
      return {k,name:buyers[f],fee:600,detail:'10 units per round · From round '+(g.turn+1)}
    }
    if(k<3){
      if(!q||q.type!==k||q.owner!==-1||held(g,id,k))return {error:'Site unavailable or already developed'}
      let d=reach(g,id,q)
      if(d>470)return {error:'Beyond reach. Expand to a closer site first.'}
      if(![0,1000,2000].includes(a.premium??0))return {error:'Invalid bid'}
      return {k,site:a.site,premium:a.premium||0,name:works[k],fee:cost[k]+d*5+(a.premium||0),detail:q.name+' · '+d+'m access road'}
    }
    if(![5,6,7,8,9,10].includes(k)&&t.build.includes(k))return {error:'Already built'}
    if([8,9].includes(k)&&!heat(g))return {error:'Only during a heat wave'}
    return {k,name:works[k],fee:cost[k],detail:upkeep[k]?'Ongoing upkeep $'+upkeep[k]:'This round only'}
  }
  function plan(g,id,orders){
    if(g.turn>20)throw Error('Match complete')
    if(!Array.isArray(orders)||orders.length>3)throw Error('Three orders per round')
    const result=orders.map(a=>order(g,id,a))
    if(result.some(a=>a.error))throw Error(result.find(a=>a.error).error)
    if(new Set(result.map(a=>a.k)).size!==result.length)throw Error('One order of each kind per round')
    if(result.reduce((x,a)=>x+a.fee,0)>g.towns[id].cash)throw Error('Insufficient funds')
    return result
  }
  function hasFacility(g,t,k){return k<3?!!held(g,t.id,k):t.build.includes(k)}
  function contract(t,k,r){return t.contracts.find(c=>c.k===k&&c.end>=r)}
  function estimate(g,id,k){
    const t=g.towns[id],q=held(g,id,k),buyer=contract(t,k,g.turn)
    const blocked=!hasFacility(g,t,k)?'I need '+works[k].toLowerCase()+' access.':k===3&&!t.firms.some(f=>f===0||f===2)?'I need a local fish or crop supplier.':k===4&&!held(g,id,0)?'I need an operating waterfront dock.':q&&(q.rest||q.stock<12)?'The site needs time to recover.':''
    const demand=Math.floor(t.pop/40)+(buyer?10:0)+(t.build.includes(11)?3:0)
    const margin=demand*100-800-t.tax*20-(q?Math.floor(distance(id,q)/2):0)+(t.firms.includes(k)?590:0)
    return {blocked,margin,reason:blocked||(margin<=0?(buyer?'My costs still exceed expected sales.':'Local demand is too small. I need a buyer like '+buyers[k]+'.'):'The numbers work. I will compare offers before I commit.')}
  }
  function bot(g,id){
    let t=g.towns[id],list=[],primary=(id+g.seed)%3
    function add(a){try {plan(g,id,[...list,a]);list.push(a)}catch{}}
    for(let f of t.firms)if(!contract(t,f,g.turn)&&t.due<60)add({k:12+f})
    if(t.pop>=capacity(t)-5&&g.turn>1)add({k:5})
    if(heat(g))add({k:id%2?9:8})
    if(t.pop>=housing(t)-9)add({k:6})
    for(let k of [primary,(primary+1)%3,(primary+2)%3]){
      if(t.firms.length>=2||t.firms.includes(k))continue
      if(!held(g,id,k)){
        let q=g.sites.filter(v=>v.owner<0&&v.type===k).sort((a,b)=>reach(g,id,a)-reach(g,id,b))[0]
        if(q && reach(g,id,q)<=470)add({k,site:g.sites.indexOf(q),premium:g.turn>1&&id===2?1000:0})
      }
      if((held(g,id,k)||list.some(a=>a.k===k))&&(g.turn>2||k!==0))add({k:k+12})
      break
    }
    if(g.turn%4===id%4&&t.cash>5400)add({k:7})
    if(g.turn>4&&t.cash>8000)add({k:11})
    if(g.turn%5===0&&t.cash>6000)add({k:10})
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
      if(k<3){
        if(wins.get(a.site)!==t.id){t.report.news.push(a.detail+' went to '+towns[wins.get(a.site)]+'. Bid released.');continue}
        Object.assign(g.sites[a.site],{owner:t.id,open:r})
      }
      if(k>=12)t.contracts.push({k:k-12,start:r+1,end:Math.min(r+3,20)})
      else if(k<8||k===11)t.build.push(k)
      pay(t,a.name,-a.fee)
    }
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
        let q=held(g,t.id,k)
        if(k<3){
          let limit=k===0&&r===13?4:k===2&&r===9?5:14
          out[k]=q.rest?0:Math.min(limit,q.stock)
          q.stock-=out[k]
        }
        if(k===4)out[k]=12
      }
      if(t.firms.includes(3)){
        let extra=[0,2].map(k=>Math.max(0,out[k]-(t.contracts.some(c=>c.k===k&&c.start<=r)?10:0)))
        out[3]=Math.min(12,2*(extra[0]+extra[1]))
        let consume=out[3]/2
        for(let k of [0,2]){let n=Math.min(extra[k===0?0:1],consume);consume-=n;out[k]-=n}
      }
      for(let c of t.contracts.filter(c=>c.start<=r)){
        let n=Math.min([5,19].includes(r)&&!t.build.includes(11)?7:10,out[c.k])
        t.due+=10;t.delivered+=n
        pay(t,buyers[c.k]+' · '+n+'/10 units',n*160-(10-n)*55)
      }
      pay(t,'Resident taxes',t.pop*t.tax*2)
      pay(t,'Public services & upkeep',-t.pop*9-t.build.reduce((v,k)=>v+upkeep[k],0))
      if(out.some(Boolean))pay(t,'Business taxes',out.reduce((a,b)=>a+b,0)*t.tax*4)
    }
    for(let q of g.sites)q.stock=clamp(q.stock+renew[q.type],0,100)
    // Each cohort chooses one accessible destination or stays home.
    for(let t of T){
      let groups=Math.floor(t.pop/10)
      for(let i=0;i<groups;i++){
        let needsCooling=heat(g)&&rand(g.seed,r,t.id,i,1)<.46
        let winner=-1,utility=4+rand(g.seed,r,t.id,i,6)*6
        for(let v of T){
          let trip=Math.hypot(homes[t.id][0]-homes[v.id][0],homes[t.id][1]-homes[v.id][1])/(v.build.includes(11)?220:125)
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
      let depleted=g.sites.filter(q=>q.owner===t.id&&q.stock<30).length
      t.factors=[clamp(55+homesFree),clamp(99-t.tax*3),54+jobs,56+jobs,t.build.includes(11)?85:58,clamp(81-t.visits/10),78-hot,77,75,78-10*depleted,clamp(49+parks*14),service,active(t,10)?93:60,t.cash?78:42,65-hot]
      t.happy=clamp(Math.round(t.factors.reduce((a,b)=>a+b,0)/15+(9-t.tax)*1.45+jobs*.41-hot*.5-12*(1-supply/t.pop)-depleted*3))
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
    g.logs.push({turn:r,news:me.report.news.slice(),balance:me.cash,happy:me.happy,plans:plans.map(p=>p.map(a=>a.name))})
    g.turn++
    return g
  }
  return {towns,leaders,colors,homes,resources,firms,owners,buyers,works,cost,upkeep,renew,events,rand,coast,river,newGame,reach,capacity,housing,held,heat,conflict,order,plan,estimate,contract,score,ranking,resolve}
})()
if(typeof module!=='undefined')module.exports=Coast
