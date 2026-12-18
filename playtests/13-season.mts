// Fixed plans, no retries or dropped orders. Compare the co-op with and without freight.
import { P,closeMonth,startGame } from './h.mts'
import { seasonStart,seasonProgress } from '../foundation/play/season.mts'
import { standing } from '../foundation/play/game.mts'
console.log('Plan | Finishes | Job path | Wins | Mean M10 residents | Mean cash after debt')
for(const plan of ['Local co-op','Regional co-op','Local without orders']){
 const regional=plan==='Regional co-op'
 const orders=regional?P.regional.orders:P.shop.orders
 let finishes=0,paths=0,wins=0,residents=0,cash=0
 for(let seed=1;seed<=60;seed++){
  let g=startGame(seed,seasonStart)
  while(!g.finished){
   const m=g.opening.turn
   g.publicPay=regional?50:80
   g=closeMonth(g,orders[m-1]??(m>=7&&plan==='Local co-op'?['dispatch']:[]),regional||m<3?9:6)
  }
  const h=g.history.at(-1)!
  if(h.month!==10)continue
  finishes++
  paths+=+seasonProgress(g).qualified
  wins+=+(standing(g)>0)
  residents+=h.residents
  cash+=h.cash-(g.towns[0].debt??0)
 }
 console.log([plan,finishes,paths,wins,(residents/finishes).toFixed(1),(cash/100/finishes).toFixed(2)].join(' | '))
}
