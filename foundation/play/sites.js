// Keep the preview separate from saved orders until the player confirms.
const queued=id=>save.orders.find(t=>orderKey(t)===id)
function housingIncome(project){
 if(!project?.homes)return ''
 const rate=propertyDue(game,project.id)
 if(!rate)return 'No property tax'
 const amount=cashText(rate*project.homes)+'/mo'
 return 'Property tax · '+amount+(project.homes===1?' when occupied':' when full · '+cashText(rate)+' per occupied home')
}
function buildingObstacles(map,moving=false){
 const occupied=new Set([...approachCells,...(map.reserved??[]),...map.buildings.flatMap(b=>moving&&b.id==='park'?[]:b.lots),...map.roads.flatMap(r=>roadCells(map,r))])
 if(parkGame(game))occupied.add(87)
 return occupied
}
function roomForBuilding(project,map,occupied){
 const width=new Set(project.lots.map(i=>i%map.width)).size
 const height=project.lots.length/width
 for(const [w,h] of [[width,height],[height,width]]){
  for(let y=0;y<=map.height-h;y++)for(let x=0;x<=map.width-w;x++){
   let fits=true
   for(let j=0;fits&&j<h;j++)for(let i=0;i<w;i++){
    if(occupied.has((y+j)*map.width+x+i)){fits=false;break}
   }
   if(fits)return true
  }
 }
 return false
}
function placeSite(id){
 const moving=id==='parkSetup'
 const park=game.opening.seats[0].neighborhood.buildings.find(b=>b.id==='park')
 const order=moving?{name:'Move park',project:park}:options(game,0,save.orders).find(o=>o.id===id),original=queued(id)
 const others=save.orders.filter(t=>t!==original)
 const p=draft(game,others),d=p.reserved
 const choices=loanOptions(order)
 const required=order.price+(order.months===1?order.project.upkeep:0)
 let term=original?Number(original.split('~loan')[1]||0):p.spendable<required?(choices.at(-1)?.term??0):0
 const occupied=buildingObstacles(d.map,moving)
 const parkEdges=new Set(park?frontage(d.map,park):[])
 const template=footprint(order.project),base=template.cells[0]
 const w=template.cells.filter(i=>Math.floor(i/12)===Math.floor(base/12)).length,h=template.cells.length/w
 let cell=base,rotation=0,proposal
 function preview(at,r){
  const project=positionProject(order.project,at,r,d.map.height)
  const f=footprint(project),blocked=f.cells.filter(i=>occupied.has(i))
  const edges=frontage(d.map,project)
  const connected=edges.some(i=>d.access.includes(i))
  return {f,blocked,edges,connected}
 }
 // Prefer a site with access. An old save can still contain a bare catalog ID.
 if(original?.includes('@'))[cell,rotation]=original.split('~')[0].split('@')[1].split(':').map(Number)
 else if(!original&&!moving){
  let best=-1
  for(let r=0;r<4;r++)for(let i=0;i<12*d.map.height;i++){
   if(i%12+(r%2?h:w)>12||Math.floor(i/12)+(r%2?w:h)>d.map.height)continue
   const a=preview(i,r)
   if(a.blocked.length)continue
   // A west-side block can face the park gate even before the first street is drawn.
   const besideGate=parkGame(game)&&id==='infill'&&i===60&&r===3
   const nearPark=a.edges.some(c=>!occupied.has(c)&&parkEdges.has(c))
   const score=(a.connected?16:0)+(nearPark?8:0)+(besideGate?4:0)+(i===base?2:0)+(r===0?1:0)
   if(score>best){cell=i;rotation=r;best=score}
  }
 }
 const pending=mapProjects(p)
 const markup='<div class="row"><b id="dimensions"></b>'+'<button id="spin" title="Rotate clockwise (R)">↻ Rotate</button>'+'</div>'+
  '<svg id="plot" tabindex="0" role="group" aria-label="Placement grid. Move with arrow keys." viewBox="-37 -37 640 '+(40+mapRows()*50)+'">'+axes()+grid(d,pending,marketText(),moving)+'<g id="ghost" pointer-events="none"></g></svg>'+
  (order.project.homes?'<p class="taxIncome">'+housingIncome(order.project)+'</p>':'')+
  (choices.length?loanPanel(order,choices):'')+
  (satellite(order.project)||id==='market'?demandCard(true):'')+
  (order.project.homes?'<div id="roadRisk" role="status"></div>':'')+
  '<p><span id="siteHint"></span> '+(moving?'Free until the end of month 1.':'Any side can touch a connected street.')+'</p><div id="fit" role="status"></div>'
 dialog(order.name,markup,moving?'Set park location':(original?'Update':'Plan')+' · '+orderPrice(order),()=>{
  if(moving){
   game=movePark(game,cell,save.orders)
   save.parkCell=cell
  }else{
   draft(game,proposal)
   save.orders=proposal
  }
  render()
 },'Cancel')
 if(original)editingOrder(id)
 $('modal').classList.add('placing')
 const plot=$('plot')
 let pinned=!!original
 function pin(){
  pinned=true
  $('siteHint').textContent=matchMedia('(pointer:coarse)').matches?'Placed. Tap another cell or drag to move.':'Site pinned. Click or tap another cell, or drag to move.'
 }
 if(pinned)pin()
 else $('siteHint').textContent=matchMedia('(pointer:coarse)').matches?'Tap a cell to place it. Tap another cell or drag to move.':'Move the mouse to preview. Click or tap to pin.'
 function update(x,y,r){
  const width=r%2?h:w,height=r%2?w:h
  const next=Math.max(0,Math.min(12-width,x))+12*Math.max(0,Math.min(d.map.height-height,y))
  if(proposal&&next===cell&&r===rotation)return
  cell=next
  rotation=r
  const {f,blocked,edges,connected}=preview(cell,r)
  const loan=choices.find(l=>l.term===term)
  const token=id+'@'+cell+':'+r+(loan?'~loan'+term:'')
  proposal=original?save.orders.map(t=>t===original?token:t):[...others,token]
  let issue='',estimate='',accessTip=''
  if(choices.length)$('loanRisk').innerHTML=''
  if(blocked.length)issue=blocked.some(i=>d.map.reserved?.includes(i))?'Striped cells are public or unowned land.':blocked.includes(87)&&parkGame(game)?'Keep D8 open for the highway link.':blocked.some(i=>approachCells.includes(i))?'D9–D12 are reserved for the highway access road.':'Red cells are taken. Move to open land.'
  else try{
   if(moving)movePark(game,cell,save.orders)
   else {
    const candidate=draft(game,proposal)
    estimate=previewImpact(candidate,id)
    if(loan)$('loanRisk').innerHTML=paymentWarning(debtOutlook(game,candidate,save.tax))
    if(order.project.homes&&parkGame(game))accessTip=housingAdvice(housingOutlook(game,candidate),id)
   }
  }catch(e){issue=moving?'Keep the park beside your planned street or edit the street first.':e.message}
  if(order.project.homes){
   const risk=!connected&&!issue
   $('roadRisk').innerHTML=risk?'<div class="notice"><b>No street access · $0 property tax</b><br>While disconnected, upkeep is '+cashText(order.project.upkeep)+'/mo'+(loan?' and payments start in M'+(loan.start+1):'')+'. <button type="button" id="findRoad">Find connected space</button></div>':''
   if(risk)$('findRoad').onclick=()=>{
    for(const turn of [r,(r+1)%4,(r+2)%4,(r+3)%4])for(let i=0;i<12*d.map.height;i++){
     if(i%12+(turn%2?h:w)>12||Math.floor(i/12)+(turn%2?w:h)>d.map.height)continue
     const fit=preview(i,turn)
     if(!fit.blocked.length&&fit.connected){pin();update(i%12,Math.floor(i/12),turn);return}
    }
    $('findRoad').textContent='No fit · Plan a street first'
   }
  }
  $('accept').disabled=!!issue
  $('dimensions').textContent=f.size+' · '+f.range+(estimate?' · '+estimate:'')
  const tone=moving||connected?'#006556':'#a35708'
  $('ghost').innerHTML=f.cells.map(i=>{
    const c=blocked.includes(i)?'#bc221b':tone
    return '<rect x="'+(i%12*50+2)+'" y="'+(Math.floor(i/12)*50+2)+'" width="46" height="46" rx="4" stroke="'+c+'" stroke-width="4" fill="'+c+'" fill-opacity=".52"/>'
  }).join('')+edges.filter(i=>d.access.includes(i)).map(i=>'<rect x="'+(i%12*50+4)+'" y="'+(Math.floor(i/12)*50+4)+'" width="42" height="42" fill="none" stroke="#52fed8" stroke-width="5"/>').join('')
  $('fit').style.color=issue?'#a42c20':tone
  const starter=parkGame(game)&&(id==='infill'||houseType(id))
  if(moving){
   $('fit').textContent=issue||'No action used. This location locks when you end month 1.'
   return
  }
  $('fit').textContent=issue||accessTip||(connected
   ?houseType(id)?'Connected. One household can move in if services have room.':starter?'Connected. Up to three families can move in this month.':'Connected to the street network.'
   :starter?'Run a street beside the park and homes for move-in.':'Idle until a street reaches a side. Upkeep still applies.')
 }
 if(choices.length){
  const picker=$('housingTerm')
  picker.value=String(term)
  function refreshLoan(){
   term=Number(picker.value)
   const loan=choices.find(l=>l.term===term)
   $('housingQuote').innerHTML=loanPreview(loan,p,order)
   $('accept').textContent=(original?'Update':'Plan')+' · '+(loan?cashText(loan.down)+' down':cashText(order.price))
   proposal=null
   update(cell%12,Math.floor(cell/12),rotation)
  }
  picker.onchange=refreshLoan
  refreshLoan()
 }
 function spin(){update(cell%12,Math.floor(cell/12),(rotation+1)%4)}
 $('spin').hidden=moving
 $('spin').onclick=spin
 $('modal').onkeydown=e=>{
  if(e.target.tagName==='SELECT')return
  const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(delta){e.preventDefault();pin();update(cell%12+delta[0],Math.floor(cell/12)+delta[1],rotation)}
  else if(!moving&&e.key.toLowerCase()==='r'){e.preventDefault();spin()}
 }
 let dx=0,dy=0
 plot.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return
  const [x,y]=plotPoint(plot,e)
  if(x<0||x>11||y<0||y>=d.map.height)return
  pin()
  plot.setPointerCapture(e.pointerId)
  const inside=preview(cell,rotation).f.cells.includes(x+y*12)
  dx=inside?x-cell%12:0;dy=inside?y-Math.floor(cell/12):0
  update(x-dx,y-dy,rotation)
 }
 plot.onpointermove=e=>{
  if(!e.isPrimary)return
  if(!pinned&&e.pointerType==='mouse'&&!e.buttons){
   const [x,y]=plotPoint(plot,e)
   if(x>=0&&x<12&&y>=0&&y<d.map.height)update(x,y,rotation)
  }else if(plot.hasPointerCapture(e.pointerId)){
   const [x,y]=plotPoint(plot,e)
   update(x-dx,y-dy,rotation)
  }
 }
 update(cell%12,Math.floor(cell/12),rotation)
 plot.focus({preventScroll:true})
}

