// The active screen is local UI state. Changing screens never edits an order.
let workspace='town'
function homeDescription(h){
 const block=game.opening.seats[0].neighborhood.buildings.find(b=>b.id===h.home.building)
 return householdLabel(h)+(block?' · '+footprint(block).range+(block.homes>1?' · Unit '+(h.home.unit+1):''):'')
}
function pane(title,html,alert=false){
 return '<section class="sheet'+(alert?' attention':'')+'"><h3>'+title+(alert?'<span>! Check</span>':'')+'</h3><div>'+html+'</div></section>'
}
function actionLink(key,text){
 return '<button data-tool="'+key+'">'+text+' ↗</button>'
}
function financeView(ctx,f){
 const {h,estimate:e,m,end}=ctx
 const {plan:p,schedule,debt,cash,free,gap,credit,repayment,advance,fee,projectedDebt,outstanding,loans}=f

 const closed=game.finished,failed=!!game.shortfall
 const bank=failed?'<p>Month '+m+' needed '+cashText(gap)+' beyond cash. The bank could cover up to '+cashText(credit)+'.</p>':
  gap>credit?'<p>Find '+cashText(gap-credit)+' more before the bank can cover the rest. Review recovery options or lower public pay.</p>':
  advance?'<p>The bank will automatically cover '+cashText(advance)+' when you end the month. The fee is '+cashText(fee)+'.</p>':''
 const bankInfo=line('Bank debt now',cashText(debt))+(closed?'':line('Maximum bill coverage',cashText(credit))+
  (gap>credit?line('Still needed',cashText(gap-credit)):line('Automatic advance this month',cashText(advance))+
   (fee?line('One-time fee · 10%',cashText(fee)):'')+(repayment?line('Automatic repayment',cashText(-repayment)):'')+
   line('Debt after this plan',cashText(projectedDebt))))+
  '<p>No application needed. When you end a month short on bills, the bank covers the gap up to the limit and adds a 10% fee. It takes spare cash before taxes arrive in later months.</p>'+
  (game.campaign?'<p>Project credit uses last month’s property tax, 75% of wage tax and 50% of retail tax. It shares the bank limit. Each advance costs 10%. Early loan payoffs require cash.</p>':'<p>This money can’t fund new construction.</p>')
 const housingInfo=end?'':m+housingTerms[0]<=finalMonth(game)?
  '<p>Choose a home in Living Space, then pick a loan under “Pay for construction” on the map. Pay '+(game.balance?.down??10)+'% down.</p>'+actionLink('homes','Choose a home'):
  '<p>New housing loans need at least '+housingTerms[0]+' repayment months. The last start was Month '+(finalMonth(game)-housingTerms[0])+'.</p>'
 const scheduleBody=schedule.length?
  '<table><thead><tr><th>Month</th><th>Homes</th><th>Street</th><th>Highway</th><th>Total</th></tr></thead><tbody>'+
  schedule.map(r=>'<tr><th>'+r.due+'</th>'+[r.housing,r.street,r.highway,r.total].map(n=>'<td>'+(n?cashText(n):'—')+'</td>').join('')+'</tr>').join('')+
  '</tbody></table>'+line('Total still due',cashText(outstanding))+
  '<p>'+(closed?'Amounts outstanding when play ended.':'Includes this month’s installments and draft commitments. Down payments are in orders.')+'</p>':
  '<p>No scheduled repayments.</p>'
 const contracts=loans.map((l,i)=>'<details class="moneyDetail" id="loanDetail'+i+'"><summary>'+l.name+' · '+(l.address??('Month '+l.start))+' · '+cashText(housingBalance([l],m-1))+' left</summary>'+
  (l.quote?'<p>Early payoff planned for this month.</p>':line('Original loan',cashText(l.principal))+line('Fixed fee',cashText(l.fee))+line('Early payoff rate',(l.penalty??0)+'%'))+l.payments.map((n,i)=>line('Month '+(l.start+i+1)+(l.start+i+1<m?' · paid':''),cashText(n))).join('')+payoffButton(l,i,m,end)+'</details>').join('')
 const cashFlow=h?line('Income minus bills',monthlyChange(h.net))+(h.installments?line('Loan and road payments',cashText(-h.installments)):'')+line('New orders',cashText((h.installments??0)-h.projects))+line('Other payments',monthlyChange(h.other))+bankLine(h)+
  line('Change in cash',monthlyChange(cashChange(h)))+line('Closing balance',cashText(h.cash)):'<p>Actual cash flow appears after Month 1.</p>'
 const outlook=p&&!end&&schedule.length?debtOutlook(game,p,save.tax):null
 const netAfter=e.net-(p?.installment??0)
 const jump=(id,name)=>'<button class="moneyLink" data-money="'+id+'">'+name+' ↗</button>'
 const row=(name,value,id)=>line(id?jump(id,name):name,cashText(value))
 const drawer=(id,title,body)=>'<details class="moneyDetail" id="'+id+'"><summary>'+title+'</summary>'+body+'</details>'
 const period=game.finished?'At close':save.orders.length?'Including planned commitments':'At start of month'
 const owed=debt+outstanding
 const billDetails=p?line('Services and utilities',cashText(p.base-jobSupport(game)-p.growthBill))+
  (p.growthBill?line('Regional costs',cashText(p.growthBill))+'<small>$16 per resident above 32 and $75 per parcel beyond two. Based on the start of the month.</small>':'')+
  (p.service.saved?'<small>Includes '+cashText(p.service.saved)+' saved on '+p.service.covered+' service places.</small>':'')+
  (p.sharedSaving?line('Shared services saved',cashText(p.sharedSaving)):'')+line('Job support',cashText(jobSupport(game)))+
  p.live.map.buildings.filter(b=>b.upkeep).map(b=>line(label(b.id)+' · '+footprint(b).range,cashText(b.upkeep))).join('')+
  line('Bills before staffing savings',cashText(p.bills))+
  p.chosen.map(o=>line(o.name,cashText(o.price))).join('')+
  line('Plans and down payments',cashText(p.cost-p.installment))+
  line('Contract holds',cashText(p.held+p.reserve)):''
 const detailPayments=loans.map((l,i)=>{
  const amount=housingPayment([l],m)
  return amount?row(l.name+' · '+(l.address??'M'+l.start)+(l.quote?' · early payoff':' · payment '+(m-l.start)+' of '+l.term),-amount,'loanDetail'+i):''
 }).join('')+(p?.streetDue?row('Street installment',-p.streetDue,'scheduleDetail'):'')+
  (p?.highwayDue?row('Highway installment',-p.highwayDue,'scheduleDetail'):'')
 const available=p?(p.rescueCash?row('Recovery money',p.rescueCash):'')+
  row('Bills reserved',-p.bills,'billDetail')+
  (p.cost>p.installment?row('Plans and down payments',p.installment-p.cost,'billDetail'):'')+
  (p.reserve+p.held?row('Contract holds',-p.reserve-p.held,'billDetail'):'')+
  detailPayments+'<div class="moneyTotal">'+row(free<0?'Short before taxes':'Cash after bills',free)+'</div>'+
  (p.funding?row('Additional project credit',p.funding,'bankDetail')+row('Spending room including credit',Math.max(0,p.spendable)):'')+
  (repayment?row('Bank takes unused cash',-repayment,'bankDetail'):'')+bank:''
 const amounts=schedule.reduce((s,r)=>({housing:s.housing+r.housing,roads:s.roads+r.street+r.highway}),{housing:0,roads:0})
 const position='<small>'+period+' · cash and debt only</small>'+row('Cash on hand',cash)+
  row('Bank debt',-debt,'bankDetail')+
  row('Housing payments left',-amounts.housing,'scheduleDetail')+
  (amounts.roads?row('Road payments left',-amounts.roads,'scheduleDetail'):'')+
  '<div class="moneyTotal">'+row('Cash less all debt',cash-owed)+'</div>'+
  '<small>Includes future installments and fees. Only payments due now reduce this month’s spending money.</small>'
 const earnings=row('Property tax',e.property,'taxDetail')+row('Wage tax kept',e.tax,'taxDetail')+
  row('Retail tax',e.sales??0,'taxDetail')+(game.taxes?row('Service tax',e.serviceTax??0,'taxDetail'):'')+(e.rentIncome?row('Shop rent',e.rentIncome,'taxDetail'):'')+
  (e.boroughIncome?row('Borough tax share',e.boroughIncome):'')+
  row('Services and upkeep',-e.operations,p?'billDetail':null)+
  row('Income minus bills',e.net)+(!end&&p.installment?row('Payments due',-p.installment,'scheduleDetail'):'')+
  (!end?'<div class="moneyTotal">'+row('After scheduled payments',netAfter)+'</div><small>Before new purchases, bank activity and one-time events.</small>':'')+
  actionLink('ledger','Monthly history')
 const breakdown=drawer('scheduleDetail','Repayment schedule','<div class="paymentTable">'+scheduleBody+'</div>'+
   (outlook?paymentWarning(outlook):'')+housingInfo)+contracts+
  drawer('bankDetail','Bank borrowing and repayment',bankInfo)+
  (p?drawer('billDetail','Bills and planned purchases',billDetails):'')+
  drawer('taxDetail','Taxes and shop rent',(game.taxes&&!end?'<p>Wages '+save.tax+'% · Retail '+salesRate(game)+'% · Services '+serviceRate(game)+'%</p><p>'+propertyNote(game)+'</p>':'')+monthlyLedger(e)+(game.balance?'<p>Town rent is '+game.balance.rent+'% of sales up to the rent already paid by shops.</p>':'')+
    actionLink('business','Business sales')+actionLink('jobs','Wages')+(!end&&m>=3?actionLink('City Hall','Tax settings'):''))+
  drawer('cashDetail',h?'Cash changes · M'+h.month:'Cash changes',cashFlow+(h?actionLink('reports','Monthly reports'):''))+
  actionLink('economy','Household budgets')+(game.balance?actionLink('admin','Admin'):'')
 return '<div class="sheetGrid"><div>'+pane('Balance sheet',position)+
  (p?pane((failed?'Unpaid bills':'Spending money')+' · M'+m,row('Starting cash',cash)+available,!!gap||failed):'')+
  recoveryPanel(ctx)+cashChoices(ctx)+'</div><div>'+
  pane('Monthly income and expenses · '+(e.estimated?'M'+e.month+' estimate':'M'+e.month+' actual'),earnings,(end?e.net:netAfter)<0)+
  pane('Details',breakdown)+'</div></div>'
}
function propertyStatus(ctx,id){
 const {p,built,t,m,end,h}=ctx
 const site=p.reserved.map.buildings.find(b=>b.id===id)
 if(!site)return null
 const existing=built.sites.find(s=>s.id===id)
 const finish=[...(p.pending??[]),...(p.finished??[]),...t.work].find(w=>w.id===id)?.due
 const workshop=id==='workshop',tenant=workshop?(t.firm?firms[t.firm.id].name:''):t.depot?'Parcel depot':t.tenant
 const offer=save.orders.find(o=>workshop?workshopOffer(o):incentive(o)||o==='guarantee'||isShopLease(o))
 const connected=!!existing?.connected
 const ready=workshop&&!end&&options(game).some(o=>workshopOffer(o.id))
 const open=workshop?t.firm?.opens:t.depot??t.lease
 const shop=h?.economy?.shop
 const status=offer?'Offer planned':!existing?'Construction · Month '+finish:!connected?'No street':open&&open>m?'Opening Month '+open:tenant|| (t.lease?'Co-op · Month '+t.lease:'Vacant')
 const issue=!offer&&((!!existing&&(!connected||(!tenant&&(workshop||!t.lease))))||ready||(!workshop&&!!shop&&(shop.profit<0||h.economy.shortStock>0)))
 return {site,workshop,existing,status,issue,connected,tenant,finish,offer,ready}
}
function businessView(ctx,properties){
 const {m,end,h,t,laborView}=ctx
 const opts=end?[]:options(game,0,save.orders)
 const slot=sector=>laborView?.slots.find(s=>s.sector===sector)
 const staffing=sector=>{
  const j=slot(sector)
  return line('Jobs filled'+(end?'':' · estimate'),(j?.filled??0)+' / '+(j?.count??0))+line('Monthly wages'+(end?'':' · estimate'),cashText(j?j.filled*j.pay*100:0))
 }
 const review=(title)=>end?'':actionLink('Business',title)
 function propertyCard(info,index){
  const title=index?'Workshop':'Shop'
  if(!info){
   const project=opts.find(o=>o.id===(index?'workshop':'market'))
   return pane(title,'<p>No property built.</p><p>'+(index?'Lease a connected workshop to a mill or design studio for local jobs.':'Build Vacant Business Space beside a street first. A grocer bid won’t build it for you.')+'</p>'+
    (project?actionLink('build-'+project.id,'Build · '+cashText(project.price)):''))
  }
  const {site,workshop,existing,status,connected,tenant,finish,offer,ready}=info
  let details=line('Status',status)+line(existing?'Monthly upkeep':'Upkeep when open',cashText(site.upkeep))
  if(!workshop){
   details+='<p>Main storefront · one tenant. Smaller shops use separate sites.</p>'
   if(existing&&connected&&m===bidMonth(game)&&!end)details+='<p><b>Ready for the grocer.</b> Your bid uses this building. If your town wins, the grocer opens here next month.</p>'
  }
  if(!workshop&&!end&&newDeals(game)&&opts.some(o=>isShopLease(o.id)))details+=shopOffers()
  else if(!workshop&&t.depot)details+=staffing('depot')+'<p>Uses the whole shop for shipping. No retail sales. Freight delays can reduce shifts.</p>'
  else if(offer)details+='<p>'+opts.find(o=>o.id===offer)?.name+' in your draft.</p>'+review('Review offer')
  else if(existing&&!connected)details+='<p>Extend a street to any edge to activate this property.</p>'+(!end?actionLink('roads','Plan street'):'')
  else if(workshop&&!tenant){
   details+=ready?'<p>'+(opts.some(o=>o.id==='millLater')?'The mill can pay for setup if you wait two extra months.':ctx.p.free<15000?'The cheapest offer needs '+cashText(15000-ctx.p.free)+' more.':'Choose an employer now. Hiring begins next month.')+'</p>'+review('Compare employers'):
    !existing?'<p>Review employers in Month '+finish+' with a street connected.</p>':
    '<p>'+(game.finished?'This workshop earned nothing. Hire an employer when construction finishes.':pause()?'Continue to review employers.':'Hiring would start after the game ends.')+'</p>'
   if(existing)details+=line('Spent while empty',cashText(game.history.reduce((n,r)=>n+(r.maintenance.find(b=>b.id==='workshop')?.cost??0),0)))
  }else if(workshop){
   details+=staffing(t.firm.id)
   const filled=slot(t.firm.id)?.filled??0,capacity=workshopJobs(ctx.built.map,t.firm.id)
   details+=line('Jobs at full strength',capacity+' jobs')+
    '<p>'+(t.firm.opens>m?'Hiring begins in Month '+t.firm.opens+'.':filled<capacity?(t.firm.id==='studio'?'Look for skilled workers or offer training.':'Check competing wages, available workers and freight disruptions.'):'Fully staffed. Watch wages and worker retention.')+'</p>'+actionLink('jobs','Review staffing')
  }else if(!tenant){
   details+=t.lease?'<p>Co-op lease signed.</p>':!existing?'<p>Connect a street. Recruitment begins after completion.</p>':
    game.finished?'<p>No tenant traded here.</p>':m<bidMonth(game)?'<p>Bid for the grocer in Month 3.</p>':m>=finalMonth(game)?'<p>Too late to open a new lease.</p>':
    '<p>'+(m===bidMonth(game)?'Bids close this month.':'Lease to a co-op to start trading next month.')+'</p>'+review('Review tenant options')
  }else{
   const e=h?.economy,s=e?.shop
   if(!h?.shops?.some(row=>row.id!=='market'))details+=staffing('shop')
   if(s&&!h.shops?.some(row=>row.id!=='market'))details+='<h4>Month '+h.month+' · Actual</h4>'+line('Local sales',cashText(s.sales-e.visitingSales))+line('Visitor sales',cashText(e.visitingSales))+
    line('Shop profit',monthlyChange(s.profit))+line('Town sales tax',cashText(h.sales))+
    line('Tax less upkeep',monthlyChange(h.sales-(h.maintenance.find(b=>b.id==='market')?.cost??0)))+
    (e.shortStock?'<p>Missed '+e.shortStock+' orders due to limited stock.</p>':'')+actionLink('economy','Sales and expenses')
   else if(!s)details+='<p>Sales appear after the first trading month.</p>'
   if(t.sharedShop)details+='<p>The co-op keeps half the sales tax. Your town gets '+(salesRate(game)/2)+'% of sales.</p>'
   if(t.deal)details+=line('Incentive',packages[t.deal].name)
   if(!end)details+='<p>'+(ctx.built.regionalAccess?'Regional visitors can shop here.':'A ramp can bring shoppers in or send them elsewhere.')+'</p>'
  }
  return '<div tabindex="-1" data-property="'+(index?'workshop':'market')+'">'+pane(title+' · '+footprint(site).range,details,info.issue)+'</div>'
 }
 const opportunities=opts.filter(o=>['dispatch','office','packing'].includes(o.id))
 const contracts=['office','provider','repairs','utilities','contract','packing','cleanup'].filter(k=>slot(k)).map(k=>line(jobNames[k],slot(k).filled+' / '+slot(k).count+' jobs')).join('')
 return '<div class="sheetGrid"><div>'+(game.campaign?employerBoard(end):'')+demandCard()+propertyCard(properties[0],0)+retailReport(ctx)+propertyCard(properties[1],1)+'</div><div>'+flowPanel(h)+
  (!end?actionLink('regularRoad',queued('street')?'Edit regular road':'Plan regular road'):'')+pane('Other local jobs',contracts||'<p>No other business positions this month.</p>')+
  pane('Opportunities',opportunities.map(o=>'<p><b>'+o.name+'</b><br>'+o.detail+'</p>').join('')+
   (!end&&m>=3?review('Manage business offers'):'')+(!opportunities.length?'<p>Available contracts depend on connected services and trading businesses.</p>':'')+
   actionLink('jobs','Jobs and wages'))+'</div></div>'
}

