# From neighborhood to region

**Road layout update.** The [12×12 starting grid](land.md) supersedes the edge-based street examples below for new maps. A regular street occupies one cell across and a freeway occupies two. Building sizes are under test.

[Architecture home](README.md) · [Simulation contracts](simulation.md) · [Economy](economy.md)

**Interaction goal.** On the first screen, a player can tell what their neighborhood needs, how to try a solution, what they are committing and how the game ends. At metropolitan scale the same controls operate on larger areas. The original lots and households remain accessible.

## Opening rehearsal versus complete game

The [build plan](build-plan.md) defines which actions actually appear. A–C show a four-round rehearsal, one human seat, three scripted rivals, and the two opening opportunities below. Show current fixed tax and receipts, a minimal staff veto and the observed rival outcome. Omit inactive controls for appointment, tax editing, upgrades and diplomacy. Offer a separate sample of how the future championship works, clearly labeled as a paper exercise. Keep **Save plan** distinct from **Lock round**. Confirm the exact held funds, liabilities and last saved revision before a final lock.

## Five destinations, one plan

| Destination | First neighborhood | Later municipality |
|---|---|---|
| **Map & Build** | Tap a lot, connect a street, place a building or inspect a household | Switch between parcel, neighborhood, district and regional views. Approve a block plan, redevelopment or network extension |
| **City Hall** | Change taxes, compare recurring income and expenses, hire staff and set authority | Merge departments, appoint executives, refinance obligations and compare districts |
| **Residents** | See vacancies, jobs, household budgets, service access and where spending went | Filter by neighborhood, household group, income, trip purpose or unmet need |
| **Rivals** | Compare destinations, propose a deal, inspect a buyer or offer a voluntary challenge | Negotiate shared services, access, integration and contested territory |
| **Victory** | See how the match is won, compare all profiles and inspect why a measure changed | Compare viable paths, gaps, streaks, rivals and deadlines |

Keep round, time remaining, treasury, recurring surplus, actions and **Review plan** accessible across destinations. A single inbox holds the last report, public headline, unresolved proposals and staff exceptions. A bulletin never hides the previous report. Selecting town hall on the map opens City Hall. Returning restores map position, selected lot and focus. On a phone use a bottom sheet with the selected site visible. Desktop uses a side panel. Both consume identical views.

## Target opening screen for the full match

~~~text
ELM HEIGHTS                         Round 1 of 24
30 residents          $30,000 available          3 actions

Build a place people choose. Meet a victory profile
for three straight rounds to contend for the title.
                                             See how to win

[ 12×12 neighborhood with six developed sites and streets ]

One vacant home                         Make room for families
Market hall awaiting a tenant           Attract a business

Map & Build   City Hall   Residents   Rivals   Victory
No orders yet                              Review plan
~~~

Show a dash for income before the first close. A clearly labeled forecast is optional. No forced opening move. The victory screen explains the published end comparison and fallback before the player starts. Until that policy is settled, label these mockups as a proposal.

### A two-action building flow

1. Tap H26. Show legal footprints and access. The initial neighborhood has three blocks of single homes, one market hall, one service center and town hall. Eleven street cells leave 69 open cells.
2. Choose duplexes. If disconnected, offer **Show connections** with adjacent valid edges and, from D when unlocked, transit alternatives. Each street segment reserves its own cells. Give them distinct controls. Offer cardinal direction buttons, keyboard arrows, one map tab stop and a route back to the plan. Aim for 44-pixel touch targets.
3. Preview a connected street between G26 and H26 plus duplexes on H26. Using opening prototype prices, show two actions, 12 building cells and one new street cell, $2,500 now, $200 added upkeep per round before modifiers. Label eight new homes with up to three people each. Show current and planned housing 36 → 60, travel 40 → 80 and basic services 45 → 45. “A second center would be needed for resident 46.” Show no projected arrivals as guaranteed.
4. Confirm the pair or modify the plan. Undoing the street leaves the duplex order visible with an access warning. A player can accept the risk of paying upkeep for an idle building. A duplicate reservation or physically impossible placement is invalid.
5. At close show what opened, actual arrivals and the next binding constraint. “Four spare places inside occupied homes” differs from “One vacant home for up to four.” A household needs one suitable vacant unit.

If a project fails because a rival wins land, dependent orders marked **only if acquired** release their reservations. They never shift silently to a different site. Review explains whether the action is consumed. Proposed rule — unsuccessful bids consume the action and release all reserved bid money.

## The construction catalog changes with the city

A definition contains a stable type ID, category, valid footprints and rotations, entrance rules, utility needs, prerequisites, duration, fixed and recurring costs, jobs, capacity, upgrade choices, decommissioning effects and presentation assets. Instances reference a definition version and reserve every occupied lot under one building ID. Separate physical completion from staffing and opening.

The catalog filters by public capabilities, selected site, demand and player intent. Put suitable projects first. Explain unavailable options and link to a remedy. Never hide a basic recovery tool simply because the city advanced. A preview and the server use the same eligibility decision. Keep existing assets when capabilities change. Reject new orders only on disclosed grounds.

