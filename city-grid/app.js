'use strict'
const C=City,$=selector=>document.querySelector(selector),storage='city-grid-v7'
const paths={
 paper:'M6 3h15v16q0 2-2 2H5q-2 0-2-2V7h3Zm4 5h7m-7 4h7m-7 4h4',
 trade:'M3 7h18l-5-5m5 15H3l5 5',
 build:'M3 21V9h6v12m0 0V3h7v18m0 0V12h5v9M2 21h20M12 7h1m-1 4h1m-1 4h1',
 people:'M16 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M9 3a4 4 0 1 0 .01 0M16 4q6 3 0 7m2 4q4 1 4 6',
 heart:'M12 21 3 12C-2 4 7 0 12 6c5-6 14-2 9 6Z',
 cup:'M7 3h10v7a5 5 0 0 1-10 0ZM7 5H2q0 6 5 6m10-6h5q0 6-5 6m-5 4v6m-5 0h10',
 next:'m9 6 6 6-6 6',arrow:'M3 12h18m-6-6 6 6-6 6',
 layers:'m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5',
 focus:'M12 4a8 8 0 1 0 .01 0M12 1v6m0 10v6M1 12h6m10 0h6',
 cash:'M20 7H5a2 2 0 0 1 0-4h13v4M3 5v14a2 2 0 0 0 2 2h15V7m0 5h-6v5h6',
 anchor:'M12 3a3 3 0 1 0 .01 0M12 9v12M7 11h10M3 14q0 6 9 7 9-1 9-7m-18 0 3 2m15-2-3 2',
 sun:'M12 7a5 5 0 1 0 .01 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1'
}
const icons=['cash','build','paper','build','people','sun','build','heart','heart','sun','people','trade']
Object.assign(icons,{17:'trade',18:'paper',19:'heart',20:'sun',21:'build',22:'build',23:'build'})
const ic=(n,size=20)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>'
const cash=v=>(v<0?'−':'')+'$'+Math.abs(v).toLocaleString('en-US')
const btn=(act,label,cls='',disabled=false)=>'<button data-act="'+act+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const row=(a,i,t,s,v='')=>btn(a,(i?'<span class="icon">'+ic(i)+'</span>':'')+'<span class="grow">'+t+'<small>'+s+'</small></span>'+(v?'<strong>'+v+'</strong>':ic('next',16)),'entry')
const title=(n,t)=>'<div class="eyebrow">'+n+'</div><h1>'+t+'</h1>'
const line=(k,v)=>'<div class="line details"><span>'+k+'</span><b>'+v+'</b></div>'
const note=(s,c='')=>'<div class="note '+c+'">'+s+'</div>'
const meter=(k,v)=>line(k,Math.round(v)+'%')+'<div class="meter"><i style="width:'+v+'%"></i></div>'
const primary=(a,t,off=false)=>btn(a,t,'primary',off)
const names=['Housing','Affordability','Job access','Earnings','Mobility','Road safety','Health','Education','Safety','Environment','Public space','Basic services','Culture','Trust','Resilience']
let editing=false,traffic=false,g,orders=[],tab='paper',tax=9,level=1,veto=false,zoom=1,tx=0,ty=0,filter=-1,labels=false,selected=-1,timer
try{
 let data=JSON.parse(localStorage.getItem(storage))
 if(data?.g?.turn){g=data.g;orders=g.turn>20?[]:C.plan(g,g.seat,data.orders);if(g.turn>20)tab='cup';tax=data.tax;level=data.level;veto=data.veto}
}catch{g=null}
if(!g)g=C.newGame(173,0,true)
const me=()=>g.towns[g.seat],done=()=>g.turn>20,has=k=>orders.find(a=>a.k===k),spent=()=>orders.reduce((s,a)=>s+a.fee,0)
function save(){
 try{localStorage.setItem(storage,JSON.stringify({g,orders,tax,level,veto}))}catch{toast('Storage unavailable. Keep this tab open.')}
}
function toast(msg){$('#toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3200)}
function modal(label,html){
 $('#details').innerHTML='<div class="heading"><b class="eyebrow">'+label+'</b>'+btn('close','×','close')+'</div>'+html
 if(!$('dialog').open)$('dialog').showModal()
 $('dialog').scrollTop=0
}
function close(){ $('dialog').close() }
function transform(){
 const el=$('#world')
 tx=Math.max(1-zoom,Math.min(0,tx));ty=Math.max(1-zoom,Math.min(0,ty))
 el.style.transform='translate('+tx*100+'%,'+ty*100+'%) scale('+zoom+')'
 el.style.setProperty('--inv',1/zoom)
 $('#atlas').style.touchAction=zoom>1?'none':'pan-y'
}
function focus(x,y,z){zoom=z;tx=.5-zoom*x/1000;ty=.5-zoom*y/900;transform()}
function homeView(id){
 const [x,y]=C.homes[id]
 focus((x+.5)*1000/C.side,(y+.5)*900/C.side,C.side/8)
}
function expansionStatus(t){
 const rule=C.readiness
 const total=C.fill(g,t.id)
 const open=total===C.size
 return '<h3>Expansion readiness</h3>'+line('Home grid',total+' / '+C.size)+
   line('Services · minimum '+rule.coverage+'%',Math.floor(C.coverage(t))+'%')+
   line('Reserve · minimum '+cash(rule.reserve),cash(t.cash))+
   line('Stable rounds after filling',t.ready+' / '+rule.rounds)+
   note((open?'Build on an open square sharing an edge. ':'Finish all 25 home squares first. ')+
    'Base land fee '+cash(C.land(t))+'. '+
    (C.rush(t)?'Expanding early costs another '+cash(C.rush(t))+' per square. ':'No early fee. ')+
    'Keep both minimums for two full rounds after filling. Falling below either restarts the count. Promotion grants arrive after this check.')
}
function streetPanel(i){
 const r=C.edge(g,i)
 if(!r)return
 const planned=orders.some(a=>a.site===i),built=me().roads.includes(i)
 const n=C.network(g,g.seat,planned||built?orders:[...orders,{k:17,site:i}])
 const link=C.traffic(g,me(),n).links.find(e=>e.i===i)
 const status=link?line('Estimated trips',link.trips+' / 40'):note('This street needs a connection to the existing network or a station.','warn')
 modal('Street · '+r.name,'<h1>'+r.a.name+' ↔ '+r.b.name+'</h1>'+status+capacities(n)+
   (built?note('Existing street'):planned?btn('remove:17:'+i,'Remove street from plan','secondary'):
   '<p>Connect both lots without using a building square. Each new street costs $70 per round in upkeep. Buildings cannot span a street.</p>'+stage(17,i))+btn('close','Back to map','secondary'))
}
function foundingBrief(){
 modal('Phase 1 · Rounds 1–6','<h1>A fledgling neighborhood</h1><p>Thirty people share eight homes. One home is vacant. A service center and five short streets connect the original blocks. Your market hall is waiting for a retailer.</p>'+line('Open lots at the start','19 of 25')+line('Starting treasury','$30,000')+'<h3>Choose your first move</h3>'+row('streets','trade','Extend a street','Tap a + on a dashed edge. Both lots keep their building space.')+row('project:21','build','Make room for families','Duplexes add 24 places. Give them street or transit access.')+row('deal:0','cash','Seek a retail buyer','An agreement may attract a tenant. Missed orders cost money.')+btn('needs','Plan for growth','secondary'))
}
function map(){
 $('#markers').style.setProperty('--side',C.side)
 $('#world').classList.toggle('overview',zoom<2.5)
 $('#layer').innerHTML=ic('layers',16)+(labels?'Hide addresses':'Addresses')
 $('#locate').innerHTML=ic('focus',17)
 $('.key').innerHTML=btn('growth',ic('build',17)+C.stagesFor(g)[me().stage].name+' · '+C.fill(g,g.seat)+'/'+C.size)+(g.fledgling&&!done()?btn('streets',editing?'Done':'Streets',editing?'editing':''):'')+btn('traffic',traffic?'Hide traffic':'Traffic')
 $('#markers').innerHTML=board(g,orders,labels,selected,traffic,editing)
 transform()
}
function growth(){
 let t=me(),p=C.progress(g,g.seat),filled=C.fill(g,g.seat)
 let h='<h1>'+(t.stage+1)+' / 10 · '+C.stagesFor(g)[t.stage].name+'</h1>'+expansionStatus(t)
 if(p){
  const check=([key,v,n])=>line((v>=n?'✓ ':'○ ')+key,Math.floor(v).toLocaleString()+' / '+n)
  h+='<h2>Next · '+p.goal.name+'</h2><p>'+p.goal.reward+'. Keep every basic requirement and any one specialty for '+(p.goal.hold===1?'one round':'two consecutive rounds')+'.</p>'+line('Qualifying rounds',t.streak+' / '+p.goal.hold)+'<h3>All required</h3>'+p.basics.map(check).join('')+'<h3>Choose any one path</h3>'+p.paths.map(check).join('')
 }else h+=note('Top stage reached. Four actions per round.')
 h+='<p>Each promotion pays a one-time $2,000 grant. You keep earned stages.</p><h3>Development stages</h3>'+C.stagesFor(g).map((s,i)=>'<p><b>'+(i<=t.stage?'✓ ':'')+(i+1)+'. '+s.name+'</b> · '+s.reward+(i?'<small>'+s.plots+' squares · '+s.pop+' residents · '+s.coverage+'% services · '+s.happy+' satisfaction · '+s.hold+' round'+(s.hold>1?'s':'')+'<br>Either '+s.trade+' deliveries, '+s.green+' green homes or '+s.visits+' outside visits</small>':'')+'</p>').join('')
 modal(t.name+' · City growth',h+btn('close','Back to the city','secondary'))
}
function site(i){
 const q=g.sites[i],pending=orders.find(a=>a.site===i||a.second===i),locked=C.lock(g,g.seat,q)
 selected=i;map()
 if(pending)return modal('Square '+q.name,'<h1>'+pending.name+'</h1>'+note('Planned · '+cash(pending.fee))+btn('remove:'+pending.k+':'+pending.site,'Remove from plan','secondary'))
 if(q.anchor!=null)return site(q.anchor)
 if(q.k!==null){
  if(q.k===-1)return town(q.owner)
  if(q.owner===g.seat&&C.drives(q.k))return modal(q.name+' · Transport','<h1>'+C.works[q.k]+'</h1>'+line('Upkeep',cash(C.maintenance(g.towns[q.owner],q.k)))+trafficReport(C.network(g,g.seat,orders))+btn('needs','Plan for growth','secondary'))
  return modal(C.towns[q.owner]+' · '+q.name,'<h1>'+C.works[q.k]+'</h1><p>'+describe(q.k)+'.</p>'+(g.towns[q.owner].net.offline.some(v=>v.i===i)?note('No route to this building.','warn'):'')+(q.open?line('Built in round',q.open):note('Founding building'))+line('Upkeep',cash(C.maintenance(g.towns[q.owner],q.k)))+(g.fledgling&&q.owner===g.seat&&C.residential(q.k)?'<h3>Households</h3>'+(familyRows(me().households.filter(h=>h.home.site===i))||note('No residents yet.')):'')+(q.k<5?btn('talk:'+q.k,'Meet '+C.owners[q.k],'secondary'):'')+btn('town:'+q.owner,'View city','secondary'))
 }
 if(locked||done())return modal('Square '+q.name,'<h1>'+(q.owner>=0?C.towns[q.owner]:'Open land')+'</h1>'+note(done()?'Match complete':locked)+(q.owner>=0?btn('town:'+q.owner,'Inspect city','secondary'):btn('growth','Review expansion rules','secondary')))
 const fee=q.home<0?C.land(me())+C.rush(me()):0
 modal((q.home<0?'Expansion':'Home grid')+' · '+q.name,'<h1>Build on '+q.name+'</h1><p>'+(q.home<0?'Prices include '+cash(fee)+' for land.'+(C.rush(me())?' This includes a '+cash(C.rush(me()))+' early fee.':'')+' A rival can bid for the same square.':'Choose a permanent project. Placement affects housing and business demand.')+'</p>'+C.plots.map(k=>{
   if(g.fledgling&&k===17)return ''
   let why=C.order(g,g.seat,{k,site:i}).error
   if(why&&C.residential(k))return btn('','<span>'+C.works[k]+'<small>'+why+'</small></span>','entry',true)
   if(why||has(k)&&!C.repeatable(k))return ''
   return row('place:'+k+':'+i,icons[k],C.works[k],describe(k),cash(C.cost[k]+fee))
 }).join(''))
}
function place(k,i,second){
 selected=i;map()
 const q=g.sites[i],outside=q.owner===-1
 if(g.fledgling&&k===23&&second==null){
   const options=C.extensions(g,g.seat,q,orders)
   return modal('Luxury condos · '+q.name,'<h1>Choose the second lot</h1><p>One 84-resident complex uses two adjoining lots. Keep the shared edge clear of streets.</p>'+(options.map(v=>row('pair:'+i+':'+v.i,'build',q.name+' + '+v.name,'One action for both lots',cash(C.cost[k]))).join('')||note('No free adjoining lot.')))
 }
 const bid=outside?'<label>Optional land bid<select id="premium" data-kind="'+k+'"><option value="0">Base price</option><option value="1000">Offer $1,000 extra</option><option value="2000">Offer $2,000 extra</option></select></label><p>Highest offer wins. Ties use a seeded draw. A losing bid is fully released.</p>':''
 modal(q.name+(second!=null?' + '+g.sites[second].name:'')+' · '+(outside?'Expansion':'Home grid'),'<h1>'+C.works[k]+'</h1><p>'+describe(k)+'.</p>'+line('Construction',cash(C.cost[k]))+line('Land',cash(outside?C.land(me()):0))+(outside?line('Early expansion fee',cash(C.rush(me()))):'')+line('Upkeep per round',cash(C.maintenance(me(),k)))+preview(k,i)+bid+'<br>'+stage(k,i,second)+btn('site:'+i,'Other buildings','secondary'))
}
function progressCard(){
 const n=C.fill(g,g.seat),t=me(),ready=n===C.size
 return btn('growth','<div class="line"><b>'+C.stagesFor(g)[t.stage].name+' · '+(t.stage+1)+'/10</b><span>'+n+' / '+C.size+' built</span></div><div class="track">'+Array.from({length:C.size},(_,i)=>'<i class="'+(i<n?'used':'')+'"></i>').join('')+'</div><div class="line"><small>'+(ready?(C.rush(t)?'Stability '+t.ready+'/2 · '+cash(C.rush(t))+' early fee':'Ready to expand · '+cash(C.land(t))+' land fee'):(C.size-n)+' more to unlock expansion')+'</small>'+ic('next',16)+'</div>','growth')
}
function stage(k,site,second){
 if(done())return ''
 if(!C.fixed(k)&&has(k))return btn('remove:'+k,'Remove from plan','secondary')
 const a=C.order(g,g.seat,{k,site,second})
 if(a.error)return note(a.error)
 let full=orders.length>=C.actions(me()),expensive=a.fee>me().cash-spent()
 return primary('add:'+k+(site!=null?':'+site:'')+(second!=null?':'+second:''),full?'All actions reserved':expensive?'Insufficient funds':'Add to plan · '+cash(a.fee),full||expensive)
}
function talk(k,topic=0){
 const t=me(),current=C.estimate(g,t.id,k),customer=C.contract(t,k,g.turn)
 let response=topic===0?(t.decisions[k]||current.reason):topic===1?(
 has(k)?'I see the plan for '+C.works[k].toLowerCase()+'. I can only invest once it actually opens.':current.reason)
 :topic===2?'I can serve '+C.buyers[k]+'. They need ten units a round. If I just signed on, my first shipment leaves next round.':'I compare expected sales, transit access, tax rate and whether I have to relocate. A transit link helps me reach more customers.'
 modal('Meet an entrepreneur','<h1>'+C.owners[k]+'</h1><small>'+C.firms[k]+' · '+(t.firms.includes(k)?'Based in your town':'Independent operator')+'</small><div class="quote">“'+response+'”<small>Simulated conversation · Business records</small></div>'+row('talk:'+k+':1','build','What would bring you here?','Review actual conditions')+row('talk:'+k+':2','trade','Who would buy from you?',C.buyers[k])+row('talk:'+k+':3','cash','How do you compare towns?','Ask about rival offers')+btn('deal:'+k,customer?'View agreement':'Review buyer agreement','secondary'))
}
function deal(k){
 const t=me(),c=C.contract(t,k,g.turn),who=g.towns.find(v=>v.firms.includes(k))
 let h='<h1>'+C.buyers[k]+'</h1>'+line('Product',C.firms[k])+line('Operator',C.owners[k])+line('Current base',who?.name||'No tenant yet')
 if(c)h+=note('Signed · Rounds '+c.start+'–'+c.end)
 else if(!done())h+=note('10 units per round · Rounds '+(g.turn+1)+'–'+Math.min(20,g.turn+3)+'. Pay '+cash(C.guarantee(t))+' now to guarantee the order.','')
 h+='<p>Earn $160 per delivered unit in local fees. Pay $55 per missing unit. A buyer helps attract a firm but delivery is your risk.</p>'
 if(!t.firms.includes(k))h+=note('No local operator yet. Your contract counts even if no one opens.','warn')
 if(!c)h+=stage(k+12)
 modal('Independent buyer',h+btn('talk:'+k,'Speak with '+C.owners[k],'text'))
}
const desc=['Attract a retail operator','Manufacturing · Keep away from housing','Attract designers and support hotels','Needs an active retail supplier','Needs design studios','Serve 45 more people, 55 from Borough','Single homes','Boost adjacent housing and attract visitors','Open a cooling gym','Hand out water this round','Attract visitors for one round','Raise demand for adjacent businesses and protect shipments']
Object.assign(desc,{11:'85 trips · Connect buildings within two blocks',17:'40 trips · Link to town hall, station or connected street'})
for(const service of C.services.slice(1))desc[service.k]='Required above '+service.base+' residents · +'+service.places+' each'
for(const [k,h] of Object.entries(C.homesByType))desc[k]=h.description
function describe(k){
 if(g.fledgling&&k===17)return 'Shared edge · 40 trips · No building lot needed'
 const service=me().net.limits.find(v=>v.k===k)
 if(service)return (service.base?'Required above '+service.base:'Basic services')+' · +'+service.each+' residents'
 if(!C.residential(k))return desc[k]
 const h=C.homesByType[k]
 return (g.fledgling&&k===23?'Two lots · ':'')+'Max '+C.homePlaces(k)+' residents · '+h.units+' units × '+h.perUnit+' people · '+desc[k]
}
function capacityCard(n=C.network(g,g.seat,orders)){
 const gap=C.bottlenecks(n,me().pop+1)
 if(g.fledgling&&n.homes===me().net.homes&&!C.households.vacancies(g,me(),C.homesByType).length&&n.homes>me().pop)gap.push('a vacant home')
 return btn('needs','<div class="line"><b>Population limit · '+n.growth+'</b>'+ic('next',16)+'</div>'+capacities(n)+'<small>'+(n.offline.length?n.offline.length+' without access · ':'')+(gap.length?'Need '+gap.join(', '):'Room for '+(n.growth-me().pop)+' more residents')+'</small>','growth capacity')
}
function capacities(n){
 return '<div class="capacities">'+[['Housing',n.homes],['Services',n.civic],['Movement',n.mobility]].map(([label,v])=>'<span class="'+(v===n.growth?'limit':'')+'">'+label+'<b>'+v+'</b></span>').join('')+'</div>'
}
function trafficReport(n,pop=me().pop){
 const road=C.traffic(g,me(),n,me().visits,pop)
 return '<h3>Traffic estimate</h3>'+line('Residents + recent visits',pop+me().visits)+'<p>Green squares have access. Over 100% slows travel, reduces road safety and can deter visitors. Build a parallel route or a station near busy blocks.</p>'+road.links.map(e=>line(C.works[e.k]+' · '+e.name,e.trips+' / '+e.capacity+(e.load>1?' · Overloaded':''))).join('')+btn('traffic',traffic?'Hide traffic':'Show traffic on map','secondary')
}
function needs(target){
 const n=C.network(g,g.seat,orders),next=me().pop+1
 target=target||Math.max(next,n.homes)
 let h='<h1>Plan for growth</h1>'+line('Residents today',me().pop)+capacities(n)+'<p>Capacity includes planned projects if they succeed. Residents decide whether to move.</p>'
 h+='<label>Target population<select id="target">'+[...new Set([next,n.homes,...n.limits.map(v=>v.limit+1),...n.limits.map(v=>v.base+1),target])].filter(v=>v>=me().pop).sort((a,b)=>a-b).map(v=>'<option '+(v===target?'selected':'')+' value="'+v+'">'+v+(v===n.homes?' · Fill housing':'')+'</option>').join('')+'</select></label>'
 for(const s of C.requirements(n,target)){
   h+=row('project:'+s.k,icons[s.k],C.works[s.k]+' · '+s.n+' / '+s.required+' required',s.label+' covers '+s.limit+' · +'+s.each+' each',s.missing?'Add '+s.missing:'✓')
 }
 if(target>n.homes)h+=row('nav:build','build','Housing','Compare four types',target-n.homes+' short')
 const trips=Math.max(0,target-n.mobility)
 h+='<h3>Travel · '+(trips?trips+' trips short':'Covered')+'</h3>'+row('project:17','trade','Street','+40 trips · Link to hall, station or street',trips?'Add '+Math.ceil(trips/40):'')+row('project:11','trade','Transit station','+85 trips · Reaches two blocks',trips?'Or '+Math.ceil(trips/85):'')
 h+=g.fledgling?'<p>Buildings need a connected street along one side or transit within two steps. Streets join at their endpoints. Each added segment uses one action and no lot.</p>':'<p>Buildings need an edge beside town hall or a connected street, or a station within two blocks. Count horizontal and vertical steps.</p>'
 if(n.offline.length)h+=note('Without access · '+n.offline.map(v=>C.works[v.k]+' '+v.name).join(', '),'warn')
 modal('City planning',h+trafficReport(n,Math.min(target,n.growth))+btn('close','Back to map','secondary'))
}
function preview(k,i){
 const n=C.network(g,g.seat,[...orders,{k,site:i}])
 const road=C.traffic(g,me(),n,me().visits,n.growth)
 return (road.peak>1?note('At capacity with recent visits, '+road.links[0].name+' could reach '+Math.round(road.peak*100)+'% traffic.','warn'):'')+(n.offline.some(v=>v.i===i)?note('No route yet. You pay upkeep but get no benefit until connected.','warn'):'')+'<h3>Planned population limit · '+n.growth+'</h3>'+capacities(n)
}
function project(k){
 if(g.fledgling&&k===17)return dispatch('streets')
 if(C.fixed(k)){
    let sites=C.choices(g,g.seat,k,orders)
    if(heldUnique(k))return site(C.held(g,g.seat,k).i)
    if(has(k)&&!C.repeatable(k))return site(has(k).site)
    return modal('Choose a square','<h1>'+C.works[k]+'</h1><p>'+describe(k)+'. Select a square by address or tap it on the map.</p>'+(sites.length?sites.map(q=>row('place:'+k+':'+q.i,icons[k],q.name,q.home<0?'Outside · Land included':'Home grid',cash(C.cost[k]+(q.home<0?C.land(me())+C.rush(me()):0)))).join(''):note(k===23?'Requires City stage and a free lot within two blocks of both town hall and an existing station.':'No eligible square this round.'))+btn('close','Back to map','secondary'))
 }
 modal('Public program','<h1>'+C.works[k]+'</h1><p>'+describe(k)+'.</p>'+line('Setup',cash(C.cost[k]))+(k===8&&C.conflict(g)?note('Opening the gym cancels practice.','warn'):'')+'<br>'+stage(k))
}
function heldUnique(k){return C.fixed(k)&&!C.repeatable(k)&&C.held(g,g.seat,k)}
function economyCard(){
 if(!g.fledgling)return ''
 const t=me(),e=t.report?.economy,s=C.households.census(t)
 const summary=e?e.leakage+'% spent outside town':t.households.length+' households · '+t.pop+' residents'
 return btn('economy','<div class="line"><span class="eyebrow">Neighborhood economy</span>'+ic('next',17)+'</div><h2>'+summary+'</h2>'+
   (e?flowBar(e)+'<small>'+cash(e.local)+' kept local · '+cash(e.inbound)+' from visitors</small>':'<small>'+s.local+' work here · '+s.away+' commute · '+s.seeking+' seeking work</small>'),'economy')
}
function flowBar(e){
 return '<div class="flow">'+[e.local,e.rivals,e.region].map(v=>'<i style="width:'+100*v/(e.total||1)+'%"></i>').join('')+'</div>'
}
function familyRows(list){
 return list.map(h=>row('family:'+h.id,'people',h.name+' household',h.home.key+' · '+h.members.length+' residents',h.last?(h.last.change>0?'+':'')+cash(h.last.change):'New')).join('')
}
function economyPanel(){
 const t=me(),e=t.report?.economy,s=C.households.census(t)
 let html='<h1>Neighborhood economy</h1>'
 if(e){
   html+='<h3>Where residents spent '+cash(e.total)+' · Round '+(g.turn-1)+'</h3>'+flowBar(e)+
    line('In town',cash(e.local))+line('In rival towns',cash(e.rivals))+line('In the wider region',cash(e.region))+
    '<p>Groceries and outings only. Rent, utilities and commuting are separate.</p>'
   for(const v of g.towns)if(v.id!==t.id&&e.byTown[v.id])html+=line('↳ '+v.name,cash(e.byTown[v.id]))
   html+=line('Visitor purchases here',cash(e.inbound))+line('Sales tax collected',cash(Math.floor((e.local+e.inbound)*.08)))+line('Households drawing on savings',e.stress)
   if(!done())html+=!t.firms.includes(0)?row('deal:0','cash','Attract a retailer','Compare buyer terms. An empty market cannot sell groceries.'):row('project:7','heart','Attract outings','Compare park sites near connected homes.')
 }else html+=note('Resolve the first round to follow grocery purchases, outings and taxes across towns.')
 const open=C.households.vacancies(g,t,C.homesByType).length
 html+='<h3>Current residents · '+t.pop+'</h3>'+line('Occupied homes',t.households.length)+line('Vacant connected homes',open)+line('Local jobs held',s.local)+line('Commuters',s.away)+line('Looking for work',s.seeking)+line('Household savings',cash(s.savings))+
 '<h3>Households · change in savings</h3><p>Select a household to see jobs, spending decisions and its last budget.</p>'+familyRows(t.households)+btn('close','Back to town','secondary')
 modal('People & spending',html)
}
function familyPanel(id){
 const h=me().households.find(v=>v.id===id)
 if(!h)return economyPanel()
 const b=h.last
 let html='<h1>'+h.name+' household</h1>'+line(C.works[h.home.k],h.home.key)+line('Residents',h.members.length+' / '+h.home.size)+line('Monthly rent',cash(h.home.rent))+line('Savings balance',cash(h.savings))+
 '<h3>Residents</h3>'+h.members.map(p=>line(p.name,p.role==='Worker'?(p.job===null?'Seeking work':(p.job===-1?'Regional job':g.towns[p.job].name)+' · '+cash(p.wage)):p.role+(p.wage?' · '+cash(p.wage):''))).join('')
 if(b){
   html+='<h3>Round '+b.round+' · '+g.towns[b.from].name+'</h3>'+line('Opening savings',cash(b.opening))+line('Wages and pensions',cash(b.income))+line('Income tax',cash(-b.tax))+line('Rent',cash(-b.rent))+line('Utilities',cash(-b.utilities))+line('Commuting',cash(-b.travel))
   for(const p of b.purchases)html+=line(p.reason+(p.dest<0?'':' · '+g.towns[p.dest].name),cash(-p.cost))
   if(b.moving)html+=line('Moving expenses',cash(-b.moving))
   html+=line('Change in savings',cash(b.change))+line('Closing savings',cash(b.closing))
   if(b.change<0)html+=note('Expenses exceeded income this round.','warn')
 }else html+=note('This household will settle its first budget next round.')
 modal('Household ledger',html+btn('economy','All households','secondary'))
}
function taxPanel(){
 const property=C.propertyTax(me())
 const incomeTax=g.fledgling?me().households.reduce((n,h)=>n+C.households.tax(h,tax),0):me().pop*tax*2
 modal('Finance','<h1>City budget</h1>'+line('Treasury',cash(me().cash))+line('Planned spending',cash(spent()))+'<label>Local tax rate<select id="tax" '+(done()?'disabled':'')+'>'+Array.from({length:16},(_,i)=>'<option value="'+i+'" '+(i===tax?'selected':'')+'>'+i+'%</option>').join('')+'</select></label><p>'+(g.fledgling?'Income tax applies to wages. Estimates use current jobs before hiring and migration.':'Each percentage point raises $2 per resident each round.')+' Higher taxes reduce affordability and business margins.</p>'+line('Residential tax',cash(incomeTax))+line('Single-home property tax',cash(property.income))+'<p>'+property.occupied+' of '+property.total+' connected single homes occupied at $90 each per round. '+(g.fledgling?'Based on occupied units.':'Estimated from current population before migration.')+' The local rate is separate.</p>'+line('Condo levy',cash(property.condos))+line('Other property taxes',cash(me().build.filter(k=>k!==6&&k!==17).length*85))+line('Existing upkeep',cash(C.operating(me())))+btn('close','Done','secondary'))
}
function influence(){
 const t=me()
 const flows=g.towns.filter(v=>v.id!==t.id).map(v=>{
   const a=C.influence(g,t.id,v.id)
   return '<h3>'+v.name+'</h3>'+line('Visits to us',a.visits+' / '+a.outbound)+line('Share of away trips',a.share===null?'No away trips':Math.round(a.share)+'%')+line('Sales here',cash(a.spending))
 }).join('')
 modal('Influence · Last three rounds','<h1>Who comes to us?</h1><p>For each rival town, see how many of its trips outside town came here. A free visit may generate no sales. A family can change its routine without moving.</p>'+flows+note('Observed visits only. No office, ownership or bonus points are awarded.')+btn('close','Back to town','secondary'))
}
function town(i){
 const t=g.towns[i]
 modal('Settlement · '+(i===g.seat?'You':'Rival'),'<h1>'+t.name+'</h1>'+line('Population',t.pop)+line('Satisfaction',t.happy+'%')+line('Tax rate',t.tax+'%')+line('Services',C.capacity(t)+' places')+'<h3>Private firms</h3>'+(t.firms.map(k=>row('talk:'+k,icons[k],C.owners[k],C.firms[k])).join('')||'<p>Still seeking investment.</p>')+'<h3>Public projects</h3><p>'+(t.build.map(k=>C.works[k]).join(' · ')||'Home settlement')+'</p>'+btn('center:'+i,'Center map','secondary'))
}
function officials(){
 modal('Recreation director','<h1>Elena Park</h1><div class="quote">“I can open the gym during a heat wave. Moving a booked practice needs extra authority.”</div>'+line('Budget limit','$1,500')+'<label>Authority<select id="authority" '+(done()?'disabled':'')+'>'+['Advise','Routine only','Local changes','Major changes'].map((s,i)=>'<option value="'+i+'" '+(level===i?'selected':'')+'>'+i+' · '+s+'</option>').join('')+'</select></label><p>Level 2 opens an idle gym, level 3 can cancel practice. The director uses one available action and $1,200 only when both are available. Your explicit cooling orders take priority.</p>'+ (C.heat(g)?note(C.conflict(g)?'Practice is booked. Level 3 required.':'The gym is free. Level 2 required.')+btn('veto',veto?'Allow delegation':'Block delegation this round','secondary'):'')+btn('close','Done','primary'))
}
function automatic(){return C.heat(g)&&!veto&&!has(8)&&!has(9)&&level>=(C.conflict(g)?3:2)&&orders.length<C.actions(me())&&me().cash-spent()>=1200}
function review(){
 let reserved=spent()+(automatic()?1200:0)
 modal('Round '+g.turn+' / 20','<h1>Review your plan</h1><p>All four towns act together. Signed deliveries begin next round. This close is final.</p>'+orders.map(a=>row('remove:'+a.k+':'+a.site,icons[a.k]||'trade',a.name,cash(a.fee)+' · '+a.detail,'Undo')).join('')+(automatic()?row('veto','sun','Elena · Cooling gym','$1,200 · Delegated','Veto'):'')+(!orders.length&&!automatic()?note('No new orders. Existing services and contracts continue.'):'')+capacityCard()+line('Tax policy',tax+'%')+line('Funds after commitments',cash(me().cash-reserved))+(me().contracts.some(c=>c.end>=g.turn)?'<p>Outstanding buyer agreements will settle.</p>':'<br>')+primary('resolve:'+g.turn,'Resolve round '+g.turn+' '+ic('arrow',18)))
}
function results(){
 let t=me(),rep=t.report,log=g.logs.at(-1)
 if(!rep)return rules()
 let h='<h1>'+((rep.news[0]||'The city settles in').split(' · ').at(-1))+'</h1>'+line('Migration',(rep.change>=0?'+':'')+rep.change+' people')+line('Visits',t.visits)+line('Satisfaction',t.happy+'%')+(rep.news.slice(1).map(n=>note(n)).join(''))
 if(g.fledgling&&log.turn===6)h+='<h3>First six rounds</h3>'+line('Residents','30 → '+t.pop)+line('Treasury','$30,000 → '+cash(t.cash))+line('Occupied lots','6 → '+C.fill(g,g.seat))+line('Satisfaction','65% → '+t.happy+'%')
 h+=economyCard()+'<h3>Town ledger</h3>'+line('Opening funds',cash(rep.before))+rep.ledger.map(([name,n])=>line(name,cash(n))).join('')+line('Closing funds',cash(rep.after))+'<h3>Across the city</h3>'+log.plans.map((a,i)=>i===g.seat?'':'<p><b>'+C.towns[i]+'</b> · '+(a.join(', ')||'Held steady')+'</p>').join('')+primary('close',done()?'See the winner':'Plan round '+g.turn)
 modal('City Journal · Round '+log.turn,h)
}
function rules(){
 modal('Field guide','<h1>Win the City Grid</h1><p>Manage a town against three simulated cities. You start with three actions each round. The highest score after 20 rounds wins.</p><h3>Start inside your grid</h3><p>Choose any + square to build. Each 5×5 neighborhood starts 15 empty squares from the nearest rival boundary. Town hall counts toward your 25 squares. Only permanent projects count. After filling the grid, expand along shared edges. Hold 95% service coverage and $4,000 for two full rounds to avoid a $3,000 early fee per square. Housing beside parks helps satisfaction. Workshops beside housing hurt it. Businesses near transit attract more demand. Secure an independent buyer in Trade.</p><h3>Grow your population</h3><p>'+(g.fledgling?'Choose Streets and tap a dashed edge to serve both lots. Add housing beside it.':'Try single homes, a service center and a street on three squares bordering town hall.')+' Tap the population limit for the next requirements. A ! marks a disconnected site.</p><h3>Three equal measures</h3>'+note('Satisfaction · Average weighted by residents each round.<br><br>Delivery · Percentage of contracted units filled. Scores zero until at least 20 units have come due.<br><br>Services · Share of total demand served. Each resident needs one place.')+'<p>Exact scores decide. Ties favor higher satisfaction, then shared victory. Single homes earn $90 per occupied home per round. Other buildings and parks earn $85 per square. Your starting cash is $30,000. Recover from a deficit through emergency aid with a service penalty.</p><p>Zoom and drag the map. Select a plus sign to build. Scores, rivals and negotiations use local rules. Progress saves in this browser.</p>'+primary('close','Back to the city')+btn('new','New match','text'))
}
function standings(){
 const r=C.ranking(g),best=r[0],victors=r.filter(x=>x.total===best.total&&x.a===best.a)
 return title(done()?'Final standings':'Round '+g.turn+' of 20',done()?(victors.length===1?C.towns[best.id]+' wins!':'Shared victory'):'Standings')+(done()?note('Champion · '+victors.map(v=>C.towns[v.id]).join(' & ')):'')+r.map((x,i)=>row('score:'+x.id,'cup',(i+1)+'. '+C.towns[x.id],x.id===g.seat?'Your town':'Rival',x.total.toFixed(2))).join('')+'<p>Three equally weighted measures. Select a town to see its record.</p>'+btn('rules','How scoring works','text')+(done()?primary('new','Play another match'):'')
}
function paint(paintMap=false){
 const t=me(),p=t.report
 map(paintMap)
 $('#metrics').innerHTML=[['budget','cash','Treasury',cash(t.cash)],['nav:people','people','Residents',t.pop],['nav:people','heart','Satisfaction',t.happy+'%'],['nav:cup','cup','Score',C.score(t).total.toFixed(1)],['rules','paper','Round',Math.min(g.turn,20)+' / 20']].map(([a,i,k,v])=>btn(a,'<span class="statlabel">'+ic(i,14)+k+'</span>'+v)).join('')
 $('nav').innerHTML=['paper','build','trade','people','cup'].map((n,i)=>btn('nav:'+n,ic(n)+['Today','Develop','Trade','People','Score'][i],tab===n?'active':'')).join('')
 let out=''
 if(tab==='paper'){
   let event=C.events[g.turn],news=event||(p?'The City Journal':g.fledgling?'A fledgling neighborhood':'Build your first block')
   out=title(done()?'Match complete':'Round '+g.turn+' &nbsp; / &nbsp; Planning',t.name)+progressCard()+capacityCard()
   out+=btn(done()?'results':event?'event':p?'results':g.fledgling?'founding':'focus','<span class="eyebrow">'+(event?'Regional bulletin':p?'Round '+(g.turn-1)+' report':'Getting started')+'</span><h2>'+news+'</h2><small>'+(event?'Review the situation':p?'Open your ledger':g.fledgling?'30 residents · 9 homes · Choose an opening move':'Select a + square beside your town hall')+' →</small>','intro')
   out+=economyCard()
   if(orders.length)out+='<h3>Planned orders</h3>'+orders.map(a=>row('remove:'+a.k+':'+a.site,icons[a.k]||'trade',a.name,a.detail+' · '+cash(a.fee),'Undo')).join('')
   if(!done()&&p?.news.length)out+=note(p.news[0])
   out+='<h3>City desk</h3>'+row('nav:build','build','Construction','Compare projects and choose a square')+row('influence','people','Your influence','Where visitors come from · Last 3 rounds')+row('nav:trade','trade','Buyer agreements',t.delivered+' / '+t.due+' units delivered · 20 due to qualify')+row('staff','people','Elena Park','Recreation director · Level '+level)+row('rules','cup','How to win','20 rounds · Three rival towns')
 }else if(tab==='build'){
   out=title('Public works','Develop the city')+progressCard()+capacityCard()+'<p>Choose a permanent square or a one-round program. Private operators choose where to invest. Each project uses one action.</p>'+[...C.plots,10,...(C.heat(g)?[8,9]:[])].map(k=>row('project:'+k,icons[k],C.works[k],describe(k),has(k)&&!C.repeatable(k)?'Planned':t.build.includes(k)&&!C.repeatable(k)?'Built':cash(C.cost[k])+(k<3?'+':''))).join('')
 }else if(tab==='trade'){
   out=title('City exchange','Trade & investment')+'<p>Secure an outside buyer. A guarantee helps attract a tenant but missed deliveries cost you money.</p><h3>Independent buyers</h3>'+C.buyers.map((b,k)=>row('deal:'+k,icons[k],b,C.firms[k],has(12+k)?'Planned':C.contract(t,k,g.turn)?'Signed':cash(C.guarantee(t)))).join('')+'<h3>Meet the operators</h3>'+C.owners.map((b,k)=>row('talk:'+k,icons[k],b,C.firms[k],g.towns.find(v=>v.firms.includes(k))?.name||'Available')).join('')
 }else if(tab==='people'){
   out=title('Town census','Residents & staff')+economyCard()+capacityCard()+row('influence','trade','Your influence','Visits and spending')+row('staff','people','Elena Park','Set decision authority')+row('budget','cash','Tax policy',tax+'% · Edit budget')+line('Housing',t.pop+' / '+C.housing(t))+line('Service places',C.capacity(t))+line('Visitors last round',t.visits)
   if(p&&!g.fledgling)out+=note('Visitors spent '+cash(p.trips.reduce((a,v)=>a+v.spend,0))+'. '+p.trips.filter(v=>!v.spend).length*10+' visited without spending.')+C.towns.map((n,i)=>line(n,p.trips.filter(v=>v.from===i).length*10+' visits')).join('')
   out+='<h3>Living conditions</h3>'+(t.factors?t.factors.map((v,i)=>meter(names[i],v)).join(''):'<p>Your first census arrives after round one.</p>')
 }else out=standings()
 $('#content').innerHTML=out
 let left=C.actions(me())-orders.length-Number(automatic())
 $('footer').innerHTML=done()?primary(tab==='cup'?'new':'nav:cup',tab==='cup'?'Start another match':'View final standings'):'<div class="line"><b><span class="dots">'+Array.from({length:C.actions(me())},(_,i)=>'<i style="opacity:'+(i<left?1:.22)+'"></i>').join('')+'</span>'+left+' actions left</b><small>'+cash(spent()+(automatic()?1200:0))+' reserved</small></div>'+primary('review','Review round '+g.turn+' '+ic('arrow',18))
}
function dispatch(action){
 const [cmd,arg,more]=action.split(':'),n=Number(arg)
 switch(cmd){
 case 'close':return close()
 case 'nav':close();tab=arg;paint();$('#content').scrollTop=0;if(innerWidth<=830)$('aside').scrollIntoView();return
 case 'influence':return influence()
 case 'needs':return needs()
 case 'growth':return growth()
 case 'place':return place(n,+more)
 case 'site':return site(n)
 case 'town':return town(n)
 case 'deal':return deal(n)
 case 'talk':return talk(n,Number(more)||0)
 case 'rules':return rules()
 case 'staff':return officials()
 case 'economy':return economyPanel()
 case 'family':return familyPanel(n)
 case 'budget':return taxPanel()
 case 'founding':return foundingBrief()
 case 'pair':return place(23,n,+more)
 case 'edge':return streetPanel(n)
 case 'streets':editing=!editing;close();map();$('#atlas').scrollIntoView({block:'nearest'});if(editing)toast('Tap a + on a dashed edge to add a street.');return
 case 'project':return project(n)
 case 'review':return review()
 case 'veto':veto=!veto;save();paint();return officials()
 case 'results':return results()
 case 'score':{
  let t=g.towns[n],x=C.score(t)
  return modal('Score breakdown','<h1>'+t.name+'</h1>'+meter('Satisfaction',x.a)+meter('Delivery',x.b)+meter('Services',x.c)+note(t.delivered+' of '+t.due+' units delivered. '+(t.due<20?'Needs '+(20-t.due)+' more units due to qualify.':'Qualified.'))+line('Mean score',x.total.toFixed(3))+btn('rules','Scoring guide','secondary'))}
 case 'event':return brief(); case 'interpret':return interpret()
 case 'add':{
  let a={k:n,second:action.split(':')[3]===undefined?undefined:+action.split(':')[3],site:more===undefined?undefined:+more,premium:Number($('#premium')?.value||0)}
  try{orders=C.plan(g,g.seat,[...orders,a])}catch(e){return modal('Order unavailable','<h2>'+e.message+'</h2>'+btn('close','Go back','secondary'))}
  close();selected=-1;save();paint();toast('Added · '+orders.at(-1).name);return}
 case 'remove':orders=orders.filter(a=>a.k!==n||(more!==undefined&&String(a.site)!==more));selected=-1;save();paint();if(editing)close();else if($('dialog').open)review();return
 case 'resolve':
  if(n!==g.turn||done())return
  g=C.resolve(g,{turn:n,orders,tax,level,veto})
  orders=[];editing=false;veto=false;selected=-1;tab=done()?'cup':'paper';save();paint(true);$('#content').scrollTop=0
  if(done())modal('Match complete',standings());else results()
  return
 case 'new':return modal('City Grid','<h1>New match</h1><p>Starting a match replaces this browser’s current save. Play 20 simultaneous turns against three local rivals.</p><label>Starting neighborhood<select id="mode"><option value="small">Fledgling · 30 residents</option><option value="classic">Classic · 200 residents</option></select></label><label>Map seed<input type="number" id="seed" min="1" max="999999" value="'+(Math.floor(Math.random()*999998)+1)+'"></label><label>Home settlement<select id="seat">'+C.towns.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></label>'+primary('start','Start new match')+btn('close','Keep current match','secondary'))
 case 'start':{
  let seed=Number($('#seed').value)
  if(!Number.isInteger(seed)||seed<1||seed>999999){$('#seed').reportValidity();return}
  editing=false;traffic=false;g=C.newGame(seed,+$('#seat').value,$('#mode').value==='small');orders=[];tax=9;level=1;veto=false;selected=-1;tab='paper';filter=-1;labels=false
  homeView(g.seat);save();close();paint(true);$('#content').scrollTop=0;return}
 case 'traffic':traffic=!traffic;close();map();$('#atlas').scrollIntoView({block:'nearest'});return
 case 'layers':labels=!labels;map();return
 case 'filter':filter=filter===n?-1:n;map();return
 case 'center':case 'focus':close();{
 homeView(cmd==='focus'?g.seat:n)
 };$('#atlas').scrollIntoView({block:'nearest'});return
 case 'reset':focus(500,450,1);return
 case 'plus':case 'minus':focus((.5-tx)*1000/zoom,(.5-ty)*900/zoom,Math.min(6,Math.max(1,zoom+(cmd==='plus'?.5:-.5))));return
 }
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-act]')
 if(b&&!b.disabled)dispatch(b.dataset.act)
})
document.addEventListener('change',ev=>{
 if(ev.target.id==='target')return needs(+ev.target.value)
 if(ev.target.id==='tax'){tax=+ev.target.value;save();paint();taxPanel()}
 if(ev.target.id==='authority'){level=+ev.target.value;save();paint();officials()}
 if(ev.target.id==='premium'){
  const b=$('dialog [data-act^="add:"]')
  if(b&&!b.disabled){
    const a=C.order(g,g.seat,{k:+ev.target.dataset.kind,site:selected,premium:+ev.target.value})
    b.textContent='Add to plan · '+cash(a.fee)
  }
 }
})
let drag=null
const atlas=$('#atlas')
atlas.onpointerdown=e=>{
 if(zoom<=1||e.target.closest('.toolbar,.key,.zooms'))return
 drag=[tx,ty,e.clientX,e.clientY];
}
atlas.onpointermove=e=>{
 if(!drag||!e.buttons)return
 if(!atlas.hasPointerCapture(e.pointerId)){
   if(Math.hypot(e.clientX-drag[2],e.clientY-drag[3])<6)return
   atlas.setPointerCapture(e.pointerId)
 }
 tx=drag[0]+(e.clientX-drag[2])/$('#world').clientWidth
 ty=drag[1]+(e.clientY-drag[3])/$('#world').clientHeight
 transform()
}
atlas.onpointerup=atlas.onpointercancel=atlas.onlostpointercapture=()=>drag=null
homeView(g.seat)
paint(true)

function brief(){
 modal('Regional bulletin','<h1>'+C.events[g.turn]+'</h1><label>Your proposal<input id="proposal" placeholder="What would you like to do?" maxlength="240"></label>'+primary('interpret','Check commitments')+'<div id="preview"></div>'+btn('staff','Consult Elena Park','secondary')+btn('close','Continue without new orders','text'))
}
function interpret(){
 const text=$('#proposal').value.toLowerCase()
 const terms=[[/duplex/,21],[/apartment/,22],[/condo/,23],[/street|road/,17],[/school/,18],[/clinic/,19],[/fire/,20],[/market|retail/,0],[/workshop/,1],[/design/,2],[/kitchen/,3],[/hotel/,4],[/power|grid|electric/,5],[/housing|homes/,6],[/park|shade/,7],[/gym|cooling|shelter/,8],[/water|bottle/,9],[/fair|festival|event/,10],[/bus|shuttle|transit|freight/,11]]
 const types=terms.filter(([re,k])=>re.test(text)&&(![8,9].includes(k)||C.heat(g))).map(([,k])=>k)
 $('#preview').innerHTML=types.length?'<p>Matching public works. Check details and add each order separately. Custom terms are not applied.</p>'+types.map(k=>row('project:'+k,icons[k],C.works[k],describe(k),cash(C.cost[k]))).join(''):note('No matching project in this prototype. You can review public works or keep your current plan.')+btn('nav:build','Review public works','text')
}
