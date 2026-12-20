import type { Game } from './game.mts'
import { eventRules } from './events.mts'

export const shopLeases=['coop','shareShop','depot']
export function isShopLease(id:string){return shopLeases.includes(id)}
export function newDeals(g:Game){return eventRules(g.opening)&&!g.recoveryTrial&&g.legacyDeals!==true}
export const partnerTerms={amount:95000,months:4,percent:25}
export function partnerActive(g:Game,orders:string[]=[]){
 const start=g.history.find(h=>h.orders.includes('partner'))?.month
 return orders.includes('partner')||!!start&&g.opening.turn<start+partnerTerms.months
}
export function partnerCut(wages:number){return Math.floor(wages*partnerTerms.percent/100)}
export function depotJobs(residents:number){return Math.min(8,Math.floor(residents/4))}
export function shortOfMoney(g:Game){
 const m=g.opening.turn
 const t=g.towns[0],prior=g.history.at(-1)
 return newDeals(g)&&!g.finished&&m>=3&&(
  (t.debt??0)>0||g.opening.balances['town-A']<150000||
  !!prior&&g.opening.balances['town-A']<prior.operations+50000)
}
