# What the model took from third party sources

Facts only: source, what we took, licence as stated. Found from the source notes in the code and records and from the refs indexes. A part whose note doesn't name its source would be missed. The model in this repository contains all of it. The drawings and photographs themselves are not included, except those listed in SOURCES.md. Our licences cover our own work, not rights that others may hold in their drawings.

## Traced outlines

An outline here means a shape or layout read point by point from a drawing or photograph.

| No. | Our file | Source | What we took | Licence as stated |
|---|---|---|---|---|
| 1 | parts/exterior-shell/landings.json, used by src/hull/shellwork.mjs | Bob Read, Titanic shell plating, revision 9 | 44 seams, 575 butts, 2 straps, 50 bilge points, 3 vents | CC BY-NC-ND 4.0, copyright 2010 |
| 2 | src/plain/titanic-b.mjs, parts/plain/trace-B.json | Plan from the Bruce Beveridge collection, reproduced in Chirnside 2016, page 3. The article does not say who drew it, when, or under which licence | Room layout of the whole B deck, read in pixels: 594 points, 814 lines, 39 doors. It is in all plain B deck zones and in records/rooms-*.json where BEV is named | Our records say copyright |
| 3 | records/exterior-hull-offsets.json | Harland and Wolff body plan as reproduced by S. Halpern, Stability and Trim | Table of half breadths, 29 stations by 25 heights. The whole hull shape depends on it | Copyright of the authors |
| 4 | src/stair/figures.mjs, then parts/stair-tex and the stair GLBs | Photograph of the surviving Olympic clock panel, 2021, Wikimedia Commons | Outlines and folds of the two clock figures, points read by eye. No picture is sampled | CC BY-SA 4.0, credit the author |
| 5 | src/hull/boats.mjs, LINES and profile | Bob Read, 30 ft main lifeboat | Half breadths, 11 stations by 6 heights, 16 profile points, 13 strakes. Name and number places from sheets 5 and 6 | None recorded |
| 6 | src/hull/top.mjs and roofs.mjs, water pipes | Bob Read, Water Pipes on Titanic's Funnels, figures 5 to 22 | Pipe routes on the four funnels and the engine house. Read calls the routes a proposal | Private study in our index. No licence text found in the PDF |
| 7 | src/hull/ends.mjs, bow rail | Bob Read, fore rails, figure 2 | Places of 30 rail posts, read in pixels | No licence text found in the PDF |
| 8 | src/hull/rigging.mjs, flags and pennant | Art Braunschweiger, TRMA flags, 2005, plates 3 to 5 | Layout of the mail pennant, house flag and ensign | Copyright 2005 Titanic Research and Modeling Association |
| 9 | src/hull/vents.mjs and roofs.mjs | Bob Read: ventilator modifications, angled duct, fourth funnel ventilators, ventilator 37 | Profiles and places of fan housings, ducts and the after cover, some read in pixels | Private study in our index. The ventilator 37 page is marked copyright of the authors |

## Dimensions and places

| Our file | Source | What we took | Licence as stated |
|---|---|---|---|
| records/exterior-ports.json, starboard | Bob Read, revision 9 | Places and sizes of 600 side lights | CC BY-NC-ND 4.0 |
| records/exterior-ports.json, port | TRMA side light sheet, Beveridge and Giacobbe | Places and sizes of 605 side lights | Copyright of the authors |
| records/openings.json | TRMA side light sheets | 15 B deck windows and 10 shell doors | Copyright of the authors |
| records/stair-aft-opening.json, src/hull/openings.mjs | B deck plan, Bruce Beveridge collection, printed by M. Chirnside | One opening: X 543 to 559, Y -9.6 to 9.7 | Copyright of the authors |
| src/hull/shellwork.mjs | Bob Read, revision 9 | Ash doors, coaling covers, injection openings, outlet | CC BY-NC-ND 4.0 |
| src/hull/rigging.mjs | TRMA rigging diagram, sizes and article | Rope sizes, stay order, some shroud feet and mast heights | Copyright of the authors |
| src/hull/rigging.mjs and top.mjs | Bob Read, Titanic's Funnels, figures 1 to 18 | Whistles, ladder, steam pipes, cap and plate lines. Some shapes, not measured one by one | No licence text found in the PDF |
| src/hull/ends.mjs | Bob Read: windlass, winches, cargo cranes, centre anchor, anchor clamps. TRMA anchors | Dimensions and arrangement. Many shapes marked estimated | No licence text found in the PDFs. TRMA anchors: copyright of the authors |
| src/hull paint and deck planks | TRMA paint and deck articles | Colours and plank widths | Copyright of the authors |
| src/adeck/tex.py | Photograph of the White Swan Hotel suite, 2012, Commons | Pattern of the lounge glass, drawn by us | CC BY-SA 4.0, credit the author |

