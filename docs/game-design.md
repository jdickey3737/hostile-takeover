# Hostile Takeover game design

**Draft 0.1 · Provisional version for James’s proposal.** [Compare both proposals](comparison.md).

**Pitch** — Build the neighborhood people choose to live in. Win enough trust to run the borough. Make decisions your rivals can live with, or watch them organize the vote that removes you.

A competitive, persistent city management game played in simultaneous daily rounds. Everyone starts with a small **Turf**. Residents can move, leaders can lose office, and yesterday’s opponent might be the only partner who can afford half a bridge.

**Design status** — The daily round, influence-based expansion, meaningful city planning, risky corruption and mutually agreed rivalries are the premise. All numbers, names, scoring rules and time scales below are proposals for testing. The happiness model is a game design hypothesis, not an empirical ranking of real cities.

## 1 · The player experience

A player checks in over breakfast. Rents are climbing because yesterday’s new employer brought in 80 households. A rival offers to share a bus route. Tomorrow’s forecast warns of a fuel shortage. The player has two major decisions. Should they build homes, help fund the route, or spend their political capital challenging the mayor?

The next morning they should be able to tell a friend **what they did, who responded, and why tomorrow’s decision is harder.**

| Design principle | Test for a proposed feature |
|---|---|
| People choose where power goes | Can a smaller, well-run Turf attract residents or defeat a wealthier one? |
| Planning has visible consequences | Can players point to the street, service or policy behind a result? |
| Rivals depend on one another | Is there a plausible reason to cooperate with the person beating you? |
| Power changes hands peacefully | Can another player win office without destroying the incumbent’s work? |
| A day away is recoverable | Can someone miss a deadline and still have an interesting next turn? |

**Audience and rhythm** — Strategy players who like building, bargaining and seeing a place grow over weeks. Aim for a useful five-minute visit, with optional deeper planning. No reward for being online at the exact deadline. No paid acceleration, purchasable votes or lost streaks.

## 2 · The daily turn

1. **Read the morning edition.** Show yesterday’s outcome, one resident story tied to a real calculation, the biggest local constraint, election standing and the market outlook.

2. **Plan two orders.** Build, upgrade, repair, campaign, investigate, negotiate a land deal or use a risky shortcut. Adjust the tax rate once for free within a limited range. Preview cost, recurring upkeep, completion day and likely consequences.

3. **Negotiate.** Discuss terms at any time. A signed deal reserves the promised resources and any required order slots for both parties. Unanswered offers expire without penalty. A late offer can target tomorrow.

4. **Lock together.** Everyone has the same published daily cutoff. Plans remain private and editable until then, except for signed commitments. If someone misses a turn, the last tax policy and routine maintenance continue. No automatic wagers, annexations or risky deals.

5. **Resolve once.** Use the same starting state for every player. Resolve accepted contracts, orders, market effects, service coverage, household choices and the budget. Settle rivalries and elections last. Publish receipts.

6. **Watch the day unfold.** Morning commutes, afternoon commerce and evening headlines replay the results. Players can read the full report immediately. Logging in at noon gives no competitive advantage.

**Contested actions** — A block can be in only one signed transfer. Multiple petitions for one uncommitted block go to the same resident ballot, including the option to stay. Ties preserve the current boundary. A failed deal releases its escrow. Publish any nonrefundable filing fee beforehand. New owners collect taxes starting next round.

## 3 · Make the map matter

A **Turf** is a player’s permanent home district of several connected blocks. Several Turfs form a neighborhood. Neighborhoods form a borough, and boroughs form a city. Start with four players in one neighborhood. Test larger groups before deciding on final sizes.

Each block has land use, capacity, access to jobs and services, and one local advantage or liability. A waterfront can support tourism and face flood damage. A cheap industrial parcel near housing creates jobs and pollution. A road can connect jobs while increasing traffic around a school.

Use travel time along the street network for service access. A clinic across a river helps only if residents can reach it. Track peak demand against road capacity. Overloaded intersections increase expected delays and accident costs. Show the congested route and the predicted effect of a crossing, bus line or alternate street before construction.

