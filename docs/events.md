# Open events and citizen decisions

**Game Design v1.0** · [Unified rules](game-design-v1.0.md) · [Run the heat wave test](playtest.md#heat-wave-rehearsal)

## What the player sees

> **A heat wave is coming.**

That is the entire announcement. Below it is a blank field for an idea. The player can submit a proposal, add another, approach a neighbor or leave existing arrangements in place. There is no list of recommended responses, projected attendance, effect size, odds, color-coded hint or best move.

The ordinary map and newspaper remain available. A leader can investigate who has cooling at home, where a bus stops, what happened last summer and which facilities are already booked. Public information rewards paying attention. Nobody sees a competitor’s unannounced plan, a future queue or the private intentions of residents.

## How an idea becomes an order

A player writes “Keep our school gym cool until midnight, let everyone in for free and run a shuttle from the station.” The game translates the proposal into commitments the player can inspect.

| Check | What the player can see before signing |
|---|---|
| Authority and consent | Which building they control, which agreements are needed and whether a neighbor has signed |
| Resources | Hours, seats, staff shifts, vehicles, electricity, capacity and activities displaced |
| Price | Fixed opening cost, usage rates, spending ceiling and cancellation terms |
| Feasibility | Missing equipment, existing reservations, action slots and any unresolved details |

Use the same underlying operations available on ordinary days, such as changing hours, reserving rooms, scheduling transit, funding discounts, ordering supplies or advertising an offer. Drafting is free. Each independent operation uses its normal action and resource cost. Combine identical operations before pricing. Opening a gym and diverting a shuttle are separate commitments even when written in one sentence. Terms can be edited before lock.

If an idea is ambiguous, ask only for the missing operational detail. If it requires a resource that does not exist, explain what is missing. A proposal cannot declare turnout, create spectators or force someone to move. “Everyone comes to my gym” grants no special benefit. Identical commitments have identical rules regardless of wording. A language model may interpret the proposal. The simulation validates costs and resolves the result.

[Hired officials](game-design-v1.0.md#hire-a-team-and-decide-how-much-to-delegate) may propose or commit a response within their mandate. They see the same headline as everyone else. Standing policies continue if a player skips the event. New spending requires a signed order or a previously authorized contingency budget. A leader may decide the best use of scarce resources is to leave the gym closed.

## What happens after lock

1. Apply the same underlying weather or market conditions to the region. Local exposure depends on buildings, infrastructure, schedules and geography. Simulate the event in time windows inside the round. Nobody needs to log in during those windows.
2. Activate all funded orders together. Charge fixed costs even for unused capacity. Apply actual resource conflicts, including canceled practices, electricity demand and displaced routes. A signed supply agreement can help several towns.
3. Citizens independently discover feasible options, choose, travel, reconsider a queue, spend or stay home. They can cross borders. Each trip consumes time and each purchase consumes money.
4. Update the underlying measurements for the 15 factors. Count only actual service delivered, missed activities, unmet needs and resource use. The heat itself can cause harm even if no one acts. An event can help, hurt, do both or make no measurable difference. Never award a fixed bonus for submitting an idea.
5. Report observed activity and costs. Explain decisions from recorded evidence. If someone chose a closer venue, report that fact. Avoid claiming that a different plan would have drawn a specific crowd.

A real tradeoff exists when committing scarce money, staff, space or time rules out something else. It need not produce a predictable pair of positive and negative scores.

## One forecast, three towns

Harbor spends $1,200 on cooling and staffing a gym from noon to six. Its basketball practice loses the space. Eastgate extends evening library hours beside a transit hub. Northbank leaves its venues unchanged and protects household power through an existing supply contract.

A Harbor family stays in its cooled apartment. A worker finishing at six cannot reach the gym before it closes and walks to Eastgate’s library. A Northbank resident considers that library but goes home when the queue becomes too long. With only those three households, Harbor spends the full $1,200 for zero visitors. Eastgate gets a visit. It gets no sale unless the worker separately decides to buy something.

On a later heat wave, an afternoon outage could make the same gym the closest usable refuge for hundreds of people. Persistent investments, past disappointments and the competing offers available that day explain why the result changes.

## Event library for designers

Only the headline goes to players. The remaining columns describe what the simulation checks after the event. These are possible pressures, not a guaranteed list of effects. Each factor can be helped or hurt through actual choices and use.

| Headline | Primary factor | What to observe |
|---|---|---|
| A factory is hiring out of town. | Housing availability | New workers who commute, seek a vacancy or stay elsewhere |
| Heating prices are rising. | Affordability | Essential bills, rent burden and discretionary cash remaining |
| The freight terminal is adding a night shift. | Job access | Workers able to reach the shift and get home afterward |
| A trading partner has suspended imports. | Earnings | Orders replaced, paid hours lost and alternative jobs taken |
| The river bridge is closing for repairs. | Mobility | Detours, missed connections, cancellations and trips completed |
| A collision has closed the school crossing. | Road safety | Pedestrian exposure and congestion along the routes people actually use |
| A heat wave is coming. | Health | Time spent without cooling, access to relief and unmet clinical demand |
| The school district expects a larger incoming class. | Education | Enrollment, available seats, travel time and missed classes |
| A demonstration is planned downtown. | Public safety | Access for emergency services, crowding and actual incidents |
| Smoke is drifting into the valley. | Environment | Exposure by location, time outdoors and access to filtered spaces |
| Riverfront construction begins this week. | Public space | Open recreation hours, accessible substitutes and crowding |
| Regional electricity supply is tightening. | Basic services | Peak load, outages, backup coverage and households served |
| The home team has made the final. | Culture and belonging | Participation, affordability, competing events and displaced clubs |
| A permit investigation has opened. | Trust in government | Disclosure, promises kept, verified wrongdoing and affected residents |
| A storm is approaching the river basin. | Resilience | Backup capacity, recovery time and remaining reserves |
| A university is looking for a second campus. | Education and housing | Student choices, new seats, rents and displaced tenants |
| A regional rail grant is available. | Mobility and job access | Which routes residents use and who can reach more employers |
| A solar cooperative is recruiting towns. | Basic services and affordability | Enrollment, power supplied, charges and backup demand |
| A sports franchise is looking for a home. | Culture and earnings | New visitors, local substitution, sales and staffing costs |
| A medical school is placing trainees. | Health and education | Where trainees accept posts, clinic throughput and teaching capacity |

## Pacing and integrity

Use a common regional event every fifth round and at most one local event or opportunity between regional events. Leave a quiet round between new prompts. Select only plausible triggers. Give one full planning window of notice. The same shared headline can generate sharply different outcomes. Quiet rounds still have ordinary citizen decisions.

Store event conditions, submitted orders, schedules, route changes, preferences and tie-breaking seeds with the round. A replay with identical inputs must reproduce the same trips, payments and moves. Hold the weather and citizen preferences fixed when comparing two proposals in a test. Uncertainty comes from incomplete information, competing offers and changing circumstances. Never roll a separate success die for the quality of a player’s prose.
