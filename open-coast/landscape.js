// Paint geography separately from controls. All coordinates are world units.
function landscape(canvas,g,layer){
 const ctx=canvas.getContext('2d'),S=g.seed
 canvas.width=2000;canvas.height=1800;ctx.scale(2,2)
 let seed=(S+7)%2147483647
 const r=()=>((seed=seed*16807%2147483647)/2147483647)
 const sample=a=>a[Math.floor(r()*a.length)]
 const coast=x=>Coast.coast(x,S),river=y=>Coast.river(y,S)
 const shore=Array.from({length:507},(_,i)=>[i*2-6,coast(i*2-6)])
 function line(points,fill,stroke,w=1){
   ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
   if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
   if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}
 }
 function oval(x,y,a,b,c){
   ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,7);ctx.fillStyle=c;ctx.fill()
 }
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 ctx.lineJoin='round';ctx.lineCap='round'
 let ocean=ctx.createLinearGradient(0,530,0,900)
 ocean.addColorStop(0,'#8cd7c3');ocean.addColorStop(1,'#267e9d')
 rect(0,0,1000,900,ocean)
 for(let i=0;i<6;i++)line(shore.map(([x,y])=>[x,y+22+i*27+9*Math.sin(x/47+i)]),null,'#bceadd42',2)
 for(let i=0;i<2100;i++){
  let x=r()*1000,y=coast(x)+r()*320
  oval(x,y,1+r()*10,r()*1.25,sample(['#cff7e46e','#1c69853b','#d4ffe442']))
 }
 for(let [offset,c,w] of [[22,'#7bd3c4',42],[19,'#a7e6d4',18],[18,'#fff7dc',5],[7,'#e8c583',19],[4,'#f6dea1',17]]){
   line(shore.map(([x,y])=>[x,y+offset]),null,c,w)
 }
 line([[-5,-10],...shore,[1008,-10]],'#a7bf73','#b5ab5f',2)
 ctx.save();ctx.clip()
 for(let i=0;i<800;i++){
  let x=r()*1000,y=r()*765
  let a=ctx.createRadialGradient(x,y,0,x,y,25+r()*110)
  a.addColorStop(0,sample(['#49845155','#f6dc8544','#e3db6c44','#4a8c7055']));a.addColorStop(1,'#afc47600')
  rect(x-140,y-140,280,280,a)
 }
 for(let i=0;i<24000;i++)oval(r()*1000,r()*800,r()*2.6,r()*1.4,sample(['#ffefaa50','#437b5238','#fff8b433']))
 for(let i=0;i<80;i++){
   let x=r()*1050,y=r()*700
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+40,y-34,x+85,y-2);ctx.lineWidth=2;ctx.strokeStyle='#f7f0a844';ctx.stroke()
 }
 function mountain(x,y,h){
   let w=h*.71
   oval(x,y,w,9,'#47745344')
   line([[x-w,y],[x-w*.6,y-h*.31],[x-w*.42,y-h*.63],[x,y-h],[x+w*.45,y-h*.55],[x+w,y],[x,y+5]],'#afa583','#716e55',1.5)
   line([[x,y-h],[x+w*.45,y-h*.55],[x+w,y],[x+6,y+5],[x-4,y-h*.5],[x+7,y-h*.68]],'#687c6e')
   line([[x-w*.66,y-h*.22],[x,y-h],[x-w*.27,y-h*.32]],'#d7c59e')
   if(h>62)line([[x-w*.48,y-h*.56],[x,y-h],[x+w*.41,y-h*.59],[x+w*.14,y-h*.69],[x+2,y-h*.54],[x-6,y-h*.73]],'#fff5dc')
 }
 for(let i=0;i<36;i++)mountain(r()*1050,r()*80,42+r()*87)
 const riverPts=Array.from({length:350},(_,i)=>[river(i*2),i*2])
 for(let [w,color] of [[46,'#5e91544d'],[33,'#779957'],[28,'#efe1a1'],[24,'#488f94'],[20,'#72c3b5'],[12,'#61b2b0']])line(riverPts,null,color,w)
 for(let i=0;i<180;i++){let y=r()*680;oval(river(y)+r()*18-9,y,1+r()*2.7,.9,'#b1e5c9')}
 function tree(x,y,h,pine){
   oval(x+3,y+1,h*.48,h*.19,'#37593435')
   rect(x-1,y-h*.44,2,h*.48,'#725138')
   if(pine){
     for(let k=0;k<2;k++){
       let w=h*(.34-k*.09),b=y-h*(.15+k*.28)
       line([[x-w,b],[x,b-h*.6],[x+w,b],[x,b+2]],k?'#286849':'#245c43')
       line([[x-w,b],[x,b-h*.6],[x-1,b]],k?'#67994a':'#498849')
     }
   }else{
     oval(x,y-h*.53,h*.43,h*.47,'#35714b')
     oval(x-1,y-h*.61,h*.37,h*.38,'#639642')
     oval(x-2,y-h*.74,h*.26,h*.23,'#99b84d')
   }
 }
 let forest=[]
 for(let i=0;i<115;i++){
  let x=r()*1000,y=r()*740
  for(let j=0;j<19;j++){
    let X=x+(r()+r()-1)*105,Y=y+(r()+r()-1)*58
    if(Math.abs(X-river(Y))>26&&Y<coast(X)-14&& !Coast.homes.some(([a,b])=>Math.hypot(a-X,b-Y)<75)&&!g.sites.some(v=>Math.hypot(v.x-X,v.y-Y)<58))forest.push([X,Y,10+r()*17,y<340])
  }
 }
 for(let q of g.sites){
   let {x,y,type,stock}=q
   if(type===1)for(let j=0;j<stock*.72;j++)forest.push([x+(r()+r()-1)*89,y+(r()+r()-1)*49,16+r()*25,true])
   if(type===2){
     ctx.save();ctx.translate(x,y);ctx.rotate((r()-.5)*.65)
     for(let j=0;j<4;j++){
       let X=j%2*54-54,Y=Math.floor(j/2)*33-32
       rect(X,Y,53,31,'#b79a4d');rect(X+1,Y+1,51,29,sample(['#eebc50','#dba049','#e8cf65']))
       for(let l=1;l<12;l++)line([[X+l*4.4,Y+3],[X+l*4.4,Y+28]],null,'#a7763299',1.4)
     }
     ctx.restore()
   }
 }
 forest.sort((a,b)=>a[1]-b[1]).forEach(a=>tree(...a))
 function path(a,b){
  let pts=[a,[(a[0]+b[0])/2+12,(a[1]+b[1])/2+9],b]
  line(pts,null,'#91684480',10);line(pts,null,'#ead5a1',7)
 }
 for(let [x,y] of Coast.homes){
   path([x-54,y+12],[x+45,y-20]);path([x-35,y-27],[x+43,y+28])
 }
 for(let q of g.sites)if(q.owner>=0)path(Coast.homes[q.owner],[q.x,q.y])
 function house(x,y,a,k){
   const roof=['#bd542f','#d27139','#3e7380','#9b4227','#756480'][k]
   oval(x+3,y+2,a*1.2,a*.36,'#4b503c40')
   rect(x-a,y-a,a*2,a,'#f9e6bf');rect(x+.2*a,y-a,a*.8,a,'#c7af8c')
   line([[x-a-2,y-a],[x-a*.35,y-1.8*a],[x+a*.5,y-1.8*a],[x+a+2,y-a]],roof,'#674b3b',1)
   line([[x+.14*a,y-a],[x+.5*a,y-a*1.8],[x+a+2,y-a]],'#733c2e77')
   rect(x-.6*a,y-a*.66,.32*a,.66*a,'#584638');rect(x+.36*a,y-.72*a,.29*a,.36*a,'#315769')
   rect(x-a*.1,y-a*1.93,a*.24,a*.44,'#74574b')
 }
 for(let i=0;i<4;i++){
   const [x,y]=Coast.homes[i]
   for(let j=0;j<14;j++){let a=j*2.39;tree(x+Math.cos(a)*65,y+Math.sin(a)*33,14+r()*15,false)}
   let count=9+Math.min(10,g.towns[i].build.length)
   for(let j=0;j<count;j++){
    let a=j*2.39;house(x+Math.cos(a)*(35+j),y+Math.sin(a)*(19+j*.6),7+r()*6,j%4)
   }
   house(x,y+8,17,2)
   line([[x,y-18],[x,y-52]],null,'#443628',2)
   line([[x,y-52],[x+23,y-48],[x,y-39]],Coast.colors[i],'#fff4dc',1)
 }
 ctx.restore()
 for(let q of g.sites)if(q.owner>=0){
    const {x,y}=q
    if(q.type===0){
      for(let j=0;j<11;j++)rect(x-8,y+3+j*4,16,3.7,j%2?'#906339':'#bb8449')
      rect(x-15,y+40,36,7,'#89552e')
    }
    house(x-8,y,12,2)
 }
 for(let i=0;i<8;i++){
   let x=50+r()*900,y=coast(x)+57+r()*94
   oval(x,y,18,4,'#124c6f66')
   line([[x-14,y-4],[x+15,y-4],[x+8,y+2],[x-9,y+2]],'#8c4c2d')
   line([[x,y-4],[x,y-31]],null,'#463d30',1.7)
   line([[x-2,y-28],[x-12,y-7],[x-2,y-7]],'#fff4d3')
   line([[x+2,y-24],[x+13,y-7],[x+2,y-7]],i%2?'#ed8045':'#fffde8')
 }
 ctx.fillStyle='#12485fa8';ctx.font='italic 25px Georgia';ctx.textAlign='center';ctx.fillText('T h e   O p e n   C o a s t',494,824)
}