function pickLayout(){
 dialog('Start at Central Park?',(game.balance?lengthPicker():'')+'<p>Start with a 3×3 park, $9,000 and no buildings or residents. This replaces your current town and orders.</p>','Start new game',()=>{
  workspace='town'
  save={taxes:save.returnTo?game.taxes:undefined,balance:save.balance,tuning:save.tuning,returnTo:save.returnTo,start:defaultStart,pay:50,seed:Math.floor(Math.random()*999999),plays:[],orders:[],tax:save.returnTo&&game.taxes?save.tax:9,extended:false}
  readError=false;group='All';view='grid';turn=0;dusk=false;zoom=false;recover();render();window.scrollTo(0,0)
 },'Keep town')
}

function showGoals(){
 if(game.campaign)return choosePath()
 const a=progress(game,save.orders),m=game.opening.turn
 const item=(met,title,value)=>line((met?'✓ ':'○ ')+title,value)
 const deadline=lastChallenge(game),target=practiceTarget(game,save.extended)
 const goal=item(a.residents>=target,'Residents',a.residents+' / '+target)+
  item(a.qualifying>0,a.net===a.qualifying?'Earn more than bills':'After extra job support',a.qualifying===undefined?'After month 1':cashText(a.qualifying))+
  (cashGoal(game)&&save.extended?item(reserveCash(game)>=cashGoal(game),'Cash needed in month '+finalMonth(game)+' · '+cashText(cashGoal(game)),cashText(reserveCash(game))+((game.towns[0].debt??0)?' after '+cashText(game.towns[0].debt)+' owed':'')):'')
 const status=a.attempted?a.last:a.planned?'In your plan. Review the month to commit.':
   m>deadline||game.finished?'Window closed. Start by month '+deadline+'.':a.ready?'Ready. Choose Rivals to issue the challenge.':
   m<deadline?'Connect the approach and order a ramp by month '+(deadline-1)+'. Keep '+cashText(challengeFee(game)*100)+' free.':'Last chance this month. The ramp must open by this close.'
 const rules=a.attempted||m>deadline||game.finished?'':'<div class="ledger">'+
  item(m<=deadline,'Start by month '+deadline,'Month '+m)+item(a.access,'Access road',a.access?'Built or planned':'Needed')+
  item(a.ramp,'Ramp by this close',a.due?'Opens M'+a.due:a.ramp?'Open':'Needed')+
  item(a.free>=challengeFee(game)*100,cashText(challengeFee(game)*100)+' after bills',cashText(a.free))+
  item(a.actions>0,'One action',a.actions+' available')+'</div>'
 dialog('Goals & requirements','<h2>Neighborhood · '+(save.extended?'Final goal':'Practice goal')+'</h2><p>Check progress at '+(parkGame(game)&&!save.extended?'the end of Month 4. Missing this target does not end the game. Choose Play months 5–'+finalMonth(game)+' to continue to Month '+finalMonth(game)+' for a '+practiceTarget(game,true)+'-resident goal.':save.extended?'month '+finalMonth(game)+'.':'month 4 or month 6.')+'</p><div class="ledger">'+goal+'</div>'+seasonPanel()+
  (localRules(game.opening)?'<h2>Growth options</h2><p>Individual homes can fill without highway access. '+routeText()+' Vacant Business Space needs a tenant. Bid in M3 or lease to a co-op from M4.</p><p>Duplexes take three months. Ramps and service centers take two. Travel starts the month after a ramp opens. Arrivals pay taxes the following month. Two months above 50% unemployment trigger job support. In M'+finalMonth(game)+', subtract any increase in next month’s support from your final surplus.</p>':'')+
  (revised(game.opening)?'<h2>Final score</h2><p>Month '+finalMonth(game)+' also ranks the town. Each level needs the required savings'+(seasonRules(game.opening)?' and a job target':'')+'.</p><div class="ledger">'+standings.slice(1).map((s,i)=>line((i+1)+' · '+s.name,s.residents+' residents · '+(s.net>1?cashText(s.net)+' net':'a surplus')+(i===2?' · no bank debt':''))).join('')+'</div>':'')+
  '<h2>Challenge Northgate</h2><p>'+status+'</p>'+rules+
  '<p>Over three months, attract more of their residents than they attract of yours. Northgate keeps '+cashText(challengeFee(game)*100)+' on a loss or tie. A win leaves the fee held in this trial. Moves stand.</p>'+
  '<details><summary>Future promotion · Village</summary><p>Proposed targets from the earlier Ward prototype. Promotion is not awarded in this trial. Only finished, connected sites count here.</p>'+
  '<div class="ledger">'+item(a.sites>=7,'Developed sites',a.sites+' / 7')+item(a.residents>=36,'Residents',a.residents+' / 36')+
  item(a.coverage>=85,'Service coverage',a.coverage+'% / 85%')+item(a.cash>=100,'At least $1 cash',cashText(a.cash))+
  line('Satisfaction target 62','Untracked')+'</div><b>Plus one specialty</b><div class="ledger">'+
  item(a.delivered>=10,'Goods delivered',a.delivered+' / 10')+item(a.beside,'Park beside housing',a.beside?'Adjacent':'Share an edge')+
  item(a.visits>=20,'Outside visits · last 3 months',a.visits+' / 20')+'</div></details>','Done')
}

