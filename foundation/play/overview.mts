import { conditionLabels,conditionNotes } from './competition.mts'
import { streetExposure } from './streets.mts'
import { develop } from '../core/neighborhood.mts'
import { retailJobSales } from './economy.mts'
import { retailJobs,retailSites,shoppingWalks } from './growth.mts'
import type { Household } from '../core/housing.mts'
import type { Game } from './game.mts'
import { draft,bridge,monthlyEstimate } from './game.mts'
import { finalMonth } from './season.mts'
import { housingPayment } from './housing-loans.mts'

// Display-only age cohorts. The first two people can work under the current labor rules.
export function demographics(homes:Household[],seed:number){
  const ages=[0,0,0,0,0],sizes:Record<number,number>={}
  for(const h of homes){
    sizes[h.size]=(sizes[h.size]??0)+1
    let key=seed
    for(const c of h.id)key=Math.imul(key^c.charCodeAt(0),16777619)
    for(let i=0;i<h.size;i++){
      key=Math.imul(key,1664525)+1013904223
      const v=(key>>>0)%100
      const band=i<2?(v<29?1:v<71?2:v<94?3:4):(v<82?0:v<92?1:4)
      ages[band]++
    }
  }
  return {ages,sizes}
}

export function financeOverview(g:Game,orders:string[]){
  const month=g.opening.turn,closed=g.finished
  const debt=g.towns[0].debt??0,cash=g.opening.balances['town-A']
  // A failed cutoff still has a next bill. Show what was owed, never advance the town.
  const plan=closed&&!g.shortfall?null:draft(closed?{...g,finished:false,publicPay:50}:g,closed?[]:orders)
  const loans=plan?.loans??[]
  const schedule=Array.from({length:Math.max(0,finalMonth(g)-month+1)},(_,k)=>{
    const due=month+k
    const street=k?plan?.pending.filter(w=>w.due===due).reduce((s,w)=>s+(w.installment??0),0)??0:plan?.streetDue??0
    const highway=(k===0?plan?.highwayDue:k===1?plan?.highwayNext:0)??0
    const housing=housingPayment(loans,due)
    return {due,street,highway,housing,total:street+highway+housing}
  }).filter(row=>row.total)
  const free=plan?.free??cash
  const gap=Math.max(0,-free),credit=bridge(g)
  const repayment=plan?Math.min(debt,Math.max(0,free)):0
  const advance=!closed&&gap<=credit?gap:0
  const fee=Math.round(advance*1.1)-advance
  const projectedDebt=debt+advance+fee-repayment
  const outstanding=schedule.reduce((s,r)=>s+r.total,0)
  return {plan,loans,schedule,debt,cash,free,gap,credit,repayment,advance,fee,projectedDebt,outstanding}
}

