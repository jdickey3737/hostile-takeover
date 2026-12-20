// Each policy gets the same seed, first five orders, tax and public pay.
// Probe a real site without spending the money. Count unaffordable orders as misses.
import { balanceDefaults } from '../foundation/play/balance.mts'
import { eventStart } from '../foundation/play/events.mts'
import { startGame,closeMonth,options,standing,draft } from '../foundation/play/game.mts'
import { growthTrial } from '../foundation/play/growth.mts'

const trial=growthTrial()
const plans={
  conservative:{month:9,build:'flats@103:0~loan6'},
  balanced:{month:7,build:'flats@103:0~loan6'},
  aggressive:{month:6,build:'duplex@103:0~loan6'},
  earlyApartments:{month:6,build:'flats@103:0~loan6'},
  overbuilt:{month:9,build:'twostory@48:0~loan6'}
}
for(const [style,strategy] of Object.entries(plans))for(const revised of [false,true]){
  let wins=0,blocked=0,bank=0,wait=0,withinOne=0,population=0,margin=0,checked=0
  const count=32
  for(let seed=trial.seed;seed<trial.seed+count;seed++){
    let g=startGame(seed,eventStart,undefined,true)
    g.localPayroll=true
    if(revised)g.balance=balanceDefaults()
    let first=17,borrowed=false,missed=false
    while(!g.finished){
      const m=g.opening.turn
      if(m>=7)g.publicPay=65
      const orders=m<=5?trial.plays[m-1].orders:m===strategy.month?[strategy.build]:[]
      if(style==='overbuilt'){
        if(m===8)orders.push('bakery@49:0','deli@73:0')
        if(m===9)orders.push('duplex@96:1~loan6')
      }
      if(m>=14&&options(g).some(o=>o.id==='freight'))orders.push('freight')
      if(m>strategy.month&&first===17&&m<=15){
        const id=style==='overbuilt'?'clinic@103:0':'bakery@49:0'
        try{
          const p=draft(g,[id])
          if(!p.reserved.sites.some(s=>s.id===id.split('@')[0]&&s.connected))throw Error('Disconnected probe')
          first=m
        }catch(e){if(!(e instanceof Error&&e.message.includes('Short by')))throw e}
      }
      try{g=closeMonth(g,orders,9)}
      catch(e){
        if(!(e instanceof Error&&e.message.includes('Short by')))throw e
        missed=true
        break
      }
      borrowed||=!!g.towns[0].debt
      if(m===8){
        const h=g.history.at(-1)!
        margin+=h.net/(h.operations+h.net)
        checked++
      }
    }
    if(missed){blocked++;continue}
    if(borrowed)bank++
    if(standing(g))wins++
    population+=g.history.at(-1)!.residents
    const delay=Math.min(first,16)-strategy.month-1
    wait+=delay
    if(delay<=1)withinOne++
  }
  const completed=count-blocked
  console.log(style,revised?'updated':'previous',{count,blocked,wins,bank,withinOne,
    meanWait:completed?+(wait/completed).toFixed(2):null,
    residents:completed?+(population/completed).toFixed(1):null,
    month8Margin:checked?Math.round(100*margin/checked):null})
}
