import test from 'node:test'
import assert from 'node:assert/strict'
import { originalPark,parkStart,practiceTarget,actionLimit } from '../play/founding.mts'
import { activityNow,closeMonth,draft,marketStatus,movePark,options,progress,startGame } from '../play/game.mts'

const fresh=()=>startGame(42,parkStart)
test('a new town has a park and no phantom streets, population, income or tenant',()=>{
  const g=fresh(),d=draft(g,[]).live
  assert.deepEqual(d.map.buildings.map(b=>b.id),['park'])
  assert.deepEqual(d.map.buildings[0].lots,[52,53,54,64,65,66,76,77,78])
  assert.equal(d.vacantLots,135)
  assert.deepEqual(d.access,[])
  assert.equal(progress(g,[]).residents,0)
  assert.equal(activityNow(g).occupied,0)
  assert.equal(marketStatus(g).available,false)
  assert.deepEqual(options(g).map(a=>a.id),['cottage','twostory','threestory','infill','market','services','duplex','street','connect','ramp-west','ramp-east'])
  assert.equal(actionLimit(g),2)
  assert.ok(draft(g,['market@88:2']).live.sites.some(s=>s.id==='market'))
  assert.throws(()=>draft(g,['street@87']))
  assert.throws(()=>closeMonth(g,[],12))
  const m=closeMonth(g,['street@75,87'],9)
  assert.equal(m.history[0].projects,30000)
  assert.equal(m.history[0].tax,0)
  assert.deepEqual(options(m).map(a=>a.id),options(g).map(a=>a.id))
  assert.equal(actionLimit(m),2)
  assert.throws(()=>draft(m,['infill@60:3','market@88:2','street@63']))
  const next=closeMonth(m,['infill@60:3','market@88:2'],9)
  assert.equal(actionLimit(next),3)
  assert.equal(next.history[1].residents,9)
  assert.equal(next.history[1].property,0)
  assert.equal(draft(next,[]).base,5000+9*900)
  assert.equal(draft(next,[]).bills,5000+9*900+5000+8500)
  assert.equal(marketStatus(next).available,true)
  assert.ok(options(next).some(a=>a.id==='guarantee'))
  assert.equal(closeMonth(next,[],9).history[2].property,27000)
})

test('skipping the first plan can be repaired and an idle home pays no taxes',()=>{
  const m=closeMonth(fresh(),[],9)
  const idle=closeMonth(m,['infill@60:3'],9)
  assert.equal(idle.history[1].residents,0)
  const ready=closeMonth(idle,['street@75,87'],9)
  assert.equal(ready.history[2].residents,9)
  assert.equal(ready.history[2].property,0)
  assert.equal(activityNow(ready).occupied,3)
})

test('six months allow both milestones and deterministic replay after a park start',()=>{
  const plan=[['street@15,27,39,51,63,75,87'],['infill@60:3','market@88:2'],
    ['duplex@0:3','connect','ramp-west'],['services@4:3','coop'],[],[]]
  function play(){
    let g=fresh()
    for(const [i,orders] of plan.entries()){
      g=closeMonth(g,orders,i<2?9:12)
      activityNow(g)
    }
    return g
  }
  const g=play()
  assert.deepEqual(play(),g)
  assert.equal(g.history[3].residents,9)
  assert.ok(g.history[3].net>0)
  assert.equal(g.history[5].residents,30) // A four-person household also came from Millbrook.
  assert.ok(g.history[5].residents>=practiceTarget(g,true))
  assert.ok(g.history[4].events.some(e=>e.text.includes('1 resident moved in')))
  assert.ok(g.history[4].events.some(e=>e.text.includes('moved in from Millbrook')))
  assert.ok(g.history[5].net>0)
  assert.ok(g.finished&&!g.shortfall)
})

test('early ending records the actual shortfall and does not end a solvent game',()=>{
  const g=fresh()
  g.opening.balances['town-A']=18000
  const next=closeMonth(g,[],9)
  assert.equal(next.shortfall,2000)
  assert.ok(next.finished)
})

