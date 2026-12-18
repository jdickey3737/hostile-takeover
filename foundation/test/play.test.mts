import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { activityNow, closeMonth, draft, marketStatus, progress, startGame } from '../play/game.mts'

import { starts } from '../play/placement.mts'

const access=['connect','ramp-west']
function run(seed:number,orders:string[][]){
  let g=startGame(seed)
  for(let m=1;m<=6;m++){
    const prior=g.opening.balances['town-A']
    g=closeMonth(g,orders[m-1]??[],m===6?12:6)
    const row=g.history.at(-1)!
    assert.equal(row.cash,prior+row.net-row.projects+row.other)
    assert.equal(g.opening.households!.reduce((n,h)=>n+h.size,0),120)
    activityNow(g)
  }
  assert.ok(g.finished)
  return g
}

test('a six-month opening supports market-first and housing-first plans on the same seed',()=>{
  const a=run(42,[['guarantee',...access],['infill','street','park']])
  const b=run(42,[['infill','street','park'],['coop',...access]])
  for(const g of [a,b]){
    assert.ok(g.history[5].net>0)
    assert.ok(g.history[5].residents>=36)
  }
  assert.equal(a.towns[0].tenant,'Grocer')
  assert.equal(b.towns[0].tenant,'Co-op')
  assert.deepEqual(a,run(42,[['guarantee',...access],['infill','street','park']]))
})

test('a finished idle duplex can be repaired and reach both goals',()=>{
  const g=run(18,[['duplex','guarantee'],access,[],['street']])
  assert.ok(g.history[2].news.some(n=>n.includes('idle')))
  assert.equal(g.history[3].projects,70000)
  assert.ok(g.history[5].residents>=36&&g.history[5].net>0)
})

test('a draft can be undone, sites are reserved once, taxes and upkeep follow completion',()=>{
  const g=startGame(42)
  assert.equal(draft(g,['duplex']).reserved.vacantLots,57)
  assert.equal(draft(g,[]).reserved.vacantLots,69)
  assert.throws(()=>draft(g,['park','duplex']),/overlap/)
  const m1=closeMonth(g,['duplex'],9)
  assert.equal(m1.history[0].projects,180000)
  assert.throws(()=>draft(m1,['infill']),/unavailable/)
  const m2=closeMonth(JSON.parse(JSON.stringify(m1)),[],9)
  assert.equal(m2.history[1].operations,107500)
  assert.equal(draft(m2,[]).live.homes,9)
  const m3=closeMonth(m2,[],9)
  assert.equal(m3.history[2].operations,127500)
  assert.equal(m3.history[2].projects,0)
  assert.equal(draft(m3,['street']).live.homes,17)
  assert.equal(draft(m3,[]).live.homes,9)
})

test('no regional travel before ramp completion and no charge for an unaffordable challenge',()=>{
  const g=closeMonth(startGame(42),access,9)
  assert.equal(g.history[0].visits,0)
  assert.equal(g.opening.seats[0].neighborhood!.ramp,undefined)
  assert.equal(draft(g,[]).live.regionalAccess,true)
  const c=closeMonth(g,['challenge-C'],9)
  assert.equal(c.opening.balances['regional-challenge-escrow'],600000)
  assert.equal(c.opening.challenges![0].end,4)
  const tight=closeMonth(startGame(42),[...access,'duplex'],9)
  assert.throws(()=>draft(tight,['challenge-C']),/cash/)
  assert.equal(tight.opening.balances['regional-challenge-escrow'],0)
})

