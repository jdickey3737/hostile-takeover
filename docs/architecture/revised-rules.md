# Revised rehearsal rules · `central-park-4`

The development baseline follows the [December scripted playtest](../../playtests/ISSUES.md). `Play.html` starts new towns on [central-park-6](economy.md#playable-economy) and replays existing towns under their saved rules. `Play-original.html` starts the `central-park-3` benchmark. `Play-revised.html` remains available for preview saves. All three pages share one source and have separate save slots. `central-park-3` replays exactly as before: the 2,160-game sweep of the earlier rules is unchanged to the cent, and a three-month save reopens with identical cash and history.

Every number here is a starting value chosen to make one playtest finding go away. None has been played by a person.

## What changes

| Area | `central-park-3` | `central-park-4` | Where |
| --- | --- | --- | --- |
| Cash gap before receipts | Game ends when cash is under next month's bills | The bank covers a gap for a 10% fee, up to $1,500 owed. The game ends only past that limit | `bridge`, `creditLimit`, `closeMonth` |
| Repayment | — | Automatic from spare cash at the start of a later month | `closeMonth` |
| Month-4 checkpoint | Net as charged | Net less job support already certain for next month, as month 6 does | `supportReserve`, `checkpoint` |
| Final goal | 28 residents and a surplus | Adds $1,000 cash after debts | `cashGoal`, `reserveCash` |
| Final standing | Pass or fail | Three levels: 28 residents and a surplus; 32 and $300; 36 and $375 with no debt | `standings`, `standing` |
| Property tax | $90 per single home, duplex $0 | Cottage $60, two-story and block home $90, three-story $120, duplex unit $30 | `propertyDue` |
| Wage tax and shopping | No link | Households spend 120%, 100% or 75% of their shop budget at 6%, 9% or 12% | `spendingShare` |
| Job support | $10 per worker without a job | $25 | `supportRate` |
| Grocer bid | `min(3, households) + 4` for a guarantee, plus a random 0 to 4 | Adds +1, 0 or −1 for 6%, 9% or 12% wage tax and +1 when at least half its workers have jobs. Highest offer wins. Only an exact tie is drawn | `closeMonth` |
| Grocer export | $1,600 a month | $900 a month | `exportPrice` |
| Heat wave | Month 3, before a service center can open | Month 5 | `heatMonth` |
| Northgate challenge | $6,000, always listed | $2,400, listed once a ramp is open | `challengeFee`, `options` |
| Service ceiling | 45 residents | One $600 expansion adds 33 places and $50 upkeep | `options`, `closeMonth` |
| Build menu | Lists work that cannot finish | Drops it, and names an unmet requirement in `needs` | `options` |
| Home cards | Beds | Families who move in | `options`, `homePlaces` |
| Misplaced building | Stays, charging upkeep | A building with no street access and no residents can be cleared for $100 and one action | `options`, `closeMonth` |
| Rivals | Fixed script | A rival that loses a family to the player cuts its wage tax to 6% | `closeMonth` |
| Takeover test | Not reported | Spending and resident dependence reported both ways each month. No bid can be made | `Summary.pressure` |

## What the sweep shows

Month-6 net after the scoring reserve, 60 seeds, $50 public pay. "Wins" counts all three final goals.

| Plan | 6% tax | 9% tax | 12% tax | Wins at best rate |
| --- | --- | --- | --- | --- |
| Block and street only | −$104 | −$102 | −$101 | 0 of 60 |
| Shop | +$252 | **+$258** | +$206 | 60 |
| Shop, one more home in month 5 | +$352 | **+$352** | +$311 | 60, level 2 |
| Regional (ramp) | +$400 | +$500 | **+$589** | 60 |
| Homes only | −$57 | −$54 | −$51 | 0 |
| Grocer bid | **+$249**, bid won 60 of 60 | bid won 30 of 60 | bid lost 60 of 60 | 60 at 6% |

Under `central-park-3`, 12% was best for every plan, the bid was 30 of 60 at any rate, and the shop plan won by $18.

## Known gaps

- **The challenge is affordable and sometimes winnable.** A town with a block, a market, a ramp, a service center and one new home won 18 of 60. Without a service center it won 5 of 60 at best, because the park's 12 service places leave no room for a Northgate family. The game does not tell the player that.
- **Homes without jobs now lose.** That was the intent of the $25 support rate, but it removes "homes only" as a third strategy until it has a source of work.
- **Public pay is still a pure cost** unless the town has a ramp.
- **Seeds still change little** without a ramp.
- **Level 3 has one known route**: win the grocer at 6% and add three homes in months 5 and 6.
- **Three months of takeover pressure cannot build up** in a six-month rehearsal. With a ramp opening in month 4, the longest run seen was 2 of 3 months.

## Takeover slice

[`core/takeover.mts`](../../foundation/core/takeover.mts) is pure and unwired. It joins the [dependence test](takeover.md) for the right to bid with a price of 1.5 to 2.5 times assessed value that rises with approval, less 0.25 per measure held, never below 1.1. A completed bid makes the target a borough: its mayor keeps running it, the owner takes 20% of receipts, and independence returns after three closes without dependence or a buy-back at the price paid. See [`takeover.test.mts`](../../foundation/test/takeover.test.mts) for worked numbers.
