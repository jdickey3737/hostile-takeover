# Architecture decision record · December 16, 2026

[Agreed build order](build-plan.md) · [Architecture](README.md) · [Reviewer briefs](../design-review.md)

**Decision.** All ten AI reviewers support building A → B → C first. Start locally and stop at a four-round rehearsal until player evidence justifies extending it. The agreement concerns what to build and test first. It does not establish that the design is fun, the economy is balanced or the championship rules are final.

The first round challenged the [original proposal](https://github.com/jdickey3737/hostile-takeover/tree/edefa941c752569f0c1b898cc7b0343e40849c67/docs/architecture). Each reviewer then challenged the revised sequence. The economist's conditional objection required a third exchange. The game designer reviewed the revised terms and the scope of the final rehearsal. No human subjects were involved.

## What changed because reviewers disagreed

| Reviewer and evidence | Initial challenge | Resolution and verification |
|---|---|---|
| [Game player](../backlogs/game_player.md) · GP-01/02 | A housing-only test misses the business opening. Two closes are needed to see a tenant arrive. | Both options get a complete preview and second-round result. Compare local and rival grocery destinations. |
| [UI expert](../backlogs/ui_expert.md) · UI-01/02 | Cut the business shortcut if it cannot produce a real decision. A one-close demo cannot test veto and merger. | Retain the narrow functioning retail offer. Split saving from locking. Test veto on a prepared save and move merger testing to F. |
| [Math reviewer](../backlogs/math_stats_logic.md) · MS-06 | A late surge could beat lasting achievement. Earlier qualifiers might all finish insolvent. | Start with paper cases. Rank only eligible finalists. In fallback prefer more solvent closes, then three-turn deficits on one profile. Test easier-profile bias before E. |
| [Game designer](../backlogs/game_designer.md) · GD-01–03 | Ending on the heat wave gives no opportunity to adapt. A rival win cannot be guaranteed. | Give players round four after any result. Test an actual lost visit separately. Compare a park with saving cash. No loyalty system. |
| [Behavioral psychologist](../backlogs/behavioral_psychologist.md) · BP-02 | A delayed benefit can look like failure. | Follow the original commitment through construction, repair, access and later occupancy. Check whether someone can explain the difference without coaching. |
| [Economist](../backlogs/economist.md) · EC-01–03 | Spending power was ambiguous. The guarantee had an unspecified recipient, supply and liability. | Reserve payroll before shopping. Name the buyer, reserve exposure, define supplier choice and test partial delivery. The economist cleared the revised fixture. |
| [Urban planner](../backlogs/urban_planner.md) · UP-01–03 | Access could depend on whether the street or building was queued first. | Use the full accepted street graph before activating sites. Reversing order must give the same eight units. Defer transit to D. |
| [Competitive strategist](../backlogs/competitive_strategist.md) · CS-02/05 | A locked partner could be exposed to a withdrawn deal. | Test a voluntary joint festival before player transfers. Require matching terms and settle only explicitly authorized alternatives. In C, a third town may still win a visitor. |
| [Simulation architect](../backlogs/simulation_architect.md) · SA-01/02/05 | A lost acknowledgment could change which plan a player expects to run. | Freeze exact durable revisions. Test a lost undo response, stale lock, duplicate request and restart. Defer distributed infrastructure. |
| [Playtest researcher](../backlogs/playtest_researcher.md) · PR-01–05 | A directed construction task cannot establish free choice or understanding of victory. | Observe the free opening first. Offer a voluntary fourth round before coaching. Run directed tasks and the paper scoreboard separately. |

## Three questions to settle with evidence

1. **Do people face an actual choice?** A street, duplex and guarantee fit in three actions. Record whether players automatically buy all three. Compare two opening actions only if opportunity cost disappears. Do not force a specialty.
2. **Does a clearer result make the next turn interesting?** If players can explain why a family left but see no worthwhile response, improve the alternatives before adding guidance. Count a deliberate decision to hold cash.
3. **Can the endgame support different strategies?** Use a paper test now, then replay active domestic and export strategies against the known idle opening in E. Measure how often a provisional result is needed. An easy fallback is an incentive to bypass the intended game.

## Paper scorecard fixtures

Use the [seven profile thresholds](../victory.md) and [paper comparison rule](simulation.md#winning-and-development-are-separate). For each fixture give players the public thresholds, all prior qualifications, the three closing score rows and solvency flags. Ask them to predict the outcome before revealing the explanation. Values below are synthetic, in the matrix's published column order. Assume no earlier qualification unless specified.

| Card | Scores | Meaning |
|---|---|---|
| A | 90, 50, 60, 40, 75, 70, 65, 60 | Meets Economic Powerhouse only |
| B | 55, 90, 50, 65, 50, 75, 75, 55 | Meets Most Livable only |
| C | 89, 50, 60, 40, 75, 70, 65, 60 | Misses Economic Powerhouse by one point |
| D | 80, 80, 80, 80, 80, 80, 80, 80 | Meets Balanced City only |

| Closes 22, 23 and 24 | Expected ruling |
|---|---|
| A A A against C A A, both solvent | First qualifies. Second started one close too late |
| A B A against C C C, both solvent | Neither qualifies. First cannot combine profiles. Second has a smaller single-profile deficit and wins provisionally |
| Prior qualifier insolvent at 24 against solvent C C C | No eligible qualifier. The solvent city receives the provisional result |
| D D D, insolvent twice then solvent, against always-solvent C C C | Neither qualifies. The city solvent on all three closes wins provisionally |
| D D D against A A A, both solvent | Both qualify. Balanced City scores 80 against 63.75 and wins |
| Identical solvent D D D records | Shared victory after equal influence |
| No solvent cities, $100 overdue for 50 residents versus $300 overdue for 100 | First takes the provisional result at $2 versus $3 unpaid per resident |

This comparison policy is for rehearsal. It does not change the current prototype or commit the designers to the numerical matrix.
