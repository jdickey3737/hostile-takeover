const $=id=>document.getElementById(id)
const cashText=n=>(n<0?'−':'')+'$'+(Math.abs(n)/100).toLocaleString('en-US',{minimumFractionDigits:n%100?2:0})
const streetQuantity=(n,unit)=>n+(n===1?' cell':' cells')+' × '+cashText(unit)
const orderPrice=o=>cashText(o.price)+(['infill','duplex','street'].includes(o.id)?' total':'')
const line=(a,b)=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>'
// The build writes two pages from this source. Play.html starts new towns on the rules below.
// Play-revised.html swaps in the revised rules and its own save slot, so both can be played side by side.
const storage='elm-play-v1'
const defaultStart=localStart
let save={start:defaultStart,pay:50,seed:42,plays:[],orders:[],tax:9,extended:false},game,dusk=false,view='grid',cache='',callback
function recover(){
 delete $('list').dataset.month
 game=startGame(save.seed,save.start,save.tuning,!!save.pay)
 if(save.parkCell!==undefined)game=movePark(game,save.parkCell,[])
 // Replay prior closes with the rule used when the player committed them.
 for(const p of save.plays){
  setHousingLimits(game,!p.expandedHomes)
  game.opening.seats[0].neighborhood.streetFrontage=!!p.frontage
  if(save.pay)game.publicPay=p.pay??50
  game=closeMonth(game,p.orders,p.tax)
 }
 if(save.pay)game.publicPay=save.pay
 setHousingLimits(game)
 game.opening.seats[0].neighborhood.streetFrontage=true
 if(!game.finished)draft(game,save.orders)
}
let group='All'
const actionGroups={market:'Build',services:'Build',infill:'Build',duplex:'Build',park:'Build',connect:'Transport',street:'Transport',
 'ramp-east':'Transport','ramp-west':'Transport',cool:'City Hall',expand:'City Hall',guarantee:'Business',coop:'Business','challenge-C':'Rivals'}
const groupTips={
 Build:'Any side of a building can touch a connected street.',
 Transport:'Run streets alongside buildings. An access road and ramp open regional travel.',
 'City Hall':'Set wage tax without spending an action. Use Budget to check operating costs.',
 Business:'One business leases the entire site. Jobs depend on customers.',
 Rivals:'Northgate is the challenge target. Review other towns in the Region map above.'
}
$('departments').onclick=$('decisions').onclick=e=>{
 const button=e.target.closest('[data-group]')
 if(button){
  group=button.dataset.group
  render()
  $('manage').showModal()
 }
}
// Later appends rebuild the event panel, so its civic buttons are handled by delegation.
$('event').addEventListener('click',e=>{
 const b=e.target.closest('.civicOffer')
 if(b)document.querySelector('#departments [data-group="'+b.dataset.civic+'"]').click()
})
$('doneManaging').onclick=()=>$('manage').close()
$('manage').onclose=()=>{group='All'}
let readError=false
try{const saved=localStorage.getItem(storage);if(saved){
  save=JSON.parse(saved)
  // An untouched save moves to the current rules. A town in progress keeps the rules it started with.
  if(!save.plays.length&&!save.orders.length&&[parkStart,originalPark,localStart,townStart].includes(save.start)){save.start=defaultStart;save.pay??=50}

 }
 recover()}
