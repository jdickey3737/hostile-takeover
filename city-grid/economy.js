// One household shares one dwelling and a cash account. All amounts are game dollars.
const Economy = (()=>{
 const surnames='Mitchell Reyes Zhang Brooks Patel Silva Okafor Tran Bailey Chen Lopez Green Jensen Kim Diaz Rossi Singh Brown Wu Ali Jones Soto Lee Taylor Grant Costa Davis Park Wilson Ford Wang King'.split(' ')
 const first='Sam Ada Leo Nora Omar June Ben Maya Max Eli Lina Alex Ava Kai Iris Theo Jo Quinn Finn Bea Rosa Eve Lou Mia Ari Kim Dev Nina Tess Wes'.split(' ')
 const rent={6:165,21:105,22:135,23:290}
 const sum=(a,f)=>a.reduce((n,v)=>n+f(v),0)
 const income=h=>sum(h.members,p=>p.wage)
 const tax=(h,rate)=>Math.round(sum(h.members,p=>p.role==='Worker'?p.wage:0)*rate/100)
 function create(id,roles,town,home,turn){
   const members=[...roles].map((c,i)=>({
     name:first[(id*4+i)%first.length],
     role:c==='C'?'Student':c==='P'?'Retired':'Worker',
     job:c==='L'?town:c==='R'?-1:null,
     wage:c==='L'?400:c==='R'?425:c==='P'?210:0
   }))
   return {id,name:surnames[id%surnames.length]+(id>=32?' '+(1+Math.floor(id/32)):''),members,home,savings:450+id%4*110,since:turn}
 }
 function vacancies(g,t,types){
   const used=new Set(t.households.map(h=>h.home.key)),free=[]
   for(const q of g.sites){
     const spec=types[q.k]
     if(!spec||q.owner!==t.id||q.anchor!=null||t.net.offline.some(v=>v.i===q.i))continue
     for(let i=1;i<=spec.units;i++){
       const key=q.name+' #'+i
       if(!used.has(key))free.push({key,k:q.k,site:q.i,size:spec.perUnit,rent:rent[q.k]})
     }
   }
   return free.sort((a,b)=>a.rent-b.rent)
 }
 function seed(g,types){
   g.nextFamily=32
   for(const t of g.towns){
     t.households=[]
     const units=vacancies(g,t,types)
     // 5 local workers, 9 regional, 2 seeking, 9 students, 5 retirees.
     t.households=['LRCC','LRCC','LSCC','LRCP','RRCP','RRPP','LRC','RSP'].map((roles,i)=>create(t.id*8+i,roles,t.id,units[i],0))
   }
 }
 function census(t){
   const s={local:0,away:0,seeking:0,income:0,savings:0}
   for(const h of t.households){
     s.income+=income(h);s.savings+=h.savings
     for(const p of h.members)if(p.role==='Worker')s[p.job===null?'seeking':p.job===t.id?'local':'away']++
   }
   return s
 }
 function matchJobs(g,rand){
   const slots=g.towns.map(t=>5+4*t.firms.length+2*t.net.limits.slice(1).reduce((n,s)=>n+s.n,0))
   const workers=[]
   for(const t of g.towns)for(const h of t.households)h.members.forEach((p,i)=>{
     if(p.role==='Worker')workers.push({p,t,h,i,priority:(p.job===t.id?2:0)+rand(g.seed,g.turn,h.id,i,51)})
   })
   for(const {p,t,h,i} of workers.sort((a,b)=>b.priority-a.priority)){
     // Regional work stays available to incumbents. New applicants may have to wait.
     const regional=p.job===-1||rand(g.seed,g.turn,h.id,i,52)<.48
     let job=regional?-1:null,wage=regional?425:0,best=wage-(t.net.stations?35:75)
     for(const v of g.towns){
       if(!slots[v.id])continue
       const offer=400+v.firms.length*35
       const value=offer-(v.id===t.id?0:v.net.stations?45:90)+(p.job===v.id?20:0)
       if(value>best){job=v.id;wage=offer;best=value}
     }
     if(job!=null&&job>=0)slots[job]--
     p.job=job;p.wage=wage
   }
 }
 function settle(g,active,hot,rand,traffic){
   matchJobs(g,rand)
   const towns=g.towns
   const congestion=towns.map(t=>Math.max(0,traffic(g,t,t.net,0).peak-1)*4)
   for(const t of towns)t.report.economy={income:0,tax:0,local:0,rivals:0,region:0,inbound:0,stress:0,change:0,byTown:towns.map(()=>0)}
   for(const t of towns){
     const e=t.report.economy
     for(const h of t.households){
       const n=h.members.length
       const b={round:g.turn,from:t.id,opening:h.savings,income:income(h),tax:tax(h,t.tax),rent:h.home.rent,
         utilities:40+n*9+(hot?55:0),travel:sum(h.members,p=>p.job===null?0:p.job===t.id?10:t.net.stations?35:75),purchases:[]}
       let available=b.opening+b.income-b.tax-b.rent-b.utilities-b.travel
       function shop(label,amount,leisure){
         const spend=Math.max(0,Math.min(amount,available))
         let dest=-1,score=leisure?3:4,reason='Regional supplier'
         for(const v of towns){
           const relief=hot&&active(v,8)
           const retailer=v.firms.includes(0)
           const fair=active(v,10)
           if(!leisure&&!retailer)continue
           if(leisure&&!v.net.parks&&!fair&&!relief&&!v.firms.includes(3)&&!v.firms.includes(4))continue
           const appeal=leisure?Math.min(v.net.parks,4)*1.6+(fair?6:0)+(relief?7:0)+(v.firms.includes(3)?3:0)+(v.firms.includes(4)?2:0):7
           const distance=v===t?0:(v.net.stations?1.7:3.5)
           const value=appeal-distance-congestion[v.id]-Math.max(0,v.pop+v.visits-v.net.mobility)/25+rand(g.seed,g.turn,h.id,v.id,leisure?64:63)*3
           if(value>score){
             score=value;dest=v.id
             reason=!leisure?'Market hall':relief?'Cooling gym':fair?'Festival':v.net.parks?'Park district':'Dining & leisure'
           }
         }
         if(!spend&&(!leisure||dest<0))return
         if(leisure&&dest<0)return
         const cost=reason==='Cooling gym'?0:spend
         b.purchases.push({label,dest,reason,cost})
         available-=cost
         if(dest<0){e.region+=cost;return}
         const v=towns[dest]
         e.byTown[dest]+=cost
         if(v===t)e.local+=cost
         else{e.rivals+=cost;v.report.economy.inbound+=cost}
         const count=leisure?n:1
         v.visits+=count
         v.report.trips.push({from:t.id,count,spend:cost,cooling:reason==='Cooling gym'})
       }
       shop('Groceries',n*48,false)
       shop('Outing',Math.min(25*n,Math.max(0,available-200)),true)
       b.closing=h.savings=available
       b.change=available-b.opening
       h.last=b;e.change+=b.change;e.income+=b.income;e.tax+=b.tax
       if(b.change<0)e.stress++
     }
     e.work=census(t)
     e.total=e.local+e.rivals+e.region
     e.leakage=e.total?Math.round(100*(e.rivals+e.region)/e.total):0
   }
 }
 function migrate(g,types,rand){
   const towns=g.towns,free=towns.map(t=>vacancies(g,t,types))
   const room=towns.map(t=>t.net.growth-t.pop)
   const incoming=towns.map(()=>[]),departed=new Set()
   const fits=(h,t)=>room[t.id]>=h.members.length&&free[t.id].find(u=>u.size>=h.members.length&&u.rent<=income(h)*.5)
   function admit(h,t,u){
     incoming[t.id].push(h)
     free[t.id].splice(free[t.id].indexOf(u),1)
     room[t.id]-=h.members.length
     h.home=u;h.since=g.turn
   }
   // Compare simultaneous offers before applying moves. One departing family per town.
   for(const t of towns){
     let best=null
     for(const h of t.households){
       if(g.turn-h.since<2||h.savings<100||t.pop<=h.members.length)continue
       for(const v of towns){
         if(v===t)continue
         const unit=fits(h,v)
         if(!unit)continue
         const commute=sum(h.members,p=>Number(p.job===v.id)-Number(p.job===t.id))
         const gain=v.happy-t.happy+(h.home.rent-unit.rent)/15+commute*4
         if(gain>9+Math.min(6,g.turn-h.since)&&(!best||gain>best.gain))best={h,v,unit,gain}
       }
     }
     if(best){
       const {h,v,unit}=best
       h.savings-=100;h.last.moving=100;h.last.closing-=100;h.last.change-=100;t.report.economy.change-=100
       departed.add(h.id);admit(h,v,unit)
       t.report.news.push(h.name+' moved to '+v.name+' after comparing rent, commutes and satisfaction.')
       v.report.news.push(h.name+' arrived from '+t.name+'.')
     }
   }
   for(const t of towns){
     let budget=Math.min(room[t.id],Math.max(0,Math.floor((t.happy-62)/2)))
     while(budget>0){
       const roles=['R','RR','RRC','RRCC']
       const max=Math.min(4,budget,Math.max(0,...free[t.id].map(u=>u.size)))
       if(!max)break
       const size=1+Math.floor(rand(g.seed,g.turn,t.id,g.nextFamily)*max)
       const h=create(g.nextFamily,roles[size-1],t.id,null,g.turn)
       const u=fits(h,t)
       if(!u)break
       g.nextFamily++;budget-=size;admit(h,t,u)
     }
     t.households=t.households.filter(h=>!departed.has(h.id)).concat(incoming[t.id])
     const pop=sum(t.households,h=>h.members.length)
     t.report.change=pop-t.pop;t.pop=pop
     if(free[t.id].length===0&&room[t.id]>0)t.report.news.push('All connected units are occupied. New households need a separate home.')
   }
 }
 return {seed,census,tax,settle,migrate,vacancies}
})()
if(typeof module!=='undefined')module.exports=Economy
