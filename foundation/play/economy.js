function marketOverview(m,j){
 const rate=j?.workers?(100*j.unemployed/j.workers).toFixed(1)+'%':'No labor force'
 const metric=(name,value)=>'<div><small>'+name+'</small><b>'+value+'</b></div>'
 return '<div class="marketStats">'+metric('Annual inflation',m.inflation+'%')+
  metric('Price index',(100*m.factor).toFixed(2))+metric('Regional unemployment',m.unemployment+'%')+
  metric('Local unemployment',rate)+'</div>'+
  '<p class="marketNote">New construction, supplies and services follow regional prices. Accepted quotes stay fixed. Regional unemployment affects outside job offers.</p>'
}
function economicReport(h){
 const {market,households,shop,tenant,visitingSales,shortStock}=h.economy
 const sum=k=>households.reduce((n,r)=>n+r[k],0)
 const ledger=rows=>'<div class="ledger">'+rows.map(([label,value])=>line(label,cashText(value))).join('')+'</div>'
 const income=sum('wages')-sum('withheld')
 const spending=sum('spending')
 const noWages=households.filter(h=>!h.wages).length
 const drawing=households.filter(h=>h.change<0).length
 const burden=r=>r.wages>r.withheld?Math.round(100*(r.housing+r.bill)/(r.wages-r.withheld))+'%':'No wage income'
 const details=households.map(r=>'<details><summary>'+householdLabel(r.household,game.opening.seed)+' · '+monthlyChange(r.change)+'</summary>'+
  line('Housing incl. tax / take-home pay',burden(r))+
  ledger([['Starting savings',r.opening],['Local wages',r.wages-r.outside],['Outside wages',r.outside],
    ['Wage tax',-r.withheld],['Housing payment',-r.housing],['Property tax',-r.bill],['Shopping incl. tax',-r.spending],['Ending savings',r.closing]])+'</details>').join('')
 return marketOverview(market,h.jobs)+'<h3>Household finances</h3>'+
  (households.length?ledger([['Take-home pay',income],['Housing payments',-sum('housing')],['Property tax',-sum('bill')],['Shopping in town',sum('away')-spending],
   ['Shopping elsewhere',-sum('away')],['Change in savings',sum('change')]])+
   line('Households drawing on savings',drawing+' / '+households.length)+
   line('Households without wages',noWages+' / '+households.length)+
   '<p class="marketNote">Based on '+households.length+' households at the start of this month. Outside employers paid '+cashText(sum('outside'))+' before tax.</p>'+
   '<details><summary>See individual households</summary>'+details+'</details>':
   '<p>New households begin earning and spending the month after arrival.</p>')+
  housingPrices(h.economy.listings)+
  '<h3>'+(tenant||'Business activity')+'</h3>'+
  (shop?ledger([['Resident sales',shop.sales-visitingSales],['Visitor sales',visitingSales],['Supplies',-shop.supplies],['Rent',-shop.rent],
   ['Gross payroll',-shop.payroll],['Operating profit',shop.profit],['Tax rebate',shop.rebate],['Grant or hiring subsidy',shop.aid],
   ['Cash change',shop.change],['Business cash',shop.closing]])+
   '<p class="marketNote">Sales exclude tax. '+(shop.profit<0?'Trading did not cover costs. Incentives can cushion a loss.':'Profit is shown before incentives.')+
   (shortStock?' The shop lacked funds to stock '+shortStock+' orders.':'')+'</p>':
   '<p>No tenant traded this month. A connected storefront can compete for the grocer in month 3 or sign a co-op later.</p>')
}
function housingPrices(listings){
 if(!listings.length)return ''
 return '<h3>Home values</h3><p class="marketNote">Per unit before move-ins. New households lock in the listed monthly payment. Property tax is separate.</p>'+
  listings.map(b=>{
   const cell=String.fromCharCode(65+b.lot%12)+(1+Math.floor(b.lot/12))
   return '<details><summary>'+label(b.building)+' · '+cell+' · '+cashText(b.value)+'</summary><div class="ledger">'+
    line('Occupied before moves',b.occupied+' / '+b.units)+line('Housing payment',cashText(b.payment))+
    line('Property tax',cashText(b.property))+line('Monthly total',cashText(b.payment+b.property))+'</div></details>'
  }).join('')
}
function showEconomy(){
 const rows=[...game.history].reverse()
 const content=$('budgetContent')
 if(!rows.length){
  content.innerHTML=marketOverview(regionalMarket(game),null)+'<p>Household and business reports appear after the first month.</p>'
  return
 }
 content.innerHTML='<select id="economyMonth" aria-label="Economy period">'+rows.map(r=>'<option value="'+r.month+'">Month '+r.month+' · Actual</option>').join('')+'</select><div id="economicReport"></div>'
 const month=$('economyMonth')
 month.onchange=()=>$('economicReport').innerHTML=economicReport(rows.find(r=>r.month===Number(month.value)))
 month.onchange()
}
