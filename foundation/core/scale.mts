import type { Road } from './roads.mts'

// All sites retain their original footprint, with entrances along local streets.
export function scaleLayout() {
  const width = 12, height = 12
  const cell = (x:number,y:number) => y*width+x
  const site = (id:string, type:string, x:number,y:number,w:number,h:number,entrance:number) => ({
    id,type,x,y,w,h,entrance,
    lots:Array.from({length:w*h},(_,i) => cell(x+i%w,y+Math.floor(i/w)))
  })
  const buildings = [
    site('market','market',0,0,4,4,cell(3,3)), site('hall','hall',4,0,4,3,cell(4,2)),
    site('homes-6','homes',0,4,3,3,cell(2,5)), site('homes-16','homes',0,7,3,3,cell(2,7)),
    site('homes-17','homes',4,7,3,3,cell(5,7)), site('services','services',7,7,3,3,cell(7,7))
  ]
  const road = (type:Road['type'],from:number,to:number,axis:Road['axis']='horizontal'):Road => ({
    kind:'road',type,axis,from,to
  })
  return {width,height,anchor:cell(4,3),gateway:cell(3,11),buildings,
    roads:[road('street',cell(3,4),cell(3,7),'vertical'),road('street',cell(4,3),cell(4,5),'vertical'),road('street',cell(4,6),cell(7,6))],
    connector:road('street',cell(3,8),cell(3,11),'vertical'),
    extension:road('street',cell(8,6),cell(8,6)),
    duplex:site('duplex','duplex',6,3,4,3,cell(8,5)),
    infill:site('infill','homes',5,3,3,3,cell(6,5)),
    park:site('park','park',8,4,2,2,cell(8,5)),
    corridor:road('freeway',cell(10,0),cell(10,2),'vertical')}
}
