import {play,P,first,startGame,localStart,options,draft,closeMonth} from './h.mts'
const T12=Array(6).fill(12)
function show(name:string,p:any,seed=42,v=true){console.log('\n==',name);const r=play(p,seed,v);console.log('  errs',r.errs,'=>',{months:r.months,cp4:r.cp4,win:r.win,res:r.res,cash:r.cash,net:r.net,shortfall:r.shortfall})}
// regional shortfall case
for(const s of [1,2,3,4,5,6,7,8]){const r=play({...P.regional,tax:Array(6).fill(6),pay:Array(6).fill(80)} as any,s);if(r.shortfall||r.errs.length){show('regional tax6 pay80 seed'+s,{...P.regional,tax:Array(6).fill(6),pay:Array(6).fill(80)},s);break}}
// novice: homes without a street
show('N1 homes, no street; street month 2',{orders:[['infill@36:0'],['street@15,27,39,51,63,75,87']]})
// novice: street not touching gate
show('N2 street away from park',{orders:[['street@0,1,2,3','infill@36:0']]})
// novice: cottages every month along one street
show('N3 cottage spam',{orders:[['street@15,27,39,51,63,75,87','cottage@2:0'],['cottage2@14:0','cottage3@38:0'],['cottage4@62:0','cottage5@86:0','cottage6@4:0'],['cottage7@28:0','cottage8@40:0','cottage9@16:0']],tax:T12})
// spender: everything expensive
show('N4 big spender',{orders:[first,['market@88:2','threestory@1:0'],['duplex@72:3','services@4:3','connect'],['ramp-west','coop','challenge-C'],['challenge-C'],[]],tax:T12})
// grocer bid
show('N5 grocer bid',{orders:[first,['market@88:2'],['guarantee','duplex@72:3','services@4:3'],['coop'],[],[]],tax:T12})
show('N6 cooling center',{orders:[first,['market@88:2'],['duplex@72:3','services@4:3'],['coop','cool'],[],[]],tax:T12})
show('N7 challenge',{orders:[first,['market@88:2'],['connect','ramp-west','duplex@72:3'],['challenge-C','services@4:3','coop'],[],[]],tax:T12})
// what is offered each month on shop path
let g=startGame(42,localStart)
const sp=P.shop.orders
for(let i=0;i<6;i++){console.log('M'+(i+1)+' options:',options(g).map(o=>o.id+' $'+o.price/100+'/'+o.months+'mo').join(', '));g=closeMonth(g,sp[i]??[],i<2?9:12)}
