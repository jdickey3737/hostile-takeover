# Hostile Takeover playtest issues

17 issues from a scripted playtest of the Elm Heights rehearsal (`Play.html`, rules `central-park-3`).

- **Commit tested:** `b8b04d4` (2026-12-16 20:05, "Confirm actions before queuing…")
- **Runtime:** Node 22.23, headless Chrome at 390×844 with touch
- **Baseline:** all 111 tests in `foundation/test` and `city-grid` pass; no console errors in the browser

Each section below is one issue: the heading is the title, the rest is the body. Line numbers refer to `foundation/play/` at the commit above.

## How this was tested

| Run | Games | Script |
| --- | --- | --- |
| Four reference plans × wage tax 6/9/12 × public pay 50/65/80 × seeds 1–60 | 2,160 | `02-tax-pay-sweep.mts` |
| Eight new-player scenarios on seed 42 | 8 | `03-new-player-scenarios.mts` |
| Grocer bid and Northgate challenge | 340 | `04`, `06` |
| Random players (casual and busy) | 800 | `05-random-players.mts` |
| One full six-month game through the phone UI | 1 | `phone_playthrough.py` |

The four reference plans are the idle, shop, regional and homes plans from `foundation/test/neighborhoodPaths.test.mts`. Every game went through `startGame`, `draft` and `closeMonth`, so the numbers are the engine's own. "Net" below means `goalNet(history.at(-1))`, the figure the month-6 goal checks.

These are scripted runs. They show what the rules allow and reward. They do not show what a person finds clear or fun.

The scripts are in this folder and their raw output is in `output/`. Run any of them from inside this folder, for example `node 02-tax-pay-sweep.mts`.

Order tokens used below (cell index = column + 12 × row, zero-based):

```
first    = ['infill@36:0', 'street@15,27,39,51,63,75,87']
shop     = [first, ['market@88:2'], ['duplex@72:3','services@4:3'], ['coop']]
regional = [first, ['market@88:2'], ['duplex@72:3','connect','ramp-west'], ['services@4:3','coop']]
homes    = [['infill@36:0','street@15,27,31,39,43,51,55,63,67,75,79,87,88,89,90,91'],
            ['threestory@1:0'], ['services@4:3','threestory2@73:0','threestory3@100:0'],
            ['threestory4@32:0','threestory5@68:0']]
```

---

# Bugs

## 1. Game ends early over a $12 shortfall that the month's receipts would cover

**Label:** bug · **Severity:** high

**What happens.** A town on a winning line is ended after month 5 because cash is a few dollars under next month's bills, measured before any taxes arrive.

**Reproduce (engine).** Regional plan, seed 3, wage tax 6% from month 3, public pay $80 every month.

| Month | Residents | Cash | Net |
| --- | --- | --- | --- |
| 3 | 10 | $2,424.00 | +$19.80 |
| 4 | 10 | $763.70 | +$39.70 |
| 5 | 31 | $726.80 | −$36.90 |

Month 5 news: "Month 6 requires 739 dollars for services, upkeep and holds before receipts." The game sets `shortfall: 1220` (cents) and `finished: true`. The town had 31 of 28 residents and month-5 receipts of $548.10 (property $270, wage $83.70, sales $194.40).

**How often.**

| Setting (regional plan, 60 seeds) | Early endings |
| --- | --- |
| Tax 6%, pay $80 | 23 (seeds 3, 4, 5, 8, 10, 11, 12, 13, 14, 17, 21, 23, 28, 32, 33, 41, 45, 47, 48, 51, 55, 57, 58) |
| Tax 6%, pay $65 | 3 |
| Tax 9%, pay $80 | 1 |

Random "busy" players (use every action) ended early in 51 of 400 games, 49 of them after month 5.

Seed 42 does not trigger it on this plan, and a first game in the UI is always seed 42 (issue 5), so the engine script is the quickest way to see it: `07-shortfall-seeds.mts`.

**Where.** `game.mts:489–496`. After each close, `draft(g, [])` is run for the next month and `next.free < 0` ends the game. `free` is cash minus bills and holds, before receipts. The check also forces `publicPay: 50`, so the player has no lever left.

**Related.** In the same sweep `closeMonth` threw "Lower public pay in Jobs to cover this month's bills." at the month-6 close 12 times at tax 6% / pay $80, on towns that were otherwise winning.

**Suggested fix.** Compare against expected receipts, or allow one month of arrears, or route it into the cash-recovery choice already ranked 5 in `playtest-priorities.md`. At minimum, warn one month ahead with the dollar gap.

## 2. Month-4 checkpoint fails the faster build and passes the slower one

