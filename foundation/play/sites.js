// Keep the preview separate from saved orders until the player confirms.
const queued=id=>save.orders.find(t=>orderKey(t)===id)
function placeSite(id){
 const order=options(game).find(o=>o.id===id),original=queued(id)
 const others=save.orders.filter(t=>t!==original)
 const p=draft(game,others),d=p.reserved
 const occupied=new Set([...approachCells,...d.map.buildings.flatMap(b=>b.lots),...d.map.roads.flatMap(r=>roadCells(layout,r))])
 if(parkGame(game))occupied.add(87)
 const template=footprint(order.project),base=template.cells[0]
 const w=template.cells.filter(i=>Math.floor(i/12)===Math.floor(base/12)).length,h=template.cells.length/w
 let cell=base,rotation=0,proposal
 function preview(at,r){
  const project=positionProject(order.project,at,r)
  const f=footprint(project),blocked=f.cells.filter(i=>occupied.has(i))
  const edges=frontage(d.map,project)
  const connected=edges.some(i=>d.access.includes(i))
  return {f,blocked,edges,connected}
 }
 // Prefer a site with access. An old save can still contain a bare catalog ID.
 if(original?.includes('@'))[cell,rotation]=original.split('@')[1].split(':').map(Number)
 else if(!original){
  let best=-1
  for(let r=0;r<4;r++)for(let i=0;i<144;i++){
   if(i%12+(r%2?h:w)>12||Math.floor(i/12)+(r%2?w:h)>12)continue
   const a=preview(i,r)
   if(a.blocked.length)continue
   // A west-side block can face the park gate even before the first street is drawn.
   const besideGate=parkGame(game)&&id==='infill'&&i===60&&r===3
   const score=(a.connected?8:0)+(besideGate?4:0)+(i===base?2:0)+(r===0?1:0)
   if(score>best){cell=i;rotation=r;best=score}
  }
 }
 const pending=[...game.towns[0].work,...p.chosen.filter(o=>o.project).map(o=>({id:o.id,due:game.opening.turn+o.months-1}))]
 const markup='<div class="row"><b id="dimensions"></b>'+'<button id="spin" title="Rotate clockwise (R)">↻ Rotate</button>'+'</div>'+
  '<svg id="plot" tabindex="0" role="group" aria-label="Placement grid. Move with arrow keys, rotate with R." viewBox="-37 -37 640 640">'+axes()+grid(d,pending,marketText())+'<g id="ghost"></g></svg>'+
  '<p>Drag to move or tap to set the top-left corner. Any side can touch a connected street.'+'</p><div id="fit" role="status"></div>'
 dialog(order.name,markup,(original?'Update':'Plan')+' · '+orderPrice(order),()=>{
  draft(game,proposal);save.orders=proposal;render()
 },'Cancel')
 $('modal').classList.add('placing')
 const plot=$('plot')
 function update(x,y,r){
  rotation=r
  const width=r%2?h:w,height=r%2?w:h
  cell=Math.max(0,Math.min(12-width,x))+12*Math.max(0,Math.min(12-height,y))
  const {f,blocked,edges,connected}=preview(cell,r)
  const token=id+'@'+cell+':'+r
  proposal=original?save.orders.map(t=>t===original?token:t):[...others,token]
  let issue=''
  if(blocked.length)issue=blocked.includes(87)&&parkGame(game)?'Keep D8 open for the highway link.':blocked.some(i=>approachCells.includes(i))?'D9–D12 are reserved for the highway access road.':'Red cells are taken. Move to open land.'
  else try{draft(game,proposal)}catch(e){issue=e.message}
  $('accept').disabled=!!issue
  $('dimensions').textContent=f.size+' · '+f.range
  const tone=connected?'#006556':'#a35708'
  $('ghost').innerHTML=f.cells.map(i=>{
    const c=blocked.includes(i)?'#bc221b':tone
    return '<rect x="'+(i%12*50+2)+'" y="'+(Math.floor(i/12)*50+2)+'" width="46" height="46" rx="4" stroke="'+c+'" stroke-width="4" fill="'+c+'" fill-opacity=".52"/>'
  }).join('')+edges.filter(i=>d.access.includes(i)).map(i=>'<rect x="'+(i%12*50+4)+'" y="'+(Math.floor(i/12)*50+4)+'" width="42" height="42" fill="none" stroke="#52fed8" stroke-width="5"/>').join('')
  $('fit').style.color=issue?'#a42c20':tone
  const starter=parkGame(game)&&id==='infill'
  $('fit').textContent=issue||(connected
   ?starter?'Connected. Three families can move in this month.':'Connected to the street network.'
   :starter?'Run a street beside the park and homes for move-in.':'Idle until a street reaches a side. Upkeep still applies.')
 }
 function spin(){update(cell%12,Math.floor(cell/12),(rotation+1)%4)}
 $('spin').onclick=spin
 $('modal').onkeydown=e=>{
  const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(delta){e.preventDefault();update(cell%12+delta[0],Math.floor(cell/12)+delta[1],rotation)}
  else if(e.key.toLowerCase()==='r'){e.preventDefault();spin()}
 }
 let dx=0,dy=0
 plot.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return
  const [x,y]=plotPoint(plot,e)
  if(x<0||x>11||y<0||y>11)return
  plot.setPointerCapture(e.pointerId)
  const inside=preview(cell,rotation).f.cells.includes(x+y*12)
  dx=inside?x-cell%12:0;dy=inside?y-Math.floor(cell/12):0
  update(x-dx,y-dy,rotation)
 }
 plot.onpointermove=e=>{
  if(plot.hasPointerCapture(e.pointerId)){
   const [x,y]=plotPoint(plot,e)
   update(x-dx,y-dy,rotation)
  }
 }
 update(cell%12,Math.floor(cell/12),rotation)
 plot.focus({preventScroll:true})
}

