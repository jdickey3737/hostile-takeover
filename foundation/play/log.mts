import type { Game,draft } from './game.mts'
import type { Household } from '../core/housing.mts'
import type { Shift,Purchase } from '../core/households.mts'
import type { treasuryReport } from '../core/report.mts'
import { houseType } from './placement.mts'
import { roadCells } from '../core/roads.mts'

export type TownEvent={category:string;text:string;move?:boolean}

// Derive a stable, distinct display name from the original household identity.
// Moving to another town or changing homes must not rename a household.
const surnames=['Rivera','Chen','Bennett','Patel','Brooks','Okafor','Kim','Dubois',
  'Rossi','Singh','Lopez','Reed','Nakamura','Silva','Khan','Olsen','Tran','Campbell',
  'Diaz','Shah','Clark','Nguyen','Haddad','Garcia','Martin','Choi','Gomez','Miller',
  'Moore','Santos','Murphy','Wilson','Kaur','Ibrahim','Ortiz','Ellis','Morgan','Park',
  'Walsh','Foster','Ahmed','Evans','Sato']
export function householdLabel(h:Household,seed:number){
  const applicant=h.id.startsWith('applicant-')
  const serial=Number(h.id.split('-').at(-1))
  if(h.id.startsWith('owner-')){
    const owners=['Bell','Lin','Mitchell','Yamada','Davis','Hernandez','Larsen','Mehta','Taylor','Morris','Costa','Roy','Allen','Silva-Reyes','Wong','Cooper']
    const surname=owners[(seed+serial)%owners.length]
    return 'The '+surname+' household ('+h.size+' people)'
  }
  const index=serial+(applicant?0:11+8*(h.id.charCodeAt(0)-65))
  const surname=surnames[(seed+index*17)%surnames.length]
  return 'The '+surname+' household ('+h.size+(h.size===1?' person)':' people)')
}

