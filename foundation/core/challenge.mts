import { develop } from './neighborhood.mts'
import type { Development, Ramp } from './neighborhood.mts'
import type { Road } from './roads.mts'
import type { Household } from './housing.mts'
import { rampSite, regionalRoutes } from './region.mts'
import type { Region } from './region.mts'

export const escrow='regional-challenge-escrow'
export type Terms = { target:string; duration:number; approach:Road; side:Ramp['side'] }
export type Challenge = Terms & {
  sponsor:string; fee:number; start:number; end:number
  origins:{id:string;seat:string}[]
}
type Town = { seat:string; development?:Development }

// Temporary access is a transport overlay. It never enters the defender's
// permanent construction plan or supplies permanent housing capacity.
export function temporaryRoute(region:Region,towns:Town[],challenge:Terms) {
  const target=towns.find(t=>t.seat===challenge.target)
  const site=region.towns.find(t=>t.seat===challenge.target)
  if(!target?.development || !site || !rampSite(region,site,challenge.side))
    throw new Error('No eligible rival interchange')
  if(target.development.regionalAccess)return towns
  const road=target.development.approachReady ? [] : [challenge.approach]
  const development=develop(target.development.map,[...road,{kind:'ramp',side:challenge.side}])
  return towns.map(t=>t===target?{seat:t.seat,development}:t)
}

export function validateChallenge(region:Region|undefined, sponsor:Town, target:Development|undefined,
                                   terms:Terms,turn:number,price:number) {
  if(!region || !sponsor.development?.regionalAccess || !target || target.regionalAccess ||
      sponsor.seat===terms.target || !Number.isSafeInteger(terms.duration) || terms.duration<1 ||
      !Number.isSafeInteger(turn+terms.duration) || price<=0)
    throw new Error('Challenge needs a funded sponsor with a ramp and a disconnected rival')
  const towns=temporaryRoute(region,[sponsor,{seat:terms.target,development:target}],terms)
  if(!regionalRoutes(region,towns)(sponsor.seat,terms.target))throw new Error('No route to rival')
}

export function challengeResult(c:Challenge,turn:number,households:Household[]) {
  const origin=new Map(c.origins.map(h=>[h.id,h.seat]))
  let gained=0,lost=0
  for(const h of households){
    if(origin.get(h.id)===c.sponsor && h.home.seat===c.target)lost+=h.size
    if(origin.get(h.id)===c.target && h.home.seat===c.sponsor)gained+=h.size
  }
  const outcome=turn<c.end?'active':gained>lost?'won':'failed'
  return {sponsor:c.sponsor,target:c.target,start:c.start,end:c.end,fee:c.fee,gained,lost,outcome,defenderAward:outcome==='failed'?c.fee:0}
}
