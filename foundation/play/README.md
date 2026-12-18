# Play Elm Heights

Open [Play.html](../../Play.html) for the [local economy and home values](../../docs/architecture/economy.md#playable-economy) or [Play-original.html](../../Play-original.html) for the original benchmark. Each has a separate save. The earlier preview keeps its own save in [Play-revised.html](../../Play-revised.html). Choose up to three orders, review cash and deadlines, then end the month. Plans and committed inputs are saved locally and replayed on reload. Restart replaces the local save with a new seed. There is no sign-in or shared server. The first seed is 42.

## Industry and expansion

New towns use central-park-10. Play [the workshop trial](../../Play.html?scenario=workshop) through the local preview to jump to M7 with a grocer, 28 residents and a workshop finishing on F13–H14. The trial saves separately. Restart returns it to M7. Earlier towns keep their original rules.

* **City Hall → Buy south strip** costs $400 and one action in M5–9. Qualify with nine residents, 30 developed cells including streets and two surplus months, which can be nonconsecutive. The 12×12 starting grid gains 14 usable cells next month. The other ten cells in rows 13–14 protect the highway, its approach and both possible ramp placements. Buying land leaves travel closed until a ramp opens.
* **Build → Businesses → Vacant workshop** takes two months, a 3×2 site, $750 before inflation and $35 monthly upkeep. Start in M3–8. Place it anywhere with street access. Its entire footprint must be in rows 13–14 to earn extra positions.
* **Business** lets you pay one opening grant from the final construction month if the street is already connected. The furniture mill costs $350 and offers six $225 jobs, eight on the strip. The design studio costs $150 and offers four $320 jobs, five on the strip. Only qualified primary workers can take studio jobs. Hiring begins the next month and the lease lasts through M10.
* **Jobs**, **Activity** and **Town log** show filled shifts, trips and payroll. The firm starts with $15,000 and receives the grant. Payroll comes from that account. Product demand and insolvency for these two employers are future work.

Run `node playtests/14-commerce.mts` for the [fixed-plan comparison](../../playtests/output/14-commerce.txt). The mill on the strip won 60 of 60 games, the studio won two, and an empty workshop won none. These plans hold tax and hiring choices fixed and skip regional orders. Compare the employers within each location. The south plans also pay for land, access and streets. The studio needs further playtesting with complementary employers and training.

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
| 4 | First checkpoint | Reach 9 residents with positive recurring income. A co-op can lease an empty storefront. Continue even if the checkpoint was missed. |
| 5–7 | Develop employment | The heat wave arrives in M5. From M7 a connected trading shop can take one regional order per month in Business. Freight costs $125 even if fewer than six workers take the $225 shifts paid by Metro. |
| 8–10 | Qualify and finish | In two of these months, at least half of opening households must cover essentials without drawing savings while the same job target is met. Employ 15 residents locally or 8 outside town. Finish M10 with 28 or more residents, a surplus after the support reserve and $1,000 cash after debt. |

These provisional goals apply to new Play.html towns under central-park-9 and central-park-10. Towns started before central-park-9 keep their six-month rules. The player starts with $9,000. Each established computer town receives $6,000 extra at setup for its higher operating costs over the four additional months. Northgate challenges may start through M8. Winning a challenge still leaves the fee held and transfers no territory.

Run `node playtests/13-season.mts` for three fixed plans across 60 seeds each. Both co-op plans with either local freight or highway access won on every seed. Dropping freight from the local plan produced no wins. These plans show feasibility. The sharp difference makes alternative local employers a priority for balancing.

Water, power, sewer and waste collection need no map tiles or actions. Budget includes them in base services at $50 plus an inflation-adjusted $9 per resident per month. Building upkeep is listed separately.

New games have three local applicant households of two to four people and eight outside households of one to three. Their mix and surnames follow the game seed. Each household keeps its name when moving. Older games with completed rounds keep their original roster and goals. These are separate from rival migration. The first households require connected homes. Duplex applicants need a connected site with sufficient services. They can arrive via a ramp or through local recruitment with a trading shop and connected service center. A lease opens the following month. Start duplexes and ramps by M8 and a co-op or service center by M9. They pay taxes starting the month after arrival. A connected park provides a provisional service allowance for 12 residents. A service center adds 33 places. Rival towns keep established layouts in this training scenario. These are experimental rules for rehearsing construction and cash flow. See [playtest priorities](../../docs/architecture/playtest-priorities.md).

| Individual home | Cells | Capacity | Cost | Monthly upkeep |
| --- | --- | --- | --- | --- |
| Cottage | 1×2 | 3 | $300 | $20 |
| Two-story house | 1×3 | 4 | $425 | $30 |
| Three-story house | 2×3 | 5 | $575 | $35 |

Each individual home takes one action and one month. A connected single house can welcome one matching local household if services have room. Starting the following month, occupied cottages pay $60, two-story and block homes $90, three-story homes $120 and duplex units $30. Select the same type again to add another site. Use Edit or Remove on the planned row to change one order independently.

You can also select the original three-home block (3×3), duplexes (4×3), Vacant Business Space (4×4), a service center (3×3) or a street (one cell wide). Move the mouse over the grid to preview a new footprint. Click or tap to pin it, then click another cell or drag to reposition it. Existing orders open pinned. Confirm with Plan or Update to save the site. Rotate a building with R or the Rotate button. Arrow keys move one cell. One cell sharing an edge with a connected street serves the entire block, regardless of rotation. A diagonal corner or isolated road does not count. Amber warns of idle upkeep. Red blocks placement. Use Edit site to revise an order before ending the month.

Goals & requirements checks the practice goal and Northgate challenge against the current game. The [earlier Ward benchmarks](../../docs/architecture/land.md) are shown as provisional Village targets. Satisfaction and promotions are outside this rehearsal.

Use the Grid for proposed sites, Activity for actual trips and homes, Region for rival conditions and Reports for settled results.

**Scope.** This supports repeat builds for individual homes, one project per other building type, three computer-controlled rivals, limited service capacity and simplified household and merchant choices. Households compare homes and stay when improvements are too small. A seeded draw breaks tied grocer bids. Rival towns start with 30 residents each. A family can move only to a connected, fitting unit and sits out the next migration. Between rival towns, each town admits and sends at most one family per month. The grocer considers up to three occupied households, taxes, local employment and one proposed incentive. Jobs in new games follow the funding rules below. One-time contracts and escrow are excluded from monthly net. The original heat-wave response is available in older games with established services. No generated narrative or online multiplayer is required.

Run `node foundation/play/build.mts` with Node 26 to recreate all three offline pages. The packager includes the local simulation modules, their test scenario, the shared 3D renderer and the map drawing helpers in Roads.html. Run `node --test city-grid/engine.test.js foundation/test/*.test.mts` for tests. The browser saves the seed, monthly orders, public pay and tax decisions, plus the pending draft. Its checksum supports deterministic local replay only. There is no production authentication.

**Street** opens the current street plan. Tap or drag to add cells anywhere, including separate branches. Begin on a selected cell to erase. With the grid focused, use arrows and Space to toggle cells. All selected cells take one action together at $150 per cell in new games. Review the total and confirm to update the draft. Cancel keeps the previous selection. Remove street plan drops the entire pending order.

**Town log** lists settled events by month, newest month first. Filter by residents, construction, business, services, rivals or budget when present. Household moves are individual entries. Repeated trips, purchases and shifts are summarized. Replaying a saved game rebuilds the log without duplicating entries. Restart starts a separate history.

**Residents per home** shows the named household in each finished unit. Grid and Activity show the resident count per home and a dash for vacancies. Each 3×3 home block contains a cottage, a two-storey house and a three-storey house. Each home in that block holds up to five residents. A duplex unit holds four, with eight units per development. Appearance stays fixed when households move.


## Employment and growth

**Jobs** shows projected employment during planning. After a close, expand the actual results there to see filled positions, payroll by employer, withholding and take-home pay. Each household supplies at most two workers, starting the month after arrival. The first can take full-time work. A worker chooses one position by take-home pay, discounting outside jobs by $4, $12 or $18 for travel depending on the household. This is a preference, not a cash transfer. The prototype uses a regional employer pool. It does not yet match named rival employers or model incoming commuters.

| Source | Positions and funding |
| --- | --- |
| Local providers | With a service center, prior receipts can fund up to ten $100 shifts to meet household demand. |
| Shipment crew | After winning a supply guarantee, choose Business → Hire a shipment crew to direct up to $900 of each delivery toward six $150 jobs. |
| Park and service center | One part-time position per connected facility. Set monthly pay to $50, $65 or $80. The town budgets each position even when vacant. Facility upkeep covers the first dollars and services cover any premium. Each locally filled public position reduces the service bill by $2 per current resident. A vacancy retains its budget and gives no savings. |
| Construction | Each $250 of contract value per build month supports a $100 job, capped at six jobs across active projects. Workers are paid by the contractor through the completion month. |
| Shop | Each $250 in sales funds one $150 job, capped at ten. An empty storefront creates no permanent jobs. |
| Regional | A highway connection opens up to nine full-time positions at $315 and eight part-time positions at $75 per town. Outside employers fund these wages. |

Maintenance, construction and retail accounts begin with working capital for one maximum payroll across four towns because settlement requires wages to clear before receipts. These balances never go into the player's treasury. The town collects wage tax where the worker lives. Building estimates exclude temporary construction wages. The current employment model affects wages, taxes and operating costs. Rivals use the same job and support rules. The prototype has no household-specific retirement, remote employment or age model.

See **Budget → Economy** for the [$410 reference budget](../../docs/architecture/economy.md#reference-household-and-purchasing-power), actual median pay, housing affordability and household savings. Groceries and other essential spending scale with size and inflation. Prior earnings constrain leisure purchases. Households protect $150 in savings plus remaining housing and property tax payments. A buyer pays 8% sales tax to the destination. The planning estimate applies the previous shopping participation rate to current household budgets, starting at 75% without trading history. Prior visitor spending is estimated separately on connected routes. The actual destination is decided at settlement.

**Monthly net** in the header opens the previous close when one exists. **Budget → Monthly net** opens the current estimate. The goal strip uses the estimate while planning and the actual outcome at the checkpoint. The cash budget reserves costs before staffing savings and tax receipts. Construction shifts are temporary and their wage taxes can expire.

Two consecutive months with more than half the workforce unemployed trigger a payment of $25 per unemployed worker to eligible households the following month. At both scoring checkpoints, any increase over the current support charge is reserved against the surplus for scoring only. If monthly net is $152 and a new $140 commitment is due, the qualifying surplus is $12. Cash does not change from the reserve. A qualifying surplus must be strictly positive.

**Month results** compares settled population, tax income and developed cells against the previous month. Gold badges show incoming residents at their new homes. Cash change includes one-time payments, while monthly net counts recurring income and costs. Existing towns with committed months keep their old job rules. Use Settings to start a test game with the new rules without replacing the saved town.
