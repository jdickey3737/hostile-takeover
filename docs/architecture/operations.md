# Hosting, scale, diagnosis and delivery

[Architecture home](README.md) · [Player experience](player.md) · [Round contracts](simulation.md) · [Economy](economy.md)

## Deployment decision

Start with a modular application and a single authorized writer per match. Independent rules do not need independent network requests. A purchase in one town can affect inventory, jobs, the household's savings and a rival treasury in the same close. Keeping that work together gives us one replay and one commit. Deploy separate services where independent scaling or failure isolation earns its operational cost.

| Component | Proposed first implementation | Boundary for later extraction |
|---|---|---|
| Browser client | Responsive TypeScript interface, map layers and accessible controls. A worker handles local previews. Cache static art and the public catalog | Optional phone shell shares the same view contracts |
| Match gateway | Authenticated HTTP for commands and snapshots. Server-sent updates or WebSockets for the clock, readiness and new revisions. Reconnect from last accepted revision | Matchmaking, presence and conversational chat can scale independently. Binding deal acceptance stays with the coordinator |
| Match worker | Headless TypeScript rules shared with local practice. One leased writer per match, parallel workers for different matches | Move CPU-heavy routing to a deterministic worker only after profiling. Keep a local implementation for replay |
| Persistence | PostgreSQL for matches, plan revisions, agreements, ledger, turn commits and pending publications. Compressed checkpoints for larger histories | Object storage for immutable old snapshots, retained by version and checksum. Cache reads only |
| Background work | A durable queue read from committed publication records | Optional AI narration, moderation, balance simulations, telemetry and ranking views can fail independently |

Technology choices are recommendations. The first design test is whether the same input can run through a local practice match and a hosted match and yield identical committed outcomes. No live service, credential, network connection or provider is needed for offline play. No Adobe dependency is planned.

## Data, privacy and failure behavior

- Store a scenario definition, rules hash, catalog version, seed and engine build per match. A deployed rebalance starts with new matches. Keep the old resolver available for in-progress matches or use an explicit, replay-tested migration. Never silently reset an incompatible save.
- Index plans by match, round, seat and revision. Deduplicate by request ID and payload hash. Reject stale or conflicting reuse. Acknowledgment reflects durable storage. A draft on the phone shows **Unsaved changes** until acknowledged. Maintain the last valid save separately.
- Acquire a match lease with a monotonically increasing ownership token. At commit verify the token, prior revision and unique match-round pair. Write outcomes, ledger, snapshot pointer and publication records in one transaction. If a worker crashes before commit, reload and replay. After commit, retry only delivery, deduplicated by event ID.
- Keep full snapshots for the small playtest. Later use periodic checkpoints plus intervening accepted orders, shock records and decisions. Restore from the most recent verified checkpoint, replay forward and compare hashes before resuming. Reject corrupted state visibly. Test a disconnect before lock, during settlement and after settlement.
- Verify membership, scope of authority and consent on the server. Filter per-seat reads, traces and events. Rivals see public footprints and permitted aggregates. They cannot inspect sealed plans, private bids, confidential terms or household-level private records. Do not put secret random seeds on the client. Give bots the same information budget.
- Keep chat separate from orders. A suggested response or message never spends money. Rate-limit requests, moderate public text, offer reporting and minimize retained personal data. Use fictional resident identities. Gameplay telemetry should use pseudonymous match and seat IDs and exclude chat text by default.

## AI that can explain the world

Narration receives permission-filtered facts with evidence IDs. It may summarize a decision, portray a resident and suggest questions. A proposal interpreter can map a free-form idea to catalog actions or request clarification. It must show the recognized actions, actual costs, conflicts and authority before confirmation. Unsupported proposals cannot alter simulation state.

No model can set prices, determine winners, reveal a pending plan or fabricate a household motive. Validate amounts, names, comparisons and permissions before display. On failure, timeout or exhausted budget, render a templated explanation from the same facts. Cache accepted text independently of simulation replay. A deterministic re-run should work with every AI service disabled.

## The million-resident constraint

The scale problem is as much about game design as processing power. At three actions for each of 24 rounds, a player has only 72 baseline actions. Even 100 fully occupied towers of 10,000 people would exceed that budget with one action per tower, before utilities and services. A million people cannot plausibly emerge from the original 30 within two years through natural growth.

**Scenario proposal.** Generate a larger region containing already populated, independent towns, available workers, housing and outside firms. Place the four 5×5 founding neighborhoods inside it. Keep the original 15-square gaps clear. Use sparse map chunks outside the opening camera. Model routes to the wider region before players can incorporate territory. Publish approximate regional population and what counts as controlled population.

