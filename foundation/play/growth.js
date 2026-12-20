function growthTile(b,x,y,w,h,d){
 const clinic=b.type==='clinic'
 const title=clinic?'Services':b.type==='tower'?'Tower':b.type==='flats'?'Flats':label(b.id)
 const connected=d.sites.find(a=>a.id===b.id)?.connected
 const last=game.history.at(-1)?.shops?.find(s=>s.id===b.id)
 const value=!connected?'No road':b.type==='tower'?'9 homes':b.type==='flats'?'4 homes':clinic?b.servicePlaces+' places':last?cashText(last.sales):'Needs 8'
 const hint=last?'<title>'+title+' · Month '+game.history.at(-1).month+' sales before tax · '+cashText(last.sales)+'</title>':''
 return '<g>'+hint+rect(x+2,y+2,w-4,h-4,clinic?'#44829a':'#bd7851',6)+tag(x+w/2,y+h/2-15,title)+tag(x+w/2,y+h/2+15,value)+'</g>'
}
function retailReport({p,h,end,m,built}){
 const stores=p.reserved.map.buildings.filter(satellite)
 if(!stores.length&&!h?.shops?.some(r=>r.id!=='market'))return ''
 const people=game.opening.households.filter(h=>h.home.seat==='A').reduce((n,h)=>n+h.size,0)
 const sites=stores.map(b=>{
  const site=built.sites.find(s=>s.id===b.id)
  const status=queued('replace-'+b.id)?'Demolition planned':queued('improve-'+b.id)?'Upgrade planned':!site?'Under construction':!site.connected?'Needs street access':people<8?'Needs 8 residents':b.improved?'Upgraded':'Open'
  return line(label(b.id)+' · '+footprint(b).range,status)
 }).join('')
 const sales=(h?.shops??[]).map(row=>{
  const b=built.map.buildings.find(b=>b.id===row.id)
  const upkeep=h.maintenance.find(item=>item.id===row.id)?.cost??0
  const prior=game.history.at(-2)?.shops?.find(item=>item.id===row.id)
  const change=prior?monthlyChange(row.sales-prior.sales)+' vs M'+(h.month-1):'First month'
  return '<details class="shopTotals"><summary>'+row.name+' · '+(b?parcelAddress(b):'Closed')+' · '+cashText(row.sales)+' sales'+
   '<small>'+change+' · '+cashText(row.visitors)+' from visitors</small></summary>'+
   line('Local sales',cashText(row.sales-row.visitors))+line('Visitor sales',cashText(row.visitors))+
   line('Households served',row.buyers)+line('Retail tax kept',cashText(row.tax))+line('Building upkeep',cashText(-upkeep))+
   line('Tax less upkeep',monthlyChange(row.tax-upkeep))+'<small>Excludes shared rent and wage taxes.</small></details>'
 }).join('')
 const shop=h?.economy?.shop
 return pane('Retail across town',sites+(sales?'<h4>Month '+h.month+' · Sales before tax</h4>'+sales+line('Retail jobs',h.jobs.slots.find(s=>s.sector==='shop')?.filled??0)+line('Combined profit',cashText(shop.profit))+line('Sales tax',cashText(h.sales)):'')+
  '<p>Map amounts show last month’s sales before tax. Shops share payroll and supplies, so profit is shown for all shops together.</p>'+
  (!end?actionLink('redevelop','Upgrade or demolish'):''))
}
function openRenewal(){
 const choices=options(game,0,save.orders)
 const map=game.opening.seats[0].neighborhood
 const items=map.buildings.filter(b=>b.id!=='park').map(b=>{
  const people=game.opening.households.filter(h=>h.home.seat==='A'&&h.home.building===b.id)
  const actions=choices.filter(o=>o.id==='replace-'+b.id||o.id==='improve-'+b.id||b.id==='services'&&o.id==='expand')
  const title=label(b.id)+' · '+footprint(b).range
  const summary=(b.improved?'Upgraded · ':'')+(b.homes?people.length+' of '+b.homes+' homes occupied · ':b.servicePlaces?b.servicePlaces+' service places · ':'')+cashText(b.upkeep)+'/mo'
  const buttons=actions.map(o=>{
   const selected=queued(o.id)
   let why=''
   if(!selected)try{draft(game,[...save.orders,o.id])}catch(e){why=e.message}
   const demolition=o.id.startsWith('replace-')
   return '<div><button aria-label="'+(selected?'Remove plan for ':demolition?'Demolish ':'Upgrade ')+title+'" data-change="'+o.id+'" '+(why?'disabled':'')+'>'+(selected?'Remove plan':(demolition?'Demolish':'Upgrade')+' · '+cashText(o.price))+'</button><small> '+(why||o.detail)+'</small></div>'
  }).join('')
  return '<section class="dealCard"><b>'+title+'</b><p>'+summary+'</p>'+(buttons||'<small>'+(b.id==='services'?(game.towns[0].expanded?'Main center already upgraded.':'Connect the main center to upgrade it once.'):b.improved?'Already upgraded.':b.id==='workshop'?'A signed workshop can be upgraded after it opens.':'Signed main leases run through the end of the game.')+'</small>')+'</section>'
 }).join('')
 dialog('Upgrade or demolish','<p>One action per property. Changes take effect next month. To clear several sites, add each to your plan. The park and main service center stay in place.</p>'+ (items||'<p>Complete a building first.</p>'),'Done')
 for(const button of $('body').querySelectorAll('[data-change]'))button.onclick=()=>{
  $('modal').close()
  choose(button.dataset.change)
 }
}
