# What works and what doesn't

The captain reviews the method after every release (about 01:15, 03:15, 05:15, 07:15) and changes the plan. Each review: which check found real errors, which gave false alarms, what cost the most waiting, what changes now.

## Review 1, 31 December 00:05

| Method | Result tonight | From now on |
|---|---|---|
| Overlay of photograph and render (user's idea) | First use found a white band 2 ft too deep at the stem, low forecastle ports, short black funnel tops, and a fault in our own picture tool | Required for every photograph check, board at every release |
| Side by side pictures | I accepted views that were 143 px off, and boats whose look was wrong | Only beside an overlay |
| Model measured against the record it was built from | 8,502 rows, all fine, proved nothing | Not counted |
| Independent second source per object | Shell rejected its own F deck shift because a second photograph didn't confirm it. Forecastle: port and starboard agree to 0.001 ft | The standard for moving anything |
| The user looking for one minute | Four marks and the flat boats, all missed by builder and captain | Shape check with the right sun. The captain looks at every crop of the board, not one picture |
| Blind critics | 850 rows, many small, several per cause. Not yet known if they find the user's marks | Triage by cause, then count how many user marks they found |
| Builders' own summary | Twice left out failures (ends' routes, ends' measurements without sources) | Ask for failures by name, read the logs |
| Speed tests alone on the machine | Stopped 12 jobs for minutes | They wait for an empty line, once an hour |
| Picture line | Waits of 1 to 4 minutes per job | Three slots, batches, measure in the GLB when possible |

Error of the captain to avoid: accepting position and size while the shape goes unchecked.

## Review 2, 00:35, after blind critic B (superstructure, Astra high, 456 findings)

- Against the user's four marks: U3 and U4 missed, U1 and U2 found only in part. The critic was told the "photographs first" rule and still worked from tables and the GLB. 456 rows, yet the plainest faults are not among them. So: a long list is no proof of a good look.
- What it was good at: walking blockers (compass platform without floor, missing ladders and stairs, rail across a landing), missing rail of 57 ft, wires through things, evidence tags without a source. No builder had reported these.
- Change: two kinds of critic. (1) Measuring critic: access, collisions, sizes, evidence. (2) Eye critic: only photograph and render tiles, no model, no numbers, form only, 60 entries at most. Tested first on the same old model in critics/eye-test-1. It passes the test if it finds U3 and U4 and most of U1 and U2 by itself. If not, change its instructions and test again before trusting round 2.

## Note 00:15, eye critic test 1
Found 2 of the user's 4 marks fully and none partly (first count of 1 partly was wrong), against 0 and 2 for the measuring critic. Bridge front step and forward B deck opening missed by both. Change: critics/EYE-TEMPLATE.md version 2 adds steps for tracing long edges, going round openings and lines in the plating. Next round hides two pairs of the old 23:23 model with the known faults in the eye critic's pack, so the hit rate can be measured again. Triage removes findings on those two pairs. Never tell the critic.

## Note 00:33, eye critic round 2
Hit rate on the hidden old faults: 2 found, 1 partly, 1 missed (round 1: 2 and 0, measuring critic: 0 and 2). Going round every opening helped (U3 found). The bridge front step stays invisible to critics: a smooth wall with a small change in light. So don't rely on eyes for that: add a script that walks along the walls of the outside and lists every kink in the surface over 3 degrees, for the owner to justify.
Best new find: the hawse casting at the stem swells ahead of the stem, seen in two photographs, missed by everybody before.
Waste: 15 or more of the top 30 were people, tugs, smoke or cranes in another position. EYE-TEMPLATE version 3 excludes them.

## Review 3, 01:15, after release 2 (built 00:55)
Works:
- Overlays with the captain's own look: funnels 1 ft, docking bridge 6.5 ft wider, stem casting, crane ropes. All were found by comparing the two halves, not by checking records.
- Independent second source before a change. It stopped four wrong corrections, two of them mine (stern 4 to 5 ft, derrick).
- Sharing the investigation: found the missing window on port B deck in minutes.
- Script instead of eyes for small kinks: finds the bridge step at once.
- Joined test instead of private tests: stairs 65 to 71 of 74.
Doesn't work:
- My pixel claims without checking the camera. From now on: say "check this", never "it is so".
- The viewer had no comparison with the live build on the inside walk until 01:05. Interior load was a surprise. Peak triangles inside must be in every release line.
- 106 of 185 eye findings unconfirmed: critics must take off the pair's common shift first. In the round 3 brief.
Next: measuring critic on the top (round2-top) and eye critic 3, both new. Hull and shell get theirs after 03:00, when their open list is short.

## Review 4, 02:30, after the freeze of release 3 (20261231-021511)
Numbers: 1944 of 1989 spaces reached on foot, 1405/1405 openings, 172 zones without fault. Board against the last one: 18 crops better, 4 same, 7 worse (worst cobh-2-crop4, 1.12 points). Triage of 310 critic rows: 32 fixed, 32 confirmed (18 causes), 28 camera, 18 wrong, 200 unresolved.
Works:
- Two photographs that show the same thing. Found the wrong spacing of the starboard poop lights that every count had passed: the number was right, the pattern wrong. So compare positions one by one, never only the count.
- Reading a photograph's direction from the ship's own parts. Odell had been read backwards and five ventilators came from it.
- A test against the finished plating, not against the formula behind it. The formula said 1.3 million points were fine, the plating showed 701 faces outside. Rule: test what the visitor gets.
- The captain looking at lit pairs of a new room at full size. 14 faults in the poop rooms after a clean technical report.
- Joining privately before the release. Problems between parts are found by the builders and not at the freeze.
Doesn't work:
- 200 of 310 findings can't be settled. Critics must name side, X and a second source for each (in the round 3 prompt).
- Records as truth. Paint store, brine tanks, a paper crease as a wall: errors in our own records. Plan first, record second.
- I launched the critic before the pack had been looked at; one camera was wrong. Look at one overlay from the pack first.
Next: critic round 3 on the hull runs. After release 3 is live: eye critic 4 with hidden old pairs, then a critic for the staircase, saloon and lounge.

## Review 5, 03:10, after the 05:00 set was promoted (024448)
Numbers: 0 room faces outside the plating (701 before), 1944/1989 spaces, 32 of 32 crops within 0.57 points of the last board.
Works:
- The skin test as a fixed gate. It turned a hidden class of fault into a number.
- Builders tracing odd samples to the part itself (gym sill, stay eyes, ladder steps) instead of arguing about them.
Doesn't work:
- Eye critic 4: 47 pairs, 737 cells, 60 findings. On the hidden old pairs it found 0 of the user's 4 marks and 1 partly. Eye 1: 2 and 0. Eye 2 and 3: 2 and 1. More pairs per critic means a shallower look. Rule: at most 10 pairs per eye critic, and an empty cell is never evidence.
- One provider for 13 builders. The GPT limit at 02:45 stopped all of them at once. Rule: keep at least one builder with a full handover on the other provider, and stop heavy use at about 80 percent.
- Old queues. A stopped thread keeps its waiting messages, and waking it runs them all. List and clear the queue first.
- Shared records can be overwritten by an old script (cameras.json lost 8 of 11 cameras at 02:36). Solver output belongs in its own file.

## Review 6, 31 December 05:00, before release 6

What failed
- Two releases went live with flat grey deck plates across the lounge ceiling and the grand staircase wells. 172 zones with 0 faults, clean overlaps, walks and skin tests all passed. No gate looked up from inside the ship at the light level the viewer really draws. I accepted rooms from pictures of the room alone.
- A camera with 1.6 px rms stood 34 ft behind the deck in mid air. Low rms on a flat wall proves little.
- My own estimate of the A deck recess (2 to 3 ft off) was wrong. The better camera gave 18.7 to 27.3 against 18.5 to 27.5 in the model.
- Finished threads do not notify. 50 minutes were lost. Every brief now asks for a message.
- Waking an old thread ran its stale queue.

What worked
- One person comparing one clear photograph of the ship with one wall found more than six rows of a long critic list: third window, mirrored door, missing leaves, a ladder that was not there.
- A tour of every finished room, one picture level and one straight up, found eight faults in a few minutes.
- Asking a tester to prove that a new gate fails on the old, faulty build.
- Joining early with trial sets while builders still worked.
- Sonnet with short, closed briefs: 4 to 10 minutes a round.

Rules from now on
1. Accept a room only from pictures inside the joined, lit ship, level and straight up.
2. Every solved camera must stand where a person or a ship could be, with the foreground matching too. Report the range over camera distance.
3. Each new gate must fail on a known bad build first.
4. Eye critics get at most 10 pairs, and one photograph of Titanic herself beats many of Olympic.
5. Full and light geometry get the same opening list, compared by rays.

## Review 7, 31 December 06:10, before release 7

What worked
- One photograph of Titanic herself per builder, a camera first, then a 4x grid and a table. In 50 minutes this settled the Boat Deck aft edge (688 to 682), the after davits (6.5 degrees inboard to 12 to 14 outboard), the after boats, two crane heights, the after well rail, funnel 1's front and the benches. Hours of critic lists had left the davits unresolved.
- Two cameras on opposite sides of the ship. They turned "unresolved" davits into a measurement.
- A third, independent view before a large move. The Cobh side view excluded 688.
- The captain looking at every pair at 4x. The first forecastle report said "matches" and left visible differences out.

What failed
- My own reading at 4x was wrong three times: the jib lattice existed, the rail had six bars, the poop winch was real. A captain's finding is a question to the builder, not a ruling.
- Builders' browser jobs spoiled a speed test. Timing needs an announced quiet period, and every shot goes through the queue.
- A builder wrote over an accepted export. Accepted work goes into a frozen folder with its hash at once.
- A clearance given as a number missed the fall blocks inside the boat covers. Clearance is checked by mesh, for every part that moved.
- I told the user a cause for the slow frame (saloon loading) before it was measured. Profiling showed canvas resizes.

Rules from now on
1. Photograph by photograph is the main method for the outside. Next: bridge front, forward well, starboard side of A deck, stern from the water.
2. Freeze on acceptance.
3. State a cause only after a measurement, otherwise say "suspected".

### Added to review 7 at 06:52

- Tours must look down as well as level and up. The false red floor on the open decks stayed live because no gate and no picture looked at the floor from standing height. The deck floor check now measures it, and standing views at 30 degrees down are part of every release.
- A repair script must list the real room floors it is not allowed to touch. The first trial removed the smoking room floor.

### Eye 5, 31 December 10:50
- Six pairs per critic, "write not judged, never leave a cell empty", and three fixed points per pair for the common shift gave the best critic report so far: 5 of 7 faults I had written down beforehand, 1 partly, 1 missed, and about 45 more. Keep this form.
- Write the known list before the critic starts.
- A photograph's date decides what state the ship is in. Check the date before calling a position wrong (boat 1).
- Source folders fall behind exports. Release now names the source hash for each part.

## Shared tools, 31 December 11:25
The folders held about 8,900 scripts, many of them copies: 69 of the crop script, 52 of the walk launcher, at least 29 files with their own camera fit. "tools/ship" now holds one tested version of each. "tools/ship" lists the commands, "tools/ship <command>" explains one.
- freeze, plan, pair, diff, at, camera, walk. Older ones stay: tools/overlay, viewer/shot.mjs, parts/release for the gates of the joined ship.
- Routes that must stay open are in tools/ship.d/routes, one file per area. Whoever clears a blocked way adds the route.
- "tools/ship at X Y column" answered the red floor at the poop in one call: the room's floor lies 0.007 ft over the planks.
- Points whose place is in question go into the camera file as "check", never as solving points. Three wrong verdicts came from that.
- A new tool goes in only after it has reproduced a known good and a known bad result (tools/ship.d/selftest.sh).
