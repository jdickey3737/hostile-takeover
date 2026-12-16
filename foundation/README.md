# Local round foundation

This is the first part of [Step A](../docs/architecture/build-plan.md). It runs one round without a screen. The question it answers is whether the plan a player saved produces the correct charges, even after a restart or a lost confirmation.

## Run the checks

From the repository root, using Node.js 26.8.2 with built-in TypeScript and SQLite support, run the following command. No package installation is needed.

```sh
node --test foundation/test/*.test.mts city-grid/engine.test.js
```

## Follow one plan

1. Supply an opening with a rules version, seats, balances, action limits and eligible offers. Players submit offer IDs. The opening supplies prices.
2. Preview a plan without saving it. Save against the current revision. Undo by saving the revised list, including an empty list to cancel everything.
3. Lock a specific revision and hash to prevent further edits. A manual cutoff freezes every seat's latest accepted plan, including untouched empty plans.
4. Settle once. The result lists transfers, outstanding holds, cash and spendable funds.

In the [test opening](test/opening.mts), a town starts with $30,000. A street, duplex and retail guarantee cost $3,100 together. Cash falls to $26,900. The guarantee also reserves $1,650, leaving **$25,250 available**. Removing the guarantee before locking releases the reservation and cancels the $600 signing fee.

## Module boundaries

| File | Responsibility |
| --- | --- |
| [Round](core/round.mts) | Validate plans and advance the round. The caller supplies the hash function and opening data. |
| [Ledger](core/ledger.mts) | Check integer amounts in cents, protect reserved funds and balance transfers. A payroll helper splits gross pay using a supplied withholding amount. |
| [Local session](local/session.mts) | Store accepted commands and receipts in SQLite. Reopen with the same opening and one file per round. Replay checks each recorded result. |
| [Tests](test/round.test.mts) | Exercise retries, cutoff timing, invalid plans, reordered inputs, accounting and corrupted receipts. |

Reuse a request ID only to retry the same command. A retry returns the original receipt and the current phase. A changed command needs a new ID.

This adapter assumes a trusted local caller. Hosted play, browser storage and automatic deadlines remain open. The fixture exercises costs only. It places no buildings, chooses no tenants and runs no household simulation. Holds appear in the closing result. Carrying them into later rounds and settling contracts are future work. The existing prototype runs separately.