## Side lights with a second source

From parts/exterior-shell/sightings.csv against records/openings.json, 1,204 lights. The list per light is publish/side-lights.csv.

| Check | Starboard | Port | Both |
|---|---|---|---|
| Within error on a photograph | 134 | 35 | 169 |
| Placed from a photograph | 2 | 3 | 5 |
| Within error on Plate III of 1911 | 159 | 0 | 159 |
| Seen on a photograph, but outside the error | 29 | 4 | 33 |
| Seen on Plate III, but outside the error | 31 | 0 | 31 |
| No second source | 244 | 563 | 807 |

- 333 lights have support from a photograph or the 1911 plate.
- 871 don't: 304 rest on the Read drawing and 567 on the TRMA sheet. For 64 of these a second source was seen but didn't agree.
- Starboard C deck: 114 of 115 are supported. Port D, E, F and G decks: none of 489.

## Stated rights of the sources we keep

- The Shipbuilder plates. Our scans come from archive.org, item the_shipbuilder_special_numbers_images_201909, "The Shipbuilder Mauretania, Olympic & Titanic Souvenir Numbers", 1911, from the collection of João Gonçalves. The item's licence field is http://creativecommons.org/publicdomain/mark/1.0/ (Public Domain Mark 1.0). Read on 31 December 2026, saved as publish/rights/archive.json.
- William H. Rau, D deck reception room of Olympic, 1911. Commons: licence "Public domain", categories PD-old-100-expired and PD-scan (PD-old-auto-expired). Credit: Library of Congress, LCCN 2002721353.
- Dining saloon, from John Bernard Walker, An Unsinkable Titanic, 1912, page 133. Commons: licence "Public domain", category PD-old-100-expired.
- Both Commons answers are saved as publish/rights/commons.json.

## Second Beveridge plan, on the Boat Deck

Found on 31 December, after the B deck decisions. Source: plan of the Titanic Marconi suite from Beveridge and others, The Ship Magnificent, printed in D. Kerr, The wireless installation of R.M.S. Titanic, Figure 2 (key KERR in our records). Our records say copyright. The source note in the model names our two records and not the plan, so the first search did not find it.

| Rooms | In the records | On the 1911 plate |
|---|---|---|
| Marconi silent room, operating room, bedroom | rooms-marconi-rooms.json, items silent, operating, bedroom, gear-layout | Other place: against the port side, X 282.6 to 307 |
| Three passenger cabins, starboard | rooms-officers-quarters.json, item after-cabins | Other use: fourth officer, fifth officer, second steward |
| Lavatory, oilskins, stewards, bath | rooms-officers-quarters.json, item titanic-layout | Same four spaces, about 2 ft further forward: X 269.4 to 279.5, cross walls at Y -2.2 and 4.0, short walls at X 273.2 and 274.9. Our model has X 271.5 to 282 |
| Lift gear | the same item | X 295.0 to 307.1, Y -10 to 10. Our model has X 296.8 to 308.3 |

