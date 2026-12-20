import { startGame,closeMonth,options,draft,type Game } from '../foundation/play/game.mts'
import { launchCampaign,townTrial } from '../foundation/play/campaign.mts'
import { eventStart } from '../foundation/play/events.mts'
import { boroughs } from '../foundation/play/rivalry.mts'

export function practiceTown(seed=654440,months=60){
  let g=launchCampaign(startGame(seed,eventStart,undefined,true),months)
  for(const p of townTrial().plays)g=closeMonth(g,p.orders,p.tax)
  return g
}
export const strategies=['wait','homes','retail','employers','rivals','combined'] as const
export type Strategy=typeof strategies[number]
export function nextOrders(g:Game,style:Strategy){
  const m=g.opening.turn
  if(style==='wait')return []
  const build:Record<number,string[]>={18:['tower@150:0~loan9']}
  if(style==='homes')return build[m]??[]
  if(style!=='employers')Object.assign(build,{19:['deli@49:0'],20:['bakery@73:0']})
  if(style==='retail'||m<=20)return build[m]??[]
  const compete=style==='rivals'||style==='combined'
  if(compete)Object.assign(build,{23:['land-eastlink'],24:['land-westlink']})
  const a=build[m]??[],opts=options(g)
  const recruit=[3,1].find(n=>!boroughs(g).some(x=>x.target===n)&&opts.some(o=>o.id==='hire-'+n))
  const campaigns=compete?['join-','bid-',...(recruit?['hire-'+recruit]:[])]:[]
  for(const prefix of [...campaigns,...(style==='rivals'?[]:['lease-','freight'])]){
    const o=opts.find(o=>o.id.startsWith(prefix))
    if(!o)continue
    try{draft(g,[...a,o.id])}catch{continue}
    a.push(o.id)
  }
  return a
}
