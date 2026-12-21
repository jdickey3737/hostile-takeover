// Observation-only regional influence. Use distinct residents at the opening of
// the rolling window and their actual location at its close, not gross moves.
import type { Household } from '../core/housing.mts'
import type { Purchase } from '../core/households.mts'
import { measuresHeld,measuresRequired,closesRequired } from '../core/takeover.mts'

export type ResidentSnapshot={id:string;seat:string;size:number}
export type SpendingSnapshot={origin:string;rival:string;cents:number}
export type PressureMonth={month:number;opening:ResidentSnapshot[];spending:SpendingSnapshot[]}
export type Pressure={
  origin:string;rival:string;people:number|null;spending:number|null;held:number;closes:number;
  peopleCount:number;peopleTotal:number;spendingCents:number;spendingTotal:number;window:number
}
export function residentSnapshot(households:Household[]):ResidentSnapshot[]{
  return households.map(h=>({id:h.id,seat:h.home.seat,size:h.size}))
}
export function pressureMonth(month:number,households:Household[],purchases:Purchase[],seats:{id:string;account:string}[]):PressureMonth{
  const homes=new Map(households.map(h=>[h.account,h.home.seat]))
  const destinations=new Map(seats.map(s=>[s.account,s.id]))
  const spending:SpendingSnapshot[]=[]
  for(const p of purchases){
    const origin=homes.get(p.buyer),rival=destinations.get(p.destination)
    if(origin&&rival)spending.push({origin,rival,cents:p.price})
  }
  return {month,opening:residentSnapshot(households),spending}
}
const share=(n:number,d:number)=>d?n/d:null
export function regionalPressure(window:PressureMonth[],closing:ResidentSnapshot[],townNames:Record<string,string>,previous:Pressure[]):Pressure[]{
  const recent=window.slice(-closesRequired)
  if(!recent.length)return []
  const opening=recent[0].opening,now=new Map(closing.map(h=>[h.id,h.seat]))
  const spending=recent.flatMap(h=>h.spending)
  const rows:Pressure[]=[]
  for(const origin of Object.keys(townNames))for(const rival of Object.keys(townNames)){
    if(origin===rival||(origin!=='A'&&rival!=='A'))continue
    const base=opening.filter(h=>h.seat===origin)
    const peopleTotal=base.reduce((n,h)=>n+h.size,0)
    const peopleCount=base.filter(h=>now.get(h.id)===rival).reduce((n,h)=>n+h.size,0)
    const purchases=spending.filter(p=>p.origin===origin)
    const spendingTotal=purchases.reduce((n,p)=>n+p.cents,0)
    const spendingCents=purchases.filter(p=>p.rival===rival).reduce((n,p)=>n+p.cents,0)
    const row={origin,rival,people:{numerator:peopleCount,denominator:peopleTotal,share:share(peopleCount,peopleTotal)},
      spending:{numerator:spendingCents,denominator:spendingTotal,share:share(spendingCents,spendingTotal)},work:null}
    const held=measuresHeld(row).length
    const prior=previous.find(p=>p.origin===townNames[origin]&&p.rival===townNames[rival])
    rows.push({origin:townNames[origin],rival:townNames[rival],people:row.people.share,spending:row.spending.share,
      held,closes:held>=measuresRequired?(prior?.closes??0)+1:0,peopleCount,peopleTotal,spendingCents,spendingTotal,window:recent.length})
  }
  return rows
}
