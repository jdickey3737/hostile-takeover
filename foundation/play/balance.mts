// Amounts in the editor are whole dollars or percentages. The ledger uses cents.
// A missing profile means a historical close, with its original prices and terms.
export const balanceFields={
  base:['Base services ($)',50,20,300],
  resident:['Services per resident ($)',9,6,30],
  threshold:['Full-price residents',8,0,100],
  saving:['Discount for additional covered residents (%)',40,0,75],
  rent:['Town rent share (% of shop sales)',10,0,30],
  cottage:['Cottage tax ($ per occupied home)',60,0,150],
  twostory:['Two-story tax ($)',90,0,180],
  threestory:['Three-story tax ($)',120,0,200],
  block:['Three-home block tax ($ per home)',90,0,180],
  flats:['Apartment tax ($ per home)',55,0,150],
  duplex:['Duplex tax ($ per home)',30,0,150],
  small:['Single home price (% of list)',85,50,150],
  large:['Apartments and duplexes (% of list)',75,50,150],
  branch:['Bakery, deli and service branch (% of list)',60,50,150],
  down:['Down payment (%)',10,5,50],
  fee:['Monthly fee per $1,000 borrowed ($)',5,0,30],
  penalty:['Early payoff fee (% of future principal)',1,0,15],
  early:['Construction payment (% of normal weight)',50,0,100]
} as const
export type Balance=Record<keyof typeof balanceFields,number>
export function balanceDefaults():Balance{
  return Object.fromEntries(Object.entries(balanceFields).map(([id,field])=>[id,field[1]])) as Balance
}
export function validateBalance(input:Balance){
  const b=balanceDefaults()
  for(const id of Object.keys(b) as (keyof Balance)[]){
    const [name,,min,max]=balanceFields[id],value=input[id]
    if(!Number.isSafeInteger(value)||value<min||value>max)throw Error(name+' must be a whole number from '+min+' to '+max+'.')
    b[id]=value
  }
  return b
}
export function serviceBill(b:Balance|undefined,unit:number,people:number,capacity:number){
  const covered=b?Math.max(0,Math.min(people,capacity)-b.threshold):0
  // Leave room for both public posts to save $2 per resident each.
  const reduced=b?Math.max(500,Math.round(unit*(100-b.saving)/100)):unit
  const saved=covered*(unit-reduced)
  return {covered,reduced,saved,total:people*unit-saved}
}
export function townRent(b:Balance|undefined,sales:number,rent:number){
  return b?Math.min(rent,Math.floor(sales*b.rent/100)):0
}

// Rates apply to the player's town. Income tax uses the same order as City Hall.
export type PurchaseTaxes={sales:number;services:number}
export function checkRate(rate:number){
  if(!Number.isInteger(rate)||rate<0||rate>20)throw Error('Enter a whole tax rate from 0% to 20%.')
  return rate
}
export function purchaseTaxes(sales=8,services=8):PurchaseTaxes{
  return {sales:checkRate(sales),services:checkRate(services)}
}
export function salesRate(g:{taxes?:PurchaseTaxes},town=0){
  return town===0?g.taxes?.sales??8:8
}
export function serviceRate(g:{taxes?:PurchaseTaxes},town=0){
  return town===0?g.taxes?.services??0:0
}
export function retailReceipt(price:number,rate:number,shared:boolean){
  const grossTax=Math.round(price*rate/100)
  // Odd cents stay with the town. Split once per purchase.
  const rebate=shared?Math.floor(grossTax/2):0
  return {price:price+rebate,tax:grossTax-rebate,rebate}
}
