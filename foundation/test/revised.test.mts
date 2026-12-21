import test from 'node:test'
import assert from 'node:assert/strict'
import { startGame,closeMonth,draft,options,goalNet,bridge,creditLimit,reserveCash,cashGoal,propertyDue,jobSupport,standing,standings } from '../play/game.mts'
import { localStart,townStart,revised } from '../play/founding.mts'
import { housingOutlook } from '../play/advice.mts'

// Revised rules (central-park-4) answer the December playtest issues.
// Earlier rule versions must keep replaying exactly as before.
export const first=['infill@36:0','street@15,27,39,51,63,75,87']
export const shop=[first,['market@88:2'],['duplex@72:3','services@4:3'],['coop']]
export const regional=[first,['market@88:2'],['duplex@72:3','connect','ramp-west'],['services@4:3','coop']]
export function run(start:number,orders:string[][],seed=42,tax=9,pay=50,monthsToPlay=6){
  let g=startGame(seed,start)
  for(let i=0;i<monthsToPlay&&!g.finished;i++){
    g.publicPay=pay
    g=closeMonth(g,orders[i]??[],i<2?9:tax)
  }
  return g
}

test('revised rules are a separate version that inherits the local rehearsal',()=>{
  const g=startGame(42,townStart)
  assert.equal(g.opening.rules,'central-park-4')
  assert.ok(revised(g.opening))
  assert.equal(startGame(42,localStart).opening.rules,'central-park-3')
  assert.equal(g.publicPay,50)
})

test('issue 1: a town whose receipts cover next month is not ended over a few dollars',()=>{
  // Seed 3, 6% wage tax, $80 public pay: the local rules end this town after
  // month 5 with 31 residents because cash is $12.20 under month 6 bills.
  const old=run(localStart,regional,3,6,80)
  assert.equal(old.history.length,5)
  assert.equal(old.shortfall,1220)
  const now=run(townStart,regional,3,6,80)
  assert.equal(now.history.length,6)
  assert.equal(now.shortfall,undefined)
})
test('issue 1: credit is limited, shrinks as it is used and exists only under revised rules',()=>{
  assert.equal(bridge(run(localStart,[first],42,9,50,3)),0)
  const g=startGame(42,townStart)
  assert.equal(bridge(g),Math.floor(creditLimit/1.1))
  g.towns[0].debt=110000
  assert.equal(bridge(g),Math.floor(40000/1.1))
  g.towns[0].debt=creditLimit
  assert.equal(bridge(g),0)
})
test('issue 2: the month-4 checkpoint treats a fast and a slow start alike',()=>{
  const pass=(g:ReturnType<typeof run>)=>goalNet(g.history[3])>0
  const fast=[first],slow=[['infill@36:0'],['street@15,27,39,51,63,75,87']]
  // Local rules fail the town that housed families a month sooner.
  assert.equal(pass(run(localStart,fast,42,9,50,4)),false)
  assert.equal(pass(run(localStart,slow,42,9,50,4)),true)
  // Revised rules reserve the job support that is already certain for next month.
  const a=run(townStart,fast,42,9,50,4),b=run(townStart,slow,42,9,50,4)
  assert.equal(pass(a),pass(b))
  assert.equal(goalNet(a.history[3]),goalNet(b.history[3]))
  assert.equal(b.history[3].supportReserve,b.history[3].jobs!.unemployed*2500)
})

const menu=(g:ReturnType<typeof run>)=>options(g).map(o=>o.id)
test('issue 3: the cooling center is offered once a service center can exist',()=>{
  const old=run(localStart,shop,42,9,50,2)
  assert.ok(!menu(old).includes('cool'))                 // month 3: services cannot be connected yet
  const now=run(townStart,shop,42,9,50,4)
  assert.equal(now.opening.turn,5)
  assert.ok(menu(now).includes('cool'))
  const cooled=closeMonth(now,['cool'],9)
  assert.ok(cooled.history.at(-1)!.news.some(n=>n.includes('used cooling')))
})
test('issue 4: a town with homes can afford the Northgate challenge',()=>{
  const plan=[first,['market@88:2'],['connect','ramp-west'],['challenge-C']]
  assert.throws(()=>run(localStart,plan),/Keep enough cash/)
  const g=run(townStart,plan)
  assert.ok(g.history[3].orders.includes('challenge-C'))
  assert.ok(g.history.flatMap(h=>h.news).some(n=>n.startsWith('Northgate ·')))
})
test('issue 6: the revised menu hides what cannot work and names unmet requirements',()=>{
  const m3=run(townStart,shop,42,9,50,2)
  assert.ok(!menu(m3).includes('challenge-C'))           // no ramp can be open yet
  assert.match(options(m3).find(o=>o.id==='ramp-west')!.needs!,/access road/)
  const m5=run(townStart,shop,42,9,50,4)
  assert.ok(!menu(m5).some(id=>id.startsWith('ramp-')))  // would open in month 6 with nothing after it
  assert.ok(!menu(m5).includes('connect'))
  const m6=run(townStart,shop,42,9,50,5)
  for(const o of options(m6))assert.ok(m6.opening.turn+o.months-1<=6,o.id)
  // The local rules still list them.
  assert.ok(menu(run(localStart,shop,42,9,50,5)).includes('ramp-west'))
})
test('issue 7: home cards say who moves in',()=>{
  const g=startGame(42,townStart)
  assert.match(options(g).find(o=>o.id==='cottage')!.detail,/one family of 2/)
  assert.match(options(g).find(o=>o.id==='infill')!.detail,/9 or 10 people/)
  assert.match(options(startGame(42,localStart)).find(o=>o.id==='cottage')!.detail,/Up to 3 people/)
})

