import { isFundraiser,fundraisers,parkBooking,runFundraiser } from './fundraisers.mts'
import { streetOrder,streetExposure } from './streets.mts'
import { incident,eventRules,eventLabor,responseMenu,responses,responseOrder,rivalResponse } from './events.mts'
import { commerceRules,firms,isFirm,landStatus,southLand,workshopJobs } from './commerce.mts'
import { seasonProgress,seasonRules,finalMonth } from './season.mts'
import { affordabilityRules,nextStrain,stressed,reliefQuote } from './affordability.mts'
import { householdRules,referencePay,essentialCost,planHousehold,providerAccount,providerJobs,livingStandards } from './household-budget.mts'
import { homeValues } from './home-values.mts'
import { economic,conditions,shopAccount,shopCosts,shopStatement,householdStatements,indexed,householdBudget,outsideOffer } from './economy.mts'
import type { EconomicReport } from './economy.mts'
import { living } from './founding.mts'
import { interests,walks,rankMoves } from './preferences.mts'
import { packages,incentive,bidStrength,subsidy,rebateActive } from './offers.mts'
import type { Incentive } from './offers.mts'
import type { Barrier } from './founding.mts'
import { employment,publicPremium,shoppingBudget } from './employment.mts'
import { roadOpening, building } from '../test/neighborhood.mts'
import { scaleLayout } from '../core/scale.mts'
import { openRound,apply,nextOpening } from '../core/round.mts'
import type { Opening } from '../core/round.mts'
import { treasuryReport } from '../core/report.mts'
import { regionalRoutes } from '../core/region.mts'
import { temporaryRoute } from '../core/challenge.mts'
import { develop,neighbors } from '../core/neighborhood.mts'
import type { Project } from '../core/neighborhood.mts'
import { house } from '../core/housing.mts'
import type { Move } from '../core/housing.mts'
import type { Purchase,Shift } from '../core/households.mts'
import type { Transfer } from '../core/ledger.mts'
import { activityView } from '../core/activity.mts'
import { setStart,orderKey,placedOrder,houseType,houseTypes,positionProject,approachCells } from './placement.mts'
import { originalPark,localStart,townStart,revised,anyLocalStart,localRules,parkStart,parkGame,preparePark,settleApplicants,actionLimit,bidMonth,lastChallenge,gate } from './founding.mts'
import { townEvents } from './log.mts'
import type { TownEvent } from './log.mts'
import { validateTuning,tuneProject } from './settings.mts'
import type { Tuning } from './settings.mts'
import { workPlan } from './construction.mts'
import { measuresHeld,measuresRequired,closesRequired } from '../core/takeover.mts'
import type { Order,Work } from './construction.mts'

export const names=['Elm Heights','Millbrook','Northgate','Fairview']
const ids=['A','B','C','D']
// The month-4 review uses the same scoring reserve as the final month under revised rules.
export const checkpoint=4
// A service center cannot open before month 4, so revised rules move the heat wave to month 5.
export const heatMonth=(g:Game)=>revised(g.opening)?5:3
// Revised challenge fee, sized to month-4 cash on a town that also built homes.
export const challengeFee=(g:Game)=>revised(g.opening)?2400:6000
const layout=scaleLayout()

function hash(value:unknown){
  const s=JSON.stringify(value)
  let h=2166136261
  for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)
  return (h>>>0).toString(16)
}
const dollars=(cents:number)=>'$'+(cents/100).toLocaleString('en-US',{minimumFractionDigits:cents%100?2:0})
function roll(seed:number,...keys:unknown[]){
  let n=parseInt(hash([seed,...keys]),16)
  n=Math.imul(n^(n>>>16),0x45d9f3b)
  return (n>>>0)/4294967296
}
type Trip={id:string;from:string;to:string}
type TownState={policy?:import('./events.mts').Policy;firm?:{id:import('./commerce.mts').Firm;opens:number};benefits?:{account:string;amount:number}[];deal?:Incentive;music?:boolean;museum?:boolean;office?:boolean;gone?:number[];took?:number[];pressed?:number;pressing?:number;expanded?:boolean;cut?:boolean;debt?:number;jobless?:number;strain?:number;lease?:number;work:Work[];tenant:string;tax:number;guarantee:boolean;trips:Trip[]}
export type Game={trained?:string[];strain?:Record<string,number>;lastEarnings?:Record<string,number>;payments?:Record<string,number>;commuters?:string[];workers?:string[];publicPay?:number;tuning?:Tuning;legacyCapacity?:boolean;opening:Opening;towns:TownState[];history:Summary[];finished:boolean;shortfall?:number;lastMove:Record<string,number>}
export type Pressure={origin:string;rival:string;people:number|null;spending:number|null;held:number;closes:number}
type Summary={fundraiser?:Omit<ReturnType<typeof runFundraiser>,'attendees'>;landArea?:number;economy?:EconomicReport;motives?:Record<string,string>;pressure?:Pressure[];supportReserve:number;support:number;blocked:Barrier[];openingResidents:number;arrivals:{building:string;size:number}[];departures:number
  developed:number;added:number;completed:string[];jobs?:ReturnType<typeof employment>['summary'];services:number;maintenance:{id:string;cost:number}[];events:TownEvent[];month:number;residents:number;cash:number;net:number;property:number;tax:number;sales:number;operations:number;projects:number;other:number;news:string[];visits:number;orders:string[];delivered:number}
export function startGame(seed:number,start=0,tuning?:Tuning,employmentEnabled=false):Game{
  const opening=roadOpening()
  const park=anyLocalStart(start)||start===parkStart||start===originalPark
  if(!park)setStart(opening.seats[0].neighborhood!,start)
  opening.seed=seed
  opening.rules='six-month-playtest-1'
  Object.assign(opening.balances,{buyer:5000000,employers:50000000,shops:0})
  for(const s of opening.seats)opening.balances[s.account]=900000
  for(const h of opening.households!){
    opening.balances[h.account]=150000
    h.size=Number(h.id.slice(-1))<2?3:4
  }
  if(park)preparePark(opening,start)
  // Established computer towns pay higher fixed costs. Prefund four extra months.
  if(seasonRules(opening))for(const seat of opening.seats.slice(1))opening.balances[seat.account]+=600000
  const g:Game={opening,towns:ids.map(()=>({work:[],tenant:'',tax:9,guarantee:false,trips:[]})),history:[],finished:false,lastMove:{}}
  if(park&&(employmentEnabled||anyLocalStart(start))){
    g.publicPay=50
    // Working capital bridges the ledger cutoff. Receipts reimburse these accounts
    // at close. Each month's jobs are capped by funded contracts, upkeep or sales.
    Object.assign(opening.balances,{contractor:240000,maintenance:64000,shops:localRules(opening)?600000:144000})
  }
  if(commerceRules(opening))opening.balances.industry=1500000
  if(eventRules(opening)){
    // Six more closes need enough opening funds to honor outstanding fixed bills.
    for(const seat of opening.seats.slice(1))opening.balances[seat.account]+=1000000
    for(const key of Object.keys(opening.balances))if(/^(owner-|applicant-)/.test(key))opening.balances[key]=300000
    for(const h of opening.households!)opening.balances[h.account]=300000
    opening.balances.industry=2400000
  }
  if(affordabilityRules(opening))g.strain={}
  if(economic(opening)){
    // Split the existing regional retail capital equally. No town funds a rival's payroll.
    for(const id of ids)opening.balances[shopAccount(id)]=opening.balances.shops/ids.length
    opening.balances.shops=0
    opening.balances.suppliers=0
    opening.balances.housing=0
    if(householdRules(opening)){
      for(const id of ids)opening.balances[providerAccount(id)]=0
        g.lastEarnings={}
    }
    g.payments={}
    for(const seat of opening.seats){
      const locals=opening.households!.filter(h=>h.home.seat===seat.id)
      const listings=homeValues(develop(seat.neighborhood!,[]),locals,false,conditions(1),id=>propertyDue(g,id))
      for(const h of locals)g.payments[h.id]=listings.find(b=>b.building===h.home.building)!.payment
    }
  }
  if(tuning&&park){
    g.tuning=validateTuning(tuning)
    opening.balances['town-A']=g.tuning.town.cash*100
    opening.seats[0].neighborhood!.buildings[0].servicePlaces=g.tuning.town.parkSeats
  }
  setHousingLimits(g)
  return g
}

// Old saves replay each closed month with its original limits. Change only
// available space at the rule boundary, never the size of an existing family.
function housingLimit(g:Game,type:string){
  return (houseType(type)?.capacity??(type==='duplex'?4:5))-(g.legacyCapacity?1:0)
}
export function setHousingLimits(g:Game,legacy=false){
  g.legacyCapacity=legacy
  for(const [i,s] of g.opening.seats.entries()){
    const projects=[...s.neighborhood!.buildings,...s.offers.map(o=>o.project),...g.towns[i].work.map(w=>w.project)]
    for(const b of projects)if(b?.kind==='building'&&b.homes)b.placesPerHome=(!i&&g.tuning?.[houseType(b.type)?.id??b.id]?.capacity)||housingLimit(g,b.type)
  }
}
// A setup choice, validated against the whole draft and locked at the first close.
export function movePark(input:Game,cell:number,orders:string[]){
  if(!parkGame(input)||input.finished||input.opening.turn!==1||input.history.length)
    throw Error('The park location locked at the end of month 1.')
  const g=structuredClone(input),map=g.opening.seats[0].neighborhood!
  const index=map.buildings.findIndex(b=>b.id==='park')
  const park=positionProject(map.buildings[index],cell,0)
  if(park.kind!=='building'||park.lots.some(i=>i===87||approachCells.includes(i)))
    throw Error('Keep the highway connection clear.')
  map.buildings[index]=park
  draft(g,orders)
  return g
}

