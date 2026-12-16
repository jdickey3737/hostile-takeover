# How much land does the first promotion need?

[Interactive study](../../Roads.html) · [Trial geometry](../../foundation/core/scale.mts) · [Prototype rules](../../city-grid/engine.js#L126)

The [playable Fledgling prototype](../../city-grid/README.md) promotes Neighborhood to Ward at one round close with at least seven developed lots, 36 residents, 85% coverage, 62 satisfaction and $1 remaining after settlement. It also requires one specialty. Deliver ten units cumulatively, have a housing block sharing an edge with a park, or earn 20 outside visits over the last three closes. Expansion has separate requirements.

The [proposed ladder](player.md) calls the next stage Village. Its final thresholds are open. This comparison uses Ward as a benchmark and counts developed sites separately from cells. Widening a road cannot count as building more sites.

## One unit of land

Each square has the same area. A footprint includes grounds and access within the parcel. A street takes one row or column. A freeway reserves two parallel rows or columns. Sixteen cells of route length therefore use 16 or 32 cells. Both widths exclude buildings. A building needs an entrance beside a connected local street. Freeways reserve land only in this trial. Interchanges, traffic effects, construction pricing and physical distance per cell are open.

| Opening use | Footprint | Cells |
| --- | --- | ---: |
| Three blocks of three homes | Three at 3×3 | 27 |
| Town hall | 4×3 | 12 |
| Market | 4×4 | 16 |
| Basic services for 45 residents | 3×3 | 9 |
| Local street | 11×1 | 11 |
| **Total** | **Six sites and a street** | **75** |

The eight starting households occupy eight of nine homes. The one available home fits four of the six additional residents needed. The two remaining places are in occupied homes. With no departures, household splitting or redevelopment, at least one more home is needed. The smallest tested housing project adds three homes on nine cells. It can use existing frontage.

| Example without southern route | Site cells | Street cells | Total | Share of 16×16 |
| --- | ---: | ---: | ---: | ---: |
| Opening | 64 | 11 | 75 | 29% |
| Add a three-home block | 73 | 11 | 84 | 33% |
| Add four duplexes and extend the street | 76 | 14 | 90 | 35% |
| Add a three-home block, a 2×2 park and a street extension | 77 | 14 | 91 | 36% |

**84 cells is the smallest tested layout** if the existing market attracts enough visits or supports deliveries. It provides 12 homes for up to 48 residents. At 36 residents, the starting service center still covers the population. The park layout supplies a visible alternative specialty. Actual arrivals, access, trade, visits, satisfaction and cash still need to qualify in play. These examples test placement and capacity only.

Test whether the first promotion comes too easily with 172 cells still open. If so, compare a smaller allotment with the same building sizes before adjusting promotion thresholds. Keep land use visible and avoid requiring players to pave unused space.
