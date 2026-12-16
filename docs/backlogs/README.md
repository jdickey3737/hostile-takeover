# The first six rounds without a coach

**Start with one playable decision.** Can a new player make room for two families, see whether their plan works and explain why nobody is guaranteed to move in? Then test an event where the player knows the cost but has to guess what people will choose.

[Download the searchable review board](https://github.com/jdickey3737/hostile-takeover/raw/refs/heads/main/docs/backlogs/review-board.html) and open it in a browser. Filter by reviewer, priority or phrase. The board is a snapshot of the ten editable backlogs below. Use the item IDs when discussing or tracking changes.

## What we reviewed

Ten independent AI reviews of [Fledgling at 0dd36cc](https://github.com/jdickey3737/hostile-takeover/tree/0dd36cc153cf9adec6390e90f656f60bc9e0ed6f/city-grid) produced 60 recommendations. The 20 P0 items affect a credible uncoached playtest. The 35 P1 items matter before competitive release. Five P2 experiments can wait. The reviewers often describe the same problem from different angles. **Build the shared fixes once.** Priorities below combine them into a suggested sequence. No change is approved or implemented by this review.

The [shared brief](../review-brief.md) puts intuitive play first. The playable build lasts 20 untimed rounds with local opponents. The [two-hour game](../two-hour-match.md), simultaneous human play and [eight victory dimensions](../victory.md) are targets. No human playtests were conducted. The thresholds below are proposed decision rules for a small pilot.

## Suggested build order

### 1. Give the first turn a purpose

- [ ] Lead with “One empty home. Your market has no retailer.” Offer **Make room for families** and **Attract a shop**, plus the full map. Rotate the order during testing to detect whether the first link is steering everyone.
- [ ] Show homes, people and service limits separately. Example after an idle opening — “All nine homes occupied. Four beds available inside occupied homes. A new household needs a vacant unit.” Use the actual numbers for each match.
- [ ] On a chosen lot, offer **Show connections**. Highlight valid edges, the buildings they serve and any lost access after undo. Keep street and lot controls visually distinct. Allow one map tab stop, arrow navigation and a shortcut to the plan.

**Evidence.** In 48 idle openings the ninth home filled by the first close while population stayed below 36. On a 319 × 713 browser viewport I saw competing plus signs on streets and lots. The map exposed 1,089 lot buttons and no keyboard focus on street paths. A street target spanned about 13 pixels across at home zoom. The map toolbar overlapped the zoom controls. Check that every control remains reachable at 319 and 360 pixels.

**Pass.** Five of six newcomers plan connected housing within four minutes and can say why arrivals remain uncertain. One reproducible solution is the G26–H26 street and H26 duplexes. It costs $2,500, two actions and one lot. The plan supports 60 housing places and 80 trips, with services limiting growth to 45. Accept other legal plans.

Related items · GD-01, GP-02, MS-02, UI-01–02, UP-01–03, PR-01.

### 2. Make commitments unmistakable and reversible

- [ ] Use one review for manual, delegated and saved orders. Show the author, immediate cost, upkeep, future obligations and what undo would restore. Keep unsaved changes visible after a failed save.
- [ ] For a new Metro Retail offer, show “$600 now. Up to $1,650 more if all 30 units are missed in rounds 2–4. Maximum loss $2,250. A tenant may choose another town.” Recalculate for shorter contracts and reduced fees.
- [ ] Label event text search **Find matching projects**. A suggestion neither commits an order nor vetoes an official. Keep the option to do nothing.

**Pass.** With major delegation on, all six players can decline the gym without an accidental $1,200 charge. Five can state the revised spend. After reload, the plan and settlement agree. Blocked saves preserve the last valid match.

Related items · GP-01, BP-01, EC-02, MS-03, UI-03, SA-01–02, PR-02.

### 3. Make the result worth investigating

- [ ] Before writing explanations, give household decisions a stable order independent of storage and record the alternatives actually considered. Test cooling relief against use. Preserve the chance that an expensive gym is empty. If residents use a rival's gym, separate their relief from the host's attendance.
- [ ] Keep **Last report** accessible through events. Start with one fact, let the player trace it and return to the same place. In one festival run 36 visits meant 32 local visits and four from rivals. The $100 in visitor purchases was spending. Only the sales tax reached the treasury.
- [ ] For a household that shopped elsewhere, show the destination, a recorded reason and one relevant comparison. If the data only identifies a destination, say so. Keep future attendance and other players’ pending orders private. Offer existing responses including holding cash.

**Pass.** A player can identify the rival, distinguish free visits from paid purchases and describe a plausible next move. Reversing stored household order produces identical results. Run the [optional explanation pilot](playtest_researcher.md) separately from changes to the underlying simulation.

Related items · BP-02, EC-01, EC-04, CS-01–03, GD-02–03, UI-04, SA-03–04, PR-03.

### 4. Make progress and recovery legible

- [ ] Explain the score players see today. A 10/10 first shipment earns zero delivery points until 20 units come due. Show “100% fulfilled · 10 more units due to qualify.” Do not add a tutorial for a score about to change.
- [ ] Separate free cash, grants and recurring income. Show the balance used for expansion readiness, a route to reconnect a stranded building and why the last bid lost. Make the grounds for a comeback visible before players commit.
- [ ] Before a competitive release, compare the [idle opening](../design-review.md) with active domestic and trade strategies. Prove both can win. Keep stage unlocks separate from victory. Rehearse simultaneous qualifiers, no qualifier and a late switch. A new three-close streak must begin by round 22 in the proposed 24-round format.

**Pass.** A player can explain the current score and identify a remaining path to victory or accurately say why none remains. In the future mode, ongoing influence must compensate for the absence of exports. The current delivery formula cannot establish that result.

Related items · MS-01, MS-04–06, BP-03–05, GP-03–05, CS-04–06, GD-05–06, SA-05–06, PR-04–05.

## Ten editable backlogs

| Reviewer | Start with |
|---|---|
| [Game player](game_player.md) | Buyer risk, vacancies and a response after losing a tenant |
| [UI expert](ui_expert.md) | Touch and keyboard access, movement between map and plan |
| [Math, statistics and logic](math_stats_logic.md) | Scoring discontinuities and misleading capacity |
| [Game designer](game_designer.md) | Opening purpose, honest risk and a meaningful final turn |
| [Behavioral psychologist](behavioral_psychologist.md) | Trust, unexpected decisions and recovery |
| [Economist](economist.md) | Trace a purchase through a household and two cities |
| [Urban planner](urban_planner.md) | Connections, multi-lot sites and expansion |
| [Competitive strategist](competitive_strategist.md) | Outside visits, counterplay and voluntary deals |
| [Simulation architect](simulation_architect.md) | Recoverable plans, delegation and fair settlement |
| [Playtest researcher](playtest_researcher.md) | Uncoached tasks, timing and evidence that changes priorities |

## How James and Nick can use the list

Start with the current build as a baseline. One person observes while the other takes anonymous notes. Avoid suggesting controls or showing the expected solution. Record the first wrong turn, time spent searching, assistance, accidental commitments and what the participant thinks will happen. Keep surprise about citizen behavior separate from confusion about what the player bought.

Review the notes before adding more UI. Fix irreversible mistakes first, blocked actions next and recoverable delays last. If players already understand a step, skip the hint. Delay extra currencies, loyalty meters and additional dashboards until a specific decision needs them. Revisit the [full panel](../design-review.md) after the next build.