function businessLabel(x,y,name,extra){
 const vacant=name==='Vacant Business Space'
 const lines=vacant?['Vacant','Business Space']:[name]
 if(extra&&extra!==name&&extra!=='Vacant')lines.push(extra)
 return lines.map((s,i)=>tag(x,y+(i-(lines.length-1)/2)*31,s)).join('')
}
function marketText(){
 return queued('depot')?'Depot planned':(queued('shareShop')||queued('coop'))?'Co-op planned':(queued('guarantee')||save.orders.some(incentive))?'Bid planned':marketStatus(game).status
}
function inspectMarket(){
 const a=marketStatus(game)
 if(!a.building)return notice('No business space on this map.')
 const f=footprint(a.building),b=footage(a.building)
 const d=develop(game.opening.seats[0].neighborhood,[])
 const highlight='<rect x="'+(b.x+3)+'" y="'+(b.y+3)+'" width="'+(b.w-6)+'" height="'+(b.h-6)+'" rx="6" stroke="#007765" stroke-width="7" fill="none"/>'
 const tip=queued('coop')?'The planned co-op will reserve this storefront when you end the month.':
  !a.connected?'Connect any side to a street to open for business.':
  !a.available?'This storefront is already taken.':game.opening.turn<=bidMonth(game)?
  'The grocer can use this building. No construction needed. A bid improves your chances. The grocer chooses one town at the end of month '+bidMonth(game)+'.':'A co-op could use this storefront.'
 dialog(a.name+' · '+f.range,'<svg viewBox="-37 -37 640 '+(40+mapRows()*50)+'" style="display:block;width:100%;max-height:43vh">'+axes()+grid(d,[],marketText())+highlight+'</svg>'+
  line('One tenant · '+f.size,marketText())+line('Street access',a.connected?'Connected':'Missing')+'<p>'+tip+'</p>','Done')
}

function plotPoint(plot,e){
 const a=new DOMPoint(e.clientX,e.clientY).matrixTransform(plot.getScreenCTM().inverse())
 return [Math.floor(a.x/50),Math.floor(a.y/50)]
}

