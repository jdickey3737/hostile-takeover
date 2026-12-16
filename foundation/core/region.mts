import { roadCells } from './roads.mts'
import type { Road } from './roads.mts'
import type { Development } from './neighborhood.mts'

export type Region = {
  width:number; height:number; highways:Road[]; path:number[][]
  towns:{seat:string; x:number; y:number; turn:number; approach:Road}[]
}

export function startingRegion(gap:6|15=6,winding=true):Region {
  const compact=gap===6
  const margin=compact?2:0
  const width=24+gap+2*margin, height=24+gap
  const cell=(x:number,y:number)=>y*width+x
  const spine=compact?14:18
  // Each knot locates the northwest cell of a 2×2 turning square.
  const path=[[0,spine],...(winding ? (compact ?
    [[11,14],[11,12],[16,12],[16,16],[21,16],[21,14]] :
    [[11,18],[11,14],[16,14],[16,22],[25,22],[25,18]]) : []),[width-2,spine]]
  const segments=path.slice(1).map(([x,y],i):Road=>{
    const [a,b]=path[i]
    return {kind:'road',type:'freeway',axis:a===x?'vertical':'horizontal',
      from:cell(Math.min(a,x),Math.min(b,y)),to:cell(Math.max(a,x)+(a===x?0:1),Math.max(b,y)+(a===x?1:0))}
  })
  const bypass=(x:number):Road=>({kind:'road',type:'freeway',axis:'vertical',from:cell(x,0),to:cell(x,height-1)})
  return {
    width,height,path,
    highways:[...segments,
      ...(compact?[bypass(0),bypass(width-2)]:[bypass(spine)])
    ],
    towns:['A','B','C','D'].map((seat,i)=>{
      const x=margin+i%2*(12+gap), y=i<2?0:12+gap
      const junction=x+(y?8:3)
      return {seat,x,y,turn:y?2:0,
        approach:{kind:'road',type:'street',axis:'vertical',from:cell(junction,y?y-1:12),to:cell(junction,y?spine+2:spine-1)}}
    })
  }
}

// Compare outward reach from the original boundary. No ownership changes.
// Public roads and designated approaches stay outside proposed expansion.
export function competingFrontage(region:Region, reach:number) {
  if (!Number.isSafeInteger(reach)||reach<0) throw new Error('Invalid reach')
  const blocked=new Set([...region.highways,...region.towns.map(t=>t.approach)].flatMap(r=>roadCells(region,r)))
  const claims=new Map<number,string[]>()
  for(const t of region.towns){
    const seen=new Set<number>()
    let front:number[]=[]
    for(let x=t.x;x<t.x+12;x++)for(let y=t.y;y<t.y+12;y++)front.push(y*region.width+x)
    for(let step=0;step<=reach;step++){
      const next:number[]=[]
      for(const i of front){
        if(seen.has(i)||blocked.has(i))continue
        seen.add(i)
        if(step)claims.set(i,[...(claims.get(i)??[]),t.seat])
        const x=i%region.width
        if(x>0)next.push(i-1)
        if(x<region.width-1)next.push(i+1)
        if(i>=region.width)next.push(i-region.width)
        if(i<region.width*(region.height-1))next.push(i+region.width)
      }
      front=next
      if(!front.length)break
    }
  }
  return [...claims].filter(([i,seats])=>seats.length>1 && !region.towns.some(t=>
    i%region.width>=t.x&&i%region.width<t.x+12&&Math.floor(i/region.width)>=t.y&&Math.floor(i/region.width)<t.y+12
  )).map(([cell,seats])=>({cell,seats:seats.sort()})).sort((a,b)=>a.cell-b.cell)
}

// One pair of slip lanes at the end of a public approach. The local
// side is mirrored for rotated towns. Both mouths must touch pavement.
export function rampSite(region:Region,t:Region['towns'][number],side:'west'|'east'){
  const delta=(side==='west'?-1:1)*(t.turn===2?-1:1)
  const step=t.turn===2?-region.width:region.width
  const end=t.approach.to
  const footprint=[end,end+delta]
  const highway=new Set(region.highways.filter(r=>r.type==='freeway').flatMap(r=>roadCells(region,r)))
  if(Math.floor(end/region.width)!==Math.floor((end+delta)/region.width) ||
     footprint.some(i=>highway.has(i)||!highway.has(i+step)))return null
  return {side,footprint, mouths:footprint.map(i=>i+step)}
}

// Only a designated exit joins the public network. Two adjoining highway
// strips form a shared junction in this regional test map.
export function regionalRoutes(region:Region, plans:{seat:string;development?:Development}[]) {
  const cells=new Set(region.highways.flatMap(r=>roadCells(region,r)))
  const exits=new Map<string,number>()
  const adjacent=(i:number)=>[i-region.width,i+region.width,
    i%region.width?i-1:-1,(i+1)%region.width?i+1:-1]
  for (const t of region.towns) {
    const town=plans.find(p=>p.seat===t.seat)?.development
    if (!town?.regionalAccess || !town.map.ramp) continue
    const ramp=rampSite(region,t,town.map.ramp.side)
    if(!ramp) continue
    const {width,height,gateway}=town.map
    if (gateway===undefined) continue
    const x=gateway%width, y=Math.floor(gateway/width)
    const exit=(t.y+(t.turn===2?height-1-y:y))*region.width+t.x+(t.turn===2?width-1-x:x)
    const approach=roadCells(region,t.approach)
    if (!approach.some(i=>adjacent(exit).includes(i))) throw new Error('Misaligned highway approach')
    for (const i of [...approach,...ramp.footprint]) cells.add(i)
    cells.add(exit)
    exits.set(t.seat,exit)
  }
  const component=new Map<number,number>()
  for (const start of cells) {
    if (component.has(start)) continue
    const queue=[start]
    component.set(start,start)
    for (const i of queue) for (const n of adjacent(i)) {
      if (!cells.has(n) || component.has(n)) continue
      component.set(n,start)
      queue.push(n)
    }
  }
  const outside=new Set([...cells].filter(i=>i<region.width || i>=region.width*(region.height-1) ||
    i%region.width===0 || i%region.width===region.width-1).map(i=>component.get(i)))
  return (a:string,b?:string)=>{
    if (a===b) return true
    const group=component.get(exits.get(a) ?? -1)
    if (group===undefined) return false
    return b===undefined ? outside.has(group) : group===component.get(exits.get(b) ?? -1)
  }
}