**Growth creates the next problem.** New jobs attract households. Occupied homes generate taxes. Higher demand raises rents and strains services. More buildings create maintenance obligations. A dense district may need to negotiate access through a rival’s land.

## 4 · Why people move

Start with three household groups. Families care most about schools, housing and safety. Workers emphasize wages, jobs and commuting. Older residents emphasize health, accessibility and reliability. Every group still considers all 15 factors. Show the leading reasons for each group’s arrivals and departures.

| Factor | Measure on each residential block | Example decision |
|---|---|---|
| 1. Housing availability | Vacancies and overcrowding | Zone apartments or preserve open space |
| 2. Affordability | Rent and local taxes relative to income | Fund affordable units or lower taxes |
| 3. Job access | Reachable vacancies matching skills | Attract employers or connect districts |
| 4. Earnings | Wages after essential nonhousing expenses | Train workers or diversify industry |
| 5. Mobility | Typical travel time and transit coverage | Add a bus route or a bridge |
| 6. Road safety | Collision risk at overloaded crossings | Redesign intersections |
| 7. Health | Clinic access and waiting times | Upgrade a clinic or share one |
| 8. Education | Available school seats and travel time | Build near growing family districts |
| 9. Public safety | Neighborhood disruption and response times | Improve lighting and emergency services |
| 10. Environment | Noise, air quality and waste | Buffer industry from homes |
| 11. Public space | Accessible parks and recreation | Preserve a waterfront park |
| 12. Basic services | Water, power and sanitation reliability | Repair pipes or expand capacity |
| 13. Culture and belonging | Reachable venues, clubs and events | Sponsor a local team |
| 14. Trust in government | Broken promises, scandals and fairness | Publish contracts or hold hearings |
| 15. Resilience | Expected disruption from shocks | Create backup power or flood protection |

**First scoring model** — Each factor ranges from 0 to 100. Give a group’s three priorities double weight and the others single weight. Divide by 18. Cap attractiveness at 50 if essential services fall below 25. This prevents a stadium from compensating for a water failure.

**Movement** — Each day a small share of households compares reachable alternatives. Require a five-point advantage to offset moving costs. Reserve available homes before moving anyone. Allocate oversubscribed homes proportionally, with published tie rules. Track outside arrivals separately from transfers between players and departures from the city. Never count the same household twice.

**What the report should say** — “Forty families wanted to move here for school access. Only twelve found homes. Eight existing households left after rents rose.” Pair the explanation with a map highlight and two possible responses, including their tradeoffs.

## 5 · Money, reputation and power

| Resource | Earned through | Used for or affected by |
|---|---|---|
| Treasury | Occupied homes, business activity, contracts | Construction, operations, debt and escrow |
| Reputation | Reliable services, kept promises, fair deals | Voter confidence and willingness to negotiate |
| Influence | Public service, successful projects and partnerships | Initiating petitions and securing agenda time |
| Rivalry points | Winning agreed competitions | Seasonal standings, titles and visible history |
| Public mandate | Votes from residents and represented districts | Temporary authority over a shared budget |

**Budget** — Daily balance equals opening cash plus taxes, fees and transfers, less construction, upkeep, debt service and event losses. Tax revenue depends on occupied homes and taxable earnings. A rate increase can bring in cash today while reducing affordability tomorrow. Display the next seven days of committed expenses.

**Failure and recovery** — Deferred maintenance lowers reliability and raises future repair costs. A deficit triggers a transparent recovery plan with restricted discretionary spending and emergency support for essential services. A struggling player always retains their home block and at least one useful recovery action.

**Avoid runaway leads.** Use per-resident outcomes, diminishing returns on repeated improvements, rising administrative costs and limited terms. Rivalry points never buy votes. Winning office brings obligations as well as power.

## 6 · Control without violence

Keep **land ownership, public office and reputation** separate. A player can lose an election while retaining every building. A rich developer can own land in a borough whose residents distrust them.

| Contest | Who decides | What the winner can do |
|---|---|---|
| Neighborhood | Residents across the local Turfs | Allocate a shared improvement fund and propose zoning changes |
| Borough | Neighborhood electorates | Coordinate transit, utilities and disaster reserves |
| City | Borough electorates and a citywide popular vote | Set a regional investment priority, propose tax sharing and host major events |