export function residentOverview(g:Game){
  const households=g.opening.households!.filter(h=>h.home.seat==='A')
  const built=develop(g.opening.seats[0].neighborhood!,[])
  const stores=retailSites(built,!!g.towns[0].tenant,households.reduce((n,h)=>n+h.size,0))
  const walk=shoppingWalks(built,stores),last=g.history.at(-1),jobs=last?.jobs,stats=last?.economy?.standards
  const work=g.towns[0].work.filter(w=>w.phase&&w.due===g.opening.turn)
  const affected=streetExposure(built.map,work.flatMap(w=>w.project.kind==='streetPlan'?w.project.cells:[])).homes
  const people=households.reduce((n,h)=>n+h.size,0)
  const near=(id:string)=>households.filter(h=>walk(h.home.building,id)<=5).length
  const count=households.length,park=near('park'),shops=stores.length?near('market'):0
  const quiet=households.filter(h=>!affected.includes(h.home.building)).length
  const stability=stats?.count?stats.stable/stats.count:null
  const employmentRate=jobs?.workers?1-jobs.unemployed/jobs.workers:null
  const homes=built.map.buildings.filter(b=>b.homes&&built.sites.some(s=>s.id===b.id&&s.connected))
  const vacancies=homes.reduce((n,b)=>n+b.homes,0)-count
  const affordability=stats?.count?stats.affordable/stats.count:null
  const services=people?Math.min(1,built.servicePlaces/people):null
  // Current proxies only. Unknowns never produce a zero or a free perfect rating.
  const factors=[
    ['Housing availability',vacancies+' connected vacancies'],
    ['Affordability',affordability,'Housing and tax ≤30% of take-home pay'],
    ['Job access',employmentRate,'Share of workers employed'],
    ['Earnings',stability,'Households covering costs without savings'],
    ['Mobility',built.regionalAccess?'Ramp open':'Local streets only'],
    ['Road safety',null],['Health',null],['Education',null],['Public safety',null],
    ['Environment',count?quiet/count:null,'Homes clear of scheduled streetwork'],
    ['Public space',count?park/count:null,'Homes within five street steps of the park'],
    ['Basic services',services,'Residents covered by service capacity'],
    ['Culture and belonging',[g.towns[0].music?'Concerts':'',g.towns[0].museum?'Museum':''].filter(Boolean).join(', ')||'No active venues'],
    ['Trust in government',last?.blackMarket?'Black market active last month':null],['Resilience',null]
  ] as const
  const rates=factors.flatMap(([,v])=>typeof v==='number'?[v]:[])
  const baseQuality=!count||!stats?.count||!jobs?.workers?null:Math.min(services!==null&&services<.25?.5:1,rates.reduce((n,v)=>n+v,0)/rates.length)
  const quality=baseQuality===null?null:Math.max(0,baseQuality-(last?.blackMarket?.15:0))
  const conditions=last?.regional?.conditions
  return {people,count,capacity:built.servicePlaces,park,shops,quiet,stability,employmentRate,
    quality:conditions?(last.openingResidents?conditions.quality:null):quality,
    factors:conditions?conditionLabels.map((name,i)=>[name,last.openingResidents?conditions.values[i]:null,conditionNotes[i]] as const):factors,
    ...demographics(households,g.opening.seed)}
}

export function townFlows(h:Game['history'][number]){
  const incoming=h.arrivals.reduce((n,a)=>n+a.size,0)
  const stayed=h.residents-incoming
  const away=h.economy?.households.reduce((n,r)=>n+Math.round(r.away/1.08),0)??0
  const visiting=h.economy?.visitingSales??0
  const local=(h.economy?.shop?.sales??0)-visiting
  return {stayed,incoming,left:h.openingResidents-stayed,rivals:h.fromRivals??0,local,away,visiting,
    localJobs:h.jobs?.local??0,outsideJobs:h.jobs?.outside??0}
}

// Stress test a draft against unchanged demand. Ignore future move-ins, temporary
// construction pay and unannounced events. Show the first payment and worst month.
export function debtOutlook(g:Game,p:ReturnType<typeof draft>,rate:number){
  const m=g.opening.turn
  const regular=monthlyEstimate(g,{...p,finished:[],pending:[],chosen:p.chosen.filter(o=>!['dispatch','cleanup','packing','relief'].includes(o.id))},rate)
  const months=Array.from({length:finalMonth(g)-m},(_,k)=>{
    const month=m+k+1
    const homes=housingPayment(p.loans,month)
    const street=p.pending.reduce((sum,w)=>sum+(w.due===month?w.installment??0:0),0)
    const highway=k===0?p.highwayNext:0
    const upkeep=p.pending.reduce((sum,w)=>sum+(w.project.kind==='building'&&w.due<=month?w.project.upkeep:0),0)
    const payments=homes+street+highway
    return {month,homes,street,highway,upkeep,payments,after:regular.net-upkeep-payments}
  })
  const worst=months.reduce<typeof months[number]|undefined>((a,r)=>!a||r.after<a.after?r:a,undefined)
  return {next:months[0],worst,months,baseline:regular.net}
}

// One basket per household. Measured demand excludes taxes and public transfers.
export function shopDemand(g:Game){
  const last=g.history.at(-1)
  if(!last?.economy)return null
  const {local,away,visiting}=townFlows(last)
  const stores=last.shops??[]
  const sales=local+visiting
  const total=local+away
  const capacity=retailJobs(retailSites(develop(g.opening.seats[0].neighborhood!,[]),!!g.towns[0].tenant,last.residents))+10
  const jobs=Math.floor(sales/retailJobSales)
  return {month:last.month,stores:stores.length,sales,away,visiting,local,
    localShare:total?Math.round(100*local/total):null,capacity,jobs,
    missing:retailJobSales-sales%retailJobSales,
    risk:stores.length>0&&jobs<capacity&&away<retailJobSales-sales%retailJobSales}
}