export function regionalMarket(g:Game){
  const region=g.tuning?.region
  const market=conditions(g.opening.turn,region&&{inflation:region.inflation,unemployment:region.unemployment})
  const event=incident(g.opening)
  if(event?.id==='closure')return {...market,search:.10,separation:Math.max(.3,market.separation)}
  if(event?.id==='boom')return {...market,search:.75}
  return market
}
function localMarket(g:Game,i:number,turnover:number,families:{id:string;size:number}[],preview=false,packing=false){
  const o=g.opening
  if(!economic(o))return
  const market=regionalMarket(g),account=shopAccount(ids[i])
  const reaction=eventLabor(g,i,preview)
  const outside=new Set<string>()
  for(const h of families)for(const key of [h.id+'/1',h.id+'/2']){
    const employed=g.commuters?.includes(key)??false
    // Forecast only known workers. A new offer is revealed at settlement.
    if(preview?employed:outsideOffer(reaction.match?{...market,search:.97}:market,employed,roll(o.seed,o.turn,key,'outside')))outside.add(key)
  }
  const provider=providerAccount(ids[i])
  const demand=householdRules(o)?families.reduce((n,h)=>n+essentialCost(g.tuning?.household.income,market,h.size),0):0
  const lease=g.towns[i].firm
  const firm=lease&&lease.opens<=o.turn?{id:lease.id,seed:o.seed}:undefined
  return {account,outside,firm,...reaction,...(householdRules(o)?{packing,crewPay:seasonRules(o)&&o.turn>=7?225:150,provider:{account:provider,jobs:providerJobs(demand,o.balances[provider])}}:{}),shopJobs:shopCosts(o.balances[account],turnover,market).jobs}
}
function serviceCost(g:Game){
  return economic(g.opening)?indexed(servicesPerPerson,regionalMarket(g)):servicesPerPerson
}

export function options(g:Game,i=0,orders:string[]=[]):Order[]{
  const seat=g.opening.seats[i],map=seat.neighborhood!,t=g.towns[i],m=g.opening.turn
  const months=finalMonth(g)
  const fresh=i===0&&parkGame(g),bid=bidMonth(g),rev=revised(g.opening)
  const offered:Order[]=[]
  function add(id:string,name:string,detail:string,cost:number,duration:number,project?:Project){
    const original=seat.offers.find(o=>o.id===id)
    if(t.work.some(w=>w.id===id))return
    const row=fresh?g.tuning?.[houseType(id)?.id??(id.startsWith('ramp-')?'ramp':id)]:undefined
    const site=project??original?.project
    const built=row?tuneProject(site,row):site
    if(row&&built?.kind==='building'){
      detail=(built.homes?built.homes+' units · '+built.placesPerHome+' per home':built.servicePlaces?
        'Serves '+built.servicePlaces+' residents':'One tenant occupies the entire site')+' · $'+row.upkeep+'/mo'
    }
    const basePrice=(row?.price??cost)*100
    const price=economic(g.opening)&&built?indexed(basePrice,regionalMarket(g)):basePrice
    offered.push({id,actions:1,recipient:'contractor',liability:0,...original,price,
      months:duration,name,detail,project:built})
  }
  const has=(id:string)=>map.buildings.some(b=>b.id===id)||t.work.some(w=>w.id===id)
  const market=marketStatus(g,i)
  if(!i&&eventRules(g.opening)&&parkBooking(g).available){
    for(const [id,f] of Object.entries(fundraisers))add(id,f.name,f.detail,f.cost/100,1)
  }
  for(const id of responseMenu(g,i)){
    const r=responses[id]
    add(id,r.name,r.detail+' Choose one response or keep your cash.',r.price,1)
  }
  if(living(g.opening)&&!i){
    if(commerceRules(g.opening)){
      if(m>=3&&m<=months-2&&!has('workshop'))
        add('workshop','Vacant workshop','Space for one employer. Lease in Business during the final build month if connected.',750,2,
          building('workshop',10,{lots:[9,10,11,21,22,23],upkeep:3500}))
      const completed=develop(map,t.work.filter(w=>w.due===m).map(w=>w.project))
      if(!t.firm&&m<months&&completed.sites.some(s=>s.id==='workshop'&&s.connected)){
        for(const [id,f] of Object.entries(firms))if(isFirm(id)){
          add(id,'Lease to '+f.name,'Opening grant. From M'+(m+1)+', up to '+workshopJobs(completed.map,id)+' jobs at $'+f.pay+' per month. '+f.detail+' One tenant through M'+months+'.',f.fee,1)
          offered.at(-1)!.recipient='industry'
        }
      }
      if(landStatus(g).ready)add('annex','Buy south strip','Add '+southLand(g.opening).available+' buildable cells in rows 13–14 next month. Public lanes stay reserved. Extend streets for access.',400,1)
    }
    if(affordabilityRules(g.opening)){
      const relief=propertyRelief(g)
      if(relief.count)add('relief','Property tax relief','Halve this month’s property tax for '+relief.count+' struggling '+(relief.count===1?'household':'households')+'. The town collects '+dollars(relief.total)+' less. Normal rates return next month.',0,1)
    }
    if(t.guarantee&&t.tenant==='Grocer'&&m>bid&&m<=bid+3)
      add('packing','Hire a shipment crew','This month only. Metro pays up to six local workers $150 each out of the $900 shipment. Your treasury receives only the remainder plus normal wage tax. Skip to keep the full shipment payment.',0,1)
    if(seasonRules(g.opening)&&m>=7&&market.connected&&t.tenant)
      add('dispatch','Take a regional order','Pay $125 for freight this month. Metro hires up to six residents at $225 each through your shop. Unfilled shifts earn nothing. Only wage taxes go to the town.',125,1)
    if(market.available&&m===bid)for(const [id,pkg] of Object.entries(packages)){
      add(id,pkg.name,pkg.detail+' Choose one grocer offer. A losing bid pays nothing.',0,1)
      offered.at(-1)!.liability=pkg.hold
    }
    const ready=(id:string)=>develop(map,[]).sites.some(s=>s.id===id&&s.connected)
    if(m>=3&&ready('park')&&market.connected&&!t.music)add('music','Evening concerts','Live music in the park through month '+months+'. Visitors may come, but noise can drive neighbors away.',350,1)
    if(ready('services')&&!t.museum)add('museum','Museum exhibits','Host exhibitions at the service center through month '+months+'. Free visits do not guarantee spending.',400,1)
    if(ready('services')&&!t.office&&m<months)add('office','Fund an office contract','Prepay two $200 professional jobs at the service center each month from next month through month '+months+'. Only qualified workers can fill them.',400*(months-m),1)
  }
  if(market.available&&m===bid)add('guarantee',living(g.opening)?'Supply guarantee':'Bid for the grocer','Opens in month '+(bid+1)+' if chosen. Hold $1,650 for three deliveries. Lose the bid and still pay penalties.'+(rev?' The grocer picks the town that offers most: a supply guarantee, a low wage tax and residents in work. Only an exact tie is drawn.':''),600,1)
  if(market.available&&m>bid&&(!localRules(g.opening)||m<months))add('coop','Lease to a co-op',localRules(g.opening)?'Opens next month. Customer spending supports up to ten jobs.':'A smaller local shop. Up to four jobs when it opens.',900,2)
  if(fresh){
    // Offer each queued site for editing plus the next free ID for a repeat build.
    for(const t of houseTypes){
      const lots=Array.from({length:t.width*t.depth},(_,j)=>63-t.width+j%t.width+12*Math.floor(j/t.width))
      const ids=orders.map(orderKey).filter(id=>houseType(id)===t)
      let next=t.id
      for(let n=2;has(next)||ids.includes(next);n++)next=t.id+n
      for(const id of [...new Set([...ids,next])]){
        if(has(id)||!new RegExp('^'+t.id+'([2-9]|1[0-6])?$').test(id))continue
        add(id,t.name,(rev?'Houses one family of '+t.household:'Up to '+t.capacity+' people')+' · $'+t.upkeep+' monthly upkeep',t.price,1,
          building(id,lots[lots.length-1],{lots,type:t.id,homes:1,placesPerHome:housingLimit(g,t.id),upkeep:t.upkeep*100}))
      }
    }
  }
  if(!has('infill')){
    add('infill','Three-home block',rev?'Three homes for three local families, 9 or 10 people in all. $85 monthly upkeep.':'One of each style. Up to five people each. $85 monthly upkeep.',1300,fresh?1:2,
      building('infill',layout.infill.entrance,{lots:layout.infill.lots,type:'homes',homes:3,placesPerHome:housingLimit(g,'homes'),upkeep:8500}))
  }
  if(fresh){
    for(const id of ['market','services']){
      if(has(id))continue
      const site=layout.buildings.find(b=>b.id===id)!
      const shop=id==='market'
      add(id,shop?'Vacant Business Space':'Build a service center',shop?'One tenant occupies the entire site.':'Adds room to serve 33 more residents. $75 monthly upkeep.',shop?900:800,shop?1:2,
        building(id,site.entrance,{lots:site.lots,servicePlaces:shop?0:33,upkeep:shop?0:7500}))
    }
  }
  if(!has('duplex'))add('duplex','Build four duplexes','8 units · 4 people per unit. $200 monthly upkeep.',1800,3)
  add('street',eventRules(g.opening)&&!i?'Street project':'Extend street','Tap or drag across cells. Plan multiple streets in one action.',fresh?150:700,1)
  if(!has('park'))add('park','Create a park','Attract families and outings. $170 monthly upkeep.',1900,2,
    building('park',layout.park.entrance,{lots:layout.park.lots,upkeep:17000}))
  if(!map.roads!.some(r=>r.from===layout.connector.from))add('connect','Build access road','Uses four cells. A separate ramp opens travel.',700,1)
  if(!map.ramp&&!t.work.some(w=>w.project.kind==='ramp')){
    for(const side of ['west','east'])add('ramp-'+side,'Open '+side+' ramp','Two public cells, one in and one out. Requires the access road.',650,2)
  }
  if(m===heatMonth(g)&&(!fresh||develop(map,[]).sites.some(s=>s.id==='services'&&s.connected)))add('cool','Open cooling center','Heat wave only. Pay even if no one visits.',1200,1)
  // Revised rules: one expansion lifts the service ceiling, so a town can grow past 45 residents.
  if(rev&&fresh&&!t.expanded&&develop(map,[]).sites.some(s=>s.id==='services'&&s.connected))
    add('expand','Expand the service center','Serves 33 more residents from next month. Adds $50 monthly upkeep.',600,1)
  // Revised rules: a building that never got street access and has no residents can be cleared.
  if(rev&&fresh){
    const view=develop(map,[]),lived=new Set(g.opening.households!.filter(h=>h.home.seat==='A').map(h=>h.home.building))
    for(const b of map.buildings)if(b.id!=='park'&&!lived.has(b.id)&&!view.sites.some(s=>s.id===b.id&&s.connected))
      add('clear-'+b.id,'Clear the unconnected '+(houseType(b.id)?.name.toLowerCase()??({infill:'home block',market:'business space',services:'service center',duplex:'duplexes'} as Record<string,string>)[b.id]??b.id),'Removes the building and its upkeep from next month. The land is free again. No refund.',100,1)
  }
  const rampOpen=!!map.ramp||t.work.some(w=>w.project.kind==='ramp'&&w.due<=m)
  if(i===0&&m<=lastChallenge(g)&&!g.opening.challenges?.length&&!g.history.some(h=>h.orders.includes('challenge-C'))&&(!rev||rampOpen))
    add('challenge-C','Challenge Northgate','Fund three months of access. Requires an open ramp.'+(rev?' Their families need a vacant home and spare service places here, so the park alone is not enough.':'')+' A tie loses the fee.',challengeFee(g),1)
  if(fresh&&m<=2)return offered.filter(o=>o.id==='street'||houseType(o.id)||o.id==='infill'||(m===2&&o.id==='market'))
  if(!rev||i)return offered
  // Revised menu: drop work that cannot finish, or a ramp that would open with no month left to use it.
  // Name the unmet requirement on anything that still needs another order first.
  const road=orders.includes('connect')||map.roads!.some(r=>r.from===layout.connector.from)||t.work.some(w=>w.id==='connect')
  return offered.filter(o=>m+o.months-1<=months&&!(o.id.startsWith('ramp-')&&m+o.months-1>=months)&&!(o.id==='connect'&&m>=months-1&&!map.ramp))
    .map(o=>o.id.startsWith('ramp-')&&!road?{...o,needs:'Plan the access road in the same month.'}:
      o.id==='connect'&&!develop(map,[]).access.includes(87)?{...o,needs:'Extend a connected street to D8 first.'}:o)
}
// Budget employment services for one month at a time, using the last two
// closes so players see the full charge before planning.
export function jobSupport(g:Game,i=0){
  const t=g.towns[i]
  return localRules(g.opening)&&(t.strain??0)>=2?(t.jobless??0)*supportRate(g):0
}
// Only the new portion of the next support bill counts against the final
// surplus. It is a scoring reserve, never a second payment or cash deduction.
export function supportReserve(g:Game,jobs?:Summary['jobs']|null){
  const scored=g.opening.turn===finalMonth(g)||revised(g.opening)&&g.opening.turn===checkpoint
  if(!localRules(g.opening)||!scored||!g.towns[0].strain||
    !jobs||jobs.unemployed*2<=jobs.workers)return 0
  return Math.max(0,jobs.unemployed*supportRate(g)-jobSupport(g))
}
// Revised rules give the town a small line of credit at the bank. It covers a gap
// between cash and this month's bills for a 10% fee. The town fails only when the
// gap is larger than the credit it has left. What is owed counts against the reserve goal.
export const creditLimit=150000
export function bridge(g:Game){
  return revised(g.opening)?Math.max(0,Math.floor((creditLimit-(g.towns[0].debt??0))/1.1)):0
}
export function goalNet(row:{net:number;supportReserve:number}){
  return row.net-row.supportReserve
}
// Project prior participation onto today's customers. No destination rolls,
// future move-ins or rival orders are read. Preserve only observed visitor trade.
export function expectedTrade(g:Game,d:ReturnType<typeof develop>,credits:Record<string,number>={},rate=g.towns[0].tax){
  const t=g.towns[0],o=g.opening,last=g.history.at(-1)
  const empty={purchases:0,turnover:0}
  if(!localRules(o)||!(t.tenant||t.lease===o.turn)||!d.sites.some(s=>s.id==='market'&&s.connected))return empty
  const here=o.households!.filter(h=>h.home.seat==='A')
  const prior=here.length-(last?.arrivals.length??0)+(last?.departures??0)
  const visits=last?.visits??0
  const customers=last?.jobs?.purchases??0
  const share=prior&&customers?Math.min(1,Math.max(0,(customers-visits)/prior)):0.75
  const local=here.reduce((sum,h)=>sum+shopping(g,h,rate,o.turn,credits[h.id]),0)
  const visitors=d.regionalAccess&&customers?(last?.jobs?.turnover??0)*visits/customers:0
  const turnover=100*Math.round((local*share+visitors)/100)
  return {purchases:turnover?Math.max(1,Math.round(here.length*share)+(d.regionalAccess?visits:0)):0,turnover}
}
const propertyPerHome=9000,servicesPerPerson=900,wagePerPoint=400
// Revised property tax follows the size of the home. Duplex units pay a smaller share.
const propertyRates:Record<string,number>={cottage:6000,twostory:9000,threestory:12000,duplex:3000}
export function propertyDue(g:Game,building:string){
  if(!revised(g.opening))return building==='duplex'?0:propertyPerHome
  return propertyRates[houseType(building)?.id??building]??propertyPerHome
}
// Revised rules: a higher wage tax leaves households less to spend in shops.
export const spendingShare=(g:Game,tax:number)=>revised(g.opening)?({6:120,9:100,12:75} as Record<number,number>)[tax]??100:100
type Buyer={id:string;account:string;size:number;home:{building:string}}
export function propertyRelief(g:Game){
  return reliefQuote(g.opening.households!,g.strain??{},id=>propertyDue(g,id))
}
function plannedRelief(g:Game,chosen:Order[]){
  return chosen.some(q=>q.id==='relief')?propertyRelief(g):{total:0,count:0,credits:{} as Record<string,number>}
}
function expensesFor(g:Game,h:Buyer,tax:number,credit=0){
  return planHousehold(g.tuning?.household.income??referencePay,regionalMarket(g),h.size,g.opening.balances[h.account],
    propertyDue(g,h.home.building)+g.payments![h.id],finalMonth(g)-g.opening.turn+1,g.lastEarnings?.[h.id]??0,spendingShare(g,tax),credit,stressed(g.strain?.[h.id]))
}
function shopping(g:Game,h:Buyer,tax:number,month:number,credit=0){
  if(householdRules(g.opening))return expensesFor(g,h,tax,credit).order
  const due=propertyDue(g,h.home.building)
  if(economic(g.opening))return householdBudget(g.opening.balances[h.account],h.size,(finalMonth(g)-month+1)*(due+g.payments![h.id]),spendingShare(g,tax),regionalMarket(g))
  const budget=shoppingBudget(g.opening.balances[h.account],h.size,(finalMonth(g)-month+1)*due/propertyPerHome)
  return 100*Math.round(budget*spendingShare(g,tax)/10000)
}
// Revised job support costs more per worker without a job, so empty streets of homes do not pay.
const supportRate=(g:Game)=>revised(g.opening)?2500:1000
// Revised final goal: keep a cash reserve as well as a surplus.
export const cashGoal=(g:Game)=>revised(g.opening)?100000:0
// Cash that counts toward the reserve goal: the balance less any bank advance still owed.
export const reserveCash=(g:Game)=>g.opening.balances['town-A']-(g.towns[0].debt??0)
// Revised grocer payment per delivered unit.
const exportPrice=(g:Game)=>revised(g.opening)?9000:16000
function localJobs(families:number,park:boolean,extra=0){
  return Math.min(families*2,5+(park?2:0)+extra)
}

