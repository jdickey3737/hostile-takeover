# Statehood

Nick’s original competitive city-builder proposal · December 15, 2026 · Working title

## Concept

Build a competitive, turn-based city-building strategy game called Statehood (working title). Two to four players each start as the leader of one small neighborhood. All starting neighborhoods touch each other on one shared map.

Each player grows from Neighborhood to City to County to State. Players never raise armies. They compete through economics, trade and quality of life, and can also play dirty with hostile takeovers and a black market. The highest final score wins.

## Rounds

One round is one year, and every player plans at the same time. Each round has three phases:

1.  Plan: build, set the budget and taxes, choose how to supply each service, research, make or answer trade offers, and launch takeovers or black-market operations.
2.  Resolve: the shared market sets prices, income and costs are paid, people and businesses move, and events fire.
3.  Report: a newspaper front page shows price changes, events and who leads each ranking.

Each player gets 3 actions per round at Neighborhood tier, 4 at City, 5 at County and 6 at State. An action is one build, one new policy, one research project, one contract offer or one takeover. Changing tax rates and answering offers are free.

A standard game lasts 40 rounds and a short game lasts 20. Autosave at the end of every round.

## Growth tiers

The player's decisions, costs and map zoom must match the size of the area they run. A player moves up a tier when population and approval both pass that tier's threshold.

| Tier | Money scale | What the player decides |
|---|---|---|
| Neighborhood | Thousands | Place single lots: houses, corner shops, a playground, a community garden. Fix streets. Hold block events. |
| City | Millions | Zone districts. Run departments: parks and recreation, sanitation, police and fire, transit. Set property and sales tax. Build a water plant, city dump or arena. |
| County | Hundreds of millions | Plan towns and land use. Build highways, a landfill, a regional power plant, a hospital, a community college, fairgrounds. Annex unclaimed land. |
| State | Billions | Set income and business tax. Build interstates, universities, a nuclear plant, an airport, a port, state parks. Pass laws. Offer incentives to attract companies. |

When a player moves up, the map zooms out and the lower tier runs on standing policies the player sets, such as "keep all parks at standard upkeep". A player running a state never places single houses. Players can be on different tiers at the same time.

## Starting setup and balance targets

Use these starting values, and tune every other number in the game to hit the targets.

| Item | Starting value or target |
|---|---|
| Map | A square grid of parcels, about 40 × 40 for four players. Starting neighborhoods are 4 × 4 blocks placed next to each other at the center. All other land is unclaimed. |
| Starting state | $50,000 cash, 200 residents, 60% approval, every service bought from the Public |
| Taxes | Each tax rate runs from 0% to 15%. Higher rates raise income but lower approval and push residents and businesses out. |
| Public prices | The Public sells each service at 130% of its market index and buys spare capacity at 60% |
| Owned facilities | At full use, a unit costs about 70% of the index including upkeep. A facility pays back its build cost in about 8 rounds and loses money below half use. |
| Tier pace | A well-run player reaches City near round 8, County near round 18 and State near round 28. Halve these for a short game. |
| Black market payout | One operation level pays about as much per round as the best legal building of that tier |
| Round length | A human player's Plan phase takes 1 to 3 minutes |

## Six pillars

Every player manages six linked areas, and each one depends on the others.

- Industry: factories, farms and processing. Makes goods and jobs. Needs power, water and freight. Causes pollution.
- Commerce: shops and offices. Earns sales tax. Needs population, goods and road access.
- Entertainment: parks, recreation centers, venues and tourism. Raises approval and draws paying visitors, including from other players' land.
- Infrastructure: roads, power, water, waste and transit. Sets the capacity limit for everything else. Skipped maintenance causes breakdowns.
- Economics: taxes, budget, bonds, debt, credit rating and trade contracts.
- Research: a technology tree that unlocks better buildings, lower costs and special abilities.

## Services: make, buy or sell

Every service can be supplied three ways, and the player picks one per service each round. The services are power, water, waste, transit, parks and recreation, safety, health and education.

