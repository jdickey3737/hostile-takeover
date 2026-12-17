import {startGame,localStart,options,draft,closeMonth,goalNet} from './h.mts'
import { actionLimit } from '../foundation/play/founding.mts'
function rng(seed:number){let s=seed>>>0;return()=>{s=Math.imul(s^(s>>>15),2246822507)+0x9e3779b9>>>0;return((s^(s>>>13))>>>0)/4294967296}}
function game(seed:number,smart:boolean){
  const r=rng(seed*7919+ (smart?1:0));let g=startGame(seed,localStart);const roads=new Set<number>();const rej=new Map<string,number>()
  let idleMonths=0,orders=0
  for(let m=1;m<=6&&!g.finished;m++){
    g.publicPay=[50,65,80][Math.floor(r()*3)]
    const tax=m<=2?9:[6,9,12][Math.floor(r()*3)]
    const chosen:string[]=[]
    const n=smart?actionLimit(g):Math.floor(r()*(actionLimit(g)+1))
    for(let k=0;k<n;k++){
      const opts=options(g,0,chosen).filter(o=>!chosen.some(c=>c.split('@')[0]===o.id))
      if(!opts.length)break
      const o=opts[Math.floor(r()*opts.length)]
      let placed=false
      for(let t=0;t<25&&!placed;t++){
        let tok=o.id
        if(o.id==='street'){
          let cur=roads.size?[...roads][Math.floor(r()*roads.size)]:75;const cells=new Set<number>(roads.size?[]:[75]);const len=1+Math.floor(r()*6)
          for(let j=0;j<len;j++){const x=cur%12,y=Math.floor(cur/12);const d=[[1,0],[-1,0],[0,1],[0,-1]][Math.floor(r()*4)];const nx=x+d[0],ny=y+d[1];if(nx<0||nx>11||ny<0||ny>11)continue;cur=nx+12*ny;if(!roads.has(cur))cells.add(cur)}
          if(!cells.size)continue
          tok='street@'+[...cells].sort((a,b)=>a-b).join(',')
        }else if(o.project&&['cottage','twostory','threestory','infill','duplex','services','market'].some(p=>o.id.startsWith(p))){
          tok=o.id+'@'+Math.floor(r()*144)+':'+Math.floor(r()*4)
        }
        try{draft(g,[...chosen,tok]);chosen.push(tok);placed=true;if(o.id==='street')for(const c of tok.slice(7).split(','))roads.add(+c)}
        catch(e){const msg=(e as Error).message.replace(/\$[\d.]+/,'$N');rej.set(msg,(rej.get(msg)??0)+1)}
      }
    }
    orders+=chosen.length
    try{g=closeMonth(g,chosen,tax)}catch(e){const msg='CLOSE: '+(e as Error).message;rej.set(msg,(rej.get(msg)??0)+1);g.publicPay=50;g=closeMonth(g,[],tax)}
    idleMonths+=g.history.at(-1)!.news.filter(x=>x.includes('is idle')&&!x.startsWith('park')).length
  }
  const h=g.history,m4=h[3],m6=h[5]
  return {cp4:!!m4&&m4.residents>=9&&goalNet(m4)>0,win:!!m6&&m6.residents>=28&&goalNet(m6)>0,short:!!g.shortfall,endMonth:h.length,res:h.at(-1)!.residents,cash:h.at(-1)!.cash/100,rej,idleMonths,orders}
}
for(const smart of [false,true]){
  const N=400;let cp=0,win=0,short=0,res=0,cash=0,idle=0;const rej=new Map<string,number>();const ends:Record<number,number>={};const resDist:number[]=[]
  for(let s=1;s<=N;s++){const x=game(s,smart);cp+=+x.cp4;win+=+x.win;short+=+x.short;res+=x.res;cash+=x.cash;idle+=x.idleMonths;resDist.push(x.res);if(x.short)ends[x.endMonth]=(ends[x.endMonth]??0)+1;for(const [k,v] of x.rej)rej.set(k,(rej.get(k)??0)+v)}
  resDist.sort((a,b)=>a-b)
  console.log('\n'+(smart?'BUSY random player (uses every action)':'CASUAL random player'),'games',N,'| cp4',(100*cp/N).toFixed(0)+'%','win',(100*win/N).toFixed(1)+'%','early game-over',(100*short/N).toFixed(0)+'%',ends,'| residents median',resDist[N/2],'p90',resDist[Math.floor(N*.9)],'max',resDist[N-1],'| avg cash left',(cash/N).toFixed(0),'| idle-building months/game',(idle/N).toFixed(1))
  console.log([...rej].sort((a,b)=>b[1]-a[1]).slice(0,12).map(([k,v])=>v+'x '+k).join('\n'))
}
