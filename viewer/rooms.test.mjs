// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { unfinished, placeLabel, tidy, roomAt } from './rooms.ts'
import { walkSpeed, steps, STRIDE, WALK, HURRY } from './settings.ts'

const { zones } = JSON.parse(readFileSync('public/ship-manifest.json', 'utf8'))
const zone = (id) => zones.find((z) => z.id === id)
test('Plain rooms are unfinished', () => {
  assert.ok(unfinished(zone('plain-S3-boat'), [110.825, 5.974, 28.3], 0.11, true), 'gymnasium')
  assert.ok(unfinished(zone('plain-S1-B'), [58.914, -1.524, 23.65], 0.09, true), 'cabin B2 beside a window')
  assert.ok(unfinished(zone('plain-S5-tank'), [167.792, -0.833, 2.03], 0, false), 'engine room under an open casing')
  assert.ok(unfinished(zone('plain-S5-C'), [169.192, 5.594, 19.96], 0, true), 'passage without a box')
})
test('Open decks, promenades and furnished rooms are not', () => {
  assert.ok(!unfinished(zone('plain-S4-boat'), [140, 12.8, 28.3], 0, false), 'Boat Deck')
  assert.ok(!unfinished(zone('plain-S3-boat'), [105.339, -10.973, 28.3], 0, false), 'Boat Deck beside the entrance')
  assert.ok(!unfinished(zone('plain-S2-A'), [80, 12.8, 25.5], 0.07, true), 'glazed promenade')
  assert.ok(!unfinished(zone('plain-S6-C'), [205, 12.8, 19.9], 0.16, true), 'covered promenade')
  assert.ok(!unfinished(zone('ddeck-saloon'), [131, 0, 16.7], 0, true))
  assert.ok(!unfinished(zone('poop-S7-C'), [246.9, -3, 20.9], 0.02, true))
  assert.ok(!unfinished(undefined, [0, 0, 0], 0, true))
})
test('Names are short on screen', () => {
  assert.equal(placeLabel('C deck, aft of amidships: passage, not named in the records'), 'Passage, aft of amidships')
  assert.equal(placeLabel('B deck, forward: B2'), 'B2, forward')
  assert.equal(placeLabel('C deck, the bow: windlass gear space under forecastle'), 'Windlass gear space under forecastle, bow')
  assert.equal(placeLabel('Lounge, under the oval'), 'Lounge, under the oval')
  assert.equal(tidy('fans'), 'Fans')
  assert.equal(roomAt(zone('plain-S1-B'), [58.914, -1.524, 23.65]).name, 'B2')
})
test('A walking speed is always one the slider can show', () => {
  for (const bad of [null, undefined, '', ' ', 'fast', NaN, Infinity, {}]) assert.equal(walkSpeed(bad), WALK.normal)
  assert.equal(walkSpeed('3.5'), 3.5)
  assert.equal(walkSpeed(99), WALK.max)
  assert.equal(walkSpeed('-4'), WALK.min)
})
test('No speed takes a longer step than the stair tests do', () => {
  for (const dt of [1 / 144, 1 / 60, 1 / 30, 0.07]) for (const v of [1, 2.5, WALK.max * HURRY])
    assert.ok((v * dt) / steps(dt, v) <= STRIDE + 1e-12)
})
