import { develop } from '../core/neighborhood.mts'
import { scaleLayout } from '../core/scale.mts'
import { building, roadOpening } from '../test/neighborhood.mts'
import type { Project } from '../core/neighborhood.mts'

export function landStudy() {
  const layout = scaleLayout()
  const seat = roadOpening().seats[0]
  const infill = building('infill',106,{type:'homes',homes:3,placesPerHome:4,
    lots:[74,75,76,90,91,92,106,107,108]})
  const park = building('park',109,{lots:[93,94,109,110]})
  const plans:Record<string,Project[]> = {
    opening:[],
    infill:[infill],
    park:[infill,park,layout.extension],
    duplex:[seat.offers.find(o => o.id === 'duplex')!.project!,layout.extension]
  }
  return Object.entries(plans).flatMap(([plan,projects]) =>
    (['none','street','freeway'] as const).map(corridor => {
      const extra = corridor === 'none' ? [] : [{...layout.corridor,type:corridor}]
      const view = develop(seat.neighborhood!,[...projects,...extra])
      const {map,sites,homes,housingPlaces,servicePlaces,vacantLots,land} = view
      return {plan,corridor,sites,homes,housingPlaces,servicePlaces,vacantLots,land,
        buildings:map.buildings.map(({id,type,lots,entrance}) => ({id,type,lots,entrance})),
        roads:map.roads}
    }))
}