test('issue 7: capacity counts homes, so a full block does not look like six openings',()=>{
  const cap=(start:number)=>{const g=run(start,[first],42,9,50,1);return housingOutlook(g,draft(g,[])).capacity}
  assert.equal(cap(localStart),12)   // service places cap the old figure of 15 beds
  assert.equal(cap(townStart),9)     // nine people live in three full homes
})

test('recovery: the bank advances a gap that receipts cover, reports it and is repaid',()=>{
  // Losing the grocer bid at 12% tax leaves month 6 bills above cash on the local rules.
  const plan=[first,['market@88:2'],['guarantee','duplex@72:3','services@4:3'],[],[],[]]
  let g=startGame(42,townStart)
  const seen:string[]=[]
  for(let i=0;i<6&&!g.finished;i++){g.publicPay=80;g=closeMonth(g,plan[i],i<2?9:12);seen.push(...g.history.at(-1)!.news)}
  assert.equal(g.history.length,6)
  assert.ok(seen.some(n=>n.startsWith('The bank advanced')))
  assert.ok((g.towns[0].debt??0)>0)
  assert.equal(reserveCash(g),g.opening.balances['town-A']-g.towns[0].debt!)
  // A town that never runs short never borrows.
  assert.equal(run(townStart,shop).towns[0].debt,undefined)
})

const homes=[['infill@36:0','street@15,27,31,39,43,51,55,63,67,75,79,87,88,89,90,91'],['threestory@1:0'],
  ['services@4:3','threestory2@73:0','threestory3@100:0'],['threestory4@32:0','threestory5@68:0']]
const net=(g:ReturnType<typeof run>)=>goalNet(g.history.at(-1)!)
test('issue 12: property tax follows the home, and duplex units pay',()=>{
  const g=startGame(42,townStart),old=startGame(42,localStart)
  assert.deepEqual(['cottage','twostory','threestory3','infill','duplex'].map(id=>propertyDue(g,id)),[6000,9000,12000,9000,3000])
  assert.deepEqual(['cottage','threestory','duplex'].map(id=>propertyDue(old,id)),[9000,9000,0])
  // Eight duplex households add 8 x $30 to the shop plan's month-6 property tax.
  assert.equal(run(townStart,shop).history[5].property-run(localStart,shop).history[5].property,24000)
})
test('issue 9: the best wage tax depends on the town',()=>{
  const at=(plan:string[][],tax:number)=>net(run(townStart,plan,42,tax))
  assert.ok(at(shop,9)>at(shop,12))            // a shopping town earns more from sales than from a higher rate
  assert.ok(at(regional,12)>at(regional,9))    // a commuter town still gains from the higher rate
  // On the local rules 12% was best for every plan.
  assert.ok(net(run(localStart,shop,42,12))>net(run(localStart,shop,42,9)))
})
test('issue 10: the grocer bid is decided by the offer, not a coin',()=>{
  const bid=[first,['market@88:2'],['guarantee','duplex@72:3','services@4:3']]
  const winner=(start:number,tax:number,seed:number)=>run(start,bid,seed,tax,50,3).towns.findIndex(t=>t.tenant==='Grocer')
  const seeds=Array.from({length:20},(_,i)=>i+1)
  assert.ok(seeds.every(s=>winner(townStart,6,s)===0))     // low tax beats Millbrook's equal guarantee
  assert.ok(seeds.every(s=>winner(townStart,12,s)===1))    // high tax loses it
  const local=seeds.filter(s=>winner(localStart,9,s)===0).length
  assert.ok(local>3&&local<17)                             // the old rules drew it
  const won=run(townStart,bid,1,6)
  assert.ok(won.history[3].news.includes('Full shipment. Metro paid $900.'))
})
test('issue 11: the revised final goal includes a cash reserve',()=>{
  assert.equal(cashGoal(startGame(1,townStart)),100000)
  assert.equal(cashGoal(startGame(1,localStart)),0)
  assert.ok(reserveCash(run(townStart,shop))>=100000)
})
test('issue 14: a town of homes without jobs no longer wins',()=>{
  const old=run(localStart,homes),now=run(townStart,homes)
  assert.ok(net(old)>0)
  const jobs=now.history[5].jobs!
  assert.ok(jobs.unemployed*2>jobs.workers)
  assert.equal(jobSupport(now),jobs.unemployed*2500)
  assert.ok(net(now)<0)
})

