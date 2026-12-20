import test from 'node:test'
import assert from 'node:assert/strict'
import { startGame,closeMonth,draft } from '../play/game.mts'
import { eventStart } from '../play/events.mts'
import { growthTrial } from '../play/growth.mts'
import { localPayroll } from '../play/household-budget.mts'
import { debtOutlook,shopDemand } from '../play/overview.mts'

function opening(){
  const trial=growthTrial()
  let game=startGame(trial.seed,eventStart,undefined,true)
  for(const p of trial.plays){
    game.publicPay=p.pay
    game=closeMonth(game,p.orders,p.tax)
  }
  game.localPayroll=true
  return game
}

test('maintenance and service jobs require funding and have independent limits',()=>{
  assert.deepEqual(localPayroll(90000,0,0,0),{jobs:0,repairs:0,utilities:0,pay:195})
  assert.deepEqual(localPayroll(0,90000,22000,24000),{jobs:0,repairs:1,utilities:1,pay:195})
  assert.deepEqual(localPayroll(1e6,1e6,1e6,1e6),{jobs:12,repairs:6,utilities:5,pay:195})
})

test('previous closes keep their original payroll and fund jobs on the first revised close',()=>{
  const g=opening()
  assert.equal(g.history.at(-1)!.jobs!.slots.some(s=>s.sector==='repairs'),false)
  const demand=shopDemand(g)!
  assert.equal(demand.sales,41200)
  assert.equal(demand.missing,8800)
  assert.equal(demand.localShare,100)
  assert.ok(demand.risk)
  const next=closeMonth(g,[],9)
  const slots=next.history.at(-1)!.jobs!.slots
  assert.equal(slots.find(s=>s.sector==='repairs')?.count,1)
  assert.equal(slots.find(s=>s.sector==='utilities')?.count,2)
})

test('six payments start before apartment upkeep and the preview leaves the plan intact',()=>{
  const g=closeMonth(opening(),[],9)
  const p=draft(g,['flats@103:0~loan6'])
  const snapshot=structuredClone(g)
  const forecast=debtOutlook(g,p,9)
  assert.equal(forecast.next.month,10)
  assert.equal(forecast.next.upkeep,0)
  assert.equal(forecast.worst?.month,11)
  assert.ok(forecast.worst!.after<0)
  assert.equal(forecast.months.reduce((s,m)=>s+m.homes,0),p.loans[0].total)
  assert.equal(forecast.months.at(-1)!.payments,0)
  assert.deepEqual(g,snapshot)
})
