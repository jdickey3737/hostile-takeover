function reserveNote(row){
 return row.supportReserve?'<p>Final score · '+cashText(row.net)+' net less '+cashText(row.supportReserve)+' for added job support = <b>'+cashText(goalNet(row))+'</b>. Cash is unchanged.</p>':''
}
function goalPair(population,target,net,month,estimate,reserve=0){
 net-=reserve
 const met=population>=target,profit=net>0
 const status=(ok,name,value,detail,fill)=>'<div class="objective '+(ok?'met':'')+'"><div><span>'+name+'</span><b>'+(ok?'✓ ':'')+value+'</b></div><small>'+detail+'</small>'+
  (fill!==undefined?'<div class="meter"><i style="width:'+fill+'%"></i></div>':'')+'</div>'
 return '<div class="objectives">'+
  status(met,'Residents',population+' / '+target,met?'Population reached':(target-population)+' more needed',Math.min(100,population/target*100))+
  status(profit,reserve?'After reserve':'Net above $0',monthlyChange(net),'M'+month+(estimate?' estimate':' actual')+(profit?' · Surplus':' · Need '+cashText(1-net)))+'</div>'
}
function routeText(){
 return localRules(game.opening)?'Duplexes need street access and service room, plus either a ramp or an open shop and connected service center.':'Duplexes need street access, service room and a highway ramp.'
}
function housingAdvice(outlook,site){
 const list=outlook.waiting.filter(b=>!site||b.building===site)
 const reason=list.find(b=>b.reason==='access')??list.find(b=>b.reason==='recruitment')??
   list.filter(b=>b.reason==='services').sort((a,b)=>a.size-b.size)[0]??list[0]
 if(!reason)return ''
 if(reason.reason==='recruitment')return routeText()
 if(reason.reason==='access')return label(reason.building)+' needs a connected street along one side.'
 if(reason.reason==='size')return 'A household of '+reason.size+' needs a larger home.'
 return 'A household of '+reason.size+' needs '+Math.max(1,reason.size-outlook.room)+' more service '+(reason.size-outlook.room===1?'place':'places')+'. Only '+Math.max(0,outlook.room)+' available after expected arrivals.'
}
function workWarning(j){
 if(!j?.construction)return ''
 const tax=j.construction*100*j.rate
 return '<div class="tempJobs"><b>'+j.construction+' temporary construction '+(j.construction===1?'job':'jobs')+'</b> · '+cashText(tax)+' wage tax. '+
  (j.ending?j.ending+' ending at this close.':'Work continues next month.')+'</div>'
}
function nextStep(p,m,target,forecast){
 const outlook=housingOutlook(game,p)
 const missing=housingAdvice(outlook)
 const center=p.reserved.sites.find(s=>s.id==='services')
 const serviceHint=center&&!center.connected?'Connect the service center.':!center?m<3?'Service centers unlock in M3.':m<finalMonth(game)?'Start a service center by M'+(finalMonth(game)-1)+'.':'A new service center cannot finish in time.':''
 const advice=[]
 if(seasonRules(game.opening)&&m>=5){
  const path=seasonProgress(game)
  advice.push(path.qualified?'Job path secured. Keep $1,000 after debt and finish with a surplus.':
   'M'+(finalMonth(game)-2)+'–'+finalMonth(game)+' · Local jobs '+path.local+'/2 · Regional jobs '+path.regional+'/2. Open Goals for household and job targets.')
 }
 if(missing)advice.push(missing+(outlook.service&&outlook.room>0?' '+serviceHint:''))
 if(outlook.people&&!outlook.service&&outlook.room===1&&outlook.capacity<target&&serviceHint)advice.push(serviceHint)
 if(m>=5&&outlook.people+outlook.incoming<target){
  const gap=target-outlook.people-outlook.incoming
  advice.push('Current applicants leave a gap of '+gap+' to goal. '+(m===finalMonth(game)?'Only one-month builds can still open.':'Start any two-month projects now.'))
 }
 if(outlook.incoming)advice.push('Up to '+outlook.incoming+' new residents from current applicants by M'+outlook.finish+'. Taxes start the following month.')
 if(localRules(game.opening)&&game.towns[0].strain&&forecast.jobs?.unemployed*2>forecast.jobs?.workers&&m<finalMonth(game))
  advice.unshift('If more than half stay unemployed, next month’s job support could cost '+cashText(forecast.jobs.unemployed*supportRate(game))+'.')
 if(m>=3&&outlook.capacity<target&&p.reserved.housingPlaces<target)advice.push('This layout has room for '+(revised(game.opening)?homePlaces(game,p.reserved):p.reserved.housingPlaces)+' residents. Add connected housing to reach '+target+'.')
 if(outlook.people>=target&&goalNet(forecast)<=0)advice.push('Population reached. Check Budget for the operating gap.')
 if(m===finalMonth(game)-2&&!p.reserved.map.buildings.some(b=>b.id==='duplex'))advice.unshift('Last start for duplexes to finish by M'+finalMonth(game)+'.')
 if(!advice.length&&outlook.people&&outlook.people<target&&outlook.incoming===0)advice.push('One household per home. Extra beds cannot house another family.')
 return advice.filter(Boolean).slice(0,3).join(' ')
}
function debrief(h,target,checkpoint){
 const missing=Math.max(0,target-h.residents)
 const built=develop(game.opening.seats[0].neighborhood,[])
 const full=built.homes===activityNow(game).occupied
 const history=game.history
 const latest=h.blocked.filter(b=>b.reason==='services').sort((a,b)=>a.size-b.size)[0]
 const milestone=history.find(r=>r.net>0)
 const top=history.reduce((a,b)=>b.residents-b.openingResidents>a.residents-a.openingResidents?b:a)
 const tips=[]
 const stress=h.economy?.pressure
 if(stress?.atRisk)tips.push('Households under pressure look for lower housing costs or better work. A connected duplex can keep them in town. Tax relief lasts one month.')
 if(game.towns[0].deal==='rebate'&&h.month>bidMonth(game))tips.push('Grocer rebate · '+(12+bidMonth(game)-h.month)+' months remain at half the normal sales tax revenue.')
 if(game.shortfall)tips.push('You needed '+cashText(game.shortfall)+' more before the next tax receipts. Leave a cash reserve for completed buildings and new residents.')
 if(missing){
  if(h.blocked.some(b=>b.reason==='access'))tips.push('A completed home lacked street access. Check the road connection before adding another building.')
  if(h.blocked.some(b=>b.reason==='recruitment'))tips.push('Duplex recruitment stalled. '+routeText())
  if(latest||built.servicePlaces<target)tips.push((latest?'A household of '+latest.size+' could not fit within services. ':'')+'Service capacity was '+built.servicePlaces+'. Plan the service center two months before you need it.')
  if(full&&built.homes)tips.push('All '+built.homes+' connected homes were occupied. Spare beds cannot host another family. Add another dwelling.')
 }
 if(h.net<=0){
  const largest=h.services>=h.operations-h.services?'resident services':'building upkeep'
  tips.push('The larger operating expense was '+largest+'. New arrivals pay taxes one month later, so grow your tax base before the last close.')
 }
 if(h.supportReserve)tips.push('Staff permanent jobs earlier to avoid carrying unemployment costs into the next month.')
 if(h.support)tips.push('Persistent unemployment added '+cashText(h.support)+' to services. A lasting employer can prevent that charge.')
 if(h.jobs?.workers&&h.jobs.unemployed>h.jobs.workers/2){
  const action=!game.towns[0].tenant?'Open a shop for local work.':!built.regionalAccess?'A ramp could unlock outside jobs.':'Consider public pay and shop demand.'
  tips.push(h.jobs.unemployed+' of '+h.jobs.workers+' workers lacked jobs. '+action)
 }
 const lost=history.filter(r=>r.news.some(s=>s.startsWith('No grocer.'))).length
 if(lost)tips.push('The unsuccessful grocer bid cost '+cashText(60000+lost*55000)+' including penalties. A co-op avoids the bid risk.')

 const reserve=checkpoint||!cashGoal(game)||reserveCash(game)>=cashGoal(game)
 const owed=game.towns[0].debt??0
 if(!reserve)tips.push('The town ended with '+cashText(reserveCash(game))+' after debts. Keep '+cashText(cashGoal(game))+' in reserve by spending less in the last two months.')
 if(owed)tips.push('The bank is still owed '+cashText(owed)+'. An advance costs 10%, so keep a month of bills in cash.')
 const paths=seasonRules(game.opening)&&!checkpoint?seasonProgress(game):null
 if(paths&&!paths.qualified)tips.unshift('In M'+(finalMonth(game)-2)+'–'+finalMonth(game)+', pair household stability with the same job target twice. Try regional orders through a trading shop or connect a ramp earlier for outside work.')
 const success=(!paths||paths.qualified)&&!game.shortfall&&!missing&&goalNet(h)>0&&reserve
 const level=standing(game),above=standings[level+1]
 if(!checkpoint&&success&&above)tips.unshift('Next level · '+above.name+' needs '+above.residents+' residents and '+cashText(above.net)+' monthly net'+(level===2?' with no bank debt':'')+'. Add connected homes before the final month.')
 const result=game.shortfall?'Cash shortfall':checkpoint?(success?'Neighborhood established':'Checkpoint missed'):success?(revised(game.opening)?standings[standing(game)].name:'Neighborhood thriving'):'Goal missed'
 const missed=[]
 if(missing)missed.push(missing+' residents short')
 if(!reserve)missed.push(cashText(cashGoal(game)-reserveCash(game))+' below reserve')
 if(goalNet(h)<=0)missed.push('No operating surplus')
 if(paths&&!paths.qualified)missed.push('Needed two qualifying months on one job path. Local '+paths.local+', regional '+paths.regional)
 const headline=game.shortfall?'Insufficient cash for the next month':missed.length?missed.join(' · '):'All targets met'
 const balance=(goalNet(h)>0?cashText(goalNet(h))+' surplus':cashText(1-goalNet(h))+' needed for a surplus')+(checkpoint||!cashGoal(game)?'':' · '+cashText(reserveCash(game))+' of '+cashText(cashGoal(game))+' reserve')
 const peak=Math.max(1,...history.map(row=>row.residents))
 const timeline='<div class="monthHistory" aria-label="Population and monthly net by month">'+history.map(r=>
  '<div><small>M'+r.month+'</small><span><i style="width:'+r.residents/peak*100+'%"></i></span><b>'+r.residents+'</b><em class="'+(r.net>0?'positive':'')+'">'+monthlyChange(r.net)+'</em></div>').join('')+'</div>'
 return '<div class="outcome '+(success?'won':'')+'"><b>'+result+'</b><span>'+headline+' · '+balance+'</span></div>'+
  reserveNote(h)+seasonPanel()+
  (checkpoint?'<p>Continue to M'+finalMonth(game)+' for '+practiceTarget(game,true)+' residents'+(cashGoal(game)?', a surplus and '+cashText(cashGoal(game))+' in reserve':' and a surplus')+'. Start two-month projects by M'+(finalMonth(game)-1)+'.</p>':'')+
  (tips.length?'<div class="lessons"><b>'+(checkpoint?'Next moves':'For your next town')+'</b><ul>'+tips.slice(0,3).map(t=>'<li>'+t+'</li>').join('')+'</ul></div>':'')+
  (tips.length>3?'<details><summary>More observations</summary>'+tips.slice(3).map(t=>'<p>'+t+'</p>').join('')+'</details>':'')+
  livingSummary(h)+
  '<h3 class="historyTitle">Residents and monthly net</h3>'+timeline+
  (top.residents>top.openingResidents?'<p>Biggest growth · M'+top.month+' added '+(top.residents-top.openingResidents)+' residents.</p>':'')+
  (milestone?'<p>First surplus · M'+milestone.month+' earned '+cashText(milestone.net)+' after operating costs.</p>':'')
}
function reviewMonth(h,target,checkpoint){
 return goalPair(h.residents,target,h.net,h.month,false,h.supportReserve)+debrief(h,target,checkpoint)+
  '<details><summary>Month '+h.month+' results</summary>'+growthReport(h)+'</details>'
}

