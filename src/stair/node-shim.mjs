// SPDX-License-Identifier: GPL-3.0-or-later
// Lets three's GLTFLoader open textured GLBs under Node. Pictures are not decoded, only the geometry matters here.
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
