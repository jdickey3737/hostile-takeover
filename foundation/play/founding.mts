import type { Development,Neighborhood } from '../core/neighborhood.mts'
import type { Opening } from '../core/round.mts'
import type { Game } from './game.mts'
import { houseType } from './placement.mts'
import type { Household } from '../core/housing.mts'

// The original applicant roster is part of the replay rules for existing saves.
export const originalPark=-1
export const parkStart=-2
export function practiceTarget(g:Game,extended:boolean){
  if(g.opening.rules==='central-park-2')return extended?28:9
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
export function parkGame(g:Game){return ['central-park-1','central-park-2'].includes(g.opening.rules)}
export function actionLimit(g:Game,i=0){return !i&&parkGame(g)&&g.opening.turn<=2?2:3}
export function bidMonth(g:Game){return parkGame(g)?3:1}
export function lastChallenge(g:Game){return parkGame(g)?4:2}
export function preparePark(o:Opening,start:number){
  o.rules=start===originalPark?'central-park-1':'central-park-2'
  const map:Neighborhood=o.seats[0].neighborhood!
  map.anchor=gate
  map.allowEmptyRoads=true
  map.streetFrontage=true
  map.roads=[]
  map.buildings=[{kind:'building',id:'park',type:'park',lots:[52,53,54,64,65,66,76,77,78],entrance:76,
    homes:0,placesPerHome:0,upkeep:5000,servicePlaces:12}]
  o.households=o.households!.filter(h=>h.home.seat!=='A')
  // Applicants have their own funded accounts before the first close.
  for(let i=0;i<16;i++)o.balances['owner-'+i]=150000
  for(const i of applicantSizes(o).keys())o.balances['applicant-'+i]=150000
}

// Local founding households can occupy the first three homes. The second wave
// needs a regional route and service capacity. Never re-admit a family that left.
export function settleApplicants(o:Opening,current:Household[],d:Development,news:string[]){
  const residents=[...current],locals=residents.filter(h=>h.home.seat==='A')
  let room=d.servicePlaces-locals.reduce((n,h)=>n+h.size,0),added=0
  for(const [i,size] of applicantSizes(o).entries()){
    const id='applicant-'+i,building=i<3?'infill':'duplex'
    if(size>room||i>=3&&!d.regionalAccess||residents.some(h=>h.id===id))continue
    if(!d.sites.some(s=>s.id===building&&s.connected))continue
    const b=d.map.buildings.find(b=>b.id===building)!
    if(size>b.placesPerHome)continue
    const unit=Array.from({length:b.homes},(_,j)=>j).find(j=>!residents.some(h=>
      h.home.seat==='A'&&h.home.building===building&&h.home.unit===j))
    if(unit===undefined)continue
    residents.push({id,account:id,size,home:{seat:'A',building,unit}})
    room-=size;added+=size
  }
  // Match an individual home with one local household. A vacant home stays
  // available when service capacity is exhausted or its household has moved.
  for(const b of d.map.buildings){
    const style=houseType(b.type)
    if(!style||!d.sites.some(s=>s.id===b.id&&s.connected))continue
    if(residents.some(h=>h.home.seat==='A'&&h.home.building===b.id))continue
    const id='owner-'+residents.filter(h=>h.id.startsWith('owner-')).length
    if(!Object.hasOwn(o.balances,id))continue
    const size=Math.min(style.household,b.placesPerHome)
    if(size>room)continue
    residents.push({id,account:id,size,home:{seat:'A',building:b.id,unit:0}})
    room-=size;added+=size
  }
  if(added)news.push(added+(added===1?' new resident moved in.':' new residents moved into connected homes.')+' Taxes begin next month.')
  return residents.slice(current.length)
}