catch{save={start:defaultStart,pay:50,seed:42,plays:[],orders:[],tax:9,extended:false};game=startGame(42,defaultStart,undefined,true);readError=true}
function storeGame(){
 try{if(readError)throw Error();localStorage.setItem(storage,JSON.stringify(save));$('save').textContent='Saved on this device · Game '+save.seed+(game&&revised(game.opening)?' · Revised rules':'')}
 catch{$('save').classList.add('error');$('save').textContent='Local saving unavailable. Keep this tab open.'}
}
function dialog(title,html,label,fn,back='Back'){
 $('cancelOrder').hidden=true;$('cancelOrder').onclick=null
 $('modal').classList.remove('placing');$('modal').onkeydown=null;$('accept').disabled=false
 $('title').textContent=title;$('body').innerHTML=html
 $('accept').textContent=label;$('back').textContent=back;$('back').hidden=!fn
 callback=fn
 if(!$('modal').open)$('modal').showModal()
 $('modal').scrollTop=0
 $(fn?'back':'accept').focus({preventScroll:true})
}
// A preview owns its confirmation only while the dialog is open.
function discardPreview(){
 callback=null
 $('modal').onkeydown=null
 $('cancelOrder').onclick=null
}
$('modal').oncancel=discardPreview
$('back').onclick=()=>{discardPreview();$('modal').close()}
$('accept').onclick=()=>{
 if(!$('modal').open||$('accept').disabled)return
 const confirm=callback
 discardPreview()
 $('modal').close()
 if(confirm)confirm()
}
function editingOrder(id){
 $('back').textContent='Keep original'
 $('cancelOrder').hidden=false
 $('cancelOrder').onclick=()=>{
  discardPreview()
  $('modal').close()
  if(queued(id))choose(id)
 }
}
function notice(text){dialog('Check your plan','<p>'+text+'</p>','OK')}
function footprint(project){
 if(!project||project.kind==='ramp')return null
 if(project.kind==='streetPlan'){
  const cells=project.cells
  return {cells,size:cells.length+(cells.length===1?' cell':' cells'),range:cells.map(i=>String.fromCharCode(65+i%12)+(1+Math.floor(i/12))).join(', ')}
 }
 const cells=project.kind==='building'?project.lots:roadCells(layout,project)
 const xs=cells.map(i=>i%layout.width),ys=cells.map(i=>Math.floor(i/layout.width))
 const left=Math.min(...xs),top=Math.min(...ys),right=Math.max(...xs),bottom=Math.max(...ys)
 const addr=(x,y)=>String.fromCharCode(65+x)+(y+1)
 const start=addr(left,top),finish=addr(right,bottom)
 return {cells,size:(right-left+1)+'×'+(bottom-top+1),range:start===finish?start:start+'–'+finish}
}
function axes(){
 let s=''
 for(let i=0;i<12;i++){
  const t=(x,y,n)=>'<text x="'+x+'" y="'+y+'" font-size="19" fill="#233b3b" text-anchor="middle">'+n+'</text>'
  s+=t(i*50+25,-10,String.fromCharCode(65+i))+t(-19,i*50+31,i+1)
 }
 return s
}
function inspectFootprint(id){
 if(id==='street')return drawStreets()
 if(movable(id))return placeSite(id)
 const order=options(game).find(o=>o.id===id),f=footprint(order.project)
 const selected=save.orders.includes(id)
 const p=draft(game,save.orders)
 const taken=new Set([...p.reserved.map.buildings.flatMap(b=>b.lots),...p.reserved.map.roads.flatMap(r=>roadCells(layout,r))])
 const blocked=f.cells.filter(i=>!selected&&taken.has(i))
 let why=''
 if(!selected)try{draft(game,[...save.orders,id])}catch(e){why=e.message}
 let map=grid(p.reserved,mapProjects(p))
 for(const i of f.cells){
   const color=blocked.includes(i)?'#b83e30':'#007b66'
   map+='<rect x="'+(i%12*50+2)+'" y="'+(Math.floor(i/12)*50+2)+'" width="46" height="46" stroke="'+color+'" stroke-width="4" fill="'+color+'" fill-opacity=".36"/>'
 }
 const area=f.cells.length+' '+(f.cells.length===1?'cell':'cells')
 const status=blocked.length?blocked.length+' red cells overlap another site.':selected?'Already in your draft.':'Teal cells show the proposed site.'
 const svg='<svg role="img" aria-label="'+f.size+' at '+f.range+'" viewBox="-37 -37 640 640" style="display:block;width:100%;max-height:45vh">'+axes()+map+'</svg>'
 dialog(order.name+' · '+f.size,svg+'<p><b>'+f.range+' · '+area+'</b> · '+status+'</p><p>'+(why||order.detail)+'</p>',why?'Close':selected?'Remove order':'Plan · '+cashText(order.price),why?null:()=>choose(id),'Cancel')
}
function footage(b){
 const x=b.lots[0]%12*50,y=Math.floor(b.lots[0]/12)*50
 const w=50*(Math.max(...b.lots.map(i=>i%12))+1)-x
 return {x,y,w,h:2500*b.lots.length/w}
}
const labels={expand:'Service center expansion',market:'Vacant Business Space',hall:'Town hall',services:'Services',homes:'3 homes',infill:'Home block',duplex:'Duplexes',park:'Park',street:'Street',connect:'Access road','ramp-east':'East ramp','ramp-west':'West ramp',coop:'Co-op',guarantee:'Grocer bid',cool:'Cooling center','challenge-C':'Challenge'}
const label=id=>id.startsWith('clear-')?'Clear '+label(id.slice(6)).toLowerCase():houseType(id)?.name||labels[id]||id
const groupFor=id=>id.startsWith('clear-')?'City Hall':houseType(id)?'Build':actionGroups[id]
// Match unit order to the orientation of the 3D block. Each duplex has two units.
function homeTiles(b,sizes,x,y,w,h){
 if(b.homes===1){
  const n=sizes[0]
  return rect(x+4,y+4,w-8,h-8,n?'#12665c':'#dde5e0',6)+'<text x="'+(x+w/2)+'" y="'+(y+h/2+9)+'" text-anchor="middle" font-size="26" fill="'+(n?'white':'#566c68')+'">'+(n||'0')+'</text>'
 }
 const paired=b.type==='duplex',cols=paired?4:3,rows=paired?2:1
 const rot=b.rotation??(x===0?3:y===350?2:0)
 const width=(w-14)/(rot%2?rows:cols),height=(h-42)/(rot%2?cols:rows)
 let out=''
 sizes.forEach((size,i)=>{
  let a=Math.floor(i/rows),c=i%rows
  for(let j=0;j<rot;j++)[a,c]=[(j%2?cols:rows)-1-c,a]
  const left=x+7+a*width,top=y+7+c*height
  out+=rect(left+1,top+1,width-2,height-2,size?'#12665c':'#dde5e0',5)
  out+='<text x="'+(left+width/2)+'" y="'+(top+height/2+9)+'" text-anchor="middle" font-size="26" fill="'+(size?'white':'#566c68')+'">'+(size||'0')+'</text>'
 })
 return out+tag(x+w/2,y+h-19,'Residents')
}
function housingSummary(data){
 const sites=data.sites.filter(s=>s.units.length)
 $('housing').hidden=!sites.length
 if(!sites.length)return
 const households=game.opening.households.filter(h=>h.home.seat==='A')
 $('housing').innerHTML='<summary>Residents per home · '+sites.map(s=>s.residents.map(n=>n||'0').join(' / ')).join(' · ')+'</summary>'+
  sites.map(s=>{
   const block=game.opening.seats[0].neighborhood.buildings.find(b=>b.id===s.id)
   return '<p><b>'+footprint(block).range+' · Up to '+block.placesPerHome+' per home</b></p>'+s.units.map((full,i)=>{
    const resident=households.find(h=>h.home.building===s.id&&h.home.unit===i)
    const unit=block.homes===1?label(block.id):block.type==='duplex'?'Duplex unit '+(i+1):['Cottage','Two-storey','Three-storey'][i]
    return line(unit,resident?householdLabel(resident,game.opening.seed):'Vacant')
   }).join('')
  }).join('')
}
function mapProjects(p){
 return p.finished?[...p.finished,...p.pending]:[]
}
function planOutline(project,map){
 const cells=new Set(project.kind==='ramp'?[map.gateway]:footprint(project).cells)
 let fill='',edge=''
 // Only trace exposed edges so a winding street reads as one project.
 for(const i of cells){
  const x=i%12*50,y=Math.floor(i/12)*50
  fill+='M'+x+' '+y+'h50v50h-50Z'
  if(!cells.has(i-12))edge+='M'+x+' '+(y+3)+'h50'
  if(!cells.has(i+12))edge+='M'+x+' '+(y+47)+'h50'
  if(!x||!cells.has(i-1))edge+='M'+(x+3)+' '+y+'v50'
  if(x===550||!cells.has(i+1))edge+='M'+(x+47)+' '+y+'v50'
 }
 return '<g pointer-events="none"><path d="'+fill+'" fill="#509aff" fill-opacity=".17"/>'+
  '<path d="'+edge+'" fill="none" stroke="#fff" stroke-opacity=".88" stroke-width="6"/>'+
  '<path d="'+edge+'" fill="none" stroke="#215dc3" stroke-width="4" stroke-dasharray="10 6"/></g>'
}
function grid(d,projects,market=null,movingPark=false){
 let s=rect(0,0,600,600,'#c5d7b6')+routes(d.map.roads)
 for(const b of d.map.buildings){
  if(movingPark&&b.id==='park')continue
  const {x,y,w,h}=footage(b),planned=projects.find(p=>p.id===b.id)
  s+=rect(x+2,y+2,w-4,h-4,planned?(planned.started===game.opening.turn?'#d8eaff':'#e2b26a'):b.id==='park'?'#699863':b.homes?'#9ebcb6':'#738790',5)
  if(b.homes&&!planned&&d.sites.find(a=>a.id===b.id).connected){
   const sizes=Array.from({length:b.homes},(_,i)=>game.opening.households.find(h=>h.home.seat==='A'&&h.home.building===b.id&&h.home.unit===i)?.size??0)
   s+=homeTiles(b,sizes,x,y,w,h)
   continue
  }
  if(b.homes===1){
   s+=tag(x+w/2,y+h/2,planned?'M'+planned.due:'Idle')
   continue
  }
  if(b.id==='market'){
   const tenant=marketStatus(game).name
   const extra=planned?'Planned · M'+planned.due:market
   s+=businessLabel(x+w/2,y+h/2,tenant,extra)
   continue
  }
  s+=tag(x+w/2,y+h/2-(planned||!d.sites.find(a=>a.id===b.id).connected?12:0),label(b.type))
  if(planned)s+=tag(x+w/2,y+h/2+18,'M'+planned.due)
  else if(!d.sites.find(a=>a.id===b.id).connected)s+=tag(x+w/2,y+h/2+18,'Idle')
 }
 for(let i=1;i<12;i++)s+=rect(50*i,0,1,600,'#29383533')+rect(0,50*i,600,1,'#29383533')
 if(!movingPark&&d.map.allowEmptyRoads&&!d.access.length){
  const park=d.map.buildings.find(b=>b.id==='park')
  for(const i of frontage(d.map,park))if(!d.map.buildings.some(b=>b.lots.includes(i)))
   s+='<rect x="'+(i%12*50+4)+'" y="'+(Math.floor(i/12)*50+4)+'" width="42" height="42" fill="#ffdf8544" stroke="#99601a" stroke-width="3" stroke-dasharray="7 4"/>'
 }
 if(!d.approachReady)s+='<rect x="152" y="402" width="46" height="196" fill="#fff5" stroke="#596f62" stroke-dasharray="7 5" stroke-width="3"/>'
 for(const w of projects)if(w.started===game.opening.turn)s+=planOutline(w.project,d.map)
 return s+'<g transform="translate(175 500) rotate(-90)">'+tag(0,0,d.regionalAccess?'Ramp site':'Highway exit')+'</g>'
}
function towns(){
 const cards=game.opening.seats.map((s,i)=>{
  const t=game.towns[i],x=i%2*310,y=i<2?15:347
  const pop=game.opening.households.filter(h=>h.home.seat===s.id).reduce((n,h)=>n+h.size,0)
  const connected=s.neighborhood.ramp||game.opening.challenges?.some(c=>c.target===s.id)
  const txt=(offset,text,size)=>'<text x="'+(x+31)+'" y="'+(y+offset)+'" fill="white" font-size="'+size+'">'+text+'</text>'
  return rect(x+10,y,270,231,i?'#394e58':'#12534a',11)+txt(46,names[i],27)+txt(93,pop+' residents',22)+txt(129,marketStatus(game,i).building?marketStatus(game,i).name:'No business space',17)+txt(163,'Wage tax '+t.tax+'%',19)+txt(203,connected?'Highway open':'Local only',20)
   +(connected?rect(x+139,i<2?246:300,18,54,'#435868'):'')
 })
 return rect(0,0,600,600,'#cadaC6')+cards.join('')+rect(0,275,600,44,'#3b4b53')+tag(300,297,'Regional highway')
}
function draw(d,p){
 $('regionalPressure').hidden=view!=='rivals'||!revised(game.opening)
 $('scene').hidden=view!=='town'
 $('tools').hidden=view!=='town'&&!freeCamera
 for(const id of ['rotate','tilt','light'])$(id).hidden=view!=='town'||id==='tilt'&&!freeCamera
 $('map').toggleAttribute('hidden',view==='town')
 $('stage').classList.toggle('night',dusk&&view==='town')
 $('stage').classList.toggle('fill',freeCamera)
 $('light').textContent=dusk?'Daylight':'Dusk';cameraButtons()
 for(const button of document.querySelectorAll('[data-view]'))button.setAttribute('aria-pressed',String(button.dataset.view===view))
 const projects=mapProjects(p)
 if(view==='town'){
  const siteIds=projects.filter(w=>w.project.kind==='building').map(w=>w.id)
  const data={...d.map,tenant:game.towns[0].tenant,regionalAccess:Boolean(game.opening.seats[0].neighborhood.ramp),plan:d.map.buildings.some(b=>b.id==='park')?'park':'',siteIds}
  townData=data
  paintTown(false)
  $('scene').setAttribute('aria-label','Elm Heights. '+siteIds.length+' sites under construction.')
 }else{
  const live=develop(game.opening.seats[0].neighborhood,[])
  $('map').setAttribute('viewBox',mapBox().join(' '))
  $('map').innerHTML=view==='grid'?axes()+grid(d,projects,marketText())+arrivalPins(game.history.at(-1),d.map):view==='rivals'?towns():activityMap(live.map,activityNow(game))
  $('map').setAttribute('aria-label',view==='grid'?'Reserved lots and due months. Blue dashed outlines show plans for this round.':view==='rivals'?'Population and access by town':'Occupied homes and trips from last month')
 }
}
function forecast(p){
 return '<div class="ledger">'+line('Cash on hand',cashText(game.opening.balances['town-A']))+line('Held for contracts',cashText(-p.held-p.reserve))+line('Planned orders',cashText(-p.cost))+line('Services incl. utilities',cashText(-p.base+jobSupport(game)))+(jobSupport(game)?line('Job support',cashText(-jobSupport(game))):'')+line('Building upkeep',cashText(p.base-p.bills))+line('Free before receipts',cashText(p.free))+((game.towns[0].debt??0)?line('Owed to the bank',cashText(-game.towns[0].debt)):'')+(revised(game.opening)&&p.free<0?line('Bank advance this month · 10% fee',cashText(-p.free)):'')+'</div><details class="rules"><summary>How bills and taxes work</summary><p>Water, power, sewer and waste collection are automatic. Their cost is included in services.'+(parkGame(game)?' Base services cost $50 plus $9 per resident each month. The budget reserves costs before staffing savings.':'')+'</p><p>'+propertyNote(game)+' Wages are taxed at '+save.tax+'%. Purchases earn 8% sales tax where they happen. New arrivals pay next month. A hold limits spending without reducing cash.</p></details>'
}
function logEntry(e){
 return '<div class="logentry" data-kind="'+e.category+'"><small>'+e.category+'</small>'+e.text+'</div>'
}
function latestEvents(h){
 if(!h)return ''
 const top=h.events[0]
 return '<small>Month '+h.month+' · Latest events</small>'+logEntry(top)
}
function openLog(){
 const months=[...game.history].reverse()
 const starting={category:'Construction',text:parkGame(game)?'Elm Heights founded with a 3×3 park at '+footprint(game.opening.seats[0].neighborhood.buildings.find(b=>b.id==='park')).range+' and '+cashText(game.tuning?.town.cash*100||900000)+'.':'Elm Heights opened with 30 residents and $9,000.'}
 const groups=months.map(h=>({title:'Month '+h.month+' · '+h.residents+' residents',events:h.events}))
 groups.push({title:'Founding',events:[starting]})
 const filters=[...new Set(groups.flatMap(g=>g.events.map(e=>e.category)))].sort()
 dialog('Town log','<label id="logFilter">Show events<select id="logKind"><option>All</option>'+filters.map(c=>'<option>'+c+'</option>').join('')+'</select></label>'+
  '<div id="logList"></div>'+(!months.length?'<p>End the month to see what happened. Draft orders can still change.</p>':''),'Done')
 function updateLog(){
  const kind=$('logKind').value
  $('logList').innerHTML=groups.map(g=>{
   const events=g.events.filter(e=>kind==='All'||e.category===kind)
   return events.length?'<h3>'+g.title+'</h3>'+events.map(logEntry).join(''):''
  }).join('')
  $('modal').scrollTop=0
 }
 $('logKind').onchange=updateLog
 updateLog()
}
$('jobs').onclick=openJobs
$('moreMenu').onclick=()=>{
 const tools=[...$('departments').querySelectorAll('[data-group],#reports,#logButton')].filter(b=>!b.hidden)
 dialog('Town management','<div id="moreLinks">'+tools.map((b,i)=>'<button data-index="'+i+'" '+(b.disabled?'disabled':'')+'>'+b.textContent+'</button>').join('')+'</div>','Done')
 $('moreLinks').onclick=e=>{
  const tool=tools[e.target.dataset.index]
  if(tool){$('modal').close();tool.click()}
 }
}
$('logButton').onclick=openLog
function report(h,moves=true){
 return h.events.filter(e=>moves&&e.move).map(logEntry).join('')+'<div class="ledger">'+line('Property tax',cashText(h.property))+line('Wage tax',cashText(h.tax))+line('Sales tax',cashText(h.sales))+line('Operations incl. utilities',cashText(-h.operations))+line('Recurring balance',cashText(h.net))+'</div>'+line('Orders',cashText(-h.projects))+line('Contracts and awards',cashText(h.other))+line('Closing cash',cashText(h.cash))+line('People · visiting shoppers',h.residents+' · '+h.visits)+'<ul>'+h.news.map(n=>'<li>'+n.replace(/^([a-z0-9-]+) (finished|is being)/,(_,id,v)=>label(id)+' '+v)+'</li>').join('')+'</ul>'
}
const pause=()=>game.history.length===4&&!save.extended&&!game.finished
function render(){
 const m=game.opening.turn,h=game.history.at(-1),end=game.finished||pause()
 const p=game.finished?{reserved:develop(game.opening.seats[0].neighborhood,[]),chosen:[]}:draft(game,save.orders)
 const data=activityNow(game)
 const fresh=parkGame(game),intro=fresh&&m<=2,limit=actionLimit(game)
 const t=game.towns[0],residents=h?.residents??(fresh?0:30),market=marketStatus(game)
 const target=practiceTarget(game,save.extended)
 const ready=p.reserved.access.length>0
 const short=game.shortfall
 $('settings').textContent=save.returnTo?'Test settings':'Settings'
 $('layoutName').hidden=fresh
 $('movePark').hidden=!fresh||m!==1||end
 const address=market.building?footprint(market.building).range:''
 $('layoutName').textContent=fresh?'Central Park':starts[save.start??0].name+' · New game'
 $('month').textContent=end?(short?'Game over · Month '+h.month:pause()?'Month 4 · checkpoint':'Rehearsal complete'):'Month '+m+' of '+(save.extended?6:4)+' · Planning'
 const net=h??monthlyEstimate(game,p,save.tax)
 const built=develop(game.opening.seats[0].neighborhood,[])
 $('numbers').innerHTML='<span>'+cashText(game.opening.balances['town-A'])+'<small>Cash</small></span>'+
  '<span title="Current residents / maximum residents in completed homes with street access">'+residents+'/'+(revised(game.opening)?homePlaces(game,built):built.housingPlaces)+'<small>Residents / '+(revised(game.opening)?'Homes hold':'Capacity')+'</small></span>'+
  '<button id="monthlyNet" aria-haspopup="dialog" title="View monthly income and expenses">'+cashText(net.net)+'<small>Monthly net · M'+net.month+(h?' actual':' est.')+'</small></button>'
 $('monthlyNet').onclick=()=>openBudget(true)
 housingSummary(data)
 const vacant=built.homes-data.occupied
 const estimate=end?h:monthlyEstimate(game,p,save.tax)
 const goal=end?'':nextStep(p,m,target,estimate)
 $('progressBar').innerHTML='<button id="progressLink" aria-label="Goals and requirements">M'+(save.extended?6:4)+' goal ↗</button>'+goalPair(residents,target,estimate.net,estimate.month,!end,estimate.supportReserve)
 $('progressLink').onclick=showGoals
 const capacity=built.servicePlaces
 let space=vacant+' vacant '+(vacant===1?'home':'homes')+' · '+p.reserved.vacantLots+' unreserved cells'
 if(fresh&&capacity&&built.homes){
  space+='<br>Service capacity · '+residents+' / '+capacity+' residents'
  if(residents>=capacity&&!end){
   const center=p.reserved.sites.find(s=>s.id==='services')
   const due=mapProjects(p).find(w=>w.id==='services')?.due
   const tip=center&&!center.connected?'Connect the service center to a street.':
    due?'Service center due in month '+due+'.':center?'':m<3?'Service centers unlock in month 3.':
    m>=months?'A new service center takes two months. The last start was month '+(months-1)+'.':
    'Start a service center by month '+(months-1)+' to finish by month '+months+'.'
   space+='<br><b>Services full.</b> '+(vacant?'Homes marked 0 are built but vacant. ':'')+'New families need service capacity. '+tip
  }
 }
 const homes=p.reserved.sites.filter(s=>s.id==='infill'||houseType(s.id))
 const shop=p.reserved.sites.find(s=>s.id==='market')
 const introHint=!homes.length
  ?ready?'Choose a house or a block. Place any side beside your street.':'Choose a home and a street. Run the street beside both the park and the home.'
  :homes.some(h=>!h.connected)?'Connect any side of the homes to the park by street. Homes without street access stay empty and still cost upkeep.'
  :m===1?'Street connected. Review the month to welcome residents.'
  :!shop?'Build Vacant Business Space beside a street to bid for the grocer next month. Extend through D8 for future highway access.'
  :shop.connected?'Business space connected. The grocer bid opens next month.':'Connect the business space to your street to qualify for the grocer bid.'
 $('goal').innerHTML=short?'<b>Game over · '+cashText(short)+' short</b><br>Cash could not cover next month’s bills and holds before tax receipts.':
  intro?'<b>'+(m===1?'1 · Welcome your first families':'2 · Grow your neighborhood')+'</b><br>'+introHint+'<br>'+space+(goal?'<br>'+goal:''):
  (goal?'<b>'+goal+'</b><br>':'')+space+(market.building?'<br><button id=marketInfo>'+market.name+' · '+address+' ↗</button>':'')
 if($('marketInfo'))$('marketInfo').onclick=inspectMarket
 $('event').innerHTML=end?'':fresh?(intro?'':m===3?'<p>Three actions unlocked. '+(market.available?'Bid for the grocer this month. ':'')+'Expand services before the park fills.</p>':''):
  m===heatMonth(game)?'<div class="notice"><b>Heat wave</b> · Families are looking for a cool place. Your service center can help.</div>':m===1?'<p>Choose up to three orders. Families need a highway ramp to move in. A rival could win the grocer.</p>':''
 const jobs=t.work.map(w=>label(w.id)+' · finishes M'+w.due)
 if(!end&&market.available&&m>=bidMonth(game)&&m<months&&!p.chosen.some(o=>o.id==='guarantee'||o.id==='coop')){
  $('event').innerHTML='<button id="tenantOffer">'+(m===bidMonth(game)?'Review grocer bid · this month only':'Review co-op lease · opens M'+(m+1))+' ↗</button>'+$('event').innerHTML
  $('tenantOffer').onclick=()=>document.querySelector('#departments [data-group="Business"]').click()
 }
 // Revised rules: surface civic decisions where a phone player will see them.
 if(!end&&revised(game.opening)){
  const civic=options(game,0,save.orders).filter(o=>(['expand','cool','challenge-C'].includes(o.id)||o.id.startsWith('clear-'))&&!p.chosen.some(c=>c.id===o.id))
  $('event').innerHTML=civic.map(o=>'<button class="civicOffer" data-civic="'+groupFor(o.id)+'">'+o.name+' · '+cashText(o.price)+' ↗</button>').join('')+$('event').innerHTML
  if(m===heatMonth(game)&&civic.some(o=>o.id==='cool'))$('event').innerHTML='<div class="notice"><b>Heat wave</b> · Families are looking for a cool place. Your service center can help.</div>'+$('event').innerHTML
 }
 if(t.lease)$('event').innerHTML+='<p>Co-op opens in month '+t.lease+'.</p>'
 for(const b of develop(game.opening.seats[0].neighborhood,[]).sites)if(!b.connected&&!(fresh&&b.id==='park'))jobs.push(label(b.id)+' needs a connected street along any side')
 $('work').innerHTML=jobs.length?'<div class="notice"><b>Projects</b><br>'+jobs.join('<br>')+'</div>':''
 $('pulse').hidden=!h
 if(h&&$('pulse').dataset.turn!==save.seed+'-'+h.month+'-'+save.extended){
  $('pulse').innerHTML='<span class="pulseTitle">Month '+h.month+' results ↗</span>'+townPulse(h)
  $('pulse').dataset.turn=save.seed+'-'+h.month+'-'+save.extended
  $('pulse').onclick=()=>dialog('Month '+h.month+' results',end?reviewMonth(h,target,pause()):growthReport(h),'Done')
 }else if(!h)delete $('pulse').dataset.turn
 $('latest').innerHTML=latestEvents(h)
 $('planning').hidden=end;$('undo').hidden=end;$('reports').disabled=!h
 $('budget').disabled=game.finished
 const laborView=game.publicPay&&(end?h.jobs:previewJobs(game,p,save.tax))
 $('jobs').innerHTML=laborView?.workers?'Jobs '+(laborView.workers-laborView.unemployed)+'/'+laborView.workers+'<small>M'+(end?h.month:m)+(end?' actual':' est.')+'</small>':'Jobs'
 $('jobs').title=end?'Settled employment':'Estimated employed residents / workforce'
 $('actions').hidden=end
 $('decisions').innerHTML=''
 for(const b of $('departments').querySelectorAll('[data-group]'))b.hidden=intro||end
 $('recap').innerHTML=end?debrief(h,target,pause())+'<details><summary>Full report</summary>'+report(h)+'</details>':''
 $('updates').classList.toggle('atEnd',end)
 if(end)$('hint').textContent=''
 if(!end&&estimate.supportReserve)$('event').innerHTML+=reserveNote(estimate)
 if(!end&&laborView?.construction)$('event').innerHTML+=workWarning(laborView)
 const overBudget=!end&&game.publicPay&&p.free+bridge(game)<0
 if(!end&&!overBudget&&p.free<0)$('work').innerHTML='<div class="notice"><b>Bank advance</b> · Bills are '+cashText(-p.free)+' above cash before receipts. The bank will cover the gap for a 10% fee and collect it from spare cash later.</div>'+$('work').innerHTML
 if(overBudget)$('work').innerHTML='<div class="notice">Lower public pay in Jobs to cover the '+cashText(-p.free)+' shortfall before receipts.</div>'+$('work').innerHTML
 $('commit').disabled=!!overBudget
 $('commit').textContent=pause()?'Play months 5–6':game.finished?'New game':'Submit Plans'
 $('status').innerHTML=end?'Month '+h.month:'<b>Plan total '+cashText(p.cost)+'</b><small>'+cashText(p.free)+' free after bills & holds</small>'
 if(!end){
  $('actions').textContent=(limit-save.orders.length)+' '+(limit-save.orders.length===1?'action':'actions')+' left'
  $('rate').value=String(save.tax)
  $('rateNote').textContent=revised(game.opening)?'Higher rates leave families less to spend in shops and weaken a grocer bid.':'Higher rates can push families away.'
  $('undo').disabled=!save.orders.length
  $('hint').textContent=view==='activity'?data.trips+' trips · Homes show residents, streets show trips.':view==='rivals'?'Last close · rivals plan at the same time.':view==='town'?cameraHint():''
  const offered=options(game,0,save.orders).filter(a=>!queued(a.id))
  // A physical project owns map geometry. Civic decisions never enter the rail.
  renderOrders(p,offered.filter(o=>o.project),m,limit,address)
  const decisions=p.chosen.filter(o=>!o.project)
  $('decisions').innerHTML=decisions.map(o=>'<button data-group="'+groupFor(o.id)+'">'+o.name+' · '+cashText(o.price)+' ↗</button>').join('')
  for(const b of $('departments').querySelectorAll('[data-group]')){
   const n=decisions.filter(o=>groupFor(o.id)===b.dataset.group).length
   b.textContent=b.dataset.group+(n?' · '+n:'')
  }
  if(group!=='All'){
   $('departmentTitle').textContent=group
   $('policy').hidden=group!=='City Hall'
   const choices=offered.filter(o=>!o.project&&groupFor(o.id)===group)
   const empty=group==='Rivals'?(progress(game,save.orders).last||'Start the challenge by month '+lastChallenge(game)+'.'):group==='Business'?(t.tenant?t.tenant+' occupies the entire site.':t.lease?'Co-op opens in month '+t.lease+'.':market.available&&m===months?'A co-op would open after the final month.':market.building?'Connect your Vacant Business Space to a street to attract a tenant.':'Build Vacant Business Space to attract a tenant.'):''
   $('groupNote').textContent=choices.length||group==='City Hall'||decisions.some(o=>groupFor(o.id)===group)?groupTips[group]:empty
   renderOrders(p,choices,m,limit,address,group)
  }
 }
 draw(p.reserved,p)
 storeGame()
}
function choose(id){
 id=orderKey(id)
 const chosen=queued(id)
 if(!chosen&&movable(id))return placeSite(id)
 function change(){
  let proposed=chosen?save.orders.filter(a=>a!==chosen):[...save.orders,id]
  // Removing an approach also cancels dependent draft orders.
  if(chosen){
   const kept=[]
   for(const a of proposed){
    try{draft(game,[...kept,a]);kept.push(a)}catch{}
   }
   proposed=kept
  }
  draft(game,proposed)
  save.orders=proposed
  render()
  $('list').querySelector('[data-id="'+id+'"]')?.focus({preventScroll:true})
 }
 if(!chosen&&id.startsWith('ramp-'))dialog('Open two-way travel?','<p>The ramp occupies its public interchange when finished in month '+(game.opening.turn+1)+'. Visitors may shop or move here. Your residents can also leave for another town.</p>','Plan ramp',change,'Cancel')
 else if(!chosen&&id==='challenge-C')dialog('Challenge Northgate?','<p>Put '+cashText(challengeFee(game)*100)+' into escrow to open their ramp for three months. Gain more of their people than they gain of yours. Northgate gets the fee on a tie or loss. A winning fee remains held in this trial. Moves stand either way.</p>','Plan challenge',change,'Cancel')
 else if(!chosen){
  const offer=options(game,0,save.orders).find(o=>o.id===id)
  if(!offer)return
  const cost=line('Plan cost',cashText(offer.price))+(offer.liability?line('Funds held',cashText(offer.liability)):'')
  dialog(offer.name,'<p>'+offer.detail+'</p><div class="ledger">'+cost+line('Actions used if planned','1')+'</div>',
   'Plan · '+cashText(offer.price),change,'Cancel')
 }else change()
}
$('planned').onclick=$('list').onclick=$('otherList').onclick=$('otherPlanned').onclick=e=>{
 const button=e.target.closest('button')
 if(!button||button.disabled)return
 if($('manage').open)$('manage').close()
 if(button.dataset.site)inspectFootprint(button.dataset.site)
 else choose(button.dataset.id)
}
$('undo').onclick=()=>{if(save.orders.length)choose(save.orders.at(-1))}
$('rate').onchange=()=>{save.tax=Number($('rate').value);render()}
function monthlyLedger(h){
 const estimated=!!h.estimated
 const income=h.property+h.tax+(h.sales??0)
 const maintenance=h.maintenance.map(b=>line(label(b.id),cashText(-b.cost))).join('')
 return '<div class="ledger monthly">'+line('Property tax',cashText(h.property))+line('Wage tax',cashText(h.tax))+
  line('Sales tax',h.sales===null?'Pending':cashText(h.sales))+line('Tax income',cashText(income))+'</div>'+
  '<div class="ledger monthly">'+line('Services incl. utilities',cashText(-h.services))+
  (maintenance?'<details><summary>Building upkeep <b>'+cashText(h.services-h.operations)+'</b></summary>'+maintenance+'</details>':'')+
  line('Operating costs',cashText(-h.operations))+'</div>'+
  '<div class="netResult '+(h.net<0?'deficit':'')+'">'+line(estimated?'Estimated monthly net':'Monthly net',monthlyChange(h.net))+'</div>'+
  reserveNote(h)+(h.support?'<p>Services include '+cashText(h.support)+' in job support after two months of high unemployment.</p>':'')+workWarning(h.jobs)+(h.jobs?.savings?'<p>Local staffing '+(estimated?'could save ':'saved ')+cashText(h.jobs.savings)+' on services, included above.</p>':'')+
  (estimated?'<p>Based on current residents and buildings operating by month end. Retail estimates use current household budgets and prior shopping participation, or 75% for a new shop. Sales and hiring can change. New arrivals pay taxes next month.</p>':'')+
  '<p>Construction and other one-time payments affect cash separately.</p>'
}
function openBudget(showNet){
 const plan=game.finished?null:draft(game,save.orders)
 const rows=[...game.history].reverse()
 const selected=showNet||pause()||game.finished?rows[0]?.month??game.opening.turn:game.opening.turn
 if(plan&&!pause())rows.unshift(monthlyEstimate(game,plan,save.tax))
 const tabs=plan?'<div class="budgetTabs"><button id="cashTab">Cash budget</button><button id="netTab">Monthly net</button></div>':''
 dialog('Budget',tabs+'<div id="budgetContent"></div>','Done')
 function display(net){
  if(plan){
   $('cashTab').setAttribute('aria-pressed',String(!net))
   $('netTab').setAttribute('aria-pressed',String(net))
  }
  if(!net){
   $('budgetContent').innerHTML=forecast(plan)+'<p>Higher wage tax brings in more per job but can cost you households. Vacancies pay nothing. Duplexes offer lower rents and no single-home property tax.</p>'
   return
  }
  $('budgetContent').innerHTML='<select id="netMonth" aria-label="Monthly net period">'+rows.map(h=>
   '<option value="'+h.month+'">Month '+h.month+' · '+(h.estimated?'Estimate':'Actual')+'</option>').join('')+'</select><div id="netLedger"></div>'
  const period=$('netMonth')
  period.value=String(selected)
  period.onchange=()=>$('netLedger').innerHTML=monthlyLedger(rows.find(h=>h.month===Number(period.value)))
  period.onchange()
 }
 if(plan){
  $('cashTab').onclick=()=>display(false)
  $('netTab').onclick=()=>display(true)
 }
 display(showNet||!plan)
}
$('budget').onclick=()=>openBudget(false)
function pressureReport(){
 const h=game.history.at(-1)
 const metric=(value,count,total,target,format)=>'<div class="pressureMetric"><span>'+format(count)+' / '+format(total)+'</span><strong>'+ (value===null?'No data':(value*100).toFixed(1)+'%')+'</strong></div>'+
  '<progress max="100" value="'+(value===null?0:value*100)+'" aria-label="Observed share"></progress><small>Threshold '+target+'%'+(value!==null&&value*100>=target?' · Met':'')+'</small>'
 dialog('Regional pressure','<p>Economic dependence is measured in each direction. Work is not tracked by town yet. This report cannot transfer ownership.</p>'+
  (!h?.pressure?.length?'<p>Submit the first month to collect evidence.</p>':
   '<p>Only recorded pre-tax purchases count; residents are counted once from the start to the end of the window.</p><div class="line"><label for="pressureMonthSelect">Review month</label><select id="pressureMonthSelect">'+game.history.map(m=>'<option value="'+m.month+'">Month '+m.month+'</option>').join('')+'</select></div><p id="pressurePeriod"></p><div id="pressureRows"></div>')+
  '<p><button id="pressureReports">Monthly reports</button></p>','Done')
 $('pressureReports').onclick=()=>{ $('modal').close();openReports() }
 if(!h?.pressure?.length)return
 const selector=$('pressureMonthSelect')
 selector.value=String(h.month)
 function show(){
  const rows=game.history.find(m=>m.month===Number(selector.value))?.pressure??[]
  $('pressurePeriod').textContent='Last '+(rows[0]?.window??0)+' settled month(s)'
  $('pressureRows').innerHTML=names.slice(1).map(name=>'<section class="pressureRival"><h3>'+name+'</h3>'+rows.filter(p=>p.origin===name||p.rival===name).map(p=>
   '<div class="pressureDirection"><h4>'+p.rival+' draws from '+p.origin+'</h4><div class="pressureStatus">'+p.held+' of 3 measures · '+Math.min(p.closes,closesRequired)+' / '+closesRequired+' qualifying closes'+(p.closes>=closesRequired?' · Threshold reached (trial only)':'')+'</div>'+
   '<b>Residents</b>'+metric(p.people,p.peopleCount,p.peopleTotal,takeoverThresholds.people*100,String)+
   '<b>Shop spending</b>'+metric(p.spending,p.spendingCents,p.spendingTotal,takeoverThresholds.spending*100,cashText)+
   '<small>Work · Not tracked (threshold 35%)</small></div>').join('')+'</section>').join('')
 }
 selector.onchange=show;show()
}
$('regionalPressure').onclick=pressureReport
function exportPlaytest(){
 // Only this town's inputs and results, not the saved town behind a test session.
 const {seed,start,tuning,parkCell,plays,orders,tax,pay,extended}=save
 const payload={schema:1,rules:game.opening.rules,seed,start,tuning,parkCell,plays,orders,tax,pay,extended,
  finished:game.finished,shortfall:game.shortfall??null,cash:game.opening.balances['town-A'],
  debt:game.towns[0].debt??0,standing:revised(game.opening)?standing(game):null,history:game.history}
 const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}))
 const a=document.createElement('a');a.href=url;a.download='elm-'+game.opening.rules+'-'+seed+'-M'+game.history.length+'.json'
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function openReports(){
 dialog('Monthly reports','<p>Game seed '+save.seed+' · '+game.opening.rules+'</p><div class="line">'+
  '<button id="exportPlaytest">Export playtest (JSON)</button>'+(revised(game.opening)?'<button id="reportPressure">Regional pressure</button>':'')+'</div>'+
  (game.history.length?[...game.history].reverse().map(h=>'<h2>Month '+h.month+'</h2>'+report(h)).join(''):'<p>No settled months yet.</p>'),'Done')
 $('exportPlaytest').onclick=exportPlaytest
 if($('reportPressure'))$('reportPressure').onclick=()=>{$('modal').close();pressureReport()}
}
$('reports').onclick=openReports
$('settings').onclick=openSettings
$('help').onclick=()=>parkGame(game)?dialog('From park to neighborhood','<p>Month 1 · Move the park for free until this month ends. Use two actions to place homes and a street in either order. Run a street between the park and homes. Any shared edge works. Each house takes one action. The three-home block builds all three together. Taxes begin the following month.</p><p>Month 2 · Use up to two actions to extend streets, finish housing or build Vacant Business Space. Add D8 for future highway access. Utilities are automatic.</p><p>Month 3 · Three actions and wage tax controls unlock. Bid for the grocer with a connected storefront or lease to a co-op in M4 or M5. A lease opens next month.</p><p>Individual homes need roads and services. '+routeText()+' Start duplexes by M4 and two-month projects by M5.'+(localRules(game.opening)?'</p><p>Two consecutive months with more than half the workforce unemployed trigger $10 per unemployed worker in job support the following month.':'')+'</p><p>Reach '+practiceTarget(game,false)+' residents and a surplus at month 4. Continue to month 6 to aim for '+practiceTarget(game,true)+'. Keep enough cash for the next month’s bills before new tax receipts.</p>','Play'):dialog('Play the neighborhood','<p>Attract 36 residents and collect more recurring taxes than you spend on services and upkeep. This untimed rehearsal has four months and two optional months.</p><p>Choose up to three orders a month. Select a site on the grid. Rotate with the button or R. Use arrow keys or drag to move. Edit site changes a planned order. Review and end the month to pay once. Competitors act at the same time.</p><p>A one-month street opens at this close. A two-month project begun in month one opens at the end of month two. Buildings pay upkeep from completion, even without a street. Occupied homes start paying next month.</p><p>Build an access road and ramp for migration. Families compare taxes, shops, parks and housing. They can choose to stay. Shops compete for spending and jobs depend on sales.</p><p>One grocer picks a town after month one. The supply bid helps but a tied offer goes to a draw. A co-op is available later. The last two months are optional. Projects scheduled after month four need that extension.</p>','Play')
function resetGame(){pickLayout()}
$('layoutName').onclick=resetGame
$('movePark').onclick=()=>placeSite('parkSetup')
$('goals').onclick=showGoals
$('reset').onclick=resetGame
$('commit').onclick=()=>{
 if(game.finished)return resetGame()
 if(pause()){save.extended=true;view='grid';render();window.scrollTo(0,0);return}
 const p=draft(game,save.orders),m=game.opening.turn
 const details=p.chosen.map(o=>{
  const f=footprint(o.project)
  const size=o.id==='street'?streetQuantity(f.cells.length,o.price/f.cells.length):f?.size
  return line(o.name+' · M'+(m+o.months-1)+(f?'<small>'+size+' · '+f.range+'</small>':''),cashText(o.price))
 }).join('')
 const warnings=p.reserved.sites.filter(s=>!s.connected).map(s=>label(s.id)+' needs a connected street along any side. Upkeep still applies.').join(' ')
 const timeline=p.chosen.filter(a=>a.project?.kind==='building').map(a=>{
  const due=m+a.months-1
  return '<p>'+a.name+' · '+a.project.lots.length+' cells reserved. Upkeep starts in month '+due+'. '+(a.project.homes&&a.project.type!=='duplex'?'Earliest property tax in month '+(due+1)+'.':'')+'</p>'
 }).join('')
 dialog('Commit month '+m+'?',(details?'<div class="ledger">'+details+line('Plan total',cashText(p.cost))+'</div>':'<p>Hold your funds. Existing work and recurring bills continue.</p>')+
  '<p>Wage tax '+save.tax+'%'+(game.publicPay?' · Public pay $'+game.publicPay:'')+' · '+save.orders.length+'/'+actionLimit(game)+(actionLimit(game)===1?' action':' actions')+'</p>'+forecast(p)+timeline+
  (m<months&&p.free<p.bills?'<div class="notice"><b>Low cash reserve</b> · '+cashText(p.free)+' left before receipts. This month’s bills are '+cashText(p.bills)+'. If you cannot cover the next month’s bills after settlement, the game ends.</div>':'')+
  line('Estimated monthly net',monthlyChange(monthlyEstimate(game,p,save.tax).net))+
  (parkGame(game)?'<p>'+nextStep(p,m,practiceTarget(game,save.extended),monthlyEstimate(game,p,save.tax))+'</p>':'')+
  reserveNote(monthlyEstimate(game,p,save.tax))+(game.publicPay?workWarning(previewJobs(game,p,save.tax)):'')+
  (warnings?'<div class="notice">'+warnings+'</div>':'')+
  (p.chosen.some(o=>m+o.months-1>4)&&m<=4?'<p>Finishing this plan requires the optional months.</p>':'')+
  (parkGame(game)&&m===1?'<p><b>Park location · '+footprint(p.reserved.map.buildings.find(b=>b.id==='park')).range+'</b><br>The park stays here permanently once you end this month.</p>':'')+
  '<p>Ending this month locks all decisions. Rivals resolve together.</p>','End month '+m,()=>{
   try{
    const next=closeMonth(game,save.orders,save.tax)
    save.plays.push({orders:save.orders,tax:save.tax,pay:save.pay,frontage:true,expandedHomes:true});save.orders=[];group='All';game=next;view='grid'
    render();window.scrollTo(0,0)
    const settled=game.history.at(-1)
    $('updates').scrollTop=0
    if(game.finished||pause())dialog(pause()?'Month 4 checkpoint':'Final results',reviewMonth(settled,practiceTarget(game,save.extended),pause()),'View town')
    else dialog('Month '+m+' results',growthReport(settled),'Plan month '+(m+1))
   }catch(e){notice(e.message)}
  },'Edit plan')
}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{view=b.dataset.view;render()}
$('light').onclick=()=>{dusk=!dusk;render()}
wireCamera()
render()
