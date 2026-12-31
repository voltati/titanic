# Release history

## 00:14:26 CET, 31 December 2026

Promoted at 00:18:24. All 205 files match. The prior export is in work/20261231-001426/previous. Includes ends and top rope corrections, hull marks 1 and 4, A windows and forecastle band. No fallback. Sea and Southampton use separate manifests. Full 913692, light 90218, collision 23180 triangles. Budget 612 calls, 135114 triangles. E 26/26, C 17/17 and browser 8/8. Openings 1385/1385, 6925 samples unobstructed. Seams open 0 in four modes. No cracks, slivers, turned faces, paint crossings, reversed faces or additional pokes. Exceptions in open-faults.md.

The board completed at 00:21. See reviews/board/20261231-001824/contact-1.jpg through contact-3.jpg. The comparison with 000700 has 15 increases in unmatched edge rates. The largest extra edge change is gymnasium crop 1, up 3.581 percentage points. The diagonal stay across the nearest window is thicker and darker. Sent to rigging. The largest missing edge increase is Cobh 2 crop 4, up 2.337 points. Cowls, stays and the compass platform changed there. This does not isolate a cause. Viewer notified at 00:21:36. Captain received raw results. Live release awaits viewer tests.

The captain accepted this release and its listed exceptions. Interactive peaks were 612 calls and 135114 triangles. The revised comparison rule flags only Cobh 2 crop 4, missed photo edges up 2.337 points. Roofs confirmed two missing ventilator heads and one low head. Rigging is checking faint stays. See peaks.csv for the release comparisons.

At 00:25:32 the viewer had copied all 204 GLBs byte for byte. Its import reported no faults and the light calculation had started.

At 00:26 the viewer reported 112 zones joined with zero import faults. Plain decks E and F were included. Plain B was excluded. The separate B test against the 00:14:26 hull and stairs passed 217 of 220 rooms. B16 stopped at 208.7, -44.5 ft and B6 at 200.1, -31.8 ft. B10 had 1.75 m headroom at 201.1, -34.4 ft. Four floor differences occurred at X 721.4 ft. All 150 low clearance points were in B-survey2 and B-survey24. None were near stair-BC. See viewer/release-001426/check-B.json.

The 00:14:26 wall scan took 1.46 seconds. Shell 3459, hull 441, roofs 8, top 0, ends 0. Owners received their lists. The 23:43 bridge turned 5.30781 degrees over a 5.85 ft edge on each side at X185.39999, |Y|13.90000. The replacement turns 1.99509 degrees there and 3.64955 degrees at the next facet. Both exports have zero offset there. The separate 0.05 ft fixture measured 0.04996 ft. See work/001426-kinks and work/2343-kinks.

The revised plain B passed 220 of 220 rooms against 001426. The viewer found no gaps in 34907 probes and 80 low exterior promenade probes, none at the stair. B can join the next viewer import. The fixed plain model for 001426 has E and F only.

## 01:00 CET, 31 December 2026

At 01:04:55 promoted 20261231-005538. All 205 files match. The previous export is in work/20261231-005538/previous. No fallback. Candidate 005148 failed four anchor bore normals. Ends fixed them at 00:55:03. Includes the 00:48 roofs, 00:49 top, 00:51 rigging, 00:52 hull, 00:54 shell and 00:55 ends work. The stepped well ladder passed all four viewer runs on 005148. After the freeze the builders moved roof boats A and B, shifted the tank ladder axis and added four mooring bores. Those changes await the next release. The frozen tank ladder upright intersects the overhang. Its landing passed all four walking tests. The viewer has no vertical link for that ladder.

Sea 1276306 full, 99705 light and 26461 collision triangles. Peak 243 calls and 160419 triangles over 11 views. Changes -369 calls and +25305 triangles. Both exports 1398/1398. Sea 6990 shell and 290 deck probes clear. Mesh 151235 faces with zero cracks, slivers or turned faces. Four seam modes had zero open edges and eight sternpost normals at 90.01 degrees. Full and light winding 1125071 and 68801 faces with zero reversed. Zero paint errors. Five A plate maxima per level hidden in 16 views, maximum 1.561 ft. Walk E 26/26 and C 17/17, page 8/8.

