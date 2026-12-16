# Hostile Takeover · Two-hour match

**First release target.** A group can start fresh, build rival cities and crown a winner in one sitting. The long-running world, daily turns and 84-day seasons are deferred. Preserve the same citizen logic, grid and simultaneous decisions so a later edition can change the pace without changing what makes a city desirable.

Before the full match, use the [four-round opening rehearsal](architecture/build-plan.md) and the separate [paper victory test](architecture/simulation.md#winning-and-development-are-separate).

## First timing experiment

| Activity | Budget |
|---|---:|
| Pick a starting advantage, inspect the map and review victory paths | 6 minutes |
| 24 simultaneous rounds, each with 4 minutes to plan and 30 seconds to resolve and review | 108 minutes |
| Reveal the winner, compare cities and see the turning points | 6 minutes |
| **Total** | **120 minutes** |

The clock runs for everyone together. Players negotiate and revise private orders during planning. Resolve early when everyone locks in. At the deadline, execute the last durably accepted plan. If a player has none, maintain existing policies and commitments and leave unused actions idle. Never auto-accept a new agreement. Keep the last round report visible during planning so nobody must absorb the whole result in 30 seconds.

## What should happen during play?

These are pacing goals. Players can pursue any strategy from the opening.

| Elapsed time | Rounds | Decisions to watch |
|---|---|---|
| 6–33 min | 1–6 | Connect the first homes, fund services and compete for the first visitors. Can a player see why someone chose a rival? |
| 33–60 min | 7–12 | Fill the neighborhood, respond to a shared event and weigh early expansion against reserves. |
| 60–87 min | 13–18 | Pursue a specialty, negotiate access and test whether a rival can draw away customers. |
| 87–114 min | 19–24 | Recover from a setback, defend a lead or switch paths. Show which goals are still achievable. |

**Classic timing baseline.** The 5×5 grid leaves 24 building sites around town hall. At three actions per round, construction alone takes at least eight rounds. Filling in round 8 and holding two stable closes permits regular-price expansion in round 11. With 15 empty squares between borders and one step per side per round, two direct expansions could first contest the middle square in round 18. That leaves six rounds for the consequences. Real budgets, contracts and detours can delay contact. Visitors, trade and rivalries must create competition well before borders meet.

### Fledgling opening and the common city model

The [Fledgling playtest](../city-grid/README.md#phase-1--fledgling-neighborhood) starts with six occupied squares. Filling 19 open lots with one-lot buildings takes at least seven rounds before allowing for road orders and other commitments. Larger footprints can change this. Record actual timing separately from the Classic baseline.

| Layer | Rule to preserve as the game grows |
|---|---|
| Land | One building can reserve several contiguous lots. Count each lot for land use and the project once for cost, upkeep and capacity. |
| Movement | Streets occupy shared edges. A route connects residents to opportunities. A building cannot cross an existing street. |
| Operations | A connected building supplies capacity. Its location, demand and staffing determine use. An empty market is an opportunity for a business. |
| Citizens | The 15 factors inform choices. Measure actual moves, visits and spending. Separate occupancy from maximum capacity. |
| Competition | Measure what the city achieves across the eight dimensions. A development stage unlocks capabilities. It cannot by itself confer victory. |

For example, a two-lot condo project can add 84 places. It cannot guarantee 84 arrivals. The city must support more travel and services, and households must still prefer it. A street that helps today's residents can also divide the only pair of lots available for tomorrow's project.

The playtest uses simplified resident groups, a special two-lot condo rule and the earlier three-part score. Future work should generalize building footprints, connect more trips to actual destinations and replace the scoring formula before competitive release.

## Finishing the match

Use the [eight victory dimensions](victory.md). Track every path in parallel. Three consecutive qualifying closes on the same path are required. Round 22 is the last chance to start a new streak. Announce that deadline before planning begins. Keep the final close fixed at round 24. No election or completion of all ten development stages is required.

Before competitive release, settle the minimum stage, solvency check, treatment of earlier streaks, simultaneous qualifiers, ties and the fallback if no city qualifies. Publish these rules before players commit to a match. Avoid overtime.

## What to measure with James and Nick

1. Record when each player first attracts a rival's visitor, fills the grid, expands and contests land. Check whether competition begins in the first half hour.
2. Record how often orders time out, how long ready players wait and whether both players can explain the previous close. Adjust the split between planning and review first.
3. At minute 87, ask each player to identify a realistic route to victory. Check whether a player recovering from one bad decision still has meaningful choices.
4. Time setup through results. Compare a 24-round run against 20 rounds with five minutes of planning and a 30-second review, plus five minutes each for setup and results. Both fit two hours.

**Prototype status.** City Grid currently runs 20 untimed rounds against local opponents with its original scoring. The timing experiment and victory profiles are design targets. The [original long-form specification](game-design-v1.0.md) remains available for later development.
