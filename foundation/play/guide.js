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
  status(profit,reserve?'After reserve':'Above $0',monthlyChange(net),'M'+month+(estimate?' estimate':' actual')+(profit?' · Surplus':' · Need '+cashText(1-net)))+'</div>'
}
function routeText(){
 return localRules(game.opening)?'Duplexes need street access and service room, plus either an open ramp or a shop and connected service center or branch. A parcel depot does not count as a shop.':'Duplexes need street access, service room and a highway ramp.'
}
function housingAdvice(outlook,site){
 const list=outlook.waiting.filter(b=>!site||b.building===site)
 const reason=list.find(b=>b.reason==='access')??list.find(b=>b.reason==='recruitment')??
   list.filter(b=>b.reason==='services').sort((a,b)=>a.size-b.size)[0]??list[0]
 if(!reason)return ''
 if(reason.reason==='recruitment'&&newDeals(game))return recruitmentHint(game,outlook.layout,reason.building)
 if(reason.reason==='recruitment')return growthType(reason.building)==='flats'?'Apartments need an open shop or a ramp.':routeText()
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
 const serviceHint=center&&!center.connected?'Connect the service center.':!center?m<finalMonth(game)?'Start a service center by M'+(finalMonth(game)-1)+'.':'A new service center cannot finish in time.':''
 const advice=[]
 if(game.campaign&&m>=5)advice.push('Open Goals to see how to grow and win.')
 else if(seasonRules(game.opening)&&m>=5){
  const path=seasonProgress(game)
  advice.push(path.qualified?'Job path secured. Keep $1,000 after debt and earn more than you spend.':
   'M'+(finalMonth(game)-2)+'–'+finalMonth(game)+' · Local jobs '+path.local+'/2 · '+(earnedGoal(game)?'Earn away, shop here':'Jobs outside town')+' '+path.regional+'/2. See Goals for household and job targets.')
 }
 if(newDeals(game)&&outlook.service)advice.push('Add a service branch or upgrade an existing site in Build.')
 if(missing)advice.push(missing+(outlook.service&&outlook.room>0?' '+serviceHint:''))
 if(outlook.people&&!outlook.service&&outlook.room===1&&outlook.capacity<target&&serviceHint)advice.push(serviceHint)
 if(m>=5&&outlook.people+outlook.incoming<target){
  const gap=target-outlook.people-outlook.incoming
  advice.push('You still need '+gap+' residents. '+(m===finalMonth(game)?'Only one-month builds can still open.':'Start any two-month projects now.'))
 }
 if(outlook.incoming)advice.push('Up to '+outlook.incoming+' new residents from current applicants by M'+outlook.finish+'. Taxes start the following month.')
 if(localRules(game.opening)&&game.towns[0].strain&&forecast.jobs?.unemployed*2>forecast.jobs?.workers&&m<finalMonth(game))
  advice.unshift('If more than half stay unemployed, next month’s job support could cost '+cashText(forecast.jobs.unemployed*supportRate(game))+'.')
 if(m>=3&&outlook.capacity<target&&p.reserved.housingPlaces<target)advice.push('This layout has room for '+(revised(game.opening)?homePlaces(game,p.reserved):p.reserved.housingPlaces)+' residents. Add connected housing to reach '+target+'.')
 if(outlook.people>=target&&goalNet(forecast)<=0)advice.push('Population reached. Check Money to see which bills exceed income.')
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
  if(h.blocked.some(b=>b.reason==='recruitment'&&growthType(b.building)==='flats'))tips.push('Apartments need an open shop or a ramp.')
  if(h.blocked.some(b=>b.reason==='recruitment'&&b.building==='duplex'))tips.push('Duplex recruitment stalled. '+routeText())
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
  const action=!h.shops?.length?'Open a shop for local work.':!built.regionalAccess?'A ramp could unlock outside jobs.':'Consider public pay and shop demand.'
  tips.push(h.jobs.unemployed+' of '+h.jobs.workers+' workers lacked jobs. '+action)
 }
 const lost=history.filter(r=>r.news.some(s=>s.startsWith('No grocer.'))).length
 if(lost)tips.push('The unsuccessful grocer bid cost '+cashText(60000+lost*55000)+' including penalties. A co-op avoids the bid risk.')

 const reserve=checkpoint||!cashGoal(game)||reserveCash(game)>=cashGoal(game)
 const owed=game.towns[0].debt??0
 if(!reserve)tips.push('The town ended with '+cashText(reserveCash(game))+' after debts. Keep '+cashText(cashGoal(game))+' in reserve by spending less in the last two months.')
 if(owed)tips.push('The bank is still owed '+cashText(owed)+'. An advance costs 10%, so keep a month of bills in cash.')
 const paths=seasonRules(game.opening)&&!checkpoint?seasonProgress(game):null
 if(paths&&!paths.qualified)tips.unshift('In M'+(finalMonth(game)-2)+'–'+finalMonth(game)+', pair household stability with the same job target twice. Try regional orders through a trading shop or connect a ramp and keep a local shop open.')
 const success=(!paths||paths.qualified)&&!game.shortfall&&!missing&&goalNet(h)>0&&reserve
 const level=standing(game),above=standings[level+1]
 if(!checkpoint&&success&&above)tips.unshift('Next level · '+above.name+' needs '+above.residents+' residents and '+cashText(above.net)+' monthly net'+(level===2?' with no bank debt':'')+'. Add connected homes before the final month.')
 const result=!checkpoint&&success&&game.rivalry?.borough?.owner===0?'Regional victory · '+names[game.rivalry.borough.target]+' secured':game.shortfall?'Out of cash':checkpoint?(success?'Neighborhood established':'Checkpoint missed'):success?(revised(game.opening)?standings[standing(game)].name:'Neighborhood thriving'):'Goal missed'
 const missed=[]
 if(missing)missed.push(missing+' residents short')
 if(!reserve)missed.push(cashText(cashGoal(game)-reserveCash(game))+' below reserve')
 if(goalNet(h)<=0)missed.push('Bills met or exceeded income')
 if(paths&&!paths.qualified)missed.push('Needed two qualifying months on one job path. Local '+paths.local+', regional '+paths.regional)
 const headline=game.shortfall?'Not enough cash for next month':missed.length?missed.join(' · '):'All targets met'
 const balance=(goalNet(h)>0?cashText(goalNet(h))+' surplus':cashText(1-goalNet(h))+' needed for more income than bills')+(checkpoint||!cashGoal(game)?'':' · '+cashText(reserveCash(game))+' of '+cashText(cashGoal(game))+' reserve')
 const peak=Math.max(1,...history.map(row=>row.residents))
 const timeline='<div class="monthHistory" aria-label="Population and monthly net by month">'+history.map(r=>
  '<div><small>M'+r.month+'</small><span><i style="width:'+r.residents/peak*100+'%"></i></span><b>'+r.residents+'</b><em class="'+(r.net>0?'positive':'')+'">'+monthlyChange(r.net)+'</em></div>').join('')+'</div>'
 return '<div class="outcome '+(success?'won':'')+'"><b>'+result+'</b><span>'+headline+' · '+balance+'</span></div>'+
  reserveNote(h)+seasonPanel()+
  (checkpoint?'<p>Continue to M'+finalMonth(game)+' for '+practiceTarget(game,true)+' residents'+(cashGoal(game)?', more income than bills and '+cashText(cashGoal(game))+' in reserve':' and more income than bills')+'. Start two-month projects by M'+(finalMonth(game)-1)+'.</p>':'')+
  (tips.length?'<div class="lessons"><b>'+(checkpoint?'Next moves':'For your next town')+'</b><ul>'+tips.slice(0,3).map(t=>'<li>'+t+'</li>').join('')+'</ul></div>':'')+
  (tips.length>3?'<details><summary>More observations</summary>'+tips.slice(3).map(t=>'<p>'+t+'</p>').join('')+'</details>':'')+
  livingSummary(h)+
  '<h3 class="historyTitle">Residents and monthly net</h3>'+timeline+
  (top.residents>top.openingResidents?'<p>Biggest growth · M'+top.month+' added '+(top.residents-top.openingResidents)+' residents.</p>':'')+
  (milestone?'<p>First profitable month · M'+milestone.month+' earned '+cashText(milestone.net)+' after operating costs.</p>':'')
}
function reviewMonth(h,target,checkpoint){
 if(game.campaign&&!checkpoint)return campaignResult(h)
 return goalPair(h.residents,target,h.net,h.month,false,h.supportReserve)+debrief(h,target,checkpoint)+
  '<details><summary>Month '+h.month+' results</summary>'+growthReport(h)+'</details>'
}