- **Source of growth.** Every arriving household has an origin. A voluntary transfer reassigns jurisdiction over an existing population. It does not create a second copy or automatically grant full influence. Multiple cities cannot count the same resident toward population victory.
- **Scale of action.** Early actions reserve individual sites. Later the player approves a district plan, financing ceiling, housing mix and service conditions. Staff and firms execute permitted projects over several rounds, paying for every parcel and resource. Compare this with a privately financed development or a negotiated integration.
- **Feasibility.** An illustrative million-person territory could contain 600,000 residents already living in incorporated towns, 250,000 people who relocated into other available units and 150,000 additional arrivals occupying twenty 10,000-place complexes at 75%. These groups must be disjoint. This is an inventory example, not a proven pace. Reject a map if starting supply, reachable areas, time or action limits make every route impossible. Four simultaneous million-resident contenders need capacity for at least four million distinct residents, plus whatever the outside market retains.
- **Detail level.** Keep individuals and units for the first neighborhood. Aggregate large populations by origin, work area, household size, income, relevant preferences, access and obligations. Split a group when constraints differ. Preserve count, money, occupied units and destination totals exactly. Named households belong to the total once. Zooming changes presentation only. An aggregate explanation must describe a group unless an actual individual decision was recorded.
- **Measurement.** Benchmark 30, 1,000, 10,000, 100,000 and one million residents per seat. Compare the small exact model against aggregate results on the same inputs. Reject accounting differences. Examine distribution differences in journeys, employment, service access and winners before enabling aggregation in competitive play.

Trial engineering budgets are 150 ms for a local site preview, five seconds for the 95th percentile four-player close and a 30-second combined review and resolution allowance. Test on a midrange phone and under simultaneous match deadlines. These are targets, not performance measurements. Heavy simulation belongs on the host. Send only the visible map, summaries and requested drill-downs. If resolution overruns, do not take planning time away from one seat.

## How to diagnose a complaint

Capture match, rules version, round, seat, order ID and affected record. Compare the view with the commitment receipt, ledger, decision evidence and staged inputs in that order. Replay a copy with the original version. Change one parameter in an isolated branch and compare the first differing stage. Never edit live history to investigate.

| Complaint | First owner | Check |
|---|---|---|
| “I built homes and nobody came” | Construction, then migration | Connected vacant units, household size, rent, work, services, rival offers and remaining regional demand |
| “The gym was empty but satisfaction rose” | Quality of life | Actual resident attendance everywhere, other changing factors, event effects and any duplicated blanket bonus |
| “My shops are busy but workers earn the same” | Firms & jobs | Sales net of tax, spare capacity, staffed shifts, worker residence, cash runway and next pay review |
| “Undo charged me anyway” | Plans & agreements | Saved revision, staff authority, veto, accepted lock and only one transaction per obligation |
| “I became a city and lost” | Influence & competition | Separate capability grant from profile evidence, threshold deficits, streaks and final comparison |

Collect per-module duration, input and output counts, rejected commands, unresolved vacancies, financial residuals, unexplained decision counts and replay divergence. Keep a short reason chain per visible outcome. Sample diagnostics under load without changing game logic.

## Delivery sequence after design review

| Slice | Demonstration | Acceptance gate for development |
|---|---|---|
| 1. Local vertical slice | Build and undo a connected duplex, adjust a tax, appoint or veto a staff member and see one close | Costs match the preview. A reload preserves the plan. One action cannot be charged twice. The opening usability test passes |
| 2. Economy and citizens | Same seed with alternative taxes, unemployment, inflation and rival investments | Ledger balances to the smallest unit. Regional rates and local outcomes differ for explainable reasons. A visitor purchase can fund later wages |
| 3. Competition and reports | Four private plans, shared event, negotiated deal, competing bid and voluntary rivalry | No pre-lock leaks. Disconnect and duplicate submission settle once. Reversing collection order yields the same result |
| 4. Growth and integration | Upgrade a multi-lot project, acquire a populated area by consent, merge offices and keep service coverage visible | Preserve population, titles, obligations, payroll, history and one accountable authority per duty |
| 5. Victory and scale | Compare multiple winning strategies, dormant leaders and late comebacks. Run the two-hour and population benchmarks | Demonstrate reachable nontrade and trade victories, deterministic ties and a no-qualifier outcome. Test pacing with actual players |
| 6. Optional storytelling | Explain a rival visit and interpret an event proposal with AI on and off | Same authoritative outcome in both modes. A fabricated claim fails validation. No added time on the critical path |

**New release checklist.** Unit-test each rule, validate boundaries and save formats, replay fixed incidents, run randomized conservation checks, compare strategies on matched seeds and seats, test recovery after interrupted commits, and observe uncoached play. Use the [review backlogs](../backlogs/README.md) to select what to test next.

## Decisions still open

James and Nick should be able to evaluate these independently before implementation. The proposed defaults make a paper test possible now.

| Decision | First comparison | Reason to change direction |
|---|---|---|
| Expansion | Strength-sensitive acquisition costs versus the prototype full-grid lock | If both openings become identical or borders rarely matter |
| Integration | Negotiated incorporation with inherited obligations versus shared administration | If acquiring a city always beats building one or creates administrative busywork |
| Rates and time | 2% inflation, 5% regional unemployment, monthly budget periods versus stronger event scenarios | If changes are invisible over 24 rounds or dominate local choices |
| Metropolitan scale | Million-resident benchmark on a populated map versus a smaller first-match target | If the only viable strategy is a forced sequence of takeovers |
| Winner | Three consecutive qualifying closes and final sustained comparison versus qualification required at the finish | If early winners coast or a final shock erases all meaningful prior play |