function drawStreets(){
 const original=queued('street'),order=options(game).find(o=>o.id==='street')
 const others=save.orders.filter(t=>t!==original)
 const p=draft(game,others),d=p.reserved
 const firstStreet=parkGame(game)&&!d.map.roads.length
 const phased=eventRules(game.opening)
 const [route,start,payment]=original?.split('~')??[]
 const selected=new Set(route?footprint(placedOrder(order,route,d.map.height).project).cells:[])
 let first=Number(start),split=payment==='split'
 const addr=i=>String.fromCharCode(65+i%12)+(1+Math.floor(i/12))
 const taken=new Set([...approachCells,...(d.map.reserved??[]),...d.map.buildings.flatMap(b=>b.lots),...d.map.roads.flatMap(r=>roadCells(d.map,r))])
 const pending=mapProjects(p)
 let proposal,cursor=null,erase=false
 dialog(phased?'Regular road':firstStreet?'Connect the park':'Extend street',(phased?'<div class="streetLayout"><div>':'')+'<div class="row"><b id="dimensions"></b><button id="clearCells">Clear</button></div>'+
  '<svg id="plot" tabindex="0" role="group" aria-label="Street grid. Arrow keys move, Space toggles a cell." viewBox="-37 -37 640 '+(40+mapRows()*50)+'">'+
  axes()+grid(d,pending,marketText())+'<g id="ghost"></g></svg>'+
  '<p>Tap or drag to add cells. Start on a selected cell to erase.</p><div id="fit" role="status"></div>'+
  (phased?'</div><div class="streetTerms"><label>Start work at <select id="streetStart"></select></label><div id="streetTerms"></div>':'')+
  '<div id="streetBill" aria-live="polite" aria-atomic="true"></div>'+(phased?'</div></div>':''),
  'Plan street',()=>{draft(game,proposal);save.orders=proposal;render()},'Cancel')
 if(original)editingOrder('street')
 $('modal').classList.add('placing')
 const plot=$('plot')
 function paint(blocked=false){
  const cells=[...selected].sort((a,b)=>a-b),n=cells.length
  if(!selected.has(first))first=selected.values().next().value
  const q=phased&&n?streetQuote(d.map,cells,first,order.price,split):null
  const total=q?q.phases[0].payment:n*order.price
  const token='street@'+cells.join(',')+(q?'~'+first+'~'+(split&&q.phases.length>1?'split':'pay'):'')
  if(phased){
   $('streetStart').innerHTML=n?cells.map(i=>'<option value="'+i+'" '+(i===first?'selected':'')+'>'+addr(i)+'</option>').join(''):'<option>Draw a route</option>'
   $('streetStart').disabled=n<2
   $('streetTerms').innerHTML=q?streetTerms(q,d):'<p>Draw your route to compare costs and see nearby homes and shops. Each separate section costs $100 to start, plus '+cashText(Math.round(order.price/2))+' per cell.</p>'
  }
  proposal=original?save.orders.map(t=>t===original?token:t):[...others,token]
  let error='',access=[],estimate=''
  if(n)try{
   const plan=draft(game,proposal)
   access=plan.reserved.access
   if(!phased)estimate=previewImpact(plan,'street')
  }catch(e){error=e.message}
  const isolated=cells.filter(i=>!access.includes(i)).length
  $('dimensions').textContent=phased?n+(n===1?' cell':' cells')+' · '+(q?.sections??0)+(q?.sections===1?' section':' sections'):streetQuantity(n,order.price)
  const remaining=p.spendable-total
  $('streetBill').innerHTML=line(phased?'Due now':'Street total',cashText(total)+(!phased&&estimate?' · '+estimate:''))+
   '<div class="row"><span>Plan total '+cashText(p.cost+total)+'</span><span>'+(remaining<0?cashText(-remaining)+' short':cashText(remaining)+' free')+'</span></div>'
  $('clearCells').disabled=!n
  $('accept').disabled=!n||!!error
  $('accept').textContent=(original?'Update':'Plan')+' · '+cashText(total)
  $('ghost').innerHTML=cells.map(i=>{
    const x=i%12*50,y=Math.floor(i/12)*50
    const step=q?q.phases.findIndex(s=>s.cells.includes(i)):0
    const color=error?'#ad3927':!access.includes(i)?'#ac650e':['#007762','#32608a','#64578e','#75503c'][step]
    return rect(x+2,y+2,46,46,color,6)+(q?'<text x="'+(x+25)+'" y="'+(y+31)+'" fill="white" text-anchor="middle" font-size="18" font-weight="700">'+(game.opening.turn+step)+'</text>'+(i===first?'<rect x="'+(x+5)+'" y="'+(y+5)+'" width="40" height="40" fill="none" stroke="#ffda72" stroke-width="4"/>':''):circle(x+25,y+25,5,'white'))
  }).join('')+(cursor===null?'':'<rect x="'+(cursor%12*50+3)+'" y="'+(Math.floor(cursor/12)*50+3)+'" width="44" height="44" stroke="'+(blocked?'#bf2c24':'#132e35')+'" stroke-width="5" fill="none"/>')
  $('fit').style.color=error||blocked?'#a42c20':isolated?'#975008':'#006556'
  $('fit').textContent=error||(blocked?'Occupied or reserved. Only open cells are added.':!n?(firstStreet?'Start on any outlined cell beside the park.':'Choose open cells anywhere on the grid.'):isolated?isolated+' isolated. Join amber cells to a connected street.':'All selected cells connect to the street network.')
 }
 if(phased){
  $('streetStart').onchange=e=>{first=Number(e.target.value);paint()}
  $('streetTerms').onchange=e=>{split=e.target.value==='split';paint();$('streetTerms').querySelector('input:checked')?.focus({preventScroll:true})}
 }
 function mark(i){
  if(!taken.has(i)){if(erase)selected.delete(i);else selected.add(i)}
 }
 $('clearCells').onclick=()=>{selected.clear();cursor=null;paint()}
 plot.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return
  const [x,y]=plotPoint(plot,e)
  if(x<0||x>11||y<0||y>=d.map.height)return
  plot.setPointerCapture(e.pointerId)
  cursor=x+12*y;erase=selected.has(cursor);mark(cursor);paint(taken.has(cursor))
 }
 plot.onpointermove=e=>{
  if(!plot.hasPointerCapture(e.pointerId))return
  const [x,y]=plotPoint(plot,e)
  if(x<0||x>11||y<0||y>=d.map.height||cursor===x+12*y)return
  // Fill gaps between pointer samples with edge-sharing cells, including at bends.
  let a=cursor%12,b=Math.floor(cursor/12)
  while(a!==x||b!==y){
   if(Math.abs(x-a)>=Math.abs(y-b))a+=Math.sign(x-a)
   else b+=Math.sign(y-b)
   cursor=a+12*b;mark(cursor)
  }
  paint(taken.has(cursor))
 }
 plot.onkeydown=e=>{
  const dir={ArrowUp:'north',ArrowDown:'south',ArrowLeft:'west',ArrowRight:'east'}[e.key]
  if(!dir&&e.key!==' ')return
  e.preventDefault()
  if(cursor===null){
   const perimeter=firstStreet?frontage(d.map,d.map.buildings.find(b=>b.id==='park')).filter(i=>!taken.has(i)):[]
   cursor=perimeter.includes(gate)?gate:perimeter[0]??layout.extension.from
  }
  if(dir)cursor=neighbors(d.map,cursor).find(a=>a.direction===dir)?.to??cursor
  else{erase=selected.has(cursor);mark(cursor)}
  paint(taken.has(cursor))
 }
 paint();plot.focus({preventScroll:true})
}

