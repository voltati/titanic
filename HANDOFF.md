# Continuing the project

Release 9 went live on 31 December 2026 at 13:46 Central European Time with 204 zones, 2,539 lights, 84 places a visitor can jump to, and 10 deck levels.
It holds repairs from two blind critics of release 8, who returned 80 findings outside and 69 inside. No blind critic has reviewed release 9.
The project is paused. The first step when work goes on is a new review by blind critics.
The speed of release 9 was not measured. Release 8 missed the 100 millisecond worst-frame limit. The red floor test finds 262 red pixels in 35 of 1,728 pictures.

Read [open-faults.md](open-faults.md) and [records/unconfirmed.md](records/unconfirmed.md), which lists 91 bullet points plus tables.
Check [records/datum.json](records/datum.json) for the 882 foot 9 inch length and coordinates in feet aft of the stem, feet to starboard, and feet up. Read [docs/progress.md](docs/progress.md) for past failures, and read [SOURCES.md](SOURCES.md), [docs/missing-refs.md](docs/missing-refs.md), and [docs/permissions.md](docs/permissions.md) for reference terms. The script `tools/fetch-refs` downloads the linked files that have a direct address. Pick one fault, measure it in a photograph of Titanic first, update `records/*.json`, change the part, and run the checks.

Every dimension in `records/*.json` carries a source and a grade: A for direct evidence of Titanic, B for Olympic or the shared class with no known difference on Titanic, C for a named secondary source, and D for inferred or unknown. Across 43 files and 5,201 entries, 319 are grade A, 2,531 grade B, 1,482 grade C, and 869 grade D.
A photograph of Olympic is not proof for Titanic by herself.

Check changes with a fresh blind critic from [critics/EYE-TEMPLATE.md](critics/EYE-TEMPLATE.md). Give it at most 10 pairs, no prior review, and no hints, and never reuse it. Write down known faults first so you see what it misses. Run scripts to test floor gaps, walls outside the plating, blocked stairs, and reversed faces.

## Steps to start

1. Install Node 22, Python 3 with Pillow, and `flock`. The pictures and the browser checks need Chromium at `/usr/bin/chromium-browser` and a screen. Change the path in `viewer/browser.mjs` if yours is elsewhere. In `viewer/` run `npm ci`.
2. Run `tools/fetch-refs`. It downloads the reference files that we used and do not include. `tools/fetch-refs --list` shows the ones you must get by hand. See [docs/missing-refs.md](docs/missing-refs.md). The viewer and the exports work without these files. The scripts that measure on drawings do not.
3. In `viewer/` run `npm run build`, then `SHIP_BUILD=next ./visit.sh`, and open the address that it prints. The baked ship of release 9 is in `viewer/public`. `npx vite` starts the program for development. After your first own release `./visit.sh` alone shows the build in `viewer/dist`.

## Build the ship again

| Command | What it does | Needs |
|---|---|---|
| `tools/rebuild.sh` | Builds hull, poop, stair and plain rooms into `export/` | Node |
| `tools/join.sh` | Joins `export/` into one ship in `work/` and runs the checks | Node, Python, a browser. `NO_BROWSER=1` leaves out the red floor test |
| `viewer/bake.sh JOIN FOLDER` | Computes the light of a joined ship | Node, 4 GB of memory, 6 to 10 minutes |
| `viewer/release.sh --baked FOLDER` | Builds the program, runs its checks and puts the build in `viewer/dist` | Node, a browser |
| `viewer/release.sh --back` | Goes back to the build before | Nothing |

- Run `tools/rebuild.sh` once before `npm run units` in `viewer/`, because one of its 33 tests reads the finished `export/`.
- `JOIN` is the `public` folder inside `work/<date>/joined-*`.
- `tools/rebuild.sh` gives the release 9 files byte for byte. We compared 423 files on 31 December 2026, in a copy without access to our work folder.
- Put `NO_SPEED=1` in front of `viewer/release.sh` to leave out the speed tests, and say so in the notes of that release.
- The furnished rooms on A deck and D deck are built in Blender through a tool called Baku, which is not part of this repository. Their finished files are in `export/adeck` and `export/ddeck`. Their sources are `src/adeck`, `src/ddeck` and `src/lib`.

## State of the parts

| Part | Source | State in release 9 |
|---|---|---|
| Hull, superstructure, rigging, boats | src/hull, parts/hull, parts/exterior-shell | Finished except for the open faults |
| Forward grand staircase, lifts | parts/stair/r9 | Rebuilt for release 9. 12 open items |
| Reception room and first class dining saloon | src/ddeck | Repaired for release 9 against photographs. The room stands on Olympic photographs in most places |
| Second class dining saloon and landing | src/ddeck | Same as release 8 |
| Lounge, reading and writing room | src/adeck | Repaired for release 9 against photographs of Olympic |
| Third class rooms under the poop | src/ends-rooms | Finished except for the open faults |
| All other rooms | src/plain | Walls, floor, doors and a lamp. No furniture |
| After grand staircase, detailed cabins, gymnasium furniture | none in the ship | Not built into the ship |

## Checks and their limits

| Check | Where | Limit |
|---|---|---|
| Plain rooms inside finished rooms | parts/release/overlap.mjs | 0 groups |
| Floor on open deck | parts/release/deck-floors.py | 0 pieces |
| Red floor seen from the decks | parts/release/red-eyes.sh | 0 pixels. Release 9 has 262, a known miss |
| Walls outside the plating | parts/release/skin-gate.py | Only the listed places |
| Rooms without their own ceiling | parts/release/lookup.mjs | 0 faults |
| Surfaces a visitor passes through | tools/ship ghost, parts/release/ghost-known.txt and ghost-known-x.tsv | Only the listed places |
| Walks | tools/ship walk, tools/ship.d/routes | 40 of 40 and 52 of 52 |
| Every stair and ladder | viewer/stairs.mjs | 0 stops |
| Longest frame | viewer/measure.sh | 100 ms. Not measured for release 9. Release 8 had 116.7 ms on the walk and 183.3 ms in flight |

If a check stops you, find the cause first. Add a place to a known list only by its exact name and position, and write it in [parts/release/open-faults.md](parts/release/open-faults.md).

`tools/bk` in front of a command keeps heavy jobs from running at the same time. The scripts above call it themselves.

## Start a blind critic

1. Make pairs from one camera: `node viewer/shot.mjs`, or `tools/ship pair` for enlarged pieces.
2. Give a new person or a new session the folder of pairs and [critics/EYE-TEMPLATE.md](critics/EYE-TEMPLATE.md). Give nothing else: no list of known faults, no earlier report.
3. Write down the known faults first and compare them with the report. A known fault that the critic misses shows how far you can trust the rest.
4. Measure every finding on the photograph before you change the model. Record source, grade and offset in `records/`.
5. Never use the same critic twice.

## Hand-made files

- `parts/plain/trace-*.json` hold walls and doors read from the plans. `src/plain/titanic-b.mjs` holds the B deck outline, read by hand. The corrections are in `inkfix`, `wallmove` and `doorfix` beside them.
- `parts/exterior-shell/landings.json` holds the plating seams read from Bob Read's drawing. `parts/exterior-shell/measure/register.mjs` wrote it from the line list of that drawing, which is not included.
- Do not replace these files with an automatic trace without comparing both on the drawing.
