// SPDX-License-Identifier: GPL-3.0-or-later
// Ray of a pixel of the starboard bow photograph (full size pixels) in ship feet, met with a plane. Second camera fit.
import { readFileSync } from 'node:fs'; import { rot, project } from './camera.mjs'; import { ROOT, S } from '../model.mjs';
const c = JSON.parse(readFileSync(ROOT + 'parts/hull/cameras.json'))['starboard-bow'], q = process.env.Q3 ? c.q3 : c.q2, [w, h] = c.size, f = Math.exp(q[6]) * w, R = rot(q.slice(3, 6));
export const ray = (u, v) => { const x = (u - w / 2 - q[7] * w) / f, y = -(v - h / 2 - q[8] * w) / f; return [0, 1, 2].map(i => R[i][0] * x + R[i][1] * y - R[i][2]); };
export const onPlane = (u, v, ax, val) => { const d = ray(u, v), t = (val - q[ax]) / d[ax]; return [0, 1, 2].map(i => +(q[i] + d[i] * t).toFixed(1)); };
export const pix = P => project(q, P, w, h).slice(0, 2);