test('first-turn homes and streets work in either order, with taxes starting in month two',()=>{
  for(const orders of [['infill@60:3','street@75'],['street@75','infill@60:3']]){
    const g=fresh()
    assert.equal(draft(g,orders).live.homes,3)
    const m=closeMonth(g,orders,9)
    assert.equal(m.history[0].residents,9)
    assert.equal(m.history[0].projects,145000)
    assert.equal(m.history[0].property,0)
    assert.deepEqual(options(m).map(a=>a.id),options(g).filter(o=>o.id!=='infill').map(o=>o.id))
    assert.equal(closeMonth(m,['street@87','market@88:2'],9).history[1].property,27000)
  }
  assert.equal(closeMonth(fresh(),['infill@60:3'],9).history[0].residents,0)
})

test('town log tracks individual arrivals, later taxes, replay and street edits without duplicates',()=>{
  const g=fresh()
  const orders=['street@75','infill@60:3']
  draft(g,orders)
  assert.equal(g.history.length,0)
  const m=closeMonth(g,orders,9)
  const families=m.history[0].events.filter(e=>e.category==='Residents')
  assert.equal(families.length,3)
  assert.equal(new Set(families.map(e=>e.text)).size,3)
  assert.deepEqual(families.map(e=>e.text.match(/^(\d+) residents moved in/)?.[1]),['2','3','4'])
  assert.ok(families.every(e=>!e.text.includes(' household (')))
  const second=closeMonth(m,['street@87'],9)
  assert.deepEqual(second.history[0],m.history[0])
  assert.ok(second.history[1].events.some(e=>e.text.includes('$270 property tax')))
  assert.ok(second.history[1].events.every(e=>!e.text.includes('moved in')))
  assert.deepEqual(second.history,closeMonth(closeMonth(fresh(),orders,9),['street@87'],9).history)
})

test('new rosters vary by seed and preserve housing limits and per-home property tax',()=>{
  const mixes=new Set()
  for(const seed of [0,1,2,3,4,5]){
    const g=closeMonth(startGame(seed,parkStart),['infill@60:3','street@75'],9)
    const sizes=g.opening.households!.filter(h=>h.home.seat==='A').map(h=>h.size)
    assert.equal(new Set(sizes).size>=2,true)
    assert.ok(sizes.every(n=>n>=2&&n<=4))
    assert.equal(sizes.reduce((a,b)=>a+b),g.history[0].residents)
    assert.ok(g.history[0].residents>=practiceTarget(g,false))
    assert.equal(closeMonth(g,[],9).history[1].property,27000)
    mixes.add(sizes.join(','))
  }
  assert.ok(mixes.size>1)
})

test('original park saves replay the former population and goals',()=>{
  const g=closeMonth(startGame(42,originalPark),['infill@60:3','street@75'],9)
  assert.equal(g.history[0].residents,12)
  assert.equal(practiceTarget(g,false),12)
  assert.equal(practiceTarget(g,true),36)
})

test('all rotations of a home block work on each of the four park edges and route trips',()=>{
  // A single street cell touches both blocks. No special entrance alignment.
  for(const [street,home] of [[75,60],[55,56],[41,4],[89,100]]){
    for(let turn=0;turn<4;turn++){
      const first=closeMonth(fresh(),['street@'+street,'infill@'+home+':'+turn],9)
      assert.equal(first.history[0].residents,9)
      const second=closeMonth(first,[],9)
      assert.equal(second.history[1].property,27000)
      const activity=activityNow(second)
      assert.equal(activity.loads[street],3)
      assert.deepEqual(activity.sites.find(s=>s.id==='infill')?.residents,[2,3,4])
    }
  }
})

test('corners and isolated streets do not supply access, adding the missing link restores it',()=>{
  // A4–C6 touches D7 diagonally. C3 lies on a separate street.
  const idle=closeMonth(fresh(),['street@26,75','infill@36:0'],9)
  assert.equal(idle.history[0].residents,0)
  const now=closeMonth(idle,['street@63'],9)
  assert.equal(now.history[1].residents,9)
  assert.equal(activityNow(closeMonth(now,[],9)).loads[63],3)
})

