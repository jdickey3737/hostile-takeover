import { eventStart } from './events.mts'
import { commerceStart } from './commerce.mts'
import { seasonStart,finalMonth } from './season.mts'
import { affordabilityStart,affordabilityRules } from './affordability.mts'
import { budgetStart } from './household-budget.mts'
import { economic,economyStart } from './economy.mts'
import type { Development,Neighborhood } from '../core/neighborhood.mts'
import type { Opening } from '../core/round.mts'
import type { Game } from './game.mts'
import { houseType } from './placement.mts'
import type { Household } from '../core/housing.mts'

// The original applicant roster is part of the replay rules for existing saves.
export const originalPark=-1
export const parkStart=-2
export const localStart=-3
// Revised rules build on the local rehearsal. Earlier versions replay unchanged.
export const townStart=-4
export const livingStart=-5
export const living=(o:Opening)=>economic(o)||o.rules==='central-park-5'
export const revised=(o:Opening)=>living(o)||o.rules==='central-park-4'
export const localRules=(o:Opening)=>o.rules==='central-park-3'||revised(o)
export const anyLocalStart=(start:number)=>start===localStart||start===townStart||start===livingStart||start===economyStart||start===budgetStart||start===affordabilityStart||start===seasonStart||start===commerceStart||start===eventStart
export function practiceTarget(g:Game,extended:boolean){
  if(g.campaign&&extended)return 48
  if(localRules(g.opening)||g.opening.rules==='central-park-2')return extended?28:9
  return parkGame(g)&&!extended?12:36
}
function applicantSizes(o:Opening){
  if(o.rules==='central-park-1')return [4,4,4,3,3,3,3,3,3,3,3]
  // Keep capacity and goals attainable independent of the draw.
  const local=[2,3,4],outside=[1,2,2,2,3,3,3,3]
  if(o.seed%2)local[1]=4
  if(o.seed%3)outside[1]=3
  const rotate=(a:number[],n:number)=>a.slice(n).concat(a.slice(0,n))
  return [...rotate(local,o.seed%3),...rotate(outside,o.seed%8)]
}
export const gate=75 // D7 beside the southwest corner of E5–G7
export function parkGame(g:Game){return localRules(g.opening)||['central-park-1','central-park-2'].includes(g.opening.rules)}
export function actionLimit(g:Game,i=0){return !i&&parkGame(g)&&g.opening.turn<=2?2:3}
export function bidMonth(g:Game){return parkGame(g)?3:1}
export function lastChallenge(g:Game){return parkGame(g)?finalMonth(g)-2:2}
export function preparePark(o:Opening,start:number){
  o.rules=start===eventStart?'central-park-11':start===commerceStart?'central-park-10':start===seasonStart?'central-park-9':start===affordabilityStart?'central-park-8':start===budgetStart?'central-park-7':start===economyStart?'central-park-6':start===livingStart?'central-park-5':start===townStart?'central-park-4':start===localStart?'central-park-3':start===originalPark?'central-park-1':'central-park-2'
  const map:Neighborhood=o.seats[0].neighborhood!
  map.anchor=gate
  map.allowEmptyRoads=true
  map.streetFrontage=true
  map.roads=[]
  map.buildings=[{kind:'building',id:'park',type:'park',lots:[52,53,54,64,65,66,76,77,78],entrance:76,
    homes:0,placesPerHome:0,upkeep:5000,servicePlaces:12}]
  o.households=o.households!.filter(h=>h.home.seat!=='A')
  // Applicants have their own funded accounts before the first close.
  for(let i=0;i<(o.rules==='central-park-11'?32:16);i++)o.balances['owner-'+i]=150000
  for(const i of applicantSizes(o).keys())o.balances['applicant-'+i]=150000
}

