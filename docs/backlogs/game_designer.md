# Game designer · Give every round a reason

## What the current build shows

- In Fledgling at 0dd36cc, the [founding brief](../../city-grid/app.js#L83) offers streets, housing and a buyer agreement. The [starting population](../../city-grid/README.md#follow-the-money) occupies eight homes. Six spare places leave room for just one incoming household.
- The [heat wave report](../../city-grid/engine.js#L576) counts visits, but the heat penalty falls whenever the gym opens. The [household budget](../../city-grid/economy.js#L77) adds the same utility surcharge regardless of attendance.
- [Events](../../city-grid/engine.js#L38) repeat on fixed turns. [Winning](../../city-grid/engine.js#L459) still gives delivery one third of the score. The [two-hour clock](../two-hour-match.md) and [victory profiles](../victory.md) are proposals.

**Preserve** the pleasure of discovering that a household chose a rival despite your investment. A player should know what they bought and still wonder who will come. The following risks are design judgments pending human tests.

## Ranked experiments

### GD-01 · P0 · Make the first decision about a neighborhood need

A newcomer can build housing without realizing the difference between spare beds and vacant homes. Test an opening summary that pairs one vacancy with the empty market hall. Offer two questions, “Where could another family live?” and “Where will residents shop?” Link each to existing planning tools. Keep every action available. Cut the long opening walkthrough.

**Check** that four of five newcomers can choose a goal, queue a legal response and explain what they postponed within four minutes without help. If everyone follows the first link, reverse the order and retest.

### GD-02 · P0 · Make an empty gym an honest risk

The current satisfaction benefit can make an empty gym look successful. Test relief based on residents who actually cooled off, including those who traveled elsewhere. Before commitment show the $1,200 cost and lost action. Cut the canceled practice warning until practice has a consequence. Keep rival orders and exact turnout hidden.

**Check** two identical openings with different rival responses. Zero attendance anywhere should yield zero cooling relief. Players should explain a loss without knowing the rival's move beforehand.

### GD-03 · P1 · Give a losing player a next move

A report of money leaving town offers little guidance about how to respond. Let players revisit one household's recorded destination and observed travel conditions through round six. Someone who lost visitors could try a festival, invest in a permanent park or save cash. Defer loyalty points and revenge bonuses.

**Check** whether more players can independently name a rival and try a plausible response than with the current report. Drop the follow-up if it only generates extra taps.

### GD-04 · P1 · Vary the second act without moving the goalposts

A fixed calendar rewards memorization. Keep the first heat wave for learning. Shuffle later incidents within shared windows, with equal notice for everyone. Cut extra headlines until existing events produce distinct responses.

**Check** that replaying a seed reproduces the same calendar. Across three different calendars, ask returning players which earlier investment they reconsidered and why. Retain fixed timing if variation mostly causes unavoidable losses.

### GD-05 · P1 · Give the leader a reason to keep playing

A completed contract can retain full delivery credit indefinitely. Test the proposed eight minimums and independent three-close streaks using recent influence. Remove permanent delivery credit from the victory calculation. Let a leader defend repeat visits while a trailing city improves living conditions without signing a contract.

**Check** paired runs with the [idle opening](../../city-grid/review-openings.cjs). Demonstrate a viable nontrade victory and a successful midgame switch. Reject any revision that simply forces identical maintenance actions every turn.

### GD-06 · P1 · Make the final comeback deadline visible

A player starting a streak in round 23 cannot finish by round 24. Show the last viable start before round 22, active streaks and the published fallback if nobody qualifies. Cut overtime and mandatory endgame ceremonies.

**Check** at minute 87 that a trailing player can identify one achievable route without coaching. Rehearse a broken streak, simultaneous qualifiers and no qualifier. Players should predict eligibility correctly and see a winner within two hours.
