import test from 'node:test'
import assert from 'node:assert/strict'
import { session,digest } from '../local/session.mts'
import { rivalry } from '../local/rivalry.mts'
import { nextOpening } from '../core/round.mts'
import { roadOpening } from './neighborhood.mts'
import { escrow } from '../core/challenge.mts'

test('a failed challenge pays the defender once, closes the ramp and leaves the household in its new home',()=>{
  const rounds=rivalry()
  assert.deepEqual(rounds.map(r=>r.escrow),[600000,600000,0,0])
  assert.deepEqual(rounds.map(r=>r.award),[0,0,600000,0])
  assert.deepEqual(rounds.map(r=>r.connected),[true,true,true,false])
  for(const r of rounds){
    assert.equal(r.challenger+r.defender+r.escrow,6000000)
    assert.equal(r.residents+r.rivalResidents,60)
  }
  assert.equal(rounds[3].challenger,2400000)
  assert.equal(rounds[3].defender,3600000)
  assert.equal(rounds[3].residents,26)
  assert.equal(rounds[3].rivalResidents,34)
})
test('trial ties fail, wins keep the fee pending a payout rule',()=>{
  assert.equal(rivalry('tie')[2].award,600000)
  const win=rivalry('won')
  assert.equal(win[2].result,'won')
  assert.equal(win[2].award,0)
  assert.equal(win[3].escrow,600000)
})
test('challenge requires a connected sponsor, valid target and funded fee',t=>{
  const input=roadOpening()
  input.balances['town-A']=599999
  const game=session(':memory:',input)
  t.after(()=>game.close())
  assert.throws(()=>game.preview('A',['connect','ramp-west','challenge-C']),/Insufficient/)
  assert.throws(()=>game.preview('B',['challenge-A']),/sponsor/)
  assert.throws(()=>game.preview('B',['connect','ramp-west','challenge-B']),/Unknown offer/)
})
test('retrying the final settlement cannot pay twice or remove a defender-owned ramp',t=>{
  let opening=roadOpening()
  for(let i=1;i<=4;i++){
    const game=session(':memory:',opening)
    t.after(()=>game.close())
    if(i===1)game.submit('start',{kind:'save',seat:'A',revision:0,orders:['connect','ramp-east','challenge-C']})
    if(i===2){
      assert.throws(()=>game.preview('A',['challenge-C']),/duplicate/)
      game.submit('own',{kind:'save',seat:'C',revision:0,orders:['connect','ramp-east']})
      assert.equal(game.inspect().opening.balances[escrow],600000)
    }
    game.submit('freeze',{kind:'cutoff'})
    if(i===2)assert.throws(()=>game.submit('drain',{kind:'settle',transfers:[
      {id:'wrong',from:escrow,to:'town-A',amount:1}
    ]}),/reserved/)
    const settled=game.submit('end',{kind:'settle'})
    assert.deepEqual(game.submit('end',{kind:'settle'}),settled)
    assert.equal(game.report('C').closing.cash,i<3?3000000:3600000)
    assert.equal(game.report('B').challenges,undefined)
    if(i===4)assert.equal(game.report('C').construction!.ramp,'east')
    opening=nextOpening(game.inspect(),opening.seats,digest)
  }
})