**Proposed ladder** — Hold neighborhood elections every seven rounds. Neighborhood winners qualify for a borough contest every 14 rounds. Borough winners qualify for the city contest every 28 rounds. Resolve lower offices first. An incumbent stays eligible to defend their own seat. A promotion opens the lower office to the runner-up. Test these timings before committing to a real calendar.

**Elections** — For the first test, score candidates on 50% resident satisfaction, 30% public reputation and 20% delivery of declared goals. Use a rolling average over the term. Publish how each district voted. At higher levels require support across multiple districts, with a runoff between the top two if no one wins a majority. Split ties by delivered promises, then retain the incumbent if still tied. An inaugural tie goes to a runoff.

**Ways to remove a leader**

- Beat them at the regular election through better outcomes and a credible platform.

- Gather signatures from one-third of represented Turfs to call a recall. Require majority support to remove the leader. Allow one recall per term after a short grace period.

- Negotiate a public buyout of a project concession or a voluntary resignation package. The office goes to a fresh vote. A private payoff to influence the outcome creates corruption exposure.

- Establish misconduct through an independent investigation. A substantiated serious offense can disqualify the leader and trigger a special election. Accusations alone carry no penalty for the target.

Shared funds cannot be transferred into a leader’s personal treasury. Major projects need approval from affected districts. Any new administration inherits signed obligations.

## 7 · Boundaries and negotiation

When two Turfs reach the same block, open a public case. Give both parties a round to negotiate. Options include a purchase, lease, shared service, tax split, land swap or joint development. A deal specifies duration, construction responsibility, maintenance, revenue share, exit conditions and penalties.

**Example** — Eastgate owns a station site. Harbor Heights supplies $30k to build it. Eastgate provides land and maintenance. Harbor receives 40% of fares for seven rounds. Both gain access. Residents still vote on any permanent jurisdiction change.

If talks fail, compare credible service access, expected taxes and each administration’s record. Residents choose between remaining and switching. Require a clear majority, connected territory and a cooldown before another petition. Protect the original home block. A player can lose land without losing the ability to compete.

## 8 · Rivalries by mutual consent

**Neighbors compete automatically. Rivalries require a handshake.** Either player can propose terms. The other can accept, counter or decline privately. Declining costs nothing. A counteroffer cancels the original. Both players see the baseline, scoring rule, stake, settlement date and tie rule before accepting.

| Three-round challenge | Winning measure | Guardrail |
|---|---|---|
| Most welcoming | Highest percentage of net household growth | Count occupied homes, exclude annexations and require minimum service quality |
| Best place to live | Highest average resident satisfaction | Use all three days and include departing households in that day’s score |
| Clean commute | Greatest reduction in travel time | Keep baseline routes and job access comparable |
| Comeback | Largest reputation recovery | Lock a seven-day baseline before the offer to discourage intentional drops |

Start with the first two. Each player places the same $10k grant in escrow. Later, allow equivalent nonessential assets such as temporary venue rights or a trade concession. No home blocks, public budgets, real money or essential infrastructure. Cap exposure relative to available reserves.

The winner earns **10 rivalry points**, recovers their stake and receives the opponent’s stake. A tie returns both stakes with no points. An accepted contest runs even if someone misses a day. A canceled simulation round never counts. Limit players to one active challenge, reduce repeat-pair rewards and review suspicious transfers before ranked play.

**Worked settlement** — Harbor starts with 100 households and ends with 108. Eastgate grows from 150 to 159. Harbor wins 8% to 6% despite Eastgate gaining more households. With $10k posted by each side, Harbor receives $20k from escrow, a net gain of $10k, and 10 points. Eastgate loses $10k. Neither player loses land or votes.

## 9 · Pressure, temptation and surprise

**Black market** — Informal trade can emerge where demand exceeds supply. It may keep shops open during a shortage while reducing tax receipts and neighborhood trust. Players can expand legal supply, offer a licensing amnesty, commission an audit or profit from the shortage. Track neighborhood conditions separately from personal misconduct. Residents should be able to recover from a previous leader’s choices.