// Compare completed layouts with the same residents, taxes and prior commitments.
// Use local applicants only. No assumed shopping, visitor jobs or rival moves.
export function buildImpact(g:Game,plan:ReturnType<typeof draft>,tax:number){
  const opening=g.opening,map=opening.seats[0].neighborhood!,current=opening.households!
  const orders=plan.chosen.filter(o=>o.project)
  function monthly(d:typeof plan.reserved){
    const arrivals=parkGame(g)?settleApplicants(opening,current,d,[],!!(g.towns[0].tenant||g.towns[0].lease&&g.towns[0].lease<=finalMonth(g)||plan.co&&opening.turn<finalMonth(g))):[]
    const families=current.filter(h=>h.home.seat==='A').concat(arrivals)
    const jobs=localJobs(families.length,d.sites.some(s=>s.id==='park'&&s.connected))
    const trade=expectedTrade(g,d,plannedRelief(g,plan.chosen).credits,affordabilityRules(opening)?tax:undefined)
    const labor=g.publicPay?employment(families,d,[],tax,g.publicPay,trade.purchases,!!d.regionalAccess,'town-A',localRules(opening),0,trade.turnover,g.towns[0].office?opening.seed:undefined,localMarket(g,0,trade.turnover,families,true,plan.chosen.some(q=>q.id==='packing'||q.id==='dispatch'))).summary:null
    return {
      property:families.reduce((n,h)=>n+propertyDue(g,h.home.building),0),
      wages:labor?.withheld??jobs*wagePerPoint*tax,sales:trade.turnover*(rebateActive(g.towns[0].deal,opening.turn-bidMonth(g))?4:8)/100,
      services:families.reduce((n,h)=>n+h.size,0)*serviceCost(g)-(labor?.savings??0)+(g.publicPay?publicPremium(d,g.publicPay):0),
      upkeep:d.upkeep
    }
  }
  const full=monthly(plan.reserved)
  function difference(keep:Order[]){
    const projects=[...g.towns[0].work,...keep].map(w=>w.project!)
    const base=monthly(develop(map,projects))
    const property=full.property-base.property,wages=full.wages-base.wages
    const services=full.services-base.services,upkeep=full.upkeep-base.upkeep
    const sales=full.sales-base.sales
    return {property,wages,services,upkeep,...(localRules(opening)?{sales}:{}),net:property+wages+sales-services-upkeep}
  }
  const total=difference([])
  const items=orders.map(o=>{
    // A ramp requires its approach. Both depend on a street reaching the exit.
    const needsStreet=o.id==='street'&&parkGame(g)&&!develop(map,[]).access.includes(87)
    const rest=orders.filter(a=>a!==o&&
      !(o.id==='connect'&&a.project?.kind==='ramp')&&
      !(needsStreet&&(a.id==='connect'||a.project?.kind==='ramp')))
    return {id:o.id,price:o.price,due:opening.turn+o.months-1,...(orders.length===1?total:difference(rest))}
  })
  return {items,total,spend:orders.reduce((sum,o)=>sum+o.price,0)}
}