function seasonPanel(){
 if(!seasonRules(game.opening))return ''
 const path=seasonProgress(game)
 const track=(title,n)=>line((n>=2?'✓ ':'○ ')+title,n+' qualifying '+(n===1?'month':'months'))
 const land=commerceRules(game.opening)?landStatus(game):null
 const growth=land?'<h2>Expand south · City Hall</h2>'+(land.owned?'<p>Rows 13–14 are yours. Striped cells stay public.</p>':'<p>M5–'+(finalMonth(game)-1)+' · $400 for 14 new cells. Requires 9 residents, 30 developed cells and two months with a surplus.</p><div class="ledger">'+line('Residents',land.people+' / 9')+line('Developed cells',land.used+' / 30')+line('Surplus months',land.surplus+' / 2')+'</div>')+
  '<p>Build a workshop from M3 through M'+(finalMonth(game)-2)+'. Connect a street and sign one employer in Business as construction finishes. A workshop entirely on the south strip offers more jobs.</p>':''
 return '<h2>Two ways to win · M'+(finalMonth(game)-2)+'–'+finalMonth(game)+'</h2><p>In at least two of the last three months, meet the same job target while half or more of your households cover essentials without drawing on savings.</p>'+
  '<div class="ledger">'+track('Local · 15 residents working in town',path.local)+track('Regional · 8 residents working outside',path.regional)+
  path.rounds.map(r=>line('M'+r.month+' · '+r.stable+'/'+r.count+' stable',r.local+' local · '+r.outside+' outside'+(r.localMet?' ✓ local':'')+(r.regionalMet?' ✓ regional':''))).join('')+'</div>'+
  (eventRules(game.opening)?'<p>Regional events begin in M7, M10, M13 and M15. Use the alert to respond in the first month. Rivals shows their previous decisions.</p>':'')+
  '<p>From M7, a trading shop can take regional orders in Business to hire locally. A ramp opens outside jobs and lets families move either way.</p>'+
  '<p>Finish M'+finalMonth(game)+' with at least 28 residents, a surplus and $1,000 after debt. New arrivals enter the household count next month.</p>'+growth
}