function monthlyChange(n){
 return (n>0?'+':'')+cashText(n)
}
function impactDetail(title,impact,summary=false){
 const {property,wages,services,upkeep,net}=impact
 return '<details class="impact'+(summary?' buildTotal':'')+'"><summary>'+title+
  '<b class="'+(net>0?'gain':net<0?'loss':'')+'">'+monthlyChange(net)+'/mo</b></summary>'+
  line('Property tax',monthlyChange(property))+line('Wage tax at '+save.tax+'%',monthlyChange(wages))+
  (impact.serviceTax?line('Service tax',monthlyChange(impact.serviceTax)):'')+(impact.sales?line('Sales tax',monthlyChange(impact.sales)):'')+line('Resident services',monthlyChange(-services))+line('Upkeep',monthlyChange(-upkeep))+
  '<small>After completion and local move-ins. Upkeep starts on completion. New residents pay taxes the following month. Uses current shoppers and excludes rival moves and temporary work.</small></details>'
}
function previewImpact(plan,id){
 const item=buildImpact(game,plan,save.tax).items.find(i=>i.id===id)
 return 'Est. '+monthlyChange(item.net)+'/mo'
}
// A single button opens each site. Previously selected orders stay separately editable.
function renderOrders(plan,offered,m,limit,address,department=null){
 const list=$(department?'otherList':'list')
 const pending=$(department?'otherPlanned':'planned')
 const chosen=plan.chosen.filter(o=>department?!o.project&&!isFundraiser(o.id)&&!workshopOffer(o.id)&&!(newDeals(game)&&isShopLease(o.id))&&groupFor(o.id)===department:!!o.project)
 const remaining=limit-plan.chosen.length
 const impact=!department&&chosen.length?buildImpact(game,plan,save.tax):null
 const quotes=impact&&economic(game.opening)?homeValues(plan.reserved,game.opening.households.filter(h=>h.home.seat==='A'),!!game.towns[0].tenant,regionalMarket(game),id=>propertyDue(game,id)):[]
 const key=impact?'<div class="planKey">Planned this round</div>':''
 pending.innerHTML=key+chosen.map(o=>{
  const f=footprint(o.project)
  const edit=movable(o.id)?'<button data-site="'+o.id+'" aria-label="Edit '+o.name+' '+(f?.range??'')+'">Edit</button>':''
  const details=f?(o.id==='street'?f.cells.length+(f.cells.length===1?' cell':' cells'):f.range)+' · ':''
  const item=impact?.items.find(i=>i.id===o.id)
  const quote=quotes.find(q=>q.building===o.id)
  if(item)return '<div class="draftRow"><div><div class="row"><b>'+o.name+'</b><span>'+edit+
   '<button data-id="'+o.id+'" aria-label="Remove '+o.name+' '+(f?.range??'')+'">Remove</button></span></div>'+
   '<small>'+details+'Finishes M'+item.due+'</small>'+
   (o.housingLoan?'<small>'+housingSchedule(o.housingLoan)+'</small>':'')+
   (o.highway?'<small>'+highwaySchedule(o.highway,m)+'</small>':'')+
   (o.phases?'<small>'+streetSchedule(o.phases,m)+'</small>':'')+
   (quote?'<small>Est. value per home '+cashText(quote.value)+' · '+cashText(quote.payment+quote.property)+'/mo incl. property tax</small>':'')+
   impactDetail(cashText(item.price)+(o.phases||o.highway||o.housingLoan?' now':' once'),item)+'</div></div>'
  return '<div class="draftRow"><div><b>'+o.name+'</b><small>'+details+(o.id==='relief'?reliefCost():o.id==='packing'?'Up to $900 from shipment':cashText(o.price))+(o.liability?' · '+cashText(o.liability)+' held':'')+'</small></div>'+edit+
    '<button data-id="'+o.id+'" aria-label="Remove '+o.name+' '+(f?.range??'')+'">Remove</button></div>'
 }).join('')+(impact?impactDetail('Build total · '+cashText(impact.spend),impact.total,true)+
  '<small class="impactNote">Estimated monthly change. '+(chosen.length>1?'Each row shows what changes if you remove that item. The total counts shared benefits once. ':'')+'Expand for details.</small>':'')
 if(!department)pending.innerHTML+=plan.chosen.filter(o=>renewal(o.id)).map(o=>'<div class="draftRow"><b>'+o.name+' · '+cashText(o.price)+'</b><button data-renew="'+o.id+'">Remove</button></div>').join('')
 function comparison(items,rows=items.map(card)){
  const housing=!department&&items.every(a=>a.project?.homes)
  const columns=department?['Action','Benefit','Cost / hold','Timing']:housing?
   ['Build','Size','Occupancy','Tax / mo','Cost / upkeep','Build time']:['Build','Size','Benefit','Cost / upkeep','Build time']
  return '<div class="compareHead" aria-hidden="true">'+columns.map(title=>'<span>'+title+'</span>').join('')+'</div>'+rows.join('')
 }
 const obstacles=department?null:buildingObstacles(plan.reserved.map)
 function unavailable(a){
  if(a.locked)return a.locked
  if(!remaining)return 'No actions left'
  if(obstacles&&a.project?.kind==='building'&&!roomForBuilding(a.project,plan.reserved.map,obstacles))return 'No open space fits this building, even rotated.'
  if(!a.project&&m+a.months-1>finalMonth(game))return 'Finishes after Month '+finalMonth(game)
  const home=loanOptions(a).at(-1)
  const phased=a.id==='street'&&eventRules(game.opening)
  if(canSplitHighway(a.id)){
   try{draft(game,[...save.orders,a.id+'@split'])}catch(e){return e.message}
  }else if(home){
   const required=home.down+(a.months===1?a.project.upkeep:0)
   if(plan.spendable<required)return cashText(required-plan.spendable)+' short for down payment and current upkeep'
  }else if(!phased&&a.price>0&&plan.spendable<a.price+(a.months===1?(a.project?.upkeep??0):0))return 'Insufficient funds after bills'
  else if(!movable(a.id))try{draft(game,[...save.orders,a.id])}catch(e){return e.message}
  return ''
 }
 function card(a,reason){
  const project=a.project,fit=footprint(project),street=a.id==='street',phased=street&&eventRules(game.opening)
  const home=loanOptions(a).at(-1)
  const loan=canSplitHighway(a.id)?highwayTerms(a):null
  const why=typeof reason==='string'?reason:unavailable(a)
  const name=phased?'Regular road':street?'Street':a.name.replace(/^Build |^Create a |^Open /,'').replace(/^./,c=>c.toUpperCase())
  const size=street?'1 wide':project?.kind==='ramp'?'2 × 1 public':fit?.size??'Off-grid'
  const upkeep=project?.kind==='building'?project.upkeep:0
  const benefits={
   workshop:'1 employer',mill:'Local jobs',studio:'Skilled jobs',annex:'14 cells',street:'Street access',connect:'Ramp access',market:'1 tenant',park:'Attracts families',
   relief:'Half tax',packing:'Up to 6 jobs',music:'Live music',museum:'Culture',dispatch:'Up to 6 jobs',office:'2 skilled jobs',grant:'Grocer bid',payroll:'Grocer bid',rebate:'Grocer bid',guarantee:'Supply contract',coop:localRules(game.opening)?'Up to 10 jobs':'Up to 4 jobs',cool:'Heat relief',expand:'Serves 33 more','challenge-C':'Compete for residents'
  }
  let benefit=responseOrder(a.id)?'Event':benefits[a.id]??(a.id.startsWith('clear-')?'Frees the land':'Two-way travel')
  if(project?.homes){
   const total=project.homes*project.placesPerHome
   benefit=revised(game.opening)?(houseType(a.id)?houseType(a.id).household+' people<small>1 family</small>':a.id==='infill'?'Up to '+total+'<small>3 families</small>':'Up to '+total+'<small>8 families</small>'):
    total+' people'+(project.homes>1?'<small>'+project.homes+' × '+project.placesPerHome+'</small>':'')
   if(project.type==='tower')benefit='Up to 27<small>9 families</small>'
   if(project.type==='flats')benefit='Up to 12<small>4 families</small>'
  }else if(project&&satellite(project))benefit='Up to 3 jobs'
  else if(project?.servicePlaces)benefit='Serves '+project.servicePlaces
  const price=phased?cashText(Math.round(a.price/2))+' / cell':a.id==='relief'?cashText(propertyRelief(game).total):a.id==='packing'?'Up to $900':a.id==='rebate'?'Half of retail tax':cashText(a.price)+(street?' / cell':'')
  const ongoing=loan?'or '+cashText(loan.now)+' now + '+cashText(loan.next)+' next month':phased?'+ $100 / section':department?(a.id==='relief'?'Less revenue':a.id==='packing'?'From shipment':a.id==='rebate'?'Half tax · 12 mo':a.liability?cashText(a.liability)+' held':a.challenge?'Escrow':'One-time'):cashText(upkeep)+'/mo'
  const time=phased?'1–4 mo':responseOrder(a.id)?a.id==='retrain'?'Permanent':'2 months':incentive(a.id)||a.id==='guarantee'?'Bid now':a.id==='challenge-C'?'3 months':a.months+' '+(a.months===1?'month':'months')
  const note=project&&m+a.months-1>finalMonth(game)?'Finishes after the match. You still pay for construction.':a.id==='duplex'&&newDeals(game)?routeText()+(home?' Loan · '+cashText(home.down)+' down.':''):growthType(a.id)?a.detail+(home?' Loan · '+cashText(home.down)+' down.':''):home?'Housing loan · '+cashText(home.down)+' down · up to '+home.term+' months':project?.homes&&eventRules(game.opening)&&m+3>finalMonth(game)?'Cash only · fewer than 3 repayment months left':a.id==='market'?'One main storefront. Connect it to a street, then recruit a tenant in Business.':a.id==='workshop'?a.detail+' Mill or design studio. South strip sites offer extra jobs.':a.id==='duplex'&&parkGame(game)?routeText():department?a.detail+(incentive(a.id)||['guarantee','coop'].includes(a.id)?' Site '+address+'.':''):phased?'Drag to build one or more cells. One road project at a time.':street?'Drag across multiple cells for one action.':''
  return '<button class="catalog" '+(fit?'data-site':'data-id')+'="'+a.id+'" '+(why?'disabled':'')+'>'+
   '<span class="itemName"><span class="model" aria-hidden="true">'+buildingIcon(a.id)+'</span><strong>'+name+'</strong></span>'+
   (department?'':'<span class="size">'+size+'</span>')+
   '<span>'+benefit+'</span>'+
   (project?.homes?'<span class="taxIncome" title="'+housingIncome(project)+'" aria-label="'+housingIncome(project)+'">'+cashText(propertyDue(game,project.id)*project.homes)+'</span>':'')+
   '<span class="cost"><b>'+price+'</b><small>'+ongoing+'</small></span>'+
   '<span class="duration">'+time+'</span>'+
   (why||a.needs||note?'<small class="rowNote">'+(why||(a.needs?'Needs · '+a.needs:note))+'</small>':'')+'</button>'
 }
 if(department){
  const grocer=offered.some(o=>incentive(o.id)||o.id==='guarantee')||chosen.some(o=>incentive(o.id)||o.id==='guarantee')
  const intro=grocer&&address?'<p><b>Grocer bid · '+address+'</b><br>You already have a connected storefront. A bid offers terms for that space. If you win, the grocer moves in next month. No new building is included.</p>':''
  list.innerHTML=intro+(offered.length?comparison(offered):'')
  return
 }
 // Keep the player's open sections through edits and view changes within a month.
 const opened=new Set(list.dataset.month===String(m)?
  [...list.querySelectorAll('details[open]')].map(d=>d.dataset.section):[])
 list.dataset.month=String(m)
 function category(o){
  if(o.project.kind!=='building')return 'Roads'
  if(o.project.homes)return 'Living Space'
  if(o.id==='market'||o.id==='workshop'||satellite(o.project))return 'Businesses'
  if(o.id==='hall')return 'Government'
  return 'Services'
 }
 const groups=['Living Space','Roads','Businesses','Government','Services']
 const availableOnly=!!save.availableOnly
 $('availableOnly').checked=availableOnly
 list.innerHTML=groups.map(name=>{
  const all=offered.filter(o=>category(o)===name).map(o=>({o,reason:unavailable(o)}))
  // Lead with the first available tenant space, then the workshop.
  if(name==='Businesses')all.sort((a,b)=>Number(b.o.id==='market')-Number(a.o.id==='market'))
  const ready=all.filter(row=>!row.reason)
  const shown=availableOnly?ready:all
  const hidden=availableOnly?all.filter(row=>row.reason):[]
  const explain=hidden.length?'<button class="showLocked" data-locked="'+name+'">Show why '+hidden.length+' option'+(hidden.length===1?' is':'s are')+' hidden ↗</button>':''
  if(availableOnly&&!shown.length&&!hidden.length&&!(name==='Roads'&&queued('street')))return ''
  const planned=chosen.some(o=>category(o)===name)
  const editRoad=name==='Roads'&&queued('street')?'<button data-site="street">Edit regular road · Add or remove cells</button>':''
  const storefront=name==='Businesses'&&!availableOnly&&eventRules(game.opening)&&address?
   '<p><b>Storefront · '+address+' · '+marketText()+'</b><br>Main shop · Smaller shops can open separately. <button data-storefront="market">View shop ↗</button></p>':''
  const empty=planned?'Already in your plan.':name==='Government'?'No government buildings in this trial.':'No additional buildings available.'
  const activeRoad=all.find(row=>row.o.id==='street'&&row.reason.startsWith('Road work'))
  const note=activeRoad&&!availableOnly?'Road work underway':ready.length?ready.length+' available'+(!availableOnly&&all.length>ready.length?' · '+(all.length-ready.length)+' locked':''):
   all.length?'Unavailable':planned?'Planned':storefront?'Shop built':'—'
  return '<details class="buildSection" data-section="'+name+'"'+(opened.has(name)?' open':'')+'>'+
   '<summary>'+name+'<span>'+note+'</span></summary><div class="buildItems">'+
   editRoad+storefront+explain+(shown.length?comparison(shown.map(row=>row.o),shown.map(row=>card(row.o,row.reason))):storefront||explain?'':'<p>'+empty+'</p>')+'</div></details>'
 }).join('')||'<p>Nothing available now. Turn off the filter to see why.</p>'
}
function buildingIcon(id){
 const style=houseType(id)
 if(growthType(id))id=growthType(id)==='clinic'?'services':['tower','flats'].includes(growthType(id))?'duplex':'market'
 const svg=content=>'<svg viewBox="0 0 48 48" width="42" height="42">'+content+'</svg>'
 if(['workshop','studio','mill'].includes(id))return svg('<path d="M4 39V19L17 9V19L30 9V19L43 9V39Z" fill="#436978"/><path d="M9 25h6v7H9zm11 0h6v7h-6zm11 0h6v7h-6z" fill="#f9d793"/>')
 if(id.startsWith('ramp-'))return svg(lanePair(3,0,id==='ramp-west'))
 if(id==='street'||id==='connect')
  return svg('<path d="M7 40L41 8" stroke="#f8f5dc" stroke-width="19"/><path d="M7 40L41 8" stroke="#425761" stroke-width="15"/><path d="M7 40L41 8" stroke="#ffdd99" stroke-width="2" stroke-dasharray="5 3"/>')
 if(!style&&!['workshop','market','services','duplex','infill'].includes(id))return svg('<path d="M14 24h20M24 14v20" stroke="#276252" stroke-width="3" stroke-linecap="round"/>')
 function building(x,y,n,roof){
  let shape=''
  for(let j=0;j<n;j++)shape+='<g transform="translate(0 '+(-8*j)+')"><path d="M-14 -15L0 -8V1L-14 -6Z" fill="#fbf5e2"/><path d="M0 -8L14 -15V-6L0 1Z" fill="#aeac98"/><path d="M-11 -12L-3 -8V-4L-11 -8ZM3 -8L11 -12V-8L3 -4Z" fill="#345765"/></g>'
  return '<g transform="translate('+x+' '+y+')">'+shape+'<path transform="translate(0 '+(-8*(n-1))+')" d="M0 -22L14 -15L0 -8L-14 -15Z" fill="'+roof+'"/></g>'
 }
 return svg(id==='infill'?'<g transform="translate(0 10) scale(.62)">'+building(55,31,3,'#486472')+building(36,40,2,'#b77450')+building(17,49,1,'#628c54')+'</g>':
  building(24,style?33+(style.floors-1)*4:37,style?style.floors:2,id==='cottage'?'#648c4e':id==='twostory'?'#bf774b':'#40596d'))
}

