# Play Elm Heights

Open [Play.html](../../Play.html) for the [local economy and home values](../../docs/architecture/economy.md#playable-economy) or [Play-original.html](../../Play-original.html) for the original benchmark. Each has a separate save. The earlier preview keeps its own save in [Play-revised.html](../../Play-revised.html). Choose up to three orders, review cash and deadlines, then end the month. Plans and committed inputs are saved locally and replayed on reload. Restart replaces the local save with a new seed. There is no sign-in or shared server. The first seed is 42.

## Regional events and rivals

New towns use central-park-11 and play for 16 months. [Start at the factory closure](../../Play.html?scenario=events) to test M7 with a workshop completing this month. This trial saves separately. Restart replays the same opening. A regular restart in Play.html draws another seed. Older saves with plans or completed months retain their rules.

In M7, M10, M13 and M15 a two-month event begins. The seed determines the order. Select the alert in the first month to spend one action, switch choices or remove your response. Passing costs nothing. Each response is paid once. Eligibility uses opening infrastructure. Rivals decide independently from their existing assets, employment and available funds. The settlement report and Town log reveal their decisions. Rivals shows their most recent responses and tax rates.

| Event | Decision | Risk |
|---|---|---|
| Factory closure | Bid for temporary local work or retrain current residents for skilled work | Losing bidders pay the full fee. Training follows residents when they move and requires available jobs to pay off. |
| Festival crowds | Run shuttles or host a night market | Visitors need a route. Music can attract some households and drive others away. |
| Freight disruption | Reserve capacity or share deliveries | Delays reduce inventory and shifts. Sharing costs less but makes the store less attractive. |
| Regional hiring rush | Help commuters find work or support local contracts | Higher outside pay competes with local employers. |

Run `node playtests/15-events.mts` for the [192 fixed-plan games](../../playtests/output/15-events.txt). Across 32 seeds, the mill won 25 times passing and 32 using the scripted responses. The studio won 2 and 8. Regional towns won 28 and 25. These plans demonstrate tradeoffs and a persistent advantage for the mill. They do not estimate human win rates.

## Industry and expansion

For the older ten-month rules, play [the workshop trial](../../Play.html?scenario=workshop) through the local preview to jump to M7 with a grocer, 28 residents and a workshop finishing on F13–H14. The trial saves separately. Restart returns it to M7. Earlier towns keep their original rules.

* **City Hall → Buy south strip** costs $400 and one action in M5–15 (M5–9 in the workshop trial). Qualify with nine residents, 30 developed cells including streets and two surplus months, which can be nonconsecutive. The 12×12 starting grid gains 14 usable cells next month. The other ten cells in rows 13–14 protect the highway, its approach and both possible ramp placements. Buying land leaves travel closed until a ramp opens.
* **Build → Businesses → Vacant workshop** takes two months, a 3×2 site, $750 before inflation and $35 monthly upkeep. Start in M3–14 (M3–8 in the workshop trial). Place it anywhere with street access. Its entire footprint must be in rows 13–14 to earn extra positions.
* **Business** lets you pay one opening grant from the final construction month if the street is already connected. The furniture mill costs $350 and offers six $225 jobs, eight on the strip. The design studio costs $150 and offers four $320 jobs, five on the strip. Only qualified primary workers can take studio jobs. Hiring begins the next month and the lease lasts through the final month.
* **Jobs**, **Activity** and **Town log** show filled shifts, trips and payroll. The firm starts with $24,000 ($15,000 in the workshop trial) and receives the grant. Payroll comes from that account. Product demand and insolvency for these two employers are future work.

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
| 8–13 | Manage growth | Choose regional responses, develop the south strip or recruit a workshop tenant. |
| 14–16 | Qualify and finish | In two of these months, at least half of opening households must cover essentials without drawing savings while the same job target is met. Employ 15 residents locally or have five choose higher-paid outside work and shop here. Each commuter must have a job available in town that they qualify for. The outside job must beat it after wage tax and travel. A paid local shop purchase by that worker’s household in the same month counts. Household members share a budget. Games with a month already submitted under the previous rules retain the eight-commuter goal. Finish M16 with 28 or more residents, a surplus after the support reserve and $1,000 cash after debt. |

The ten-month games use M8–10 for scoring. In the 16-month trial the player starts with $9,000, households have $3,000 each and established rivals have $25,000 each. These experimental opening reserves cover the longer period of fixed obligations. Northgate challenges may start through M14. Winning a challenge still leaves the fee held and transfers no territory.

Run `node playtests/13-season.mts` for three fixed plans across 60 seeds each. Both co-op plans with either local freight or highway access won on every seed. Dropping freight from the local plan produced no wins. These plans show feasibility. The sharp difference makes alternative local employers a priority for balancing.

Water, power, sewer and waste collection need no map tiles or actions. Budget includes them in base services at $50 plus an inflation-adjusted $9 per resident per month. Building upkeep is listed separately.

New games have three local applicant households of two to four people and eight outside households of one to three. Their size mix follows the game seed. Reports use resident counts and home locations. Older games with completed rounds keep their original roster and goals. These are separate from rival migration. The first households require connected homes. Duplex applicants need a connected site with sufficient services. They can arrive via a ramp or through local recruitment with a trading shop and connected service center. A lease opens the following month. Start duplexes and ramps by M14 and a co-op or service center by M15. They pay taxes starting the month after arrival. A connected park provides a provisional service allowance for 12 residents. A service center adds 33 places. Rival towns keep established layouts in this training scenario. These are experimental rules for rehearsing construction and cash flow. See [playtest priorities](../../docs/architecture/playtest-priorities.md).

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

**Roads → Street project** in 16-month towns opens a single route editor. Select the starting cell from the list. Gold marks the start and numbers show opening months. The crew spreads to adjacent cells first, then continues with the next separate section in grid order. Each edge-connected section costs $100 to start plus $75 per cell at opening prices. Paving follows inflation. The entire footprint is reserved, but only finished cells carry traffic. Each project uses one action, and the next street project becomes available after completion.

| Cells | Months |
| --- | --- |
| 1–5 | 1 |
| 6–12 | 2 |
| 13–20 | 3 |
| 21 or more | 4 |

Pay upfront or split the total over construction with a 5% fee. Future payments are automatic before tax receipts. They can trigger borrowing or a shortfall. During each phase, adjacent homes are less attractive to residents and nearby stores can lose shoppers. Exposure counts use current occupancy. Month-end reports show affected households, diverted customers and potential sales tax forgone. Older street orders keep their original timing and price.

**Street** in earlier games opens the current street plan. Tap or drag to add cells anywhere, including separate branches. Begin on a selected cell to erase. With the grid focused, use arrows and Space to toggle cells. All selected cells take one action together at the original per-cell rate. Review the total and confirm to update the draft. Cancel keeps the previous selection. Remove street plan drops the entire pending order.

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

### Park fundraisers

From month 3 in the events game, a street-connected park can host one fundraiser per calendar year. The picnic and benefit concert share the same slot. Only submitted events count, including a loss in heavy rain. Months 1–12 and 13–16 are separate years. City Hall shows the result and next eligible month.

Admission is free. Metro pays per guest, with a matching bonus for a trading shop at 16 or more guests. The booking cost and sponsor payment are one-time cash flows. The preview shows examples before extra shopping taxes. Attendance depends on reachable households, preferences, weather, press coverage and local disruptions.

### Highway payments

In the 16-month game, access roads and either ramp can be paid upfront or in two payments with a 5% fee. The second payment is due before next month's receipts and costs no action. The quote locks at booking. Construction jobs use the upfront value. The access road takes one month and the ramp takes two, regardless of payment choice. Only an open ramp enables regional travel.

### Housing loans

In Living Space, place a home, three-home block or four duplexes and choose cash or builder financing. Pay 10% down rounded up to cents. Borrow the rest for 3, 4, 6 or 9 months, subject to the Month 16 deadline. The fixed fee is 1% of the original principal per month. Payments begin next month even during construction or vacancy. Each financed site carries its own schedule and consumes only its normal build action. The builder extends credit directly, so borrowing cannot fund unrelated orders.

Budget shows combined monthly payments and the balance remaining after the current payment. Repayments affect cash, separately from operating net. Construction hiring uses the full construction price. Canceling a draft creates no loan.

### Match goals

The desktop Goals panel and the narrow-screen All goals button show the full 16-month match from the first turn. The Month 4 practice result stays fixed once scored. Job qualification requires the same path in at least two of the final three months. Optional expansion, the Northgate challenge and higher standings are separate from the base win requirements.

### Town views and competition

Town is for building. Expand compares the two directions of moves and spending for each rival. Money separates bills, projects, loans, bank borrowing and cash changes. Business shows the storefront and workshop with actions for each site. People shows housing, household budgets, surveys and an estimate of quality of life. Red headings include text alerts. Goals → Info opens the full rules.

[How the views support expansion](../../docs/architecture/expansion-and-residents.md) covers all 15 living conditions and the remaining gaps. Age groups are modeled for display and stay consistent when a household moves. They do not decide hiring, voting or relocation.

### Business offers and cash shortages

Select a vacant property on the grid or open Business. After the grocer bid a connected storefront can take a $900 co-op lease, let the co-op cover setup and keep half of the 8% sales tax, or sign a parcel depot once the town has 16 residents. The depot pays for setup and provides one $300 position per four residents, up to eight. It occupies the full property and has no retail sales. At a workshop the mill can cover setup if you wait two extra months for hiring. Leases last to the end of the match.

From Month 3, Money offers recovery when cash is below $1,500, bank debt remains or cash is less than last month’s operating costs plus $500. A cleanup contract provides up to three $200 jobs and pays the town $40 per filled job after bills. You may also take one cash offer per game before bills. Choose park sponsorship, a black market through Month 14, or Millbrook investment in Months 5–13 when it has at least $5,000. Millbrook pays $950 for 25% of wage tax and one extra measure toward control for four months including signing. The investment adds a warning point. Bids require two actual dependency measures.

### Separate recovery trial

[Replay Month 7](../../Play.html?scenario=recovery) uses its own save. From Months 7–14, use one action once to sell park naming rights for $600 or allow a black market for $1,000. Either payment arrives before bills. A black market reduces the displayed quality of life by 15 points for three months, discourages local shopping and makes the town less appealing when households compare places to live. A one-in-three inspection at the third close adds a $450 fine to bank debt if caught. The roll depends on the game seed and month, so reloading the same choice does not reroll it. The trial keeps its original two offers and timing.

### Growth and redevelopment

In the 16-month game, open Build to see future options and their dates. The main storefront and workshop still have one lease each. Smaller businesses and service branches can repeat, including within the same plan.

| Unlock | Project | Size | Base cost | Upkeep | Build time |
| --- | --- | --- | ---: | ---: | --- |
| Month 4 | Bakery | 2×2 | $425 | $25 | 2 months |
| Month 4 | Deli | 2×2 | $450 | $25 | 2 months |
| Month 4 | Service branch | 2×2 | $450 | $45 | 2 months |
| Month 6 | Apartments | 2×3 | $1,450 | $115 | 3 months |

- Small shops include a merchant who trades with street access and eight residents. Each household buys at most one basket. Different stores improve the town’s appeal more than duplicates. A nearby or upgraded store is more likely to win the purchase. Sales and visitor receipts are tracked per site. Retail capital, stock costs and hiring are pooled across town. The main storefront’s sales tax concession applies only to its own purchases.
- A service branch adds 16 places and can expand to 32. The main center can still expand by 33. Apartment buildings house four households of up to three people each. Up to two new applicant households join apartments town-wide each month with an open shop or a ramp, connected housing and available services. Existing residents can also move in. The applicant pool remains finite.
- Build → Upgrade or demolish becomes available in Month 3. An upgrade takes effect the next month. Eligible stores and workshops gain room for two more jobs. Hiring still requires demand or eligible workers. Demolition charges $100 per property, uses one action each, releases land next month and leaves existing loans intact. Occupied homes need connected replacement units large enough for every household. Families retain their current housing payment. Branch closures cannot remove needed service capacity. Streets, the park, the main service center and signed main leases are protected.
- Expand compares spending by rival. See the [growth review](../../playtests/growth-review.md) for paired tests before the takeover rules were enabled.

### Compete for control

Choose **Expand** to recruit, track rival shares, bid or manage a borough. The [Fairview bid](../../Play.html?scenario=takeover) and [Millbrook defense](../../Play.html?scenario=defense) start at Month 9 with separate saves. See the [playable rules](../../docs/architecture/takeover.md).

**Build → Roads → Regular road** draws the local street network. A planned road can be edited to include more cells. While construction continues the full catalog shows when the next road can start. Business also links to the drawing tool. Highway access roads and ramps still have their own requirements.
