/* Sakura arazisi: tasarım planı → sırtlar + domain warp gürültü → hidrolik ve termal erozyon
   → akarsu yatakları, yollar, teraslar → 16 bit yükseklik + malzeme maskeleri.
   Kullanım: node tools/sakura/terrain.mjs   (çıktı: ../oyun/assets/maps) */
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import {createRequire} from 'module';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.join(here,'../..');
let sharp;for(const p of [root+'/tools/',process.env.SHARP_DIR||'/home/claude/tools/'])try{sharp=createRequire(p)('sharp');break}catch(e){}
const AYAZ=process.argv[2]==='ayaz',AD=AYAZ?'ayaz':'sakura'; // node terrain.mjs [ayaz]
const L=AYAZ?new Function(fs.readFileSync(root+'/src/sakura_layout.js','utf8')+fs.readFileSync(root+'/src/ayaz_layout.js','utf8')+';return {SKW:AYW,SK_ZONES:AY_ZONES,SK_BASE:AY_BASE,SK_RIDGES:AY_RIDGES,SK_RIVER_LINES:AY_RIVER_LINES,SK_LAKES:AY_LAKES,SK_ROAD_LINES:AY_ROAD_LINES,SK_PADS:AY_PADS,SK_FARMS:[],SK_BRIDGES:AY_BRIDGES,SK_BLD:AY_BLD,SK_FP:AY_FP,skRiverNear:ayRiverNear,skRoadNear:ayRoadNear,skLakeAt:ayLakeAt,skS}')():new Function(fs.readFileSync(root+'/src/sakura_layout.js','utf8')+';return {SKW,SK_ZONES,SK_BASE,SK_RIDGES,SK_RIVER_LINES,SK_LAKES,SK_ROAD_LINES,SK_PADS,SK_FARMS,SK_BRIDGES,SK_BLD,SK_FP,skRiverNear,skRoadNear,skLakeAt,skS}')();
const {SKW,skS:S}=L,N=SKW.n,C=SKW.cell,HF=SKW.half;
const hash=(x,z)=>{let h=Math.imul(x|0,374761393)+Math.imul(z|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,u=f*f*f*(f*(f*6-15)+10),v=g*g*g*(g*(g*6-15)+10);const a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const fbm=(x,z,o=5)=>{let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*vn(x,z);n+=a;const t=x*1.62-z*1.18+7.3;z=x*1.18+z*1.62-3.1;x=t;a*=.5}return s/n};
const ridged=(x,z,o=5)=>{let s=0,a=.55,n=0,w=1;for(let i=0;i<o;i++){let v=1-Math.abs(2*vn(x,z)-1);v*=v;s+=a*v*w;n+=a;w=Math.min(1,v*1.7);const t=x*1.64-z*1.2+17.1;z=x*1.2+z*1.64+9.7;x=t;a*=.52}return s/n};
const seg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)};
const base=[...L.SK_ZONES.map(z=>[z.x,z.z,z.r*.62,z.h]),...L.SK_BASE];
let H=new Float32Array(N*N);const at=(i,j)=>j*N+i,X=i=>-HF+i*C;
console.time('taban');
for(let j=0;j<N;j++)for(let i=0;i<N;i++){
 const x=X(i),z=X(j),wx=x+(fbm(x*.008+5,z*.008,4)-.5)*62,wz=z+(fbm(x*.008-9,z*.008+31,4)-.5)*62;
 let s=0,w=0;for(const [a,b,r,h] of base){const d=Math.hypot(wx-a,wz-b)/r,q=1/(1e-3+Math.pow(d,3.4));s+=h*q;w+=q}
 let h=s/w;
 h+=(fbm(x*.011+3,z*.011+8,4)-.5)*15+(fbm(x*.034,z*.034+4,3)-.5)*3;           // tepecikler, bayırlar
 let R=0;for(const [W,A,p] of L.SK_RIDGES){let d=1e9;for(let k=1;k<p.length;k++)d=Math.min(d,seg(wx,wz,p[k-1],p[k]));const f=Math.max(0,1-d/(W*1.05));if(f>0){const q=ridged(x*.0125+1.7,z*.0125,5),kk=S((f+(q-.42)*.55-.16)/.36);R=Math.max(R,A*(.30*f+kk*(.42+.40*fbm(x*.021+4,z*.021,4)+.12*q)))}}
 const e=Math.pow(Math.pow(Math.abs(x),5)+Math.pow(Math.abs(z),5),.2)+(fbm(x*.0068+60,z*.0068,4)-.5)*250,rim=Math.max(S((e-690)/125),S((Math.max(Math.abs(x),Math.abs(z))-742)/46));
 {const q=ridged(x*.0088+30,z*.0088+11,5),kk=S((q+(fbm(x*.02,z*.02+9,3)-.5)*.35-.22)/.26);R=Math.max(R,rim*(72+kk*(62+70*fbm(x*.011+40,z*.011,4))+18*q))}
 H[at(i,j)]=h+R
}
console.timeEnd('taban');
// --- hidrolik erozyon (damla) + termal ---
console.time('erozyon');
let sd=90217;const rr=()=>((sd=Math.imul(sd,1664525)+1013904223>>>0)/4294967296);
const RB=[];for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const d=Math.hypot(a,b);if(d<3.2)RB.push([a,b,3.2-d])}const RS=RB.reduce((s,r)=>s+r[2],0);
for(let n=0;n<420000;n++){
 let px=rr()*(N-9)+4,pz=rr()*(N-9)+4,dx=0,dz=0,v=1,w=1,s=0;
 for(let t=0;t<46;t++){
  const i=px|0,j=pz|0,u=px-i,q=pz-j,k=at(i,j),a=H[k],b=H[k+1],c=H[k+N],d=H[k+N+1];
  const gx=(b-a)*(1-q)+(d-c)*q,gz=(c-a)*(1-u)+(d-b)*u,h=a*(1-u)*(1-q)+b*u*(1-q)+c*(1-u)*q+d*u*q;
  dx=dx*.12-gx*.88;dz=dz*.12-gz*.88;const l=Math.hypot(dx,dz);if(l<1e-6)break;dx/=l;dz/=l;px+=dx;pz+=dz;
  if(px<4||pz<4||px>N-6||pz>N-6)break;
  const i2=px|0,j2=pz|0,u2=px-i2,q2=pz-j2,k2=at(i2,j2),h2=H[k2]*(1-u2)*(1-q2)+H[k2+1]*u2*(1-q2)+H[k2+N]*(1-u2)*q2+H[k2+N+1]*u2*q2,dh=h2-h;
  const cap=Math.max(-dh,.012)*v*w*5;
  if(dh>0||s>cap){const m=dh>0?Math.min(dh,s):(s-cap)*.28;s-=m;H[k]+=m*(1-u)*(1-q);H[k+1]+=m*u*(1-q);H[k+N]+=m*(1-u)*q;H[k+N+1]+=m*u*q}
  else{const m=Math.min((cap-s)*.3,-dh);for(const [a,b,g] of RB)H[at(i+a,j+b)]-=m*g/RS;s+=m}
  v=Math.sqrt(Math.max(.01,v*v-dh*3.2));w*=.965
 }
}
for(let it=0;it<14;it++){const G=H.slice(),T=4.4*C/2; // ~55° şev açısı
 for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=at(i,j);let m=0;for(const o of [1,-1,N,-N]){const d=G[k]-G[k+o];if(d>T)m-=(d-T)*.12;else if(d<-T)m+=(-d-T)*.12}H[k]+=m}}
{const B=((A)=>{const U=A.slice();for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=at(i,j);U[k]=(A[k]*4+2*(A[k-1]+A[k+1]+A[k-N]+A[k+N])+A[k-N-1]+A[k-N+1]+A[k+N-1]+A[k+N+1])/16}return U}),b1=B(B(H)),b2=B(b1);for(let j=2;j<N-2;j++)for(let i=2;i<N-2;i++){const k=at(i,j),g=Math.hypot(b2[k+1]-b2[k-1],b2[k+N]-b2[k-N])/(2*C),m=S((g-.45)/.5);H[k]=b2[k]+(H[k]-b2[k])*m*.55}}
console.timeEnd('erozyon');
const smp=(A,x,z)=>{const u=Math.max(0,Math.min(N-1.001,(x+HF)/C)),v=Math.max(0,Math.min(N-1.001,(z+HF)/C)),i=u|0,j=v|0,f=u-i,g=v-j,k=at(i,j);return A[k]*(1-f)*(1-g)+A[k+1]*f*(1-g)+A[k+N]*(1-f)*g+A[k+N+1]*f*g};
const blur=(A,r,p)=>{let B=A;for(let q=0;q<p;q++){const T=new Float32Array(A.length),U=new Float32Array(A.length);for(let j=0;j<N;j++)for(let i=0;i<N;i++){let s=0,n=0;for(let k=-r;k<=r;k++){const a=i+k;if(a<0||a>=N)continue;s+=B[at(a,j)];n++}T[at(i,j)]=s/n}for(let j=0;j<N;j++)for(let i=0;i<N;i++){let s=0,n=0;for(let k=-r;k<=r;k++){const a=j+k;if(a<0||a>=N)continue;s+=T[at(i,a)];n++}U[at(i,j)]=s/n}B=U}return B};
// Oynanabilir bölge tabanlarını yumuşat (kasılma açıklıkları)
{const B=blur(H,9,3);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=X(i),z=X(j);let m=0;for(const q of L.SK_ZONES)m=Math.max(m,1-S((Math.hypot(x-q.x,z-q.z)/q.r-.86)/.42));const k=at(i,j);H[k]+=(B[k]-H[k])*m*.94}}
// teraslar
const flat=(x,z,r,b,y)=>{y=y??smp(H,x,z);for(let j=Math.max(0,((z-r-b+HF)/C)|0);j<=Math.min(N-1,(z+r+b+HF)/C+1);j++)for(let i=Math.max(0,((x-r-b+HF)/C)|0);i<=Math.min(N-1,(x+r+b+HF)/C+1);i++){const d=Math.hypot(X(i)-x,X(j)-z)+(vn(X(i)*.09,X(j)*.09)-.5)*4,k=at(i,j);H[k]+=(y-H[k])*(1-S((d-r)/b))}};
for(const [x,z,r,b,y] of L.SK_PADS)flat(x,z,r,b,y);
for(const [t,x,z,ry] of L.SK_BLD){if(L.SK_PADS.some(p=>p[4]!==undefined&&Math.hypot(p[0]-x,p[1]-z)<p[2]))continue;const f=L.SK_FP[t],c=Math.cos(ry),s=Math.sin(ry),y=smp(H,x+s*f[1]*.35,z+c*f[1]*.35);for(let j=0;j<N;j++){const dz=X(j)-z;if(Math.abs(dz)>32)continue;for(let i=0;i<N;i++){const dx=X(i)-x;if(Math.abs(dx)>32)continue;const e=Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-f[0]/2-.8),Math.max(0,Math.abs(dx*s+dz*c)-f[1]/2-1.4));if(e<8){const k=at(i,j);H[k]+=(y-H[k])*(1-S(e/8))}}}}
// akarsu ve göl yatakları
function water(){
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=X(i),z=X(j),k=at(i,j),q=L.skRiverNear(x,z);let h=H[k];
  if(q){const e=q.d-q.w+(vn(x*.13,z*.13)-.5)*3.2,dep=q.r.depth;
   if(e<0)h=q.y-dep*(1-Math.pow(Math.max(0,1+e/q.w),2.2))-.35-.35*vn(x*.4,z*.4);
   else if(e<26){const bank=q.y+.12+e*.13+S(e/9)*.7;h=h<bank?Math.max(h,bank-S(e/26)*(bank-h)):bank+(h-bank)*S((e-1)/(12+Math.min(16,(h-bank)*.42)))}}
  const l=L.skLakeAt(x,z);if(l){const e=(l.q-1)*Math.min(l.l.rx,l.l.rz)+(fbm(x*.035,z*.035,3)-.5)*13*Math.min(1,l.l.rx/40);
   if(e<0)h=Math.min(h,l.l.y-.3-l.l.depth*S(-e/22));else{const b=l.l.y+.1+e*.12;h=h<b?b:b+(h-b)*S(e/16);if(q&&q.d<q.w)h=Math.min(h,q.y-.8)}}
  H[k]=h}
}
water();
// yollar: araziden örneklenmiş profil, yumuşatma + eğim sınırı, köprü başları sabit
const roads=[];
for(const r of L.SK_ROAD_LINES){
 const P=r.line,n=P.length,y=P.map(p=>smp(H,p[0],p[1])),fix=new Array(n).fill(false);
 for(const b of L.SK_BRIDGES)if(b.road===r.id)for(let i=0;i<n;i++){const d=Math.hypot(P[i][0]-b.x,P[i][1]-b.z);if(d<b.half+3.5){y[i]=b.y;fix[i]=true}}
 for(const [px,pz,pr,,py] of L.SK_PADS)if(py!==undefined)for(let i=0;i<n;i++)if(Math.hypot(P[i][0]-px,P[i][1]-pz)<pr-1){y[i]=py;fix[i]=true}
 roads.push({r,P,y,fix,n})
}
// Şehirden saraya basamaksız tek rampa: köprü başından saray terasına kadar eşit eğim
if(!AYAZ){const M=roads.find(o=>o.r.id==='meydan'),Y=roads.find(o=>o.r.id==='saray');let e=0;for(let i=0;i<M.n;i++)if(M.fix[i])e=i;let t=Y.fix.indexOf(true);const Q=[];for(let i=e;i<M.n;i++)Q.push([M,i]);for(let i=1;i<=t;i++)Q.push([Y,i]);
 const D=[0];for(let i=1;i<Q.length;i++){const a=Q[i-1][0].P[Q[i-1][1]],b=Q[i][0].P[Q[i][1]];D.push(D[i-1]+Math.hypot(a[0]-b[0],a[1]-b[1]))}const y0=M.y[e],y1=Y.y[t],T=D[D.length-1];
 Q.forEach(([o,i],k)=>{const u=D[k]/T,v=u<.08?u*u/.16:u>.92?1-(1-u)*(1-u)/.16*1:null;o.y[i]=y0+(y1-y0)*(v===null?.04+(u-.08)*(.92/.84):v===undefined?u:u<.08?v:.96+.04*(1-((1-u)/.08)**2));o.fix[i]=true});Y.y[0]=M.y[M.n-1];Y.fix[0]=true;console.log('saray rampası',y0.toFixed(1),y1.toFixed(1),T.toFixed(0)+' m, eğim',((y1-y0)/T).toFixed(2))}
