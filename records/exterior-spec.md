# Exterior specification of Titanic, 10 to 15 April 1912

This file and `exterior-spec.json` come from `tools/exterior/make_spec.py`. Change the script, not the files.

x runs aft from the foremost point of the stem, Y to starboard, z up from the underside of the keel. Lengths are in feet with metres after them. Deck heights, frames and centre lines are in `datum.json`. Hull sections are in `exterior-hull-offsets.json`. Side lights and windows are in `exterior-ports.json`.

Confidence: A is direct evidence of Titanic. B is Olympic or a shared drawing with no known difference. C is a good secondary source. D is inferred or disputed, and is listed in `unconfirmed.md`.

## Hull form

| Item | Value | Metres | Conf | Source | Note |
|---|---|---|---|---|---|
| Length overall | 882 ft 9 in | length 269.062 | A | DAT BOT |  |
| Length between perpendiculars | 850 ft | length 259.08 | A | DAT |  |
| Breadth | 92 ft moulded, 92 ft 6 in extreme | moulded 28.042, extreme 28.194 | A | DAT BOT |  |
| Body sections | Use the offset table: 25 heights at stations 1 to 25, with half stations at the ends |  | B | OFF | Waterplane, midship coefficient and volume agree with the published figures within 0.6 percent. Reading error 0.2 ft. |
| Stem, counter and stern outline | Trace from the profile drawing, refs/exterior/cal/profile1911.json and elevation.json |  | B | P3 | The body plan does not cover the ends beyond the perpendiculars. The profile is good to about 1.5 ft. |
| Tumblehome | Half breadth 46.25 ft at G deck and about 45.8 ft at B deck amidships | half_breadth_G 14.097, half_breadth_B 13.96 | B | F14 |  |
| Boat and A deck width | 94 ft over the edge, so they overhang the hull | width 28.651 | B | F14 |  |
| Sheer and camber | Parabolas in datum.json. Camber 3 in over the full breadth | camber 0.076 | A | DAT WIL |  |
| Bilge keels | 25 in deep, about 300 ft long | depth 0.635 | B | SB P3 READ | Depth and approximate length are printed. The run of the local ship is read on a modern shell expansion and is only in the local file landings.json. |

## Shell plating

| Item | Value | Metres | Conf | Source | Note |
|---|---|---|---|---|---|
| Plate size | Most plates 30 ft long and 6 ft wide. Largest 36 ft long, 4.25 tons | length 9.144, width 1.829, largest_length 10.973 | B | SB |  |
| Strakes and butts | Use the vector lines in refs/exterior/cad/titanic9-segments-ship-ft.json |  | C | READ | Licence CC BY-NC-ND 4.0. It allows private measuring. Do not republish a changed copy, and credit Bob Read. |
| Seams | Bottom strakes clincher laid with double riveted laps. Topside laps treble or quadruple riveted. Butts overlapped and quadruple riveted, with double straps at the topside shell and doublings |  | B | SB |  |
| Rivets | Up to 1.25 in diameter. About 3 million in the ship | max_diameter 0.032 | B | SB | The hull shows laps as steps. Rivet heads show only at close range. |
| Hydraulic riveting | Topsides from B deck to just below C deck, and the bottom up to the turn of the bilge |  | B | SB |  |
| Extra straps, Titanic only | 1 in thick straps on the landing of strakes J and K, frames 63F to 81F, and strakes K and L, frames 50A to 73A | thickness 0.025, fwd_x_start 55.778, fwd_x_end 72.238, aft_x_start 175.565, aft_x_end 196.596 | C | STR | Chirnside quotes Carruthers, 13 February 1912. The forward strap was placed by frame number, so it has an uncertainty of 3 ft towards aft: x 186 to 240 if the forward frame names are off by one. The after strap is not affected. |
| Names of the forward frames | The datum has a midship frame between 1F and 1A |  | D | DAT | Two published Titanic plans show none. Then every forward name is one too low, and the name 40F belongs at x 309, not 306. Positions of bulkheads stay. |
| Offset of the frame table against the British report | The datum stands 1.0 ft further aft from bulkhead B to O | offset 0.305 | D | DAT BOT | Probably real, not proven. Nothing was moved. The reasons are in datum.json. |
| Side lights and hull windows | Every opening with x, size and deck, both sides |  | C | PORT | Starboard error 0.1 ft against its drawing. Port error 0.41 ft rms, 3.1 ft at worst. The B deck sequence on the starboard bow photograph matches. |
| Forecastle side lights | 16 to port and 15 to starboard |  | C | PORT | Do not copy port-side photographs of Olympic as delivered. |

