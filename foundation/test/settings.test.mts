import test from 'node:test'
import assert from 'node:assert/strict'
import { parkStart } from '../play/founding.mts'
import { defaultTuning, validateTuning } from '../play/settings.mts'
import { startGame, closeMonth, draft, options, marketStatus, setHousingLimits } from '../play/game.mts'

test('customized prices, footprint, costs, cash and service places are used during settlement',()=>{
  const settings=defaultTuning()
  settings.town={cash:12000,parkSeats:8}
  settings.cottage={width:2,depth:3,capacity:6,price:215,upkeep:18}
  settings.street.price=80
  const g=startGame(42,parkStart,settings)
  settings.cottage.price=900
  const orders=['street@75','cottage@60:1']
  const plan=draft(g,orders)
  assert.equal(plan.cost,29500)
  assert.equal(plan.live.housingPlaces,6)
  assert.equal(plan.live.servicePlaces,8)
  assert.equal(plan.live.vacantLots,128)
  assert.equal(plan.live.map.buildings.find(b=>b.id==='cottage')?.lots.length,6)
  assert.equal(plan.bills,11800)
  const result=closeMonth(g,orders,9)
  assert.equal(result.history[0].cash,1200000-29500-11800)
  assert.equal(result.history[0].residents,2)
  assert.deepEqual(closeMonth(startGame(42,parkStart,JSON.parse(JSON.stringify(g.tuning))),orders,9),result)
  assert.equal(draft(startGame(42,parkStart),['street@75']).cost,15000)
})

test('invalid settings are rejected before play',()=>{
  for(const [key,n] of [['price',-1],['width',0],['capacity',2.5],['depth',7]] as const){
    const settings=defaultTuning()
    settings.cottage[key]=n
    assert.throws(()=>validateTuning(settings),/whole number/)
  }
})

test('one extra place in each dwelling never adds a person to a saved household',()=>{
  const g=startGame(42,parkStart)
  setHousingLimits(g,true)
  const m=closeMonth(g,['street@75','cottage@62:0'],9)
  assert.equal(draft(m,[]).live.housingPlaces,2)
  setHousingLimits(m)
  assert.equal(draft(m,[]).live.housingPlaces,3)
  assert.equal(m.history[0].residents,2)
  const third=closeMonth(m,[],9)
  for(const [id,places] of [['infill',5],['duplex',4],['twostory',4],['threestory',5]] as const){
    const p=options(third).find(o=>o.id===id)?.project
    assert.ok(p?.kind==='building')
    assert.equal(p.placesPerHome,places)
  }
})

test('a vacant site has one tenant slot and takes the tenant name on opening',()=>{
  const g=closeMonth(startGame(42,parkStart),['street@75,87'],9)
  const vacant=closeMonth(g,['market@88:2'],9)
  assert.equal(marketStatus(vacant).name,'Vacant Business Space')
  const lease=closeMonth(closeMonth(vacant,[],9),['coop'],9)
  assert.equal(marketStatus(lease).name,'Vacant Business Space')
  assert.equal(marketStatus(lease).available,false)
  const open=closeMonth(lease,[],9)
  assert.equal(marketStatus(open).name,'Co-op')
  assert.ok(!options(open).some(o=>o.id==='coop'))
})