// ortak kavşaklar: uç noktaları birbirine eşitle
const G=r=>r.r.t==='patika'?.44:['saray','bati_mah','dogu_mah','ust','meydan'].includes(r.r.id)?.21:.27;
for(let pass=0;pass<260;pass++){
 for(const o of roads){const {P,y,fix,n}=o,g=G(o);
  const z=y.slice();for(let i=1;i<n-1;i++)if(!fix[i])z[i]=y[i]*.34+(y[i-1]+y[i+1])*.33;for(let i=0;i<n;i++)y[i]=z[i];
  for(let d=0;d<2;d++)for(let q=1;q<n;q++){const i=d?n-1-q:q,p=d?i+1:i-1,m=Math.hypot(P[i][0]-P[p][0],P[i][1]-P[p][1])*g,e=y[i]-y[p];if(Math.abs(e)>m&&!fix[i])y[i]+=(y[p]+Math.sign(e)*m-y[i])*.6}}
 for(const a of roads)for(const e of [0,a.n-1]){let c=0,s=0;const hit=[];for(const b of roads)for(let i=0;i<b.n;i++)if(Math.hypot(b.P[i][0]-a.P[e][0],b.P[i][1]-a.P[e][1])<1.6){hit.push([b,i]);const w=b.fix[i]?50:1;s+=b.y[i]*w;c+=w}for(const [b,i] of hit)if(!b.fix[i])b.y[i]=s/c}
}
const RD=new Float32Array(N*N).fill(1e9);
{const num=new Float32Array(N*N),den=new Float32Array(N*N),mk=new Float32Array(N*N);
 for(const o of roads)for(let q=0;q<o.n-1;q++){const a=o.P[q],b=o.P[q+1],w=o.r.w+1.1,bl=o.r.t==='patika'?7:12,R=w+bl;
  for(let j=Math.max(0,((Math.min(a[1],b[1])-R+HF)/C)|0);j<=Math.min(N-1,(Math.max(a[1],b[1])+R+HF)/C+1);j++)for(let i=Math.max(0,((Math.min(a[0],b[0])-R+HF)/C)|0);i<=Math.min(N-1,(Math.max(a[0],b[0])+R+HF)/C+1);i++){
   const x=X(i),z=X(j),dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);if(d>R)continue;
   const k=at(i,j),y=o.y[q]+(o.y[q+1]-o.y[q])*t,m=1-S((d-w)/bl),wt=Math.pow(m+1e-3,4)/(1+d*d*.15);
   num[k]+=y*wt;den[k]+=wt;mk[k]=Math.max(mk[k],m);RD[k]=Math.min(RD[k],d-o.r.w)}}
 for(let k=0;k<N*N;k++)if(den[k]>0){const i=k%N,j=(k/N)|0,x=X(i),z=X(j),q=L.skRiverNear(x,z);let m=mk[k];if(q&&q.d<q.w+5)m*=S((q.d-q.w+.5)/5.5);H[k]+=(num[k]/den[k]-H[k])*m}}