function pickLayout(){
 dialog('Start at Central Park?','<p>Start with a 3×3 park, $9,000 and no buildings or residents. This replaces your current town and orders.</p>','Start new game',()=>{
  save={start:parkStart,seed:Math.floor(Math.random()*999999),plays:[],orders:[],tax:9,extended:false}
  readError=false;group='All';view='town';turn=0;dusk=false;zoom=false;recover();render();window.scrollTo(0,0)
 },'Keep town')
}

function showGoals(){
 const a=progress(game,save.orders),m=game.opening.turn
 const item=(met,title,value)=>line((met?'✓ ':'○ ')+title,value)
 const deadline=lastChallenge(game),target=practiceTarget(game,save.extended)
 const goal=item(a.residents>=target,'Residents',a.residents+' / '+target)+
  item(a.net>0,'Monthly net above $0',a.net===undefined?'After month 1':cashText(a.net))
 const status=a.attempted?a.last:a.planned?'In your plan. Review the month to commit.':
   m>deadline||game.finished?'Window closed. Start by month '+deadline+'.':a.ready?'Ready. Choose Rivals to issue the challenge.':
   m<deadline?'Connect the approach and order a ramp by month '+(deadline-1)+'. Keep $6,000 free.':'Last chance this month. The ramp must open by this close.'
 const rules=a.attempted||m>deadline||game.finished?'':'<div class="ledger">'+
  item(m<=deadline,'Start by month '+deadline,'Month '+m)+item(a.access,'Access road',a.access?'Built or planned':'Needed')+
  item(a.ramp,'Ramp by this close',a.due?'Opens M'+a.due:a.ramp?'Open':'Needed')+
  item(a.free>=600000,'$6,000 after bills',cashText(a.free))+
  item(a.actions>0,'One action',a.actions+' available')+'</div>'
 dialog('Goals & requirements','<h2>Neighborhood · Practice goal</h2><p>Meet both at '+(parkGame(game)&&!save.extended?'month 4. Continue to month 6 for a '+practiceTarget(game,true)+'-resident goal.':save.extended?'month 6.':'month 4 or month 6.')+'</p><div class="ledger">'+goal+'</div>'+
  '<h2>Challenge Northgate</h2><p>'+status+'</p>'+rules+
  '<p>Over three months, attract more of their residents than they attract of yours. Northgate keeps $6,000 on a loss or tie. A win leaves the fee held in this trial. Moves stand.</p>'+
  '<h2>Next promotion · Village</h2><p>Proposed targets from the earlier Ward prototype. Promotion is not awarded in this trial. Only finished, connected sites count here.</p>'+
  '<div class="ledger">'+item(a.sites>=7,'Developed sites',a.sites+' / 7')+item(a.residents>=36,'Residents',a.residents+' / 36')+
  item(a.coverage>=85,'Service coverage',a.coverage+'% / 85%')+item(a.cash>=100,'At least $1 cash',cashText(a.cash))+
  line('Satisfaction target 62','Untracked')+'</div><b>Plus one specialty</b><div class="ledger">'+
  item(a.delivered>=10,'Goods delivered',a.delivered+' / 10')+item(a.beside,'Park beside housing',a.beside?'Adjacent':'Share an edge')+
  item(a.visits>=20,'Outside visits · last 3 months',a.visits+' / 20')+'</div>','Done')
}

