function parkLink(){
 const b=parkBooking(game),current=save.orders.find(isFundraiser)
 if(b.used)return '<p><b>Park fundraiser · Year '+b.year+'</b><br>'+fundraisers[b.used.fundraiser.id].name+' held M'+b.used.month+' · '+monthlyChange(b.used.fundraiser.profit)+' net. '+(b.next<=finalMonth(game)?'Available again in M'+b.next+'.':'No more this game.')+'</p>'
 if(!b.connected)return '<p>Connect a street to the park to hold a fundraiser.</p>'
 return '<button class="civicOffer" data-civic="Park">'+(current?fundraisers[current].name+' planned · Review':'Park fundraiser · Compare events')+' ↗</button>'
}
function showFundraisers(){
 const b=parkBooking(game),current=save.orders.find(isFundraiser),other=save.orders.filter(id=>!isFundraiser(id))
 const p=draft(game,other),town=game.towns[0]
 const people=game.opening.households.filter(h=>h.home.seat==='A').reduce((n,h)=>n+h.size,0)
 const shop=!!(town.tenant||town.lease===game.opening.turn)&&p.live.sites.some(s=>s.id==='market'&&s.connected)
 const entries=Object.entries(fundraisers)
 const row=(label,fn,style='')=>'<tr class="'+style+'"><th scope="row">'+label+'</th>'+entries.map(([id,f])=>'<td>'+fn(f,id)+'</td>').join('')+'</tr>'
 function planButton(f,id){
  let error=''
  try{draft(game,[...other,id])}catch(e){error=e.message}
  const verb=id===current?'Remove':current?'Switch':'Plan'
  return '<button data-park="'+id+'" aria-label="'+verb+' '+f.name+'" '+(error?'disabled':'')+'>'+verb+'</button>'+(error?'<small>'+error+'</small>':'')
 }
 const revenue=(id,n)=>monthlyChange(fundraiserReturn(id,n,shop).profit)
 const example=Math.min(20,people)
 dialog('Park fundraiser · Year '+b.year,
  '<p>One fundraiser per calendar year across both choices. One action this month. Free entry. Metro pays for every guest. You have '+cashText(p.free)+' available.</p>'+
  '<table class="leaseTable" id="parkChoices"><thead><tr><th>This month</th><th>Family picnic</th><th>Benefit concert</th></tr></thead><tbody>'+
  row('Best audience',(_,id)=>id==='picnic'?'Nearby families':'Music fans & visitors')+
  row('Upfront cost',f=>cashText(f.cost))+row('Per guest',f=>cashText(f.rate))+
  row('Capacity',f=>f.capacity+' guests')+row('Break even',(_,id)=>fundraiserTarget(id,shop)+' guests')+
  row('Net at '+example+' guests',(_,id)=>revenue(id,example),'leaseEstimate')+
  row(p.live.regionalAccess?'Sold-out net':'Local profit ceiling',(f,id)=>revenue(id,p.live.regionalAccess?f.capacity:Math.min(people,f.capacity)))+
  row('One action',planButton)+'</tbody></table>'+
  '<p><b>25% chance of heavy rain.</b> Turnout can collapse. You could lose the full cost and still use this year’s event.</p>'+
  '<p>'+people+' residents. '+(p.live.regionalAccess?'Outside families can visit.':'Without highway access, only locals can attend.')+' '+(shop?'Your trading shop unlocks an extra $2 per guest from Metro at 16 guests.':'A trading shop unlocks a sponsor bonus at 16 guests.')+'</p>'+
  '<p>Regional press can lift turnout. Roadwork, heat and competing events can deter locals. Examples exclude extra shop taxes. '+(b.next<=finalMonth(game)?'Next year starts M'+b.next+'.':'This is the final year.')+'</p>','Done')
 $('parkChoices').onclick=e=>{
  const btn=e.target.closest('button')
  if(!btn||btn.disabled)return
  const id=btn.dataset.park
  const next=current===id?other:[...other,id]
  draft(game,next)
  save.orders=next
  $('modal').close()
  render()
 }
}