Wall candidates shell 3963, hull 441, ends 0, top 518, roofs 8. Top identified 48 lower reinforcement hits and 470 foot flange hits in parts/exterior-top/kinks.tsv. Read figures 2 and 15. Flange projection grade D. No unexplained funnel skin hits.

Board reviews/board/20261231-010455 has 11 whole views and 29 crops. Contact sheets 1 through 4 include the second 5 April foreground fit. Compared with 001824, missed edges rose in Cobh 2 crop 6 by 8.472 percentage points and crop 2 by 2.752 points. The shoreline contributes unmatched edges. Owners received both pairs. Cobh 2 crop 4 fell to 20.935% from 26.826%. Gym crop 1 extra edges fell to 56.142% from 59.649%. Shell grouped 3963 candidates. The X485 Z5 turn fell to 11.52858 degrees. Forefoot X30.784 still has a 31.678 degree turn. Sent results to captain and requested viewer import after board. Viewer held 001426 for failed walk and flight, leaving 234827 live. Awaiting 005538 viewer tests.

At 01:12 viewer imported 005538 with 164 zones, 2541 lamps, 78 places and zero faults. Six plain zones name absent hull neighbours S0 and S7 on A and Boat. All 164 light grids required computation. The four well ladder tests passed at 1.5 and 2.94 m/s in both directions. The live build remained 234827.

Ends, top and rigging reproduced Cobh 2 changes. Crop 6 had 112 extra misses of 1322 pixels, 84 in the mast and nest box and 25 in the forward well. Crop 2 had 27 of 981, 19 in the mainmast box and eight at x754 to 757 y231 to 234 by the after house. Counts depend on masks. Rigging reports a four pixel shift to the right at the lower foremast and four to five left at the mainmast with the revised rake. The comparison threshold is four pixels. Await independent rake evidence before attributing a geometry error.
Shell independently reproduced the totals in parts/exterior-shell/board.csv. Neither crop changed on the plating or waterline. The 57 and 32 hull glint pixels already missed on the previous board.

At 01:14 the 005538 viewer walk stopped at the last waypoint after 9362 ticks. The walker reached 145.89939, -4.23958, 16.62832 m against a target of 146.647, -4.229, 16.63 m. The plain-S4-D collider pushed back 0.059988 m on a 0.06 m step aft. The detailed saloon collider added no displacement. See viewer/release-005538/contact.log and shape.log. Plain and captain notified. Publication awaits a fix and retest on the unchanged route. Live remains 234827.

## 005538 corrected D Deck
The isolated build is in parts/release/work/005538-plain-D/fixed/public. The base and fixed SHA256 lists agree on 601 of 604 ship files. Only plain-S4-D changed. Its full, light and collision triangle counts are 3549, 1729 and 1499. Only bounds, spaces, stats and lamps changed in the joined manifest. Seven lamps came out and six went in. Total 2540. The viewer received the build for relighting and timed checks.
Each of the three original GLBs had 5, 6, 6, 6, 6 and 6 triangles in the six door approaches. Each corrected GLB has zero. The detailed stop behind the doors remains. The page reached 4 of 4 targets. The joined routes took 9104 and 9106 ticks at 1.5 m/s and 4653 each way at 2.94 m/s. All 256 D doors had floors. The 36082 probes found zero gaps, zero low points against 57 before and zero side penetrations. The same 239 of 243 rooms passed. D-288 and D-261 are narrow. D-2 and D-10 lack a route.
Hull identified all 20 changed turns as lounge bays and returns at X425.9, 437.4, 446.6, 458 and 461.3 on both sides. See F79 and F80 in parts/adeck/inventory-lounge.md. Ends reports that the 01:21 C16 trial passed 153284 faces after the margin rose to .24. Check the release snapshot again.

