import { post } from '../core/ledger.mts'
import { householdEntries } from '../core/households.mts'

// Independent opening-balance experiment. Inputs are in cents. Prices and
// wages are samples, not forecasts. Only staffed shifts and actual sales count.
export function budgetTrial(start:number,homes:number,workers:number,sales:number,visitors:number,duplex=false) {
  for(const count of [homes,workers,sales,visitors]){
    if(!Number.isSafeInteger(count)||count<0)throw new Error('Invalid sample count')
  }
  if(homes>9||!homes||workers>homes*2||sales>homes)throw new Error('Invalid opening')
  const charges=duplex?250000:0
  const upkeep=3*8500+30000+25000+30*900+(duplex?20000:0)
  const balances:Record<string,number>={town:start,employer:workers*40000,shop:0,maintenance:0,contractor:0}
  const entries=[
    {id:'build',from:'town',to:'contractor',amount:charges},
    {id:'upkeep',from:'town',to:'maintenance',amount:upkeep}
  ]
  for(let i=0;i<homes;i++){
    balances['home'+i]=45000
    entries.push({id:'property'+i,from:'home'+i,to:'town',amount:9000})
  }
  for(let i=0;i<visitors;i++)balances['visitor'+i]=2700
  const shifts=Array.from({length:workers},(_,i)=>({
    id:'shift'+i,worker:'home'+(i%homes),home:'town',employer:'employer',gross:40000,withheld:3600
  }))
  const purchases=Array.from({length:sales+visitors},(_,i)=>({
    id:'sale'+i,buyer:i<sales?'home'+i:'visitor'+(i-sales),seller:'shop',destination:'town',price:2500,tax:200
  }))
  const {wages,checkout,taxes}=householdEntries(balances,[],entries,['town'],{shifts,purchases})
  const closing=post(post(balances,[...entries,...wages]),checkout).town
  const tax=(kind:string)=>taxes.filter(t=>t.kind===kind).reduce((n,t)=>n+t.amount,0)
  return {start,charges,upkeep,property:homes*9000,wages:tax('wages'),sales:tax('sales'),
          closing,net:closing-start+charges}
}

export function budgetStudy(){
  const samples=[]
  for(const start of [900000,3000000])for(const duplex of [false,true])
    for(const occupied of [7,8])for(const staffed of [false,true])for(const visitors of [0,4]){
      const workers=staffed?11:5
      samples.push({duplex,occupied,staffed,visitors,workers,
        ...budgetTrial(start,occupied,workers,staffed?6:0,staffed?visitors:0,duplex)})
    }
  return samples
}
