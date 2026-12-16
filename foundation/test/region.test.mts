import test from 'node:test'
import assert from 'node:assert/strict'
import { roadOpening } from './neighborhood.mts'
import { session } from '../local/session.mts'
import { roadCells } from '../core/roads.mts'
import { startingRegion,competingFrontage,regionalRoutes } from '../core/region.mts'

function scenario(connected:string[],gap=false) {
  const opening=roadOpening()
  Object.assign(opening.balances,{'A-family-0':10000,'B-family-0':10000,shop:0})
  if (gap) opening.region!.highways=opening.region!.highways.filter(r=>r.axis==='vertical'||r.to%opening.region!.width<13||r.from%opening.region!.width>20)
  const game=session(':memory:',opening)
  for(const seat of connected) game.submit(seat,{kind:'save',revision:0,seat,orders:['connect','ramp-west']})
  game.submit('cutoff',{kind:'cutoff'})
  return game
}
const purchase=(from:string,to:string)=>({
  id:from+to,site:'market',buyer:from+'-family-0',seller:'shop',destination:'town-'+to,price:2500,tax:200
})
const move=(from:string,to:string)=>({
  household:from+'-family-0',to:{seat:to,building:'homes-17',unit:2}
})

test('both towns need access for purchases and moves in either direction',()=>{
  for(const connected of [[],['A'],['B'],['A','B']]){
    const game=scenario(connected,connected.length===2)
    try{
      for(const [a,b] of [['A','B'],['B','A']]){
        assert.throws(()=>game.submit('bad',{kind:'settle',activity:{purchases:[purchase(a,b)]}}),/regional route/)
        assert.throws(()=>game.submit('bad',{kind:'settle',moves:[move(a,b)]}),/regional route/)
      }
      game.submit('local',{kind:'settle',activity:{purchases:[purchase('A','A')]}})
      assert.equal(game.report('A').taxes.sales,200)
    }finally{game.close()}
  }
})

test('a highway opens two-way competition but awards no automatic income or residents',t=>{
  const game=scenario(['A','B','D'])
  t.after(()=>game.close())
  const state=game.inspect()
  const route=regionalRoutes(state.opening.region!,state.plans)
  for(const a of ['A','B','D']){
    assert.ok(route(a))
    for(const b of ['A','B','D'])assert.ok(route(a,b))
    assert.equal(route(a,'C'),false)
  }
  assert.throws(()=>game.submit('missing',{kind:'settle',activity:{
    purchases:[{...purchase('B','A'),site:'duplex'}]
  }}),/connected destination/)
  game.submit('close',{kind:'settle',activity:{
    purchases:[purchase('A','B'),{...purchase('B','A'),price:1250,tax:100}]
  },moves:[move('A','B')]})
  assert.equal(game.report('A').taxes.sales,100)
  assert.deepEqual(game.report('A').visitors,{incoming:1350,outgoing:2700,net:-1350,salesTax:100})
  assert.equal(game.report('B').visitors!.net,1350)
  assert.equal(game.report('B').taxes.sales,200)
  assert.equal(game.report('B').housing!.residents,32)
  assert.equal(game.report('A').housing!.residents,28)
  assert.equal(game.report('D').payments.incoming,0)
  assert.equal(game.report('D').housing!.residents,30)
  assert.equal(game.report('A').construction!.vacantLots,65)
})

test('both alignments preserve town land, exits, two-cell bends and the first shared parcels',t=>{
  const game=scenario(['A','B','C','D'])
  t.after(()=>game.close())
  for(const spacing of [6,15] as const)for(const winding of [true,false]){
    const r=startingRegion(spacing,winding)
    const highway=new Set(r.highways.flatMap(h=>roadCells(r,h)))
    for(const [x,y] of r.path)for(const dx of [0,1])for(const dy of [0,1])
      assert.ok(highway.has((y+dy)*r.width+x+dx))
    const route=regionalRoutes(r,game.inspect().plans)
    for(const town of r.towns){
      for(let i=0;i<12;i++)for(let j=0;j<12;j++)assert.ok(!highway.has((town.y+j)*r.width+town.x+i))
      for(const cell of roadCells(r,town.approach))assert.ok(!highway.has(cell))
      for(const rival of r.towns)assert.ok(route(town.seat,rival.seat))
    }
    assert.equal(competingFrontage(r,3).length,0)
    const shared=competingFrontage(r,4)
    assert.equal(shared.length,spacing===6?48:0)
    assert.ok(shared.every(p=>!highway.has(p.cell)))
  }
})

test('an access road alone stays local until a valid ramp pair is placed',t=>{
  const game=session(':memory:',roadOpening())
  t.after(()=>game.close())
  assert.throws(()=>game.preview('A',['ramp-east']),/approach/)
  assert.throws(()=>game.preview('A',['connect','ramp-west','ramp-east']),/Only one/)
  for(const side of ['west','east']){
    const plan=game.preview('A',['ramp-'+side,'connect'])
    assert.equal(plan.development!.regionalAccess,true)
    assert.equal(plan.development!.map.ramp!.side,side)
  }
  game.submit('road',{kind:'save',seat:'A',revision:0,orders:['connect']})
  game.submit('other',{kind:'save',seat:'B',revision:0,orders:['connect','ramp-west']})
  game.submit('freeze',{kind:'cutoff'})
  assert.throws(()=>game.submit('try',{kind:'settle',moves:[move('B','A')]}),/regional route/)
  game.submit('ok',{kind:'settle'})
  assert.equal(game.report('A').construction!.approachReady,true)
  assert.equal(game.report('A').construction!.regionalAccess,false)
})

test('a missing highway makes a proposed interchange invalid',t=>{
  const input=roadOpening()
  input.region!.highways=[]
  const game=session(':memory:',input)
  t.after(()=>game.close())
  assert.throws(()=>game.preview('A',['connect','ramp-east']),/next to a highway/)
})
