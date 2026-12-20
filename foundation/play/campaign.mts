// Five-year prototype. Every unlock is based on completed months, never draft plans.
import { growthTrial } from './growth.mts'
import { startingRegion,rampSite } from '../core/region.mts'
import { roadCells } from '../core/roads.mts'
import { develop } from '../core/neighborhood.mts'
import { balanceDefaults,purchaseTaxes } from './balance.mts'
import type { Household } from '../core/housing.mts'
import type { Development } from '../core/neighborhood.mts'
import type { Game } from './game.mts'
import type { Opening } from '../core/round.mts'

export const campaignLengths=[36,60]
export const stageNames=['Neighborhood','Village','Town','Borough']
export type Campaign={
  competition?:import('./competition.mts').Competition
  stage:number
  transit?:{target:number;start:number;end:number}
  parcels:string[]
  promotions:{month:number;stage:number}[]
  contracts:{id:string;start:number;end:number;host:number}[]
}
export function launchCampaign(g:Game,months:number){
  const o=g.opening
  if(!campaignLengths.includes(months)||o.turn!==1||o.rules!=='central-park-11'||g.campaign)throw Error('Choose a new 36 or 60 month game.')
  o.horizon=months
  o.balances.bank=150000*months
  o.region=startingRegion(15,false)
  g.campaign={stage:0,parcels:[],promotions:[],contracts:[]}
  g.localPayroll=true
  g.balance=balanceDefaults()
  g.taxes=purchaseTaxes()
  // Fixed outside funding pools for the full horizon. The player's treasury is unchanged.
  for(const id of ['industry','buyer','employers','town-B','town-C','town-D']){
    o.balances[id]=Math.ceil(o.balances[id]*months/16)
  }
  // Each potential arrival has a unique funded account, even if it never fills a home.
  for(let n=32;n<32+2*months;n++)o.balances['owner-'+n]=300000
  for(let n=18;n<=months;n+=2)o.balances['regional-family-'+n]=300000
  return g
}
export const districts=[
  {id:'west',name:'West meadow',range:'A13–F15',x:0,y:12},
  {id:'east',name:'East meadow',range:'G13–L15',x:6,y:12},
  {id:'westlink',name:'West interchange',range:'A16–F18',x:0,y:15},
  {id:'eastlink',name:'East interchange',range:'G16–L18',x:6,y:15}
]
export function protectedCells(o:Opening){
  const region=o.region!,town=region.towns[0]
  const roads=new Set([...region.highways,town.approach].flatMap(r=>roadCells(region,r)))
  for(const side of ['west','east'] as const)for(const c of rampSite(region,town,side)?.footprint??[])roads.add(c)
  return Array.from({length:72},(_,j)=>144+j).filter(c=>roads.has((town.y+Math.floor(c/12))*region.width+town.x+c%12))
}
function districtCells(d:typeof districts[number]){
  return Array.from({length:18},(_,k)=>(d.y+Math.floor(k/6))*12+d.x+k%6)
}
export function districtOffers(g:Game){
  const c=g.campaign
  if(!c)return []
  const o=g.opening,roads=protectedCells(o),n=c.parcels.length
  const latest=g.history.at(-1)
  const population=latest?.residents??0
  const d=develop(o.seats[0].neighborhood!,[])
  const used=12*d.map.height-(d.map.reserved?.length??0)-d.vacantLots
  const needed=48+n*15,people=16+n*6
  return districts.map(p=>{
    const owned=c.parcels.includes(p.id)
    const cells=districtCells(p).filter(cell=>!roads.includes(cell))
    const adjacent=p.y===12||c.parcels.includes(p.x?'east':'west')||c.parcels.includes(p.x?'westlink':'eastlink')
    const price=cells.length*(25+n*5)
    const issue=owned?'Owned':o.turn>=o.horizon!?'No time to build':!adjacent?'Buy a touching parcel first':
      c.stage<1?'Reach Village':population<people?'Need '+people+' residents':used<needed?'Use '+needed+' cells ('+used+' used)':''
    return {...p,owned,cells,issue,price}
  })
}
export function grantDistrict(g:Game,id:string){
  const c=g.campaign!,map=g.opening.seats[0].neighborhood!
  const district=districts.find(p=>p.id===id)!
  c.parcels.push(id)
  map.height=Math.max(map.height,district.y+3)
  const closed=new Set(protectedCells(g.opening))
  for(const p of districts)if(!c.parcels.includes(p.id))for(const cell of districtCells(p))closed.add(cell)
  map.reserved=[...closed].filter(i=>i<12*map.height).sort((a,b)=>a-b)
  develop(map,[])
  return district
}
export function stageChecks(g:Game){
  const c=g.campaign!,h=g.history.at(-1)
  const residents=h?.residents??0,jobs=h?.jobs?.local??0
  const profit=g.history.slice(-4).filter(a=>a.net>(a.installments??0)).length
  const services=develop(g.opening.seats[0].neighborhood!,[]).servicePlaces
  const cash=g.opening.balances['town-A']-(g.towns[0].debt??0)
  const checks:[string,number,number][]=[]
  if(c.stage<3){
    const target=[16,32,48][c.stage]
    checks.push(['Residents',residents,target],['Local workers',jobs,[6,12,18][c.stage]],
      ['Service places',services,Math.max(target,residents)],['Profitable months of last 4',profit,c.stage?3:2],
      ['Cash after debt ($)',Math.floor(cash/100),[250,750,1000][c.stage]])
    if(c.stage)checks.push(['Parcels purchased',c.parcels.length,c.stage])
    if(c.stage===2)checks.push(['Rivals controlled',Number(g.rivalry?.borough?.owner===0),1])
  }
  return checks.map(([name,value,need])=>({name,value,need,ok:value>=need}))
}
export function advanceStage(g:Game,news:string[]){
  const c=g.campaign!,checks=stageChecks(g)
  if(!checks.length||!checks.every(x=>x.ok))return
  c.stage++
  c.promotions.push({month:g.history.at(-1)!.month,stage:c.stage})
  news.unshift('Growth · '+stageNames[c.stage]+' reached. '+stageRewards[c.stage])
}
export const stageRewards=['','Buy adjacent parcels in Expand and recruit employers in Business.','Build towers, sign two employers and fund a bus route after your second parcel.','Save up to $50 a month per joined borough on administration.']

