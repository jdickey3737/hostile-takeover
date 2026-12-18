import type { Game } from './game.mts'
import type { Household } from '../core/housing.mts'
import type { Development } from '../core/neighborhood.mts'
import { develop,frontage } from '../core/neighborhood.mts'
import { eventRules,incident } from './events.mts'
import { interests,walks } from './preferences.mts'

// Free entry. Metro pays in cents for each person through the gate.
export const fundraisers={
  picnic:{name:'Family picnic',cost:8000,rate:800,capacity:24,detail:'Best for nearby families. Lower cost and fewer places.'},
  benefit:{name:'Benefit concert',cost:20000,rate:1200,capacity:50,detail:'Music fans and out-of-town guests can fill a larger crowd.'}
}
export type Fundraiser=keyof typeof fundraisers
export const isFundraiser=(id:string):id is Fundraiser=>Object.hasOwn(fundraisers,id)
export const parkYear=(month:number)=>1+Math.floor((month-1)/12)
export function fundraiserReturn(id:Fundraiser,count:number,shop:boolean){
  const offer=fundraisers[id]
  const bonus=shop&&count>=16?count*200:0
  const receipts=count*offer.rate+bonus
  return {bonus,receipts,profit:receipts-offer.cost}
}
export function fundraiserTarget(id:Fundraiser,shop:boolean){
  let guests=0
  while(guests<fundraisers[id].capacity&&fundraiserReturn(id,guests,shop).profit<0)guests++
  return guests
}
export function parkBooking(g:Game){
  const m=g.opening.turn,year=parkYear(m)
  const used=g.history.find(h=>parkYear(h.month)===year&&h.orders.some(isFundraiser))
  const connected=develop(g.opening.seats[0].neighborhood!,[]).sites.some(s=>s.id==='park'&&s.connected)
  return {year,used,connected,next:year*12+1,available:eventRules(g.opening)&&!g.finished&&m>=3&&connected&&!used}
}
export function runFundraiser(g:Game,id:Fundraiser,town:Development,groups:Household[][],
  reachable:boolean[],shop:boolean,work:number[],draw:(...keys:unknown[])=>number){
  const o=g.opening,offer=fundraisers[id],walk=walks(town)
  const rain=draw('weather')<.25
  const publicity=draw('publicity')<.2
  const festival=incident(o)?.id==='festival'
  const noisy=frontage(town.map,town.map.buildings.find(b=>b.id==='park')!).some(i=>work.includes(i))
  const attendees:{i:number;home:string;id:string;size:number}[]=[]
  let count=0,visitors=0
  // Draw independently per household, then allocate limited space without favoring seat order.
  const candidates=groups.flatMap((families,i)=>!reachable[i]?[]:families.map(h=>({i,h,rank:draw('queue',h.id)})))
  candidates.sort((a,b)=>a.rank-b.rank||a.h.id.localeCompare(b.h.id))
  for(const {i,h} of candidates){
    if(count+h.size>offer.capacity)continue
    const {favorite,quiet}=interests(h.id,o.seed)
    const fit=id==='picnic'?(h.size>=3||favorite==='park'?.2:0):favorite==='music'?.34:quiet?-.12:0
    const nearby=!i&&walk(h.home.building,'park')<=5
    const interest=(i?(id==='benefit'?.24:.10):.42)+fit+(nearby?.15:0)+(publicity?.24:0)
      +(festival?(i?.12:-.12):0)-(noisy?.18:0)-(o.turn===5?.14:0)
    if(draw('attend',h.id)>=Math.min(.98,Math.max(.03,interest))*(rain?.18:1))continue
    attendees.push({i,home:h.home.building,id:h.id,size:h.size})
    count+=h.size
    if(i)visitors+=h.size
  }
  return {id,rain,publicity,festival,noisy,count,visitors,attendees,...fundraiserReturn(id,count,shop)}
}
