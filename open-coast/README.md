# The Open Coast · Local prototype

Open **Open Coast.html** in a browser. The bundled copy requires no install or internet connection. Rebuild it after edits with `node open-coast/package.cjs` from the project root. Alternatively run `python3 -m http.server 8774 --bind 127.0.0.1 --directory open-coast` and visit http://127.0.0.1:8774/. Browser saves are origin-specific. Some browsers restrict storage for local files.

Take three actions per round, then review and resolve. Select the initials in the header to generate another map or switch home settlements. The question mark shows scoring and rules.

## Opening experiment

On seed 173 as Harbor Heights, build only the Lantern Cove dock. After round one, ask Mara Silva what she needs through Trade. Sign Seafarers Co-op in round two. First shipments are due in round three. Compare that with leaving the dock empty, or investing in a transit link before the freight disruption.

## Scope

One local player and three rule-based leaders. One mobile firm per industry. Resource sites are preselected points in a seeded landscape. Each town can develop one of each resource. Settlement positions are fixed. Resource production, upkeep, tax, firm location, visitor groups, migration, buyer fulfillment, delegation and scoring are simulated. Dialogues read from simulation records. Proposal text searches the project catalog by keywords. No generative AI service, persistent server, live multiplayer or elections are connected.

## Verification

Run `node --test open-coast/engine.test.js`. The tests cover delayed deliveries, bid conflicts, authority, budget validation, replay and 100 complete match simulations. The engine works with plain serialized game states and does not depend on the renderer.
