/* =================== KUMHİSAR 2 — çöl yaratıkları, bosslar, mühürler, Firavun Mezarı ===================
   Yaratıklar kodla üretilir: her tür kendi anatomisine sahip rijit iskelet (parça başına kemik) + malzeme başına tek SkinnedMesh.
   Animasyonlar kemik açılarından fırınlanmış AnimationClip'lerdir (idle, walk, run, atk1-3, roar, hit, death); mevcut Anim düzeniyle çalışır.
   Saldırı kliplerinde vuruş anı süre×%42–45'tedir; oyunun hasar zamanlaması (süre×.45) ile eşleşir. */
// Firavun Mezarı zindanı bölgesi (haritaların dışında, kapalı bir yer altı kompleksi)
const KT={x:3000,z:1500,y:0,cell:30,nx:6,nz:5,bossZ:112};const inKT=(x,z)=>Math.abs(x-KT.x)<100&&z-KT.z>-85&&z-KT.z<145;
const KD={storm:0,time:{value:0},wx:0,wind:1};
const _S=Math.sin,_C=Math.cos,_PI=Math.PI,_T2=Math.PI*2,Z3=[0,0,0];
const kEase=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const kPulse=(t,a,b,c)=>t<b?kEase((t-a)/(b-a)):1-kEase((t-b)/(c-b));
class Rig{constructor(){this.bones=[];this.by={};this.parts=[]}
 b(n,p,x=0,y=0,z=0){const b=new THREE.Bone();b.name=n;b.position.set(x,y,z);if(p)this.by[p].add(b);this.bones.push(b);this.by[n]=b;return this}
 g(bn,geo,mi=0){this.parts.push({b:this.by[bn],g:geo.index?geo.toNonIndexed():geo,mi});return this}
 e(bn,r,x,y,z,sx,sy,sz,mi=0,ry=0,rx=0,det=10){const g=new THREE.SphereGeometry(r,det,Math.max(6,det*.7|0));g.scale(sx,sy,sz);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);g.translate(x,y,z);return this.g(bn,g,mi)}
 s(bn,a,b,r0,r1,mi=0,sides=7){return this.g(bn,segG(a,b,r0,r1,sides),mi)}
 c(bn,r,h,x,y,z,rx=0,ry=0,rz=0,mi=0,sides=7){const g=new THREE.ConeGeometry(r,h,sides);g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);return this.g(bn,g,mi)}
 k(bn,r,x,y,z,sx,sy,sz,mi=0,seed=1){const g=rockG(r,seed);g.scale(sx,sy,sz);g.rotateY(seed);g.translate(x,y,z);return this.g(bn,g,mi)}}
function segG(a,b,r0,r1,sides=7){const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const L=Math.max(.001,d.length());const g=new THREE.CylinderGeometry(r1,r0,L,sides,1);g.translate(0,L/2,0);
 g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));g.translate(a[0],a[1],a[2]);return g}
function rockG(r,seed){let sd=seed*9301+49297;const rr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};const g=new THREE.IcosahedronGeometry(r,2);const p=g.attributes.position,v=new THREE.Vector3();
 const pl=[];for(let k=0;k<5;k++){const n=new THREE.Vector3(rr()-.5,rr()-.5,rr()-.5).normalize();pl.push([n,r*(.55+rr()*.25)])}
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.multiplyScalar(1+(fbm(v.x*2+seed,v.z*2+v.y*1.7,3)-.5)*.35);for(const [n,d] of pl){const t=v.dot(n);if(t>d)v.addScaledVector(n,d-t)}p.setXYZ(i,v.x,v.y,v.z)}
 const ng=g.toNonIndexed();ng.computeVertexNormals();return ng}
function lumpG(r,seed){const g=new THREE.IcosahedronGeometry(r,2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const v=1+(fbm(x*1.7+seed*3.1,z*1.7+y*1.3,3)-.5)*.55;p.setXYZ(i,x*v,y*v,z*v)}g.computeVertexNormals();return g}
// iskeleti tek SkinnedMesh'lere dönüştür (malzeme başına bir çizim çağrısı)
function rigTemplate(rg,mats,clips){const root=new THREE.Group();const rb=rg.bones[0];root.add(rb);root.updateMatrixWorld(true);
 const idx=new Map(rg.bones.map((b,i)=>[b,i]));const byM=mats.map(()=>[]);
 for(const q of rg.parts){const g=q.g.clone();g.applyMatrix4(q.b.matrixWorld);const n=g.attributes.position.count;const si=new Uint16Array(n*4),sw=new Float32Array(n*4);const bi=idx.get(q.b);for(let i=0;i<n;i++){si[i*4]=bi;sw[i*4]=1}
  for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal'&&k!=='uv')g.deleteAttribute(k);if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(n*2),2));
  g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));byM[q.mi].push(g)}
 const sk=new THREE.Skeleton(rg.bones);
 byM.forEach((L,mi)=>{if(!L.length)return;const geo=mergeGeometries(L);geo.computeBoundingSphere();const m=new THREE.SkinnedMesh(geo,mats[mi]);m.castShadow=m.receiveShadow=true;root.add(m);m.bind(sk,new THREE.Matrix4())});
 const bb=new THREE.Box3().setFromObject(root,true);return{scene:root,animations:clips,h:Math.max(.2,bb.max.y-bb.min.y)}}
// poz fonksiyonlarını klip olarak fırınla: s={kemik:[rx,ry,rz], 'kemik@':[dx,dy,dz]}
function bakeAll(rg,defs){const S0={},pos=new Set();
 for(const [n,[dur,fn,st]] of Object.entries(defs)){const k=st||16;const arr=[];for(let i=0;i<=k;i++){const s=fn(i/k)||{};arr.push(s);for(const key in s)if(key.endsWith('@'))pos.add(key.slice(0,-1))}S0[n]=[dur,arr]}
 const q=new THREE.Quaternion(),eu=new THREE.Euler();const out=[];
 for(const [n,[dur,arr]] of Object.entries(S0)){const T=arr.map((_,i)=>i/(arr.length-1)*dur);const tr=[];
  for(const b of rg.bones){const v=[];for(const s of arr){const r=s[b.name]||Z3;q.setFromEuler(eu.set(r[0],r[1],r[2],'YXZ'));v.push(q.x,q.y,q.z,q.w)}tr.push(new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',T,v));
   if(pos.has(b.name)){const w=[];for(const s of arr){const p=s[b.name+'@']||Z3;w.push(b.position.x+p[0],b.position.y+p[1],b.position.z+p[2])}tr.push(new THREE.VectorKeyframeTrack(b.name+'.position',T,w))}}
  out.push(new THREE.AnimationClip(n,dur,tr))}return out}

// ---------- yaratık dokuları (kodla üretilir) ----------
function kcv(w,h,fn,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');let sd=w*7+h;const rr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};fn(x,w,h,rr);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
const KTX={};
function ktex(k){if(KTX[k])return KTX[k];const f={
 chitin:(x,w,h,r)=>{x.fillStyle='#8a8a8a';x.fillRect(0,0,w,h);for(let i=0;i<h;i+=16){const g=x.createLinearGradient(0,i,0,i+16);g.addColorStop(0,'#5a5a5a');g.addColorStop(.25,'#b0b0b0');g.addColorStop(1,'#707070');x.fillStyle=g;x.fillRect(0,i,w,16)}
  for(let i=0;i<900;i++){x.fillStyle=`rgba(${r()<.5?'30,25,20':'230,220,200'},${r()*.18})`;x.fillRect(r()*w,r()*h,1+r()*3,1+r()*3)}},
 scale:(x,w,h,r)=>{x.fillStyle='#909090';x.fillRect(0,0,w,h);const s=8;for(let j=0;j<h/s+1;j++)for(let i=0;i<w/s+1;i++){const cx=i*s+(j%2)*s/2,cy=j*s;const g=x.createRadialGradient(cx,cy-2,1,cx,cy,s*.7);g.addColorStop(0,'#c8c8c8');g.addColorStop(1,'#606060');x.fillStyle=g;x.beginPath();x.ellipse(cx,cy,s*.55,s*.5,0,0,7);x.fill()}
  for(let k=0;k<8;k++){const cy=k*h/8+h/16;x.fillStyle='rgba(40,30,20,.55)';x.beginPath();x.moveTo(w/2,cy-14);x.lineTo(w/2+22,cy);x.lineTo(w/2,cy+14);x.lineTo(w/2-22,cy);x.fill()}},
 fur:(x,w,h,r)=>{x.fillStyle='#9a9a9a';x.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=110+r()*110|0;x.strokeStyle=`rgba(${v},${v},${v},.5)`;x.lineWidth=1;const px=r()*w,py=r()*h;x.beginPath();x.moveTo(px,py);x.lineTo(px+r()*2-1,py+3+r()*5);x.stroke()}},
 bone:(x,w,h,r)=>{x.fillStyle='#d8cdb0';x.fillRect(0,0,w,h);for(let i=0;i<600;i++){x.fillStyle=`rgba(${r()<.6?'90,70,40':'250,245,230'},${r()*.2})`;x.fillRect(r()*w,r()*h,2+r()*8,1+r()*3)}for(let i=0;i<30;i++){x.strokeStyle='rgba(60,45,25,.35)';x.beginPath();let px=r()*w,py=r()*h;x.moveTo(px,py);for(let k=0;k<4;k++){px+=r()*16-8;py+=r()*10-5;x.lineTo(px,py)}x.stroke()}},
 bandage:(x,w,h,r)=>{x.fillStyle='#b8a684';x.fillRect(0,0,w,h);x.save();x.rotate(-.35);for(let i=-h;i<h*2;i+=9){x.fillStyle=`rgb(${170+r()*50|0},${155+r()*45|0},${120+r()*35|0})`;x.fillRect(-w,i,w*3,7);x.fillStyle='rgba(60,45,25,.5)';x.fillRect(-w,i+7,w*3,2)}x.restore();
  for(let i=0;i<300;i++){x.fillStyle=`rgba(70,50,25,${r()*.25})`;x.beginPath();x.arc(r()*w,r()*h,2+r()*12,0,7);x.fill()}},
 lava:(x,w,h,r)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.lineCap='round';for(let i=0;i<40;i++){let px=r()*w,py=r()*h;x.strokeStyle=`rgba(255,${120+r()*90|0},30,${.6+r()*.4})`;x.lineWidth=1+r()*3;x.beginPath();x.moveTo(px,py);for(let k=0;k<6;k++){px+=r()*30-15;py+=r()*30-15;x.lineTo(px,py)}x.stroke()}},
 cracks:(x,w,h,r)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.lineCap='round';for(let i=0;i<26;i++){let px=r()*w,py=r()*h;x.strokeStyle='#fff';x.lineWidth=1+r()*2.5;x.beginPath();x.moveTo(px,py);for(let k=0;k<7;k++){px+=r()*36-18;py+=r()*36-18;x.lineTo(px,py)}x.stroke()}},
 glyph:(x,w,h,r)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.fillStyle='#fff';x.lineWidth=3;for(let row=0;row<8;row++)for(let c=0;c<4;c++){const cx=24+c*(w-48)/3,cy=28+row*(h-56)/7,t=(row*4+c)%6;x.beginPath();
   if(t===0){x.arc(cx,cy,9,0,7)}else if(t===1){x.moveTo(cx-10,cy+10);x.lineTo(cx,cy-10);x.lineTo(cx+10,cy+10);x.closePath()}else if(t===2){x.moveTo(cx,cy-12);x.lineTo(cx,cy+12);x.moveTo(cx-8,cy-4);x.lineTo(cx+8,cy-4);x.arc(cx,cy-10,4,0,7)}else if(t===3){x.ellipse(cx,cy,12,6,0,0,7);x.moveTo(cx+3,cy);x.arc(cx,cy,3,0,7)}else if(t===4){x.moveTo(cx-10,cy);x.quadraticCurveTo(cx,cy-14,cx+10,cy);x.moveTo(cx-6,cy+8);x.lineTo(cx+6,cy+8)}else{x.moveTo(cx-10,cy-10);x.lineTo(cx+10,cy+10);x.moveTo(cx+10,cy-10);x.lineTo(cx-10,cy+10)}x.stroke()}
   x.strokeRect(6,6,w-12,h-12)}};
 const sz=k==='glyph'?[256,512]:k==='lava'||k==='cracks'?[256,256]:[256,256];KTX[k]=kcv(sz[0],sz[1],f[k],k!=='glyph'&&k!=='lava'&&k!=='cracks');return KTX[k]}
