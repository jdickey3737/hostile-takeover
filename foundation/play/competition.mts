// Optional regional rules. All decisions use the opening snapshot, with public results after lock.
import type { Game } from './game.mts'
import type { Development } from '../core/neighborhood.mts'
import type { Household } from '../core/housing.mts'
import { develop } from '../core/neighborhood.mts'
import { boroughs,campaignActive,canAnnounce } from './rivalry.mts'
import { responseMenu } from './events.mts'

export const regionalPlans=[
 {id:'crossings',name:'Safe crossings',cost:360,detail:'Traffic calming and crossing guards reduce risk on busy streets.'},
 {id:'classes',name:'After-school classes',cost:540,detail:'Use connected service buildings for extra school places.'},
 {id:'outreach',name:'Mobile care',cost:480,detail:'Health teams reach homes far from a service center.'},
 {id:'backup',name:'Emergency crews',cost:600,detail:'Improve emergency coverage and keep deliveries moving through freight delays.'},
 {id:'shops',name:'Shop local campaign',cost:690,detail:'Promote existing shops to residents and visitors. A campaign cannot guarantee sales.'}
]
export const strategiesByTown=['Your town','Shopping district','Low-tax homes','Regional jobs']
export type Competition={programs:{id:string;seat:number;until:number}[]}
export function competing(g:Game){return !!g.campaign?.competition&&g.opening.turn>=17}
export function runningPlan(g:Game,i:number,id:string){
  return g.campaign?.competition?.programs.some(p=>p.seat===i&&p.id===id&&p.until>=g.opening.turn)??false
}
export function regionalOffers(g:Game,i:number){
  if(!competing(g)||g.opening.turn+5>g.opening.horizon!)return []
  const active=g.campaign!.competition!.programs.filter(p=>p.seat===i&&p.until>=g.opening.turn)
  if(active.length>=2)return []
  const town=g.towns[i],d=develop(g.opening.seats[i].neighborhood!,[])
  return regionalPlans.filter(p=>!active.some(a=>a.id===p.id)&&
    (p.id!=='classes'||d.servicePlaces>0)&&
    (p.id!=='shops'||town.tenant||d.sites.some(s=>s.connected&&/^(deli|bakery)/.test(s.id))))
}
export function growthCosts(g:Game,i:number,people:number){
  if(!competing(g))return 0
  // Monthly utilities and transport beyond neighborhood scale, priced on opening population.
  return Math.max(0,people-32)*1600+(i?0:Math.max(0,g.campaign!.parcels.length-2)*7500)
}
export function competingTax(g:Game,i:number){
  const t=g.towns[i]
  if(g.opening.balances[g.opening.seats[i].account]<250000)return 12
  if(t.pressed||t.gone?.some(Boolean))return 6
  return [9,9,6,8][i]
}
// Only one hiring fair can occupy the regional calendar. The offer is public before orders.
export function incentiveAvailable(g:Game){
  const c=campaignActive(g)
  return competing(g)&&c&&!c.sponsor&&g.history.slice(-5).filter(h=>h.orders.includes('wageBoost')).length<2
}
export function hiringHost(g:Game){
  if(!competing(g)||campaignActive(g)||g.rivalry?.notice||boroughs(g).length||g.opening.turn+5>g.opening.horizon!)return 0
  const o=g.opening
  if((o.turn-18)%9!==0||!develop(o.seats[0].neighborhood!,[]).regionalAccess)return 0
  const candidates=[1,3,2].filter(i=>g.towns[i].tenant&&o.balances[o.seats[i].account]>300000&&
    develop(o.seats[i].neighborhood!,[]).regionalAccess)
  return candidates.sort((a,b)=>{
    const priority=(i:number)=>(g.towns[i].pressing??0)*3+(i===3?1:0)+((o.seed+o.turn+i*4)%7)
    return priority(b)-priority(a)
  })[0]??0
}
export function regionalPriorities(g:Game,i:number,names:string[]){
  const last=g.history.at(-1),t=g.towns[i],m=g.opening.turn
  const losing=last?.competition?.find(p=>p.origin===names[i]&&p.rival===names[0])
  const pressed=(losing?.held??0)>0
  const strategies=[[],['shops','crossings','backup'],['classes','outreach','backup'],['backup','shops','classes']]
  const events=responseMenu(g,i)
  const priorities=[[],['fair','freight','retain','recruit'],['pool','retrain','placement','shuttle'],['recruit','retain','freight','fair']]
  const response=priorities[i].find(id=>events.some(v=>id===v))??events[0]
  const defend=pressed||g.rivalry?.notice?.target===i
  const moves:string[]=[]
  if(canAnnounce(g,names,0,i))moves.push('bid-0')
  if(hiringHost(g)===i)moves.push('regionalFair')
  if(defend&&(g.rivalry?.notice||!last?.regional?.table[i].orders.includes('stayLocal')))moves.push('stayLocal')
  if(!t.tenant&&!t.lease)moves.push('coop')
  if(response)moves.push(response)
  if(i===2&&m>=21&&m+2<=g.opening.horizon!&&(!t.jobless||t.jobless>=2))moves.push('connect','ramp-east')
  if(g.opening.balances[g.opening.seats[i].account]>250000){
    const preferred=pressed?['shops','outreach',...strategies[i]]:strategies[i]
    const available=regionalOffers(g,i)
    const pick=preferred.find(id=>available.some(p=>p.id===id))
    if(pick)moves.push('civic-'+pick)
  }
  return moves
}
export function beginRegionalPlans(g:Game,lists:string[][],names:string[],news:string[]){
  const c=g.campaign!.competition!,m=g.opening.turn
  c.programs=c.programs.filter(p=>p.until>=m)
  lists.forEach((orders,i)=>{
    for(const id of orders){
      if(id==='regionalFair'){
        g.rivalry??={}
        g.rivalry.recruitment={target:i,until:m+5,sponsor:i}
        news.unshift('Control · '+names[i]+' opened two-way hiring through M'+(m+5)+'. Defend local jobs in Expand.')
      }
      if(!id.startsWith('civic-'))continue
      const p=regionalPlans.find(v=>'civic-'+v.id===id)!
      c.programs.push({seat:i,id:p.id,until:m+5})
      news.push('Region · '+names[i]+' funded '+p.name.toLowerCase()+' through M'+(m+5)+'.')
    }
  })
}

