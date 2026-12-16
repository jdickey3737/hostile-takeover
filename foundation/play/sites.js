// Keep the preview separate from saved orders until the player confirms.
const queued=id=>save.orders.find(t=>orderKey(t)===id)
function placeSite(id){
 const order=options(game).find(o=>o.id===id),original=queued(id)
 const others=save.orders.filter(t=>t!==original)
 const p=draft(game,others),d=p.reserved
 const occupied=new Set([...approachCells,...d.map.buildings.flatMap(b=>b.lots),...d.map.roads.flatMap(r=>roadCells(layout,r))])
 const building=order.project.kind==='building'
 const template=footprint(order.project),base=template.cells[0]
 const w=template.cells.filter(i=>Math.floor(i/12)===Math.floor(base/12)).length,h=template.cells.length/w
 let cell=base,rotation=0,proposal
 function preview(at,r){
  const project=positionProject(order.project,at,r)
  const f=footprint(project),blocked=f.cells.filter(i=>occupied.has(i))
  const entry=building?project.entrance:at
  const connected=neighbors(d.map,entry).some(a=>d.access.includes(a.to))
  return {f,blocked,entry,connected}
 }
 // Prefer a site with access. An old save can still contain a bare catalog ID.
 if(original?.includes('@'))[cell,rotation]=original.split('@')[1].split(':').map(Number)
 else if(!original){
  let best=-1
  for(let r=0;r<(building?4:1);r++)for(let i=0;i<144;i++){
   if(i%12+(r%2?h:w)>12||Math.floor(i/12)+(r%2?w:h)>12)continue
   const a=preview(i,r)
   if(a.blocked.length)continue
   const score=(a.connected?4:0)+(i===base?2:0)+(r===0?1:0)
   if(score>best){cell=i;rotation=r;best=score}
  }
 }
 const pending=[...game.towns[0].work,...p.chosen.filter(o=>o.project).map(o=>({id:o.id,due:game.opening.turn+o.months-1}))]
 const markup='<div class="row"><b id="dimensions"></b>'+(building?'<button id="spin" title="Rotate clockwise (R)">↻ Rotate</button>':'')+'</div>'+
  '<svg id="plot" tabindex="0" role="group" aria-label="Placement grid. Move with arrow keys, rotate with R." viewBox="-37 -37 640 640">'+axes()+grid(d,pending,marketText())+'<g id="ghost"></g></svg>'+
  (building?'<p>Drag to move or tap to set the top-left corner. The dot marks the entrance.':'<p>Tap to place a street. Connect it to the entrance dot.')+'</p><div id="fit" role="status"></div>'
 dialog(order.name,markup,original?'Update plan':'Plan · '+cashText(order.price),()=>{
  draft(game,proposal);save.orders=proposal;render()
 },'Cancel')
 $('modal').classList.add('placing')
 const plot=$('plot')
 function update(x,y,r){
  rotation=r
  const width=r%2?h:w,height=r%2?w:h
  cell=Math.max(0,Math.min(12-width,x))+12*Math.max(0,Math.min(12-height,y))
  const {f,blocked,entry,connected}=preview(cell,r)
  const token=id+'@'+cell+':'+r
  proposal=original?save.orders.map(t=>t===original?token:t):[...others,token]
  let issue=''
  if(blocked.length)issue=blocked.some(i=>approachCells.includes(i))?'D9–D12 are reserved for the highway access road.':'Red cells are taken. Move to open land.'
  else try{draft(game,proposal)}catch(e){issue=e.message}
  $('accept').disabled=!!issue
  $('dimensions').textContent=f.size+' · '+f.range
  const tone=connected?'#006556':'#a35708'
  $('ghost').innerHTML=f.cells.map(i=>{
    const c=blocked.includes(i)?'#bc221b':tone
    return '<rect x="'+(i%12*50+2)+'" y="'+(Math.floor(i/12)*50+2)+'" width="46" height="46" rx="4" stroke="'+c+'" stroke-width="4" fill="'+c+'" fill-opacity=".52"/>'
  }).join('')+(building?circle(entry%12*50+25,Math.floor(entry/12)*50+25,15,'white')+circle(entry%12*50+25,Math.floor(entry/12)*50+25,9,tone):'')
  $('fit').style.color=issue?'#a42c20':tone
  $('fit').textContent=issue||(connected?'Connected to the street network.':building?'Idle until a street reaches the dot. Upkeep still applies.':'This street is isolated. Extend it to the network.')
 }
 function spin(){update(cell%12,Math.floor(cell/12),(rotation+1)%4)}
 if(building)$('spin').onclick=spin
 $('modal').onkeydown=e=>{
  const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(delta){e.preventDefault();update(cell%12+delta[0],Math.floor(cell/12)+delta[1],rotation)}
  else if(building&&e.key.toLowerCase()==='r'){e.preventDefault();spin()}
 }
 function point(e){
  const a=new DOMPoint(e.clientX,e.clientY).matrixTransform(plot.getScreenCTM().inverse())
  return [Math.floor(a.x/50),Math.floor(a.y/50)]
 }
 let dx=0,dy=0
 plot.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return
  const [x,y]=point(e)
  if(x<0||x>11||y<0||y>11)return
  plot.setPointerCapture(e.pointerId)
  const inside=preview(cell,rotation).f.cells.includes(x+y*12)
  dx=inside?x-cell%12:0;dy=inside?y-Math.floor(cell/12):0
  update(x-dx,y-dy,rotation)
 }
 plot.onpointermove=e=>{
  if(plot.hasPointerCapture(e.pointerId)){
   const [x,y]=point(e)
   update(x-dx,y-dy,rotation)
  }
 }
 update(cell%12,Math.floor(cell/12),rotation)
 plot.focus({preventScroll:true})
}

