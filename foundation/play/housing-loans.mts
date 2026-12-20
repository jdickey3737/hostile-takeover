import type { Balance } from './balance.mts'
import type { Order } from './construction.mts'

// Builder credit is tied to the site. No cash is deposited in the general fund.
export const housingTerms=[3,4,6,9]
export function housingQuote(order:Order,term:number,start:number,end:number,b?:Balance){
  if(order.project?.kind!=='building'||!order.project.homes||!order.price||
      !housingTerms.includes(term)||start+term>end)throw Error('Choose a housing loan that ends by M'+end+'.')
  const down=Math.ceil(order.price*(b?.down??10)/100),principal=order.price-down
  const fee=Math.round(principal*term*(b?.fee??10)/1000),total=principal+fee
  // Spread spare cents across the first payments so no rounding balance remains.
  const payments=Array.from({length:term},(_,i)=>Math.floor(total/term)+(i<total%term?1:0))
  // Only taper multi-month builds with at least two payments after opening.
  const lighter=b&&term>=order.months+1?order.months-1:0
  if(b&&lighter>0&&b.early<100){
    const weight=lighter*b.early+(term-lighter)*100
    let paid=0
    for(let i=0;i<term;i++){
      const through=Math.min(i+1,lighter)*b.early+Math.max(0,i+1-lighter)*100
      const due=Math.round(total*through/weight)
      payments[i]=due-paid
      paid=due
    }
  }
  const lot=Math.min(...order.project.lots)
  const address=String.fromCharCode(65+lot%12)+(Math.floor(lot/12)+1)
  return {...(b?{penalty:b.penalty}:{}),name:order.name,address,upfront:order.price,start,down,principal,term,fee,total,payments}
}
export type HousingLoan=ReturnType<typeof housingQuote>
export function housingPayment(loans:HousingLoan[],month:number){
  return loans.reduce((n,l)=>n+(l.payments[month-l.start-1]??0),0)
}
export function housingBalance(loans:HousingLoan[],month:number){
  return loans.reduce((n,l)=>n+l.payments.slice(Math.max(0,month-l.start)).reduce((a,b)=>a+b,0),0)
}

// The origination month and parcel identify a contract even after redevelopment.
export const loanKey=(loan:HousingLoan)=>loan.start+'-'+loan.address
export function payoffQuote(l:HousingLoan,m:number){
  if(m<=l.start||m>=l.start+l.term)throw Error('Only active loans with future payments can be prepaid.')
  const current=housingPayment([l],m),future=housingBalance([l],m)
  // Each installment includes a proportional part of the original fee.
  const principal=Math.round(future*l.principal/l.total)
  const waived=future-principal
  const penalty=Math.round(principal*(l.penalty??0)/100)
  const cost=current+principal+penalty
  return {current,principal,waived,penalty,cost,saved:waived-penalty}
}
export function plannedLoans(contracts:HousingLoan[],m:number,selected:string[]){
  const remaining=new Set(selected)
  if(remaining.size!==selected.length)throw Error('Duplicate payoff.')
  const loans=contracts.map(l=>{
    if(!remaining.delete(loanKey(l)))return l
    const quote=payoffQuote(l,m)
    return {...l,original:l,quote,payments:l.payments.slice(0,m-l.start-1).concat(quote.cost)}
  })
  if(remaining.size)throw Error('This loan is no longer active.')
  return loans
}
