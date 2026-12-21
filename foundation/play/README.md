# Play Elm Heights

Open [Play.html](../../Play.html) in a browser. Choose up to three orders, review cash and deadlines, then end the month. Plans and committed inputs are saved locally and replayed on reload. Restart replaces the local save with a new seed. There is no sign-in or shared server. The first seed is 42.

## Planning and settings

Planning opens in Grid each month. Switch views at any point. The status header tracks cash, residents, recurring balance, actions, planned spending and available funds. Build lists only changes to the map. Living Space, Roads, Businesses, Government and Services start collapsed each month. Expand any combination to compare size, benefit, construction price, monthly upkeep and build time. Housing benefit is maximum capacity. The number of residents depends on the households that actually move in. City Hall, Business and Rivals appear after the opening tutorial. On phones, use More for these actions, Reports and Town log. Use Business to find a tenant. One tenant leases the entire Vacant Business Space site. A pending lease shows the opening month. Once open, the business name replaces the vacancy label.

Use **Settings → Start test game** to experiment with a copy of the same seed. Edit starting cash, service capacity, construction prices, upkeep, footprints and housing limits. Roads have fixed widths and the starting park remains 3×3. The other towns retain default rules. **Test settings → Return to my town** restores your previous town and draft. Only one test is kept at a time. Restore defaults resets the inputs before starting a new test.

## Central Park opening

New games begin with $9,000, a 3×3 park at E5–G7 and no residents or roads. A 12×12 grid has four nearest central positions for an odd-width park. The first street may touch any side of the park. D8 is reserved for a street leading to the highway approach at D9–D12. Move park is free during month one. Drag or tap to reposition it before ending the month. The chosen location is saved and permanent from month two. Older turns replay under their original rules.

| Month | Available actions | What to try |
| --- | --- | --- |
| 1 | Two orders, homes and a street plan | Place either first. Link the park and homes with a street for the first arrivals at month end. Multiple street cells use one action. |
| 2 | Two orders across homes, streets and Vacant Business Space | Place any side alongside a connected street. The first homes and business space each take one close. |
| 3 | Three orders and wage tax controls | With connected space you can bid for the grocer. Duplexes take three closes. Services and ramps take two. |
| 4 | First checkpoint | Reach 9 residents with positive recurring income. A co-op can lease an empty storefront. This is the last possible Northgate start, requiring the optional months to finish. |
| 5–6 | Optional extension | Reach 28 residents and a surplus after any new support reserve. Local shops and individual homes offer alternatives to a highway connection. |

Water, power, sewer and waste collection need no map tiles or actions. Budget includes them in base services at $50 plus $9 per resident per month. Building upkeep is listed separately.

New games have three local applicant households of two to four people and eight outside households of one to three. Their mix and surnames follow the game seed. Each household keeps its name when moving. Older games with completed rounds keep their original roster and goals. These are separate from rival migration. The first households require connected homes. Duplex applicants need a connected site with sufficient services. They can arrive via a ramp or through local recruitment with a trading shop and connected service center. A lease opens the following month. The last start for duplexes is month four. The last start for a co-op, ramp or service center is month five. They pay taxes starting the month after arrival. A connected park provides a provisional service allowance for 12 residents. A service center adds 33 places. Rival towns keep established layouts in this training scenario. These are experimental rules for rehearsing construction and cash flow. See [playtest priorities](../../docs/architecture/playtest-priorities.md).

| Individual home | Cells | Capacity | Cost | Monthly upkeep |
| --- | --- | --- | --- | --- |
| Cottage | 1×2 | 3 | $300 | $20 |
| Two-story house | 1×3 | 4 | $425 | $30 |
| Three-story house | 2×3 | 5 | $575 | $35 |

Each individual home takes one action and one month. A connected single house can welcome one matching local household if services have room. Each occupied single home pays $90 in property taxes starting the following month. Duplex households pay no property tax. Select the same type again to add another site. Use Edit or Remove on the planned row to change one order independently.

You can also select the original three-home block (3×3), duplexes (4×3), Vacant Business Space (4×4), a service center (3×3) or a street (one cell wide). Move the mouse over the grid to preview a new footprint. Click or tap to pin it, then click another cell or drag to reposition it. Existing orders open pinned. Confirm with Plan or Update to save the site. Rotate a building with R or the Rotate button. Arrow keys move one cell. One cell sharing an edge with a connected street serves the entire block, regardless of rotation. A diagonal corner or isolated road does not count. Amber warns of idle upkeep. Red blocks placement. Use Edit site to revise an order before ending the month.

Goals & requirements checks the practice goal and Northgate challenge against the current game. The [earlier Ward benchmarks](../../docs/architecture/land.md) are shown as provisional Village targets. Satisfaction and promotions are outside this rehearsal.

Use the Grid for proposed sites, Activity for actual trips and homes, Region for rival conditions and Reports for settled results.

**Scope.** This supports repeat builds for individual homes, one project per other building type, three computer-controlled rivals, limited service capacity and simplified household and merchant choices. A seeded preference draw breaks close choices. Rival towns start with 30 residents each. A family can move only to a connected, fitting unit and sits out the next migration. Between rival towns, each town admits and sends at most one family per month. The merchant counts up to three occupied households plus a four-household guarantee bonus. Jobs in new games follow the funding rules below. One-time contracts and escrow are excluded from monthly net. The original heat-wave response is available in older games with established services. No generated narrative or online multiplayer is required.

