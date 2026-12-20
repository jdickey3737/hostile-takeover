import { practiceTown,nextOrders,strategies } from './campaign-steps.mts'
import { closeMonth } from '../foundation/play/game.mts'
import { campaignScore } from '../foundation/play/campaign.mts'

const samples=Number(process.argv[2]??4)
for(const months of [36,60]){
  for(let seed=654439;seed<654439+samples;seed++){
    const start=practiceTown(seed,months)
    for(const style of strategies){
      let g=start
      while(!g.finished)g=closeMonth(g,nextOrders(g,style),9)
      const h=g.history.at(-1)!,score=campaignScore(g)
      console.log(months,seed,style,h.month,score.won?'win':'loss',h.residents,h.jobs!.local,h.jobs!.spentHere,
        Math.round(h.economy!.visitingSales/100),h.controlled,Math.round(h.cash/100),score.paths.map(p=>p.count).join(''))
    }
  }
}
