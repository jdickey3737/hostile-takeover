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
 }else if(k===21){
   for(const x of [10,41]){
     block(x,80,31,12,33,'#f5bd80','#b16e46','#855b55')
     poly([[x,47],[x+15,30],[x+31,47]].join(' '),'#964934')
     block(x+11,80,9,2,15,'#34575c','#253c47','#fff',false)
   }
 }else if(k===22||k===23){
   const luxe=k===23
   block(16,86,48,18,luxe?71:52,luxe?'#73c5d1':'#d99161','#396475')
   if(luxe)block(26,15,22,8,8,'#d6f5ed','#548092','#fff',false)
   for(let y=76;y>(luxe?16:35);y-=20)block(13,y,54,4,3,'#f5e4ba','#725c4a','#fff',false)
 }else if(k>=18&&k<=20){
   block(12,82,56,17,41,['#e0ae53','#299887','#bc4635'][k-18],'#55606a')
   if(k===18)poly('9,41 40,21 70,41','#6a5046')
   if(k===19)shapes.push('<path d="M40 46v29M26 60h28" stroke="white" stroke-width="8"/>')
   if(k===20)for(let x of [18,43])block(x,82,19,2,23,'#ebdfa9','#635456','#fff',false)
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
function street(g,q,id,orders){
 const endpoints=City.neighbors(g,q).filter(v=>{
   const planned=id===g.seat&&orders.find(a=>a.site===v.i)
   return planned?City.fixed(planned.k):v.owner===id&&v.k!==null
 })
 const path=endpoints.map(v=>'M50 50L'+(50+50*(v.x-q.x))+' '+(50+50*(v.y-q.y))).join('')||'M35 50H65'
 return '<svg class="building" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="'+path+'" stroke="#4e5960" stroke-width="31" stroke-linecap="square"/><path d="'+path+'" stroke="#f8d571" stroke-width="3" stroke-dasharray="8 5"/></svg>'
}
function board(g,orders,labels,selected,traffic,editing){
 const net=City.network(g,g.seat,orders)
 const loads=new Map(traffic?City.traffic(g,g.towns[g.seat],net).links.map(e=>[e.i,e.load]):[])
 const active=g.seat,free=City.expanded(g,active)
 const cells=g.sites.map(q=>{
   let queued=orders.find(a=>a.site===q.i||a.second===q.i),k=queued?queued.k:q.k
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
   let mark=k===17?street(g,q,id,orders):k!==null?structure(k,color):open?'<i>+</i>':''
   if(seat&&net.offline.some(v=>v.i===q.i)){mark+='<b class="jam">!</b>';name+=' · No access'}
   if(loads.has(q.i)){
     const load=loads.get(q.i),pct=Math.round(load*100)+'%'
     mark+='<b class="jam '+(load>1?'':load>.8?'busy':'clear')+'">'+pct+'</b>'
     name+=' · Traffic '+pct
   }
   if(traffic&&open&&net.access.includes(q.i))classes+=' reachable'
   let tag=k===-1&&g.turn<4?'<span class="tag">'+City.towns[id]+(seat?' · YOU':'')+'</span>':''
   return '<button class="'+classes+'" data-act="site:'+q.i+'" title="'+name+'" aria-label="'+name+'" style="'+style+'">'+mark+tag+(labels?'<small>'+q.name+'</small>':'')+'</button>'
 }).join('')
 return cells+(g.fledgling?roadLayer(g,orders,net,loads,editing):'')
}

// Draw shared streets once at their real grid coordinates.
function roadLayer(g,orders,net,loads,editing){
 const paths=[],targets=[],marks=[]
 const planned=new Set(orders.filter(a=>a.k===17).map(a=>a.site))
 for(const q of g.sites){
   if(q.owner<0)continue
   const mine=q.owner===g.seat
   for(const i of City.edges(q).slice(0,2)){
     const r=City.edge(g,i)
     if(!r||r.b.owner!==q.owner)continue
     const built=g.towns[q.owner].roads.includes(i),queued=planned.has(i)

     const x=q.x+Number(r.vertical),y=q.y+Number(!r.vertical)
     const d='M'+x+' '+y+(r.vertical?'v1':'h1')
     const load=loads.get(i),off=mine&&(built||queued)&&!net.routes.includes(i)
     const color=off?'#aa3730':queued?'#d38318':load>1?'#bc4135':load>.8?'#cf8d21':load!==undefined?'#117467':'#434f59'
     const a=orders.find(o=>o.k===23&&o.site===q.i&&o.second===r.b.i||o.k===23&&o.second===q.i&&o.site===r.b.i)
     if(a||r.b.anchor===q.i||q.anchor===r.b.i){
       paths.push('<path d="'+d+'" stroke="#226c77" stroke-width=".11" stroke-dasharray=".7 1" stroke-dashoffset="-.15"/>')
       continue
     }
     if(!built&&!queued&&(!editing||!mine))continue
     if(built||queued)paths.push('<path d="'+d+'" stroke="'+color+'" stroke-width=".135"/><path d="'+d+'" stroke="#fff2aa" stroke-width=".018" stroke-dasharray=".09 .06"/>')
     else paths.push('<path d="'+d+'" stroke="#0d746d" stroke-width=".055" stroke-dasharray=".1 .08"/>')
     if(editing&&mine)targets.push('<path d="'+d+'" data-act="edge:'+i+'" stroke="transparent" stroke-width=".32" class="edge-hit"><title>'+r.name+'</title></path>')
     if(off||load!==undefined||editing&&mine&&!built){
       const label=off?'!':queued?'✓':load!==undefined?Math.round(load*100)+'%':'+'
       marks.push('<g transform="translate('+(x+(r.vertical?0:.5))+' '+(y+(r.vertical?.5:0))+')"><rect x="-.21" y="-.12" width=".42" height=".24" rx=".07" fill="'+(built||queued?color:'#0d746d')+'"/><text y=".05" text-anchor="middle" font-size=".145" font-weight="bold" fill="white">'+label+'</text></g>')
     }
   }
 }
 return '<svg class="road-layer" viewBox="0 0 '+City.side+' '+City.side+'" stroke-linecap="round">'+paths.join('')+marks.join('')+targets.join('')+'</svg>'
}