1.  Buy from the Public, which is the rest of the world. Always available with no upfront cost, but the highest price per unit.
2.  Build and run it. High upfront cost plus yearly upkeep, but a lower cost per unit. It can also earn money: park fees, recreation programs, dump tipping fees, power sales.
3.  Contract with another player at any price the two agree on.

Owned facilities have a capacity. Spare capacity can be sold to other players, or back to the Public at a low wholesale price. The Public always sells high and buys low, so two players who trade directly both do better.

Bigger facilities unlock at higher tiers and cost less per unit: city dump, county landfill, regional power plant, nuclear plant. A dump or power plant lowers land value and approval nearby, including across a neighbor's border.

Construction and abilities follow the same make, buy or sell rule:

- Construction: every build uses crew time. Hire Public contractors, whose price rises when many players are building. Or own a public works department and rent idle crews to other players.
- Abilities: special powers such as fast permits, eminent domain, grant writing and tourism campaigns. Buy a single use from the Public, unlock one for good through research, or license one from a player who owns it.

## Shared market

All players and the Public share one market, so every player's choices move prices for everyone. Track a price index for each of these: energy, water, building materials, manufactured goods, retail demand, tourism demand, labor and interest rates.

Each round, price = base price × (total demand ÷ total supply). Limit the change to 15% per round so prices trend instead of jumping.

Demand is a shared pool. Visitors and shoppers in the region are split among players by the size and quality of what each offers. If every player builds entertainment, each gets a small share and earns little. If only one player builds industry, goods prices are high and that player profits.

Show a market screen with current prices, trend arrows and a forecast for next round. World events shift the indexes: recession, energy crisis, drought, tech boom, tourism craze, federal grant program. Announce each event one round before it lands.

## Trading between players

Players trade through contracts. A contract names a service or resource, a quantity, a price per round and a length in rounds.

- Breaking a contract costs a cash penalty and lowers a public reputation score. Low reputation raises that player's interest rate.
- Players can also license abilities, rent construction crews, lend money, and sell land, buildings or whole facilities to each other at any agreed price.
- Players can co-fund joint projects, such as a regional airport, that pay each funder by share.

## Hostile takeovers

From City tier up, a player can force the purchase of another player's land or building by paying a premium. The owner cannot refuse.

- Target: any parcel, building or facility that touches the buyer's border. A player's town hall or capitol and any finished Legacy Project cannot be taken.
- Price: every parcel and building shows a public assessed value. The takeover price is assessed value × (1.5 + local approval). Approval runs from 0 to 1, so the price is 1.5 to 2.5 times assessed value, paid in full to the owner.
- Notice: the takeover is announced in the newspaper and completes at the end of the next round. The owner can spend that round raising local approval to push the price up. The buyer pays the price as it then stands, or cancels and pays the owner a 10% fee.
- What transfers: the land, the building, its residents and businesses, and any service contracts it supplies.
- Backlash: the buyer loses reputation, and approval in the taken area starts low for 3 rounds.
- Limits: one hostile takeover per player per round. A player cannot lose more than 10% of their land to takeovers in any 5 rounds.
- Scale: at City tier a takeover covers one lot or building. At County tier it covers a district or facility. At State tier it covers a whole town or regional facility.

## Black market

From City tier up, a player can secretly run black-market operations for fast, untaxed cash that damages the land hosting them. The operations are drug trade, smuggling, illegal gambling and illegal dumping. Each runs at level 0 to 3, set during the Plan phase.

- Income: each level pays hidden cash every round. Black-market demand is a shared pool like the legal market, so payouts drop when several players run the same operation.
- Location: the owner runs each operation on their own land or pushes it onto a neighboring player's land. The land that hosts it takes the damage.
- Damage: crime rises. Property values and property tax income fall. Workers produce less, so industry and commerce earn less. Health and approval fall, and residents and businesses move away. Damage grows each round an operation runs and fades slowly after it stops.
- Heat: each operation level adds 2 Heat to its owner per round, and Heat drops by 5 in any round with no operations. Heat is the percent chance of a federal bust each round. Safety spending by the host player raises that chance for operations on their land.
- Bust: the owner pays a fine of twice what the operation has earned, loses approval and reputation, and every player learns who ran it. If it ran on another player's land, half the fine goes to that player.
- Secrecy: operations and their income are hidden from other players. The newspaper reports rising crime by area but not the source.