// Project only local activity and public results from a settled month.
export function townEvents(before:Game,after:Game,plan:ReturnType<typeof draft>,
  report:ReturnType<typeof treasuryReport>,shifts:Shift[],purchases:Purchase[],townNames:string[]){
  const events:TownEvent[]=[]
  const add=(category:string,text:string)=>events.push({category,text})
  const cash=(n:number)=>'$'+(n/100).toLocaleString('en-US')
  const local=before.opening.seats[0],town=after.towns[0],m=report.turn
  const row=after.history.at(-1)!
  const origin=before.opening.households!,now=after.opening.households!
  const townName=(seat:string)=>townNames[before.opening.seats.findIndex(t=>t.id===seat)]
  const cell=(i:number)=>String.fromCharCode(65+i%12)+(1+Math.floor(i/12))
  const titles:Record<string,string>={workshop:'Workshop',infill:'Three homes',duplex:'Four duplexes',market:'Vacant Business Space',
    park:'Park',services:'Service center',connect:'Highway approach',street:'Street','ramp-east':'East ramp','ramp-west':'West ramp'}
  for(const b of plan.live.map.buildings){
    const style=houseType(b.type)
    if(style)titles[b.id]=style.name
  }
  const address=(h:Household)=>{
    const b=plan.live.map.buildings.find(b=>b.id===h.home.building)!
    return (houseType(b.type)?.name??((b.type==='duplex'?'duplex unit ':'home ')+(h.home.unit+1)))+' at '+cell(b.lots[0])+'–'+cell(b.lots.at(-1)!)
  }
  if(after.shortfall)add('Budget','Game over. Next month’s obligations exceed available cash by '+cash(after.shortfall)+'.')
  for(const h of now){
    const old=origin.find(a=>a.id===h.id)
    const why=row.motives?.[h.id]?' '+row.motives[h.id]:''
    const family=householdLabel(h,before.opening.seed)
    if(h.home.seat===local.id&&old?.home.seat===local.id&&old.home.building!==h.home.building)
      events.push({category:'Residents',move:true,text:family+' moved locally from '+address(old)+' to '+address(h)+'.'+why})
    if(h.home.seat===local.id&&old?.home.seat!==local.id)
      events.push({category:'Residents',move:true,text:family+' moved in'+(old?' from '+townName(old.home.seat):'')+' · '+address(h)+'.'+why})
    if(old?.home.seat===local.id&&h.home.seat!==local.id)
      events.push({category:'Residents',move:true,text:family+' moved from '+address(old)+' to '+townName(h.home.seat)+'.'+why})
  }
  if(!events.some(e=>e.category==='Residents')&&row.residents)
    add('Residents','No moves this month. '+row.residents+' residents stayed.')
  for(const w of plan.finished){
    const b=w.project
    const cells=b.kind==='streetPlan'?b.cells:b.kind==='road'?roadCells(plan.live.map,b):[]
    const site=b.kind==='building'?' at '+cell(b.lots[0])+'–'+cell(b.lots.at(-1)!):cells.length?' · '+cells.map(cell).join(', '):''
    add('Construction',titles[w.id]+' completed'+site+'.'+(b.kind==='ramp'?' Highway travel opened in both directions.':''))
  }
  for(const w of plan.pending)add('Construction',titles[w.id]+(w.started===m?' started':' under construction')+' · due month '+w.due+'.')
  for(const id of report.construction?.restored??[])add('Construction',titles[id]+' gained street access.')
  for(const id of report.construction?.disconnected??[])add('Construction',titles[id]+' is idle. Run a connected street along any side.')
  if(plan.co)add('Business','Co-op signed a lease. Trading starts in month '+(m+1)+'.')
  if(town.tenant&&(town.tenant==='Co-op'?before.towns[0].lease===m:before.towns[0].tenant==='Grocer'&&before.history.at(-1)?.news.some(s=>s.includes('secured the grocer'))))
    add('Business','The '+town.tenant.toLowerCase()+' opened in your business space.')
  for(const s of row.news){
    if(/^(Grocer tax rebate|Local hiring subsidy|Opening grant|One-year tax rebate|Museum exhibits|Evening concerts)/.test(s))add('Business',s)
    if(s.startsWith('Workshop ·'))add('Business',s)
    if(s.startsWith('South strip ·'))add('Construction',s)
    if(s.startsWith('Property tax relief'))add('Budget',s)
    if(s.startsWith('Park fundraiser ·'))add('Budget',s)
    if(s.startsWith('Street project ·'))add('Construction',s)
    if(s.startsWith('Region ·'))add('Rivals',s)
    if(s.startsWith('Northgate ·'))add('Rivals',s)
    if(s.includes('secured the grocer')||s.includes('escrow.')||s.startsWith('Regional order')||s.startsWith('Full shipment'))add('Business',s)
    if(s.includes('cooling')||s.includes('relief'))add('Services',s)
  }
  const residents=origin.filter(h=>h.home.seat===local.id)
  const localAccounts=new Set(residents.map(h=>h.account))
  const work=shifts.filter(s=>s.home===local.account)
  if(work.length)add('Business','Residents worked '+work.length+' shifts and earned '+cash(work.reduce((v,s)=>v+s.gross,0))+' before tax.')
  const shoppers=purchases.filter(p=>localAccounts.has(p.buyer))
  for(const seat of before.opening.seats){
    const sales=shoppers.filter(p=>p.destination===seat.account)
    if(sales.length)add('Business',sales.length+' local '+(sales.length===1?'household':'households')+' spent '+cash(sales.reduce((v,p)=>v+p.price,0))+' before tax in '+townName(seat.id)+'.')
  }
  const skipped=residents.length-shoppers.length
  if(skipped)add('Business',skipped+' '+(skipped===1?'household made':'households made')+' no market purchase.')
  if(row.visits)add('Business',row.visits+' visiting '+(row.visits===1?'household spent':'households spent')+' '+cash(report.visitors!.incoming)+' including '+cash(report.visitors!.salesTax)+' in local tax.')
  const trips=town.trips.length
  if(trips)add('Services',trips+' local '+(trips===1?'journey':'journeys')+' recorded on the Activity map.')
  if(town.tax!==before.towns[0].tax)add('Budget','Wage tax changed from '+before.towns[0].tax+'% to '+town.tax+'%.')
  for(const o of plan.chosen)if(o.id!=='packing'&&o.id!=='relief')add('Budget',o.name+' · '+cash(o.price)+(o.challenge?' placed in escrow.':' paid.')+(o.liability?' Another '+cash(o.liability)+' held for the contract.':''))
  if(report.reservations.released)add('Budget',cash(report.reservations.released)+' released from contract holds.')
  add('Budget','Collected '+cash(row.property)+' property tax, '+cash(row.tax)+' wage tax and '+cash(row.sales)+' sales tax.')
  add('Budget','Paid '+cash(plan.base)+' for services and utilities and '+cash(plan.live.upkeep)+' for building upkeep.')
  add('Budget','Closed with '+cash(row.cash)+' cash and '+cash(report.closing.held)+' held for contracts.')
  return events
}
