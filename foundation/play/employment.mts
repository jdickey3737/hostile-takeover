import type { Household } from '../core/housing.mts'
import type { Development } from '../core/neighborhood.mts'
import type { Work } from './construction.mts'
import type { Shift } from '../core/households.mts'

// Pay is in whole game dollars per month. Transfers and totals use cents.
// The first worker can take a full-time commute. A second works part time.
export const publicRates=[50,65,80]
export const jobNames={park:'Park crew',services:'Service center',construction:'Construction',shop:'Local shop',regional:'Regional employer',commute:'Regional part-time'}
type Sector=keyof typeof jobNames
export function publicPremium(d:Development,pay:number){
  if(!publicRates.includes(pay))throw Error('Invalid public pay rate')
  return d.map.buildings.reduce((sum,b)=>sum+
    (['park','services'].includes(b.id)&&d.sites.some(s=>s.id===b.id&&s.connected)?
      Math.max(0,pay*100-b.upkeep):0),0)
}
export function employment(families:Household[],d:Development,work:Work[],rate:number,pay:number,
  purchases=0,regional=!!d.regionalAccess,treasury='town-A'){
  const workers=families.flatMap(h=>Array.from({length:Math.min(h.size,2)},(_,i)=>({h,part:i===1})))
  const slots:{sector:Sector;employer:string;pay:number;count:number;outside:boolean;filled:number}[]=[]
  function offer(sector:Sector,employer:string,wage:number,count:number,outside=false){
    if(count)slots.push({sector,employer,pay:wage,count,outside,filled:0})
  }
  const connected=(id:string)=>d.sites.some(s=>s.id===id&&s.connected)
  if(connected('park'))offer('park','maintenance',pay,1)
  if(connected('services'))offer('services','maintenance',pay,1)
  // At most 40% of each contract is labor, spread over its entire build.
  const crew=work.reduce((n,w)=>n+Math.floor((w.price??0)/(25000*(w.due-w.started+1))),0)
  offer('construction','contractor',100,Math.min(crew,6))
  if(connected('market'))offer('shop','shops',90,Math.min(4,Math.floor(purchases/4)))
  if(regional){
    offer('regional','employers',450,12,true)
    offer('commute','employers',75,8,true)
  }
  // Compare take-home pay with a $12 commute disutility. A worker has one job.
  const score=(s:typeof slots[number])=>s.pay*(100-rate)-(s.outside?1200:0)
  slots.sort((a,b)=>score(b)-score(a))
  const shifts:Shift[]=[]
  for(const {h,part} of workers){
    const job=slots.find(s=>s.filled<s.count&&(!part||s.sector!=='regional'))
    if(!job)continue
    job.filled++
    shifts.push({id:treasury+'-job-'+shifts.length,employer:job.employer,worker:h.account,home:treasury,
      gross:job.pay*100,withheld:job.pay*rate})
  }
  const outside=slots.filter(s=>s.outside).reduce((n,s)=>n+s.filled,0)
  const local=shifts.length-outside
  const earned=shifts.reduce((n,s)=>n+s.gross,0)
  const withheld=shifts.reduce((n,s)=>n+s.withheld,0)
  return {shifts,summary:{slots,local,outside,workers:workers.length,unemployed:workers.length-shifts.length,
    earned,withheld,rate,pay,regional,purchases}}
}
