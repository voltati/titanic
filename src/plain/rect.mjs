// SPDX-License-Identifier: GPL-3.0-or-later
// Orthogonal plan survey. Paint the measured boxes in order, then join
// consecutive edges with the same neighbours before looking for doors.
export function trace(deck,boxes,X,Y){
 const names=[{id:'OUT',kind:'out'}], pts=[], arcs=[], points=new Map()
 const xs=[...new Set(boxes.flatMap(b=>b.slice(0,2)))].sort((a,b)=>X(a)-X(b))
 const ys=[...new Set(boxes.flatMap(b=>b.slice(2,4)))].sort((a,b)=>Y(a)-Y(b))
 const grid=xs.map(()=>ys.map(()=>0))
 for(const [a,b,c,d,name,kind='room',id] of boxes){
  const k=names.length
  names.push({name,kind,id:id||deck+'-survey'+k,read:'hand',bb:[X(b),X(a),Y(c),Y(d)]})
  for(let i=xs.indexOf(b);i<xs.indexOf(a);i++)for(let j=ys.indexOf(c);j<ys.indexOf(d);j++)grid[i][j]=k
 }
 function pt(i,j){const key=i+','+j;if(!points.has(key)){points.set(key,pts.length);pts.push([X(xs[i]),Y(ys[j])])}return points.get(key)}
 for(const vertical of [true,false]){
  const [lines,along]=vertical?[xs,ys]:[ys,xs]
  for(let i=0;i<lines.length;i++){
   const pair=j=>vertical?[grid[i-1]?.[j]||0,grid[i][j]]:[grid[j][i],grid[j][i-1]||0]
   const p=j=>vertical?pt(i,j):pt(j,i)
   for(let j=0;j<along.length-1;){
    const [l,r]=pair(j);let k=j+1
    while(k<along.length-1&&pair(k)[0]===l&&pair(k)[1]===r)k++
    if(l!==r)arcs.push({l,r,i:[p(j),p(k)]})
    j=k
   }
  }
 }
 return {deck,names,pts,arcs,doors:[],missing:[],merged:[],stairs:[]}
}
