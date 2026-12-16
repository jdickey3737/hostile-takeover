# Winning through influence

The [two-hour match](two-hour-match.md) is the first target for these profiles.

**Current design decision.** Every winning city must meet minimum standards in all eight dimensions. Players can pursue several paths at once and switch strategies without declaring a specialty. No office, persona or specific trade contract is mandatory.

This replaces the [original v1.0 championship formula](game-design-v1.0.md#winning-a-season) for future playtests. The playable City Grid build still averages satisfaction, contract fulfillment and service coverage.

## What the city earns

Use a 0–100 scale for each dimension. The [15 citizen factors](game-design-v1.0.md#how-residents-decide) guide household decisions. The city's record comes from the resulting outcomes and public accounts. A school can improve education, but innovation credit requires evidence that people gained or used skills.

| Dimension | Evidence to measure |
|---|---|
| Economic prosperity | Employment, sustainable operating income and debt burden. Domestic commerce can support a strong economy. |
| Quality of life | Resident satisfaction across household groups, including affordability, health, safety and trust |
| Population | Occupied homes, net migration and retention. Empty construction earns no growth credit. |
| Cultural appeal | Participation in recreation and cultural events, repeat attendance and visitor spending |
| Regional influence | Share of neighboring towns’ away trips, sustained cross-border reliance and fulfilled partnerships |
| Infrastructure | Completed trips, congestion, road safety and reliable service access |
| Resilience | Continuity during disruptions, recovery time and tested reserves. Use readiness measures in quiet seasons. |
| Innovation | Skills acquired, skilled jobs filled and measurable improvements from adopted technology |

Keep each observation attributable. A rival's resident attending a concert contributes to cultural participation. Regional influence depends on how often that town chooses this city across competing destinations. Count the ticket sale once in the accounts.

## Victory profiles

Each row is a complete set of minimums. These numbers are **playtest proposals**. The six specialist examples and Balanced City leave room to test dedicated infrastructure and resilience paths later.

| Profile | Economy | Life | Population | Culture | Influence | Infrastructure | Resilience | Innovation |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Economic Powerhouse | 90 | 50 | 60 | 40 | 75 | 70 | 65 | 60 |
| Most Livable | 55 | 90 | 50 | 65 | 50 | 75 | 75 | 55 |
| Megacity | 70 | 60 | 90 | 55 | 65 | 85 | 60 | 55 |
| Cultural Capital | 65 | 70 | 55 | 90 | 75 | 65 | 50 | 50 |
| Regional Leader | 75 | 60 | 65 | 75 | 90 | 65 | 70 | 55 |
| Innovation Hub | 70 | 70 | 50 | 50 | 65 | 70 | 65 | 90 |
| Balanced City | 80 | 80 | 80 | 80 | 80 | 80 | 80 | 80 |

## At each round close

1. Resolve simultaneous plans, citizen decisions, migration and accounts. Use the same closing record for every path and every player.
2. Check the minimum development stage and financial solvency. Compare each dimension against its minimum. Extra points in one dimension cannot cover a deficit in another.
3. Track consecutive qualifying closes separately for each profile. Require three in a row. A miss resets only the affected streaks. Keep the scheduled end of the competition.
4. Show all eight scores, each profile's requirements met, current streak and remaining gaps. Explain which observed changes moved the scores. Players can inspect results without seeing the exact future payoff of a decision.

**Example.** A city scores 91, 72, 64, 51, 73, 82, 70 and 84 in table order. Economic Powerhouse needs two more influence points. Innovation Hub needs six more innovation points. Both are at 7/8. Neither has started a streak. If influence reaches 75 and stays there while the other requirements hold, the city qualifies for Economic Powerhouse on the third close.

## Decisions to test before changing the winner

Use the [paper-test policy](architecture/simulation.md#winning-and-development-are-separate) for qualification, insolvency, ties and the provisional fallback. This is a test policy pending evidence. The [four-round opening rehearsal](architecture/build-plan.md) has no champion.

- Publish the scale for each measure, minimum stage and solvency test. Verify that a small, prosperous city can win without signing an export contract.
- Compare qualification rates across seeds and seats. Test whether a city's size, a rare crisis or one starting advantage dominates any path.
- Decide whether an earned qualification expires before season end. Publish a difficulty-adjusted comparison for multiple qualifiers, an exact tie rule and a fallback when nobody qualifies. A city qualifying on several paths enters the final ranking only once.
- Replay the same match with a midseason change of strategy. Confirm that earned city improvements persist and that alternating two paths cannot combine their streaks.
