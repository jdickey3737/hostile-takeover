# Ten-reviewer decision memo · Play the first months

[Download the local rehearsal](https://github.com/jdickey3737/hostile-takeover/raw/refs/heads/main/Play.html) · [Prior study](../../Roads.html) · [Test cases](../../foundation/test/play.test.mts)

**Decision for this experiment.** Start with four untimed monthly closes. At month four, show results and offer two more months with the same residents, obligations and construction queue. Practice reaching 36 residents and positive recurring cash flow together. This is an opening exercise with no championship winner. The full target remains 24 monthly closes in two hours, about five minutes per close including resolution.

The panel reviewed the 12×12 study and foundation at e97f80a. The playable rehearsal is the response to that review. These are independent AI critiques and software checks. We have no observed first-time player results yet.

## What changed

Previously, tapping duplexes replaced the example map immediately. Now a month-one order reserves a 4×3 site and costs $1,800 once. The site finishes at the end of month three. Upkeep starts then even if the building has no access. A $700 street can be built with the order, added later or deferred. A family still has to choose a suitable vacancy. The first possible single-home tax is the month after occupancy. Duplexes offer lower rents and carry no single-home levy.

| Reviewer | Preserve and test |
| --- | --- |
| [Game player](../backlogs/game_player.md) · GP-02/04 | Start with one visible vacancy and let the player fix a stranded project. Favored four months to limit the first commitment. |
| [UI expert](../backlogs/ui_expert.md) · UI-01/02/04 | Keep synchronized views. Distinguish editable plans, building sites, completed but idle sites and actual occupancy. Keep reports reachable. |
| [Math and logic](../backlogs/math_stats_logic.md) · MS-02/04 | Eight households cannot fill the six remaining places with a single four-person vacancy. Test population and operating income on the same close. |
| [Game designer](../backlogs/game_designer.md) · GD-01/03 | Initially preferred six months. After hearing the objections, proposed the optional extension so continuing is a choice. |
| [Behavioral psychology](../backlogs/behavioral_psychologist.md) · BP-01/04 | Make the challenge deadline and exposure knowable before funds leave. Let players distinguish a bad result from a broken promise. |
| [Economist](../backlogs/economist.md) · EC-03 | Separate operations from construction and escrow. A $2,500 project plus $6,000 stake leaves $500 of $9,000 before bills. Reject commitments the player cannot fund. |
| [Urban planner](../backlogs/urban_planner.md) · UP-05 | Road cells reserve land. A ramp takes two months. Check zero highway visits until both ends connect. |
| [Competitive strategy](../backlogs/competitive_strategist.md) · CS-05 | Start the challenge only with an operational route. Month two is the last start for a three-close wager ending at the checkpoint. |
| [Simulation architecture](../backlogs/simulation_architect.md) · SA-01/05 | Persist work separately from drafts. Verify replay, undo, one payment, delayed commissioning and continued occupancy after reload. |
| [Playtest research](../backlogs/playtest_researcher.md) · PR-01/04 | Start without a prebuilt approach. Measure discovery, navigation, recovery and voluntary continuation separately. |

**Dissent and unresolved design.** Four months may penalize experimentation. Six mandatory months conceal whether players want another round. A challenge consumes most of this rehearsal and may be too constraining. The economist favored returning escrow after a win. This version retains it pending a payout decision and discloses that before signing. A failed or tied challenge pays the defender. No territorial transfer occurs.

## Evidence and stop rule

Automated runs used Elm Heights, seed 42, 6% wage tax for months one through five and 12% in month six. Housing first finished with 37 people and +$208 recurring. Retail first finished with 44 and +$382. On seed 18, a duplex without access at month three received its street in month four and finished with 37 residents and +$95. These are existence checks. A late tax increase may favor the final snapshot, so compare against a two-close target before applying this to competitive play. A separate 160-game smoke test exercised 896 completed monthly settlements without a runtime error. Some towns ran out of funding before six closes.

**Human pilot.** Ask six newcomers, three on phones and three on desktop, what they think they should do before coaching. Record whether they can plan an opening within four minutes, explain its cost and completion month, and distinguish available cash from recurring income. At the checkpoint record voluntary continuation before asking anyone to fix an idle project. Stop adding systems if fewer than five can explain what happened and a viable response. Stop immediately on duplicated spending, premature occupancy or an unrecoverable saved plan.