export const conditionLabels=['Housing availability','Affordability','Job access','Earnings','Mobility','Road safety','Health','Education','Public safety','Environment','Public space','Basic services','Culture and belonging','Trust in government','Resilience']
export const conditionNotes=[
 'Connected vacancies relative to occupied homes','Housing and property tax compared with take-home pay','Local positions per worker',
 'Take-home wages per worker','Street access, shopping distance and transit','Trip volume per connected street cell and crossing guards',
 'Service coverage, walking distance and mobile care','Estimated school capacity for larger households and after-school places',
 'Emergency coverage and disruption from illicit trading','Streetwork, traffic and evening noise','Walking distance to a connected park',
 'Service places per resident','Access to a park, concerts and exhibits','Tax burden and active black market','Service headroom, emergency crews and freight disruption'
]
export type Conditions={values:number[];quality:number}
const fraction=(n:number)=>Math.min(1,Math.max(0,n))
export function livingConditions(g:Game,i:number,d:Development,families:Household[],walk:(a:string,b:string)=>number,
  jobs:number,wages:number,worksites:string[],illicit:boolean,disruption:boolean){
  const t=g.towns[i],count=families.length,people=families.reduce((n,h)=>n+h.size,0)
  const program=(id:string)=>runningPlan(g,i,id)
  const homes=d.map.buildings.reduce((n,b)=>n+(b.homes&&d.sites.some(s=>s.id===b.id&&s.connected)?b.homes:0),0)
  const service=fraction(d.servicePlaces/Math.max(people,1))
  const traffic=t.trips.length/Math.max(d.access.length,1)
  const transit=g.campaign?.transit
  const bus=transit&&transit.end>=g.opening.turn&&(!i||transit.target===i)
  const workers=families.reduce((n,h)=>n+Math.min(h.size,2),0)
  const children=families.reduce((n,h)=>n+Math.max(0,h.size-2),0)
  const seats=Math.floor(d.servicePlaces/5)+(program('classes')?16:0)
  const perWorker=wages/Math.max(workers,1)
  const safe=program('backup')
  const common=[fraction((homes-count)/Math.max(1,homes*.2)),0,fraction(jobs),fraction(perWorker/24000),0,
    fraction(1-traffic*.24+(program('crossings')?.4:0)),0,fraction(seats/Math.max(1,children)),
    fraction(.75*service+(safe?.25:0)-(illicit?.55:0)),0,0,service,0,
    fraction(1-Math.max(0,t.tax-6)*.035-(illicit?.7:0)),
    fraction(.35+Math.max(0,d.servicePlaces-people)/50+(safe?.55:0)-(disruption&&!safe?.25:0))]
  const cache=new Map<string,number[]>()
  const at=(building:string,payment:number,property:number)=>{
    let row=cache.get(building)
    if(!row){
      const near=(site:string)=>fraction(1-(walk(building,site)-1)/13)
      const park=near('park'),access=near('services')
      row=[...common]
      row[4]=fraction(.25+(t.tenant||d.sites.some(s=>s.connected&&/^(deli|bakery)/.test(s.id))?near('market')*.45:0)+(d.regionalAccess?.15:0)+(bus?.2:0))
      row[6]=fraction(service*(.25+.75*access)+(program('outreach')?.5:0))
      row[9]=fraction(1-traffic*.13-(worksites.includes(building)?.5:0)-(t.music&&park>.6?.22:0))
      row[10]=park
      row[12]=fraction(.35*park+(t.music?.45*park:0)+(t.museum?.55*access:0))
      cache.set(building,row)
    }
    const values=[...row]
    values[1]=fraction(1.3-(payment+property)/Math.max(1,perWorker*workers/Math.max(1,count)))
    return values
  }
  return {at,summary:(property:(building:string)=>number):Conditions=>{
    const values=common.map(()=>0)
    for(const h of families){
      const b=h.home.building
      const scores=at(b,g.payments![h.id],property(b))
      scores.forEach((n,k)=>values[k]+=n/Math.max(1,count))
    }
    return {values,quality:values.reduce((a,b)=>a+b,0)/values.length}
  }}
}
