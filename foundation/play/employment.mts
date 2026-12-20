import { localJobPay } from './household-budget.mts'
import { firms,workshopJobs } from './commerce.mts'
import type { LaborMarket } from './economy.mts'
import { interests } from './preferences.mts'
import type { Household } from '../core/housing.mts'
import type { Development } from '../core/neighborhood.mts'
import type { Work } from './construction.mts'
import type { Shift } from '../core/households.mts'

// Pay is in whole game dollars per month. Transfers and totals use cents.
// The first worker can take a full-time commute. A second works part time.
export const publicRates=[50,65,80]
export const jobNames={lease:'New employers',utilities:'Town maintenance',repairs:'Home maintenance',exchange:'Rival employer',retention:'Local retention jobs',depot:'Parcel depot',cleanup:'Cleanup crew',contract:'Regional contract',mill:'Furniture mill',studio:'Design studio',packing:'Shipment crew',provider:'Local providers',office:'Office contract',park:'Park crew',services:'Service center',construction:'Construction',shop:'Local shop',regional:'Regional employer',commute:'Regional part-time'}
type Sector=keyof typeof jobNames
export function publicPremium(d:Development,pay:number){
  if(!publicRates.includes(pay))throw Error('Invalid public pay rate')
  return d.map.buildings.reduce((sum,b)=>sum+
    (['park','services'].includes(b.id)&&d.sites.some(s=>s.id===b.id&&s.connected)?
      Math.max(0,pay*100-b.upkeep):0),0)
}
export function crewSize(work:Work[]){
  return Math.min(6,work.reduce((n,w)=>n+Math.floor((w.price??0)/(25000*(w.phase?1:w.due-w.started+1))),0))
}
export function employment(families:Household[],d:Development,work:Work[],rate:number,pay:number,
  purchases=0,regional=!!d.regionalAccess,treasury='town-A',local=false,month=0,turnover=0,officeSeed?:number,market?:LaborMarket){
  const workers=families.flatMap(h=>Array.from({length:Math.min(h.size,2)},(_,i)=>({h,part:i===1})))
  const slots:{sector:Sector;employer:string;pay:number;count:number;outside:boolean;filled:number}[]=[]
  function offer(sector:Sector,employer:string,wage:number,count:number,outside=false){
    if(count)slots.push({sector,employer,pay:wage,count,outside,filled:0})
  }
  const connected=(id:string)=>d.sites.some(s=>s.id===id&&s.connected)
  if(market?.provider){
    // Give each household's primary worker a chance before allocating second jobs.
    workers.sort((a,b)=>Number(a.part)-Number(b.part)||a.h.id.localeCompare(b.h.id))
    if(market.utilities)offer('utilities','maintenance',localJobPay,market.utilities)
    if(market.repairs)offer('repairs','housing',localJobPay,market.repairs)
    if(connected('services')||d.map.buildings.some(b=>b.type==='clinic'&&connected(b.id)))offer('provider',market.provider.account,market.provider.pay??100,market.provider.jobs)
  }
  for(const f of market?.employers??[]){
    if(f.site==='ramp'?d.regionalAccess:connected(f.site))
      offer('lease','employers',f.pay,Math.max(0,f.jobs-(f.site==='ramp'?(market?.lost??0):0)))
  }
  if(market?.depot&&connected('market'))offer('depot','employers',300,Math.max(0,market.depot-(market.lost??0)))
  if(market?.crew)offer('cleanup','employers',200,3)
  if(market?.contract)offer('contract','employers',245,market.contract)
  if(market?.firm&&connected('workshop')){
    const id=market.firm.id
    offer(id,'industry',firms[id].pay,Math.max(0,workshopJobs(d.map,id)-(market.lost??0)))
  }
  if(market?.packing)offer('packing','buyer',market.crewPay??150,Math.max(0,6-(market.lost??0)))
  if(connected('park'))offer('park','maintenance',pay,1)
  if(connected('services'))offer('services','maintenance',pay,1)
  // At most 40% of each contract is labor, spread over its entire build.
  offer('construction','contractor',100,crewSize(work.filter(w=>!w.phase||w.due===month)))
  if(purchases&&(connected('market')||d.map.buildings.some(b=>['bakery','deli'].includes(b.type)&&connected(b.id)))){
    if(local)offer('shop',market?.account??'shops',150,market?.shopJobs??Math.min(10,Math.floor(turnover/25000)))
    else offer('shop','shops',90,Math.min(4,Math.floor(purchases/4)))
  }
  if(officeSeed!==undefined&&connected('services'))offer('office','contractor',200,2)
  if(market?.defend)offer('retention','employers',365,5)
  if(regional&&market?.recruit)offer('exchange','employers',market.recruit.pay,market.recruit.limit,true)
  if(regional){
    offer('regional','employers',market?.boom?360:local?315:450,local?9:12,true)
    offer('commute','employers',75,8,true)
  }
  // Compare take-home pay with a household-specific commuting penalty. A worker has one job.
  const score=(s:typeof slots[number],travel:number)=>s.pay*(100-rate)-(s.outside?travel:0)
  let paidMinutes=0,awayMinutes=0
  const shifts:Shift[]=[],visitingWorkers:string[]=[]
  const commuters:string[]=[],betterOffers:string[]=[]
  for(const {h,part} of workers){
    const key=h.id+(part?'/2':'/1')
    const travel=local?[400,1200,1800][h.id.charCodeAt(h.id.length-1)%3]:1200
    slots.sort((a,b)=>score(b,travel)-score(a,travel))
    const availableJobs=slots.filter(s=>s.filled<s.count&&(s.sector!=='retention'||market?.outside.has(key))&&(!s.outside||!market||market.outside.has(key))&&(s.sector!=='studio'||(!part&&(market?.trained?.includes(h.id)||interests(h.id,market!.firm!.seed).office)))&&(s.sector!=='office'||(!part&&(market?.trained?.includes(h.id)||interests(h.id,officeSeed!).office)))&&(!part||s.sector!=='regional'))
    const job=availableJobs[0]
    if(!job)continue
    // Compare actual eligible vacancies before this worker makes a choice.
    const alternative=availableJobs.find(s=>!s.outside)
    if(job.outside&&alternative&&score(job,travel)>score(alternative,travel))betterOffers.push(h.account)
    if(job.outside)commuters.push(key)
    const minutes=part?4800:9600
    paidMinutes+=minutes
    if(job.sector==='exchange'){awayMinutes+=minutes;visitingWorkers.push(h.account)}
    job.filled++
    shifts.push({id:treasury+'-job-'+shifts.length,employer:job.employer,worker:h.account,home:treasury,
      ...(!job.outside&&(job.employer==='employers'||job.sector==='utilities')?{localContract:true}:{}),gross:job.pay*100,withheld:job.pay*rate})
  }
  const outside=slots.filter(s=>s.outside).reduce((n,s)=>n+s.filled,0)
  const localCount=shifts.length-outside
  const earned=shifts.reduce((n,s)=>n+s.gross,0)
  const withheld=shifts.reduce((n,s)=>n+s.withheld,0)
  const staffed=slots.filter(s=>s.sector==='park'||s.sector==='services').reduce((n,s)=>n+s.filled,0)
  const savings=local?families.reduce((n,h)=>n+h.size,0)*staffed*200:0
  const construction=slots.find(s=>s.sector==='construction')?.filled??0
  const ending=Math.max(0,construction-crewSize(work.filter(w=>w.due>month&&(!w.phase||w.due===month+1))))
  return {shifts,commuters,betterOffers,visitingWorkers,summary:{paidMinutes,awayMinutes,workplace:market?.recruit?.name,betterPay:betterOffers.length,spentHere:0,slots,turnover,staffed,savings,construction,ending,local:localCount,outside,workers:workers.length,unemployed:workers.length-shifts.length,
    earned,withheld,rate,pay,regional,purchases}}
}

// A household protects essential savings and outstanding property tax before
// shopping. Use opening funds only, so sales never depend on their own payroll.
export function shoppingBudget(balance:number,size:number,remaining:number){
  const reserve=15000+remaining*9000
  const dollars=Math.min(size*90,Math.floor((balance-reserve)/108))
  return Math.max(0,dollars)*100
}