function kMat(o){const m=new THREE.MeshStandardMaterial(Object.assign({roughness:.75,metalness:0},o));return m}
const KMATS={
 chitin:(col,rough=.42)=>kMat({map:ktex('chitin'),bumpMap:ktex('chitin'),bumpScale:.6,color:col,roughness:rough,metalness:.08}),
 scale:(col)=>kMat({map:ktex('scale'),bumpMap:ktex('scale'),bumpScale:.8,color:col,roughness:.55}),
 fur:(col)=>kMat({map:ktex('fur'),bumpMap:ktex('fur'),bumpScale:.5,color:col,roughness:.95}),
 dark:(col=0x2a2420)=>kMat({color:col,roughness:.6}),
 glow:(col)=>kMat({color:col,emissive:col,emissiveIntensity:1.4,roughness:.3}),
 gold:()=>kMat({color:0xffc860,metalness:.92,roughness:.3}),
 rock:(col)=>kMat({map:tex('cliff_side','diff',1,true),normalMap:tex('cliff_side','nor',1),color:col,roughness:.95}),
 bone:()=>kMat({map:ktex('bone'),bumpMap:ktex('bone'),bumpScale:.4,roughness:.85}),
 bronze:()=>kMat({color:0xa8783a,metalness:.85,roughness:.38}),
 wood:()=>kMat({color:0x5a3a22,roughness:.85})};

// ---------- AKREP ----------
function scorpRig(o){const rg=new Rig(),h=.42;rg.b('root',null,0,h,0).b('body','root');
 const sl=o.slender;const segs=sl?[[.3,.15],[.28,.14],[.26,.13],[.24,.12],[.21,.11]]:[[.4,.2],[.38,.19],[.36,.18],[.33,.17],[.3,.16]];
 segs.forEach(([w,hh],i)=>rg.e('body',1,0,.02,.42-i*.2,w,hh,.17,0));rg.e('body',1,0,.03,.6,.27,.13,.18,0);
 for(const sd of [-1,1])rg.e('body',1,sd*.07,.13,.69,.03,.03,.03,2,0,0,6);
 if(o.armor)for(let i=0;i<5;i++){rg.e('body',1,0,.18,.4-i*.2,.26,.05,.11,1);for(const sd of [-1,1])rg.c('body',.05,.18,sd*.25,.13,.4-i*.2,0,0,-sd*1.15,1,5)}
 for(const sd of [-1,1])for(let i=0;i<4;i++){const z=.32-i*.19,n=(sd>0?'r':'l')+i;rg.b('h'+n,'body',sd*.2,0,z).b('k'+n,'h'+n,sd*.42,.2,0);
  rg.s('h'+n,[0,0,0],[sd*.42,.2,0],.045,.035,1);rg.s('k'+n,[0,0,0],[sd*.25,-h-.2+.02,i<2?.08:-.08],.035,.012,1)}
 const cs=o.claw||1;for(const sd of [-1,1]){const n=sd>0?'r':'l';rg.b('ca'+n,'body',sd*.2,0,.62).b('cb'+n,'ca'+n,sd*.3*cs,.04,.28*cs).b('cp'+n,'cb'+n,-sd*.05*cs,0,.3*cs).b('cf'+n,'cp'+n,sd*.07*cs,0,.1*cs);
  rg.s('ca'+n,[0,0,0],[sd*.3*cs,.04,.28*cs],.05,.045,0);rg.s('cb'+n,[0,0,0],[-sd*.05*cs,0,.3*cs],.06*cs,.075*cs,0);
  rg.e('cp'+n,1,-sd*.02*cs,0,.14*cs,.12*cs,.085*cs,.21*cs,0);rg.c('cp'+n,.05*cs,.24*cs,-sd*.04*cs,0,.38*cs,_PI/2,0,0,0);rg.c('cf'+n,.045*cs,.28*cs,0,0,.14*cs,_PI/2,0,0,1)}
 const tn=o.tailN||6,tl=sl?.17:.15;rg.b('t0','body',0,.06,-.5);for(let i=1;i<tn;i++)rg.b('t'+i,'t'+(i-1),0,0,-tl);
 for(let i=0;i<tn;i++){const r=(.1-.045*i/tn)*(sl?.8:1)*(o.armor?1.15:1);rg.e('t'+i,1,0,0,-tl*.5,r,r*.9,tl*.62,0)}
 rg.b('st','t'+(tn-1),0,0,-tl);rg.e('st',1,0,0,-.08,.085,.075,.12,o.glow?2:0);rg.c('st',.03,.2,0,-.07,-.2,-_PI*.75,0,0,1);
 if(o.crown){for(let i=0;i<5;i++)rg.c('body',.04,.26,(i-2)*.07,.18,.64,-.25,0,(i-2)*.25,3,5);for(let i=0;i<5;i++)rg.e('body',1,0,.2,.38-i*.2,.2,.03,.05,3)}
 return rg}
function scorpPoses(tn){const legs=(t,amp,lift)=>{const q={};for(const sd of [-1,1])for(let i=0;i<4;i++){const n=(sd>0?'r':'l')+i;const ph=t*_T2*2+(i%2?_PI:0)+(sd>0?_PI:0);const l=Math.max(0,_C(ph))*lift;q['h'+n]=[0,-sd*_S(ph)*amp,sd*l];q['k'+n]=[0,0,-sd*l*.6]}return q};
 const tail=(c,w=0)=>{const q={};for(let i=0;i<tn;i++)q['t'+i]=[c+(i>tn-3?w:0),0,0];q.st=[.3+w*.5,0,0];return q};
 const claws=(a,open,raise=0)=>{const q={};for(const sd of [-1,1]){const n=sd>0?'r':'l';q['ca'+n]=[-raise,-sd*a,0];q['cb'+n]=[0,sd*a*.6,0];q['cf'+n]=[0,-sd*open,0]}return q};
 return{idle:[2.4,t=>({...legs(0,0,0),...tail(.46+_S(t*_T2)*.03),...claws(.1+_S(t*_T2)*.05,.15+.1*_S(t*_T2*2)),'root@':[0,_S(t*_T2)*.01,0]})],
  walk:[.9,t=>({...legs(t,.32,.28),...tail(.44+_S(t*_T2*2)*.02),...claws(.12,.1),body:[0,_S(t*_T2)*.04,0],'root@':[0,Math.abs(_S(t*_T2*2))*.015,0]})],
  run:[.55,t=>({...legs(t,.42,.35),...tail(.4),...claws(.05,.05),'root@':[0,Math.abs(_S(t*_T2*2))*.025,0]})],
  atk1:[1,t=>{const k=kPulse(t,.2,.44,.75);return{...legs(0,0,0),...tail(.46),...claws(.1-k*.55,t<.44?.7*kPulse(t,.1,.3,.44):0,-k*.25),body:[k*.06,0,0],'root@':[0,0,k*.12]}}],
  atk2:[1.1,t=>{const k=kPulse(t,.15,.45,.78);return{...legs(0,0,0),...tail(.46+k*.22,k*.4),...claws(.2,.2),body:[k*.14,0,0],'root@':[0,0,k*.06]}}],
  atk3:[1.3,t=>{const k=kPulse(t,.2,.45,.82);return{...legs(0,0,0),...tail(.48+k*.28,k*.5),...claws(.35,.45,.2),body:[k*.2,0,0],'root@':[0,k*.05,k*.08]}}],
  roar:[1.4,t=>{const k=kPulse(t,.15,.4,.85);return{...legs(0,0,0),...tail(.46+k*.12),...claws(.45*k,.7*k,.55*k),body:[-k*.18,0,0],'root@':[0,k*.06,0]}}],
  hit:[.45,t=>{const k=kPulse(t,0,.2,1);return{...legs(0,0,0),...tail(.4),...claws(.1,.3),body:[-k*.16,0,0],'root@':[0,0,-k*.08]}}],
  death:[1.6,t=>{const k=kEase(Math.min(1,t*1.4));const q={...tail(.46-k*.35),...claws(.1,.45)};for(const sd of [-1,1])for(let i=0;i<4;i++){const n=(sd>0?'r':'l')+i;q['h'+n]=[0,0,sd*k*.9];q['k'+n]=[0,0,-sd*k*1.3]}q.root=[0,0,k*2.95];q['root@']=[0,-k*.06,0];return q}]}}

// ---------- YILAN / KOBRA ----------
function snakeRig(o){const n=o.n||14,L=o.len||2.6,l=L/n,r0=o.r||.11,rg=new Rig();rg.b('root',null,0,r0*.85,-L*.45);
 for(let i=0;i<n;i++){rg.b('s'+i,i?'s'+(i-1):'root',0,0,i?l:0);const u=i/(n-1);const r=r0*(u<.2?.3+u/.2*.7:u>.82?1-(u-.82)*1.4:1);rg.e('s'+i,1,0,0,l*.5,r,r*.85,l*.74,0,0,0,9);rg.e('s'+i,1,0,-r*.35,l*.5,r*.82,r*.45,l*.7,1,0,0,8)}
 rg.b('hd','s'+(n-1),0,0,l);rg.e('hd',1,0,.01,r0*1.1,r0*1.3,r0*.72,r0*2.1,0,0,0,10);rg.e('hd',1,0,-r0*.3,r0*.9,r0*1.1,r0*.42,r0*1.7,1,0,0,9);
 for(const sd of [-1,1])rg.e('hd',1,sd*r0*.75,r0*.42,r0*1.5,r0*.2,r0*.2,r0*.2,2,0,0,6);rg.c('hd',r0*.08,r0*.9,0,-r0*.2,r0*3.3,_PI/2,0,0,2,4);
 if(o.horns)for(const sd of [-1,1])rg.c('hd',r0*.22,r0*1.2,sd*r0*.62,r0*.85,r0*1.25,-.6,0,-sd*.35,1,5);
 if(o.hood){for(const hb of ['s'+(n-3),'s'+(n-2)]){rg.e(hb,1,0,.015,l*.45,r0*2.3,r0*.32,l*.95,0,0,-.04,12)}rg.e('s'+(n-3),1,0,-.03,l*.7,r0*1.5,r0*.25,l*1.3,o.crown?3:0,0,-.04,10)}
 if(o.crown)for(let i=0;i<5;i++)rg.c('hd',r0*.25,r0*1.6,(i-2)*r0*.42,r0*.9,r0*.6,-.2,0,(i-2)*.28,3,5);
 return rg}
function snakePoses(n,o){const cob=o.hood?1:0;const up0=cob?1:.3;
 const body=(t,A,up)=>{const q={};for(let i=0;i<n;i++){const u=i/(n-1);const ry=_S(t*_T2-i*.62)*A*(1.1-u*.6);let rx=0;if(up){if(i>=n-5&&i<n-2)rx=-up*.45;if(i>=n-2)rx=up*.62}q['s'+i]=[rx,ry,0]}return q};
 return{idle:[2.6,t=>({...body(t,.05,up0+_S(t*_T2)*.06),hd:[_S(t*_T2*2)*.05,_S(t*_T2)*.18,0]})],
  walk:[1.3,t=>({...body(t,.36,cob?.75:.08),hd:[0,-_S(t*_T2-n*.62)*.2,0]})],run:[.8,t=>({...body(t,.44,cob?.6:.05)})],
  atk1:[.9,t=>{const k=kPulse(t,.05,.28,.43),j=kPulse(t,.3,.43,.75);return{...body(0,0,up0+k*.35-j*.5),hd:[j*.45-k*.2,0,0],'root@':[0,0,j*.35]}}],
  atk2:[1,t=>{const j=kPulse(t,.25,.42,.55)+kPulse(t,.55,.68,.9)*.7;return{...body(0,0,up0+.2-j*.35),hd:[j*.4,0,0],'root@':[0,0,j*.25]}}],
  atk3:[1.2,t=>{const k=kPulse(t,.1,.35,.45),j=kPulse(t,.38,.45,.8);return{...body(0,0,up0+.5*k+.2),hd:[-k*.4+j*.6,0,0],'root@':[0,0,-k*.1]}}],
  roar:[1.4,t=>{const k=kPulse(t,.15,.4,.9);return{...body(t*.3,.05,up0+k*.55),hd:[-k*.5,0,0]}}],
  hit:[.45,t=>{const k=kPulse(t,0,.2,1);return{...body(0,.0,up0-k*.3),hd:[-k*.3,0,0],'root@':[0,0,-k*.12]}}],
  death:[1.5,t=>{const k=kEase(Math.min(1,t*1.3));return{...body(t*.25,.25*(1-k),(1-k)*up0),root:[0,0,k*1.5],'root@':[0,-k*.05,0]}}]}}

