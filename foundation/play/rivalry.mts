import { develop } from '../core/neighborhood.mts'
import { measuresHeld,takeoverPrice,settleBid,wonIndependence,boroughReceipts,measuresRequired,closesRequired } from '../core/takeover.mts'
import type { Influence } from '../core/takeover.mts'
import type { Due } from '../core/round.mts'
import type { Game,Pressure } from './game.mts'
import { newDeals } from './deals.mts'
import { finalMonth } from './season.mts'
import { retailSites } from './growth.mts'

export type Rivalry={
 independentSince?:number
 workplaces?:Record<string,number>
 recruitment?:{target:number;until:number}
 notice?:{bidder:number;target:number;announced:number;assessed:number;reserve:number}
 borough?:{owner:number;target:number;paid:number;since:number;tax:number;weak:number}
}
export const campaignCost=300,campaignMonths=6
export const rivalryAction=(id:string)=>/^(hire-|bid-|rate-|buyback$|stayLocal$)/.test(id)
export function campaignActive(g:Game){
 const c=g.rivalry?.recruitment
 return c&&c.until>=g.opening.turn?c:undefined
}
export function bidTerms(g:Game,target:number){
 const id=g.opening.seats[target].id
 const people=g.opening.households!.filter(h=>h.home.seat===id).reduce((n,h)=>n+h.size,0)
 const assessed=30000+people*1000
 return {assessed,reserve:takeoverPrice(assessed,100,measuresRequired)}
}
export function hiringIssue(g:Game,target:number){
 const o=g.opening,d=develop(o.seats[0].neighborhood!,[]),town=g.towns[0]
 const people=o.households!.filter(h=>h.home.seat==='A').reduce((n,h)=>n+h.size,0)
 if(campaignActive(g))return 'Only one recruiting campaign at a time.'
 if(!d.regionalAccess)return 'Open your highway ramp first.'
 if(!o.seats[target].neighborhood!.ramp&&!o.challenges?.some(c=>c.target===o.seats[target].id))return 'Their ramp is closed.'
 if(!retailSites(d,!!town.tenant||town.lease===o.turn,people).length&&!(town.depot&&town.depot<=o.turn)&&!(town.firm&&town.firm.opens<=o.turn))return 'Open a shop, depot or workshop first.'
 return ''
}
export function influenceTrail(g:Game,names:string[],target:number,bidder:number,current:Pressure[]=[]){
 const rows=g.history.map(h=>h.competition??[])
 if(current.length)rows.push(current)
 return rows.map(list=>list.find(p=>p.origin===names[target]&&p.rival===names[bidder])).filter((p):p is Pressure=>!!p)
}
function evidence(p:Pressure):Influence{
 if(!p.evidence)throw Error('Missing rival measurements')
 return p.evidence
}
export function canAnnounce(g:Game,names:string[],target:number,bidder:number){
 if(!newDeals(g)||g.rivalry?.borough||g.rivalry?.notice||g.opening.turn>=finalMonth(g))return false
 if(g.rivalry?.independentSince&&g.opening.turn<=g.rivalry.independentSince+closesRequired)return false
 const trail=influenceTrail(g,names,target,bidder).slice(-closesRequired)
 return trail.length===closesRequired&&trail.every(p=>p.evidence&&measuresHeld(p.evidence).length>=measuresRequired)
}
export function controlOrders(g:Game,names:string[],i:number){
 const orders:{id:string;name:string;detail:string;price:number;reserve?:number;recipient?:string}[]=[]
 if(!newDeals(g)||g.opening.turn<3)return orders
 const m=g.opening.turn,b=g.rivalry?.borough,n=g.rivalry?.notice
 if(!i){
  for(let target=1;target<names.length;target++){
   if(!hiringIssue(g,target))orders.push({id:'hire-'+target,name:'Recruit in '+names[target],price:campaignCost,detail:'Fund a two-way hiring campaign through Month '+Math.min(finalMonth(g),m+campaignMonths-1)+'. Both towns compete for workers. Wage tax stays at home.'})
   if(canAnnounce(g,names,target,0))orders.push({id:'bid-'+target,name:'Bid for '+names[target],price:0,reserve:bidTerms(g,target).reserve,detail:'Reserve the maximum price now. Keep two measures through next month to take control. Unused cash is released.'})
  }
  if(b?.owner===0)for(const tax of [6,9,12])if(b.tax!==tax)orders.push({id:'rate-'+tax,name:names[b.target]+' wage tax · '+tax+'%',price:0,detail:'Applies this month. Higher taxes reduce take-home pay and shopping.'})
  if(b?.target===0)orders.push({id:'buyback',name:'Buy independence',price:b.paid/100,recipient:g.opening.seats[b.owner].account,detail:'Pay the purchase price to regain control after this month.'})
 }
 if(n?.target===i||b?.target===i||(!i&&campaignActive(g)&&!b))orders.push({id:'stayLocal',name:'Keep jobs here',price:150,detail:'Local firms offer five competitive jobs to workers with outside offers this month. Residents choose by take-home pay and travel.'})
 if(i&&canAnnounce(g,names,0,i)&&g.rivalry?.recruitment?.target===i)orders.push({id:'bid-0',name:'Bid for '+names[0],price:0,reserve:bidTerms(g,0).reserve,detail:'Public bid.'})
 return orders
}
export function resolveControl(g:Game,names:string[],orders:string[][],rows:Pressure[],news:string[],due:Due[],approval:number[]){
 const state=g.rivalry??={},month=g.opening.turn
 const notice=state.notice,owned=state.borough
 const note=(s:string)=>news.unshift('Control · '+s)
 if(owned){
  const trail=influenceTrail(g,names,owned.target,owned.owner,rows).slice(-(month-owned.since)).map(evidence)
  owned.weak=measuresHeld(trail.at(-1)!).length>=measuresRequired?0:owned.weak+1
  if(wonIndependence(trail,owned.paid,orders[owned.target].includes('buyback')?owned.paid:0)){
   note(names[owned.target]+' regained independence.')
   state.independentSince=month
   for(const t of g.towns){t.pressing=0;t.pressed=0}
   for(const row of rows)row.closes=0
   delete state.borough
  }
  return
 }
 if(notice){
  const {target,bidder,assessed,announced,reserve}=notice
  const result=settleBid({bidder:names[bidder],target:names[target],assessed,announced},month,approval[target],influenceTrail(g,names,target,bidder,rows).map(evidence),reserve)
  if(result.outcome==='pending')return
  const charge=result.outcome==='borough'?result.paid:result.owed
  due.push({id:JSON.stringify([g.opening.match,announced,g.opening.seats[bidder].id,'bid-'+target]),amount:reserve,charge,recipient:g.opening.seats[target].account})
  if(result.outcome==='borough'){
   state.borough={owner:bidder,target,paid:charge,since:month,tax:9,weak:0}
   note(names[bidder]+' took control of '+names[target]+' for $'+(charge/100).toFixed(2)+'. Tax sharing begins next month.')
  }else note(names[target]+' broke the streak. The bid ended and the reserve was released.')
  delete state.notice
  return
 }
 for(const [bidder,plans] of orders.entries()){
  const bid=plans.find(id=>id.startsWith('bid-'))
  if(!bid)continue
  const target=Number(bid.slice(4))
  state.notice={bidder,target,announced:month,...bidTerms(g,target)}
  note(names[bidder]+' bid for '+names[target]+'. Decision at the end of Month '+(month+1)+'.')
  break
 }
}
export function shareReceipts(input:Game,g:Game,receipts:number[],names:string[],news:string[]){
 const b=input.rivalry?.borough
 if(!b||!g.rivalry?.borough)return 0
 const balance=g.opening.balances,accounts=g.opening.seats.map(s=>s.account)
 const locked=g.opening.holds?.filter(h=>h.account===accounts[b.target]).reduce((n,h)=>n+h.amount,0)??0
 const amount=Math.min(boroughReceipts(receipts[b.target]).owner,Math.max(0,balance[accounts[b.target]]-locked))
 balance[accounts[b.target]]-=amount
 balance[accounts[b.owner]]+=amount
 news.push('Control · '+names[b.target]+' paid '+names[b.owner]+' $'+(amount/100).toFixed(2)+' in shared taxes.')
 return b.owner===0?amount:-amount
}

// A replay of ordinary orders, isolated from the player's main save.
export function takeoverTrial(defense=false){
 const plays=[['infill@36:0','street@15,27,39,51,63,75,87~51~pay'],['market@88:2'],['duplex@72:3','connect','ramp-west'],
   ['services@4:3','shareShop'],[defense?'hire-1':'hire-3'],[],[],[]]
 return {seed:defense?6:3,tax:9,pay:50,extended:true,orders:[] as string[],
  plays:plays.map(orders=>({orders,tax:9,pay:50,frontage:true,expandedHomes:true,deals:true}))}
}
