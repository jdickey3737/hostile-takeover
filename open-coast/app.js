'use strict'
const C=Coast,$=selector=>document.querySelector(selector),storage='open-coast-v1'
const paths={
 fish:'M2 12q8-12 17 0-9 12-17 0Zm17 0 3-5v10Zm-12 0h.4M9 7l4-4 2 5',
 timber:'m12 2 7 9h-3l5 7H3l5-7H5Zm0 16v4',
 crops:'M12 22V6m0 2Q6 4 12 1q6 3 0 7m0 6Q4 14 4 7q8 0 8 7m0 6Q4 20 4 13q8 0 8 7m0-6q8 0 8-7-8 0-8 7m0 6q8 0 8-7-8 0-8 7',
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
const icons=['fish','timber','crops','build','anchor','sun','build','timber','heart','sun','people','trade']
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
let g,orders=[],tab='paper',tax=9,level=1,veto=false,zoom=1,tx=0,ty=0,filter=-1,labels=false,selected=-1,timer
try{
 let data=JSON.parse(localStorage.getItem(storage))
 if(data?.g?.turn){g=data.g;orders=g.turn>20?[]:C.plan(g,g.seat,data.orders);if(g.turn>20)tab='cup';tax=data.tax;level=data.level;veto=data.veto}
}catch{g=null}
if(!g)g=C.newGame()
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
function map(paint=false){
 if(paint)landscape($('canvas'),g)
 $('#layer').innerHTML=ic('layers',16)+(labels?'Resource stock':'Resource map')
 $('#locate').innerHTML=ic('focus',17)
 $('.key').innerHTML=C.resources.map((n,k)=>'<button aria-label="Filter '+n+'" data-act="filter:'+k+'" class="'+(filter>=0&&filter!==k?'muted':'')+'">'+ic(icons[k],17)+n+'</button>').join('')
 $('#markers').innerHTML=g.sites.map((q,i)=>{
   const k=q.type
   if(filter>=0&&filter!==k)return ''
   return '<button class="resource res'+k+(q.owner>=0?' owned':'')+(orders.some(a=>a.site===i)||selected===i?' selected':'')+'" data-act="site:'+i+'" aria-label="'+q.name+', '+C.resources[k]+', '+(q.owner<0?'open':C.towns[q.owner])+'" style="left:'+q.x/10+'%;top:'+q.y/9+'%;--color:'+C.colors[q.owner]+'">'+(labels?q.stock:ic(icons[k]))+'</button>'
 }).join('')+C.homes.map(([x,y],i)=>'<button data-act="town:'+i+'" style="left:'+x/10+'%;top:'+(y-(i>1?5:58))/9+'%;--color:'+C.colors[i]+'" class="town '+(i===g.seat?'mine':'')+'"><i class="dot"></i>'+C.towns[i]+(i===g.seat?'<span>YOU</span>':'')+'</button>').join('')
 transform()
}
const picture='<svg viewBox="0 0 340 150" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><defs><linearGradient id="sky"><stop stop-color="#fce5b6"/><stop offset="1" stop-color="#f9bb70"/></linearGradient></defs><path fill="url(#sky)" d="M0 0h340v150H0z"/><circle cx="267" cy="52" r="35" fill="#fff3ba"/><path fill="#deb279" d="m140 108 56-21 21 3 35-18 28 9 60-22v67z"/><path fill="#74abad" d="M120 150q44-5 63-43l157-6v49Z"/><path fill="#347b81" d="m175 150 54-15 47 1 64-13v27z"/><path fill="#305751" d="m183 126 59-10 26-20 34-2 38-21v48Z"/><path fill="#fdf1d5" d="M270 100l5-60h17l5 60z"/><path fill="#d65936" d="m271 86 2-16h21l2 16zm3-28 1-16h17l1 16z"/><path fill="#244947" d="M271 44h25v4h-25zm3-12h19v11h-19zM280 89h6v11h-6z"/><path fill="#ffda6c" d="M278 34h11v7h-11z"/><path fill="#9a4328" d="m270 32 13-11 14 11z"/><path d="M219 43q6-4 13 1 3-7 11-7m-47 24q6-2 10 1 3-6 9-6" stroke="#563f30" stroke-width="2" fill="none"/><path d="M177 150v-8h20v-6h30v-6h44v5h-38v7h-27v8M221 129h5v21h-5m43-27h4v24h-4" fill="#4c3830"/><path fill="#224f45" d="m310 102 14-54 15 54zM289 117l17-47 13 46z"/></svg>'
function stage(k,site){
 if(done())return ''
 if(has(k))return btn('remove:'+k,'Remove from plan','secondary')
 const a=C.order(g,g.seat,{k,site})
 if(a.error)return note(a.error)
 let full=orders.length>=3,expensive=a.fee>me().cash-spent()
 return primary('add:'+k+(site!=null?':'+site:''),full?'All actions reserved':expensive?'Insufficient funds':'Add to plan · '+cash(a.fee),full||expensive)
}
function site(i){
 let q=g.sites[i],k=q.type,a=C.order(g,g.seat,{k,site:i}),d=C.reach(g,g.seat,q)
 selected=i;map()
 let h='<h1>'+q.name+'</h1>'+meter(['Fish stock','Forest cover','Soil yield'][k],q.stock)+line('Access distance',d+' m')+line('Natural recovery','+'+C.renew[k]+' / round')+'<p>'+['A public dock lets fishing crews land here. A buyer can make the difference between a working harbor and an empty wharf.','A forest road opens logging access. Timber grows back slowly. Intensive harvest can hurt local living conditions.','Irrigation brings farms within reach. Dry years reduce yields.'][k]+'</p>'
 if(q.owner<0){
  h+='<h2>'+C.works[k]+'</h2>'+line('Build + road',cash(C.cost[k]+d*5))+line('Upkeep each round',cash(C.upkeep[k]))
  if(!done()&&!a.error&&!has(k))h+='<label>Extra bid for this site<select id="premium"><option value="0">Base offer</option><option value="1000">Add $1,000</option><option value="2000">Add $2,000</option></select></label><small>Highest premium wins. Ties use a seeded draw. Lost bids cost nothing.</small><br>'
  h+=stage(k,i)
 }else h+=note(C.works[k]+' · '+C.towns[q.owner]+'<br>Opened in round '+q.open)
 h+=btn('talk:'+k,'Meet '+C.owners[k],'text')
 modal(C.resources[k]+' · '+(q.owner<0?'Open site':'Developed'),h)
}
function talk(k,topic=0){
 const t=me(),current=C.estimate(g,t.id,k),customer=C.contract(t,k,g.turn)
 let response=topic===0?(t.decisions[k]||current.reason):topic===1?(
 has(k)?'I see the plan for '+C.works[k].toLowerCase()+'. I can only invest once it actually opens.':current.reason)
 :topic===2?'I can serve '+C.buyers[k]+'. They need ten units a round. If I just signed on, my first shipment leaves next round.':'I compare expected sales, road length, tax rate and whether I have to relocate. A transit link helps me reach more customers.'
 modal('Meet an entrepreneur','<h1>'+C.owners[k]+'</h1><small>'+C.firms[k]+' · '+(t.firms.includes(k)?'Based in your town':'Independent operator')+'</small><div class="quote">“'+response+'”<small>Simulated conversation · Business records</small></div>'+row('talk:'+k+':1','build','What would bring you here?','Review actual conditions')+row('talk:'+k+':2','trade','Who would buy from you?',C.buyers[k])+row('talk:'+k+':3','cash','How do you compare towns?','Ask about rival offers')+btn('deal:'+k,customer?'View agreement':'Review buyer agreement','secondary'))
}
function deal(k){
 const t=me(),c=C.contract(t,k,g.turn),who=g.towns.find(v=>v.firms.includes(k))
 let h='<h1>'+C.buyers[k]+'</h1>'+line('Product',C.firms[k])+line('Operator',C.owners[k])+line('Current base',who?.name||'No tenant yet')
 if(c)h+=note('Signed · Rounds '+c.start+'–'+c.end)
 else if(!done())h+=note('10 units per round · Rounds '+(g.turn+1)+'–'+Math.min(20,g.turn+3)+'. Pay $600 now to guarantee the order.','')
 h+='<p>Earn $160 per delivered unit in local fees. Pay $55 per missing unit. A buyer helps attract a firm but delivery is your risk.</p>'
 if(!t.firms.includes(k))h+=note('No local operator yet. Your contract counts even if no one opens.','warn')
 if(!c)h+=stage(k+12)
 modal('Independent buyer',h+btn('talk:'+k,'Speak with '+C.owners[k],'text'))
}
const desc=['Access to fish stocks','Timber harvest rights','Grow local crops','Needs a local farm or fishing firm','Needs a public dock','Serve 45 additional residents','Room for 40 residents','Improve public space and draw visitors','Open the gym for daytime cooling','Hand out water this round','Attract regional visitors for one round','Reach customers and avoid freight delays']
function project(k){
 if(k<3){let owned=C.held(g,g.seat,k)
 if(owned)return site(g.sites.indexOf(owned))
 return modal(C.resources[k]+' · Expansion','<h1>'+C.works[k]+'</h1><p>Choose an open site. Roads extend from your closest developed property.</p>'+g.sites.map((q,i)=>q.type===k&&q.owner<0?row('site:'+i,icons[k],q.name,q.stock+'% stock · '+C.reach(g,g.seat,q)+' m',cash(C.cost[k]+C.reach(g,g.seat,q)*5)):'').join('')||'')}
 modal('Public investment','<h1>'+C.works[k]+'</h1><p>'+desc[k]+'.</p>'+line('Construction / setup',cash(C.cost[k]))+line('Upkeep',cash(C.upkeep[k]))+(k===8&&C.conflict(g)?note('Opening the gym cancels practice.','warn'):'')+'<br>'+stage(k)+(k<5?btn('talk:'+k,'Meet '+C.owners[k],'text'):''))
}
function taxPanel(){
 modal('Finance','<h1>Town budget</h1>'+line('Treasury',cash(me().cash))+line('Planned spending',cash(spent()))+'<label>Local tax rate<select id="tax" '+(done()?'disabled':'')+'>'+Array.from({length:16},(_,i)=>'<option value="'+i+'" '+(i===tax?'selected':'')+'>'+i+'%</option>').join('')+'</select></label><p>Each percentage point raises $2 per resident each round. Higher taxes reduce affordability and business margins.</p>'+line('Residential tax',cash(me().pop*tax*2))+line('Existing upkeep',cash(me().pop*9+me().build.reduce((x,k)=>x+C.upkeep[k],0)))+btn('close','Done','secondary'))
}
function town(i){
 const t=g.towns[i]
 modal('Settlement · '+(i===g.seat?'You':C.leaders[i]),'<h1>'+t.name+'</h1>'+line('Population',t.pop)+line('Satisfaction',t.happy+'%')+line('Tax rate',t.tax+'%')+line('Services',C.capacity(t)+' places')+'<h3>Private firms</h3>'+(t.firms.map(k=>row('talk:'+k,icons[k],C.owners[k],C.firms[k])).join('')||'<p>Still seeking investment.</p>')+'<h3>Public projects</h3><p>'+(t.build.map(k=>C.works[k]).join(' · ')||'Home settlement')+'</p>'+btn('center:'+i,'Center map','secondary'))
}
function officials(){
 modal('Recreation director','<h1>Elena Park</h1><div class="quote">“I can open the gym during a heat wave. Moving a booked practice needs extra authority.”</div>'+line('Budget limit','$1,500')+'<label>Authority<select id="authority" '+(done()?'disabled':'')+'>'+['Advise','Routine only','Local changes','Major changes'].map((s,i)=>'<option value="'+i+'" '+(level===i?'selected':'')+'>'+i+' · '+s+'</option>').join('')+'</select></label><p>Level 2 opens an idle gym, level 3 can cancel practice. The director uses one available action and $1,200 only when both are available. Your explicit cooling orders take priority.</p>'+ (C.heat(g)?note(C.conflict(g)?'Practice is booked. Level 3 required.':'The gym is free. Level 2 required.')+btn('veto',veto?'Allow delegation':'Block delegation this round','secondary'):'')+btn('close','Done','primary'))
}
function automatic(){return C.heat(g)&&!veto&&!has(8)&&!has(9)&&level>=(C.conflict(g)?3:2)&&orders.length<3&&me().cash-spent()>=1200}
function review(){
 let reserved=spent()+(automatic()?1200:0)
 modal('Round '+g.turn+' / 20','<h1>Review your plan</h1><p>All four towns act together. Signed deliveries begin next round. This close is final.</p>'+orders.map(a=>row('remove:'+a.k,icons[a.k]||'trade',a.name,cash(a.fee)+' · '+a.detail,'Undo')).join('')+(automatic()?row('veto','sun','Elena · Cooling gym','$1,200 · Delegated','Veto'):'')+(!orders.length&&!automatic()?note('No new orders. Existing services and contracts continue.'):'')+line('Tax policy',tax+'%')+line('Funds after commitments',cash(me().cash-reserved))+(me().contracts.some(c=>c.end>=g.turn)?'<p>Outstanding buyer agreements will settle.</p>':'<br>')+primary('resolve:'+g.turn,'Resolve round '+g.turn+' '+ic('arrow',18)))
}
function results(){
 let t=me(),rep=t.report,log=g.logs.at(-1)
 if(!rep)return rules()
 let h='<h1>'+((rep.news[0]||'The coast settles in').split(' · ').at(-1))+'</h1>'+line('Migration',(rep.change>=0?'+':'')+rep.change+' people')+line('Visits',t.visits)+line('Satisfaction',t.happy+'%')+(rep.news.slice(1).map(n=>note(n)).join(''))
 h+='<h3>Town ledger</h3>'+line('Opening funds',cash(rep.before))+rep.ledger.map(([name,n])=>line(name,cash(n))).join('')+line('Closing funds',cash(rep.after))+'<h3>Across the coast</h3>'+log.plans.map((a,i)=>i===g.seat?'':'<p><b>'+C.towns[i]+'</b> · '+(a.join(', ')||'Held steady')+'</p>').join('')+primary('close',done()?'See the winner':'Plan round '+g.turn)
 modal('Coast Journal · Round '+log.turn,h)
}
function rules(){
 modal('Field guide','<h1>Win the Open Coast</h1><p>Manage a town against three simulated leaders. You have three actions each round. The highest score after 20 rounds wins.</p><h3>Try the dock experiment</h3><p>Develop a fish site. Talk to Mara after the first close, then secure a seafood buyer. A better offer can draw her to another town. You can also pursue crops, timber, processing or tourism.</p><h3>Three equal measures</h3>'+note('Satisfaction · Average weighted by residents each round.<br><br>Delivery · Percentage of contracted units filled. Scores zero until at least 20 units have come due.<br><br>Services · Share of total demand served. Each resident needs one place.')+'<p>Exact scores decide. Ties favor higher satisfaction, then shared victory. Your starting cash is $30,000. Recover from a deficit through emergency aid with a service penalty.</p><p>Zoom and drag the map. Select a resource to extend access. Scores, rivals and negotiations use local rules. Progress saves in this browser.</p>'+primary('close','Back to the coast')+btn('new','New match','text'))
}
function standings(){
 const r=C.ranking(g),best=r[0],victors=r.filter(x=>x.total===best.total&&x.a===best.a)
 return title(done()?'Final standings':'Round '+g.turn+' of 20',done()?(victors.length===1?C.towns[best.id]+' wins!':'Shared victory'):'Standings')+(done()?note('Champion · '+victors.map(v=>C.towns[v.id]).join(' & ')):'')+r.map((x,i)=>row('score:'+x.id,'cup',(i+1)+'. '+C.towns[x.id],x.id===g.seat?'Your town':C.leaders[x.id],x.total.toFixed(2))).join('')+'<p>Three equally weighted measures. Select a town to see its record.</p>'+btn('rules','How scoring works','text')+(done()?primary('new','Play another coast'):'')
}
function paint(paintMap=false){
 const t=me(),p=t.report
 map(paintMap)
 $('#metrics').innerHTML=[['budget','cash','Treasury',cash(t.cash)],['nav:people','people','Residents',t.pop],['nav:people','heart','Satisfaction',t.happy+'%'],['nav:cup','cup','Score',C.score(t).total.toFixed(1)],['rules','paper','Round',Math.min(g.turn,20)+' / 20']].map(([a,i,k,v])=>btn(a,'<span class="statlabel">'+ic(i,14)+k+'</span>'+v)).join('')
 $('nav').innerHTML=['paper','build','trade','people','cup'].map((n,i)=>btn('nav:'+n,ic(n)+['Today','Develop','Trade','People','Score'][i],tab===n?'active':'')).join('')
 let out=''
 if(tab==='paper'){
   let nextSite=g.sites.map((q,i)=>({q,i})).filter(({q})=>q.type===0&&q.owner<0).sort((a,b)=>C.reach(g,t.id,a.q)-C.reach(g,t.id,b.q))[0]
   let event=C.events[g.turn],news=event||(p?'Read the latest edition.':'A harbor without a fleet')
   out=title(done()?'Match complete':'Round '+g.turn+' &nbsp; / &nbsp; Planning',t.name)
   out+='<button class="feature" data-act="'+(done()?'results':event?'event':p?'results':'talk:0')+'">'+picture+'<div><span class="eyebrow">'+(done()?'Final edition':event?'Regional bulletin':p?'Coast Journal':'First opportunity')+'</span><h2>'+(done()?'The results are in.':news)+'</h2><b>'+(done()?'Read report':event?'Open briefing':p?'See results':'Meet Mara Silva')+' &nbsp; →</b></div></button>'
   if(!p)out+='<p>Build a place where businesses choose to settle. Win on satisfaction, deliveries and public services.</p><h3>Explore your options</h3>'
   else out+='<h3>On your desk</h3>'+row('results','paper','Round '+(g.turn-1)+' report',p.news[0]||'View treasury and rival orders')
   if(!done()&&!C.held(g,t.id,0)&&nextSite&&!has(0))out+=row('site:'+nextSite.i,'anchor','Explore '+nextSite.q.name,'Coastal site · Build a public dock')
   out+=row('nav:trade','trade','Buyer agreements',t.delivered+' / '+t.due+' units delivered · 20 due to qualify')+row('staff','people','Elena Park','Recreation director · Level '+level)
   if(!p)out+=row('rules','cup','How to win','20 rounds · Three rival towns')
   if(orders.length)out+='<h3>Planned orders</h3>'+orders.map(a=>row('remove:'+a.k,icons[a.k]||'trade',a.name,cash(a.fee),'Undo')).join('')
 }else if(tab==='build'){
   out=title('Public works','Develop the coast')+'<p>Build public facilities. Private operators choose where to invest. Each project uses one action.</p>'+[0,1,2,3,4,5,6,7,11,10,...(C.heat(g)?[8,9]:[])].map(k=>row('project:'+k,icons[k],C.works[k],desc[k],has(k)?'Planned':t.build.includes(k)&&![5,6,7].includes(k)?'Built':cash(C.cost[k])+(k<3?'+':''))).join('')
 }else if(tab==='trade'){
   out=title('Coastal exchange','Trade & investment')+'<p>Secure an outside buyer. A guarantee helps attract a tenant but missed deliveries cost you money.</p><h3>Independent buyers</h3>'+C.buyers.map((b,k)=>row('deal:'+k,icons[k],b,C.firms[k],has(12+k)?'Planned':C.contract(t,k,g.turn)?'Signed':'$600')).join('')+'<h3>Meet the operators</h3>'+C.owners.map((b,k)=>row('talk:'+k,icons[k],b,C.firms[k],g.towns.find(v=>v.firms.includes(k))?.name||'Available')).join('')
 }else if(tab==='people'){
   out=title('Town census','Residents & staff')+row('staff','people','Elena Park','Set decision authority')+row('budget','cash','Tax policy',tax+'% · Edit budget')+line('Housing',t.pop+' / '+C.housing(t))+line('Service places',C.capacity(t))+line('Visitors last round',t.visits)
   if(p)out+=note('Visitors spent '+cash(p.trips.reduce((a,v)=>a+v.spend,0))+'. '+p.trips.filter(v=>!v.spend).length*10+' visited without spending.')+C.towns.map((n,i)=>line(n,p.trips.filter(v=>v.from===i).length*10+' visits')).join('')
   out+='<h3>Living conditions</h3>'+(t.factors?t.factors.map((v,i)=>meter(names[i],v)).join(''):'<p>Your first census arrives after round one.</p>')
 }else out=standings()
 $('#content').innerHTML=out
 let left=3-orders.length-Number(automatic())
 $('footer').innerHTML=done()?primary(tab==='cup'?'new':'nav:cup',tab==='cup'?'Start another match':'View final standings'):'<div class="line"><b><span class="dots">'+[0,1,2].map(i=>'<i style="opacity:'+(i<left?1:.22)+'"></i>').join('')+'</span>'+left+' actions left</b><small>'+cash(spent()+(automatic()?1200:0))+' reserved</small></div>'+primary('review','Review round '+g.turn+' '+ic('arrow',18))
}
function dispatch(action){
 const [cmd,arg,more]=action.split(':'),n=Number(arg)
 switch(cmd){
 case 'close':return close()
 case 'nav':close();tab=arg;paint();$('#content').scrollTop=0;if(innerWidth<=830)$('aside').scrollIntoView();return
 case 'site':return site(n)
 case 'town':return town(n)
 case 'deal':return deal(n)
 case 'talk':return talk(n,Number(more)||0)
 case 'rules':return rules()
 case 'staff':return officials()
 case 'budget':return taxPanel()
 case 'project':return project(n)
 case 'review':return review()
 case 'veto':veto=!veto;save();paint();return officials()
 case 'results':return results()
 case 'score':{
  let t=g.towns[n],x=C.score(t)
  return modal('Score breakdown','<h1>'+t.name+'</h1>'+meter('Satisfaction',x.a)+meter('Delivery',x.b)+meter('Services',x.c)+note(t.delivered+' of '+t.due+' units delivered. '+(t.due<20?'Needs '+(20-t.due)+' more units due to qualify.':'Qualified.'))+line('Mean score',x.total.toFixed(3))+btn('rules','Scoring guide','secondary'))}
 case 'event':return brief(); case 'interpret':return interpret()
 case 'add':{
  let a={k:n,site:more===undefined?undefined:+more,premium:Number($('#premium')?.value||0)}
  try{orders=C.plan(g,g.seat,[...orders,a])}catch(e){return modal('Order unavailable','<h2>'+e.message+'</h2>'+btn('close','Go back','secondary'))}
  close();selected=-1;save();paint();toast('Added · '+orders.at(-1).name);return}
 case 'remove':orders=orders.filter(a=>a.k!==n);selected=-1;save();paint();if($('dialog').open)review();return
 case 'resolve':
  if(n!==g.turn||done())return
  g=C.resolve(g,{turn:n,orders,tax,level,veto})
  orders=[];veto=false;selected=-1;tab=done()?'cup':'paper';save();paint(true);$('#content').scrollTop=0
  if(done())modal('Match complete',standings());else results()
  return
 case 'new':return modal('The Open Coast','<h1>New match</h1><p>Starting a match replaces this browser’s current save. Play 20 simultaneous turns against three local rivals.</p><label>Map seed<input type="number" id="seed" min="1" max="999999" value="'+(Math.floor(Math.random()*999998)+1)+'"></label><label>Home settlement<select id="seat">'+C.towns.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></label>'+primary('start','Start new match')+btn('close','Keep current match','secondary'))
 case 'start':{
  let seed=Number($('#seed').value)
  if(!Number.isInteger(seed)||seed<1||seed>999999){$('#seed').reportValidity();return}
  g=C.newGame(seed,+$('#seat').value);orders=[];tax=9;level=1;veto=false;selected=-1;tab='paper';filter=-1;labels=false
  focus(500,450,1);save();close();paint(true);$('#content').scrollTop=0;return}
 case 'layers':labels=!labels;map();return
 case 'filter':filter=filter===n?-1:n;map();return
 case 'center':case 'focus':close();focus(...C.homes[cmd==='focus'?g.seat:n],1.65);$('#atlas').scrollIntoView({block:'nearest'});return
 case 'reset':focus(500,450,1);return
 case 'plus':case 'minus':focus((.5-tx)*1000/zoom,(.5-ty)*900/zoom,Math.min(3,Math.max(1,zoom+(cmd==='plus'?.5:-.5))));return
 }
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-act]')
 if(b&&!b.disabled)dispatch(b.dataset.act)
})
document.addEventListener('change',ev=>{
 if(ev.target.id==='tax'){tax=+ev.target.value;save();paint();taxPanel()}
 if(ev.target.id==='authority'){level=+ev.target.value;save();paint();officials()}
 if(ev.target.id==='premium'){
  const b=$('dialog [data-act^="add:"]')
  if(b&&!b.disabled){
    const a=C.order(g,g.seat,{k:g.sites[selected].type,site:selected,premium:+ev.target.value})
    b.textContent='Add to plan · '+cash(a.fee)
  }
 }
})
let drag=null
const atlas=$('#atlas')
atlas.onpointerdown=e=>{
 if(e.target.closest('button')||zoom<=1)return
 drag=[tx,ty,e.clientX,e.clientY];atlas.setPointerCapture(e.pointerId)
}
atlas.onpointermove=e=>{
 if(!drag)return
 tx=drag[0]+(e.clientX-drag[2])/atlas.clientWidth
 ty=drag[1]+(e.clientY-drag[3])/atlas.clientHeight
 transform()
}
atlas.onlostpointercapture=()=>drag=null
paint(true)

