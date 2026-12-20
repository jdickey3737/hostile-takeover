// Test games carry their own configuration and one untouched return save.
function openSettings(){
 const initial={...defaultTuning(),...game.tuning}
 if(![budgetStart,affordabilityStart,seasonStart,commerceStart,eventStart].includes(defaultStart))delete initial.household
 if(![budgetStart,economyStart,affordabilityStart,seasonStart,commerceStart,eventStart].includes(defaultStart))delete initial.region
 if(defaultStart!==commerceStart&&defaultStart!==eventStart)delete initial.workshop
 const rows=Object.entries(initial).map(([id,row])=>{
  const fields=Object.entries(row).map(([key,value])=>{
   const [label,,max]=settingFields[key]
   return '<label>'+label+'<input type="number" required step="1" min="'+settingMin(id,key)+'" max="'+max+'" data-setting="'+id+'" data-field="'+key+'" value="'+value+'"></label>'
  }).join('')
  return '<fieldset><legend>'+(id==='street'&&defaultStart===eventStart?'Street base rate · paving costs half this per cell plus $100 per section':settingNames[id])+'</legend><div class="fields">'+fields+'</div></fieldset>'
 }).join('')
 const note=save.returnTo?'Starting another test replaces this test. Your original town stays saved.':'Try a new town with the same seed. Your current town and draft stay saved.'
 dialog('Game settings','<p>'+note+'</p><div id="tuneTools">'+(save.returnTo?'<button id="returnTown">Return to my town</button>':'')+'<button id="defaults">Restore defaults</button></div>'+
  '<p>'+([budgetStart,affordabilityStart,seasonStart,commerceStart,eventStart].includes(defaultStart)?'The take-home benchmark sets spending targets across all towns. Wages still depend on jobs. Regional settings apply to every town. ':'')+'Building prices are list prices before Admin percentages and inflation. Building settings apply to your town. Size is in grid cells. Capacity is per dwelling. Smaller homes or service limits may prevent arrivals.</p><div id="tuning">'+rows+'</div><p id="settingsError" role="alert"></p>',
  'Start test game',()=>startSession({start:defaultStart,balance:save.balance,taxes:game.taxes,pay:50,seed:save.seed,plays:[],orders:[],tax:game.taxes?save.tax:9,extended:false,tuning:readSettings(),returnTo:save.returnTo??save}),'Cancel')
 function startSession(next){
  save=next;group='All';view='grid';turn=0;dusk=false;zoom=false;cache=''
  recover();render();window.scrollTo(0,0)
 }
 const fields=[...$('tuning').querySelectorAll('input')]
 function readSettings(){
  const settings=defaultTuning()
  for(const input of fields)settings[input.dataset.setting][input.dataset.field]=input.valueAsNumber
  return validateTuning(settings)
 }
 function check(){
  let issue=''
  try{readSettings()}catch(e){issue=e.message}
  $('settingsError').textContent=issue
  $('accept').disabled=!!issue
 }
 $('tuning').oninput=check
 $('defaults').onclick=()=>{
  const defaults=defaultTuning()
  for(const input of fields)input.value=defaults[input.dataset.setting][input.dataset.field]
  check()
 }
 if(save.returnTo)$('returnTown').onclick=()=>{$('modal').close();startSession(save.returnTo)}
}

