import { householdRules } from './household-budget.mts'
import type { livingStandards } from './household-budget.mts'
import type { PressureReport } from './affordability.mts'
import type { Listing } from './home-values.mts'
import type { Opening } from '../core/round.mts'
import type { Household } from '../core/housing.mts'
import type { Purchase,Shift } from '../core/households.mts'

export const economyStart=-6
export const economic=(o:Opening)=>householdRules(o)||o.rules==='central-park-6'
export const shopAccount=(seat:string)=>'shop-'+seat
// Playtest assumptions. The opening of month 1 uses the base price.
export function conditions(month:number,scenario={inflation:2,unemployment:5}){
  const factor=(1+scenario.inflation/100)**((month-1)/12)
  const u=scenario.unemployment/100
  return {month,factor,inflation:scenario.inflation,unemployment:scenario.unemployment,
    separation:.4*u/(1-u),search:.4}
}
export type Market=ReturnType<typeof conditions>
export function indexed(cents:number,market:Market){return Math.round(cents*market.factor)}

// Each worker sees one outside-market draw, before comparing qualified jobs.
export function outsideOffer(market:Market,employed:boolean,draw:number){
  return draw<(employed?1-market.separation:market.search)
}
export function householdBudget(cash:number,people:number,committed:number,share:number,market:Market){
  // Whole-dollar baskets keep the 8% checkout and 4% rebate exact in cents.
  const wanted=Math.round(people*90*market.factor*share/100)
  const affordable=Math.floor(Math.max(0,cash-15000-committed)/108)
  return Math.min(wanted,affordable)*100
}
export const retailJobSales=25000
export function shopCosts(opening:number,sales:number,market:Market,extraJobs=0){
  const rent=indexed(7500,market)
  const supplies=indexed(sales*.30,market)
  const remaining=opening-rent-supplies
  return {rent,supplies,remaining,jobs:Math.max(0,Math.min(10+extraJobs,Math.floor(sales/retailJobSales),Math.floor(remaining/15000)))}
}
export type LaborMarket={employers?:{jobs:number;pay:number;site:string}[];recruit?:{name:string;limit:number;pay:number};defend?:boolean;depot?:number;crew?:boolean;trained?:string[];boom?:boolean;contract?:number;lost?:number;firm?:{id:import('./commerce.mts').Firm;seed:number};packing?:boolean;crewPay?:number;utilities?:number;repairs?:number;provider?:{account:string;jobs:number;pay?:number};account:string;shopJobs:number;outside:Set<string>}
export function shopStatement(opening:number,sales:number,market:Market,payroll:number,rebate:number,aid:number,closing:number){
  const {rent,supplies}=shopCosts(opening,sales,market)
  const profit=sales-rent-supplies-payroll
  const change=profit+rebate+aid
  if(opening+change!==closing)throw Error('Shop accounts do not balance')
  return {opening,sales,rent,supplies,payroll,profit,rebate,aid,change,closing}
}
export function householdStatements(families:Household[],before:Opening,after:Opening,shifts:Shift[],purchases:Purchase[],
  property:(building:string)=>number,payments:Record<string,number>,expenses?:Record<string,{bills:number;unmet:number;serviceTax?:number}>,benefits=new Map<string,number>(),credits:Record<string,number>={}){
  return families.map(h=>{
    const work=shifts.filter(s=>s.worker===h.account)
    const wages=work.reduce((sum,s)=>sum+s.gross,0)
    const withheld=work.reduce((sum,s)=>sum+s.withheld,0)
    const outside=work.filter(s=>s.employer==='employers'&&!s.localContract).reduce((sum,s)=>sum+s.gross,0)
    const opening=before.balances[h.account],closing=after.balances[h.account]
    const bill=property(h.home.building)-(credits[h.id]??0)
    const purchase=purchases.find(p=>p.buyer===h.account)
    const spending=purchase?purchase.price+purchase.tax:0
    const away=purchase&&purchase.destination!==before.seats[0].account?spending:0
    const housing=payments[h.id]
    const benefit=benefits.get(h.account)??0
    const change=wages-withheld+benefit-bill-housing-spending-(expenses?.[h.id].bills??0)
    if(opening+change!==closing)throw Error('Household accounts do not balance')
    return {...(expenses?{...expenses[h.id],benefit}:{}),household:h,opening,wages,withheld,outside,bill,housing,spending,away,change,closing}
  })
}
export type EconomicReport={pressure?:PressureReport;standards?:ReturnType<typeof livingStandards>;market:Market;listings:Listing[];households:ReturnType<typeof householdStatements>;
  shop?:ReturnType<typeof shopStatement>;tenant:string;visitingSales:number;shortStock:number}