**Label:** bug · **Severity:** high

**What happens.** Building homes and a street in month 1 fails the checkpoint. Forgetting the street until month 2 passes it.

**Reproduce (UI, seed 42).** Month 1: Three-home block at A6–C8, street on D6 and D7. Submit empty plans for months 2–4. The second row is the engine run N1 in `03-new-player-scenarios.mts`: block in month 1, street in month 2.

| Plan | M2 net | M3 net | M4 net | M5 net | Checkpoint |
| --- | --- | --- | --- | --- | --- |
| Block + street in month 1 | +$26.50 | +$26.50 | **−$23.50** | −$23.50 | Fail, with 9/9 residents and $7,244.50 cash |
| Block month 1, street month 2 | −$185.00 | +$26.50 | **+$26.50** | −$23.50 | Pass |

**Why.** Five of six workers are unemployed. Job support is charged once `strain >= 2`, at $10 per jobless worker (`game.mts:166–169`), so a $50 charge starts two closes after residents arrive. Arriving in month 1 puts the first charge in month 4. Arriving in month 2 puts it in month 5, after the checkpoint.

Across 60 seeds the month-1 version fails the checkpoint every time at every tax and pay setting (`02-tax-pay-sweep.txt`, "idle" rows).

**Suggested fix.** Judge the checkpoint on a figure that does not depend on when the charge first lands, such as a projected steady-state net, or announce the charge in the month-2 report with the exact amount and month.

## 3. The cooling center can never be built

**Label:** bug · **Severity:** medium

**Where.** `game.mts:158`:

```
if(m===3&&(!fresh||develop(map,[]).sites.some(s=>s.id==='services'&&s.connected)))add('cool',…,1200,1)
```

It is offered only in month 3 and only when a service center is already connected. The service center is first offered in month 3 and takes two months, so it is connected in month 4 at the earliest.

**Evidence.** `cool` never appears in the build menu on any plan (`03-new-player-scenarios.txt`, "options" lines). Ordering it in month 4 returns "Order unavailable."

**Suggested fix.** Remove it from the rehearsal, or offer it in the month after services connect.

## 4. The Northgate challenge cannot be afforded by a town that could win it

**Label:** bug · **Severity:** medium

**Constraints in the code.**

- Price $6,000 (`game.mts:160`).
- Needs an open ramp: "Open a ramp first." (`game.mts:296`).
- Last allowed month is 4 (`founding.mts`, `lastChallenge`).
- The access road and ramp are first offered in month 3, and the ramp takes two months.

So month 4 is the only month it can be ordered.

**Evidence.**

| Town at month 4 | Result |
| --- | --- |
| Reference regional plan | Refused: "Short by $3,709.50" |
| 7-cell street, two cottages, access road, ramp | Refused: "Short by $292.50" |
| 2-cell street, one cottage, access road, ramp | Accepted. 0 gained, 0 lost. Failed 40 of 40 seeds. "Northgate received $6,000." |
| 2-cell street, no homes | Accepted. Failed 40 of 40 seeds |

In every run where the town was small enough to pay, no Northgate household moved in, and a tie loses the fee.

**Suggested fix.** Reprice it against typical month-4 cash ($750–$2,500 on the reference plans), allow it in months 5–6, or hide it until it is reachable.

## 5. The first game on every device is seed 42

**Label:** bug · **Severity:** low

**Correction.** An earlier draft of this report said every game plays seed 42. That was wrong. "New game" and Restart draw a random seed (`sites.js:133`, `seed:Math.floor(Math.random()*999999)`).

**What is true.** A first visit starts on seed 42 (`ui.js:7`), and a save that fails to load falls back to seed 42 (`ui.js:51`). "Start test game" reuses the current seed (`settings.js:14`), which is intended.

**Effect.** Every new tester's first game is identical. That helps comparison, but it hides seed-dependent problems from first sessions: issue 1 never occurs on seed 42 with the reference regional plan.

**Suggested fix.** Keep it if the shared first game is deliberate. If not, draw a seed on first load.

## 6. The build menu lists actions the engine then refuses

**Label:** bug · **Severity:** medium

The menu from `options()` on the shop plan, seed 42:

| Month | Listed, but refused or pointless |
| --- | --- |
| 3 | `ramp-west` and `ramp-east` are refused unless the access road is in the same plan. `challenge-C` is refused: no ramp can be open yet |
| 4 | Same three |
| 5 | Both ramps: accepted, but they open in month 6 with no month left to use them |
| 6 | Both ramps: "Would finish after month six." |

Refusals collected from 800 random games (25 placement tries per pick):

