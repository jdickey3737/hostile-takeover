import { startGame,closeMonth,draft,options,goalNet,progress,monthlyEstimate,buildImpact } from '../foundation/play/game.mts'
import { localStart } from '../foundation/play/founding.mts'
// START=-4 plays the revised rules (central-park-4). The default, -3, is the local rehearsal the report was written against.
export const START=Number(process.env.START??localStart)
export { startGame,closeMonth,draft,options,goalNet,progress,localStart,monthlyEstimate,buildImpact }
export type Plan={orders:string[][];tax?:number[];pay?:number[]}
export function play(p:Plan,seed=42,verbose=false){
  let g=startGame(seed,START)
  const errs:string[]=[]
  for(let i=0;i<6&&!g.finished;i++){
    g.publicPay=p.pay?.[i]??50
    const tax=i<2?9:(p.tax?.[i]??9)
    let orders=p.orders[i]??[]
    // drop orders that fail one by one (like a player being told no)
    const ok:string[]=[]
    for(const o of orders){try{draft(g,[...ok,o]);ok.push(o)}catch(e){errs.push('M'+(i+1)+' '+o.split('@')[0]+': '+(e as Error).message)}}
    try{g=closeMonth(g,ok,tax)}catch(e){errs.push('M'+(i+1)+' close: '+(e as Error).message);try{g.publicPay=50;g=closeMonth(g,[],tax)}catch(e2){errs.push('fatal '+(e2 as Error).message);break}}
    if(verbose){const h=g.history.at(-1)!;console.log(' M'+h.month,'res',h.residents,'cash',h.cash/100,'net',h.net/100,'goalNet',goalNet(h)/100,'prop',h.property/100,'wage',h.tax/100,'sales',h.sales/100,'ops',h.operations/100,'proj',h.projects/100,'unemp',h.jobs?.unemployed+'/'+h.jobs?.workers,'support',h.support/100,'| '+h.news.slice(0,4).join(' | '))}
  }
  const h=g.history
  const m4=h[3],m6=h[5]
  return {g,errs,months:h.length,shortfall:g.shortfall,
    cp4:!!m4&&m4.residents>=9&&goalNet(m4)>0,win:!!m6&&m6.residents>=28&&goalNet(m6)>0,
    res:h.at(-1)!.residents,cash:h.at(-1)!.cash/100,net:goalNet(h.at(-1)!)/100}
}
export const first=['infill@36:0','street@15,27,39,51,63,75,87']
export const P={
  idle:{orders:[first]},
  shop:{orders:[first,['market@88:2'],['duplex@72:3','services@4:3'],['coop']]},
  regional:{orders:[first,['market@88:2'],['duplex@72:3','connect','ramp-west'],['services@4:3','coop']]},
  homes:{orders:[['infill@36:0','street@15,27,31,39,43,51,55,63,67,75,79,87,88,89,90,91'],['threestory@1:0'],['services@4:3','threestory2@73:0','threestory3@100:0'],['threestory4@32:0','threestory5@68:0']]},
}