| Illustrative stage | New decision or capability | What can be improved in place |
|---|---|---|
| Neighborhood | Homes, duplexes, small shops, parks, streets and essential services | Add frontage or restore access |
| Village | Shared services and first department staff | Add service-center capacity |
| Town | Mixed-use blocks, apartments and district transit | Convert suitable low-density lots with relocation terms |
| Large Town | Utility networks and specialized clinics | Expand networks and clinics |
| Small City | Downtown condos and shared administration | Combine adjacent parcels into one complex |
| City | Hospitals, education campuses and urban transit | Expand a campus or add another entrance |
| Major City | High-rise districts and trunk transport | Add capacity only if utility and evacuation access support it |
| Metropolis | Regional transit and multi-city departments | Consolidate operators, retain local branches |
| Greater Metropolitan Area | Intercity services and regional policy budgets | Coordinate several districts under one mandate |
| Megacity | Metropolitan investment portfolio | Redevelop whole districts while protecting continuity |

Names and unlocks are a proposed scale experiment. The existing prototype uses a different ladder. Track sustained population, recurring surplus, access, staffing and resident confidence for capability grants. Do not use a population crossing alone to declare that a new district can operate a hospital. Basic schools and clinics must be available before their first service thresholds.

An upgrade shows downtime, affected households, capacity change, displaced workers, added operating cost and the alternative cost of a second site. If homes would be lost, require a disclosed relocation plan with eligible vacancies or a phased project. A 5,000–10,000 person high-rise complex is a capacity ceiling. It requires financing, permits, reachable jobs, tenants, utility headroom, transport and emergency provision. It cannot generate residents automatically.

## City Hall

Open **Overview** for cash on hand, committed funds, projected recurring balance, debt, vacancies in government, annual inflation, regional unemployment and local unemployment. Show the last settled period beside any estimate. Scope every view to the selected jurisdiction.

| Desk | Decisions and feedback |
|---|---|
| Budget & taxes | Change proposed rates separately. Show who pays, the effective round, prior tax base, household examples and uncertainty. Compare against keeping current policy |
| Staff | Hire, release, promote, reassign, compare salary, workload, competence, integrity, continuity and outstanding authority. Maintain an acting official or escalate uncovered duties |
| Departments | Set service budgets, review coverage maps, combine back offices, retain local branches, commission capacity or outsource under contract |
| Delegation | Define permitted actions, area, ceiling per action and round, escalation triggers and expiration. Show staff proposals in the same plan with veto and audit trail |
| Territory | View ownership, obligations, integration costs, rival offers, inherited liabilities, consent and restructuring scenarios |

At 30 residents show the budget and a short staff roster. Reveal the organizational chart when responsibility splits. **Direct**, **advise** and **automatic within limits** are per responsibility. Staff never silently sign a rivalry, transfer land, acquire debt or exceed their mandate. Undo suppresses a matching auto-order for that round unless explicitly restored. Future payroll is a commitment even when no construction action is spent.

## Growth without a mandatory checklist

The starting 12×12 protection, plot ownership, service areas and jurisdiction are separate. Compare the compact six-cell gap with the original 15-cell spacing. Compare the prototype's full-grid restriction with a proposed alternative where an adjacent purchase becomes more affordable as the home territory strengthens. Display a quote with land price, connection cost, added overhead and any weak-capacity premium. Model limited reach, cash, administration, desirability and service continuity. Avoid a hidden readiness gate or an arbitrary demand to fill every lot.

**A takeover is a restructuring decision.** A due-diligence view lists known debt, contracts, employees, residents, service deficits, cash, assets and unknowns before acceptance. A purchase may transfer a building without transferring jurisdiction. Influence can earn a negotiation opportunity. The basis for transferring control must be disclosed, agreed or resolved under the published nonviolent rules. Never silently count a rival's residents as one's own.

After a lawful transfer, keep the neighborhoods, households, contracts and map histories intact. Assign each duty to one accountable office and budget. Example — keep both mayors with one regional coordinator, or appoint one executive and two district managers. Merge finance if affordable, then compare reachable fire protection before closing a station. Two offices costing $6,000 together versus one at $4,000 with $8,000 transition costs break even after four full rounds if service and revenue hold. Show severance, retraining, workload and service interruptions separately. Staff recommendations are optional.

Aggregate by persistent geographic IDs and jurisdiction at the time of each transaction. A merger changes reporting lines and future attribution. Past receipts and original community identity survive.

## Coaching-free acceptance

Use the [ten backlogs](../backlogs/README.md). In the [opening pilot](build-plan.md#decide-whether-to-continue), first let six people pursue their own strategies. Test housing and retail separately afterward. All six should be able to decline an unwanted delegated gym order. Test a player returning from a report on a phone, a keyboard-only player, a city with no available lot, and a governor merging two departments when step F is ready. Record assistance and wrong turns separately from time spent choosing a strategy. These are targets for future testing.
