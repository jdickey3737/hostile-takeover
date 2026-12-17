import {play,P} from './h.mts'
for(const [name,p] of Object.entries(P)){console.log('==',name);const r=play(p as any,42,true);console.log(r.errs,{cp4:r.cp4,win:r.win,res:r.res,cash:r.cash,net:r.net,shortfall:r.shortfall})}
