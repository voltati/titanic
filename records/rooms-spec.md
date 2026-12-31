# First class and public interiors: overview

Written by the rooms worker, 2026-12-30. State shown: RMS Titanic, 10 to 15 April 1912.
Each room has a record at `records/rooms-<room>.json` with a tag and source on every item.
Tag totals: 47 A, 262 B, 119 C, 45 D. All D items are in `records/unconfirmed.md`.

## Read this first

1. The furnished plans and most photographs show Olympic in 1911. Tag B means "class evidence, no known difference". It does not mean "seen on Titanic".
2. Direct Titanic images in hand: Cafe Parisien (H1733), staterooms B 58 (H1728) and B 59 (H1732), the dining saloon on 11 April 1912 (credited to Father Browne) and the restaurant reception drawing (RMG 20395). The Turkish bath and gymnasium photographs are captioned Titanic, which I could not confirm independently, so they are C.
3. The 1911 plates show the Olympic form of B deck, the officers' house and the aft A deck entrance. Do not build Titanic's version of these from the plates. Use the Titanic boxes tagged C in the records.
4. Colours come from text, never from black and white photographs.
5. The Shipbuilder uses the same deck letters as Titanic: boat deck, A promenade, B bridge, C shelter, D saloon, E upper, F middle, G lower. The caption to Fig 76, "Reception Room on C Deck", is a misprint. The reception room and dining saloon are on D.
6. The A deck stair box moved 1.2 ft to port after the first issue, and the half landing height is now 6.3 ft. Reread `rooms-grand-staircase-forward.json` if you used the first issue.

## Titanic boxes from modern plans

Two published plans of Titanic as completed give the B deck rooms, the Marconi suite and part of the officers' house.
One is in Mark Chirnside's paper on the A deck enclosure, the other in Doug Kerr's paper on the wireless.
Both come from Bruce Beveridge's work. They are modern reconstructions, so the boxes are C, with an error of 1 to 1.5 ft.
They are copyright. I measured positions and stored no copy.

| Space | X | Y |
|---|---|---|
| Restaurant | 603.0 to 648.0 | -45.4 to 27.7, bow to 30.4 |
| Cafe Parisien | 564.1 to 648.0 | 27.9 to 45.3 |
| Restaurant reception | 539.9 to 573.0 | -28.0 to 27.7 |
| Private promenades | 341.6 to 390.0 | 31.2 to 45.3 each side |
| Suites B 51 to B 56 | 340.8 to 390.0 | 14.8 to 30.9 each side |
| Marconi suite, boat deck | 285.0 to 294.4 | -12.9 to 9.8 |

## Possible frame error in datum.json

The two plans number the frames 1F and 1A next to each other, with no separate midship frame.
The table in `records/datum.json` has an extra one, so its forward frames may sit 3 ft too far forward.
With the 3 ft added, frame 40F falls at 309, where Plate III shows the stair wall. The expansion joint falls at 282.7, against 283 on the plate.
I did not edit the datum. The `exterior` worker should decide.

## Rooms ranked by quality of evidence

| Rank | Room record | Best evidence | Main weakness |
|---|---|---|---|
| 1 | cafe-parisien | Titanic photograph H1733, wall grid, Titanic plan | Table positions are C. The photo scale rests on an assumed 18 ft width, against 17.4 ft on the plan |
| 2 | staterooms (B 58 and B 59 only) | Titanic photographs H1728 and H1732 | Other cabins: Olympic photographs, and which Titanic cabin had which style is D |
| 3 | dining-saloon | Titanic photograph, furnished plan with 113 tables and 532 chairs placed, Shipbuilder text and plate | Titanic's own table plan, pillar places |
| 4 | reception-room | Furnished plan, Olympic photograph, text | Titanic's room was enlarged forward. The new limits and extra pillars are not placed |
| 5 | lounge | Furnished plan, photograph H1546, text | Colours are C or D |
| 6 | smoking-room | Furnished plan, photograph, text | Painted window subjects |
| 7 | reading-writing-room | Furnished plan, photograph, text | Recess step height |
| 8 | verandah-cafe | Furnished plan of both sides, photographs | Weakest photo grid, 3.1 ft check error |
| 9 | grand-staircase-forward | Plates for every level, Rau photograph, clock panel photograph, text | Dome size is D, landing height is C |
| 10 | turkish-baths | 1911 plan, photograph, text | Titanic's cooling room may lie further inboard than the plan |
| 11 | gymnasium | 1911 plan, photograph | Photo grid has a 25 percent scale mismatch |
| 12 | restaurant-reception | Titanic drawing | Shows intent, not the finished room |
| 13 | restaurant | Titanic plan, Olympic photograph, text, colour view | Titanic's tables are not placed |
| 14 | swimming-bath, squash-court, lifts, entrances, grand-staircase-aft | 1911 plates, text | Few or no Titanic images |
| 15 | parlour-suites | Titanic plan, secondary text, Olympic rooms | Doors and furniture |
| 16 | bridge-wheelhouse, officers-quarters, marconi-rooms | Titanic plan abaft X 268, British report, web accounts for contents | No interior image. The house forward of X 268 is D |
| 17 | purser-enquiry-office, barber-shop | 1911 plate, British report | No image, fittings are D |

