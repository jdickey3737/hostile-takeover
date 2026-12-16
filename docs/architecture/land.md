# How much land does the first promotion need?

[Interactive study](../../Roads.html) · [Trial geometry](../../foundation/core/scale.mts) · [Prototype rules](../../city-grid/engine.js#L126)

The [playable Fledgling prototype](../../city-grid/README.md) promotes Neighborhood to Ward at one round close with at least seven developed lots, 36 residents, 85% coverage, 62 satisfaction and $1 remaining after settlement. It also requires one specialty. Deliver ten units cumulatively, have a housing block sharing an edge with a park, or earn 20 outside visits over the last three closes. Expansion has separate requirements.

The [proposed ladder](player.md) calls the next stage Village. Its final thresholds are open. This comparison uses Ward as a benchmark and counts developed sites separately from cells. Widening a road cannot count as building more sites.

## One unit of land

Each square has the same area. A footprint includes grounds and access within the parcel. A street takes one row or column. A freeway reserves two parallel rows or columns. The three-cell northeast segment takes three cells as a street or six as a freeway. It demonstrates land use only and is separate from the local network. Both widths exclude buildings. A building needs an entrance beside a connected local street. Freeways reserve land only in this trial. Interchanges, traffic effects, construction pricing and physical distance per cell are open.

| Opening use | Footprint | Cells |
| --- | --- | ---: |
| Three blocks of three homes | Three at 3×3 | 27 |
| Town hall | 4×3 | 12 |
| Market | 4×4 | 16 |
| Basic services for 45 residents | 3×3 | 9 |
| Local street network | 11 cells, one wide | 11 |
| **Total** | **Six sites and a street** | **75** |

The eight starting households occupy eight of nine homes. The one available home fits four of the six additional residents needed. The two remaining places are in occupied homes. With no departures, household splitting or redevelopment, at least one more home is needed. The smallest tested housing project adds three homes on nine cells. It can use existing frontage.

| Example without northeast segment | Site cells | Street cells | Total | Share of 12×12 |
| --- | ---: | ---: | ---: | ---: |
| Opening | 64 | 11 | 75 | 52% |
| Add a three-home block | 73 | 11 | 84 | 58% |
| Add four duplexes and extend the street | 76 | 12 | 88 | 61% |
| Add a three-home block, a 2×2 park and a street extension | 77 | 12 | 89 | 62% |

**84 cells is the smallest housing layout tested for growth.** Add four cells for a regional road connection to attract outside shoppers, bringing the total to 88. It provides 12 homes for up to 48 residents. At 36 residents, the starting service center still covers the population. The park layout supplies a visible alternative specialty. Actual arrivals, access, trade, visits, satisfaction and cash still need to qualify in play. These examples test placement and capacity only.

**Starting allotment.** Each neighborhood begins on a 12×12 grid with 69 cells open. The three-home block leaves 60 cells open. The duplex option leaves 56 and the park option leaves 55. Both require one extra street cell. The amount of open land alone cannot establish whether another project fits. Its shape and access matter.

## Regional access and competition

Open **Region** to compare the compact 34×30 map and the 39×39 alternative. Both use four 12×12 neighborhoods. The compact layout leaves a six-cell strip between east and west neighbors. A central highway links two outer highways, keeping this strip available for expansion. The 15-cell comparison uses a central crossing. The two layouts vary both spacing and highway position, so the comparison does not isolate spacing alone.

**Amber cells** are reachable from two original boundaries in four outward steps, excluding highways and reserved approaches. The compact map has 48 such cells, 24 per pair of neighbors. The wider comparison has none at that reach. These are potential disputed sites. This preview grants no ownership and imposes no expansion speed. Both straight and winding routes reserve two cells across. A bend uses a 2×2 turn with overlapping pavement counted once.

**Build access road** extends the local street four cells to the south edge and leaves 65 cells open. The road alone cannot carry regional traffic. Select a west or east on/off ramp beside the highway. A confirmation explains the risk of losing residents and spending. Cancel keeps the road. Each ramp pair reserves two adjacent public approach cells beside existing freeway pavement. The reserved public corridor adds no local land charge. Southern towns are rotated on the map. The northeast road-width strip has no interchange. The browser controls compare proposed layouts. Removal there edits a preview only.

**Activity** uses occupied dwellings from the opening or challenge result. Each marker represents one home. A filled marker means occupied. Traffic counts one traversal per sample journey through each street cell. Darker warm colors indicate greater use relative to this view. The map reports observed sample loads, without assuming congestion. Toggle the two sample tenants to compare visits to a market with an empty hall.

The preview assumes Millbrook and Fairview have connected and Northgate has stayed local. A route gives a household access in either direction. It creates no automatic visits, income or new residents. The simulation checks regional routes for shopping and moving and checks the local entrance for each destination. The same market can receive visitors while its own residents shop elsewhere. The region has no modeled congestion, freight routing, commuting limits or automatic annexation yet. See the [takeover proposal](takeover.md).