// ---------- DÖRT AYAKLI (çakal, tilki, kertenkele, deve, tavşan) ----------
function quadRig(o){const T=o.type,lz=T==='lizard',cm=T==='camel';const L=o.L||1,lh=o.legH||.55,bw=o.bw||.2,bh=o.bh||.22,th=o.thick||1,rg=new Rig();
 const hy=lz?bh*1.15:lh+bh*.2;rg.b('root',null,0,hy,0).b('body','root');
 rg.e('body',1,0,0,0,bw,bh,L*.55,0);rg.e('body',1,0,bh*.15,L*.28,bw*1.1,bh*1.08,L*.3,0);if(!lz)rg.e('body',1,0,-bh*.3,0,bw*.8,bh*.55,L*.45,1);
 if(cm)rg.k('body',1,0,bh*.95,-.05,bw*.85,bh*.9,L*.24,0,3);
 if(o.spikes)for(let i=0;i<9;i++)rg.c('body',.035,.14,0,bh*.92,L*.42-i*L*.1,-.3,0,0,1,4);
 const nk=o.neck||.3;rg.b('neck','body',0,bh*.4,L*.5);const hp=cm?[0,nk*1.25,nk*.55]:lz?[0,nk*.15,nk*.9]:[0,nk*.55,nk*.8];rg.b('head','neck',...hp).b('jaw','head',0,-.03,.02);
 rg.s('neck',[0,0,0],hp,bw*(cm?.42:.55),bw*(cm?.3:.45),0,8);
 const hl=o.head||.3;rg.e('head',1,0,.02,hl*.3,hl*.4,hl*(lz?.28:.36),hl*.46,0);rg.e('head',1,0,-.01,hl*.85,hl*(lz?.3:.18),hl*(lz?.15:.17),hl*.45,0);rg.e('head',1,0,0,hl*1.25,.03,.03,.03,2,0,0,6);
 rg.e('jaw',1,0,-.03,hl*.75,hl*(lz?.28:.15),hl*.07,hl*.42,1);
 for(const sd of [-1,1])rg.e('head',1,sd*hl*(lz?.3:.22),hl*.14,hl*.55,.024,.024,.024,2,0,0,6);
 if(o.ears)for(const sd of [-1,1]){rg.c('head',.055*o.ears,.17*o.ears,sd*hl*.22,hl*.42+.06*o.ears,hl*.16,-.15,0,-sd*.28,0,5);if(o.earTip)rg.c('head',.025*o.ears,.06*o.ears,sd*(hl*.22+.032*o.ears),hl*.42+.14*o.ears,hl*.13,-.15,0,-sd*.28,1,5)}
 const tn=o.tailN||3,tl=o.tail||.25;rg.b('t0','body',0,bh*.3,-L*.52);for(let i=1;i<tn;i++)rg.b('t'+i,'t'+(i-1),0,0,-tl);
 for(let i=0;i<tn;i++){const r=o.bushy?.08+i*.015:lz?.1*(1-i/tn)+.02:.035;rg.e('t'+i,1,0,0,-tl*.5,r,r,tl*.66,o.bushy&&i===tn-1&&o.earTip?1:0)}
 for(const [n,x,z] of [['fl',-1,1],['fr',1,1],['bl',-1,-1],['br',1,-1]]){const hz=z*L*.36,hx=x*bw*(lz?.9:.62);
  if(lz){rg.b('u'+n,'body',hx,0,hz).b('d'+n,'u'+n,x*.24,0,0);rg.s('u'+n,[0,0,0],[x*.24,0,0],.06,.05,0);rg.s('d'+n,[0,0,0],[x*.05,-hy+.02,z*.04],.05,.035,0);rg.e('d'+n,1,x*.07,-hy+.02,z*.07,.06,.018,.07,1)}
  else{const u=lh*.55;const kn=[0,-u,z>0?.03:-.05];rg.b('u'+n,'body',hx,-bh*.2,hz).b('d'+n,'u'+n,...kn);rg.s('u'+n,[0,0,0],kn,(cm?.08:.065)*th,.05*th,0);rg.s('d'+n,[0,0,0],[0,-(hy-bh*.2-u)+.03,0],.042*th,.032*th,cm?0:1);rg.e('d'+n,1,0,-(hy-bh*.2-u)+.035,.03,.05*th,.03,.075*th,1)}}
 return rg}
function quadPoses(o){const lz=o.type==='lizard',cm=o.type==='camel',rb=o.type==='rabbit',tn=o.tailN||3;
 const legs=(t,A,B,pace)=>{const q={};for(const [n,ph] of [['fl',0],['br',0],['fr',_PI],['bl',_PI]]){let p=t*_T2+(pace?(n[1]==='l'?0:_PI):ph);if(rb)p=t*_T2+(n[0]==='f'?0:.9);
   if(lz){const sx=n[1]==='l'?-1:1;q['u'+n]=[0,-sx*_S(p)*A*(n[0]==='f'?1:-1)*-1,sx*Math.max(0,_C(p))*B];q['d'+n]=[0,0,0]}
   else{q['u'+n]=[_S(p)*A,0,0];q['d'+n]=[Math.max(0,-_S(p+.6))*B,0,0]}}return q};
 const tail=(t,a,lift=0)=>{const q={};for(let i=0;i<tn;i++)q['t'+i]=[(lz?0:-.25+(cm?.5:0))-lift,_S(t*_T2-i*.8)*a,0];return q};
 const still=legs(0,0,0);
 return{idle:[2.8,t=>({...still,...tail(t,.12),neck:[_S(t*_T2)*.04,0,0],head:[_S(t*_T2*.5+1)*.05,_S(t*_T2)*.2,0],jaw:[.04+.03*_S(t*_T2*3),0,0],'root@':[0,_S(t*_T2)*.006,0]})],
  walk:[cm?1.7:lz?.9:.85,t=>({...legs(t,lz?.5:.42,lz?.32:.6,cm),...tail(t,lz?.35:.2),body:[0,lz?_S(t*_T2)*.2:0,0],neck:[_S(t*_T2*2)*.04,lz?-_S(t*_T2)*.15:0,0],'root@':[0,Math.abs(_S(t*_T2*2))*.02,0]})],
  run:[cm?1:rb?.45:.5,t=>({...legs(t,lz?.65:.78,lz?.38:.95,0),...tail(t,.25,.1),body:[_S(t*_T2)*.07,lz?_S(t*_T2)*.25:0,0],neck:[.12,0,0],'root@':[0,Math.abs(_S(t*_T2))*(rb?.12:.06),0]})],
  atk1:[.85,t=>{const k=kPulse(t,.15,.43,.75);return{...still,...tail(0,0),neck:[k*.35,0,0],head:[k*.2,0,0],jaw:[t<.43?kPulse(t,.15,.33,.43)*.75:0,0,0],'root@':[0,0,k*.28]}}],
  atk2:lz?[1,t=>{const k=kPulse(t,.15,.45,.8);const q={...still,body:[0,k*.9,0],neck:[0,-k*.4,0]};for(let i=0;i<tn;i++)q['t'+i]=[0,k*.6,0];return q}]
   :[1,t=>{const k=kPulse(t,.1,.42,.8),a=Math.min(1,t/.55);return{...still,ufl:[-k*1.1,0,0],ufr:[-k*1.1,0,0],ubl:[k*.5,0,0],ubr:[k*.5,0,0],neck:[k*.25,0,0],jaw:[k*.6,0,0],body:[-k*.25,0,0],'root@':[0,_S(a*_PI)*.45,k*.7]}}],
  atk3:[1.2,t=>{const k=kPulse(t,.1,.3,.45),j=kPulse(t,.38,.45,.8);return{...still,...tail(t,.3),neck:[-k*.6+j*.5,0,0],head:[-k*.3,0,0],jaw:[k*.6+j*.4,0,0],'root@':[0,0,j*(lz?.9:.5)]}}],
  roar:[1.5,t=>{const k=kPulse(t,.15,.4,.88);return{...still,...tail(t,.2,-.2),neck:[-k*.7,0,0],head:[-k*.4,0,0],jaw:[k*.7,0,0],body:[-k*.1,0,0]}}],
  hit:[.45,t=>{const k=kPulse(t,0,.2,1);return{...still,...tail(0,0),neck:[-k*.3,0,0],body:[0,0,k*.15],'root@':[0,0,-k*.12]}}],
  death:[1.4,t=>{const k=kEase(Math.min(1,t*1.4));return{...legs(0,0,0),...tail(0,0),ufl:[-k*.4,0,0],ubl:[k*.4,0,0],neck:[k*.4,0,0],jaw:[k*.3,0,0],root:[0,0,k*1.45],'root@':[0,-k*(o.legH||.5)*.55,0]}}]}}

// ---------- ÖRÜMCEK ve DEV BÖCEK (çok bacaklı) ----------
function bugRig(o){const sp=o.type==='spider',rg=new Rig(),h=sp?.5:.42;rg.b('root',null,0,h,0).b('body','root');
 if(sp){rg.e('body',1,0,.02,.15,.24,.17,.28,0);rg.b('ab','body',0,.1,-.15);rg.e('ab',1,0,.08,-.42,.42,.36,.5,0);rg.e('ab',1,0,.36,-.45,.18,.05,.3,1);
  for(let i=0;i<6;i++)rg.e('body',1,(i%3-1)*.06,.13+(i>2?.04:0),.4,.025,.025,.025,2,0,0,6);
  for(const sd of [-1,1]){rg.b('fg'+(sd>0?'r':'l'),'body',sd*.06,-.04,.4);rg.c('fg'+(sd>0?'r':'l'),.035,.18,0,-.06,.04,_PI*.85,0,0,1)}}
 else{rg.k('body',1,0,.1,-.05,.5,.36,.62,0,2);rg.e('body',1,0,.03,.52,.24,.16,.18,1);rg.c('body',.07,.45,0,.18,.75,-.9,0,0,0,6);
  for(const sd of [-1,1]){const n=sd>0?'r':'l';rg.b('fg'+n,'body',sd*.12,-.02,.64);rg.c('fg'+n,.04,.26,sd*.03,0,.12,_PI/2,0,-sd*.4,1,5)}for(const sd of [-1,1])rg.e('body',1,sd*.15,.09,.62,.03,.03,.03,2,0,0,6)}
 const nl=sp?4:3;for(const sd of [-1,1])for(let i=0;i<nl;i++){const z=sp?.3-i*.12:.32-i*.32,n=(sd>0?'r':'l')+i;const kx=sp?.5:.36,ky=sp?.38:.18;
  rg.b('h'+n,'body',sd*.18,0,z).b('k'+n,'h'+n,sd*kx,ky,sp?(i<2?.12:-.12):0);rg.s('h'+n,[0,0,0],[sd*kx,ky,sp?(i<2?.12:-.12):0],sp?.04:.05,sp?.035:.045,1);
  rg.s('k'+n,[0,0,0],[sd*(sp?.32:.2),-h-ky+.02,sp?(i<2?.18:-.18):0],sp?.033:.04,.012,1)}
 return rg}
function bugPoses(o){const sp=o.type==='spider',nl=sp?4:3;
 const legs=(t,amp,lift,cur=0)=>{const q={};for(const sd of [-1,1])for(let i=0;i<nl;i++){const n=(sd>0?'r':'l')+i;const ph=t*_T2*2+(i%2?_PI:0)+(sd>0?_PI:0);const l=Math.max(0,_C(ph))*lift+cur;q['h'+n]=[0,-sd*_S(ph)*amp,sd*l];q['k'+n]=[0,0,-sd*(l*.6+cur*1.4)]}return q};
 return{idle:[2.6,t=>({...legs(0,0,0),body:[_S(t*_T2)*.02,0,0],fgl:[0,_S(t*_T2*2)*.1,0],fgr:[0,-_S(t*_T2*2)*.1,0],'root@':[0,_S(t*_T2)*.01,0]})],
  walk:[.85,t=>({...legs(t,.3,.3),'root@':[0,Math.abs(_S(t*_T2*2))*.015,0]})],run:[.5,t=>({...legs(t,.4,.38),'root@':[0,Math.abs(_S(t*_T2*2))*.03,0]})],
  atk1:[1,t=>{const k=kPulse(t,.15,.43,.75);const q={...legs(0,0,0),body:[sp?-k*.35:k*.3,0,0],'root@':[0,0,k*.25]};if(sp){q.hl0=[0,0,-k*1.1];q.hr0=[0,0,k*1.1];q.kl0=[0,0,k*.8];q.kr0=[0,0,-k*.8]}return q}],
  atk2:[.9,t=>{const k=kPulse(t,.15,.42,.7);return{...legs(0,0,0),body:[k*.15,0,0],fgl:[0,k*.6,0],fgr:[0,-k*.6,0],'root@':[0,0,k*.3]}}],
  atk3:[1.2,t=>{const k=kPulse(t,.15,.45,.85);return{...legs(0,0,0),body:[-k*.3,0,0],ab:[k*.6,0,0],'root@':[0,k*.1,0]}}],
  roar:[1.3,t=>{const k=kPulse(t,.15,.4,.85);return{...legs(0,0,0,-k*.3),body:[-k*.35,0,0],'root@':[0,k*.1,0]}}],
  hit:[.45,t=>{const k=kPulse(t,0,.2,1);return{...legs(0,0,0),body:[-k*.15,0,0],'root@':[0,0,-k*.1]}}],
  death:[1.5,t=>{const k=kEase(Math.min(1,t*1.4));return{...legs(0,0,0,k*.9),root:[0,0,sp?0:k*2.9],'root@':[0,-k*(sp?.32:.05),0]}}]}}

