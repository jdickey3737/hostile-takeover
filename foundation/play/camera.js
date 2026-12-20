// Camera controls for the stage. The 3D town redraws through renderTown's camera;
// Grid, Activity and Region zoom by narrowing the SVG viewBox.
// Mouse: wheel zooms toward the pointer, drag pans, right-drag or Shift-drag rotates and tilts,
// double-click resets. Touch: pinch zooms, two fingers move and twist, one finger rotates
// (or pans once zoomed in).
// Keep the same map controls when comparing rules.
const freeCamera=true
const tilts=[.38,.635,.9],cameraStart={turn:0,tilt:.635,zoom:1,x:0,y:0}
const cam={...cameraStart},mapZoom={}
let townData=null,sharpTimer=0,townFrame=0
const clampTo=(n,a,b)=>Math.min(b,Math.max(a,n))
const touchScreen=()=>matchMedia('(pointer:coarse)').matches
function cameraMoved(){
 return view==='town'?Object.keys(cameraStart).some(k=>Math.abs(cam[k]-cameraStart[k])>.001):!!mapZoom[view]
}
function cameraButtons(){
 const zoomed=view==='town'?cam.zoom>1.01:!!mapZoom[view]
 $('zoom').textContent=zoomed?'Zoom out':'Zoom in'
 $('resetView').hidden=!freeCamera||!cameraMoved()
}
function cameraHint(){
 if(!freeCamera)return ''
 return touchScreen()?'Pinch to zoom · swipe to rotate · two fingers to move':'Scroll to zoom · drag to move · right-drag or Shift-drag to rotate and tilt · double-click to reset'
}
// Draw a quick low-resolution frame while the camera moves, then a full one once it settles.
// With the free camera the picture fills the whole stage at its shape and screen resolution.
function townShape(fast){
 const r=$('art').getBoundingClientRect()
 if(!freeCamera||r.width<50||r.height<50)return {size:fast?560:1250,aspect:.79}
 const scale=Math.min(window.devicePixelRatio||1,Math.sqrt(1.4e6/(r.width*r.height)))*(fast?.45:1)
 return {size:Math.round(r.width*scale),aspect:r.height/r.width,room:stageRoom(r)}
}
// The view and camera bars sit over the picture. Frame the whole town in the space between them.
function stageRoom(r){
 const nav=$('stage').querySelector('nav').getBoundingClientRect(),tools=$('tools').getBoundingClientRect()
 const bar=Math.max(nav.bottom-r.top,tools.height?r.bottom-tools.top:0,0)
 return clampTo((r.height-2*bar-8)/r.height,.45,1)
}
function paintTown(fast){
 if(!townData)return
 const f=townShape(fast),k=JSON.stringify([townData,cam,dusk,f])
 if(cache===k)return
 const c=$('scene'),{pixels,W,H}=renderTown(townData,f.size,cam.turn,dusk,{...cam,aspect:f.aspect,room:f.room})
 c.width=W;c.height=H;c.getContext('2d').putImageData(new ImageData(pixels,W,H),0,0)
 cache=k
}
function moveCamera(){
 cam.turn=((cam.turn%4)+4)%4
 cam.tilt=clampTo(cam.tilt,.25,.97)
 cam.zoom=clampTo(cam.zoom,1,4)
 const reach=6*(1-1/cam.zoom)+1
 cam.x=clampTo(cam.x,-reach,reach);cam.y=clampTo(cam.y,-reach,reach)
 if(cam.zoom===1&&Math.hypot(cam.x,cam.y)<.05)cam.x=cam.y=0
 $('scene').style.touchAction=cam.zoom>1.01?'none':'pan-y'
 cameraButtons()
 cancelAnimationFrame(townFrame);townFrame=requestAnimationFrame(()=>paintTown(true))
 clearTimeout(sharpTimer);sharpTimer=setTimeout(()=>paintTown(false),180)
}
// The ground point under the pointer. The canvas fills its box, so measure in a 1000-wide frame.
function groundAt(x,y){
 const r=$('scene').getBoundingClientRect(),k=1000/Math.max(1,r.width)
 return townGround(1000,cam.turn,{...cam,rows:mapRows(),aspect:r.height/Math.max(1,r.width),room:stageRoom(r)},(x-r.left)*k,(y-r.top)*k)
}
function zoomTown(x,y,factor){
 const before=groundAt(x,y)
 cam.zoom=clampTo(cam.zoom*factor,1,4)
 const after=groundAt(x,y)
 cam.x+=before[0]-after[0];cam.y+=before[1]-after[1]
 moveCamera()
}
function panTown(x0,y0,x1,y1){
 const a=groundAt(x0,y0),b=groundAt(x1,y1)
 cam.x+=a[0]-b[0];cam.y+=a[1]-b[1]
}
function orbitTown(dx,dy){
 const r=$('scene').getBoundingClientRect()
 cam.turn-=dx/Math.max(200,r.width)*2.5
 cam.tilt+=dy/Math.max(200,r.height)*1.2
}