function brief(){
 modal('Regional bulletin','<h1>'+C.events[g.turn]+'</h1><label>Your proposal<input id="proposal" placeholder="What would you like to do?" maxlength="240"></label>'+primary('interpret','Check commitments')+'<div id="preview"></div>'+btn('staff','Consult Elena Park','secondary')+btn('close','Continue without new orders','text'))
}
function interpret(){
 const text=$('#proposal').value.toLowerCase()
 const terms=[[/dock|wharf/,0],[/forest|timber/,1],[/irrigat|farm/,2],[/kitchen/,3],[/pier/,4],[/power|grid|electric/,5],[/housing|homes/,6],[/park|shade/,7],[/gym|cooling|shelter/,8],[/water|bottle/,9],[/fair|festival|event/,10],[/bus|shuttle|transit|freight/,11]]
 const types=terms.filter(([re,k])=>re.test(text)&&(![8,9].includes(k)||C.heat(g))).map(([,k])=>k)
 $('#preview').innerHTML=types.length?'<p>Matching public works. Check details and add each order separately. Custom terms are not applied.</p>'+types.map(k=>row('project:'+k,icons[k],C.works[k],desc[k],cash(C.cost[k]))).join(''):note('No matching project in this prototype. You can review public works or keep your current plan.')+btn('nav:build','Review public works','text')
}
