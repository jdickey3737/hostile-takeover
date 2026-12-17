# Overnight work report · 17 December 2026

A new rules version, `central-park-4`, changes the outcome of 15 of the 17 playtest issues (8 fixed, 7 partly), adds a bank credit line, final standings and a takeover readout, and leaves every earlier rules version replaying exactly as before. Nothing was pushed, posted or sent. All work is on the local branch `overnight-2026-12-17`, built on commit `b8b04d4`.

- **Tests:** 136 pass (111 before). 21 new tests cover the revised rules and the two-page build and 4 cover the takeover slice.
- **Earlier rules:** the 2,160-game sweep of `central-park-3` is identical to the cent before and after. A three-month save reopens in the new build with the same cash and history.
- **Browser:** three full six-month games and one touch playthrough at 390×844 ran with no errors.
- **Not tested:** no person has played this build. Every balance number is my choice and is listed in [`docs/architecture/revised-rules.md`](../docs/architecture/revised-rules.md) so it can be changed.

## How to try it

Open `Play-revised.html` for the revised rules. `Play.html` still plays the current rules. Each page keeps its own saved town, so the two can be played side by side and compared.

To apply the work to the repo: `git am overnight-2026-12-17.patch` on top of `b8b04d4`.

## Correction to the playtest report

Issue 5 said every game plays seed 42. That was wrong. "New game" and Restart already draw a random seed (`sites.js:133`). Only a first visit, or a save that fails to load, uses seed 42. `ISSUES.md` is corrected. The original files sent to Nick on 16 December still carry the error.

## Status of each issue

| # | Issue | Status | Before | After (revised rules) |
| --- | --- | --- | --- | --- |
| 1 | Game over for a $12 gap | Fixed | 23 of 60 early endings (regional, 6% tax, $80 pay). Random busy players: 51 of 400 | 0 of 60. Random busy players: 0 of 400. The bank covers the gap for 10%, up to $1,500 owed |
| 2 | Checkpoint rewards a slower start | Fixed | Fast start fails, slow start passes | Both score the same: the reserve for certain job support applies at month 4 |
| 3 | Cooling center unreachable | Fixed | Never offered | Offered in month 5, when a service center can be open |
| 4 | Northgate challenge unaffordable | Partly fixed | $6,000, never affordable with homes | $2,400, affordable. Won 18 of 60 with a service center and one new home, 5 of 60 without a service center |
| 5 | Seed 42 | Report corrected | — | No code change needed |
| 6 | Menu lists refused actions | Fixed | Ramps and challenge listed when they cannot work | Dropped when they cannot finish; ramp card says "Needs · Plan the access road in the same month." |
| 7 | Capacity labels | Fixed | "3 people", "15 people", header 9/15 | "Houses one family of 2", "9–10 people · 3 families", header 9/9 "Homes hold" |
| 8 | Phone UI | Mostly fixed | Header buttons 30 px tall, mouse wording, long confirm | 44 px on touch, touch wording, bill rules folded behind "How bills and taxes work". The street estimate label is unchanged |
| 9 | 12% wage tax always best | Fixed | Best for every plan | Shop town best at 9% (+$258 vs +$206 at 12%). Commuter town best at 12%. Grocer bid needs 6% |
| 10 | Grocer bid is a coin flip | Fixed | 30 of 60 at any rate, $1,600 a month | Won 60 of 60 at 6%, 30 of 60 at 9%, 0 of 60 at 12%. Pays $900 a month |
| 11 | Cash does not matter | Reduced | Goal ignores cash | Final goal needs $1,000 after debts. Projects still do not pay back within six months |
| 12 | Cottages best, duplexes untaxed | Fixed | Flat $90, duplex $0 | $60 / $90 / $120 by size, duplex unit $30 |
| 13 | Highway plan dominates | Reduced | +$371 vs +$66 vs +$10 | +$589 vs +$258. Both win by more than any single charge. Homes-only no longer wins |
| 14 | Unemployment barely registers | Reduced | Homes plan wins with 14 of 16 jobless | Loses at −$54. Public pay is still a pure cost without a ramp |
| 15 | Seeds change little | Open | ±$2 without a ramp | Unchanged |
| 16 | Rivals follow a script | Started | No reaction | A rival that loses a family to the player cuts its wage tax to 6% next month |
| 17 | Late game | Reduced | Empty months 5–6, 45-resident cap, no recovery | Expansion to 78 service places, heat wave in month 5, three standings, bank credit. A building left without a street can be cleared for $100 |