## Coordinates and grids

- X is feet aft of the stem, Y is feet to starboard. Heights come from `records/datum.json`.
- Plan grids are 5 ft, letters fore to aft, numbers port to starboard. Wall grids are 5 ft by 2 ft.
- Images are in `refs/rooms/grids/`, calibrations in `refs/rooms/cal/`. Each room record lists the contents of its labelled cells.
- Plan grids exist for stair, lounge, reading, smoking, verandah, reception, saloon, restaurant, turkish and gym. Photo wall grids exist for the same rooms except the restaurant, plus the cafe.

| Plan | Fit error, rms | Largest error at check points |
|---|---|---|
| Saloon and reception (Fig 76) | 0.50 ft | 1.26 ft |
| Lounge and reading room (Fig 80) | 0.23 ft | 1.49 ft |
| Smoking room and verandah (Fig 83) | 0.07 ft | 1.62 ft |
| Stair, turkish, gym, restaurant (GA crops) | near zero | Not independent. Use 1 ft in X |

Photo wall grids are for identifying objects, not for measuring:

| Wall grid | Error at check points |
|---|---|
| Lounge, reading, smoking | 1.4 ft |
| Verandah | 3.1 ft |
| Stair, saloon | No check point. Estimated 15 and 20 percent |
| Cafe, reception, turkish | No check point, so the error is unknown |
| Gymnasium | No check point, 25 percent scale mismatch |

The digitised saloon has 532 chairs, the number The Shipbuilder prints. I drew all digitised furniture back on the plans and it landed on its symbols.
The plate measures the saloon and reception up to 1.4 ft wider than the hull. The records clip them to 46.2 ft each side and keep the measured value.

## Conflicts and what I chose

| Subject | Conflict | Choice |
|---|---|---|
| Marconi rooms | The British report says amidships, abaft the forward funnel casing, and the Titanic plan agrees. Two web accounts say 40 ft from the bridge, which falls inside the casing | Report and plan. The boxes are C |
| Officers' cabins | The 1911 plan and Wikipedia put several officers on opposite sides | Plan boxes kept because they can be measured |
| Smoking room painting | Plymouth Harbour, or The Approach of the New World | Plymouth Harbour, by the RMG letter LMQ/7/2/41. The other hung on Olympic |
| Cabin in Fig 102 | C 84 or C 64 | C 84, from the page scan |
| Saloon length | 114 ft in The Shipbuilder, 112 ft in the British report, 114.6 ft on the plate | 114.6 ft |
| Bridge front | About X 186 on the plate, 190 ft in the British report | Position belongs to `records/datum.json` |

## Known differences from Olympic

- Cafe Parisien, private promenades and restaurant reception exist on Titanic only in April 1912.
- The restaurant reaches the port shell and opens to the cafe.
- Cabins A 36 and A 37 stand in the aft A deck entrance (C).
- The Marconi rooms are amidships, not on the port side.
- The reception room has more pillars (C, wreck evidence) and was enlarged at the expense of the entrance halls (C, Andrews notes).
- Titanic's wheelhouse front is flat (C).

## Missing

- A Titanic plan as built for the forward boat deck, the aft A deck entrance, D deck and F deck. It would settle more D items than any other single source.
- No image is still pending. The Wikimedia file name `Titanic_boat_deck_plan_zh.png` does not exist.
- The Father Browne Marconi room photograph and the one reported Titanic verandah photograph.
- Standard cabins and corridors are not digitised wall by wall. `refs/below/plates/` and `refs/below/walls/` cover them.
- Tread, riser, moulding and carving profiles.

## Source limits

- The Beveridge plans, at trmaarchive.com and in the Chirnside and Kerr papers, are copyright. I read positions from them and copied nothing.
- WFC and NAVB are Wikipedia pages. CAM, SB12 and some BRY items were read second hand. All are C at best.
- Encyclopedia Titanica refused automated reading, so nothing here cites it.

## Rebuild and check

```
tools/bk --run python3 -I tools/rooms_grids.py
python3 -I tools/rooms_make.py
python3 -I tools/rooms_check.py
```
