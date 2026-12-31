// SPDX-License-Identifier: GPL-3.0-or-later
// Red and black shell plating must part exactly on the paint line at Z 35 ft. node src/hull/checks/redline.mjs
import { build } from '../model.mjs';
for (const lod of ['full', 'light']) { let w = 0, wx = '', n = 0; for (const [id, ns] of build(lod)) for (const k of ns) for (const mt in k.mesh.parts) { const d = mt === 'bottom red' ? 1 : mt === 'shell black' ? -1 : 0; if (!d) continue; const p = k.mesh.parts[mt].pos; for (let i = 0; i < p.length; i += 3) { const e = (p[i + 2] - 35) * d; if (e > 1e-4) { n++; if (e > w) { w = e; wx = p[i].toFixed(3) + ' ' + id; } } } } console.log(lod, 'points over the paint line', n, 'worst ft', w.toFixed(4), wx); if (n) process.exitCode = 1; }
