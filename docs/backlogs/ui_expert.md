# Playing Hostile Takeover without a coach

Fledgling build `0dd36cc` · UI and accessibility review. I traced the controls in source. The interaction risks below are hypotheses. No players or devices were observed.

## Evidence

- The [map renderer](../../city-grid/board.js#L78) creates a button for every lot, including distant undeveloped land. Street targets are SVG paths with pointer handlers. At [home zoom](../../city-grid/app.js#L54), a 360-pixel-wide map shows eight columns. A street hit area spans about 14 pixels across.
- The [layout](../../city-grid/index.html#L17) places the map before the planning tabs. The [phone rules](../../city-grid/style.css#L92) stack them vertically. The [zoom code](../../city-grid/app.js#L46) disables native panning on the map at starting zoom.
- The [Today panel](../../city-grid/app.js#L309) gives a bulletin priority over the last journal. Opening a budget replaces the contents of the [same dialog](../../city-grid/app.js#L40).
- The [playable scoreboard](../../city-grid/app.js#L298) uses a 20-round contest. The [24-round schedule](../two-hour-match.md) and [eight dimensions](../victory.md) remain proposals.

**Preserve** the chance to inspect connected capacity and undo orders before a simultaneous close. Players should be able to verify costs while still wondering which town a household will choose.

## Ranked backlog

### UI-01 · P0 · Make a connected first street possible by touch and keyboard

A small miss on a street can open a building menu. Keyboard users have no equivalent edge control. In Streets mode, selecting a lot should offer named direction buttons at least 44 pixels tall. Highlight both addresses and announce whether they connect. Keep direct edge taps for experienced players. This adds one step but reduces precision demands.

**Check** on a 360-pixel phone and by keyboard alone. Queue a $700 street, connect a duplex, then remove the street. Both methods must show the lost connection and release the reservation.

### UI-02 · P0 · Give players a direct route between map and plan

Panning can compete with scrolling on phones. Keyboard users may traverse 1,089 map buttons before reaching Today. Add visible **My plan** and **Back to selected lot** controls. Give the map one tab stop and arrow navigation. Restore focus after redraws.

**Check** from the opening screen. Reach Today in under ten Tab presses, inspect a project, then return to the same lot. On mobile, complete the trip without dragging the map.

### UI-03 · P1 · Show the commitment before accepting an event response

The [proposal matcher](../../city-grid/app.js#L422) can suggest a gym for “Don’t open a gym.” Change **Check commitments** to **Find matching projects**. Label suggestions as optional. Separate queued orders from delegated actions and show the practice cancellation, cost and veto together.

**Check** in round three. Four of five newcomers should correctly identify whether a gym will open, cancel it and confirm the revised budget without predicting attendance.

### UI-04 · P1 · Keep the last report reachable during planning

Investigating household purchases can displace the journal. Keep **Last report** beside the round indicator, including during bulletins. Offer **Back to report** with the previous scroll position and focus. Show paid purchases separately from free visits.

**Check** after the heat wave. Within 30 seconds, find attendance and spending, inspect one household, and return to the same report entry without losing draft orders.

### UI-05 · P1 · Show both lots before reserving a condo

The [second-lot chooser](../../city-grid/app.js#L124) lists addresses above a dimmed map. Show the two-lot outline, entrance, blocking streets and one combined price. Let players change the second lot without restarting.

**Check** at City stage. Select a different adjoining lot and undo from either half. Both reservations clear, $5,100 is released once and other orders remain.

### UI-06 · P1 · Distinguish city promotion from winning

Players may confuse a promotion streak with championship progress. Label the current scoring formula explicitly. When victory profiles arrive, show each missing threshold and streak separately from development. Flag round 22 as the last possible new streak under the proposed schedule.

**Check** with a late-game scenario. Four of five players should name a viable path and explain why two different profiles cannot share a streak.

### UI-07 · Deferred · Review icon clarity on phone and desktop

Inventory map symbols, building choices and action icons once the opening screens are ready. Check whether players can distinguish a building from an action, a planned project from an active one, and a warning from a blocked order.

**Check** at actual map and toolbar sizes. Ask newcomers what each icon means and what will happen when they select it. Record confused pairs. Verify readable labels, accessible names and cues that work without color before choosing replacements.

**What could change the ranking** — If first-time phone players consistently move between planning and map without hesitation but miss a delegated commitment, advance UI-03 ahead of UI-02. Retain keyboard access regardless.
