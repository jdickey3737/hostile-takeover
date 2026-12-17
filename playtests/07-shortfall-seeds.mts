import {play,P} from './h.mts'
const bad:number[]=[];for(let s=1;s<=60;s++){const r=play({...P.regional,tax:Array(6).fill(6),pay:Array(6).fill(80)} as any,s);if(r.shortfall)bad.push(s)}
console.log('regional tax6 pay80 early-end seeds',bad.join(','))
for(const [t,p] of [[6,80],[6,65],[9,80],[6,50]]){const r=play({...P.regional,tax:Array(6).fill(t),pay:Array(6).fill(p)} as any,42);console.log('seed42 tax',t,'pay',p,{months:r.months,win:r.win,res:r.res,cash:r.cash,shortfall:r.shortfall,errs:r.errs})}
