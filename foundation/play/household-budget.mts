import { affordabilityRules } from './affordability.mts'
import type { Opening } from '../core/round.mts'
import type { Market } from './economy.mts'

export const budgetStart=-7
export const householdRules=(o:Opening)=>affordabilityRules(o)||o.rules==='central-park-7'
export const referencePay=410 // whole game dollars for a three-person household
export const budgetShares={housing:30,food:12,transport:10,utilities:5,health:8,leisure:15,savings:15,other:5}
export function referenceBudget(income=referencePay){
  return Object.fromEntries(Object.entries(budgetShares).map(([id,percent])=>[id,income*percent])) as Record<keyof typeof budgetShares,number>
}

export function essentialCost(income=referencePay,market:Market,size:number){
  const ref=referenceBudget(income)
  return Math.round((ref.transport+ref.utilities+ref.health+ref.other)*market.factor*(.55+.15*size))
}

// Prices follow the regional index. Prior earnings inform demand, never the current close's payroll.
export function planHousehold(income:number,market:Market,size:number,cash:number,monthlyHome:number,
                              monthsLeft:number,priorNet:number,share:number,credit=0,cutBack=false,salesRate=8,serviceRate=0){
  const ref=referenceBudget(income)
  const scale=market.factor*(.55+.15*size)
  const providerPrice=essentialCost(income,market,size)
  const essentials=providerPrice+Math.round(providerPrice*serviceRate/100)
  const food=Math.round(ref.food*scale)
  const room=Math.max(0,cash+credit-monthlyHome*monthsLeft-15000)
  const bills=Math.min(essentials,room)
  const serviceTax=Math.round(bills*serviceRate/(100+serviceRate))
  const grocery=Math.min(food,room-bills)
  const spare=Math.max(0,priorNet+credit-monthlyHome-essentials-food-ref.savings)
  const leisure=cutBack?0:Math.min(Math.round(ref.leisure*scale*share/100),spare)
  // Checkout is capped in whole dollars before destination sales tax. Without a sale,
  // basic groceries come from the same outside suppliers as other necessities.
  const order=100*Math.floor(Math.min(room-bills,grocery+leisure)/(100+salesRate))
  return {bills,serviceTax,grocery,order,need:essentials+food}
}
type LedgerRow={wages:number;withheld:number;housing:number;bill:number;change:number;unmet?:number}
export function livingStandards(rows:LedgerRow[],income=referencePay){
  const paid=rows.map(h=>h.wages-h.withheld).sort((a,b)=>a-b)
  const n=paid.length,mid=Math.floor(n/2)
  const median=n?Math.round((paid[mid]+paid[Math.floor((n-1)/2)])/2):null
  const affordable=rows.filter(h=>(h.housing+h.bill)*100<=(h.wages-h.withheld)*budgetShares.housing).length
  const short=rows.filter(h=>(h.unmet??0)>0).length
  const stable=rows.filter(h=>h.change>=0&&!h.unmet).length
  return {income,median,affordable,short,stable,count:n}
}
export const providerAccount=(seat:string)=>'provider-'+seat
// Demand comes from opening households. Only receipts from earlier months fund payroll.
export function providerJobs(demand:number,cash:number){
  return Math.min(10,Math.floor(demand/15000),Math.floor(cash/10000))
}

// Payroll must clear before new checkout receipts. Last month's local housing
// payments are the most a town can draw from the shared housing account.
export const localJobPay=195
export function localPayroll(demand:number,cash:number,rentReceived:number,upkeepReceived:number){
 const pay=localJobPay
 const jobs=Math.min(12,Math.floor(Math.min(demand*.95,cash)/(pay*100)))
 const repairs=Math.min(6,Math.floor(rentReceived*.9/(pay*100)))
 const utilities=Math.min(5,Math.floor(upkeepReceived*.85/(pay*100)))
 return {jobs,pay,repairs,utilities}
}
