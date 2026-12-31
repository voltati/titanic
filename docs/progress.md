# Release progress

Work on the RMS Titanic 3D model is recorded from 30 December 2026 through release 9 on 31 December 2026. All times are Central European Time. Live means the time when visitors got the build.

## First drafts and the first joined ship

The first recorded draft picture shows the forward grand staircase on 30 December 2026 at 20:48. By 21:28, a second staircase draft and a first starboard bow draft existed.

![Forward grand staircase progression from Olympic photograph through two drafts to releases 8 and 9](images/series-grand-staircase.jpg)

In reading order: a photograph of Olympic by William H. Rau, June 1911, public domain on [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Grand_Staircase_aboard_the_RMS_Olympic_(William_H._Rau_1911).jpg). Then the first draft at 20:48 on 30 December 2026, the second draft at 21:28, release 8, and release 9. Titanic model, CC BY-SA 4.0, work in progress.

Clock panel, cherub, and balustrade gained detail between drafts. Brass garlands and light came later.

The first joined ship went live on 30 December at 23:48 as the first build kept for visitors. It had an old sky, a flat sea, and dashed wires. No starboard bow render from the same camera exists for that build in this series.

Two builds followed on 31 December at 00:14 and 00:55 with corrections to ends, ropes, roofs, and hull marks. Neither went live. The 00:55 build failed the speed test with a 583.3 millisecond worst frame walking.

## Releases 3 to 6.1

Release 3 went live on 31 December at 03:00 with a new sky, new sea, and 172 zones. Foot checks reached 1,944 of 1,989 rooms, and one walk hit 116.7 milliseconds against the 100 millisecond limit.

Release 4 went live at 03:30 with three rideable lifts and nine changed plain room models. All 24 of 24 lift rides passed. Longest flight frame was 116.7 milliseconds.

Release 5 went live at 04:30 with six changed zones and two moved stern portholes. Checks found grey plates hiding the lounge ceiling and staircase wells after publication, a fault already present in release 4.

Release 6 went live at 05:18 with 204 zones. It removed the grey plates and added third class rooms under the poop plus a recess at the aft end of A deck. Checks reached 1,941 of 1,986 rooms and passed 24 of 24 lift rides.

Release 6.1 went live at 05:53 with 18 changed room models and ceiling light changes. It shipped with a false red floor over 58,238 square feet of open decks. No test looked down.

## Release 7 and the edge overlay

Release 7 went live at 07:07. It removed the red floor apart from two places, moved the Boat Deck after edge from 688 feet to 682 feet, leaned the after davits outboard, and changed funnel 1, cranes, and benches. Lift rides passed 24 of 24 and 1,405 of 1,405 shell openings were unblocked. Speed tests hit 133.3 milliseconds walking and 166.7 milliseconds flying.

Blind critic eye 5 reported 55 findings. Against a pre-written fault list, it found 5 of 7 known faults, found 1 partly, and missed 1.

![Red release 7 model edges over a 1912 starboard bow photograph of Titanic](images/overlay-starboard-bow.jpg)

Photograph of Titanic by F. G. O. Stuart, 10 April 1912, public domain on [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:RMS_Titanic_3.jpg). Red edges and grid are from the Titanic model, release 7, CC BY-SA 4.0, work in progress. Hull plating measured from a drawing by Bob Read.

On this 1,200 pixel wide board, after taking out the shared shift, 21 percent of the model's edges and 34 percent of the photograph's edges had no partner within 4 pixels, waves and ropes included.

## Release 8 and how the checks work

Release 8 went live at 12:38 with changes to the aft end of A deck and the Boat Deck, plating, davits, poop rooms, planking, and viewer light. Frozen release 8 passed 52 of 52 stair walks and 40 of 40 end-of-ship walks, and 116 flights of stairs and 4 ladders were walked in the viewer.

![Starboard bow from the photograph and the first draft to releases 3, 7, 8, and 9](images/series-starboard-bow.jpg)

In reading order: the photograph by F. G. O. Stuart, the first draft from 30 December 2026 at 21:28, and releases 3, 7, 8, and 9. Titanic model, CC BY-SA 4.0, work in progress. Hull plating measured from a drawing by Bob Read.

The first draft has no sea, so the red bottom shows. The sun stands elsewhere from release 8 on, so the side is darker from light and not paint.

Two blind critics checked release 8 and returned 80 findings outside and 69 inside. Eye 6 found 7 of 12 known faults, found 4 partly, and missed 1. Eye 7 found 6 of 8 known faults, found 2 partly, and missed none.

Release 8 missed the 100 millisecond limit in both normal tests on one laptop with Intel graphics, at 59 frames per second with 116.7 milliseconds walking and 183.3 milliseconds flying. At the power limit it hit 50 frames per second and 200 milliseconds walking, and 53 frames per second and 66.7 milliseconds flying, with middle widths of 1,460 pixels walking and 1,880 pixels flying. It went live with that miss named.

Earlier failures set the review rules. One critic wrote 456 findings yet missed two of four plain faults marked by a person. Eye 4 got 47 pairs at once and found none of those four marks fully. Critics now get at most 10 pairs, no earlier review, and no hints, and run once. Of 310 sorted findings, 32 were fixed, 32 confirmed, 28 were camera errors, 18 wrong, and 200 unresolved. Scripts test what eyes miss: floor gaps, walls outside the plating, blocked stairs, and reversed faces.

## Release 9

Release 9 went live at 13:46 with repairs from the findings of the two critics of release 8. They cover the hull and deck fittings, the forward grand staircase, the reception room, the first class dining saloon, the lounge, and the reading and writing room.

It passed 52 of 52 stair walks and 40 of 40 walks at the ends of the ship, and 124 flights of stairs and 4 ladders were walked in the viewer. The red floor test counts 262 red pixels in 35 of 1,728 pictures, and the target is 0. Release 8 had 31,350 in 306 pictures, but that count included stairs, so the two numbers do not compare exactly.

The speed of release 9 was not measured, and no blind critic reviewed it. A new review by blind critics is the first step when work goes on.

## What is open

- The lounge panelling and the reception room are darker than in the photographs.
- The folded deck chairs on the Boat Deck are plain boards.
- Most cabins, crew spaces, galleys, stores, passages, and the gymnasium lack furniture.
- Drafts for the after first class staircase and detailed cabins stay outside the ship.
- Of 1,204 side lights, 64 have a second source that gives another place.
- [../records/unconfirmed.md](../records/unconfirmed.md) holds 91 bullet points plus tables.

The full list is in [../open-faults.md](../open-faults.md).
