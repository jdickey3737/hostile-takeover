# Economist review · Can players follow the money?

## Evidence from Fledgling build 0dd36cc

- I replayed seed 173, seat 0, at 9% tax with no orders. In round one the Mitchell household spent $192 on regional groceries. In round two the identical basket went to Eastgate. Both rounds saw savings rise $233. The [household model](../../city-grid/economy.js) treats travel to shops as a preference and charges commuting separately.
- [City settlement](../../city-grid/engine.js) paid Eastgate $506 in round-two sales tax on $1,632 of local purchases plus $4,704 of visitor purchases. The Mitchell basket was part of that total. Elm Heights collected $74 in wage tax from the household's $825 income, within $678 townwide.
- In matched runs with only the round-three gym decision changed, Elm Heights paid $1,200 for zero attendees. Its satisfaction still rose from 70 to 75 versus the control. Both ended round six at 76 satisfaction. The $1,200 cash gap remained.
- The [budget screen](../../city-grid/app.js) explains wages and shows existing upkeep. The tax setting also changes business taxes and directly modifies satisfaction. Human understanding remains untested.

**Preserve** the separation between where a family lives and where it spends. A rival can earn a customer's business while the family stays home.

### EC-01 · P0 · Let players trace one receipt across towns

The household ledger and the spending summary require players to infer where money goes. Link each purchase to a short receipt showing its category, destination and tax recipient. Explain why a regional supplier was eligible or a local market lacked a tenant. Show recorded reasons only.

**Check** four of five newcomers can locate the Mitchell basket on a phone and identify both taxing towns unaided. Verify that 8% rounds down once on Eastgate’s total. Never credit the entire basket to city cash.

### EC-02 · P0 · Show the downside before accepting a guarantee

The offer explains unit prices but leaves first-time players to calculate exposure. Show the upfront cost, delivery window, worst loss and full delivery proceeds together. Keep tenant decisions uncertain.

**Check** a round-one $600 guarantee shows a $2,250 maximum loss across 30 missed units and $4,200 net proceeds for perfect fulfillment. A late agreement uses only remaining rounds. Ask players to explain the risk before signing.

### EC-03 · P1 · Separate recurring operations from windfalls

A grant can conceal a structural deficit. Show recurring taxes less upkeep, temporary contracts, construction, aid and promotion grants as separate subtotals. Offer a reversible rate preview showing the current wage base and business output assumptions.

**Check** removing a $2,000 promotion grant from a replay changes closing funds by $2,000 and leaves operating income unchanged. Restoring the original rate restores the preview.

### EC-04 · P1 · Tie heat relief to actual attendance

The empty gym earned the same direct heat protection as a busy one. Test household relief based on actual attendance, including residents visiting another town. Show where households cooled off and who paid.

**Check** an empty gym incurs the full cost and grants no attendance benefit. A free visit creates no sales tax. Compare with the existing rule across identical seeds. Keep a separate reassurance effect only if players can explain it.

### EC-05 · P1 · Make sustainable domestic prosperity viable

The current score loses a third of its possible points without sufficient contracts. Test the [planned victory profiles](../victory.md) using recurring solvency and employment alongside influence. Give a low-tax town room to compete while exposing reserve depletion.

**Check** demonstrate a qualifying domestic strategy and a qualifying exporter over three consecutive closes. Replay the idle opening across seats and record deficits before aid. Revisit if every winner still exports.

### EC-06 · P2 · Give retailers a reason to stay

The [prototype](../../city-grid/README.md) has no business profit accounts. Pilot one retailer tracking receipts, payroll and external supply costs. A profitable store gains continuity, making poaching harder.

**Check** reconcile receipts exactly once and trace payroll into worker income. Compare rival entry after a downturn. Drop this extra accounting if a simpler demand rule produces equally understandable relocation decisions and comparable competition.
