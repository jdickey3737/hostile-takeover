# Playtest research · Can players learn from a setback?

## Evidence from Fledgling build 0dd36cc

- The [opening guide](../../city-grid/README.md) gives 30 people nine homes with 36 places. Only one home is vacant. The [household simulation](../../city-grid/economy.js) requires an entire household to fit a vacant unit.
- The [proposal field](../../city-grid/app.js) matches keywords, including words inside a refusal. The round review can include a delegated gym order. Players have several chances to misunderstand what they committed.
- The [engine](../../city-grid/engine.js) awards a citywide heat benefit for opening the gym even if nobody attends. Household destinations depend on competing attractions, travel and crowding.
- The current 20 untimed rounds score service, satisfaction and deliveries. The [two-hour schedule](../two-hour-match.md) and [eight victory dimensions](../victory.md) remain proposals.

**Preserve** the possibility of an empty gym. Uncertainty gives rivals room to surprise each other. Whether newcomers can distinguish a calculated risk from a broken rule remains untested.

## Ranked experiments

Use consenting volunteers and anonymous task notes. Record device, relevant game experience, first wrong turn, elapsed time, outcome and any help. Stop when requested. Score assisted completions separately. All thresholds below are proposed pilot decisions. No human results are available.

### PR-01 · P0 · Test whether newcomers can connect a home

A player may mistake a spare bedroom for a vacancy or place a duplex beyond the road network. Give six newcomers the same fresh neighborhood on seed 173, three on phones and three on desktop. Say “Make room for two more families to move in. Show me your plan before committing.”

**Check.** Within four minutes, five of six should submit connected housing and explain why move-ins remain uncertain without coaching. Accept transit or streets. If two miss the same connection, test a frontage highlight before adding a tutorial.

### PR-02 · P0 · Catch unintended commitments before resolution

Start at round three with delegation enabled at level three. Ask “Respond to the heat without opening the gym. Tell me what the city will spend.” Observe independently whether players discover the delegated order, veto it and understand which costs are certain.

**Check.** All six should avoid an unwanted gym and five should identify the correct new spending before resolution. Any unwanted purchase triggers a review of the confirmation screen. Retest on fresh participants.

### PR-03 · P1 · Test whether explaining a rival visit changes the next move

Give 12 newcomers the same empty-gym report. Randomly show half one additional line explaining a recorded household choice. Verify the explanation against the simulation first. Say “Stop whenever you like, or play through round six.”

**Check.** Count voluntary round-four commitments. Retest if the explanation produces at least two more commitments without pushing median planning past four minutes. Ask “What influenced your decision?” If comprehension rises but follow-through stalls, investigate the available responses.

### PR-04 · P1 · Separate planning time from time spent finding controls

Untimed bot matches cannot establish human pacing. Once simultaneous play is available, run four tables of four, split evenly between the proposed 24-round and 20-round schedules. Balance experience across tables. Include setup and results.

**Check.** Aim for completion within 120 minutes and fewer than one in ten missed deadlines. Record waiting and navigation separately. Longer turns help deliberation but increase waiting. Fix repeated navigation failures before extending deadlines.

### PR-05 · P1 · Verify that players can switch victory paths

The current score cannot test profile comprehension. Use paper standings at minute 87 with two plausible paths. Then remove a qualifying condition from one path. Ask “What could still win this match, and by when?”

**Check.** Five of six players should identify another route and the round-22 deadline for starting three consecutive qualifying closes. After implementation, replay matched starts with trade and nontrade strategies. Require a demonstrated win through each before claiming both viable.

### PR-06 · P2 · Rank fixes by observed harm

A dramatic complaint can overshadow repeated quiet confusion. Review the task notes after each pilot. Rank irreversible mistakes first, blocked tasks second and recoverable delays third. Within each tier, count affected players once per issue and compare devices separately.

**Check.** Have two observers independently classify six sessions. Reconcile disagreements before choosing one fix. Drop a proposed hint if fresh players already succeed and the hint slows them down.