// ---------- İKİ AYAKLI: kum golemi ve antik iskelet ----------
function bipedRig(o){const gol=o.type==='golem',rg=new Rig();const s=gol?1:.85,hh=(gol?1.05:.95)*s;
 rg.b('root',null,0,hh,0).b('sp','root',0,.2*s,0).b('ch','sp',0,.45*s,0).b('nk','ch',0,.4*s,.02).b('hd','nk',0,.12*s,0);
 for(const sd of [-1,1]){const n=sd>0?'r':'l';rg.b('ua'+n,'ch',sd*(gol?.62:.24)*s,.25*s,0).b('fa'+n,'ua'+n,0,-.5*s,0).b('hn'+n,'fa'+n,0,-.48*s,0);rg.b('lg'+n,'root',sd*(gol?.3:.12)*s,-.04,0).b('kn'+n,'lg'+n,0,-.5*s,0)}
 if(gol){const M=o.cr?2:0;rg.k('ch',.62,0,.1,0,1.15,.85,.8,0,1).k('ch',.35,0,.35,.18,.9,.6,.5,0,7).k('sp',.42,0,.05,0,1,.7,.85,0,2).k('hd',.24,0,.12,.03,1,.9,1,0,4).k('root',.36,0,-.05,0,1.1,.6,.8,0,5);
  for(const sd of [-1,1]){const n=sd>0?'r':'l';rg.k('ua'+n,.34,sd*.08,.05,0,1,1,1,0,3+sd);rg.k('ua'+n,.24,0,-.28,0,.9,1.2,.9,0,8+sd);rg.k('fa'+n,.25,0,-.22,0,.9,1.3,.9,0,9+sd);rg.k('hn'+n,.33,0,-.12,0,1,1,1,0,11+sd);
   rg.k('lg'+n,.28,0,-.25,0,1,1.25,1,0,13+sd);rg.k('kn'+n,.26,0,-.25,0,1,1.3,1,0,15+sd);rg.k('kn'+n,.26,0,-.5,.08,1.1,.45,1.3,0,17+sd)}
  for(let i=0;i<10;i++)rg.e(['ch','sp','uar','ual','lgr','lgl'][i%6],1,(i%3-1)*.15,(i%2?.1:-.15),.25+(i%2)*.1,.06,.12,.04,M===2?2:1,i);
  rg.e('hd',1,-.08,.14,.22,.035,.03,.02,2,0,0,6);rg.e('hd',1,.08,.14,.22,.035,.03,.02,2,0,0,6)}
 else{rg.e('hd',1,0,.12,.02,.12,.14,.14,0);rg.e('hd',1,0,.03,.08,.08,.05,.07,0);for(const sd of [-1,1])rg.e('hd',1,sd*.045,.12,.12,.028,.028,.02,2,0,0,6);
  rg.s('sp',[0,-.2,0],[0,.45,0],.035,.03,0);rg.s('nk',[0,0,0],[0,.12,0],.025,.025,0);for(let i=0;i<5;i++){const tg=new THREE.TorusGeometry(.13-i*.008,.014,5,14,_PI*1.5);tg.rotateX(_PI/2);tg.rotateY(_PI*.75);tg.scale(1,1,.8);tg.translate(0,.32-i*.07,0);rg.g('ch',tg,0)}
  rg.e('root',1,0,-.02,0,.16,.07,.1,0);for(const sd of [-1,1]){const n=sd>0?'r':'l';rg.e('ch',1,sd*.2,.25,0,.06,.05,.06,0);rg.s('ua'+n,[0,0,0],[0,-.48,0],.028,.022,0);rg.s('fa'+n,[0,0,0],[0,-.44,0],.022,.018,0);rg.e('hn'+n,1,0,-.06,0,.04,.06,.025,0);
   rg.s('lg'+n,[0,0,0],[0,-.48,0],.035,.026,0);rg.s('kn'+n,[0,0,0],[0,-.43,0],.028,.02,0);rg.e('kn'+n,1,0,-.44,.05,.04,.02,.09,0)}
  const kh=new THREE.Shape();kh.moveTo(0,0);kh.lineTo(.03,0);kh.lineTo(.03,.35);kh.quadraticCurveTo(.2,.5,.12,.72);kh.quadraticCurveTo(.02,.55,-.02,.4);kh.lineTo(0,0);const kg=new THREE.ExtrudeGeometry(kh,{depth:.01,bevelEnabled:false});kg.rotateX(_PI/2);kg.rotateZ(_PI);kg.translate(0,-.1,0);rg.g('hnr',kg,3);
  rg.g('hnr',segG([0,.02,0],[0,-.14,0],.018,.018),1);const sh=new THREE.CylinderGeometry(.2,.2,.03,14);sh.rotateZ(_PI/2);sh.translate(-.05,-.05,0);rg.g('hnl',sh,1);rg.e('hnl',1,-.07,-.05,0,.03,.05,.05,3)}
 return rg}
function bipedPoses(o){const gol=o.type==='golem',s=gol?1:.85;
 const legs=(t,A)=>{const q={};for(const sd of [-1,1]){const n=sd>0?'r':'l';const p=t*_T2+(sd>0?_PI:0);q['lg'+n]=[_S(p)*A,0,0];q['kn'+n]=[Math.max(0,_S(p+1.2))*A*1.3,0,0];q['ua'+n]=[-_S(p)*A*.7,0,sd*.12];q['fa'+n]=[-.25,0,0]}return q};
 const guard={uar:[-.4,0,.15],far:[-.6,0,0],ual:[-.3,0,-.15],fal:[-.5,0,0]};
 return{idle:[gol?3:2.4,t=>({...legs(0,0),...guard,ch:[_S(t*_T2)*.03,0,0],hd:[0,_S(t*_T2)*.2,0],'root@':[0,_S(t*_T2*2)*.01,0]})],
  walk:[gol?1.5:1,t=>({...legs(t,gol?.38:.45),sp:[0,_S(t*_T2)*.12,0],ch:[gol?.15:.05,0,0],'root@':[0,-Math.abs(_C(t*_T2))*.04*s,0]})],
  run:[gol?1.1:.65,t=>({...legs(t,gol?.5:.65),sp:[.12,_S(t*_T2)*.15,0],'root@':[0,-Math.abs(_C(t*_T2))*.06*s,0]})],
  atk1:[gol?1.25:.95,t=>{const k=kPulse(t,.15,.44,.8);return{...legs(0,0),...guard,uar:[-.4-k*1.3,0,.15],far:[-.6+k*.5,0,0],sp:[0,-k*.5,0],ch:[k*.1,0,0],'root@':[0,0,k*.12]}}],
  atk2:[gol?1.25:.95,t=>{const k=kPulse(t,.15,.44,.8);return{...legs(0,0),...guard,ual:[-.3-k*1.3,0,-.15],fal:[-.5+k*.5,0,0],sp:[0,k*.5,0],ch:[k*.1,0,0],'root@':[0,0,k*.12]}}],
  atk3:[gol?1.5:1.2,t=>{const a=kPulse(t,.05,.3,.38),k=kPulse(t,.34,.45,.85);const r=-.3-a*2.4+k*1.6;return{...legs(0,0),uar:[r,0,.2],ual:[r,0,-.2],far:[-.3,0,0],fal:[-.3,0,0],sp:[-a*.25+k*.5,0,0],lgr:[-k*.3,0,0],lgl:[-k*.3,0,0],knr:[k*.5,0,0],knl:[k*.5,0,0],'root@':[0,-k*.18*s,k*.15]}}],
  roar:[1.6,t=>{const k=kPulse(t,.15,.4,.9);return{...legs(0,0),uar:[-k*2.2,0,.5*k],ual:[-k*2.2,0,-.5*k],ch:[-k*.25,0,0],hd:[-k*.4,0,0]}}],
  hit:[.45,t=>{const k=kPulse(t,0,.2,1);return{...legs(0,0),...guard,ch:[-k*.3,0,0],'root@':[0,0,-k*.12]}}],
  death:[1.8,t=>{const k=kEase(Math.min(1,t*1.3));const q={...legs(0,0),root:[k*1.35,0,0],'root@':[0,-k*.8*s,-k*.4],hd:[k*.5,0,0]};if(gol){for(const [b,v] of [['hd',[.3,-.2,.5]],['uar',[.5,-.3,0]],['ual',[-.5,-.3,0]],['fal',[-.2,-.2,.3]],['far',[.2,-.2,.3]],['ch',[0,-.1,.2]]])q[b+'@']=[v[0]*k,v[1]*k,v[2]*k]}return q}]}}

// ---------- KUŞ (akbaba, vaha kuşu) ----------
function birdRig(o){const rg=new Rig(),sc=o.s||1;rg.b('root',null,0,0,0).b('body','root').b('hd','body',0,.08,.22).b('wl','body',-.08,.05,0).b('wr','body',.08,.05,0).b('wl2','wl',-.4*sc,0,0).b('wr2','wr',.4*sc,0,0);
 rg.e('body',1,0,0,0,.1,.09,.22,0);rg.e('body',1,0,0,-.22,.06,.015,.14,1);rg.e('hd',1,0,.02,.03,.055,.055,.07,o.bald?2:0);rg.c('hd',.02,.08,0,0,.11,_PI/2,0,0,1,5);
 for(const sd of [-1,1]){const n=sd>0?'r':'l';rg.e('w'+n,1,sd*.2*sc,0,-.02,.22*sc,.012,.1,0);rg.e('w'+n+'2',1,sd*.2*sc,0,-.05,.22*sc,.01,.085,1)}
 return rg}
function birdPoses(){return{idle:[1,t=>({wl:[0,0,-.8+_S(t*_T2)*.05],wr:[0,0,.8-_S(t*_T2)*.05],wl2:[0,0,-1.5],wr2:[0,0,1.5],hd:[0,_S(t*_T2)*.4,0]})],
  walk:[.5,t=>{const f=_S(t*_T2);return{wl:[0,0,f*.7],wr:[0,0,-f*.7],wl2:[0,0,f*.4],wr2:[0,0,-f*.4],'root@':[0,-f*.04,0]}}],
  run:[3,t=>{const f=_S(t*_T2)*.08;return{wl:[0,0,f],wr:[0,0,-f],body:[0,0,_S(t*_T2)*.15]}}]}}

// ---------- tür şablonları ----------
const KTPL={};
function kTpl(key){if(KTPL[key])return KTPL[key];const d=DMON[key]||DBOSS[key]||DCRIT[key];const o=d.o||{};let rg,poses;
 if(d.kind==='scorp'){rg=scorpRig(o);poses=scorpPoses(o.tailN||6)}else if(d.kind==='snake'){rg=snakeRig(o);poses=snakePoses(o.n||14,o)}
 else if(d.kind==='quad'){rg=quadRig(o);poses=quadPoses(o)}else if(d.kind==='bug'){rg=bugRig(o);poses=bugPoses(o)}else if(d.kind==='biped'){rg=bipedRig(o);poses=bipedPoses(o)}else if(d.kind==='bird'){rg=birdRig(o);poses=birdPoses()}
 return KTPL[key]=rigTemplate(rg,d.mats(),bakeAll(rg,poses))}
const cloneKM=m=>{const n=m.clone();n.userData.baseEm=n.emissive?n.emissive.clone():new THREE.Color(0);return reg(n)};
function kMake(key,shared){const t=kTpl(key);return makeChar(t,t.h,shared?(m=>reg(m)):cloneKM)}
// insansı modeller (Mixamo karakterleri + özgün takılar)
const KHUM={};
function attachTo(ch,re,obj,off=[0,0,0],rot=[0,0,0],sc=1){ch.obj.updateMatrixWorld(true);let b=null;ch.obj.traverse(o=>{if(!b&&o.isBone&&re.test(o.name))b=o});if(!b)return null;const ws=new THREE.Vector3();b.getWorldScale(ws);const k=1/ws.x;
 obj.scale.setScalar(sc*k);obj.position.set(off[0]*k,off[1]*k,off[2]*k);obj.rotation.set(rot[0],rot[1],rot[2]);b.add(obj);obj.traverse(m=>{if(m.isMesh){m.castShadow=true;m.material=cloneKM(m.material);ch.mats.push(m.material)}});return obj}
