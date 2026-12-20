# Playtest scripts

Written against commit b8b04d4 (2026-12-16 20:05) with Node 22.

The findings are written up in [ISSUES.md](ISSUES.md), one section per issue.

Run any script from inside this folder, for example:

    node 02-tax-pay-sweep.mts

`h.mts` is the shared harness. `play(plan, seed, verbose)` plays up to six months
through `startGame`, `draft` and `closeMonth`, and drops any order the engine
refuses, the way a player who is told "no" would. Orders use the engine's own
tokens, for example `street@15,27,39` and `infill@36:0`.

| Script | What it does |
| --- | --- |
| 01-reference-plans | The idle, shop, regional and homes plans on seed 42, month by month |
| 02-tax-pay-sweep | Those four plans x wage tax 6/9/12 x public pay 50/65/80 x seeds 1-60 |
| 03-new-player-scenarios | Eight mistakes and side options, plus the build menu for each month |
| 04-grocer-and-challenge | Grocer bid outcomes over 60 seeds; cheapest route to the Northgate challenge |
| 05-random-players | 800 random games; counts every refusal message |
| 06-challenge-minimal | Northgate challenge with 0 or 1 home, 40 seeds |
| 07-shortfall-seeds | Seeds where the regional plan ends early at 6% tax and $80 pay |
| phone_playthrough.py | Playwright run of Play.html at 390x844 with touch (set the file path first) |

| 08-revised-sweep | The sweep under the revised rules, with reserve, standing and debt. Run with `START=-4` |
| 09-standing-search | Which plans reach each revised standing |
| 10-challenge-revised | Northgate challenge under the revised rules. Run with `START=-4` |
| ui_revised_playthrough.py | Three full revised games driven through the built page |
| save_compat.py | Loads one saved town in an earlier and the current `Play.html` and compares state |

`START=-4` plays the revised rules (`central-park-4`). Without it the scripts play `central-park-3`, which the issue report was written against.

`output/` holds the results these scripts produced. [OVERNIGHT.md](OVERNIGHT.md) reports the work done on 17 December.

## Housing pressure

Run `node 11-household-budgets.mts --affordability` for the version 8 comparison. Omit the flag to repeat version 7. Run `node 12-retention.mts` to compare crew and relief decisions and vary the final wage and tax settings over identical openings.

## Recovery after mistakes

Run `node playtests/16-recovery.mts` from the project root. See the [three simulated players and recommendations](recovery-review.md) and [recorded results](output/16-recovery.txt). The bank and shared-tax experiments are confined to this test.
