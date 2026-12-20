import type { Order } from './construction.mts'

// Builder credit is tied to the site. No cash is deposited in the general fund.
export const housingTerms=[3,4,6,9]
export function housingQuote(order:Order,term:number,start:number,end:number){
  if(order.project?.kind!=='building'||!order.project.homes||!order.price||
      !housingTerms.includes(term)||start+term>end)throw Error('Choose a housing loan that ends by M'+end+'.')
  const down=Math.ceil(order.price/10),principal=order.price-down
  const fee=Math.round(principal*term/100),total=principal+fee
  // Spread spare cents across the first payments so no rounding balance remains.
  const payments=Array.from({length:term},(_,i)=>Math.floor(total/term)+(i<total%term?1:0))
  const lot=Math.min(...order.project.lots)
  const address=String.fromCharCode(65+lot%12)+(Math.floor(lot/12)+1)
  return {name:order.name,address,upfront:order.price,start,down,principal,term,fee,total,payments}
}
export type HousingLoan=ReturnType<typeof housingQuote>
export function housingPayment(loans:HousingLoan[],month:number){
  return loans.reduce((n,l)=>n+(l.payments[month-l.start-1]??0),0)
}
export function housingBalance(loans:HousingLoan[],month:number){
  return loans.reduce((n,l)=>n+l.payments.slice(Math.max(0,month-l.start)).reduce((a,b)=>a+b,0),0)
}