// The 2D views keep their own zoomed viewBox until reset.
const mapBase=()=>view==='grid'?[-37,-37,640,40+50*mapRows()]:[0,0,600,view==='rivals'?600:50*mapRows()]
// With the free camera the SVG fills the stage, so the viewBox takes the stage's shape
// and frames the zoomed map between the view and camera bars.
function mapSize(z){
 const b=mapBase(),cw=b[2]/z,ch=b[3]/z
 if(!freeCamera)return [cw,ch,cw,ch]
 const r=$('stage').getBoundingClientRect()
 if(r.width<50||r.height<50)return [cw,ch,cw,ch]
 const aspect=r.height/r.width,h=Math.max(ch/stageRoom(r),cw*aspect)
 return [h/aspect,h,cw,ch]
}
function mapView(){
 const b=mapBase()
 return mapZoom[view]||{x:b[0]+b[2]/2,y:b[1]+b[3]/2,z:1}
}
function mapBox(){
 const {x,y,z}=mapView(),[w,h]=mapSize(z)
 return [x-w/2,y-h/2,w,h]
}
function setMapView(x,y,z){
 const b=mapBase()
 z=clampTo(z,1,5)
 const [,,cw,ch]=mapSize(z)
 x=clampTo(x,b[0]+cw/2,b[0]+b[2]-cw/2);y=clampTo(y,b[1]+ch/2,b[1]+b[3]-ch/2)
 mapZoom[view]=z>1.01?{x,y,z}:null
 $('map').setAttribute('viewBox',mapBox().join(' '))
 $('map').style.touchAction=mapZoom[view]?'none':'pan-y'
 cameraButtons()
}
function mapPoint(x,y){
 const m=$('map').getScreenCTM()
 return m?new DOMPoint(x,y).matrixTransform(m.inverse()):new DOMPoint(0,0)
}
// Keep the map point under the pointer in place while the zoom changes.
function zoomMap(x,y,factor){
 const [bx,by,bw,bh]=mapBox(),p=mapPoint(x,y),z=clampTo(mapView().z*factor,1,5)
 const fx=(p.x-bx)/bw,fy=(p.y-by)/bh,[w,h]=mapSize(z)
 setMapView(p.x-fx*w+w/2,p.y-fy*h+h/2,z)
}
function panMap(x0,y0,x1,y1){
 const v=mapZoom[view]
 if(!v)return
 const a=mapPoint(x0,y0),b=mapPoint(x1,y1)
 setMapView(v.x+a.x-b.x,v.y+a.y-b.y,v.z)
}

