import { escrow } from '../core/challenge.mts'
import { startingRegion } from '../core/region.mts'
import { fixture } from './opening.mts'
import { scaleLayout } from '../core/scale.mts'
import type { Building, Neighborhood, Street } from '../core/neighborhood.mts'

export function street(from:number,to:number): Street {
  return {kind:'street',from,to}
}
export function building(id:string,lot:number,fields:Partial<Building>={}): Building {
  return {kind:'building',id,type:id,lots:[lot],entrance:lot,homes:0,placesPerHome:0,
          servicePlaces:0,upkeep:0,...fields}
}

// A test layout only. Lot 12 is the center and 13 is its eastern neighbor.
export function block(): Neighborhood {
  return {
    width:5,height:5,anchor:12,upkeepRecipient:'maintenance',
    streets:[street(12,7),street(12,11),street(12,17),street(7,6),street(17,16)],
    buildings:[
      building('hall',12),building('market',11),building('services',7,{servicePlaces:45}),
      ...[6,16,17].map(lot => building('homes-'+lot,lot,{type:'homes',homes:3,placesPerHome:4}))
    ]
  }
}

export function neighborhoodOpening() {
  const opening = fixture()
  opening.rules = 'opening-map-v1'
  opening.balances.maintenance = 0
  opening.households = []
  for (const s of opening.seats) {
    s.neighborhood = block()
    for (let i=0; i<8; i++) {
      const id = s.id+'-family-'+i
      opening.balances[id] = 0
      opening.households.push({
        id, account:id, size:i === 0 ? 2 : 4,
        home:{seat:s.id, building:'homes-'+[6,16,17][Math.floor(i/3)], unit:i%3}
      })
    }
    for (const o of s.offers) {
      if (o.id === 'street') o.project = street(12,13)
      if (o.id === 'duplex') o.project = building('duplex',13,{homes:8,placesPerHome:3,upkeep:20_000})
    }
  }
  return opening
}

// Keep the same household and building IDs for comparisons with the edge map.
export function roadOpening() {
  const opening = neighborhoodOpening()
  opening.rules = 'regional-ramps-v2'
  opening.region = startingRegion()
  opening.balances[escrow]=0
  for (const seat of opening.seats) {
    const layout = scaleLayout()
    const map = seat.neighborhood!
    map.width = layout.width
    map.height = layout.height
    map.anchor = layout.anchor
    map.gateway = layout.gateway
    map.streets = []
    map.roads = layout.roads
    // Cost is deliberately unset in the balance model. Zero is test data.
    seat.offers.push({id:'connect',project:layout.connector,actions:1,price:0,liability:0,recipient:'contractor'})
    for(const target of opening.region.towns.filter(t=>t.seat!==seat.id)){
      seat.offers.push({id:'challenge-'+target.seat,actions:1,price:600_000,liability:0,recipient:escrow,
        challenge:{target:target.seat,duration:3,approach:layout.connector,side:'west'}})
    }
    for(const side of ['west','east'] as const)
      seat.offers.push({id:'ramp-'+side,project:{kind:'ramp',side},actions:1,price:0,liability:0,recipient:'contractor'})
    for (const b of map.buildings) {
      const site = layout.buildings.find(s => s.id === b.id)!
      b.lots = site.lots
      b.entrance = site.entrance
    }
    for (const offer of seat.offers) {
      if (offer.id === 'street') offer.project = layout.extension
      if (offer.project?.kind === 'building') {
        offer.project.lots = layout.duplex.lots
        offer.project.entrance = layout.duplex.entrance
      }
    }
  }
  return opening
}
