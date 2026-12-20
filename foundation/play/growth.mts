import type { Building,Development } from '../core/neighborhood.mts'
import type { Household } from '../core/housing.mts'
import { walks } from './preferences.mts'

export const growthTypes={
 tower:{name:'Apartment tower',price:2900,upkeep:220,service:0},
 flats:{name:'Apartments',price:1450,upkeep:115,service:0},
 bakery:{name:'Bakery',price:425,upkeep:25,service:0},
 deli:{name:'Deli',price:450,upkeep:25,service:0},
 clinic:{name:'Service branch',price:450,upkeep:45,service:16}
}
export function growthType(id:string){
 const key=id.replace(/\d+$/,'')
 return Object.hasOwn(growthTypes,key)?key as keyof typeof growthTypes:undefined
}
export const satellite=(b:Building)=>b.type==='bakery'||b.type==='deli'
export const renewal=(id:string)=>id.startsWith('replace-')||id.startsWith('improve-')
export function parcelAddress(b:Building){
 const lot=Math.min(...b.lots)
 return String.fromCharCode(65+lot%12)+(Math.floor(lot/12)+1)
}
export function retailSites(d:Development,main:boolean,population:number){
 return d.map.buildings.filter(b=>(b.id==='market'&&main||satellite(b)&&population>=8)&&d.sites.some(s=>s.connected&&s.id===b.id))
}
// shopCosts defaults to a ten-job main store. Supply the difference for this set of sites.
export function retailJobs(shops:Building[]){
 return shops.reduce((n,b)=>n+(b.id==='market'?10:3)+(b.improved?2:0),0)-10
}
// Additional choices attract customers with diminishing returns. Each household still buys once.
export function retailDraw(shops:Building[]){
 const kinds=new Set(shops.map(b=>b.type))
 return Math.min(1.8,Math.max(0,kinds.size-1)*.55+(shops.length-kinds.size)*.12+shops.filter(b=>b.improved).length*.35)
}
export function shoppingWalks(d:Development,shops:Building[]){
 const distance=walks(d)
 return (home:string,id:string)=>id==='market'&&shops.length?Math.min(...shops.map(b=>distance(home,b.id))):
  id==='services'?Math.min(distance(home,id),...d.map.buildings.filter(b=>b.type==='clinic').map(b=>distance(home,b.id))):distance(home,id)
}
// Reserve existing vacant homes, largest households first. No displacement or reliance on planned construction.
export function relocationPlan(d:Development,people:Household[],orders:string[]){
 const remove=new Set(orders.filter(id=>id.startsWith('replace-')).map(id=>id.slice(8)))
 if(!remove.size)return []
 const here=people.filter(h=>h.home.seat==='A')
 const retained=d.map.buildings.filter(b=>!remove.has(b.id)&&d.sites.some(s=>s.id===b.id&&s.connected))
 if(d.map.buildings.some(b=>remove.has(b.id)&&b.servicePlaces)&&retained.reduce((n,b)=>n+b.servicePlaces,0)<here.reduce((n,h)=>n+h.size,0))
  throw Error('Add service capacity before closing this branch.')
 const free=retained.flatMap(b=>Array.from({length:b.homes},(_,unit)=>({building:b.id,unit,size:b.placesPerHome})))
  .filter(v=>!here.some(h=>h.home.building===v.building&&h.home.unit===v.unit)).sort((a,b)=>a.size-b.size)
 return here.filter(h=>remove.has(h.home.building)).sort((a,b)=>b.size-a.size).map(h=>{
  const index=free.findIndex(v=>v.size>=h.size)
  if(index<0)throw Error('Needs a connected vacant home for '+h.size+' people first.')
  const {building,unit}=free.splice(index,1)[0]
  return {id:h.id,building,unit}
 })
}

// Preserve the original seven closes so alternative plans share an opening.
export function growthTrial(){
  const orders=[
    ['infill@4:0','street@39,40,41,42,43,51,55,63,67,75,79,87,88,89,90,91~41~pay'],
    ['market@56:0','threestory@7:0'],
    ['workshop@100:0','threestory2@2:0'],
    ['mill','shareShop'],
    ['services@9:0','threestory3@0:0','street@36,37,38,44,45,46,47~38~pay'],
    ['sponsor'],['cleanup']
  ]
  return {seed:654439,tax:9,pay:65,extended:true,orders:[] as string[],
    plays:orders.map((orders,i)=>({orders,tax:9,pay:i===6?65:50,frontage:true,expandedHomes:true,deals:true}))}
}
