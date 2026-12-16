# Simulation contracts and round order

[Architecture home](README.md) · [Player experience](player.md) · [Economic rules](economy.md) · [Technical operations](operations.md)

## Ownership

Each module owns the meaning of its records and the rules for changing them. The match coordinator is the sole writer of a committed match revision. A module reads a versioned view, returns proposed changes and reason records, and never mutates a neighbor's data. Only the ledger can authorize a balance change. A match can run in memory without the UI, a database connection, a language model or wall-clock reads.

| Module | Reads | Owns and returns |
|---|---|---|
| Scenario & calendar | Selected mode, catalog and seed | Map, opening assets, regional population pool, public event schedule, shock severity and effective periods |
| Plans & agreements | Public snapshot, private draft, permissions | Validated orders, accepted terms, prices, action and cash reservations, dependencies and vetoes |
| Territory & property | Titles, accepted acquisitions, bids | Parcel rights, jurisdiction versions, transfers, ownership disputes and released reservations |
| Government | Jurisdictions, staff, obligations, plans | Offices, reporting structure, appointments, mandates, workload, effective tax and service policies |
| Construction | Parcel rights, catalog, reservations | Footprints, upgrades, work in progress, outages, commissioning dates, available units and premises |
| Mobility | Edges, access points, job and destination requests | Routes, journey costs, traffic assignment, crowding, attainable trips and road safety |
| Public services | Buildings, budgets, staff, travel times | Operational capacity by provider, coverage, queues, quality and unserved requests |
| Regional economy | Previous regional state and exogenous events | Common price index, unemployment baseline, outside wages, supply prices and market demand |
| Firms & jobs | Premises, contracts, skills, wages, commuting costs, prior sales | Operator bids, hiring, shifts, payroll obligations, stock and supply fulfillment |
| Households | Individuals, balances, home, available goods, services and routes | Shared budgets, competing choices, purchase and journey requests, preferences and recorded alternatives |
| Treasury & ledger | Authorized obligations and fulfilled transactions | Balanced transfers, taxes, holds, debt, aid, recurring balance and reconciled financial statements |
| Quality of life | Actual access, affordability, income, journeys, events and outcomes | Fifteen named measures per group, household satisfaction and reason breakdowns |
| Migration | Vacancies, costs, attachment, jobs, service and travel availability | Simultaneous allocation of whole households, moving costs, vacancies and origin/destination counts |
| Influence & competition | Settled flows, agreements, outcomes, public standings | Visit shares, return patterns, rivalry settlements, development capabilities, victory measures and streaks |
| Reports & narrative | Committed, permission-filtered outcomes | Rebuildable map, budget, alerts, receipt explanations and optional generated stories |

These boundaries are logical. Multiple modules can share a deployment. Keep pricing rules in a versioned rule pack and use them from planning, bots, UI quotes and settlement. Avoid multiple copies of tax formulas and eligibility thresholds.

## Records and identities

| Record | Required relationships and constraints |
|---|---|
| Match | ID, mode, seed, rule-pack hash, engine version, committed round, revision, clock phase, deadline and participating seats |
| Geography | Persistent area ID and boundary version, parent geography, parcels and network edges. A shared edge has one canonical ID, regardless of direction |
| Jurisdiction | Effective-dated control over areas, civic account, active policies and predecessor references. Separate private title, public control and service coverage |
| Staff assignment | Person, office, reporting manager, area, salary, responsibilities, mandate and start/end rounds. No cycles or duplicate accountable owner for one duty |
| Project and facility | Definition version, reserved lots, entrance, operator, time to complete, status and obligations. One multi-lot facility has one operating bill |
| Household and worker | Stable household ID, member or cohort IDs, home unit, budget account, job, worksite, preferences and prior decisions. One primary residence per household |
| Firm | Establishment ID, owner, operating site, jobs, stock, contracts, payroll and account. Storefront and tenant are distinct |
| Order and agreement | Match, seat, turn, unique request ID, expected plan revision, type, targets, quote ID, dependencies, actor, conditions, consent, expiry and reserved resources |
| Transaction | Journal ID, source action or event, effective round, entries in integer minor units, taxable base, location, payer and recipient. Entries must sum to zero |
| Decision evidence | Decision ID, considered options, availability, costs, reasons, selected option, tie resolution, outcomes and visibility class. Retain representative samples at scale |
| Score record | Rule version, period, raw numerator and denominator, normalized measure, threshold, pass/fail, streak and deciding comparison |

