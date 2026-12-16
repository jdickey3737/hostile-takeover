# Competitive strategy · Give a trailing neighborhood a reply

## Evidence from Fledgling build 0dd36cc

- [The journal and influence panel](../../city-grid/app.js#L267) report different windows. The journal counts all visits this round. [Promotion and influence](../../city-grid/engine.js#L169) use three rounds of visits from other towns.
- In a local engine replay against bots, seed 173, seat 0, 9% tax, no delegation, I opened the round-three gym and otherwise waited. Nobody came. Adding only a round-four festival produced 36 visits, four from rivals, $100 in visitor purchases and zero visits in rounds five and six. Closing cash fell from $31,514 to $30,255.
- [Household choices](../../city-grid/economy.js#L79) weigh attractions, distance, congestion and chance. The recorded destination label omits the competing offers. [The current winner](../../city-grid/engine.js#L459) depends on satisfaction, delivery and services. The [planned profiles](../victory.md) require influence too.

**Preserve** simultaneous private planning and the possibility that an expensive venue draws nobody. The following changes are proposals. Human reactions remain untested.

### CS-01 · P0 · Separate hometown crowds from rival visitors

A newcomer could reasonably read 36 visits as 36 visitors won from competitors. Put “32 local visits · 4 visiting · $100 visitor purchases” in the first report. Label the three-round influence share with its origin, denominator and window. Explain that one family can make several visits and that spending in the wider region falls outside the four-town comparison.

**Check** the example above reconciles to the ledger. Four of five uncoached newcomers should identify how many outside visits counted toward promotion and distinguish purchases from tax revenue.

### CS-02 · P0 · Explain a lost outing and offer a reply

An empty gym leaves players guessing what to change. Record which towns a household considered and which observable factors favored the winner. Open one example directly from the report. Offer a comparison of a $1,200 festival, a connected $1,900 park with $170 upkeep, and holding cash. Avoid forecasting turnout or revealing pending orders.

**Check** after a loss, four of five newcomers can name a rival, explain a plausible cause and plan or decline a response without coaching. If chance decided a close comparison, say so.

### CS-03 · P1 · Let a challenger measure whether visitors returned

A festival may draw a crowd once while a rival invests in parks. Today's rolling total hides that distinction. Let players follow one origin town for three closes and compare first visits, repeat households and purchases by activity. A third town may win both groups through easier transit.

**Check** replay a round-four festival, park and idle policy across matched seats with legally connected sites. One family visiting twice in one round must never count as returning next round. Verify a third destination can gain share.

### CS-04 · P1 · Explain contested land before taking a bid

[Expansion bids](../../city-grid/app.js#L131) explain premiums, but losing also disrupts construction. Mark lots reachable by multiple towns using public borders. Show a losing bidder the released cash, spent action and remaining legal alternatives.

**Check** in a tied bid, replaying the seed yields one owner. The loser pays nothing and can find another legal site or explicitly wait. Never expose an uncommitted bid.

### CS-05 · P1 · Make a shared project explicitly voluntary

Independent buyers provide no negotiation between players. Trial one joint festival. Each town reserves one action and half the posted cost. Allow a counteroffer on date or venue. Both must accept identical terms before lock. Expiry, withdrawal before lock or invalid funding releases both reservations. Settle once, then end the agreement.

**Check** silence never accepts. Repeated offers cannot transfer cash or award automatic influence. Residents can still choose a third town.

### CS-06 · P1 · Reward durable influence without forcing trade

A single successful contract retains delivery credit. Test the proposed three-close qualification rule with a minimum volume of outside visits alongside share. Guard against one visitor producing a decisive 100% and last-round deals choosing a champion.

**Check** compare an active nontrade city, an idle exporter and cooperating rivals across matched seeds. Require a viable nontrade qualification. If small cities lose despite repeat demand, replace the absolute volume floor with a population-adjusted threshold and rerun.
