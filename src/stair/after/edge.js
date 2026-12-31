// SPDX-License-Identifier: GPL-3.0-or-later
// The two vertical cut faces missed by the side fascias. Keep the route into E open.
{
 const z=zone('trim-D','D'),t=cutOf('stair-well-D').poly_ft;
 const q=g(z,'Well edge lining','oak','D','D deck opening. Thin oak lining inferred over the cut edge.'),
 edge=g(z,'Lower bead','oak_dark','D','Section inferred from the Olympic deck fascias.');
 const h=(x,y)=>zl('D',x,y)-zl('B',x,y);
 for(const [x,a,b,d] of [[t[0][0],t[5][1],t[0][1],1],[t[2][0],t[3][1],t[2][1],-1]]){
  const path=seq(16,f=>[x+d*.037,lerp(a,b,f)]);
  for(const w of[q,col(z)])w.band(path,(_,v)=>h(...v)-.86,(_,v)=>h(...v)-.013,.071);
  edge.sweep(path.map(v=>[...v,h(...v)-.812]),[[-.048,-.055],[.048,-.055],[.068,-.025],[.068,.025],[.048,.055],[-.048,.055]]);
 }
}
