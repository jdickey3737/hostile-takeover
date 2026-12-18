import { eventStart,incident,responseMenu } from '../foundation/play/events.mts'
import { workshopTrial } from '../foundation/play/commerce.mts'
import { closeMonth,startGame,standing,draft } from '../foundation/play/game.mts'
import { P } from './h.mts'
console.log('Strategy | Responses | Finishes | Wins | Mean final cash | Stable households | Contract wins / bids | Moves between towns')
for(const style of ['mill','studio','regional']){
 for(const respond of [false,true]){
  let wins=0,finished=0,cash=0,stable=0,bids=0,awards=0,moves=0
  for(let seed=1;seed<=32;seed++){
   let g=startGame(seed,eventStart)
   while(!g.finished){
    const m=g.opening.turn,e=incident(g.opening)
    const orders=style==='regional'?[...(P.regional.orders[m-1]??[])]:[...(workshopTrial().plays[m-1]?.orders??(m===7?[style]:[]))]
    if(e?.start===m&&respond){
     const choices=responseMenu(g,0)
     const id=style==='studio'&&choices.includes('retrain')?'retrain':choices[0]
     if(id){
      try{draft(g,[...orders,id]);orders.push(id)}catch{ /* keep funds if unaffordable */ }
     }
    }
    g=closeMonth(g,orders,style!=='regional'&&m===3?6:9)
    if(orders.includes('recruit')){bids++;awards+=+!!g.towns[0].policy?.contract}
    moves+=g.history.at(-1)!.news.filter(s=>s.includes(' people moved from ')).length
   }
   if(g.history.length!==16)continue
   finished++
   wins+=+(standing(g)>0)
   cash+=g.opening.balances['town-A']-(g.towns[0].debt??0)
   stable+=g.history.at(-1)!.economy!.standards!.stable
  }
  console.log([style,respond?'first available (studio trains)':'pass',finished,wins,(cash/100/finished).toFixed(2),(stable/finished).toFixed(2),awards+'/'+bids,moves].join(' | '))
 }
}