| Message | Count | Source |
| --- | --- | --- |
| Plan the access road first. | 25,575 | `game.mts:278` |
| Would finish after month six. | 17,100 | `game.mts:274` |
| Open a ramp first. | 9,000 | `game.mts:296` |
| Extend a connected street to D8 first. | 6,175 | |
| Keep D9–D12 clear for the highway access road. | 2,314 | |

**Suggested fix.** Grey out an option with its unmet requirement shown on the card ("Needs access road"), and drop options that cannot finish in the months left.

## 7. Capacity labels promise more residents than will arrive

**Label:** bug · **Severity:** low

| Card text (`game.mts:132`) | `capacity` | `household` (`placement.mts:26–28`) |
| --- | --- | --- |
| Cottage · "3 people" | 3 | 2 |
| Two-story house · "4 people" | 4 | 3 |
| Three-story house · "5 people" | 5 | 4 |
| Three-home block · "15 people · 3 × 5" | 15 | 9 or 10 arrive (applicant sizes 2, 3, 4 in `founding.mts`) |

After the block fills, the header shows "9/15 Residents / Capacity", which reads as six open places. No one else can move in. The month-5 advice then says "This layout has room for 15 residents."

**Suggested fix.** Show expected household size on the card ("Houses a family of 2") and count capacity as occupied homes, not beds.

## 8. Phone UI: small targets, mouse wording, long confirm dialog

**Label:** bug · **Severity:** low

Measured at 390×844 with touch:

- Tap targets under 40 px tall: Settings (66×30), Help (45×30), Restart (60×30), Move park (127×35). Restart sits beside Help at that size.
- The placement dialog says "Move the mouse to preview. Click or tap to pin."
- "Commit month N?" shows about 15 lines every month, including three fixed paragraphs on utilities and tax rules. The one line that changes ("If more than half stay unemployed, next month's job support could cost $50") sits near the bottom.
- The street dialog shows "Est. +$211.50/mo" for two street cells. That figure is the homes' property tax, so the street looks like it earns money.

No layout overflow was found, and a full six-month game completed by touch alone.

---

# Balance

## 9. A 12% wage tax is always the best choice

**Label:** balance

Average month-6 net over 60 seeds, public pay $50:

| Plan | 6% | 9% | 12% |
| --- | --- | --- | --- |
| Idle | −$29 | −$27 | −$26 |
| Shop | −$30 (0 wins) | +$18 (60 wins) | +$66 (60 wins) |
| Regional | +$103 (59 wins) | +$238 (60 wins) | +$371 (60 wins) |
| Homes | +$4 | +$7 | +$10 |

No plan on any seed did better at a lower rate.

**Why.** The only cost of a high rate is `(9 − tax) × 0.55` in the appeal score for moves between towns (`game.mts:444`). At 12% that is −1.65, against a random term of up to 3.5 and a move threshold of 3.15. Without a ramp it does nothing. `employment.mts:41` scores jobs by take-home pay, but workers have no better offer to leave for.

**Suggested fix.** Give the rate a cost players can see: lower local spending, slower hiring, or a visible hit to arrivals.

## 10. The grocer bid is a coin flip, and it outweighs every other decision

**Label:** balance

Shop plan with "Bid for the grocer" in month 3, 60 seeds:

| | Games | Result |
| --- | --- | --- |
| Player does not bid | 60 | Millbrook wins 60 |
| Player bids | 60 | Player wins 30, Millbrook wins 30. News: "A draw settled equal offers." |

**Why.** `game.mts:465` scores each town as `min(3, households) + (guarantee ? 4 : 0)`. Millbrook always bids (`game.mts:316`), so both sit at 7 and `choose()` breaks the tie at random. No player action can raise the score past 7.

**Stakes.**

- Win: $1,600 a month for three months (`game.mts:435`). Seed 1 ends with $7,314.50 cash, against about $2,100 without the bid. All month-6 taxes on the shop plan total about $680.
- Lose: $600 fee plus $550 a month for three months, $2,250 in all. On seed 42 this also blocks the co-op ("Short by $408.50"), and the town ends at 9 residents and −$223 net.

**Second problem.** The $4,800 does not count toward the goal. `net` at `game.mts:475` is property + wage + sales − operations. On seed 1 cash rises $1,682 in month 4 while net reads +$82.

**Suggested fix.** Let the player improve the bid (more households, a connected market, a price offer), make ties favor a visible factor, and decide whether export income counts toward the surplus.

## 11. Cash has no bearing on winning

**Label:** balance

