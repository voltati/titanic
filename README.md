# RMS Titanic 3D model

This project is work in progress. You can walk through a 3D model of RMS Titanic as she was in April 1912 at real size in a browser at an eye height of 1.65 metres, ride three lifts, climb 124 flights of stairs and 4 ladders, or fly around the ship.

**The graphics are not finished.** Light, materials and reflections are still simple, so rooms can look like plastic models. Future versions will look much more realistic.

The ship is 882 feet 9 inches long across 10 deck levels. The aim is every room on every deck, crew and machinery spaces included. AI agents built the model, code, and records under human direction, and separate agents checked renders as blind critics.

![Port quarter view of the Titanic model at sea](docs/images/hero-whole-ship.jpg)

Titanic model, release 9, CC BY-SA 4.0, work in progress. Hull plating measured from a drawing by Bob Read. The grey oval forward on the white hull is the shadow of the emergency cutter.

The pictures below show release 9, the version in this repository. The hull plating, the B deck rooms and some fittings were measured from modern drawings. [SOURCES.md](SOURCES.md) names the drawing behind each part. Our licence covers our own work, not rights that others may hold in their drawings.

## What works and what is missing

The viewer loads 204 zones, 2,539 lights, and 84 jump places.
Release 9 passed 52 of 52 stair walks and 40 of 40 walks at the ends of the ship.
Release 7 passed 24 of 24 lift rides and 1,405 of 1,405 unblocked shell openings.
Release 6 reached 1,941 of 1,986 rooms on foot. We did not repeat that count for releases 8 and 9.

Hull, superstructure, funnels, masts, boats, and deck fittings are built against photographs of Titanic, though faults remain.
Furnished spaces are the forward grand staircase, reception room, first class dining saloon, lounge, reading and writing room, second class dining saloon, and third class general room, smoking room, and entrance.
First class and third class rooms rest partly on photographs of Olympic.

Most of the 1,992 spaces on the 1911 plans, including cabins, crew rooms, galleys, stores, and passages, are plain rooms with walls, floor, doors, and a lamp.
The gymnasium has no furniture. Drafts for the after first class staircase and detailed cabins stay outside the ship.

## Photographs against the model

Each pair puts a photograph on the left and a release 9 render from the same camera on the right. The model omits people by choice.

![Starboard bow photograph of Titanic beside the release 9 model](docs/images/pair-starboard-bow.jpg)

Photograph of Titanic by F. G. O. Stuart, 10 April 1912, public domain on [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:RMS_Titanic_3.jpg). Titanic model, release 9, CC BY-SA 4.0, work in progress. Hull plating measured from a drawing by Bob Read.

Funnels, masts, and sheer line fall in the same places. The sides lie in shadow, sea height is an estimate, and a narrow red band shows at the waterline.

![Poop deck photograph of Titanic beside the release 9 model](docs/images/pair-poop-with-errors.jpg)

Photograph of Titanic by Thomas Barker, Cork Examiner, 11 April 1912, public domain on [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Poop_Deck_from_Boat_Deck.jpg). Titanic model, release 9, CC BY-SA 4.0, work in progress. Hull plating measured from a drawing by Bob Read.

Cranes, railings, stairs, and the white poop front follow the photograph. The ventilators on the poop may still differ in number and size.
In release 8 a thick mast stood at the right edge of this view. The comparison camera was in the wrong place, and it is corrected.

![Forward grand staircase photograph of Olympic beside the release 9 model](docs/images/pair-grand-staircase.jpg)

Photograph of Olympic by William H. Rau, June 1911, public domain on [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Grand_Staircase_aboard_the_RMS_Olympic_(William_H._Rau_1911).jpg). Titanic model, release 9, CC BY-SA 4.0, work in progress.

Stairs, clock panel, balustrades, and the cherub lamp follow the photograph of Olympic. The carving is coarser than in the photograph, and a black and white photograph does not prove the colours.

![First class dining saloon photograph of Olympic beside the release 9 model](docs/images/pair-dining-saloon.jpg)

Photograph of Olympic by John Bernard Walker, taken 1911, public domain on [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:1st_Class_Main_Dining_Room.jpg). Titanic model, release 9, CC BY-SA 4.0, work in progress.

Columns and ceiling pattern follow the photograph of Olympic. The ceiling ribs are too faint. Tables are laid where the photograph shows bare tables.

## How places and sizes were found

The British inquiry report's registered particulars set the length at 882 feet 9 inches in [records/datum.json](records/datum.json). Coordinates run in feet aft of the stem, feet to starboard, and feet up. Hull offsets come from the Harland and Wolff body plan reproduced by Samuel Halpern in "Stability and Trim".

The hull has 1,204 portholes, called side lights. Of these, 333 have a second source, 807 have none, and 64 have a second source that gives another place.

