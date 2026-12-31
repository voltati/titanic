# Shell inventory for April 1912

The table counts installed sidelights. The register also lists starboard D177, which lacks an identified opening. The profile grid runs aft in 50 ft columns. Heights are in feet above the underside of the keel. Port has negative Y. Each row of openings.csv gives one item with its cell, position, dimensions, state and evidence. cells.json indexes those items by deck, including empty cells. B deck belongs to the hull builder. The last two columns below count candidate traces and butt intersections before rejecting labels, corners, bilge fittings and doors. They count drawing measurements, not installed plates.

| Cell | Port C / D / E / F / G | Starboard C / D / E / F / G | Traces | Joins |
|---|---|---|---|---|
| C00 | 4 / 2 / 3 / 0 / 0 | 4 / 2 / 3 / 0 / 0 | 25 | 29 |
| C01 | 7 / 8 / 9 / 9 / 9 | 7 / 8 / 9 / 10 / 9 | 28 | 45 |
| C02 | 5 / 8 / 9 / 8 / 8 | 4 / 7 / 8 / 7 / 8 | 29 | 40 |
| C03 | 3 / 8 / 7 / 8 / 8 | 3 / 8 / 7 / 9 / 3 | 27 | 30 |
| C04 | 8 / 9 / 8 / 8 / 0 | 8 / 9 / 9 / 9 / 0 | 24 | 36 |
| C05 | 8 / 7 / 7 / 4 / 0 | 8 / 7 / 10 / 8 / 0 | 27 | 38 |
| C06 | 8 / 10 / 9 / 9 / 0 | 8 / 10 / 9 / 8 / 0 | 27 | 41 |
| C07 | 10 / 16 / 7 / 7 / 0 | 10 / 16 / 9 / 5 / 0 | 27 | 44 |
| C08 | 10 / 22 / 7 / 7 / 0 | 10 / 22 / 9 / 8 / 0 | 27 | 44 |
| C09 | 9 / 18 / 9 / 8 / 0 | 9 / 16 / 9 / 8 / 0 | 27 | 42 |
| C10 | 9 / 16 / 10 / 10 / 0 | 9 / 12 / 8 / 7 / 0 | 27 | 42 |
| C11 | 10 / 14 / 7 / 10 / 0 | 10 / 13 / 9 / 11 / 0 | 27 | 35 |
| C12 | 9 / 11 / 9 / 7 / 0 | 10 / 10 / 10 / 9 / 0 | 24 | 30 |
| C13 | 0 / 9 / 8 / 7 / 0 | 0 / 9 / 8 / 8 / 0 | 26 | 32 |
| C14 | 0 / 9 / 9 / 9 / 8 | 0 / 9 / 8 / 8 / 8 | 27 | 41 |
| C15 | 4 / 9 / 9 / 9 / 8 | 3 / 9 / 8 / 8 / 8 | 28 | 29 |
| C16 | 8 / 9 / 6 / 6 / 4 | 8 / 9 / 6 / 6 / 4 | 32 | 43 |
| C17 | 4 / 0 / 0 / 0 / 0 | 4 / 0 / 0 / 0 / 0 | 18 | 1 |

## Sources and registration

* The Shipbuilder, 1911, plates III and IV, figure 14 and hull and machinery descriptions, B. The profile uses X 1 and 851 at the waterline and three keel points in refs/exterior/cal/profile1911.json. The stem sheer differs by about 2 ft. Datum heights take priority. The body plan has about 0.2 ft reading uncertainty. The profile tolerance at the ends is about 1.5 ft.
* Bob Read, Titanic shell plating expansion revision 9, C. Private measurements in feet, never a texture. Five overlapping inspection tiles run aft to forward. The horizontal axis is reversed. The vertical axis measures distance around a transverse section, not height. At X 426 the keel edge is at girth 0.89, I/J at 41.89, K/L at 50.39, Q/R at 76.8, R/S at 81.22, S/T at 86.38 and T/U at 90.12. The three lines about 44 mark the bilge keel. The J/K seam is interrupted by doubling. Do not follow the counter's radial construction lines as laps. The notes distinguish dashed port butts and a port coal opening. Frank Giacobbe's TRMA sheets give sizes. The registered port positions have 0.41 ft RMS uncertainty, with 3.1 ft worst case. Starboard positions read to 0.1 ft against Read.
* Photos under refs/exterior/photos use the dates in refs/index-exterior.csv. Stuart, rms-titanic-3, 10 April, starboard bow through C17. The local bow fit uses 15 forecastle lights. rms-titanic-4, April, confirms the port sheer. Welch, rms-titanic-2, trials on 2 April, and the 10 April Cherbourg view give the counter profile. Cobh, 11 April, gives C00 through C17 above water. Odell, 11 April, resolves the rivets and doors in C05 and C06. Titanics_skrov, April, shows the outer rims and the stagger of the rows under B. Browne's starboard bow view looks along the quay and shows the inside of the bulwark. The side below is hidden. These are A where the identification is sound. A photograph taken in service cannot resolve the submerged plating.
* Welch, Olympic stern and rudder, April 1911, B for castings. The white band and four centre blades belong to Olympic. The January 1924 Olympic dry dock photograph gives the view along the shafts, not Titanic's blade count. Both show the shaft bosses, nuts and blade roots.