## Added beyond the issue list

- **Final standings.** Level 1: 28 residents and a surplus. Level 2: 32 and $300. Level 3: 36 and $375 with no debt. Each needs the $1,000 reserve. Level 2 is reached by the shop plan with one more home in month 5 (60 of 60 seeds at 9% tax). Level 3 has one known route: win the grocer at 6% and add three homes in months 5 and 6 (30 of 30).
- **Takeover rules, first slice.** `foundation/core/takeover.mts` is pure and unwired. The right to bid uses James's dependence test. The price uses the approval premium from the Statehood proposal, discounted for dependence. The loser keeps the town as a borough.
- **Takeover readout.** Under revised rules each month reports how much of a rival's shop spending and residents the player draws, and the reverse. In 60 regional games the player held two of three measures over Fairview in 44 months. The longest run was 2 of the 3 months a bid would need, because a ramp cannot open before month 4.

## Tried and changed

- **First fix for issue 1 failed.** Letting last month's receipts cover the gap crashed the ledger with "Insufficient funds" in 91 sweep games, because bills are paid before receipts arrive. Replaced with a real bank advance credited before the round opens.
- **Credit tied to receipts was too tight.** Random busy players ended early in 24% of games. A fixed $1,500 limit brought that to 0%.
- **Civic decisions were not reachable on a phone.** A tap test showed the expansion, cooling center and challenge sat behind buttons that are hidden on small screens. They now appear as buttons under the monthly results.
- **Holding new homes open for Northgate families was tried and reverted.** Wins stayed at 12 to 18 of 60 with or without it. The real limit was service capacity.
- **Standing thresholds were first set out of reach** (36 and 45 residents). Lowered after a search showed what cash and land allow.

## Open items that need a decision

1. **Is a new rules version the right vehicle?** It keeps old saves and comparisons intact, but it means two rule sets to maintain until one is retired.
2. **Should the game ever end early?** With credit, a careless town now plays all six months and fails the goals instead.
3. **The Northgate challenge depends on service capacity the player cannot see.** With only the park's 12 service places, a Northgate family has no room to move in. Either say so on the challenge card or count shoppers and workers as well as movers.
4. **Job support at $25 removes "homes only" as a strategy.** Keep that, or give homes a source of work.
5. **Grocer export at $900.** It still decides who reaches level 3.
6. **Takeover price inputs.** The slice assumes an approval score from 0 to 100 and an assessed value. Neither exists in the game yet.

## What was run

| Check | Result | Script |
| --- | --- | --- |
| Full test suite | 136 pass, 0 fail | `node --test foundation/test/*.test.mts city-grid/engine.test.js` |
| Earlier rules unchanged | 2,160 games identical | `node 02-tax-pay-sweep.mts`, compared with `output/02-tax-pay-sweep.txt` |
| Revised sweep | 2,880 games | `START=-4 node 08-revised-sweep.mts` |
| Standings search | 210 games | `node 09-standing-search.mts` |
| Challenge | 540 games | `START=-4 node 10-challenge-revised.mts` |
| Random players | 800 games | `START=-4 node 05-random-players.mts` |
| Browser, revised games | 3 games, no errors | `ui_revised_playthrough.py` |
| Browser, touch playthrough | 1 game, no errors | `phone_playthrough.py` |
| Browser, tap through City Hall to plan the expansion | Works, no errors | run by hand with Playwright |
| Browser, tap to clear a misplaced cottage, then reload | Building gone, save replays | run by hand with Playwright |
| Save compatibility | Identical state in old and new build | `save_compat.py` |
