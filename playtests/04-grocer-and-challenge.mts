import {play,P,first,startGame,localStart,options,draft,closeMonth,goalNet} from './h.mts'
const T12=Array(6).fill(12)
const seeds=Array.from({length:60},(_,i)=>i+1)
// grocer: who wins, with and without player bid
for(const bid of [false,true]){
  const tally:Record<string,number>={};let won=0,winGame=0,net=0
  for(const s of seeds){
    const r=play({orders:[first,['market@88:2'],[...(bid?['guarantee']:[]),'duplex@72:3','services@4:3'],['coop'],[],[]],tax:T12},s)
    const line=r.g.history[2].news.find(n=>n.includes('secured the grocer'))!
    const w=line.split(' secured')[0];tally[w]=(tally[w]??0)+1
    if(w==='Elm Heights'){won++;winGame+=+r.win;net+=r.net}
  }
  console.log('player bids:',bid,tally,'when won: game wins',winGame,'avg net',won?(net/won).toFixed(0):'-')
}
// a grocer-win example
for(const s of seeds){const p={orders:[first,['market@88:2'],['guarantee','duplex@72:3','services@4:3'],[],[],[]],tax:T12};const r=play(p,s);if(r.g.history[2].news[0].startsWith('Elm')){console.log('grocer win seed',s);play(p,s,true);break}}
// cheapest route to the Northgate challenge
const ch={orders:[['street@15,27,39,51,63,75,87','cottage@2:0'],['cottage2@26:0'],['connect','ramp-west'],['challenge-C'],[],[]],tax:T12}
console.log('challenge minimal');const r=play(ch,42,true);console.log(r.errs,r.win)
let w=0,f=0;for(const s of seeds){const x=play(ch,s);const l=x.g.history.flatMap(h=>h.news).filter(n=>n.startsWith('Northgate')).at(-1)??'none';if(l.includes('won'))w++;else if(l.includes('failed'))f++}
console.log('challenge outcomes over 60 seeds: won',w,'failed',f)
