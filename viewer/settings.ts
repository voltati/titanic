// SPDX-License-Identifier: GPL-3.0-or-later
// The visitor's own settings, kept in this browser.
export const WALK = { min: 1, max: 5, step: 0.5, normal: 2.5 }
/** How much faster Shift makes a walk or a flight. */
export const HURRY = 2.1
/** The longest single step in metres that the stair and edge tests cover: 2.94 m/s at 90 steps a second. */
export const STRIDE = 2.94 / 90
const KEY = 'titanic-walk'

/** A speed the slider can show, or the normal one if the value makes no sense. */
export function walkSpeed(value: unknown) {
  const v = typeof value === 'string' && value.trim() ? Number(value) : value
  if (typeof v !== 'number' || !Number.isFinite(v)) return WALK.normal
  return Math.round(Math.min(WALK.max, Math.max(WALK.min, v)) / WALK.step) * WALK.step
}
// Private windows can refuse storage. The setting then lasts for this visit.
export function loadWalk() {
  try { return walkSpeed(localStorage.getItem(KEY)) } catch { return WALK.normal }
}
export function saveWalk(v: number) {
  try { localStorage.setItem(KEY, String(v)) } catch { /* see above */ }
}
/** How many parts to cut a frame into, so that no speed makes a step longer than the tested one. */
export const steps = (dt: number, speed: number) => Math.max(1, Math.ceil(dt * 90), Math.ceil((dt * speed) / STRIDE))