for(const [x,z,w,d,r] of L.SK_FARMS){const c=Math.cos(r),s=Math.sin(r),y=smp(H,x,z);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const dx=X(i)-x,dz=X(j)-z;if(Math.abs(dx)>70||Math.abs(dz)>70)continue;const u=Math.abs(dx*c-dz*s)-w,v=dx*s+dz*c,e=Math.max(u,Math.abs(v)-d);if(e<10){const k=at(i,j),tr=y+(v>d*.33?-.55:v>-d*.33?0:.55);if(RD[k]>1)H[k]+=(tr-H[k])*(1-S(e/10))}}}
water();
// köprü başları: tabliye kotunda, akarsu dışında
for(const b of L.SK_BRIDGES)for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=X(i)-b.x,z=X(j)-b.z,u=Math.abs(x*b.dx+z*b.dz),v=Math.abs(x*b.dz-z*b.dx);if(u>b.half+14||v>12||u<b.half-2.2)continue;const k=at(i,j),m=(1-S((v-b.w-2.4)/6))*(1-S((u-b.half-4)/10));H[k]+=(b.y-.04-H[k])*m}
// --- çıktı ---
let lo=1e9,hi=-1e9;for(const h of H){lo=Math.min(lo,h);hi=Math.max(hi,h)}console.log('yükseklik',lo.toFixed(1),hi.toFixed(1));
const out=path.join(root,'../oyun/assets/maps');fs.mkdirSync(out,{recursive:true});
const rg=Buffer.alloc(N*N*3);for(let k=0;k<N*N;k++){const q=Math.max(0,Math.min(65535,Math.round((H[k]-SKW.hMin)/SKW.hSpan*65535)));rg[k*3]=q>>8;rg[k*3+1]=q&255}
await sharp(rg,{raw:{width:N,height:N,channels:3}}).webp({lossless:true,effort:6}).toFile(out+'/'+AD+'_h.webp');
// malzeme maskesi 1 m: R toprak yol, G taş döşeme, B ıslak/çamur-kum
const M=1600,m1=Buffer.alloc(M*M*3);
for(let j=0;j<M;j++)for(let i=0;i<M;i++){const x=-HF+(i+.5),z=-HF+(j+.5),n=(fbm(x*.21,z*.21,3)-.5),k=(j*M+i)*3;
 const q=L.skRoadNear(x,z);let r=0,g=0,b=0;
 if(q){const e=q.d-q.w+n*2.6,m=1-S((e+.5)/2.1),pat=.55+.45*S((fbm(x*.09+9,z*.09,3)-.32)/.2);if(q.r.t==='tas')g=1-S((e-.1)/1.1);else if(q.r.t==='tas_yol'){g=m*S((vn(x*.33,z*.33)-.22)/.2);r=m}else r=m*pat;
  const rut=Math.exp(-Math.pow((Math.abs(q.d)-.95)/.28,2));if(q.r.t==='toprak')b=Math.max(b,rut*.35*m)}
 if(AYAZ){for(const [cx,cz,cr] of [[0,480,34],[118,424,28],[-110,446,20],[-520,-390,34],[0,-615,50]]){const v=1-S((Math.hypot(x-cx,z-cz)-cr+n*6)/3);g=Math.max(g,v*(cz<0?S((vn(x*.25,z*.25)-.3)/.18):1))}}
 const pl=AYAZ?1e4:Math.hypot(x,z-336),pa=AYAZ?1e4:Math.hypot(x-62,(z-96)*1.1);g=Math.max(g,1-S((pl-24+n*2)/1.8),1-S((pa-31+n*2)/2));
 if(!AYAZ)for(const [cx,cz,cr] of [[-112,150,17],[130,136,18],[150,324,17],[270,-440,30],[-45,-575,14],[-610,-612,44]]){const e=Math.hypot(x-cx,z-cz)-cr+n*7;const v=1-S(e/3);g=Math.max(g,v*(cz<0?S((vn(x*.25,z*.25)-.3)/.18):1))}
 const w=L.skRiverNear(x,z);if(w)b=Math.max(b,1-S((w.d-w.w-1.2+n*3)/5));const l=L.skLakeAt(x,z);if(l)b=Math.max(b,1-S(((l.q-1)*Math.min(l.l.rx,l.l.rz)-1+n*6)/6));
 for(const [fx,fz,fw,fd,fr] of L.SK_FARMS){const c=Math.cos(fr),s=Math.sin(fr),dx=x-fx,dz=z-fz;const e=Math.max(Math.abs(dx*c-dz*s)-fw,Math.abs(dx*s+dz*c)-fd);if(e<2)b=Math.max(b,.8*(1-S(e/2)))}
 if(!AYAZ)for(const [vx,vz,vr] of [[610,138,46],[-425,-350,40]]){const e=Math.hypot(x-vx,z-vz)-vr;r=Math.max(r,(1-S(e/16))*S((fbm(x*.06,z*.06,3)-.38)/.16)*.8)}
 m1[k]=r*255;m1[k+1]=g*255;m1[k+2]=b*255}
