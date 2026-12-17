// Can a town with homes fund and win the Northgate challenge under the revised rules? Run with START=-4.
import {play,first} from './h.mts'
const plans:Record<string,string[][]>={
 'block, market, ramp, challenge M4':[first,['market@88:2'],['connect','ramp-west'],['challenge-C']],
 'block, 2 homes, ramp, challenge M4':[first,['threestory@1:0'],['connect','ramp-west','threestory2@73:0'],['challenge-C']],
 'block, ramp, challenge + 2 homes M4':[first,['market@88:2'],['connect','ramp-west'],['challenge-C','threestory@1:0','threestory2@73:0']],
 'block, ramp, challenge + home M4, home M5':[first,['market@88:2'],['connect','ramp-west'],['challenge-C','threestory@1:0'],['threestory2@73:0']],
 'block, ramp, challenge + cottage M4, cottage M5':[first,['market@88:2'],['connect','ramp-west'],['challenge-C','cottage@2:0'],['cottage2@74:0']],
 'services M3, challenge + home M4, home M5':[first,[],['connect','ramp-west','services@4:3'],['challenge-C','threestory@1:0'],['threestory2@73:0']],
 'market, services M3, challenge + home M4, home M5':[first,['market@88:2'],['connect','ramp-west','services@4:3'],['challenge-C','threestory@1:0'],['threestory2@73:0']],
 'services M3, challenge + 2 homes M4':[first,[],['connect','ramp-west','services@4:3'],['challenge-C','threestory@1:0','threestory2@73:0']],
 'block, duplex M3, ramp, challenge M4':[first,['market@88:2'],['duplex@72:3','connect','ramp-west'],['challenge-C']],
}
for(const [k,o] of Object.entries(plans)){
  let won=0,failed=0,none=0,gained=0,lost=0;const errs=new Set<string>()
  for(let s=1;s<=60;s++){const r=play({orders:o,tax:Array(6).fill(9)},s);r.errs.forEach(e=>errs.add(e.replace(/\$[\d.,]+/,'$N')))
    const l=r.g.history.flatMap(h=>h.news).filter(n=>n.startsWith('Northgate ·')).at(-1)
    if(!l)none++;else{const m=/(\d+) gained, (\d+) lost/.exec(l)!;gained+=+m[1];lost+=+m[2];if(l.includes('won'))won++;else if(l.includes('failed'))failed++}}
  console.log(k.padEnd(38),'won',won,'failed',failed,'not issued',none,'| people gained',gained,'lost',lost,[...errs].join(' ; ').slice(0,100))
}