// Through the last funded month a lease can expire or be replaced by another offer.
export const employers=[
  {id:'print',name:'Beacon Print',jobs:5,pay:245,fee:270,stage:1,site:'workshop',needs:'Connected workshop'},
  {id:'care',name:'Linden Care',jobs:4,pay:275,fee:300,stage:1,site:'services',needs:'Connected service center'},
  {id:'parcel',name:'Loop Logistics',jobs:8,pay:260,fee:480,stage:2,site:'ramp',needs:'Open ramp'},
  {id:'design',name:'Canal Design',jobs:6,pay:340,fee:600,stage:2,site:'workshop',needs:'Connected workshop'},
  {id:'events',name:'Parkside Events',jobs:5,pay:230,fee:200,stage:1,site:'park',needs:'Connected park'},
  {id:'tech',name:'Relay Systems',jobs:7,pay:325,fee:580,stage:2,site:'services',needs:'Connected service center'}
]
// Employers compare usable sites before construction. A competing site must actually
// be able to host the firm. Its hiring then runs through that town's normal payroll.
function employerSite(g:Game,i:number,site:string){
  const map=develop(g.opening.seats[i].neighborhood!,[])
  return site==='ramp'?map.regionalAccess:map.sites.some(s=>s.id===site&&s.connected)
}
function recruitmentScore(g:Game,i:number,tax:number){
  const families=g.opening.households!.filter(h=>h.home.seat===g.opening.seats[i].id)
  const labor=families.reduce((n,h)=>n+Math.min(2,h.size),0)
  const services=develop(g.opening.seats[i].neighborhood!,[]).servicePlaces
  const people=families.reduce((n,h)=>n+h.size,0)
  return Math.min(24,labor)+(people<=services?5:0)-tax
}
export const hiringGrant=450
export function tenantMarket(g:Game){
  const c=g.campaign
  if(!c)return []
  const m=g.opening.turn,cycle=Math.floor((m-1)/3)
  const slots=c.stage<2?1:2
  const end=Math.min(g.opening.horizon!,m+8)
  const booked=c.contracts.filter(t=>t.end>m)
  return [1,2].map(level=>{
    const pool=employers.filter(f=>f.stage===level)
    const company=pool[(cycle+g.opening.seed+level)%pool.length]
    const existing=booked.find(t=>t.id===company.id)
    const issue=m>=end?'Season ending':c.stage<level?'Reach '+stageNames[level]:!employerSite(g,0,company.site)?company.needs:
      existing?existing.host?'Signed elsewhere':'Already signed':booked.filter(t=>!t.host).length>=slots?'Contract slots full':''
    const rivals=level===1||issue?[]:[1,2,3].filter(i=>employerSite(g,i,company.site)&&
      g.opening.households!.some(h=>h.home.seat===g.opening.seats[i].id)&&
      ![g.rivalry?.borough,...(g.rivalry?.additional??[])].some(b=>b?.owner===0&&b.target===i))
    const rival=rivals.length?rivals[(g.opening.seed+cycle)%rivals.length]:0
    return {...company,issue,rival,end,deadline:Math.min((cycle+1)*3,g.opening.horizon!-1)}
  })
}
export function activeEmployers(g:Game,host=0){
  return (g.campaign?.contracts??[]).filter(t=>t.host===host&&t.start<=g.opening.turn&&t.end>=g.opening.turn)
    .map(t=>({...employers.find(e=>e.id===t.id)!,...t}))
}
export function signEmployer(g:Game,order:string,news:string[],tax:number,names:string[]){
  const firm=tenantMarket(g).find(e=>order.split('-')[1]===e.id)!
  const start=g.opening.turn+1,end=Math.min(start+7,g.opening.horizon!)
  let host=0
  if(firm.rival){
    // Unpublished site preferences stay fixed across all three months of this offer.
    const cycle=Math.floor((g.opening.turn-1)/3)
    const fit=((g.opening.seed*17+cycle*29+firm.rival*7)%21)-10
    const ours=recruitmentScore(g,0,tax)+(order.endsWith('-grant')?8:0)
    const theirs=recruitmentScore(g,firm.rival,g.towns[firm.rival].tax)+fit
    if(theirs>ours)host=firm.rival
  }
  g.campaign!.contracts.push({id:firm.id,start,end,host})
  const result=host?' chose '+names[host]+'. You paid the bid cost.':' signed here.'
  news.unshift('Employer · '+firm.name+result+' Up to '+firm.jobs+' jobs at $'+firm.pay+' in M'+start+'–'+end+'.')
}

