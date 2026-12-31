# The third class rooms under the poop

The [source list](../refs/index-ends-rooms.csv) identifies each ship. There is no verified photograph of these rooms aboard Titanic in the material examined. The June 1911 Shipbuilder volume predates Titanic's completion. Its retouched Fig 119 is attributed to Olympic in [the earlier record](below-third-class.json). The illustrated version in Maxner's article adds figures to the same composition. It supplies no independent camera. Greenwich identifies both G10783 and G10784 as Olympic. They fill the gap in the earlier smoking room record.

The inquiry report under C deck describes the after main stair. The effective width down to E was 16 ft or 4.8768 m, grade A. The next sentence puts the rooms on B. Plate IV shows them beneath the exposed poop on C. Both museum catalogue entries name the shelter deck. Use C. The current stair opening in [the register](openings.json) is 17.7 ft across, 5.395 m. That measures the cut, not clearance between rails. Plain owns the flight and guards. PLAN-C suggests an after edge near X799.5. The shared well extends to 801.45 for head clearance. Return the screen at that edge and preserve the stair access. Do not shorten the well.

The Shipbuilder, Passenger Accommodation, OCR lines 29928 to 29946, gives 36 by 38 ft, 10.9728 by 11.5824 m, for each room. The general room has white enamel on pine. The smoking room has oak. Both have teak furniture. The dimensions describe the rooms as a whole. Plate IV shows a staircase recess and a narrowing side. The [rectified plan](../refs/below/plans/PLAN-C.json) gives X = 888 minus u/10 and Y = v/10 minus 52, with 0.46 ft RMS before local correction. The [four shared traces](../parts/ends-rooms/layout.json) span 37.295 by 38.70 ft starboard and 36.328 by 39.7 ft port in bounding boxes. Use the actual shared door lines, deck camber and shell. Record the differences against print without moving the other rooms.

Maxner locates an upright on the forward wall, grade C. No source establishes the maker, size, exact position or music on Titanic. The instrument in this reconstruction has no brand. Fig 119 is too dark at floor level to verify the pattern. Maxner gives red and white for the general room. The entrance and smoking photograph show a square field with an inset cross motif. Their colour remains unknown. No source gives a lamp schedule for either room. The entrance has one distinct bare bulb near pixel 495,145 on the working image. The Shipbuilder describes warm air distribution for large third class spaces. It does not locate a duct here.

## Measurement method

The [three cameras](../parts/ends-rooms/cameras.json) use a pinhole fit and the deck height at each observation. The [solver](../parts/ends-rooms/solve.py) records priors, working pixels, fitted positions and residuals. The [plane intersections](../parts/ends-rooms/measure.py) use the floor for feet, the wall for frame corners and an assumed table plane for tops. One view does not determine object depth. Positions estimated this way remain D. Errors below refer to the working proofs before viewer enlargement.

|View|Image width|Controls|RMS px|Maximum allowance px|Constraint|
|---|---:|---:|---:|---:|---|
|Fig 119|1009 page|9|1.86|4|Pillar foot, two rows of heads, forward wall and side|
|G10783|910|12|4.76|11|Two rows of heads, after corners and bench top. The obscured foot was excluded|
|G10784|910|17|4.85|9|Both doorways, rail ends, centre pillar and girder|

The 5 ft [plan grid](../reviews/ends-rooms/plan-grid.png) starts at X775 Y−40. The photo grids show the floor in blue and wall heights in amber at one foot intervals. Wall planes are X791, 828 and 799 respectively. [General](../reviews/ends-rooms/general-reference-grid.png), [smoking](../reviews/ends-rooms/smoking-reference-grid.png) and [entrance](../reviews/ends-rooms/entrance-reference-grid.png) use identical projections to their model counterparts. The [door list](ends-rooms-doors.json) uses the agreed private version of the plain builder. Its two after service openings have no mark on Plate IV and remain D.