## Work list at inspection

| Cell and deck | Position and dimensions in feet | Evidence and state before detail pass |
|---|---|---|
| C00 to C17, T to B | Length 882.75, moulded beam 92. Sheer and tumblehome in ship.js | Body plan B. Built by hull. Retain the fairing changes under the machinery until the hull builder resolves them. |
| C00, T to C | Rolled stem at stemX, hawse doubling around X 16 to 20, mooring ovals X 35.5 and 62.6, C +0.35, 2 by 1.4 clear | Shipbuilder B and Stuart A. Stem simplified. Ends owns the hawse and anchors. |
| C00 to C16, T | Keel plate and flat bar about 1.6 wide and 0.25 deep, no added depth below datum | Shipbuilder B. Existing underside simplified. |
| C00 to C17, T to C | In and out strakes, typical plate 30 by 6. Bottom double rows, topside triple or quadruple, butt quadruple. Shank at most 1.25 in | Shipbuilder B, Read C, Odell A. Generic tile to replace. Pitch, head and relief D. |
| C03 to C04 and C11 to C12, T | J/K X 183 to 237 and K/L X 576 to 645, 1 inch reinforcement on both sides | Chirnside citing Carruthers, 13 February 1912, C. Missing. Forward frame indexing uncertain by 3 ft. Width and exposure D. These are below water. The expansion joints above B belong to the superstructure. |
| C05 to C11, T | 25 inch bilge keels. Read marks X 284 to 574, Shipbuilder about 300 ft | B length and C ends. Single sheet needs thickness and root. |
| C00 to C17, C to G | See openings.csv. Forecastle 16 port and 15 starboard. Dining pairs have two distinct heights. C aft has wide windows. | Read and Giacobbe C. Simplified recesses, flat glass and door leaves. Keep the actual holes. |
| C02, C03, C06, C09, C13 and C14, E | X about 142, 174, 319, 469, 663, 702. Door plates about 4.5 by 6.8 or 2.85 by 5.55 | Read C. Closed covers missing. Small doors at 319 and 469 starboard only where the port lights disagree. |
| C03 to C10, F | Rounded coaling covers about 1.85 by 2.45 with central 0.5 circle. 20 solid and one dashed at X 277.65 | Read C. Missing. Retain the starboard sidelight at the dashed port cover. |
| C05 and C06, D | First class paired doors X 293.85 and 305.9, 4.35 by 6.4. Two panes, three straps, bolts, rounded corners | Odell A, port D. Leaf built, needs hinge barrels and a rebate. |
| C13, C | X 673 and 682, two doors about 4 by 6.5 | Read C. Plain leaves. |
| C11 and C12, T | Injection openings X 594 and 624 at girths 42.85 and 40.75, 5.2 by 2.9. Condenser outlet X 596.6 girth 66.45, 4.2 by 2.3 | Read C. Missing. D for the hidden duct and opposite side. Odell shows dark mouths below E lights. |
| C00 to C17, F to C | Red ends at Z 35 in the skeleton. Black up to C +2.925 then 10.5 inch yellow and white above C +3.8 | TRMA paint C and Stuart A. Built. The 34 ft 7 in load line is not a colour limit. |
| C00 and C01, C | TITANIC X 41 to 56.3, height 1.5, centre C +0.65 | Stuart local fit C overrides the centre plane estimate of X 62 to 85. Check proportions. |
| C17, C | TITANIC over LIVERPOOL, both 1 high, 9 and 11 wide | Earlier film notes D. Simplified. Spacing and centring unresolved. |
| C00 and C16 to C17 | Six inch figures at foot intervals on the upright near the after perpendicular and at the stem | Welch B, D range and bow. Missing. |
| C14 to C17, T | Shaft bossings to X 816 at Y ±19.5. Stern frame 68.25 high by 37 ft 4 in. Aperture X 836 to 848, Z 3 to 24.2 | Shipbuilder B and Plate III. Aperture built. Fairings simplified. Boss and skeg details missing. |
| C16, T | Wings 23.5 diameter, three blades, 35 pitch, area 160 square feet per screw. Centre 17 diameter, three blades, 14.5 pitch, area 120 | Harland and Wolff data as published by Chirnside and Goncalves C. Existing blades have zero thickness and wrong pitches. |
| C17, T to C | Five cast pieces, 78 ft 8 in overall including stock, width 15.25, 23.5 inch stock, 11 inch pintles. Five projecting horizontal ribs and paired bearings visible | Shipbuilder B, Welch B. Existing six short boxes do not match. Small hanging eyes under the counter vary in projection and have no reliable Titanic positions. Leave them unplaced. |