// Record all qualifying paths. A town can win on more than one at the same time.
export const campaignTargets=[
  {name:'Local workers',need:36},
  {name:'Higher-paid commuters shopping here',need:11},
  {name:'Visitor sales',need:85000},
  {name:'Rivals controlled',need:1}
]
export function campaignRound(r:Game['history'][number]){
  const stats=r.economy!.standards!
  const stable=stats.count>0&&stats.stable*2>=stats.count
  const values=[r.jobs!.local,r.jobs!.spentHere,r.economy!.visitingSales,r.controlled??0]
  return {month:r.month,stable,values,met:campaignTargets.map((target,i)=>stable&&values[i]>=target.need)}
}
export function campaignScore(g:Game){
  const h=g.history.at(-1),c=g.campaign!
  const recent=g.history.filter(r=>r.month>=g.opening.horizon!-2).map(campaignRound)
  const owned=g.rivalry?.borough?.owner===0
  const current=h?campaignRound(h):undefined
  const paths=campaignTargets.map(({name,need},i)=>{
    const count=recent.filter(row=>row.met[i]).length
    return {name,need,value:current?.values[i]??0,count,qualified:count>=2&&(i!==3||owned)}
  })
  const path=paths.find(p=>p.qualified)
  const reserve=g.opening.balances['town-A']-(g.towns[0].debt??0)
  const checks=[
    {name:'Reach Town',ok:c.stage>=2},
    {name:'Own two parcels',ok:c.parcels.length>=2},
    {name:'48 residents',ok:(h?.residents??0)>=48},
    {name:'Cover all residents with services',ok:!!h&&develop(g.opening.seats[0].neighborhood!,[]).servicePlaces>=h.residents},
    {name:'Surplus after payments and job support',ok:!!h&&h.net>h.supportReserve+(h.installments??0)},
    {name:'$1,000 after bank debt',ok:reserve>=100000},
    {name:'Remain independent',ok:g.rivalry?.borough?.target!==0}
  ]
  const won=!!path&&checks.every(v=>v.ok)&&!g.shortfall&&h?.month===g.opening.horizon
  return {checks,paths,path,won,current,recent}
}

