// SPDX-License-Identifier: GPL-3.0-or-later
import {edgeY} from './m10/src/hull/model.mjs'
import {readFileSync} from 'node:fs'
for(const [D,d] of [['A','A'],['BOAT','boat']]){const g=JSON.parse(readFileSync(`m10/parts/plain/check/joined-${D}.json`)).gapList
 const inn=g.filter(([,x,y])=>Math.abs(y)<edgeY(d,d==='boat'&&x<196?x-.13:x)-.02);console.log(D,g.length,'inside the deck edge',inn.length,JSON.stringify(inn).slice(0,900))}