All 11 rooms are in plain-S2-boat, all levels, built by src/plain/boat.mjs. With them go 11 lamps, 12 doors, their part of the floor, ceiling and collision mesh, and the rooms in coverage.json, coverage-plain.json, parts/plain/rooms.csv, zones-BOAT.json and trace-BOAT.json. The viewer has no place name for them. The model has no furniture and no wireless sets there.

The cabin walls beside the passages do not depend on this plan. Measured on the plate with publish/work/plate-walls.py: port Y -13.0, starboard Y 13.4 to 13.6. The model has Y -12.9 and 12.8. The lines at Y -9.7 and 10.2 are the other side of the passages, at the casing. The boxes of these cabins in rooms-officers-quarters.json wrongly run to that side. An earlier version of this file said that the plate puts the cabin walls at Y 10.4. That was wrong.

The three skylights over the house rest on Plate III. The aerial lead-in ends on the roof at X 292, Y -6, above the silent room. Its note names the TRMA rigging diagram and says grade D. No measurement was found behind it.

## All chains from other authors

From publish/work/chains.py over the records and the parts folders, 31 December. The full list is chains.json. Copies of records in work folders are not repeated here. Bob Read's items are in the tables above.

| Source | What reaches the model | State |
|---|---|---|
| B deck plan, Beveridge | Plain B deck, aft first class stair opening | In the model as read from that plan |
| Marconi suite plan, Beveridge, printed by Kerr | 11 rooms on the Boat Deck | In the model as measured on that plan |
| Titanic general arrangement, Beveridge, preview at trmaarchive.com, not copied | One fact: the wheelhouse had a flat front (src/hull/fore.mjs, grade D). Its size is a guess after the 1911 plate, the five windows come from Wikipedia. Mengot's article also states the flat front | Fact with credit |
| Corrections to models, Beveridge and others, TRMA fix.txt and its diagrams | One fan with duct, blower connection and cowl seat beside funnel 2 port, and part of the reason for four cowls | Item 9 above |
| Halpern, Stability and Trim | Hull offsets, perpendiculars, height of the sheer at the bow | Measurements with credit |
| Halpern, Lifeboats, Launch Times, List and Trim, figure 1 | Place of the two Engelhardt boats on the roof, X 245.6 | Measurement with credit, new in this list |
| TRMA sheets and articles | Side lights, shell doors, rigging, davit spans, chocks, gripes, derrick of 64 ft, expansion joint cover, paint, planks | Measurements and facts with credit. Derrick, davit spans, boat gear and joint cover are new in this list |
| Mengot, blueprints article db-09 | One fact: round lights below the officers' windows. Place and size are our reading of the 1911 plan | Fact with credit |
| Bryant colour research, on trmaarchive.com | Colours of floors, carpets and chairs in four rooms | Facts with credit |
| Wikipedia, third class facilities, which cites Beveridge | Colours and finishes in third class | Facts with credit |

Records that name one of these authors but that no model code reads: barber shop, Cafe Parisien, entrances, parlour suites, restaurant and its reception room. The furniture kit reads the parlour suites record in one review script. The kit is not in release 8.

Limit: a line whose note and record both leave out their source would still be missed.

### Where the Boat Deck port line came from

The plain builder answered on 31 December. There is no record of how Y -12.9 in src/plain/boat.mjs was chosen. The number is the same as the port wall of the silent room in records/rooms-marconi-rooms.json, which was measured on the Kerr plan, so that is the likely origin. Starboard Y 12.8 is the same as the after cabins in the record. The model used both lines further forward, along the officers' rooms from X 222.2, where the published crop of the Kerr plan (it stops at X 268) shows neither.

Our own measurement on the 1911 plate gives Y -13.0 to port and Y 13.4 to 13.6 to starboard, with an error of about 1 ft. The model keeps -12.9 and 12.8. The numbers Y -9.7 and 10.4 in the officers' quarters record are the casing side of the passages, not the cabin walls.
