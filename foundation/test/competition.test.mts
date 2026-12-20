import test from 'node:test'
import assert from 'node:assert/strict'
import { practiceTown } from '../../playtests/campaign-steps.mts'
import { growthCosts,hiringHost,runningPlan,conditionLabels } from '../play/competition.mts'
import { launchCampaign,townTrial } from '../play/campaign.mts'
import { closeMonth,draft,options,startGame,type Game } from '../play/game.mts'
import { residentOverview } from '../play/overview.mts'
import { eventStart } from '../play/events.mts'
import { campaignActive } from '../play/rivalry.mts'
import { homeAppeal,compareHomes } from '../play/preferences.mts'

const baseline=practiceTown()
function town(){
 const g=structuredClone(baseline)
 g.campaign!.competition={programs:[]}
 return g
}
const can=(g:Game,id:string)=>options(g).some(o=>o.id===id)
test('The regional start replays the original opening and growth charges follow occupied places',()=>{
 const trial=townTrial()
 let g=launchCampaign(startGame(trial.seed,eventStart,undefined,true),60)
 g.campaign!.competition={programs:[]}
 for(const p of trial.plays){
  assert.equal(draft(g,p.orders).growthBill,0)
  g=closeMonth(g,p.orders,p.tax)
 }
 assert.deepEqual(g.history,baseline.history)
 assert.equal(draft(g,[]).growthBill,19200)
 assert.equal(growthCosts(g,0,32),0)
 assert.equal(draft(baseline,[]).growthBill,0)
 assert.equal(can(baseline,'civic-shops'),false)
 assert.equal(draft(baseline,[]).free-draft(g,[]).free,19200)
})
test('Same opening gives rivals the same decisions regardless of unseen player orders',()=>{
 const g=town()
 const a=closeMonth(g,[],9),b=closeMonth(g,['civic-shops'],6)
 const rivals=(v:Game)=>v.history.at(-1)!.regional!.table.slice(1).map(r=>r.orders)
 assert.deepEqual(rivals(a),rivals(b))
 assert.deepEqual(rivals(a),[['civic-shops'],['coop','civic-classes'],['coop','civic-backup']])
 assert.equal(g.campaign!.competition!.programs.length,0)
 assert.deepEqual(closeMonth(g,[],9),a)
})
test('Fifteen bounded indicators inform household decisions. Programs run for six months and use one action',()=>{
 const g=town()
 assert.throws(()=>draft(g,['civic-classes','civic-backup']),/one public program/)
 let a=closeMonth(g,['civic-crossings'],9)
 const normal=closeMonth(g,[],9)
 const r=residentOverview(a)
 assert.equal(r.factors.length,15)
 assert.deepEqual(r.factors.map(f=>f[0]),conditionLabels)
 assert.ok(r.factors.every(f=>typeof f[1]==='number'&&f[1]>=0&&f[1]<=1))
 const h=a.history.at(-1)!
 assert.equal(h.projects,36000)
 assert.ok(h.regional!.conditions.values[5]>normal.history.at(-1)!.regional!.conditions.values[5])
 assert.equal(can(a,'civic-crossings'),false)
 a=closeMonth(a,['civic-outreach'],9)
 assert.equal(can(a,'civic-backup'),false)
 while(a.opening.turn<23)a=closeMonth(a,[],9)
 assert.equal(runningPlan(a,0,'crossings'),false)
 assert.equal(runningPlan(a,0,'outreach'),true)
 assert.ok(can(a,'civic-crossings'))
 const home=g.opening.households!.find(f=>f.home.seat==='A')!
 const appeal=(up:number)=>homeAppeal(home,42,true,150000,{walk:()=>2,tax:9,shop:true,work:.75,office:false,music:false,museum:false,
  conditions:()=>conditionLabels.map((_,i)=>i===up?1:0)},home.home.building,5000,8000)
 for(let i=0;i<15;i++)assert.ok(compareHomes(appeal(-1),appeal(i)).gain>0)
})
test('Autonomous fair can threaten the player without player recruiting. Defense competes for real workers',()=>{
 let g=closeMonth(town(),[],9)
 assert.equal(hiringHost(g),1)
 assert.ok(can(g,'stayLocal'))
 const defended=closeMonth(g,['stayLocal'],9)
 g=closeMonth(g,[],9)
 assert.equal(campaignActive(g)?.sponsor,1)
 assert.equal(can(g,'wageBoost'),false)
 const away=(v:Game)=>v.history.at(-1)!.competition!.find(r=>r.origin==='Elm Heights'&&r.rival==='Millbrook')!.hires!
 assert.ok(away(defended)<away(g))
 let threatened=false
 while(g.opening.turn<=36){
  g=closeMonth(g,[],9)
  if(g.rivalry?.notice?.target===0)threatened=true
  const h=g.history.at(-1)!,row=h.regional!.table[0]
  assert.equal(row.visitors,h.economy!.visitingSales)
  assert.equal(row.local,h.jobs!.local)
  assert.equal(row.residents,h.residents)
  assert.equal(row.residents,h.openingResidents+row.arrivals-row.departures)
 }
 assert.ok(threatened)
})
test('Recruitment incentive pays the employer pool and is limited to two months out of six',()=>{
 let g=closeMonth(town(),['hire-1'],9)
 assert.equal(hiringHost(g),0)
 assert.equal(draft(g,['wageBoost']).chosen[0].recipient,'employers')
 const noBoost=closeMonth(g,[],9)
 g=closeMonth(g,['wageBoost'],9)
 assert.equal(g.history.at(-1)!.projects,60000)
 assert.ok(g.history.at(-1)!.competition![0].hires!>noBoost.history.at(-1)!.competition![0].hires!)
 g=closeMonth(g,['wageBoost'],9)
 assert.throws(()=>draft(g,['wageBoost']),/unavailable/)
})
