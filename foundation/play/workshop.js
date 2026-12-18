// Compare both offers against the same vacancy, without reading next month's rolls.
function workshopPanel(plan){
 const t=game.towns[0],m=game.opening.turn
 const site=plan.reserved.map.buildings.find(b=>b.id==='workshop')
 if(!site||t.firm||!commerceRules(game.opening))return ''
 const current=save.orders.find(isFirm)
 const other=save.orders.filter(id=>!isFirm(id))
 const offers=options(game,0,other).filter(o=>isFirm(o.id))
 const header='<h3>Workshop · '+footprint(site).range+'</h3>'
 if(!offers.length){
  const pending=plan.pending.find(w=>w.id==='workshop')
  const why=m>=finalMonth(game)?'Hiring would start after the last month.':pending?
   'Construction finishes in M'+pending.due+'. Connect a street by then to review leases.':
   'Connect a street along any side. Offers appear the month after the street opens.'
  return header+'<p>'+why+'</p>'
 }
 const base=draft(game,other)
 const comparison=compareEmployers(game,base,save.tax)
 const cols=offers.map(o=>{
  let issue=''
  try{draft(game,[...other,o.id])}catch(e){issue=e.message}
  return {id:o.id,price:o.price,issue,...comparison[o.id]}
 })
 const row=(title,cell,style='')=>'<tr class="'+style+'"><th scope="row">'+title+'</th>'+cols.map(c=>'<td>'+cell(c)+'</td>').join('')+'</tr>'
 const button=c=>{
  const active=c.id===current
  const verb=active?'Remove':current?'Switch':'Plan'
  return '<button data-firm="'+c.id+'" aria-label="'+verb+' '+firms[c.id].name+'" '+(c.issue?'disabled':'')+' class="'+(active?'selectedLease':'')+'">'+verb+'</button>'+(c.issue?'<small>'+c.issue+'</small>':'')
 }
 return header+'<p>One tenant through M'+finalMonth(game)+'. Hiring begins M'+(m+1)+'. '+cashText(base.free)+' available before the grant.</p>'+
  '<table class="leaseTable"><thead><tr><th scope="col">Compare</th>'+cols.map(c=>'<th scope="col">'+firms[c.id].name+(current===c.id?'<small>Planned</small>':'')+'</th>').join('')+'</tr></thead><tbody>'+
  row('One-time grant',c=>cashText(c.price))+
  row('Monthly pay per worker',c=>cashText(firms[c.id].pay*100))+
  row('Who can work',c=>c.id==='mill'?'Any worker':'Skilled primary workers')+
  row(save.orders.includes('retrain')?'Eligible after training':'Eligible now',c=>c.eligible+(c.eligible===1?' worker':' workers'))+
  row('Estimated hires',c=>c.filled+' of '+c.capacity,'leaseEstimate')+
  row('Change in local jobs',c=>(c.jobs>0?'+':'')+c.jobs)+
  row('Wage tax change / mo',c=>monthlyChange(c.tax),'leaseEstimate')+
  row('One action',button)+'</tbody></table>'+
  '<p><b>Leave vacant</b> · Keep your cash and action. Upkeep is '+cashText(site.upkeep)+'/mo with or without a tenant.</p>'+
  '<details><summary>How to read these estimates</summary><p>Compared with leaving this site vacant at '+save.tax+'% wage tax. Hiring can pull residents from other jobs, so each hire may not add a job or increase taxes. The employer pays wages.</p>'+
  '<p>Uses current households and connected sites at this close. Includes planned retraining, excludes temporary construction and shipment crews. Moves, new job offers and freight delays can change the outcome.</p></details>'+
  '<p>Change or remove your choice until you submit plans.</p>'
}
$('workshopPanel').onclick=e=>{
 const button=e.target.closest('[data-firm]')
 if(!button||button.disabled)return
 const id=button.dataset.firm,other=save.orders.filter(o=>!isFirm(o))
 const next=save.orders.includes(id)?other:[...other,id]
 draft(game,next)
 save.orders=next
 render()
 $('workshopPanel').querySelector('[data-firm="'+id+'"]')?.focus({preventScroll:true})
}
