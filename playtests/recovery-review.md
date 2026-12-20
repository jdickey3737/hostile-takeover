# When a setback takes away the next turn

## What the player can do

The town recruits a business. The business hires workers. Jobs shows the result and lets players adjust public pay. Raising public pay alone does not create jobs.

* **Shop.** Build a connected Vacant Business Space. Open Business → Shop → Review tenant options. Bid in Month 3 or offer $900 for a co-op from Month 4. A co-op opens the next month. Each $250 of sales before tax can support one $150 job, up to ten, subject to the shop's cash and available workers.
* **Workshop.** Build and connect a workshop. In its last construction month, open Business → Compare employers. A $350 furniture mill offers six $225 jobs. A $150 design studio offers four $320 positions for skilled workers. Hiring begins the following month. The south strip can support additional jobs.
* **Existing shop.** Review business offers from Month 7. Regional orders can bring in paid shifts. Employers pay wages, residents keep their pay after taxes and the town collects wage taxes. A worker changing jobs may leave another position empty.

## What happened in game 866895

The Month 3 grocer went to Millbrook. The player added two houses in Month 4, leaving the shop empty. Month 5 began with only $180.45 available after bills. The $900 co-op was already beyond reach. The first automatic borrowing happened in Month 7.

At the start of Month 8, $734 cash minus $851.20 in reserved bills left a $117.20 gap. No loan installment was due. The game displayed three actions but rejected even a free order. The $1,253.73 in unused credit only covers bills. At a 12% wage tax, passing gave ten consecutive months with no money for orders, including Month 7. The town reached Month 16 with 44 residents, $908 cash, $911.69 bank debt and no households covering essentials without savings.

Changing only the Month 4 three-story home to a co-op, then waiting, gave $577 of shop sales in Month 8. Two workers earned $300 combined. The town received $46.16 sales tax and $36 tax on those wages. Population and other jobs also changed. The resulting $213.56 monthly surplus cannot all be attributed directly to the shop. No household was financially stable yet.

## Three simulated players

These are scripted engine tests, not observations of human players. Each row repeats one plan across the same 16 starting seeds. Wins use the current 16-month rules. A blocked plan stops when a planned order is unaffordable. A player could still improvise.

| Player | Mistake | What was tried | Result |
|---|---|---|---|
| Fast builder | Added housing while leaving the shop empty | Hold wage tax at 12%, or cut it to 9% or 6% from Month 8 | Each plan won 0 of 16. All reached the end. |
| Borrower | Financed both Month 4 homes over nine months | Wait until Month 6 to recruit the co-op | Eight plans were already unaffordable. No wins. |
| Borrower | Same two loans | Recruit co-op in Month 4, add workshop in Month 13, sign mill in Month 14, take regional orders in Months 14–16 and protect freight if available | Ten wins, six blocked plans. Earlier recruitment prevents the trap. |
| Challenger | Challenge Northgate in Month 4 after financing duplexes | Keep tax at 9% after challenge | 12 finishes, zero wins, all 16 owed money. The matched co-op opening won 14 of 16. Waiting won 3 of 16. |

## Recovery experiments from Month 8

These are hypothetical branches of the same game. The main game does not provide these choices. The separate recovery demo uses a different starting town.

* A $600 sponsor or $1,000 black market alone won zero of 16 each. The black market plus a co-op missed the price by $17.20 in game 866895 and was blocked on all 16 comparison seeds.
* Black market money plus a financed road and ramp won 11 of 16. The same highway paid for by extending normal bank credit alone ended every comparison game early. Offering the sponsor and bank credit together won 8 of 16. Current rules reward outgoing commuters, so these results do not establish local economic dominance.
* Letting the shop keep half the sales tax through Month 15 instead of charging $900 upfront brought game 866895 to a $113.13 monthly surplus and $1,049.63 after bank debt. Zero of 13 households could cover costs. This hypothetical lease won zero of 16. Whether a business would take the deal needs separate testing.
* In the previous game, 375109, the separate trial gave the town enough cash to sign the mill in Month 7. Neither sponsorship nor black market plus mill saved that particular game. Both ended in Month 13.

## Recommended changes in order

1. **Keep decisions available.** Allow actions that do not increase the cash gap or add new unpaid commitments. Preserve the bank limit. Give a player with a vacant property a choice between sharing future shop revenue and inviting an outside employer to fund a limited local work contract. Tie payment to actual sales or filled shifts. Avoid an unlimited grant or free challenge money.
2. **Warn before the last affordable turn.** Show what the next month costs when construction ends and how much the player would still need to fill an empty building. In a challenge, show spare homes, service room, the loss on a tie and what else the fee could buy.
3. **Bring wages into town.** Test a local recovery that competes with the highway route. Show workers hired, lost jobs elsewhere, sales kept in town and households covering bills. Give the player credit for keeping jobs and attracting outsiders once employers can hire across town lines.
4. **Make recovery a choice.** Keep the black market optional. Balance it against a legal route with a real cost. If three turns pass without an affordable order, record the cause. Measure time to regain choices, household recovery and wins separately.

[Reproducible plans](16-recovery.mts) · [Results](output/16-recovery.txt)

Run `node playtests/16-recovery.mts` from the project root. A monthly surplus is income less operating costs. The score can be lower when new unemployment support must be set aside. Cash less bank debt is a different measure again. The tests cover fixed decisions and a small set of starts, so the results are comparisons rather than estimates of human win rates.
