# Economic conditions, public finance and quality of life

[Architecture home](README.md) · [City Hall](player.md) · [Round order](simulation.md)

**Goal.** Residents have independent reasons to spend, work, save or move. A city needs reliable recurring revenue to sustain services. A city that attracts spending from elsewhere can raise both municipal receipts and local earnings, with different timing and beneficiaries.

## Playable economy

New towns in [Play.html](../../Play.html) use `central-park-8` and inherit [household choices](household-choices.md). Earlier games replay their recorded rules. Open **Budget → Economy** for settled months. **Settings → Start test game** creates an independent trial with adjustable annual inflation and regional unemployment.

- Opening prices compound monthly from 100. New project quotes, per-person services, retail inputs, rents and the household basket respond to prices. Accepted construction bids and existing household agreements stay fixed. The trial keeps wages nominal. A regional job search has a 40% monthly chance of an offer. Returning commuters face separation risk derived from the regional rate. Local unemployment follows actual hiring.
- Each storefront has $1,500 of its own opening capital. Supplies start at 30% of sales and monthly rent at $75. Both costs follow inflation. Opening funds after those costs cap payroll. The seller receives any rebate and contract payments separately from operating profit. This short trial has no bankruptcy or business replacement process.
- Home estimates are per dwelling. Base values in game dollars are $1,800 for a duplex unit, $2,700 for a cottage, $3,300 for a block home, $4,100 for a two-story home and $5,600 for a three-story home. Occupancy before moves, inflation and street access to parks, services and active shops affect quotes. A new household pays 1% of the quoted value monthly starting next month, locked until it moves. The payment goes to a separate housing account. Fixed property taxes still go to the town. No purchase, mortgage, equity or resale is simulated.
- Regional movers must cover remaining payments and property tax while retaining $150. Founding applicants still start with $1,500 each. The Economy view tracks opening households through the close, including movers. Visitors contribute sales where they shop. Incoming households appear in the following budget period.

### Housing pressure and retention

Click **Residents** in the header to review households under pressure and recent moves. Two consecutive months of falling savings or one month of unmet essential costs trigger pressure. A month that covers essentials without drawing on savings clears it. Households under pressure prioritize work and affordability, cut leisure purchases and favor nearby shops.

A household can move locally into a cheaper connected vacancy that fits everyone. A local move changes neither the population nor the takeover count. Eligible recruits can consider the released block homes when the duplex fills. **City Hall → Property tax relief** takes one action and halves the current property tax for households under pressure at the opening. The forecast includes the lost revenue. Full rates resume next month.

[Comparison across 480 games](../../playtests/output/12-affordability.txt) · [Paired tests of local hiring and tax relief](../../playtests/output/12-retention.txt). The paired tests hold the first five months fixed within each seed. With an office contract, $80 public pay and 6% wage tax, hiring the shipment crew met the municipal goal and let at least half the households cover costs in 52 of 60 trials. Adding relief raised that to 60. Changing final pay to $50 and final tax to 12% reduced it to 3. Household coverage is a diagnostic and the rehearsal still scores municipal results separately.

### Reference household and purchasing power

A three-person household has a **$410 monthly take-home benchmark** in game dollars. The first occupied block at the normal park distance costs $33 per unit plus $90 property tax. That $123 total is 30% of the benchmark. Change the reference amount in Settings for a new trial. It determines spending targets across all four towns. It never credits residents or updates itself to match local pay.

| Reference item | Share | Game dollars |
| --- | ---: | ---: |
| Housing and property tax | 30% | $123.00 |
| Groceries | 12% | $49.20 |
| Transport | 10% | $41.00 |
| Utilities | 5% | $20.50 |
| Health | 8% | $32.80 |
| Leisure | 15% | $61.50 |
| Savings | 15% | $61.50 |
| Other needs | 5% | $20.50 |

- The four nonfood needs share a provider account per town. They scale with household size and inflation. Grocery spending goes to a chosen shop or a basic supplier if the household cannot complete a purchase. A fallback provision generates no shop revenue. Leisure depends on the prior month's take-home pay after housing, necessities and the savings target. Actual spending cannot use funds reserved for housing through the end of this trial or the $150 cushion.
- Once the service center connects, providers can hire up to ten workers for $100 each, one per $150 of projected essential demand, capped by their opening funds. Primary workers get a chance before second workers. When unemployment exceeds half the workforce for two consecutive months, the following budget pays the prior eligible households $25 per missing job. Support affects savings and stays separate from wages.
- After securing the grocer with a supply guarantee, choose **Business → Hire a shipment crew** for any delivery. The order takes one action. The buyer splits its $900 payment between up to six local shifts at $150 gross and the treasury. The treasury gets wage withholding and any unallocated proceeds. The crew expires at each close.
- Budget → Economy compares actual monthly median pay, including zero wages, with the benchmark. Housing affordability counts households spending at most 30% of actual take-home wages on housing including property tax. Covering costs means meeting essential needs without a decline in savings. These measures are diagnostic. They do not change the existing practice goals.

