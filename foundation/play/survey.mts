import type { Game } from './game.mts'
import { develop } from '../core/neighborhood.mts'
import { interests,walks } from './preferences.mts'

export const surveyInterval=60
export const surveyTopics={
  saving:'Lower taxes',park:'Access to parks',work:'Local jobs',shop:'Nearby shopping',
  services:'Service capacity',office:'Office careers',music:'Nightlife',museum:'Museums',quiet:'Quieter streets'
}
export type Topic=keyof typeof surveyTopics
export type Question={question:string;topics:Topic[]}
export type Poll=Question & {month:number;households:number;votes:number[]}
export const surveyQuestions:Question[]=[
  {question:'What would most encourage you to stay?',topics:['saving','park','work','shop','services','quiet']},
  {question:'Which new opportunity would you value most?',topics:['work','office','music','museum']},
  {question:'What should City Hall prioritize next?',topics:['saving','services','park','shop']},
  {question:'What kind of neighborhood would you prefer?',topics:['music','museum','quiet','park']}
]
export function pollHouseholds(g:Game,history:Poll[],form:Question):Poll{
  const o=g.opening,month=o.turn
  if(g.finished||month<(history.at(-1)?.month??-surveyInterval)+surveyInterval)throw Error('Survey unavailable')
  const question=form.question.trim(),topics=form.topics
  if(!question||question.length>140||topics.length<2||topics.length>6||
    new Set(topics).size!==topics.length||topics.some(t=>!Object.hasOwn(surveyTopics,t)))throw Error('Choose a question and 2–6 different topics.')
  const families=o.households!.filter(h=>h.home.seat==='A')
  if(!families.length)throw Error('Wait for residents to move in.')
  const d=develop(o.seats[0].neighborhood!,[]),walk=walks(d),town=g.towns[0]
  const population=families.reduce((sum,h)=>sum+h.size,0)
  const votes=topics.map(()=>0)
  for(const h of families){
    const p=interests(h.id,o.seed),home=h.home.building
    const scores:Record<Topic,number>={
      saving:town.tax/6+((g.strain?.[h.id]??0)>=2?2:0)+(o.balances[h.account]<50000?2:0),
      park:h.size/3+Math.min(2,walk(home,'park')/6),
      work:g.workers?.includes(h.id)?1:3,shop:town.tenant?1:2,
      services:population/Math.max(1,d.servicePlaces)*3,
      office:p.office?2.5:0,music:p.quiet ? .25 : 1,museum:1,quiet:p.quiet?2.5:.25
    }
    const score=(t:Topic)=>scores[t]+(p.favorite===t?2.5:0)
    // Stable tie order independent of how the player arranged the answers.
    const best=[...topics].sort((a,b)=>score(b)-score(a)||a.localeCompare(b))[0]
    votes[topics.indexOf(best)]++
  }
  return {month,question,topics:[...topics],households:families.length,votes}
}
