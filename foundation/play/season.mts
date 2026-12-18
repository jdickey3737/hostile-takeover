import { eventRules } from './events.mts'
import { commerceRules } from './commerce.mts'
import type { Game } from './game.mts'
import type { Opening } from '../core/round.mts'

export const seasonStart=-9
export const seasonRules=(o:Opening)=>commerceRules(o)||o.rules==='central-park-9'
export const finalMonth=(g:Game)=>eventRules(g.opening)?16:seasonRules(g.opening)?10:6

// Use settled payroll and opening households. New arrivals first count after a full month.
export function seasonProgress(g:Game){
  const rounds=g.history.filter(h=>h.month>=finalMonth(g)-2&&h.month<=finalMonth(g)).map(h=>{
    const s=h.economy!.standards!,j=h.jobs!
    const stable=s.count>0&&s.stable*2>=s.count
    return {month:h.month,stable:s.stable,count:s.count,workers:j.workers,local:j.local,outside:j.outside,
      localMet:stable&&j.local>=15,regionalMet:stable&&j.outside>=8}
  })
  const local=rounds.filter(r=>r.localMet).length
  const regional=rounds.filter(r=>r.regionalMet).length
  return {rounds,local,regional,qualified:local>=2||regional>=2}
}
