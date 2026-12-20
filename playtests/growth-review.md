# Growth and rivalry review

This is the baseline before live takeover bids. See the [playable rules](../docs/architecture/takeover.md) for the current game.

## What the game needs to prove

A player should be able to win business from another town, turn the income into more local opportunity, and eventually take control of that town. The 16-month game tests the first two steps. The current victory screen measures a successful neighborhood. The challenge tests migration and the influence counters track dependence. Neither transfers ownership.

Pause additional surveys, economic tuning controls, event types, and detailed municipal roles until a player can complete a takeover and play through its consequences. Retain existing rules for saved towns. Evaluate new systems by whether they give a player a useful way to attract, retain, compete, defend or recover.

## Paired test

Run `node playtests/17-growth.mts`. Seeds 1 through 24 use the same road, ramp, housing and service plan and the co-op that pays for setup in exchange for half its sales tax. Compare leaving the town unchanged with starting the first connected bakery in Month 5 or financing the first connected apartment building for six months in Month 6. All three plans keep wage tax at 9%. These are scripted openings, not human player win rates.

| Plan | Wins out of 24 | Visitor sales | Final residents | Local jobs | Cash after bank debt | Months meeting both influence thresholds across all runs |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| No further construction | 10 | $1,537 | 30.3 | 10.5 | $3,750 | 6 |
| Bakery | 13 | $2,337 | 30.3 | 10.9 | $3,246 | 14 |
| Apartments | 12 | $1,437 | 40.3 | 13.4 | $2,971 | 12 |

Sales are mean totals for Months 6–16. Residents, jobs and cash are final averages. A qualifying month means at least one rival met both dependency thresholds in that month. These counts do not imply three consecutive months against the same rival. A different opening that paid the entire co-op fee could not afford either tested follow-up on schedule. Capital remains a constraint.

## Next playable milestone

1. Track actual job flows between named towns. A regional job currently has no specific rival attached. A resident should choose among qualified openings, with one payroll expense per hire. Show the rival receiving the work in Expand.
2. Use the existing takeover rules to open a bid against one named town after sustained dependence. Show the defender the cause, deadline, and available responses. Demonstrate that a change in wages, shop access or available homes can break a streak.
3. Resolve the bid and play one month under the new ownership. Preserve homes, firms, cash, debt and travel across the boundary. Let the losing player defend local interests and pursue independence. Test whether buying control is more valuable than building another district.
4. Only then extend the game beyond the current neighborhood rehearsal. Test whether merging redundant services saves money without stranding residents. Keep the original short match as a separate scenario for balance comparisons.
