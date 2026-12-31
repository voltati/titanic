// SPDX-License-Identifier: GPL-3.0-or-later
import {ROOT} from './rooms.mjs'
const combined=process.env.PLAIN_POOP==='join'&&process.env.PLAIN_LIFT_0500==='1'
const variant=process.env.PLAIN_LIFT_BASE==='parts/plain/pre-skin-0500'?'pre-skin-0500':process.env.PLAIN_SKIN==='1'?'skin-0500':combined&&process.env.PLAIN_GUARDS_0700==='1'?'guards-0700':combined?(process.env.PLAIN_READING==='1'?'reading-0500':'joint-0500'):process.env.PLAIN_STERN==='1'?'stern-0300':process.env.PLAIN_POOP==='join'?'poop-join':process.env.PLAIN_POOP==='1'?'poop-test':process.env.PLAIN_LOWER==='1'?'lower-test':process.env.PLAIN_STAIRS==='dog'?'dog-test':process.env.PLAIN_STAIRS==='aft'?'aft-test':process.env.PLAIN_SECOND==='1'?'second-test':process.env.PLAIN_LIFT_0500==='1'?'lift-0500':process.env.PLAIN_READING==='1'?'reading-test':''
const name=process.env.PLAIN_VARIANT||variant
export const metadata=ROOT+'parts/plain/'+(name?name+'/':'')
export const output=name?metadata+'plain/':ROOT+'export/plain/'
