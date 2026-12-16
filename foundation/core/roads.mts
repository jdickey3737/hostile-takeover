// The endpoints describe the top row or left column of the corridor.
// Drawing in reverse never changes which cells a road reserves.
export type Road = {
  kind:'road'; type:'street'|'freeway'; axis:'horizontal'|'vertical'; from:number; to:number
}
type Grid = {width:number; height:number}

export function roadCells(grid:Grid, road:Road) {
  const {width,height} = grid
  const {type,axis,from,to} = road
  if (!['horizontal','vertical'].includes(axis) || !['street','freeway'].includes(type))
    throw new Error('Unknown road type or direction')
  if (![width,height,width*height,from,to].every(Number.isSafeInteger) ||
      width < 1 || height < 1 || Math.min(from,to) < 0 || Math.max(from,to) >= width*height)
    throw new Error('Road outside grid')
  const x = Math.min(from,to)%width, y = Math.floor(Math.min(from,to)/width)
  const horizontal = axis === 'horizontal'
  if (horizontal ? Math.floor(Math.max(from,to)/width) !== y : Math.max(from,to)%width !== x)
    throw new Error('Choose a straight segment')
  const span = type === 'freeway' ? 2 : 1
  if (horizontal ? y+span > height : x+span > width) throw new Error('Road width exceeds grid')
  const cells:number[] = []
  for (let i=Math.min(from,to); i<=Math.max(from,to); i+=horizontal ? 1 : width) {
    for (let j=0; j<span; j++) cells.push(i+j*(horizontal ? width : 1))
  }
  return cells.sort((a,b) => a-b)
}

export function roadNetwork(grid:Grid & {allowEmptyRoads?:boolean}, roads:Road[], occupied:Set<number>, anchor:number) {
  const streets = new Set<number>(), freeways = new Set<number>()
  for (const road of roads) {
    for (const cell of roadCells(grid,road)) {
      if (occupied.has(cell)) throw new Error('Road overlaps a building')
      if (streets.has(cell) || freeways.has(cell)) throw new Error('Road cell already reserved')
      if (road.type === 'street') streets.add(cell)
      else freeways.add(cell)
    }
  }
  if (!streets.has(anchor) && !(grid.allowEmptyRoads && roads.length===0)) throw new Error('Local access needs a street at the anchor')
  const distance = new Map<number,number>()
  const queue = streets.has(anchor)?[anchor]:[]
  if(queue.length)distance.set(anchor,0)
  const adjacent = (i:number) => [i-grid.width,i+grid.width,
    i%grid.width ? i-1 : -1, (i+1)%grid.width ? i+1 : -1]
  for (const i of queue) {
    for (const j of adjacent(i)) {
      if (!streets.has(j) || distance.has(j)) continue
      distance.set(j,distance.get(i)!+1)
      queue.push(j)
    }
  }
  function entrance(lot:number) {
    const steps = adjacent(lot).flatMap(i => distance.has(i) ? [distance.get(i)!+1] : [])
    return steps.length ? Math.min(...steps) : undefined
  }
  return {streets,freeways,distance,entrance}
}
