# When does a rival earn a takeover attempt?

**Proposal for playtesting.** Give players a reason to follow specific rivals. A thriving town may attract people from all over the region yet have little influence over any one neighbor. The question for Millbrook is how much of its everyday activity now depends on Elm Heights.

## Measure each direction separately

Use one common observation window and show the actual counts beside the percentages. The [measurement helper](../../foundation/core/influence.mts) takes prepared evidence and returns these shares. It makes no ownership changes.

| Measure | Millbrook's activity captured by Elm Heights | Denominator |
| --- | --- | --- |
| Residents | People who lived in Millbrook at the start and live in Elm Heights at the end | All Millbrook residents at the start |
| Spending | Purchases in Elm Heights by households living in Millbrook when they shopped | All eligible purchases by Millbrook households, including local and outside suppliers |
| Work | Paid minutes worked in Elm Heights by Millbrook residents | All paid minutes worked by Millbrook residents across all locations |

Count people once, even if they moved several times. Use purchase prices before tax. Exclude government payments, contract guarantees, grants and free visits. A higher sales tax cannot buy influence. Count work where it happened. A commuter still pays resident wage tax at home. Missing or empty data means unknown. Track people, purchases and paid shifts with unique IDs. Never add the three percentages together.

## Make pressure visible and reversible

For a first paper test, try a challenge when the same rival captures at least **two of three** measures for **three consecutive closes**. Try 10% of residents over a rolling three-round window, 40% of spending or 35% of work. These are sample values. Compare against a single-specialty challenge with a higher threshold. Check for small samples, one employer dominating a town, circular migration, common dependence and players directing token purchases to an ally. Decide minimum activity and diversity before enabling challenges.

**Example.** Of 30 original residents, three now live in Elm Heights. Millbrook households spend $400 of $1,000 there and work 210 of 600 paid minutes there. That gives Elm Heights 10%, 40% and 35% for this observation. The three people could be a single family. This observation alone should never transfer a town.

After the first qualifying close, show the threatened town the rival, the shares and what changed. Millbrook might attract an employer, reduce housing costs, improve local retail or negotiate a shared market. If the pressure breaks, reset the streak. If it holds, open a public challenge with terms, a response window and a chance to defend. Resolve rival claims together. Keep the defending player involved through negotiated local control or shared administration. The exact transfer, compensation, consent, tie rules and any override of an existing agreement are open design decisions.

## What works today

The [region](land.md) checks routes for purchases and moves. The close report tracks incoming and outgoing checkout totals including tax, with the visitor tax shown separately. Those cash figures have a different purpose from the pre-tax spending share above. The measurement helper has scripted tests. The simulation still needs individual histories, paid time and work locations before it can evaluate a live challenge.
