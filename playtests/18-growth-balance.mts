// Run identical openings and weather seeds. Change only the payroll rule or the plan.
import { startGame,closeMonth,standing,options } from '../foundation/play/game.mts'
import { eventStart } from '../foundation/play/events.mts'
import { growthTrial } from '../foundation/play/growth.mts'

const trial=growthTrial()
const plans=['original economy','steady','steady + freight protection','steady + protection + orders','fast duplex + protection','disconnected homes + shops']
for(const plan of plans){
  let wins=0,blocked=0,residents=0,finished=0
  for(let seed=trial.seed;seed<trial.seed+20;seed++){
    let g=startGame(seed,eventStart,undefined,true)
    for(const p of trial.plays){
      g.publicPay=p.pay
      g=closeMonth(g,p.orders,p.tax)
    }
    g.localPayroll=plan!=='original economy'
    while(!g.finished){
      const m=g.opening.turn,orders:string[]=[]
      if(plan.startsWith('disconnected')){
        if(m===8)orders.push('bakery@49:0','deli@73:0')
        if(m===9)orders.push('twostory@48:0~loan6','duplex@96:1~loan6')
        if(m===12)orders.push('cleanup')
      }else{
        if(m===9)orders.push(plan.startsWith('fast')?'duplex@103:0~loan4':'flats@103:0~loan6')
        if(m>=14&&plan.includes('protection')&&options(g).some(o=>o.id==='freight'))orders.push('freight')
        if(m>=14&&plan.endsWith('orders'))orders.push('dispatch')
      }
      try{g=closeMonth(g,orders,trial.tax)}
      catch(error){
        if(!(error instanceof Error&&error.message.includes('Short by')))throw error
        blocked++
        break
      }
    }
    if(!g.finished)continue
    finished++
    if(standing(g))wins++
    residents+=g.history.at(-1)!.residents
  }
  console.log(plan,{wins,blocked,finished,meanResidents:finished?residents/finished:null})
}
