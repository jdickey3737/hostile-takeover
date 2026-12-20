// Paired runs share the first sixteen months. Record paths separately to avoid
// counting visitor-led wins as proof that a takeover strategy worked.
import { practiceTown,nextOrders } from './campaign-steps.mts'
import { closeMonth,options,draft,type Game } from '../foundation/play/game.mts'
import { campaignScore } from '../foundation/play/campaign.mts'
import { hiringHost } from '../foundation/play/competition.mts'
import { campaignActive } from '../foundation/play/rivalry.mts'

export function adaptiveOrders(g:Game,boost=false){
 const picks=nextOrders(g,'combined')
 const moves=options(g)
 const defense=hiringHost(g)||campaignActive(g)?.sponsor||g.rivalry?.notice?.target===0
 for(const id of ['buyback',...(boost?['wageBoost']:[]),...(defense?['stayLocal']:[]),'civic-shops','civic-classes']){
  if(!moves.some(o=>o.id===id))continue
  try{draft(g,[...picks,id])}catch{continue}
  picks.push(id)
 }
 return picks
}
if(import.meta.main){
 const n=Number(process.argv[2]??4)
 for(const months of [36,60])for(let seed=654439;seed<654439+n;seed++){
  const base=practiceTown(seed,months)
  for(const style of ['original','wait','employers','combined','adapt','boost'] as const){
   let g=structuredClone(base)
   if(style!=='original')g.campaign!.competition={programs:[]}
   let threatened=0,lostControl=false
   while(!g.finished){
    const orders=style==='adapt'||style==='boost'?adaptiveOrders(g,style==='boost'):nextOrders(g,style==='original'?'combined':style)
    const accepted:string[]=[]
    for(const id of orders){
     try{draft(g,[...accepted,id])}catch{continue}
     accepted.push(id)
    }
    g=closeMonth(g,accepted,9)
    if(g.rivalry?.notice?.target===0)threatened++
    if(g.rivalry?.borough?.target===0)lostControl=true
   }
   const score=campaignScore(g),h=g.history.at(-1)!
   console.log(months,seed,style,Number(score.won),Math.round(h.cash/100),h.residents,h.controlled,threatened,Number(lostControl),score.paths.map(p=>p.count).join(''))
  }
 }
}
