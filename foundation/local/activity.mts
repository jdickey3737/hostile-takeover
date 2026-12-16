import { activityView } from '../core/activity.mts'
import { develop } from '../core/neighborhood.mts'
import { scaleLayout } from '../core/scale.mts'
import { roadOpening } from '../test/neighborhood.mts'
import type { Project } from '../core/neighborhood.mts'
import { rivalry } from './rivalry.mts'
import { building } from '../test/neighborhood.mts'

// Illustrative day. The eight actual starter households make one trip each.
// A second fixture shows how a tenant changes destinations.
export function activityStudy(){
  const opening=roadOpening()
  const layout=scaleLayout()
  const remaining=new Set(rivalry()[3].homeIds)
  const result=[]
  for(const plan of ['opening','infill','park','duplex'])for(const linked of [false,true]){
    const projects:Project[]=[]
    if(linked)projects.push(layout.connector,{kind:'ramp',side:'west'})
    if(plan==='park'||plan==='duplex')projects.push(layout.extension)
    if(plan==='infill'||plan==='park')projects.push(building('infill',layout.infill.entrance,
      {lots:layout.infill.lots,type:'homes',homes:3,placesPerHome:4}))
    if(plan==='park')projects.push(building('park',layout.park.entrance,{lots:layout.park.lots}))
    if(plan==='duplex')projects.push(opening.seats[0].offers.find(o=>o.id==='duplex')!.project!)
    const town=develop(opening.seats[0].neighborhood!,projects)
    for(const trading of [false,true])for(const moved of [false,true]){
      const families=opening.households!.filter(h=>h.home.seat==='A' && (!moved||remaining.has(h.id)))
      const trips=families.map((h,i)=>({id:h.id,from:h.home.building,
        to:trading?(i<6?'market':'services'):i%4===0?'services':plan==='park'?'park':'hall'}))
      if(linked && trading)for(let i=0;i<4;i++)trips.push({id:'visit-'+i,from:'outside',to:'market'})
      const tenants=trading?[{site:'market',business:'Grocer'},{site:'market',business:'Bakery'}]:[]
      result.push({plan,linked,trading,moved,...activityView(town,'A',families,tenants,trips)})
    }
  }
  return result
}