// Local founding households can occupy the first three homes. The second wave
// needs regional or local recruitment and service capacity. Never re-admit a family that left.
export type Barrier={building:string;reason:'services'|'access'|'recruitment'|'size';size:number;room:number}
export function localRecruitment(o:Opening,d:Development,tenant:boolean){
  return localRules(o)&&tenant&&[['market','bakery','deli'],['services','clinic']].every(types=>d.map.buildings.some(b=>(types.includes(b.type)||types.includes(b.id))&&d.sites.some(s=>s.id===b.id&&s.connected)))
}
export function settleApplicants(o:Opening,current:Household[],d:Development,news:string[],tenant=false,blocked:Barrier[]=[]){
  const residents=[...current],locals=residents.filter(h=>h.home.seat==='A')
  const gone=new Set(o.departed)
  let nextOwner=0
  const taken=new Set([...gone,...current.map(h=>h.id)])
  function nextAccount(){
    while(taken.has('owner-'+nextOwner))nextOwner++
    return 'owner-'+nextOwner
  }
  let room=d.servicePlaces-locals.reduce((n,h)=>n+h.size,0),added=0
  for(const [i,size] of applicantSizes(o).entries()){
    const id='applicant-'+i
    if(gone.has(id)||residents.some(h=>h.id===id))continue
    const preferred=i<3?'infill':'duplex'
    const sites=[preferred]
    // Recruits may also rent a block home released by an earlier household.
    if(i>=3&&affordabilityRules(o)&&d.sites.some(s=>s.id==='duplex'&&s.connected)&&
       o.households!.some(h=>h.home.seat==='A'&&h.home.building==='infill'))sites.push('infill')
    const vacancies=sites.flatMap(building=>{
      const b=d.map.buildings.find(b=>b.id===building)
      if(!b)return []
      const unit=Array.from({length:b.homes},(_,j)=>j).find(j=>!residents.some(h=>
        h.home.seat==='A'&&h.home.building===building&&h.home.unit===j))
      return unit===undefined?[]:[{b,building,unit}]
    })
    if(!vacancies.length)continue
    const {b,building,unit}=vacancies.find(v=>v.b.placesPerHome>=size)??vacancies[0]
    const reason=!d.sites.some(s=>s.id===building&&s.connected)?'access':
      size>b.placesPerHome?'size':i>=3&&!d.regionalAccess&&!localRecruitment(o,d,tenant)?'recruitment':
      size>room?'services':null
    if(reason){blocked.push({building,reason,size,room});continue}
    taken.add(id)
    residents.push({id,account:id,size,home:{seat:'A',building,unit}})
    room-=size;added+=size
  }
  // Match an individual home with one local household. A vacant home stays
  // available when service capacity is exhausted or its household has moved.
  for(const b of d.map.buildings){
    const style=houseType(b.type)
    if(!style)continue
    if(residents.some(h=>h.home.seat==='A'&&h.home.building===b.id))continue
    const id=nextAccount()
    if(!Object.hasOwn(o.balances,id))continue
    const size=Math.min(style.household,b.placesPerHome)
    const reason=!d.sites.some(s=>s.id===b.id&&s.connected)?'access':size>room?'services':null
    if(reason){blocked.push({building:b.id,reason,size,room});continue}
    taken.add(id)
    residents.push({id,account:id,size,home:{seat:'A',building:b.id,unit:0}})
    room-=size;added+=size
  }
  let admitted=0
  for(const b of d.map.buildings.filter(b=>b.type==='flats'||b.type==='tower')){
    for(let unit=0;unit<b.homes&&admitted<2;unit++){
      if(residents.some(h=>h.home.seat==='A'&&h.home.building===b.id&&h.home.unit===unit))continue
      const id=nextAccount()
      if(!Object.hasOwn(o.balances,id))break
      const size=2+((unit+(o.horizon?o.seed+o.turn:0))%2)
      const reason=!d.sites.some(s=>s.id===b.id&&s.connected)?'access':!d.regionalAccess&&!tenant?'recruitment':size>room?'services':null
      if(reason){blocked.push({building:b.id,reason,size,room});break}
      taken.add(id)
      residents.push({id,account:id,size,home:{seat:'A',building:b.id,unit}})
      room-=size;added+=size;admitted++
    }
  }
  // Once the founding applicants are exhausted, new families can refill vacant blocks.
  if(o.horizon&&o.turn>6&&(tenant||d.regionalAccess)){
    for(const b of d.map.buildings.filter(b=>b.id==='duplex'||b.id==='infill')){
      if(!d.sites.some(s=>s.id===b.id&&s.connected)||b.id==='duplex'&&!d.regionalAccess&&!localRecruitment(o,d,tenant))continue
      for(let unit=0;unit<b.homes&&admitted<2;unit++){
        if(residents.some(h=>h.home.seat==='A'&&h.home.building===b.id&&h.home.unit===unit))continue
        const id=nextAccount(),size=Math.min(b.placesPerHome,2+(o.seed+o.turn+unit)%3)
        if(!Object.hasOwn(o.balances,id)||room<size)continue
        taken.add(id)
        residents.push({id,account:id,size,home:{seat:'A',building:b.id,unit}})
        room-=size;added+=size;admitted++
      }
    }
  }
  if(added)news.push(added+(added===1?' new resident moved in.':' new residents moved into connected homes.')+' Taxes begin next month.')
  return residents.slice(current.length)
}
