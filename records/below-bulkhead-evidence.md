# Bulkhead frames: proposed correction to datum.json (from `below`, for `exterior`)

datum v0.1 snaps D, E, F, G, H, J, K, L, M and N one frame (3 ft) too far forward. Evidence:

1. The Shipbuilder 1911, Plate VII (elevation of engine rooms) prints frame numbers under the double bottom. The forward engine room bulkhead K stands at frame 30, the bulkhead L between engine rooms at 53, and the after turbine room bulkhead M at 72. Plate VIII (plan) numbers the same frames and agrees. Files: refs/below/plates/p325.png, p327.png.
2. Plate VI (plan of boiler rooms 1 and 2) prints frames 1 to 29. The solid line of bulkhead J, in the middle of the cross bunker, stands at frame 18. File: refs/below/plates/p323.png.
3. The British report, "Watertight Compartments", gives the length of every compartment: bow to A 46, then 45, 51, 51, 54, 57, 57, 57, 60, 36, 69, 57, 63, 54, 57, and 36 ft from P to the stern. The sum is 850 ft. Starting from J = 18A these lengths land exactly on a frame for every bulkhead from C to O.

| Bulkhead | datum v0.1 | proposed frame | x ft | compartment ahead, frames / report ft |
|---|---|---|---|---|
| A | 134F 44.25 | 133F | 46.5 | 45.5 from FP / 46 |
| B | 113F | 113F | 93 | 46.5 / 45 |
| C | 94F | 94F | 144 | 51 / 51 |
| D | 78F | 77F | 195 | 51 / 51 |
| E | 60F | 59F | 249 | 54 / 54 |
| F | 41F | 40F | 306 | 57 / 57 |
| G | 22F | 21F | 363 | 57 / 57 |
| H | 3F | 2F | 420 | 57 / 57 |
| J | 17A | 18A | 480 | 60 / 60 |
| K | 29A | 30A | 516 | 36 / 36 |
| L | 52A | 53A | 585 | 69 / 69 |
| M | 71A | 72A at the centre, 71A outboard | 642 / 639 | 57 / 57 |
| N | 92A | 93A | 705 | 63 / 63 |
| O | 111A | 111A | 759 | 54 / 54 |
| P | 133A | 133A | 816.5 | 57.5 / 57 |

J, K, L, M: conf B (drawing for both ships) and the lengths conf A. D to H and N: conf A for lengths, position by addition. A is the weakest: 134F, 133F and 132F all fit within 2.5 ft.
`below` uses the proposed frames in all its records. Bulkhead M stands at frame 71A, X 639, at the sides and is recessed aft to 72A, X 642, between about Y -9 and +11 (Plate VIII and the tank top plan agree). Bulkheads that step are given in below-bulkheads.json.
