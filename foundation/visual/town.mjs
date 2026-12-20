// A small orthographic triangle renderer. Two depth passes keep the scene
// independent of drawing order and let the sun cast shadows across parcels.
// The scene and its sun shadows depend only on the town, so a camera move
// reuses them and only redraws the view. camera: {tilt,zoom,x,y}; turn may be fractional.
let townScene={key:''}
export function renderTown(view,size=1280,turn=0,dusk=false,camera={}) {
 const key=JSON.stringify(view)+dusk
 if(townScene.key!==key)townScene={key,...townGeometry(view,dusk)}
 return townView(townScene,size,turn,dusk,{...camera,rows:view.height})
}
const townSunSize=1152
const townSun=p=>[(.8*p[0]+.6*p[1])*61+576,(-.48*p[0]+.64*p[1]-.6*p[2])*61+576,
  -.36*p[0]+.48*p[1]+.8*p[2]]
function townFill(a,b,c,Z,w,h,colors,lights,col,light){
 const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.max(a[0],b[0],c[0]))
 const y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),y1=Math.min(h-1,Math.max(a[1],b[1],c[1]))
 const bx=b[0]-a[0],by=b[1]-a[1],cx=c[0]-a[0],cy=c[1]-a[1],det=bx*cy-by*cx
 if(Math.abs(det)<1e-6)return
 for(let y=y0;y<=y1;y++){
  for(let x=x0,i=y*w+x;x<=x1;x++,i++){
   const u=((x-a[0])*cy-(y-a[1])*cx)/det,v=((y-a[1])*bx-(x-a[0])*by)/det
   if(u<-.00001||v<-.00001||u+v>1.00001)continue
   const z=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2])
   if(z<=Z[i])continue
   Z[i]=z
   if(col){colors[i]=col;lights[i]=light}
  }
 }
}
// Camera scale and centre shared by the renderer and the pointer controls.
// camera.aspect (height/width) lets the picture match the space it fills;
// camera.room is the share of that height left clear of overlaid controls.
function townCamera(size,turn=0,camera={}){
 const W=size,H=Math.round(size*(camera.aspect||.79)),angle=.68+turn*Math.PI/2
 const sv=Math.min(.97,Math.max(.2,camera.tilt??.635)),cv=Math.sqrt(1-sv*sv)
 const S=(camera.rows>12?.90:1)*Math.min(W,H*(camera.room||1)/.79)/17.8*Math.min(1,13.4/(16.97*sv+2*cv))*(camera.zoom||1)
 return {W,H,S,ct:Math.cos(angle),st:Math.sin(angle),sv,cv,tx:camera.x||0,ty:camera.y||0}
}
// The ground point under a canvas pixel, in the renderer's centred coordinates.
function townGround(size,turn,camera,x,y){
 const {W,H,S,ct,st,sv,tx,ty}=townCamera(size,turn,camera)
 const u=(x-W/2)/S,d=(y-H*.49)/S/sv
 return [ct*u+st*d+tx,-st*u+ct*d+ty]
}
function townGeometry(view,dusk){
 const rows=view.height??12
 const triangles=[]
 const cos=Math.cos,sin=Math.sin,pi=Math.PI
 let seed=43
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 const point=(x,y,z)=>[x-6,y-6,z]
 function face(c,...p) {
  for(let i=2;i<p.length;i++)triangles.push([p[0],p[i-1],p[i],c])
 }
 function box(x,y,z,w,d,h,c) {
  let a=point(x,y,z),b=point(x+w,y,z),e=point(x+w,y+d,z),f=point(x,y+d,z)
  let A=point(x,y,z+h),B=point(x+w,y,z+h),E=point(x+w,y+d,z+h),F=point(x,y+d,z+h)
  face(c,A,B,E,F)
  if(!h)return
  face(c,a,b,B,A); face(c,b,e,E,B); face(c,e,f,F,E); face(c,f,a,A,F)
 }
 function ring(x,y,z,r,R,h,c,n=8,scale=1){
  for(let i=0;i<n;i++){
   let a=2*pi*i/n,b=2*pi*(i+1)/n
   const p=(a,r,z)=>point(x+r*cos(a),y+r*sin(a)*scale,z)
   face(c,p(a,r,z),p(b,r,z),p(b,R,z+h),p(a,R,z+h))
   if(R)face(c,p(a,R,z+h),p(b,R,z+h),point(x,y,z+h))
  }
 }
 const pale=0xf1e9da, ink=0x27363e, tile=0xb96945, brass=0xd19a60
 const glass=dusk?0xffcd85:0x436475, lamp=0xffde9f
 const stone=0xbdbcb2,oak=0xae7850, steel=0x39454a
 function tree(x,y,r,type=0){
  const h=r*(1.65+rnd()*.7),c=[0x49744b,0x78944e,0x2c5849,0x68833e,0xb79d52,0x9b613a][type]
  box(x-.031,y-.031,.02,.062,.062,h,0x665648)
  if(type===2){
   for(let j=0;j<5;j++) ring(x,y,h*.21+j*r*.48,r*(.68-j*.095),r*.07,r*1.5,j%2?0x365d49:0x2d5745,9)
  }else{
   for(let j=0;j<13;j++){
    const a=j*2.4,off=r*(j<7?.62:j<12?.35:.06)
    const X=x+off*cos(a),Y=y+off*sin(a),z=h+r*(j<7?rnd()*.35-.46:j<12?.16:.57)
    const R=r*(.36+rnd()*.23)
    ring(X,Y,z-R*.74,R*.48,R,R*.72,c,7)
    ring(X,Y,z-R*.02,R,R*.67,R*.7,c,7)
    ring(X,Y,z+R*.68,R*.67,.01,R*.3,c,7)
   }
  }
 }
 function shrub(x,y,r=.15){ring(x,y,.055,r,r*.75,r,0x587542,9)}
 function car(x,y,c,vertical=false,z=.063){
  const part=(a,b,w,d,h,t,color)=>vertical?box(x+b,y+a,z+h,d,w,t,color):box(x+a,y+b,z+h,w,d,t,color)
  for(const a of [-.15,.09])part(a,-.111,.07,.222,0,.072,0x263246)
  part(-.21,-.103,.42,.206,.04,.094,c)
  part(-.12,-.096,.222,.192,.134,.073,ink)
  part(-.105,-.101,.182,.202,.207,.018,c)
  for(const b of [-.084,.044])part(.201,b,.012,.04,.087,.025,lamp)
 }
 function person(x,y,c){
  box(x-.034,y-.035,.065,.068,.07,.088,ink)
  box(x-.046,y-.044,.15,.092,.088,.095,c)
  box(x-.04,y-.04,.245,.08,.08,.076,0xeab78e)
  box(x-.044,y-.044,.301,.088,.088,.035,0x49322b)
 }
 // Soil, grass edge, individual blades and small meadow flowers.
 box(.075,.075,-.66,11.85,rows-.15,.19,0x27373a)
 box(0,0,-.48,12,rows,.42,0x485755)
 box(0,0,-.12,12,rows,.14,0x809563)
 const taken=new Set(view.buildings.flatMap(b=>b.lots)), streets=new Set()
 for(const r of view.roads){
  for(let i=r.from;i<=r.to;i+=r.axis==='vertical'?12:1){
   taken.add(i)
   if(r.from===10&&r.to===34){if(r.type==='freeway')taken.add(i+1)}
   else streets.add(i)
  }
 }
 for(const i of view.reserved??[]){
  const x=i%12,y=Math.floor(i/12)
  taken.add(i)
  box(x,y,.021,1,1,.01,0x435766)
  box(x+.46,y+.14,.034,.08,.72,.012,0xe6d397)
 }
 for(let i=0;i<12*rows;i++){
  if(taken.has(i))continue
  const x=i%12,y=Math.floor(i/12)
  box(x,y,.021,1,1,0,[0x96a872,0x91a471,0x99ab77][i%3])
  for(let j=0;j<14;j++)box(x+rnd()*.92,y+rnd()*.94,.023,.048,.034,0,j<2?0xc1bc84:0x879562)
  if(i%12===3&&y>=8)continue
  if(rnd()<.71){
   tree(x+.48,y+.5,.27+rnd()*.23,Math.floor(rnd()*4))
   if(rnd()<.6)tree(x+.2,y+.84,.17+rnd()*.1,rnd()<.45?4:2)
  }
 }
 for(const i of streets){
  const x=i%12,y=Math.floor(i/12)
  box(x,y,.02,1,1,.028,0xd5cdb7)
  box(x+.115,y+.115,.05,.77,.77,0,0x52575b)
  for(const d of [-1,1]){
   if(x+d>=0&&x+d<12&&streets.has(i+d)){
    box(x+(d<0?0:.85),y+.115,.05,.15,.77,0,0x52575b)
    box(x+(d<0?0:.8),y+.49,.053,.2,.021,0,0xf5ebcb)
   }
   if(streets.has(i+d*12)||view.regionalAccess&&i===135&&d===1){
    box(x+.115,y+(d<0?0:.85),.05,.77,.15,0,0x52575b)
    box(x+.49,y+(d<0?0:.8),.053,.021,.2,0,0xf5ebcb)
   }
  }
 }
 if(!view.allowEmptyRoads){
 for(let j=0;j<6;j++){
  box(3.18+j*.11,6.98,.055,.062,.22,0,pale)
  box(5.01,6.2+j*.11,.055,.22,.062,0,pale)
 }
 car(3.32,5.25,brass,true);car(6.4,6.67,0xdf5431)
 }
 if(view.regionalAccess){car(3.68,10.1,0x33a9b1,true);car(3.32,8.8,pale,true)}
 for(const r of view.roads.filter(r=>r.from===10&&r.to===34)){
  for(let j=0;j<(r.type==='freeway'?2:1);j++){
   box(10+j,0,.02,1,3,.06,0x35495b)
   for(let k=0;k<10;k++)box(10.49+j,k*.3,.082,.03,.18,0,pale)
   car(10.26+j,1.35+j,brass,true,.09);car(10.74+j,.48+j*.6,pale,true,.09)
  }
  if(r.type==='freeway')box(10.96,0,.08,.08,3,.08,0xccc6b5)
 }
 // Curtain walls with inset glass, mullions, horizontal sun shades and spandrels.
 function facade(x,y,z,w,d,h,n,trim=steel){
  box(x,y,z,w,d,h,glass)
  for(let i=0;i<=n;i++) {
   for(const b of [y-.026,y+d])box(x+w*i/n-.013,b,z,.026,.026,h,trim)
  }
  for(let i=0;i<=Math.ceil(d/.32);i++){
   for(const a of [x-.024,x+w])box(a,y+d*i/Math.ceil(d/.32)-.012,z,.024,.024,h,trim)
  }
  box(x-.03,y-.03,z+h*.73,w+.06,d+.06,.023,trim)
 }
 function terrace(x,y,z,w,d,c=pale){
  box(x,y,z,w,d,.085,c)
  box(x+.04,y+.04,z+.086,w-.08,d-.08,.012,0x969d97)
 }
 function panels(x,y,z,n,m){
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    box(x+.32*i,y+.45*j,z,.305,.431,.04,0x596c75)
    box(x+.013+.32*i,y+.01+.45*j,z+.041,.28,.402,.01,0x253d50)
  }
 }
 function house(x,y,k,duplex,style){
  const wall=[0xe3dfd3,0xc5b7a2,0xf1eae0,0xb8b9b4][k%4]
  const z=duplex?1.21:style===2?1.27:.83+(k%3)*.045
  const side=k%2?1:-1
  box(x-.435,y-.78,.04,.87,1.54,.06,stone)
  facade(x-.36,y-.64,.1,.72,1.18,.34,4)
  box(x-.38,y+.5,.1,.25,.09,.34,oak)
  box(x-.41,y-.69,.44,.82,1.37,.055,pale)
  if(style===0){
   // Single-storey cottage with a planted roof and shaded porch.
   terrace(x-.36,y-.66,.495,.72,1.22,oak)
   box(x-.29,y-.57,.595,.58,.97,.032,0x779756)
   box(x-.35,y+.50,.424,.7,.31,.065,steel)
   box(x-.1,y+.6,.055,.2,.88,.018,stone)
   return
  }
  if(duplex||style===2){
   facade(x-.36,y-.64,.495,.72,1.12,.34,4)
   box(x-.41,y-.69,.835,.82,1.37,.05,wall)
  }
  const bottom=duplex||style===2?.885:.495
  facade(x-.346,y-.61,bottom,.692,1.02,z-bottom,4)
  box(x+side*.27-.13,y-.68,bottom,.26,1.17,z-bottom,wall)
  for(let i=0;i<6;i++)box(x+side*.27-.127+i*.045,y+.49,bottom,.023,.032,z-bottom,oak)
  terrace(x-.414,y-.7,z,.828,1.24,wall)
  box(x-.415,y-.7,z+.1,.83,.09,.11,steel)
  if(k%2)panels(x-.29,y-.42,z+.1,2,1)
  else {
   box(x-.32,y-.49,z+.1,.26,.5,.074,steel)
   box(x-.29,y-.45,z+.175,.2,.42,.01,0x84a4ae)
  }
  box(x-.4,y+.59,bottom,.8,.025,.129,glass)
  box(x-.4,y+.59,bottom+.13,.8,.025,.019,steel)
  box(x-.082,y+.59,.054,.21,.9,.015,stone)
  box(x+.18,y+.61,.05,.21,.66,.16,0x59713e)
  for(let i=0;i<3;i++)box(x-.37,y+.84+i*.16,.05,.22,.135,.024,stone)
 }
 function houses(x,y,w,duplex,rot,k,building){
  // Model each home locally, then orient the block toward its street.
  const first=triangles.length
  box(x,y,.021,w,3,.012,0x8da365)
  for(let j=0;j<w;j++){
   house(x+j+.5,y+1.44,j+k,duplex,duplex?null:j)
   if(j%2===0)tree(x+j+.22,y+.31,.25,j===0?4:0)
   box(x+j+.04,y+.02,.04,.92,.07,.2,0x475d39)
   box(x+j+.02,y+2,.04,.045,.83,.14,pale)
  }
  box(x+.02,y+2.8,.046,w-.04,.18,.02,0xe9ddbf)
  orient(first,x,y,w,3,rot,x,y,building)
 }
 function orient(first,x,y,w,h,rot,tx=x,ty=y,building=null){
  const width=building?Math.max(...building.lots.map(i=>i%12))-tx+1:(rot%2?h:w)
  const sx=width/(rot%2?h:w),sy=building?building.lots.length/width/(rot%2?w:h):1
  if(!rot&&tx===x&&ty===y&&sx===1&&sy===1)return
  const points=new Set()
  for(let j=first;j<triangles.length;j++)for(const p of triangles[j].slice(0,3))points.add(p)
  for(const p of points){
   const u=p[0]+6-x,v=p[1]+6-y
   p[0]=tx-6+sx*(!rot?u:rot===1?h-v:rot===2?w-u:v)
   p[1]=ty-6+sy*(!rot?v:rot===1?u:rot===2?h-v:w-u)
  }
 }
 for(const b of view.buildings){
  const x=b.lots[0]%12,y=Math.floor(b.lots[0]/12)
  if(view.siteIds?.includes(b.id)){
   const w=Math.max(...b.lots.map(i=>i%12))-x+1,d=b.lots.length/w
   box(x,y,.025,w,d,.035,0xb48952)
   box(x+.18,y+.18,.065,w-.36,d-.36,.13,0xaaa59a)
   for(const a of [.22,w-.29])for(const b of [.22,d-.29]){
    box(x+a,y+b,.2,.07,.07,.55,0xea9d31)
    box(x+a,y+b,.75,.07,.07,.08,pale)
   }
   for(let j=0;j<4;j++)box(x+.48,y+.5+j*.2,.2,.9,.15,.13,brass)
   continue
  }
  if(b.type==='tower'){
   box(x,y,.03,3,3,.045,stone)
   facade(x+.14,y+.18,.08,2.72,2.26,.68,10,steel)
   for(let j=0;j<8;j++){
    const z=.79+j*.51
    facade(x+.37,y+.32,z,2.26,1.92,.47,9,j%3===0?steel:pale)
    terrace(x+.30,y+.24,z+.46,2.40,2.1)
   }
   box(x+.7,y+.65,4.89,.72,.65,.25,steel)
   box(x+1.28,y+2.34,.5,.68,.42,.12,brass)
   tree(x+.42,y+2.68,.2,1)
   tree(x+2.58,y+2.68,.22,1)
   continue
  }
  if(['bakery','deli','clinic','flats'].includes(b.type)){
   const first=triangles.length,clinic=b.type==='clinic',flats=b.type==='flats',depth=flats?3:2
   const floors=flats?4:b.improved?2:1
   const color=clinic?0x4793a1:b.type==='deli'?0x627b48:0xc16840
   box(x,y,.022,2,depth,.024,stone)
   for(let j=0;j<floors;j++){
    facade(x+.15,y+.14,.05+j*.61,1.7,depth-.62,.55,6,j%2?oak:steel)
    terrace(x+.1,y+.09,.6+j*.61,1.8,depth-.52)
   }
   box(x+.13,y+depth-.51,.46,1.74,.3,.09,color)
   if(clinic){
    box(x+.92,y+depth-.24,.38,.16,.04,.44,pale)
    box(x+.78,y+depth-.24,.52,.44,.04,.16,pale)
   }else if(!flats)for(let j=0;j<5;j++)box(x+.18+j*.34,y+depth-.51,.55,.15,.3,.02,pale)
   tree(x+.19,y+depth-.16,.18,1)
   orient(first,x,y,2,depth,b.rotation??0,x,y,b)
   continue
  }
  if(b.id==='workshop'){
   const first=triangles.length,studio=view.firm==='studio'
   box(x,y,.022,3,2,.022,0xa4aa9e)
   facade(x+.16,y+.14,.045,2.68,1.22,.64,10,studio?steel:oak)
   terrace(x+.10,y+.08,.69,2.8,1.34)
   if(studio){
    facade(x+.54,y+.18,.79,2.16,.93,.51,8)
    terrace(x+.49,y+.13,1.30,2.26,1.03)
    panels(x+.62,y+.21,1.41,5,1)
   }else{
    panels(x+.25,y+.23,.81,6,2)
    for(let i=0;i<3;i++)box(x+.32+i*.85,y+1.37,.05,.62,.04,.46,view.firm?brass:steel)
   }
   box(x+.15,y+1.39,.53,2.7,.22,.04,ink)
   tree(x+.22,y+1.75,.19,1)
   if(view.firm)car(x+2.35,y+1.78,brass,false)
   orient(first,x,y,3,2,b.rotation??0,x,y,b)
   continue
  }
  if(b.homes===1&&['cottage','twostory','threestory'].includes(b.type)){
   const first=triangles.length,w=b.type==='threestory'?2:1,h=b.type==='cottage'?2:3
   box(x,y,.021,w,h,.012,0x8da365)
   if(h===2){
    facade(x+.14,y+.16,.04,.72,1.16,.36,4)
    terrace(x+.09,y+.10,.40,.82,1.32,oak)
    box(x+.16,y+.18,.50,.68,1.1,.035,0x779756)
    box(x+.41,y+1.32,.046,.18,.68,.018,stone)
    box(x+.10,y+1.25,.36,.8,.28,.055,steel)
    tree(x+.19,y+1.72,.17,0)
   }else{
    house(x+.5,y+1.44,1,false,w)
    if(w===2){
     tree(x+1.55,y+.57,.34,0)
     box(x+1.06,y+1.1,.042,.86,1.82,.02,stone)
     car(x+1.48,y+2.32,brass,true)
    }
   }
   orient(first,x,y,w,h,b.rotation??0,x,y,b)
   continue
  }
  if(b.type==='homes'||b.type==='duplex')houses(x,y,b.type==='homes'?3:4,b.type==='duplex',b.rotation??(x===0?3:y===7?2:0),y,b)
 }
 const built=id=>view.buildings.find(b=>b.id===id&&!view.siteIds?.includes(id))
 function relocate(b,first,x,y,w,h){
  orient(first,x,y,w,h,b.rotation??0,b.lots[0]%12,Math.floor(b.lots[0]/12),b)
 }
 const market=built('market'),services=built('services')
 if(market){
 const first=triangles.length
 // Market hall. A steel canopy wraps a glazed concourse and timber food stalls.
 box(0,0,.022,4,4,.035,0xb7b7ab)
 for(let i=0;i<8;i++)for(let j=0;j<8;j++)
   box(i*.5,j*.5,.058,.491,.491,.009,0xd0cfc3)
 facade(.25,.25,.07,3.16,2.22,.78,13)
 for(let i=0;i<13;i++)box(.26+i*.255,2.5,.074,.083,.32,.83,oak)
 box(.12,.12,.85,3.62,2.75,.12,steel)
 for(let i=0;i<4;i++){
  const x=.18+i*.88
  box(x,.22,.98,.818,2.05,.13,0x98a09f)
  face(0x536573,point(x,.22,1.11),point(x+.7,.22,1.4),point(x+.7,2.27,1.4),point(x,2.27,1.11))
  box(x+.69,.22,1.11,.084,2.05,.3,glass)
  for(let j=0;j<6;j++)box(x+.68,.22+j*.38,1.1,.11,.026,.32,steel)
  for(const b of [.22,2.27])face(steel,point(x,b,1.11),point(x+.71,b,1.4),point(x+.71,b,1.11))
 }
 if(view.tenant!==''){
 for(let i=0;i<4;i++){
  box(.29+i*.77,2.57,.075,.61,.29,.2,oak)
  box(.27+i*.77,2.55,.275,.65,.33,.04,stone)
  for(let j=0;j<5;j++)box(.31+i*.77+j*.118,2.6,.32,.1,.14,.06,[0xd57343,0xe1b35a,0x8d9e42,0x9a4e35][i])
 }
 for(let i=0;i<3;i++){
  const x=.43+i*.8
  box(x-.21,3.3,.08,.42,.34,.17,oak)
  box(x-.024,3.43,.25,.048,.048,.36,steel)
  ring(x,3.45,.61,.365,0,.095,pale,8)
 }
 person(2.44,3.27,tile);person(2.78,3.48,ink);person(3.31,2.96,brass)
 }
 tree(3.65,.56,.32,2);tree(3.62,1.7,.33,0)
 relocate(market,first,0,0,4,4)
 }
 if(built('hall')){
 // Town hall. Offset office floors over a recessed glass lobby and courtyard.
 box(4,0,.022,4,3,.04,stone)
 for(let j=0;j<4;j++)box(4.24+j*.08,2.82-j*.15,.054,2.83-j*.16,.16,.044+j*.05,pale)
 facade(4.61,.37,.069,2.83,1.82,.59,11)
 for(const x of [4.48,4.86,6.96,7.36])box(x,2.18,.068,.09,.12,.6,stone)
 for(let j=0;j<2;j++){
  const z=.66+j*.58
  box(4.26,.16,z,3.45,2.29,.09,pale)
  facade(4.4,.3,z+.09,3.1,1.91,.49,12)
  for(let k=0;k<17;k++)box(4.44+k*.18,2.22,z+.09,.043,.155,.49,oak)
  for(let k=0;k<10;k++)box(7.52,.35+k*.19,z+.09,.12,.035,.49,oak)
 }
 terrace(4.26,.16,1.82,3.45,2.29)
 facade(4.53,.29,1.92,1.84,1.4,.55,7)
 terrace(4.42,.21,2.47,2.05,1.66)
 panels(4.63,.34,2.57,5,3)
 box(6.53,.42,1.92,.92,1.72,.055,0x748451)
 for(let i=0;i<4;i++)ring(7.16,.61+i*.41,1.98,.15,.128,.2,0x55734c)
 for(const x of [4.23,7.68])tree(x,2.47,.31,0)
 box(7.11,2.5,.072,.4,.4,.08,0x658c98)
 }
 if(services){
 const first=triangles.length
 // Community services, sheltered entry, green roof and narrow courtyard.
 box(7,7,.025,3,3,.035,0xc7c7bf)
 facade(7.33,7.53,.068,2.19,1.86,.46,8)
 box(7.21,7.4,.528,2.44,2.21,.084,0xf2f1e8)
 facade(7.39,7.56,.612,2.04,1.69,.48,8)
 box(7.24,7.5,.067,.42,1.95,1.025,0xe9e3d6)
 terrace(7.19,7.41,1.092,2.49,2.2)
 box(7.26,7.49,1.194,2.34,2.04,.034,0x809563)
 box(7.6,7.66,1.23,1.66,.92,.38,0xc2c4b8)
 panels(7.68,7.71,1.612,4,1)
 for(let i=0;i<9;i++)box(8.99+i*.071,9.27,.6,.036,.17,.492,oak)
 box(7.65,9.59,.54,1.07,.32,.061,0x417571)
 car(7.66,7.19,pale);car(8.35,7.19,steel);tree(9.66,7.35,.28,0)
 for(let j=0;j<5;j++)shrub(7.16,7.78+j*.41)
 relocate(services,first,7,7,3,3)
 }
 if(view.allowEmptyRoads){
  const first=triangles.length
  // The founding green has a western entrance, shaded promenade and fountain.
  box(4,4,.025,3,3,.035,0x6e995c)
  box(4,6.35,.063,1.64,.3,.015,0xecd6ad)
  box(5.35,4.38,.063,.3,2.26,.015,0xecd6ad)
  box(4.37,5.35,.063,2.26,.3,.015,0xecd6ad)
  ring(5.5,5.5,.08,.88,.88,.015,0xecd6ad,32)
  ring(5.5,5.5,.10,.61,.61,.12,pale,32)
  ring(5.5,5.5,.22,.53,.53,.016,0x44adbf,32)
  ring(5.5,5.5,.24,.13,.04,.51,0xc4f6ff,12)
  for(const [x,y,k] of [[4.4,4.45,4],[4.9,4.4,0],[6.53,4.48,2],[4.38,5.92,0],[6.58,6.52,4],[6.04,6.62,1]])tree(x,y,.37,k)
  for(const x of [4.4,6.27])box(x,5.08,.09,.39,.14,.14,oak)
  for(const y of [6.24,6.77]){box(4.1,y,.06,.045,.045,.49,ink);ring(4.12,y,.55,.085,.085,.09,lamp)}
  relocate(built('park'),first,4,4,3,3)
 }else if(view.plan==='park'&&!view.siteIds?.includes('park')){
  const first=triangles.length,park=view.buildings.find(b=>b.id==='park')
  box(8,4,.025,2,2,.04,0x749553)
  box(8.48,4.8,.07,.46,1.2,.02,0xf7dbac)
  ring(9,5,.09,.63,.63,.12,pale,16)
  ring(9,5,.215,.53,.53,.02,0x3cb6cf,16)
  ring(9,5,.24,.12,.05,.46,0xa2e8ed)
  tree(8.34,4.3,.32,4);tree(9.72,4.4,.36,0);tree(9.6,5.66,.25,2)
  if(park)orient(first,8,4,2,2,park.rotation??0,park.lots[0]%12,Math.floor(park.lots[0]/12))
 }
 if(!view.allowEmptyRoads){
 for(const [x,y] of [[3.09,5.5],[4.9,3.35],[5.5,6.91],[7.92,6.08],[3.91,7.85]]){
  box(x-.025,y-.025,.04,.05,.05,.58,ink)
  box(x-.06,y-.06,.62,.12,.12,.15,lamp)
  ring(x,y,.77,.112,0,.093,ink,4)
 }
 person(5.73,6.1,0xba4734);person(3.1,7.24,brass)
 }
 if(view.regionalAccess){
  for(let j=0;j<2;j++)box(3.04+j*.88,11.12,.04,.05,.05,.83,ink)
  box(3,11.1,.87,1,.09,.4,0x157464)
  for(const j of [0,1]){box(3.14+j*.4,11.2,.98,.28,.015,.04,pale);box(3.14+j*.4,11.2,1.1,.2,.015,.04,pale)}
 }
 if(rows>12){
  const points=new Set(triangles.flatMap(t=>t.slice(0,3)))
  for(const p of points)p[1]-=(rows-12)/2
 }
 const shadow=new Float32Array(townSunSize*townSunSize).fill(-99),lit=new Float32Array(triangles.length)
 triangles.forEach(([a,b,c],n)=>{
  const u=b.map((v,i)=>v-a[i]),v=c.map((w,i)=>w-a[i])
  const x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0]
  lit[n]=Math.max(0,(-.36*x+.48*y+.8*z)/(Math.hypot(x,y,z)||1))
  townFill(townSun(a),townSun(b),townSun(c),shadow,townSunSize,townSunSize)
 })
 return {triangles,shadow,lit}
}
function townView({triangles,shadow,lit},size,turn,dusk,camera){
 const {W,H,S,ct,st,sv,cv,tx,ty}=townCamera(size,turn,camera),sunSize=townSunSize,lamp=0xffde9f
 const screen=p=>{const X=p[0]-tx,Y=p[1]-ty
  return [(ct*X-st*Y)*S+W/2,(sv*(st*X+ct*Y)-cv*p[2])*S+H*.49,cv*(st*X+ct*Y)+sv*p[2]]}
 const depth=new Float32Array(W*H).fill(-99),colors=new Uint32Array(W*H),lights=new Float32Array(W*H)
 triangles.forEach(([a,b,c,col],n)=>townFill(screen(a),screen(b),screen(c),depth,W,H,colors,lights,col,lit[n]))
 const pixels=new Uint8ClampedArray(W*H*4)
 const offsets=[-W,-1,W,1,-W*4,4,W*4,-4,-7*W-6,7*W+6,7*W-6,-7*W+6]
 for(let y=0;y<H;y++)for(let x=0,i=W*y;x<W;x++,i++){
  const color=colors[i]
  if(!color)continue
  const u=(x-W/2)/S,v=(y-H*.49)/S,z=depth[i],q=sv*v+cv*z
  const [sx,sy,sz]=townSun([ct*u+st*q+tx,-st*u+ct*q+ty,sv*z-cv*v])
  let visible=0,ao=0
  for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)
   if(shadow[(Math.round(sy)+j)*sunSize+Math.round(sx)+k]<sz+.034)visible++
  for(const d of offsets){const delta=depth[i+d]-z;if(delta>.12&&delta<1.22)ao+=.026}
  const direct=lights[i]*(.17+.052*visible),ambient=.59-ao
  const emit=color===lamp||color===0xffcd85
  const r=color>>16,g=(color>>8)&255,b=color&255
  pixels[4*i]=emit?r:r*(ambient+direct)*(dusk?.51:1)
  pixels[4*i+1]=emit?g:g*(ambient+.91*direct+.013)*(dusk?.53:1)
  pixels[4*i+2]=emit?b:b*(ambient+.72*direct+.11)*(dusk?.84:1)+(dusk?26:4)
  pixels[4*i+3]=255
 }
 return {pixels,W,H}
}