function monthlyCosts(plan:ReturnType<typeof draft>){
  return {services:plan.base,maintenance:plan.live.map.buildings.filter(b=>b.upkeep)
    .map(b=>({id:b.id,cost:b.upkeep}))}
}

// Only opening households pay taxes. Do not predict shopping or retail jobs.
export function monthlyEstimate(g:Game,plan:ReturnType<typeof draft>,rate:number){
  const locals=g.opening.households!.filter(h=>h.home.seat==='A')
  const relief=plannedRelief(g,plan.chosen)
  const property=locals.reduce((n,h)=>n+propertyDue(g,h.home.building),0)-relief.total
  const jobs=localJobs(locals.length,plan.live.sites.some(s=>s.id==='park'&&s.connected))
  const estimate=g.publicPay?previewJobs(g,plan,rate):null
  const tax=estimate?.withheld??jobs*wagePerPoint*rate
  const discount=estimate?.savings??0
  const sales=estimate?.turnover?estimate.turnover*(rebateActive(g.towns[0].deal,g.opening.turn-bidMonth(g))?4:8)/100:null
  return {estimated:true,relief:relief.total,supportReserve:supportReserve(g,estimate),support:jobSupport(g),month:g.opening.turn,property,tax,sales,operations:plan.bills-discount,
    ...monthlyCosts(plan),jobs:estimate,services:plan.base-discount,net:property+tax+(sales??0)-plan.bills+discount}
}

export function previewJobs(g:Game,plan:ReturnType<typeof draft>,rate:number){
  const locals=g.opening.households!.filter(h=>h.home.seat==='A')
  const last=expectedTrade(g,plan.live,plannedRelief(g,plan.chosen).credits,affordabilityRules(g.opening)?rate:undefined)
  return employment(locals,plan.live,[...plan.finished,...plan.pending],rate,g.publicPay??50,last.purchases,
    !!plan.live.regionalAccess,'town-A',localRules(g.opening),g.opening.turn,last.turnover,g.towns[0].office?g.opening.seed:undefined,localMarket(g,0,last.turnover,locals,true,plan.chosen.some(q=>q.id==='packing'||q.id==='dispatch'))).summary
}

export function draft(g:Game,orders:string[],i=0){
  if(g.finished)throw Error('This rehearsal is complete.')
  const seat=g.opening.seats[i],town=g.towns[i],m=g.opening.turn,map=seat.neighborhood!
  if(orders.length>actionLimit(g,i))throw Error('All actions are planned.')
  const opts=options(g,i,orders)
  const chosen=orders.map(id=>{
    const key=orderKey(id),o=opts.find(a=>a.id===key)
    if(!o||orders.filter(a=>orderKey(a)===key).length>1)throw Error('Order unavailable.')
    if(m+o.months-1>finalMonth(g))throw Error('Would finish after month '+finalMonth(g)+'.')
    if(!i&&eventRules(g.opening)&&id.includes('~'))return streetOrder(o,id,map,finalMonth(g)-m+1)
    return placedOrder(o,id,map.height)
  })
  for(const o of chosen)if(o.project?.kind==='streetPlan'&&o.project.cells.some(c=>map.reserved?.includes(c)))throw Error('Public highway land is reserved.')
  if(chosen.filter(o=>isFundraiser(o.id)).length>1)throw Error('One park fundraiser per calendar year.')
  if(chosen.filter(o=>responseOrder(o.id)).length>1)throw Error('Choose one regional response.')
  if(chosen.filter(o=>isFirm(o.id)).length>1)throw Error('Choose one workshop tenant.')
  if(chosen.filter(o=>incentive(o.id)||o.id==='guarantee').length>1)throw Error('Choose one grocer offer.')
  if(chosen.filter(o=>o.project?.kind==='ramp').length>1)throw Error('Choose one ramp.')
  if(orders.some(id=>id.startsWith('ramp-'))&&!orders.includes('connect')&&!map.roads!.some(r=>r.from===layout.connector.from))throw Error('Plan the access road first.')
  const lots=new Set<number>()
  for(const o of chosen)if(o.project?.kind==='building')for(const cell of o.project.lots){
    if(map.reserved?.includes(cell))throw Error('Public highway land is reserved.')
    if(lots.has(cell))throw Error('These sites overlap.')
    lots.add(cell)
  }
  if(!i&&parkGame(g)){
    for(const {project} of chosen){
      if(project?.kind==='building'&&project.lots.some(c=>c===87||!map.streetFrontage&&c===gate))throw Error('Leave D8 open for highway access.')
    }
    if(!map.streetFrontage&&!map.roads?.length&&chosen.some(a=>a.id==='street')){
      const road=chosen.find(a=>a.id==='street')!.project!
      if(!(road.kind==='streetPlan'?road.cells.includes(gate):road.kind==='road'&&road.from===gate))throw Error('Include D7 at the park gate.')
    }
  }
  const co=chosen.find(o=>o.id==='coop')
  const work=workPlan(map,m,town.work,chosen)
  if(!i&&parkGame(g)&&orders.includes('connect')&&!work.live.approachReady)throw Error('Extend a connected street to D8 first.')
  if(orders.includes('challenge-C')&&!work.live.regionalAccess)throw Error('Open a ramp first.')
  const installment=work.finished.filter(w=>w.started<m).reduce((n,w)=>n+(w.installment??0),0)
  const cost=chosen.reduce((n,o)=>n+o.price,installment),reserve=chosen.reduce((n,o)=>n+o.liability,0)
  const held=g.opening.holds?.filter(h=>h.account===seat.account).reduce((n,h)=>n+h.amount,0)??0
  const people=g.opening.households!.filter(h=>h.home.seat===seat.id).reduce((n,h)=>n+h.size,0)
  // Base services include automatic utilities. Building upkeep is charged separately.
  const base=(!i&&parkGame(g)?5000:80500)+people*serviceCost(g)+jobSupport(g,i)+
    (g.publicPay?publicPremium(work.live,i?50:g.publicPay):0)
  const bills=base+work.live.upkeep
  const free=g.opening.balances[seat.account]-cost-reserve-held-bills
  if(free<0&&chosen.length)throw Error('Keep enough cash for bills and guarantees. Short by $'+(-free/100).toFixed(2)+'.')
  return {...work,chosen,cost,reserve,held,base,bills,free,co,installment}
}

function rival(g:Game,i:number){
  const m=g.opening.turn
  const preferences=i===1?[
    ['guarantee','connect','ramp-east'],['coop','infill'],['street','cool'],['park']
  ]:i===2?[['infill'],['coop'],['cool'],['street','park']]:
    [['connect','ramp-west','infill'],['coop','street'],['park']]
  if(parkGame(g)&&i===1){
    preferences[2].push('guarantee')
    preferences[3].push('coop')
  }
  const orders:string[]=[]
  const response=rivalResponse(g,i)
  for(const id of response?[response]:preferences[m-1]??[]){
    try{draft(g,[...orders,id],i);orders.push(id)}catch{ /* skip unavailable or unaffordable projects */ }
  }
  return orders
}

