import { incentiveAvailable,competing,regionalPriorities,regionalOffers,competingTax,growthCosts,beginRegionalPlans,runningPlan,hiringHost,livingConditions,type Conditions } from './competition.mts'
import { transitAppeal,transitOptions,regionalArrival,hiringGrant,projectCredit,campaignScore,activeEmployers,tenantMarket,signEmployer,advanceStage,districtOffers,grantDistrict,type Campaign } from './campaign.mts'
import { boroughs,controlOrders,resolveControl,campaignActive,campaignMonths,shareReceipts } from './rivalry.mts'
import type { Rivalry } from './rivalry.mts'
import { growthTypes,growthType,satellite,retailSites,retailJobs,retailDraw,shoppingWalks,relocationPlan,renewal,parcelAddress } from './growth.mts'
import { newDeals,shortOfMoney,isShopLease,partnerActive,partnerCut,partnerTerms,depotJobs } from './deals.mts'
import { recoveryState,recoveryOffers,isRecovery } from './recovery.mts'
import { plannedLoans,loanKey,housingQuote,housingPayment,type HousingLoan } from './housing-loans.mts'
import type { Offer } from '../core/round.mts'
import { isFundraiser,fundraisers,parkBooking,runFundraiser } from './fundraisers.mts'
import { highwayTerms,streetOrder,streetExposure } from './streets.mts'
import { incident,eventRules,eventLabor,responseMenu,responses,responseOrder,rivalResponse } from './events.mts'
import { commerceRules,firms,isFirm,workshopOffer,landStatus,southLand,workshopJobs } from './commerce.mts'
import { seasonProgress,seasonRules,finalMonth } from './season.mts'
import { affordabilityRules,nextStrain,stressed,reliefQuote } from './affordability.mts'
import { checkRate,retailReceipt,salesRate,serviceRate,type PurchaseTaxes,serviceBill,townRent,type Balance } from './balance.mts'
import { localPayroll,householdRules,referencePay,essentialCost,planHousehold,providerAccount,providerJobs,livingStandards } from './household-budget.mts'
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
type TownState={upkeepReceived?:number;rentReceived?:number;depot?:number;sharedShop?:boolean;crew?:boolean;policy?:import('./events.mts').Policy;firm?:{id:import('./commerce.mts').Firm;opens:number};benefits?:{account:string;amount:number}[];deal?:Incentive;music?:boolean;museum?:boolean;office?:boolean;gone?:number[];took?:number[];pressed?:number;pressing?:number;expanded?:boolean;cut?:boolean;debt?:number;jobless?:number;strain?:number;lease?:number;work:Work[];tenant:string;tax:number;guarantee:boolean;trips:Trip[]}
export type Game={campaign?:Campaign;taxes?:PurchaseTaxes;payoffs?:string[];balance?:Balance;localPayroll?:boolean;rivalry?:Rivalry;legacyGoals?:boolean;legacyDeals?:boolean;recoveryTrial?:boolean;trained?:string[];strain?:Record<string,number>;lastEarnings?:Record<string,number>;payments?:Record<string,number>;commuters?:string[];workers?:string[];publicPay?:number;tuning?:Tuning;legacyCapacity?:boolean;opening:Opening;towns:TownState[];history:Summary[];finished:boolean;shortfall?:number;lastMove:Record<string,number>}
export type Pressure={evidence?:import('../core/takeover.mts').Influence;work?:number|null;hires?:number;minutes?:number;totalMinutes?:number;approval?:number;spent?:number;origin:string;rival:string;people:number|null;spending:number|null;held:number;closes:number}
type Summary={regional?:{conditions:Conditions;cost:number;table:{residents:number;local:number;visitors:number;arrivals:number;departures:number;orders:string[];decisions:string[];tax:number}[]};bus?:{target:number;incoming:number;outgoing:number;local:number};controlled?:number;serviceTax?:number;installments?:number;paidLoans?:string[];rentIncome?:number;boroughIncome?:number;shops?:{id:string;name:string;sales:number;visitors:number;buyers:number;tax:number}[];partnerPayment?:number;rescueCash?:number;blackMarket?:boolean;bankChange?:number;competition?:Pressure[];fromRivals?:number;housingLoans?:HousingLoan[];highwayNext?:number;fundraiser?:Omit<ReturnType<typeof runFundraiser>,'attendees'>;landArea?:number;economy?:EconomicReport;motives?:Record<string,string>;pressure?:Pressure[];supportReserve:number;support:number;blocked:Barrier[];openingResidents:number;arrivals:{building:string;size:number}[];departures:number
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
  if(type==='flats'||type==='tower')return 3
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
function localMarket(g:Game,i:number,turnover:number,families:{id:string;size:number}[],preview=false,packing=false,crew=false,extraJobs=0){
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
  const wages=g.localPayroll?localPayroll(demand,o.balances[provider],g.towns[i].rentReceived??0,g.towns[i].upkeepReceived??0):undefined
  const lease=g.towns[i].firm
  const firm=lease&&lease.opens<=o.turn?{id:lease.id,seed:o.seed}:undefined
  const depot=g.towns[i].depot
  return {employers:activeEmployers(g,i),account,outside,firm,crew:preview?crew:g.towns[i].crew,depot:depot&&depot<=o.turn?depotJobs(families.reduce((n,h)=>n+h.size,0)):0,...reaction,...(householdRules(o)?{packing,crewPay:seasonRules(o)&&o.turn>=7?225:150,utilities:wages?.utilities,repairs:wages?.repairs,provider:{account:provider,pay:wages?.pay,jobs:wages?.jobs??providerJobs(demand,o.balances[provider])}}:{}),shopJobs:shopCosts(o.balances[account],turnover,market,extraJobs).jobs}
}
function serviceCost(g:Game){
  return economic(g.opening)?indexed(g.balance?g.balance.resident*100:servicesPerPerson,regionalMarket(g)):servicesPerPerson
}

export function options(g:Game,i=0,orders:string[]=[],catalog=false):Order[]{
  const seat=g.opening.seats[i],map=seat.neighborhood!,t=g.towns[i],m=g.opening.turn
  const months=finalMonth(g)
  const fresh=i===0&&parkGame(g),bid=bidMonth(g),rev=revised(g.opening)
  const offered:Order[]=[]
  function add(id:string,name:string,detail:string,cost:number,duration:number,project?:Project){
    const original=seat.offers.find(o=>o.id===id)
    const ongoing=t.work.filter(w=>w.id===id)
    if(ongoing.length&&!(catalog&&id==='street'))return
    const row=fresh?g.tuning?.[houseType(id)?.id??(id.startsWith('ramp-')?'ramp':id)]:undefined
    const site=project??original?.project
    const built=row?tuneProject(site,row):site
    if(row&&built?.kind==='building'){
      detail=(built.homes?built.homes+' units · '+built.placesPerHome+' per home':built.servicePlaces?
        'Serves '+built.servicePlaces+' residents':'One tenant occupies the entire site')+' · $'+row.upkeep+'/mo'
    }
    const b=g.balance
    const percent=!b?100:id==='duplex'||growthType(id)==='flats'||growthType(id)==='tower'?b.large:houseType(id)?b.small:growthType(id)?b.branch:100
    const basePrice=(row?.price??cost)*percent
    const price=economic(g.opening)&&built?indexed(basePrice,regionalMarket(g)):basePrice
    offered.push({id,actions:1,recipient:'contractor',liability:0,...original,price,
      months:duration,name,detail,project:built})
    if(ongoing.length){
      const due=Math.max(...ongoing.map(w=>w.due))
      offered.at(-1)!.locked='Road work ends in Month '+due+'. '+(due<months?'Start another in Month '+(due+1)+'.':'No more starts this game.')
    }
  }
  const has=(id:string)=>map.buildings.some(b=>b.id===id)||t.work.some(w=>w.id===id)
  const market=marketStatus(g,i)
  if(!i&&incentiveAvailable(g)){
    add('wageBoost','Boost recruiting wages','Pay employers $600 for up to 12 offers at $390 this month. Workers can decline. Use twice in six months.',600,1)
    offered.at(-1)!.recipient='employers'
  }
  const host=hiringHost(g)
  if(host===i&&i)add('regionalFair','Regional hiring fair','Two-way recruiting for six months.',300,1)
  if(host&&!i)add('stayLocal','Keep jobs here','Five local jobs compete with the visiting employer this month.',150,1)
  for(const p of regionalOffers(g,i))add('civic-'+p.id,p.name,p.detail+' One payment covers six months.',p.cost,1)
  for(const item of controlOrders(g,names,i)){
    if(host&&!i&&item.id.startsWith('hire-'))continue
    add(item.id,item.name,item.detail,item.price,1)
    if(item.reserve)offered.at(-1)!.liability=item.reserve
    if(item.recipient)offered.at(-1)!.recipient=item.recipient
  }
  if(!i&&recoveryState(g).available){
    for(const [key,value] of Object.entries(recoveryOffers)){
      if(key==='illicit'&&m>months-2)continue
      if(key==='partner'&&(g.recoveryTrial||m<5||m>months-3||g.opening.balances['town-B']<500000))continue
      add(key,value.name,'One-time recovery offer.',0,1)
    }
  }
  if(!i&&shortOfMoney(g))add('cleanup','Take a cleanup contract','Three temporary jobs at $200. The region pays $40 per filled shift to the town.',0,1)
  if(!i&&newDeals(g)&&market.available&&m>bid&&m<months){
    add('shareShop','Share sales tax','The co-op pays to open and keeps half the sales tax through the end of the game.',0,2)
    if(g.opening.households!.filter(h=>h.home.seat==='A').reduce((n,h)=>n+h.size,0)>=16)
      add('depot','Parcel depot','The company pays to open. Jobs instead of shopping for the rest of the game. Duplexes will need another shop and services or an open ramp.',0,2)
  }
  if(!i&&eventRules(g.opening)&&parkBooking(g).available){
    for(const [id,f] of Object.entries(fundraisers))add(id,f.name,f.detail,f.cost/100,1)
  }
  for(const id of responseMenu(g,i)){
    const r=responses[id]
    add(id,r.name,r.detail+' Choose one response or keep your cash.',r.price,1)
  }
  if(living(g.opening)&&!i){
    if(commerceRules(g.opening)){
      if(!has('workshop'))
        add('workshop','Vacant workshop','Space for one employer. Lease in Business during the final build month if connected.',750,2,
          building('workshop',10,{lots:[9,10,11,21,22,23],upkeep:3500}))
      const completed=develop(map,t.work.filter(w=>w.due===m).map(w=>w.project))
      if(!t.firm&&m<months&&completed.sites.some(s=>s.id==='workshop'&&s.connected)){
        if(newDeals(g)&&m+3<=months)add('millLater','Self-funded mill','The mill covers setup. Hiring starts in Month '+(m+3)+'.',0,1)
        for(const [id,f] of Object.entries(firms))if(isFirm(id)){
          add(id,'Lease to '+f.name,'Opening grant. From M'+(m+1)+', up to '+workshopJobs(completed.map,id)+' jobs at $'+f.pay+' per month. '+f.detail+' One tenant through Month '+months+'.',f.fee,1)
          offered.at(-1)!.recipient='industry'
        }
      }
      if(g.campaign){
        for(const route of transitOptions(g))if(!route.issue){
          const aim=route.target?'Visitors can reach your shops more easily, but your residents may shop away.':'Make local stores easier for your own residents to reach.'
          add(route.id,route.target?'Bus to '+names[route.target]:'Local shopping bus',aim+' Pay once for M'+m+'–'+route.end+'. No guaranteed purchases.',route.price,1)
        }
        for(const f of tenantMarket(g))if(!f.issue){
          const role='Up to '+f.jobs+' jobs at $'+f.pay+' per month, M'+(m+1)+'–'+f.end+'.'
          const risk=f.rival?' Competing with '+names[f.rival]+'. A larger workforce, full services and lower wage tax help. The fee is spent even if they choose your rival.':''
          add('lease-'+f.id,(f.rival?'Bid for ':'Sign ')+f.name,role+risk,f.fee,1)
          if(f.rival)add('lease-'+f.id+'-grant','Boost bid for '+f.name,role+risk+' Includes $'+hiringGrant+' for recruitment. No guaranteed win.',f.fee+hiringGrant,1)
        }
        for(const p of districtOffers(g))if(!p.issue)add('land-'+p.id,'Buy '+p.name,p.range+' · '+p.cells.length+' cells. Extend streets to use this land next month.',p.price,1)
      }else if(landStatus(g).ready)add('annex','Buy south strip','Add '+southLand(g.opening).available+' buildable cells in rows 13–14 next month. Public lanes stay reserved. Extend streets for access.',400,1)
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
  if(!i&&newDeals(g)){
    for(const [kind,spec] of Object.entries(growthTypes)){
      const selected=orders.map(orderKey).filter(id=>growthType(id)===kind)
      let next=kind
      for(let n=2;has(next)||selected.includes(next);n++)next=kind+n
      for(const id of [...new Set([...selected,next])]){
        if(has(id)||!new RegExp('^'+kind+'([2-9]|[1-3][0-9])?$').test(id))continue
        if(kind==='tower'){
          if(!g.campaign||g.campaign.stage<2&&!catalog)continue
          add(id,spec.name,'Nine homes on a 3×3 site. Needs a shop or ramp and service capacity.',spec.price,4,
            building(id,26,{lots:[0,1,2,12,13,14,24,25,26],type:kind,homes:9,placesPerHome:3,upkeep:spec.upkeep*100}))
          if(g.campaign.stage<2)offered.at(-1)!.locked='Reach Town to build a tower.'
          continue
        }
        if(kind==='flats'){
          add(id,spec.name,'Four homes. Up to two new families per month with an open shop or ramp and enough services.',spec.price,3,
            building(id,25,{lots:[0,1,12,13,24,25],type:kind,homes:4,placesPerHome:3,upkeep:spec.upkeep*100}))
          continue
        }
        add(id,spec.name,spec.service?'Adds 16 service places when connected.':'Includes a tenant. Opens with street access and 8 residents. Shares customers with other shops.',spec.price,2,
          building(id,13,{lots:[0,1,12,13],type:kind,servicePlaces:spec.service,upkeep:spec.upkeep*100}))
      }
    }
    const live=develop(map,[])
    for(const b of map.buildings){
      const name=(growthTypes[growthType(b.id)!]?.name??houseType(b.id)?.name??({market:'Storefront',infill:'Home block',duplex:'Duplexes',workshop:'Workshop'} as Record<string,string>)[b.id])+' · '+parcelAddress(b)
      const retail=satellite(b)||b.id==='market'&&!!t.tenant
      const industry=b.id==='workshop'&&t.firm&&t.firm.opens<=m
      if((retail||industry||b.type==='clinic')&&!b.improved&&live.sites.some(s=>s.connected&&s.id===b.id))
        add('improve-'+b.id,'Upgrade '+name,industry?'Room for two more workshop jobs. Adds $15 monthly upkeep.':retail?'More customer appeal and room for two more retail jobs across town. Adds $15 monthly upkeep.':'Adds 16 service places and $30 monthly upkeep.',b.type==='clinic'?325:300,1)
      if(b.homes||growthType(b.id)||b.id==='market'&&!t.tenant&&!t.depot&&!t.lease||b.id==='workshop'&&!t.firm)
        add('replace-'+b.id,'Demolish '+name,'Clears '+b.lots.length+' cells for next month. Residents move to existing vacant homes. Outstanding loans still apply.',100,1)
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
  add('street',eventRules(g.opening)&&!i?'Regular road':'Extend street','Tap or drag across cells. Plan multiple streets in one action.',fresh?150:700,1)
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
  // Keep the introductory limits on decisions, never on map projects.
  const menu=fresh&&m<3?offered.filter(o=>o.project||renewal(o.id)||o.id==='expand'||o.id.startsWith('clear-')):offered
  if(!rev||i)return menu
  const road=orders.some(token=>orderKey(token)==='connect')||map.roads!.some(r=>r.from===layout.connector.from)||t.work.some(w=>w.id==='connect')
  return menu.filter(o=>o.project||m+o.months-1<=months)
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
  if(!localRules(o)||!retailSites(d,!!t.tenant||t.lease===o.turn,o.households!.filter(h=>h.home.seat==='A').reduce((n,h)=>n+h.size,0)).length)return empty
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
function shopRebate(t:TownState,age:number){return t.sharedShop||rebateActive(t.deal,age)}
// Only the main lease can receive a rebate. Use observed sales mix for estimates.
function retailTaxEstimate(g:Game,turnover:number){
  const last=g.history.at(-1)?.shops??[]
  const total=last.reduce((sum,s)=>sum+s.sales,0)
  const mainShare=total?(last.find(s=>s.id==='market')?.sales??0)/total:1
  const rebate=shopRebate(g.towns[0],g.opening.turn-bidMonth(g))?salesRate(g)*mainShare/2:0
  return Math.round(turnover*(salesRate(g)-rebate)/100)
}
const propertyPerHome=9000,servicesPerPerson=900,wagePerPoint=400
// Revised property tax follows the size of the home. Duplex units pay a smaller share.
const propertyRates:Record<string,number>={cottage:6000,twostory:9000,threestory:12000,duplex:3000}
export function propertyDue(g:Game,building:string,town=0){
  if(!revised(g.opening))return building==='duplex'?0:propertyPerHome
  if(g.balance&&(!g.taxes||!town)){
    const key=houseType(building)?.id
    if(key==='cottage'||key==='twostory'||key==='threestory')return g.balance[key]*100
    if(growthType(building)==='flats'||growthType(building)==='tower')return g.balance.flats*100
    if(building==='duplex')return g.balance.duplex*100
    if(building==='infill')return g.balance.block*100
  }
  if(growthType(building)==='flats')return 5500
  return propertyRates[houseType(building)?.id??building]??propertyPerHome
}
// Revised rules: a higher wage tax leaves households less to spend in shops.
export const spendingShare=(g:Game,tax:number)=>revised(g.opening)?Math.round(100+(9-tax)*(tax<=9?20:25)/3):100
type Buyer={id:string;account:string;size:number;home:{building:string}}
export function propertyRelief(g:Game){
  return reliefQuote(g.opening.households!,g.strain??{},id=>propertyDue(g,id))
}
function plannedRelief(g:Game,chosen:Order[]){
  return chosen.some(q=>q.id==='relief')?propertyRelief(g):{total:0,count:0,credits:{} as Record<string,number>}
}
function expensesFor(g:Game,h:Buyer,tax:number,credit=0,home=0,destination=0){
  return planHousehold(g.tuning?.household.income??referencePay,regionalMarket(g),h.size,g.opening.balances[h.account],
    propertyDue(g,h.home.building,home)+g.payments![h.id],Math.min(g.campaign?6:Infinity,finalMonth(g)-g.opening.turn+1),g.lastEarnings?.[h.id]??0,spendingShare(g,tax),credit,stressed(g.strain?.[h.id]),salesRate(g,destination),serviceRate(g,home))
}
function shopping(g:Game,h:Buyer,tax:number,month:number,credit=0,home=0,destination=0){
  if(householdRules(g.opening))return expensesFor(g,h,tax,credit,home,destination).order
  const due=propertyDue(g,h.home.building,home)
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
    const arrivals=parkGame(g)?settleApplicants(opening,current,d,[],!!(retailSites(d,false,current.filter(h=>h.home.seat==='A').reduce((n,h)=>n+h.size,0)).length||g.towns[0].tenant||g.towns[0].lease&&g.towns[0].lease<=finalMonth(g)||plan.co&&opening.turn<finalMonth(g))):[]
    const families=current.filter(h=>h.home.seat==='A').concat(arrivals)
    const jobs=localJobs(families.length,d.sites.some(s=>s.id==='park'&&s.connected))
    const trade=expectedTrade(g,d,plannedRelief(g,plan.chosen).credits,affordabilityRules(opening)?tax:undefined)
    const labor=g.publicPay?employment(families,d,[],tax,g.publicPay,trade.purchases,!!d.regionalAccess,'town-A',localRules(opening),0,trade.turnover,g.towns[0].office?opening.seed:undefined,localMarket(g,0,trade.turnover,families,true,plan.chosen.some(q=>q.id==='packing'||q.id==='dispatch'),plan.chosen.some(q=>q.id==='cleanup'),retailJobs(retailSites(d,!!g.towns[0].tenant||!!plan.co,families.reduce((n,h)=>n+h.size,0))))).summary:null
    return {
      property:families.reduce((n,h)=>n+propertyDue(g,h.home.building),0),
      serviceTax:serviceRate(g)?arrivals.reduce((n,h)=>n+Math.round(essentialCost(g.tuning?.household.income,regionalMarket(g),h.size)*serviceRate(g)/100),0):0,
      wages:labor?.withheld??jobs*wagePerPoint*tax,sales:retailTaxEstimate(g,trade.turnover),
      services:serviceBill(g.balance,serviceCost(g),families.reduce((n,h)=>n+h.size,0),d.servicePlaces).total-(labor?.savings??0)+(g.publicPay?publicPremium(d,g.publicPay):0),
      upkeep:d.upkeep
    }
  }
  const full=monthly(plan.reserved)
  function difference(keep:Order[]){
    const projects=[...g.towns[0].work,...keep].map(w=>w.project!)
    const base=monthly(develop(map,projects))
    const property=full.property-base.property,wages=full.wages-base.wages
    const services=full.services-base.services,upkeep=full.upkeep-base.upkeep
    const sales=full.sales-base.sales,serviceTax=full.serviceTax-base.serviceTax
    return {property,wages,services,upkeep,...(localRules(opening)?{sales}:{}),...(serviceTax?{serviceTax}:{}),net:property+wages+sales+serviceTax-services-upkeep}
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
  const share=partnerActive(g,plan.chosen.map(o=>o.id))?partnerCut(tax):0
  const sales=estimate?.turnover?retailTaxEstimate(g,estimate.turnover):null
  const serviceTax=serviceRate(g)?locals.reduce((sum,h)=>sum+expensesFor(g,h,rate,relief.credits[h.id]).serviceTax,0):0
  const rentIncome=g.balance?townRent(g.balance,estimate?.turnover??0,indexed(7500,regionalMarket(g))):0
  const boroughIncome=g.rivalry?.borough&&!plan.chosen.some(o=>o.id==='buyback')?
    (g.rivalry.borough.target===0?-Math.floor((property+tax-share+serviceTax+(sales??0))/5):g.history.at(-1)?.boroughIncome??0):0
  return {estimated:true,serviceTax,rentIncome,boroughIncome,relief:relief.total,supportReserve:supportReserve(g,estimate),support:jobSupport(g),month:g.opening.turn,property,tax:tax-share,sales,operations:plan.bills-discount,
    ...monthlyCosts(plan),jobs:estimate,services:plan.base-discount,net:rentIncome+property+tax-share+serviceTax+(sales??0)-plan.bills+discount+boroughIncome}
}

export function previewJobs(g:Game,plan:ReturnType<typeof draft>,rate:number){
  const locals=g.opening.households!.filter(h=>h.home.seat==='A')
  const last=expectedTrade(g,plan.live,plannedRelief(g,plan.chosen).credits,affordabilityRules(g.opening)?rate:undefined)
  return employment(locals,plan.live,[...plan.finished,...plan.pending],rate,g.publicPay??50,last.purchases,
    !!plan.live.regionalAccess,'town-A',localRules(g.opening),g.opening.turn,last.turnover,g.towns[0].office?g.opening.seed:undefined,localMarket(g,0,last.turnover,locals,true,plan.chosen.some(q=>q.id==='packing'||q.id==='dispatch'),plan.chosen.some(q=>q.id==='cleanup'),retailJobs(retailSites(plan.live,!!g.towns[0].tenant||g.towns[0].lease===g.opening.turn,locals.reduce((n,h)=>n+h.size,0))))).summary
}

export function draft(g:Game,orders:string[],i=0){
  if(g.finished)throw Error('This rehearsal is complete.')
  const seat=g.opening.seats[i],town=g.towns[i],m=g.opening.turn,map=seat.neighborhood!
  if(orders.length>actionLimit(g,i))throw Error('All actions are planned.')
  const opts=options(g,i,orders)
  const chosen=orders.map(id=>{
    const key=orderKey(id),o=opts.find(a=>a.id===key)
    if(!o||orders.filter(a=>orderKey(a)===key).length>1)throw Error('Order unavailable.')
    if(!o.project&&m+o.months-1>finalMonth(g))throw Error('Would finish after month '+finalMonth(g)+'.')
    if(!i&&eventRules(g.opening)&&id.includes('~loan')){
      const match=/^([a-z]+[0-9]*@[0-9]+:[0-3])~loan([3469])$/.exec(id)
      if(!match)throw Error('Invalid housing loan.')
      const placed=placedOrder(o,match[1],map.height)
      const housingLoan=housingQuote(placed,+match[2],m,finalMonth(g),g.balance)
      return {...placed,housingLoan,price:housingLoan.down}
    }
    if(!i&&eventRules(g.opening)&&id===key+'@split'){
      if(m>=finalMonth(g))throw Error('No remaining month for payment.')
      const highway=highwayTerms(o)
      return {...o,price:highway.now,highway}
    }
    if(!i&&eventRules(g.opening)&&id.includes('~'))return streetOrder(o,id,map,finalMonth(g)-m+1)
    return placedOrder(o,id,map.height)
  })
  for(const o of chosen)if(o.project?.kind==='streetPlan'&&o.project.cells.some(c=>map.reserved?.includes(c)))throw Error('Public land or unowned parcel. Choose an open cell.')
  for(const prefix of ['hire-','bid-','rate-'])if(orders.filter(id=>id.startsWith(prefix)).length>1)throw Error('Choose only one target or rate.')
  if(chosen.filter(o=>o.id.startsWith('civic-')).length>1)throw Error('Start one public program per month.')
  if(chosen.filter(o=>o.id.startsWith('bus-')).length>1)throw Error('Choose one bus route.')
  if(chosen.filter(o=>o.id.startsWith('lease-')).length>1)throw Error('Sign one employer per month.')
  if(g.campaign&&orders.includes('replace-workshop')&&(
    activeEmployers(g).some(f=>f.site==='workshop'&&f.end>m)||
    tenantMarket(g).some(f=>f.site==='workshop'&&orders.some(a=>a.startsWith('lease-'+f.id)))))throw Error('A signed employer needs this workshop.')
  if(chosen.filter(o=>o.id.startsWith('land-')).length>1)throw Error('Buy one parcel per month.')
  if(chosen.filter(o=>isShopLease(o.id)).length>1)throw Error('Choose one shop tenant.')
  if(chosen.filter(o=>isFundraiser(o.id)).length>1)throw Error('One park fundraiser per calendar year.')
  if(chosen.filter(o=>responseOrder(o.id)).length>1)throw Error('Choose one regional response.')
  if(chosen.filter(o=>workshopOffer(o.id)).length>1)throw Error('Choose one workshop tenant.')
  if(orders.includes('replace-market')&&chosen.some(o=>incentive(o.id)||o.id==='guarantee'))throw Error('Keep the storefront to bid for the grocer.')
  if(chosen.filter(o=>incentive(o.id)||o.id==='guarantee').length>1)throw Error('Choose one grocer offer.')
  if(chosen.filter(o=>o.project?.kind==='ramp').length>1)throw Error('Choose one ramp.')
  if(orders.some(id=>id.startsWith('ramp-'))&&!orders.some(token=>orderKey(token)==='connect')&&!map.roads!.some(r=>r.from===layout.connector.from))throw Error('Plan the access road first.')
  const lots=new Set<number>()
  for(const o of chosen)if(o.project?.kind==='building')for(const cell of o.project.lots){
    if(map.reserved?.includes(cell))throw Error('Public land or unowned parcel. Choose an open cell.')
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
  const changed=orders.filter(renewal).map(id=>id.split('-')[1])
  if(new Set(changed).size!==changed.length||changed.some(id=>orders.includes('clear-'+id))||
     changed.includes('workshop')&&chosen.some(o=>workshopOffer(o.id))||changed.includes('market')&&chosen.some(o=>isShopLease(o.id)))
    throw Error('Choose one change per property.')
  const transfersHome=changed.length?relocationPlan(develop(map,[]),g.opening.households!,orders):[]
  const co=chosen.find(o=>o.id==='coop'||o.id==='shareShop')
  const work=workPlan(map,m,town.work,chosen)
  if(!i&&parkGame(g)&&orders.some(token=>orderKey(token)==='connect')&&!work.live.approachReady)throw Error('Extend a connected street to D8 first.')
  if(orders.includes('challenge-C')&&!work.live.regionalAccess)throw Error('Open a ramp first.')
  const highwayDue=i?0:g.history.at(-1)?.highwayNext??0
  const highwayNext=chosen.reduce((sum,q)=>sum+(q.highway?.next??0),0)
  const paid=new Set(g.history.flatMap(h=>h.paidLoans??[]))
  const activeLoans=i?[]:g.history.flatMap(h=>h.housingLoans??[]).filter(l=>l.start+l.term>=m&&!paid.has(loanKey(l)))
  const loans=plannedLoans(activeLoans,m,i?[]:g.payoffs??[])
  const housingDue=housingPayment(loans,m)
  const newLoans=chosen.flatMap(q=>q.housingLoan?[q.housingLoan]:[])
  const streetDue=work.finished.filter(w=>w.started<m).reduce((n,w)=>n+(w.installment??0),0)
  const installment=highwayDue+streetDue+housingDue
  const cost=chosen.reduce((n,o)=>n+o.price,installment),reserve=chosen.reduce((n,o)=>n+o.liability,0)
  const held=g.opening.holds?.filter(h=>h.account===seat.account).reduce((n,h)=>n+h.amount,0)??0
  const people=g.opening.households!.filter(h=>h.home.seat===seat.id).reduce((n,h)=>n+h.size,0)
  // Base services include automatic utilities. Building upkeep is charged separately.
  const service=serviceBill(g.balance,serviceCost(g),people,work.live.servicePlaces)
  const fixed=(!i&&parkGame(g)?(g.balance?.base??50)*100:80500)
  const sharedSaving=!i&&g.campaign?Math.min(fixed,boroughs(g).filter(b=>b.joined).length*(g.campaign.stage>=3?5000:2500)):0
  const growthBill=growthCosts(g,i,people)
  const base=growthBill+fixed-sharedSaving+service.total+jobSupport(g,i)+
    (g.publicPay?publicPremium(work.live,i?50:g.publicPay):0)
  const bills=base+work.live.upkeep
  const rescues=orders.filter(isRecovery)
  if(rescues.length>1)throw Error('Choose only one recovery offer.')
  const rescueCash=rescues.length?recoveryOffers[rescues[0]].amount:0
  const free=g.opening.balances[seat.account]+rescueCash-cost-reserve-held-bills
  const funding=i?0:projectCredit(g,bridge(g))
  const spendable=free+funding
  const noExtraCost=!i&&newDeals(g)&&!reserve&&chosen.every(q=>!q.price&&!q.project)&&free+bridge(g)>=0
  if(spendable<0&&chosen.length&&!noExtraCost)throw Error('Keep enough cash for bills. Short by $'+(-spendable/100).toFixed(2)+'.')
  return {...work,growthBill,service,spendable,funding,sharedSaving,transfersHome,chosen,cost,reserve,held,base,bills,free,co,rescueCash,installment,streetDue,highwayDue,highwayNext,housingDue,newLoans,loans:[...loans,...newLoans]}
}

function rival(g:Game,i:number){
  const m=g.opening.turn
  if(competing(g)){
    const chosen:string[]=[]
    for(const id of regionalPriorities(g,i,names)){
      try{draft(g,[...chosen,id],i)}catch{continue}
      chosen.push(id)
      if(chosen.length===actionLimit(g,i))break
    }
    return chosen
  }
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
  const defense=g.rivalry?.notice?.target===i&&g.opening.seed%3!==0
  const bid=g.rivalry?.recruitment?.target===i
  for(const move of [defense?'stayLocal':'',bid?'bid-0':''])if(move){
    try{draft(g,[...orders,move],i);orders.push(move)}catch{ /* no qualifying streak or funds */ }
  }
  return orders
}

export function closeMonth(input:Game,orders:string[],tax:number):Game{
  if(input.finished||(!input.taxes&&![6,9,12].includes(tax)))throw Error('Invalid month or tax')
  if(input.taxes){
    checkRate(tax)
    checkRate(input.taxes.sales)
    checkRate(input.taxes.services)
  }
  const months=finalMonth(input)
  const g=structuredClone(input),o=g.opening,m=o.turn,people=o.households!
  if(parkGame(g)&&!input.taxes&&m<=2&&tax!==9)throw Error('Wage tax opens in month 3.')
  const bid=bidMonth(g)
  const plans=ids.map((_,i)=>draft(g,i?rival(g,i):orders,i))
  if(g.publicPay&&plans[0].free+bridge(g)<0)throw Error(g.campaign?'Bills exceed cash and bank credit. Choose a recovery offer in Money before submitting.':'Lower public pay in Jobs to cover this month’s bills.')
  if(g.payoffs?.length&&plans[0].free<0)throw Error('Remove an early payoff or free up cash before submitting.')
  const news:string[]=[]
  const busOrder=orders.find(id=>id.startsWith('bus-'))
  if(busOrder)g.campaign!.transit={target:Number(busOrder.slice(4)),start:m,end:m+5}
  const transit=g.campaign?.transit
  const bus=transit&&m<=transit.end?{target:transit.target,incoming:0,outgoing:0,local:0}:undefined
  const leaseChoice=orders.find(o=>o.startsWith('lease-'))
  if(leaseChoice)signEmployer(g,leaseChoice,news,g.rivalry?.borough?.target===0?g.rivalry.borough.tax:tax,names)
  for(const f of activeEmployers(g))if(f.end===m)news.push('Employer · '+f.name+' finishes this month. Check Business for new contracts.')
  const rivalOrders=plans.map(p=>p.chosen.map(q=>q.id))
  // Resolve simultaneous counterbids by the larger held share count, then a seeded tie break.
  const bidders=rivalOrders.flatMap((list,i)=>list.some(id=>id.startsWith('bid-'))?[i]:[])
  if(bidders.length>1){
    const power=(i:number)=>(g.history.at(-1)?.competition?.find(p=>p.rival===names[i]&&p.origin===names[Number(rivalOrders[i].find(id=>id.startsWith('bid-'))!.slice(4))])?.held??0)+roll(o.seed,m,'bid',i)
    const winner=bidders.sort((a,b)=>power(b)-power(a))[0]
    for(const i of bidders)if(i!==winner){
      rivalOrders[i]=rivalOrders[i].filter(id=>!id.startsWith('bid-'))
      plans[i]=draft(g,rivalOrders[i],i)
    }
    news.push('Control · Competing bids. '+names[winner]+' won priority. The other reserve was released.')
  }
  if(competing(g))beginRegionalPlans(g,rivalOrders,names,news)
  const hire=orders.find(id=>id.startsWith('hire-'))
  if(hire){
    const target=Number(hire.slice(5))
    g.rivalry??={}
    g.rivalry.recruitment={target,until:Math.min(months,m+campaignMonths-1)}
    news.push('Control · Two-way hiring with '+names[target]+' through Month '+g.rivalry.recruitment.until+'.')
  }
  const rateOrder=orders.find(id=>id.startsWith('rate-'))
  if(rateOrder&&g.rivalry?.borough){
    const [target,value]=rateOrder.slice(5).split('-').map(Number)
    if(value===undefined)g.rivalry.borough.tax=target
    else boroughs(g).find(b=>b.target===target)!.tax=value
  }
  for(const id of orders.filter(id=>id.startsWith('join-'))){
    const region=boroughs(g).find(b=>b.target===Number(id.slice(5)))!
    region.joined=true
    news.push('Control · '+names[region.target]+' joined the hiring network. Shared service savings begin next month.')
  }
  if(g.rivalry?.borough?.target===0)tax=g.rivalry.borough.tax
  const removals=orders.filter(id=>id.startsWith('replace-')).map(id=>id.slice(8))
  if(removals.length){
    const map=o.seats[0].neighborhood!
    for(const move of plans[0].transfersHome){
      const h=people.find(h=>h.id===move.id)!
      h.home={seat:'A',building:move.building,unit:move.unit}
      news.push('Redevelopment · '+h.size+' residents rehoused at '+parcelAddress(map.buildings.find(b=>b.id===move.building)!)+' with their existing housing payment.')
    }
    // Charge final upkeep by clearing after settlement. Exclude these homes from incoming moves.
    news.push('Redevelopment · '+removals.length+' properties cleared. Land opens next month. Loans continue.')
  }
  const month=structuredClone(o)
  const rescue=recoveryState(g),deal=orders.find(isRecovery)
  const blackMarket=deal==='illicit'||rescue.active
  const caught=rescue.active&&rescue.age===2&&roll(o.seed,m,'inspection')<1/3
  if(deal){
    const income=plans[0].rescueCash
    month.balances[deal==='partner'?'town-B':'buyer']-=income
    month.balances['town-A']+=income
    news.push('Recovery · '+recoveryOffers[deal].name+' brought in '+dollars(income)+'.')
  }
  if(blackMarket)news.push('Recovery · Black market stalls hurt trust and make local shops less attractive.')
  if(rescue.active&&rescue.age===2)news.push(caught?'Recovery · Inspectors shut the stalls. A $450 fine was added to bank debt.':'Recovery · The stalls closed without a fine.')
  // Revised rules: the bank advances a gap within the town's credit limit, for a 10% fee.
  // The town repays from spare cash at the start of a later month. Nothing here is a choice to hide:
  // the advance and the amount owed are reported the month they happen.
  if(revised(o)){
    const town=g.towns[0],spare=plans[0].free
    if(spare<0){
      town.debt=(town.debt??0)+Math.round(-spare*1.1)
      month.balances['town-A']-=spare
      if(g.campaign)month.balances.bank+=spare
      news.push('The bank advanced '+dollars(-spare)+' to cover this month’s costs. The town now owes '+dollars(town.debt)+'.')
    }else if(town.debt){
      const paid=Math.min(town.debt,spare)
      town.debt-=paid
      month.balances['town-A']-=paid
      if(g.campaign)month.balances.bank+=paid
      if(paid)news.push('Repaid '+dollars(paid)+' of the bank advance.'+(town.debt?' '+dollars(town.debt)+' is still owed.':' The advance is cleared.'))
    }
  }

  const regionTax=(i:number)=>boroughs(g).find(b=>b.target===i)?.tax??(i?competing(input)?competingTax(input,i):revised(o)&&g.towns[i].cut?6:[9,9,6,9][i]:tax)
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
      (9-(competing(g)?regionTax(i):i?g.towns[i].cut?6:[9,9,6,9][i]:tax))/3+roll(o.seed,m,'contract',i)*3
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
    t.tax=regionTax(i)
    for(const q of p.chosen)if(q.id==='music'||q.id==='museum'||q.id==='office')t[q.id]=true
    if(p.chosen.some(q=>q.id==='millLater')){
      t.firm={id:'mill',opens:m+3}
      news.push('Workshop · The mill will pay for setup. Hiring starts in M'+(m+3)+'.')
    }
    for(const q of p.chosen)if(isFirm(q.id)){
      t.firm={id:q.id,opens:m+1}
      news.push('Workshop · '+firms[q.id].name+' signed. Hiring starts in M'+(m+1)+'.')
    }
    if(!i&&newDeals(g))t.crew=orders.includes('cleanup')
    if(p.co)t.lease=m+1
    if(p.co?.id==='shareShop')t.sharedShop=true
    if(p.chosen.some(q=>q.id==='depot')){
      t.depot=m+1
      news.push('Business · Parcel depot signed. Hiring starts next month.')
    }
    if(t.lease===m){t.tenant='Co-op';delete t.lease}
    if(p.chosen.some(q=>q.id==='guarantee'))t.guarantee=true
    t.work=p.pending
    t.trips=[]
    // Completed projects have already been funded. Submit those alongside
    // paid starts, counting only the starts against this month's actions.
    const completion:Offer[]=p.finished.filter(w=>w.started<m).map(w=>({
      id:'finish-'+w.id,actions:1,price:w.installment??0,liability:0,recipient:'contractor',project:w.project
    }))
    if(p.housingDue){
      completion.push({id:'housing-payment',actions:1,price:p.housingDue,liability:0,recipient:'contractor'})
      news.push('Housing loan · Paid '+dollars(p.housingDue)+' this month.')
    }
    for(const l of p.newLoans)news.push('Housing loan · '+l.name+' · Borrowed '+dollars(l.principal)+'. Repay '+dollars(l.total)+' over M'+(m+1)+'–'+(m+l.term)+'.')
    if(p.highwayDue){
      completion.push({id:'highway-payment',actions:1,price:p.highwayDue,liability:0,recipient:'contractor',project:undefined})
      news.push('Highway installment paid · '+dollars(p.highwayDue)+'.')
    }
    if(p.highwayNext)news.push('Highway installment due M'+(m+1)+' · '+dollars(p.highwayNext)+'.')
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
  let rentIncome=0,property=0,visits=0,delivered=0
  const jobsAvailable=ids.map(()=>0),officeOpen=ids.map(()=>false)
  const sales=[0,0,0,0],turnover=[0,0,0,0]
  const treasury=(i:number)=>o.seats[i].account
  const stores=projects.map((d,i)=>retailSites(d,!!g.towns[i].tenant,locals[i].reduce((n,h)=>n+h.size,0)))
  const active=(i:number)=>stores[i].length>0
  const reach=stores.map((list,i)=>retailDraw(list)+(runningPlan(g,i,'shops')?1.3:0))
  const visitorReceipts=ids.map(()=>0)
  const localWorkers=ids.map(()=>0)
  const distance=projects.map(walks)
  const shopRows=stores[0].map(b=>({id:b.id,name:b.id==='market'?g.towns[0].tenant:growthTypes[growthType(b.id)!].name,sales:0,visitors:0,buyers:0,tax:0}))
  const trip=(i:number,from:string,to:string)=>g.towns[i].trips.push({id:'trip'+g.towns[i].trips.length,from,to})
  const regional=economic(o)?regionalMarket(g):undefined
  const seller=(i:number)=>regional?shopAccount(ids[i]):'shops'
  const commuters:string[]=[]
  let visitingSales=0,aid=0,shortStock=0
  const expenses:Record<string,{bills:number;unmet:number;serviceTax?:number}>={}
  let serviceTax=0,shopRebatePaid=0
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
  const delays=ids.map((_,i)=>runningPlan(g,i,'backup')?0:eventLabor(g,i,false).lost??0)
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
      const owed=propertyDue(g,h.home.building,i)-credit
      if(regional)transfers.push({id:'housing-'+h.id,from:h.account,to:'housing',amount:g.payments![h.id]})
      if(owed){
        transfers.push({id:'property'+h.id,from:h.account,to:treasury(i),amount:owed})
        if(!i)property+=owed
      }
      const destinations=ids.map((dest,k)=>route(ids[i],dest)&&active(k)?
        4+reach[k]+transitAppeal(bus?.target,i,k)+(8-salesRate(g,k))*.12+(k===i?(event?.id==='festival'?.2:1.6):0)+(policy(k)==='fair'?2.2:policy(k)==='shuttle'?1.6:policy(k)==='pool'?-.7:0)+(g.towns[k].tenant==='Grocer'?1:0)+(has(k,'park')?1:0):-100)
      // Last month's commute can make a shop convenient. It never creates another purchase.
      const workplace=input.rivalry?.workplaces?.[h.account]
      if(workplace!==undefined&&workplace!==i&&route(ids[i],ids[workplace])&&active(workplace))destinations[workplace]+=2.4
      // A strained household favors a reachable local shop to avoid an extra trip.
      if(stressed(g.strain?.[h.id])&&active(i))destinations[i]+=2
      if(blackMarket&&active(0))destinations[0]-=1.6
      if(guests.has(h.id)&&active(0))destinations[0]+=1.5
      const usual=choose([...destinations,2.3],h.id+'shop')
      if(impact.shop&&active(0))destinations[0]-=2
      const k=impact.shop?choose([...destinations,2.3],h.id+'shop'):usual
      let price=localRules(o)?shopping(g,h,g.towns[i].tax,m,credit,i,k):2500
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
        const budget=expensesFor(g,h,g.towns[i].tax,credit,i,k)
        const checkout=k<4?price*(100+salesRate(g,k))/100:0
        const backupFood=Math.max(0,budget.grocery-checkout)
        const bills=budget.bills+backupFood
        expenses[h.id]={bills,...(budget.serviceTax?{serviceTax:budget.serviceTax}:{}),unmet:Math.max(0,budget.need-bills-checkout)}
        if(budget.serviceTax){
          transfers.push({id:'service-tax-'+h.id,from:h.account,to:treasury(i),amount:budget.serviceTax})
          if(!i)serviceTax+=budget.serviceTax
        }
        if(budget.bills>budget.serviceTax)transfers.push({id:'essentials-'+h.id,from:h.account,to:providerAccount(ids[i]),amount:budget.bills-budget.serviceTax})
        if(backupFood)transfers.push({id:'food-'+h.id,from:h.account,to:'suppliers',amount:backupFood})
      }
      if(usual===0&&k!==0&&price){
        diverted++
        displacedTax+=retailReceipt(shopping(g,h,g.towns[i].tax,m,credit,i,0),salesRate(g),!!shopRebate(g.towns[0],m-bid)).tax
      }
      if(k<4&&price){
        const store=stores[k].length===1?stores[k][0]:stores[k][choose(stores[k].map(b=>
          (b.improved ? .8 : 0)+(k===i?8/(3+distance[k](h.home.building,b.id)):0)),h.id+'store')]
        const receipt=retailReceipt(price,salesRate(g,k),store.id==='market'&&!!shopRebate(g.towns[k],m-bid))
        if(!k){
          shopRebatePaid+=receipt.rebate
          const row=shopRows.find(r=>r.id===store.id)!
          row.sales+=price;row.buyers++;row.tax+=receipt.tax
          if(i)row.visitors+=price
        }
        purchases.push({id:h.id,buyer:h.account,seller:seller(k),destination:treasury(k),site:store.id,price:receipt.price,tax:receipt.tax})
        if(bus){
          if(!i&&!k)bus.local+=price
          if(bus.target&&i===bus.target&&!k)bus.incoming+=price
          if(bus.target&&!i&&k===bus.target)bus.outgoing+=price
        }
        sales[k]++
        turnover[k]+=price
        if(i!==k)visitorReceipts[k]+=price
        if(k===0&&i!==0){visits++;visitingSales+=price}
        if(k!==i)trip(i,h.home.building,'outside')
        trip(k,k===i?h.home.building:'outside',store.id)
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
  const campaign=campaignActive(g)
  if(g.rivalry)g.rivalry.workplaces={}
  const hired=ids.map(()=>({minutes:0,total:0,count:0,approval:0}))
  let labor:Summary['jobs']
  for(const [i,families] of locals.entries()){
    const t=g.towns[i]
    if(g.publicPay){
      const target=campaign?.target
      const joined=boroughs(g).some(b=>b.target===i&&b.owner===0&&b.joined)
      const destination=joined?0:target&&(i===target?0:i===0?target:undefined)
      const exchange=destination!==undefined&&route(ids[i],ids[destination])&&
        (active(destination)||g.towns[destination].depot||g.towns[destination].firm)
      const boost=i===target&&orders.includes('wageBoost')
      const recruiting=exchange?{name:names[destination!],limit:campaign?.sponsor?(i?7:14):i?12:7,
        pay:boost?390:campaign?.sponsor?(i?325:350):i?340:325}:undefined
      const result=employment(families,projects[i],[...plans[i].finished,...plans[i].pending],
        t.tax,i?50:g.publicPay,active(i)?sales[i]:0,!!travel[i].development?.regionalAccess,treasury(i),localRules(o),m,turnover[i],input.towns[i].office?o.seed:undefined,!economic(o)?undefined:{...localMarket(g,i,turnover[i],families,false,plans[i].chosen.some(q=>q.id==='packing'||q.id==='dispatch'),false,retailJobs(stores[i]))!,recruit:recruiting,defend:rivalOrders[i].includes('stayLocal')})
      const summary=result.summary
      localWorkers[i]=summary.local
      hired[i]={minutes:summary.awayMinutes,total:summary.paidMinutes,count:summary.slots.find(s=>s.sector==='exchange')?.filled??0,
        approval:Math.round(100*(1-summary.unemployed/Math.max(1,summary.workers)))}
      if(recruiting)for(const account of result.visitingWorkers)g.rivalry!.workplaces![account]=destination!
      if(boost)news.unshift('Control · Wage offer paid for '+names[i]+'. '+hired[i].count+' of 12 offers accepted this month.')
      if(recruiting)news.push('Control · '+hired[i].count+' workers from '+names[i]+' took jobs in '+recruiting.name+'.')
      if(eventRules(o))t.rentReceived=families.reduce((n,h)=>n+g.payments![h.id],0)
      commuters.push(...result.commuters)
      if(regional&&active(i)){
        const {rent,supplies}=shopCosts(o.balances[seller(i)],turnover[i],regional)
        const share=townRent(g.balance,turnover[i],rent)
        if(!i)rentIncome=share
        if(share)transfers.push({id:'town-rent'+i,from:seller(i),to:treasury(i),amount:share})
        if(rent>share)transfers.push({id:'rent'+i,from:seller(i),to:'maintenance',amount:rent-share})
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
        if(rebateActive(t.deal,m-bid))news.push('Grocer tax rebate · '+dollars(shopRebatePaid)+' retained by the business. '+(12-m+bid)+' months remaining.')
      }
      plans[i].base-=result.summary.savings
      plans[i].bills-=result.summary.savings
      if(eventRules(o)){
        const publicWages=result.shifts.filter(s=>s.employer==='maintenance'&&!s.localContract).reduce((n,s)=>n+s.gross,0)
        t.upkeepReceived=Math.max(0,plans[i].bills-plans[i].growthBill-jobSupport(input,i)-publicWages)
      }
      if(localRules(o)){
        t.jobless=result.summary.unemployed
        t.strain=t.jobless*2>result.summary.workers?(t.strain??0)+1:0
        if(householdRules(o))t.benefits=t.strain<2?[]:families.flatMap(h=>{
          const missed=Math.min(2,h.size)-result.shifts.filter(s=>s.worker===h.account).length
          return missed?[{account:h.account,amount:missed*supportRate(g)}]:[]
        })
      }
      if(!i){
        labor=result.summary
        const localBuyers=new Set(purchases.filter(p=>p.destination===treasury(0)&&p.price>0).map(p=>p.buyer))
        labor.spentHere=result.betterOffers.filter(account=>localBuyers.has(account)).length
        delete t.crew
      }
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
      .filter(a=>(i||!removals.includes(a.building))&&!locals[i].some(h=>h.home.building===a.building&&h.home.unit===a.unit)):[]))
  if(householdRules(o)){
    g.lastEarnings=Object.fromEntries(people.map(h=>[h.id,shifts.filter(s=>s.worker===h.account).reduce((n,s)=>n+s.gross-s.withheld,0)]))
  }
  if(regional)g.commuters=commuters
  const trading=active(0)
  const appeal=g.towns.map((t,i)=>(active(i)?2:0)+(has(i,'park')?2:0)+(9-t.tax)*.55+
    (cooled(i)?1:0)+(has(i,'duplex')?1.4:0))
  const motives:Record<string,string>={}
  const surroundings=living(o)?projects.map((d,i)=>({walk:shoppingWalks(d,stores[i]),tax:g.towns[i].tax,shop:active(i),work:jobsAvailable[i],
    blackMarket:!i&&blackMarket,roadwork:i?undefined:impact.homes,office:officeOpen[i],music:!!g.towns[i].music||policy(i)==='fair',museum:!!g.towns[i].museum})):[]
  if(living(o)){
    const employed=new Set(shifts.map(s=>s.worker))
    g.workers=people.filter(h=>employed.has(h.account)).map(h=>h.id)
  }
  const prices=regional?projects.map((d,i)=>homeValues(d,locals[i],active(i),regional,id=>propertyDue(g,id,i))):[]
  const quote=(i:number,id:string)=>prices[i].find(b=>b.building===id)!.payment
  const changes:Record<string,number>={}
  if(living(o))for(const h of people){
    const delta=(benefits.get(h.account)??0)+(relief.credits[h.id]??0)-(expenses[h.id]?.bills??0)
      -propertyDue(g,h.home.building,ids.indexOf(h.home.seat))-(g.payments?.[h.id]??0)
      +(regional?shifts.filter(s=>s.worker===h.account).reduce((n,s)=>n+s.gross-s.withheld,0):0)
      -purchases.filter(p=>p.buyer===h.account).reduce((n,p)=>n+p.price+p.tax,0)
    changes[h.id]=delta
    if(g.strain)g.strain[h.id]=nextStrain(g.strain[h.id]??0,delta,expenses[h.id].unmet)
  }
  const profiles=competing(g)?projects.map((d,i)=>livingConditions(g,i,d,locals[i],surroundings[i].walk,jobsAvailable[i],
    shifts.filter(s=>s.home===treasury(i)).reduce((n,s)=>n+s.gross-s.withheld,0),i?[]:impact.homes,!i&&blackMarket,!!delays[i])):[]
  const conditions=profiles[0]?.summary(b=>propertyDue(g,b))
  const choices=profiles.length?surroundings.map((s,i)=>({...s,conditions:profiles[i].at})):surroundings
  const candidates=living(o)?rankMoves(people,ids,population,projects.map(p=>p.servicePlaces),empty,route,choices,o.seed,g.workers!,
    h=>o.balances[h.account]+changes[h.id],(b,i)=>propertyDue(g,b,i),Math.min(g.campaign?6:Infinity,months-m),regional?{current:g.payments!,quote,strain:g.strain}:undefined):people.map(h=>{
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
      const saved=g.payments![h.id]+propertyDue(g,h.home.building,i)-quote(k,building)-propertyDue(g,building,k)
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
    const offer=(i:number)=>revised(o)?(9-g.towns[i].tax)/3+(g.towns[i].strain?0:1):0
    const proposed=plans[0].chosen.map(q=>q.id).find(incentive)
    const scores=locals.map((group,i)=>has(i,'market')&&(i||!removals.includes('market'))?(parkGame(g)?Math.min(3,group.length):group.length)+(g.towns[i].guarantee?4:0)+offer(i)+(i?0:bidStrength(proposed,population[0],labor?.unemployed??0)*(proposed==='rebate'?Math.min(1.25,salesRate(g)/8):1)):-100)
    const winner=revised(o)?scores.map((v,i)=>v+roll(o.seed,m,'tenant',i)/2).reduce((best,v,i,a)=>v>a[best]?i:best,0):choose(scores,'tenant')
    g.towns[winner].tenant='Grocer'
    if(proposed){
      if(!winner)g.towns[0].deal=proposed
      news.push(packages[proposed].name+(winner?' declined. No payment due.':' accepted. '+packages[proposed].detail))
    }
    news.unshift(names[winner]+' secured the grocer for month '+(bid+1)+'. '+(scores.filter(s=>s===scores[winner]).length>1?'A draw settled equal offers.':living(o)?'The strongest combined offer won.':'The supply guarantee tipped the bid.'))
  }
  // Revised rules report the takeover dependence test each month, in both directions.
  // One shared close of evidence drives the streaks, bid window and independence.
  const pressure:Pressure[]=[],competition:Pressure[]=[]
  if(revised(o))for(let i=1;i<ids.length;i++){
    const t=g.towns[i]
    const movedTo=(a:number,b:number)=>moves.filter(v=>v.to.seat===ids[b]&&locals[a].some(h=>h.id===v.household))
      .reduce((n,v)=>n+people.find(h=>h.id===v.household)!.size,0)
    t.gone=[...(t.gone??[]),movedTo(i,0)].slice(-closesRequired)
    t.took=[...(t.took??[]),movedTo(0,i)].slice(-closesRequired)
    const measure=(from:number,to:number,left:number[])=>{
      const spent=purchases.filter(q=>locals[from].some(h=>h.account===q.buyer))
      const basket=(q:Purchase)=>!newDeals(g)?q.price:Math.round((q.price+q.tax)*100/(100+salesRate(g,q.destination===treasury(0)?0:1)))
      const total=spent.reduce((n,q)=>n+basket(q),0),there=spent.filter(q=>q.destination===treasury(to)).reduce((n,q)=>n+basket(q),0)
      const lost=left.reduce((n,v)=>n+v,0),base=population[from]+lost-left.at(-1)!
      const row={origin:ids[from],rival:ids[to],people:{numerator:lost,denominator:base,share:base?lost/base:null},
        spending:{numerator:there,denominator:total,share:total?there/total:null},work:campaign?.target===i||from===i&&boroughs(g).some(b=>b.target===i&&b.joined)?{
          numerator:hired[from].minutes,denominator:hired[from].total,share:hired[from].total?hired[from].minutes/hired[from].total:null}:null}
      return {row,held:measuresHeld(row).length}
    }
    const on=measure(i,0,t.gone),from=measure(0,i,t.took)
    if(i===1&&partnerActive(input,orders)){
      from.held=Math.min(3,from.held+1)
      news.push('Recovery · Millbrook holds one influence point through its investment.')
    }
    t.pressed=on.held>=measuresRequired?(t.pressed??0)+1:0
    t.pressing=from.held>=measuresRequired?(t.pressing??0)+1:0
    for(const [m2,a,b,closes] of [[on,i,0,t.pressed],[from,0,i,t.pressing]] as const){
      competition.push({evidence:m2.row,work:m2.row.work?.share??null,minutes:m2.row.work?.numerator,totalMinutes:m2.row.work?.denominator,
        hires:m2.row.work?hired[a].count:0,approval:hired[a].approval,spent:m2.row.spending.numerator,origin:names[a],rival:names[b],people:m2.row.people.share,spending:m2.row.spending.share,held:m2.held,closes})
      if(!m2.held)continue
      pressure.push(competition.at(-1)!)
      const pct=(v:number|null)=>v===null?'no data':Math.round(v*100)+'%'
      // Tell the player about pressure on their own town early, and about their pull on a rival once it qualifies.
      if(m2.held>=measuresRequired||!a)news.push(names[b]+' draws '+pct(m2.row.spending.share)+' of shop spending by '+names[a]+' households and '+pct(m2.row.people.share)+' of their residents: '+m2.held+' of 3 takeover measures'+(closes?', '+closes+' of '+closesRequired+' months in a row.':'.')+(newDeals(g)?'. See Expand.':' Takeovers are not enabled in this rehearsal.'))
    }
  }
  if(newDeals(g)){
    resolveControl(g,names,rivalOrders,competition,news,due,hired.map(r=>r.approval))
    if((g.campaign||!g.rivalry?.borough)&&!g.rivalry?.notice&&m<months){
      for(const row of competition)if(!boroughs(g).some(b=>names[b.target]===row.origin&&names[b.owner]===row.rival)&&row.closes===closesRequired&&row.evidence&&measuresHeld(row.evidence).length>=measuresRequired)
        news.unshift('Control · '+(row.rival===names[0]?'You can bid for '+row.origin+' in Expand.':row.rival+' can now bid for your town. Check Expand.'))
    }
  }
  const blocked:Barrier[]=[]
  const admission=removals.length?develop({...projects[0].map,buildings:projects[0].map.buildings.filter(b=>!removals.includes(b.id))},[]):projects[0]
  const arrivals=parkGame(g)?settleApplicants(o,house(state.plans,people,moves),admission,news,active(0),blocked):[]
  if(living(o))for(const h of arrivals){
    const steps=surroundings[0].walk(h.home.building,'park')
    motives[h.id]='The home had room for everyone.'+(steps<=4?' The park is a short walk away.':'')
  }
  if(g.campaign){
    const entrant=regionalArrival(g,house(state.plans,people,moves),projects,jobsAvailable)
    if(entrant){
      arrivals.push(entrant.family)
      news.push('Region · '+names[entrant.i]+' attracted '+entrant.family.size+' new residents to a vacant home.')
    }
  }
  const paidPartner=partnerActive(input,orders)?partnerCut(labor?.withheld??0):0
  if(paidPartner){
    // Split settled wage receipts after payroll. Bills cannot draw on this month's income.
    news.push('Recovery · Millbrook received '+dollars(paidPartner)+' of wage tax.')
  }
  const crewPay=(labor?.slots.find(s=>s.sector==='cleanup')?.filled??0)*4000
  if(crewPay){
    transfers.push({id:'crew-pay',from:'employers',to:treasury(0),amount:crewPay})
    news.push('Recovery · Cleanup crews earned the town '+dollars(crewPay)+'.')
  }
  if(caught)g.towns[0].debt=(g.towns[0].debt??0)+45000
  state=apply(state,{kind:'settle',activity:{shifts,purchases},transfers,due,moves,arrivals},hash)
  const r=treasuryReport(state,'A')
  const operations=plans[0].bills
  const net=serviceTax+rentIncome+property+r.taxes.wages-paidPartner+r.taxes.sales-operations
  const other=r.closing.cash-r.opening.cash-net+r.payments.orders
  for(const challenge of r.challenges??[])news.push('Northgate · '+challenge.outcome+' · '+challenge.gained+' gained, '+challenge.lost+' lost. '+(challenge.outcome==='failed'?'Northgate received $'+challengeFee(g).toLocaleString('en-US')+'.':challenge.outcome==='won'?'Fee held pending the payout rule.':'Ends month '+challenge.end+'.'))
  const prior=develop(input.opening.seats[0].neighborhood!,[])
  const openingResidents=locals[0].reduce((n,h)=>n+h.size,0)
  const mapNow=plans[0].live.map
  const landArea=mapNow.width*mapNow.height-(mapNow.reserved?.length??0)
  const developed=landArea-plans[0].live.vacantLots
  g.history.push({...(living(o)?{motives}:{}),...(revised(o)?{pressure}:{}),supportReserve:supportReserve(input,labor),support:jobSupport(input),blocked,openingResidents,arrivals:[],departures:0,developed,added:prior.vacantLots-plans[0].live.vacantLots,
    ...(commerceRules(o)?{landArea}:{}),completed:plans[0].finished.map(w=>w.id),jobs:labor,...monthlyCosts(plans[0]),events:[],month:m,residents:r.housing!.residents,cash:r.closing.cash-paidPartner,net,...(rentIncome?{rentIncome}:{}),property,tax:r.taxes.wages-paidPartner,
    sales:r.taxes.sales,...(g.taxes?{serviceTax}:{}),operations,projects:r.payments.orders,other,news,visits,delivered,orders:[...orders]})
  g.opening=nextOpening(state,o.seats,hash)
  if(paidPartner){
    g.opening.balances[treasury(0)]-=paidPartner
    g.opening.balances[treasury(1)]+=paidPartner
  }
  // The hold was required at cutoff. Release it before next planning if the grocer declined.
  const lost=orders.find(incentive)
  if(m===bid&&lost&&!g.towns[0].deal)
    g.opening.holds=g.opening.holds?.filter(h=>h.id!==JSON.stringify([o.match,bid,'A',lost]))
  const district=g.opening.seats[0].neighborhood!
  district.buildings=district.buildings.filter(b=>!removals.includes(b.id))
  g.towns[0].trips=g.towns[0].trips.filter(t=>!removals.includes(t.from)&&!removals.includes(t.to))
  for(const b of district.buildings)if(orders.includes('improve-'+b.id)){
    b.improved=true
    b.upkeep+=b.type==='clinic'?3000:1500
    if(b.type==='clinic')b.servicePlaces+=16
    news.push('Upgrade · '+parcelAddress(b)+' opens next month with '+(b.type==='clinic'?'16 more service places.':b.id==='workshop'?'two more workshop positions.':'more retail capacity.'))
  }
  for(const q of plans[0].chosen)if(q.id.startsWith('clear-')){
    const town=g.opening.seats[0].neighborhood!
    town.buildings=town.buildings.filter(b=>b.id!==q.id.slice(6))
    news.push('Cleared '+q.id.slice(6)+'. Its land is free and its upkeep ends.')
  }
  const parcel=orders.find(id=>id.startsWith('land-'))
  if(parcel){
    const land=grantDistrict(g,parcel.slice(5))
    const enlarged=develop(g.opening.seats[0].neighborhood!,[])
    const current=enlarged.map.width*enlarged.map.height-(enlarged.map.reserved?.length??0)
    g.history.at(-1)!.landArea=current
    news.push('Growth · '+land.name+' acquired. Extend a street into '+land.range+'.')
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
  if(input.rivalry?.borough){
    const receipts=ids.map((id,i)=>{
      const {taxes}=treasuryReport(state,id)
      return taxes.wages+taxes.sales+(i?0:property+serviceTax-paidPartner)+
        (i?transfers.filter(t=>t.to===treasury(i)&&t.id.startsWith('property')).reduce((n,t)=>n+t.amount,0):0)
    })
    const income=shareReceipts(input,g,receipts,names,news)
    settled.boroughIncome=income
    settled.net+=income
    settled.cash+=income
  }
  if(paidPartner)settled.partnerPayment=paidPartner
  if(plans[0].rescueCash)settled.rescueCash=plans[0].rescueCash
  if(blackMarket)settled.blackMarket=true
  const bankChange=month.balances['town-A']-input.opening.balances['town-A']-plans[0].rescueCash
  if(bankChange)settled.bankChange=bankChange
  if(conditions){
    settled.regional={conditions,cost:plans[0].growthBill,table:ids.map((id,i)=>({
      residents:0,local:localWorkers[i],visitors:visitorReceipts[i],arrivals:0,departures:0,
      orders:plans[i].chosen.map(c=>c.id),decisions:plans[i].chosen.map(c=>c.name),tax:g.towns[i].tax
    }))}
  }
  if(bus){
    settled.bus=bus
    const trade=bus.target?names[bus.target]+' shoppers spent '+dollars(bus.incoming)+' here. Your residents spent '+dollars(bus.outgoing)+' there.':'Local households spent '+dollars(bus.local)+' here.'
    news.push('Transit · '+trade+(m===transit!.end?' Bus service ended.':''))
  }
  if(eventRules(o))settled.competition=competition
  if(plans[0].installment)settled.installments=plans[0].installment
  if(plans[0].newLoans.length)settled.housingLoans=plans[0].newLoans
  if(g.payoffs?.length){
    settled.paidLoans=g.payoffs
    for(const l of plans[0].loans)if(g.payoffs.includes(loanKey(l)))
      news.push('Housing loan · '+l.name+' at '+l.address+' paid off early for '+dollars(housingPayment([l],m))+'.')
    delete g.payoffs
  }
  if(plans[0].highwayNext)settled.highwayNext=plans[0].highwayNext
  if(parkResult)settled.fundraiser=parkResult
  if(regional){
    const households=householdStatements(locals[0],o,g.opening,shifts,purchases,building=>propertyDue(g,building),g.payments!,householdRules(o)?expenses:undefined,benefits,relief.credits)
    for(const move of moves)g.payments![move.household]=quote(ids.indexOf(move.to.seat),move.to.building)
    for(const h of arrivals)g.payments![h.id]=quote(ids.indexOf(h.home.seat),h.home.building)
    for(const h of g.opening.households!)if(motives[h.id])
      motives[h.id]+=' Housing costs '+dollars(g.payments![h.id])+' per month before property tax.'
    const account=seller(0)
    const payroll=shifts.filter(s=>s.employer===account).reduce((n,s)=>n+s.gross,0)
    const rebate=shopRebatePaid
    if(shopRows.length)settled.shops=shopRows
    const shop=trading?shopStatement(o.balances[account],turnover[0],regional,payroll,rebate,aid,g.opening.balances[account]):undefined
    settled.economy={market:regional,listings:prices[0],households,shop,visitingSales,shortStock,tenant:shopRows.map(s=>s.name).join(' + ')}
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
    if(shop)news.push(settled.economy.tenant+' operating '+(shop.profit<0?'loss':'profit')+' of '+dollars(Math.abs(shop.profit))+' before incentives. '+dollars(visitingSales)+' in visitor sales.')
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
      (plans[0].streetDue?' Paid '+dollars(plans[0].streetDue)+'.':''))
  }
  // A household leaving the region keeps its balance. Never reuse its identity or savings.
  if(g.campaign){
    const leaving=g.opening.households!.filter(h=>g.opening.balances[h.account]<(g.payments![h.id]??0)+20000)
    if(leaving.length){
      const accounts=new Set(leaving.map(h=>h.account))
      g.opening.departed=[...(g.opening.departed??[]),...leaving.map(h=>h.id)]
      g.opening.households=g.opening.households!.filter(h=>!accounts.has(h.account))
      for(const t of g.towns)if(t.benefits?.length){
        t.benefits=t.benefits.filter(b=>!accounts.has(b.account))
        t.jobless=t.benefits.reduce((n,b)=>n+b.amount/supportRate(g),0)
      }
      const local=leaving.filter(h=>h.home.seat==='A').reduce((n,h)=>n+h.size,0)
      if(local){
        settled.residents-=local
        news.unshift('Housing · '+local+' residents left the region with less than one housing payment and $200 in reserve.')
      }
    }
  }
  const here=g.opening.households!.filter(h=>h.home.seat==='A')
  settled.arrivals=here.filter(h=>!locals[0].some(old=>old.id===h.id)).map(h=>({building:h.home.building,size:h.size}))
  if(eventRules(o)){
    const outsideIds=new Set(locals.slice(1).flat().map(f=>f.id))
    settled.fromRivals=here.filter(f=>outsideIds.has(f.id)).reduce((n,f)=>n+f.size,0)
  }
  if(settled.regional)settled.regional.table.forEach((row,i)=>{
    const now=g.opening.households!.filter(h=>h.home.seat===ids[i])
    row.residents=now.reduce((n,h)=>n+h.size,0)
    row.arrivals=now.filter(h=>!locals[i].some(old=>old.id===h.id)).reduce((n,h)=>n+h.size,0)
    row.departures=locals[i].filter(h=>!now.some(next=>next.id===h.id)).reduce((n,h)=>n+h.size,0)
  })
  settled.departures=locals[0].filter(h=>!here.some(now=>now.id===h.id)).length
  if(g.campaign){
    settled.controlled=boroughs(g).filter(b=>b.owner===0).length
    advanceStage(g,news)
  }
  if(m<months){
    const next=draft(g.publicPay?{...g,publicPay:50}:g,[])
    const rescueRoom=newDeals(g)&&recoveryState(g).available?Math.max(0,...options(g).filter(o=>isRecovery(o.id)).map(o=>recoveryOffers[o.id as keyof typeof recoveryOffers].amount)):0
    if(next.free+bridge(g)+rescueRoom<0){
      g.shortfall=-next.free-bridge(g)
      news.unshift('Month '+(m+1)+' requires '+((next.bills+next.held+next.installment)/100)+' dollars for services, upkeep, installments and holds before receipts.')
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
  for(const row of g.history.at(-1)?.shops??[])if(row.id!=='market')tenants.push({site:row.id,business:row.name})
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
  return {building,connected,available:connected&&!t.tenant&&!t.lease&&!t.depot,
    name:t.depot?'Parcel depot':t.tenant||'Vacant Business Space',
    status:!building?'No business space':!connected?'No access':t.depot?'Parcel depot':t.tenant|| (t.lease?'Co-op due M'+t.lease:'Vacant')}
}

// One sentence for the budget dialog, matching the rules in force.
export function propertyNote(g:Game){
  if(g.balance)return 'Tax per occupied home · '+['cottage','twostory','threestory','infill','duplex','flats'].map((id,i)=>['Cottage','Two-story','Three-story','Block','Duplex','Apartment'][i]+' $'+propertyDue(g,id)/100).join(' · ')+'.'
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
  if(g.campaign)return campaignScore(g).won?(g.rivalry?.borough?.owner===0?3:2):0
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
