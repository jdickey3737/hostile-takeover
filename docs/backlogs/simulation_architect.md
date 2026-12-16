# Simulation architecture · Trusting the next turn

## Evidence from Fledgling build 0dd36cc

- The [browser save path](../../city-grid/app.js#L29-L39) loads a match and validates pending orders inside one try block. Either failure can quietly open a new neighborhood. After adding an order, the success message can immediately replace a storage warning.
- The [review screen](../../city-grid/app.js#L282-L285) predicts delegated orders separately from the [turn resolver](../../city-grid/engine.js#L464-L478). Removing one action can free enough room for Elena to spend $1,200.
- In a local simulation on seed 11, seat 0, I held taxes at 9%, skipped rounds one and two, then opened a gym in round three. Reversing only each town’s household list before that close changed local cooling visits from 16 to 19. [Shopping decisions](../../city-grid/economy.js#L79-L114) use visits accumulated so far.
- The [match log](../../city-grid/engine.js#L625) stores project names, news and selected totals. It omits the addresses and bid amounts needed to reconstruct a contested expansion.

**Preserve** the engine’s check for stale rounds and its practice of resolving a copy. They make it possible to reject invalid orders without partially changing the city. The risks to player understanding below are hypotheses pending human testing.

## Ranked work

### SA-01 · P0 · Make saved and unsaved plans unmistakable

A phone interruption could leave a player unsure whether the next round will include a new order. Show a persistent “Saved for round 3” or “Unsaved changes” beside Review. Keep the last valid match separate from the draft. Offer a retry and a way to discard only invalid orders.

**Check** a blocked storage write, a broken draft and a successful reload. A newcomer should identify the last saved round, recover the city and verify the tax and pending orders without starting over.

### SA-02 · P0 · Show what undo changes before settling

Undoing a manual gym on a heat wave with major delegation enabled can put the same gym back into the plan. Use one plan calculation for the footer, review, save and resolution. Show the before and after cost, who authorized the replacement and a one-tap veto.

**Check** that a player can remove the gym in round three, block delegation, reload and close with no gym charge. Repeat without veto and verify exactly one charge.

### SA-03 · P1 · Give every commitment a receipt

Project names alone leave players guessing which bid lost or when a tenant began serving customers. Record the round, site, quoted fee, actual charge, released reservation, decision and effective round. Let players reopen these details from the previous report during events.

**Check** two bids on one site. Show one owner, one charge and a released reservation for the loser. Verify both receipts after reload without exposing pending rival plans.

### SA-04 · P1 · Remove storage order from household decisions

The seed 11 result undermines fair comparisons. Assign visiting households a reproducible order based on match seed, round and stable identity across towns. Keep congestion responsive to earlier arrivals.

**Check** shuffled household lists and a save restored before the heat wave. Compare household destinations, receipts, attendance and taxes through round six. If arrival time becomes a deliberate rule, preserve that timestamp instead.

### SA-05 · P1 · Settle the same complete round for every player

The current local engine generates bot orders on demand. The [timed match](../two-hour-match.md) needs a shared deadline and private plan revisions. Capture each seat’s last valid acknowledged plan once. Preserve existing policies for missing submissions and leave unused actions idle.

**Check** a disconnect, duplicate confirmation and delayed edit across four seats. Every reconnect must show the same closing balances, round number and single settlement.

### SA-06 · P1 · Make the final result independently replayable

The current three-part score cannot explain a [future victory streak](../victory.md). Save the rules version, accepted orders, seed and each close’s eight measures. Show the decisive threshold and any interrupted streak.

**Check** that replaying through round 24 reproduces every qualification and final result. Alternate two paths to verify their streaks never combine. Full snapshots cost space. Keep compact receipts unless measured replay delays make periodic checkpoints worthwhile.