## Decks at the side, windows and openings

| Item | Value | Metres | Conf | Source | Note |
|---|---|---|---|---|---|
| A deck screen | 42 windows a side in groups of 13 and 29. Open promenade aft. |  | A | FSB FCO | See the individual centres and camera errors in parts/hull/windows-check.csv. |
| A deck screen extent | Plate X221.4 to 415.5 ft. Glass X223.035 to 413.031 ft. | x_start 67.483, x_end 126.644, glass_start 67.981, glass_end 125.892 | C | FSB FCO | These are fitted model limits. See parts/exterior-top/research/glass.log. |
| A deck screen window pitch | Centres X224.15 to 278.63 ft at 4.54 ft, then X286 to 411.916 ft at 4.497 ft. | forward_pitch 1.384, after_pitch 1.371 | C | FSB FCO | The interval between centres 13 and 14 is 7.37 ft. The camera errors exceed the precision of the model coordinates. |
| Open A deck pillars | About 9 ft apart, from x 505 to 630 as measured | pitch 2.743 | A | FSB | Same pitch as the web frames. |
| B deck forward corner | Open recess. Front post at x 188, after end at x 212 with a rounded corner | x_front 57.302, x_after 64.618 | A | FSB |  |
| B deck private promenades | Wide windows x 312 to 386, both sides | x_start 95.098, x_end 117.653 | C | PORT |  |
| Cafe Parisien | 17 wide windows on the starboard side | x_start 174.559, x_end 196.505, pitch 1.372 | A | PORT FSB FCO | B58 through B74. The first and last centres lie at X572.7 and X644.7 ft. Stuart, Cobh and the sidelight diagram agree on the count. |
| C deck second class promenade | 12 wide windows and two doors per side, X 655 to 719 | x_start 199.644, x_end 219.151 | C | PORT FCO | Starboard X in feet 655.7, 660.3, 664.5, 668.8, 673.4 door, 682.0 door, 686.5, 691.0, 695.6, 700.2, 704.8, 709.1, 713.6, 717.9. Port X in feet 655.4, 660.0, 664.5, 669.1, 673.7 door, 682.3 door, 686.8, 691.4, 695.9, 700.5, 705.0, 709.4, 713.9, 718.2. TRMA locates the bays. The Cobh crop at 860,975, width 455 and height 115 pixels, shows the starboard groups of four and eight. The port count rests on TRMA alone. |
| B deck window construction | Forward rooms: vertical sliding, 32 by 19 in. Others: teak sliding frames, clear glass 25 by 18 in |  | B | VHL | Written for Olympic. |
| Boat deck entrance and gymnasium windows | Teak, 2 ft 4 in wide. Rectangular part 3 ft 11 in high, arched top 15 in | width 0.711, rect_height 1.194, arch_height 0.381 | B | VHL | The stated dimensions and timber refer to Olympic. |
| Gymnasium window form | Arched heads, dark frames and small panes |  | A | FGY | Browne photographed Titanic on 11 April. The view gives no independent scale. |
| Gymnasium window lower corners | Model radius 0.19 ft | radius 0.058 | D | FGY FCO | The sills are obscured in the Cobh view. |
| Dining saloon side lights | A 17 inch opening light above a fixed light with 19 inches clear |  | B | VHL PORT | TRMA gives 19.75 inches for the lower insert. The 19 inch clear sightline allows for the retaining ring. |

## Paint lines and lettering

