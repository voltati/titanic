// SPDX-License-Identifier: GPL-3.0-or-later
// Bronze cherub, modelled as a distance field and meshed here. Every point is a place in the Rau photograph (crop 280x450+430+390 of
// the 1500 px frame, drawn 900 px wide) with a depth towards the camera in feet, so the outline follows the picture. Depths are judged by eye.
import {MeshoptSimplifier as MS} from '../../../../../viewer/node_modules/meshoptimizer/index.js';
await MS.ready;
const {sin,cos,PI,sqrt,min,max,abs,hypot,floor,exp,atan2}=Math,TAU=2*PI;
const E=[13.3478,8.2996,1.5657],R=[-.36762,.92995,-.00657],U=[.04891,.02639,.99845],B=[.92869,.36673,-.05519],W=1500,H=1228,K=1.244,SU=.022811,SV=-.006361,fl=hypot(B[0],B[1]),BH=[B[0]/fl,B[1]/fl];
// the newel top stands 15 px further left and 13 px lower in the photo than the solved camera puts it: figure measured from the newel
export const at=(x,y,d=0)=>{const X=430+(x+15)*280/900,Y=390+(y-13)*280/900,a=(X/W-.5-SU)*K,b=(H/2+SV*H-Y)/W*K,v=[0,1,2].map(i=>R[i]*a+U[i]*b-B[i]),t=(d-E[0]*BH[0]-E[1]*BH[1])/(v[0]*BH[0]+v[1]*BH[1]);return v.map((q,i)=>E[i]+q*t);};
const px=1/250,add=(a,b,s=1)=>a.map((v,i)=>v+b[i]*s),un=v=>{const l=hypot(...v)||1;return v.map(t=>t/l);},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const cr=(P,k)=>{const n=P.length,g=i=>P[max(0,min(n-1,i))],O=[];for(let i=0;i<n-1;i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);for(let q=0;q<k;q++){const t=q/k;O.push(b.map((_,z)=>.5*(2*b[z]+(c[z]-a[z])*t+(2*a[z]-5*b[z]+4*c[z]-d[z])*t*t+(3*b[z]-a[z]-3*c[z]+d[z])*t*t*t)));}}O.push(P[n-1]);return O;};
function field(){const P=[];
 // capsule between two points with two radii. m: extra radius from way t and angle w
 const cap=(g,a,b,r0,r1=r0,m)=>P.push({g,a,b,r0,r1,m,c:a.map((v,i)=>(v+b[i])/2),q:hypot(...a.map((v,i)=>v-b[i]))/2+max(r0,r1)+(m?.03:0)});
 const ch=(g,L,k=4,m)=>{const C=cr(L.map(p=>[...at(p[0],p[1],p[2]),p[3]*px]),k);for(let i=0;i+1<C.length;i++)cap(g,C[i].slice(0,3),C[i+1].slice(0,3),C[i][3],C[i+1][3],m&&((t,w)=>m((i+t)/(C.length-1),w)));};
 const bl=(g,x,y,d,r)=>{const p=at(x,y,d);cap(g,p,p,r*px);};
 // 0 body: standing leg, foot, bent leg, hips, belly, chest, shoulders
 ch(0,[[448,1238,-.02,23],[445,1210,-.02,25],[450,1140,-.04,35],[441,1085,.0,34],[438,1062,.02,38],[432,1012,.0,52],[434,955,-.02,66]]);
 ch(0,[[452,1246,-.03,21],[425,1252,.08,19],[392,1266,.2,14]]);for(let i=0;i<5;i++)bl(5,376+11.5*i,1273-1.5*i+(i>3?3:0),.27-.012*i*i,i?6.6-.3*i:9);
 ch(0,[[400,960,.05,58],[374,1015,.2,46],[362,1058,.24,39]]);ch(0,[[362,1064,.2,36],[388,1098,.02,33],[415,1140,-.24,20],[432,1158,-.4,17],[424,1190,-.52,12]]);
 ch(0,[[405,925,.02,66],[440,925,-.04,68]]);ch(0,[[424,870,.06,76],[418,800,.08,74],[412,735,.02,66],[405,695,-.02,55]]);bl(0,424,840,.16,64);bl(0,372,738,.16,40);bl(0,440,745,.12,42);
 ch(0,[[352,684,.0,36],[405,676,-.06,44],[468,668,-.06,38]]);ch(0,[[386,668,.0,34],[368,622,.02,31]]);
 // raised arm and the arm that holds the end of the horn
 ch(0,[[474,668,-.05,37],[500,600,-.03,33],[522,545,.0,28],[526,522,.02,27]]);ch(0,[[526,524,.02,27],[500,478,.08,27],[466,428,.16,18],[452,400,.2,16]]);bl(0,449,390,.2,18);
 ch(0,[[338,688,.02,34],[312,716,.16,27],[298,758,.32,24]]);ch(0,[[298,758,.32,23],[314,762,.42,21],[330,750,.5,17]]);
 for(let i=0;i<4;i++){const y=370+11*i;ch(5,[[452,y+4,.24,8],[438,y,.33,8],[422,y+3,.3,7]],3);const x=322+9*i;ch(5,[[x+4,762,.5,8],[x,740,.58,8],[x,722,.52,7]],3);}ch(5,[[452,410,.24,9],[430,410,.3,9],[424,392,.3,7]],3);
 // head bowed to the lower left
 const hc=at(340,560,.08),F=un([0,1,2].map(i=>-.52*R[i]+.5*[BH[0],BH[1],0][i]-(i===2?.62:0))),S=un(crs(F,[0,0,1])),V=crs(S,F),h=(f,s,u)=>hc.map((v,i)=>v+F[i]*f+S[i]*s+V[i]*u),hb=(f,s,u,r)=>cap(6,h(f,s,u),h(f,s,u),r);
 cap(6,h(-.03,0,.03),h(.05,0,.0),.245,.235);hb(.12,0,-.1,.165);for(const e of[-1,1]){hb(.165,e*.098,-.085,.082);hb(.218,e*.078,.07,.038);cap(6,h(.02,e*.235,-.03),h(-.02,e*.25,.03),.035,.04);hb(.226,e*.078,.018,.028);}cap(6,h(.262,0,.03),h(.29,0,-.035),.02,.034);hb(.255,0,-.105,.03);hb(.25,0,-.135,.03);hb(.215,0,-.19,.055);
 // curls: tight spirals that stand off the skull, left out over the face
 let n=0;for(let i=0;i<74;i++){const a=i*2.39996,b=1-(i+.5)*2/74,rr=sqrt(1-b*b),q=[rr*cos(a),rr*sin(a),b],d=q[0]*F[0]+q[1]*F[1]+q[2]*F[2],vu=q[0]*V[0]+q[1]*V[1]+q[2]*V[2];if(d>.5&&vu<.55||vu<-.62)continue;n++;
  const t1=un(crs(q,[.3,.2,.9])),t2=crs(q,t1),sg=i%2?1:-1,rd=.062+.012*(i%3),C=[];for(let j=0;j<=11;j++){const t=j/11,w=sg*t*TAU*1.35+i*1.7,e=rd*(1-.82*t),o=.225+.085*sin(2.2*t)+.012*(i%4);C.push(hc.map((v,m)=>v+q[m]*o+e*(t1[m]*cos(w)+t2[m]*sin(w))));}
  for(let j=0;j<11;j++)cap(1,C[j],C[j+1],.03*(1-.4*j/11),.03*(1-.4*(j+1)/11));}
 // horn: curled plain end, collar, sleeve of cut leaves, collar, twisted shaft, collar, plain neck that opens to the cup
 ch(3,[[282,776,.52,7],[268,752,.54,11],[284,728,.54,15],[318,728,.52,17]],5);
 ch(3,[[318,729,.52,17],[352,722,.5,18],[388,700,.46,20],[416,668,.42,23],[436,632,.38,24]],5,(t,w)=>.022*(t*8-floor(t*8))*(.55+.45*cos(5*w+floor(t*8)*2.4)));
 ch(3,[[437,626,.38,22],[439,612,.37,22]],2);ch(3,[[439,612,.37,17],[437,545,.34,17],[432,476,.3,18]],4,(t,w)=>.013*sin(7*w+t*30));ch(3,[[432,478,.3,21],[431,470,.3,21]],2);ch(3,[[431,470,.3,16],[427,420,.24,19],[424,380,.2,25],[424,352,.18,34]],3);
 // knot that flies out behind the hip, strip of cloth up to the waist and over the back
 ch(4,[[478,925,-.18,20],[512,922,-.24,17],[534,915,-.26,15],[546,935,-.24,14],[532,955,-.2,13]],4,(t,w)=>.012*sin(3*w+9*t));ch(4,[[490,950,-.2,22],[514,985,-.24,22],[530,1002,-.26,17],[548,986,-.27,13],[556,968,-.28,8]],4,(t,w)=>.014*sin(3*w+8*t));bl(4,502,956,-.18,24);
 ch(4,[[494,800,.0,14],[500,752,-.02,13],[499,712,-.08,12],[494,675,-.18,11]],4,(t,w)=>.008*sin(3*w+5*t));
 // small wing in two rows. The second wing points away from the camera and is hidden, its place is D
 const fe=(a,b,r)=>ch(4,[[...a,r*.8],[lerp(a[0],b[0],.6),lerp(a[1],b[1],.6)-3,lerp(a[2],b[2],.6),r],[...b,r*.75]],3);
 for(let i=0;i<5;i++)fe([512,578+7*i,-.2],[[606,574],[606,586],[599,597],[586,606],[572,612]][i].concat(-.42),7.5);for(let i=0;i<4;i++)fe([506,592+8*i,-.16],[[562,592],[560,604],[553,613],[543,620]][i].concat(-.3),8.5);ch(4,[[515,626,-.18,9],[534,630,-.22,9],[534,642,-.22,7],[522,642,-.2,6]],3);
 for(let i=0;i<5;i++)fe([404,622+7*i,-.28],[[388,578],[386,592],[388,606],[392,618],[398,628]][i].concat(-.92+.06*i),7.5);for(let i=0;i<4;i++)fe([406,634+8*i,-.26],[[398,600],[397,612],[399,624],[402,634]][i].concat(-.62),8.5);
 // stones and leaves under the foot
 const g=(a,r,z)=>[r*cos(a),r*sin(a),z];for(let i=0;i<14;i++){const a=i*2.4+.4,r=.09+.024*i;cap(2,g(a,r,.09),g(a+.25,r+.05,.12+.035*(i%3)),.09,.065);}cap(2,[-.02,-.02,.08],[.02,.04,.1],.17,.17);
 for(let i=0;i<24;i++){const a=i*2.39996,r=.2+.2*sqrt((i+1)/24),z=.13+.05*((i*7)%4)*(1-r*.9);const t=a+(i%2?1:-1)*(.5+.3*(i%3)),l=.085+.015*(i%3),p0=g(a,r,z),p1=add(p0,[l*cos(t),l*sin(t),.055-.02*(i%3)]),p2=add(p1,[l*.7*cos(t+.6),l*.7*sin(t+.6),-.05]);cap(2,p0,p1,.018,.034,(q,w)=>.012*cos(2*w));cap(2,p1,p2,.034,.01,(q,w)=>.012*cos(2*w));}
 return P;}
const lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,k)=>{if(a>b+k)return b;if(b>a+k)return a;const h=max(0,k-abs(a-b))/k;return min(a,b)-h*h*k*.25;};
const KS=[.06,.006,.03,.004,.02,.006,.035];
function sd(p,x,y,z){const ax=x-p.a[0],ay=y-p.a[1],az=z-p.a[2],bx=p.b[0]-p.a[0],by=p.b[1]-p.a[1],bz=p.b[2]-p.a[2],l=bx*bx+by*by+bz*bz,t=l?max(0,min(1,(ax*bx+ay*by+az*bz)/l)):0,X=ax-bx*t,Y=ay-by*t,Z=az-bz*t;let r=p.r0+(p.r1-p.r0)*t;if(p.m)r+=p.m(t,atan2(Z,-X*R[1]*0+Y*BH[1]+X*BH[0]));return sqrt(X*X+Y*Y+Z*Z)-r;}
// screen place of a point, for the edges of the cloth
const scr=(x,y,z)=>{const d=[x-E[0],y-E[1],z-E[2]],q=-(d[0]*B[0]+d[1]*B[1]+d[2]*B[2]);return [((d[0]*R[0]+d[1]*R[1]+d[2]*R[2])/q/K+.5+SU)*W,H/2+SV*H-(d[0]*U[0]+d[1]*U[1]+d[2]*U[2])/q/K*W].map((v,i)=>i?(v-390)*900/280+13:(v-430)*900/280-15);};
const G=new Float64Array(7);
function val(L,x,y,z){G.fill(9);for(const p of L){const d=sd(p,x,y,z);G[p.g]=sm(G[p.g],d,KS[p.g]);}
 let b=sm(G[0],G[6],.05);b=sm(b,G[5],.02);
 // cloth: a skin over the hips between two slanting edges, with folds along the slant. Behind the figure the edges run on
 if(z>.75&&z<2.35&&G[0]<.2){const [X,Y]=scr(x,y,z),dp=x*BH[0]+y*BH[1],k=dp<-.05?min(1,(-.05-dp)*3):0,u=(X-430)/85,up=lerp(835-105*u,872,k),lo=lerp(985-62*u-14*sin(3*u+1),985,k),t=(Y-up)/(lo-up),f=.016*sin(t*13+2.2*u+.8*sin(u*3))+.009*sin(t*29+5*u)+(u<-.35?.022*max(0,1-abs(t-.75)*3):0),e=min(Y-up,lo-Y)*px;
  if(e>-.08){const c=max(G[0]-.04-f-.012*exp(-e*e*900),-e*.8);b=min(b,c);}}
 return min(sm(b,G[3],.012),sm(b,G[1],.012),sm(b,G[4],.02),G[2],b);}
