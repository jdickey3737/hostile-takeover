// Which plans reach the higher revised standings? '+id' asks the engine for the first connected site.
import { startGame,closeMonth,goalNet,standing,reserveCash,draft } from '../foundation/play/game.mts'
import { townStart } from '../foundation/play/founding.mts'
const first=['infill@36:0','street@15,27,39,51,63,75,87']
function place(g:any,orders:string[],id:string){
  for(let cell=0;cell<144;cell++)for(let r=0;r<4;r++){
    const token=id+'@'+cell+':'+r
    try{if(draft(g,[...orders,token]).reserved.sites.find((s:any)=>s.id===id)?.connected)return token}catch{}
  }
  return null
}
const tries:Record<string,[string[][],number]>={
 'shop, home M5':[[first,['market@88:2'],['duplex@72:3','services@4:3'],['coop'],['+threestory'],[]],9],
 'regional, cottage M5, cottage M6':[[first,['market@88:2'],['duplex@72:3','connect','ramp-west'],['services@4:3','coop'],['+cottage'],['+cottage2']],12],
 'regional, threestory M5, cottage M6':[[first,['market@88:2'],['duplex@72:3','connect','ramp-west'],['services@4:3','coop'],['+threestory'],['+cottage']],12],
 'regional, twostory M5, twostory M6':[[first,['market@88:2'],['duplex@72:3','connect','ramp-west'],['services@4:3','coop'],['+twostory'],['+twostory2']],12],
 'grocer 6%, 3 homes M5, 1 M6':[[first,['market@88:2'],['guarantee','duplex@72:3','services@4:3'],[],['+threestory','+threestory2','+twostory'],['+cottage']],6],
 'grocer 6%, ramp M4, homes M5-6':[[first,['market@88:2'],['guarantee','duplex@72:3','services@4:3'],['connect','ramp-west'],['+threestory','+threestory2'],['+twostory']],6],
 'grocer 6% then 12%, ramp M4, homes':[[first,['market@88:2'],['guarantee','duplex@72:3','services@4:3'],['connect','ramp-west'],['+threestory','+threestory2'],['+twostory']],-1],
}
for(const [k,[o,tax]] of Object.entries(tries)){
  const levels=[0,0,0,0];let res=0,net=0,cash=0;const errs=new Set<string>()
  for(let seed=1;seed<=30;seed++){
    let g=startGame(seed,townStart)
    for(let i=0;i<6&&!g.finished;i++){
      const orders:string[]=[]
      for(const t of o[i]){const tok=t.startsWith('+')?place(g,orders,t.slice(1)):t;if(!tok){errs.add('M'+(i+1)+' no site/cash '+t);continue}
        try{draft(g,[...orders,tok]);orders.push(tok)}catch(e){errs.add('M'+(i+1)+' '+t+': '+(e as Error).message.replace(/\$[\d.,]+/,'$N'))}}
      g=closeMonth(g,orders,i<2?9:tax<0?(i===2?6:12):tax)}
    const h=g.history.at(-1)!;levels[standing(g)]++;res+=h.residents;net+=goalNet(h);cash+=reserveCash(g)
  }
  console.log(k.padEnd(38),'levels 0/1/2/3:',levels.join('/'),'| res',(res/30).toFixed(1),'net',(net/3000).toFixed(0),'cash',(cash/3000).toFixed(0),[...errs].slice(0,2).join(' ; ').slice(0,90))
}
