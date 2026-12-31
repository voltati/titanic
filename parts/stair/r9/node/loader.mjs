// SPDX-License-Identifier: GPL-3.0-or-later
import {pathToFileURL} from 'node:url'
export async function resolve(s,c,n){if(s==='bpy')return{url:new URL('./bpy.mjs',import.meta.url).href,shortCircuit:true};return n(s,c)}
