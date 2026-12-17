import {play,P,first} from './h.mts'
const seeds=Array.from({length:60},(_,i)=>i+1)
function sweep(name:string,p:any){
  let cp=0,win=0,short=0,res=0,cash=0,net=0,minNet=1e9,maxNet=-1e9;const errs=new Map<string,number>()
  for(const s of seeds){const r=play(p,s);cp+=+r.cp4;win+=+r.win;short+=+!!r.shortfall;res+=r.res;cash+=r.cash;net+=r.net;minNet=Math.min(minNet,r.net);maxNet=Math.max(maxNet,r.net);for(const e of r.errs)errs.set(e,(errs.get(e)??0)+1)}
  const n=seeds.length
  console.log(name.padEnd(34),'cp4',String(cp).padStart(2),'win',String(win).padStart(2),'early-end',short,'res',(res/n).toFixed(1),'cash',(cash/n).toFixed(0),'net avg',(net/n).toFixed(0),'min',minNet.toFixed(0),'max',maxNet.toFixed(0),[...errs].slice(0,3).map(([e,c])=>c+'x '+e).join(' ; '))
}
for(const [k,p] of Object.entries(P)){
  for(const tax of [6,9,12])for(const pay of [50,65,80])sweep(k+' tax'+tax+' pay'+pay,{...(p as any),tax:Array(6).fill(tax),pay:Array(6).fill(pay)})
}