Every recorded dimension carries a source and grade across 43 files in `records/*.json`.

| Grade | Meaning | Entries |
| --- | --- | --- |
| A | Direct evidence of Titanic: photograph, builder's plan, wreck survey, or inquiry evidence | 319 |
| B | Evidence from Olympic or the shared class, no known difference on Titanic | 2,531 |
| C | Good secondary source, a named book or researcher | 1,482 |
| D | Inferred or unknown | 869 |
| Total | 43 record files | 5,201 |

About 6 percent of entries have grade A and almost half have grade B.
Much of the ship rests on Olympic, the sister ship. A photograph of Olympic is not proof for Titanic by herself.
Another 91 bullet points plus tables sit in [records/unconfirmed.md](records/unconfirmed.md).

## Known faults

The most visible faults of release 9 come first. Full lists are in [open-faults.md](open-faults.md) and [records/unconfirmed.md](records/unconfirmed.md).

- The lounge panelling and the reception room are darker than in the photographs, and the lounge mirror is a flat grey shape.
- The red floor test finds places where the unfinished lower floor shows. It counts 262 red pixels in 35 of 1,728 pictures against a target of 0. The largest place is under a house door on the port side of A deck.
- The folded deck chairs on the Boat Deck are plain boards.
- The upper counter at the stern is listed as about 1.1 feet outside three photographs. The sea height in the starboard bow view is a grade D estimate of 10.05 metres above the keel.
- Release 9 was not reviewed by blind critics. We did not check every other fault of release 8 again.
- The speed of release 9 was not measured. Release 8 ran at 59 frames per second on one laptop with Intel graphics. Its worst frames were 116.7 milliseconds walking and 183.3 milliseconds flying, over our limit of 100.

## Progress

Work ran from 20:48 Central European Time on 30 December 2026 to release 9 at 13:46 on 31 December 2026. Release 9 holds repairs from the findings of two blind critics of release 8.

![Starboard bow from the photograph and the first draft to releases 3, 7, 8, and 9](docs/images/series-starboard-bow.jpg)

In reading order: the photograph by F. G. O. Stuart, the first draft from 30 December 2026 at 21:28, and releases 3, 7, 8, and 9. Titanic model, CC BY-SA 4.0, work in progress. Hull plating measured from a drawing by Bob Read.

The first draft has no sea, so the red bottom shows. The sun stands elsewhere from release 8 on, so the side is darker from light and not paint. Read the full release story, failures, and overlay check in [docs/progress.md](docs/progress.md).

## How to run it

You need Node 22 and a browser. We tested these commands in a fresh copy.

```sh
cd viewer
npm ci
npm run build
SHIP_BUILD=next ./visit.sh
```

Open the address that the last command prints. [HANDOFF.md](HANDOFF.md) lists the commands that build the ship again and run the checks.

## Downloading the references

184 reference files are not in this repository. [docs/missing-refs.md](docs/missing-refs.md) lists each one with its source.

```sh
tools/fetch-refs          # download the files that have a direct link
tools/fetch-refs --list   # show the files you must get by hand
tools/fetch-refs --check  # compare the files on disk
```

The script can download 43 files. Another 62 are made again from other files. For 72 we know the page but not the direct link, and 7 need a download by hand. The viewer works without any of them.

## How to continue

1. Install the viewer and fetch the linked references with the commands above.
2. Read [HANDOFF.md](HANDOFF.md), [records/unconfirmed.md](records/unconfirmed.md), and [open-faults.md](open-faults.md).
3. Pick one fault, measure it in a photograph of Titanic first, update the record, and update the part.
4. Run the checks and give the pairs to a new blind critic with [critics/EYE-TEMPLATE.md](critics/EYE-TEMPLATE.md).

## Sources, credits, and licences

We collected 630 reference files. Of these, 446 go into this repository and 184 are linked only in [docs/missing-refs.md](docs/missing-refs.md) because their terms do not allow a copy here or are not clear. Five pictures from Royal Museums Greenwich come from Wikimedia Commons. [docs/permissions.md](docs/permissions.md) lists whom to ask.

Hull offsets are credited to Samuel Halpern from his reproduction of the Harland and Wolff body plan in "Stability and Trim". Side light places are credited to Bob Read for 573 side lights and to the Titanic Research and Modeling Association for 586 side lights, with 45 from our own photograph record.

| Part | Licence |
| --- | --- |
| Our code | GPL-3.0-or-later |
| Our model, textures, renders, records, measurements, and documents | CC BY-SA 4.0 |
| Photographs, plans, and third-party files | Own status in [SOURCES.md](SOURCES.md) |
| Shell plating drawing by Bob Read | CC BY-NC-ND as stated in the file, unchanged in its own folder, outside repository licences |