function surveyAdvice(){
 const poll=save.polls?.at(-1)
 if(!poll)return ''
 const ideas={
  saving:'Compare property tax relief and wage tax in City Hall.',
  park:'Check the grid for shorter street routes from homes to the park.',
  work:'Review vacant sites and employer offers in Business.',
  shop:'Check the storefront for a tenant and a street connection.',
  services:'Check service capacity before adding homes. Build or expand the service center.',
  office:'Review office contracts and design studio staffing in Business.',
  music:'Look for evening concerts in City Hall.',
  museum:'Review museum exhibits at the service center.',
  quiet:'Keep new road projects away from occupied homes.'
 }
 const max=Math.max(...poll.votes)
 return poll.topics.filter((_,i)=>poll.votes[i]===max).map(t=>'<p><b>'+surveyTopics[t]+' · '+max+' of '+poll.households+'</b><br>'+ideas[t]+'</p>').join('')
}
function flowPanel(h){
 if(!h)return pane('Live · Shop · Work','<p>After Month 1, compare residents who stayed, new arrivals, shopping and jobs.</p>')
 const f=townFlows(h)
 return pane('Live · Shop · Work · Month '+h.month,
  line('Stayed / left',f.stayed+' / '+f.left)+line('Arrivals',f.incoming+' · '+f.rivals+' from rivals')+
  line('Spent here / away',cashText(f.local)+' / '+cashText(f.away))+line('Visitor sales',cashText(f.visiting))+
  line('Work here / away',f.localJobs+' / '+f.outsideJobs)+
  (h.regional?line('Workers recruited from rivals',h.competition.filter(p=>p.rival===names[0]).reduce((sum,p)=>sum+(p.hires??0),0))+'<small>Includes recorded cross-town hiring. Sales before tax.</small>':'<small>Shop sales before tax. We can’t yet track workers coming in.</small>'))
}
function residentsView(ctx,r){
 const {h,end,built}=ctx
 const meter=(value)=>'<div class="goalMeter"><i style="width:'+Math.round(100*value)+'%"></i></div>'
 const indicator=(title,value,detail,good=.75,low=.5)=>{
  const state=value===null?'Waiting':value<low?'Low':value<good?'Watch':'Good'
  return '<div class="signal '+state+'"><div class="row"><b>'+title+'</b><strong>'+state+(value===null?'':' · '+Math.round(100*value)+'%')+'</strong></div>'+
   (value===null?'':meter(value))+'<small>'+detail+'</small></div>'
 }
 const stats=h?.economy.standards,j=h?.jobs
 const openings=j?.slots.filter(s=>!s.outside).reduce((n,s)=>n+s.count-s.filled,0)??0
 const recruitment=h?.blocked.some(a=>a.reason==='recruitment')
 const health=indicator('Quality of life · estimate',r.quality,h?.regional?'All 15 conditions before moves in M'+h.month+'.':h?.blackMarket?'Black market · 15 points lost to lower trust.':r.quality===null?'Needs a full month of household data.':'Based on six measured conditions. See all 15 below.')+
  indicator('Families covering bills',r.stability,stats?.count?stats.stable+' of '+stats.count+' households covered essentials without using savings.':'No completed household budgets yet.')+
  indicator('Employment',r.employmentRate,j?.workers?(j.workers-j.unemployed)+' of '+j.workers+' workers employed.':'No workers reported yet.',.85,.6)+
  (j?line('Unfilled local positions · M'+h.month,openings)+actionLink('jobs','Job details'):'')+
  indicator('Room for more residents',r.capacity?Math.max(0,1-r.people/r.capacity):null,r.capacity?r.people+' of '+r.capacity+' places used.':'Connect the park to a street.',.25,.1)+
  '<details><summary>All 15 living conditions</summary><p>'+(h?.regional?'These estimates count equally in the town average. Families give different weight to each one when comparing homes.':'The estimate averages the six percentages. Other factors don’t count yet.')+'</p>'+
  r.factors.map(([name,value,note],i)=>{
   const prev=game.history.at(-2)?.regional?.conditions.values[i]
   const delta=typeof value==='number'&&prev!==undefined?Math.round(100*value)-Math.round(100*prev):0
   return line(name,typeof value==='number'?Math.round(100*value)+'%'+(delta?' ('+(delta>0?'+':'')+delta+' pts)':''):value??'Unmeasured')+(note?'<small>'+note+'</small>':'')
  }).join('')+'</details>'
 const bands=['Under 18','18–34','35–54','55–64','65 and older']
 const demographicsBody=r.people?line('Residents',r.people)+line('Households',r.count)+'<h4>Age groups · estimated</h4>'+
  r.ages.map((n,i)=>line(bands[i],n)+meter(n/r.people)).join('')+
  '<small>Estimated ages stay with residents. They don’t affect choices yet.</small>'+
  '<h4>Household sizes</h4>'+Object.entries(r.sizes).map(([n,num])=>line(n+(n==='1'?' person':' people'),num)).join(''):'<p>Who lives here appear when residents move in.</p>'
 const history=save.polls?.length
 const survey=history?surveyAdvice()+'<details><summary>All responses</summary>'+surveyHistory()+'</details><small>Next survey in Month '+(save.polls.at(-1).month+surveyInterval)+'.</small>':
  end||!r.count?'<p>'+(end?'No survey conducted.':'Welcome your first households to run a survey.')+'</p>':
  '<p>Ask one priority question. Choose a preset or write your own. Each household votes once.</p>'+actionLink('surveyNow','Ask a question')+'<small>Free · Once per five years</small>'
 const homes=built.map.buildings.filter(b=>b.homes).map(b=>{
  const filled=game.opening.households.filter(f=>f.home.seat==='A'&&f.home.building===b.id).length
  const blocked=h?.blocked.find(a=>a.building===b.id)
  const reason=!built.sites.find(s=>s.id===b.id)?.connected?'Needs street access':blocked?.reason==='services'?'Needs '+blocked.size+' service places · '+blocked.room+' free':blocked?.reason==='recruitment'?recruitmentHint(game,built,b.id):blocked?.reason==='size'?'Household too large':'Empty · Check demand and services'
  return line(footprint(b).range+' · '+label(b.id),filled+' / '+b.homes)+(filled<b.homes?'<small>'+reason+'</small>':'')
 }).join('')
 return '<div class="sheetGrid"><div>'+pane('How residents are doing',health+actionLink('households','Household details'),residentWarning(r))+
 pane('Homes in use',(homes||'<p>No completed homes.</p>')+(recruitment?'<p>Open jobs are not required for move-in.</p>'+(!end?actionLink('business','Check shops')+actionLink('roads','Check highway access'):''):''),recruitment)+'</div><div>'+programPanel(end)+flowPanel(h)+pane('Ask residents',survey)+pane('Who lives here',demographicsBody)+'</div></div>'
}
function residentWarning(r){
 return r.count>0&&(r.capacity-r.people<1||r.stability!==null&&r.stability<.5||r.employmentRate!==null&&r.employmentRate<.6||r.quality!==null&&r.quality<.5)
}
function renderWorkspace(ctx){
 const enabled=eventRules(game.opening)
 $('workspaceNav').hidden=!enabled
 if(!enabled){workspace='town';$('workspace').hidden=true;document.body.classList.remove('reviewMode');return}
 const {p,h,m,end,estimate}=ctx
 const f=financeOverview(game,save.orders),r=residentOverview(game)
 const sites=['market','workshop'].map(id=>propertyStatus(ctx,id))
 const alerts={expand:!!competitionWarning()||!!game.rivalry?.notice||h?.competition?.some(v=>v.origin===names[0]&&v.held>0||v.rival===names[0]&&v.closes>=3&&!boroughs(game).some(b=>names[b.target]===v.origin)),finance:f.gap>0||f.debt>0||!!h&&estimate.net-(end?0:p.installment)<0,
  business:sites.some(s=>s?.issue)||!!game.campaign&&activeEmployers(game).some(f=>f.end===m),residents:residentWarning(r)||h?.blocked.some(a=>a.reason==='recruitment')}
 const active=workspace!=='town'
 if(newDeals(game)&&!end&&shortOfMoney(game)&&workspace!=='finance'){
  const help=f.advance?'Auto advance '+cashText(f.advance):f.gap>f.credit?'Over bank limit':'Ways to recover'
  $('status').innerHTML+='<button id="moneyHelp">'+help+' ↗</button>'
  $('moneyHelp').onclick=()=>switchWorkspace('finance')
 }
 if(takeoverMode){
  $('status').innerHTML+='<small>Takeover trial · Separate save</small>'
 }
 if(game.recoveryTrial){
  $('status').innerHTML+='<small>Recovery trial</small>'
  if(!end&&workspace!=='finance'&&recoveryState(game).available){
   $('status').innerHTML+='<button id="trialLink">'+(p.rescueCash?'Review offer':'Get help')+' ↗</button>'
   $('trialLink').onclick=()=>switchWorkspace('finance')
  }
 }
 document.body.classList.toggle('reviewMode',active)
 $('workspace').hidden=!active
 for(const button of $('workspaceNav').querySelectorAll('button')){
  const key=button.dataset.page,issue=!!alerts[key]
  button.setAttribute('aria-pressed',String(key===workspace))
  button.classList.toggle('flag',issue)
  button.textContent=button.dataset.name+(issue?' !':'')
  button.setAttribute('aria-label',button.dataset.name+(issue?' · Needs attention':''))
  button.onclick=()=>switchWorkspace(key)
 }
 if(!end){
  const incident=$('eventDetails')
  if(incident)$('goal').replaceChildren(incident)
  else if(m>2)$('goal').textContent=ctx.residents>=r.capacity?'Services are full. Check Residents.':ctx.built.homes?'':'Connect housing to a street.'
  const quick=m===heatMonth(game)?[...$('event').querySelectorAll('button')].find(b=>b.textContent.includes('cooling center')):$('event').querySelector('[data-civic="Survey"]')
  if(quick&&m===heatMonth(game))quick.textContent='Heat wave · Open cooling center ↗'
  $('event').replaceChildren(...(quick?[quick]:[]))
 }
 $('monthlyNet').onclick=()=>switchWorkspace('finance')
 if($('residentOverview'))$('residentOverview').onclick=()=>switchWorkspace('residents')
 if(!active)return
 const title={finance:'Money',business:'Business',residents:'People',expand:'Expand'}[workspace]
 const content=workspace==='expand'?expansionView(ctx,sites):workspace==='finance'?financeView(ctx,f):workspace==='business'?businessView(ctx,sites):residentsView(ctx,r)
 $('workspace').innerHTML='<div class="sheetHeading"><h2>'+title+'</h2><span>Month '+(end?h.month:m)+(game.finished?' · Final':end?' · Checkpoint':' · Planning')+'</span></div>'+content
 $('workspace').onclick=e=>{
  const pay=e.target.closest('[data-payoff]')
  if(pay)return reviewPayoff(f,Number(pay.dataset.payoff))
  const detail=e.target.closest('[data-money]')?.dataset.money
  if(detail){
   const target=$(detail)
   target.open=true
   target.querySelector('summary').focus({preventScroll:true})
   target.scrollIntoView({block:'center'})
   return
  }
  const control=e.target.closest('[data-control]')?.dataset.control
  if(control)return choose(control)
  if(handleShopOffer(e))return
  const recovery=e.target.closest('[data-recovery]')?.dataset.recovery
  if(recovery==='cleanup')return choose('cleanup',true)
  if(recovery)return chooseRecovery(recovery)
  const key=e.target.closest('[data-tool]')?.dataset.tool
  if(!key)return
  if(['finance','business','residents','town','expand'].includes(key))return switchWorkspace(key)
  if(key==='regularRoad'){
   switchWorkspace('town')
   if(queued('street')||options(game).some(o=>o.id==='street')&&save.orders.length<actionLimit(game))return drawStreets()
   return notice(options(game,0,save.orders,true).find(o=>o.id==='street')?.locked||'Remove a plan to free an action.')
  }
  if(key==='homes'||key==='roads'||key.startsWith('build-')){
   const section=key==='homes'?'Living Space':key==='roads'?'Roads':'Businesses'
   switchWorkspace('town')
   const findSection=()=>document.querySelector('#list [data-section="'+section+'"]')
   if(!findSection()&&save.availableOnly){save.availableOnly=false;render()}
   const target=findSection()
   if(!target)return
   target.open=true
   target.scrollIntoView({block:'nearest'})
   if(key.startsWith('build-'))placeSite(key.slice(6))
   return
  }
  if(key==='redevelop')return openRenewal()
  if(key==='admin')return openAdmin()
  if(key==='ledger')return openBudget(true)
  if(key==='economy')return openBudget('economy')
  if(key==='surveyNow')return openSurvey()
  if(key==='households')return openResidents()
  if(key==='jobs'||key==='reports')return $(key).click()
  document.querySelector('#departments [data-group="'+key+'"]').click()
 }
}
function switchWorkspace(key){
 workspace=key
 render()
 $('workspace').scrollTop=0
 if(matchMedia('(max-width:800px)').matches)window.scrollTo(0,0)
}
function cashChange(h){return h.net+h.other-h.projects+(h.bankChange??0)+(h.rescueCash??0)}
function bankLine(h){
 return (h.rescueCash?line('Recovery money',monthlyChange(h.rescueCash)):'')+(h.bankChange?line(h.bankChange>0?'Borrowed from bank':'Repaid bank',monthlyChange(h.bankChange)):'')
}
function expansionView(ctx,sites){
 const {m,end,h,built}=ctx,land=landStatus(game),a=progress(game,save.orders)
 const rows=h?.competition??[]
 const number=(n,k)=>n==null?'—':(n>=takeoverThresholds[k]?'✓ ':'')+Math.floor(n*100)+'%'
 const cards=names.slice(1).map(name=>{
  const won=rows.find(v=>v.origin===name),lost=rows.find(v=>v.rival===name)
  const row=(text,key)=>'<tr><th>'+text+'</th><td>'+number(won?.[key],key)+'</td><td>'+number(lost?.[key],key)+'</td></tr>'
  return pane(name,'<table><thead><tr><th>Share</th><th>To us</th><th>To them</th></tr></thead><tbody>'+
   row('Residents · 10%','people')+row('Spending · 40%','spending')+row('Work · 35%','work')+'</tbody></table>'+
   (won?.spent!==undefined?line('Their shoppers spent here',cashText(won.spent))+line('Our shoppers spent there',cashText(lost.spent)):'')+
   (won?.totalMinutes!==undefined?line('Hired here / hired there',won.hires+' / '+lost.hires):'')+
   line('Our streak / theirs',Math.min(3,won?.closes??0)+' / '+Math.min(3,lost?.closes??0))+
   (won?.evidence?'<details><summary>How the shares were calculated</summary><p>Of their residents, '+won.evidence.people.numerator+' of '+won.evidence.people.denominator+' moved here in three months. Last month they spent '+cashText(won.spent)+' here out of '+cashText(won.evidence.spending.denominator)+' at tracked shops.'+(won.totalMinutes?' They worked '+won.minutes/60+' of '+won.totalMinutes/60+' paid hours here.':'')+'</p></details>':'')+
   rivalPlans(names.indexOf(name),end)+
   (name===names[1]&&partnerActive(game,save.orders)?'<p>Millbrook has one influence point and 25% of wage taxes from its investment.</p>':'')+
   (lost?.people>=.1||lost?.spending>=.4?'<p>'+name+' is drawing away '+(lost.people!==null&&lost.people>=takeoverThresholds.people?'residents':'spending')+'.</p>':''),!!lost?.held)
 }).join('')
 const homes=game.opening.households.filter(f=>f.home.seat==='A').length
 const vacant=built.homes-homes
 const link=(key,text)=>end?'':actionLink(key,text)
 const goal=land.owned?'South land purchased':m>15?'Land offer closed':land.ready?'South land available':'Buy the south land'
 const steps=!built.regionalAccess?'<p>Connect a street to D8, then build the access road and a ramp. Residents can travel both ways.</p>'+link('roads','Roads'):
  '<p>Your highway is open. Give visitors a reason to stay.</p>'
 return '<div class="sheetGrid"><div>'+controlStatus(end)+(game.campaign?boroughPanel(end):'')+pane('Attract rivals’ residents',steps+
  line('Empty homes',vacant)+line('Room for more residents',Math.max(0,built.servicePlaces-ctx.residents))+
  (!vacant?link('homes','Build homes'):'')+(!h?.shops?.length?link('business','Attract shoppers'):'')+
  (!sites[1]?.tenant?link('business','Find an employer'):''))+
  (game.campaign?landMarket(end)+transitPanel(end):pane(goal,land.owned?'<p>14 new cells added.</p>':line('Residents',land.people+' / 9')+line('Cells in use',land.used+' / 30')+
   line('Months earning more than bills',land.surplus+' / 2')+'<p>Months 5–15 · $400 for 14 cells.</p>'+(m>=5&&m<=15?link('City Hall','City Hall'):'')))+
  pane('Challenge Northgate',a.attempted?'<p>'+(a.last||'Challenge started.')+'</p>':
   '<p>Start by Month '+lastChallenge(game)+'. Open a ramp and put up '+cashText(challengeFee(game)*100)+'. Draw more people than you lose in three months or Northgate keeps the money.</p>'+
   (m>=3?link('Rivals',a.planned?'Review challenge':'Check requirements'):''))+'</div><div>'+
  regionComparison(h)+'<div class="rivalKey"><b>Who’s gaining ground?</b><p>Hold any two targets against one rival for three months to open a bid. Keep both through the decision. A dash means no data.</p>'+
  '<details><summary>How to read this</summary><p>To us shows their share coming here. To them shows our share going there. Moves cover three months. Spending and paid work time cover last month. Recruit through a highway link for six months. Rivals can hire your workers too. One recruiting campaign can run at a time. '+(game.campaign?'Join services after a takeover to keep hiring there while recruiting elsewhere.':'Only one borough relationship can run at a time.')+'</p></details></div>'+cards+'</div></div>'
}