| Item | Value | Metres | Conf | Source | Note |
|---|---|---|---|---|---|
| Black to white boundary | White starts 3.8 ft above C at side aft of X 125. Forward of X 105 it starts 4.3 ft above C | above_C_side 1.158 | C | FSB FPB | The two bow photographs constrain the change. The reconstruction eases between the offsets over X 105 to 125. Weighted residual 0.163 ft in parts/hull/forecastle.csv. The edge close to the stem remains uncertain. |
| Yellow line | 10.5 in wide, along the boundary | width 0.267 | C | PNT | Conflict: the earlier film measured 5 to 6 in forward and 8 to 9 in amidships on a photograph. Plates of 1912 record yellow dark, so they may show it too thin. |
| TITANIC on the bow | Yellow letters 18 inches high with the outline cut into the plate. X 41 to 56.3. Centre Z about 74.47 | height 0.457, x_start 12.497, x_end 17.16, z 22.698 | C | EF FSB | Stuart, 10 April. The fit in src/hull/checks/bowfit.mjs uses 15 forecastle lights on the curved side and ship landmarks. Root mean square fit error 1.02 ft. The ends of the name have no independent survey. |
| Stern lettering | TITANIC above LIVERPOOL, both 12 in high, yellow | height 0.305 | D | EF | The earlier film has a quotation of the builder list, not the document. The spacing is not known. |

## Paint colours

| Item | Value | Metres | Conf | Source | Note |
|---|---|---|---|---|---|
| Bottom | Red antifouling, a red lead brown red |  | C | PNT |  |
| Hull | Black |  | C | PNT |  |
| Superstructure, cowls and most vents | White. Cowls are white inside too |  | C | PNT |  |
| Funnels | White Star buff below, black above |  | D | PNT | No sample or colour photograph fixes the shade. The guide describes a brownish tawny. |
| Masts, lower halves of the well deck sides, crane bases and hatch bases | Rust brown |  | C | PNT | The terra cotta red of the 1997 film is wrong according to the guide. |
| Cranes | White. Tops of the round bases light grey |  | C | PNT |  |
| Roofs | Steel casing roofs dark grey, canvas roofs light grey |  | C | PNT |  |
| Deck machinery | Bollards, fairleads, steam winches and drums black. Some electric winch parts green |  | C | PNT |  |
| Railings | White with teak caps on most passenger decks |  | C | PNT |  |
| Benches and deck chairs | Teak slats. Bronze supports and arms that read close to the wood colour |  | C | PNT |  |
| Lifeboats | White outside, dark brown gunwale, stone colour inside |  | C | PNT |  |
| Skylights | White. Those of the Marconi room and the officers' lavatory teak |  | C | PNT |  |
| Stays and shrouds | Galvanised steel, silver grey |  | C | PNT |  |
| Ladders | Black, except most of those on the boat deck |  | C | PNT |  |

## Stern gear

| Item | Value | Metres | Conf | Source | Note |
|---|---|---|---|---|---|
| Stern frame | 68 ft 3 in high, 37 ft 4 in long | height 20.803, length 11.379 | B | SB CAST |  |
| Wing shafts | 39 ft between centres. Boss castings 4 ft 10 in across | distance 11.887, boss_diameter 1.473 | B | SB S217 |  |
| Wing propellers | Three blades, 23 ft 6 in | diameter 7.163 | B | SB |  |
| Centre propeller | Three blades, 17 ft | diameter 5.182 | C | PRO EF | Mark Chirnside reports that the Harland & Wolff engineering notebooks record three blades for Titanic, slightly larger than the four-bladed one on Olympic. Older books assumed four. I read his account, not the notebook page. The 17 ft comes from the earlier film. No photograph of the Titanic propellers fitted is known. |
| Rudder | 78 ft 8 in overall, 15 ft 3 in wide, five cast steel sections. Bolts 2 to 3.5 inches. Forged stock 23.5 inches, pintles 11 inches | height 23.978, width 4.648, stock 0.597, pintle 0.279 | B | S217 CAST OST | Fig. 17 shows five projecting rows. The text gives five cast sections. It does not identify which row joins the stock. |

## Anchors and forecastle