function marketText(){
 return queued('coop')?'Co-op planned':queued('guarantee')?'Vacant · Bid planned':marketStatus(game).status
}
function inspectMarket(){
 const a=marketStatus(game)
 if(!a.building)return notice('No market on this map.')
 const f=footprint(a.building),b=footage(a.building)
 const d=develop(game.opening.seats[0].neighborhood,[])
 const highlight='<rect x="'+(b.x+3)+'" y="'+(b.y+3)+'" width="'+(b.w-6)+'" height="'+(b.h-6)+'" rx="6" stroke="#007765" stroke-width="7" fill="none"/>'
 const tip=queued('coop')?'The planned co-op will reserve this storefront when you end the month.':
  !a.connected?'Connect any side to a street to open for business.':
  !a.available?'This storefront is already taken.':game.opening.turn<=bidMonth(game)?
  'The grocer can use this building. No construction needed. A bid improves your chances. The grocer chooses one town at the end of month '+bidMonth(game)+'.':'A co-op could use this storefront.'
 dialog('Market Hall · '+f.range,'<svg viewBox="-37 -37 640 640" style="display:block;width:100%;max-height:43vh">'+axes()+grid(d,[],marketText())+highlight+'</svg>'+
  line('Storefront · '+f.size,marketText())+line('Street access',a.connected?'Connected':'Missing')+'<p>'+tip+'</p>','Done')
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
 const selected=new Set(original?footprint(placedOrder(order,original).project).cells:[])
 const taken=new Set([...approachCells,...d.map.buildings.flatMap(b=>b.lots),...d.map.roads.flatMap(r=>roadCells(layout,r))])
 const pending=[...game.towns[0].work,...p.chosen.filter(o=>o.project).map(o=>({id:o.id,due:game.opening.turn+o.months-1}))]
 let proposal,cursor=null,erase=false
 dialog(firstStreet?'Connect the park':'Extend street','<div class="row"><b id="dimensions"></b><button id="clearCells">Clear</button></div>'+
  '<svg id="plot" tabindex="0" role="group" aria-label="Street grid. Arrow keys move, Space toggles a cell." viewBox="-37 -37 640 640">'+
  axes()+grid(d,pending,marketText())+'<g id="ghost"></g></svg>'+
  '<p>Tap or drag to add cells. Start on a selected cell to erase.</p><div id="fit" role="status"></div>'+
  '<div id="streetBill" aria-live="polite" aria-atomic="true"></div>',
  'Plan street',()=>{draft(game,proposal);save.orders=proposal;render()},'Cancel')
 $('modal').classList.add('placing')
 const plot=$('plot')
 function paint(blocked=false){
  const cells=[...selected].sort((a,b)=>a-b),n=cells.length,total=n*order.price
  const token='street@'+cells.join(',')
  proposal=original?save.orders.map(t=>t===original?token:t):[...others,token]
  let error='',access=[]
  if(n)try{access=draft(game,proposal).reserved.access}catch(e){error=e.message}
  const isolated=cells.filter(i=>!access.includes(i)).length
  $('dimensions').textContent=streetQuantity(n,order.price)
  const remaining=p.free-total
  $('streetBill').innerHTML=line('Street total',cashText(total))+
   '<div class="row"><span>Plan total '+cashText(p.cost+total)+'</span><span>'+(remaining<0?cashText(-remaining)+' short':cashText(remaining)+' free')+'</span></div>'
  $('clearCells').disabled=!n
  $('accept').disabled=!n||!!error
  $('accept').textContent=(original?'Update':'Plan')+' · '+cashText(total)
  $('ghost').innerHTML=cells.map(i=>{
    const x=i%12*50,y=Math.floor(i/12)*50
    return rect(x+2,y+2,46,46,error?'#ad3927':access.includes(i)?'#007762':'#ac650e',6)+circle(x+25,y+25,5,'white')
  }).join('')+(cursor===null?'':'<rect x="'+(cursor%12*50+3)+'" y="'+(Math.floor(cursor/12)*50+3)+'" width="44" height="44" stroke="'+(blocked?'#bf2c24':'#132e35')+'" stroke-width="5" fill="none"/>')
  $('fit').style.color=error||blocked?'#a42c20':isolated?'#975008':'#006556'
  $('fit').textContent=error||(blocked?'Occupied or reserved. Only open cells are added.':!n?(firstStreet?'Start on any outlined cell beside the park.':'Choose open cells anywhere on the grid.'):isolated?isolated+' isolated. Join amber cells to a connected street.':'All selected cells connect to the street network.')
 }
 function mark(i){
  if(!taken.has(i)){if(erase)selected.delete(i);else selected.add(i)}
 }
 $('clearCells').onclick=()=>{selected.clear();cursor=null;paint()}
 plot.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return
  const [x,y]=plotPoint(plot,e)
  if(x<0||x>11||y<0||y>11)return
  plot.setPointerCapture(e.pointerId)
  cursor=x+12*y;erase=selected.has(cursor);mark(cursor);paint(taken.has(cursor))
 }
 plot.onpointermove=e=>{
  if(!plot.hasPointerCapture(e.pointerId))return
  const [x,y]=plotPoint(plot,e)
  if(x<0||x>11||y<0||y>11||cursor===x+12*y)return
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
  cursor??=firstStreet?gate:layout.extension.from
  if(dir)cursor=neighbors(d.map,cursor).find(a=>a.direction===dir)?.to??cursor
  else{erase=selected.has(cursor);mark(cursor)}
  paint(taken.has(cursor))
 }
 paint();plot.focus({preventScroll:true})
}
