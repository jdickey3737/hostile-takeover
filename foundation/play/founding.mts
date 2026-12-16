import type { Development,Neighborhood } from '../core/neighborhood.mts'
import type { Opening } from '../core/round.mts'
import type { Game } from './game.mts'
import type { Household } from '../core/housing.mts'

export const parkStart=-1
export const gate=75 // D7 beside the southwest corner of E5–G7
export function parkGame(g:Game){return g.opening.rules==='central-park-1'}
export function actionLimit(g:Game,i=0){return !i&&parkGame(g)?Math.min(g.opening.turn,3):3}
export function bidMonth(g:Game){return parkGame(g)?3:1}
export function lastChallenge(g:Game){return parkGame(g)?4:2}
export function preparePark(o:Opening){
  o.rules='central-park-1'
  const map:Neighborhood=o.seats[0].neighborhood!
  map.anchor=gate
  map.allowEmptyRoads=true
  map.roads=[]
  map.buildings=[{kind:'building',id:'park',type:'park',lots:[52,53,54,64,65,66,76,77,78],entrance:76,
    homes:0,placesPerHome:0,upkeep:5000,servicePlaces:12}]
  o.households=o.households!.filter(h=>h.home.seat!=='A')
  // Applicants have their own funded accounts before the first close.
  for(let i=0;i<11;i++)o.balances['applicant-'+i]=150000
}

// Local founding households can occupy the first three homes. The second wave
// needs a regional route and service capacity. Never re-admit a family that left.
export function settleApplicants(current:Household[],d:Development,news:string[]){
  const residents=[...current],locals=residents.filter(h=>h.home.seat==='A')
  let room=d.servicePlaces-locals.reduce((n,h)=>n+h.size,0),added=0
  for(let i=0;i<11;i++){
    const id='applicant-'+i,building=i<3?'infill':'duplex',size=i<3?4:3
    if(size>room||i>=3&&!d.regionalAccess||residents.some(h=>h.id===id))continue
    if(!d.sites.some(s=>s.id===building&&s.connected))continue
    const b=d.map.buildings.find(b=>b.id===building)!
    const unit=Array.from({length:b.homes},(_,j)=>j).find(j=>!residents.some(h=>
      h.home.seat==='A'&&h.home.building===building&&h.home.unit===j))
    if(unit===undefined)continue
    residents.push({id,account:id,size,home:{seat:'A',building,unit}})
    room-=size;added+=size
  }
  if(added)news.push(added+' new residents moved into connected homes. They start paying taxes next month.')
  return residents.slice(current.length)
}