| Item | Value | Metres | Conf | Source | Note |
|---|---|---|---|---|---|
| Centre anchor | 18 ft 6 in long, head 10 ft 9 in wide. Black. Stowed in the well abaft the stem | length 5.639, head 3.277 | A | ANC F143 | Smith, Hingley anchors p. 1 reports 15 tons 16 cwt, or 15.8 long tons. The Shipbuilder, June 1911, p. 125 left column gives 15.5 tons. The weights disagree. |
| Side anchors | 7.75 tons each, Hall type, matt black, housed in the hawse pipes at sea |  | B | F143 ANC FSB | Stuart shows the starboard cable paid out on 10 April. |
| Hawse pipes | Each casting lies on the hull tangent at X 17.50, Y ±5.880, Z 67.30 ft. The foot spans X 14.546 to 20.437 and Z 62.747 to 71.847 | x_low 4.434, x_high 6.229, z_high 21.899, z_low 19.125, stem_y 0.0, stem_z 22.982, stem_width 0.475, stem_height 1.012 | D | FSB FPB S217 CUTS | The modelled lip crest spans X 14.906 to 19.702 and Z 63.520 to 70.929. The mouth spans X 15.555 to 19.255 and Z 64.405 to 70.122. A single stem hawse at Y 0 and Z 75.40 has a projected opening 1.56 ft wide by 3.32 ft high. The opening spans Z 73.74 to 77.06. Stuart pixels 4640 to 4680 by 2040 to 2120 constrain the estimate. These estimates depend on the bow flare. |
| Side cables | 3.375 in diameter, links up to 36 in long | diameter 0.086, link 0.914 | B | F143 ANC |  |
| Centre anchor hawser | 9.5 in circumference | circumference 0.241 | A | F143 |  |
| Anchor crane | Centre line, axis near X 22 | x 6.706 | D | P3 F143 | The plate suggests X 23. The model uses an estimated axis. |
| Capstans and windlass | Four exposed capstans forward and one below. Two Napier cable holders driven from below |  | B | F143 F33 P4 | The Shipbuilder p. 125. Steam cargo winches aft of No. 1 and abreast of the mast are separate. |
| Mooring pipes | X 35.5 and 62.6. Oval mouths about 2 ft wide and 1.4 ft high at C plus 0.35 ft | x1 10.82, x2 19.08, rim 0.427 | D | FSB FPB | The rim field gives the short axis. Side depth and port registration remain uncertain. |
| Slots in the well deck side | x 137 to 138 and 144 to 147, z about 66 | x1 41.758, x2 44.806, z 20.117 | D | EF | Seen white on the photograph. Taken as freeing ports. |
| Jackstaff | None standing |  | A | EF | The earlier film saw none in its photographs of 10 April. A jackstaff is a harbour fitting. |

## Bridge and houses

| Item | Value | Metres | Conf | Source | Note |
|---|---|---|---|---|---|
| Bridge and A deck front | x 185.5 | x 56.54 | B | P3 | The British report text says 190 ft. |
| Navigating bridge shelter | Nine windows across the forward face |  | A | FBG FSB FPB | The bridge print shows nine between pixels 621 and 904. The model glass lies at X185.57 ft. |
| Wheelhouse, Titanic | Flat front. Narrower and longer than on Olympic |  | A | MEN OWH P3 | The wheelhouse stands about 19 ft aft of the forward shelter on Plate III. |
| Wheelhouse front glazing | Five model panes at X205.59 ft |  | D | P3 FBG | The shelter obscures the wheelhouse in the forward views. |
| Wheelhouse size | Not measured. Scale from planboat.json, then narrow it |  | D | MEN | The plan is the Olympic form. |
| Bridge bulwark | Front wood, sides steel, steel abaft the cabs |  | C | MEN | Olympic had wood abaft the cabs. |
| Skid lights in the officers' house | Round |  | C | MEN | Oval on Olympic. |
| Compass platform | Amidships on the centre line. 12 ft above the ironwork, 78 ft above the water, so z about 112.6 | height 3.658, z 34.32 | B | SB P3 |  |
| Expansion joints | x 283 and 513 | x1 86.258, x2 156.362 | B | P3 |  |
| Boat deck after end | x 688 | x 209.702 | B | P3 |  |

## Funnels

| Item | Value | Metres | Conf | Source | Note |
|---|---|---|---|---|---|
| Centres at the boat deck | x 245.6, 363.0, 481.4, 597.9 | f1 74.859, f2 110.642, f3 146.731, f4 182.24 | B | P3 |  |
| Section | Ellipse 24 ft 6 in fore and aft by 19 ft | length 7.468, width 5.791 | B | SB F47 | The Shipbuilder gives the shared section. Figure 47 shows Olympic. The photograph has no scale for either axis. |
| Rake | 2 in per ft. Rim and colour line are cut square to the rake |  | B | SB EF |  |
| Height of the rim, mean | z 165 | z 50.292, low 49.682, high 52.121 | B | DAT FSB FPB FST FCO | Conflict: the 1911 elevation gives 173, popular books 175 above the keel. Four Titanic photographs give 164 to 168 once the masts are set to their printed height. |
| Colour line, mean | z 147 | z 44.806 | A | FSB | Readings 146.8, 147.3, 147.8 and 145.9 on the centre plane. |
| Whistles | Three bells of 9, 15 and 12 in. Set 4 ft 2.5 in high and 3 ft 6 in wide. Working sets on funnels 1 and 2 | height 1.283, width 1.067 | B | F71 SB | Photographs show bells on all four. |
| Stays | Six a side on each funnel, 4 in circumference | circumference 0.102 | C | RSZ RIG |  |
| Pipes | Fore and aft on the funnels. Tank room pipes differ from Olympic, see fix.txt |  | C | FIX |  |

