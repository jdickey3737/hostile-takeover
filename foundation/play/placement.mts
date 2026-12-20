import { growthType } from './growth.mts'
import type { Neighborhood,Project } from '../core/neighborhood.mts'
import { roadCells } from '../core/roads.mts'
import { scaleLayout } from '../core/scale.mts'
import type { Order } from './construction.mts'

const board=scaleLayout()
export const approachCells=roadCells(board,board.connector)
export const starts=[
  {name:'East Meadow',hint:'Room for a wide block east of Town Hall.'},
  {name:'West End',hint:'A 3×5 plot west of the highway approach.'},
  {name:'South Green',hint:'A 3×5 plot between the approach and Services. Streets reach farther east.'}
]
export function setStart(map:Neighborhood,index:number){
  if(!Number.isInteger(index)||!starts[index])throw Error('Unknown starting layout')
  if(index===0)return
  const block=map.buildings.find(b=>b.id===(index===1?'homes-16':'homes-17'))!
  Object.assign(block,{lots:[...board.infill.lots],entrance:board.infill.entrance,rotation:0})
  if(index===2){
    // Move one redundant road cell from D5 to I7, keeping total land use equal.
    map.roads!.find(r=>r.from===51)!.from+=board.width
    map.roads!.push({...board.extension})
  }
}

export const houseTypes=[
  {id:'cottage',name:'Cottage',width:1,depth:2,floors:1,household:2,capacity:3,price:300,upkeep:20},
  {id:'twostory',name:'Two-story house',width:1,depth:3,floors:2,household:3,capacity:4,price:425,upkeep:30},
  {id:'threestory',name:'Three-story house',width:2,depth:3,floors:3,household:4,capacity:5,price:575,upkeep:35}
]
export function houseType(id:string){
  return houseTypes.find(t=>t.id===id.replace(/[0-9]+$/,''))
}
export const orderKey=(token:string)=>token.split('@')[0]
export function movable(id:string){return !!growthType(id)||!!houseType(id)||['infill','duplex','park','street','services','market','workshop'].includes(id)}

// A saved placement refers to the catalog footprint, never to client-supplied lots or costs.
export function positionProject(project:Project,cell:number,rotation:number,height=board.height):Project {
  const n=board.width
  if(!Number.isInteger(cell)||cell<0||cell>=n*height||!Number.isInteger(rotation)||rotation<0||rotation>3)
    throw Error('Invalid placement')
  if(project.kind==='road'&&project.from===project.to&&rotation===0)return {...project,from:cell,to:cell}
  if(project.kind!=='building')throw Error('Fixed project')
  const x=Math.min(...project.lots.map(i=>i%n)),y=Math.floor(Math.min(...project.lots)/n)
  const w=Math.max(...project.lots.map(i=>i%n))-x+1,h=project.lots.length/w
  if(cell%n+(rotation%2?h:w)>n||Math.floor(cell/n)+(rotation%2?w:h)>height)
    throw Error('Outside neighborhood')
  function move(i:number){
    let a=i%n-x,b=Math.floor(i/n)-y
    for(let j=0;j<rotation;j++)[a,b]=[(j%2?w:h)-1-b,a]
    return cell+a+n*b
  }
  return {...project,rotation,lots:project.lots.map(move).sort((a,b)=>a-b),entrance:move(project.entrance)}
}

export function placedOrder(order:Order,token:string,height=board.height):Order{
  if(token===order.id)return order
  if(order.id==='street'&&token.startsWith('street@')&&!token.includes(':')){
    const cells=token.slice(7).split(',').map(Number).sort((a,b)=>a-b)
    if(!cells.length||new Set(cells).size!==cells.length||token!=='street@'+cells.join(',')||
       cells.some(i=>!Number.isInteger(i)||i<0||i>=board.width*height||approachCells.includes(i)))
      throw Error('Invalid street cells')
    return {...order,price:order.price*cells.length,project:{kind:'streetPlan',cells}}
  }
  const match=/^([a-z]+[0-9]*)@(0|[1-9]\d{0,2}):([0-3])$/.exec(token)
  if(!match||match[1]!==order.id||!movable(order.id)||!order.project)throw Error('Invalid placement')
  const project=positionProject(order.project,+match[2],+match[3],height)
  const lots=project.kind==='building'?project.lots:[+match[2]]
  if(lots.some(i=>approachCells.includes(i)))throw Error('Keep D9–D12 clear for the highway access road.')
  return {...order,project}
}
