import { develop } from '../core/neighborhood.mts'
import { scaleLayout } from '../core/scale.mts'
import { building, roadOpening } from '../test/neighborhood.mts'
import type { Project } from '../core/neighborhood.mts'

export function landStudy() {
  const layout = scaleLayout()
  const seat = roadOpening().seats[0]
  const infill = building('infill',layout.infill.entrance,{type:'homes',homes:3,placesPerHome:4,
    lots:layout.infill.lots})
  const park = building('park',layout.park.entrance,{lots:layout.park.lots})
  const plans:Record<string,Project[]> = {
    opening:[],
    infill:[infill],
    park:[infill,park,layout.extension],
    duplex:[seat.offers.find(o => o.id === 'duplex')!.project!,layout.extension]
  }
  return (['local','road','west','east'] as const).flatMap(link => Object.entries(plans).flatMap(([plan,projects]) =>
    (['none','street','freeway'] as const).map(corridor => {
      const extra = corridor === 'none' ? [] : [{...layout.corridor,type:corridor}]
      const view = develop(seat.neighborhood!,[...projects,...extra,...(link!=='local' ? [layout.connector] : []),
        ...(link==='west'||link==='east' ? [{kind:'ramp' as const,side:link}] : [])])
      const {map,sites,homes,housingPlaces,servicePlaces,vacantLots,land} = view
      return {link,gateway:map.gateway,regionalAccess:view.regionalAccess,width:map.width,height:map.height,plan,corridor,sites,homes,housingPlaces,servicePlaces,vacantLots,land,
        buildings:map.buildings.map(({id,type,lots,entrance}) => ({id,type,lots,entrance})),
        roads:map.roads}
    })))
}
