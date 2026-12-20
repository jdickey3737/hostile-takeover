import test from 'node:test'
import assert from 'node:assert/strict'
import { launchCampaign,districtOffers,protectedCells,townTrial,tenantMarket,activeEmployers,campaignScore,projectCredit } from '../play/campaign.mts'
import { options,closeMonth,startGame,standing,draft,bridge } from '../play/game.mts'
import { eventStart,incident } from '../play/events.mts'
import { finalMonth } from '../play/season.mts'
import { boroughs } from '../play/rivalry.mts'
import { practiceTown,nextOrders } from '../../playtests/campaign-steps.mts'

const fresh=()=>startGame(654440,eventStart,undefined,true)
test('Long games are opt-in and keep highway land and unpurchased lots off limits',()=>{
  const g=fresh()
  assert.equal(finalMonth(g),16)
  assert.equal(options(g).some(o=>o.id==='tower'||o.id.startsWith('land-')),false)
  assert.throws(()=>launchCampaign(g,48))
  launchCampaign(g,36)
  assert.equal(finalMonth(g),36)
  assert.throws(()=>launchCampaign(g,60))
  assert.throws(()=>draft(g,['land-east']))
  const land=districtOffers(g)
  assert.equal(land.flatMap(p=>p.cells).length+protectedCells(g.opening).length,72)
  assert.ok(land.every(p=>p.cells.every(cell=>!protectedCells(g.opening).includes(cell))))
  assert.match(land[3].issue,/touching/)
  assert.equal(projectCredit(g,150000),0)
})
test('Practice start uses normal financing and allows one new adjacent purchase at a time',()=>{
  let g=launchCampaign(fresh(),60)
  let advanced=false
  for(const p of townTrial().plays){
    const plan=draft(g,p.orders)
    assert.ok(plan.funding<=bridge(g))
    if(plan.free<0){
      assert.ok(plan.spendable>=0)
      advanced=true
    }
    g=closeMonth(g,p.orders,p.tax)
  }
  assert.equal(g.opening.turn,17)
  assert.equal(g.campaign!.stage,2)
  assert.deepEqual(g.campaign!.parcels,['east','west'])
  assert.ok(options(g).some(o=>o.id==='tower'))
  assert.throws(()=>draft(g,['land-westlink','land-eastlink']),/one parcel/)
  const bigger=closeMonth(g,['land-eastlink'],9)
  const map=bigger.opening.seats[0].neighborhood!
  assert.equal(map.height,18)
  assert.ok(districtOffers(bigger)[2].cells.every(c=>map.reserved!.includes(c)))
  assert.ok(protectedCells(bigger.opening).every(c=>map.reserved!.includes(c)))
  assert.equal(incident(bigger.opening)?.start,18)
  assert.ok(advanced||projectCredit(g,bridge(g))>0)
})
test('Employer hiring begins next month, pays for filled positions and expires after eight months',()=>{
  let g=practiceTown()
  const available=tenantMarket(g).filter(f=>!f.issue)
  assert.equal(available.length,2)
  assert.throws(()=>draft(g,available.map(a=>'lease-'+a.id)),/one employer/)
  g=closeMonth(g,['lease-'+available[1].id],9)
  assert.equal(activeEmployers(g)[0].end,25)
  assert.ok(tenantMarket(g).find(a=>a.id===available[1].id)?.issue)
  g=closeMonth(g,[],9)
  assert.ok(g.history.at(-1)!.jobs!.slots.some(s=>s.sector==='lease'&&s.filled>0))
  while(g.opening.turn<26)g=closeMonth(g,[],9)
  assert.deepEqual(activeEmployers(g),[])
})
test('A five-year run supports simultaneous takeovers, separate tax rates and service sharing',()=>{
  let g=practiceTown()
  let changed=false
  while(!g.finished){
    const regions=boroughs(g)
    if(!changed&&regions.length===2&&regions.every(b=>b.joined)){
      const [a,b]=regions
      const rate=b.tax===12?6:12
      assert.ok(draft(g,[]).sharedSaving>0)
      g=closeMonth(g,['rate-'+b.target+'-'+rate],9)
      assert.equal(boroughs(g)[0].tax,a.tax)
      assert.equal(boroughs(g)[1].tax,rate)
      changed=true
    }else g=closeMonth(g,nextOrders(g,'combined'),9)
  }
  assert.ok(changed)
  assert.equal(g.campaign!.stage,3)
  assert.equal(g.history.length,60)
  assert.ok(standing(g)>0)
  assert.ok(campaignScore(g).won)
  assert.throws(()=>closeMonth(g,[],9))
})
test('Surviving alone cannot win. The same path must qualify twice with solvent households',()=>{
  let g=practiceTown(654440,36)
  while(!g.finished)g=closeMonth(g,nextOrders(g,'homes'),9)
  assert.equal(g.history.length,36)
  assert.equal(standing(g),0)
  const last=g.history.slice(-3)
  for(const h of last){
    h.jobs!.local=30
    h.jobs!.spentHere=0
    h.economy!.visitingSales=0
    h.economy!.standards!.stable=h.economy!.standards!.count
  }
  last[0].jobs!.local=36
  last[1].jobs!.spentHere=11
  last[2].economy!.visitingSales=85000
  assert.equal(campaignScore(g).won,false)
  last[2].jobs!.spentHere=11
  assert.ok(campaignScore(g).won)
  last[2].economy!.standards!.stable=0
  assert.equal(campaignScore(g).won,false)
})
test('Losing a contested employer still costs money and the winning town gets the contract',()=>{
  const g=practiceTown(654442)
  const offer=tenantMarket(g)[1]
  assert.equal(offer.rival,1)
  const order='lease-'+offer.id
  const lost=closeMonth(g,[order],9)
  const won=closeMonth(g,[order+'-grant'],9)
  assert.equal(activeEmployers(lost).length,0)
  assert.equal(activeEmployers(lost,offer.rival)[0].id,offer.id)
  assert.equal(lost.history.at(-1)!.projects,offer.fee*100)
  assert.equal(activeEmployers(won)[0].id,offer.id)
  assert.equal(tenantMarket(lost)[1].issue,'Signed elsewhere')
  assert.deepEqual(closeMonth(g,[order],9),lost)
  const next=closeMonth(lost,[],9)
  assert.ok(next.opening.households!.some(h=>h.id==='regional-family-18'&&h.home.seat!=='A'))
  assert.ok(next.payments!['regional-family-18']>0)
})
test('Shopping buses use open ramps, cost one fare contract and allow spending in either direction',()=>{
  const g=practiceTown()
  assert.throws(()=>draft(g,['bus-2']),/unavailable/)
  assert.throws(()=>draft(g,['bus-0','bus-1']),/one bus/)
  let ride=closeMonth(g,['bus-1'],9)
  const h=ride.history.at(-1)!
  assert.equal(h.projects,90000)
  assert.ok(h.bus!.incoming>0&&h.bus!.outgoing>h.bus!.incoming)
  assert.equal(h.bus!.incoming,h.competition!.find(r=>r.origin==='Millbrook')!.spent)
  assert.throws(()=>draft(ride,['bus-0']),/unavailable/)
  while(ride.opening.turn<23)ride=closeMonth(ride,[],9)
  assert.equal(ride.history.filter(r=>r.bus).length,6)
  assert.ok(options(ride).some(o=>o.id==='bus-0'))
  assert.equal(closeMonth(ride,[],9).history.at(-1)!.bus,undefined)
  assert.equal(closeMonth(g,['bus-3'],9).history.at(-1)!.bus!.outgoing,0)
})