const kGrp=(...ms)=>{const g=new THREE.Group();for(const m of ms)g.add(m);return g};
const kMesh=(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return m};
function jackalHead(gold){const D=gold?KMATS.gold():KMATS.dark(0x15110e),F=KMATS.fur(0x2a2420);const g=new THREE.Group();
 const sk=new THREE.SphereGeometry(.12,12,10);sk.scale(1,1,1.15);g.add(kMesh(sk,F,0,.02,.02));const sn=new THREE.ConeGeometry(.055,.24,10);sn.rotateX(_PI/2);g.add(kMesh(sn,F,0,-.01,.17));
 for(const sd of [-1,1]){g.add(kMesh(new THREE.ConeGeometry(.04,.2,6),F,sd*.06,.16,-.01,-.1,0,-sd*.12));g.add(kMesh(new THREE.SphereGeometry(.015,6,5),KMATS.glow(0x40e8d8),sd*.05,.04,.1))}
 g.add(kMesh(new THREE.TorusGeometry(.13,.025,6,18),D,0,-.12,0,_PI/2));return g}
function nemes(){const g=new THREE.Group();const st=kcv(64,128,(x,w,h)=>{for(let i=0;i<h;i+=12){x.fillStyle=i%24?'#d8a840':'#1a3a8a';x.fillRect(0,i,w,12)}});const M=kMat({map:st,roughness:.45,metalness:.5});
 const hd=new THREE.SphereGeometry(.15,14,10,0,_T2,0,_PI*.6);g.add(kMesh(hd,M,0,.02,-.01));for(const sd of [-1,1]){const fl=new THREE.BoxGeometry(.07,.28,.04);g.add(kMesh(fl,M,sd*.13,-.1,.03,0,0,sd*.12))}
 g.add(kMesh(new THREE.ConeGeometry(.02,.08,6),KMATS.gold(),0,.17,.12,.4));return g}
function scimitar(){const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(.04,0);sh.quadraticCurveTo(.1,.4,.02,.8);sh.quadraticCurveTo(-.02,.45,0,0);const g=new THREE.ExtrudeGeometry(sh,{depth:.008,bevelEnabled:false});g.translate(-.02,.08,0);
 return kGrp(kMesh(g,kMat({color:0xc8c8c0,metalness:.9,roughness:.3})),kMesh(new THREE.CylinderGeometry(.018,.018,.16,6),KMATS.wood(),0,0,0),kMesh(new THREE.BoxGeometry(.12,.02,.03),KMATS.gold(),0,.08,0))}
function spearM(gold){return kGrp(kMesh(new THREE.CylinderGeometry(.022,.022,2.2,6),gold?KMATS.gold():KMATS.wood(),0,.4,0),kMesh(new THREE.ConeGeometry(.05,.32,4),kMat({color:0xd8c890,metalness:.9,roughness:.25}),0,1.65,0),kMesh(new THREE.TorusGeometry(.06,.015,5,10),KMATS.gold(),0,1.47,0,_PI/2))}
function hornPair(col){const M=kMat({color:col,roughness:.6});const g=new THREE.Group();for(const sd of [-1,1]){const h=new THREE.ConeGeometry(.035,.22,7);h.translate(0,.11,0);h.rotateZ(-sd*.6);g.add(kMesh(h,M,sd*.07,.1,.02))}return g}
function kPose(ch,base,name='idle',t=.4){const cl=(base.animations||[]).find(a=>a.name===name)||(base.animations||[])[0];if(!cl)return;const a=ch.mixer.clipAction(cl);a.play();ch.mixer.update(Math.min(t,cl.duration*.5))}
function humMake(d,boss){const base=KHUM[d.model];if(!base)return null;const ch=makeChar(base,d.h||2,d.matFn);if(d.dress)d.dress(ch,boss);return ch}

// ---------- canavar tanımları ----------
const kStat=(lvl,m)=>({hp:Math.round((180+lvl*lvl*2.6)*m[0]),atk:Math.round((8+lvl*3)*m[1]),def:Math.round(lvl*.95*m[2]),exp:Math.round(lvl*lvl*.62*m[3]),gold:Math.round(lvl*2.2*m[3])});
const KC=(lx,lz)=>[KH.x+lx,KH.z+lz];
const DMON={
 cakal:{n:'Çöl Çakalı',lvl:15,kind:'quad',o:{type:'dog',L:1.1,legH:.5,bw:.23,bh:.27,ears:1.25,tail:.22,head:.36,neck:.26,thick:1.25},mats:()=>[KMATS.fur(0xb08a58),KMATS.dark(0x3a2a1a),KMATS.dark(0x0a0806)],m:[1,1,1,1],spd:7,size:1,z:[0,420,150],cnt:9,v:'wolf',mat:'kum_kristali',sk:'Parçalayan Diş'},
 kumtilki:{n:'Kum Tilkisi',lvl:15,kind:'quad',o:{type:'dog',L:.8,legH:.42,bw:.16,bh:.17,ears:1.9,earTip:1,bushy:1,tail:.24,tailN:3,head:.24},mats:()=>[KMATS.fur(0xe8c88e),KMATS.dark(0x3a2614),KMATS.dark(0x0a0806)],m:[.85,.95,.8,.95],spd:7.5,size:1,z:[-160,370,110],cnt:8,v:'wolf',mat:'kum_kristali',sk:'Kum Sıçrayışı'},
 zakrep:{n:'Zehirli Akrep',lvl:15,kind:'scorp',o:{slender:1,tailN:7,glow:1,claw:.8},mats:()=>[KMATS.chitin(0xd8b25a,.38),KMATS.dark(0x5a4220),KMATS.glow(0x6aff40)],m:[.9,1.05,1.1,1],spd:6,size:1,z:[160,420,110],cnt:9,v:'bug',mat:'akrep_zehri',sk:'Zehirli İğne',poison:1,proj:0x7aff50},
 haydut:{n:'Çöl Haydudu',lvl:17,kind:'hum',model:'asn',h:1.8,m:[1,1.1,1,1.1],spd:6,size:1,z:[230,330,70],cnt:8,v:'brute',mat:'kum_kristali',sk:'Pala Darbesi',
  matFn:m=>{const n=m.clone();n.color=new THREE.Color(0x8a6a4a);n.metalness=.05;n.roughness=.8;n.userData.baseEm=new THREE.Color(0);return reg(n)},
  dress:ch=>{const T=kMat({color:0x7a2418,roughness:.9});attachTo(ch,/Head$/,kGrp(kMesh(new THREE.TorusGeometry(.11,.05,8,16),T,0,.1,0,_PI/2),kMesh(new THREE.SphereGeometry(.11,10,8,0,_T2,0,_PI/2),T,0,.11,0)),[0,0,0]);attachTo(ch,/RightHand$/,scimitar(),[0,.05,0],[0,0,0])}},
 kertenkele:{n:'Dev Kertenkele',lvl:18,kind:'quad',o:{type:'lizard',L:1.4,bw:.26,bh:.17,neck:.25,head:.34,tail:.32,tailN:5,spikes:1},mats:()=>[KMATS.scale(0x8a8a5a),KMATS.dark(0x4a3a22),KMATS.glow(0xffc030)],m:[1.15,1,1.25,1.05],spd:6.5,size:1.15,z:[-280,470,100],cnt:8,v:'lizard',mat:'kertenkele_derisi',sk:'Kuyruk Savuruşu'},
 kumyilan:{n:'Kum Yılanı',lvl:18,kind:'snake',o:{len:3,r:.12},mats:()=>[KMATS.scale(0xd8b880),KMATS.dark(0xf0dcb0),KMATS.dark(0x100808)],m:[.95,1.1,.9,1],spd:6,size:1,z:[-90,560,110],cnt:8,v:'snake',mat:'yilan_derisi',sk:'Kum Dalışı',poison:1},
 zirhliakrep:{n:'Zırhlı Akrep',lvl:20,kind:'scorp',o:{armor:1,claw:1.35,tailN:6},mats:()=>[KMATS.chitin(0x4a3428,.35),KMATS.dark(0x241a14),KMATS.glow(0xff7030)],m:[1.3,1,1.5,1.15],spd:5,size:1.4,z:[470,90,120],cnt:9,v:'bug',mat:'akrep_kuyrugu',sk:'Kıskaç Ezmesi'},
 colorumcek:{n:'Çöl Örümceği',lvl:20,kind:'bug',o:{type:'spider'},mats:()=>[KMATS.fur(0x8a6a44),KMATS.dark(0x2a1e14),KMATS.glow(0xff3020)],m:[1,1.15,.9,1.05],spd:7,size:1.3,z:[420,250,90],cnt:8,v:'bug',mat:'akrep_zehri',sk:'Ağ Tükürüğü',proj:0xe8e8d8},
 engerek:{n:'Boynuzlu Engerek',lvl:22,kind:'snake',o:{len:2.6,r:.11,horns:1},mats:()=>[KMATS.scale(0x9a7a50),KMATS.dark(0xc8a878),KMATS.glow(0xffd030)],m:[1,1.15,1,1.05],spd:6.5,size:1.1,z:[-470,120,100],cnt:9,v:'snake',mat:'yilan_disi',sk:'Zehir Püskürtme',poison:1,proj:0xa0ff40},
 yagmaci:{n:'Kum Yağmacısı',lvl:22,kind:'hum',model:'wrok',h:2.4,m:[1.25,1.1,1.2,1.15],spd:5.5,size:1.1,z:[-430,-160,90],cnt:8,v:'brute',mat:'kum_kristali',sk:'Kum Çekici',
  matFn:m=>{const n=m.clone();n.color=new THREE.Color(0xd8b888);n.roughness=.85;n.metalness=0;n.userData.baseEm=new THREE.Color(0);return reg(n)},
  dress:ch=>{attachTo(ch,/Head$/,hornPair(0xe8dcc0),[0,.02,0]);attachTo(ch,/RightHand$/,kGrp(kMesh(new THREE.CylinderGeometry(.04,.06,1,6),KMATS.wood(),0,.3,0),kMesh(lumpG(.16,4),KMATS.rock(0xc8a070),0,.82,0)),[0,.05,0])}},
 devbocek:{n:'Dev Böcek',lvl:23,kind:'bug',o:{type:'beetle'},mats:()=>[KMATS.chitin(0x2a4a3a,.28),KMATS.dark(0x141a14),KMATS.glow(0xd0ff60)],m:[1.2,1,1.35,1.05],spd:5.5,size:1.4,z:[-240,-440,100],cnt:8,v:'bug',mat:'kadim_tas',sk:'Boynuz Toslaması'},
 iskelet:{n:'Antik İskelet',lvl:24,kind:'biped',o:{type:'skel'},mats:()=>[KMATS.bone(),KMATS.wood(),KMATS.glow(0x40e0d0),KMATS.bronze()],m:[1,1.15,1.05,1.05],spd:5.5,size:1.05,z:[-360,-360,90],cnt:9,v:'undead',mat:'antik_kemik',sk:'Kopeş Kesiği'},
 mumya:{n:'Lanetli Mumya',lvl:25,kind:'hum',model:'zomb',h:2,m:[1.2,1.05,1,1.1],spd:4.5,size:1.05,z:[-290,-290,80],cnt:9,v:'mummy',mat:'mumya_kumasi',sk:'Lanet Dokunuşu',curse:1,
  matFn:m=>{const n=m.clone();n.map=ktex('bandage');n.color=new THREE.Color(0xffffff);n.roughness=.95;n.metalness=0;n.normalMap=null;n.userData.baseEm=new THREE.Color(0);return reg(n)},
  dress:ch=>{const g=KMATS.glow(0x40ffd0);attachTo(ch,/Head$/,kGrp(kMesh(new THREE.SphereGeometry(.018,6,5),g,-.035,.08,.1),kMesh(new THREE.SphereGeometry(.018,6,5),g,.035,.08,.1)),[0,0,0])}},
 kobra:{n:'Kraliyet Kobrası',lvl:25,kind:'snake',o:{len:3.4,r:.15,hood:1,n:15},mats:()=>[KMATS.scale(0x2a2a24),KMATS.dark(0xc8a050),KMATS.glow(0xff4020)],m:[1.1,1.2,1,1.1],spd:6,size:1.15,z:[-470,-20,90],cnt:8,v:'snake',mat:'yilan_disi',sk:'Kraliyet Zehri',poison:1,proj:0x80ff30},
 golem:{n:'Kum Golemi',lvl:27,kind:'biped',o:{type:'golem'},mats:()=>[KMATS.rock(0xd8b080),KMATS.rock(0xa88058),KMATS.glow(0xffa040)],m:[1.6,1.05,1.5,1.25],spd:4,size:1.5,z:[-400,420,130],cnt:8,v:'stone',mat:'kadim_tas',sk:'Yer Darbesi'},
 anubis:{n:'Anubis Muhafızı',lvl:28,kind:'hum',model:'war',h:2.3,m:[1.3,1.15,1.3,1.2],spd:5.5,size:1.15,z:[170,-330,80],cnt:8,v:'brute',mat:'altin_muhur',sk:'Ruh Mızrağı',
  matFn:m=>{const n=m.clone();n.color=new THREE.Color(0x3a3030);n.metalness=.6;n.roughness=.4;n.userData.baseEm=new THREE.Color(0);return reg(n)},
  dress:(ch,b)=>{attachTo(ch,/Head$/,jackalHead(b),[0,.06,.02],[0,0,0],1.15);attachTo(ch,/RightHand$/,spearM(b),[0,.05,0],[0,0,0])}},
 tmuhafiz:{n:'Antik Tapınak Muhafızı',lvl:29,kind:'hum',model:'war',h:2.6,m:[1.5,1.15,1.6,1.25],spd:4.5,size:1.25,z:[240,-160,70],cnt:7,v:'stone',mat:'kadim_tas',sk:'Taş Kılıç',
  matFn:m=>{const n=new THREE.MeshStandardMaterial({map:tex('cliff_side','diff',1,true),normalMap:tex('cliff_side','nor',1),color:0xe8cc98,roughness:.95});n.userData.baseEm=new THREE.Color(0);return reg(n)},
  dress:ch=>{attachTo(ch,/Head$/,nemes(),[0,.08,0]);attachTo(ch,/RightHand$/,kGrp(kMesh(new THREE.BoxGeometry(.08,1.1,.02),KMATS.rock(0xd8b888),0,.6,0),kMesh(new THREE.BoxGeometry(.3,.05,.06),KMATS.gold(),0,.06,0)),[0,.05,0])}},
 iblis:{n:'Çöl İblisi',lvl:30,kind:'hum',model:'mut',h:2.7,m:[1.4,1.3,1.2,1.35],spd:6,size:1.3,z:[420,-260,80],cnt:7,v:'boss',mat:'altin_muhur',sk:'Alev Pençesi',
  matFn:m=>{const n=m.clone();n.color=new THREE.Color(0x5a2a1a);n.emissive=new THREE.Color(0xff5010);n.emissiveMap=ktex('lava');n.emissiveIntensity=1.2;n.roughness=.7;n.userData.baseEm=n.emissive.clone();return reg(n)},
  dress:ch=>attachTo(ch,/Head$/,hornPair(0x1a1010),[0,.06,0],[0,0,0],1.4)}};
