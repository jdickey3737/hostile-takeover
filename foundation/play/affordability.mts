import { seasonRules } from './season.mts'
import type { Opening } from '../core/round.mts'
import type { Household } from '../core/housing.mts'

export const affordabilityStart=-8
export const affordabilityRules=(o:Opening)=>seasonRules(o)||o.rules==='central-park-8'
export const stressed=(months=0)=>months>=2
export function nextStrain(previous:number,change:number,unmet:number){
  return unmet>0?Math.max(2,previous+1):change<0?previous+1:0
}

// Eligibility is frozen at opening. Moving later in the month leaves the credit with the payer.
export function reliefQuote(families:Household[],strain:Record<string,number>,tax:(home:string)=>number){
  const credits:Record<string,number>={}
  let total=0
  for(const h of families){
    if(h.home.seat!=='A'||!stressed(strain[h.id]))continue
    const amount=Math.floor(tax(h.home.building)/2)
    if(amount){credits[h.id]=amount;total+=amount}
  }
  return {credits,total,count:Object.keys(credits).length}
}

export type HouseholdPressure={months:number;credit:number;change:number}
export type PressureReport={families:Record<string,HouseholdPressure>;total:number;atRisk:number;localMoves:number;recovered:number}
