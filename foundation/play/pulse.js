// Month-end highlights are derived only from the settled ledger and household moves.
function townPulse(h){
 const previous=game.history.find(row=>row.month===h.month-1)
 const population=h.residents-h.openingResidents
 const taxes=h.property+h.tax+h.sales
 const priorTax=previous?previous.property+previous.tax+previous.sales:0
 const words=(n,one,many=one+'s')=>n+' '+(n===1?one:many)
 const count=n=>(n>0?'+':'')+n
 const change=(n,txt)=>'<small class="'+(n<0?'down':n>0?'up':'')+'">'+txt+'</small>'
 const trend=key=>{
  const series=game.history.filter(row=>row.month<=h.month).map(row=>key==='Tax income'?row.property+row.tax+row.sales:key==='Residents'?row.residents:row.developed)
  const peak=Math.max(1,...series)
  return series.length<2?'':'<div class="trend" aria-hidden="true">'+series.map((v,i)=>'<i title="Month '+(i+1)+' · '+(key==='Tax income'?cashText(v):v)+'" style="height:'+Math.max(6,100*v/peak)+'%"></i>').join('')+'</div>'
 }
 const panel=(title,value,detail)=>'<div><span>'+title+'</span><b>'+value+'</b>'+detail+trend(title)+'</div>'
 return '<div class="pulse">'+
  panel('Residents',h.residents,change(population,population?count(population)+' this month':'No change'))+
  panel('Tax income',cashText(taxes),change(taxes-priorTax,previous?(taxes===priorTax?'No change':monthlyChange(taxes-priorTax)+' vs M'+previous.month):'First month'))+
  panel('Built cells',h.developed+' / 144',change(h.added,h.added?count(h.added)+' this month':'No change'))+'</div>'+
  '<div class="pulseNote">'+(h.arrivals.length?words(h.arrivals.length,'household')+' moved in':'No arrivals')+
  (h.departures?' · '+h.departures+' moved out':'')+' · '+words(h.completed.length,'project')+' finished</div>'
}
function growthReport(h){
 const target=practiceTarget(game,save.extended)
 const goal=Math.min(100,100*h.residents/target)
 return townPulse(h)+'<div class="goalTrack"><div class="row"><b>Population goal</b><b>'+h.residents+' / '+target+'</b></div>'+
  '<div class="track"><i style="width:'+goal+'%"></i></div></div>'+
  h.events.filter(e=>e.move).map(logEntry).join('')+
  (h.completed.length?'<p><b>Completed</b> · '+h.completed.map(label).join(', ')+'</p>':'')+
  (h.jobs&&!h.jobs.workers&&h.arrivals.length?'<p>New households start working and paying taxes next month.</p>':h.jobs?'<p><b>Work</b> · '+h.jobs.local+' local · '+h.jobs.outside+' outside · '+h.jobs.unemployed+' unemployed</p>':'')+
  '<div class="ledger">'+line('Taxes collected',monthlyChange(h.property+h.tax+h.sales))+line('Operating costs',cashText(-h.operations))+
  line('Monthly net',monthlyChange(h.net))+'</div>'+
  line('Orders and contracts',monthlyChange(h.other-h.projects))+line('Cash change',monthlyChange(h.net+h.other-h.projects))+
  line('Cash on hand',cashText(h.cash))+
  '<details><summary>Full report and events</summary>'+report(h,false)+'</details>'
}
function arrivalPins(h,map){
 if(!h)return ''
 return map.buildings.filter(b=>b.homes).map(b=>{
  const people=h.arrivals.filter(a=>a.building===b.id).reduce((n,a)=>n+a.size,0)
  if(!people)return ''
  const {x,y,w,h:height}=footage(b)
  return '<g transform="translate('+(x+w/2)+' '+(y?y-6:y+height-5)+')" pointer-events="none"><title>'+people+' moved in during month '+h.month+'</title>'+
   '<g class="arrivalPin"><rect x="-23" y="-14" width="46" height="28" rx="13" fill="#ffdb7c" stroke="#513e1a" stroke-width="2"/>'+
   '<text text-anchor="middle" y="7" font-size="20" font-weight="800" fill="#332c1e">+'+people+'</text></g></g>'
 }).join('')
}
function jobBreakdown(j){
 const count=j.workers-j.unemployed
 const percent=j.workers?Math.round(j.unemployed*100/j.workers)+'%':'—'
 const source=outside=>j.slots.filter(s=>s.outside===outside).map(s=>
  line(jobNames[s.sector]+'<small>'+s.filled+' of '+s.count+' filled · '+cashText(s.pay*100)+' each</small>',cashText(s.filled*s.pay*100))).join('')
 const bar=(n,kind)=>'<i class="'+kind+'" style="width:'+(j.workers?n*100/j.workers:0)+'%"></i>'
 return '<div class="workforce"><b>'+count+' / '+j.workers+' employed</b><div class="workBar">'+bar(j.local,'local')+bar(j.outside,'outside')+bar(j.unemployed,'idle')+'</div>'+
  '<div class="workKey"><span>'+j.local+' local</span><span>'+j.outside+' outside</span><span>'+j.unemployed+' unemployed ('+percent+')</span></div></div>'+
  '<div class="jobList"><h3>Local jobs</h3>'+(source(false)||'<p>No local jobs available.</p>')+
  '<h3>Outside jobs</h3>'+(source(true)||'<p>Connect a highway ramp to reach regional employers.</p>')+'</div>'+
  '<div class="ledger">'+line('Gross earnings',cashText(j.earned))+line('Wage tax · '+j.rate+'%',cashText(j.withheld))+line('Take-home pay',cashText(j.earned-j.withheld))+'</div>'
}
function openJobs(){
 const last=game.history.at(-1)
 const planning=!game.finished&&!pause()
 if(!game.publicPay)return dialog('Employment','<p>This town uses the original job rules. Start a new game or use Settings to try the employment model in a separate test town.</p>','Done')
 const current=game.publicPay
 let pay=current
 const controls='<div class="row"><label for="publicPay">Public pay per position</label><select id="publicPay">'+publicRates.map(n=>'<option value="'+n+'">$'+n+' / mo</option>').join('')+'</select></div><div id="payCost"></div>'
 dialog('Employment',(planning?controls:'')+'<div id="laborReport"></div>'+
  '<details><summary>How hiring works</summary><p>Each household supplies up to two workers starting the month after arrival. One can work full time. They compare take-home pay with a $12 commute penalty. A worker can hold one job.</p>'+
  '<p>Connected parks and service centers each fund one part-time position. Pay above upkeep comes from the services budget. Construction uses up to 40% of each project contract while building. Four purchases at a local shop fund one job, up to four.</p></details>',
  planning?'Apply pay':'Done',planning?()=>{game.publicPay=save.pay=pay;render()}:null,'Cancel')
 function preview(){
  let html=''
  if(planning){
   const candidate={...game,publicPay:pay}
   const plan=draft(candidate,save.orders)
   $('accept').disabled=plan.free<0
   const jobs=previewJobs(candidate,plan,save.tax)
   const extra=publicPremium(plan.live,pay)
   $('payCost').innerHTML='<small>'+cashText(extra)+' above building upkeep this month · '+cashText(plan.free)+' free before receipts</small>'
   if(plan.free<0)$('payCost').textContent='Choose a lower rate to cover the '+cashText(-plan.free)+' shortfall.'
   html='<h3>Month '+game.opening.turn+' · Estimate</h3>'+jobBreakdown(jobs)+
    '<small>Uses current residents. Shop jobs depend on sales at month end. New households can work next month.</small>'
  }
  if(last?.jobs)html+=(planning?'<details><summary>Month '+last.month+' · Actual jobs</summary>':'<h3>Month '+last.month+' · Actual jobs</h3>')+
   jobBreakdown(last.jobs)+(planning?'</details>':'')
  $('laborReport').innerHTML=html
 }
 if(planning){
  $('publicPay').value=String(current)
  $('publicPay').onchange=e=>{
   pay=Number(e.target.value)
   try{preview()}
   catch(err){$('payCost').textContent=err.message;$('laborReport').innerHTML='';$('accept').disabled=true}
  }
 }
 preview()
}