function mesh(P,vx){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const p of P)for(let i=0;i<3;i++){lo[i]=min(lo[i],p.c[i]-p.q-.08);hi[i]=max(hi[i],p.c[i]+p.q+.08);}lo[2]=max(lo[2],.05);
 const N=lo.map((v,i)=>Math.ceil((hi[i]-v)/vx/8)*8+1),[nx,ny,nz]=N,F=new Float32Array(nx*ny*nz).fill(1),id=(i,j,k)=>(k*ny+j)*nx+i,hd=8*vx*sqrt(3)/2;
 for(let k=0;k<nz-1;k+=8)for(let j=0;j<ny-1;j+=8)for(let i=0;i<nx-1;i+=8){const c=[lo[0]+(i+4)*vx,lo[1]+(j+4)*vx,lo[2]+(k+4)*vx],L=P.filter(p=>hypot(c[0]-p.c[0],c[1]-p.c[1],c[2]-p.c[2])-p.q<hd+.16);if(!L.length)continue;
  for(let a=0;a<=8;a++)for(let b=0;b<=8;b++)for(let d=0;d<=8;d++){const q=id(i+d,j+b,k+a);if(F[q]===1)F[q]=val(L,lo[0]+(i+d)*vx,lo[1]+(j+b)*vx,lo[2]+(k+a)*vx);}}
 // surface nets
 const ix=new Int32Array(nx*ny*nz).fill(-1),V=[],T=[],Q=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],ED=[];for(let a=0;a<8;a++)for(const b of[1,2,4])if(!(a&b))ED.push([a,a|b]);
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const f=Q.map(q=>F[id(i+q[0],j+q[1],k+q[2])]);let n=0,s=[0,0,0];for(const [a,b] of ED)if((f[a]<0)!==(f[b]<0)){const t=f[a]/(f[a]-f[b]);for(let m=0;m<3;m++)s[m]+=Q[a][m]+(Q[b][m]-Q[a][m])*t;n++;}if(!n)continue;ix[id(i,j,k)]=V.length/3;V.push(lo[0]+(i+s[0]/n)*vx,lo[1]+(j+s[1]/n)*vx,lo[2]+(k+s[2]/n)*vx);}
 const qd=(a,b,c,d,fl)=>{if(min(a,b,c,d)<0)return;fl?T.push(a,c,b,a,d,c):T.push(a,b,c,a,c,d);};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=F[id(i,j,k)]<0;if(s!==F[id(i+1,j,k)]<0)qd(ix[id(i,j-1,k-1)],ix[id(i,j,k-1)],ix[id(i,j,k)],ix[id(i,j-1,k)],!s);if(s!==F[id(i,j+1,k)]<0)qd(ix[id(i-1,j,k-1)],ix[id(i-1,j,k)],ix[id(i,j,k)],ix[id(i,j,k-1)],!s);if(s!==F[id(i,j,k+1)]<0)qd(ix[id(i-1,j-1,k)],ix[id(i,j-1,k)],ix[id(i,j,k)],ix[id(i-1,j,k)],!s);}
 return {V:Float32Array.from(V),T:Uint32Array.from(T)};}