const DBOSS={
 skarath:{n:'Skarath — Akrep Kralı',lvl:20,kind:'scorp',o:{armor:1,claw:1.6,tailN:7,crown:1,glow:1},mats:()=>[KMATS.chitin(0x6a3a22,.3),KMATS.dark(0x1e140e),KMATS.glow(0x9aff40),KMATS.gold()],size:3.2,at:[480,150],hp:16000,atk:85,def:20,spd:5.5,exp:5600,gold:3200,summon:'zakrep',sumCount:5,sp:'tail',v:'bug'},
 nefara:{n:'Nefara — Kobra Kraliçesi',lvl:25,kind:'snake',o:{len:4,r:.17,hood:1,crown:1,n:16},mats:()=>[KMATS.scale(0x1a2a24),KMATS.dark(0xd8a840),KMATS.glow(0x60ff40),KMATS.gold()],size:2.8,at:[-470,-90],hp:24000,atk:105,def:24,spd:6,exp:9000,gold:5200,summon:'engerek',sumCount:4,sp:'cloud',v:'snake'},
 ghorak:{n:'Ghorak — Kum Devi',lvl:27,kind:'biped',o:{type:'golem',cr:1},mats:()=>[KMATS.rock(0xc89a68),KMATS.rock(0x8a6a48),KMATS.glow(0xff6a10)],size:3.4,at:[-420,440],hp:30000,atk:125,def:30,spd:4.5,exp:12500,gold:7000,summon:'golem',sumCount:2,sp:'rock',v:'stone'},
 anubhar:{n:'Anubhar — Mezar Muhafızı',lvl:30,kind:'hum',model:'war',h:2.2,size:2.2,at:[120,-370],hp:38000,atk:145,def:34,spd:5.5,exp:17000,gold:9500,summon:'anubis',sumCount:3,sp:'spirit',v:'boss',
  matFn:DMON.anubis.matFn,dress:(ch)=>{attachTo(ch,/Head$/,jackalHead(true),[0,.06,.02],[0,0,0],1.2);attachTo(ch,/RightHand$/,spearM(true),[0,.05,0],[0,0,0],1.3);attachTo(ch,/Spine2$/,kMesh(new THREE.TorusGeometry(.22,.04,6,20),KMATS.gold()),[0,.15,0],[_PI/2,0,0])}},
 amonkar:{n:'Amonkar — Lanetli Firavun',lvl:30,kind:'hum',model:'war',h:2.2,size:2.5,at:null,hp:52000,atk:160,def:38,spd:5,exp:26000,gold:15000,summon:'mumya',sumCount:4,sp:'pharaoh',v:'boss',
  matFn:m=>{const n=m.clone();n.color=new THREE.Color(0xe0b050);n.metalness=.88;n.roughness=.32;n.emissive=new THREE.Color(0x100800);n.userData.baseEm=n.emissive.clone();return reg(n)},
  dress:ch=>{attachTo(ch,/Head$/,nemes(),[0,.08,0],[0,0,0],1.15);attachTo(ch,/RightHand$/,kGrp(kMesh(new THREE.BoxGeometry(.09,1.2,.025),KMATS.gold(),0,.65,0),kMesh(new THREE.TorusGeometry(.12,.03,6,14,_PI),KMATS.gold(),.05,1.25,0)),[0,.05,0]);
   attachTo(ch,/Spine2$/,kMesh(new THREE.TorusGeometry(.24,.05,6,20),kMat({color:0x2a5ac0,metalness:.6,roughness:.3})),[0,.15,0],[_PI/2,0,0])}}};
// insansı yaratık modellerini (sınıf modelleri dahil) yükle
{const _ln=loadNpcModels;loadNpcModels=async function(){await _ln();KHUM.wrok=WROK;KHUM.zomb=ZOMB||MUT;KHUM.mut=MUT;try{KHUM.war=await clsModel('war');KHUM.asn=await clsModel('asn')}catch(e){console.warn('desert hum',e);KHUM.war=WAR;KHUM.asn=WAR}}}
{const _cf=charFor;charFor=function(kind,c,type){const d=kind==='boss'?DBOSS[type]:DMON[type];if(!d)return _cf(kind,c,type);
  let ch=null;try{ch=d.kind==='hum'?humMake(d,kind==='boss'):kMake(type)}catch(e){console.warn('desert char',type,e)}if(!ch)return _cf(kind,c,type);ch.obj.scale.setScalar(c.size||1);ch.kd=d;return ch}}
// yapılandırmaya ekle (mevcut kayıtlı ayarlar korunur)
for(const [k,d] of Object.entries(DMON)){const st=kStat(d.lvl,d.m);const [lx,lz,r]=d.z;const [zx,zz]=KC(lx,lz);
 const def={name:d.n,model:'proc',lvl:d.lvl,...st,spd:d.spd,size:d.size,aggro:13,count:d.cnt,zx,zz,zr:r,skill:d.sk,sMult:2.1,sCd:7,color:'#b08a58',shape:'q'};
 DEF.monsters[k]=def;CFG.monsters[k]=Object.assign({},def,CFG.monsters[k]&&CFG.monsters[k].lvl===d.lvl?CFG.monsters[k]:{});}
for(const [k,d] of Object.entries(DBOSS)){const at=d.at?KC(d.at[0],d.at[1]):[KT.x,KT.z+KT.bossZ];
 const def={name:d.n,model:'proc',lvl:d.lvl,hp:d.hp,atk:d.atk,def:d.def,spd:d.spd,exp:d.exp,gold:d.gold,size:d.size,x:at[0],z:at[1],respawn:k==='amonkar'?600:180,slamDmg:Math.round(d.atk*1.8),slamR:7+d.size,slamCd:9,chargeDmg:Math.round(d.atk*1.4),chargeCd:12,summon:d.summon,sumCount:d.sumCount,enrage:25,color:'#c08040'};
 DEF.bosses[k]=def;CFG.bosses[k]=Object.assign({},def,CFG.bosses[k]&&CFG.bosses[k].lvl===d.lvl?CFG.bosses[k]:{});}
// sürü halinde doğma: her tür bölgesinde birkaç sürü merkezi etrafında kümelenir
const KPACK={};{const _zp=zonePoint;zonePoint=function(c){const k=Object.keys(DMON).find(t=>CFG.monsters[t]===c);if(!k)return _zp(c);
  if(!KPACK[k]){KPACK[k]=[];const n=Math.max(2,Math.round(c.count/3));for(let i=0;i<n*4&&KPACK[k].length<n;i++){const a=Math.random()*_T2,r=Math.sqrt(Math.random())*c.zr*.85,x=c.zx+_C(a)*r,z=c.zz+_S(a)*r;if(walkable(x,z))KPACK[k].push([x,z])}if(!KPACK[k].length)KPACK[k].push([c.zx,c.zz])}
  const pc=KPACK[k][Math.floor(Math.random()*KPACK[k].length)];for(let t=0;t<30;t++){const a=Math.random()*_T2,r=2+Math.random()*7,x=pc[0]+_C(a)*r,z=pc[1]+_S(a)*r;if(walkable(x,z))return[x,z]}return pc}}
// sürü uyarısı: biri saldırıya geçince yakındaki aynı türler de katılır
{const _um=updMob;updMob=function(e,dt){const was=e.state;_um(e,dt);if(was!=='chase'&&e.state==='chase'&&DMON[e.type]){for(const o of ents)if(o!==e&&!o.dead&&o.type===e.type&&o.state==='idle'&&Math.hypot(o.x-e.x,o.z-e.z)<14)o.state='chase'}}}

// ---------- saldırı efektleri: zehir mermisi, zehir/lanet etkisi ----------
const KPROJ=[];const kProjGeo=new THREE.SphereGeometry(.16,10,8);
function kProj(fx,fy,fz,tx,ty,tz,col,dur,arc=1.2){const m=new THREE.Mesh(kProjGeo,fxMat(col,.95));m.position.set(fx,fy,fz);scene.add(m);KPROJ.push({m,a:new THREE.Vector3(fx,fy,fz),b:new THREE.Vector3(tx,ty,tz),t:0,d:dur,arc,col})}
function kDot(e,dmg,n,col,label){for(let i=1;i<=n;i++)later(i*1,()=>{if(dead||(e&&e.dead&&i>1&&false))return;hurtMe(dmg,true);pop(P.x,P.y+2.2,P.z,label,'me');sparkFx(P.x,P.y+1,P.z,col,3)})}
{const _ma=mobAttack;mobAttack=function(e,c,m){const d=DMON[e.type];_ma(e,c,m);if(!d)return;
  if(m>1&&d.proj){const y0=H(e.x,e.z)+sizeOf(e)*.6;kProj(e.x,y0,e.z,P.x,P.y+1,P.z,d.proj,.45)}
  if(m>1&&(d.poison||d.curse))later(.6,()=>{if(!e.dead&&d2(e)<reach(e)+2.5){kDot(e,Math.round(c.atk*.18),3,d.curse?0x60ffd0:0x7aff40,d.curse?'Lanet':'Zehir')}});
  if(throttle('kv'+e.type,.25))kVoice(e,'atk')}}
{const _u=update;update=function(dt){_u(dt);for(let i=KPROJ.length-1;i>=0;i--){const p=KPROJ[i];p.t+=dt;const k=Math.min(1,p.t/p.d);p.m.position.lerpVectors(p.a,p.b,k);p.m.position.y+=_S(k*_PI)*p.arc;
  if(k>=1){scene.remove(p.m);releaseMats(p.m);KPROJ.splice(i,1);sparkFx(p.b.x,p.b.y,p.b.z,p.col,6)}}}}

