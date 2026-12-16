import { nextOpening } from '../core/round.mts'
import { escrow } from '../core/challenge.mts'
import { session, digest } from './session.mts'
import { roadOpening } from '../test/neighborhood.mts'

// A reproducible paper exercise. The moves are supplied, never predicted.
export function rivalry(outcome:'failed'|'won'|'tie'='failed'){
  let opening=roadOpening()
  const rounds=[]
  for(let round=1;round<=4;round++){
    const game=session(':memory:',opening)
    try{
      if(round===1)game.submit('challenge',{kind:'save',seat:'A',revision:0,
        orders:['connect','ramp-west','challenge-C']})
      game.submit('freeze',{kind:'cutoff'})
      const from=outcome==='won'?'C':'A',seat=from==='C'?'A':'C'
      const moves=round===2 && outcome!=='tie'?
        [{household:from+'-family-1',to:{seat,building:'homes-17',unit:2}}]:[]
      game.submit('close',{kind:'settle',moves})
      const state=game.inspect()
      const a=game.report('A'),c=game.report('C')
      rounds.push({round,homeIds:state.result!.households!.filter(h=>h.home.seat==='A').map(h=>h.id),challenger:a.closing.cash,defender:c.closing.cash,
        residents:a.housing!.residents,rivalResidents:c.housing!.residents,
        escrow:state.result!.closing[escrow],connected:c.construction!.regionalAccess,
        result:a.challenges?.[0]?.outcome ?? 'expired',award:c.challenges?.[0]?.defenderAward ?? 0})
      opening=nextOpening(state,opening.seats,digest)
    }finally{game.close()}
  }
  return rounds
}
