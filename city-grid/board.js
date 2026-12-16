// Small projected building models, each anchored to its actual parcel.
function structure(k,accent){
 const shapes=[]
 function poly(pts,color){shapes.push('<polygon points="'+pts+'" fill="'+color+'"/>')}
 function block(x,y,w,d,h,l='#f6e6c9',b='#b59d77',roof='#f5f4df',windows=true){
    const X=x+w,H=y-h,U=H-d*.48,D=y-d*.48
    poly([[x,y],[X,y],[X,H],[x,H]].join(' '),l)
    poly([[X,H],[X+d,U],[X+d,D],[X,y]].join(' '),b)
    poly([[x,H],[X,H],[X+d,U],[x+d,U]].join(' '),roof)
    if(windows)for(let i=5;i<w-4;i+=9)for(let j=7;j<h-1;j+=10)shapes.push('<rect x="'+(x+i)+'" y="'+(y-j)+'" width="5" height="5" fill="#325163"/>')
 }
 function tree(x,y){
    shapes.push('<ellipse cx="'+x+'" cy="'+y+'" rx="8" ry="4" fill="#243a3b33"/><path d="M'+x+' '+y+'v-13" stroke="#825036" stroke-width="3"/><circle cx="'+x+'" cy="'+(y-13)+'" r="9" fill="#347651"/><circle cx="'+(x-2)+'" cy="'+(y-16)+'" r="7" fill="#79b34e"/>')
 }
 block(6,90,68,20,4,'#e4caa4','#a08b72',k===7?'#a1cc63':'#eee4c9',false)
 if(k===-1){
   block(16,76,52,15,36)
   for(let i=0;i<5;i++)block(19+10*i,77,5,3,35,'#fff9dd','#c3b392','#fff',false)
   poly('11,40 43,19 75,40',accent);poly('43,19 55,15 86,34 75,40', '#364e52')
   shapes.push('<circle cx="43" cy="32" r="4" fill="#ffe18a"/><path d="M43 21V2" stroke="#314544" stroke-width="2"/>')
   poly('44,2 66,5 44,13',accent)
 }else if(k===7){
   poly('17,86 64,35 74,39 34,86','#f9e2b5')
   for(let [x,y] of [[25,49],[48,37],[74,59],[20,74],[54,70],[69,83]])tree(x,y)
 }else if(k===6){
   for(let [x,y] of [[13,55],[45,69],[15,82]]){
     block(x,y,27,9,21)
     poly([[x-2,y-21],[x+13,y-35],[x+29,y-21]].join(' '),'#c64f32')
     poly([[x+13,y-35],[x+23,y-39],[x+39,y-25],[x+29,y-21]].join(' '),'#f38a52')
   }
   tree(69,82)
 }else if(k===11){
   block(13,76,57,19,29,'#76a6ad','#406474','#265567')
   block(20,53,40,8,8,'#fed35c','#c98735','#ffed93',false)
   poly('26,88 35,76 39,76 30,88','#424951');poly('50,88 59,76 63,76 54,88','#424951')
 }else if(k===1){
   block(57,53,9,7,42,'#ae6443','#87513f','#eee',false)
   block(12,79,52,18,34,'#e69d63','#9a5f45','#996146')
   for(let i=0;i<3;i++)poly([[12+i*17,46],[29+i*17,34],[29+i*17,46]].join(' '),'#e5b681')
 }else if(k===5){
   block(13,78,54,18,31,'#deddd2','#869da2','#558499')
   block(22,43,22,10,18,'#ece9d7','#82969f','#c2d2d3')
   shapes.push('<path d="M33 28v12m-6-6h12" stroke="#cd5947" stroke-width="4"/>')
 }else if(k===0||k===3){
   block(14,76,52,15,32,'#fad593','#bd8656','#d45f39')
   for(let i=0;i<8;i++)block(12+i*7,56,7,10,7,i%2?'#fff4ce':'#dc5734','#974128',i%2?'#ffeed6':'#fd754a',false)
 }else{
   block(18,76,39,17,55,k===2?'#92cacc':'#f3cf9e','#447580','#f3eee1')
   block(25,18,15,7,6,'#8fa3a0','#768889','#d6ddd0',false)
   tree(73,81)
 }
 return '<svg class="building" viewBox="0 0 100 100" aria-hidden="true">'+shapes.join('')+'</svg>'
}
function board(g,orders,labels,selected){
 const active=g.seat,free=City.expanded(g,active)
 return g.sites.map(q=>{
   let queued=orders.find(a=>a.site===q.i),k=queued?queued.k:q.k
   const id=queued?active:q.owner,owned=id>=0,seat=id===active,open=!City.lock(g,active,q,free)&&!queued
   let color=City.colors[id]||'#607951'
   let type=k===-1?'Town hall':k!==null?City.works[k]:open?(free?'Expansion':'Build'):'Undeveloped'
   let classes=['cell',owned?'claimed':'',seat?'mine':'',open?'allowed':'',queued?'queued':'',selected===q.i?'selected':''].join(' ')
   let style='--town:'+color+';--tint:'+Math.floor(74+City.rand(g.seed,q.i,4)*7)+'%;'
   if(owned)for(let [dx,dy,edge] of [[0,-1,'top'],[1,0,'right'],[0,1,'bottom'],[-1,0,'left']]){
      let side=City.neighbors(g,q).find(v=>v.x===q.x+dx&&v.y===q.y+dy)
      if(side?.owner!==id)style+='border-'+edge+':max(1px,calc(3px * var(--inv))) solid '+color+';'
   }
   let name=q.name+' · '+(owned?City.towns[id]+' · ':'')+type
   let mark=k!==null?structure(k,color):open?'<i>+</i>':''
   let tag=k===-1&&g.turn<4?'<span class="tag">'+City.towns[id]+(seat?' · YOU':'')+'</span>':''
   return '<button class="'+classes+'" data-act="site:'+q.i+'" title="'+name+'" aria-label="'+name+'" style="'+style+'">'+mark+tag+(labels?'<small>'+q.name+'</small>':'')+'</button>'
 }).join('')
}