export function closeMonth(input:Game,orders:string[],tax:number):Game{
  if(input.finished||![6,9,12].includes(tax))throw Error('Invalid month or tax')
  const months=finalMonth(input)
  const g=structuredClone(input),o=g.opening,m=o.turn,people=o.households!
  if(parkGame(g)&&m<=2&&tax!==9)throw Error('Wage tax opens in month 3.')
  const bid=bidMonth(g)
  const plans=ids.map((_,i)=>draft(g,i?rival(g,i):orders,i))
  if(g.publicPay&&plans[0].free+bridge(g)<0)throw Error('Lower public pay in Jobs to cover this month’s bills.')
  const news:string[]=[]
  const month=structuredClone(o)
  // Revised rules: the bank advances a gap within the town's credit limit, for a 10% fee.
  // The town repays from spare cash at the start of a later month. Nothing here is a choice to hide:
  // the advance and the amount owed are reported the month they happen.
  if(revised(o)){
    const town=g.towns[0],spare=plans[0].free
    if(spare<0){
      town.debt=(town.debt??0)+Math.round(-spare*1.1)
      month.balances['town-A']-=spare
      news.push('The bank advanced '+dollars(-spare)+' to cover this month’s bills. The town now owes '+dollars(town.debt)+'.')
    }else if(town.debt){
      const paid=Math.min(town.debt,spare)
      town.debt-=paid
      month.balances['town-A']-=paid
      if(paid)news.push('Repaid '+dollars(paid)+' of the bank advance.'+(town.debt?' '+dollars(town.debt)+' is still owed.':' The advance is cleared.'))
    }
  }

  const event=incident(o)
  if(event&&event.start===m){
    const bids:number[]=[]
    for(const [i,p] of plans.entries()){
      const choice=p.chosen.find(q=>responseOrder(q.id))?.id
      const t=g.towns[i]
      t.policy={choice:choice&&responseOrder(choice)?choice:undefined,until:event.end}
      if(choice==='retrain')g.trained=[...(g.trained??[]),...people.filter(h=>h.home.seat===ids[i]).map(h=>h.id)]
      if(choice==='recruit')bids.push(i)
    }
    const score=(i:number)=>Math.min(4,g.towns[i].jobless??0)+(g.towns[i].tenant?2:0)+
      (9-(i?g.towns[i].cut?6:[9,9,6,9][i]:tax))/3+roll(o.seed,m,'contract',i)*3
    if(bids.length){
      const winner=bids.sort((a,b)=>score(b)-score(a)||a-b)[0]
      g.towns[winner].policy!.contract=true
    }
    news.push('Region · '+event.title+' through M'+event.end+'. '+g.towns.map((t,i)=>{
      const p=t.policy!
      return names[i]+' · '+(p.choice?responses[p.choice].name:'held funds')+(p.contract?' (won)':'')
    }).join('. ')+'.')
  }
  const workIds:string[][]=[]
  for(const [i,s] of month.seats.entries()){
    const p=plans[i],t=g.towns[i]
    t.tax=i?(revised(o)&&t.cut?6:[9,9,6,9][i]):tax
    for(const q of p.chosen)if(q.id==='music'||q.id==='museum'||q.id==='office')t[q.id]=true
    for(const q of p.chosen)if(isFirm(q.id)){
      t.firm={id:q.id,opens:m+1}
      news.push('Workshop · '+firms[q.id].name+' signed. Hiring starts in M'+(m+1)+'.')
    }
    if(p.co)t.lease=m+1
    if(t.lease===m){t.tenant='Co-op';delete t.lease}
    if(p.chosen.some(q=>q.id==='guarantee'))t.guarantee=true
    t.work=p.pending
    t.trips=[]
    // Completed projects have already been funded. Submit those alongside
    // paid starts, counting only the starts against this month's actions.
    const completion=p.finished.filter(w=>w.started<m).map(w=>({
      id:'finish-'+w.id,actions:1,price:w.installment??0,liability:0,recipient:'contractor',project:w.project
    }))
    s.actions+=completion.length
    s.offers=[...p.chosen.map(q=>({...q,project:q.phases?p.finished.find(w=>w.id===q.id)!.project:q.months===1?q.project:undefined})),...completion]
    workIds.push(s.offers.map(q=>q.id))
    if(i===0){
      for(const w of p.pending)if(!w.phase)news.push(w.id+' is being built. Due month '+w.due+'.')
      for(const w of p.finished)if(!w.phase)news.push(w.id+' finished this month.')
      for(const site of p.live.sites.filter(a=>!a.connected))news.push(site.id+' is idle. Run a connected street along any side.')
      if(t.lease)news.push('Co-op lease signed. Trading starts next month.')
    }
  }
  let state=openRound(month,hash)
  for(const [i,seat] of ids.entries()){
    state=apply(state,{kind:'save',seat,revision:0,orders:workIds[i]},hash)
    state=apply(state,{kind:'lock',seat,revision:1,hash:state.plans[i].hash},hash)
  }
  state=apply(state,{kind:'cutoff'},hash)
  const projects=plans.map(p=>p.live)
  const challenge=plans[0].chosen.find(q=>q.challenge)?.challenge??o.challenges?.[0]
  const travel=challenge?temporaryRoute(o.region!,state.plans,challenge):state.plans
  const route=regionalRoutes(o.region!,travel)
  const has=(i:number,id:string)=>projects[i].sites.some(s=>s.id===id&&s.connected)
  const cooled=(i:number)=>plans[i].chosen.some(q=>q.id==='cool')
  const transfers:Transfer[]=[],shifts:Shift[]=[],purchases:Purchase[]=[],moves:Move[]=[]
  const due:{id:string;amount:number;recipient:string;charge:number}[]=[]
  const locals=ids.map(id=>people.filter(h=>h.home.seat===id))
  let property=0,visits=0,delivered=0
  const jobsAvailable=ids.map(()=>0),officeOpen=ids.map(()=>false)
  const sales=[0,0,0,0],turnover=[0,0,0,0]
  const treasury=(i:number)=>o.seats[i].account
  const active=(i:number)=>!!g.towns[i].tenant && has(i,'market')
  const trip=(i:number,from:string,to:string)=>g.towns[i].trips.push({id:'trip'+g.towns[i].trips.length,from,to})
  const regional=economic(o)?regionalMarket(g):undefined
  const seller=(i:number)=>regional?shopAccount(ids[i]):'shops'
  const commuters:string[]=[]
  let visitingSales=0,aid=0,shortStock=0
  const expenses:Record<string,{bills:number;unmet:number}>={}
  // Last month's residence determines the payer, even after an intervening move.
  const benefits=new Map<string,number>()
  if(householdRules(o))for(const [i,t] of input.towns.entries()){
    const claims=t.benefits??[]
    if(claims.reduce((n,c)=>n+c.amount,0)!==jobSupport(input,i))throw Error('Unfunded job support')
    for(const claim of claims){
      transfers.push({id:'benefit-'+claim.account,from:treasury(i),to:claim.account,amount:claim.amount})
      benefits.set(claim.account,claim.amount)
    }
  }
  const relief=plannedRelief(input,plans[0].chosen)
  if(relief.total)news.push('Property tax relief · '+relief.count+' households kept '+dollars(relief.total)+' this month. Normal rates return next month.')
  const policy=(i:number)=>event?g.towns[i].policy?.choice:undefined
  const delays=ids.map((_,i)=>eventLabor(g,i,false).lost??0)
  let missedDeliveries=0
  const phase=plans[0].finished.find(w=>w.phase)
  const activeStreet=phase?.project.kind==='streetPlan'?phase.project.cells:[]
  const impact=streetExposure(projects[0].map,activeStreet)
  let diverted=0,displacedTax=0
  const fundraiser=orders.find(isFundraiser)
  const guests=new Set<string>()
  let parkResult:Summary['fundraiser']
  if(fundraiser){
    const {attendees,...result}=runFundraiser(g,fundraiser,projects[0],locals,
      ids.map(id=>route(id,'A')),active(0),activeStreet,(...keys)=>roll(o.seed,m,'park-event',...keys))
    parkResult=result
    for(const a of attendees){
      guests.add(a.id)
      if(a.i)trip(a.i,a.home,'outside')
      trip(0,a.i?'outside':a.home,'park')
    }
    if(result.receipts)transfers.push({id:'park-sponsorship',from:'buyer',to:treasury(0),amount:result.receipts})
    const f=fundraisers[fundraiser]
    news.push('Park fundraiser · '+f.name+' · '+(result.rain?'Heavy rain':'Dry weather')+
      (result.publicity?' · Regional press coverage':'')+(result.noisy?' · Nearby roadwork':'')+
      (result.festival?' · Competing festival':'')+' · '+result.count+' guests including '+result.visitors+' visitors. '+
      dollars(result.receipts)+' sponsorship'+(result.bonus?' including '+dollars(result.bonus)+' matching funds':'')+
      ' less '+dollars(f.cost)+' cost. '+(result.profit<0?'Loss ':'Profit ')+dollars(Math.abs(result.profit))+'.')
  }
  const outings={park:0,services:0}
  const choose=(values:number[],id:string)=>values.map((v,i)=>v+roll(o.seed,m,id,i)*4).reduce(
    (best,v,i,a)=>v>a[best]?i:best,0)
  for(const [i,families] of locals.entries()){

    for(const [j,h] of families.entries()){
      const credit=relief.credits[h.id]??0
      const owed=propertyDue(g,h.home.building)-credit
      if(regional)transfers.push({id:'housing-'+h.id,from:h.account,to:'housing',amount:g.payments![h.id]})
      if(owed){
        transfers.push({id:'property'+h.id,from:h.account,to:treasury(i),amount:owed})
        if(!i)property+=owed
      }
      const destinations=ids.map((dest,k)=>route(ids[i],dest)&&active(k)?
        4+(k===i?(event?.id==='festival'?.2:1.6):0)+(policy(k)==='fair'?2.2:policy(k)==='shuttle'?1.6:policy(k)==='pool'?-.7:0)+(g.towns[k].tenant==='Grocer'?1:0)+(has(k,'park')?1:0):-100)
      // A strained household favors a reachable local shop to avoid an extra trip.
      if(stressed(g.strain?.[h.id])&&active(i))destinations[i]+=2
      if(guests.has(h.id)&&active(0))destinations[0]+=1.5
      const usual=choose([...destinations,2.3],h.id+'shop')
      if(impact.shop&&active(0))destinations[0]-=2
      const k=impact.shop?choose([...destinations,2.3],h.id+'shop'):usual
      let price=localRules(o)?shopping(g,h,g.towns[i].tax,m,credit):2500
      // A family unable to fill a basket uses the same outside fallback as a cash-starved store.
      if(k<4&&price&&delays[k]&&roll(o.seed,m,h.id,'delivery',k)<delays[k]*.12){
        if(k===0)missedDeliveries++
        price=0
      }
      if(regional&&k<4&&price&&shopCosts(o.balances[seller(k)],turnover[k]+price,regional).remaining<0){
        if(!k)shortStock++
        price=0
      }
      if(householdRules(o)){
        const budget=expensesFor(g,h,g.towns[i].tax,credit)
        const checkout=k<4?price*108/100:0
        const backupFood=Math.max(0,budget.grocery-checkout)
        const bills=budget.bills+backupFood
        expenses[h.id]={bills,unmet:Math.max(0,budget.need-bills-checkout)}
        if(budget.bills)transfers.push({id:'essentials-'+h.id,from:h.account,to:providerAccount(ids[i]),amount:budget.bills})
        if(backupFood)transfers.push({id:'food-'+h.id,from:h.account,to:'suppliers',amount:backupFood})
      }
      if(usual===0&&k!==0&&price){
        diverted++
        displacedTax+=price*(rebateActive(g.towns[0].deal,m-bid)?4:8)/100
      }
      if(k<4&&price){
        const share=rebateActive(g.towns[k].deal,m-bid)?4:0
        purchases.push({id:h.id,buyer:h.account,seller:seller(k),destination:treasury(k),site:'market',price:price*(100+share)/100,tax:price*(8-share)/100})
        sales[k]++
        turnover[k]+=price
        if(k===0&&i!==0){visits++;visitingSales+=price}
        if(k!==i)trip(i,h.home.building,'outside')
        trip(k,k===i?h.home.building:'outside','market')
      }else trip(i,h.home.building,!i&&parkGame(g)?'park':'hall')
      if(!i&&j===0)news.push('One family '+(k===4||!price?'skipped the local markets.':'shopped in '+names[k]+(k===i?' near home.':' after comparing reachable markets.')))
      if(living(o)){
        const taste=interests(h.id,o.seed).favorite
        const venue=taste==='music'&&g.towns[0].music?'park':taste==='museum'&&g.towns[0].museum?'services':null
        if(venue&&route(ids[i],'A')&&has(0,venue)&&roll(o.seed,m,h.id,'outing')<(i ? .55 : .8)){
          if(i)trip(i,h.home.building,'outside')
          trip(0,i?'outside':h.home.building,venue)
          outings[venue]++
        }
      }
      if(m===heatMonth(g)){
        const cool=choose([...ids.map((id,k)=>route(ids[i],id)&&cooled(k)?(k===i?3:1):-100),3],h.id+'cool')
        if(cool<4)trip(cool,cool===i?h.home.building:'outside','services')
      }
    }
  }
  if(m===heatMonth(g)&&(!parkGame(g)||has(0,'services')))news.push(cooled(0)?(g.towns[0].trips.filter(t=>t.to==='services').length-outings.services)+' families used cooling. Free visits earned no sales tax.':'You kept the cooling budget. No local relief was offered.')
  if(g.towns[0].music)news.push('Evening concerts · '+outings.park+' household visits.')
  if(g.towns[0].museum)news.push('Museum exhibits · '+outings.services+' household visits.')
  let labor:Summary['jobs']
  for(const [i,families] of locals.entries()){
    const t=g.towns[i]
    if(g.publicPay){
      const result=employment(families,projects[i],[...plans[i].finished,...plans[i].pending],
        t.tax,i?50:g.publicPay,active(i)?sales[i]:0,!!travel[i].development?.regionalAccess,treasury(i),localRules(o),m,turnover[i],input.towns[i].office?o.seed:undefined,localMarket(g,i,turnover[i],families,false,plans[i].chosen.some(q=>q.id==='packing'||q.id==='dispatch')))
      commuters.push(...result.commuters)
      if(regional&&active(i)){
        const {rent,supplies}=shopCosts(o.balances[seller(i)],turnover[i],regional)
        transfers.push({id:'rent'+i,from:seller(i),to:'maintenance',amount:rent})
        if(supplies)transfers.push({id:'supplies'+i,from:seller(i),to:'suppliers',amount:supplies})
      }
      shifts.push(...result.shifts)
      const slots=result.summary.slots
      if(!i&&t.firm&&t.firm.opens<=m){
        const slot=slots.find(s=>s.sector===t.firm!.id)
        news.push('Workshop · '+firms[t.firm.id].name+' filled '+(slot?.filled??0)+' of '+(slot?.count??0)+' jobs.')
        for(const shift of result.shifts.filter(s=>s.employer==='industry'))
          trip(i,families.find(h=>h.account===shift.worker)!.home.building,'workshop')
      }
      jobsAvailable[i]=Math.min(1,slots.filter(s=>!s.outside&&s.sector!=='office'&&s.sector!=='construction').reduce((n,s)=>n+s.count,0)/Math.max(1,result.summary.workers))
      officeOpen[i]=!!t.office&&m<months&&(!input.towns[i].office||slots.some(s=>s.sector==='office'&&s.filled<s.count))
      if(t.deal){
        const payment=subsidy(t.deal,m-bid,slots.find(s=>s.sector==='shop')?.filled??0)
        if(payment){
          const hold=o.holds!.find(h=>h.id===JSON.stringify([o.match,bid,ids[i],t.deal]))!
          due.push({id:hold.id,...payment,recipient:seller(i)})
          if(!i)aid=payment.charge
          news.push(packages[t.deal].name+' · '+dollars(payment.charge)+' paid to the grocer. '+dollars(payment.amount-payment.charge)+' released unused.')
        }
        if(rebateActive(t.deal,m-bid))news.push('Grocer tax rebate · '+dollars(turnover[i]*4/100)+' retained by the business. '+(12-m+bid)+' months remaining.')
      }
      plans[i].base-=result.summary.savings
      plans[i].bills-=result.summary.savings
      if(localRules(o)){
        t.jobless=result.summary.unemployed
        t.strain=t.jobless*2>result.summary.workers?(t.strain??0)+1:0
        if(householdRules(o))t.benefits=t.strain<2?[]:families.flatMap(h=>{
          const missed=Math.min(2,h.size)-result.shifts.filter(s=>s.worker===h.account).length
          return missed?[{account:h.account,amount:missed*supportRate(g)}]:[]
        })
      }
      if(!i)labor=result.summary
    }else{
      const jobs=localJobs(families.length,has(i,'park'),(active(i)?Math.min(t.tenant==='Grocer'?6:4,sales[i]):0)+
        (t.trips.some(a=>a.from==='outside'&&a.to==='market')?2:0))
      for(let j=0;j<jobs;j++)shifts.push({id:i+'-'+j,employer:'employers',worker:families[j%families.length].account,
        home:treasury(i),gross:40000,withheld:wagePerPoint*t.tax})
    }
    transfers.push({id:'base'+i,from:treasury(i),to:'maintenance',amount:plans[i].base-(householdRules(o)?jobSupport(input,i):0)})
    if(!i&&orders.includes('dispatch')){
      const crew=shifts.filter(s=>s.home===treasury(i)&&s.employer==='buyer')
      delivered=crew.length
      news.push('Regional order · '+delivered+' of 6 shifts filled. Metro paid '+dollars(delivered*22500)+' in wages. Freight cost $125.')
    }
    if(t.guarantee&&m>bid&&m<=bid+3){
      const hold=o.holds!.find(h=>h.account===treasury(i))!
      const units=t.tenant==='Grocer'?10:0
      due.push({id:hold.id,amount:55000,charge:(10-units)*5500,recipient:'buyer'})
      if(!i)delivered=units
      const wages=shifts.filter(s=>s.home===treasury(i)&&s.employer==='buyer').reduce((n,s)=>n+s.gross,0)
      const proceeds=units*exportPrice(g)-wages
      if(proceeds<0)throw Error('Shipment payroll exceeds contract')
      if(proceeds)transfers.push({id:'export'+i,from:'buyer',to:treasury(i),amount:proceeds})
      if(!i)news.push(units?'Full shipment. Metro paid '+dollars(units*exportPrice(g))+'.'+
        (wages?' Local crew earned '+dollars(wages)+' before tax. The town received '+dollars(proceeds)+' directly.':''):
        'No grocer. A $550 penalty came out of escrow.')
    }
  }
  // Only opening vacancies can be offered. New vacancies appear next month.
  const population=locals.map(group=>group.reduce((n,h)=>n+h.size,0))
  const empty=projects.map((d,i)=>d.map.buildings.flatMap(b=>has(i,b.id)?
    Array.from({length:b.homes},(_,unit)=>({seat:ids[i],building:b.id,unit,places:b.placesPerHome}))
      .filter(a=>!locals[i].some(h=>h.home.building===a.building&&h.home.unit===a.unit)):[]))
  if(householdRules(o)){
    g.lastEarnings=Object.fromEntries(people.map(h=>[h.id,shifts.filter(s=>s.worker===h.account).reduce((n,s)=>n+s.gross-s.withheld,0)]))
  }
  if(regional)g.commuters=commuters
  const trading=active(0)
  const appeal=g.towns.map((t,i)=>(active(i)?2:0)+(has(i,'park')?2:0)+(9-t.tax)*.55+
    (cooled(i)?1:0)+(has(i,'duplex')?1.4:0))
  const motives:Record<string,string>={}
  const surroundings=living(o)?projects.map((d,i)=>({walk:walks(d),tax:g.towns[i].tax,shop:active(i),work:jobsAvailable[i],
    roadwork:i?undefined:impact.homes,office:officeOpen[i],music:!!g.towns[i].music||policy(i)==='fair',museum:!!g.towns[i].museum})):[]
  if(living(o)){
    const employed=new Set(shifts.map(s=>s.worker))
    g.workers=people.filter(h=>employed.has(h.account)).map(h=>h.id)
  }
  const prices=regional?projects.map((d,i)=>homeValues(d,locals[i],active(i),regional,id=>propertyDue(g,id))):[]
  const quote=(i:number,id:string)=>prices[i].find(b=>b.building===id)!.payment
  const changes:Record<string,number>={}
  if(living(o))for(const h of people){
    const delta=(benefits.get(h.account)??0)+(relief.credits[h.id]??0)-(expenses[h.id]?.bills??0)
      -propertyDue(g,h.home.building)-(g.payments?.[h.id]??0)
      +(regional?shifts.filter(s=>s.worker===h.account).reduce((n,s)=>n+s.gross-s.withheld,0):0)
      -purchases.filter(p=>p.buyer===h.account).reduce((n,p)=>n+p.price+p.tax,0)
    changes[h.id]=delta
    if(g.strain)g.strain[h.id]=nextStrain(g.strain[h.id]??0,delta,expenses[h.id].unmet)
  }
  const candidates=living(o)?rankMoves(people,ids,population,projects.map(p=>p.servicePlaces),empty,route,surroundings,o.seed,g.workers!,
    h=>o.balances[h.account]+changes[h.id],b=>propertyDue(g,b),months-m,regional?{current:g.payments!,quote,strain:g.strain}:undefined):people.map(h=>{
    const i=ids.indexOf(h.home.seat)
    const scores=ids.map((id,k)=>k!==i&&route(ids[i],id)&&empty[k].some(a=>a.places>=h.size)?
      appeal[k]+roll(o.seed,m,h.id,k,'move')*3.5:-100)
    const k=scores.indexOf(Math.max(...scores))
    return {i,k,h,reason:'',drawback:'',building:'',gain:scores[k]-appeal[i]-3.15}
  }).sort((a,b)=>b.gain-a.gain||a.h.id.localeCompare(b.h.id))
  const from=new Set<number>(),to=new Set<number>()
  for(const {i,k,h,gain,reason,drawback,building} of candidates){
    if((g.lastMove[h.id]??-3)>=m-1||gain<=0)continue
    if(i!==k&&(from.has(i)||to.has(k)||locals[i].length<=4||population[k]+h.size>projects[k].servicePlaces))continue
    const index=empty[k].findIndex(a=>a.places>=h.size&&(!building||a.building===building))
    if(index<0)continue
    const a=empty[k].splice(index,1)[0]
    moves.push({household:h.id,to:{seat:a.seat,building:a.building,unit:a.unit}})
    g.lastMove[h.id]=m
    if(i===k){
      const saved=g.payments![h.id]+propertyDue(g,h.home.building)-quote(k,building)-propertyDue(g,building)
      motives[h.id]='They cut monthly housing costs by '+dollars(saved)+' at normal tax rates.'
      continue
    }
    from.add(i);to.add(k)
    if(reason)motives[h.id]='They chose '+reason+(drawback?', giving up '+drawback:'')+'.'
    if(!i||!k)news.push(h.size+' people moved from '+names[i]+' to '+names[k]+'. '+(motives[h.id]??'A suitable home was available.'))
    // Revised rules: a rival that loses a family to the player answers with a lower wage tax.
    if(revised(o)&&(!eventRules(o)||m<months)&&!k&&i&&!g.towns[i].cut&&g.towns[i].tax>6){
      g.towns[i].cut=true
      news.push(names[i]+' will cut its wage tax to 6% next month to hold on to residents.')
    }
  }
  if(!from.has(0)&&!to.has(0)&&(!parkGame(g)||locals[0].length)){
    const reason=!projects[0].regionalAccess?'Local roads only. A highway ramp would let families move either way.':
      !empty[0].length?'No vacant home was available.':
      living(o)&&population[0]>=projects[0].servicePlaces?'Your homes have space, but services are full.':
      living(o)?'No regional move cleared the household and capacity checks.':'No family chose to relocate here this month.'
    news.push(reason)
  }
  if(m===bid){
    // Revised bids are decided by what each town offers. Chance only settles an exact tie.
    const offer=(i:number)=>revised(o)?({6:1,9:0,12:-1} as Record<number,number>)[g.towns[i].tax]+(g.towns[i].strain?0:1):0
    const proposed=plans[0].chosen.map(q=>q.id).find(incentive)
    const scores=locals.map((group,i)=>has(i,'market')?(parkGame(g)?Math.min(3,group.length):group.length)+(g.towns[i].guarantee?4:0)+offer(i)+(i?0:bidStrength(proposed,population[0],labor?.unemployed??0)):-100)
    const winner=revised(o)?scores.map((v,i)=>v+roll(o.seed,m,'tenant',i)/2).reduce((best,v,i,a)=>v>a[best]?i:best,0):choose(scores,'tenant')
    g.towns[winner].tenant='Grocer'
    if(proposed){
      if(!winner)g.towns[0].deal=proposed
      news.push(packages[proposed].name+(winner?' declined. No payment due.':' accepted. '+packages[proposed].detail))
    }
    news.unshift(names[winner]+' secured the grocer for month '+(bid+1)+'. '+(scores.filter(s=>s===scores[winner]).length>1?'A draw settled equal offers.':living(o)?'The strongest combined offer won.':'The supply guarantee tipped the bid.'))
  }
  // Revised rules report the takeover dependence test each month, in both directions.
  // It is a readout only. No bid can be made and nothing changes hands in this rehearsal.
  const pressure:Pressure[]=[]
  if(revised(o))for(let i=1;i<ids.length;i++){
    const t=g.towns[i]
    const movedTo=(a:number,b:number)=>moves.filter(v=>v.to.seat===ids[b]&&locals[a].some(h=>h.id===v.household))
      .reduce((n,v)=>n+people.find(h=>h.id===v.household)!.size,0)
    t.gone=[...(t.gone??[]),movedTo(i,0)].slice(-closesRequired)
    t.took=[...(t.took??[]),movedTo(0,i)].slice(-closesRequired)
    const measure=(from:number,to:number,left:number[])=>{
      const spent=purchases.filter(q=>locals[from].some(h=>h.account===q.buyer))
      const total=spent.reduce((n,q)=>n+q.price,0),there=spent.filter(q=>q.destination===treasury(to)).reduce((n,q)=>n+q.price,0)
      const lost=left.reduce((n,v)=>n+v,0),base=population[from]+lost-left.at(-1)!
      const row={origin:ids[from],rival:ids[to],people:{numerator:lost,denominator:base,share:base?lost/base:null},
        spending:{numerator:there,denominator:total,share:total?there/total:null},work:null}
      return {row,held:measuresHeld(row).length}
    }
    const on=measure(i,0,t.gone),from=measure(0,i,t.took)
    t.pressed=on.held>=measuresRequired?(t.pressed??0)+1:0
    t.pressing=from.held>=measuresRequired?(t.pressing??0)+1:0
    for(const [m2,a,b,closes] of [[on,i,0,t.pressed],[from,0,i,t.pressing]] as const){
      if(!m2.held)continue
      pressure.push({origin:names[a],rival:names[b],people:m2.row.people.share,spending:m2.row.spending.share,held:m2.held,closes})
      const pct=(v:number|null)=>v===null?'no data':Math.round(v*100)+'%'
      // Tell the player about pressure on their own town early, and about their pull on a rival once it qualifies.
      if(m2.held>=measuresRequired||!a)news.push(names[b]+' draws '+pct(m2.row.spending.share)+' of shop spending by '+names[a]+' households and '+pct(m2.row.people.share)+' of their residents: '+m2.held+' of 3 takeover measures'+(closes?', '+closes+' of '+closesRequired+' months in a row.':'.')+' Takeovers are not enabled in this rehearsal.')
    }
  }
  const blocked:Barrier[]=[]
  const arrivals=parkGame(g)?settleApplicants(o,house(state.plans,people,moves),projects[0],news,active(0),blocked):[]
  if(living(o))for(const h of arrivals){
    const steps=surroundings[0].walk(h.home.building,'park')
    motives[h.id]='The home had room for everyone.'+(steps<=4?' The park is a short walk away.':'')
  }
  state=apply(state,{kind:'settle',activity:{shifts,purchases},transfers,due,moves,arrivals},hash)
  const r=treasuryReport(state,'A')
  const operations=plans[0].bills
  const net=property+r.taxes.wages+r.taxes.sales-operations
  const other=r.closing.cash-r.opening.cash-net+r.payments.orders
  for(const challenge of r.challenges??[])news.push('Northgate · '+challenge.outcome+' · '+challenge.gained+' gained, '+challenge.lost+' lost. '+(challenge.outcome==='failed'?'Northgate received $'+challengeFee(g).toLocaleString('en-US')+'.':challenge.outcome==='won'?'Fee held pending the payout rule.':'Ends month '+challenge.end+'.'))
  const prior=develop(input.opening.seats[0].neighborhood!,[])
  const openingResidents=locals[0].reduce((n,h)=>n+h.size,0)
  const mapNow=plans[0].live.map
  const landArea=mapNow.width*mapNow.height-(mapNow.reserved?.length??0)
  const developed=landArea-plans[0].live.vacantLots
  g.history.push({...(living(o)?{motives}:{}),...(revised(o)?{pressure}:{}),supportReserve:supportReserve(input,labor),support:jobSupport(input),blocked,openingResidents,arrivals:[],departures:0,developed,added:prior.vacantLots-plans[0].live.vacantLots,
    ...(commerceRules(o)?{landArea}:{}),completed:plans[0].finished.map(w=>w.id),jobs:labor,...monthlyCosts(plans[0]),events:[],month:m,residents:r.housing!.residents,cash:r.closing.cash,net,property,tax:r.taxes.wages,
    sales:r.taxes.sales,operations,projects:r.payments.orders,other,news,visits,delivered,orders:[...orders]})
  g.opening=nextOpening(state,o.seats,hash)
  // The hold was required at cutoff. Release it before next planning if the grocer declined.
  const lost=orders.find(incentive)
  if(m===bid&&lost&&!g.towns[0].deal)
    g.opening.holds=g.opening.holds?.filter(h=>h.id!==JSON.stringify([o.match,bid,'A',lost]))
  for(const q of plans[0].chosen)if(q.id.startsWith('clear-')){
    const town=g.opening.seats[0].neighborhood!
    town.buildings=town.buildings.filter(b=>b.id!==q.id.slice(6))
    news.push('Cleared '+q.id.slice(6)+'. Its land is free and its upkeep ends.')
  }
  if(orders.includes('annex')){
    const map=g.opening.seats[0].neighborhood!,land=southLand(o)
    map.height=14
    map.reserved=land.reserved
    news.push('South strip · '+land.available+' new cells available. Extend streets into rows 13–14.')
  }
  if(plans[0].chosen.some(q=>q.id==='expand')){
    const center=g.opening.seats[0].neighborhood!.buildings.find(b=>b.id==='services')!
    center.servicePlaces=(center.servicePlaces??0)+33
    center.upkeep+=5000
    g.towns[0].expanded=true
    news.push('The service center expansion opens next month with room for 33 more residents.')
  }
  const settled=g.history.at(-1)!
  if(parkResult)settled.fundraiser=parkResult
  if(regional){
    const households=householdStatements(locals[0],o,g.opening,shifts,purchases,building=>propertyDue(g,building),g.payments!,householdRules(o)?expenses:undefined,benefits,relief.credits)
    for(const move of moves)g.payments![move.household]=quote(ids.indexOf(move.to.seat),move.to.building)
    for(const h of arrivals)g.payments![h.id]=quote(0,h.home.building)
    for(const h of g.opening.households!)if(motives[h.id])
      motives[h.id]+=' Housing costs '+dollars(g.payments![h.id])+' per month before property tax.'
    const account=seller(0)
    const payroll=shifts.filter(s=>s.employer===account).reduce((n,s)=>n+s.gross,0)
    const rebate=rebateActive(g.towns[0].deal,m-bid)?turnover[0]*4/100:0
    const shop=trading?shopStatement(o.balances[account],turnover[0],regional,payroll,rebate,aid,g.opening.balances[account]):undefined
    settled.economy={market:regional,listings:prices[0],households,shop,visitingSales,shortStock,tenant:trading?g.towns[0].tenant:''}
    if(householdRules(o)){
      const stats=livingStandards(households,g.tuning?.household.income)
      settled.economy.standards=stats
      if(stats.count)news.push(stats.stable+' of '+stats.count+' households covered their needs without drawing on savings.'+
        (stats.short?' '+stats.short+' could not cover all essentials.':''))
    }
    if(g.strain){
      const families=Object.fromEntries(households.map(row=>{
        const id=row.household.id
        if(changes[id]!==row.change)throw Error('Moving decision and household ledger disagree')
        return [id,{months:g.strain![id],credit:relief.credits[id]??0,change:row.change}]
      }))
      const atRisk=g.opening.households!.filter(h=>h.home.seat==='A').filter(h=>stressed(g.strain![h.id])).length
      const recovered=households.filter(({household:h})=>stressed(input.strain?.[h.id])&&!stressed(g.strain![h.id])).length
      const localMoves=moves.filter(v=>v.to.seat==='A'&&locals[0].some(h=>h.id===v.household)).length
      settled.economy.pressure={families,total:relief.total,atRisk,localMoves,recovered}
    }
    if(shop)news.push(g.towns[0].tenant+' operating '+(shop.profit<0?'loss':'profit')+' of '+dollars(Math.abs(shop.profit))+' before incentives. '+dollars(visitingSales)+' in visitor sales.')
  }
  if(event&&labor){
    if(event.id==='delay')news.push('Region · Freight disruption · '+missedDeliveries+' missed store orders. '+(delays[0]?'Workshop and regional order capacity fell by up to '+delays[0]+' shifts each.':'Reserved capacity protected local deliveries.'))
    const hired=labor.slots.find(s=>s.sector==='contract')?.filled??0
    news.push('Region · '+event.title+' · '+labor.local+' local jobs, '+labor.outside+' commuters, '+visits+' visiting shoppers, '+dollars(visitingSales)+' in visitor sales.'+
      (g.towns[0].policy?.contract||policy(0)==='retain'?' Contract shifts filled · '+hired+'.':''))
  }
  if(phase){
    const disrupted=locals[0].filter(h=>impact.homes.includes(h.home.building)).length
    news.push('Street project · '+activeStreet.length+(activeStreet.length===1?' cell':' cells')+' built. '+disrupted+(disrupted===1?' household':' households')+' faced construction noise.'+
      (impact.shop&&active(0)?' '+diverted+(diverted===1?' shopper':' shoppers')+' chose another option. Potential sales tax forgone '+dollars(displacedTax)+'. Actual sales tax '+dollars(settled.sales)+'.':'')+
      (plans[0].installment?' Paid '+dollars(plans[0].installment)+'.':''))
  }
  const here=g.opening.households!.filter(h=>h.home.seat==='A')
  settled.arrivals=here.filter(h=>!locals[0].some(old=>old.id===h.id)).map(h=>({building:h.home.building,size:h.size}))
  settled.departures=locals[0].filter(h=>!here.some(now=>now.id===h.id)).length
  if(m<months){
    const next=draft(g.publicPay?{...g,publicPay:50}:g,[])
    if(next.free+bridge(g)<0){
      g.shortfall=-next.free-bridge(g)
      news.unshift('Month '+(m+1)+' requires '+((next.bills+next.held)/100)+' dollars for services, upkeep and holds before receipts.')
    }
  }
  g.finished=m===months||!!g.shortfall
  g.history.at(-1)!.events=townEvents(input,g,plans[0],r,shifts,purchases,names)
  return g
}

