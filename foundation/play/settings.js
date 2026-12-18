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
  '<p>'+([budgetStart,affordabilityStart,seasonStart,commerceStart,eventStart].includes(defaultStart)?'The take-home benchmark sets spending targets across all towns. Wages still depend on jobs. Regional settings apply to every town. ':'')+'Building settings apply to your town. Size is in grid cells. Capacity is per dwelling. Smaller homes or service limits may prevent arrivals.</p><div id="tuning">'+rows+'</div><p id="settingsError" role="alert"></p>',
  'Start test game',()=>startSession({start:defaultStart,pay:50,seed:save.seed,plays:[],orders:[],tax:9,extended:false,tuning:readSettings(),returnTo:save.returnTo??save}),'Cancel')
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
