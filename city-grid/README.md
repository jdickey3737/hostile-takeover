# City Grid · Playtest edition

Open **Hostile Takeover.html** from the repository root in a browser. The game runs locally and remembers the active match in that browser. Use the top-right circular arrow for another seed or home town. To rebuild the standalone copy, run `node city-grid/package.cjs` at the root. Run `node --test city-grid/engine.test.js` for the simulation tests.

## Build first, then expand

Four towns begin with protected 5 × 5 neighborhoods on a 33 × 33 map. Adjacent town halls are 20 squares apart, leaving exactly 15 unclaimed squares between the edges of the nearest allotments. Town hall occupies the center. Tap any + square to place a permanent project. Housing beside a park improves satisfaction. A neighboring workshop creates noise. Transit improves the prospects of nearby private businesses. A market without customers can remain empty. Each permanent project yields $85 in property taxes each round and carries its own upkeep.

Finish all 25 home squares before expanding. The following planning round opens unclaimed land sharing an edge with your territory. No diagonal jumps, building chains in one turn or entering a rival’s allotment. A program, contract or planned order never fills a square. Outside construction includes a land fee, any early expansion fee and an optional premium. Highest premium wins with a seeded tiebreak. Losing bids release all reserved money.

## When is expansion affordable?

You start zoomed in. Use **Fit map** to compare all four towns, or **Find home** to return. The new board uses a separate browser save slot so previous 3 × 3 saves remain untouched.

Even with unlimited money, filling 24 lots takes at least eight planning rounds. After filling, hold at least 95% service capacity relative to the closing population and $4,000 cash for two consecutive full rounds. Count cash after costs and before the promotion grant. A lapse resets the streak. The town can pay a $3,000 early fee per new square while unprepared. This fee is independent of the stage-based land price and any bid premium. Rivals wait for readiness.

A city that fills in round 8 can expand in round 9 at a premium or in round 11 at regular cost if it meets both checks in rounds 9 and 10. Development stages and expansion readiness remain independent.

## Ten development stages

These names describe what the player can manage. They grant no office, votes or control over neighbors. The following values are deliberately compressed for a 20-round prototype.

| Stage | Built | People | Services | Satisfaction | Trade / green homes / visits | Consecutive closes | Capability |
|---|---:|---:|---:|---:|---|---:|---|
| 1 Neighborhood | 1 | 200 | — | — | — | — | Three actions |
| 2 Ward | 3 | 205 | 85% | 62 | 10 / 1 / 20 | 1 | Five more places per housing block |
| 3 Borough | 5 | 212 | 90% | 65 | 10 / 1 / 30 | 1 | Ten more places per service center |
| 4 City | 7 | 220 | 90% | 67 | 20 / 1 / 40 | 1 | $400 guarantee fee |
| 5 Metropolis | 9 | 228 | 92% | 69 | 20 / 2 / 50 | 2 | $1,000 land fee |
| 6 Regional Hub | 10 | 238 | 93% | 70 | 30 / 2 / 60 | 2 | Freight delay protection |
| 7 Province | 11 | 246 | 94% | 71 | 30 / 2 / 70 | 2 | Save $1 per resident in operating costs |
| 8 State | 12 | 255 | 95% | 72 | 40 / 2 / 80 | 2 | Fourth action |
| 9 Nation | 14 | 265 | 96% | 73 | 50 / 3 / 100 | 2 | Two more units of business demand |
| 10 Federation | 16 | 275 | 98% | 75 | 60 / 3 / 120 | 2 | No base land fee |

Meet all basic thresholds, close with positive funds and meet **one** specialty threshold. Choose cumulative deliveries, distinct housing blocks sharing an edge with a park, or outside visits over the last three closes. A player can change specialties between rounds. The maximum is one promotion per close. A missed requirement resets the streak. Each promotion grants $2,000 once and persists. The same rules govern rivals.

Development helps, but the round 20 winner still has the highest mean of resident satisfaction, service coverage and fulfilled orders. Delivery credit requires at least 20 units due. The design uses scripted local agents and cohort decisions. There is no networked multiplayer or live language model.

## Influence without a persona

No assigned profession or electoral mandate is required. The player directs a town. Its identity comes from who keeps choosing it. Open **Your influence** to see, for each other town, how many trips outside that town ended here and what visitors spent in the last three rounds. Counts represent visits, not unique citizens. No away trips means no evidence. A free visit earns no fictitious sales.

For example, Eastgate sends 30 visits to Elm Heights and 10 elsewhere. Elm Heights captures 75% of Eastgate’s away trips. A competing venue can shift that share without moving a boundary or displacing a resident.

**Next experiment, not implemented.** Track influence by activity, such as work, shopping, services and leisure. Compare absolute volume, share and sustained use before awarding any privileges. Test whether an established relationship earns the first invitation to negotiate a joint project. Keep any agreement voluntary. Give the rival a way to win that relationship back.