export function activityNow(g:Game){
  const view=develop(g.opening.seats[0].neighborhood!,[])
  const t=g.towns[0]
  const tenants=t.tenant?[{site:'market',business:t.tenant}]:[]
  if(t.firm&&t.firm.opens<g.opening.turn)tenants.push({site:'workshop',business:firms[t.firm.id].name})
  return activityView(view,'A',g.opening.households!,tenants,t.trips)
}

// Read-only progress. Use settled town data for milestones and the draft for eligibility.
export function progress(g:Game,orders:string[]){
  const m=g.opening.turn,h=g.history.at(-1),residents=h?.residents??(parkGame(g)?0:30)
  const town=develop(g.opening.seats[0].neighborhood!,[])
  const active=new Set(town.sites.filter(s=>s.connected).map(s=>s.id))
  const park=town.map.buildings.find(b=>b.id==='park'&&active.has(b.id))
  const housing=new Set(town.map.buildings.filter(b=>b.homes&&active.has(b.id)).flatMap(b=>b.lots))
  const beside=park?.lots.some(i=>neighbors(town.map,i).some(a=>housing.has(a.to)))??false
  const visits=g.history.slice(-3).reduce((n,a)=>n+a.visits,0)
  const delivered=g.history.reduce((n,a)=>n+a.delivered,0)
  const attempted=g.history.some(a=>a.orders.includes('challenge-C'))
  const last=g.history.flatMap(a=>a.news).reverse().find(s=>s.startsWith('Northgate ·'))
  const planned=orders.includes('challenge-C')
  const other=orders.filter(s=>s!=='challenge-C')
  const p=g.finished?null:draft(g,other)
  const offer=options(g).find(a=>a.id==='challenge-C')
  let ready=false
  if(p&&offer)try{draft(g,[...other,offer.id]);ready=true}catch{ /* requirements below */ }
  return {residents,net:h?.net,qualifying:h?goalNet(h):undefined,sites:active.size,coverage:residents?Math.min(100,Math.floor(town.servicePlaces*100/residents)):0,
    cash:g.opening.balances['town-A'],visits,delivered,beside,attempted,last,planned,ready,
    free:p?.free??0,actions:actionLimit(g)-other.length,access:p?.reserved.approachReady,ramp:p?.live.regionalAccess,
    due:g.towns[0].work.find(w=>w.project.kind==='ramp')?.due??p?.pending.find(w=>w.project.kind==='ramp')?.due}
}

