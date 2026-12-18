// Paired comparison. The four variants differ only in the final month's crew and relief.
import { first } from './h.mts'
import { affordabilityStart } from '../foundation/play/affordability.mts'
import { closeMonth,standing,startGame } from '../foundation/play/game.mts'
const choices=[[],['relief'],['packing'],['packing','relief']]
const results=choices.map(orders=>({orders:orders.join(' + ')||'none',goals:0,stable:0,both:0,retained:0}))
const openings=Array.from({length:60},(_,i)=>{
  let g=startGame(i+1,affordabilityStart)
  for(const orders of [first,['market@88:2'],['guarantee','services@4:3','duplex@72:3'],[],['office']]){
    g.publicPay=80
    g=closeMonth(g,orders,g.history.length<2?9:6)
  }
  return g
})
for(const g of openings){
  for(const [i,orders] of choices.entries()){
    const end=closeMonth(g,orders,6)
    const h=end.history.at(-1)!,s=h.economy!.standards!,row=results[i]
    const won=standing(end)>0,stable=s.count>0&&s.stable*2>=s.count
    row.goals+=+won
    row.stable+=+stable
    row.both+=+(won&&stable)
    row.retained+=h.economy!.pressure!.total
  }
}
console.log('Month 6 | Municipal goal | Half cover costs | Both | Mean property tax waived')
for(const r of results)console.log([r.orders,r.goals,r.stable,r.both,(r.retained/6000).toFixed(2)].join(' | '))

// Reuse identical openings for all nine final-month settings. Tax is 6% for the bid.
console.log('\nFinal pay | Final tax | Municipal goal | Half cover costs | Both')
for(const pay of [50,65,80])for(const tax of [6,9,12]){
  let wins=0,stable=0,both=0
  for(const opening of openings){
    const g=closeMonth({...opening,publicPay:pay},['packing','relief'],tax)
    const s=g.history.at(-1)!.economy!.standards!
    const won=standing(g)>0,covered=s.count>0&&s.stable*2>=s.count
    wins+=+won
    stable+=+covered
    both+=+(won&&covered)
  }
  console.log([pay,tax+'%',wins,stable,both].join(' | '))
}
