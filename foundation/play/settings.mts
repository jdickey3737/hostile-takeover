import { referencePay } from './household-budget.mts'
import { houseTypes } from './placement.mts'
import type { Project } from '../core/neighborhood.mts'

export type Tuning=Record<string,Record<string,number>>
export const settingNames:Record<string,string>={
  household:'Reference household',region:'Regional economy',town:'Starting conditions',...Object.fromEntries(houseTypes.map(t=>[t.id,t.name])),
  workshop:'Vacant workshop',infill:'Three-home block',duplex:'Four duplexes',market:'Vacant Business Space',services:'Service center',
  street:'Street per cell',connect:'Highway approach',ramp:'Highway ramp'
}
export const settingFields:Record<string,[string,number,number]>={
  income:['Monthly take-home benchmark ($)',200,800],
  inflation:['Annual inflation (%)',0,30],unemployment:['Regional unemployment (%)',0,50],
  cash:['Starting cash ($)',1000,1000000],parkSeats:['Basic service places',1,500],
  price:['Price ($)',0,100000],upkeep:['Upkeep ($/mo)',0,10000],
  width:['Width',1,6],depth:['Depth',1,6],capacity:['People per home',1,100],seats:['Service places',1,500]
}
export function defaultTuning():Tuning{
  return {
    household:{income:referencePay},region:{inflation:2,unemployment:5},town:{cash:9000,parkSeats:12},
    ...Object.fromEntries(houseTypes.map(({id,price,upkeep,width,depth,capacity})=>[id,{price,upkeep,width,depth,capacity}])),
    workshop:{price:750,upkeep:35,width:3,depth:2},
    infill:{price:1300,upkeep:85,width:3,depth:3,capacity:5},
    duplex:{price:1800,upkeep:200,width:4,depth:3,capacity:4},
    market:{price:900,upkeep:0,width:4,depth:4},services:{price:800,upkeep:75,width:3,depth:3,seats:33},
    street:{price:150},connect:{price:700},ramp:{price:650}
  }
}
export function settingMin(id:string,key:string){
  if(key==='width'||key==='depth'){
    if(['workshop','infill','duplex','market','services'].includes(id))return 2
  }
  return settingFields[key][1]
}
export function validateTuning(values:Tuning):Tuning{
  const settings=defaultTuning()
  for(const [id,row] of Object.entries(settings))for(const key of Object.keys(row)){
    if((id==='workshop'||id==='region'||id==='household')&&!values[id])continue // Saved tuning from earlier versions.
    const value=values[id]?.[key]
    const [name,,max]=settingFields[key],min=settingMin(id,key)
    if(!Number.isSafeInteger(value)||value<min||value>max)
      throw Error(settingNames[id]+' · '+name+' must be a whole number from '+min+' to '+max+'.')
    row[key]=value
  }
  return settings
}
export function tuneProject(project:Project|undefined,row:Record<string,number>){
  if(project?.kind!=='building')return project
  // Preserve the template origin when it fits, including for legacy bare order IDs.
  const {width:w,depth:h}=row
  const origin=Math.min(...project.lots)
  const x=Math.min(origin%12,12-w),y=Math.min(Math.floor(origin/12),12-h)
  const lots=Array.from({length:w*h},(_,i)=>x+i%w+12*(y+Math.floor(i/w)))
  return {...project,lots,entrance:lots.includes(project.entrance)?project.entrance:lots[0],
    placesPerHome:row.capacity??0,servicePlaces:row.seats??0,upkeep:row.upkeep*100}
}
