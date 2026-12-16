# Hostile Takeover | Architecture draft 0.1

December 16, 2026 · Companion to [Game Design v1.0](https://github.com/jdickey3737/hostile-takeover/blob/main/docs/game-design-v1.0.md)

**The first test is whether a leader can build a perfectly good dock and still fail to attract a fishing business.** The answer should depend on customers, entrepreneurs, costs, access and rival offers. Players should be able to learn why, change their strategy and win by another route.

This draft incorporates the subsequent discussion of open terrain, autonomous business formation, AI conversations and variable competitions. The pilot settings below are proposed experiments. The published game rules remain available separately.

## 1. Start with one application

Build a modular monolith. A browser client, command API and background round worker share one versioned set of rules. The simulation runs without a graphical interface or a live AI provider. A browser session can disconnect without stopping a round. A phone and a desktop can reopen the same plan.

| Boundary | Owns | Hands to other modules |
|---|---|---|
| Match and rules | World seed, enabled modules, versions, schedule, authority, deadline and action budget | Frozen game configuration and validated orders |
| Land and environment | Terrain, parcel rights, accessible routes, resource stocks and regeneration | Travel costs, available sites, hazards and harvest limits |
| Infrastructure | Facilities, crews, upkeep, schedules and service capacity | Usable capacity by site and time window |
| People and households | Preferences, skills, schedules, knowledge, relationships and housing choices | Job applications, trips, purchases, bids for homes and votes |
| Firms and markets | Venture evaluation, inventory, jobs, production, price formation and matching | Matched trades, deliveries, unmet demand and business decisions |
| Finance | Personal, business, municipal and shared accounts, loans, reservations and tax postings | Balanced receipts and available funds |
| Government | Permits, policy, delegation, disputes, petitions and elections | Effective policies, legal rights and changes of office |
| Competition | Configured objectives, eligibility, progress, ties and final ranking | Score breakdowns and the winner |
| AI and reporting | Proposal interpretation, dialogue, briefings and retrieval of permitted memories | Proposed actions and statements linked to supporting records |

Only the owning module changes a record. An event tells another module that something happened. It never gives the recipient permission to alter the sender’s state. For example, the land module owns a fish stock, the market owns a catch order and finance owns the payment.

Use TypeScript for the first engine, worker, API and responsive client. Start with PostgreSQL for durable state and a job table for resolution. Use a map renderer that reads a display projection. Add specialized spatial indexing, caching, vector search or separate compute workers in response to measured needs. Keep game rules independent of those choices.

## 2. Make additions predictable

Every module declares a stable ID, version, dependencies, required inputs, owned records, permitted commands, emitted events and resolution phases. Modules read published snapshots and return proposed changes. A coordinator resolves conflicts at the end of each phase. Never let an event subscriber grant an immediate extra turn.

| Record | Example | Required context |
|---|---|---|
| Command | Reserve the public dock for three mornings | Match, round, actor, authority, site, quantity, funding and unique request ID |
| Fact | Dock opened | Site, usable hours, berth capacity, effective round and cause |
| Decision | Entrepreneur deferred investment | Options considered, constraints, chosen alternative and private reason codes |
| Receipt | Landing fee paid | Payer, recipient, amount, currency, transaction ID and related delivery |
| Public story | Port opens without a tenant | Verified public facts, audience and relevant round |

The content catalog defines resources, facilities, industries, policies, events and goals. A new fishing industry can reuse the existing labor, inventory, transport, market and finance rules. A genuinely new behavior such as seasonal spawning needs an explicit simulation rule and tests. A content pack cannot execute arbitrary scripts or create money.

Before launch, validate dependencies, starting budgets, viable resource access, objective feasibility and scoring weights. Pin the map seed, module versions, content and scoring configuration for the match. Changes to a continuing world take effect at a declared boundary with a recorded migration.

## 3. Resolve a round exactly once

1. **Lock.** Freeze plans, signed obligations, authority, opening balances, voter rolls and the world snapshot. Reject duplicates. Preserve the last valid plan if a late edit misses cutoff.
2. **Allocate.** Reserve scarce funds, labor, sites and capacity. Resolve competing claims using the announced rules. A player’s login time never breaks a tie.
3. **Operate.** Complete due projects, apply policy and weather, then route deliveries and produce goods using available inputs. Existing firms trade this round. Newly accepted ventures begin on their published opening date.
4. **Choose.** Evaluate business opportunities, jobs, travel and spending. Resolve contested seats, goods and homes together. Allow fallback choices. Accumulate actual service use and congestion.
5. **Settle.** Post payments and taxes once. Recalculate the 15 resident factors, migration, approval and legal consequences. Use opening residency for this round’s residential taxes. Apply electoral and border changes to the next round.
6. **Score and commit.** Settle challenges, score eligible outcomes and determine the winner when due. Save the closing state, receipts, input versions and an event log atomically. Deliver notifications from committed records.
7. **Explain.** Generate the paper and conversations from those records. Open planning even if the narrative provider is offline. A factual report is always available.

Use integer currency units, stable ordering and independent seeded draws for each contested decision. Store accepted AI interpretations alongside player orders. Replay uses the stored interpretations. A retry after interruption must produce the same balances, population and scores without a second payment.

## 4. Give the world a voice

A player asks a hotel to open its pool during a heat wave in exchange for lodging tax relief. The AI extracts the request, identifies eligible hotels and asks about missing terms. Government checks tax authority. Finance prices the commitment. Each hotel evaluates occupancy, staffing, liability, alternatives and expected profit. One can decline while another proposes morning hours. Only accepted terms become enforceable contracts.

Provide each character with their own observations, goals and permitted memories. A private bid remains private. Distinguish a rumor, a promise and a signed obligation. A conversation can propose a deal, but signing requires valid delegated or player authority. Keep a record of who promised what, to whom and by when.

Routine choices use bounded decision models and shared calculations for equivalent households. Generate language for active conversations and consequential stories. If a model times out, preserve the unresolved draft and allow a structured offer. Never infer consent or let generated prose decide a victory.

## 5. First playable experiment — The Open Coast

Four leaders start on an unpartitioned coast with protected home sites, rivers, forests and fertile ground. Begin with fish, timber and crops. Test fishing, forestry, farming, food processing and hospitality over 20 accelerated simultaneous rounds. Give players the same planning windows and allow AI to occupy empty seats.

Before play, publish three pilot measures on a 0–100 scale. Each contributes one-third of the total. Use resident satisfaction averaged across resident-rounds, the percentage of contracted units delivered on time and the percentage of essential service demand met across the match. Score an empty denominator as zero. Require at least 20 units contracted with independent buyers due over the match to earn delivery credit. Exclude circular transfers. Highest unrounded total wins, then higher satisfaction, then a shared title. This simplified scorecard tests the scoring interface. It is a temporary substitute for the larger championship design.

| Experiment | Evidence of success |
|---|---|
| Dock without demand | A firm can decline because a reachable buyer is missing. The city still pays upkeep. |
| Change only the buyer | A funded purchase agreement can change expected profit and the investment decision. No automatic business spawn. |
| Competing harbor | A rival can win a tenant through better access or terms. The same business cannot accept two exclusive leases. |
| Heat wave | An empty gym still incurs costs. A citizen can cross the border, cool down and spend nothing. |
| Delegation | An official can open an idle gym within budget and must escalate a conflicting booking. |
| Recovery | Replaying a failed close yields the same receipts, winner and final fish stock. |
| Variety | Swap starting positions and rerun with a new resource distribution. Compare which strategies remain viable. |

Next, test seven objectives drawn from a larger catalog using feasibility checks, specialization weights, milestones and private ambitions. Keep the ten-path v1.0 championship as a comparison preset. Evaluate variety without changing the rules midway through a competition.

## 6. Build sequence

1. Run the dock experiment on paper with an explicit cost sheet and two possible buyers.
2. Build a headless round runner with a ledger, recorded decisions and repeatable test fixtures.
3. Connect the map, turn planner, trade desk, advisor inbox and morning paper to the same engine.
4. Add one grounded entrepreneur conversation. Compare its agreement and receipts with an equivalent structured offer.
5. Test four-player competition, then linked districts, persistent seasons and profile balance.
6. Extract a designer studio from the validated catalog. Preview new content, run seeded matches, inspect economic effects and require review before release.

**First review question for James and Nick** — If the dock sits empty, what information should a leader get for free, what should require meeting an entrepreneur, and what should remain private?
