// Same sweep as 02, plus ending cash against the revised reserve goal. Run with START=-4.
import {play,P,first} from './h.mts'
import {cashGoal,reserveCash,standing} from '../foundation/play/game.mts'
const seeds=Array.from({length:60},(_,i)=>i+1)
const plans:Record<string,any>={...P,
  cottages:{orders:[['street@15,27,39,51,63,75,87','cottage@2:0'],['cottage2@25:1','cottage3@37:1'],['cottage4@49:1','cottage5@61:1','cottage6@4:0'],['cottage7@28:0','cottage8@40:0','cottage9@16:0']]},
  grocer:{orders:[first,['market@88:2'],['guarantee','duplex@72:3','services@4:3'],[],[],[]]},
  'shop+home':{orders:[first,['market@88:2'],['duplex@72:3','services@4:3'],['coop'],['threestory@1:0'],[]]},
  'grocer+grow':{orders:[first,['market@88:2'],['guarantee','duplex@72:3','services@4:3'],[],['expand','threestory@1:0','street@88,89,90,91'],['threestory2@100:0','twostory@103:0']]},
}
const only=process.argv[2]
for(const [k,p] of Object.entries(plans)){
  if(only&&!k.startsWith(only))continue
  for(const tax of [6,9,12])for(const pay of [50,80]){
    const st=[0,0,0,0];let debt=0;let cp=0,win=0,full=0,short=0,res=0,cash=0,net=0,lo=1e9,hi=-1e9;const errs=new Map<string,number>()
    for(const s of seeds){const r=play({...p,tax:Array(6).fill(tax),pay:Array(6).fill(pay)},s);cp+=+r.cp4;win+=+r.win;full+=+(r.win&&reserveCash(r.g)>=cashGoal(r.g));st[standing(r.g)]++;debt+=+!!(r.g.towns[0].debt);short+=+!!r.shortfall;res+=r.res;cash+=r.cash;net+=r.net;lo=Math.min(lo,r.net);hi=Math.max(hi,r.net);for(const e of r.errs)errs.set(e,(errs.get(e)??0)+1)}
    const n=seeds.length
    console.log((k+' tax'+tax+' pay'+pay).padEnd(24),'cp4',String(cp).padStart(2),'win',String(win).padStart(2),'+reserve',String(full).padStart(2),'early',String(short).padStart(2),'res',(res/n).toFixed(1),'cash',(cash/n).toFixed(0).padStart(5),'net',(net/n).toFixed(0).padStart(5),'['+lo.toFixed(0)+','+hi.toFixed(0)+']','standing',st.join('/'),'debt',debt,[...errs].slice(0,2).map(([e,c])=>c+'x '+e).join(' ; ').slice(0,120))
  }
}
