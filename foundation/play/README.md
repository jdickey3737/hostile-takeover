# Play Elm Heights

Open [Play.html](../../Play.html) in a browser. Choose up to three orders, review cash and deadlines, then end the month. Plans and committed inputs are saved locally and replayed on reload. Restart replaces the local save with a new seed. There is no sign-in or shared server. The first seed is 42.

| Action group | Available in this rehearsal | Later possibilities |
| --- | --- | --- |
| Build | Three homes, four duplexes, park | Upgrades and redevelopment |
| Transport | Multi-cell streets, access road and a west or east highway ramp | Bus service on existing roads, then dedicated rail |
| City Hall | Wage tax, month-three cooling response, budget review | Staff, services and delegation |
| Business | Merchant bid and supply guarantee, fallback co-op | Incentives, trade and leases |
| Rivals | Sponsor temporary access to Northgate | Negotiations and territorial challenges |

Orders in all groups use the same three actions. Tax adjustments are free in this experiment. A street takes one close. Homes, parks, co-op leases and ramps take two. Duplexes take three. Every layout includes one connected Market Hall storefront at A1–D4. Tap its status to inspect the site. The market bid resolves at the first close and the chosen grocer trades from month two. Paid projects cannot be canceled after the close. Choose East Meadow, West End or South Green at startup or Restart. Each layout has the same budget, residents and 69 vacant cells. Four of those cells at D9–D12 are kept clear for highway access.

Select homes (3×3), duplexes (4×3), a park (2×2) or a street (one cell wide). Tap the grid or drag the footprint. Rotate a building with R or the Rotate button. Arrow keys move one cell. The entrance dot must be next to a connected street for the site to operate. Amber warns of idle upkeep. Red blocks placement. Use Edit site to revise an order before ending the month.

Goals & requirements checks the practice goal and Northgate challenge against the current game. The [earlier Ward benchmarks](../../docs/architecture/land.md) are shown as provisional Village targets. Satisfaction and promotions are outside this rehearsal.

Use the Grid for proposed sites, Activity for actual trips and homes, Region for rival conditions and Reports for settled results.

**Scope.** This uses one project per building type, three computer-controlled rivals, fixed service capacity and simplified household and merchant choices. A seeded preference draw breaks close choices. The three starting housing blocks contain six households of four and two of three per town. A family can move only to a connected, fitting unit and sits out the next migration. Each town admits and sends at most one family per month. The merchant compares occupied households and a four-household guarantee bonus. Jobs depend on shop sales, park operation and visitor purchases. Employers use an external funded account. One-time contracts and escrow are excluded from monthly net. The service center can provide cooling for the heat wave. Its attendance depends on household choices. No generated narrative or online multiplayer is required.

Run `node foundation/play/build.mts` with Node 26 to recreate the offline page. The packager includes the local simulation modules, their test scenario, the shared 3D renderer and the map drawing helpers in Roads.html. Run `node --test city-grid/engine.test.js foundation/test/*.test.mts` for tests. The browser saves the seed, monthly orders and tax decisions, plus the pending draft. Its checksum supports deterministic local replay only. There is no production authentication.

**Extend street** opens the current street plan. Tap or drag to add cells anywhere, including separate branches. Begin on a selected cell to erase. With the grid focused, use arrows and Space to toggle cells. All selected cells take one action together at $700 per cell. Review the total and confirm to update the draft. Cancel keeps the previous selection. Remove street plan drops the entire pending order.