## Masts and rigging

| Item | Value | Metres | Conf | Source | Note |
|---|---|---|---|---|---|
| Foremast | Foot x 116.5 on the forecastle. Truck x 142.0, z 239.5 | x_foot 35.509, x_truck 43.282, z_truck 73.0 | B | DAT |  |
| Mainmast | Foot x 713.9 at the A deck house. Truck x 740.5, z 239.5 | x_foot 217.597, x_truck 225.704, z_truck 73.0 | B | DAT |  |
| Rake | 2 in per ft |  | B | SB |  |
| Lower mast heads | Hounds z about 162.7 on both. Topmast step z about 194 | hounds 49.591, step 59.131 | B | P3 |  |
| Crow's nest | z 118.8 to 125.1, x about 122 | z_floor 36.21, z_rim 38.13, x 37.186 | D | P3 | Conflict: the often quoted 95 ft above the water gives z 129.5. |
| Aerial | Four silicon bronze wires, about 450 ft long | length 137.16 | C | RIG MAR |  |
| Aerial spacing | Outer pairs 6 ft, inner 8 ft | outer 1.829, inner 2.438 | D | RIG MAR | Conflict: the Marconi article gives 30 ft spreaders with 9 ft between wires. |
| Mast stays | 3 to 5.5 in circumference, each named in rigsizes.txt |  | C | RSZ |  |
| Cargo spans | Taken down at sea |  | C | RIG |  |
| Motor car derrick | On the foremast, stowed against its after side |  | C | RIG EF |  |

## Boats and davits

| Item | Value | Metres | Conf | Source | Note |
|---|---|---|---|---|---|
| Boats | 14 lifeboats 30 by 9 by 4 ft, 2 cutters 25 ft, 4 Engelhardt boats. 20 in all | length 9.144, breadth 2.743, depth 1.219, cutter_length 7.62 | A | ACC BTS COL |  |
| Centres of the lifeboats | x 263.3, 296.6, 329.8, 550.5, 584.3, 617.1, 650.0, both sides | b3 80.254, b5 90.404, b7 100.523, b9 167.792, b11 178.095, b13 188.092, b15 198.12 | B | P3 FSB | The after four read 550, 583, 616 and 649 on the photograph. |
| Centres of the cutters, boats 1 and 2 | x 226 | x 68.885 | A | FSB EF | Reading 224 on the side plane and 226.5 in the earlier film. The drawing puts the boat at 230.5 and is not followed. |
| Engelhardt boats | A and B on the officers' house roof. C and D on deck by the cutters |  | A | ACC |  |
| Cutters at sea | Swung out |  | C | EF |  |
| Davits | 16 sets, Welin double acting. One twin frame carries the two arms between neighbouring boats |  | B | F143 DAV |  |
| Davit colour | Arms and frames white, blocks and gear dark |  | A | FBD | Fig. 143 shows dark arms. That is Olympic, so do not copy it. |
| Boat covers | Light canvas on the lifeboats |  | A | FBD |  |
| Chocks | Inboard chock only |  | C | DAV BTS |  |
| Boat winches | Four electric, 15 cwt |  | B | F143 P3 |  |
| Boat deck rail | About 4 ft high | height 1.219 | D | FSB | Reads 4 to 5 ft on the side plane, error about 1 ft. |

## Cranes, vents and deck fittings