The viewer verified all 604 hashes and repeated the same four walks in viewer/release-005538/recheck.log. Discard its first private D trial, which used a different zone. Viewer traced 92 C misses to 0.79453 ft clearance against 0.81381 needed at X128.625 Y15.625. Ends notified. The viewer is checking E-s537, E-103 and E-294.
The release 3 trial joined-QMp5Wd imported 164 zones with zero faults and passed four routes. It blocked handoff over footprint intersections. With both pantry returns listed at their measured extents, work/005538-plain-D/test-overlap.sh detected 196 full, 52 light and 52 collision saloon triangle hits before correction and zero after. The other 45 groups in fixed-overlap.log need boundary review by plain. These are footprint intersections, not 45 confirmed physical obstructions.

At 01:29 the viewer confirmed that the controller crossed E-103, E-s537 and E-294 in both directions at both speeds with doors open on 234827 and 005538. The quarter-foot grid missed the turns. See viewer/release-005538/cross2.log, bath.log and path-E.log. Standard score remains 1818/1994. No new F grid misses. The live build remains 234827.

At 01:32 viewer/release-005538/changes.tsv listed all 176 frozen grid misses. Later per-deck checks passed 31 of those rooms, D-2, five on F, 13 on G and all 12 on tank. The other 145 still missed. The checks used different geometry and dates and only tracked previous misses. Keep 1818/1994 as the frozen score. The classification of old F-s437 and F-s457 is pending with plain.

Captain cleared the F-s457 hold for 005538. Viewer must name the removed room and still pass lighting, walks and timing. F-s437 had no usable live door. Publication unconfirmed.
The Cobh crop 2 ray log at parts/hull/work/cobh.log accounts for eight pixels. Six hit teak bench 760 in 001426 and the exposed house in 005538. Two hit the same white rail at X667.487 Y46.652. None hit Boat 15. Keep the unsupported bench out.
Release repeated 16/16 well walks in work/wells-2Ug69y/wells.log with 164 collision zones and 49 open leaves. This private test used the ends trial hull plus current plain and stair-BC. Repeat on the joined release. Welch crop 3 registered error measured by top was 27.22 px outboard and 10.56 px inboard. The bridge roof sets the inboard edge. The silhouette alone cannot establish the exact cutter station or the other 2 April fittings.

The paired 172-zone trial in parts/release/work/AF-fw9l/paired used the 01:48:41 plain-S2-A and X297.05 stair-A. All 12 centre and 0.1 ft offset crossings passed. The previous staircase failed three of four centre crossings with those same doors. The paired overlap scan found zero flagged groups across 204 files and 36 detailed zones. F-s457, use unknown, passed all four approaches to X301.761 in the 172-zone snapshot before the A substitution. See AF-fw9l/foot.log.

At 01:55:44 the viewer reported 164/164 lighting keys verified on 005538, with 492 frozen GLBs checked separately. Three workers took 26 min 59 s occupied and 33 min 50 s elapsed. The last 68 hull zones used about 9 min 43 s. Release checks were still running.
At 01:58 the viewer held 005538 before speed testing. Its far broadside showed 16 of 68 hull sections. A plain A Deck bound extended 0.53 m beyond the plating. Viewer reports a corrected offshore rule and checks restarted at 01:59. Require all hull sections in each of four far views. Live remained 234827.

At 02:05 viewer dropped 005538 and cancelled the flight before it ran. Live remains builds/20261230-234827. Four far views each showed 68/68 hull zones. Lighting, four routes and 27 unit tests passed. PL1 clear averaged 48.63 fps with a 583.3 ms worst frame. PL1 active averaged 15.66 fps with a 366.6 ms worst frame. Both stalls occurred on Boat Deck without zone loading. The first had 614 shadow draws and the second had none. Stair-BC peaked at 714214 triangles at X94.99 Y-3.93 Z22.80 m. The walk peaked at 877 calls. D saloon approach took 266.7 ms clear and 200 ms active. Viewer is testing the private join. See viewer/release-005538/release.log.
03:00 early freeze 20261231-021511 verified with early03-ng2m and 19 stern checksums. T3 accepted notices to captain, viewer, hull, ends, shell, top, rigging, roofs, stair, ddeck, adeck and plain. No new freeze at the 03:00 timer.

