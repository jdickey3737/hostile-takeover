# Hostile Takeover | Game Design v1.0

> **First release update.** The [two-hour match](two-hour-match.md) takes priority. This document preserves the longer game for a later edition.

**December 15, 2026 · James and Nick · Design specification**

A competitive city builder and leadership simulation for a persistent online world. Start with a few blocks. Build a place people choose to visit, work in and call home. Rise from neighborhood politics to regional leadership, or become the supplier every mayor depends on.

> Nick wins the championship hosting bid. James has spent three rounds building a rail terminal beside Nick’s stadium. On opening night, thousands arrive through James’s neighborhood. Who sells the meals? Who pays for the crowds? Who earns the next vote?

The answer comes from the map, contracts, decisions made in secret and the choices of individual citizens. This is the kind of story the game should produce without a scripted ending.

| At a glance | Design target |
|---|---|
| Genre | Competitive city building, economic strategy, negotiation and leader development |
| Audience | People who enjoy building a place over time, finding combinations, bargaining and outthinking friends |
| Platform | Browser on phone and desktop, mouse and touch |
| Time | One simultaneous round per day. A useful five-minute visit with optional deeper planning |
| Scale | Two to four leaders in the first neighborhood, many linked neighborhoods in the living world |
| Progression | Develop the leader, specialize the economy, expand territory and seek elected office |
| Competition | Three to fourteen days for rivalries, recurring elections, 84-day championships and permanent career records |
| Boundary | All takeovers use commerce, consent, civic influence and elections. No military conquest or intimidation |

**How to read v1.0.** This is the original long-form design. It consolidates the [daily Turf concept](game-design.md), [Statehood](statehood.md) and subsequent design discussions. The rules below take precedence over earlier drafts. Numbers are balance hypotheses awaiting playtests. The examples illustrate possible outcomes.

### Find a rule