Earlier version 7 baseline. [Replay the 480-game comparison](../../playtests/11-household-budgets.mts) · [Recorded results](../../playtests/output/11-household-budgets.txt). The eight scripted plans use seeds 1–20 at each of three wage taxes. The co-op plan met the municipal goal in 53 of 60 games. Only the regional plan covered costs for at least half the households in any of these runs. None of these fixed plans orders a shipment crew. Human play and longer-run affordability remain untested.

## Common regional conditions

These are **proposed gameplay defaults**, not observed current statistics or inflation and employment targets for every city. Publish them in City Hall before the first order. Store them in the match's versioned scenario. All competitors use the same regional values at each opening.

| Parameter | Initial playtest value | Interpretation |
|---|---:|---|
| Annual inflation | 2.0% | Baseline annual change in the general price level |
| Regional unemployment | 5.0% | Share of the regional labor force seeking work without a job |
| Budget periods per year | 12 | One round settles one monthly household budget. Development and construction have an explicitly accelerated clock |
| Price index | 100 at the opening | One common base for comparing nominal and real amounts |
| Employment search rate | 40% per round | Trial chance of a suitable unemployed regional worker finding outside work under normal conditions |

### Inflation

With annual rate *i*, multiply the prior index by *(1 + i)^(1/12)* at each monthly close. At 2%, that is about 0.1652% per round. The index reaches 102 after 12 closes and 104.04 after 24. A base $2,500 project quoted after 12 closes costs $2,550 before local modifiers. Calculate from the base price and full-precision index. Round once at the transaction boundary. Keep the accepted quote fixed during its validity window.

- Index new construction bids, materials, replacement parts, groceries and utility inputs. Use commodity-specific temporary multipliers for shocks. A one-period energy shock must expire unless the event explicitly changes the long-run rate.
- Keep existing fixed-price contracts, fixed debt principal, approved project prices and cash balances nominal. Leases and wages reprice only at disclosed renewal or wage-review dates. Use a trial three-round wage review with a labor-market adjustment. Show a household's purchasing power when prices rise faster than pay.
- Property tax uses assessed value and the rate at the assessment date. Never multiply the tax again for inflation if the assessment already reflects it. Compare financial victory measures in constant purchasing power so inflation alone cannot create progress.
- At close show the price index, change in grocery and construction costs, affected commitments and next renewal. Hide unrevealed future shocks. A zero-inflation scenario must keep all fixed base prices unchanged.

### Employment

Count employed residents and actively seeking residents exactly once. Exclude people outside the labor force, including students or retirees who are not seeking work. A commuter is employed at home for unemployment statistics and fills a job at the workplace. Report filled local positions, residents employed locally, inbound workers, outbound workers and unemployment separately.

**Local unemployment = residents seeking work ÷ resident labor force.** With five local workers, nine commuters and two job seekers, the starting neighborhood has 2/16 or **12.5%**, even with regional unemployment at 5%. Display both the counts and the rate. An empty labor force shows “No labor force” rather than perfect employment.

A simple outside-market benchmark uses a hiring probability *h* and job separation probability *s*. Set *s = h × u / (1 − u)*. With *h* at 40% and regional unemployment *u* at 5%, *s* is approximately 2.105% per month. In a stable, isolated two-state market this tends toward 5% unemployment. Draw transitions from opening employment status only once. Cap valid probabilities and handle extreme scenarios explicitly. Only outside opportunities follow this benchmark. Local firms create and remove actual funded shifts. Test the benchmark on a large synthetic region before applying commuting, skill constraints, migration and shocks. Never force a local quota or fire someone solely to hit the displayed rate.

A downturn may raise outside unemployment, reduce outside demand and slow hiring. Local firms can resist the downturn through cash reserves, diversified customers or established contracts. Each effect needs an explicit channel to prevent a single shock being applied twice.

## When money becomes spendable

At the opening snapshot, freeze residence and the effective wage-tax rate. The employer reserves gross pay once against actual funds. Record a guaranteed pending credit for net pay and a separate withholding payable. Household shopping can use that net amount after essential commitments. Later posting extinguishes those pending claims and posts the final journal once. Never add the same wages to the spending limit twice. If a position was vetoed or could not be funded, it creates no guaranteed pay. Current shopping receipts cannot retroactively fund those wages.

