// SPDX-License-Identifier: GPL-3.0-or-later
// The local ship holds two files that are not in the repository: parts/hull/local-values.json and parts/exterior-shell/landings.json.
// They hold measurements from modern plans. With both files the full ship is built. If one is missing, or with PUBLIC=1, the public ship is built.
import { existsSync, readFileSync } from 'node:fs';
const files = ['parts/hull/local-values.json', 'parts/exterior-shell/landings.json'], url = f => new URL('../../' + f, import.meta.url);
const missing = files.filter(f => !existsSync(url(f)));
export const PUB = process.env.PUBLIC === '1' || missing.length > 0;
if (PUB) console.log('public hull: ' + (process.env.PUBLIC === '1' ? 'PUBLIC=1' : 'not here: ' + missing.join(', ')) + '. Parts after modern plans are left out');
const read = f => JSON.parse(readFileSync(url(f)));
export const V = PUB ? {} : read(files[0]), LANDINGS = PUB ? null : read(files[1]);
