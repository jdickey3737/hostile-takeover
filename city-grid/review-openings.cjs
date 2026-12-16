// Run with node city-grid/review-openings.cjs. Recheck balance as the prototype changes.
const C=require('./engine')
function play(seed,seat,tax,plan,rounds){
 const [x,y]=C.homes[seat]
 let g=C.newGame(seed,seat,true)
 for(let r=0;r<rounds;r++){
   const orders=(plan[r]||[]).map(([k,dx,dy])=>dx===undefined?{k}:{k,site:(y+dy)*C.side+x+dx})
   g=C.resolve(g,{turn:g.turn,tax,orders})
 }
 const t=g.towns[seat],score=C.score(t),top=C.ranking(g)[0]
 const wins=C.ranking(g).filter(v=>v.total===top.total&&v.a===top.a)
 return {score:score.total,won:wins.length===1&&wins[0].id===seat,tie:wins.length>1&&wins.some(v=>v.id===seat),
   stage:t.stage,cash:t.cash,pop:t.pop,happy:t.happy}
}
for(const retail of [false,true]){
 const result=play(173,0,9,[
   [[11,1,-1],[21,2,-1],...(retail?[[12]]:[])],
   [[7,2,-2],[5,1,-2]],[[8],[18,0,-2]],
   [[11,-1,1],[21,-1,2],[7,-2,2]],[[19,-2,1],[5,-2,0]],[[22,0,2]]
 ],6)
 console.log({retail,...result})
}
const opening=[[[11,1,-1],[12],[7,0,-2]],[[11,-1,1],[7,-1,2],[7,-2,0]],[[7,0,2],[7,2,0],[8]]]
for(const start of [1,101])for(const tax of [0,9]){
 const runs=[]
 for(let seed=start;seed<start+12;seed++)for(let seat=0;seat<4;seat++)runs.push(play(seed,seat,tax,opening,20))
 console.log({start,tax,matches:runs.length,wins:runs.filter(r=>r.won).length,ties:runs.filter(r=>r.tie).length,
   mean:runs.reduce((s,r)=>s+r.score,0)/runs.length,maxStage:Math.max(...runs.map(r=>r.stage)),
   minCash:Math.min(...runs.map(r=>r.cash))})
}
