import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { available, payroll, post } from '../core/ledger.mts'
import { session } from '../local/session.mts'
import { fixture } from './opening.mts'

function save(orders:string[], revision=0, seat='A') {
  return {kind:'save' as const,seat,revision,orders}
}
const cutoff={kind:'cutoff' as const}, settle={kind:'settle' as const}
const pair=['street','duplex']
const sum=(b:Record<string,number>)=>Object.values(b).reduce((x,y)=>x+y,0)

test('payroll is funded once and tax goes to the home treasury',()=>{
  const opening={firm:3000,worker:0,home:0}
  const entries=payroll('shift','firm','worker','home',3000,270)
  assert.deepEqual(post(opening,entries),{firm:0,worker:2730,home:270})
  assert.throws(()=>post({...opening,firm:2999},entries),/Insufficient/)
  assert.throws(()=>post(opening,[...entries,...entries]),/Duplicate/)
  assert.throws(()=>post(opening,[...entries,{id:'cycle',from:'worker',to:'firm',amount:2730}]),/Insufficient/)
  assert.equal(opening.firm,3000)
})

test('money and reservations reject invalid amounts, unknown accounts and overcommitment',()=>{
  for(const amount of [-1,0.5,Infinity,NaN,Number.MAX_SAFE_INTEGER+1])
    assert.throws(()=>available({a:10},[{account:'a',id:'hold',amount}]))
  assert.throws(()=>available({a:10},[{account:'b',id:'hold',amount:5}]))
  assert.throws(()=>post({a:10,b:0},[{id:'x',from:'a',to:'b',amount:6}],[{account:'a',id:'h',amount:5}]))
})

test('preview, save, cutoff and settlement agree. Held money never becomes a second expense',t=>{
  const match=session(':memory:',fixture())
  t.after(()=>match.close())
  const draft=save([...pair,'guarantee'])
  const quote=match.preview('A',draft.orders)
  assert.deepEqual([quote.immediate,quote.liability,quote.available],[310000,165000,2525000])
  assert.equal(match.inspect().plans[0].revision,0)
  assert.deepEqual(match.submit('draft',draft).receipt.plan,quote)
  assert.throws(()=>match.submit('early',settle),/frozen/)
  match.submit('freeze',cutoff)
  const frozen=match.inspect()
  assert.equal(frozen.manifest?.length,4)
  assert.equal(frozen.manifest?.[1].revision,0)
  const result=match.submit('post',settle)
  assert.deepEqual(match.submit('post',settle),result)
  assert.throws(()=>match.submit('again',settle))
  const ledger=match.inspect().result!
  assert.equal(ledger.closing['town-A'],2690000)
  assert.equal(ledger.available['town-A'],2525000)
  assert.equal(ledger.closing.buyer,60000)
  assert.equal(ledger.closing.contractor,250000)
  assert.equal(sum(ledger.closing),sum(fixture().balances))
})

test('lost undo response, stale lock, restart and late retry preserve one debit',t=>{
  const dir=mkdtempSync(join(tmpdir(),'turf-test-'))
  const path=join(dir,'round.sqlite')
  let m=session(path,fixture())
  t.after(()=>{m.close();rmSync(dir,{recursive:true,force:true})})
  const before=m.submit('draft',save(pair)).receipt.plan
  const undo=save(['duplex'],1)
  m.submit('undo',undo)
  m.close()
  m=session(path,fixture())
  assert.throws(()=>m.submit('old',{kind:'lock',seat:'A',revision:1,hash:before.hash}),/stale/)
  const after=m.inspect().plans[0]
  assert.equal(after.available-before.available,70000)
  const lock={kind:'lock' as const,seat:'A',revision:2,hash:after.hash}
  assert.throws(()=>m.submit('wrong',{...lock,hash:before.hash}),/hash/)
  const saved=m.submit('lock',lock)
  assert.throws(()=>m.submit('edit',save([],2)),/locked/)
  m.submit('cutoff',cutoff)
  m.close()
  m=session(path,fixture())
  m.submit('settle',settle)
  assert.deepEqual(m.submit('lock',lock),{receipt:saved.receipt,phase:'settled'})
  assert.deepEqual(m.submit('undo',undo).receipt.plan,after)
  assert.throws(()=>m.submit('undo',save([],1)),/reused/)
  assert.equal(m.inspect().result!.closing.contractor,180000)
  assert.throws(()=>session(path,{...fixture(),turn:2}),/Incompatible/)
})

test('cutoff before undo keeps both orders and rejects late changes across handles',t=>{
  const dir=mkdtempSync(join(tmpdir(),'turf-race-'))
  const path=join(dir,'round.sqlite')
  const first=session(path,fixture()),second=session(path,fixture())
  t.after(()=>{first.close();second.close();rmSync(dir,{recursive:true,force:true})})
  first.submit('save',save(pair))
  second.submit('cutoff',cutoff)
  assert.throws(()=>first.submit('undo',save(['duplex'],1)),/closed/)
  first.submit('close',settle)
  assert.equal(second.inspect().result!.closing.contractor,250000)
})

test('invalid plan cannot overwrite a valid revision',t=>{
  const opening=fixture()
  opening.balances['town-A']=250000
  opening.seats[1].actions=1
  const m=session(':memory:',opening)
  t.after(()=>m.close())
  m.submit('pair',save(pair))
  const saved=m.inspect()
  for(const [id,orders] of [['missing',['invalid']],['duplicate',['street','street']],['unfunded',[...pair,'guarantee']]] as const){
    assert.throws(()=>m.submit(id,save([...orders],1)))
  }
  assert.throws(()=>m.submit('over',save(pair,0,'B')),/actions/)
  assert.deepEqual(m.inspect(),saved)
})

test('seat, offer and independent order permutations give identical outcomes',()=>{
  function run(reverse:boolean){
    const opening=fixture()
    if(reverse)opening.seats.reverse().forEach(s=>s.offers.reverse())
    const m=session(':memory:',opening)
    try{
      for(const {id} of opening.seats)m.submit(id,save(reverse?[...pair].reverse():pair,0,id))
      m.submit('cutoff',cutoff)
      m.submit('settle',settle)
      return m.inspect()
    }finally{m.close()}
  }
  assert.deepEqual(run(true),run(false))
})

test('a corrupted receipt stops recovery without silently replacing the match',t=>{
  const dir=mkdtempSync(join(tmpdir(),'turf-damage-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const path=join(dir,'round.sqlite')
  const m=session(path,fixture())
  m.submit('save',save(pair))
  m.close()
  const db=new DatabaseSync(path)
  db.exec("UPDATE journal SET receipt='{}'")
  db.close()
  assert.throws(()=>session(path,fixture()),/Replay diverged/)
  assert.throws(()=>session(path,fixture()),/Replay diverged/)
})