## Land, citizens and approval

Players compete for land and people, not just money.

- Land: the map has unclaimed land between and around the players. Players buy or annex parcels to grow, and land is limited.
- Starting advantage: each starting neighborhood has a different natural strength, such as riverfront, rail line, near downtown, near a college or hilltop.
- Migration: citizens and businesses move toward better jobs, lower taxes and higher quality of life, including across player borders.
- Approval: each player has an approval rating. Every 5 rounds there is an election, and a player who loses it gets only half their actions next round.
- Border votes: a border district with very low approval may vote to join a neighboring player.
- No elimination: a player who runs out of money takes a high-interest Public bailout loan and a score penalty.
- Catch-up: the smallest player receives federal grants, and larger territories pay rising administration costs.

## Ending and scoring

The game ends after the final round, or three rounds after any player finishes a Legacy Project. Legacy Projects are very expensive State-tier builds, one per pillar: megaport (Industry), global headquarters district (Commerce), World's Fair (Entertainment), high-speed rail network (Infrastructure), financial exchange (Economics), national research lab (Research).

Final score comes from seven categories. In each one, players earn points by rank: 10 for first, 6 for second, 3 for third, 1 for fourth.

| Category | What is measured |
|---|---|
| Wealth | Cash plus building value minus debt |
| Population | Total residents |
| Quality of life | Approval, health, education, low crime and clean environment |
| Economic output | Yearly income from industry and commerce |
| Culture and tourism | Yearly visitors and landmarks built |
| Innovation | Technologies researched and licenses sold |
| Trade | Value of services and goods sold to other players |

Then apply bonuses and penalties:

- Add 8 points for a finished Legacy Project.
- Add up to 8 points for a secret Legacy Goal dealt to each player at the start. Examples: end with the lowest pollution, supply power to every other player, never raise any tax above 8%, complete three hostile takeovers, finish without ever running a black-market operation.
- Subtract 5 points for each crisis at game end: blackouts, an unpaid bailout loan, approval under 30%, or a federal bust in the last 5 rounds.

Publish interim rankings every 10 rounds and pay a small cash award to each category leader.

## Players and opponents

Support two to four players, starting with one human against AI opponents. Give each AI a personality that sets its strategy: Industrialist, Tourist Town, Tech Hub, Tax Haven, Raider, Kingpin or Balanced. The Raider favors hostile takeovers and the Kingpin favors the black market. AI opponents must propose, accept and reject trades. Add pass-and-play on one device as an option.

## Interface

- Main map: top-down or isometric 2D, each player's land in its own color, zoom matched to the player's tier.
- Panels: budget and taxes, services (make, buy or contract for each), market, trade offers, takeovers, research tree, rankings, and a black market panel hidden from other players.
- Newspaper: the end-of-round report with headlines on prices, events and leaders.
- Breakdowns: tapping or hovering on any number shows what it is made of.
- Controls: everything works with both mouse and touch.

The game runs in a web browser on phones and computers. Use flat-color tiles and simple icons that need no outside art files.

## Build order

Build and test in stages, and give me a playable version after each one.

1.  Neighborhood tier with one human and two AI players: placing buildings, budget, taxes and round resolution.
2.  Shared market with price indexes, plus buying each service from the Public or building it.
3.  Player contracts and AI trading.
4.  City tier and the move-up transition, then County, then State.
5.  Research, abilities, events, elections and migration.
6.  Hostile takeovers and the black market, with AI players using both.
7.  Legacy Projects, secret Legacy Goals, final scoring and the end screen.

After each stage, list what is finished and what is still a placeholder.
