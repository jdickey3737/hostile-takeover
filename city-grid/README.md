# City Grid · Playtest edition

Open **Hostile Takeover.html** from the repository root in a browser. The game runs locally and remembers the active match in that browser. Use the top-right circular arrow for another seed or home town. To rebuild the standalone copy, run `node city-grid/package.cjs` at the root. Run `node --test city-grid/engine.test.js` for the simulation tests.

## Phase 1 · Fledgling neighborhood

The browser now defaults to **Fledgling** in a separate save slot. Use the circular arrow to select the earlier **Classic** start. Both use the same simultaneous 20-round engine, four towns, 5×5 land grants and 15-square separation. Both still use the prototype score. The [two-hour match](../docs/two-hour-match.md) and [eight victory dimensions](../docs/victory.md) are design targets.

Each town starts with $30,000, 30 people and six occupied lots. Three housing blocks provide nine homes with room for 36 people. Town hall anchors five connected street segments. The market hall needs a private operator. The service center supports 45 residents. The remaining 19 lots are open. After round six, the journal compares population, cash, land use and satisfaction with the opening position.

### Follow the money

Open **Neighborhood economy** on Today or People, then pick a household. The opening census has 30 people in eight homes, with one vacancy. Five people work locally, nine commute to the region and two seek work. Nine students and five retirees round out the population. A house can have a spare bedroom while being unavailable to a new family. Selecting a residential lot also opens its household list.

Each round represents one household budget period, using game dollars. Employers offer five base positions per town, four per operating firm and two per connected school, clinic or fire station. Workers weigh wages, commutes and continuity. The region supplies outside jobs and groceries. Existing firms operate before changes of tenant take effect. A market hall needs a retail tenant to sell groceries. Parks, festivals, hospitality and heat relief compete for outings.

The local tax rate applies to wages. Pensions are exempt. Each occupied single home contributes $90 in property tax. Households pay rent and commuting costs, with higher utilities during heat waves. The spending report separates groceries and outings bought locally, in rival towns and in the wider region. The destination collects 8% of recorded sales rounded down once per town. A free gym visit earns no sales tax. Household savings can go negative when fixed bills exceed available funds.

After settlement, a household may move together for better conditions, cheaper rent or a shorter commute. It needs $100 for moving costs, a suitable connected vacancy and room in the destination's service and travel networks. Regional arrivals fill remaining vacancies subject to satisfaction and affordability. New arrivals settle their first budget next round. Property and income taxes use the pre-migration population.

This is a seeded simulation. Businesses offer jobs and attract spending but have no separate payroll or profit accounts yet. Rent, utilities and regional transactions leave the modeled household economy. The game uses local records for its journal. No live AI service is connected.

### First moves

1. Choose **Streets** and select a dashed edge between two owned lots. A $700 segment uses one action, costs $70 in upkeep each round and occupies zero lots. Starting streets have no separate upkeep charge. Choose **Done** to leave street editing.
2. Place housing or a park on a lot alongside a connected street. Roads connect at shared endpoints and lead back to town hall or a transit station. Either order can be planned first. A disconnected project still costs upkeep.
3. Check **Population limit** before resolving. The initial network supports 40 daily trips. Each connected extension adds 40, and a transit station adds 85. Traffic on a particular street can still exceed its own capacity of 40 trips. Select **Traffic** to see loads.
4. To grow beyond 45 people, add another service center. Plan schools above 60, clinics above 80 and fire stations above 120. Additional centers initially serve 45 each, then 55 from Borough. Schools, clinics and fire stations add 120, 100 and 150 respectively.

At City stage, luxury condos require an entrance within two blocks of town hall and a station. Choose a second vacant lot sharing an edge inside your territory. A street cannot cross the footprint. The whole complex costs $5,100, occupies two lots and adds 84 places once. Select either lot to inspect it. Other buildings use one lot in this test.

The first promotion requires seven developed lots, 36 residents, 85% coverage, 62 satisfaction, positive cash and one specialty. Later population targets are 45, 55, 65, 75, 85, 95, 110 and 125. See the stage panel for the full requirements. Expansion still requires all 25 lots. The timing below applies to Classic.

## Classic mode · Build first, then expand

Four towns begin with protected 5 × 5 neighborhoods on a 33 × 33 map. Adjacent town halls are 20 squares apart, leaving exactly 15 unclaimed squares between the edges of the nearest allotments. Town hall occupies the center. Tap any + square to place a permanent project. Housing beside a park improves satisfaction. A neighboring workshop creates noise. Transit improves the prospects of nearby private businesses. A market without customers can remain empty. All projects on the grid carry upkeep. Streets produce no property tax. Single homes pay by occupancy. Each other permanent project generates $85 per round.