export function CHERUB(){const vx=+(globalThis.process?.env.CHVX||.0135),P=field(),{V,T}=mesh(P,vx),target=15000*3,[X,err]=MS.simplify(T,V,3,target,.004,[]);
 // drop loose crumbs and unused points
 const par=Int32Array.from({length:V.length/3},(_,i)=>i),fd=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i;};for(let i=0;i<X.length;i+=3){par[fd(X[i])]=fd(X[i+1]);par[fd(X[i+1])]=fd(X[i+2]);}const cnt=new Map();for(let i=0;i<X.length;i+=3){const r=fd(X[i]);cnt.set(r,(cnt.get(r)||0)+1);}
 const mp=new Map(),O=[],fv=[];for(let i=0;i<X.length;i+=3){if(cnt.get(fd(X[i]))<60)continue;for(let k=0;k<3;k++){let v=mp.get(X[i+k]);if(v===undefined){v=mp.size;mp.set(X[i+k],v);O.push(V[3*X[i+k]],V[3*X[i+k]+1],V[3*X[i+k]+2]);}fv.push(v);}}
 console.log('cherub',T.length/3,'->',fv.length/3,'triangles, error',err.toFixed(5),'parts',[...cnt.values()].filter(v=>v>=60).length);
 return [{name:'cast',mat:'bronze_dark',conf:'B',label:'Bronze cherub',note:'Outline, pose, curls, horn and cloth follow the photograph point by point. Depths are judged by eye, the back and the far wing are inferred.',P:Float32Array.from(O),fv:Int32Array.from(fv)}];}