function streetSchedule(phases,m){
 return cashText(phases.reduce((n,s)=>n+s.payment,0))+' total · '+phases.map((s,k)=>'M'+(m+k)+' '+cashText(s.payment)).join(' · ')
}
function streetTerms(q,d){
 const phases=q.phases,m=game.opening.turn
 const residents=game.opening.households.filter(h=>h.home.seat==='A')
 const choice=(id,label,value)=>'<label><input type="radio" name="payment" value="'+id+'" '+(q.total===value?'checked':'')+'>'+label+'<b>'+cashText(value)+'</b></label>'
 const impacts=phases.map((s,k)=>{
  const near=streetExposure(d.map,s.cells)
  const count=residents.filter(h=>near.homes.includes(h.home.building)).length
  const shop=near.shop&&!!(game.towns[0].tenant||game.towns[0].lease||queued('coop'))
  return '<div class="phaseRow">'+line('M'+(m+k)+' · '+s.cells.length+(s.cells.length===1?' cell':' cells'),s.payment?cashText(s.payment):'Paid upfront')+
   '<small>'+count+(count===1?' occupied home nearby':' occupied homes nearby')+(shop?' · Shop access disrupted':'')+'</small></div>'
 })
 const last=game.history.at(-1)
 return '<p class="streetRate">$100 × '+q.sections+' section'+(q.sections===1?'':'s')+' + '+cashText(q.upfront-q.sections*10000)+' paving</p>'+
  (phases.length>1?choice('pay','Upfront',q.upfront)+choice('split','Monthly · 5% fee',q.financed):line('One month',cashText(q.upfront)))+
  '<h3>Construction & payments</h3><p>Numbers show the month each cell opens. Gold marks the start.</p>'+impacts.join('')+
  (q.phases.some((s,k)=>k&&s.payment)?'<p>Payments are automatic before taxes. Keep enough cash for future bills.</p>':'')+
  '<p>Noise temporarily lowers nearby homes’ quality of life. '+(phases.some(s=>streetExposure(d.map,s.cells).shop)?
    'Shoppers may go elsewhere during work beside the store.'+(last?.sales?' Last month’s sales tax was '+cashText(last.sales)+'.':''):'No storefront beside this route. No direct sales tax impact.')+'</p>'
}

