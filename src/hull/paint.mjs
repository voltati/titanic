// SPDX-License-Identifier: GPL-3.0-or-later
// Heights above the C deck sheer in feet. Stuart and port bow, see parts/hull/forecastle.csv.
const clamp = t => Math.max(0, Math.min(1, t));
export function whiteOffset(x) {
  const t = clamp((x - 105) / 20);
  return 4.3 - .5 * t * t * (3 - 2 * t) + poopRise(x);
}
// The white strake narrows towards the counter. Its lower edge rises 1.4 ft over the C deck sheer between X 782 and 868.
// Welch (starboard) and Cherbourg (port) differ by 0.1 ft in this rise; Cobh and Plate III agree. parts/exterior-shell/r8-frozen/measurements.md
export function poopRise(x) { return 1.6 * Math.max(0, (x - 782) / 94) ** 1.4; }
// Centres of the poop side lights over the lower edge of the white: 1.87 ft, 1.6 ft near X 865. Same two photographs, +-0.15 ft.
export const poopLight = x => whiteOffset(x) + 1.87 - .27 * clamp((x - 830) / 35);
// Raised bar on the counter knuckle, 6.85 ft below the lower edge of the white (6.6 to 7.0 on Welch and on Plate III).
// r9b: aft of X 851 it goes down to 7.3 ft and sits on the lowered corner of the plating. Welch reads 7.9, Cherbourg 7.5, +-.4.
export const knuckleOffset = x => { const t = clamp((x - 851) / 8); return whiteOffset(x) - 6.85 - .45 * t * t * (3 - 2 * t); };
export const KNUCKLE_FORE = 783;
export const forecastleHeight = x => whiteOffset(x) + 1.72 + .18 * clamp((x - 24) / 31);