export function marketStatus(g:Game,i=0){
  const t=g.towns[i],d=develop(g.opening.seats[i].neighborhood!,[])
  const building=d.map.buildings.find(b=>b.id==='market')
  const connected=!!d.sites.find(s=>s.id==='market')?.connected
  return {building,connected,available:connected&&!t.tenant&&!t.lease,
    name:t.tenant||'Vacant Business Space',
    status:!building?'No business space':!connected?'No access':t.tenant|| (t.lease?'Co-op due M'+t.lease:'Vacant')}
}

// One sentence for the budget dialog, matching the rules in force.
export function propertyNote(g:Game){
  return revised(g.opening)?'Property tax is $60 for a cottage, $90 for a two-story or block home, $120 for a three-story and $30 for a duplex unit.':'Each occupied single home pays $90.'
}

// Revised final standing. Level 1 is the practice goal. Higher levels reward population and surplus.
export const standings=[
  {name:'Goal missed',residents:0,net:0},
  {name:'Neighborhood thriving',residents:28,net:1},
  {name:'Village in the making',residents:32,net:30000},
  {name:'Regional draw',residents:36,net:37500}
]
export function standing(g:Game){
  const h=g.history.at(-1)
  if(!h||!revised(g.opening)||g.shortfall)return 0
  if(seasonRules(g.opening)&&(h.month!==finalMonth(g)||!seasonProgress(g).qualified))return 0
  const reserve=reserveCash(g)>=cashGoal(g)
  let level=0
  for(const [i,s] of standings.entries())if(i&&reserve&&h.residents>=s.residents&&goalNet(h)>=s.net&&(i<3||!g.towns[0].debt))level=i
  return level
}