test('market, service center and duplexes use the entire edge',()=>{
  let g=closeMonth(fresh(),['street@15,27,39,51,63,75,87'],9)
  g=closeMonth(g,['market@88:0'],9)
  assert.ok(marketStatus(g).available)
  const view=draft(g,['services@4:2','duplex@0:1']).reserved
  for(const id of ['services','duplex'])assert.ok(view.sites.find(s=>s.id===id)?.connected)
})

test('individual house orders rotate, house one family each and charge only their own cost',()=>{
  for(const [kind,capacity,cost,upkeep,area] of [
    ['cottage',2,300,20,2],['twostory',3,425,30,3],['threestory',4,575,35,6]
  ] as const){
    const g=fresh()
    const orders=['street@75',kind+'@72:1']
    const p=draft(g,orders)
    assert.equal(p.cost,(cost+150)*100)
    assert.equal(p.live.upkeep,(upkeep+50)*100)
    const b=p.live.map.buildings.find(b=>b.id===kind)!
    assert.equal(b.lots.length,area)
    assert.equal(b.placesPerHome,capacity+1)
    assert.equal(b.rotation,1)
    const next=closeMonth(g,orders,9)
    if(kind==='cottage')assert.equal(next.history[0].residents,0) // A7–B7 stops one short
    else assert.equal(next.history[0].residents,capacity)
  }
})

test('two cottages can be edited separately and survive settlement and replay',()=>{
  const g=closeMonth(fresh(),['street@51,63,75,87'],9)
  const orders=['cottage@50:0','cottage2@74:0']
  assert.equal(draft(g,orders).cost,60000)
  assert.equal(draft(g,[orders[1]]).cost,30000)
  assert.throws(()=>draft(g,[orders[0],'cottage2@50:0']))
  const settled=closeMonth(g,orders,9)
  assert.deepEqual(settled,closeMonth(g,JSON.parse(JSON.stringify(orders)),9))
  assert.equal(settled.history[1].residents,4)
  assert.equal(activityNow(settled).occupied,2)
  assert.equal(closeMonth(settled,[],9).history[2].property,18000)
  assert.ok(options(settled).some(o=>o.id==='cottage3'))
})

test('park placement is free and reversible in month one only, including on replay',()=>{
  const g=fresh()
  const moved=movePark(g,0,[])
  const original=draft(g,[])
  assert.equal(original.live.map.buildings[0].lots[0],52)
  assert.equal(draft(moved,[]).cost,0)
  assert.equal(draft(moved,[]).free,original.free)
  assert.deepEqual(draft(moved,[]).live.map.buildings[0].lots,[0,1,2,12,13,14,24,25,26])
  assert.equal(draft(movePark(moved,52,[]),[]).live.map.buildings[0].lots[0],52)
  assert.throws(()=>movePark(g,11,[]))
  assert.throws(()=>movePark(g,87,[]))
  assert.throws(()=>movePark(g,0,['cottage@0:0']))
  assert.throws(()=>movePark(g,0,['street@75']))
  const orders=['street@3','cottage@4:0']
  const next=closeMonth(movePark(g,0,orders),orders,9)
  assert.equal(next.history[0].residents,2)
  assert.equal(next.history[0].projects,45000)
  assert.throws(()=>movePark(next,52,[]),/locked/)
  assert.deepEqual(closeMonth(movePark(fresh(),0,[]),orders,9),next)
})

test('the 36-resident park scenario can win without risking the grocer guarantee',()=>{
  let g=startGame(42,originalPark)
  const orders=[['infill@36:0','street@15,27,39,51,63,75,87'],['market@88:2'],
    ['duplex@72:3','connect','ramp-west'],['services@4:3','coop'],[],[]]
  for(const [i,plan] of orders.entries())g=closeMonth(g,plan,i<2?9:12)
  const last=g.history.at(-1)!
  assert.equal(last.residents,37)
  assert.equal(last.net,12500)
  assert.equal(last.cash,157100)
})
