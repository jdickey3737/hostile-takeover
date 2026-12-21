import { test } from 'node:test'
import assert from 'node:assert/strict'
import { influenceFrom } from '../core/influence.mts'
import { mayBid,measuresHeld,pressureStreak,takeoverPrice,settleBid,boroughReceipts,wonIndependence } from '../core/takeover.mts'

// James's worked example: 3 of 30 residents, $400 of $1,000 spending, 210 of 600 paid minutes.
function evidence(moved:number,spent:number,worked:number){
  return influenceFrom('Millbrook','Elm Heights',{
    people:Array.from({length:30},(_,i)=>({id:String(i),start:'Millbrook',end:i<moved?'Elm Heights':'Millbrook'})),
    purchases:[{id:'a',home:'Millbrook',destination:'Elm Heights',price:spent},{id:'b',home:'Millbrook',destination:'Millbrook',price:1000-spent}],
    work:[{id:'a',home:'Millbrook',workplace:'Elm Heights',paidMinutes:worked},{id:'b',home:'Millbrook',workplace:'Millbrook',paidMinutes:600-worked}]
  })
}
const strong=evidence(3,400,210),weak=evidence(1,200,100),two=evidence(0,400,210)

test('the right to bid needs two of three measures for three closes in a row',()=>{
  assert.deepEqual(measuresHeld(strong),['people','spending','work'])
  assert.deepEqual(measuresHeld(two),['spending','work'])
  assert.deepEqual(measuresHeld(weak),[])
  assert.equal(mayBid([strong,strong]),false)
  assert.equal(mayBid([strong,two,strong]),true)
  assert.equal(mayBid([strong,weak,strong]),false)        // one good month for the defender resets it
  assert.equal(pressureStreak([weak,strong,strong]),2)
  const other=influenceFrom('Millbrook','Fairview',{people:[],purchases:[]})
  assert.equal(mayBid([strong,strong,other]),false)       // pressure from different rivals does not add up
})
test('the price rises with approval and falls with dependence',()=>{
  assert.equal(takeoverPrice(1_000_000,100,0),2_500_000)          // content and independent: 2.5 times assessed value
  assert.equal(takeoverPrice(1_000_000,0,0),1_500_000)
  assert.equal(takeoverPrice(1_000_000,50,2),1_500_000)
  assert.equal(takeoverPrice(1_000_000,0,3),1_100_000)            // never below 1.1 times
  assert.ok(takeoverPrice(1_000_000,80,3)>takeoverPrice(1_000_000,40,3))
  assert.throws(()=>takeoverPrice(1_000_000,120,0),/Invalid/)
})
test('a bid completes after one close of notice, and the defender can still stop it',()=>{
  const bid={bidder:'Elm Heights',target:'Millbrook',assessed:1_000_000,announced:8}
  assert.equal(settleBid(bid,8,40,[strong,strong,strong],9e9).outcome,'pending')
  const done=settleBid(bid,9,40,[strong,strong,strong],9e9)
  assert.deepEqual(done,{outcome:'borough',paid:1_150_000,terms:{owner:'Elm Heights',manager:'Millbrook',share:20}})
  // Raising approval during the notice raises the price.
  assert.equal((settleBid(bid,9,90,[strong,strong,strong],9e9) as {paid:number}).paid,1_650_000)
  // Breaking the dependence ends the bid at no cost to either side.
  assert.deepEqual(settleBid(bid,9,40,[strong,strong,weak],9e9),{outcome:'lapsed',owed:0})
  // A bidder who cannot pay the price as it stands owes the defender 10%.
  assert.deepEqual(settleBid(bid,9,90,[strong,strong,strong],1_000_000),{outcome:'withdrawn',owed:165_000})
})
test('the loser keeps the town as a borough and can win it back',()=>{
  assert.deepEqual(boroughReceipts(61_650),{owner:12_330,manager:49_320})
  assert.equal(wonIndependence([weak,weak],1_150_000),false)
  assert.equal(wonIndependence([strong,weak,weak,weak],1_150_000),true)
  assert.equal(wonIndependence([strong,strong,strong],1_150_000,1_150_000),true)   // buy-back at the price paid
})

test('pressure cannot be borrowed from a different rival or reversed direction',()=>{
  const other={...strong,rival:'Fairview'}
  const reverse={...strong,origin:'Elm Heights',rival:'Millbrook'}
  assert.equal(pressureStreak([strong,strong,other]),1)
  const bid={bidder:'Elm Heights',target:'Millbrook',assessed:1_000_000,announced:8}
  assert.equal(settleBid(bid,9,40,[other,other,other],9e9).outcome,'lapsed')
  assert.equal(settleBid(bid,9,40,[reverse,reverse,reverse],9e9).outcome,'lapsed')
  assert.equal(wonIndependence([weak,weak,{...weak,rival:'Fairview'}],1_000_000),false)
})