021511 promoted with no fallback. Hull 68 zones. Full 1287590 triangles, light 101135, collision 28000. Interactive peak 234 calls and 157245 triangles, changes -9 and -3174. 1405/1405 apertures, 7025 shell and 426 deck probes clear. Zero reversed, sliver, cracked or open faces. Eight sternpost normal discontinuities per level, maximum 90.01 degrees. Sixteen plate views show the overhang concealed. Largest 1.561 ft. Frozen joined-wOHLeZ has 172 zones, 2506 lamps, 78 places and all 523 checksums verified. Zero import faults, zero overlap flags, wells 16/16, four route runs 9104, 9106, 4653 and 4653 ticks. Far views 68/68 four times after restoring private viewer fonts and assets. Peak 106868 triangles and 123 calls. Private lighting reused 50 grids, 122 fresh.
Open door walks 1944/1989. Boat 31/31, A 93/93, B 220/220, C 348/348, D 240/243, E 459/467, F 367/378, G 116/122, orlop 19/36, tank 51/51. C starts 184 first, 9 second, 16 third, 42 crew, 97 forward. No through-side failures. Floor sample gaps 22 boat, 3 A and 26 C-u252. Low samples 2740 boat, 102 A, 114 B and 18 tank. Round3-hull delivered. Only the two camera lists changed after delivery to convert Odell to 51.29783 mm in the portrait viewer. See round3-final.sha256.

021511 board reviews/board/20261231-021734/contact-1.jpg through contact-4.jpg. 44 pairs, 11 cameras. Against 010455 there were 29 comparable crops. Missed edges increased in 7, fell in 18, unchanged in 4. None rose by 2 percentage points. Cobh 2 crop 4 rose most, 1.120 points. See deltas.tsv in the snapshot. Three inboard Welch crops have no comparable baseline. The independent 11 April Odell portrait check is aft-edges.png. Viewer cleared for local release after its own tests. The last confirmed live build was 234827.

05:00 private trial lift05-FmAq/joined-YGeBls used parts/hull/export with plain and stair lift-0500. Plain SHA256SUMS, 15 stair hashes and checked.sha256 passed. Exactly nine changed plain GLBs for S7-C, S2-E and S3-E. No detailed poop rooms or doors. 172 zones and 2506 lamps, zero faults. Wells 16/16 and four routes passed. Three cars, 15 gates, 24 rides passed, minimum sill clearance 1.985759 m. The 55 hits across five groups ended at X300.850004662, the exact float32 metre value of the E lobby boundary X300.85 ft. Recheck logged these contacts separately and found no intrusion in 204 files. Shared geometry unchanged by release.

05:00 private comparison in parts/release/work/lift05-FmAq/results.md. Walks unchanged 1944/1989. New flags Gymnasium 2 gaps, Boat Deck 4 low and A-u1 2 low. A-u1 cleared 3 gaps. Both builds clear 54/62 plain starts with all colliders loaded. Sent locations for review. No promotion.

05:00 lift05-FmAq held after plating audit. All 408 input hashes match. Full 701, light 6803 and collision 9204 faces outside. See lift05-FmAq/results.md and parts/hull/work/skin. Recheck revised geometry before promotion.

05:00 release done early, 03:0x, by release on Claude. Snapshot 20261231-024448 promoted to export/hull. Captain reviewed plates. Joined folder work/20261231-024448/joined-vBiznA. Rooms 1944/1989, lifts 24/24, skin result reused (identical bytes). Board reviews/board/20261231-030150, no crop worse by 2 points; rendered with 021511 cameras.json because hull's 02:36 file holds 3 of 10 cameras. Room check must run with PLAIN_SKIN=1 for this plain set. Viewer not notified on captain's instruction. The 05:00 timer must do nothing.

