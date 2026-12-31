// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compose } from './compose.mjs'
const z = (id, neighbours, more = {}) => ({ id, neighbours, ...more })
test('a detailed zone takes the place and the neighbours of the plain one', () => {
  const out = compose([z('hall', ['plain-lounge']), z('plain-lounge', ['hall', 'smoke'], { detail: 'plain' }), z('smoke', []), z('lounge', [], { detail: 'detailed', replaces: ['plain-lounge'] })])
  assert.deepEqual(out.map((o) => o.id), ['hall', 'smoke', 'lounge'])
  assert.deepEqual(out.find((o) => o.id === 'hall').neighbours, ['lounge'])
  assert.deepEqual(out.find((o) => o.id === 'lounge').neighbours.sort(), ['hall', 'smoke'])
})
test('neighbours not delivered yet are left out, and links work both ways', () => {
  const out = compose([z('a', ['b', 'missing']), z('b', [])])
  assert.deepEqual(out.map((o) => o.neighbours), [['b'], ['a']])
})
test('mistakes are refused', () => {
  assert.throws(() => compose([z('a', []), z('a', [])]))
  assert.throws(() => compose([z('a', [], { detail: 'rough' })]))
  assert.throws(() => compose([z('a', [], { replaces: ['b'] }), z('b', [], { replaces: ['a'] })]))
})