function recoveryPanel({end,m}){
 if(!game.recoveryTrial)return ''
 const state=recoveryState(game),current=save.orders.find(isRecovery)
 if(state.signed||!state.available||end){
  const result=game.history.flatMap(h=>h.news).find(n=>n.startsWith('Recovery · Inspectors')||n.startsWith('Recovery · The stalls'))
  return pane('Recovery trial',state.signed?'<b>'+recoveryOffers[state.signed].name+'</b><p>'+(result?.slice(11)??(state.active?'Residents trust the town less. Inspectors may visit in Month '+(m+2-state.age)+'.':'Offer used.'))+'</p>':'<p>Offers closed.</p>',state.active&&!end)
 }
 return pane('Recovery trial · Pick one or pass',
  '<p>One action. The money arrives before bills. Spend it on jobs or another way to earn steady income.</p>'+
  Object.entries(recoveryOffers).filter(([id])=>id!=='partner').map(([id,o])=>{
   const removing=current===id
   const issue=recoveryError(id)
   return '<h4>'+o.name+' · '+monthlyChange(o.amount)+'</h4><p>'+(id==='illicit'?
    'For three months, residents trust you less. Your town loses 15 quality of life points and shops may lose customers. A 1 in 3 chance of a $450 fine in Month '+(m+2)+'.':
    'A sponsor pays once. No fine or loss of trust.')+'</p>'+
    '<button data-recovery="'+id+'" '+(issue?'disabled':'')+'>'+(removing?'Remove':current?'Switch to':'Plan')+' '+(id==='illicit'?'black market':'sponsorship')+'</button>'+(issue?'<small>'+issue+'</small>':'')
  }).join('')+'<p>Your main game is saved separately.</p>',!current)
}
function recoveryOrders(id){
 const other=save.orders.filter(t=>!isRecovery(t))
 return save.orders.includes(id)?other:save.orders.some(isRecovery)?save.orders.map(o=>isRecovery(o)?id:o):[...other,id]
}
function recoveryError(id){
 try{draft(game,recoveryOrders(id));return ''}catch(e){return save.orders.some(isRecovery)?'Remove plans that need this money first.':e.message}
}
function chooseRecovery(id){
 const next=recoveryOrders(id)
 draft(game,next)
 save.orders=next
 render()
}

