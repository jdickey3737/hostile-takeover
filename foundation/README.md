# Local round foundation

This implements parts of [Steps A and B](../docs/architecture/build-plan.md). It runs linked rounds without a screen. The scenario supplies decisions so that construction, household moves and financial settlement can be tested independently of the eventual interface and citizen AI.

## Follow a neighborhood through four rounds

Run `node foundation/local/walkthrough.mts` from the repository root. This [scripted example](local/walkthrough.mts) uses four local 12×12 starting grids. The normal opening has 30 residents in eight households, one empty home, 11 street cells and six developed sites. The [regional map](core/region.mts) connects local coordinates to a shared highway network. For this walkthrough only, towns A and B already have four additional access road cells. Each places an on/off ramp using one action at the first close. The normal opening requires separate orders for the road and ramp. Both use zero-price fixtures pending balance testing.

See the [land study](../docs/architecture/land.md) for footprint assumptions. Regenerate the embedded regional and neighborhood data and [3D renderer](visual/town.mjs) in `Roads.html` with `node foundation/local/update-study.mts` after changing the layouts. Existing edge-based saves and tests keep the original map format.

| Round | What happened in Town A | Usable homes | Residents | Available |
| --- | --- | ---: | ---: | ---: |
| 1 | The town connects to the region, signs a guarantee and builds duplexes without street access. A visitor shops here. | 9 | 30 | $25,752.00 |
| 2 | A street connects eight homes. The visitor's household moves into one. The first shipment arrives in full. | 17 | 32 | $27,004.00 |
| 3 | The town starts receiving the worker's wage tax. Six of ten export units ship. | 17 | 32 | $28,098.70 |
| 4 | The last delivery fails. The remaining $550 reservation pays the penalty. | 17 | 32 | $27,903.40 |

The visitor spends $25 plus $2 of destination sales tax each round. A funded $30 shift provides $27.30 in take-home pay and $2.70 in withholding. The example fixes these amounts, the move and the deliveries. Its purpose is to make the accounting easy to trace.

The construction preview shows funds after orders and reservations in `available`. For maps it also shows `afterUpkeep`. The example charges $200 upkeep from the first close even when the duplex has no access. The local test requires funding for that bill. Insolvency rules remain open. Closing reports count actual occupants separately from capacity, identify spare places inside occupied homes and show vacancies by household size.

## Run the checks

From the repository root, using Node.js 26.8.2 with built-in TypeScript and SQLite support, run the following command. No package installation is needed.

```sh
node --test foundation/test/*.test.mts city-grid/engine.test.js
```

## See a town's closing report

Run `node foundation/local/example.mts` for an in-memory example. It prints the orders that ran, the cash remaining and the portion available for the next round.

After a successful close, the trusted host can call `game.report('A')` to rebuild town A's report from the journal. The report checks the accepted revision, costs, payments and reserves against closing balances. A charge against a reserve appears in both the payment total and the change in reserves. Count it once as an expense.

The [report](core/report.mts) lists the town's own orders and summarizes other payments without exposing rival order IDs. The local host selects the seat. A future online host must authenticate that choice and keep the full session, including `inspect()`, private.

## Follow one plan

1. Supply an opening with a rules version, seats, balances, action limits and eligible offers. Players submit offer IDs. The opening supplies prices.
2. Preview a plan without saving it. Save against the current revision. Undo by saving the revised list, including an empty list to cancel everything.
3. Lock a specific revision and hash to prevent further edits. A manual cutoff freezes every seat's latest accepted plan, including untouched empty plans.
4. Settle once. The trusted simulation can supply transfers and the portion of each previous hold due now. Charge at most that portion, release its unused balance and keep future amounts reserved. Ordinary spending must be funded before these releases and incoming payments.
5. Call `nextOpening(settledRound, nextSeats, digest)` with the next set of eligible offers. This carries forward cash, holds and the previous state hash. Open a separate journal for the new turn.

In the [test opening](test/opening.mts), a town starts with $30,000. A street, duplex and retail guarantee cost $3,100 together. Cash falls to $26,900. The guarantee also reserves $1,650, leaving **$25,250 available**. Removing the guarantee before locking releases the reservation and cancels the $600 signing fee.

## Four-round accounting check

The [continuity tests](test/continuity.test.mts) model a town signing only the guarantee. The test supplies deliveries for rounds 2–4. Each close settles $550 of the original reservation. The final change includes the $600 fee.

| Units delivered each round | Net per shipment | Total change |
| --- | ---: | ---: |
| 10 | +$1,600 | +$4,200 |
| 6 | +$740 | +$1,620 |
| 0 | −$550 | −$2,250 |

## Module boundaries

| File | Responsibility |
| --- | --- |
| [Round](core/round.mts) | Validate plans and advance the round. The caller supplies the hash function and opening data. |
| [Ledger](core/ledger.mts) | Check integer amounts in cents, protect reserved funds and balance transfers. A payroll helper splits gross pay using a supplied withholding amount. |
| [Household transactions](core/households.mts) | Fund shifts before shopping, keep withholding at the opening residence and attribute sales tax to the destination. A town retaining its own payroll withholding records it separately from cash received. |
| [Neighborhood](core/neighborhood.mts) | Check shared streets and footprints, trace access from the supplied anchor and count housing, services and upkeep. |
| [Housing](core/housing.mts) | Check simultaneous whole-household moves against connected units and report occupancy. |
| [Trade](core/trade.mts) | Independently check a proposed shipment allocation against stock, demand and shared hub capacity. See [trade infrastructure](../docs/architecture/economy.md#trade-infrastructure). |
| [Local session](local/session.mts) | Store accepted commands and receipts in SQLite. Reopen with the same opening and one file per round. Replay checks each recorded result. |
| [Tests](test/round.test.mts) | Exercise retries, cutoff timing, invalid plans, reordered inputs, accounting and corrupted receipts. |

Reuse a request ID only to retry the same command. A retry returns the original receipt and the current phase. A changed command needs a new ID.

This adapter assumes a trusted local caller. Hosted play, browser storage and automatic deadlines remain open. The caller schedules obligations, selects sites and supplies cleared purchases, moves and deliveries. The trade checker has no automatic effect on the ledger. Tenant selection, movement preferences, competing claims, insolvency and hub placement are outside this example. The existing playable prototype runs separately.
