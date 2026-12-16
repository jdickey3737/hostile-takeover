import type { Road } from './roads.mts'

// Trial proportions for a single neighborhood, shared with the visual study.
export function scaleLayout() {
  const width = 16, height = 16
  const cell = (x:number,y:number) => y*width+x
  const site = (id:string, type:string, x:number,y:number,w:number,h:number,door:number) => ({
    id,type,x,y,w,h,entrance:cell(door,y<7 ? y+h-1 : y),
    lots:Array.from({length:w*h},(_,i) => cell(x+i%w,y+Math.floor(i/w)))
  })
  const buildings = [
    site('homes-6','homes',1,4,3,3,2), site('homes-16','homes',4,4,3,3,5),
    site('homes-17','homes',7,4,3,3,8), site('hall','hall',1,8,4,3,3),
    site('market','market',5,8,4,4,7), site('services','services',9,8,3,3,10)
  ]
  const road = (type:Road['type'],x:number,y:number,end:number):Road => ({
    kind:'road',type,axis:'horizontal',from:cell(x,y),to:cell(end,y)
  })
  return {width,height,anchor:cell(0,7),buildings,
    roads:[road('street',0,7,10)],
    extension:road('street',11,7,13),
    duplex:site('duplex','duplex',11,4,4,3,12),
    corridor:road('freeway',0,13,15)}
}