await sharp(m1,{raw:{width:M,height:M,channels:3}}).webp({quality:88,effort:5}).toFile(out+'/'+AD+'_m1.webp');
// biyom maskesi 4 m: R orman zemini, G çorak/lanet, B yaprak dökümü (pembe/kızıl)
const B=400,m2=Buffer.alloc(B*B*3);
for(let j=0;j<B;j++)for(let i=0;i<B;i++){const x=-HF+(i+.5)*4,z=-HF+(j+.5)*4,wx=x+(fbm(x*.012,z*.012+4,4)-.5)*90,wz=z+(fbm(x*.012+40,z*.012,4)-.5)*90,zw=id=>{const q=L.SK_ZONES.find(v=>v.id===id);return q?1-S((Math.hypot(wx-q.x,wz-q.z)/q.r-.72)/.55):0},k=(j*B+i)*3;
 const fo=S((fbm(x*.016+30,z*.016-11,4)-.42)/.2)*.7;
 if(AYAZ){ // R orman, G çıplak kaya ve donmuş toprak, B buz ve rüzgârla cilalanmış kar
  m2[k]=255*Math.min(1,Math.max(fo,zw('orman'),zw('avci')*.6,zw('cayir')*.35)*(1-zw('akhisar')*.8)*(1-zw('mamut')*.7));m2[k+1]=255*Math.min(1,Math.max(zw('gecit')*.9,zw('tapinak')*.6,zw('kale')*.5,zw('mamut')*.45)*(.45+.75*fbm(x*.03,z*.03,3)));m2[k+2]=255*Math.min(1,Math.max(zw('buzul'),zw('kale')*.8,zw('nehir')*.6)*S((fbm(x*.028+4,z*.028,3)-.3)/.3));continue}
 m2[k]=255*Math.min(1,Math.max(fo,zw('bambu')*.95,zw('sis')*.6)*(1-zw('gulcan')*.7));
 m2[k+1]=255*Math.min(1,Math.max(zw('tapinak')*.75,zw('mezar')*.7,zw('ejder')*.85,zw('kale'),zw('koy')*.35)*(.45+.75*fbm(x*.03,z*.03,3)));
 m2[k+2]=255*Math.min(1,Math.max(zw('cayir')*.8,zw('kizil')*.9,zw('gulcan')*.5)*S((fbm(x*.028+4,z*.028,3)-.34)/.3))}
