# Hostile Takeover design reviews

James and Nick can request one reviewer or the full panel. These are on-demand [project agents](https://developers.openai.com/codex/subagents/). The briefs are also readable as standalone prompts. They advise the designers and leave the game unchanged.

| Reviewer | Question to ask |
|---|---|
| [game_player](../.codex/agents/game_player.toml) | Which decision would make me want to play another round? Compare two openings and identify a rival I care about. |
| [ui_expert](../.codex/agents/ui_expert.toml) | Can I see a problem, act on it and understand the result on a phone? Try a keyboard as well. |
| [math_stats_logic](../.codex/agents/math_stats_logic.toml) | Can a strategy win by bypassing the intended tradeoffs? Check formulas, compare matched seeds and try to disprove the finding. |
| [game_designer](../.codex/agents/game_designer.toml) | What choice becomes more interesting? What can we cut to make room? |
| [behavioral_psychologist](../.codex/agents/behavioral_psychologist.toml) | Does an unexpected loss make me curious or leave me feeling powerless? |
| [economist](../.codex/agents/economist.toml) | Who pays, who benefits and can a struggling city recover? |
| [urban_planner](../.codex/agents/urban_planner.toml) | Does the proposed layout work with real footprints, street access and service limits? |
| [competitive_strategist](../.codex/agents/competitive_strategist.toml) | What can a rival do in response, and can a third city exploit a deal? |
| [simulation_architect](../.codex/agents/simulation_architect.toml) | Can we replay the result, explain it and scale it without changing the rules? |
| [playtest_researcher](../.codex/agents/playtest_researcher.toml) | What would actual players do if nobody coached them? What evidence would change our minds? |

## Run the panel

Read the [shared design brief](review-brief.md) and [ten backlogs](backlogs/README.md). Start with the first action a newcomer can take without a coach. Reference existing item IDs and identify what changed since the review.

[Read the first ten-reviewer report](heat-wave-review.md). No reviewer has authority to change the rules. James and Nick decide which recommendations to build.

Copy this request into a project chat, changing the question as needed.

> Run the full Hostile Takeover panel in docs/design-review.md. Ask each of the ten named agents to independently review this question — what makes round four worth playing after a disappointing heat wave? Use the first six Fledgling rounds. Work in batches if needed. Each reviewer should name one thing to preserve, one risk and one test. Separate measured results, predictions and human observations. After collecting all ten replies, have game_designer challenge the added complexity, preserve dissent and recommend one reversible experiment with a stop condition. Return a short decision memo. Do not change gameplay.

### Smaller reviews

| Situation | Ask these reviewers |
|---|---|
| New building or road rule | urban_planner, economist, game_player |
| Scoring, rivalry or negotiation | competitive_strategist, math_stats_logic, game_designer |
| Confusing citizen decisions | behavioral_psychologist, ui_expert, simulation_architect |
| Preparing for a human session | playtest_researcher, ui_expert, game_player |

### Decision memo

Record the build, mode, seed and seat where relevant. Give one example of the player's choice before and after the proposed change. Cite evidence, then state the strongest objection. Name the smallest test, what to measure, the stopping rule and what can be removed. Keep unresolved questions visible. Simulated reviewers generate hypotheses. Only observed playtests count as human evidence.

## First review of build e7503ac

### 1. Can a player stop playing and still win?

Yes, against the current bots. In Fledgling, place two stations, five parks, one retail guarantee and one cooling gym over three rounds. Hold the tax rate constant and give no orders for the final 17 rounds.

| Seeds, all four seats | Tax | Outright wins | Mean score | Lowest ending cash |
|---|---:|---:|---:|---:|
| 1–12 | 0% | 48/48 | 99.60 | $4,908 |
| 1–12 | 9% | 4/48 | 94.61 | $19,085 |
| 101–112 | 0% | 48/48 | 99.59 | $4,904 |
| 101–112 | 9% | 5/48 | 94.59 | $19,686 |

Reproduce with `node city-grid/review-openings.cjs`. The [script](../city-grid/review-openings.cjs) also runs the six-round comparison below. These are paired simulations with shared seeds and scripted opponents. They establish a weakness in this build. They cannot estimate human win rates.

The current score keeps delivery credit after a contract ends. Low taxes affect both affordability and satisfaction directly. **First experiment** — compare the idle opening with active strategies under the same seeds. Test the tax effects separately, then compare sustained outcomes across the [eight proposed dimensions](victory.md). Preserve low-tax strategies that can finance their services. Look for a reason to respond to changing circumstances even when a city is ahead.

### 2. Can the player tell why a rival matters?

On seed 173, seat 0, at 9% tax, two openings reached City with 73 residents and 88% satisfaction after six rounds. Adding only a first-round retail guarantee changed the score from 61.3 to 94.6 and cash from $9,541 to $18,603. This is one example. Investigate whether other strategies give equally visible feedback.

The player reviewer remembered a particular family visiting a rival's cooling gym. Let the player follow that household, compare the destinations using recorded decision factors and see where the household goes next. Keep the future uncertain. Test whether players can recall a rival and voluntarily play another round. Show vacant homes alongside total beds so players can distinguish a shortage of units from a shortage of space.

### 3. Can newcomers act on their intentions?

The UI reviewer inspected source code. These are usability hypotheses. Street targets appear narrow at phone size. Offer large directional buttons after selecting a lot and preview affected frontage. Keep **Last report** accessible during events. Label the keyword search **Find matching projects** so typing “don't open the gym” is distinguishable from an order.

Ask five newcomers to connect a duplex, investigate spending during the heat wave and respond without opening the gym. Watch rather than coach. Aim for at least four completing the tasks without accidental orders. Note where each player hesitates.