Named exception, captain, 20261231-040546 only: hull-S7-C-deck deck plate, light level, 4 points, 0.008 ft (2.4 mm) outside the shell at X799.2 Y38.5 Z67.8. Likely cause: plating triangles cut anew when portholes 89 and 90 moved to X797.7 and 802.8. gate.py limit unchanged. Promoted through work/20261231-040546/extra/gate-exception.py. The stored baseline for both light small poke metrics stays 0.

Release 040546 checks: skin test run on this set, full 0, light 0 above limit, collision 42 worst .003696 ft. Rooms 1944/1989 with no per-room change from 024448, lifts 24/24, F-5/T-73/T-109 6/6. Joined work/20261231-040546/joined-m3KYUp with plain lift-0700. Board reviews/board/20261231-041040, no crop worse by 2 points against 030150. Six zones changed (extra/changed-zones.tsv). Walks (extra/decks.log) match 024448: port Boat Deck lanes Y-30 to -44 pass except Y-42 forward-to-aft stops at X384.2; S7-C starboard is stopped by a wall near X791.

## Release 6, 20261231-050952

Promoted export/hull to aftB b2d4d0fdc235 on the captain's gate list, not through join.sh: live shared source holds untested work. Previous export in work/20261231-050952/previous. metrics.json there is copied from 040546. parts/release/board.sh not run. Joined work/final-trial3/joined-rrweL9, 204 zones, 0 faults, 0 flagged overlaps. Rooms 1941/1986 (040546 1944/1989; C 348 to 345 for the poop rooms). Lifts 24/24, wells 16/16, routes 4/4, poop walks 32/32, saloon and reading walks 46/46, port ladder and foremast pass, aft recess Y 21.6 to 24.4 passes. Exceptions in open-faults.md. The 05:00 scheduled timer fired and did nothing, as recorded above for 05:00.

## Release 6.1, 20261231-051506

Base 050952 plus 18 models: ddeck-second full and light, poop-S7-C full and light, 14 A deck lounge seat-zone GLBs (lounge-r2). Inputs work/final-interiors-61. Joined work/20261231-051506/joined-iQSkmU: 204 zones, 2616 lamps, 84 places, 0 faults, 0 flagged overlaps, wells 16/16, routes 4/4. Other 594 GLBs, all collision models and export/hull byte identical to release 6, so room walks, lifts and openings not rerun. Skin full 0, light 0, collision 42: the 7+7 cornice exception has ended. Look-up log identical to release 6 (5 and 6 excepted rays). Plates hidden. 20 bake-only fill lamps (no fitting, not historical) added; the join drops 2 as closer than 0.6 m, parts/release/bake-only.py (called from joined.sh) restores them. export/hull not exchanged, only work/good moved.

Release 7, promoted 31 Dec 06:18. Snapshot 20261231-061001-r7b, joined-7Zgz9B. Base 6.1. Built by parts/release/r7b-build.sh: hull r7-bench (94d5377cafee), ends r7, A deck forward patch (eed32ff0db1c), top r7 (adb86f55f4cf) with top-bench.diff, final-interiors-61. 204 zones, 0 faults, 2616 lamps (2 bake-only), 84 places, overlaps 0, routes 4/4, wells 16/16, 22 benches. Skin 0/0/42, openings 1405 blocked 0, bores 426 obstructed 0, rooms 1941/1986, lifts 24/24, poop walks 32/32, boats against stays 0, davits 18 cells. Previous export in the snapshot's previous folder. metrics.json carried over from 051506, not re-measured. Board reviews/board/20261231-061211.