Permanent IDs must survive title changes, staff replacements, map zoom and save restoration. Amounts, counts and rates carry explicit units. A percentage, percentage-point change and a multiplier cannot share an implicit representation.

## One simultaneous close

**Planning → Locked → Resolving → Committed → Review → Next planning or Final.** The server sets deadlines. Only accepted player inputs and a recorded clock event enter the simulation. Freeze the opening revision for all seats. Publish the same regional conditions and headline to all players. Keep private bids and future citizen choices hidden.

| Order | Operation | Critical boundary |
|---|---|---|
| 1 | Freeze revisions, then validate commitments and identical mutual agreements | Use the locked or last durably accepted revision at the cutoff. With no valid draft, continue standing policies and commitments. Never infer new consent |
| 2 | Resolve contested rights, voluntary deals, staffing changes and policy effective dates | Compare all valid offers together. Apply disclosed tie rules. Release losing holds. No extra land reach from same-round purchases |
| 3 | Collect completed footprints, closures and edges. Build the whole street graph, then evaluate entrances and service capacity | Same rule as preview. Isolated streets add zero trips. An idle building pays upkeep but provides zero places. Advance each project once |
| 4 | Match jobs at current firms. Reserve funded gross payroll and compute spending power before shopping | New operators start next round. Credit guaranteed net pay once for spending and withhold tax for the opening residence. Deduct prior claims and essential costs before discretionary purchases |
| 5 | Generate household choices and allocate scarce capacity | Use a shared travel estimate, collect all demands, allocate, then reroute rejected demands once. Remaining demand stays home, goes outside or remains unmet |
| 6 | Post fulfilled sales, tax remittances, payroll, upkeep, aid and debt obligations | Charge only fulfilled transactions. Record outside counterparties. No sale can fund its own same-round payroll decision |
| 7 | Measure realized living conditions. Clear household moves, pay moving costs and update occupancy | Credit service where delivered. A move changes the next round's residence and tax base. No family can move twice |
| 8 | Count visits and influence, evaluate expansion conditions, update stages, settle due rivalries and calculate victory | Check operating sustainability before discretionary awards. Record dated jurisdiction attribution. Do not count a promotion grant as recurring revenue |
| 9 | Verify invariants, commit the whole revision, release reports and start optional narratives | A failure leaves the previous revision intact. Publish no partial winner, debit or story |

Policies can affect prices or benefits only from their disclosed effective round. Changing a tax after seeing a closed sale is impossible. Reserve resources once for conditional action bundles. A stale quote returns a difference the player must accept. Any project conditional on winning a disputed site declares whether it is canceled if the bid fails.

### Conditional agreement test

Before territorial transfers between players, test one joint festival in step F. Both seats reserve $600 and one action for the same dated venue and agreement version. Each may preauthorize one private fallback fitting that seat's available budget and action. Hold the larger cost once. A counteroffer requires fresh consent. A locked seat cannot be bound to revised terms. Consent of one party is never a guarantee.

At cutoff, execute the festival once only if both frozen plans contain identical accepted terms and meet funding conditions. Otherwise release the festival reservations and execute only valid, preauthorized fallbacks. Leave unused slots idle. Show each party its own receipt and the shared outcome without exposing the other's private plan. Test withdrawal by the unlocked partner, reversed submission order, an invalid fallback and a third town attracting the audience.

### Fairness and determinism

Use integer money and fixed precision rates. Define rounding per tax and carry remainders where needed. Random draws derive from the match seed, engine version, turn, subsystem, stable decision ID and purpose. A change in story generation cannot consume the next migration draw. Keep unrevealed randomness server-side during competitive play.

Score each feasible option against a common snapshot. Resolve a scarce home or job by declared priority and a stable seeded tie break. Reserve the whole unit or shift only after selection. Use a deterministic second pass for rejected applicants. Vacated homes re-enter next round to avoid chains and double allocation. Model congestion through shared demand and a bounded reassignment pass. Earlier array positions carry no privilege.

**Regression case.** The current [heat wave review](../heat-wave-review.md) found attendance changed from 16 to 19 when household storage order changed. The new design must produce identical destination assignments, money movements and results after any storage permutation. It need not reproduce either legacy count.