// Hold today's labor market constant and isolate the effect of adding the tenant.
// Neither this preview nor the hiring comparison commits the player's orders.
export function compareEmployers(g:Game,base:ReturnType<typeof draft>,rate:number){
  const locals=g.opening.households!.filter(h=>h.home.seat==='A')
  const trained=base.chosen.some(o=>o.id==='retrain')?locals.map(h=>h.id):g.trained
  const scenario={...g,trained}
  const plan={...base,finished:[],pending:[],chosen:base.chosen.filter(o=>o.id!=='dispatch'&&o.id!=='packing')}
  const vacant=previewJobs(scenario,plan,rate)
  const qualified=locals.filter(h=>trained?.includes(h.id)||interests(h.id,g.opening.seed).office).length
  return Object.fromEntries(Object.keys(firms).filter(isFirm).map(id=>{
    const town={...g.towns[0],firm:{id,opens:g.opening.turn}}
    const result=previewJobs({...scenario,towns:[town,...g.towns.slice(1)]},plan,rate)
    const slot=result.slots.find(s=>s.sector===id)
    return [id,{eligible:id==='studio'?qualified:vacant.workers,capacity:slot?.count??0,filled:slot?.filled??0,
      jobs:result.local-vacant.local,tax:result.withheld-vacant.withheld}]
  }))
}