| Item | Value | Metres | Conf | Source | Note |
|---|---|---|---|---|---|
| Forward well cranes | Two of 2.5 tons, x about 172, Y about 24 each side | x 52.426, y 7.315 | B | P3 EF |  |
| Cranes at hatch 4 | Two of 1.5 tons, x about 726.5, Y about 25 each side | x 221.437, y 7.62 | B | P3 |  |
| Poop cranes | Two of 2.5 tons, x 787.6, Y 24.4 each side. Base 12.4 ft across | x 240.06, y 7.437, base 3.78 | A | FPO P3 | The base size is a photograph reading, error about 2 ft. |
| Crane jibs | About 30 ft long. Lowered at Queenstown | length 9.144 | D | EF |  |
| Fans | 64 Sirocco fans on the ship. Vent 37, starboard aft corner of the house under funnel 3, is a standard 35 in unit |  | C | VHL RVT |  |
| Vents forward of funnel 4 | Two 20 in cowl and motor units, with a curled vent at the centre |  | C | FIX | Olympic differed. |
| Hooded vents near funnel 1 | x about 224 to starboard and 266 to port | x_starboard 68.275, x_port 81.077 | D | EF | Shape and height are not certain. |
| Benches | Slatted seat and back with scrolled metal ends and arms |  | A | FBD |  |
| Deck chairs | Folding, slatted, stacked by the raised roof of the after deckhouse in the photograph |  | A | FBD |  |
| Rails round the raised roofs | White. A top rail and two lower bars above a solid coaming |  | A | FBD |  |
| Breakwater | White, with hawsers coiled against it in harbour |  | A | FBR |  |
| Small vents, skylights and benches | Take the places from planboat.json and the A deck plan |  | D | P3 | No Titanic source for each bench or small vent was found. |

## Decking

| Item | Value | Metres | Conf | Source | Note |
|---|---|---|---|---|---|
| Wood | Yellow pine on passenger decks. Pitch pine on the forecastle, well decks and poop. Teak margins |  | C | PNT |  |
| Plank width | Not found. Model 5 in | width 0.127 | D | WD | The 5 in is my assumption. |
| Waterways | 7 in on the boat deck and A, 13 in on B, 15.5 in on C | boat_A 0.178, B 0.33, C 0.394 | C | MEN |  |

## Poop

| Item | Value | Metres | Conf | Source | Note |
|---|---|---|---|---|---|
| Front | x 775.5 | x 236.372 | B | P4 |  |
| Docking bridge | x about 842 to 846 | x_start 256.642, x_end 257.861 | B | P3 |  |
| Capstans | Five drums. Read at x 860, Y 14 each side, and x 832.5, Y 22 each side | x1 262.128, y1 4.267, x2 253.746, y2 6.706 | D | F143 FPO | The photograph grid is weak aft of x 800. |
| Ensign staff | Heel x 879.1 on the centreline. Tip x 888.5, y 0, z 101 | x 267.95, y 0.0, tip_x 270.815, tip_y 0.0, tip_z 30.785 | D | FST FCH EST | The two projections give heel x 879.14 and 879.06 by extrapolation. Tip x ranges between 887.32 and 890.40. Plate IV does not confirm the earlier x 871. |

## Draught

| Item | Value | Metres | Conf | Source | Note |
|---|---|---|---|---|---|
| Load draught | 34 ft 7 in | z 10.541 | A | WIL |  |
| Leaving Southampton | 33 ft 8 in forward, 34 ft 4 in aft | fwd 10.262, aft 10.465 | D | DAT | Commonly quoted. I did not find it in the inquiry texts on disk, and I opened no primary source. |

## Titanic and Olympic in April 1912

Olympic is described as she was before her 1912 to 1913 refit.

| Feature | Titanic | Olympic | Conf | Source |
|---|---|---|---|---|
| A deck promenade | forward half glazed | open for its whole length | A | FSB |
| B deck side | private suites, two private promenades, uneven windows | promenade, even windows | B | PORT P4 |
| B deck aft | Cafe Parisien to starboard, restaurant extended to port | not fitted | B | PORT |
| Wheelhouse | flat front, narrower and longer | curved front | A | MEN OWH |
| Officers' house | front altered for the wheelhouse | as on the 1911 plan | C | MEN |
| Skid lights | round | oval | C | MEN |
| Cabins A36 and A37 | present, aft first class entrance | not fitted | C | MEN |
| Bulwark abaft the bridge cabs | steel | wood | C | MEN |
| Vents forward of funnel 4 | two cowl and motor units | rectangular duct and one tall vent when new | C | FIX |
| Tank room pipes | moved aft to clear the engineers' smoke room | as first built | C | FIX |
| Hull straps | fitted before the maiden voyage, see shell plating | added in service | C | STR |
| Centre propeller | three blades | four blades | C | PRO OPR |