// A project line shares the bank's existing ceiling. Last month's actual receipts
// determine the limit. No predicted jobs, future move-ins or one-off gifts count.
export function projectCredit(g:Game,limit:number){
  const prior=g.history.at(-1)
  if(!g.campaign||!prior||g.payoffs?.length)return 0
  const backing=prior.property+Math.floor(prior.tax*.75)+Math.floor(prior.sales*.5)
  return Math.max(0,Math.min(limit,backing))
}

// A playable starting point built entirely from normal orders and the same ledger as a new game.
export function townTrial(){
  const opening:Record<number,string[]>={
    6:['duplex@103:0~loan6'],10:['land-east'],11:['land-west'],12:['expand'],
    13:['street@122,134,136,137,138,139,140,141,142,143~136~pay'],15:['connect','ramp-west']
  }
  const first=growthTrial().plays
  const plays=Array.from({length:16},(_,i)=>({
    orders:i<5?first[i].orders:opening[i+1]??[],tax:9,pay:50,frontage:true,expandedHomes:true,
    deals:true,localPayroll:true,balance:balanceDefaults(),taxes:purchaseTaxes()
  }))
  return {seed:654440,tax:9,pay:50,extended:true,orders:[] as string[],plays,taxes:purchaseTaxes()}
}

// A single outside household compares rival towns every other month. The seat must
// have enough services and a connected home after this month's moves.
export function regionalArrival(g:Game,current:Household[],projects:Development[],jobs:number[]){
  const o=g.opening,m=o.turn
  if(!g.campaign||m<18||m%2)return
  const id='regional-family-'+m,size=2+((o.seed+Math.floor(m/2))%3)
  const choices=projects.flatMap((d,i)=>{
    if(!i||jobs[i]<.5)return []
    const seat=o.seats[i].id,here=current.filter(h=>h.home.seat===seat)
    if(here.reduce((n,h)=>n+h.size,0)+size>d.servicePlaces)return []
    for(const b of d.map.buildings){
      if(!b.homes||b.placesPerHome<size||!d.sites.some(s=>s.id===b.id&&s.connected))continue
      for(let unit=0;unit<b.homes;unit++){
        if(here.some(f=>f.home.building===b.id&&f.home.unit===unit))continue
        const score=Math.round(20*jobs[i])-g.towns[i].tax+(d.regionalAccess?3:0)
        return [{i,score,family:{id,account:id,size,home:{seat,building:b.id,unit}}}]
      }
    }
    return []
  })
  return choices.sort((a,b)=>b.score-a.score)[0]
}

// One prepaid route. It changes the convenience of an existing choice only.
export function transitOptions(g:Game){
  const c=g.campaign
  if(!c)return []
  const month=g.opening.turn,end=month+5
  const link=develop(g.opening.seats[0].neighborhood!,[]).regionalAccess
  return g.opening.seats.map((seat,target)=>{
    const issue=c.stage<2?'Reach Town':c.parcels.length<2?'Buy two parcels':
      c.transit&&month<=c.transit.end?'Route runs through M'+c.transit.end:
      end>g.opening.horizon!?'Needs six months left':
      target&&!link?'Open your ramp':target&&!develop(seat.neighborhood!,[]).regionalAccess?'Their ramp is closed':''
    return {id:'bus-'+target,target,price:target?900:450,issue,end}
  })
}
export function transitAppeal(target:number|undefined,origin:number,destination:number){
  if(target===undefined)return 0
  if(!target)return !origin&&!destination?1.4:0
  return (!origin&&destination===target||!destination&&origin===target)?1.8:0
}