function paymentWarning({next,worst}){
 if(!next)return ''
 const row=r=>line('M'+r.month+' after '+cashText(r.payments)+' in payments',monthlyChange(r.after))
 return '<div class="paymentRisk'+(worst.after<0?' danger':'')+'"><b>Monthly net · no new residents</b>'+
  row(next)+(worst.month!==next.month?row(worst):'')+
  '<small>Monthly estimate with today’s demand, scheduled loan and road payments, and upkeep as buildings open. Excludes future changes in staffing, events and bank fees.</small></div>'
}
function demandCard(compact=false){
 const d=shopDemand(game)
 if(!d)return ''
 const title='Shopping demand · M'+d.month
 const advice=!d.stores?'An open shop can capture resident spending.':d.risk?'Another shop may split current sales. More residents or visitors could support it.':
  d.jobs>=d.capacity?'Sales could support more retail space.':d.away>=d.missing?'Winning back spending from rivals could support another job.':'Look for more customers before adding space.'
 const brief=line('Sales here · from visitors',cashText(d.sales)+' · '+cashText(d.visiting))+
  line('Spent in rival towns',cashText(d.away))+'<p>'+advice+'</p>'
 if(compact)return '<div class="paymentRisk"><b>'+title+'</b>'+brief+'</div>'
 return pane(title,brief+
  (d.stores?line('Active shops',d.stores)+line('Jobs sales can support / capacity',d.jobs+' / '+d.capacity)+
  line('Sales to next job',cashText(d.missing)):'')+
  '<small>Each $250 in sales supports one retail job if there’s space and cash. Spending at outside suppliers is excluded.</small>')
}

