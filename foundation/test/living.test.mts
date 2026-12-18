import test from 'node:test'
import assert from 'node:assert/strict'
import { startGame,closeMonth,draft,options,previewJobs } from '../play/game.mts'
import { livingStart,townStart } from '../play/founding.mts'
import { pollHouseholds,surveyQuestions } from '../play/survey.mts'
import { rebateActive,subsidy } from '../play/offers.mts'
import { interests,compareHomes,homeAppeal,walks } from '../play/preferences.mts'
import { develop } from '../core/neighborhood.mts'
import { rampSite } from '../core/region.mts'

const first=['infill@36:0','street@15,27,39,51,63,75,87']
const opening=(start=livingStart)=>closeMonth(closeMonth(startGame(42,start),first,9),['market@88:2'],9)
const bid=(id:string,tax=6)=>closeMonth(opening(),[id,'services@4:3','duplex@72:3'],tax)
test('survey is optional, records one vote per resident household and reopens after 60 months',()=>{
  const g=opening(),before=structuredClone(g)
  assert.throws(()=>pollHouseholds(startGame(42,livingStart),[],surveyQuestions[0]))
  for(const q of surveyQuestions){
    const poll=pollHouseholds(g,[],q)
    assert.equal(poll.households,3)
    assert.equal(poll.votes.reduce((a,b)=>a+b),3)
    assert.deepEqual(pollHouseholds(g,[],q),poll)
  }
  assert.deepEqual(g,before)
  assert.throws(()=>pollHouseholds(g,[],{question:'Test',topics:['shop','shop']}))
  const p=pollHouseholds(g,[],{question:'What would keep you here?',topics:['work','saving']})
  g.opening.turn+=59
  assert.throws(()=>pollHouseholds(g,[p],surveyQuestions[0]))
  g.opening.turn++
  assert.equal(pollHouseholds(g,[p],surveyQuestions[0]).month,p.month+60)
})

test('offers compete for one slot and only a winning bid can charge funds',()=>{
  const g=opening()
  assert.throws(()=>draft(g,['grant','payroll']),/one grocer/)
  assert.throws(()=>draft(g,['guarantee','rebate']),/one grocer/)
  assert.throws(()=>draft(opening(townStart),['grant']))
  assert.equal(draft(g,['payroll']).reserve,45000)
  const lost=closeMonth(g,['payroll','connect','ramp-west'],12)
  assert.equal(lost.towns[0].deal,undefined)
  assert.equal(lost.opening.holds?.some(h=>h.account==='town-A'),false)
  const winner=bid('grant')
  assert.equal(winner.towns[0].deal,'grant')
  const next=closeMonth(winner,[],6)
  assert.equal(next.history.at(-1)!.other,-45000)
  assert.equal(closeMonth(next,[],6).history.at(-1)!.other,0)
})

test('payroll pays for actual staff only and releases the balance each month',()=>{
  assert.deepEqual(subsidy('payroll',1,0),{amount:15000,charge:0})
  assert.deepEqual(subsidy('payroll',2,2),{amount:15000,charge:10000})
  assert.equal(subsidy('payroll',4,5),undefined)
  let g=bid('payroll')
  for(let i=0;i<3;i++){
    g=closeMonth(g,[],6)
    const r=g.history.at(-1)!
    const hires=r.jobs?.slots.find(s=>s.sector==='shop')?.filled??0
    assert.equal(r.other+Math.min(hires,3)*5000,0)
    assert.equal(g.opening.holds?.find(h=>h.account==='town-A')?.amount??0,15000*(2-i))
  }
})

test('tax rebate changes who receives the money, not household spending',()=>{
  assert.equal(rebateActive('rebate',12),true)
  assert.equal(rebateActive('rebate',13),false)
  const g=bid('rebate')
  assert.equal(g.towns[0].deal,'rebate')
  const ordinary=structuredClone(g)
  delete ordinary.towns[0].deal
  const a=closeMonth(g,[],6),b=closeMonth(ordinary,[],6)
  const tax=a.history.at(-1)!.sales
  assert.ok(tax>0)
  assert.equal(b.history.at(-1)!.sales,2*tax)
  assert.equal(a.opening.balances.shops-b.opening.balances.shops,tax)
  for(const h of g.opening.households!)assert.equal(a.opening.balances[h.account],b.opening.balances[h.account])
})

test('music can attract a household despite higher taxes and its reasons survive replay',()=>{
  function run(){
    let g=opening()
    for(const orders of [['music','connect','ramp-west'],['services@4:3','duplex@72:3'],[],[]])
      g=closeMonth(g,orders,12)
    return g
  }
  const g=run()
  assert.deepEqual(g,run())
  assert.ok(g.history.some(r=>r.events.some(e=>e.move&&e.text.includes('live music nearby')&&e.text.includes('lower wage taxes'))))
})

test('street distance, specific interests and work status change home comparisons',()=>{
  const g=opening(),d=develop(g.opening.seats[0].neighborhood!,[])
  const walk=walks(d)
  assert.ok(Number.isFinite(walk('infill','park')))
  assert.equal(walk('infill','services'),Infinity)
  const h=g.opening.households![0]
  const town={walk:()=>1,work:0,office:false,music:false,museum:false,shop:false,tax:9}
  const score=(working:boolean,work:number)=>homeAppeal(h,42,working,150000,{...town,work},'infill',9000)
  assert.ok(compareHomes(score(false,0),score(false,1)).gain>compareHomes(score(true,0),score(true,1)).gain)
  const fan=Array.from({length:100},(_,i)=>String(i)).find(id=>interests(id,42).favorite==='museum')!
  const compare=(museum:boolean)=>homeAppeal({...h,id:fan},42,true,150000,{...town,museum},'infill',9000)
  assert.equal(compareHomes(compare(false),compare(true)).reason,'museum exhibits nearby')
})

test('office and museum require a connected center, with qualified hiring the following month',()=>{
  assert.throws(()=>draft(opening(),['office']))
  const g=closeMonth(bid('rebate'),[],6)
  assert.ok(options(g).some(o=>o.id==='museum'))
  const funded=closeMonth(g,['museum','office'],6)
  const jobs=previewJobs(funded,draft(funded,[]),6)
  assert.equal(jobs.slots.find(s=>s.sector==='office')?.count,2)
  const end=closeMonth(funded,[],6)
  const office=end.history.at(-1)!.jobs!.slots.find(s=>s.sector==='office')!
  assert.ok(office.filled<=funded.opening.households!.filter(h=>h.home.seat==='A'&&interests(h.id,42).office).length)
  assert.ok(end.history.at(-1)!.news.some(s=>s.startsWith('Museum exhibits')))
})

test('approach takes four local cells and both ramp lanes sit on public land',()=>{
  const g=opening(),r=g.opening.region!
  const base=draft(g,[]).reserved.vacantLots
  for(const side of ['west','east'] as const){
    const site=rampSite(r,r.towns[0],side)!
    assert.equal(new Set(site.footprint).size,2)
    assert.equal(Math.abs(site.footprint[0]-site.footprint[1]),1)
    assert.equal(base-draft(g,['connect','ramp-'+side]).reserved.vacantLots,4)
  }
})
