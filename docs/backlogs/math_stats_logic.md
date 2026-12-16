# Math, statistics and logic • Can a player explain the numbers?

## Observations

I replayed Fledgling build `0dd36cc` in Node at 9% tax, seeds 1–12 across all four seats. Each policy below had 48 runs and no rejected plans. These are scripted opponents. Player comprehension remains untested.

- **Homes.** Holding every turn filled all nine units by the first close in 48/48 games. Every town I controlled still had fewer than 36 residents. The [household allocator](../../city-grid/economy.js#L145) needs a whole dwelling. The [capacity card](../../city-grid/app.js#L175) warns about vacancies but still labels the theoretical ceiling as the population limit.
- **Services.** Holding earned 100% service credit at all 960 player closes. [Migration](../../city-grid/economy.js#L121) caps demand before it can exceed infrastructure. [Settlement](../../city-grid/engine.js#L577) can reduce supply when cash hits zero.
- **Delivery.** In a second policy, I built transit one square northeast of town hall and signed Metro Retail in round one, then held through round three. All 48 earned zero delivery points at 10/10 and 100 at 20/20. The [score formula](../../city-grid/engine.js#L459) creates a 33⅓-point jump in the total from this component alone.
- **Victory.** Without qualifying deliveries the mathematical ceiling is 66⅔. Winners in the hold matches scored 95.13–97.27. The [planned profiles](../victory.md) allow domestic prosperity. Those rules are still proposals for the [two-hour match](../two-hour-match.md).

**Preserve** the distinction between a guaranteed commitment and uncertain demand. The [buyer offer](../../city-grid/app.js#L153) already discloses unit fees and the risk of having no operator.

## Ranked backlog

### MS-01 · P0 · Explain why a perfect delivery earns zero points

A zero can mean failure, no agreement or a perfect first shipment. Show delivered and due units, fulfillment percentage and eligibility separately in Trade, the journal and Score. In round two the player should see “10 of 10 delivered · 100% fulfilled · 10 more due to unlock scoring.”

Check the transit opening above. Ask five first-time players why the score is zero and when it can change. Require four correct answers without opening the guide. If they already succeed, downgrade this to P1.

### MS-02 · P0 · Show the opening housing constraint in household units

A player chasing Ward can mistake empty bedrooms for capacity to attract the next family. Show vacant units, largest household that can fit and spare resident places side by side. Link a zero-vacancy warning to connected housing options.

Check a 32-person town with nine occupied homes. The panel must report four spare places and zero available homes. Queue connected duplexes and verify eight new units appear as planned capacity without promising arrivals.

### MS-03 · P1 · Show total contract exposure before confirmation

A round 19 buyer offers one shipment. A first-time exporter cannot reach 20 due on that agreement alone. Show remaining shipments, maximum contractual loss and eligibility assuming current commitments.

Check a $600 guarantee with ten units left. Show $1,150 at risk and ten units short. Offer cancellation before locking orders. Keep the agreement available for economic reasons.

### MS-04 · P1 · Separate service headroom from service performance

A stagnant neighborhood can appear exceptional at serving residents. Keep the coverage floor. Show the tightest service, spare capacity and households turned away solely by insufficient service. Avoid penalizing intentional small-city play.

Check two towns at 100% coverage with 45 and 55 service places for 45 residents. Their margins must show zero and ten. Count a refusal only when a suitable affordable home and transport exist.

### MS-05 · P1 · Resolve competing moves fairly

The [move loop](../../city-grid/economy.js#L131) reserves vacancies in town order. Collect simultaneous bids for each home and compare household gains, using a seeded tie break. This adds complexity but removes priority by array position.

Give two families the same last vacancy. Reverse evaluation order. Require the same winner, one moving charge and no duplicated residents.

### MS-06 · P1 · Prove a domestic path can win

Before switching scoring, replay identical decisions under both formulas. Track eligibility, streaks and wins by seat. Require a solvent domestic city to qualify for three consecutive closes and win against active rivals on multiple unseen seeds. Also test a trading winner, a tie and no qualifiers. Publish how each outcome resolves before the match starts.