function canSplitHighway(id){
 return game.opening.turn<finalMonth(game)&&eventRules(game.opening)&&['connect','ramp-east','ramp-west'].includes(id)
}
function highwaySchedule(q,m){
 return cashText(q.now)+' M'+m+' + '+cashText(q.next)+' M'+(m+1)+' · '+cashText(q.total)+' total incl. 5% fee'
}
function highwayDialog(o,preview){
 const q=highwayTerms(o),m=game.opening.turn,free=draft(game,save.orders).spendable
 const short=Math.max(0,q.upfront-free)
 const upfront=short?' disabled':' checked'
 const split=short?' checked':''
 dialog(o.name,preview+'<fieldset id="highwayTerms"><legend>Payment · '+cashText(free)+' available'+(game.campaign?' incl. credit':'')+'</legend>'+
  '<label><input type="radio" name="highwayPay" value="cash"'+upfront+'> Upfront · '+cashText(q.upfront)+(short?' ('+cashText(short)+' short)':'')+'</label><hr>'+
  '<label><input type="radio" name="highwayPay" value="split"'+split+'> Two payments · '+highwaySchedule(q,m)+'</label></fieldset>'+
  '<p id="roadBalance"></p><small>The second payment is automatic before taxes, even if the road is already open. Construction time stays the same.</small>',
  'Plan',()=>{save.orders.push(token);render()},'Cancel')
 let token
 function update(){
  token=o.id+($('highwayTerms').querySelector('input:checked').value==='split'?'@split':'')
  const p=draft(game,[...save.orders,token])
  $('roadBalance').textContent=(p.free<0?'Bank advance '+cashText(-p.free)+' plus a 10% fee.':cashText(p.free)+' left after bills this month.')+(p.highwayNext?' Total highway payments due M'+(m+1)+' · '+cashText(p.highwayNext)+'.':'')
  $('accept').textContent='Plan · '+cashText(free-p.spendable)+' now'
 }
 $('highwayTerms').onchange=update
 update()
}