// Use the same draft, tax and loan functions as the match. Never execute user input.
function openAdmin(){
 if(!game.balance)return openSettings()
 const fresh=game.finished
 const locked=!fresh&&game.rivalry?.borough?.target===0
 const rates={income:save.tax,sales:salesRate(game),services:serviceRate(game)}
 const rateFields={income:['Income tax on wages (%)',9],sales:['Retail sales tax (%)',8],services:['Service tax (%)',8]}
 const controls=Object.entries(rateFields).map(([key,[name]])=>
   '<label>'+name+'<input type="number" required min="0" max="20" step="1" data-rate="'+key+'" value="'+rates[key]+'" '+(locked&&key==='income'?'disabled':'')+'></label>').join('')
 const taxes='<fieldset><legend>Income, goods and services</legend><div class="fields">'+controls+'</div>'+
  '<p>Income tax = resident wages × rate. Retail tax follows the shop, including visitor sales. Higher checkout prices can send shoppers elsewhere. Service tax applies to local household bills for transport, utilities, health and other essentials. Housing and outside food supplies are excluded.</p>'+
  (locked?'<p>The borough owner sets income tax.</p>':'')+'</fieldset>'
 const groups=[
  ['Property tax',['cottage','twostory','threestory','block','flats','duplex'],'Monthly tax = occupied homes × the amount for each home type, less any relief. Empty homes pay nothing.'],
  ['Services',['base','resident','threshold','saving'],'Base + residents × inflation-adjusted rate − shared service savings. Only covered residents above the threshold get a discount. Minimum $5 each before staffing savings.'],
  ['Shop rent',['rent'],'Town rent = sales × share, capped at rent paid by shops. This is separate from sales tax.'],
  ['Construction',['small','large','branch'],'Price = list price × percentage × inflation factor. Building settings set the list price.'],
  ['Housing loans',['down','fee','early','penalty'],'Fee = borrowed amount × months × monthly fee ÷ 1,000. Payments through completion have the weight below when at least two later payments remain. The rest have weight 100. Early payoff waives future fees and adds the signed penalty on future principal.']
 ]
 const fields=groups.map(([name,keys,formula])=>'<fieldset><legend>'+name+'</legend><p>'+formula+'</p><div class="fields">'+keys.map(key=>{
  const [label,,min,max]=balanceFields[key]
  return '<label>'+label+'<input type="number" required min="'+min+'" max="'+max+'" step="1" data-balance="'+key+'" value="'+game.balance[key]+'"></label>'
 }).join('')+'</div></fieldset>').join('')
 dialog('Admin · Economy',lengthPicker()+'<div id="tuneTools">'+(save.returnTo?'<button id="returnTown">Return to my town</button>':'')+
  '<button id="buildSettings">Building and region settings</button><button id="defaults">Restore defaults</button></div>'+
  '<p>'+(fresh?'Start a new test with the same seed.':'Try these rules on a copy from Month '+game.opening.turn+'. Completed months and signed loans stay unchanged.')+' Return to your original town from Admin.</p>'+
  '<div id="tuning" class="economyAdmin"><div id="balancePreview" role="status"></div>'+taxes+fields+'</div><p id="settingsError" role="alert"></p>',
  fresh?'Start test game':save.returnTo?'Update test town':'Test on a copy',()=>{
   const next=fresh?{seed:save.seed,start:defaultStart,tuning:save.tuning,orders:[],plays:[],tax:9,pay:50,extended:false}:structuredClone(save)
   loadTown({...next,balance:read(),tax:rate('income'),taxes:readTaxes(),returnTo:save.returnTo??save})
  },'Cancel')
 function loadTown(next){
  save=next;workspace='town';group='All';view='grid';cache='';zoom=false
  recover();render();window.scrollTo(0,0)
 }
 const inputs=[...$('tuning').querySelectorAll('[data-balance]')]
 const taxInputs=[...$('tuning').querySelectorAll('[data-rate]')]
 const rate=key=>checkRate(taxInputs.find(el=>el.dataset.rate===key).valueAsNumber)
 const readTaxes=()=>purchaseTaxes(rate('sales'),rate('services'))
 function read(){return validateBalance(Object.fromEntries(inputs.map(input=>[input.dataset.balance,input.valueAsNumber])))}
 function update(){
  let issue=''
  try{
   const b=read(),target=fresh?startGame(save.seed,defaultStart,save.tuning,true):game
   if(fresh&&campaignMode)launchCampaign(target,duration)
   function preview(balance,taxes,wageRate){
    const g={...target,localPayroll:true,balance,taxes},p=draft(g,fresh?[]:save.orders)
    const e=monthlyEstimate(g,p,wageRate)
    return [p.free,e.net-p.installment,e.property,e.tax,e.sales??0,e.serviceTax]
   }
   const before=preview(game.balance,game.taxes,save.tax),after=preview(b,readTaxes(),rate('income'))
   if(!fresh&&game.payoffs?.length&&after[0]<0)throw Error('Cancel early payoff or reduce costs first.')
   const example=housingQuote({name:'Apartments',price:indexed(growthTypes.flats.price*b.large,regionalMarket(target)),months:3,project:{kind:'building',homes:4,lots:[0]}},6,1,16,b)
   $('balancePreview').innerHTML='<b>M'+target.opening.turn+' estimate · Current → Test</b>'+
    ['Available before taxes','Income less bills and payments','Property tax','Income tax kept','Retail tax kept','Service tax'].map((name,i)=>line(name,cashText(before[i])+' → '+cashText(after[i]))).join('')+
    '<small>Example · 6-month apartment loan at today’s prices. '+cashText(example.down)+' down, '+cashText(example.payments[0])+' first payment, '+cashText(Math.max(...example.payments))+' peak.</small>'
  }catch(e){issue=e.message;$('balancePreview').textContent='Check the values and current plans.'}
  $('settingsError').textContent=issue
  $('accept').disabled=!!issue
 }
 $('tuning').oninput=update
 $('defaults').onclick=()=>{for(const input of inputs)input.value=balanceFields[input.dataset.balance][1];for(const input of taxInputs)if(!input.disabled)input.value=rateFields[input.dataset.rate][1];update()}
 $('buildSettings').onclick=()=>openSettings()
 if(save.returnTo)$('returnTown').onclick=()=>{$('modal').close();loadTown(save.returnTo)}
 update()
}
