const $=id=>document.getElementById(id)
const cashText=n=>(n<0?'−':'')+'$'+(Math.abs(n)/100).toLocaleString('en-US',{minimumFractionDigits:n%100?2:0})
const streetQuantity=(n,unit)=>n+(n===1?' cell':' cells')+' × '+cashText(unit)
const orderPrice=o=>cashText(o.price)+(['infill','duplex','street'].includes(o.id)?' total':'')
const line=(a,b)=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>'
// Keep the main save key stable. The build gives each comparison page its own slot.
const defaultStart=townStart
const scenario=defaultStart===eventStart&&typeof location!=='undefined'?new URLSearchParams(location.search).get('scenario'):null
const regionalMode=scenario==='region'
const townMode=scenario==='town'||regionalMode&&new URLSearchParams(location.search).get('start')==='town'
const campaignMode=regionalMode||scenario==='campaign'||townMode
const duration=townMode?60:campaignMode?(new URLSearchParams(location.search).get('months')==='36'?36:60):16
const workshopMode=scenario==='workshop'
const eventMode=scenario==='events'
const defenseMode=scenario==='defense'
const takeoverMode=defenseMode||scenario==='takeover'
const growthMode=scenario==='growth'
const recoveryMode=scenario==='recovery'
const eventTrial=()=>({...workshopTrial(),start:eventStart})
const storage='elm-play-v1'+(regionalMode?'-region-v1-'+(townMode?'town':duration):townMode?'-town-v1':campaignMode?'-campaign-'+duration+'-v1':growthMode?'-growth-v1':defenseMode?'-defense-v1':takeoverMode?'-takeover-v1':recoveryMode?'-recovery-v1':eventMode?'-events-v1':workshopMode?'-workshop-v1':'')
let save={start:defaultStart,pay:50,seed:42,plays:[],orders:[],tax:9,extended:false},game,dusk=false,view='grid',cache='',callback
if(townMode)save={...townTrial(),start:eventStart}
if(takeoverMode)save={...takeoverTrial(defenseMode),start:eventStart}
if(workshopMode)save=workshopTrial()
if(eventMode)save=eventTrial()
if(recoveryMode)save={...rescueTrial(),start:eventStart}
if(growthMode)save={...growthTrial(),start:eventStart}
function recover(){
 delete $('list').dataset.month
 game=startGame(save.seed,save.start,save.tuning,!!save.pay)
 if(campaignMode)launchCampaign(game,duration)
 if(regionalMode)game.campaign.competition={programs:[]}
 if(eventRules(game.opening))game.legacyGoals=!!save.plays.length&&!save.plays[0].deals
 if(recoveryMode)game.recoveryTrial=true
 if(save.parkCell!==undefined)game=movePark(game,save.parkCell,[])
 // Replay prior closes with the rule used when the player committed them.
 for(const p of save.plays){
  setHousingLimits(game,!p.expandedHomes)
  game.opening.seats[0].neighborhood.streetFrontage=!!p.frontage
  if(save.pay)game.publicPay=p.pay??50
  game.balance=p.balance?validateBalance(p.balance):undefined
  game.taxes=p.taxes?purchaseTaxes(p.taxes.sales,p.taxes.services):undefined
  game.payoffs=p.payoffs
  game.localPayroll=!!p.localPayroll
  game.legacyDeals=!p.deals
  game=closeMonth(game,p.orders,p.tax)
 }
 game.payoffs=save.payoffs
 game.legacyDeals=false
 game.localPayroll=eventRules(game.opening)&&!takeoverMode&&!eventMode&&!recoveryMode
 if(game.localPayroll){
  game.taxes=save.taxes?purchaseTaxes(save.taxes.sales,save.taxes.services):purchaseTaxes(8,save.plays.length?0:8)
  save.taxes=game.taxes
 }
 if(game.localPayroll)game.balance=save.balance?validateBalance(save.balance):balanceDefaults()
 if(save.pay)game.publicPay=save.pay
 setHousingLimits(game)
 game.opening.seats[0].neighborhood.streetFrontage=true
 if(!game.finished)draft(game,save.orders)
}
let group='All'
const actionGroups={wageBoost:'Rivals',cleanup:'City Hall',shareShop:'Business',depot:'Business',picnic:'City Hall',benefit:'City Hall',...Object.fromEntries(Object.keys(responses).map(id=>[id,'City Hall'])),annex:'City Hall',workshop:'Build',millLater:'Business',mill:'Business',studio:'Business',market:'Build',services:'Build',infill:'Build',duplex:'Build',park:'Build',connect:'Transport',street:'Transport',
 'ramp-east':'Transport','ramp-west':'Transport',cool:'City Hall',expand:'City Hall',relief:'City Hall',music:'City Hall',museum:'City Hall',dispatch:'Business',office:'Business',packing:'Business',grant:'Business',rebate:'Business',payroll:'Business',guarantee:'Business',coop:'Business','challenge-C':'Rivals'}
const groupTips={
 Build:'Any side of a building can touch a connected street.',
 Transport:'Run streets alongside buildings. An access road and ramp open regional travel.',
 'City Hall':'Set wage tax without spending an action. Check bills in Money.',
 Business:'One tenant per storefront. Compare your offer with the cost of keeping it vacant.',
 Rivals:'Use Expand for recruiting and takeover bids. The Northgate challenge opens a temporary road.'
}
$('departments').onclick=$('decisions').onclick=e=>{
 const button=e.target.closest('[data-group]')
 if(button){
  group=button.dataset.group
  render()
  $('manage').showModal()
  $('manage').scrollTop=0
 }
}
// Later appends rebuild the event panel, so its civic buttons are handled by delegation.
$('event').addEventListener('click',e=>{
 const b=e.target.closest('.civicOffer')
 if(b?.dataset.civic==='Park')return showFundraisers()
 if(b?.dataset.civic==='Survey')return openSurvey()
 if(b)document.querySelector('#departments [data-group="'+b.dataset.civic+'"]').click()
})
$('doneManaging').onclick=()=>$('manage').close()
$('manage').onclose=()=>{group='All'}
let readError=false
try{const saved=localStorage.getItem(storage);if(saved){
  save=JSON.parse(saved)
  // An untouched save moves to the current rules. A town in progress keeps the rules it started with.
  if(!save.plays.length&&!save.orders.length&&save.parkCell===undefined&&!save.tuning&&[parkStart,originalPark,localStart,townStart,livingStart,economyStart,budgetStart,affordabilityStart,seasonStart,commerceStart,eventStart].includes(save.start)){save.start=defaultStart;save.pay??=50}

 }
 recover()}
