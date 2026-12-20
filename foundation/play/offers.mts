// Prices in cents. Only a winning offer pays the grocer.
export const packages={
  grant:{name:'Opening grant',detail:'Pay $450 when the grocer opens. Stronger when few customers are nearby.',hold:45000},
  rebate:{name:'One-year tax rebate',detail:'Let the grocer keep half the retail sales tax for 12 months. Customers pay the same total. More valuable in a busy town.',hold:0},
  payroll:{name:'Local hiring subsidy',detail:'Reimburse $50 per filled shop job each month for three months, up to $150 per month. Unused reserves return to you.',hold:45000}
}
export type Incentive=keyof typeof packages
export function incentive(id:string):id is Incentive{return Object.hasOwn(packages,id)}
export function bidStrength(id:Incentive|undefined,residents:number,jobless:number){
  if(id==='grant')return residents<10?5:4
  if(id==='rebate')return Math.min(5,2+Math.floor(residents/4))
  if(id==='payroll')return Math.min(5,3+jobless)
  return 0
}
export function rebateActive(id:Incentive|undefined,age:number){
  return id==='rebate'&&age>=1&&age<=12
}
export function subsidy(id:Incentive,age:number,staff:number){
  if(id==='grant'&&age===1)return {amount:45000,charge:45000}
  if(id==='payroll'&&age>=1&&age<=3)return {amount:15000,charge:Math.min(3,staff)*5000}
}
