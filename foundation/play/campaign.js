function lengthPicker(){
 const lengths=[16,...campaignLengths]
 return '<div class="lengthPicker"><b>Match length</b><div>'+lengths.map(n=>{
  const current=n===duration&&(!scenario||scenario==='standard'||campaignMode&&!townMode&&!regionalMode)
  const url=n===16?'?scenario=standard':'?scenario=campaign&amp;months='+n
  return '<a href="'+url+'" '+(current?'aria-current="page"':'')+'>'+n+' months</a>'
 }).join('')+'</div><small>Separate saves on this device. <a href="?scenario=town">Practice expansion from Month 17 ↗</a></small><p><b>Regional competition</b> · Separate saves<br><a href="?scenario=region&amp;start=town">Try Month 17</a> · <a href="?scenario=region&amp;months=36">36 months</a> · <a href="?scenario=region">60 months</a></p></div>'
}
const pathAdvice=[
 'Recruit employers or expand your shops. Only filled local jobs count.',
 'Keep local jobs available and offer places to shop. Only workers who chose a better outside offer and spent here count.',
 'Open a highway ramp, add shops and compete on retail tax. Sales count before tax.',
 'Recruit across the highway and win two influence measures for three months. Keep them through your bid and defend your borough.'
]
const pathLabels=['Local jobs','Earn away, shop here','Visitor sales','Control']
function choosePath(){
 dialog('Campaign goals',campaignRules(true),'Done')
 for(const button of $('body').querySelectorAll('[data-track]'))button.onclick=()=>{
  const index=Number(button.dataset.track)
  if(save.track===index)delete save.track
  else save.track=index
  $('modal').close()
  render()
 }
}
function campaignRules(interactive=false){
 const c=game.campaign,score=campaignScore(game),last=finalMonth(game)
 const checks=stageChecks(game)
 return '<h2>'+stageNames[c.stage]+' · Month '+(game.finished?game.history.at(-1).month:game.opening.turn)+' of '+last+'</h2>'+
  (checks.length?'<h3>Next · '+stageNames[c.stage+1]+'</h3>'+checks.map(s=>line((s.ok?'✓ ':'')+s.name,s.value+' / '+s.need)).join('')+
   '<p>Promotions use completed months. Profit here is income after bills and scheduled payments.</p>':'<p>All promotions earned. Defend your territory.</p>')+
  '<h3>To win at Month '+last+'</h3>'+score.checks.map(s=>line(s.name,s.ok?'✓ Met':'Needed')).join('')+
  '<h3>Choose a path · M'+(last-2)+'–'+last+'</h3><p>Meet the same target twice. In each qualifying month at least half of households must cover bills without using savings.</p>'+
  (interactive&&!game.finished?'<p>Track one in Goals. You can still win on any path.</p>':'')+
  score.paths.map((p,i)=>'<div class="pathRow">'+line((p.qualified?'✓ ':'')+pathLabels[i],p.count+' / 2')+
   '<small>'+p.name+' · '+campaignValue(i,p.value)+' / '+campaignValue(i,p.need)+' last month</small>'+
   '<p>'+pathAdvice[i]+'</p>'+(interactive&&!game.finished?'<button data-track="'+i+'" aria-pressed="'+(save.track===i)+'">'+(save.track===i?'Stop tracking':'Track '+pathLabels[i])+'</button>':'')+'</div>').join('')+
  (score.current?line('Households covering bills',score.current.stable?'✓ At least half':'Below half'):'')+
  campaignYears()+
  '<p>Commuters need a better offer than a local job and must shop here. The takeover path requires a borough at the finish.</p>'+
  (regionalMode?'<h3>Regional competition from M17</h3><p>Rivals can host job fairs and bid for control. Check Expand for their moves. In People, fund programs that affect where families move. Monthly regional costs are $16 per resident above 32 and $75 per parcel beyond two.</p>':'')+
  '<h3>What opens next</h3>'+stageNames.slice(1).map((name,i)=>'<p><b>'+name+'</b> · '+stageRewards[i+1]+'</p>').join('')+
  '<p>Reach Village for the land market. Use Expand to buy parcels, connect roads and recruit across the highway. Meet two influence targets for three consecutive months, then hold them through a bid. Three weak months can cost you a borough.</p>'+
  '<p>Events return every three months from M18. Building and financing deadlines follow the match length.</p>'+lengthPicker()
}
function campaignGoals(section,stat){
 const c=game.campaign,h=game.history.at(-1),last=finalMonth(game)
 const checks=stageChecks(game),next=stageNames[c.stage+1],score=campaignScore(game)
 const progress=checks.map(x=>stat(x.name,x.value+' / '+x.need,x.ok)).join('')

 const lead=score.paths[save.track]??score.paths.reduce((a,b)=>a.count>b.count||a.count===b.count&&a.value/a.need>=b.value/b.need?a:b)
 const i=score.paths.indexOf(lead)
 const first=game.opening.turn<=2
 const focus=save.track===undefined||game.finished?'':'<button id="focusPath">'+['Find employers','Check jobs','Review shops','View rivals'][i]+' ↗</button>'
 $('goalSteps').innerHTML=section(stageNames[c.stage]+' · '+c.parcels.length+' / 4 parcels',
  (regionalMode&&game.opening.turn===17?'<small>Rivals now compete for jobs and shoppers. Fund public programs in People. See growth costs in Money.</small>':regionalMode&&game.opening.turn===1?'<small>Regional competition starts in M17.</small>':townMode&&game.opening.turn===17?'<small>Two parcels and a ramp are open. Try a tower on G13, sign an employer in Business or recruit in Expand.</small>':'')+
  (first?'<small>Start with homes and a street beside the park. Aim for Village.</small>':'')+
  (next?'<h4>Next · '+next+'</h4>'+progress:'<small>Defend your boroughs.</small>'),true)+
  section('Win in M'+last,stat('Residents',(h?.residents??0)+' / 48',h?.residents>=48)+
  stat('Requirements',score.checks.filter(v=>v.ok).length+' / '+score.checks.length,score.checks.every(v=>v.ok))+
  (h||save.track!==undefined?stat(pathLabels[i],campaignValue(i,lead.value)+' / '+campaignValue(i,lead.need),lead.value>=lead.need):'')+
  (score.recent.length?stat('Qualifying months',lead.count+' / 2',lead.qualified):'')+
  (score.current&&!score.current.stable&&h.residents>0?'<small>Fewer than half of households covered bills.</small>':'')+'<small>M'+(last-2)+'–'+last+' · Jobs, commuters, visitors or control. Open Info for all targets.</small>')+
  (competitionWarning()?'<button class="rivalWarning" id="seeThreat">'+competitionWarning()+' Expand ↗</button>':'')+focus+(c.stage&&save.track!==3&&!competitionWarning()?'<button id="openLand">Expand territory ↗</button>':'')
 if($('seeThreat'))$('seeThreat').onclick=()=>switchWorkspace('expand')
 if($('focusPath'))$('focusPath').onclick=()=>i===1?$('jobs').click():switchWorkspace(i===3?'expand':'business')
 if($('openLand'))$('openLand').onclick=()=>switchWorkspace('expand')
 $('allGoals').onclick=showGoals
 $('progressLink').textContent='Campaign goals ↗'
 $('progressLink').onclick=showGoals
}
function campaignResult(h){
 const score=campaignScore(game)
 const missing=score.checks.filter(x=>!x.ok).map(x=>x.name)
 if(!score.path)missing.push(score.paths[3].count>=2?'Keep control through the final month':'Qualify twice on the same path')
 return '<div class="outcome '+(score.won?'won':'')+'"><b>'+(game.shortfall?'Out of cash':score.won?'Victory · '+score.paths.filter(p=>p.qualified).map(p=>p.name).join(' + '):'Campaign ended')+'</b>'+
  '<span>'+(game.shortfall?cashText(game.shortfall)+' short before receipts':missing.join(' · ')||'All targets met')+'</span></div>'+
  line('Residents',h.residents)+line('Cash after debt',cashText(reserveCash(game)))+
  line('Boroughs controlled',h.controlled??0)+game.campaign.promotions.map(p=>line(stageNames[p.stage],'M'+p.month)).join('')+
  '<details><summary>Final scorecard</summary>'+campaignRules()+'</details><details><summary>Monthly report</summary>'+growthReport(h)+'</details>'
}
function landMarket(end){
 const offers=districtOffers(game),choices=end?[]:options(game)
 const cells=offers.map(p=>{
  const offer=choices.find(o=>o.id==='land-'+p.id),selected=!!offer&&queued(offer.id)
  const status=selected?'Planned':p.owned?'Owned':p.issue||'Available'
  return '<div class="parcel '+(p.owned?'owned':selected?'selected':!p.issue?'ready':'')+'"><strong>'+p.name+'</strong><small>'+p.range+' · '+p.cells.length+' cells</small>'+
   '<span>'+status+'</span>'+(offer?controlButton({...offer,name:'Buy'}):!p.owned?'<small>'+cashText(p.price*100)+'</small>':'')+'</div>'
 }).join('')
 return pane('Land market · '+game.campaign.parcels.length+' of 4',
  '<div class="districtMap"><div class="districtEdge">Your neighborhood · A1–L12</div>'+cells+'<div class="districtEdge highway">Regional highway</div></div>'+
  '<small>One parcel per month. Prices rise after each purchase. Extend a street from your existing grid next month. Stripes mark public or unowned land.</small>')
}
function employerBoard(end){
 const current=activeEmployers(game)
 const choices=end?[]:options(game)
 const jobs=game.history.at(-1)?.jobs?.slots.filter(s=>s.sector==='lease')??[]
 const away=game.campaign.contracts.filter(t=>t.host&&t.end>=game.opening.turn)
  .map(t=>line(employers.find(f=>f.id===t.id).name,names[t.host]+' · M'+t.start+'–'+t.end)).join('')
 const active=current.map(f=>line(f.name+(f.end===game.opening.turn?' · ending now':''),'M'+f.start+'–'+f.end)).join('')
 const cards=end||game.opening.turn>=finalMonth(game)?'':tenantMarket(game).map(f=>{
  const offer=choices.find(o=>o.id==='lease-'+f.id)
  const grant=choices.find(o=>o.id==='lease-'+f.id+'-grant')
  return '<div class="employerOffer"><b>'+f.name+'</b> · '+f.jobs+' jobs at '+cashText(f.pay*100)+
   '<small>'+f.needs+(f.issue?.startsWith('Already')||f.issue==='Signed elsewhere'?'':' · Decide by M'+f.deadline+' · Hiring M'+(game.opening.turn+1)+'–'+f.end)+'</small>'+
   (offer&&grant?'<small>Against '+names[f.rival]+'. Workforce, services and wage tax matter. You pay even if you lose.</small>'+controlButton({...offer,name:'Bid'})+controlButton({...grant,name:'Boost bid'}):offer?controlButton({...offer,name:'Sign'}):'<small>'+f.issue+' · '+cashText(f.fee*100)+'</small>')+'</div>'
 }).join('')
 return pane('Employers · '+current.length+' active',active+away+
  (jobs.length?line('Last month’s hires',jobs.reduce((n,s)=>n+s.filled,0)+' / '+jobs.reduce((n,s)=>n+s.count,0)):'')+
  (cards?'<small>New offers every three months. Hosts must be connected. Companies pay wages from next month. Your town keeps wage tax on filled jobs.</small>'+cards:''))
}
function boroughPanel(end){
 const choices=end?[]:options(game)
 const btn=id=>controlButton(choices.find(o=>o.id===id))
 return boroughs(game).filter(b=>b.owner===0).map(b=>pane(names[b.target]+' · Your borough',
  line('Wage tax',b.tax+'%')+line('Last tax transfer',cashText(b.transfer??0))+
  line('Weak months',b.weak+' / 3')+
  '<p>You receive 20% of taxes. Three weak months restore independence.</p>'+
  (b.joined?'<small>Shared hiring and services active.</small>':btn('join-'+b.target))+
  [6,9,12].map(t=>btn('rate-'+b.target+'-'+t)).join(''),b.weak>0)).join('')
}