catch{save={start:defaultStart,pay:50,seed:42,plays:[],orders:[],tax:9,extended:false};game=startGame(42,defaultStart,undefined,true);if(campaignMode)launchCampaign(game,duration);if(regionalMode)game.campaign.competition={programs:[]};readError=true}
function storeGame(){
 try{if(readError)throw Error();localStorage.setItem(storage,JSON.stringify(save));$('save').textContent='Saved on this device · Game '+save.seed+(game?.campaign?' · '+duration+' months · '+(regionalMode?'Regional · ':'')+stageNames[game.campaign.stage]:game&&eventRules(game.opening)?' · Regional events':game&&commerceRules(game.opening)?' · Industry and expansion':game&&seasonRules(game.opening)?' · Ten-month neighborhood':game&&affordabilityRules(game.opening)?' · Housing and household finances':game&&householdRules(game.opening)?' · Household budgets':game&&economic(game.opening)?' · Local economy':game&&living(game.opening)?' · Household choices':game&&revised(game.opening)?' · Revised rules':' · Original rules')}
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
 const cells=project.kind==='building'?project.lots:roadCells(game.opening.seats[0].neighborhood,project)
 const xs=cells.map(i=>i%layout.width),ys=cells.map(i=>Math.floor(i/layout.width))
 const left=Math.min(...xs),top=Math.min(...ys),right=Math.max(...xs),bottom=Math.max(...ys)
 const addr=(x,y)=>String.fromCharCode(65+x)+(y+1)
 const start=addr(left,top),finish=addr(right,bottom)
 return {cells,size:(right-left+1)+'×'+(bottom-top+1),range:start===finish?start:start+'–'+finish}
}
const mapRows=()=>game.opening.seats[0].neighborhood.height
function publicLand(map){
 if(!map.reserved)return ''
 return rect(0,600,600,(map.height-12)*50,'#a9ceba')+map.reserved.map(i=>{
  const x=i%12*50,y=Math.floor(i/12)*50
  return rect(x,y,50,50,'#495e68')+'<path d="M'+(x+10)+' '+(y+40)+'l30 -30" stroke="#ced7d8" stroke-width="4"/>'
 }).join('')
}
function workshopTile(x,y,w,h){
 const lease=game.towns[0].firm
 const title=lease?(lease.id==='mill'?'Mill':'Studio'):'Workshop'
 const open=lease&&lease.opens<game.opening.turn
 const jobs=game.history.at(-1)?.jobs?.slots.find(s=>s.sector===lease?.id)
 return rect(x+3,y+3,w-6,h-6,open?'#15605a':'#596d80',6)+
  tag(x+w/2,y+h/2-15,title)+tag(x+w/2,y+h/2+15,open?(jobs?.filled??0)+' jobs':lease?'M'+lease.opens:'Vacant')
}
function axes(){
 let s=''
 for(let i=0;i<mapRows();i++){
  const t=(x,y,n)=>'<text x="'+x+'" y="'+y+'" font-size="19" fill="#233b3b" text-anchor="middle">'+n+'</text>'
  s+=(i<12?t(i*50+25,-10,String.fromCharCode(65+i)): '')+t(-19,i*50+31,i+1)
 }
 return s
}
function inspectFootprint(id){
 if(id==='street')return drawStreets()
 if(movable(id))return placeSite(id)
 const order=options(game).find(o=>o.id===id),f=footprint(order.project)
 const selected=queued(id)
 const p=draft(game,save.orders)
 const taken=new Set([...p.reserved.map.buildings.flatMap(b=>b.lots),...p.reserved.map.roads.flatMap(r=>roadCells(game.opening.seats[0].neighborhood,r))])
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
 const svg='<svg role="img" aria-label="'+f.size+' at '+f.range+'" viewBox="-37 -37 640 '+(40+mapRows()*50)+'" style="display:block;width:100%;max-height:45vh">'+axes()+map+'</svg>'
 if(!selected&&canSplitHighway(id))return highwayDialog(order,svg+'<p><b>'+f.range+' · 4 cells</b> · No monthly upkeep. A separate ramp is required for visitors, commuting and moves.</p>')
 dialog(order.name+' · '+f.size,svg+'<p><b>'+f.range+' · '+area+'</b> · '+status+'</p><p>'+(why||order.detail)+'</p>',why?'Close':selected?'Remove order':'Plan · '+cashText(order.price),why?null:()=>choose(id,true),'Cancel')
}
function footage(b){
 const x=b.lots[0]%12*50,y=Math.floor(b.lots[0]/12)*50
 const w=50*(Math.max(...b.lots.map(i=>i%12))+1)-x
 return {x,y,w,h:2500*b.lots.length/w}
}
const labels={picnic:'Family picnic',benefit:'Benefit concert',...Object.fromEntries(Object.entries(responses).map(([id,r])=>[id,r.name])),annex:'South strip',workshop:'Workshop',mill:'Furniture mill',studio:'Design studio',relief:'Property tax relief',packing:'Shipment crew',music:'Evening concerts',museum:'Museum exhibits',dispatch:'Regional order',office:'Office contract',grant:'Opening grant',payroll:'Hiring subsidy',rebate:'Tax rebate',expand:'Service center expansion',market:'Vacant Business Space',hall:'Town hall',services:'Services',homes:'3 homes',infill:'Home block',duplex:'Duplexes',park:'Park',street:'Street',connect:'Access road','ramp-east':'East ramp','ramp-west':'West ramp',coop:'Co-op',guarantee:'Grocer bid',cool:'Cooling center','challenge-C':'Challenge'}
const label=id=>growthType(id)?growthTypes[growthType(id)].name:id.startsWith('clear-')?'Clear '+label(id.slice(6)).toLowerCase():houseType(id)?.name||labels[id]||id
const groupFor=id=>id.startsWith('civic-')?'City Hall':id.startsWith('bus-')?'Transport':id.startsWith('lease-')?'Business':id.startsWith('land-')||id.startsWith('clear-')?'City Hall':houseType(id)?'Build':actionGroups[id]
// Match unit order to the orientation of the 3D block. Each duplex has two units.
function homeTiles(b,sizes,x,y,w,h){
 if(b.homes===1){
  const n=sizes[0]
  return rect(x+4,y+4,w-8,h-8,n?'#12665c':'#dde5e0',6)+'<text x="'+(x+w/2)+'" y="'+(y+h/2+9)+'" text-anchor="middle" font-size="26" fill="'+(n?'white':'#566c68')+'">'+(n||'0')+'</text>'
 }
 const paired=b.type==='duplex',cols=b.type==='flats'?2:paired?4:3,rows=b.type==='tower'?3:paired||b.type==='flats'?2:1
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
    return line(unit,resident?householdLabel(resident):'Vacant')
   }).join('')
  }).join('')
}
function mapProjects(p){
 return p.finished?[...p.finished,...p.pending]:[]
}
function planOutline(project,map){
 if(project.kind==='ramp')return '' // The public lanes are shown in Region.
 const cells=new Set(footprint(project).cells)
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
 let s=rect(0,0,600,d.map.height*50,'#c5d7b6')+publicLand(d.map)+routes(d.map.roads)
 for(const b of d.map.buildings){
  if(movingPark&&b.id==='park')continue
  const {x,y,w,h}=footage(b),planned=projects.find(p=>p.id===b.id)
  s+=rect(x+2,y+2,w-4,h-4,planned?(planned.started===game.opening.turn?'#d8eaff':'#e2b26a'):b.id==='park'?'#699863':b.homes?'#9ebcb6':'#738790',5)
  if(b.homes&&!planned&&!queued('replace-'+b.id)&&d.sites.find(a=>a.id===b.id).connected){
   const sizes=Array.from({length:b.homes},(_,i)=>game.opening.households.find(h=>h.home.seat==='A'&&h.home.building===b.id&&h.home.unit===i)?.size??0)
   s+=homeTiles(b,sizes,x,y,w,h)
   continue
  }
  if(b.homes===1&&!queued('replace-'+b.id)){
   s+=tag(x+w/2,y+h/2,planned?'M'+planned.due:'Idle')
   continue
  }
  if(!planned&&queued('replace-'+b.id)){
   s+=rect(x+2,y+2,w-4,h-4,'#92382c',4)+tag(x+w/2,y+h/2,'Clear')
   continue
  }
  if(!planned&&growthType(b.id)){s+=growthTile(b,x,y,w,h,d);continue}
  if(b.id==='workshop'&&!planned){s+=workshopTile(x,y,w,h);continue}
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
 for(let i=1;i<12;i++)s+=rect(50*i,0,1,d.map.height*50,'#29383533')
 for(let i=1;i<d.map.height;i++)s+=rect(0,50*i,600,1,'#29383533')
 if(!movingPark&&d.map.allowEmptyRoads&&!d.access.length){
  const park=d.map.buildings.find(b=>b.id==='park')
  for(const i of frontage(d.map,park))if(!d.map.buildings.some(b=>b.lots.includes(i)))
   s+='<rect x="'+(i%12*50+4)+'" y="'+(Math.floor(i/12)*50+4)+'" width="42" height="42" fill="#ffdf8544" stroke="#99601a" stroke-width="3" stroke-dasharray="7 4"/>'
 }
 if(!d.approachReady)s+='<rect x="152" y="402" width="46" height="196" fill="#fff5" stroke="#596f62" stroke-dasharray="7 5" stroke-width="3"/>'
 for(const w of projects){
  if(w.started===game.opening.turn||w.phase)s+=planOutline(w.project,d.map)
  if(w.phase)for(const i of w.project.cells)s+=tag(i%12*50+25,Math.floor(i/12)*50+25,'M'+w.due)
 }
 return s+'<g transform="translate(175 500) rotate(-90)">'+tag(0,0,d.regionalAccess?'To ramps':'Access road')+'</g>'
}
function lanePair(x,y,flip=false){
 return '<g transform="translate('+x+' '+y+')">'+rect(0,0,42,49,'#354953')+rect(20,0,2,49,'#e7bb68')+
  '<path d="M10 40V9m-6 7 6-7 6 7M32 9v31m-6-7 6 7 6-7" fill="none" stroke="#fff" stroke-width="3" transform="rotate('+(flip?180:0)+' 21 24)"/></g>'
}
function rampPreview(side){
 const region=game.opening.region,site=rampSite(region,region.towns[0],side)
 return '<svg viewBox="0 0 300 136" role="img" aria-label="One local street meets two public lanes, one entering and one exiting">'+
  rect(0,0,300,136,'#e5eee9',9)+rect(140,0,20,42,'#354953')+
  '<text x="10" y="22">Local street</text>'+lanePair(side==='west'?119:140,41)+
  '<text x="10" y="70">'+site.footprint.length+' public cells</text>'+rect(0,90,300,46,'#354953')+
  '<text x="150" y="119" fill="white" text-anchor="middle">Regional highway</text></svg>'
}
function towns(){
 const cards=game.opening.seats.map((s,i)=>{
  const t=game.towns[i],x=i%2*310,y=i<2?15:347
  const pop=game.opening.households.filter(h=>h.home.seat===s.id).reduce((n,h)=>n+h.size,0)
  const connected=s.neighborhood.ramp||game.opening.challenges?.some(c=>c.target===s.id)
  const pending=t.work.some(w=>w.project.kind==='ramp')||!i&&save.orders.some(id=>id.startsWith('ramp-'))
  const txt=(offset,text,size)=>'<text x="'+(x+31)+'" y="'+(y+offset)+'" fill="white" font-size="'+size+'">'+text+'</text>'
  const ours=game.campaign&&boroughs(game).some(b=>b.target===i&&b.owner===0)
  const bus=game.campaign?.transit
  const served=bus&&bus.end>=game.opening.turn&&(i===bus.target||!i)
  return rect(x+10,y,270,231,ours?'#247364':i?'#394e58':'#12534a',11)+(served?rect(x+226,y+15,42,24,'#edb649',5)+'<text x="'+(x+247)+'" y="'+(y+32)+'" text-anchor="middle" font-size="14" font-weight="700" fill="#143530">BUS</text>':'')+txt(46,names[i],27)+txt(93,pop+' residents',22)+txt(129,marketStatus(game,i).building?marketStatus(game,i).name:'No business space',17)+txt(163,'Wage tax '+t.tax+'%',19)+txt(203,boroughs(game).some(b=>b.target===i)?'Owner · '+names[boroughs(game).find(b=>b.target===i).owner]:connected?'Highway open':pending?'Ramp planned':'Local only',18)
   +(connected||pending?'<g opacity="'+(connected?1:.52)+'">'+lanePair(x+124,i<2?246:298,i>=2)+'</g>':'')
 })
 return rect(0,0,600,600,'#cadaC6')+cards.join('')+rect(0,275,600,44,'#3b4b53')+tag(300,297,'Regional highway')
}
function draw(d,p){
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
  const data={...d.map,firm:game.towns[0].firm?.opens<game.opening.turn?game.towns[0].firm.id:null,tenant:game.towns[0].depot?'Parcel depot':game.towns[0].tenant,regionalAccess:Boolean(game.opening.seats[0].neighborhood.ramp),plan:d.map.buildings.some(b=>b.id==='park')?'park':'',siteIds}
  townData=data
  paintTown(false)
  $('scene').setAttribute('aria-label','Elm Heights. '+siteIds.length+' sites under construction.')
 }else{
  const live=develop(game.opening.seats[0].neighborhood,[])
  $('map').setAttribute('viewBox',mapBox().join(' '))
  $('map').innerHTML=view==='grid'?axes()+grid(d,projects,marketText())+arrivalPins(game.history.at(-1),d.map):view==='rivals'?towns():activityMap(live.map,activityNow(game))
  if(!game.finished&&!pause()&&(view==='grid'||view==='activity')){
   for(const shop of (view==='grid'?d:live).map.buildings.filter(b=>b.id==='workshop'&&!game.towns[0].firm||b.id==='market'&&newDeals(game)&&!game.towns[0].tenant&&!game.towns[0].depot)){
    const {x,y,w,h}=footage(shop)
    $('map').insertAdjacentHTML('beforeend','<rect data-property-site="'+shop.id+'" role="button" tabindex="0" aria-label="Review '+shop.id+' offers" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="transparent" style="cursor:pointer"><title>Review '+shop.id+' offers</title></rect>')
   }
  }
  $('map').onkeydown=e=>{
   if(e.target.dataset.propertySite&&['Enter',' '].includes(e.key)){e.preventDefault();openProperty(e.target.dataset.propertySite)}
  }
  $('map').setAttribute('aria-label',view==='grid'?'Reserved lots and due months. Blue dashed outlines show plans for this round.':view==='rivals'?'Population and access by town':'Occupied homes and trips from last month')
 }
}
function forecast(p){
 return '<div class="ledger">'+line('Cash on hand',cashText(game.opening.balances['town-A']))+(p.rescueCash?line('Recovery money',monthlyChange(p.rescueCash)):'')+line('Set aside for contracts',cashText(-p.held-p.reserve))+line('Plans this month',cashText(-(p.cost-p.installment)))+(p.streetDue?line('Street installment',cashText(-p.streetDue)):'')+(p.housingDue?line('Housing loan payment',cashText(-p.housingDue)):'')+(p.highwayDue?line('Highway installment',cashText(-p.highwayDue)):'')+line('Services incl. utilities',cashText(-p.base+jobSupport(game)))+(jobSupport(game)?line('Job support',cashText(-jobSupport(game))):'')+line('Building costs',cashText(p.base-p.bills))+line('Left before taxes arrive',cashText(p.free))+((game.towns[0].debt??0)?line('Owed to the bank',cashText(-game.towns[0].debt)):'')+(revised(game.opening)&&p.free<0?line('Automatic advance for bills',cashText(-p.free))+line('Bank fee · 10%',cashText(Math.round(-p.free*1.1)+p.free)):'')+(p.highwayNext?line('Highway due M'+(game.opening.turn+1),cashText(p.highwayNext)):'')+'</div>'+housingBudget(p)+'<details class="rules"><summary>How bills and taxes work</summary><p>Water, power, sewer and waste collection are automatic. Their cost is included in services.'+(parkGame(game)?' Base services cost '+cashText((game.balance?.base??50)*100)+' plus '+cashText(serviceCost(game))+' per resident each month.'+(p.service.saved?' Shared services save '+cashText(p.service.saved)+' this month.':'')+' The budget reserves costs before staffing savings.':'')+'</p><p>'+propertyNote(game)+' Wages are taxed at '+save.tax+'%. Local retail purchases are taxed at '+salesRate(game)+'%. Household services are taxed at '+serviceRate(game)+'%.'+(rebateActive(game.towns[0].deal,game.opening.turn-bidMonth(game))?' Your grocer keeps half under its rebate.':'')+' New arrivals pay next month. A hold limits spending without reducing cash.</p></details>'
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
 if(eventRules(game.opening)){
  const extra=tools.filter(b=>!b.dataset.group)
  tools.splice(0,tools.length,...extra,$('goals'),$('settings'),$('help'),$('reset'))
 }
 dialog('Town management','<div id="moreLinks">'+tools.map((b,i)=>'<button data-index="'+i+'" '+(b.disabled?'disabled':'')+'>'+b.textContent+'</button>').join('')+'</div>','Done')
 $('moreLinks').onclick=e=>{
  const tool=tools[e.target.dataset.index]
  if(tool){$('modal').close();tool.click()}
 }
 if(game.campaign){
  $('moreLinks').insertAdjacentHTML('afterend','<label class="quietOption"><input type="checkbox" id="quietReports" '+(save.quiet?'checked':'')+'> Only open important results</label><small>Keep month confirmations. Open Reports for the full history.</small>')
  $('quietReports').onchange=()=>{save.quiet=$('quietReports').checked;delete $('pulse').dataset.turn;render()}
 }
}
$('logButton').onclick=openLog
function report(h,moves=true){
 return h.events.filter(e=>moves&&e.move).map(logEntry).join('')+'<div class="ledger">'+line('Property tax',cashText(h.property))+line('Wage tax',cashText(h.tax))+(h.rentIncome?line('Town share of shop rent',cashText(h.rentIncome)):'')+line('Retail tax',cashText(h.sales))+(h.serviceTax?line('Service tax',cashText(h.serviceTax)):'')+line('Operations incl. utilities',cashText(-h.operations))+line('Income minus bills',cashText(h.net))+'</div>'+line('Orders',cashText(-h.projects))+line('Other payments',cashText(h.other))+bankLine(h)+line('Closing cash',cashText(h.cash))+line('People · visiting shoppers',h.residents+' · '+h.visits)+'<ul>'+h.news.map(n=>'<li>'+n.replace(/^([a-z0-9-]+) (finished|is being)/,(_,id,v)=>label(id)+' '+v)+'</li>').join('')+'</ul>'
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
 $('settings').textContent=game.balance?(save.returnTo?'Admin · Test town':'Admin'):save.returnTo?'Test settings':'Settings'
 $('layoutName').hidden=fresh
 $('movePark').hidden=!fresh||m!==1||end
 const address=market.building?footprint(market.building).range:''
 $('layoutName').textContent=fresh?'Central Park':starts[save.start??0].name+' · New game'
 const currentMonth=end?h.month:m
 const totalMonths=seasonRules(game.opening)||save.extended?finalMonth(game):4
 const phase=short?'Game over':pause()?'Checkpoint':game.finished?'Final results':'Planning'
 const monthLabel='Month '+currentMonth+' of '+totalMonths
 $('month').innerHTML='<b>'+monthLabel+'</b><span>'+(game.campaign&&!end?stageNames[game.campaign.stage]:phase)+'</span>'
 $('monthProgress').classList.toggle('longSeason',!!game.campaign)
 $('monthProgress').innerHTML=monthLabel+'<div aria-hidden="true">'+Array.from({length:totalMonths},(_,i)=>
  '<i class="'+(i<game.history.length?'past':i+1===currentMonth?'current':'')+'"></i>').join('')+'</div>'
 const net=game.balance&&!end?monthlyEstimate(game,p,save.tax):h??monthlyEstimate(game,p,save.tax)
 const built=develop(game.opening.seats[0].neighborhood,[])
 $('numbers').innerHTML='<span>'+cashText(game.opening.balances['town-A'])+'<small>Cash</small></span>'+
  (affordabilityRules(game.opening)?'<button id="residentOverview" aria-haspopup="dialog" title="Households, financial pressure and recent moves">':'<span title="Current residents / maximum residents in completed homes with street access">')+
  residents+'/'+(revised(game.opening)?homePlaces(game,built):built.housingPlaces)+'<small>Residents / Capacity</small>'+(affordabilityRules(game.opening)?'</button>':'</span>')+
  '<button id="monthlyNet" aria-haspopup="dialog" title="View monthly income and expenses">'+cashText(net.net-(net.estimated?p.installment:0))+'<small>'+(net.estimated?'After payments · M'+net.month+' est.':'Monthly balance · Month '+net.month)+'</small></button>'
 if($('residentOverview'))$('residentOverview').onclick=openResidents
 $('monthlyNet').onclick=()=>openBudget(true)
 housingSummary(data)
 const vacant=built.homes-data.occupied
 const estimate=end?h:net.estimated?net:monthlyEstimate(game,p,save.tax)
 const goal=end?'':nextStep(p,m,target,estimate)
 $('progressBar').innerHTML='<button id="progressLink" aria-label="Goals and requirements">Month '+(save.extended?finalMonth(game)+'<br>Final goal':'4<br>Checkpoint')+' ↗</button>'+goalPair(residents,target,estimate.net,estimate.month,!end,estimate.supportReserve)
 $('progressLink').onclick=showGoals
 matchGoals(currentMonth,residents,estimate,end)
 const capacity=built.servicePlaces
 let space=vacant+' vacant '+(vacant===1?'home':'homes')+' · '+p.reserved.vacantLots+' free cells'
 if(fresh&&capacity&&built.homes){
  space+='<br>Service capacity · '+residents+' / '+capacity+' residents'
  if(residents>=capacity&&!end){
   const center=p.reserved.sites.find(s=>s.id==='services')
   const due=mapProjects(p).find(w=>w.id==='services')?.due
   const tip=center&&!center.connected?'Connect the service center to a street.':
    due?'Service center due in month '+due+'.':center?'':
    m>=finalMonth(game)?'A new service center takes two months. The last start was month '+(finalMonth(game)-1)+'.':
    'Start a service center by month '+(finalMonth(game)-1)+' to finish by month '+finalMonth(game)+'.'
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
 const incidentNow=!end&&incident(game.opening)
 if(incidentNow){
  const choice=m===incidentNow.start?save.orders.find(responseOrder):t.policy?.choice
  const status=choice?responses[choice].name:m===incidentNow.start?'Compare responses':'Funds held'
  $('goal').innerHTML='<button class="eventAlert" id="eventDetails"><b>'+incidentNow.title+' · M'+incidentNow.start+'–'+incidentNow.end+'</b><span>'+status+' ↗</span></button>'+$('goal').innerHTML
  $('eventDetails').onclick=showIncident
 }
 if($('marketInfo'))$('marketInfo').onclick=inspectMarket
 $('event').innerHTML=end?'':fresh?(intro?'':m===3?'<p>Three actions unlocked. '+(market.available?'Bid for the grocer this month. ':'')+'Expand services before the park fills.</p>':''):
  m===heatMonth(game)?'<div class="notice"><b>Heat wave</b> · Families are looking for a cool place. Your service center can help.</div>':m===1?'<p>Choose up to three orders. Families need a highway ramp to move in. A rival could win the grocer.</p>':''
 const jobs=t.work.map(w=>w.phase?'Street · M'+w.due+' · '+w.project.cells.length+' cells · '+(w.installment?cashText(w.installment)+' due':'paid'):label(w.id)+' · finishes M'+w.due)
 if(!end&&market.available&&m>=bidMonth(game)&&m<finalMonth(game)&&!p.chosen.some(o=>o.id==='guarantee'||incentive(o.id)||isShopLease(o.id))){
  $('event').innerHTML='<button class="civicOffer" data-civic="Business" id="tenantOffer">'+(m===bidMonth(game)?'Review grocer bid · this month only':newDeals(game)?'Compare shop tenants':'Review co-op lease · opens M'+(m+1))+' ↗</button>'+$('event').innerHTML

 }
 // Revised rules: surface civic decisions where a phone player will see them.
 if(!end&&revised(game.opening)){
  const civic=options(game,0,save.orders).filter(o=>(['annex','expand','cool','challenge-C','music','museum','office','dispatch','packing','relief'].includes(o.id)||o.id.startsWith('clear-'))&&!p.chosen.some(c=>c.id===o.id))
  $('event').innerHTML=civic.map(o=>'<button class="civicOffer" data-civic="'+groupFor(o.id)+'">'+o.name+' · '+(o.id==='relief'?reliefCost():o.id==='packing'?'From shipment':o.liability?cashText(o.liability)+' held':cashText(o.price))+' ↗</button>').join('')+$('event').innerHTML
  if(m===heatMonth(game)&&civic.some(o=>o.id==='cool'))$('event').innerHTML='<div class="notice"><b>Heat wave</b> · Families are looking for a cool place. Your service center can help.</div>'+$('event').innerHTML
 }
 if(t.deal&&!end)$('event').innerHTML+='<p><b>Grocer · '+packages[t.deal].name+'</b> '+(t.deal==='rebate'?(m>bidMonth(game)+12?'Sales tax rebate ended.':'Half of retail tax retained by the grocer through month '+(bidMonth(game)+12)+'.'):t.deal==='payroll'?(m>6?'Hiring subsidy ended in M6.':'Up to $150 per month through month 6.'):m===4?'$450 due at opening.':'Grant paid.')+'</p>'
 if(!end&&commerceRules(game.opening)&&m>=3){
  if(workshopMode&&m===7)$('event').innerHTML='<div class="notice"><b>Workshop trial</b> · Open Business to choose an employer for F13–H14. Hiring starts next month. Your main town is saved separately.</div>'+$('event').innerHTML
  const tenant=t.firm
  if(!tenant&&p.reserved.map.buildings.some(b=>b.id==='workshop')){
   const selection=save.orders.find(workshopOffer)
   const text=selection?(selection==='millLater'?'Self-funded mill':firms[selection].name)+' planned · Review lease':options(game).some(o=>workshopOffer(o.id))?'Vacant workshop · Compare employers':'Workshop · Check leasing requirements'
   $('event').innerHTML='<button class="civicOffer" data-civic="Business">'+text+' ↗</button>'+$('event').innerHTML
  }
  if(tenant)$('event').innerHTML+='<p>Workshop · '+firms[tenant.id].name+(m<=tenant.opens?' · Hiring M'+tenant.opens:' · See Jobs for staffing')+'</p>'
  else if(built.sites.some(s=>s.id==='workshop'&&!s.connected))$('event').innerHTML+='<p>Workshop idle · Extend a street alongside it to attract a tenant.</p>'
  if(!game.campaign&&mapRows()>12)$('event').innerHTML+='<p>South strip · Rows 13–14. Striped cells are public land.</p>'
 }
 if(!end&&eventRules(game.opening)&&m>=3&&parkBooking(game).available)$('event').innerHTML=parkLink()+$('event').innerHTML
 if(t.lease)$('event').innerHTML+='<p>Co-op opens in month '+t.lease+'.</p>'
 for(const b of develop(game.opening.seats[0].neighborhood,[]).sites)if(!b.connected&&!(fresh&&b.id==='park'))jobs.push(label(b.id)+' needs a connected street along any side')
 $('work').innerHTML=jobs.length?'<div class="notice"><b>Projects</b><br>'+jobs.join('<br>')+'</div>':''
 $('pulse').hidden=!h
 if(h&&$('pulse').dataset.turn!==save.seed+'-'+h.month+'-'+save.extended){
  $('pulse').innerHTML=(game.campaign&&save.quiet?'<div class="briefResult">M'+h.month+' · Cash '+monthlyChange(cashChange(h))+' · Full results ↗</div>':'')+'<span class="pulseTitle">Month '+h.month+' results ↗</span>'+townPulse(h)
  $('pulse').dataset.turn=save.seed+'-'+h.month+'-'+save.extended
  $('pulse').onclick=()=>dialog('Month '+h.month+' results',end?reviewMonth(h,target,pause()):growthReport(h),'Done')
 }else if(!h)delete $('pulse').dataset.turn
 $('latest').innerHTML=latestEvents(h)
 $('planning').hidden=end;$('undo').hidden=end;$('reports').disabled=!h
 $('budget').title=economic(game.opening)?'Cash, monthly balance and local economy':'Cash and monthly balance'
 $('budget').disabled=game.finished&&!economic(game.opening)
 const laborView=game.publicPay&&(end?h.jobs:previewJobs(game,p,save.tax))
 $('jobs').innerHTML=laborView?.workers?'Jobs '+(laborView.workers-laborView.unemployed)+'/'+laborView.workers+'<small>M'+(end?h.month:m)+(end?' actual':' est.')+'</small>':'Jobs'
 $('jobs').title=end?'Settled employment':'Estimated employed residents / workforce'
 $('actions').hidden=end
 $('decisions').innerHTML=''
 for(const b of $('departments').querySelectorAll('[data-group]'))b.hidden=end||intro&&!(living(game.opening)&&b.dataset.group==='City Hall'&&game.opening.households.some(h=>h.home.seat==='A'))
 $('recap').innerHTML=end?debrief(h,target,pause())+'<details><summary>Full report</summary>'+report(h)+'</details>':''
 $('updates').classList.toggle('atEnd',end)
 if(end)$('hint').textContent=''
 if(!end&&living(game.opening)&&!save.polls?.length&&game.opening.households.some(h=>h.home.seat==='A')&&m===2)
  $('event').innerHTML+='<button class="civicOffer" data-civic="Survey">Survey your first residents ↗</button>'
 if(!end&&estimate.supportReserve)$('event').innerHTML+=reserveNote(estimate)
 if(!end&&laborView?.construction)$('event').innerHTML+=workWarning(laborView)
 const overBudget=!end&&game.publicPay&&p.free+bridge(game)<0
 if(!eventRules(game.opening)&&!end&&!overBudget&&p.free<0)$('work').innerHTML='<div class="notice"><b>Bank advance</b> · Bills are '+cashText(-p.free)+' above cash before taxes arrive. The bank will cover the gap for a 10% fee and collect it from spare cash later.</div>'+$('work').innerHTML
 if(overBudget)$('work').innerHTML='<div class="notice">Open Money to cover the '+cashText(-p.free)+' shortfall before taxes arrive.</div>'+$('work').innerHTML
 $('commit').disabled=!!overBudget
 $('commit').textContent=pause()?'Play months 5–'+finalMonth(game):game.finished?'New game':'Submit Plans'
 if(!eventRules(game.opening)&&!end&&p.housingDue)$('work').innerHTML+='<p>Housing loans · '+cashText(p.housingDue)+' included this month · '+cashText(housingBalance(p.loans,m))+' remaining after payment.</p>'
 if(!eventRules(game.opening)&&!end&&p.highwayDue)$('work').innerHTML+='<p>Highway payment · '+cashText(p.highwayDue)+' included in this month’s plan.</p>'
 $('status').innerHTML=end?'Month '+h.month:'<b>Due now '+cashText(p.cost)+'</b><small>'+(p.free<0?cashText(-p.free)+' short before taxes':cashText(p.free)+' available after bills')+'</small>'
 if(!end){
  if(p.funding)$('status').innerHTML='<b>'+cashText(Math.max(0,p.spendable))+' spending room</b><small>'+(p.free<0?cashText(-p.free)+' bank advance · 10% fee':cashText(p.free)+' cash + '+cashText(p.funding)+' credit')+'</small>'
  $('actions').textContent=save.orders.length?save.orders.length+(save.orders.length===1?' plan':' plans')+' ready'+(limit>save.orders.length?' · '+(limit-save.orders.length)+' optional':''):'Up to '+limit+' actions'
  const rates=game.taxes?Array.from({length:21},(_,n)=>n):[6,9,12]
  for(const id of ['rate','retailRate','serviceRate']){
   const select=$(id)
   if(select.options.length!==rates.length)select.innerHTML=rates.map(n=>'<option value="'+n+'">'+n+'%</option>').join('')
  }
  $('retailRate').value=String(salesRate(game))
  $('serviceRate').value=String(serviceRate(game))
  $('rate').disabled=game.rivalry?.borough?.target===0
  $('rate').value=String($('rate').disabled?game.rivalry.borough.tax:save.tax)
  $('rateNote').textContent=$('rate').disabled?'The borough owner sets this tax. See Expand.':revised(game.opening)?'Higher rates leave families less to spend in shops and weaken a grocer bid.':'Higher rates can push families away.'
  $('undo').disabled=!save.orders.length
  $('hint').textContent=view==='activity'?data.trips+' trips · Homes show residents, streets show trips.':view==='rivals'?'Last close · rivals plan at the same time.':view==='town'?cameraHint():''
   const offered=options(game,0,save.orders).filter(a=>!queued(a.id))
  $('redevelop').hidden=!newDeals(game)||!offered.some(o=>renewal(o.id)||o.id==='expand')&&!p.chosen.some(o=>renewal(o.id)||o.id==='expand')
  // A physical project owns map geometry. Civic decisions never enter the rail.
  const catalog=parkGame(game)?options(game,0,save.orders,true).filter(o=>!queued(o.id)):offered
  renderOrders(p,catalog.filter(o=>o.project),m,limit,address)
  const decisions=p.chosen.filter(o=>!rivalryAction(o.id)&&!renewal(o.id)&&!o.project&&!isRecovery(o.id)&&o.id!=='cleanup')
  $('decisions').innerHTML=decisions.filter(o=>!newDeals(game)||!isShopLease(o.id)).map(o=>'<button data-group="'+groupFor(o.id)+'">'+o.name+' · '+(o.id==='relief'?reliefCost():o.id==='packing'?'Up to $900 from shipment':o.liability?cashText(o.liability)+' held':cashText(o.price))+' ↗</button>').join('')
  for(const b of $('departments').querySelectorAll('[data-group]')){
   const n=decisions.filter(o=>groupFor(o.id)===b.dataset.group).length
   b.textContent=b.dataset.group+(n?' · '+n:'')
  }
  if(group!=='All'){
   $('departmentTitle').textContent=group
   $('parkOffer').innerHTML=group==='City Hall'&&eventRules(game.opening)&&m>=3?parkLink():''
   $('parkOffer').onclick=ev=>{if(ev.target.closest('button')){$('manage').close();showFundraisers()}}
   $('rivalBrief').innerHTML=group==='Rivals'&&eventRules(game.opening)?rivalBrief():''
   $('policy').hidden=group!=='City Hall'||intro
   $('purchasePolicy').hidden=$('policy').hidden||!game.taxes
   $('survey').hidden=group!=='City Hall'||!living(game.opening)
   $('survey').textContent=save.polls?.length?'Resident survey · Results':'Survey residents · Once every 5 years'
   $('workshopPanel').innerHTML=group==='Business'?workshopPanel(p)+(newDeals(game)?shopOffers():''):''
   const choices=offered.filter(o=>!o.project&&!isFundraiser(o.id)&&!workshopOffer(o.id)&&o.id!=='cleanup'&&!(newDeals(game)&&isShopLease(o.id))&&groupFor(o.id)===group)
   const empty=group==='Rivals'?(progress(game,save.orders).last||'Start the challenge by month '+lastChallenge(game)+'.'):group==='Business'?(t.depot?'The parcel depot uses this site.':t.tenant?t.tenant+' occupies the entire site.':t.lease?'Co-op opens in month '+t.lease+'.':market.available&&m===finalMonth(game)?'A co-op would open after the final month.':market.building?'Connect your Vacant Business Space to a street to attract a tenant.':'Build Vacant Business Space to attract a tenant.'):''
   $('groupNote').textContent=intro?'Ask residents what they value. Wage taxes unlock in month 3.':choices.length||group==='City Hall'||decisions.some(o=>groupFor(o.id)===group)?groupTips[group]:empty
   if(group==='Business'&&$('workshopPanel').innerHTML)$('groupNote').textContent=choices.length?'Other business decisions':''
   renderOrders(p,choices,m,limit,address,group)
  }
 }
 renderWorkspace({p,h,m,end,estimate,built,residents,market,t,laborView,incidentNow})
 if(workspace==='town')draw(p.reserved,p)
 storeGame()
}
function choose(id,confirmed=false){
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
 if(!chosen&&canSplitHighway(id)&&id.startsWith('ramp-')){
  const offer=options(game,0,save.orders).find(o=>o.id===id)
  return highwayDialog(offer,rampPreview(id.slice(5))+'<p><b>Two-way travel opens M'+(game.opening.turn+1)+'.</b> Visitors can shop here and families can move into vacant homes. Residents can also work, shop or move elsewhere. Local employers may lose staff.</p>')
 }
 if(!chosen&&id.startsWith('ramp-'))dialog('Open two-way travel?',rampPreview(id.slice(5))+'<p>Two public cells, one entrance and one exit. The four-cell access road stays one cell wide. Travel opens in month '+(game.opening.turn+1)+'. Visitors may shop or move here. Your residents can also leave for another town.</p>','Plan ramp',change,'Cancel')
 else if(!chosen&&id==='challenge-C')dialog('Challenge Northgate?','<p>Put '+cashText(challengeFee(game)*100)+' aside to open their ramp for three months. Gain more of their people than they gain of yours. Northgate gets the fee on a tie or loss. A winning fee remains set aside in this version. Moves stand either way.</p>','Plan challenge',change,'Cancel')
 else if(!chosen&&!confirmed){
  const offer=options(game,0,save.orders).find(o=>o.id===id)
  if(!offer)return
  const advance=game.campaign?Math.max(0,-draft(game,[...save.orders,id]).free):0
  const cost=(id==='relief'?line('Property tax reduction',cashText(propertyRelief(game).total)):id==='packing'?line('Shipment income redirected','Up to $900'):line('Paid at month close',cashText(offer.price)))+(offer.liability?line('Funds held',cashText(offer.liability)):'')
  dialog(offer.name,'<p>'+offer.detail+'</p><div class="ledger">'+cost+(advance?line('Bank advance including fee',cashText(Math.round(advance*1.1))):'')+line('Actions used if planned','1')+'</div>',
   id.startsWith('bid-')?'Reserve '+cashText(offer.liability):id==='relief'?'Plan tax relief':id==='packing'?'Plan local crew':'Plan · '+cashText(offer.price),change,'Cancel')
 }else change()
}
$('redevelop').onclick=openRenewal
$('availableOnly').onchange=()=>{save.availableOnly=$('availableOnly').checked;render()}
$('planned').onclick=$('list').onclick=$('otherList').onclick=$('otherPlanned').onclick=e=>{
 const button=e.target.closest('button')
 if(!button||button.disabled)return
 if($('manage').open)$('manage').close()
 if(button.dataset.locked){
  const name=button.dataset.locked
  save.availableOnly=false
  render()
  const section=document.querySelector('#list [data-section="'+name+'"]')
  section.open=true
  section.querySelector('summary').focus()
  return
 }
 if(button.dataset.renew)return choose(button.dataset.renew)
 if(button.dataset.storefront)return switchWorkspace('business')
 if(button.dataset.site)inspectFootprint(button.dataset.site)
 else choose(button.dataset.id)
}
$('undo').onclick=()=>{if(save.orders.length)choose(save.orders.at(-1))}
$('retailRate').onchange=$('serviceRate').onchange=()=>{
 game.taxes=save.taxes=purchaseTaxes(Number($('retailRate').value),Number($('serviceRate').value))
 render()
}
$('rate').onchange=()=>{save.tax=Number($('rate').value);render()}
function monthlyLedger(h){
 const estimated=!!h.estimated
 const relief=h.relief??h.economy?.pressure?.total
 const income=taxTotal(h)
 const maintenance=h.maintenance.map(b=>line(label(b.id),cashText(-b.cost))).join('')
 return '<div class="ledger monthly">'+line(relief?'Property tax after '+cashText(relief)+' relief':'Property tax',cashText(h.property))+line('Wage tax',cashText(h.tax))+(h.rentIncome?line('Town share of shop rent',cashText(h.rentIncome)):'')+
  line('Retail tax',h.sales===null?'Pending':cashText(h.sales))+(h.serviceTax!==undefined?line('Service tax',cashText(h.serviceTax)):'')+line('Tax income',cashText(income))+(h.boroughIncome?line('Borough tax share',monthlyChange(h.boroughIncome)):'')+'</div>'+
  '<div class="ledger monthly">'+line('Services incl. utilities',cashText(-h.services))+
  (maintenance?'<details><summary>Building costs <b>'+cashText(h.services-h.operations)+'</b></summary>'+maintenance+'</details>':'')+
  line('Monthly costs',cashText(-h.operations))+'</div>'+
  '<div class="netResult '+(h.net<0?'deficit':'')+'">'+line(estimated?'Estimated monthly balance':'Monthly balance',monthlyChange(h.net))+'</div>'+
  reserveNote(h)+(h.support?'<p>Services include '+cashText(h.support)+' in job support after two months of high unemployment.</p>':'')+workWarning(h.jobs)+(h.jobs?.savings?'<p>Local staffing '+(estimated?'could save ':'saved ')+cashText(h.jobs.savings)+' on services, included above.</p>':'')+
  (estimated?'<p>Based on current residents and buildings operating by month end. Retail estimates use current household budgets and prior shopping participation, or 75% for a new shop. Sales and hiring can change.'+(economic(game.opening)?' Outside job estimates use returning commuters. New offers and losses settle at month end.':'')+' New arrivals pay taxes next month.</p>':'')+
  '<p>Construction and other one-time payments affect cash separately.</p>'
}
function openBudget(showNet){
 const plan=game.finished?null:draft(game,save.orders)
 const rows=[...game.history].reverse()
 const selected=showNet||pause()||game.finished?rows[0]?.month??game.opening.turn:game.opening.turn
 if(plan&&!pause())rows.unshift(monthlyEstimate(game,plan,save.tax))
 const hasEconomy=economic(game.opening)
 const tabs='<div class="budgetTabs">'+(plan?'<button id="cashTab">Money available</button>':'')+'<button id="netTab">Monthly balance</button>'+
  (hasEconomy?'<button id="econTab">Economy</button>':'')+'</div>'
 dialog('Budget',tabs+'<div id="budgetContent"></div>','Done')
 function display(net){
  if(plan)$('cashTab').setAttribute('aria-pressed',String(!net))
  $('netTab').setAttribute('aria-pressed',String(net===true))
  if(hasEconomy)$('econTab').setAttribute('aria-pressed',String(net==='economy'))
  if(net==='economy')return showEconomy()
  if(!net){
   $('budgetContent').innerHTML=forecast(plan)+'<p>Higher wage tax brings in more per job but can cost you households. Vacancies pay nothing. '+propertyNote(game)+'</p>'
   return
  }
  $('budgetContent').innerHTML='<select id="netMonth" aria-label="Monthly balance period">'+rows.map(h=>
   '<option value="'+h.month+'">Month '+h.month+' · '+(h.estimated?'Estimate':'Actual')+'</option>').join('')+'</select><div id="netLedger"></div>'
  const period=$('netMonth')
  period.value=String(selected)
  period.onchange=()=>$('netLedger').innerHTML=monthlyLedger(rows.find(h=>h.month===Number(period.value)))
  period.onchange()
 }
 if(plan)$('cashTab').onclick=()=>display(false)
 $('netTab').onclick=()=>display(true)
 if(hasEconomy)$('econTab').onclick=()=>display('economy')
 display(showNet||!plan)
}
$('budget').onclick=()=>openBudget(false)
$('survey').onclick=openSurvey
$('reports').onclick=()=>dialog('Monthly reports',(save.polls?.length?'<h2>Resident survey</h2>'+surveyHistory():'')+[...game.history].reverse().map(h=>'<h2>Month '+h.month+'</h2>'+report(h)).join(''),'Done')
$('settings').onclick=openAdmin
$('help').onclick=()=>parkGame(game)?dialog('From park to neighborhood','<p>Month 1 · Move the park for free until this month ends. You can build from the first month. Try using your two actions on homes and a street. Run a street between the park and homes. Any shared edge works. Each house takes one action. The three-home block builds all three together. Taxes begin the following month.</p><p>Month 2 · Use up to two actions to extend streets, finish housing or build Vacant Business Space. Add D8 for highway access. Utilities are automatic.</p><p>Month 3 · Three actions and wage tax controls unlock. Bid for the grocer with a connected storefront or lease to a co-op from M4 through M'+(finalMonth(game)-1)+'. A lease opens next month.</p><p>Individual homes need roads and services. '+routeText()+' Check construction time. Unfinished projects still cost money when the match ends.'+(localRules(game.opening)?'</p><p>Two consecutive months with more than half the workforce unemployed trigger '+cashText(supportRate(game))+' per unemployed worker in job support the following month.':'')+'</p><p>Reach '+practiceTarget(game,false)+' residents and a surplus at month 4. Continue to month '+finalMonth(game)+' to aim for '+practiceTarget(game,true)+'. Keep enough cash for the next month’s bills before new tax receipts.</p>'+seasonPanel(),'Play'):dialog('Play the neighborhood','<p>Attract 36 residents and collect more recurring taxes than you spend on services and upkeep. This untimed rehearsal has four months and two optional months.</p><p>Choose up to three orders a month. Select a site on the grid. Rotate with the button or R. Use arrow keys or drag to move. Edit site changes a planned order. Review and end the month to pay once. Competitors act at the same time.</p><p>A one-month street opens at this close. A two-month project begun in month one opens at the end of month two. Buildings pay upkeep from completion, even without a street. Occupied homes start paying next month.</p><p>Build an access road and ramp for migration. Families compare taxes, shops, parks and housing. They can choose to stay. Shops compete for spending and jobs depend on sales.</p><p>One grocer picks a town after month one. The supply bid helps but a tied offer goes to a draw. A co-op is available later. The last two months are optional. Projects scheduled after month four need that extension.</p>','Play')
function resetGame(){
 if(townMode&&save.returnTo)return pickLayout()
 if(townMode)return dialog('Replay from Month 17?','Only this practice town will restart.','Replay',()=>{
  save={...townTrial(),start:eventStart};workspace='town';group='All';view='grid';readError=false;recover();render()
 },'Cancel')
 if(save.returnTo&&growthMode)return pickLayout()
 if(growthMode)return dialog('Try a different growth plan?','Return to Month 8. Your main town stays saved separately.','Replay',()=>{
  save={...growthTrial(),start:eventStart};workspace='town';group='All';view='grid';readError=false;recover();render()
 },'Cancel')
 if(takeoverMode)return dialog(defenseMode?'Replay Millbrook’s bid?':'Replay the Fairview bid?','Return to Month 9 of this separate game.','Replay',()=>{
  save={...takeoverTrial(defenseMode),start:eventStart};workspace='expand';group='All';view='grid';readError=false;recover();render()
 },'Cancel')
 if(recoveryMode)return dialog('Retry the cash crisis?','<p>Return to Month 7. This only resets the recovery trial.</p>','Retry',()=>{
  save={...rescueTrial(),start:eventStart};workspace='finance';group='All';view='grid';readError=false;recover();render()
 },'Cancel')
 if(!(workshopMode||eventMode)||save.tuning)return pickLayout()
 dialog(eventMode?'Replay regional events?':'Replay the workshop trial?','<p>Return to month 7 and try a different employer. Your main town stays saved separately.</p>','Replay trial',()=>{
  workspace='town';save=eventMode?eventTrial():workshopTrial();group='All';view='grid';readError=false;recover();render()
 },'Cancel')
}
$('layoutName').onclick=resetGame
$('movePark').onclick=()=>placeSite('parkSetup')
$('goals').onclick=showGoals
$('reset').onclick=resetGame
$('commit').onclick=()=>{
 if(game.finished)return resetGame()
 if(pause()){save.extended=true;view='grid';render();window.scrollTo(0,0);return}
 const p=draft(game,save.orders),m=game.opening.turn
 if(game.payoffs?.length&&p.free<0)return notice('Open Money and remove a payoff or free up cash.')
 const details=p.chosen.map(o=>{
  const f=footprint(o.project)
  const size=o.phases?streetSchedule(o.phases,m):o.id==='street'?streetQuantity(f.cells.length,o.price/f.cells.length):f?.size
  return line(o.name+(o.housingLoan?'<small>'+housingSchedule(o.housingLoan)+'</small>':'')+(o.highway?'<small>'+highwaySchedule(o.highway,m)+'</small>':'')+(o.liability?' · '+cashText(o.liability)+' held':'')+(o.phases?'':' · M'+(m+o.months-1))+(f?'<small>'+size+(o.phases?'':' · '+f.range)+'</small>':''),isRecovery(o.id)?monthlyChange(p.rescueCash):o.id==='relief'?reliefCost():o.id==='packing'?'From shipment':cashText(o.price))
 }).join('')
 const late=p.chosen.filter(o=>o.project&&m+o.months-1>finalMonth(game))
 const warnings=(late.length?'Still under construction when the match ends: '+late.map(o=>o.name).join(', ')+'. You pay even if work is unfinished. ':'')+p.reserved.sites.filter(s=>!s.connected).map(s=>label(s.id)+' needs a connected street along any side. Upkeep still applies.').join(' ')
 const timeline=p.chosen.filter(a=>a.project?.kind==='building').map(a=>{
  const due=m+a.months-1
  const timing=a.project.homes&&propertyDue(game,a.id)?(due<finalMonth(game)?'. Earliest collection in month '+(due+1)+'.':'. No tax collected before the game ends.'):''
  return '<p>'+a.name+' · '+a.project.lots.length+' cells reserved. Upkeep starts in month '+due+'. '+housingIncome(a.project)+timing+'</p>'
 }).join('')
 dialog('Commit month '+m+'?',(p.installment?line('Installments due now',cashText(p.installment)):'')+p.loans.filter(l=>l.quote).map(l=>line(l.name+' · '+l.address+' early payoff included',cashText(l.quote.cost))).join('')+(details?'<div class="ledger">'+details+line('Plan total',cashText(p.cost))+'</div>':'<p>No new orders. Existing work and recurring bills continue.</p>')+

  (p.newLoans.length?paymentWarning(debtOutlook(game,p,save.tax)):'')+
  (incident(game.opening)?.start===m&&!save.orders.some(responseOrder)?'<div class="notice">'+incident(game.opening).title+' · No response planned. This is your only month to respond.</div>':'')+
  (game.taxes?'<p>Retail tax '+salesRate(game)+'% · Service tax '+serviceRate(game)+'%</p>':'')+
  '<p>Wage tax '+(game.rivalry?.borough?.target===0?game.rivalry.borough.tax:save.tax)+'%'+(game.publicPay?' · Public pay $'+game.publicPay:'')+' · '+save.orders.length+'/'+actionLimit(game)+(actionLimit(game)===1?' action':' actions')+'</p>'+forecast(p)+timeline+
  (p.free<0?'<div class="notice">The bank automatically covers the gap. You’ll owe '+cashText((game.towns[0].debt??0)+Math.round(-p.free*1.1))+' including the fee. Spare cash repays it before future taxes arrive.</div>':'')+
  (m<finalMonth(game)&&p.free>=0&&p.free<p.bills?'<div class="notice"><b>Low cash reserve</b> · '+cashText(p.free)+' left before taxes arrive. This month’s bills are '+cashText(p.bills)+'. If next month’s bills exceed your cash and available credit, the game ends.</div>':'')+
  (p.chosen.some(q=>q.id==='illicit')?'<p class="notice">Black market · Three months of lower trust and fewer customers. A 1 in 3 chance of a $450 fine.</p>':'')+
  (p.chosen.some(q=>isFundraiser(q.id))?'<p>Uses the only park fundraiser for Year '+parkYear(m)+'. Sponsorship depends on attendance. A rainout still costs the full amount.</p>':'')+
  (p.chosen.some(q=>q.id==='relief')?'<p>Property tax relief is included in the monthly estimate. It expires after this month.</p>':'')+
  (p.chosen.some(q=>q.id==='packing')?'<p>The crew can use up to $900 of your shipment proceeds. Only remaining proceeds go directly to town cash.</p>':'')+
  line('Estimated monthly balance',monthlyChange(monthlyEstimate(game,p,save.tax).net))+
  (p.installment?line('After scheduled payments',monthlyChange(monthlyEstimate(game,p,save.tax).net-p.installment)):'')+
  (save.orders.length<actionLimit(game)&&p.finished.some(w=>w.started<m)?'<p>Finishing this month · '+p.finished.filter(w=>w.started<m).map(w=>label(w.id)).join(', ')+'</p>':'')+
  (parkGame(game)&&(!eventRules(game.opening)||m<3)?'<p>'+nextStep(p,m,practiceTarget(game,save.extended),monthlyEstimate(game,p,save.tax))+'</p>':'')+
  reserveNote(monthlyEstimate(game,p,save.tax))+(game.publicPay?workWarning(previewJobs(game,p,save.tax)):'')+
  (warnings?'<div class="notice">'+warnings+'</div>':'')+
  (p.chosen.some(o=>m+o.months-1>4)&&m<=4?'<p>Finishing this plan requires the optional months.</p>':'')+
  (parkGame(game)&&m===1?'<p><b>Park location · '+footprint(p.reserved.map.buildings.find(b=>b.id==='park')).range+'</b><br>The park stays here permanently once you end this month.</p>':'')+
  '<p>Ending this month locks all decisions. Rivals resolve together.</p>','End month '+m,()=>{
   try{
    const next=closeMonth(game,save.orders,save.tax)
    save.plays.push({taxes:game.taxes,payoffs:game.payoffs,balance:game.balance,localPayroll:game.localPayroll,deals:true,orders:save.orders,tax:save.tax,pay:save.pay,frontage:true,expandedHomes:true});delete save.payoffs;save.orders=[];group='All';game=next;view='grid'
    if(game.rivalry?.borough?.target===0)save.tax=game.rivalry.borough.tax
    render();window.scrollTo(0,0)
    const settled=game.history.at(-1)
    $('updates').scrollTop=0
    if(game.finished||pause())dialog(pause()?'Month 4 checkpoint':'Final results',reviewMonth(settled,practiceTarget(game,save.extended),pause()),'View town')
    else if(!game.campaign||!save.quiet||importantResult(settled))dialog('Month '+m+' results',growthReport(settled),'Plan month '+(m+1))
   }catch(e){notice(e.message)}
  },'Edit plan')
}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{view=b.dataset.view;render()}
$('light').onclick=()=>{dusk=!dusk;render()}
wireCamera()
if(takeoverMode)workspace='expand'
if(recoveryMode)workspace='finance'
render()