// Shared pointer handling: one pointer drags, two pointers pinch, twist and move.
function stageGestures(el,town){
 const points=new Map()
 let mode='',workshopTap=null
 const pair=()=>{const [a,b]=[...points.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y),a:Math.atan2(b.y-a.y,b.x-a.x)}}
 el.addEventListener('contextmenu',e=>e.preventDefault())
 el.addEventListener('dblclick',e=>{e.preventDefault();resetCamera()})
 el.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button>2)return
  let site=e.target.dataset.propertySite
  if(town&&newDeals(game)&&!game.finished&&!pause()){
   const [x,y]=groundAt(e.clientX,e.clientY),col=Math.floor(x+6),row=Math.floor(y+6)
   if(col>=0&&col<12)site=townData?.buildings.find(b=>b.lots.includes(row*12+col)&&(b.id==='market'&&!game.towns[0].tenant&&!game.towns[0].depot||b.id==='workshop'&&!game.towns[0].firm))?.id
  }
  workshopTap=site&&!points.size&&e.button===0?{site,x:e.clientX,y:e.clientY}:null
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  el.setPointerCapture(e.pointerId)
  if(points.size===1){
   const orbit=e.button===2||e.button===1||e.shiftKey||e.altKey
   mode=!town?'pan':e.pointerType==='touch'?(cam.zoom>1.01?'pan':'orbit'):orbit?'orbit':'pan'
  }else mode='pinch'
  el.classList.add('dragging')
  if(e.pointerType==='mouse')e.preventDefault()
 })
 el.addEventListener('pointermove',e=>{
  const last=points.get(e.pointerId)
  if(!last)return
  const before=points.size===2?pair():null
  const x0=last.x,y0=last.y
  last.x=e.clientX;last.y=e.clientY
  if(mode==='pinch'&&before){
   const now=pair()
   if(town){
    zoomTown(now.x,now.y,now.d/Math.max(1,before.d))
    panTown(before.x,before.y,now.x,now.y)
    cam.turn-=(now.a-before.a)/(Math.PI/2)
    moveCamera()
   }else{zoomMap(now.x,now.y,now.d/Math.max(1,before.d));panMap(before.x,before.y,now.x,now.y)}
  }else if(mode==='orbit'){orbitTown(e.clientX-x0,e.clientY-y0);moveCamera()}
  else if(mode==='pan'){town?(panTown(x0,y0,e.clientX,e.clientY),moveCamera()):panMap(x0,y0,e.clientX,e.clientY)}
 })
 const end=e=>{
  if(workshopTap&&e.type==='pointerup'&&Math.hypot(e.clientX-workshopTap.x,e.clientY-workshopTap.y)<6)
    openProperty(workshopTap.site)
  workshopTap=null
  points.delete(e.pointerId)
  if(points.size===1){mode=town&&cam.zoom<=1.01?'orbit':'pan'}
  if(!points.size){mode='';el.classList.remove('dragging')}
 }
 el.addEventListener('pointerup',end)
 el.addEventListener('pointercancel',end)
}
function resetCamera(){
 if(view==='town'){Object.assign(cam,cameraStart);moveCamera()}
 else setMapView(0,0,1)
}
// Called by ui.js once the page helpers exist.
function wireCamera(){
 $('tilt').hidden=!freeCamera
 if(freeCamera){stageGestures($('scene'),true);stageGestures($('map'),false)}
 if(freeCamera)addEventListener('resize',()=>{view==='town'?moveCamera():$('map').setAttribute('viewBox',mapBox().join(' '))})
 // The wheel works anywhere over the stage, not only over the picture itself.
 if(freeCamera)$('stage').addEventListener('wheel',e=>{
  if(e.target.closest('nav,.controls'))return
  e.preventDefault()
  const lines=e.deltaMode===1?33:e.deltaMode===2?400:1
  const factor=Math.exp(-clampTo(e.deltaY*lines,-120,120)*(e.ctrlKey?.01:.0015))
  view==='town'?zoomTown(e.clientX,e.clientY,factor):zoomMap(e.clientX,e.clientY,factor)
 },{passive:false})
 $('rotate').onclick=()=>{cam.turn=Math.round(cam.turn)+1;moveCamera()}
 $('tilt').onclick=()=>{
  const next=tilts.find(t=>t>cam.tilt+.02)
  cam.tilt=next??tilts[0];moveCamera()
 }
 $('zoom').onclick=()=>{
  if(view==='town'){
   if(cam.zoom>1.01){cam.zoom=1;cam.x=cam.y=0}else cam.zoom=freeCamera?1.8:1.4
   moveCamera()
  }else{
   const v=mapView()
   mapZoom[view]?setMapView(0,0,1):setMapView(v.x,v.y,2)
  }
 }
 $('resetView').onclick=resetCamera
}