| Plan (12% tax, $50 pay, 60 seeds) | Month-6 net | Cash left |
| --- | --- | --- |
| Shop | +$64 to +$68 | $2,148 |
| Homes | +$7 to +$12 | $1,559 |
| Regional | +$231 to +$523 | $1,463 |
| Idle (fails) | −$29 to −$22 | $6,436 |

- The goal checks residents and net only. A town with $6,400 in the bank loses to a $50 monthly charge (issue 2).
- Projects cannot pay back inside the game. The shop plan spends $6,750 to reach +$66 a month.
- Wins hinge on tens of dollars while project prices are in the hundreds and thousands. At 9% tax the shop plan wins by $16 to $20.

**Suggested fix.** Add ending cash or net worth to the goal, or scale recurring income so a good build pays back within the match.

## 12. Cottages are the best house and duplex households pay no property tax

**Label:** balance

Every occupied single home pays a flat $90 (`propertyPerHome = 9000`, `game.mts:197`). Services cost $9 per resident.

| Home | Price | Tax | Upkeep | Services | Net per month | Payback |
| --- | --- | --- | --- | --- | --- | --- |
| Cottage (2 people) | $300 | $90 | $20 | $18 | +$52 | 6 months |
| Two-story (3) | $425 | $90 | $30 | $27 | +$33 | 13 months |
| Three-story (4) | $575 | $90 | $35 | $36 | +$19 | 30 months |
| Duplex (8 units, 19 people) | $1,800 | $0 | $200 | $171 | −$371 before wage and sales tax | — |

Duplex households are excluded from property tax at `game.mts:214` and `:249`.

A cottage-only town reached +$132 net with 12 residents and 11 of 12 workers unemployed (`03-new-player-scenarios.txt`, N3). That is the best net of any plan without a ramp.

**Suggested fix.** Scale property tax with home size or value, and give duplexes a per-unit charge.

## 13. The highway plan dominates the other two

**Label:** balance

| Plan (12% tax, 60 seeds) | Net at $50 pay | Net at $80 pay |
| --- | --- | --- |
| Regional (ramp) | +$371 | +$460 |
| Shop | +$66 | +$38 |
| Homes | +$10 | −$18 |

`playtest-priorities.md` asks for at least two viable strategies. Shop and homes do win, but by margins a single $50 charge reverses.

## 14. Unemployment and public pay barely register

**Label:** balance

- The homes plan wins on seed 42 with 14 of 16 workers unemployed in months 5 and 6. Net is +$149, less a $140 support reserve, for a goal net of +$9.
- Raising public pay from $50 to $80 lowers net on every plan without a ramp: shop +$66 to +$38, homes +$10 to −$18, idle −$26 to −$52. It only helps the regional plan (+$371 to +$460).
- At 12% tax, the homes plan goes from 60 wins at $50 pay to 30 at $65 and 0 at $80. This matches the note in `neighborhood-review.md`.

**Suggested fix.** Either make jobs matter to the goal (an employment target, or spending that depends on wages) or make pay a real trade rather than a pure cost.

## 15. The seed changes almost nothing without a ramp

**Label:** balance

Spread of month-6 net across 60 seeds, 12% tax, $50 pay:

| Plan | Lowest | Highest |
| --- | --- | --- |
| Shop | +$64 | +$68 |
| Homes | +$7 | +$12 |
| Idle | −$29 | −$22 |
| Regional | +$231 | +$523 |

A new seed barely changes a game unless a ramp is open. Only regional travel adds variation.

---

# Missing

## 16. Rivals follow a fixed script

**Label:** enhancement

`rival()` at `game.mts:309–318` gives each town a fixed preference list by month. Millbrook bids for the grocer every game. Nothing the player does changes what a rival builds. The only interactions seen were the grocer draw and a household move once a ramp is open ("4 people moved from Elm Heights to Fairview").

## 17. Late game: empty turns, a 45-resident ceiling, and no way to undo

**Label:** enhancement

- **Months 5 and 6 have no decisions.** The shop, regional and homes plans all submit empty plans for both months and still win. The month-5 and month-6 menus offer only houses, street cells, the access road and ramps that open too late to matter.
- **Population is capped at 45.** Service places are the park's 12 (`founding.mts:38`) plus one service center's 33 (`game.mts:147`). Only one service center and one duplex project can be built, and there are 16 owner households.
- **A misplaced building cannot be removed.** A cottage placed off the street sat "idle" for six months paying $20 upkeep (`06-challenge-minimal.txt`). The menu has no demolish or move.
- **No recovery from a shortfall.** Already ranked 5 in `playtest-priorities.md`; issue 1 is the case that needs it.