## 2026-12-31 06:41, release 7 addendum: deck floors and fan (snapshot 20261231-063419-r7d)
- Plain-zone floors lay on the open decks and showed red (also in 6.1). New join step deck-floors.py, run from joined.sh, removes them; floor-keep.json lists real rooms under a hull ceiling that keep their floor. No zone below C deck is touched.
- Removed 58,238 sq ft per form; 5 sq ft per form of slivers left (check passes, limit 200 full plus light, no piece over 5 sq ft or 0.5 ft wide). Collision unchanged.
- Top's fan patch (parts/exterior-top/r7/fan) restores the F4aftP fan drum; only hull-S5-boat changed.
- Public path: parts/release/work/20261231-063419-r7d/joined-final2/public (06:47). joined-final left 420 sq ft on the Boat Deck: the smoking room exemption reached up to z 93, now 88. 5 sq ft of slivers left. decktop.py: plain floor seen from above 7 sq ft, against 21,925 before.
- Known: 10 sq ft of floor in the C deck passage to the foremast (x 113-116) is removed and shows planking. decktop.py still fails on a full/light planking difference in hull models.

## 2026-12-31 07:00, scheduled release: nothing to join
No ready.md entry or source change since release 7 and its floor addendum (20261231-063419-r7d). The captain closed intake at 06:50. export/hull matches work/good. No join, no heavy job; the viewer is measuring.

## 2026-12-31 12:09, release 8 join frozen
- Folder: parts/release/work/20261231-r8c-final/joined-gwRg1I, read only. SHA256SUMS 9daab7726921, 2,080 files. checked.sha256 f570328c02f9, manifest 3c2b09d00021.
- Inputs: r8-inputs.md. Hull r8e, plain r8b with plain-S6-B from r8c, poop r8b, interiors as in release 7. Not in it: the 10 April state.
- Join: 204 zones, 0 faults, 2,613 lamps, 84 places.
- The first join (work/20261231-r8-final/joined-evd3FG) failed the skin gate at plain-S6-B, X 647.7. Only the three plain-S6-B files differ in the final join.
- Gates: floor check 12 sq ft full and light, 0 pieces over the limit. End walks 40 of 40, stairs 52 of 52. Skin gate passes, two known places left. Look-up 3,443 rays, 0 faults. Ghost list has nothing new.
- Red floor gate: 31,350 red pixels in 306 of 1,728 pictures. Its own log says FAIL, because the target is 0. The captain accepted this number for release 8.
- Pictures: work/20261231-r8c-final/pics. The seven lights on each side of the poop rooms are open.
- r7d: no file changed since 07:00. Its checked.sha256 dates from before its floor step, so 116 files do not match that list. Hashes of the files as they are now: work/20261231-r8c-final/r7d-now.sha256, b1e3ddb6ccda.

## 2026-12-31 13:46, release 9 live
- Build viewer/builds/20261231-134619, port 8112. The build before is builds/20261231-123808. Report: parts/release/report-r9.md.
- Inputs: r9-inputs.tsv. Hull r9d f9111fd56df5, plain r9d f3e18a0b8593, A deck r9 34a63016da85, stair r9 b0ee60877204, D deck r9 e928506d96ec, rooms under the poop r9 6485787faf69.
- Join: work/20261231-132736-r9/joined-A232Lv. 204 zones, 2,539 lamps, 84 places, 0 overlap groups.
- Gates of the join: wells 16 of 16, floors pass, end walks 40 of 40, stairs 52 of 52, skin 0 new, look-up 0 faults, ghost list has nothing new.
- Red floor gate: FAIL, 262 red pixels in 35 of 1,728 pictures. The limit is 0 and stays 0. The captain accepted this miss for release 9 only.
- Bake: 743 s, peak 2,865 MB.
- Viewer checks: 33 of 33 tests, 124 flights and 4 ladders with 0 stop, all page checks passed.
- Speed was not measured. The user cancelled that test for release 9. The last numbers are from release 8: worst frame 116.7 ms walking and 183.3 ms flying, limit 100 ms.