await sharp(m2,{raw:{width:B,height:B,channels:3}}).webp({quality:90}).toFile(out+'/'+AD+'_m2.webp');
// harita görseli: gölgeli kabartma
const A=1024,im=Buffer.alloc(A*A*3),lerp=(a,b,t)=>a+(b-a)*t,ns=smp;
for(let j=0;j<A;j++)for(let i=0;i<A;i++){const x=-HF+(i+.5)*1600/A,z=-HF+(j+.5)*1600/A,h=smp(H,x,z),dx=smp(H,x+2,z)-smp(H,x-2,z),dz=smp(H,x,z+2)-smp(H,x,z-2),l=Math.hypot(dx,4,dz),li=Math.max(0,(-dx*.55+4*.62-dz*.56)/l),sl=Math.hypot(dx,dz)/4;
 const b2=k=>m2[((Math.min(B-1,(z+HF)/4|0))*B+Math.min(B-1,(x+HF)/4|0))*3+k]/255,m=k=>m1[((Math.min(M-1,z+HF|0))*M+Math.min(M-1,x+HF|0))*3+k]/255;
 let c=[116,122,78];const mix=(t,k)=>c=c.map((v,q)=>lerp(v,t[q],k));mix([74,92,58],b2(0)*.8);mix([196,140,142],b2(2)*.45);mix([112,96,82],b2(1)*.85);mix([128,122,112],S((sl-.55)/.4));mix([226,226,224],S((h-168)/46));
 if(AYAZ){c=[214,224,236];mix([92,112,112],b2(0)*.55);mix([150,150,154],b2(1)*.6);mix([176,208,232],b2(2)*.5);mix([98,102,112],S((sl-.62)/.35)*.9)}
 mix([196,170,126],m(0)*.85*(AYAZ?.55:1));mix([176,170,158],m(1)*.9);
 const q=L.skRiverNear(x,z),lk=L.skLakeAt(x,z);if((q&&q.d<q.w+1&&h<q.y+.1)||(lk&&h<lk.l.y))c=AYAZ?[150,196,222]:[92,140,146];
 const s=.42+.86*li;im[(j*A+i)*3]=Math.min(255,c[0]*s);im[(j*A+i)*3+1]=Math.min(255,c[1]*s);im[(j*A+i)*3+2]=Math.min(255,c[2]*s)}
await sharp(im,{raw:{width:A,height:A,channels:3}}).webp({quality:86}).toFile(out+'/'+AD+'_map.webp');
console.log(roads.map(o=>{let g=0;for(let i=1;i<o.n;i++)g=Math.max(g,Math.abs(o.y[i]-o.y[i-1])/Math.hypot(o.P[i][0]-o.P[i-1][0],o.P[i][1]-o.P[i-1][1]));return o.r.id+' eğim '+g.toFixed(2)+' ['+Math.min(...o.y).toFixed(0)+'–'+Math.max(...o.y).toFixed(0)+']'}).join('\n'));
