function controlButton(o){
 if(!o)return ''
 const selected=queued(o.id)
 let reason=''
 if(!selected)try{draft(game,[...save.orders,o.id])}catch(e){reason=e.message}
 const amount=o.liability?' · Hold '+cashText(o.liability):o.price?' · '+cashText(o.price):''
 return '<button data-control="'+o.id+'" '+(reason?'disabled':'')+'>'+(selected?'Remove · ':'')+o.name+amount+'</button>'+(reason?'<small>'+reason+'</small>':'')
}
function controlStatus(end){
 if(!newDeals(game))return ''
 const n=game.rivalry?.notice,b=game.rivalry?.borough,c=campaignActive(game)
 const choices=end?[]:options(game)
 const action=id=>controlButton(choices.find(o=>o.id===id))
 const warning=game.history.at(-1)?.competition?.find(row=>row.origin===names[0]&&row.closes>=2)
 if(n)return pane(n.target===0?'Defend your town · Month '+(n.announced+1):'Public bid · decision in Month '+(n.announced+1),
  '<b>'+names[n.bidder]+' → '+names[n.target]+'</b>'+line('Maximum price held',cashText(n.reserve))+
  '<p>The bidder needs two measures through this month or the bid fails. The target keeps the purchase price. Unused funds return to the bidder.</p>'+
  (n.target===0?'<p>Defend your town by keeping jobs and spending here.</p>'+action('stayLocal'):'<p>The rival can offer better local jobs. Employment raises the price.</p>'),true)
 if(b&&(!game.campaign||b.owner!==0)){
  const ours=b.owner===0
  const town=game.opening.seats[b.target]
  const pop=game.opening.households.filter(h=>h.home.seat===town.id).reduce((n,h)=>n+h.size,0)
  return pane(ours?names[b.target]+' · Your borough':names[b.owner]+' controls your town',
   line('Residents in borough',pop)+line('Price paid in Month '+b.since,cashText(b.paid))+line('Borough wage tax',b.tax+'%')+
   line('Last tax transfer',monthlyChange(game.history.at(-1)?.boroughIncome??0))+
   '<p>The owner sets wage tax and receives 20% of taxes. The borough keeps its buildings, budget and local management.</p>'+
   line('Months toward independence',b.weak+' / 3')+
   '<p>Three consecutive months below two measures restore independence.</p>'+
   (!end&&ours&&!c?'<p>Recruitment ended. Renew below to keep competing for workers.</p>':'')+
   (ours?[6,9,12].map(t=>action('rate-'+t)).join(''):action('stayLocal')+action('buyback')),!!b.weak||!ours)
 }
 if(end)return ''
 const available=choices.find(o=>o.id.startsWith('bid-'))
 if(hiringHost(game))return pane('Regional hiring fair',competitionWarning()+'<p>The host pays for recruiting. Employers compete on wages and travel. Fund local jobs or promote shops in People.</p>'+action('stayLocal'),true)+(available?controlButton(available):'')
 if(available)return pane(queued(available.id)?'Bid planned':'Takeover available','<p>Keep two measures through the decision next month. You can set wage tax and collect 20% of borough taxes if you win.</p>'+controlButton(available)+action('stayLocal'),true)
 if(c||warning)return pane(warning?'Your town is at risk':c.sponsor?names[c.target]+' is recruiting':'Recruiting in '+names[c.target],
  (c?'<p>Two-way hiring through Month '+c.until+'. Commuters may shop near work next month. Their wage tax stays at home.</p>':'')+
  (warning?'<p>'+warning.rival+' has held two measures for '+warning.closes+' months.</p>':'')+action('stayLocal'),!!warning)
 return ''
}
function rivalPlans(index,end){
 if(end||!newDeals(game))return ''
 const choices=options(game)
 const c=campaignActive(game)
 const hire=choices.find(o=>o.id==='hire-'+index)
 const incentive=c?.target===index&&!c.sponsor&&competing(game)?'<p>Raise offers to $390 for this month. Two boosts allowed per six months.</p>'+
  (controlButton(choices.find(o=>o.id==='wageBoost'))||'<small>Both boosts used. Check back in M'+(game.history.slice(-5).find(h=>h.orders.includes('wageBoost')).month+6)+'.</small>'):''
 const bids=choices.filter(o=>o.id.startsWith('bid-'))
 const bid=bids.slice(1).find(o=>o.id==='bid-'+index)
 const message=hiringHost(game)?'':c?.target===index?'Hiring through Month '+c.until:c?'':hiringIssue(game,index)
 return (message?'<p>'+message+'</p>':'')+controlButton(hire)+incentive+controlButton(bid)
}