For A–C use a fixed payroll and explicit external counterparties. Use the [rehearsal contract](build-plan.md#retail-contract-fixture) for temporary buyer cash flows. In D test a worker with no savings or other obligations and a $30 funded shift at 9%. The worker can spend $27.30 before final posting. Withholding of $2.70 belongs to the opening home treasury even if the worker moves. A veto before lock removes the proposed employment and both transfers. First prove this journal arithmetic in A using fixed test inputs. Defer profit taxes until a firm has a verified cost ledger.

## City Hall and the ledger

Show the last settled value, proposed policy and affected payer. Rate changes are private until lock. Estimate from recorded tax bases and label changes in behavior as uncertain. Tax types and rates are independently configurable.

| Instrument | Tax base and recipient | Pressure |
|---|---|---|
| Income tax | Taxable wages to the municipality of residence. Employers withhold on payroll | Reduces disposable income. Employment and commuting change the base |
| Property tax | Occupied single homes in the opening scenario, then assessed taxable property by approved class. Site jurisdiction receives it | Affects owners and eventually lease renewal. Avoid taxing a public facility as private property |
| Sales tax | Eligible purchases at the point of sale. Report the city's retained share separately from regional remittances | Higher checkout prices can send spending elsewhere. A free visit yields zero |
| Business tax | Defined positive taxable operating surplus at the establishment | Reduces cash available for new hiring or investment. Do not tax gross receipts as profit |
| Fees and intergovernmental transfers | Actual service use or a documented transfer | Keep one-off grants, debt proceeds, asset sales and intercity payments distinct from sustainable operating income |

Recurring operating surplus equals recurring taxes, fees and recurring transfers less public payroll, recurring services, maintenance, interest and continuing obligations. Show capital projects, loan principal, one-time guarantees, debt proceeds, emergency aid and promotion grants on separate lines. Cash available for new orders equals settled cash minus active reservations and protected amounts. Releasing a reservation cannot create income.

An approved staff position links one assignment, one payroll line, one worker and one scope. A public employee's salary must appear once in government spending and once as earned household income. Local staff and external contractors have explicit counterparties. Vacancies reduce throughput. Management skill can reduce delays or waste within the funded capacity of the department. Adding a manager cannot manufacture new hospital beds.

### Trace one visitor purchase

Illustrative rates for a ledger test. Assume $100 in pretax dining sales, an 8% tax fully retained by the host for this scenario, and a later $30 additional gross shift paid to a resident taxed at 9%.

| Moment | Debit from payer | Credits to recipients |
|---|---:|---|
| Resident of A shops in B | Household A pays $108 | Merchant B receives $100. Treasury B receives $8 |
| Merchant funds an extra shift after sustained demand | Merchant B pays $30 | Worker receives $27.30. Worker's home treasury receives $2.70 |

If the worker lives in A, B retains $8 and A collects $2.70. If the worker lives in B, B receives $10.70 in total. The $30 is part of the merchant's costs. It is never an automatic reward for every sale. Subtract inventory, rent, existing labor and other costs before treating the balance as profit.

Firms compare a rolling demand estimate with staffed capacity and margins. First use spare capacity, then add shifts within available cash, then consider hiring or higher wage offers. Repeated weak sales can reverse those decisions. Competition for workers, congestion, limited stock, rent and wage pressure slow runaway growth. A sales tax should influence checkout affordability before a household buys. Cross-border income arrives only through actual visitors, commuters, buyers or recorded external flows.

## Living conditions and independent choice

Keep the [15 citizen factors](../game-design-v1.0.md#how-residents-decide) individually inspectable.

| Cluster | Inputs | Example evidence |
|---|---|---|
| Home and work | Housing, affordability, job access, earnings | Suitable vacancy, disposable funds, accessible jobs and real after-tax pay |
| Movement and safety | Mobility, road safety, public safety | Travel effort, intersection stress and emergency response |
| Public goods | Health, education, environment, public space, basic services | Waits, school places, pollution, park access, reliable utilities |
| Community | Culture and belonging, trust, resilience | Reachable activities, fulfilled commitments, time to restore essential services |

Filter impossible choices first, including unavailable homes, closed venues, insufficient funds and incompatible shifts. Rank feasible options by household preferences, costs, travel, familiarity and a seeded preference component. Include staying home or choosing a regional supplier. Compare in the same units and keep the winning evidence. A household's satisfaction is a weighted view of its realized conditions. Report the distribution across areas as well as the population-weighted average.

Tax rates affect affordability through real costs and services through funded provision. Avoid a second flat satisfaction penalty for the same tax payment. Keep housing occupancy hard. Trial graduated service queues and declining reliability when overloaded. Explicit physical and safety limits remain hard. Separate demand served, spare capacity and people turned away. A low-population town should not win simply because its roads are empty.

**Heat wave example.** Publish only the event and options the player can discover. Show that the gym consumes one action and $1,200. Do not reveal attendance. Allocate actual visits, including to competing cities. If nobody uses the gym, host expenditure still settles. Apply personal cooling relief to people who actually accessed it. Any separate preparedness benefit needs its own defined cause. A journal item may identify a closer station or a closed venue if the decision record confirms it.

## Trade infrastructure

Seaports, airports and train depots can each increase trade by opening routes or adding transport capacity. A hub with no eligible buyer or available goods can sit idle. If a producer has ten units and buyers want nine, sending four through a seaport, two through an airport and three by rail fills that demand. Adding a second terminal alone cannot sell the tenth unit.

The [shipment check](../../foundation/core/trade.mts) takes eligible routes, available stock, buyer demand and usable hub capacity for a round. Each shipment consumes all three limits. Routes may share a hub, producer or customer. A simulation must resolve competing orders before submitting the complete allocation. Only fulfilled transactions should reach the ledger. Export volume alone creates no tax or payroll.

Keep siting, unlocks, construction and maintenance costs, links to other towns, freight types, allocation priorities and route advantages open for playtesting. Coastline and resource generation remain a separate experiment. This does not add a hub requirement to the opening retail guarantee.

### Farms and land use · proposed experiment

A farm needs dedicated land. A player could select a connected group of lots and designate agricultural use in one action. Show the land committed, remaining building space and access to buyers before confirmation. Keep the designation separate from a working farm. A willing operator, production and a route to demand determine whether anything sells.

Test this choice when players first compete for land. Keep a productive farm close to town or convert its land for homes and depend more on imports. Explain the lost production and existing commitments before conversion. Avoid recurring permit work on ordinary lots. Try a separate zoning-rights system only if playtests show that negotiating land use creates meaningful decisions for rivals.

This is a proposal for the resource experiment. No farm footprint, yields, stage requirement, conversion price or legal rights are fixed. The base opening remains playable without farms or coastlines.

## Calibration and experiments

Store each real-world reference with year, place, currency, denominator, source link, affected parameter and transformation. Use [FiSC](https://www.lincolninst.edu/data/fiscally-standardized-cities/) for comparable city accounts, [BLS expenditure surveys](https://www.bls.gov/cex/) for budget categories and [Census employment flows](https://lehd.ces.census.gov/data/) for commuting. These are calibration candidates. Neither municipal tax rates nor response probabilities transfer directly between cities.

For each rules version, test a low-tax suburb, high-service city, employer, visitor destination and diversified city across identical seeds and seats. Vary inflation and outside unemployment independently before combining stress scenarios. Track real household income, operating balance before aid, withheld taxes, employment, service access, migration, visitor retention and victories. An economically plausible result still needs to create a meaningful decision.

## First-round cash pressure experiment

The [budget comparison](../../foundation/local/budget.mts) in Activity isolates operating income from the challenge. Compare $9,000 and $30,000 of opening cash. The original $30,000 remains the rehearsal default. The test uses 30 residents, service costs of $9 per resident and upkeep of $255 for three housing blocks, $300 for the hall used by the market and $250 for basic services. These total $1,075. Holding costs fixed helps isolate occupancy changes.

| Sample opening | Property tax | Wage tax | Sales tax | Recurring balance |
| --- | ---: | ---: | ---: | ---: |
| Eight occupied homes, five shifts, empty market | $720 | $180 | $0 | −$175 |
| Eight occupied homes, eleven shifts, six purchases | $720 | $396 | $12 | +$53 |
| Same market with four visiting shoppers | $720 | $396 | $20 | +$61 |
| Seven occupied homes with the same shifts and purchases | $630 | $396 | $20 | −$29 |

These cases use $90 per occupied single home, 9% withholding on $400 shifts, and 8% sales tax on $25 purchases. Jobs and sales are supplied examples. No tenant is guaranteed to produce a particular number of shifts or visits. The duplex comparison also charges $2,500 once for the building and street and $200 in recurring upkeep. Other proposed projects are outside this calculation.

Without any tax receipts, $9,000 covers eight full rounds of baseline operations. With $900 already coming in, a $175 deficit could last 51 rounds. A smaller treasury alone gives little reason to act quickly in a 24-round match. Test a modest opening grant plus early opportunities to earn recurring revenue. Show the funding shortfall and forecast the effect of a player's next commitment. Do not count deposits, challenge prizes or construction subsidies as operating income.

## Automatic utilities

Water, power, sewer service and waste collection come with development. No utility tiles, pipe or wire placement, connection orders or separate unlocks. A player provides street access to a site. The economy includes basic utility costs once in municipal operating expenses. In the park trial, base services including utilities cost $50 per month plus $9 per opening resident. Building upkeep is separate. New households begin costing money and paying taxes in the following month. There is no simulated utility network or outage model.

If growth later strains capacity, surface the cost, coverage and reliability in the budget. Any future policy choice should operate at the municipal level. See [resident needs and playtest priorities](playtest-priorities.md).
