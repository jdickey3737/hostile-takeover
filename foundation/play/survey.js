function surveyHistory(){
 return [...(save.polls??[])].reverse().map(p=>{
  const title=document.createElement('strong')
  title.textContent=p.question
  return '<h3>Month '+p.month+' · '+p.households+' households</h3>'+title.outerHTML+
    '<div class="ledger">'+p.topics.map((t,i)=>line(surveyTopics[t],p.votes[i]+' · '+Math.round(100*p.votes[i]/p.households)+'%')).join('')+'</div>'
 }).join('')
}
function openSurvey(){
 const previous=save.polls?.at(-1)
 const next=previous&&previous.month+surveyInterval
 if(next&&game.opening.turn<next)return dialog('Resident survey',surveyHistory()+'<p>Next survey in month '+next+'.</p>','Done')
 const count=game.opening.households.filter(h=>h.home.seat==='A').length
 if(!count)return dialog('Resident survey','<p>Wait for your first households to move in.</p>','Done')
 const options=surveyQuestions.map((q,i)=>'<option value="'+i+'">'+q.question+'</option>').join('')
 const checks=Object.entries(surveyTopics).map(([key,text])=>'<label><input type="checkbox" value="'+key+'"> '+text+'</label>').join('')
 dialog('Resident survey','<div id="poll"><p>'+count+' households · One vote per household. Free, no action required. One question every five years (60 months), so choose carefully.</p>'+
  '<label>Question<select id="pollChoice">'+options+'<option value="custom">Write my own question</option></select></label>'+
  '<label id="pollCustom" hidden>Your question<input id="pollText" maxlength="140" placeholder="Which improvement would make you stay?"></label>'+
  '<fieldset id="pollTopics"><legend>Answer choices</legend>'+checks+'</fieldset>'+
  '<p id="pollHint"></p><p>Responses reflect current conditions and personal priorities. Sending uses your survey immediately.</p></div>',
  'Send survey',()=>{
   const result=pollHouseholds(game,save.polls??[],form())
   save.polls=[...(save.polls??[]),result]
   render()
   dialog('Survey results',surveyAdvice()+surveyHistory()+'<p>Next survey in month '+(result.month+surveyInterval)+'. See results in People.</p>','Done')
  },'Cancel')
 const boxes=[...$('pollTopics').querySelectorAll('input')]
 function form(){
  return surveyQuestions[$('pollChoice').value]??{question:$('pollText').value.trim(),topics:boxes.filter(b=>b.checked).map(b=>b.value)}
 }
 function update(){
  const q=form(),custom=$('pollChoice').value==='custom'
  $('pollCustom').hidden=!custom
  $('pollHint').textContent=custom?'Ask a priority question and select 2–6 answers. Households rank those topics. The wording is for your records.':'Choose “Write my own question” to customize the answers.'
  $('accept').disabled=!q.question||q.topics.length<2||q.topics.length>6
 }
 $('pollChoice').onchange=()=>{
  const preset=surveyQuestions[$('pollChoice').value]
  for(const box of boxes){box.checked=!!preset?.topics.includes(box.value);box.disabled=!!preset}
  update()
 }
 $('pollChoice').onchange()
 $('poll').oninput=update
}
