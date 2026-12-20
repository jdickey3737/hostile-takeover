import type { Development } from '../core/neighborhood.mts'
import type { Household } from '../core/housing.mts'
import type { Market } from './economy.mts'
import { walks } from './preferences.mts'

// Per dwelling in game cents, independent of the municipal construction quote.
const baseValues:Record<string,number>={tower:320000,flats:240000,duplex:180000,cottage:270000,homes:330000,twostory:410000,threestory:560000}
export type Listing={building:string;lot:number;type:string;units:number;occupied:number;value:number;payment:number;property:number}
export function homeValues(d:Development,locals:Household[],shop:boolean,market:Market,property:(id:string)=>number):Listing[]{
  const walk=walks(d)
  const fill=d.homes?Math.min(1,locals.length/d.homes):0
  // Quote before regional moves and founding applications. Those changes affect next month's prices.
  return d.map.buildings.filter(b=>b.homes&&d.sites.some(s=>s.id===b.id&&s.connected)).map(b=>{
    const access=(site:string)=>6/(5+walk(b.id,site))
    const factor=.90+.20*fill+.10*access('park')+.05*access('services')+(shop ? .05*access('market'):0)
    const value=Math.round((baseValues[b.type]??baseValues.homes)*market.factor*factor)
    return {building:b.id,lot:b.lots[0],type:b.type,units:b.homes,occupied:locals.filter(h=>h.home.building===b.id).length,
      value,payment:Math.round(value/100),property:property(b.id)}
  })
}