function loanOptions(order){
 if(!order.project?.homes||!order.price||!eventRules(game.opening))return []
 const m=game.opening.turn,end=finalMonth(game)
 return housingTerms.filter(n=>m+n<=end).map(n=>housingQuote(order,n,m,end,game.balance))
}
function housingSchedule(l){
 return cashText(l.down)+' down · M'+(l.start+1)+'–'+(l.start+l.term)+' · up to '+cashText(Math.max(...l.payments))+'/mo · '+cashText(l.down+l.total)+' total'
}
function housingBudget(p){
 if(!p.loans.length)return ''
 const m=game.opening.turn,left=housingBalance(p.loans,m)
 return '<details class="rules"><summary>Housing loans · '+(left?cashText(left)+' after M'+m:'Final payment this month')+'</summary>'+
  p.loans.map(l=>'<p><b>'+l.name+'</b> · '+(l.quote?cashText(l.quote.cost)+' payoff this month':housingSchedule(l))+'</p>').join('')+
  Array.from({length:finalMonth(game)-m},(_,k)=>{
   const due=housingPayment(p.loans,m+k+1)
   return due?line('M'+(m+k+1)+' payment',cashText(due)):''
  }).join('')+'<p>Payments come out before tax receipts, even if homes are vacant. Monthly net excludes loan payments.</p></details>'
}
function loanPanel(order,choices){
 return '<div class="loanPanel"><label for="housingTerm">Pay for construction · Cash or housing loan</label>'+
  '<select id="housingTerm"><option value="0">Cash · '+cashText(order.price)+' now</option>'+
  choices.map(l=>'<option value="'+l.term+'">'+l.term+' months · up to '+cashText(Math.max(...l.payments))+'/mo · '+cashText(l.fee)+' fee</option>').join('')+
  '</select><div id="loanRisk" aria-live="polite"></div><div id="housingQuote"></div></div>'
}
function loanPreview(l,plan,order){
 if(!l)return 'Pay in full or borrow with '+(game.balance?.down??10)+'% down. Loans must end by M'+finalMonth(game)+'.'
 const m=l.start
 return 'First payment '+cashText(l.payments[0])+' · peak '+cashText(Math.max(...l.payments))+'<details><summary>'+cashText(l.down)+' down · Borrow '+cashText(l.principal)+'</summary>'+
  'M'+(m+1)+'–'+(m+l.term)+' · '+cashText(l.total)+' to repay including '+cashText(l.fee)+' fee. Total cost '+cashText(l.down+l.total)+'. Early payoff fee · '+(l.penalty??0)+'% of future principal. Payments are due before taxes, even if vacant.'+l.payments.map((n,i)=>line('M'+(m+i+1),cashText(n))).join('')+'</details>'
}
