# Game player review · Can I win my customers back?

I approached Fledgling as a competitive newcomer. These are simulated matches on build `0dd36cc`. No human playtest has verified the friction or the proposed checks.

## Replay and observations

I used seed 381, seat 0, 9% tax and no delegation. Round one placed transit at F28 and a park at F29. Round two added duplexes at E29 and a service center at E28. Round three funded water and a school at E27. Round four added apartments at G29 and transit at H26. Round five built a clinic at I26. Round six deliberately tested a disconnected park at H29. I left all remaining actions idle through round 20 to isolate lasting effects.

- I signed Metro Retail in round one, repeated the run signing in round five, then omitted the deal. All three reached Metropolis with 82 residents in round six. The [engine](../../city-grid/engine.js) awarded 94.9, 61.2 and 61.2 points respectively. Final scores were 94.7, 61.3 and 61.3. The early deal felt automatic on replay.
- In the early run Mara announced her move to West End in round five while Elm Heights still took $9,312 in visitor purchases. Round six brought zero. The [settlement order](../../city-grid/engine.js) lets existing tenants operate before departures.
- Round one showed 31 residents against a limit of 36 with every connected unit occupied. The [planner](../../city-grid/app.js) flags a missing home, but its headline measures spaces for people. The [household rules](../../city-grid/economy.js) require an entire vacancy.

**Preserve** the Mitchell family spending $192 at West End’s market in round six. That receipt gave me a specific rival and a reason to investigate.

## Ranked changes

### GP-01 · P0 · Show what a buyer guarantee puts at risk

The buyer screen gives unit prices. Review emphasizes immediate spending. Put the full commitment beside the final confirmation. For the late guarantee, show $400 now plus up to $550 per round for rounds six through eight. **Check** that four of five first-time players can explain the $2,050 maximum loss, identify who must deliver and undo the order unaided. Keep the operator’s decision uncertain.

### GP-02 · P0 · Show the next household that can fit

Five spare places suggested I could wait. Show vacant connected units and the largest household that can move in today alongside the population ceiling. Recalculate with pending construction. **Check** that an uncoached player can explain the round-one stall and queue connected housing without adding redundant services.

### GP-03 · P1 · Separate today’s receipts from tomorrow’s operator

The departure and record sales appeared together. Give the market a two-line handover showing who traded this round and where they open next. **Check** that players reading round five can identify which city can sell groceries next round without predicting sales.

### GP-04 · P1 · Help players rescue stranded projects

H29 generated repeated warnings after commitment. Make its report entry open the lot and highlight reachable street extensions and station sites. Retain construction costs. **Check** that a player can restore access from the report without memorizing the address and can compare action costs before spending.

### GP-05 · P1 · Reward a comeback after losing the retailer

My perfect delivery record survived fourteen idle rounds after round six. Test the [proposed victory profiles](../victory.md) using recent visitor share and resident retention. Short windows risk erasing earlier work. **Check** that a city without contracts can qualify through sustained results and an abandoned trade lead cannot secure victory alone.

### GP-06 · P2 · Test whether a familiar rival earns another round

The same purchase repeated long after its novelty faded. Offer an optional follow-up when a household changes destination. During the [two-hour rehearsal](../two-hour-match.md), compare voluntary continuation after six rounds with and without follow-ups. Drop them if players ignore them or spend more planning time reading without changing decisions. Repeat across seats and seeds before treating this opening as dominant.
