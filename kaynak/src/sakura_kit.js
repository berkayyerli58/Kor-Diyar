/* Sakura mimari takımı: bütün yapılar tek malzeme (doku dizisi) kullanır, tip başına tek çizim çağrısı.
   Çatılar gerçek oluklu kiremit geometrisi, kıvrık saçak, mahya, mertek ve alınlıkla kurulur. */
const SKLY={wood:0,plank:1,plaster:2,stone:3,tile:4,thatch:5,cobble:6,rock:7};
// malzeme: katman, renk, pürüz, metal, ışıma, doku ölçeği (m)
const SKM={
 wood:[0,[.62,.50,.42],.86,0,0,1.6],woodD:[0,[.36,.29,.25],.85,0,0,1.6],woodG:[0,[.72,.70,.66],.92,0,0,1.6],red:[0,[1.28,.27,.18],.62,0,0,2.2],
 plank:[1,[.74,.62,.50],.82,0,0,1.8],plankD:[1,[.40,.31,.25],.84,0,0,1.8],plankG:[1,[.66,.65,.62],.92,0,0,1.8],
 plaster:[2,[1.02,.98,.90],.94,0,0,2.6],plasterO:[2,[.92,.74,.52],.95,0,0,2.6],plasterD:[2,[.66,.61,.54],.96,0,0,2.6],
 stone:[3,[.82,.82,.80],.93,0,0,2.4],stoneD:[3,[.58,.58,.58],.95,0,0,2.8],rock:[7,[.80,.79,.76],.95,0,0,2.2],
 tile:[4,[.84,.96,.88],.72,.02,0,1.2],tileG:[4,[.62,1.02,.80],.62,.03,0,1.2],tileD:[4,[.62,.60,.64],.55,.08,0,1.2],thatch:[5,[1,1,1],.98,0,0,2.4],cobble:[6,[.95,.95,.95],.92,0,0,2.2],
 gold:[2,[.86,.60,.24],.34,.85,0,2],iron:[2,[.16,.16,.17],.52,.7,0,2],bronze:[2,[.50,.32,.16],.46,.5,0,2],paper:[2,[.98,.70,.42],.9,0,.8,3],lampR:[2,[.90,.16,.07],.85,0,1.3,3],lampW:[2,[.98,.62,.30],.85,0,1.15,3],
 clothR:[2,[.62,.10,.09],.95,0,0,1.5],clothB:[2,[.13,.19,.32],.95,0,0,1.5],clothW:[2,[.90,.86,.78],.95,0,0,1.5],clothG:[2,[.17,.29,.20],.95,0,0,1.5],clothP:[2,[.72,.36,.44],.95,0,0,1.5],bone:[2,[.82,.77,.64],.72,0,0,1.4],rope:[5,[1.25,1.12,.86],.98,0,0,.5],ember:[2,[1,.36,.08],.9,0,3.4,2],black:[2,[.035,.03,.03],.95,0,0,2],water:[2,[.10,.20,.20],.12,.1,0,2],straw:[5,[1.3,1.18,.9],.98,0,0,1.2]
};
class SkKit{
 constructor(seed=1){this.p=[];this.n=[];this.u=[];this.c=[];this.a=[];this.l=[];this.i=[];this.m=new THREE.Matrix4();this.st=[];this.s=seed*7919+17;this.ruin=0}
 r(a=0,b=1){this.s=(this.s*16807)%2147483647;return a+(this.s/2147483647)*(b-a)}
 push(x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1){this.st.push(this.m.clone());this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(s,s,s)));return this}
 pop(){this.m=this.st.pop();return this}
 v(mat,x,y,z,nx,ny,nz,u,v,ao=1,sway=0){
  const e=this.m.elements,M=SKM[mat],C=M[1];
  this.p.push(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]);
  let a=e[0]*nx+e[4]*ny+e[8]*nz,b=e[1]*nx+e[5]*ny+e[9]*nz,c=e[2]*nx+e[6]*ny+e[10]*nz;const L=Math.hypot(a,b,c)||1;this.n.push(a/L,b/L,c/L);
  this.u.push(u/M[5],v/M[5]);this.c.push(C[0]*ao,C[1]*ao,C[2]*ao);this.a.push(M[2],M[3],M[4],sway);this.l.push(M[0]);return this.p.length/3-1}
 q(a,b,c,d){this.i.push(a,b,c,a,c,d)}
 // köşeleri kırık kutu; ao: [alt,üst]
 box(mat,x,y,z,w,h,d,ry=0,o={}){
  const [a0,a1]=o.ao||[1,1],W=w/2,HH=h/2,D=d/2,ou=this.r(0,3),ov=this.r(0,3);this.push(x,y,z,ry,o.rx||0,o.rz||0);
  const f=(ax,ay,az,bx,by,bz,nx,ny,nz,U,V,long)=>{ // merkez n, eksen a,b
   const cx=nx*W,cy=ny*HH,cz=nz*D,k=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>{const px=cx+ax*s+bx*t,py=cy+ay*s+by*t,pz=cz+az*s+bz*t,ao=a0+(a1-a0)*(py/h+.5),uu=s*U/2+ou,vv=t*V/2+ov;return this.v(mat,px,py,pz,nx,ny,nz,long?vv:uu,long?uu:vv,ao)});this.q(...k)};
  const lg=w>h*1.3||o.long; // damar yönü
  if(!o.nz){f(W,0,0,0,HH,0,0,0,1,w,h,lg&&w>h);if(!o.nb)f(-W,0,0,0,HH,0,0,0,-1,w,h,lg&&w>h)}
  f(0,0,-D,0,HH,0,1,0,0,d,h,d>h*1.3);f(0,0,D,0,HH,0,-1,0,0,d,h,d>h*1.3);
  if(!o.nt)f(W,0,0,0,0,-D,0,1,0,w,d,w>d);if(!o.nd)f(W,0,0,0,0,D,0,-1,0,w,d,w>d);this.pop()}
 // iki nokta arası kiriş
 beam(mat,a,b,w,h=w,o){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz);this.box(mat,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,h,L,Math.atan2(dx,dz),{...o,rx:-Math.asin(dy/L)})}
 // döner profil: [[r,y],...]
 lathe(mat,x,y,z,pr,seg=12,o={}){this.push(x,y,z,o.ry||0,o.rx||0,o.rz||0);const base=[];let L=0;
  for(let j=0;j<pr.length;j++){const [r,h]=pr[j],p=pr[Math.max(0,j-1)],q=pr[Math.min(pr.length-1,j+1)],dr=q[0]-p[0],dh=q[1]-p[1],l=Math.hypot(dr,dh)||1;if(j)L+=Math.hypot(r-p[0],h-p[1]);const row=[];
   for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a),k=o.sq?1/Math.max(Math.abs(c),Math.abs(s)):1;row.push(this.v(mat,c*r*k,h,s*r*k,c*dh/l,-dr/l,s*dh/l,i/seg*Math.max(.6,Math.PI*2*(pr[0][0]+.1)),L,o.ao||1))}base.push(row)}
  for(let j=0;j<pr.length-1;j++)for(let i=0;i<seg;i++)this.q(base[j][i],base[j+1][i],base[j+1][i+1],base[j][i+1]);this.pop()}
 cyl(mat,x,y,z,r,h,seg=10,o={}){this.lathe(mat,x,y,z,[[0,0],[r,0],[r,0.001],[o.r2??r,h-.001],[o.r2??r,h],[0,h]],seg,o)}
 post(mat,x,y,z,r,h,seg=10){this.lathe(mat,x,y,z,[[r*1.04,0],[r,h*.4],[r*.94,h]],seg)}
 cloth(mat,x,y,z,w,h,ry=0,o={}){this.push(x,y,z,ry);const n=o.n||5,m=o.m||5,g=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const u=i/n-.5,v=j/m;g.push(this.v(mat,u*w,-v*h,.03*Math.sin(u*9+v*3),0,.05,1,u*w,v*h,1-.18*v,(o.side?i/n:v)*(o.k??1)))}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;this.q(g[a+n+1],g[a+n+2],g[a+1],g[a])}
  if(o.mon){for(let k=0;k<5;k++){const a=k*1.2566,c=[];for(const [r,t] of [[.02,0],[.5,-.5],[.62,0],[.5,.5]])c.push([Math.sin(a+t)*r*o.mon,Math.cos(a+t)*r*o.mon]);const q=c.map(([p,s])=>this.v('clothW',p,-h*.42+s,.05,0,0,1,p,s,1,(h*.42-s)/h*(o.k??1)));this.q(q[0],q[1],q[2],q[3])}}
  this.pop()}
 geo(){const g=new THREE.BufferGeometry(),F=(a,n)=>new THREE.Float32BufferAttribute(a,n);g.setAttribute('position',F(this.p,3));g.setAttribute('normal',F(this.n,3));g.setAttribute('uv',F(this.u,2));g.setAttribute('color',F(this.c,3));g.setAttribute('skP',F(this.a,4));g.setAttribute('skL',F(this.l,1));g.setIndex(this.p.length/3>65535?new THREE.Uint32BufferAttribute(this.i,1):new THREE.Uint16BufferAttribute(this.i,1));g.computeBoundingBox();g.computeBoundingSphere();return g}

 /* ---- çatı: irimoya (kırma-beşik), kırma (g=1,Lr=0 → piramit) veya beşik (gable=0) ---- */
 roof(w,d,y,o={}){
  const over=o.over??1.25,A=w/2+over,B=d/2+over,rise=o.rise??B*.78,mat=o.mat||'tile',g=o.hip??.46,Lr=o.pyr?.12:g===0?A:Math.max(.5,A-B*g*(o.k||1)),curl=o.curl??.42,low=o.low||this.low,holes=this.ruin;
  const P=v=>rise*v*(.66+.34*v),HL=v=>g===0?A:o.pyr?Lr+(A-Lr)*(1-v):v<g?A-(A-Lr)*v/g:Lr,lift=(s,v)=>curl*Math.pow(Math.abs(s),5)*Math.pow(1-v,2.2);
  const VG=o.pyr?1:g,sp=mat==='thatch'?1.1:low?1.6:(o.sp||.3),prof=mat==='thatch'||low?[[0,0],[1,0]]:[[0,0],[.3,0],[.42,.052],[.5,.066],[.58,.052],[.7,0],[1,0]],vs=low?3:mat==='thatch'?7:7,th=mat==='thatch'?.42:.17;
  const wood=o.wood||'woodD';
  // eğim: yön f=0 ön,1 arka (z), 2/3 yan (x)
  const slope=side=>{
   const z=side<2,sg=side%2?-1:1,E=z?A:B,n=Math.max(2,Math.round(2*E/sp)),s=2*E/n,Vm=t=>{const a=Math.abs(t);if(z){if(g===0)return 1;if(o.pyr)return a<=Lr?1:1-(a-Lr)/(A-Lr);return a<=Lr?1:VG*(A-a)/(A-Lr)}return Math.min(VG,1-a/B)};
   const at=(t,v)=>{const e=z?HL(v):B*(1-v),q=lift(e>0?Math.min(1.02,t/e):0,v),yy=P(v)+q;return z?[t,yy,sg*B*(1-v)]:[sg*HL(v),yy,-t]};
   const pt=(t,v,h)=>{const p=at(t,v);const dv=.02,p2=at(t,Math.min(1,v+dv)),p1=at(t,Math.max(0,v-dv));let tx=p2[0]-p1[0],ty=p2[1]-p1[1],tz=p2[2]-p1[2];const l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;const N=z?[0,Math.abs(tz),sg*ty]:[sg*ty,Math.abs(tx),0];return{p:[p[0]+N[0]*h,p[1]+N[1]*h,p[2]+N[2]*h],N}};
   for(let c=0;c<n;c++){const t0=-E+c*s;if(holes&&this.r()<holes*.24)continue;
    const cut=holes&&this.r()<holes?this.r(.25,.8):1,cols=[];
    for(const [f,h] of prof){const t=(t0+f*s)*(1),tt=sg*(z?1:1)*t,vm=Math.max(.001,Vm(tt))*cut,row=[];
     for(let j=0;j<=vs;j++){const v=vm*j/vs,{p,N}=pt(tt,v,h+th);const side_=prof.length>2?(f<.5&&h>0?-1:f>.5&&h>0?1:0)*.75*(f===.5?0:1):0;const nx=z?side_*sg:N[0],nz=z?N[2]:-side_*sg;row.push(this.v(mat,p[0],p[1],p[2],nx,N[1],nz,t+E,v*Math.hypot(B,rise),.80+.2*Math.min(1,v*3+.4)))}cols.push(row)}
    for(let k=0;k<cols.length-1;k++)for(let j=0;j<vs;j++)this.q(cols[k][j],cols[k+1][j],cols[k+1][j+1],cols[k][j+1]);
    if(prof.length>2){const {p}=pt(sg*(t0+.5*s),0,th),k=[];const N=z?[0,0,sg]:[sg,0,0],ce=this.v('tile',p[0]+N[0]*.02,p[1],p[2]+N[2]*.02,...N,0,0,.75);for(let q=0;q<=7;q++){const a=q/7*6.283,r=.078,ca=Math.cos(a)*r,sa=Math.sin(a)*r;k.push(this.v('tile',z?p[0]+ca:p[0]+N[0]*.02,p[1]+sa,z?p[2]+N[2]*.02:p[2]+ca,...N,ca*3,sa*3,.95))}for(let q=0;q<7;q++)(z?sg>0:sg<0)?this.i.push(ce,k[q],k[q+1]):this.i.push(ce,k[q+1],k[q])}
   }
   // saçak alnı ve alt yüz
   const m=low?6:18,sof=Math.min(.5,(over+.25)/B),up=[],lo=[],ins=[],mt=mat==='thatch'?'thatch':wood;
   for(let j=0;j<=m;j++){const t=-E+2*E*j/m,a=pt(sg*t,0,th+.0).p,N=z?[0,0,sg]:[sg,0,0];up.push(this.v(mt,...a,...N,t,.3,.9));lo.push(this.v(mt,a[0],a[1]-th-.05,a[2],...N,t,0,.62));
    const e=z?HL(sof):B*(1-sof),b=at(sg*Math.max(-e,Math.min(e,t)),sof);ins.push([b,t])}
   const f=(a,b,c,d)=>this.q(a,b,c,d);for(let j=0;j<m;j++)f(lo[j],lo[j+1],up[j+1],up[j]);
   const s0=[],s1=[];for(let j=0;j<=m;j++){const t=ins[j][1],a=pt(sg*t,0,0).p,b=ins[j][0];s0.push(this.v(mt,a[0],a[1]-.05,a[2],0,-1,0,t,0,.55));s1.push(this.v(mt,b[0],b[1]-.08,b[2],0,-1,0,t,1.4,.32))}
   for(let j=0;j<m;j++)f(s0[j+1],s0[j],s1[j],s1[j+1]);
   if(!low&&mat!=='thatch'){const nr=Math.round(2*E/.46);for(let j=1;j<nr;j++){const t=-E+2*E*j/nr,e=z?HL(sof):B*(1-sof);if(Math.abs(t)>e+.12)continue;const a=pt(sg*t,.015,0).p,b=at(sg*t,sof);this.beam(o.raf||wood,[a[0],a[1]-.13,a[2]],[b[0],b[1]-.17,b[2]],.085,.11,{ao:[.62,.62]})}}
  };
  this.push(0,y,0);slope(0);slope(1);if(g>0||o.pyr){slope(2);slope(3)}
  const rm=mat==='thatch'?'thatch':'tile',rib=(pts,W,Hh)=>{for(let k=0;k<pts.length-1;k++)this.beam(rm,pts[k],pts[k+1],W,Hh)};
  if(!o.pyr){
   // alınlık
   if(g<1)for(const sx of [-1,1]){const X=sx*(Lr-(g===0?over*.8:.55)),K=[],n=6,v0=g===0?over/B:g;for(let j=0;j<=n;j++){const v=v0+(1-v0)*j/n;K.push([B*(1-v),P(v)])}if(g===0)K.unshift([K[0][0],-.25]);const N1=K.length-1,c=[];for(const [zz,yy] of K)c.push([this.v(o.gab||'plaster',X,yy,zz,sx,0,0,zz,yy,.72),this.v(o.gab||'plaster',X,yy,-zz,sx,0,0,-zz,yy,.72)]);
     for(let j=0;j<N1;j++)sx>0?this.q(c[j][0],c[j][1],c[j+1][1],c[j+1][0]):this.q(c[j][1],c[j][0],c[j+1][0],c[j+1][1]);
     if(!low){const hw=K[0][0];for(let k=-2;k<=2;k++){const zz=hw*k*.32,yy=P(Math.min(1,1-Math.abs(zz)/B));if(yy-K[0][1]>.15)this.box(wood,X+sx*.05,(yy+K[0][1])/2,zz,.1,yy-K[0][1],.13)}this.box(wood,X+sx*.06,K[0][1]+.12,0,.14,.2,hw*1.95);
      // kemerli alın tahtası ve süs
      for(const s of [-1,1])for(let j=0;j<5;j++){const a=v0+(1-v0)*j/5,b=v0+(1-v0)*(j+1)/5,xx=sx*(g===0?Lr-.1:Lr+.02);this.beam(o.trim||wood,[xx,P(a)-.02,s*B*(1-a)],[xx,P(b)-.02,s*B*(1-b)],.09,.3)}
      this.box(o.orn||'gold',sx*((g===0?Lr-.02:Lr+.08)),P(1)-.42,0,.08,.55,.34)}}
   const rh=mat==='thatch'?.5:o.rh||.42;this.box(rm,0,rise+th+rh*.38,0,2*Lr+(g===0?.2:.3),rh,.3);if(!low&&mat!=='thatch'){for(let k=0;k<2;k++)this.box('tile',0,rise+th+rh*(.35+.33*k),0,2*Lr+.36,.045,.4);this.lathe('tile',-Lr-.15,rise+th+rh*.6,0,[[0,0],[.16,0],[.16,2*Lr+.3],[0,2*Lr+.3]],8,{rz:-Math.PI/2});
    for(const s of [-1,1]){this.box('tile',s*(Lr+.2),rise+th+rh*.5,0,.16,rh*1.5,.6);this.box('tile',s*(Lr+.22),rise+th+rh*1.45,0,.14,.4,.24,0,{rz:-s*.25})}}
   if(mat==='thatch'&&!low){const nn=Math.round(2*Lr/1.3);for(let k=0;k<=nn;k++){const x=-Lr+2*Lr*k/nn;for(const s of [-1,1])this.beam('woodG',[x-.12*s,rise+th-.55,s*.95],[x+.1*s,rise+th+.95,-s*.32],.13)}this.beam('woodG',[-Lr-.2,rise+th+.62,0],[Lr+.2,rise+th+.62,0],.16)}
   if(g>0&&mat!=='thatch')for(const sx of [-1,1])for(const sz of [-1,1]){const h=[],n=low?2:6;for(let j=0;j<=n;j++){const v=g*j/n;h.push([sx*HL(v),P(v)+lift(1,v)+th+.12,sz*B*(1-v)])}rib(h,.24,.26);if(!low){const e=h[0];this.box('tile',e[0]+sx*.05,e[1]+.16,e[2]+sz*.05,.26,.36,.26,Math.PI/4)}
     const u=[];for(let j=0;j<=n;j++){const v=g+(1-g)*j/n;u.push([sx*(Lr-.12),P(v)+th+.1,sz*B*(1-v)])}rib(u,.22,.2)}
   if(g===0&&mat!=='thatch')for(const sx of [-1,1])for(const sz of [-1,1]){const u=[];for(let j=0;j<=4;j++){const v=j/4;u.push([sx*(Lr-.15),P(v)+th+.08,sz*B*(1-v)])}rib(u,.24,.18)}
  }else{for(const sx of [-1,1])for(const sz of [-1,1]){const h=[],n=low?2:6;for(let j=0;j<=n;j++){const v=j/n*.98;h.push([sx*HL(v),P(v)+lift(1,v)+th+.1,sz*B*(1-v)])}rib(h,.22,.24);if(!low){const e=h[0];this.box('tile',e[0],e[1]+.15,e[2],.24,.34,.24,Math.PI/4);if(o.bell)this.lathe('bronze',e[0]-sx*.12,e[1]-.75,e[2]-sz*.12,[[.11,0],[.1,.16],[.05,.26],[.0,.28]],8)}}
   if(!o.nofin)this.box('tile',0,rise+th+.1,0,.8,.5,.8)}
  this.pop()}

 /* ---- duvar gözleri ---- */
 bay(kind,w,h,o={}){ // yerel: x genişlik, z dışarı
  const W=o.wood||'wood',PL=o.pl||'plaster';
  if(kind==='op')return;
  if(this.low){if(kind==='sh'||kind==='lat'){this.box('paper',0,h*.4,0,w,h*.8,.08,0,{ao:[.55,.6],nb:1});this.box(W,0,h*.4,.05,.12,h*.8,.05,0,{nb:1});this.box(PL,0,h*.9,0,w,h*.2,.08,0,{ao:[.75,.6],nb:1})}else if(kind==='pl'||kind==='win'){this.box(PL,0,h*.66,0,w,h*.68,.08,0,{ao:[.9,.62],nb:1});this.box('plankD',0,h*.16,.02,w,h*.32,.08,0,{nb:1})}else this.box('plankD',0,h/2,0,w,h,.08,0,{ao:[.6,.85],nb:1});return}
  if(kind==='pl'||kind==='win'){const wain=h*.32;this.box(PL,0,(h+wain)/2,-.03,w,h-wain,.12,0,{ao:[.92,.62],nb:0});this.box(o.wn||'plankD',0,wain/2,0,w,wain,.13,0,{ao:[.62,.95]});this.box(W,0,wain,.05,w,.1,.1);for(let k=1;k<4;k++)this.box(W,-w/2+w*k/4,wain/2,.075,.05,wain,.03,0,{ao:[.7,.95]});
   if(kind==='win'){const ww=w*.58,wh=h*.3,y=h*.6;this.box('black',0,y,.035,ww,wh,.03);const n=Math.round(ww/.13);for(let k=0;k<=n;k++)this.box(W,-ww/2+ww*k/n,y,.07,.045,wh,.05);this.box(W,0,y+wh/2+.05,.08,ww+.2,.1,.12);this.box(W,0,y-wh/2-.05,.08,ww+.24,.1,.16)}}
  else if(kind==='sh'){const hh=h*.78;this.box('paper',0,hh/2+.05,-.03,w,hh,.05);for(const s of [-1,1]){const cx=s*w/4;for(const a of [-1,1])this.box(W,cx+a*(w/4-.04),hh/2+.05,.02,.08,hh,.07);for(const y of [.09,hh*.3,hh+.01])this.box(W,cx,y,.02,w/2,.09,.07);this.box('plankD',cx,hh*.16+.05,.005,w/2-.1,hh*.26,.05,0,{ao:[.7,1]});for(let k=1;k<4;k++)this.box(W,cx-w/4+w/2*k/4,hh*.65,.01,.028,hh*.68,.035);for(let k=1;k<5;k++)this.box(W,cx,hh*(.3+.7*k/5),.01,w/2-.1,.026,.035)}this.box(PL,0,(h+hh)/2+.05,-.03,w,h-hh-.1,.1,0,{ao:[.85,.6]})}
  else if(kind==='lat'){this.box('paper',0,h*.42,-.07,w,h*.8,.03,0,{ao:[.5,.5]});const n=Math.round(w/.125);for(let k=0;k<=n;k++)this.box(W,-w/2+w*k/n,h*.42,0,.052,h*.82,.07,0,{ao:[.75,.85]});for(const y of [.08,h*.42,h*.82])this.box(W,0,y,.03,w,.1,.09);this.box(PL,0,h*.92,-.03,w,h*.17,.1,0,{ao:[.75,.6]})}
  else if(kind==='dr'){const hh=h*.8;for(const s of [-1,1]){this.box('plankD',s*w/4,hh/2,0,w/2-.02,hh,.09,0,{ao:[.65,.9]});for(const y of [.14,hh*.5,hh-.1])this.box(W,s*w/4,y,.05,w/2-.04,.12,.05);this.box('iron',s*.14,hh*.48,.085,.07,.24,.03)}this.box(PL,0,(h+hh)/2,-.03,w,h-hh,.1,0,{ao:[.75,.6]})}
  else if(kind==='pk'){this.box('plankD',0,h/2,0,w,h,.12,0,{ao:[.6,.85]});for(let k=1;k<5;k++)this.box(W,-w/2+w*k/5,h/2,.07,.05,h,.03,0,{ao:[.65,.85]})}
 }
 // dört cepheli gövde; f,b,l,r göz listeleri
 body(w,d,y,h,o){
  const pw=o.pw||.24,W=o.wood||'wood',sides=[[o.f,w,0,d/2,0],[o.b||o.l,w,0,-d/2,Math.PI],[o.r||o.l,d,w/2,0,Math.PI/2],[o.l,d,-w/2,0,-Math.PI/2]];
  this.push(0,y,0);if(!o.hollow)this.box('black',0,h/2,0,w-.3,h,d-.3,0,{nd:1});
  for(const [bays,L,x,z,ry] of sides){if(!bays)continue;this.push(x,0,z,ry);const n=bays.length,bw=L/n;
   bays.forEach((k,i)=>{if(this.ruin&&this.r()<this.ruin*.55)k='op';this.push(-L/2+(i+.5)*bw,0,0);this.bay(k,bw-pw*.8,h,o);this.pop()});
   for(let i=0;i<=n;i++)o.round?this.post(W,-L/2+i*bw,0,0,pw*.62,h,12):this.box(W,-L/2+i*bw,h/2,0,pw,h,pw,0,{ao:[.7,.78]});
   this.box(W,0,h-.1,.02,L+pw*1.6,.24,pw+.06,0,{ao:[.7,.7]});this.box(W,0,.08,.03,L+pw*1.4,.18,pw+.1,0,{ao:[.7,.9]});this.box(W,0,h*.8,.03,L,.12,pw*.9);
   if(o.brk&&!this.low)for(let i=0;i<=n;i++){const X=-L/2+i*bw;for(let k=0;k<3;k++){this.box(o.brk,X,h+.1+k*.2,.12+k*.2,.2+k*.28,.13,.3+k*.38,0,{ao:[.62,.72]});this.box(o.brk===W?'gold':'plaster',X,h+.1+k*.2,.28+k*.4,.1,.09,.02)}if(i<n)this.box(o.brk,X+bw/2,h+.22,.1,.12,.34,.12)}
   this.pop()}
  this.pop()}
 deck(w,d,y,o={}){const W=o.wood||'plank',H0=o.h||.55;this.box(W,0,y-.07,0,w,.14,d,0,{ao:[.7,1]});if(this.low){this.box('woodD',0,y-H0/2-.1,0,w-.4,H0,d-.4);return}const p=(L,x,z,ry)=>{this.push(x,0,z,ry);this.box('woodD',0,y-.2,-.04,L,.2,.12);const n=Math.max(2,Math.round(L/1.9));for(let i=0;i<=n;i++){const X=-L/2+.12+(L-.24)*i/n;this.box('woodD',X,y-H0/2-.1,-.12,.18,H0+.3,.18,0,{ao:[.6,.7]});this.box('stone',X,y-H0-.08,-.12,.36,.3,.36)}
   if(o.rail){for(let i=0;i<=n;i++){const X=-L/2+.12+(L-.24)*i/n;if(o.gap&&ry===0&&Math.abs(X)<o.gap)continue;this.box(o.rm||'wood',X,y+.45,-.08,.13,.95,.13);this.box(o.cap||'gold',X,y+.97,-.08,.17,.08,.17)}for(const yy of [.32,.82])if(o.gap&&ry===0){for(const s of [-1,1])this.box(o.rm||'wood',s*(L/2+o.gap)/2,y+yy,-.08,L/2-o.gap,.09,.09)}else this.box(o.rm||'wood',0,y+yy,-.08,L,.09,.09)}this.pop()};
  p(w,0,d/2,0);p(w,0,-d/2,Math.PI);p(d,w/2,0,Math.PI/2);p(d,-w/2,0,-Math.PI/2)}
 // eğimli kesme taş kaide
 plinth(w,d,y0,y1,o={}){const m=o.mat||'stone',b=o.bat??.12,h=y1-y0,n=o.n||1,ring=[];for(let j=0;j<=n;j++){const t=j/n,e=(o.curve?Math.pow(1-t,1.9):1-t)*b*h,W=w/2+e,D=d/2+e;ring.push([W,D,y0+h*t])}
  for(let j=0;j<n;j++){const A=ring[j],B=ring[j+1];for(let k=0;k<4;k++){const c=[[1,1],[-1,1],[-1,-1],[1,-1]],p=c[k],q=c[(k+1)%4],N=[[0,0,1],[-1,0,0],[0,0,-1],[1,0,0]][k],L=k%2?A[1]*2:A[0]*2,g=(R,s)=>[s[0]*R[0],R[2],s[1]*R[1]],a=j/n,e=(j+1)/n;const v=[[A,q,0,a],[A,p,L,a],[B,p,L,e],[B,q,0,e]].map(([R,s,u,t])=>this.v(m,...g(R,s),N[0],b*.7,N[2],u,R[2],.66+.34*t));this.q(...v)}}
  this.box(o.top||m,0,y1-.09,0,w+.18,.2,d+.18)}
 steps(w,n,y,z,o={}){for(let i=0;i<n;i++)this.box(o.mat||'stone',0,y-(i+.5)*(o.rh||.17)-.2,z+i*(o.rd||.32)+.16,w,(o.rh||.17)+.4,o.rd||.32,0,{ao:[.8,1]});if(o.side)for(const s of [-1,1])this.beam('stoneD',[s*(w/2+.18),y+.05,z],[s*(w/2+.18),y-n*(o.rh||.17)+.05,z+n*(o.rd||.32)],.3,.36)}
 // asılı kâğıt fener
 lantern(x,y,z,r=.2,mat='lampR'){this.lathe(mat,x,y-r*2.3,z,[[r*.45,0],[r*.86,r*.3],[r,r*.95],[r*.98,r*1.4],[r*.8,r*2.0],[r*.45,r*2.3]],10);for(const [yy,q] of [[-r*2.4,.5],[0,.5]])this.lathe('black',x,y+yy,z,[[0,0],[r*q,0],[r*q,r*.16],[0,r*.16]],8);this.box('black',x,y+.12,z,.02,.26,.02)}
 toro(x,y,z,s=1,lit=1){this.push(x,y,z,0,0,0,s);this.lathe('rock',0,0,0,[[.42,-.3],[.42,.12],[.3,.2],[.17,.28],[.145,.7],[.17,1.05],[.33,1.18],[.35,1.3],[0,1.3]],8);this.box(lit?'lampW':'black',0,1.48,0,.34,.34,.34);for(const a of [-1,1])for(const b of [-1,1])this.box('rock',a*.18,1.48,b*.18,.09,.38,.09);this.lathe('rock',0,1.66,0,[[.52,0],[.54,.07],[.3,.24],[.1,.34],[.12,.42],[.09,.52],[0,.6]],6);this.pop()}
}