Finish all 25 home squares before expanding. The following planning round opens unclaimed land sharing an edge with your territory. No diagonal jumps, building chains in one turn or entering a rival’s allotment. A program, contract or planned order never fills a square. Outside construction includes a land fee, any early expansion fee and an optional premium. Highest premium wins with a seeded tiebreak. Losing bids release all reserved money.

## Classic mode · Housing, services and traffic

The first 200 residents already have homes, services and local travel. Try single homes, a service center and a street on three different squares sharing an edge with town hall. Tap **Population limit** to compare the planned capacities and choose a target. Migration stops at the lowest of connected housing, civic capacity and transport capacity. People still decide whether to come.

| Block | Cost | Units × people | Max residents | Tradeoff |
|---|---:|---:|---:|---|
| Single homes | $1,300 | 3 × 4 | 12 | Three homes pay up to $270 per round |
| Duplexes | $1,800 | 8 × 3 | 24 | Lower rents improve affordability |
| Apartments | $3,000 | 28 × 2 | 56 | Need town hall or an existing business building within two blocks |
| Luxury condos | $5,100 | 42 × 2 | 84 | From City, need both town hall and an existing station within two blocks. Reduce affordability and earn a levy |

Each housing square has a fixed limit. Four duplexes provide eight separate units. Ward cuts upkeep by $20 per housing square. After the initial 200 places fill, estimate occupancy proportionally across connected new housing before migration. Each whole occupied single home pays $90 per round, independent of the local tax rate. Condos pay an extra $8 per estimated resident. The budget shows current estimates and the journal records actual collections.

| Service | Covered initially | Added per connected building |
|---|---:|---:|
| Service center | 200 | 45, then 55 from Borough |
| School | 220 | 120 |
| Clinic | 240 | 100 |
| Fire station | 280 | 150 |

Every row must cover the target. At 341 people a Borough needs three centers, two schools, two clinics and one fire station. Duplicate facilities count. A disconnected building costs upkeep and provides no capacity.

### Reading the grid

Each street costs $700 and adds 40 trips. Connect streets by shared edges back to town hall or a station. Buildings can face town hall or any connected street. Each $2,800 transit station connects directly to the center, adds 85 trips and serves buildings within two horizontal or vertical steps, including one step each way. Streets still need a continuous connection.

Select **Traffic** on the map. Green lots have building access. An exclamation mark identifies disconnected construction. Percentages show planned routes at current occupancy using recent visits. Click a road or station for counts. The planner can also estimate traffic at a target population up to supported capacity.

The model routes new residents to the nearest hub, gives priority to direct walking or station access, and splits equal routes. Visits are spread across connected parks and business sites. Flows merge along shared streets. A fully occupied 56-place apartment feeding a single street creates 140% load. Two equally short routes carry 28 trips each at 70%. The worse of citywide travel demand and the busiest link affects mobility and road safety. Residential congestion makes destinations less appealing to visitors. This is a daily estimate with no individual vehicle simulation.

## Classic mode · When is expansion affordable?

You start zoomed in. Use **Fit map** to compare all four towns, or **Find home** to return. The new board uses a separate browser save slot so previous saves remain untouched.

Even with unlimited money, filling 24 lots takes at least eight planning rounds. After filling, hold at least 95% service capacity relative to the closing population and $4,000 cash for two consecutive full rounds. Count cash after costs and before the promotion grant. A lapse resets the streak. The town can pay a $3,000 early fee per new square while unprepared. This fee is independent of the stage-based land price and any bid premium. Rivals wait for readiness.

A city that fills in round 8 can expand in round 9 at a premium or in round 11 at regular cost if it meets both checks in rounds 9 and 10. Development stages and expansion readiness remain independent.

## Classic mode · Ten development stages

These names describe what the player can manage. They grant no office, votes or control over neighbors. The following values are deliberately compressed for a 20-round prototype.

| Stage | Built | People | Services | Satisfaction | Trade / green homes / visits | Consecutive closes | Capability |
|---|---:|---:|---:|---:|---|---:|---|
| 1 Neighborhood | 1 | 200 | — | — | — | — | Three actions |
| 2 Ward | 3 | 205 | 85% | 62 | 10 / 1 / 20 | 1 | Save $20 upkeep per housing square |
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
