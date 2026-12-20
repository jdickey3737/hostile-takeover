import { frontage,neighbors } from '../core/neighborhood.mts'
import type { Neighborhood } from '../core/neighborhood.mts'
import type { Order } from './construction.mts'
import { placedOrder } from './placement.mts'

// Only new, explicitly phased orders use these rules. Old street tokens replay unchanged.
export type StreetPhase={cells:number[];payment:number;laborBase:number}
export function streetQuote(map:Neighborhood,cells:number[],start:number,unit:number,split:boolean){
  const left=new Set(cells)
  if(!left.has(start)||left.size!==cells.length)throw Error('Select a starting cell on your route.')
  const sequence:number[]=[]
  let sections=0
  while(left.size){
    const first=sections?Math.min(...left):start
    sections++
    const queue=[first]
    left.delete(first)
    for(const i of queue){
      sequence.push(i)
      for(const n of neighbors(map,i))if(left.delete(n.to))queue.push(n.to)
    }
  }
  const n=cells.length,months=n<=5?1:n<=12?2:n<=20?3:4
  const upfront=sections*10000+Math.round(n*unit/2)
  const financed=months===1?upfront:Math.round(upfront*1.05)
  const total=split?financed:upfront
  const phases=Array.from({length:months},(_,k)=>{
    const share=(sum:number)=>Math.floor(sum*(k+1)/months)-Math.floor(sum*k/months)
    return {cells:sequence.slice(Math.ceil(k*n/months),Math.ceil((k+1)*n/months)),
      payment:split?share(total):k?0:total,laborBase:share(upfront)}
  })
  return {phases,sections,upfront,financed,total}
}
export function streetOrder(o:Order,token:string,map:Neighborhood,remaining:number):Order{
  const [route,cell,method,...extra]=token.split('~')
  const placed=placedOrder(o,route,map.height)
  if(o.id!=='street'||placed.project?.kind!=='streetPlan'||extra.length||String(Number(cell))!==cell||!['pay','split'].includes(method))throw Error('Invalid street project.')
  const quote=streetQuote(map,placed.project.cells,Number(cell),o.price,method==='split')
  if(method==='split'&&quote.phases.length>remaining)throw Error('Pay upfront. Monthly installments must end within this match.')
  return {...placed,months:quote.phases.length,price:quote.phases[0].payment,phases:quote.phases}
}
export function streetExposure(map:Neighborhood,cells:number[]){
  const active=new Set(cells)
  const adjacent=map.buildings.filter(b=>(b.homes||['market','bakery','deli'].includes(b.type)||b.id==='market')&&frontage(map,b).some(c=>active.has(c)))
  return {homes:adjacent.filter(b=>b.homes).map(b=>b.id),shop:adjacent.some(b=>['market','bakery','deli'].includes(b.type)||b.id==='market')}
}

// Construction still uses the cash price for employment. Only the timing of cash changes.
export function highwayTerms(o:Order){
  if(!['connect','ramp-east','ramp-west'].includes(o.id))throw Error('Only highway projects qualify.')
  const total=Math.round(o.price*1.05),now=Math.floor(total/2)
  return {upfront:o.price,total,now,next:total-now}
}