test('offline build has one executable script and no required remote resources',()=>{
  const page=readFileSync(new URL('../../Play.html',import.meta.url),'utf8')
  assert.ok(!page.includes('/* GAME */'))
  assert.doesNotMatch(page,/<(?:link|script|img) [^>]*(?:src|href)=["']https?:/)
  const scripts=page.match(/<script>[\s\S]*?<\/script>/g)!
  assert.equal(scripts.length,1)
  assert.doesNotThrow(()=>new Function(scripts[0].slice(8,-9)))
})

// Run the offline page's actual save recovery before rendering the map.
function loadPage(file:string,saved?:unknown){
  const page=readFileSync(new URL('../../'+file,import.meta.url),'utf8')
  const script=page.split('<script>')[1].split('</script>')[0]
  const end=script.indexOf('function storeGame()')
  assert.ok(end>0)
  const run=new Function('document','localStorage',script.slice(0,end)+
    'return {storage,game,save,readError,freeCamera,housingIncome}')
  const state=run({getElementById:()=>({dataset:{},addEventListener(){}})},
    {getItem:()=>JSON.stringify(saved)})
  assert.equal(state.readError,false)
  return state
}

test('housing choices show occupied property tax per month under the active save rules',()=>{
  const {housingIncome}=loadPage('Play.html')
  for(const [id,homes,amount] of [['cottage2',1,60],['twostory',1,90],['threestory',1,120],['infill',3,270],['duplex',8,240]] as const){
    const text=housingIncome({id,homes})
    assert.ok(text.includes('$'+amount+'/mo'))
    if(homes>1)assert.ok(text.includes('$'+amount/homes+' per occupied home'))
  }
  assert.equal(housingIncome({id:'services',homes:0}),'')
  assert.equal(loadPage('Play-original.html').housingIncome({id:'duplex',homes:8}),'No property tax')
})

test('new games use revised rules while preview and benchmark saves remain separate',()=>{
  for(const [file,key,rules] of [
    ['Play.html','elm-play-v1','central-park-11'],
    ['Play-revised.html','elm-play-revised-v1','central-park-4'],
    ['Play-original.html','elm-play-original-v1','central-park-3']
  ]){
    const state=loadPage(file)
    assert.equal(state.storage,key)
    assert.equal(state.game.opening.rules,rules)
    assert.equal(state.freeCamera,true)
  }
})

test('main upgrades untouched starts but preserves draft and committed original towns',()=>{
  const initial={start:-3,pay:50,seed:777,plays:[],orders:[],tax:9,extended:false}
  assert.equal(loadPage('Play.html',initial).save.start,-11)
  const first=['infill@36:0','street@15,27,39,51,63,75,87']
  const previous=loadPage('Play.html',{...initial,start:-6,plays:[{orders:first,tax:9,pay:50,frontage:true,expandedHomes:true}]})
  assert.equal(previous.game.opening.rules,'central-park-6')
  assert.equal(previous.game.history[0].economy.standards,undefined)
  const draftSave={...initial,orders:first}
  assert.deepEqual(loadPage('Play.html',draftSave).save,draftSave)
  const plays=[first,['market@88:2'],['duplex@72:3','services@4:3']].map((orders,i)=>
    ({orders,tax:i===2?12:9,pay:50,frontage:true,expandedHomes:true}))
  const saved={...initial,plays,tax:12,orders:['coop']}
  const restored=loadPage('Play.html',saved)
  assert.deepEqual(restored.save,saved)
  assert.equal(restored.game.opening.rules,'central-park-3')
  assert.equal(restored.game.history.length,3)
  assert.deepEqual(restored.game,loadPage('Play-original.html',saved).game)
})

test('all openings have equal land, occupied housing, services and highway access options',()=>{
  const maps=new Set()
  for(const index of starts.keys()){
    const g=startGame(42,index),p=draft(g,[])
    assert.equal(p.live.vacantLots,69)
    assert.equal(p.live.homes,9)
    assert.equal(activityNow(g).occupied,8)
    assert.equal(p.live.servicePlaces,45)
    assert.ok(p.live.sites.every(s=>s.connected))
    assert.equal(p.free,792500)
    maps.add(JSON.stringify(p.live.map))
    assert.ok(progress(closeMonth(g,access,9),[]).ready)
  }
  assert.equal(maps.size,3)
})

test('custom duplex rotates onto West End, survives replay and opens beside the approach',()=>{
  const orders=['duplex@84:3','connect','park@8:2']
  const g=startGame(42,1)
  const p=draft(g,orders)
  const b=p.reserved.map.buildings.find(b=>b.id==='duplex')!
  assert.deepEqual(b.lots,[84,85,86,96,97,98,108,109,110,120,121,122])
  assert.equal(b.entrance,98)
  assert.equal(p.reserved.homes,17)
  const run=()=>closeMonth(closeMonth(closeMonth(startGame(42,1),JSON.parse(JSON.stringify(orders)),9),[],9),[],9)
  const done=run()
  assert.deepEqual(run(),done)
  assert.deepEqual(draft(done,[]).live.map.buildings.find(a=>a.id==='duplex'),b)
  assert.equal(draft(done,[]).live.homes,17)
  activityNow(done)
})

test('placement refuses overlap, reserved approaches, invalid orders and row wrapping',()=>{
  const g=startGame(42)
  for(const id of ['park@0:1','park@11:2','park@143:0','park@8:5','street@99:0','connect@8:0','cool@8:0','street@10:1'])
    assert.throws(()=>draft(g,[id]))
  assert.throws(()=>draft(g,['park@8:1','park@10:0']))
  assert.throws(()=>draft(g,['duplex@8:0','park@10:2']))
  assert.throws(()=>draft(closeMonth(g,['duplex@8:0'],9),['park@10:2']))
  const placed=draft(g,['infill@41:0','duplex@8:0','park@56:1'])
  assert.equal(placed.reserved.vacantLots,44)
  assert.equal(draft(g,['street@10:0']).live.vacantLots,68)
})

test('requirements distinguish fundable challenges, closed windows and settled specialties',()=>{
  const g=startGame(42)
  assert.equal(progress(g,access).ready,false)
  const next=closeMonth(g,access,9)
  assert.equal(progress(next,[]).ready,true)
  assert.equal(progress(next,['duplex']).ready,false)
  const active=closeMonth(next,['challenge-C'],9)
  assert.match(progress(active,[]).last!,/Northgate/)
  assert.equal(progress(closeMonth(next,[],9),[]).ready,false)
  const town=closeMonth(closeMonth(g,['infill','park','street'],9),[],9)
  assert.equal(progress(town,[]).beside,true)
  const shop=closeMonth(closeMonth(g,['guarantee'],9),[],9)
  assert.equal(progress(shop,[]).delivered,10)
})

test('each starter has one reachable storefront and reservations prevent double leasing',()=>{
  for(const i of starts.keys()){
    const g=startGame(42,i)
    assert.equal(marketStatus(g).available,true)
    const won=closeMonth(g,['guarantee'],9)
    assert.equal(marketStatus(won).status,'Grocer')
    assert.throws(()=>draft(won,['coop']))
    const leased=closeMonth(closeMonth(g,[],9),['coop'],9)
    assert.equal(marketStatus(leased).available,false)
    assert.equal(marketStatus(leased).status,'Co-op due M3')
    assert.equal(marketStatus(closeMonth(leased,[],9)).status,'Co-op')
  }
})

test('street plans bill once per cell, allow bends and separate branches in one action',()=>{
  const start=startGame(42)
  const orders=['street@68,80,81,82,95','connect','ramp-east']
  const p=draft(start,orders)
  assert.equal(p.chosen.length,3)
  assert.equal(p.chosen[0].price,350000)
  assert.equal(p.live.vacantLots,60)
  for(const i of [68,80,81,82])assert.ok(p.live.access.includes(i))
  assert.ok(!p.live.access.includes(95))
  const next=closeMonth(start,orders,9)
  assert.equal(next.history[0].projects,485000)
  assert.ok(draft(next,['street@83']).live.access.includes(95))
  assert.throws(()=>draft(next,['street@80']))
  assert.equal(draft(start,['street@80:0']).cost,70000)
  for(const bad of ['80,80','80,99','81,144','80,','80,81,82,83,84','0,1','80,81,','80,81,82,83,94,95,106,107,118,119,130,131'])
    assert.throws(()=>draft(start,['street@'+bad]))
})

test('the main page replays a completed ten-month game with local work',()=>{
  const opening=[['infill@36:0','street@15,27,39,51,63,75,87'],['market@88:2'],['duplex@72:3','services@4:3'],['coop'],[],[]]
  const plays=[...opening,...Array(4).fill(['dispatch'])].map((orders,i)=>({orders,tax:i<2?9:6,pay:80,frontage:true,expandedHomes:true}))
  const saved={start:-9,pay:80,seed:42,plays,orders:[],tax:6,extended:true}
  const {game}=loadPage('Play.html',saved)
  assert.equal(game.finished,true)
  assert.equal(game.history.length,10)
  assert.equal(game.history[9].delivered,6)
})

test('main page recovers a 16-month town with event actions and retains the earlier workshop rules',async()=>{
  const {workshopTrial}=await import('../play/commerce.mts')
  const saved=workshopTrial()
  assert.equal(loadPage('Play.html',saved).game.opening.rules,'central-park-10')
  const plays=[...saved.plays,...[['retrain','studio'],[],[],['fair'],[],[],['freight'],[],['retain'],[]].map(orders=>({orders,tax:9,pay:50,frontage:true,expandedHomes:true}))]
  const {game}=loadPage('Play.html',{...saved,start:-11,plays})
  assert.equal(game.finished,true)
  assert.equal(game.history.length,16)
  assert.ok(game.history[6].events.some((e:{text:string})=>e.text.includes('Factory closure')))
  assert.ok(game.history[15].jobs.slots.some((s:{sector:string})=>s.sector==='contract'))
})

test('workshop comparison switches and removes drafts without charging extra actions',()=>{
  const page=readFileSync(new URL('../../Play.html',import.meta.url),'utf8')
  const source=page.split('<script>')[1].split('</script>')[0]
  const panel={querySelector(){return null}}
  const node={dataset:{},addEventListener(){}}
  const run=new Function('document','localStorage',source.slice(0,source.indexOf('function storeGame()'))+
    source.slice(source.indexOf('function footprint('),source.indexOf('const mapRows='))+
    source.slice(source.indexOf('// Compare both offers against'))+`
    function render(){return workshopPanel(draft(game,save.orders))}
    save=eventTrial();recover()
    const compare=()=>({orders:[...save.orders],html:render(),cost:draft(game,save.orders).cost})
    const pick=id=>{$('workshopPanel').onclick({target:{closest:()=>({dataset:{firm:id}})}});return compare()}
    return [compare(),pick('mill'),pick('studio'),pick('studio')]
  `)
  const [blank,mill,studio,removed]=run({getElementById:(id:string)=>id==='workshopPanel'?panel:node},{getItem:()=>null})
  assert.match(blank.html,/Furniture mill/)
  assert.match(blank.html,/Design studio/)
  assert.match(blank.html,/4 of 5/)
  assert.deepEqual(mill.orders,['mill'])
  assert.equal(mill.cost,35000)
  assert.deepEqual(studio.orders,['studio'])
  assert.equal(studio.cost,15000)
  assert.deepEqual(removed,blank)
})