// First placement the engine accepts that also touches a connected street.
export function place(g:ReturnType<typeof run>,orders:string[],id:string){
  for(let cell=0;cell<144;cell++)for(let r=0;r<4;r++){
    const token=id+'@'+cell+':'+r
    try{if(draft(g,[...orders,token]).reserved.sites.find(s=>s.id===id)?.connected)return token}catch{ /* next cell */ }
  }
  throw Error('No connected site for '+id)
}
test('late game: an expansion lifts the 45-resident ceiling',()=>{
  const g=run(townStart,shop,42,9,50,4)
  assert.ok(options(g).some(o=>o.id==='expand'))
  assert.ok(!options(run(localStart,shop,42,9,50,4)).some(o=>o.id==='expand'))
  const before=g.opening.seats[0].neighborhood!.buildings.find(b=>b.id==='services')!
  const grown=closeMonth(g,['expand'],9)
  const center=grown.opening.seats[0].neighborhood!.buildings.find(b=>b.id==='services')!
  assert.equal(center.servicePlaces,before.servicePlaces!+33)
  assert.equal(center.upkeep,before.upkeep+5000)
  assert.ok(!options(grown).some(o=>o.id==='expand'))          // once only
})
test('late game: standings reward growth in months 5 and 6',()=>{
  assert.equal(standings.length,4)
  assert.equal(standing(run(townStart,[first])),0)
  assert.equal(standing(run(townStart,shop)),1)
  const g=run(townStart,shop,42,9,50,4)
  const more=closeMonth(closeMonth(g,[place(g,[],'threestory')],9),[],9)
  assert.equal(more.history[5].residents,32)
  assert.equal(standing(more),2)
  assert.equal(standing(run(localStart,shop)),0)               // standings belong to the revised rules
})
test('rivals: a town that loses a family to the player cuts its wage tax',()=>{
  let seen=0
  for(let seed=1;seed<=30;seed++){
    let g=startGame(seed,townStart)
    for(let i=0;i<6;i++){
      g=closeMonth(g,regional[i]??[],i<2?9:12)
      const lost=g.towns.findIndex((t,k)=>k>0&&t.cut)
      if(lost>0&&!g.finished){
        seen++
        const next=closeMonth(g,[],12)
        assert.equal(next.towns[lost].tax,6)
        break
      }
    }
  }
  assert.ok(seen>0)
})

test('takeover readout: dependence is measured both ways each month and changes nothing',()=>{
  let on=0,from=0
  for(let seed=1;seed<=20;seed++){
    const g=run(townStart,regional,seed,12)
    for(const h of g.history)for(const p of h.pressure??[]){
      assert.ok(p.held>=0&&p.held<=2)
      assert.ok(p.people===null||p.people>=0&&p.people<=1)
      assert.equal(h.pressure!.length,6)
      assert.ok(p.spending===null||p.spending>=0&&p.spending<=1)
      if(p.held){if(p.rival==='Elm Heights')on++;else from++}
    }
    // The readout never moves a town or its money: every rival still has its own seat and account.
    assert.deepEqual(g.opening.seats.map(s=>s.id),['A','B','C','D'])
  }
  assert.ok(on+from>0)
  // A town with no ramp exerts and feels no pressure, and the local rules carry no readout at all.
  assert.ok(run(townStart,shop).history.every(h=>h.pressure!.every(p=>p.held===0)))
  assert.ok(run(localStart,regional).history.every(h=>h.pressure===undefined))
})

test('issue 17: a building left without a street can be cleared',()=>{
  // A cottage in the far corner never touches the street.
  let g=closeMonth(startGame(42,townStart),['infill@36:0','cottage@11:0'],9)
  g=closeMonth(g,['street@15,27,39,51,63,75,87'],9)
  const ids=options(g).map(o=>o.id)
  assert.ok(ids.includes('clear-cottage'))
  assert.ok(!ids.includes('clear-infill'))          // families live there
  assert.ok(!ids.includes('clear-park'))
  const before=draft(g,[]).bills,cash=g.opening.balances['town-A']
  const cleared=closeMonth(g,['clear-cottage'],9)
  assert.ok(!cleared.opening.seats[0].neighborhood!.buildings.some(b=>b.id==='cottage'))
  assert.equal(draft(cleared,[]).bills,before-2000) // the cottage's $20 upkeep is gone
  assert.ok(cleared.history[2].projects>=10000&&cash>cleared.opening.balances['town-A']-100000)
  assert.ok(options(cleared).some(o=>o.id==='cottage'))  // and a new cottage can be built
  // The local rules have no such order.
  let old=closeMonth(startGame(42,localStart),['infill@36:0','cottage@11:0'],9)
  assert.ok(!options(old).some(o=>o.id.startsWith('clear-')))
})