function campaignValue(i,value){return i===2?cashText(value):value}
function campaignYears(){
 const years=game.history.filter(h=>h.month%12===0)
 if(!years.length)return ''
 return '<details><summary>Year by year</summary>'+years.map(h=>{
  const last=game.history[h.month-13]
  const growth=h.residents-(last?.residents??0)
  const year=game.history.slice(h.month-12,h.month)
  const sales=year.reduce((n,r)=>n+r.economy.visitingSales,0)
  const local=year.reduce((n,r)=>n+r.jobs.local,0)
  const stable=year.filter(r=>campaignRound(r).stable).length
  return '<h4>Year '+h.month/12+' · '+h.residents+' residents ('+(growth>0?'+':'')+growth+')</h4>'+
   line('Average local workers',Math.round(local/12))+line('Visitor sales',cashText(sales))+
   line('Months half of households covered bills',stable+' / 12')+
   line('Rivals controlled',h.controlled)+line('Closing cash',cashText(h.cash))
 }).join('')+'</details>'
}

function transitPanel(end){
 const route=game.campaign.transit
 const active=route&&route.end>=game.opening.turn
 const last=game.history.at(-1)?.bus
 const sales=last?'<details><summary>Shopping last month</summary>'+
  (last.target?line(names[last.target]+' spent here',cashText(last.incoming))+line('Our residents spent there',cashText(last.outgoing)):line('Residents spent here',cashText(last.local)))+
  '<small>All purchases along the route, including trips people would have made anyway.</small></details>':''
 if(end||active)return route?pane('Bus · '+(route.target?names[route.target]:'Local'),line('Service','M'+route.start+'–'+route.end)+sales):''
 const routes=transitOptions(game)
 if(routes[0].issue)return pane('Shopping buses','<p>'+routes[0].issue+'. Routes run for six months.</p>'+sales)
 const choices=options(game)
 const trading=game.history.at(-1)?.competition??[]
 const compare=routes.slice(1).map(r=>{
  const name=names[r.target]
  return '<tr><th>'+name+'</th><td>'+cashText(trading.find(row=>row.origin===name)?.spent??0)+'</td><td>'+cashText(trading.find(row=>row.rival===name)?.spent??0)+'</td></tr>'
 }).join('')
 return pane('Shopping buses','<p>Pay once for six months. A local bus helps keep spending here. A highway bus can bring customers or send them away.</p>'+
  '<table><caption>Last month’s shopping</caption><thead><tr><th>Town</th><th>They spent here</th><th>We spent there</th></tr></thead><tbody>'+compare+'</tbody></table>'+
  routes.map(r=>r.issue?line(names[r.target],r.issue):controlButton(choices.find(o=>o.id===r.id))).join('')+sales)
}

function importantResult(h){
 const previous=game.history.at(-2)
 return h.month<=4||h.month%12===0||h.month>=finalMonth(game)-2||h.residents<h.openingResidents||
  h.bankChange>0||h.net<=(h.installments??0)+h.supportReserve||h.controlled!==previous?.controlled||
  h.orders.some(id=>/^(lease-|bid-|challenge-|bus-|land-|illicit|benefit|picnic)/.test(id))||
  h.news.some(s=>/^(Growth ·|Employer ·)|can now bid|can bid for|regained independence|Bus service ended/.test(s))
}
function campaignMilestones(h){
 const list=game.campaign.promotions.filter(p=>p.month===h.month).map(p=>stageNames[p.stage]+' reached')
 if(h.month%12===0)list.push('Year '+h.month/12+' complete')
 if(h.month>=finalMonth(game)-2){
  const round=campaignRound(h)
  if(!round.stable)list.push('Too few households covered bills')
  else list.push(...pathLabels.filter((_,i)=>round.met[i]).map(label=>label+' qualified'))
 }
 return list
}
