# Urban planning review · Can I tell what my next lot will change?

## Evidence from Fledgling 0dd36cc

- I checked the opening layout in the [engine](../../city-grid/engine.js). A $700 street between G26 and H26 plus $1,800 duplexes on H26 uses two actions and one lot. Housing reaches 60 places and movement reaches 80 trips. Services cap population at 45.
- I replayed the [retail opening](../../city-grid/review-openings.cjs) through round three on seed 173, seat zero, at 9% tax. All units housed families despite 12 spare beds. H26 transit reached 176% load. The [household model](../../city-grid/economy.js) requires a separate dwelling for each arriving household.
- From that same $26,647 treasury I tried one round-four action and left rounds five and six idle. Duplexes on I27 yielded 60 residents and 61% peak load by round six. Transit at F28 yielded 48 residents and 40% peak load. This illustrates a growth versus congestion tradeoff. The heat wave ending also changed travel demand.

**Preserve** the shared edge. A street serves both lots and can prevent a large building from spanning them. That choice gives a small grid lasting consequences.

## Ranked backlog

### UP-01 · P0 · Show how to connect the first building

The [placement preview](../../city-grid/app.js) warns about missing access but leaves players to find the connecting edge. Offer **Show connections** on the selected lot. Trace a legal route to an existing street and label each segment with cost and upkeep. Keep construction optional.

**Check** that four of five newcomers can connect H26 from G26 within four minutes on a phone, identify the one lot consumed and undo the road without losing the duplex order.

### UP-02 · P0 · Distinguish available homes from spare beds

The population card can flag a vacancy shortage. Its housing total still leaves the player to reconcile dwelling counts with the economy panel. Show vacant connected units by household size beside the bed count. Update both when projects enter or leave the plan.

**Check** that players seeing the 48-resident example can explain why a family cannot move in and identify a legal housing site without opening another report.

### UP-03 · P1 · Name the service limiting each development

The preview shows the lowest service capacity. Discovering which facility matters requires opening the planner. Beside the proposed project, name the first constraint and offer a link to the next capacity milestone.

**Check** that the H26 opening says the 46th resident needs another center. Queue one within reach and verify that education covers 60. Never promise a particular number of arrivals.

### UP-04 · P1 · Preview both lots before committing a large building

After the I27 opening, H28 was the only legal condo entrance. H29 and I28 were eligible second lots. Highlight both alternatives on the map and outline any shared edge that must stay clear. Show the one-time project cost alongside the lost building opportunity.

**Check** that H28 plus H29 costs $5,100 once and increases housing from 84 to 168. Healthcare still limits growth to 80. Undo restores both lots.

### UP-05 · P1 · Explain access beyond the boundary

[Expansion rules](../../city-grid/engine.js) require both sides of a proposed street to be owned already. A newly won parcel can spend a round disconnected. Preview existing transit coverage, the first possible street order and its separate cost before bidding.

**Check** a full neighborhood with no transit near its eastern edge. A player should predict the surcharge, win an adjacent parcel, connect it next round and recognize when upkeep starts. Losing the bid must release funds.

### UP-06 · P2 · Test whether infrastructure earns lasting influence

The [victory design](../victory.md) proposes measuring access and reliability. Empty roads can look excellent on congestion alone. Compare completed trips and sustained outside use alongside peak load. Keep free visits distinct from sales.

**Check** the two round-four choices across seats and seeds, including quiet towns. Reconsider the measure if extra empty capacity consistently outranks reliable service to actual travelers. No human comprehension claims are verified yet. Drop extra prompts if newcomers already complete the same tasks unassisted.

### UP-07 · Later · Connect neighborhoods by public transit

Once several neighborhoods share a transport network, let the player establish bus stops and routes on existing streets. Track reachable jobs, ridership, travel time, congestion, fares and the cost of service. Riders choose whether a bus saves them time or money. A later rail investment requires reserved land for track and stations, funding and construction time. Separate passenger service from freight depots.

**Check** the same commute corridor with cars only, buses, then dedicated rail. Test low and high demand. Buses should be useful without rebuilding the entire street network. Rail should justify its opportunity cost only on sufficiently busy corridors. Leave thresholds and prices open.
