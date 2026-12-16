# Local round foundation

This is the first part of [Step A](../docs/architecture/build-plan.md). It runs linked rounds without a screen. The question it answers is whether the plan a player saved produces the correct charges and carries obligations forward, even after a restart or a lost confirmation.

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
| [Local session](local/session.mts) | Store accepted commands and receipts in SQLite. Reopen with the same opening and one file per round. Replay checks each recorded result. |
| [Tests](test/round.test.mts) | Exercise retries, cutoff timing, invalid plans, reordered inputs, accounting and corrupted receipts. |

Reuse a request ID only to retry the same command. A retry returns the original receipt and the current phase. A changed command needs a new ID.

This adapter assumes a trusted local caller. Hosted play, browser storage and automatic deadlines remain open. The caller schedules obligations and supplies outcomes. The core places no buildings, chooses no tenants and runs no household simulation. The existing prototype runs separately.
