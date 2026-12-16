import { test } from 'node:test'
import assert from 'node:assert/strict'
import { influenceFrom } from '../core/influence.mts'

test('influence uses the origin base, including local and third-town activity',()=>{
  const data={
    people:Array.from({length:30},(_,i)=>({id:String(i),start:'A',end:i<3?'B':'A'})),
    purchases:['A','B','C'].map((destination,i)=>({home:'A',destination,id:String(i),price:[500,400,100][i]})),
    work:['A','B'].map((workplace,i)=>({home:'A',workplace,id:String(i),paidMinutes:[390,210][i]}))
  }
  const f=influenceFrom('A','B',data)
  assert.deepEqual([f.people.share,f.spending.share,f.work?.share],[.1,.4,.35])
  assert.equal(influenceFrom('A','C',data).spending.share,.1)
  assert.equal(influenceFrom('B','A',data).work?.share,null)
  assert.throws(()=>influenceFrom('A','B',{...data,people:[...data.people,data.people[0]]}),/Invalid/)
})

test('missing employment data and zero spending cannot establish dependence',()=>{
  const f=influenceFrom('A','B',{people:[],purchases:[{id:'free',home:'A',destination:'B',price:0}]})
  assert.equal(f.people.share,null)
  assert.equal(f.spending.share,null)
  assert.equal(f.work,null)
})
