import type { Road } from './roads.mts'

// All sites retain their original footprint, with entrances along local streets.
export function scaleLayout() {
  const width = 10, height = 10
  const cell = (x:number,y:number) => y*width+x
  const site = (id:string, type:string, x:number,y:number,w:number,h:number,entrance:number) => ({
    id,type,x,y,w,h,entrance,
    lots:Array.from({length:w*h},(_,i) => cell(x+i%w,y+Math.floor(i/w)))
  })
  const buildings = [
    site('market','market',0,0,4,4,33), site('hall','hall',4,0,4,3,24),
    site('homes-6','homes',0,4,3,3,52), site('homes-16','homes',0,7,3,3,72),
    site('homes-17','homes',4,7,3,3,75), site('services','services',7,7,3,3,77)
  ]
  const road = (type:Road['type'],from:number,to:number,axis:Road['axis']='horizontal'):Road => ({
    kind:'road',type,axis,from,to
  })
  return {width,height,anchor:34,buildings,
    roads:[road('street',43,73,'vertical'),road('street',34,54,'vertical'),road('street',64,67)],
    extension:road('street',68,68),
    duplex:site('duplex','duplex',6,3,4,3,58),
    infill:site('infill','homes',5,3,3,3,56),
    park:site('park','park',8,4,2,2,58),
    corridor:road('freeway',8,28,'vertical')}
}