function seasonPanel(){
 if(game.campaign)return campaignRules()
 if(!seasonRules(game.opening))return ''
 const path=seasonProgress(game)
 const track=(title,n)=>line((n>=2?'✓ ':'○ ')+title,n+' qualifying '+(n===1?'month':'months'))
 const land=commerceRules(game.opening)?landStatus(game):null
 const growth=land?'<h2>Expand south · City Hall</h2>'+(land.owned?'<p>Rows 13–14 are yours. Striped cells stay public.</p>':'<p>M5–'+(finalMonth(game)-1)+' · $400 for 14 new cells. Requires 9 residents, 30 developed cells and two months above $0.</p><div class="ledger">'+line('Residents',land.people+' / 9')+line('Developed cells',land.used+' / 30')+line('Surplus months',land.surplus+' / 2')+'</div>')+
  '<p>A workshop takes two months. Connect a street and sign one employer in Business as construction finishes. A workshop entirely on the south strip offers more jobs.</p>':''
 return '<h2>Two ways to win · M'+(finalMonth(game)-2)+'–'+finalMonth(game)+'</h2><p>In at least two of the last three months, meet the same job target while half or more of your households cover essentials without drawing on savings.</p>'+
  '<div class="ledger">'+track('Local · 15 residents working in town',path.local)+track(earnedGoal(game)?commuterTarget+' earn more away and shop here':'Regional · 8 residents working outside',path.regional)+
  path.rounds.map(r=>line('M'+r.month+' · '+r.stable+'/'+r.count+' stable',r.local+' local · '+r.outside+' outside'+(earnedGoal(game)?' · '+r.betterPay+' better offers · '+r.spentHere+' count':'')+(r.localMet?' ✓ local':'')+(r.regionalMet?' ✓ regional':''))).join('')+'</div>'+
  (earnedGoal(game)?'<p>Commuters count only if an available local job they could take paid less after taxes and travel, and their household bought something in town that month. No local offer means no credit.</p>':'')+
  (newDeals(game)?'<h2>Take control · Expand</h2><p>Open a ramp and an employer, then recruit in a rival town. Hold two of three shares for three months — 10% of their residents, 40% of their shopping or 35% of their paid work time. Announce a bid by Month 15. Finish with a borough and meet the neighborhood goals for a regional victory.</p>':'')+
  (eventRules(game.opening)?'<p>Regional events begin in M7, M10, M13 and M15. Use the alert to respond in the first month. Rivals shows their previous decisions.</p>':'')+
  '<p>From M7, a trading shop can take regional orders in Business to hire locally. A ramp opens outside jobs and lets families move either way.</p>'+
  '<p>Finish M'+finalMonth(game)+' with at least 28 residents, more income than bills and $1,000 after debt. New arrivals enter the household count next month.</p>'+growth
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
 return '<div class="ledger">'+summary+'</div><p>Last month · M'+latest.month+'. '+(e&&game.opening.turn===e.start?'New responses stay hidden until you submit plans.':'')+'</p>'
}

