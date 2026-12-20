// Month-end highlights are derived only from the settled ledger and household moves.
function taxTotal(h){return h.property+h.tax+(h.sales??0)+(h.serviceTax??0)}
function townPulse(h){
 const previous=game.history.find(row=>row.month===h.month-1)
 const population=h.residents-h.openingResidents
 const taxes=taxTotal(h)
 const priorTax=previous?taxTotal(previous):0
 const words=(n,one,many=one+'s')=>n+' '+(n===1?one:many)
 const count=n=>(n>0?'+':'')+n
 const change=(n,txt)=>'<small class="'+(n<0?'down':n>0?'up':'')+'">'+txt+'</small>'
 const trend=key=>{
  const series=game.history.filter(row=>row.month<=h.month).map(row=>key==='Tax income'?taxTotal(row):key==='Residents'?row.residents:row.developed)
  const peak=Math.max(1,...series)
  return series.length<2?'':'<div class="trend" aria-hidden="true">'+series.map((v,i)=>'<i title="Month '+(i+1)+' · '+(key==='Tax income'?cashText(v):v)+'" style="height:'+Math.max(6,100*v/peak)+'%"></i>').join('')+'</div>'
 }
 const panel=(title,value,detail)=>'<div><span>'+title+'</span><b>'+value+'</b>'+detail+trend(title)+'</div>'
 return '<div class="pulse">'+
  panel('Residents',h.residents,change(population,population?count(population)+' this month':'No change'))+
  panel('Tax income',cashText(taxes),change(taxes-priorTax,previous?(taxes===priorTax?'No change':monthlyChange(taxes-priorTax)+' vs M'+previous.month):'First month'))+
  panel('Built cells',h.developed+' / '+(h.landArea??144),change(h.added,h.added?count(h.added)+' this month':'No change'))+'</div>'+
  '<div class="pulseNote">'+(h.arrivals.length?words(h.arrivals.length,'household')+' moved in':'No arrivals')+
  (h.departures?' · '+h.departures+' moved out':'')+' · '+words(h.completed.length,'project')+' finished</div>'
}
function growthReport(h){
 const target=practiceTarget(game,save.extended)
 const firstProfit=h.net>0&&!game.history.some(row=>row.month<h.month&&row.net>0)
 const milestone=[h.arrivals.length&&!h.openingResidents?'First families welcomed':'',h.residents>=target&&h.openingResidents<target?'Population goal reached':'',firstProfit?'First monthly surplus':'',h.jobs?.workers&&h.jobs.unemployed===0&&!game.history.some(r=>r.month<h.month&&r.jobs?.workers&&!r.jobs.unemployed)?'First full employment':''].filter(Boolean)
 const campaignBadges=game.campaign?campaignMilestones(h):[]
 return (campaignBadges.length?'<p class="campaignBadges">'+campaignBadges.join(' · ')+'</p>':'')+(milestone.length?'<div class="badges">'+milestone.map(title=>'<strong>✓ '+title+'</strong>').join('')+'</div>':'')+townPulse(h)+goalPair(h.residents,target,h.net,h.month,false,h.supportReserve)+reserveNote(h)+
  h.news.filter(s=>s.startsWith('Growth ·')||s.startsWith('Employer ·')||s.startsWith('Transit ·')||s.startsWith('Control ·')||s.startsWith('Recovery ·')||s.startsWith('Park fundraiser ·')||s.startsWith('Region ·')||s.startsWith('Street project ·')).map(s=>'<p class="info">'+s.replace(/^Region · /,'')+'</p>').join('')+
  workWarning(h.jobs)+
  livingSummary(h)+
  (h.economy?.shop?'<p><b>'+h.economy.tenant+'</b> · '+monthlyChange(h.economy.shop.profit)+' operating result before incentives · '+cashText(h.economy.visitingSales)+' visitor sales</p>':'')+
  (h.economy?.households.length?'<p><b>Household savings</b> · '+monthlyChange(h.economy.households.reduce((s,r)=>s+r.change,0))+' · See Money → Household budgets</p>':'')+
  h.events.filter(e=>e.move).map(logEntry).join('')+
  (h.completed.length?'<p><b>Completed</b> · '+h.completed.map(label).join(', ')+'</p>':'')+
  (h.jobs&&!h.jobs.workers&&h.arrivals.length?'<p>New households start working and paying taxes next month.</p>':h.jobs?'<p><b>Work</b> · '+h.jobs.local+' local · '+h.jobs.outside+' outside · '+h.jobs.unemployed+' unemployed</p>':'')+
  '<div class="ledger">'+line('Taxes collected',monthlyChange(taxTotal(h)))+(h.rentIncome?line('Shop rent',cashText(h.rentIncome)):'')+line('Operating costs',cashText(-h.operations))+
  (h.boroughIncome?line('Borough tax share',monthlyChange(h.boroughIncome)):'')+
  line('Income minus bills',monthlyChange(h.net))+(h.installments?line('Loan and road payments',cashText(-h.installments))+line('After payments',monthlyChange(h.net-h.installments)):'')+'</div>'+
  line('Other orders and contracts',monthlyChange(h.other-h.projects+(h.installments??0)))+bankLine(h)+line('Cash change',monthlyChange(cashChange(h)))+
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
function jobBreakdown(j,estimated=false){
 const count=j.workers-j.unemployed
 const temporary=j.construction+(j.slots.find(s=>s.sector==='cleanup')?.filled??0)+(j.slots.find(s=>s.sector==='packing')?.filled??0)
 const percent=j.workers?Math.round(j.unemployed*100/j.workers)+'%':'—'
 const source=outside=>j.slots.filter(s=>s.outside===outside).map(s=>
  line((s.sector==='exchange'?j.workplace:jobNames[s.sector])+'<small>'+s.filled+' of '+s.count+' filled · '+cashText(s.pay*100)+' each</small>',cashText(s.filled*s.pay*100))).join('')
 const bar=(n,kind)=>'<i class="'+kind+'" style="width:'+(j.workers?n*100/j.workers:0)+'%"></i>'
 return '<div class="workforce"><b>'+count+' / '+j.workers+' employed</b><div class="workBar">'+bar(j.local,'local')+bar(j.outside,'outside')+bar(j.unemployed,'idle')+'</div>'+
  '<div class="workKey"><span>'+j.local+' local</span><span>'+j.outside+' outside</span><span>'+j.unemployed+' unemployed ('+percent+')</span></div></div>'+
  (!estimated&&earnedGoal(game)&&j.outside&&j.spentHere!==undefined?'<p>'+j.betterPay+' of '+j.outside+' commuters beat a local offer after travel. '+j.spentHere+' also shopped here and count toward the goal.</p>':'')+
  (j.turnover?line(estimated?'Assumed shop sales':'Shop sales',cashText(j.turnover)):'')+workWarning(j)+(j.savings?'<p>Locally staffed services '+(estimated?'could save ':'saved ')+cashText(j.savings)+' this month.</p>':'')+
  '<div class="jobList"><h3>Local jobs</h3>'+(source(false)||'<p>No local jobs available.</p>')+
  '<h3>Outside jobs</h3>'+(source(true)||'<p>Connect a highway ramp to reach regional employers.</p>')+'</div>'+
  (j.workers?line('Ongoing jobs · temporary', (count-temporary)+' · '+temporary):'')+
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
  (game.localPayroll?'<details><summary>Where local jobs come from</summary><p>Service providers hire from household spending. Last month’s housing payments fund home repairs. Upkeep funds town maintenance. All three pay '+cashText(localJobPay*100)+' per job. Each '+cashText(retailJobSales)+' in store sales can support one retail job, subject to space and cash.</p></details>':'')+
  '<details><summary>How hiring works</summary><p>Each household supplies up to two workers starting the month after arrival. One can work full time. They compare take-home pay with a commute penalty of '+(localRules(game.opening)?'$4–$18':'$12')+'. A worker can hold one job.</p>'+
  '<p>Connected parks and service centers each fund one part-time position. Pay above upkeep comes from the services budget. '+(localRules(game.opening)?'Each staffed position saves $2 per current resident in service costs. ':'')+'Construction uses up to 40% of each project contract while building. '+(localRules(game.opening)?'Each $250 in local sales funds one $150 shift, up to ten. Two months above 50% unemployment trigger '+cashText(supportRate(game))+' per unemployed worker in job support next month. New support costs at M6 count against your final surplus.':'Four purchases at a local shop fund one job, up to four.')+'</p>'+(householdRules(game.opening)?'<p>A connected service center lets local providers hire one $100 worker per $150 of expected demand, funded by prior receipts, up to ten. Households get a first chance at work before second jobs. Job support goes to the previous month’s unemployed workers.</p>':'')+'</details>',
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
   const baseline=previewJobs(game,draft(game,save.orders),save.tax)
   const staffing=jobs.local-baseline.local
   const change=jobs.savings-baseline.savings+jobs.withheld-baseline.withheld-extra+publicPremium(plan.live,current)
   if(pay!==current)$('payCost').innerHTML+=line('Local workers vs current pay',(staffing>0?'+':'')+staffing)+line('Estimated net change',monthlyChange(change))
   if(pay>current&&jobs.staffed===baseline.staffed)$('payCost').innerHTML+='<small>Higher pay would fill no additional public positions.</small>'
   if(plan.free<0)$('payCost').textContent='Choose a lower rate to cover the '+cashText(-plan.free)+' shortfall.'
   html='<h3>Month '+game.opening.turn+' · Estimate</h3>'+jobBreakdown(jobs,true)+
    '<small>Uses current residents. Shop estimates use current household budgets and prior shopping participation, or 75% for a new shop. New households can work next month.</small>'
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
