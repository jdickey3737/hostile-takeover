// Offers use the same draft validation as the submit button.
function changeLease(id){
 const rest=save.orders.filter(o=>!isShopLease(o))
 return queued(id)?rest:[...rest,id]
}
function handleShopOffer(e){
 const id=e.target.closest('[data-lease]')?.dataset.lease
 if(!id)return false
 const next=changeLease(id)
 draft(game,next)
 save.orders=next
 render()
 return true
}
function shopOffers(){
 const m=game.opening.turn
 const offers=options(game).filter(o=>isShopLease(o.id))
 if(!offers.length)return ''
 const current=save.orders.find(isShopLease)
 const people=game.opening.households.filter(h=>h.home.seat==='A').reduce((n,h)=>n+h.size,0)
 const taxRate=save.tax/100*(partnerActive(game,save.orders)?.75:1)
 const jobs=depotJobs(people)
 const card=o=>{
  const depot=o.id==='depot',shared=o.id==='shareShop'
  const title=depot?'Parcel depot':shared?'Co-op · share sales tax':'Co-op · pay upfront'
  const pitch=depot?'We pay for setup. The depot provides jobs but no shopping. Duplexes need a separate shop and services or a highway ramp.':
    shared?'We cover setup and keep half the sales tax. Your town gets '+salesRate(game)/2+'% of sales.':'Your town pays for setup and keeps the full '+salesRate(game)+'% sales tax.'
  const output=depot?'Up to '+jobs+' jobs at $300 each · '+cashText(Math.round(jobs*30000*taxRate))+' wage tax if filled.':
    'At $500 in sales · up to 2 jobs at $150 each · '+cashText(retailReceipt(50000,salesRate(game),shared).tax)+' sales tax + '+cashText(Math.round(30000*taxRate))+' wage tax if filled.'
  let error=''
  try{draft(game,changeLease(o.id))}catch(e){error=e.message}
  const selected=current===o.id
  return '<section class="dealCard'+(selected?' picked':'')+'"><b>'+title+'</b>'+line('Due now',cashText(o.price))+
   '<p>'+pitch+'</p><small>'+output+'</small><button data-lease="'+o.id+'" '+(error?'disabled':'')+' aria-label="'+(selected?'Remove ':current?'Switch to ':'Plan ')+title+'">'+(selected?'Remove':current?'Switch':'Plan')+'</button>'+(error?'<small>'+error+'</small>':'')+'</section>'
 }
 return '<p>Pick one tenant for the rest of the game. Opens in Month '+(m+1)+'. One action.</p>'+
  offers.map(card).join('')+'<details><summary>Where do the jobs come from?</summary><p>Businesses hire automatically. Every $250 in sales can fund a co-op job, up to ten. The depot offers one job per four residents, up to eight. It needs 16 residents to sign. Freight delays can reduce shifts. Workers may leave other jobs. Taxes shown are examples, not guaranteed gains.</p></details>'
}
function openProperty(id){
 if(!newDeals(game))return document.querySelector('#departments [data-group="Business"]').click()
 if(id==='workshop'&&!game.finished&&!pause()&&options(game).some(o=>isFirm(o.id))){
  document.querySelector('#departments [data-group="Business"]').click()
  return
 }
 switchWorkspace('business')
 const card=$('workspace').querySelector('[data-property="'+id+'"]')
 if(card){card.scrollIntoView({block:'nearest'});card.focus({preventScroll:true})}
}
function cashChoices(ctx){
 const {p,m,end}=ctx
 if(!newDeals(game)||end)return ''
 const offers=options(game).filter(o=>isRecovery(o.id))
 const current=save.orders.find(isRecovery)
 const crew=queued('cleanup')
 const investor=game.history.find(h=>h.orders.includes('partner'))
 const status=investor&&partnerActive(game)?'<p>Millbrook gets 25% of wage taxes and one influence point through Month '+(investor.month+3)+'.</p>':''
 const state=recoveryState(game)
 const active=state.active?'<p>Black market open through Month '+(m+2-state.age)+'. Inspectors may fine you $450.</p>':''
 const work=shortOfMoney(game)
 if(!work&&!status&&!active)return ''
 const button=(id,text,issue)=>'<button data-recovery="'+id+'" '+(issue?'disabled':'')+'>'+text+'</button>'+(issue?'<small>'+issue+'</small>':'')
 const cards=offers.map(o=>{
  const offer=recoveryOffers[o.id]
  const note=o.id==='partner'?'Give Millbrook 25% of wage tax and one point toward control for four months.':
   o.id==='sponsor'?'Sell the park name once. No effect on residents.':
   'Lose 15 quality of life points for three months. Shops may lose customers. One in three chance of a $450 fine in Month '+(m+2)+'.'
  return '<section class="dealCard'+(current===o.id?' picked':'')+'"><b>'+offer.name+' · '+monthlyChange(offer.amount)+'</b><p>'+note+'</p>'+
   button(o.id,current===o.id?'Remove':(current?'Switch to ':'Plan ')+(o.id==='partner'?'investment':o.id==='illicit'?'black market':'sponsorship'),recoveryError(o.id))+'</section>'
 }).join('')
 let error=''
 if(work)try{draft(game,crew?save.orders.filter(o=>o!=='cleanup'):[...save.orders,'cleanup'])}catch(e){error=e.message}
 return pane('Ways to recover',status+active+
  (work?'<p><b>Cleanup work · $0 upfront</b></p><p>Up to three residents earn $200 each this month. Your town gets $40 per filled job after bills. Uses one action.</p>'+
   button('cleanup',crew?'Remove cleanup':'Plan cleanup',error):'')+
  (cards?'<h4>Quick cash · choose once</h4><small>One action. Money arrives before bills. You can change your choice until you submit.</small>'+cards:''),
  p.free<0&&!current)
}