The initial comparison with starboard control points is reproducible with measure/girth.mjs. Direct integration misses by up to 6.8 ft near the counter. Use local control rows and exclude the radial development beyond the perpendicular. The common shell remains the watertight boundary.

The 1911 Shipbuilder description gives Olympic four blades on a 16.5 ft centre screw. The four blade photographs are of Olympic. The [builder's figures transcribed by Chirnside and Goncalves](https://www.encyclopedia-titanica.org/titanic-centre-propeller-new-evidence.html) distinguish Titanic and include the amended wing pitch. [Chirnside's dossier](https://markchirnside.co.uk/titanic-the-three-blade-centre-propeller-dossier/) discusses the alternative. Use three, with no claim of a photograph of the fitted screw.

## Installed work on 31 December

The inspection table above records the starting model. The following entries describe the revised export. The [opening list](openings.csv) gives individual positions and sources. [Measurements](measurements.csv) compare the export with the records. [Sightings](sightings.csv) distinguish photographic checks, plan checks and unresolved identities.

| Area | Work and evidence | Limits |
|---|---|---|
| C00 to C17 | The hull builder kept the real shell openings. The [shape study](shape.md) checks the forefoot, after sections and counter. The new half breadth at station 1.5 is 18.2 ft at Z58. | The extreme breadth and five low sections remain D. |
| C00 to C17 | [Landings](landings.json) records 44 seam tracks and 575 butts. Relief follows the girth measurements. The Odell entrance has physical rivet heads and return rows. The normal map supplies the smaller rivets elsewhere. | The last radial plates and the exact rivet pattern remain D. The interruption near X630 to 685 follows Read note 2. |
| C00 to C16 | The keel bar, reinforcement and bilge keels have thickness. The hawse units belong to ends. The four mooring bores passed 80 rays. | The root shape and the reinforcement width remain D. |
| C00 to C17 | The record lists 1,205 lights. The export has 1,204 glazed rims. The 96 dining pairs have 17 inch upper panes and 19 inch clear lower panes. The [counter register](projected-counter.json) explains port C13 to C16. | Starboard D177 remains withheld. Only 215 lights have an independent photographic comparison. Of those, 47 fall outside the stated tolerance. |
| C02 to C14 | The D entrances now have returns, hinges and fasteners. The service group has twelve covers, including the four [ash covers](ash.csv) and the [pantry door](e581.log). There are 41 coal covers and six underwater mouths. Odell locates the separate outlet at X286.55 Z57.66. | Closed covers represent external fittings. The port pantry leaf has an inferred height. Starboard E254 conflicts with its proposed counterpart. |
| C00 to C17 | The forecastle paint break follows the higher line over the 31 lights. The lettering follows the shell triangles and raised plates. The [mask test](letter-mask.csv) checks every opaque pixel. The after draught figures cover 23 to 42 ft. | The inscription spacing, forward draught scale and transfer of the Olympic marks remain D. |
| C14 to C17 | The three screws now have pitched blades with thickness and roots. The shaft ends engage the bosses. The rudder has five castings, seven bearings and four casting joints. The [swing test](swing.csv) covers both directions to 40 degrees. | Section shapes, fastener positions, shaft phase and hidden bearing details remain D. The test excludes internal bores and the upper stock passage. |

The [comparison notes](../../reviews/exterior-shell/differences.md) cover 50 paired views and eight model inspections. The 10 April harbour state uses BOAT1=sailing.