function showIncident(){
 const e=incident(game.opening),current=save.orders.find(responseOrder)
 const active=game.opening.turn===e.start
 const available=responseMenu(game,0)
 const choices=e.choices.map(id=>{
  const r=responses[id]
  let issue=''
  if(!available.includes(id))issue=({placement:'Open a ramp first.',retrain:'Connect a service center first.',fair:'Needs a trading shop.',shuttle:'Needs a trading shop.'})[id]||'Needs a trading shop or workshop tenant.'
  else try{draft(game,[...save.orders.filter(o=>!responseOrder(o)),id])}catch(err){issue=err.message}
  return '<button data-response="'+id+'" '+(issue?'disabled':'')+'><b>'+(current===id?'Remove · ':current?'Switch to · ':'')+r.name+' · '+cashText(r.price*100)+'</b><small>'+r.detail+'</small>'+(issue?'<small>'+issue+'</small>':'')+'</button>'
 }).join('')
 const result=game.history.find(h=>h.month===e.start)?.news.find(s=>s.startsWith('Region ·'))
 dialog(e.title+' · M'+e.start+'–'+e.end,'<p>'+e.story+'</p>'+(active?
  '<p>Choose one response this month for one action. Pay once or keep your cash. Rivals decide at the same time. Job and budget estimates exclude uncertain outcomes.</p><div class="eventChoices" id="responseOptions">'+choices+'</div>':
  '<p>'+(result??'Responses have closed.')+'</p>'),'Done')
 if(active)$('responseOptions').onclick=ev=>{
  const button=ev.target.closest('button')
  if(!button||button.disabled)return
  const id=button.dataset.response
  const orders=save.orders.filter(o=>!responseOrder(o))
  if(id!==current)orders.push(id)
  draft(game,orders)
  save.orders=orders
  $('modal').close()
  render()
 }
}

function rivalBrief(){
 const latest=game.history.at(-1)
 const e=incident(game.opening)
 const summary=game.towns.slice(1).map((town,n)=>{
  const i=n+1
  const residents=game.opening.households.filter(h=>h.home.seat===game.opening.seats[i].id).reduce((total,h)=>total+h.size,0)
  const p=town.policy
  const response=p?'<small>M'+(p.until-1)+' · '+(p.choice?responses[p.choice].name:'Held funds')+(p.contract?' · Won contract':'')+'</small>':''
  return line(names[i]+response,residents+' residents · '+town.tax+'% wage tax')
 }).join('')
 return '<div class="ledger">'+summary+'</div><p>Last settled month · M'+latest.month+'. '+(e&&game.opening.turn===e.start?'New responses stay hidden until you submit plans.':'')+'</p>'
}
