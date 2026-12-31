# Below: second and third class, crew spaces, machinery, holds, partitions

State: RMS Titanic, 10 to 15 April 1912. Axes and evidence tags follow BRIEF.md. Owner: `below`.

## Files

| File | Content |
|---|---|
| records/partitions.json | every traced room, cabin, passage, casing and hatch on ten decks, 1,992 regions, with berths where the plan prints them |
| records/below-second-class.json, below-third-class.json, below-crew.json | rooms with place, size, finish, furniture, photographs |
| records/below-machinery.json | 29 boilers, bunkers, uptakes, engines, turbine, condensers, pumps, electric plant, shafts, steering gear |
| records/below-bulkheads.json | bulkheads A to P, doors, double bottom |
| records/below-holds.json | hatches 1 to 6, holds, tanks |
| records/below-bulkhead-evidence.md | why the bulkheads stand where they do |
| refs/below/plans/ | deck plans straightened to ship coordinates, 10 px per ft, X = 888 - px/10, Y = py/10 - 52 |
| refs/below/sections/ | engine and boiler room sections and two room photographs, with calibration |
| refs/below/grids/ | the same pictures with labelled grids, 20 files |
| refs/below/grid/machinery.json | raw machinery readings per drawing |
| refs/index-below.csv | sources |

The generators are tools/partitions.py, tools/below_records_a.py and tools/below_records_b.py. Change those, not the JSON files.

## Quality of evidence, best first

1. **Watertight subdivision.** The British report gives every compartment length and every door for Titanic. The lengths sum to 850 ft, and frames printed on Plates VI to VIII match. Conf A, except bulkhead A, which may be one frame out.
2. **Engine and turbine rooms.** Plates VII and VIII and Figs 51 and 53 carry frame numbers or deck lines. Two drawings put the engine axes at 16.6 and 16.9 ft off the centre line. Conf B, error 0.4 to 0.7 ft.
3. **Boilers and bunkers.** Tank top plan, Plate VI and Fig 44. Boiler lengths measured on Plate VI are 12.0 and 20.5 ft against 11 ft 9 in and 20 ft in the text. Conf B, error 0.8 ft.
4. **Deck partitions from C deck down.** One 1911 plan for both ships. Conf B for Olympic, error 0.8 ft on E to tank top and 1.5 ft above. Titanic differences are listed below.
5. **Second and third class public rooms.** Text and Olympic photographs of 1911. Fig 113 and Fig 119 were solved as cameras, so heights and pillar rows are measured, with about 0.5 ft error in Fig 113. Colours rest on secondary sources.
6. **Crew rooms, galleys, mail room, stores.** Place and headcount are good. No interior photograph was found, so furniture is mostly unknown.
7. **B deck and A deck cabins on Titanic.** Weakest. The plan shows Olympic, and Titanic was rebuilt there.

## Where Titanic differed from the 1911 plan

Conf A, British report against The Shipbuilder:

| Place | Titanic | 1911 plan and text |
|---|---|---|
| A deck | 192 ft steel screen with windows at the forward end | open promenade |
| B deck | 97 first class staterooms, 198 berths | 67 rooms, 123 berths |
| C deck | 148 first class rooms | 136 |
| D deck | 50 first class rooms | 49 |
| G deck, bulkheads B to C | 26 rooms for 106 people | open berths, 164 in all |
| G deck, bulkheads C to D | 7 third class rooms for 34 people | open berths beside the squash court |
| G deck aft | 186 third class people in 60 rooms | part marked second class |

Conf C, from search extracts whose pages I did not open: Titanic had suites on the B deck promenade, a shorter second class B deck promenade and a slightly larger D deck reception room.

**Do not build the B deck cabins of Titanic from partitions.json.** It holds the Olympic arrangement. Only stairs, casings and hatches there are safe.

## Conflicts and the choice made

| Question | Sources | Used |
|---|---|---|
| Deck of the third class general and smoking rooms | British report: B deck. Plan and Shipbuilder text: C deck | C |
| Turbine and condensers | Plate V: 2 to 4 ft further aft than Plate VIII | Plate VIII, it prints frames |
| Engine room fans | Shipbuilder: four. British report: six | six |
| Centre propeller | Shipbuilder: 4 blades, 16 ft 6 in. Builder notebook quoted by Mark Chirnside: 3 blades, 17 ft | open, `exterior` decides |
| Kitchens | British report: galley 45 ft. Shipbuilder: nearly 160 ft for all kitchens | both, they measure different things |
| Bulkhead M | frame 71A outboard, 72A in a recess at the centre | both, stepped |
| F deck height at the bow | British report prints 25 ft 6 in | datum sheer, the figure looks like a misprint |

## Wreck evidence

All conf C, from Wikipedia's article on the wreck. The firemen's mess and dormitories, parts of Scotland Road and the orlop holds have been entered. The five boilers of room 1 lie in the debris field. The stern decks have fallen on the reciprocating engines. The centre propeller is buried. I found no published interior survey of the engine rooms or the mail room.

## Calibration version 2

The first version had three faults, all corrected on 30 December.

- **B deck.** The centre line was 14.5 ft off. `exterior` found the same fault and measured 13.6 ft. The ship side is now symmetrical to 0.8 ft.
- **E deck, X below 516.** The stem anchor was the end of the centre line, not the bow tip. Rooms were up to 8 ft too far aft. Bulkheads C, D and G, which were not used in the fit, now fall within 1 ft.
- **C and D decks, forward of X 228.** Rooms were about 3 ft too far forward.

Hatch trunks 2 and 3 now agree on all decks within 0.3 ft. Trunks 1 and 5 agree within 2.1 ft. Trunks 1 to 3 on C, D and E are part of the fit, so their agreement there is not an independent test. The old plans are in refs/below/plans/v1/. Four open deck areas on B, marked `clipped`, still lack their port limit.

## Checks

- Berths read on the plan against Shipbuilder Table VI: B 123 of 123, C 305 of 310, A 31 of 42.
- 29 boilers traced, 24 double-ended and 5 single-ended.
- Every box lies inside the hull. Every D item names what would settle it and is in records/unconfirmed.md.

## Not done

- The Engineer and Engineering 1911 were not opened. No number comes from them.
- Cabin numbers are missing. The plans in the US National Archives, case A55-279, have them, and I found no free readable copy.
- Positions of tables, bunks and galley ranges are not on any source I opened.
- 100 regions on BOAT, A, B, O and T have a shape but no name.
