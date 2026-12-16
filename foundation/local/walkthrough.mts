import { nextOpening } from '../core/round.mts'
import { digest, session } from './session.mts'
import { roadOpening } from '../test/neighborhood.mts'

// A scripted integration example. The scenario supplies deliveries, choices,
// wages and taxes. No decision model or winning strategy is implied.
export function walkthrough() {
  let opening = roadOpening()
  opening.balances.buyer = 1_000_000
  opening.balances.employer = 12_000
  opening.balances.shop = 0
  // Start with approach roads in this fixture to keep the three-action opening.
  for(const seat of opening.seats.slice(0,2)){
    const road=seat.offers.find(o=>o.id==='connect')!.project!
    if(road.kind==='road')seat.neighborhood!.roads!.push(road)
  }
  const worker = 'B-family-0'
  const reports = []
  for (const [i,units] of [0,10,6,0].entries()) {
    const game = session(':memory:',opening)
    try {
      const orders = i === 0 ? ['duplex','guarantee','ramp-west'] : i === 1 ? ['street'] : []
      const draft = game.preview('A',orders)
      game.submit('save',{kind:'save',seat:'A',revision:0,orders})
      game.submit('lock',{kind:'lock',seat:'A',revision:draft.revision,hash:draft.hash})
      if (!i) game.submit('rival',{kind:'save',seat:'B',revision:0,orders:['ramp-east']})
      game.submit('cutoff',{kind:'cutoff'})
      const hold = opening.holds?.find(h => h.account === 'town-A')
      const home = opening.households!.find(h => h.account === worker)!.home.seat
      game.submit('close',{
        kind:'settle',
        due:hold ? [{id:hold.id,amount:55_000,charge:(10-units)*5_500,recipient:'buyer'}] : [],
        transfers:units ? [{id:'shipment',from:'buyer',to:'town-A',amount:units*16_000}] : [],
        moves:i === 1 ? [{household:worker,to:{seat:'A',building:'duplex',unit:0}}] : [],
        activity:{
          shifts:[{id:'work',worker,employer:'employer',home:'town-'+home,gross:3000,withheld:270}],
          purchases:[{id:'groceries',site:'market',buyer:worker,seller:'shop',destination:'town-A',price:2500,tax:200}]
        }
      })
      const state = game.inspect()
      reports.push(game.report('A'))
      // Keep only the unused street repair available for the next test round.
      opening = nextOpening(state,opening.seats.map(s => ({
        ...s, offers:s.offers.filter(o => i === 0 && o.id === 'street')
      })),digest)
    } finally { game.close() }
  }
  return reports
}

if (import.meta.main) {
  const currency = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'})
  const usd = (cents:number) => currency.format(cents/100)
  console.log('Town A · Four scripted rounds · No winner')
  console.log('Start with 30 residents, nine homes and one vacancy. Town B supplies a visiting shopper.')
  for (const r of walkthrough()) {
    const h = r.housing!, c = r.construction!
    console.log('\nRound ' + r.turn + ' · ' + (r.orders.map(o => o.order).join(' + ') || 'No new orders'))
    if (c.disconnected.length) console.log('Duplex has no street access. Upkeep still applies.')
    if (c.restored.length) console.log('Street restored access to eight homes. One household moved in.')
    console.log(h.residents + ' residents · ' + c.homes + ' usable homes · ' + h.vacantHomes + ' vacant')
    console.log('Wage tax ' + usd(r.taxes.wages) + ' · Sales tax ' + usd(r.taxes.sales) +
      ' · Upkeep ' + usd(r.payments.upkeep))
    console.log('Export receipts ' + usd(r.payments.incoming-r.taxes.sales-r.taxes.wages) +
      ' · Penalty ' + usd(r.reservations.charged) + ' · Released ' + usd(r.reservations.released))
    console.log('Cash ' + usd(r.closing.cash) + ' · Reserved ' + usd(r.closing.held) +
      ' · Available ' + usd(r.closing.available))
  }
}
