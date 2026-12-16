# Behavioral psychology · Confidence after a setback

## Evidence from Fledgling build 0dd36cc

- The [buyer offer and final review](../../city-grid/app.js#L153) give different levels of detail. The offer explains per-unit penalties. The final review shows cash after commitments and a general reminder about outstanding agreements.
- [Household shopping](../../city-grid/economy.js#L79) weighs amenities, travel, congestion and a seeded preference. The saved purchase identifies a destination and category. The category alone cannot explain why a rival won.
- [Expansion readiness](../../city-grid/engine.js#L616) checks cash before a promotion grant. The [growth screen](../../city-grid/app.js#L58) explains that ordering but displays the current balance. A player can see enough money alongside a reset streak.
- [Final standings](../../city-grid/app.js#L298) rank three measures over 20 rounds. The [two-hour design](../two-hour-match.md) proposes 24 rounds with three consecutive qualifying closes on one path.

Preserve the ability to undo planned orders and the freedom to leave actions unused. A deliberate pause should feel like a legitimate choice. The following risks are hypotheses from code review. No human responses were measured.

### BP-01 · P0 · Let players explain their first financial risk

A newcomer may read the guaranteed order as guaranteed income. Carry the exposure into final review. For a first-round retail agreement, show “Pay $600 now. Deliver 10 units each round in rounds 2–4. Missing all deliveries costs another $1,650.” Identify whether a tenant has committed. Keep demand uncertain.

**Check** — Give five newcomers the offer on a phone. Before resolving, at least four can identify what is guaranteed, name the worst loss and remove the agreement without help.

### BP-02 · P0 · Explain one surprising citizen choice honestly

Seeing a rival draw a household away can invite curiosity or feel arbitrary. Record the strongest observable difference between the chosen destination and the local alternative. Offer one optional comparison after settlement. If no local shop operated, say so. If personal preference tipped a close call, acknowledge that uncertainty. Avoid claiming a new park guarantees a return visit.

**Check** — Replay a missing-tenant case and a close contest. Four of five newcomers should distinguish the two unaided and name one plausible response. If explanations improve recall but nobody changes a plan, investigate whether the available responses are worth their cost.

### BP-03 · P1 · Show what broke the expansion streak

A grant can hide a reserve shortfall. Save the checked balance, required amount and failed condition alongside the closing balance. For example, “You had $3,750 at the check. The $2,000 grant arrived afterward. Keep $4,000 through both upcoming checks.”

**Check** — Given this case and a separate service shortfall, a player can explain each reset and identify the earliest fee-free round without consulting the guide.

### BP-04 · P1 · Give a struggling player a recovery decision

A treasury at zero can reduce [service supply](../../city-grid/engine.js#L577). Adding a building could worsen the deficit. After aid, show recurring costs separately from construction and grants. Let players compare deferring construction with a tax adjustment, including the affordability downside.

**Check** — Start a midgame rehearsal after emergency aid. Without coaching, players should locate both alternatives and distinguish a possible improvement from a promised surplus. Verify the report against the next ledger.

### BP-05 · P1 · Make a late strategic pivot credible

Under the [proposed victory rules](../victory.md), a player may mistake three successful rounds across different paths for qualification. Show each streak separately and flag the last possible start before planning round 22. Avoid suggesting impossible comebacks.

**Check** — With no previous qualification, show rounds 21, 22 and 23. Players should recognize when switching remains viable and when only an existing streak can finish.

### BP-06 · P2 · End with a decision worth revisiting

A final ranking alone gives limited guidance for a rematch. Offer one optional turning point from the match record alongside the standings. Show the choice, competing offer and observed result. Leave hypothetical outcomes open.

**Check** — Compare standings alone with the optional recap. Ask what players would try differently. Keep the recap if more players name a specific alternative without feeling obliged to start another match. A clear exit matters as much as replay.
