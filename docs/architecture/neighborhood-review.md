# Neighborhood playability and UI review

This review covers the six-month Elm Heights prototype. Three AI reviewers examined the starting build at `627fb42` and two subsequent local builds. The findings below combine their feedback with scripted simulations and browser checks. Human comprehension and enjoyment remain unmeasured.

## Changes prompted by review

| Reviewer | What got in the way | Change in the playable build |
| --- | --- | --- |
| Game player | A park and three homes could pass the first checkpoint with five of six workers unemployed. | Persistent unemployment now costs the town money. The last month reserves any added job support against the qualifying surplus. |
| Game player | Duplexes depended on a highway, while higher public pay could cost more without retaining a single worker. | A trading shop and a connected service center can recruit duplex households locally. Staffing saves service costs. The wage preview shows staffing changes and flags raises that fill no additional public jobs. |
| UI expert | The header mixed a past financial result with estimated employment. Help still implied a ramp was mandatory. | The goal strip and Jobs label identify estimates. Monthly net opens actuals, Budget opens the forecast, and Help, Goals and placement describe both recruitment choices. |
| UI expert | Mobile controls crowded out the map. A deadline could be hidden in a menu. | The More menu groups secondary controls. A time-sensitive storefront offer opens Business directly. |
| Playtest researcher | Empty beds looked like available homes. Partial service capacity could still reject a family. | Placement and planning check the applicant queue and explain missing road access, service places, unit size and recruitment. The debrief identifies causes from settled results. |
| Playtest researcher | Construction wages looked permanent. Lease timing and retail assumptions differed across estimates. | Reports distinguish expiring shifts. A co-op opens one month after signing. Wage and budget forecasts use the same customer budgets and prior participation. |

## Balance checks

The following are scripted wins out of 24 starting seeds (1 through 24) for the final population and qualifying surplus goals. Each script used 9% wage tax for two months and 12% thereafter, default prices, and a fixed public pay offer. Each cell represents 24 runs. This is a comparison of chosen plans, not an estimate of player win rates.

| Six-month plan | $50 pay | $65 pay | $80 pay |
| --- | ---: | ---: | ---: |
| Individual homes and services | 24 | 12 | 0 |
| Co-op, services and duplexes without a highway | 24 | 24 | 24 |
| Highway, services and duplexes without a shop | 8 | 8 | 8 |
| Highway, co-op, services and duplexes | 24 | 24 | 24 |
| Stop building after the opening block and street | 0 | 0 | 0 |

The first three fixtures and the combined plan are based on [the path tests](../../foundation/test/neighborhoodPaths.test.mts). The commuter-only plan omits the market in month two and co-op in month four from the regional fixture. The idle control retains only the first month of that fixture. The combined route earns the largest average qualifying surplus in this comparison. Test its opportunity cost before further tuning. The housing route can still win with low employment and little financial margin. Check whether players find that tradeoff convincing.

## Human playtest still needed

Recruit six first-time players, half on phones. Start each with a fresh save. Give no hints on the first attempt. Record assisted attempts separately.

1. Before the first order, ask what constitutes success and when it is assessed.
2. Ask players to welcome one household, then explain when tax payments start.
3. Give them a town at 11 of 12 service places with a vacant cottage. Ask why a two-person household cannot move in.
4. Ask them to distinguish last month's result from the current estimate and find the tax income at risk when construction ends.
5. Ask them to choose a growth plan without a ramp and describe one risk of increasing public pay.
6. At the checkpoint, record whether they continue voluntarily. After the final review, ask what they would change in a second run.

Target five of six independent correct explanations per task. Measure elapsed time to find each answer separately from time spent deciding what to build. Check both keyboard and touch navigation. Watch especially for players misreading the support reserve as a second cash debit.