## Calibrated images

Errors are in feet. Check points were not used in the fit. The photographs work only on the plane named in their calibration file.

| Image | Fit rms | Check rms | Check max | Check points | Grid |
|---|---|---|---|---|---|
| profile1911 | 0.122 | 1.568 | 2.906 | 8 | refs/exterior/grids/profile1911-grid.png |
| elevation | 0.119 | 1.198 | 1.328 | 3 | refs/exterior/grids/elevation-grid.png |
| midship | 0.001 | 0.603 | 0.863 | 4 | refs/exterior/grids/midship-grid.png |
| planboat | 0.0 | 1.073 | 1.073 | 1 | refs/exterior/grids/planboat-grid.png |
| planA | 0.0 | 0.837 | 0.837 | 1 | refs/exterior/grids/planA-grid.png |
| planB | 0.0 | 0.309 | 0.574 | 5 | refs/exterior/grids/planB-grid.png |
| planC | 0.0 | 0.321 | 0.405 | 5 | refs/exterior/grids/planC-grid.png |
| planD | 0.0 | 0.35 | 0.496 | 3 | refs/exterior/grids/planD-grid.png |
| planE | 0.0 | 0.934 | 1.536 | 14 | refs/exterior/grids/planE-grid.png |
| planF | 0.002 | 0.778 | 1.439 | 16 | refs/exterior/grids/planF-grid.png |
| planG | 0.003 | 0.701 | 1.59 | 21 | refs/exterior/grids/planG-grid.png |
| planO | 0.002 | 0.626 | 1.482 | 24 | refs/exterior/grids/planO-grid.png |
| planT | 0.002 | 0.469 | 0.874 | 24 | refs/exterior/grids/planT-grid.png |
| photo-starboard-bow | 1.484 | 1.977 | 3.245 | 3 | refs/exterior/grids/photo-starboard-bow-grid.png |
| photo-superstructure | 0.9 | 0.679 | 1.167 | 5 | refs/exterior/grids/photo-superstructure-grid.png |
| photo-port-bow | 1.814 | 3.023 | 3.539 | 2 | refs/exterior/grids/photo-port-bow-grid.png |
| photo-cobh | 1.093 | 3.263 | 5.427 | 3 | refs/exterior/grids/photo-cobh-grid.png |
| photo-stern | 1.16 | 0.871 | 1.142 | 2 | refs/exterior/grids/photo-stern-grid.png |
| photo-poop-deck | 0.818 | 2.32 | 3.039 | 2 | refs/exterior/grids/photo-poop-deck-grid.png |

## Sources