// Keep the first checkpoint fixed after month four. Later milestones use current progress.
function matchGoals(month,residents,estimate,end){
 const panel=$('matchGoals')
 const enabled=eventRules(game.opening)
 panel.hidden=!enabled
 document.body.classList.toggle('matchLayout',enabled)
 if(!enabled)return
 const last=finalMonth(game),path=seasonProgress(game),land=landStatus(game)
 const checkpoint=game.history.find(h=>h.month===4)
 const early=practiceTarget(game,false),target=practiceTarget(game,true)
 const score=goalNet(estimate),reserve=reserveCash(game),floor=cashGoal(game)
 const stat=(label,value,met)=>'<div class="goalStat"><span>'+label+'</span><b class="'+(met?'reached':'')+'">'+(met?'✓ ':'')+value+'</b></div>'
 const section=(title,body,current=false)=>'<section class="goalStep'+(current?' currentStep':'')+'"><h3>'+title+'</h3>'+body+'</section>'
 if(game.campaign)return campaignGoals(section,stat)
 const reached=checkpoint&&checkpoint.residents>=early&&goalNet(checkpoint)>0
 const people=checkpoint?.residents??residents,net=checkpoint?goalNet(checkpoint):score
 const challenge=game.history.some(h=>h.orders.includes('challenge-C'))
 const summary=section('Month 4 · Practice',checkpoint?stat('Checkpoint',reached?'Met':'Missed',reached):
  stat('Residents',people+' / '+early,people>=early)+stat('Above $0',monthlyChange(net),net>0),!checkpoint)+
  section('Months 14–16 · Jobs',stat('15 work here',path.local+' / 2',path.local>=2)+stat(earnedGoal(game)?'or '+commuterTarget+' earn more away & shop here':'or 8 away',path.regional+' / 2',path.regional>=2)+
  '<small>Half must cover bills without savings</small>',month>=last-2&&!path.qualified)+
  section('Month 16 · Finish',stat('Residents',residents+' / '+target,residents>=target)+stat(end?'Above $0':'Above $0 · forecast',monthlyChange(score),score>0)+
  stat('After bank debt',cashText(reserve),reserve>=floor)+'<small>Keep '+cashText(floor)+' or more</small>',!!checkpoint&&month<last-2)+
  (newDeals(game)?section('Expand · Takeover',game.rivalry?.borough?stat('Owner',names[game.rivalry.borough.owner],game.rivalry.borough.owner===0):game.rivalry?.notice?stat('Bid closes','M'+(game.rivalry.notice.announced+1),false):stat('Best streak',Math.min(3,Math.max(0,...(game.history.at(-1)?.competition??[]).filter(row=>row.rival===names[0]).map(row=>row.closes)))+' / 3',false)+'<small>Hold 2 of 3 targets · See Expand</small>'): '')+
  section('Optional',stat('South land',land.owned?'Owned':'Months 5–15',land.owned)+stat('Challenge',challenge?'Started':'By Month 14',challenge)+
  '<details><summary>Higher scores</summary><p>32 residents · $300 net<br>36 residents · $375 net and no bank debt</p></details>')
 $('goalSteps').innerHTML=summary
 $('allGoals').onclick=showGoals
 $('progressLink').textContent='All goals ↗'
 $('progressLink').onclick=showGoals
}
