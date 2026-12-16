# What makes round four worth playing?

[Design panel](design-review.md) · Build 031720b · Fledgling · Rounds 1–6

**Recommendation for James and Nick.** Preserve the chance that an expensive gym attracts nobody. Make the reason traceable. First stabilize attendance and decide who receives relief. Then test one optional explanation of a household's choice. This review makes no changes to the game.

## Ten perspectives

| Reviewer | Finding or proposal |
|---|---|
| Game player | In the [retail opening](../city-grid/review-openings.cjs), the player attracted 46 cooling visits but the Zhang family still chose Northside. Following one family could make a rival memorable. |
| UI expert | Place spending and attendance together in a compact recap. Let players inspect destinations and return to their previous planning position. |
| Math, statistics and logic | In 15 of 48 paired cases the player's gym had no visits. All 15 still gained four or five satisfaction points relative to holding. |
| Game designer | Test whether the recap makes existing decisions more interesting. Defer extra actions such as rescheduling canceled practice unless players actually need another response. |
| Behavioral psychologist | A player may confuse low turnout with failure or see unexplained benefits as arbitrary. Measure whether an explanation changes voluntary follow-up. |
| Economist | On seed 173, seat 0, the empty gym cost $1,200. At round six the two policies had identical household savings and the gym city still had $1,200 less. A household utility credit is a possible alternative with a real budget cost. |
| Urban planner | An overloaded station during an event may be temporary. Show recent traffic and vacant units together so players can weigh transit against housing. |
| Competitive strategist | A $1,200 festival offers immediate appeal. A $1,900 park persists. Compare these with saving cash, including how congestion might redirect visitors to a third town. |
| Simulation architect | On seed 11, reversing the stored household lists changed gym attendance from 16 to 19. Earlier shoppers contribute to congestion before later households choose. |
| Playtest researcher | Randomly compare the current report with a one-household explanation. Observe whether players choose to commit another order without prompting. |

## Reproduce the evidence

Use the [engine](../city-grid/engine.js) and [household simulation](../city-grid/economy.js). Run this from the repository root with Node. The retail opening above is a different scenario from the idle baseline here.

```js
const C = require('./city-grid/engine')
const step = (g, orders = []) => C.resolve(g, {turn:g.turn, tax:9, orders})
const start = (seed, seat) => step(step(C.newGame(seed, seat, true)))
const visits = (g, seat) => C.tripCount(g.towns[seat].report.trips.filter(t => t.cooling))
const gains = []
for (let seed=1; seed<=12; seed++) for (let seat=0; seat<4; seat++) {
  const g = start(seed, seat)
  const gym = step(g, [{k:8}])
  if (!visits(gym, seat)) gains.push(gym.towns[seat].happy - step(g).towns[seat].happy)
}
console.log('Empty gym satisfaction gains', gains)
const g = start(11, 0)
console.log('Original', visits(step(g, [{k:8}]), 0))
for (const t of g.towns) t.households.reverse()
console.log('Reversed', visits(step(g, [{k:8}]), 0))
```

## What to decide before building

1. **Ordering.** Try a seeded processing order based on stable household IDs. Reordering stored arrays or reloading a save should leave attendance, destinations and receipts unchanged. Keep congestion meaningful.
2. **Relief.** Decide whether a city earns any credit for making emergency space available. The panel favors relief for residents who actually attend, including across borders. A separate preparedness benefit would need a clear justification. Test the empty venue and the case where only visitors attend. Defer utility credits while testing this rule.
3. **Explanations.** Today's purchase record identifies the chosen venue. To explain a tradeoff, record the competing options and relevant factors at the moment of choice. If the evidence is missing, show only the observed result. Keep future attendance uncertain.

## Smallest human pilot

After those checks, give 12 consenting newcomers the same round-three save. Randomly assign six to the current report and six to the recap. Keep the underlying rules identical. Tell each player, “Stop whenever you like, or play through round six.” Ask afterward, “What influenced your decision?”

Count voluntary round-four orders. Record planning time, whether the player inspected the household and whether they can recall the rival. Run a larger test only if at least two more people commit an order with the recap and median planning stays under four minutes. Otherwise simplify or drop it. This is a proposed pilot. No human results have been collected.