## Interchange at the boundary

| Request | Response contract |
|---|---|
| Preview plan | Effective turn, rule version, action count, costs now and later, maximum liability, legal sites, dependencies, coverage deltas, unknowns and expiry. No future attendance, hidden rival plans or authoritative writes |
| Save | Request ID, expected revision, complete draft including explicit holds, delegation, exclusions, vetoes, dependencies, policy changes, quote IDs and consents in. Persist canonical plan, expanded staff actions and prices. Return accepted revision, plan hash, server time, remaining budget and readable summary |
| Lock | Request ID, expected accepted revision and its hash in. Lock exactly that stored plan or return a conflict. Return a receipt with revision, hash and time |
| Resolve | Opening snapshot hash, frozen plan hashes, calendar and seed reference in. Ordered decisions, change sets, transaction IDs, invariant results and new snapshot hash out |
| Inspect outcome | A visible receipt or score ID in. Return original commitment, status, effective round, next evaluation, observed blocker, evidence and available responses. Link subsequent repair and occupancy receipts to the original commitment ID. Distinguish restored access from actual arrivals |

Example — a player queues a $700 street and a $1,800 duplex. The server holds $2,500 once. Repeating the same save returns the same receipt. Undoing the street releases $700 and warns that the duplex is disconnected. On close, $1,800 is posted once if the player keeps that plan. A rejected or canceled order cannot create a building, wage, visit or score.

### Acknowledgment lost at the deadline

Serialize saves, locks and the cutoff against the same match phase. Whichever valid operation commits first takes effect. At cutoff write one immutable manifest of seat revision IDs and hashes. An unlocked seat uses its last durable plan even when the response never reached its device. A locked seat cannot be edited. Reject new requests after cutoff. For a retried ID with identical content, return the original receipt and current phase without executing it again. An edited plan needs a new ID. Never rerun delegation after freeze.

Local practice uses the same revision rules and a manual cutoff. Show **Saving**, **Saved**, **Locked**, **Could not save** or **Checking last save**. A missing response signals uncertainty. Never label that draft lost or accepted until reconciled. On reconnect show **Which plan ran?** with its actual receipt. Test dropping the response to the street undo above. A committed undo charges $1,800 once. An undo received after cutoff leaves the $2,500 pair intact. Restarting the worker must reproduce either outcome from its manifest.

## Winning and development are separate

The [victory document](../victory.md) defines the candidate profiles and matrix. Evaluate every profile independently on the same eight 0–100 outcomes. Track streaks per profile. A player can switch emphasis. Combining rounds from different profiles cannot form a qualifying streak. Display all deficits, the remaining clock and the last viable start. Growth stage changes tools and management reach. It does not decide the winner.

**Paper rules for the first test.** Use the published seven profiles and eight minimums. Supply the normalized scores on the cards. For this test, every founding neighborhood meets the minimum stage. Solvent means no unpaid obligations and a nonnegative available balance after mandatory charges, excluding emergency aid and discretionary awards. A streak requires all eight thresholds on the same profile and solvency at each of three consecutive closes. A city earns a qualification once that streak completes. Earlier qualifications persist but only solvent cities at close 24 are eligible finalists.

Rank eligible finalists by mean score over all eight measures and closes 22–24. Count a city once. If none are eligible, including when every previous qualifier ends insolvent, compare only solvent cities at the finish. First prefer more solvent closes across 22–24, then the smallest three-close deficit. Label this a provisional result. For each single profile, add the positive gaps between its eight thresholds and actual scores separately for turns 22, 23 and 24, then divide the sum by three. Choose the lowest such average for each city. Never combine different profiles across the three rounds. If all cities are insolvent, prefer the lowest total unpaid obligations per resident, treating a city without residents as last. Resolve any tie by highest average regional influence over those same three closes, then shared result. Compare unrounded values. Report the exact rule used.

Rehearse a round-22 start versus a round-23 start, alternating profiles, an earlier qualifier ending insolvent, a last-turn surge, a city recovering from two insolvent closes and an exact tie. Investigate dominant paths, repeated fallbacks and dormant winners before promoting this policy beyond paper tests. The numerical scoring scales, stage minimum and compensation for profile difficulty remain experimental.

The competition module may compute a proposed score beside the current score in a replay. It cannot silently replace the rules of a live match.
