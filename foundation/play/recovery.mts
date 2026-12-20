import { shortOfMoney,partnerTerms } from './deals.mts'
import type { Game } from './game.mts'

export const recoveryOffers={
  partner:{name:'Take Millbrook’s investment',amount:partnerTerms.amount},
  sponsor:{name:'Sell park naming rights',amount:60000},
  illicit:{name:'Allow a black market',amount:100000}
}
export type RecoveryId=keyof typeof recoveryOffers
export const isRecovery=(id:string):id is RecoveryId=>Object.hasOwn(recoveryOffers,id)
export function recoveryState(g:Game){
  const month=g.opening.turn
  const earlier=g.history.find(h=>h.orders.some(isRecovery))
  const signed=earlier?.orders.find(isRecovery)
  const age=earlier?month-earlier.month:0
  const active=signed==='illicit'&&age<=2
  return {signed,age,active,available:!g.finished&&!signed&&(g.recoveryTrial?month>=7&&month<=14:shortOfMoney(g))}
}
export function rescueTrial(){
  const orders=[
    ['infill@4:0','street@39,40,41,42,43,51,55,63,67,75,79,87,88,89,90,91~41~split'],
    ['threestory@7:0','threestory2@2:0'],['services@56:0','workshop@92:0'],
    ['street@36,37,38,44,45,46,47~44~pay'],
    ['duplex@48:1','threestory3@0:0~loan9'],['threestory4@9:0~loan9']
  ]
  return {seed:375109,tax:9,pay:50,extended:true,orders:[] as string[],
    plays:orders.map(orders=>({orders,tax:9,pay:50,frontage:true,expandedHomes:true}))}
}