function pickLayout(first=false){
 let selected=save.start??0
 dialog('Choose your neighborhood','<p>Each starts with $9,000, 30 residents and nine homes.</p>'+
  starts.map((a,i)=>'<button class="choice" data-start="'+i+'"><svg viewBox="0 0 600 600" aria-hidden="true">'+grid(draft(startGame(42,i),[]).live,[])+'</svg><span>'+a.name+'<small>'+a.hint+'</small></span></button>').join('')+
  (first?'':'<p>Starting over replaces this town and its orders.</p>'),first?'Start planning':'Start new game',()=>{
   save={start:selected,seed:first?save.seed:Math.floor(Math.random()*999999),plays:[],orders:[],tax:9,extended:false}
   readError=false;group='All';view='town';turn=0;dusk=false;zoom=false;recover();render();window.scrollTo(0,0)
  },first?'Use default':'Keep town')
 function select(i){
  selected=i
  for(const btn of $('body').querySelectorAll('[data-start]')){
   btn.setAttribute('aria-pressed',String(+btn.dataset.start===selected))
   btn.onclick=()=>select(+btn.dataset.start)
  }
 }
 select(selected)
}

function showGoals(){
 const a=progress(game,save.orders),m=game.opening.turn
 const item=(met,title,value)=>line((met?'✓ ':'○ ')+title,value)
 const goal=item(a.residents>=36,'Residents',a.residents+' / 36')+
  item(a.net>0,'Monthly net above $0',a.net===undefined?'After month 1':cashText(a.net))
 const status=a.attempted?a.last:a.planned?'In your plan. Review the month to commit.':
   m>2||game.finished?'Window closed. Start by month 2.':a.ready?'Ready. Choose Rivals to issue the challenge.':
   m===1?(a.due===2?'Ramp planned. Keep $6,000 free for month 2.':'Order the access road and a ramp this month. Keep $6,000 free for month 2.'):'Last chance this month. The ramp must open by this close.'
 const rules=a.attempted||m>2||game.finished?'':'<div class="ledger">'+
  item(m<=2,'Start by month 2','Month '+m)+item(a.access,'Access road',a.access?'Built or planned':'Needed')+
  item(a.ramp,'Ramp by this close',a.due?'Opens M'+a.due:a.ramp?'Open':'Needed')+
  item(a.free>=600000,'$6,000 after bills',cashText(a.free))+
  item(a.actions>0,'One action',a.actions+' available')+'</div>'
 dialog('Goals & requirements','<h2>Neighborhood · Practice goal</h2><p>Meet both at the month 4 checkpoint or the optional month 6 finish.</p><div class="ledger">'+goal+'</div>'+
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
  !a.connected?'Connect the entrance to a street to open for business.':
  !a.available?'This storefront is already taken.':game.opening.turn===1?
  'The grocer can use this building. No construction needed. A bid improves your chances. The grocer chooses one town at month end.':'A co-op could use this storefront.'
 dialog('Market Hall · '+f.range,'<svg viewBox="-37 -37 640 640" style="display:block;width:100%;max-height:43vh">'+axes()+grid(d,[],marketText())+highlight+'</svg>'+
  line('Storefront · '+f.size,marketText())+line('Street access',a.connected?'Connected':'Missing')+'<p>'+tip+'</p>','Done')
}