[World and starts](#world-and-starts) · [Leader profile](#leader-profile) · [Daily play](#daily-play) · [Hiring](#hire-a-team-and-decide-how-much-to-delegate) · [Government](#growth-and-government) · [Citizens](#how-residents-decide) · [Economy](#the-shared-economy) · [Borders](#one-border-two-decisions) · [Rivalries](#rivalries-and-corruption) · [Winning](#winning-a-season) · [Playtesting](#validation-and-delivery)

## What makes a turn worth playing

| Player experience | How the game earns it |
|---|---|
| Creation and identity | Name streets, businesses, neighborhoods and sports teams. Preserve the original grocery store or build a regional chain around it. |
| Discovery and mastery | Experiment with a new route, follow actual travelers and learn why a promising connection failed. |
| Competition and interdependence | Geography leaves gaps. A rival may be the cheapest supplier, the best customer and the greatest electoral threat. |
| Anticipation | A private bid closes tomorrow, a project opens in three days and a vote follows next week. Show each deadline and commitment. |
| Legacy | A lost election leaves a real bridge, a service record and a city that remembers its builders. |

Reward curiosity and judgment. Players should be able to put the game down after submitting a plan. Avoid missed-day streak penalties, paid votes, purchasable competitive advantages and last-second bidding privileges.

## World and starts

### Three ways to play

| Mode | Clock and finish | What persists |
|---|---|---|
| Living World | One shared daily cutoff. Seasons close every 84 days. The map continues indefinitely. | Land, homes, infrastructure, businesses, debt, contracts, skills, relationships, offices until their terms end and personal history |
| Competitive League | Equal-start campaigns of 28, 56 or 84 days. One ruleset and map budget per league. | Awards and replays. Each campaign starts with a fresh economy. |
| Private Match | Two to four humans or AI. Standard 40 rounds or short 20. Advance when all lock in. Support hidden pass-and-play. | Saved match and final record. Private assets never enter the public economy. |

A round models a year of economic development. Its commute, shopping and evening windows represent typical activity during that period. Recurring flows use one annual ledger. A one-time festival, fine or ticket sale enters it once. Careers use real season and term dates. A leader’s persistent profile represents a continuing administration. Households and employees can age, retire and pass businesses to successors.

### The first map

On a four-player test map, place four adjacent 4 × 4 Turfs near the center of a 40 × 40 grid. Start with 200 residents, 60% approval, a protected home block, a $50,000 municipal treasury and initial service contracts with the outside supplier called the Public. A resident is one person. A household shares a home and budget. Track both counts separately.

Keep the public starting grant equal. Personal wealth varies with a leader’s profile. It can fund private ventures or a disclosed investment in a public project. Record the owner, repayment terms and conflicts of interest. No private withdrawals from civic funds. Track the separately elected shared fund on its own ledger.

| Location | Opportunity | Pressure |
|---|---|---|
| Riverfront or coast | Shipping, tourism and water access | Floods and storms |
| Hills or forest | Materials, trails and recreation | Costly roads or wildfire exposure |
| Farmland | Food security and exports | Low-density service costs |
| Rail or industrial corridor | Freight, manufacturing and jobs | Noise, crossings and pollution |
| University district | Skilled workers and research | Rental demand and competition for talent |

Show the site and three balanced leader backgrounds together during onboarding. The first paper explains one unmet local need, one trade opening and when the next decision locks. Let the player name their Turf, inspect a household, place a first project, set a tax rate and consider a neighbor’s offer. No prescribed opening strategy.

### A world large enough for newcomers

Open connected districts as cohorts arrive. New communities can offer cheaper land, modern infrastructure and temporary development grants. Established districts bring capital, customers and trading partners. Every new cohort needs viable routes to existing markets, a protected center and peers within reach. Compare similarly developed administrations for championship purposes while keeping cross-division trade and politics open.

Buildings wear out, technology ages, employees retire, friendships cool and voters remember recent performance. Size increases the cost of administration. Keep property rights and records while requiring continued investment. A player can start a new career chapter in a late-opening district without erasing earlier achievements.

## Leader profile

The leader has 15 dimensions. These describe resources, relationships and skills. The separate 15 resident factors describe life on the map. A brilliant negotiator can still run a city with poor housing.

| Dimension | Practical effect |
|---|---|
| 1. Wealth | Personal capital available for investment. Show the actual cash and liabilities. |
| 2. Creditworthiness | Loan offers, rates and collateral demands |
| 3. Reputation | How much weight partners and residents give a promise |
| 4. Connections | Introductions, trusted contacts and access to private proposals |
| 5. Political influence | Ability to sponsor petitions, find coalition partners and put items on an agenda |
| 6. Negotiation | Access to contingent terms, revenue sharing and contract advice |
| 7. Leadership | Staff development, delegation and retention |
| 8. Financial intelligence | Cash-flow analysis and stress tests of commitments |
| 9. Innovation | Research partnerships, prototypes and licensing opportunities |
| 10. Charisma | Reach of meetings, recruitment and campaigns |
| 11. Business experience | Recognizing supply gaps and operational risks |
| 12. Urban planning | Network diagnostics and development alternatives |
| 13. Political experience | Constituent research and understanding legislative constraints |
| 14. Strategic intelligence | Comparing public trends and identifying dependencies |
| 15. Crisis management | Preparing coordinated contingency plans across departments |

Use 1–100 ratings for developed capabilities. Derive capital indicators from current balances, commitments and actual relationships. A displayed rating cannot be spent twice. Bound civic ratings such as approval and reputation on the existing 0–100 scale. Ratings improve with practice, study and mentors, with diminishing gains for repeating easy tasks. They never reveal private orders, guarantee public support or let a player dictate citizen behavior.

### Starting backgrounds and personal growth

Offer three generated backgrounds of comparable total opportunity value. Allow a small discretionary allocation among skills. Weight scarce contacts, credit and deployable capital when balancing packages. Test starting combinations against multiple sites. Equal rating totals alone do not establish fairness.

| Background | Strong opening | Early problem |
|---|---|---|
| Heir or former CEO | Capital, borrowing and professional contacts | Earn local credibility |
| Former mayor or political insider | Coalitions and introductions | Scrutiny and dependence on allies |
| Entrepreneur or independent shopkeeper | Deal making and experimentation | Thin reserves or limited institutional access |
| Professor or civil engineer | Research, planning and resilient infrastructure | Recruit a commercial partner |
| Community organizer | Trust, public engagement and volunteer networks | Finance a first major project |
| Real estate developer | Land assembly and construction | Win over tenants and neighboring districts |

**A contact is a person with alternatives.** A banker has lending limits, a university president needs research space and a newspaper editor values credibility. Track trust, interests, loyalty, affiliations, favors owed and history with several leaders. A contact may decline a request, favor another town or introduce a rival. A legal introduction opens a conversation. A hidden exchange for political action creates exposure.

A leader can study planning, hire an engineer or license a rival’s designs. Each consumes different money, time or trust. Keep career change possible. Record the player’s first business, milestones, public service, rivalries, generations of residents and surviving landmarks in a career timeline.

## Daily play

| Moment | What the player does |
|---|---|
| Morning paper | Read what changed, why households moved, which promises came due. Read the next event headline. |
| Planning | Choose two priorities, then allocate the available actions. Preview travel times, coverage, cash after upkeep and exposure to risk. |
| Negotiation | Exchange offers, counter offers and sign terms. Each party sees its obligations, exit costs and reserved funds. |
| Daily cutoff | All plans lock together. No player sees another player’s uncommitted orders. |
| Results | Read the full ledger immediately or follow the day through commute reports, business news and evening election coverage. |

The two priorities are shortcuts that group related actions. For example, “open a school” can use one action for construction and another to contract for bus service. Players may allocate actions individually. Building, upgrading, adopting policy, research, submitting a binding offer, campaigning, opening an investigation and filing a takeover each cost one action. Tax changes, discussions and replies are free. Signed deals reserve capacity and funds on both sides.

Set standing instructions for upkeep, expiring services and routine purchases. A missed deadline runs those instructions and previously authorized staff orders. The caretaker cannot wager, borrow voluntarily, change borders or start illicit activity. An inbox summarizes missed rounds and flags commitments due next.

### Resolution order

1. Freeze opening balances, borders, occupants, contracts and eligible voters. Validate resources and honor signed reservations. Never process competing claims in order of login.
2. Complete projects due this round. Apply tax and service policies. Allocate available crews and imports, then clear the shared market and activate event conditions and funded responses.
3. Deliver contracts. Resolve citizen schedules, trips and purchases across all Turfs. Settle taxes on the opening population, business revenue, upkeep, debt, compensation and enforcement. Record service failures and any bailout.
4. Recalculate street access and living conditions. Use actual service delivery, congestion and unmet needs before household weighting and approval. Resolve household and business moves together. New occupants start paying taxes next round.
5. Settle expiring challenges, asset purchases and boundary ballots. Run elections using the frozen voter rolls. Ownership, borders and offices change next round. A ballot cannot count the same resident twice.
6. Check advancement and the season clock. Publish receipts, rankings when due and next round’s forecast. At a championship close, settle due transfers before freezing the scorecard.

### Hire a team and decide how much to delegate

Hire a recreation director, transit manager, utilities superintendent, housing officer or finance director for a recurring salary. Each candidate lists experience, salary, priorities and a record of past decisions. A cautious director may keep a reserve. A service-oriented one may open longer hours. Both work from the same evidence available to the player. Neither knows future attendance or rival orders.

Set a mandate for each hire. Choose a department, territory, goal, maximum decision level, per-order limit, total round budget, minimum cash reserve and permitted action slots. New hires advise until given authority. Salary counts as upkeep. Hiring buys judgment and time, never extra actions.

| Level | Scope | Example |
|---|---|---|
| 0 · Advise | Draft proposals only | Recommend opening a cooling center |
| 1 · Routine | Reversible work within existing schedules and budgets | Reassign an idle crew or order approved supplies |
| 2 · Local | One-round changes inside one department without displacing a booked activity | Open an unused gym for the afternoon |
| 3 · Major | Changes affecting several departments, canceling commitments where permitted or lasting multiple rounds | Move a tournament and redirect buses under an approved emergency plan |
| 4 · Reserved | Player signature required | Change taxes, borrow, sell land, enter a rivalry, authorize misconduct or change staff authority |

The highest applicable consequence sets the level, even for a free action. The player can raise the approval requirement for any category. Check total committed cost across the entire term, aggregate linked orders and require every affected department’s authority or a player signature. Staff cannot split a large decision into small ones or spend another department’s allocation. Existing contracts and consent rules still apply.

Staff submit proposed orders before the daily cutoff. Authorized ones queue automatically. The player can edit, veto or revoke authority before lock. Flag exceptions with the decision needed and the deadline. Without approval, the exception lapses and the last valid policy continues. Resolve conflicts by player orders first, then the player’s department priority list. Recheck available funds, actions and facilities after each reservation. Never use a lower-priority order to override a signed contract.

**Heat wave.** A level 2 recreation director has a $1,500 limit and one action. Opening an idle gym for $1,200 fits. Displacing a booked tournament raises it to level 3 even if the gym costs only $300. The director must ask, find an unused venue or take no action. After the round, report the decision, evidence, salary, actual expense, attendance and missed alternatives. The player can adjust the mandate, coach through revised priorities or replace the hire.

Staff have career goals, salary expectations, loyalty and a professional network. A CFO can compensate for weak financial skills. A planner can diagnose a commute. A chief of staff can coordinate departments under an explicit mandate. Rivals can recruit staff when contract terms permit. On departure, revoke their authority, retain completed work and route open exceptions back to the player.

### Time away

| Missed cutoffs | Continuity rule |
|---|---|
| 1–3 | Existing orders, signed contracts and standing policies run. |
| 4–7 | Hired staff use any preapproved vacation permissions. Time away never expands their mandate automatically. |
| 8–14 | A caretaker protects essential services and honors obligations. Optional new projects pause. |
| 15–30 | A deputy covers public duties. Voters can hold a replacement ballot under ordinary succession rules. |
| Over 30 | The Turf becomes an AI-managed municipality. Allow negotiated succession with owner consent. Preserve the founder’s home block and return rights. |

A vacation plan sets dates and spending ceilings. On return, show a digest of appointments, debts, missed opportunities and the next deadline. Elected terms continue to expire during an absence.

## Growth and government

**Your administration grows with the population you serve. Public office is a separate, temporary responsibility.** This lets rivals build at different scales while competing in the same election.

| Administration | Actions per day | Proposed unlock | Main decisions |
|---|---:|---|---|
| Neighborhood | 3 | Starting Turf | Homes, shops, parks, street crossings |
| City | 4 | 500 residents and 60% approval | Zoning, utilities, departments, asset bids |
| County | 5 | 2,000 residents and 65% approval | Towns, hospitals, freight routes, highways |
| State | 6 | 8,000 residents and 70% approval | Regional tax policy, major industry, Legacy Projects |

Meet both thresholds for two consecutive closes. For private matches, target promotion near rounds 8, 18 and 28. Double development progress in short matches and test rounds 4, 9 and 14. The living world has no promotion deadline. Keep unlocked planning tools after a downturn. Zoom out and delegate local budgets as the map grows. Players can still inspect any street or override a standing policy.

**The political map** groups Turfs into neighborhoods, neighborhoods into boroughs and boroughs into cities. The first four-player map elects one neighborhood chair. Larger leagues connect maps to elect borough leaders and a mayor. County and State describe what a player can manage economically. They confer no automatic claim to another player’s government.

| Office | Election | Authority |
|---|---|---|
| Neighborhood chair | Every 7 rounds | Spend a local improvement fund and propose zoning changes |
| Borough leader | Every 14 rounds | Coordinate routes, emergency reserves and shared utilities |
| Mayor | Every 28 rounds | Propose revenue sharing, citywide investment and major events |
| Regional governor | Every 56 rounds | Coordinate intercity trade routes, disaster aid and regional investment |

Use a continuous election calendar across seasons. Only activate a higher office when it has competing constituent districts. A four-player neighborhood can crown a champion without a mayor. The governor answers to city electorates. Private tables can elect a neighborhood chair every five rounds to compress the political cycle.

At the start of a term, publish a measurable promise. Normalize reputation and service ratings to 0–100. Each district awards candidates a score from 0 to 100 using 50% service and satisfaction score, 30% reputation and 20% promise delivery. Score an unmet or missing promise as zero. For local context, evaluate the satisfaction component as the average of the candidate’s home administration rating and their projected service rating for that district under funded commitments. Publish the formula, prior record and funded commitments. Voters evaluate realized service at the close. Keep undecided votes and unsubmitted rival plans private.

Highest score wins the district. Ties favor better promise delivery, then the incumbent, then a published draw. At higher levels the current lower-level winners and defending incumbent compete. Resolve lower contests first. A majority of constituent districts elects the winner. If needed, rerun district scoring between the top two by district wins, breaking ties by population-weighted score and then the same tie rules. If the final district count splits evenly, use population-weighted score, then promise delivery and incumbency, then a published draw. Promotion vacates the lower office for its runner-up.

A defeated incumbent loses access to the shared fund and has half their normal actions next round, rounded up. Ordinary challengers retain their actions. A petition backed by one-third of represented Turfs after the first two rounds of a term can trigger one recall per term. A majority of resident votes removes the leader and starts a replacement election. A resignation or serious conviction also opens the seat. Shared treasuries are audited, existing contracts survive succession and districts must approve new obligations imposed on them.

## How residents decide

Every residential block receives 15 scores from 0 to 100. Measure access along streets, transit lines and bridges. A clinic across an uncrossable river provides no coverage. Overloaded intersections increase delays, collision risk and repair costs.

| Factor | Measure | Player response |
|---|---|---|
| 1. Housing availability | Vacancies and overcrowding | Zone apartments or preserve open space |
| 2. Affordability | Rent and local taxes relative to income | Fund affordable units or lower taxes |
| 3. Job access | Reachable vacancies matching skills | Attract employers or connect districts |
| 4. Earnings | Wages after essential nonhousing expenses | Train workers or diversify industry |
| 5. Mobility | Typical travel time and transit coverage | Add a bus route or a bridge |
| 6. Road safety | Collision risk at overloaded crossings | Redesign intersections |
| 7. Health | Clinic access and waiting times | Upgrade a clinic or share one |
| 8. Education | Available school seats and travel time | Build near growing family districts |
| 9. Public safety | Neighborhood disruption and response times | Improve lighting and emergency services |
| 10. Environment | Noise, air quality and waste | Buffer industry from homes |
| 11. Public space | Accessible parks and recreation | Preserve a waterfront park |
| 12. Basic services | Water, power and sanitation reliability | Repair pipes or expand capacity |
| 13. Culture and belonging | Reachable venues, clubs and events | Sponsor a local team |
| 14. Trust in government | Broken promises, scandals and fairness | Publish contracts or hold hearings |
| 15. Resilience | Expected disruption from shocks | Create backup power or flood protection |

Families double the weight of housing availability, schools and public safety. Workers double job access, earnings and mobility. Older residents double health, mobility and basic services. Sum weighted scores and divide by 18. Cap the result at 50 if basic services fall below 25. Satisfaction describes living conditions. Approval combines 80% resident-weighted satisfaction with 20% trust in the administration. Reputation records conduct across borders. Influence earned through public service and partnerships lets leaders sponsor petitions and proposals.

### How reasons to move change as towns grow

[Current prototype and its limits](architecture/household-choices.md)

**Design target for the citizen simulation.** A household compares specific homes with staying where it lives. Its priorities evolve when its circumstances change. The town's growth changes the choices available. A promotion alone never changes anyone's preferences.

| As the region develops | What might prompt a search | What could keep the household where it is |
| --- | --- | --- |
| Founding neighborhood | A home that fits, lower taxes, a short walk to the park | A cheaper home leaves less spending money after commuting |
| Growing neighborhood | A steady job, a nearby grocer, a child starting school | The closer school has no seats |
| Connected towns | A second earner takes a job across town, or congestion lengthens a commute | A new bus makes both jobs reachable from home |
| City center | Frequent nights out, museum programs, a suitable office job | Late trains make visits easy, or a noisy street makes sleeping difficult |
| Metropolitan region | A choice of employers in a specialty, access to specialist care, or more space near family | Relocation costs, established ties and a partner's commute outweigh the gain |

These examples describe opportunities as they appear. A small town with a successful music district can attract regular visitors early. A metropolitan household facing a layoff can put affordability first again.

**Use the same 15 factors.** Measure park access from the front door along usable routes. Count nightlife and museums under culture and belonging according to interests, opening hours and realistic repeat use. Measure late travel under mobility and noise near homes under environment. A white-collar job affects job access only for qualified workers with a reachable opportunity. Count an actual pay change under earnings. Never award every household a bonus for an office tower or a museum.

**Separate visiting, commuting and moving.** Compare the best routine available from the current home with the routine from each affordable vacancy. A household already visiting a museum from home gains only the improvement in access from moving. A worker who can commute to an office can take the job without moving. Apply the existing household moving threshold and availability checks to the difference. Count each expense once. A household can move within town without changing regional population or takeover pressure.

**Show why.** Record the trigger, strongest advantage, strongest drawback and any blocking constraint. Use them in the town log and summarize recurring reasons in the housing report. Show the player what happened without promising how many people a proposed building will attract.

**First playtest.** Offer two equally affordable homes with different walking distances to the park and work. Check that households with different priorities can choose differently. Then add a late route to a rival's entertainment district. Verify that visits can rise while moves stay flat, that a household can choose to stay, and that a less affordable home can lose even when it is closer to everything. Repeat after a job loss.

### How citizen AI makes decisions

Every resident is autonomous. Players control services, policies and offers. Citizens control their own trips, purchases and housing decisions. Link people into households that share housing, childcare duties and a ledger. Keep stable preferences alongside changing needs, work shifts, income, accessibility, routines and memory. People in the same demographic group can disagree.

1. **Build a day.** Reserve essential spending and fixed commitments. Identify needs from current conditions. A cool apartment can satisfy the need for relief before anyone looks outside.
2. **Discover and filter.** Use known destinations, public listings, messages received and previous visits. Exclude options that exceed the budget, overlap a commitment, lack an accessible route or close before arrival. Check return travel too.
3. **Rank what remains.** For each individual, compare expected need relief, enjoyment, reliability and familiarity against travel effort, price relative to available cash, expected queue and the value of the best conflicting activity. Normalize each input to the same scale and use persistent individual weights. Include staying put and postponing. Choose the highest personal value, preferring the existing routine on a tie, then a stable seeded tie-break. No access to hidden future outcomes.
4. **Experience and learn.** Reevaluate when a bus is late, a queue forms or a venue fills. Record actual costs, satisfaction and unmet needs. Update that citizen’s expectations for the venue from the experience. A bad visit can discourage a return without permanently excluding the town.
5. **Decide as a household.** Share the spending ledger and compare living conditions for all members when relocating. Use the household mean of member satisfaction for the moving threshold. An individual trip never relocates dependents automatically.

Batch identical decisions at scale only when the same options, constraints, preferences and history apply. Preserve capacity, person counts and every household budget. Explanations come from the recorded choice and rejected alternatives. Language generation may summarize the record but cannot invent motives or decide a winner.

### Where people go, spend and settle

A family can live in Harbor Heights, work in Northbank and spend Saturday in Eastgate. Each town earns something different. A player can attract a neighbor’s customers without changing a border or winning an election.

**Visit.** Start each round with households, a time budget, disposable income after essentials and a reason to travel. A shopping trip, a shift, an outing and a search for relief from heat compete for time. For each need, include staying home, using a local option, crossing a border or postponing the trip. Rule out places that are closed, unaffordable, inaccessible or unreachable in time. A free public service can attract someone who has no money to spend.

**Choose.** Compare the remaining options by fit, price including travel, door-to-door time, expected waits, reliability and past experience. Families may prefer a free park near the train. A worker finishing late may prefer a nearby diner. Give household groups different preferences and schedules. For a large map, group similar households and split demand among their preferred destinations. Never allocate guaranteed customers for building a venue.

**Resolve competition.** All towns submit schedules, prices, promotions and transit plans together. A promotion makes an offer easier to discover. It cannot compel attendance. Assign trips simultaneously, share oversubscribed capacity fairly and let displaced customers try their next feasible choice or go home. Count travel time and queues against the remaining day. A diverted bus can cost a shop customers even if the event that diverted it is empty.

**Spend.** A visit and a sale are separate records. At each stop, compare available goods and prices against remaining needs and cash. Money can stay in the household’s pocket. A business receives the sale, the host jurisdiction receives applicable sales tax and the owner keeps operating profit after costs. The home Turf keeps residential taxes until the household actually moves. Record each purchase once, including when a rival owns the business. Track outside visitors separately from residents traveling within the region.

**Consider moving.** Good experiences make a destination familiar and more likely to enter a household’s housing search. Crowding, poor service and repeated disappointments work the other way. A household can also discover a town through a job offer, a housing listing or a relocation campaign. Familiarity affects which homes people inspect. It does not add free satisfaction points. Evaluate everyday living conditions across all 15 factors, including rent, schools, job access and the new commute. People can happily visit for years without wanting to live there.

**Example.** Eastgate runs a late train and hosts a night market. A Harbor family buys $50 of food before an 8% sales tax. Its budget falls by $54, the merchant records $50 in sales and Eastgate collects $4. Harbor still counts that family as residents. Eastgate paid for the train and may lose money overall. Later the family sees an apartment near work. If the rent is too high, Eastgate keeps a customer. If the home clears the moving threshold and is available, Eastgate gains residents next round.

### Who is winning local demand?

The morning paper shows an origin and destination table for visits, spending and moves. Separate local purchases, incoming visitor sales, spending by residents elsewhere and unspent discretionary money. Show net visitor spending as incoming sales less resident spending outside, excluding sales tax. Report city tax receipts and operating costs beside it. A busy festival can be a fiscal loss.

For each attraction, show capacity, arrivals by home Turf, turnaways, purchases, repeat visits and verified reasons for lost demand. For housing, show inquiries, eligible applicants, placements and departures. Let players inspect anonymized examples such as “The Chen family visited twice, but the last bus leaves before the evening shift ends.” Show observed outcomes without revealing rivals’ private plans.

### Migration and housing

Each round a share of households compares reachable vacancies. Move only for an improvement of at least five points. Allocate scarce homes proportionally among qualifying groups with a reproducible draw for remainders. Conserve households across transfers and record outside arrivals separately. Businesses follow labor, demand, transport and taxes. Report unmet demand alongside arrivals and departures.

> Forty families applied for twelve homes near the new school. Twelve moved in. Eight existing households left after rents rose. The next apartment block would ease rents but push the school over capacity.

### Events begin with a headline

> A heat wave is coming.

That is all the event tells you. Invent a response, ask a hired official for a plan, negotiate with another town or carry on as usual. Players see commitments and costs before signing. They learn who showed up, what people spent and how conditions changed afterward. No preset choices, guaranteed effect sizes or response odds appear.

An empty cooling gym still costs money. A rival’s library may attract your residents, but they might spend nothing. A dependable late bus could make the neighboring town a regular destination and eventually a place they consider living. Changes to the 15 factors follow actual conditions and citizen behavior. See the [20 events and resolution rules](events.md).

## The shared economy

Industry supplies goods and jobs. Commerce sells goods and generates taxes. Entertainment attracts visitors. Infrastructure moves people and supplies services. Economic policy determines taxes, debt and reserves. Research changes what players can build, produce and license. These six systems compete for the same labor, land and money.

Set each unlocked tax rate between 0% and 15%. Apply it to the corresponding taxable base. The budget preview shows opening cash plus taxes, sales and transfers, less construction, service purchases, upkeep, debt and event costs. Display five rounds of committed spending. A deficit triggers a high-interest Public loan and a recovery plan that protects basic services. A grant helps the smallest population, while administrative costs rise with territory. No player is eliminated.

### Make, buy or trade

For each service, calculate the target price as base price × total demand ÷ total supply. Limit movement to 15% either way from the previous index. With demand but no supply, apply the upper limit and report shortages. With neither, keep the previous price. Include available Public capacity once. Fulfill reserved supply first and divide scarce unreserved capacity proportionally.

| Choice | Cost at a $100 index | Tradeoff |
|---|---:|---|
| Import from the Public | $130 per unit | Flexible, exposed to price shocks |
| Run a full facility | About $70 per unit with upkeep | Requires capital and enough customers |
| Sell surplus to the Public | Receive $60 per unit | Reduces losses on idle capacity |
| Sign a player contract at $95 | Buyer saves $35 and producer earns $25 per unit at full use | Both depend on delivery |

At 100 units, that contract saves the buyer $3,500 and gives the supplier a $2,500 operating margin before construction costs. Target an eight-round payback for a well-used facility. Under half utilization, fixed upkeep can erase the margin.

A contract specifies quantity, price or index, duration, capacity, maintenance, breach penalties and exit rights. Players can rent construction crews, license research, finance a rival or split returns from a station. A broken contract costs money and reputation, raising future borrowing costs. A lender cannot seize a home block or an elected office.

Three stadiums compete for the same fans, who can also watch from home. A championship can fill hotels but overwhelm transit. Give one round of warning before a global shock. An embargo raises import costs, a flood damages exposed parcels and a heat wave tests the grid. Low trust and rising rents can trigger protests or riots that interrupt commerce. Show the harm prevented by reserves, alternate suppliers, reliable utilities or public hearings. Political conflicts affect trade and migration only.

### Opportunities and specialization

An event presents a condition. An opportunity presents a decision by someone else. A manufacturer seeks a headquarters. A league needs a host. A university wants a clinical partner. Publish the available facts and deadline. Introductions, a research breakthrough or an existing supply relationship may reveal a private lead. Players can collaborate, compete or ignore the invitation.

An organization evaluates workforce, connectivity, energy, market access, civic reliability, tax terms and its own priorities. It can reject every bid. Reserve promised resources through the deadline. Release unsuccessful commitments, keeping actual bid costs spent. A winner inherits contractual duties. The employer chooses a site, then workers and households decide independently whether to take jobs, commute or relocate.

| Investment sequence | What compounds | What could unravel it |
|---|---|---|
| College → skilled workforce → technology firms → research lab | Salaries, patents, licensed technology and commercial demand | Housing shortages price new workers out |
| Marina → hotels → late transit → convention center | Longer visits and repeat business | Congestion diverts visitors to a rival |
| Reservoir → treatment plant → export contracts | Reliable utilities finance expansion | A customer builds its own plant |
| Farm cooperative → freight depot → cold storage | Lower spoilage and access to distant buyers | A rail operator raises fees or a new route bypasses town |
| Hospital → medical school → specialist clinics | Training and medical travel support each other | Local patients face longer waits |

Allow players to discover finance, tourism, retirement, manufacturing, luxury, cultural and other city identities through investment. Train crews, research permanent abilities, buy one-time services or license a capability. Do not grant a fixed multiplier for merely placing a set of buildings. Demand, staffing, capacity and travel make combinations valuable.

**Example.** A port city can cut the price of electricity to discourage its neighbor from building a power plant, co-invest and share revenues, or use the surplus to attract a new factory. A rival’s plan has created the next decision without a scripted event.

## One border, two decisions

**Who owns the building? Who governs the residents?** Track those rights separately on every parcel.

1. **Expand.** Buy adjacent unclaimed land. If multiple leaders file, resolve sealed bids together. Return unsuccessful bids and rerun exact ties next round. Keep every governing district connected.
2. **Negotiate.** Before a disputed transfer, allow one planning window for a sale, lease, swap, tax split, shared service or joint venture. A signed agreement closes competing filings on that asset and releases unused funds.
3. **Acquire an asset.** From City tier, a leader can compel a purchase of an eligible neighboring asset. Post a public notice and reserve the opening price. The seller gets one round to raise approval. Final price equals assessed value × (1.5 + local approval as a fraction). The buyer pays the updated amount or owes the seller 10% of the updated price. For competing buyers, highest sealed premium over the formula price wins and is payable on closing, with equal bids deferred. Only the selected buyer faces cancellation costs.
4. **Decide jurisdiction.** A separate petition puts the status quo and funded alternatives on a resident ballot. Require a majority to switch, otherwise stay. Residents can initiate a ballot when approval falls below 40%. Lock the boundary for five rounds after a vote. A purchase alone never moves voters or taxes.

The purchaser takes the asset, its revenues, leases and supply obligations. The host retains zoning, public duties and tax jurisdiction until a successful vote. Occupants keep their homes. A forced purchase costs the buyer reputation and depresses local approval for three rounds. Limit each buyer to one filing per round. In any rolling five rounds, cap forced losses at 10% of the seller’s area at the start of that window, rounding the permitted loss down to whole parcels. Protect home blocks, town halls, capitols and completed Legacy Projects. County and State bids may bundle districts or towns only within those limits.

**Example.** A water plant worth $100,000 at 60% approval costs $210,000. After repairs lift approval to 80%, the price rises to $230,000. The buyer can close, pay $23,000 to withdraw or reach a voluntary lease before settlement. If residents vote to stay, the original district still collects taxes and the new operator must honor water contracts.

## Rivalries and corruption

### A voluntary rivalry

Either leader proposes a 3–14 round challenge. Both sign the metric, baseline, minimum service level, stake and deadline. Counteroffers replace unsigned terms. Declining costs nothing. Start with net household growth as a percentage of opening households or the highest average satisfaction over the contest. Exclude annexations and property transfers. Require average basic services of at least 50 for growth contests.

Each side deposits the same amount, up to $10,000 and no more than 20% of the smaller free treasury. The winner recovers their deposit, takes the other deposit and earns 10 rivalry points. A sole qualifier wins. Ties and double failures return both deposits. Missing a day does not cancel the challenge. Allow one active contest, no rematch points against the same opponent that season and no challenge longer than the time remaining in a finite match. A living-world rivalry crossing a season boundary counts when it settles. An interrupted match refunds both sides. Later allow matched, time-limited concession rights after valuation tests. Never stake homes, essential services, real money or shared government funds.

Harbor grows from 100 to 108 households and Eastgate from 150 to 159. Both meet the service threshold. Harbor wins 8% to 6%. With $10,000 each in escrow, Harbor receives $20,000 for a net gain of $10,000. Eastgate can still house more people and earn credit for keeping them. Rivalry points affect titles only.

### Risk and accountability

Shortages create demand for informal services. A player can address the shortage, license informal providers, investigate or profit from the black market. From City tier hidden operations may run locally or across a border. Each level earns roughly as much as a top legal building while reducing local health, land values, tax receipts and trust.

Each active level adds two Heat per round. With no operations, subtract five down to zero. Heat is the percentage chance of discovery, capped at 100%. Host inspections increase that risk up to the same cap. Show investigation signals rather than a precise forecast. Roll once per operator per round. A bust reveals the operator, closes the scheme and fines twice cumulative illicit earnings. If outside hosts suffered losses, divide half the fine among them in proportion to their losses. Show personal misconduct separately from neighborhood conditions.

A permit bribe or illicit endorsement can accelerate a project or win temporary support. Show the payment, requested favor, known legal exposure and potential sanctions. Keep discovery odds and actual benefits hidden. For balance testing, simulate a shortcut worth up to $8,000 with a 25% discovery chance, a $24,000 fine and a 12-point reputation loss. A second conviction in a season costs one round in jail and vacates office. Caretaker rules apply and action penalties expire concurrently. A public buyout can end a concession or fund an agreed exit. A successor still needs a vote. A private payoff to a leader or a concealed permit favor can trigger an independent investigation. Accusations alone cannot remove a candidate.

## Winning a season

> **Design update.** [Winning through influence](victory.md) supersedes the original formula below for future playtests. The original remains here for comparison.

**There are ten ways to build a winning record and one published championship formula.** The player’s three strongest categories carry 65% of the result. No career selection locks a player into a path. Two leaders competing for the same title might never seek the same office, own the same kind of business or build the same landmark.

### The ten paths

Score the following during the season. Publish the target units, sample sizes and division benchmarks before opening day. Each row pairs two equally weighted measures. Normalize each measure to 0–100 using a published floor and stretch target, with linear interpolation and clipping. For lower-is-better measures, reverse the scale. A zero denominator or insufficient sample earns no credit for that measure. Benchmark changes take effect next season.

| Path | Measures | What keeps it honest |
|---|---|---|
| Economic | Net asset growth after debt and transfers, operating surplus per resident | Exclude asset revaluations, gifts and new borrowing |
| Political | Coverage of constituencies served through elected office, verified promises delivered | Weight by time and cap repeated credit for one promise |
| Development | New capacity actually used per resident, improvement in reliable service access | Empty buildings earn no utilization credit |
| Popularity | Average resident satisfaction, voluntary household retention | Include departing households through departure day |
| Innovation | Distinct advances adopted in practice, independent licensees using them | Research stockpiles and duplicate licenses earn no extra credit |
| Diplomatic | Kept agreements with distinct partners, joint projects delivering a public benefit | Combine split contracts and exclude reciprocal favors with no delivery |
| Commercial | External sales net of refunds and direct subsidies, diversity of recurring outside customers | Exclude circular trading and self-dealing |
| Cultural | Unique nonresident visitors per available venue place, resident participation | Count a person once per period and require meaningful reach |
| Environmental | Reduction in harmful exposure, reliable basic services during stress | Test preparedness against a standard scenario if no shock occurs |
| Transformation | Improvement in the three weakest starting resident factors, net voluntary household growth relative to starting households | Freeze the opening factors, exclude annexations and use a minimum population base |

Set division by development tier and trailing population at entry. Freeze it for the season. Use the prior 14 rounds of outcomes to establish baselines for existing towns, checking against prior season records for deliberate collapse. Use a comparable launch baseline for new towns. Late entrants can play immediately, earn local honors and join a newcomer table. Require 28 active or delegated rounds for the main table. Use rates per eligible round for cumulative measures. Publish both division champions and the highest comparable overall result. Cross-division fairness is a validation requirement before awarding a global title.

### Championship calculation

Sort the ten category scores from highest to lowest after the final settlement. Break equal category positions in the published table order for display only.

| Component | Weight |
|---|---:|
| Highest category | 30% |
| Second category | 20% |
| Third category | 15% |
| Mean of the other seven | 15% |
| Secret personal ambition | 10% |
| Public seasonal milestones | 10% |

**Example.** An innovator scores 96 in Innovation, 88 in Commercial and 80 in Development. The other seven average 50. They earn 80 for their ambition and 60 for milestones. Their total is 28.8 + 17.6 + 12 + 7.5 + 8 + 6 = **79.9**. A rival scoring 80 in all ten categories with the same ambition and milestones earns **78.0**. A specialist can win, but a single perfect category contributes at most 30 points.

Keep full precision until display. Ties go to higher resident satisfaction, then fewer missed debt payments, then a shared title. Rivalry points, old assets and time in the game carry no automatic championship points.

**Personal ambition.** Pick one of three confidential goals of similar difficulty at entry. Each has five verifiable steps worth 20 points apiece on the ambition scale. Examples include supplying five independent towns, attracting repeat visitors without a stadium or winning office after a low-influence start. Offer goals achievable on the active map. Lock the choice and reveal the completed record at season close.

**Milestones.** Publish five regional objectives worth 20 milestone points each. Examples include completing a shared transit connection, keeping essential services available during a stress test or delivering an affordable housing commitment. Several players can qualify. Award a unique historical distinction for the first completion. Provide an equivalent local option where the required institutions have yet to open.

### Season rhythm and legacy

- **Every day** report a meaningful change, outstanding problem or project milestone. Show setbacks plainly. Give a path to recovery.
- **Every week** publish verified standings, elections, rivalry results and notable citizen or business stories.
- **Every 84 days** settle scores, archive a map snapshot, name champions and reopen scoring. Clear seasonal points and refresh goals. Preserve ownership, employees, elections in progress, existing business obligations and unexpired offices. No forced sale or debt forgiveness at rollover.
- **Every four seasons** award a 336-day championship based on the mean of four eligible season scores. Keep category records and a permanent hall of fame.

Rotate the regional theme among expansion, energy supply, new technology, recession, transport, tourism, climate and housing. A theme changes the opportunities and pressures available across the map. Publish any scoring benchmarks up front. The theme cannot secretly multiply one victory path’s score.

State administrations can undertake a megaport, headquarters district, World’s Fair, high-speed railway, financial exchange or national research laboratory. Each Legacy Project requires real staff, demand, funding and sustained operation. In the Living World it becomes a landmark and may satisfy a published milestone. It never ends the world. In a Private Match, hosts may enable a three-round countdown on the first completed Legacy Project. End at the earlier of that deadline and the scheduled close. Use the same ten paths, scaling targets and election goals to the available rounds and offices. The 28-round eligibility minimum applies only to the Living World.

### A week in one rivalry

| Day | What happens | Decision left open |
|---|---|---|
| 1 | Harbor’s original grocer loses evening customers to Eastgate. | Extend hours, fix the bus route or rent the storefront to someone else? |
| 2 | Eastgate offers to split night service. The last stop would be its new market. | Will a shared line bring shoppers back or send more across the border? |
| 3 | A heat wave is announced. Harbor’s director wants to open a booked gym. | Cancel practice, find another space or leave the budget untouched? |
| 4 | The gym is nearly empty. A library beside the new line is crowded. | Which trips included purchases and which residents still went without cooling? |
| 5 | The grocer offers to deliver to the library. A rival bids for the depot. | Finance expansion, negotiate a lease or risk dependence on a competitor? |
| 6 | A household that regularly visits Eastgate applies for an apartment there. | Can Harbor address the reason they want to leave? |
| 7 | Harbor loses the chair but wins its service rivalry. Its grocer signs a regional supply agreement. | Rebuild political trust or pursue a commercial championship? |

## Validation and delivery

Start with the [three-round rehearsal](playtest.md). It compresses time and simplifies the economy. Then run the following tests separately, swapping sides each time.

| Test | Setup | What to watch |
|---|---|---|
| Supplier leverage | One player has spare water capacity and the other faces a drought. Offer the $95 contract. | Can both explain why they accepted or rejected it? |
| Political independence | Use the $100,000 plant example. Give the seller a repair option and the buyer a lease option. | Can each identify who gets fees, taxes and votes afterward? |
| Small Turf comeback | Start Harbor behind on population with the growth challenge available. | Can it win a worthwhile prize without overtaking Eastgate in size? |
| Citizen choice | [Replay the heat wave](playtest.md#heat-wave-rehearsal) with one constraint changed. | Does a resident switch destinations for an identifiable reason? |
| Delegation | Repeat with an idle gym and then a booked one. | Does a level 2 director ask before disrupting the booking? |
| Missed deadline | Let one player miss the market shock. | Does the caretaker preserve a meaningful decision tomorrow? |

After paper testing, trial one human and two AI leaders with distinct trade preferences. Add a four-player daily neighborhood before connecting neighborhoods to a borough. Keep the same order deadlines, public information and financial constraints for AI and people. Support phone and desktop layouts, map zoom, accessible reports and inspectable calculations. For private pass-and-play, hide each plan between turns.

For a larger world, settle local maps from a common snapshot, exchange regional demand and migration totals, and reconcile every transfer once. Preserve signed orders, escrow, random seeds and receipts so a replay cannot duplicate a payout. Test collusion, inactive leaders, leadership concentration, recovery after outages and whether smaller districts still matter before expanding the electorate.

### Tests that could change the design

- **Leadership balance.** Rotate backgrounds across identical sites and markets. Track early insolvency, viable first moves and ability to pivot after a setback. Reduce inherited advantages if one opening dominates across maps.
- **Strategy diversity.** Run economic, political, innovation, cultural and mixed strategies from each starting position. Check the other five paths individually. Require demonstrations that at least three substantially different strategies can win before expanding the league. Record which paths never become competitive.
- **Newcomer fairness.** Place a new neighborhood beside a mature supplier. Check whether the newcomer can bargain, attract customers and challenge for a title without permanent subsidies.
- **Simulation trust.** Reproduce a zero-turnout gym, an oversubscribed venue and a purchase across borders. Check person counts, seat limits, tax receipts, escrow and replay determinism. Reject impossible travel and double spending.
- **Return motivation.** After three paper rounds, ask each player what they want to find out tomorrow. Record whether the answer concerns a resident, a project or a rival. Test whether an absent player can regain control in one visit.
- **Public safety and fairness.** Provide reporting, blocking, contract history and appeals. Review repeat transfers and coordinated scoring abuse. Never let an accusation alone remove a player from competition.

### Delivery sequence

1. Run the paper economy, open event and leadership exercises. Test the championship formula on sample records before selecting final scoring targets.
2. Build the smallest playable neighborhood with a street map, autonomous residents, taxes, services, private orders, one regional market and a newspaper. Add AI personalities such as industrialist, tourism promoter, researcher and dealmaker. They must be able to refuse a deal.
3. Trial real daily play with four leaders. Add hiring, signed contracts, a rivalry, a boundary dispute, an election and one open event. Test late orders, absences and caretaker limits.
4. Connect multiple neighborhoods. Test intercity migration, higher offices, negotiated infrastructure, technology, corporate bids and enforcement. Add larger Legacy Projects only after neighboring economies support them.
5. Run a season and rollover rehearsal with early and late entrants. Measure settlement time, queue fairness, score concentration, abuse and recovery from an interrupted close. Set capacity and launch limits from measured results.

The first prototype needs to answer one question above all. **When a neighbor makes a better offer, can players understand why citizens chose it and think of more than one credible response?**
