# Hostile Takeover · Game architecture

**Panel-reviewed build direction · December 16, 2026 · Architecture only**

[Start with the build plan](build-plan.md) · [Read the review and disagreements](panel-review.md)

The first deliverable is a four-round rehearsal. The target below describes the full match. Follow the build plan for scope and acceptance if a broader example implies more features.

The [park-first trial and ranked playtest priorities](playtest-priorities.md) supersede the original opening of 30 residents and six sites. New player towns begin with a single 3×3 park. They make a place that residents and businesses choose, compete for influence, and learn to run an increasingly complex municipality. By the end, managing a region should take about as much attention as managing the first neighborhood.

**Recommendation.** Build one authoritative simulation per match. Divide it into independently testable modules with explicit inputs, outputs and ownership. Run tightly coupled decisions together so a household cannot spend twice, occupy two homes or disappear between cities. Give independent services to work that can safely finish later, such as writing a newspaper story. Scale across matches first.

| Question | Design document |
|---|---|
| When could a rival challenge for control? | [Takeover proposal](takeover.md) |
| What does the player see? How do building, staff and territory evolve? | [The player experience](player.md) |
| Which engine owns each decision? What happens at the deadline? | [Simulation contracts and round order](simulation.md) |
| Where do money, employment, prices and quality of life come from? | [Economic and civic rules](economy.md) |
| How do we host, diagnose, test and scale this? | [Technical design and delivery](operations.md) |

## Scope and precedence

| Keep as design constraints | Test as starting assumptions | Decide before competitive release |
|---|---|---|
| Phone and desktop browser, simultaneous decisions, two-hour target, nonviolent influence, independent citizens, no mandatory player persona | Four towns, 24 rounds, four minutes planning and 30 seconds settlement and review per round, six minutes each for setup and recap | Timeouts, acceptable delays, disconnects and final tie policy under real multiplayer conditions |
| 12×12 starting area, one-cell streets and two-cell freeways, multi-lot buildings, fixed capacity per dwelling, visible consequences | Six cells between starts with a 15-cell comparison, six developed lots, $30,000, three actions per round, first heat wave in round three | Territory prices, recovery costs, integration timing and growth curve |
| Regional inflation and unemployment, local outcomes driven by decisions, taxes pay for services, outside spending can support local wages | 2% annual inflation, 5% regional unemployment, one month of household finances per round | Calibration, tax bands, construction time and the extent of public service obligations |
| Multiple routes to victory, all eight dimensions matter, three consecutive closes on one path | Seven [initial victory profiles](../victory.md), a million residents as a metropolitan benchmark, a 5,000–10,000 resident high-rise complex | Map inventory, feasible thresholds, fallback if nobody qualifies and treatment of earlier streaks |

Use the [review brief](../review-brief.md) for intent and the [two-hour proposal](../two-hour-match.md) for the clock. Where this proposal differs, it names the alternative to test. The [existing prototype](../../city-grid/README.md) remains a reference build of 20 untimed rounds with local bots, fixed prices and three score components. The [original design](../game-design-v1.0.md) supplies ideas for later editions. The persistent season, elections, coastline and resource experiments stay outside the first release.

## System map

~~~mermaid
flowchart TB
  Player[Phone or desktop] -->|Private plan revisions| API[Match gateway]
  API -->|Accepted plans and deadlines| Owner[One match coordinator]
  Bots[Bot players] -->|Same allowed orders| Owner
  Rules[Versioned rules and scenario] --> Owner
  Owner -->|Frozen inputs| Sim[Simulation modules]
  Sim -->|Proposed changes and reasons| Owner
  Owner -->|One validated commit| Store[(Match record and ledger)]
  Store --> Views[Player-specific views]
  Views -->|Reports and map changes| Player
  Store -->|Committed facts| Queue[Background work]
  Queue --> Stories[Optional narrative and localization]
  Queue --> Analytics[Balance experiments and telemetry]
  Stories -->|Verified text only| Views
  Store --> Replay[Isolated replay and diagnostics]
  Replay --> Sim
~~~

The match record is authoritative. A view can be rebuilt. A narrative can be discarded. A server can resume a match without either. A local playtest uses the same rules with a local clock, local storage and computer rivals.

## One decision across the system

A player has an empty market hall. They guarantee a buyer and add transit. The planner can show both fees, the delivery window, the maximum loss, which lots gain access and how to undo either action. It cannot promise a retailer. At close, the operator compares all offers. A new tenant starts next round. A neighboring family can then choose the shop. The merchant receives a sale, the host collects applicable sales tax and sustained demand can fund more shifts. Workers pay income tax where they live. The report shows which part happened this round and which is still pending.

If the family goes elsewhere, the player can inspect the actual competing destination and a recorded reason. No module may invent what would have happened if the player had chosen differently.

## The design choices that matter most

1. **Everyone plans against the same published state.** Preview and settlement use the same validation and prices. The preview never sees a rival's uncommitted plan.
2. **Geography, control and administration evolve separately.** A neighborhood keeps its identity when a player integrates it, combines departments or replaces a mayor.
3. **The player chooses the strategy.** Show what a stronger neighborhood can afford. Avoid a mandatory tutorial sequence, a required export contract or a prescribed career.
4. **Make performance traceable.** A result can be followed from the scoreboard to an outcome, a household or business decision, and the policies and conditions that influenced it.
5. **Keep distinct systems distinct.** Fifteen living conditions guide choices. Ten development stages change available tools. Eight victory measures record competitive outcomes. None substitutes for the other two.

## What this design asks us to prove

First prove that newcomers can choose housing or commerce, understand a rival's success after a heat wave and respond. Test taxes and staffing in the next increment. Then prove that four competitors can finish with more than one viable strategy. Finally test the proposed metropolitan scale against a finite population and land supply. These are development tests. Players remain free to choose their own priorities.