// ---------- canavar sesleri: aile başına kodla üretilmiş ses tasarımı ----------
const KVF={wolf:{f:420,q:2,d:.2,g:1,n:.6},lizard:{f:260,q:3,d:.22,g:0,n:1,click:1},bug:{f:1400,q:4,d:.12,g:0,n:1,click:1},snake:{f:2600,q:.7,d:.5,g:0,n:1,hiss:1},undead:{f:180,q:2,d:.35,g:1,n:.6,rattle:1},mummy:{f:140,q:1.5,d:.7,g:1,n:.4,moan:1},stone:{f:80,q:1,d:.35,g:0,n:1,rock:1},brute:{f:170,q:2,d:.25,g:1,n:.6},boss:{f:70,q:1.5,d:.6,g:1,n:.6}};
function kVoice(e,what){if(!AC)return;const d=e.vf?{v:e.vf}:(DMON[e.type]||DBOSS[e.type]);if(!d)return;const v=KVF[d.v]||KVF.brute;const dist=Math.hypot(e.x-P.x,e.z-P.z);if(dist>45)return;try{
 const t=AC.currentTime,big=e.kind==='boss'?1.6:1,vol=.2*VOL.sfx*VOL.master*big*Math.max(.15,1-dist/45),pf=(what==='die'?.7:what==='hurt'?1.15:1)/Math.sqrt(e.sz||sizeOf(e));
 const dur=v.d*(what==='die'?1.8:1)*(.85+Math.random()*.3);const L=Math.floor(AC.sampleRate*dur);const b=AC.createBuffer(1,L,AC.sampleRate);const q=b.getChannelData(0);
 for(let i=0;i<L;i++){const k=i/L;let s=(Math.random()*2-1);if(v.rattle)s*=(Math.floor(i/(AC.sampleRate*.018))%2?1:.15);if(v.click)s*=(Math.floor(i/(AC.sampleRate*.012))%3===0?1:.2);q[i]=s*Math.sin(_PI*Math.min(1,k*(v.hiss?3:8)))*Math.pow(1-k,v.hiss?.8:1.6)}
 const n=AC.createBufferSource();n.buffer=b;const bp=AC.createBiquadFilter();bp.type=v.hiss?'highpass':'bandpass';bp.frequency.setValueAtTime(v.f*pf*(v.hiss?1:2.2),t);if(!v.hiss)bp.frequency.exponentialRampToValueAtTime(v.f*pf,t+dur);bp.Q.value=v.q;
 const g=AC.createGain();g.gain.value=vol*v.n*(v.hiss?.9:1.5);n.connect(bp);bp.connect(g);g.connect(AC.destination);n.start(t);
 if(v.g||v.moan){const o=AC.createOscillator();o.type=v.moan?'triangle':'sawtooth';const f0=v.f*pf*(v.moan?1.4:1);o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*(v.moan?.75:.55),t+dur);
  const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=f0*(v.moan?3:4);const og=AC.createGain();og.gain.setValueAtTime(0,t);og.gain.linearRampToValueAtTime(vol*(v.moan?.7:.5),t+dur*.2);og.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(lp);lp.connect(og);og.connect(AC.destination);o.start(t);o.stop(t+dur+.05)}
 if(v.rock){const o=AC.createOscillator();o.type='sine';o.frequency.setValueAtTime(60*pf,t);o.frequency.exponentialRampToValueAtTime(30,t+.3);const og=AC.createGain();og.gain.setValueAtTime(vol*1.4,t);og.gain.exponentialRampToValueAtTime(.0001,t+.35);o.connect(og);og.connect(AC.destination);o.start(t);o.stop(t+.4)}}catch(_){}}
// çöl türlerinde eski tek tip vuruş sesi yerine aile sesi
{const _mh=monsterHitSnd;monsterHitSnd=function(e){if(DMON[e.type]||DBOSS[e.type])return kVoice(e,'atk');return _mh(e)}}
{const _he=hurtEnt;hurtEnt=function(e,mult){const h0=e.hp;_he.apply(this,arguments);if(e.hp<h0&&!e.dead&&(DMON[e.type]||DBOSS[e.type])&&throttle('kh'+e.type,.35))kVoice(e,'hurt')}}
{const _k=kill;kill=function(e){_k(e);if(DMON[e.type]||DBOSS[e.type])kVoice(e,'die');if(e.kind==='boss'&&DBOSS[e.type]){kDust(e.x,H(e.x,e.z),e.z,24,3);kBossDeathSnd()}if(e.kind==='stone'&&SEALB[e.type])kDust(e.x,H(e.x,e.z),e.z,16,2)}}
function kBossDeathSnd(){if(!AC)return;try{const t=AC.currentTime,v=.3*VOL.sfx*VOL.master;for(const [f,dl] of [[55,0],[82,.15],[110,.3]]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f,t+dl);o.frequency.exponentialRampToValueAtTime(f*.5,t+dl+2);const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=f*5;const g=AC.createGain();g.gain.setValueAtTime(0,t+dl);g.gain.linearRampToValueAtTime(v,t+dl+.1);g.gain.exponentialRampToValueAtTime(.0001,t+dl+2.4);o.connect(lp);lp.connect(g);g.connect(AC.destination);o.start(t+dl);o.stop(t+dl+2.5)}}catch(_){}}

// ---------- boss özel mekanikleri ----------
{const _ub=updBoss;updBoss=function(e,dt){_ub(e,dt);const d=DBOSS[e.type];if(!d||e.dead||e.state!=='chase'||e.charge)return;if(e.spT===undefined)e.spT=6;e.spT-=dt;if(e.spT>0||e.an.lock>0)return;
  const c=cfgOf(e),hp=e.hp/e.maxhp,y=H(e.x,e.z)+sizeOf(e)*1.4,lab=t=>pop(e.x,y+2,e.z,t,'sk');e.spT=e.enr?5.5:8;
  if(d.sp==='tail'){e.an.once('atk2',1);lab('Zehirli Kuyruk');teleFx(P.x,P.z,4.5,1.1,c.atk*1.6);const tx=P.x,tz=P.z;later(1.15,()=>{if(Math.hypot(P.x-tx,P.z-tz)<4.5)kDot(e,Math.round(c.atk*.25),4,0x7aff40,'Zehir')})}
  else if(d.sp==='cloud'){e.an.once('atk3',1);lab('Zehir Bulutu');for(let i=0;i<3;i++){const a=i/3*_T2+Math.random(),x=P.x+_C(a)*5*(i?1:0),z=P.z+_S(a)*5*(i?1:0);teleFx(x,z,5,1.3,c.atk*1.2);later(1.3,()=>kCloud(x,z,5,4,Math.round(c.atk*.2)))}}
  else if(d.sp==='rock'){if(Math.random()<.5){e.an.once('atk1',1);lab('Kaya Fırlatma');const tx=P.x,tz=P.z;kProj(e.x,y+2,e.z,tx,H(tx,tz)+.5,tz,0xc89060,1.1,8);teleFx(tx,tz,3.5,1.1,c.atk*2)}
   else{e.an.once('atk3',1);lab('Şok Dalgası');for(let i=0;i<3;i++)later(.45+i*.35,()=>{ringFx(e.x,H(e.x,e.z)+.3,e.z,6+i*5,0xd8a060,.6);kDust(e.x,H(e.x,e.z),e.z,8,1.5);const dd=d2(e);if(dd>4+i*5&&dd<8+i*5)hurtMe(c.atk*1.1,true)})}}
  else if(d.sp==='spirit'){e.an.once('atk2',1);lab('Ruh Mızrağı');const dx=P.x-e.x,dz=P.z-e.z,L=Math.hypot(dx,dz)||1;for(let i=1;i<=5;i++)teleFx(e.x+dx/L*i*4.5,e.z+dz/L*i*4.5,2.6,.9+i*.12,c.atk*1.3)}
  else if(d.sp==='pharaoh'){if(hp<.3){e.an.once('roar',1);lab('Ruhların Laneti');for(let i=0;i<6;i++){const a=i/6*_T2;teleFx(P.x+_C(a)*5,P.z+_S(a)*5,3,1.2,c.atk*1.2)}teleFx(P.x,P.z,3,1.6,c.atk*1.5)}
   else if(hp<.6){e.an.once('atk3',1);lab('Kum Fırtınası');KD.storm=Math.max(KD.storm||0,9);for(let i=0;i<5;i++){const a=Math.random()*_T2,r=2+Math.random()*9;teleFx(P.x+_C(a)*r,P.z+_S(a)*r,3.2,1+i*.25,c.atk*1.1)}}
   else{e.an.once('atk1',1);lab('Firavunun Hükmü');teleFx(P.x,P.z,6,1.3,c.atk*1.8)}}}}
const KCLOUD=[];function kCloud(x,z,r,dur,dmg){const m=new THREE.Mesh(G.disc,fxMat(0x60c030,.35));m.rotation.x=-Math.PI/2;m.position.set(x,H(x,z)+.25,z);m.scale.setScalar(r);scene.add(m);KCLOUD.push({m,x,z,r,t:dur,tk:0,dmg})}
{const _u=update;update=function(dt){_u(dt);for(let i=KCLOUD.length-1;i>=0;i--){const c=KCLOUD[i];c.t-=dt;c.tk-=dt;c.m.material.opacity=.3+_S(now*4+i)*.08;c.m.rotation.z+=dt*.4;
  if(c.tk<=0&&Math.hypot(P.x-c.x,P.z-c.z)<c.r){c.tk=1;hurtMe(c.dmg,true);pop(P.x,P.y+2.2,P.z,'Zehir','me')}if(c.t<=0){scene.remove(c.m);releaseMats(c.m);KCLOUD.splice(i,1)}}}}

// ---------- toz patlaması (nesne havuzu) ----------
const KDUST=[];let kDustTex=null;
function kDustInit(){if(KDUST.length)return;kDustTex=kcv(64,64,(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,2,w/2,h/2,w/2);g.addColorStop(0,'rgba(235,215,175,.9)');g.addColorStop(.5,'rgba(220,195,150,.45)');g.addColorStop(1,'rgba(210,185,140,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
 for(let i=0;i<72;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:kDustTex,transparent:true,depthWrite:false,opacity:0,color:0xe8d2a8}));s.visible=false;s.userData={t:0,l:1,v:new THREE.Vector3(),s0:1};scene.add(s);KDUST.push(s)}}
let kDustI=0;function kPuff(x,y,z,sz,life,vx=0,vy=.6,vz=0,op=.55){kDustInit();const s=KDUST[kDustI++%KDUST.length];s.visible=true;s.position.set(x,y,z);const u=s.userData;u.t=0;u.l=life;u.s0=sz;u.op=op;u.v.set(vx,vy,vz);s.scale.setScalar(sz*.4);s.material.opacity=op}
function kDust(x,y,z,n,sz){for(let i=0;i<n;i++){const a=Math.random()*_T2,r=Math.random()*sz;kPuff(x+_C(a)*r,y+.3,z+_S(a)*r,sz*(1+Math.random()),1.2+Math.random(),_C(a)*2,1+Math.random(),_S(a)*2,.6)}}
{const _u=update;update=function(dt){_u(dt);for(const s of KDUST){if(!s.visible)continue;const u=s.userData;u.t+=dt;const k=u.t/u.l;if(k>=1){s.visible=false;continue}s.position.addScaledVector(u.v,dt);u.v.multiplyScalar(1-dt*1.5);s.scale.setScalar(u.s0*(.4+k*1.2));s.material.opacity=u.op*(1-k)}}}

// ---------- ÇÖL MÜHÜRLERİ: üç farklı form ----------
SEALDEF.s_kum={name:'Kum Mührü',lvl:20,el:'Toprak',rar:'Nadir',base:'',shape:'kum'};SEALDEF.s_gunes={name:'Güneş Mührü',lvl:25,el:'Ateş',rar:'Nadir',base:'',shape:'gunes'};SEALDEF.s_firavun={name:'Firavun Mührü',lvl:30,el:'Ruh',rar:'Destansı',base:'',shape:'firavun'};
for(const [k,o] of Object.entries({s_kum:{name:'Kum Mührü',lvl:20,hp:11000,def:18,guard:'zirhliakrep',gCount:4,waves:3,exp:2400,gold:1100,count:3,respawn:35,at:[440,40],zr:110,skill:'Kum Dalgası',sDmg:80,sCd:6,color:'#f0b040'},
 s_gunes:{name:'Güneş Mührü',lvl:25,hp:15500,def:24,guard:'kobra',gCount:4,waves:3,exp:3800,gold:1800,count:3,respawn:35,at:[-460,40],zr:110,skill:'Güneş Patlaması',sDmg:110,sCd:6,color:'#ff7a20'},
 s_firavun:{name:'Firavun Mührü',lvl:30,hp:21000,def:30,guard:'mumya',gCount:4,waves:4,exp:6000,gold:2800,count:3,respawn:40,at:[-320,-330],zr:100,skill:'Firavun Laneti',sDmg:140,sCd:5,color:'#30e0d0'}})){const [zx,zz]=KC(o.at[0],o.at[1]);const def={...o,zx,zz};delete def.at;DEF.stones[k]=def;CFG.stones[k]=Object.assign({},def,CFG.stones[k]&&CFG.stones[k].lvl===o.lvl?CFG.stones[k]:{})}
