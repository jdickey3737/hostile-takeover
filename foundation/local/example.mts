// Read-only demonstration using the design fixture in an in-memory session.
import { session } from './session.mts'
import { fixture } from '../test/opening.mts'

const usd = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'})
const format = (cents: number) => usd.format(cents / 100)
const game = session(':memory:', fixture())
try {
  game.submit('draft',{kind:'save',seat:'A',revision:0,orders:['street','duplex','guarantee']})
  game.submit('freeze',{kind:'cutoff'})
  game.submit('close',{kind:'settle'})
  const r = game.report('A')
  console.log('Example town ' + r.seat + ' · Round ' + r.turn + ' · Saved plan ' + r.revision)
  console.log('Opening cash     ', format(r.opening.cash))
  for (const item of r.orders) {
    console.log(('  ' + item.order).padEnd(17), format(-item.cost))
    if (item.reserved) console.log('    Set aside    ', format(item.reserved))
  }
  console.log('Closing cash     ', format(r.closing.cash))
  console.log('Still reserved   ', format(r.closing.held))
  console.log('Available now    ', format(r.closing.available))
} finally { game.close() }
