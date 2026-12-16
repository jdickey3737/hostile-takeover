// Candidate evidence only. Each direction is measured independently.
// Snapshots refer to the same observation window. No takeover thresholds here.
export type Evidence = {
  people:{id:string; start:string; end:string}[]
  purchases:{id:string; home:string; destination:string; price:number}[]
  work?:{id:string; home:string; workplace:string; paidMinutes:number}[]
}

function sum<T extends {id:string}>(rows:T[],value:(r:T)=>number) {
  const seen=new Set<string>()
  let total=0
  for(const row of rows){
    const n=value(row)
    if (!row.id.trim() || seen.has(row.id) || !Number.isSafeInteger(n) || n<0 ||
        !Number.isSafeInteger(total+n)) throw new Error('Invalid influence evidence')
    seen.add(row.id)
    total+=n
  }
  return total
}
function fraction(numerator:number,denominator:number){
  return {numerator,denominator,share:denominator ? numerator/denominator : null}
}
export function influenceFrom(origin:string,rival:string,data:Evidence) {
  if(!origin.trim() || !rival.trim() || origin===rival)throw new Error('Choose two different towns')
  const residents=data.people.filter(p=>p.start===origin)
  const purchases=data.purchases.filter(p=>p.home===origin)
  const shifts=data.work?.filter(p=>p.home===origin)
  return {
    origin,rival,
    people:fraction(sum(residents,p=>Number(p.end===rival)),residents.length),
    spending:fraction(sum(purchases,p=>p.destination===rival?p.price:0),sum(purchases,p=>p.price)),
    work:shifts?fraction(sum(shifts,p=>p.workplace===rival?p.paidMinutes:0),sum(shifts,p=>p.paidMinutes)):null
  }
}