| Key | File | What it is |
|---|---|---|
| SB | refs/below/shipbuilder/the_shipbuilder_special_numbers_djvu.txt | The Shipbuilder special number, June 1911, text. Olympic and Titanic |
| P3 | refs/below/plates/p317.png | Shipbuilder 1911 Plate III, elevation with boat and A decks. One drawing for both ships |
| P4 | refs/below/plates/p319.png | Shipbuilder 1911 Plate IV, B to E decks. One drawing for both ships |
| F14 | refs/exterior/shipbuilder/sb-212.jpg | Shipbuilder 1911 Fig. 14, midship section |
| F33 | refs/exterior/shipbuilder/sb-227.jpg | Shipbuilder 1911 Fig. 33, forecastle of Olympic |
| F143 | refs/exterior/shipbuilder/sb-331.jpg | Shipbuilder 1911 page 125 with Fig. 143, Welin davits |
| F71 | refs/exterior/shipbuilder/sb-258.jpg | Shipbuilder 1911 Fig. 71, whistles |
| F47 | refs/exterior/shipbuilder/sb-240.jpg | Shipbuilder 1911, funnel page |
| CUTS | parts/exterior-ends/cuts.json | Bow apertures projected on the shell. See hawse-centre for the stem ellipse. |
| S217 | refs/exterior/shipbuilder/sb-217.jpg | The Shipbuilder, June 1911, after brackets and rudder, right column |
| CAST | refs/exterior/shipbuilder/sb-214.jpg | Shipbuilder 1911, stern castings |
| BOT | refs/exterior/text/titanicdesc.html | British inquiry report, description of the ship |
| WIL | refs/exterior/text/w1.txt | British inquiry, day 18, Edward Wilding |
| DAT | records/datum.json | datum v0.6, sources inside |
| OFF | records/exterior-hull-offsets.json | half-breadths read from the builder body plan reproduced by S. Halpern |
| PORT | records/exterior-ports.json | sidelights and windows, from Bob Read and TRMA sheets |
| READ | refs/exterior/cad/Titanic9.pdf | Bob Read, Titanic shell plating, revision 9 |
| STR | refs/exterior/trma/straps.txt | Mark Chirnside on hull stresses and straps, TRMA |
| VHL | refs/exterior/trma/vhl.txt | Mark Chirnside, Olympic windows and fittings, TRMA |
| PNT | refs/exterior/trma/paint.txt | TRMA paint guide |
| FIX | refs/exterior/trma/fix.txt | Bruce Beveridge and others, corrections to models, TRMA |
| RVT | refs/exterior/trma/read.txt | Bob Read on ventilator 37, TRMA |
| RIG | refs/exterior/trma/rigging.txt | TRMA rigging article |
| RSZ | refs/exterior/trma/rigsizes.txt | TRMA rigging sizes per builder plans |
| MAR | refs/exterior/trma/marconi2.txt | TRMA Marconi article |
| ANC | refs/exterior/trma/anchors.pdf | J. Smith, Hingley anchors, TRMA |
| BTS | refs/exterior/trma/boats.txt | TRMA lifeboat article |
| COL | refs/exterior/trma/collapsible.txt | TRMA Engelhardt boat article |
| DAV | refs/exterior/trma/davit.txt | TRMA Welin davit article |
| WD | refs/exterior/trma/wooddecks.txt | TRMA wood deck article |
| MEN | refs/exterior/mengot/TRMA_Titanic_27s_20Blueprints_20_5BRoy_20Mengot_5D_20db-09.txt | Roy Mengot on builder plans |
| FSB | refs/exterior/photos/rms-titanic-3.jpg | Titanic, starboard bow, 10 April 1912, F. G. O. Stuart |
| FPB | refs/exterior/photos/rms-titanic-4.jpg | Titanic, port bow, April 1912 |
| FST | refs/exterior/photos/rms-titanic-2.jpg | Titanic, stern, 2 April 1912, Welch H1721 |
| FCH | refs/exterior/photos/titanic-in-her-way-to-cherbourg.jpg | Titanic, Cherbourg, 10 April 1912 |
| EST | parts/exterior-ends/row42/staff.log | Ensign staff heel and tip projected in Welch and Cherbourg |
| FCO | refs/exterior/photos/titanic-at-cobh.jpg | Titanic, starboard, Queenstown, 11 April 1912 |
| FPO | refs/exterior/photos/poop-deck-from-boat-deck.jpg | Titanic, poop from the boat deck, 11 April 1912, Cork Examiner |
| OPR | refs/exterior/photos/rms-olympic-s-propellers.jpg | Olympic, propellers, 29 January 1924. Not Titanic |
| OST | refs/exterior/photos/olympic-stern-and-rudder.jpg | Olympic, stern, April 1911, Welch. Not Titanic |
| FBG | refs/exterior/photos/titanic-bridge-and-crows-nest.jpg | Titanic, navigating bridge and crow’s nest, date unverified |
| OWH | refs/exterior/photos/rms-olympic-wheelhouse-roundfront.png | Olympic, round wheelhouse front. Not Titanic |
| FBD | refs/exterior/photos/titanic-portside-second-class-boat-deck.jpg | Titanic, port boat deck looking forward, 11 April 1912, Thomas Barker |
| FGY | refs/exterior/photos/titanic-outdoor-gym.jpg | Titanic, outside the gymnasium, 11 April 1912, Francis Browne |
| FBR | refs/exterior/photos/titanic-starboard-bow-by-father-browne.jpg | Titanic, forward well deck and forecastle, 10 April 1912, Francis Browne |
| ACC | refs/exterior/text/accomo.txt | British inquiry report, accommodation |
| PRO | refs/exterior/trma/propdossier.txt | Mark Chirnside, dossier on the centre propeller |
| EF | refs/earlier-film/research.md | earlier film research. Its own source letters are inside |