**Risk contract** — Show the immediate benefit, chance of discovery, duration of exposure, possible sanctions and affected parties before commitment. Examples include an expedited permit, an undeclared supplier contract and an illicit endorsement. For a paper test, a shortcut saves $8k and carries a 1-in-4 chance of a $24k fine plus a 12-point reputation loss. Expected cash advantage is $2k before reputation consequences. Check whether that is tempting in a close race. Repeated offenses raise exposure. Serious convictions can mean one round in jail with a caretaker maintaining services. Players can still review outcomes and plan their return.

| Event | Advance information | Strategic preparation |
|---|---|---|
| Global fuel shock | Price trend and dependence on imports | Transit, local suppliers, reserves |
| Flood or heat wave | Hazard map and probability range | Drainage, parks, backup utilities |
| Foreign political conflict | Trade restrictions and possible new arrivals | Diversify supply and prepare housing |
| Civil unrest or riots | Falling trust, rent pressure and unmet needs | Hearings, relief and service improvements |
| Sports championship | Published fixtures and expected visitors | Venue access, transit and local commerce |
| Road accidents | Congestion and unsafe junctions | Safer crossings and route redesign |

Give every player the same global news. Vary consequences by exposure. Record the random draw and show what preparation prevented. A single unlucky event should leave a path to recovery.

## 10 · Progress over time

- **Daily** — A visible construction milestone, a service improvement, a financial result or a resident story. Show setbacks honestly and offer a feasible response.

- **Weekly** — A completed promise, a rivalry result, an election or a neighborhood project with a permanent place on the map.

- **Seasonally** — A city administration, rivalry table and historical record of who built what. Test a 28-day season in which buildings persist while offices and competitive standings reopen.

- **Longer term** — Link cities through migration and regional trade. Consider larger regional governments only once the city contest stays competitive across several seasons.

The desired return habit is curiosity about consequences. Let players delegate maintenance, catch up with a digest and opt out of notifications. Avoid forced check-ins and punitive streaks.

## 11 · Paper prototype before software

See the [paper playtest](playtest.md) for the three-round rules and session notes.

## 12 · Development gates

| Stage | What to learn | Evidence needed to proceed |
|---|---|---|
| Concept review | Who is the game for and what does winning mean? | Agreement on the daily experience and what survives defeat |
| Paper rounds | Are choices difficult, fair and social? | Repeat play with different strategies and explainable results |
| Playable slice | Can a player read a small map, submit orders and understand tomorrow’s report? | Four Turfs, a boundary dispute, one rivalry, one shock and an election work end to end |
| Private daily trial | Does the game work when people have jobs and miss turns? | Observe a full week, including late entrants, deadline fairness and recovery |
| Multi-neighborhood trial | Can elected leaders govern without freezing out newcomers? | Two levels of government, shared budgets, recalls and contract disputes tested |
| Scale testing | Can thousands of independent neighborhoods settle reliably? | Reproducible results, bounded settlement time and safe recovery from interrupted rounds |

**Technical constraints to preserve later** — Keep an authoritative ledger of orders, escrow and results. Replaying a round from the same snapshot and random seed must produce the same outcome. Never pay a prize twice. Simulate household groups locally, exchange migration and market totals between regions, and reconcile every transfer. Design moderation, blocking, reporting and collusion detection before public negotiations open.

**Decisions worth settling before code**

1. Is the main victory becoming mayor, leading the rivalry table or building the most desirable city? Recommendation — make mayor the political win and recognize the other two separately.

2. Can a player lose their original Turf? Recommendation — preserve a home block permanently and put expansions and offices at risk.

3. How much can an elected leader impose on neighbors? Recommendation — control a limited shared budget and require consent for obligations imposed on others.

4. What survives a season? Recommendation — retain the map and history, reopen offices and reset rivalry standings. Test newcomer catch-up before promising permanent worlds.

5. What should the first test prove? Recommendation — test whether a player will sacrifice short-term growth to prepare for a known shock while a rival is trying to outgrow them.

**Next milestone** — Review these five decisions and play three rounds on paper. Defer the technology stack, visual production, monetization and full world size until the core decisions hold up.
