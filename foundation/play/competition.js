function regionComparison(h){
 if(!game.campaign?.competition)return ''
 if(!h?.regional)return pane('Regional standings','<p>Competition begins in Month 17. Compare population, jobs and visitor sales here after that month closes.</p>')
 const rows=h.regional.table
 const previous=game.history.at(-2)?.regional?.table
 const maximum=k=>Math.max(...rows.map(r=>r[k]))
 const column=(r,i,k)=>{
  const change=previous?r[k]-previous[i][k]:0
  const money=k==='visitors'
  const delta=change?'<small class="regionalDelta">'+(change>0?'+':'')+(money?cashText(change):change)+'</small>':''
  return '<td class="'+(r[k]&&r[k]===maximum(k)?'leader':'')+'">'+(money?cashText(r[k]):r[k])+delta+'</td>'
 }
 const body=rows.map((r,i)=>'<tr><th>'+names[i]+'</th>'+column(r,i,'residents')+column(r,i,'local')+column(r,i,'visitors')+'</tr>').join('')
 return pane('Regional standings · M'+h.month,
  '<div class="regionalTable"><table><thead><tr><th>Town</th><th>Residents</th><th>Local jobs</th><th>Visitor sales</th></tr></thead><tbody>'+body+'</tbody></table></div>'+
  '<small>Underlined figures lead. Jobs count residents working in their own town. Sales include buyers from all other towns, before tax.</small>'+
  '<details><summary>Who moved and what rivals funded</summary>'+rows.map((r,i)=>
   '<h4>'+names[i]+' · '+strategiesByTown[i]+'</h4>'+line('Moved in / out',r.arrivals+' / '+r.departures)+
   line('Wage tax',r.tax+'%')+'<p>'+(r.decisions.join(' · ')||'No new orders')+'</p>').join('')+'</details>')
}
function programPanel(end){
 if(!competing(game))return ''
 const current=game.campaign.competition.programs.filter(p=>!p.seat&&p.until>=game.opening.turn)
 const running=current.map(p=>line(regionalPlans.find(f=>f.id===p.id).name,'Through M'+p.until)).join('')
 if(end)return ''
 const choices=options(game).filter(o=>o.id.startsWith('civic-'))
 const planned=choices.find(o=>queued(o.id))
 const summary=current.length===2?'Both places filled':game.opening.turn+5>finalMonth(game)?'Fewer than six months left':'Choose a program'
 return pane('Public programs · '+current.length+' / 2',running+(planned?line('Planned',planned.name):'')+
  '<small>Each costs one action and one payment for six months. Start one per month.</small>'+
  '<details'+(planned?' open':'')+'><summary>'+summary+'</summary>'+regionalPlans.filter(f=>!current.some(p=>p.id===f.id)).map(f=>{
   const o=choices.find(q=>q.id==='civic-'+f.id)
   const reason=f.id==='shops'?'Open a shop first.':'Connect a service building first.'
   return '<div class="employerOffer">'+(o?controlButton(o):'<b>'+f.name+'</b> · '+(!choices.length?summary:reason))+'<small>'+f.detail+'</small></div>'
  }).join('')+'</details>')
}
function competitionWarning(){
 if(!competing(game)||game.finished)return ''
 const incoming=game.rivalry?.notice
 if(incoming?.target===0)return names[incoming.bidder]+' has bid for your town. Defend this month.'
 const owner=game.rivalry?.borough
 if(owner?.target===0)return names[owner.owner]+' controls your town. Review independence options.'
 const danger=game.history.at(-1)?.competition?.find(r=>r.origin===names[0]&&r.closes>=2)
 if(danger&&!boroughs(game).length)return danger.rival+' has held two targets for '+danger.closes+' months. Protect jobs or sales.'
 const host=hiringHost(game)
 if(host)return names[host]+' is hosting a six-month job fair. Both towns can lose workers.'
 const c=campaignActive(game)
 return c?.sponsor?names[c.sponsor]+' is recruiting through M'+c.until+'.':''
}
