// A first, unwired slice of the takeover rules. Pure functions only: nothing here
// changes ownership or reads a live game. It joins two proposals so they can be
// tested and argued about with numbers.
//   · The right to bid comes from dependence (docs/architecture/takeover.md).
//   · The price is a premium over assessed value that rises with local approval
//     (the Statehood proposal) and falls with each dependence measure held.
//   · The loser keeps running the town as a borough and can win independence.
// Every constant is a starting value for playtests.
import type { influenceFrom } from './influence.mts'

export type Influence=ReturnType<typeof influenceFrom>
export const takeoverThresholds={people:.10,spending:.40,work:.35}
export const closesRequired=3,measuresRequired=2
export const basePremium=150,approvalPremium=100,discountPerMeasure=25,floorPremium=110  // percent of assessed value
export const boroughShare=20          // percent of the borough's tax receipts paid to the new owner
export const noticeCloses=1,cancelFee=10,independenceCloses=3

// Measures at or above their threshold. Missing evidence never counts.
export function measuresHeld(f:Influence){
  return (['people','spending','work'] as const).filter(k=>(f[k]?.share??-1)>=takeoverThresholds[k])
}
// The same rival must hold two of three measures at each of the last three closes.
export function mayBid(history:Influence[]){
  const recent=history.slice(-closesRequired)
  if(recent.length<closesRequired||new Set(recent.map(f=>f.origin+'>'+f.rival)).size!==1)return false
  return recent.every(f=>measuresHeld(f).length>=measuresRequired)
}
// Closes of qualifying pressure so far, for the warning shown to the target.
export function pressureStreak(history:Influence[]){
  let n=0
  const latest=history.at(-1)
  for(const f of [...history].reverse()){if(f.origin!==latest?.origin||f.rival!==latest?.rival||measuresHeld(f).length<measuresRequired)break;n++}
  return n
}
// Price in cents. Approval is 0 to 100. A contented, independent town costs 2.5 times
// its assessed value. A neglected town that already depends on the bidder costs far less.
export function takeoverPrice(assessed:number,approval:number,held:number){
  if(!Number.isSafeInteger(assessed)||assessed<0||!(approval>=0&&approval<=100)||![0,1,2,3].includes(held))
    throw new Error('Invalid takeover terms')
  const premium=Math.max(floorPremium,basePremium+Math.round(approvalPremium*approval/100)-discountPerMeasure*held)
  return Math.round(assessed*premium/100)
}
export type Bid={bidder:string;target:string;assessed:number;announced:number}
// The bid completes one close after it is announced, at the price as it then stands.
// The defender's only lever in that window is approval, which raises the price.
export function settleBid(bid:Bid,close:number,approval:number,history:Influence[],bidderCash:number){
  if(close<bid.announced+noticeCloses)return {outcome:'pending' as const}
  if(!mayBid(history)||history.at(-1)?.origin!==bid.target||history.at(-1)?.rival!==bid.bidder)return {outcome:'lapsed' as const,owed:0}          // the defender broke the dependence
  const due=takeoverPrice(bid.assessed,approval,measuresHeld(history.at(-1)!).length)
  if(bidderCash<due)return {outcome:'withdrawn' as const,owed:Math.round(due*cancelFee/100)}
  return {outcome:'borough' as const,paid:due,terms:{owner:bid.bidder,manager:bid.target,share:boroughShare}}
}
// A borough keeps its mayor. The owner sets the wage tax and takes a share of receipts.
export function boroughReceipts(receipts:number){
  const owner=Math.floor(receipts*boroughShare/100)
  return {owner,manager:receipts-owner}
}
// Independence returns when the owner fails the dependence test for three closes
// in a row, or when the borough buys itself back at the price that was paid.
export function wonIndependence(sinceTakeover:Influence[],paid:number,buyback=0){
  if(buyback>=paid)return true
  const recent=sinceTakeover.slice(-independenceCloses)
  return recent.length===independenceCloses&&recent.every(f=>f.origin===recent[0].origin&&f.rival===recent[0].rival&&measuresHeld(f).length<measuresRequired)
}