function sealRock(geo,amt,seed){const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const v=1+(fbm(x*.9+seed,y*.9+z*.7,4)-.5)*amt;p.setXYZ(i,x*v,y,z*v)}geo.computeVertexNormals();return geo}
const SEALB={
 s_kum:(c)=>{const g=new THREE.Group();const D=dMats();const m=kMat({map:tex('cliff_side','diff',1,true),normalMap:tex('cliff_side','nor',1),color:0xf0d0a0,emissive:0xffb030,emissiveMap:ktex('glyph'),emissiveIntensity:.8,roughness:.95});
  const bg=sealRock(new THREE.BoxGeometry(2.4,5,1.7,8,16,6),.35,3);bg.translate(0,2.2,0);const b=new THREE.Mesh(bg,m);b.castShadow=b.receiveShadow=true;b.rotation.z=.06;g.add(b);
  const cap=sealRock(new THREE.BoxGeometry(2.9,.6,2.1,6,2,4),.3,7);cap.translate(0,4.9,0);g.add(kMesh(cap,D.sandD));const mound=new THREE.SphereGeometry(2.6,16,8,0,_T2,0,_PI/2);mound.scale(1,.28,1);g.add(kMesh(mound,KMATS.rock(0xe8c898),0,-.1,0));
  const cr=new THREE.Group();cr.position.y=1.1;for(let i=0;i<3;i++){const f=kMesh(lumpG(.32,i+2),D.sandL,_C(i*2.1)*2.2,2.6+i*.5,_S(i*2.1)*2.2);cr.add(f)}g.add(cr);
  const rune=new THREE.Mesh(new THREE.RingGeometry(2.8,3.05,64),new THREE.MeshBasicMaterial({color:0xffc040,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));rune.rotation.x=-_PI/2;rune.position.y=.12;g.add(rune);
  g.userData={cr,rune,mat:m,mats:[m],shape:'kum'};return g},
 s_gunes:(c)=>{const g=new THREE.Group();const m=kMat({map:tex('cliff_side','diff',1,true),normalMap:tex('cliff_side','nor',1),color:0xb86a40,emissive:0xff6010,emissiveMap:ktex('cracks'),emissiveIntensity:1,roughness:.9});
  const geo=new THREE.IcosahedronGeometry(2.1,4);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const v=1+(fbm(x*.8+11,y*.8+z*.6,4)-.5)*.7;p.setXYZ(i,x*v*1.1,y*v*1.25,z*v*.95)}geo.computeVertexNormals();geo.translate(0,2.1,0);
  const b=new THREE.Mesh(geo,m);b.castShadow=b.receiveShadow=true;g.add(b);for(let i=0;i<5;i++){const a=i/5*_T2;g.add(kMesh(lumpG(.45,i+20),m,_C(a)*2.4,.2,_S(a)*2.4))}
  const cr=new THREE.Group();cr.position.y=1.1;const sun=kGrp(kMesh(new THREE.TorusGeometry(.8,.09,8,32),KMATS.gold()),kMesh(new THREE.CircleGeometry(.7,32),KMATS.glow(0xff9020)));for(let i=0;i<12;i++){const a=i/12*_T2;sun.add(kMesh(new THREE.ConeGeometry(.08,.4,4),KMATS.gold(),_C(a)*1.05,_S(a)*1.05,0,0,0,a-_PI/2))}sun.position.y=4.4;cr.add(sun);g.add(cr);
  const rune=new THREE.Mesh(new THREE.RingGeometry(2.9,3.15,64),new THREE.MeshBasicMaterial({color:0xff7a20,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));rune.rotation.x=-_PI/2;rune.position.y=.12;g.add(rune);
  g.userData={cr,rune,mat:m,mats:[m],shape:'gunes'};return g},
 s_firavun:(c)=>{const g=new THREE.Group();const m=kMat({map:tex('cliff_side','diff',1,true),normalMap:tex('cliff_side','nor',1),bumpMap:ktex('glyph'),bumpScale:2,color:0x4a4440,emissive:0x20e0d0,emissiveMap:ktex('cracks'),emissiveIntensity:.9,roughness:.7});
  const sg=new THREE.CylinderGeometry(.85,1.15,6,4,8);sg.rotateY(_PI/4);sg.scale(1,1,.7);sg.translate(0,3,0);const b=new THREE.Mesh(sg,m);b.castShadow=b.receiveShadow=true;g.add(b);
  const py=new THREE.ConeGeometry(.85,1.1,4);py.rotateY(_PI/4);py.scale(1,1,.7);g.add(kMesh(py,KMATS.gold(),0,6.55,0));for(const yy of [1.2,4.6])g.add(kMesh(new THREE.BoxGeometry(1.7,.18,1.25),KMATS.gold(),0,yy,0));
  g.add(kMesh(new THREE.BoxGeometry(3.2,.6,2.6),KMATS.dark(0x2a2622),0,.25,0));
  const cr=new THREE.Group();cr.position.y=1.1;const gem=new THREE.OctahedronGeometry(.4,0);gem.scale(1,1.6,1);cr.add(kMesh(gem,KMATS.glow(0x30e8d8),0,7,0));g.add(cr);
  const rune=new THREE.Mesh(new THREE.RingGeometry(2.9,3.15,64),new THREE.MeshBasicMaterial({color:0x30e0d0,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));rune.rotation.x=-_PI/2;rune.position.y=.12;g.add(rune);
  g.userData={cr,rune,mat:m,mats:[m],shape:'firavun'};return g}};
{const _bs=buildStone;buildStone=function(c,type){const f=SEALB[type];if(f){const g=f(c,type);g.traverse(o=>{if(o.isMesh&&o.material)reg(o.material)});return g}return _bs(c,type)}}

// ---------- ÇÖL GANİMETLERİ ----------
Object.assign(MATDEF,{akrep_kuyrugu:{n:'Akrep Kuyruğu',c:'#d8a860',d:'Zırhlı akreplerden. Çöl ganimeti (üretim malzemesi).'},akrep_zehri:{n:'Akrep Zehri',c:'#9aff60',d:'Zehirli yaratıklardan. Çöl ganimeti (üretim malzemesi).'},
 yilan_derisi:{n:'Yılan Derisi',c:'#d8c090',d:'Kum yılanlarından. Çöl ganimeti (üretim malzemesi).'},yilan_disi:{n:'Yılan Dişi',c:'#f0f0e0',d:'Engerek ve kobralardan. Çöl ganimeti (üretim malzemesi).'},
 kertenkele_derisi:{n:'Kertenkele Derisi',c:'#a8a870',d:'Dev kertenkelelerden. Çöl ganimeti (üretim malzemesi).'},antik_kemik:{n:'Antik Kemik',c:'#e8e0c8',d:'Antik iskeletlerden. Çöl ganimeti (üretim malzemesi).'},
 mumya_kumasi:{n:'Mumya Kumaşı',c:'#c8b490',d:'Lanetli mumyalardan. Çöl ganimeti (üretim malzemesi).'},kadim_tas:{n:'Kadim Taş Parçası',c:'#c8b8a0',d:'Golem ve muhafızlardan. Çöl ganimeti (üretim malzemesi).'},
 kum_kristali:{n:'Kum Kristali',c:'#f0d080',d:'Çöl yaratıklarından. Çöl ganimeti (üretim malzemesi).'},altin_muhur:{n:'Altın Mühür Parçası',c:'#ffd24a',d:'Tapınak muhafızlarından. Değerli çöl ganimeti.'},
 mezar_anahtari:{n:'Mezar Anahtarı',c:'#ffcc66',d:'Firavun Mezarı\'ndaki Hazine Odası sandığını açar.'},
 chest_skarath:{n:'Akrep Kralı Sandığı',c:'#ff9a5a',d:'Skarath\'tan düşer. Açınca nadir ödüller verir.',chest:'skarath'},chest_nefara:{n:'Kobra Kraliçesi Sandığı',c:'#ff9a5a',d:'Nefara\'dan düşer.',chest:'nefara'},
 chest_ghorak:{n:'Kum Devi Sandığı',c:'#ff9a5a',d:'Ghorak\'tan düşer.',chest:'ghorak'},chest_anubhar:{n:'Mezar Muhafızı Sandığı',c:'#ff9a5a',d:'Anubhar\'dan düşer.',chest:'anubhar'},chest_amonkar:{n:'Lanetli Firavun Sandığı',c:'#ffb04a',d:'Amonkar\'dan düşer. Çok nadir ödüller.',chest:'amonkar'},
 chest_hazine:{n:'Firavun Hazinesi',c:'#ffd24a',d:'Mezarın hazine odasından. Açınca değerli ödüller verir.',chest:'hazine'}});
for(const [k,d] of Object.entries(DMON))ZMAT[k]=d.mat;
{const ch=(g,n,rar,extra=[])=>({gold:g,rolls:[{cat:'equip',ch:100,n,rar,plus:[15,35,30,20]},{cat:'book',ch:90,n:2},{cat:'mat',id:'change',ch:100,min:3,max:7},{cat:'mat',id:'add',ch:90,min:2,max:5},{cat:'mat',id:'protect',ch:55,min:1,max:2},{cat:'mat',id:'upstone',ch:100,min:4,max:9},...extra]});
 const C={skarath:ch([4000,7000],2,[0,10,45,33,10,2,0]),nefara:ch([6000,10000],2,[0,5,40,38,14,3,0]),ghorak:ch([8000,13000],3,[0,0,40,38,17,5,0]),anubhar:ch([10000,16000],3,[0,0,35,40,18,6,1],[{cat:'mat',id:'mezar_anahtari',ch:100}]),
  amonkar:ch([18000,30000],4,[0,0,20,40,28,10,2],[{cat:'mat',id:'mezar_anahtari',ch:60}]),hazine:ch([6000,12000],3,[0,0,30,40,22,7,1])};
 for(const [k,v] of Object.entries(C)){LOOT_DEF.chests[k]=v;if(!CFG.loot.chests[k])CFG.loot.chests[k]=clone(v)}}
// ikincil düşüş: türün aile malzemesi + nadir efsun taşı
{const _dl=dropLoot;dropLoot=function(e){_dl(e);const d=DMON[e.type];if(!d||e.kind!=='mob')return;const m=lvlMult(d.lvl);
  if(Math.random()<.22*m)spawnDrop({kind:'mat',id:d.mat,q:1},e.x+R(-1.5,1.5),e.z+R(-1.5,1.5));if(d.lvl>=28&&Math.random()<.015*m)spawnDrop({kind:'mat',id:'mezar_anahtari',q:1},e.x,e.z+1)}}
window.__kmon=()=>Object.keys(DMON).map(k=>[k,ents.filter(e=>e.type===k&&!e.dead).length]);
window.__kspawn=(k,lx,lz)=>{const [x,z]=KC(lx||0,lz||150);const isB=!!DBOSS[k];const e=isB?spawnBoss(k):spawnMob(k,true,x,z);if(isB){e.x=e.hx=x;e.z=e.hz=z}return [e.x|0,e.z|0]};
window.__kdbg=t=>{const out=[];for(const e of ents.filter(e=>e.type===t).slice(-1)){const o=e.obj;o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o,true);let n=0,vis=[];o.traverse(m=>{if(m.isMesh){n++;vis.push(m.visible,m.frustumCulled,m.parent&&m.parent.visible,m.material&&m.material.visible)}});out.push([e.type,o.visible,o.parent===scene,o.position.toArray().map(v=>v|0),o.scale.x,b.min.toArray().map(v=>+v.toFixed(1)),b.max.toArray().map(v=>+v.toFixed(1)),n,vis.slice(0,8),e.st||e.state])}return JSON.stringify(out)};
{const _um=updMob;updMob=function(e,dt){if(e.peace){e.state='idle';e.an.loop(e.peace);return}_um(e,dt)}}
window.__kshow=(list,anim)=>{const L=list.split(',');L.forEach((k,i)=>{const col=i%4,row=Math.floor(i/4);const x=P.x+(col-1.5)*5,z=P.z+6+row*6;const isB=!!DBOSS[k];let e;if(isB){e=spawnBoss(k);e.x=e.hx=x;e.z=e.hz=z}else e=spawnMob(k,true,x,z);e.peace=anim||'idle';e.f=Math.PI;e.obj.rotation.y=Math.PI});return L.length};
window.__kkill=t=>{const e=ents.filter(e=>e.type===t&&!e.dead).sort((a,b)=>d2(a)-d2(b))[0];if(!e)return 'yok';e.peace=null;hurtEnt(e,1e6);return [e.dead,e.dyingT,DROPS.length]};