Run `node foundation/play/build.mts` with Node 26 to recreate the offline page. The packager includes the local simulation modules, their test scenario, the shared 3D renderer and the map drawing helpers in Roads.html. Run `node --test city-grid/engine.test.js foundation/test/*.test.mts` for tests. The browser saves the seed, monthly orders, public pay and tax decisions, plus the pending draft. Its checksum supports deterministic local replay only. There is no production authentication.

**Street** opens the current street plan. Tap or drag to add cells anywhere, including separate branches. Begin on a selected cell to erase. With the grid focused, use arrows and Space to toggle cells. All selected cells take one action together at $150 per cell in new games. Review the total and confirm to update the draft. Cancel keeps the previous selection. Remove street plan drops the entire pending order.

**Town log** lists settled events by month, newest month first. Filter by residents, construction, business, services, rivals or budget when present. Household moves are individual entries. Repeated trips, purchases and shifts are summarized. Replaying a saved game rebuilds the log without duplicating entries. Restart starts a separate history.

**Residents per home** shows the named household in each finished unit. Grid and Activity show the resident count per home and a dash for vacancies. Each 3×3 home block contains a cottage, a two-storey house and a three-storey house. Each home in that block holds up to five residents. A duplex unit holds four, with eight units per development. Appearance stays fixed when households move.


## Employment and growth

**Jobs** shows projected employment during planning. After a close, expand the actual results there to see filled positions, payroll by employer, withholding and take-home pay. Each household supplies at most two workers, starting the month after arrival. The first can take full-time work. A worker chooses one position by take-home pay, discounting outside jobs by $4, $12 or $18 for travel depending on the household. This is a preference, not a cash transfer. The prototype uses a regional employer pool. It does not yet match named rival employers or model incoming commuters.

| Source | Positions and funding |
| --- | --- |
| Park and service center | One part-time position per connected facility. Set monthly pay to $50, $65 or $80. The town budgets each position even when vacant. Facility upkeep covers the first dollars and services cover any premium. Each locally filled public position reduces the service bill by $2 per current resident. A vacancy retains its budget and gives no savings. |
| Construction | Each $250 of contract value per build month supports a $100 job, capped at six jobs across active projects. Workers are paid by the contractor through the completion month. |
| Shop | Each $250 in sales funds one $150 job, capped at ten. An empty storefront creates no permanent jobs. |
| Regional | A highway connection opens up to nine full-time positions at $315 and eight part-time positions at $75 per town. Outside employers fund these wages. |

Maintenance, construction and retail accounts begin with working capital for one maximum payroll across four towns because settlement requires wages to clear before receipts. These balances never go into the player's treasury. The town collects wage tax where the worker lives. Building estimates exclude temporary construction wages. The current employment model affects wages, taxes and operating costs. Rivals use the same job and support rules. The prototype has no household-specific retirement, remote employment or age model.

Households budget up to $90 per person for shopping each month. They protect $150 in savings and outstanding property taxes. A buyer pays 8% sales tax to the destination. The planning estimate applies the previous shopping participation rate to current household budgets, starting at 75% without trading history. Prior visitor spending is estimated separately on connected routes. The actual destination is decided at settlement.

**Monthly net** in the header opens the previous close when one exists. **Budget → Monthly net** opens the current estimate. The goal strip uses the estimate while planning and the actual outcome at the checkpoint. The cash budget reserves costs before staffing savings and tax receipts. Construction shifts are temporary and their wage taxes can expire.

Two consecutive months with more than half the workforce unemployed trigger a service charge of $10 per unemployed worker the following month. At the final close, any increase over the current support charge is reserved against the surplus for scoring only. If monthly net is $152 and a new $140 commitment is due, the qualifying surplus is $12. Cash does not change from the reserve. A qualifying surplus must be strictly positive.

**Month results** compares settled population, tax income and developed cells against the previous month. Gold badges show incoming residents at their new homes. Cash change includes one-time payments, while monthly net counts recurring income and costs. Existing towns with committed months keep their old job rules. Use Settings to start a test game with the new rules without replacing the saved town.

## Regional pressure and reproducible playtests (follow-up trial)

The revised rehearsal's Region view has a **Regional pressure** report. Select any settled month and compare each rival in both directions. The report shows actual people and pre-tax purchase amounts, percentage thresholds, qualifying measures and the consecutive-close requirement. A rolling window uses up to three months, counts each opening resident once based on where they live at the end, and includes recorded purchases during that window. Missing evidence is different from a measured zero. Employment by destination is not modeled yet, so the work measure is explicitly unavailable. No ownership changes, payments or takeover bids are enabled.

Both rehearsal versions now allow a specific game seed under **Restart** (leave blank for a random seed). Under **Reports → Export playtest (JSON)**, download the current town's rules, seed, tuning, committed orders, tax/pay, draft, elapsed months, cash, debt, and results. This is a local download, not an upload or replacement for the local save. It omits any separate original town retained behind a test session. For an A/B trial, restart each page with the same seed, play the same opening, export results at each checkpoint and compare. A human should still record confusion, perceived fairness and whether different choices felt meaningful.

This follow-up changes only observations, reporting, and the optional seed control. The six-month rules, cash settlement, rival choices and goals are unchanged. Ownership integration requires authentic workplace/paid-time evidence, agreed escrow and defense terms and a longer rehearsal.
