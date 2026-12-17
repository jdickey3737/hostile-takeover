import {play} from './h.mts'
const T12=Array(6).fill(12)
for(const [n,o] of [['0 homes',[['street@75,87'],[],['connect','ramp-west'],['challenge-C'],[],[]]],['1 cottage',[['street@75,87','cottage@73:0'],[],['connect','ramp-west'],['challenge-C'],[],[]]],['1 cottage + 1 threestory M5',[['street@75,87','cottage@73:0'],[],['connect','ramp-west'],['challenge-C'],['threestory@61:0'],[]]]] as any){
  let won=0,failed=0,active=0,errs=new Set<string>();let cash=0
  for(let s=1;s<=40;s++){const r=play({orders:o,tax:T12},s);r.errs.forEach(e=>errs.add(e));cash+=r.cash;const l=r.g.history.flatMap(h=>h.news).filter(x=>x.startsWith('Northgate')).at(-1)??'';if(l.includes('won'))won++;else if(l.includes('failed'))failed++;else if(l)active++}
  console.log(n,'| won',won,'failed',failed,'unresolved',active,'avg end cash',(cash/40).toFixed(0),[...errs])
}
const r=play({orders:[['street@75,87','cottage@73:0'],[],['connect','ramp-west'],['challenge-C'],[],[]],tax:T12},42,true)
