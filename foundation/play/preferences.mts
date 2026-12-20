import { stressed } from './affordability.mts'
import { frontage,neighbors } from '../core/neighborhood.mts'
import type { Development } from '../core/neighborhood.mts'
import type { Household } from '../core/housing.mts'

// Stable tastes and qualifications. Current work and savings change priorities independently.
export function interests(id:string,seed:number){
  let n=seed
  for(const c of id)n=Math.imul(n^c.charCodeAt(0),16777619)>>>0
  return {favorite:['park','saving','music','museum','work'][n%5],office:n%3===0,quiet:(n>>>5)%2===0}
}

// Multi-source walks from every usable frontage of a destination. One cache per monthly map.
export function walks(d:Development){
  const streets=new Set(d.access),cache=new Map<string,Map<number,number>>()
  const doors=(site:string)=>{
    const b=d.map.buildings.find(b=>b.id===site)
    return b?frontage(d.map,b).filter(i=>streets.has(i)):[]
  }
  return (home:string,site:string)=>{
    let dist=cache.get(site)
    if(!dist){
      const queue=doors(site)
      dist=new Map(queue.map(i=>[i,1]))
      for(const cell of queue)for(const {to} of neighbors(d.map,cell)){
        if(streets.has(to)&&!dist.has(to)){dist.set(to,dist.get(cell)!+1);queue.push(to)}
      }
      cache.set(site,dist)
    }
    return Math.min(...doors(home).map(i=>dist!.get(i)??Infinity))
  }
}

export type Surroundings={
  walk:ReturnType<typeof walks>;tax:number;shop:boolean;work:number;office:boolean
  conditions?:(building:string,payment:number,property:number)=>number[]
  music:boolean;museum:boolean;blackMarket?:boolean;roadwork?:string[]
}
export function homeAppeal(h:Household,seed:number,working:boolean,savings:number,
                           town:Surroundings,building:string,property:number,payment=0,strain=0){
  const {favorite,office,quiet}=interests(h.id,seed)
  const near=(site:string)=>6/(5+town.walk(building,site))
  const park=near('park'),shop=town.shop?near('market'):0,center=near('services')
  const budget=stressed(strain)?2.2:favorite==='saving'||savings<50000?1.6:1
  const scores=town.conditions?.(building,payment,property)
  if(scores){
    const family=h.size>=3,work=favorite==='work'||!working
    const reasons=['more available housing','more affordable housing','better local job prospects','higher take-home wages',
      'easier travel','safer streets','better access to care','more school places','better emergency coverage','quieter surroundings',
      'an easier walk to the park','better basic services','more cultural activities','more trust in local government','more reliable services in a crisis']
    const weights=[.5,2*budget,work?3:1,work?2:1,1, family?1.6:.7,1.2,family?2:.1,1,quiet?2:.6,
      favorite==='park'?3:1,1.5,favorite==='museum'||favorite==='music'?2:.5,1.8,1]
    const values:Record<string,number>=Object.fromEntries(scores.map((v,i)=>[reasons[i],v*weights[i]]))
    values['nearby shopping']=shop*1.6
    values['lower wage taxes']=working?(9-town.tax)*.25*budget:0
    values['lower housing payments']=-(payment+property)/5500*budget
    values['access to office work']=office&&town.office?center*2:0
    return values
  }
  return {
    'more trust in local government':town.blackMarket?(quiet?-3:-2):0,
    'less street construction':town.roadwork?.includes(building)?(quiet?-3:-1.5):0,
    'lower wage taxes':working?(9-town.tax)*.45*budget:0,
    'lower housing payments':-payment/3500*budget,
    'lower property taxes':(9000-property)/5000*budget,
    'an easier walk to the park':park*(favorite==='park'?3:h.size>=3?2:1),
    'nearby shopping':shop*1.6,
    'nearby services':center*(h.size>=3?1.6:.8),
    'better local job prospects':town.work*(stressed(strain)?4:!working?3:favorite==='work'?2:1),
    'access to office work':office&&town.office?center*(working?2:4):0,
    'live music nearby':town.music&&favorite==='music'?park*3:0,
    'museum exhibits nearby':town.museum&&favorite==='museum'?center*3:0,
    'quieter evenings':town.music&&quiet&&park>=.75?-2:0
  }
}
export function compareHomes(current:ReturnType<typeof homeAppeal>,next:ReturnType<typeof homeAppeal>){
  const changes=Object.entries(next as Record<string,number>).map(([reason,value])=>({
    reason,value:value-(current as Record<string,number>)[reason]
  })).sort((a,b)=>b.value-a.value)
  const best=changes[0],worst=changes.at(-1)!
  return {gain:changes.reduce((n,c)=>n+c.value,0),reason:best.value>0?best.reason:'',
    drawback:worst.value<0?worst.reason:''}
}

export function movingBudget(payment:number,property:number,remaining:number){
  return 15000+Math.max(1,remaining)*(payment+property)
}

type Vacancy={seat:string;building:string;places:number;unit:number}
export function rankMoves(families:Household[],ids:string[],population:number[],capacity:number[],
  vacant:Vacancy[][],route:(a:string,b:string)=>boolean,towns:Surroundings[],seed:number,
  working:string[],funds:(h:Household)=>number,tax:(home:string,town:number)=>number,remaining:number,prices?:{current:Record<string,number>;quote:(i:number,b:string)=>number;strain?:Record<string,number>}){
  return families.flatMap(h=>{
    const i=ids.indexOf(h.home.seat),balance=funds(h)
    const strain=prices?.strain?.[h.id]??0
    const score=(k:number,building:string)=>homeAppeal(h,seed,working.includes(h.id),balance,towns[k],building,tax(building,k),
      prices&&(k===i&&building===h.home.building?prices.current[h.id]:prices.quote(k,building)),strain)
    const current=score(i,h.home.building)
    return vacant.flatMap((units,k)=>{
      const local=i===k
      if(local?!stressed(strain):(!route(ids[i],ids[k])||population[k]+h.size>capacity[k]))return []
      return units.filter((a,index)=>a.places>=h.size&&
        (!local||a.building!==h.home.building&&prices!.quote(k,a.building)+tax(a.building,k)<prices!.current[h.id]+tax(h.home.building,i))&&
        balance>=(prices?movingBudget(prices.quote(k,a.building),tax(a.building,k),remaining):remaining*tax(a.building,k))&&
        units.findIndex(b=>b.building===a.building)===index).map(a=>{
        const {gain,reason,drawback}=compareHomes(current,score(k,a.building))
        return {i,k,h,gain:gain-1.5,building:a.building,reason,drawback}
      })
    })
  }).sort((a,b)=>b.gain-a.gain||a.h.id.localeCompare(b.h.id)||a.k-b.k||a.building.localeCompare(b.building))
}