function payoffButton(l,i,m,end){
 if(end||m<=l.start||m>=l.start+l.term)return ''
 return '<button data-payoff="'+i+'">'+(l.quote?'Cancel early payoff':'Pay off early')+'</button>'
}
function reviewPayoff(f,index){
 const loan=f.loans[index],m=game.opening.turn
 const key=loanKey(loan)
 const next=loan.quote?game.payoffs.filter(k=>k!==key):[...(game.payoffs??[]),key]
 function applyPlan(){
  save.payoffs=game.payoffs=next
  render()
 }
 if(loan.quote)return applyPlan()
 const q=payoffQuote(loan,m),left=f.free+q.current-q.cost
 dialog('Pay off '+loan.name+' · '+loan.address+'?',
  line('Regular payment due now',cashText(q.current))+line('Remaining principal after payment',cashText(q.principal))+
  line('Early payoff fee · '+(loan.penalty??0)+'%',cashText(q.penalty))+
  line('Total due this month',cashText(q.cost))+line('Future fees waived',cashText(q.waived))+
  line(q.saved<0?'Extra cost to pay early':'Total saved',cashText(Math.abs(q.saved)))+
  line('Available after bills and payoff',cashText(left))+
  (left<0?'<p class="notice">Short by '+cashText(-left)+'. The bank won’t fund early payoff.</p>':'<p>Replaces this month’s installment and cancels future payments when you submit. No action used.</p>'),
  'Plan payoff',applyPlan,'Back')
 $('accept').disabled=left<0
}
