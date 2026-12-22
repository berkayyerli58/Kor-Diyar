/* =================== YELKOR (1. KÖY) — referans görünümü: parlak yeşil çim, geniş toprak meydan, koyu taş daire,
   kavisli çatılı (kalkık saçaklı) salonlar, taş sur ve çatılı kapılar. Tümü kodla üretilmiş özgün geometri. =================== */
// köy yolları arazi dokusuna işlenir (geniş toprak yollar)
{const V=VILLAGE;for(const [r,t] of [[92,Math.PI/2],[94,Math.PI],[92,-Math.PI/2],[94,0]]){const a=ANG(24,t),b=ANG(r+30,t+.06);PATHS.push([a,[(a[0]+b[0])/2+Math.cos(t)*3,(a[1]+b[1])/2-Math.sin(t)*3],b])}
 const ring=[];for(let i=0;i<=24;i++){ring.push(ANG(46+Math.sin(i*1.7)*1.5,i/24*Math.PI*2))}PATHS.push(ring);const ring2=[];for(let i=0;i<=32;i++){ring2.push(ANG(70+Math.sin(i*1.3)*2,i/32*Math.PI*2))}PATHS.push(ring2)
 PATHS.push([[-2,22],[60,-10],[100,-92],[131,-100],[172,-108],[220,-120],[260,-150]])}

// --- dokular: kodla çizilen kiremit, sıva, ahşap ---
function cvTex(w,h,draw,rep=1){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;t.repeat.set(rep,rep);return t}
const KTEX={};
function kTex(){if(KTEX.tile)return KTEX;
 KTEX.tile=cvTex(256,256,(x,w,h)=>{x.fillStyle='#55706c';x.fillRect(0,0,w,h);for(let r=0;r<8;r++){const y=r*32;for(let c=0;c<8;c++){const cx=c*32+16;const g=x.createLinearGradient(cx-16,0,cx+16,0);g.addColorStop(0,'#2c3f3c');g.addColorStop(.35,'#7c9a94');g.addColorStop(.6,'#62807a');g.addColorStop(1,'#26332f');x.fillStyle=g;x.fillRect(cx-15,y,30,32);
   x.fillStyle='rgba(20,40,36,.55)';x.beginPath();x.ellipse(cx,y+31,15,4,0,0,Math.PI);x.fill();x.fillStyle='rgba(255,255,255,.07)';x.fillRect(cx-6,y+2,4,26)}}
  for(let i=0;i<500;i++){x.fillStyle=`rgba(${Math.random()<.5?'30,50,40':'150,170,150'},${Math.random()*.12})`;x.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*6,2+Math.random()*6)}});
 KTEX.plaster=cvTex(256,256,(x,w,h)=>{x.fillStyle='#6f8590';x.fillRect(0,0,w,h);for(let i=0;i<1600;i++){const v=Math.random();x.fillStyle=`rgba(${v<.5?'40,55,65':'170,185,190'},${Math.random()*.1})`;x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*10,1+Math.random()*10)}
  x.strokeStyle='rgba(30,40,48,.35)';x.lineWidth=2;for(let y=0;y<h;y+=64){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}});
 KTEX.base=cvTex(256,256,(x,w,h)=>{x.fillStyle='#8d8f8c';x.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let c=0;c<3;c++){const o=(r%2)*42;const v=120+Math.random()*40|0;x.fillStyle=`rgb(${v},${v+2},${v-4})`;x.fillRect(c*86+o-40,r*64+2,82,60);}
  x.strokeStyle='rgba(40,40,40,.6)';x.lineWidth=3;for(let r=0;r<=4;r++){x.beginPath();x.moveTo(0,r*64);x.lineTo(w,r*64);x.stroke()}});
 KTEX.wood=cvTex(128,256,(x,w,h)=>{x.fillStyle='#7a3626';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.strokeStyle=`rgba(${Math.random()<.5?'40,15,10':'150,70,50'},${.15+Math.random()*.2})`;x.beginPath();const xx=Math.random()*w;x.moveTo(xx,0);x.bezierCurveTo(xx+5,h/3,xx-5,h*2/3,xx,h);x.stroke()}});
 KTEX.door=cvTex(128,256,(x,w,h)=>{x.fillStyle='#6a3e22';x.fillRect(0,0,w,h);x.strokeStyle='#3a1e10';x.lineWidth=6;x.strokeRect(6,6,w-12,h-12);x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.stroke();
  for(let r=0;r<4;r++)for(const c of [0,1]){x.strokeStyle='#c9a24a';x.lineWidth=2;x.strokeRect(14+c*w/2,18+r*58,w/2-28,44)}});
 KTEX.wall=cvTex(256,128,(x,w,h)=>{x.fillStyle='#c9c6bd';x.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let c=0;c<5;c++){const o=(r%2)*26;const v=180+Math.random()*40|0;x.fillStyle=`rgb(${v},${v-2},${v-10})`;x.fillRect(c*52+o-24,r*32+2,50,28)}
  x.fillStyle='rgba(60,60,60,.35)';for(let r=0;r<=4;r++)x.fillRect(0,r*32-1,w,2)});
 KTEX.tent=cvTex(256,128,(x,w,h)=>{x.fillStyle='#8a6a4a';x.fillRect(0,0,w,h);x.fillStyle='#6a3a24';for(let i=0;i<6;i++){x.beginPath();x.ellipse(i*44+20,70,16,26,0,0,Math.PI*2);x.fill()}x.fillStyle='#5a4030';x.fillRect(0,0,w,10)});
 return KTEX}
let KM=null;function kMats(){if(KM)return KM;const T=kTex();const S=(o)=>reg(new THREE.MeshStandardMaterial(Object.assign({roughness:.85,metalness:0},o)));
 KM={tile:S({map:T.tile,roughness:.6,side:THREE.DoubleSide}),plaster:S({map:T.plaster}),base:S({map:T.base,roughness:.95}),wood:S({map:T.wood,roughness:.7}),pillar:S({color:0xb5462c,roughness:.55}),
  beam:S({color:0x3b2a20,roughness:.7}),gold:S({color:0xd9a441,roughness:.35,metalness:.75}),door:S({map:T.door}),wall:S({map:T.wall,roughness:.95}),cap:S({color:0x3d3f45,roughness:.7}),
  dark:S({color:0x2a2622,roughness:.9}),tent:S({map:T.tent,side:THREE.DoubleSide}),sign:S({color:0x1d2a3a,roughness:.6}),jade:S({color:0x4aa08a,roughness:.4,metalness:.2}),white:S({color:0xe8e2d4,roughness:.6})};return KM}

// --- kalça çatı: 4 eğimli, iç bükey yüzey, köşeleri yukarı kalkık saçak ---
function hipRoof(w,d,rise,over=1.4,lift=.9,seg=14){const W=w/2+over,D=d/2+over;const rl=Math.max(0,W-D*.98);const pos=[],uv=[],idx=[];
 // 4 yüz: her yüz saçak kenarı (A→B) ile mahya kenarı (RA→RB) arasında
 const faces=[[[-W,D],[W,D],[-rl,0],[rl,0]],[[W,-D],[-W,-D],[rl,0],[-rl,0]],[[W,D],[W,-D],[rl,0],[rl,0]],[[-W,-D],[-W,D],[-rl,0],[-rl,0]]];
 for(const [A,B,RA,RB] of faces){const base=pos.length/3;const len=Math.hypot(B[0]-A[0],B[1]-A[1]);
  for(let i=0;i<=seg;i++){const u=i/seg;const ex=A[0]+(B[0]-A[0])*u,ez=A[1]+(B[1]-A[1])*u,rx=RA[0]+(RB[0]-RA[0])*u,rz=RA[1]+(RB[1]-RA[1])*u;const cor=Math.pow(Math.abs(u-.5)*2,5);
   for(let j=0;j<=8;j++){const t=j/8;const x=ex+(rx-ex)*t,z=ez+(rz-ez)*t;const y=rise*Math.pow(t,1.9)+lift*cor*Math.pow(1-t,2.2)+ .12*(1-t);pos.push(x,y,z);uv.push(u*len/3,t*Math.hypot(rx-ex,rz-ez)/2.4)}}
  for(let i=0;i<seg;i++)for(let j=0;j<8;j++){const a=base+i*9+j,b=a+9;idx.push(a,a+1,b,b,a+1,b+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return{g,rl,W,D}}
function roofOn(par,w,d,y,rise,over,lift){const M=kMats();const R=hipRoof(w,d,rise,over,lift);mesh(R.g,M.tile,0,y,0,0,par);
 // mahya ve altın süslemeler
 if(R.rl>.2){mesh(new THREE.BoxGeometry(R.rl*2+.6,.42,.5),M.cap,0,y+rise+.15,0,0,par);for(const s of [-1,1]){const o=mesh(new THREE.TorusGeometry(.55,.14,8,16,Math.PI*1.3),M.gold,s*(R.rl+.2),y+rise+.75,0,0,par);o.rotation.y=Math.PI/2*(s>0?0:2)}
  for(let k=-2;k<=2;k++){if(!k)continue;const o=mesh(new THREE.TorusGeometry(.38,.1,6,12,Math.PI),M.gold,k*R.rl/2.6,y+rise+.42,0,0,par)}}
 else mesh(new THREE.ConeGeometry(.35,1.1,8),M.gold,0,y+rise+.4,0,0,par);
 // saçak altı kirişi
 mesh(new THREE.BoxGeometry(w+.5,.35,d+.5),M.beam,0,y-.1,0,0,par);return R}

// --- salon (1-2 katlı) ---
function hall(x,z,ry,w,d,stories=1,opt={}){const M=kMats();const g=new THREE.Group();g.position.set(x,H(x,z)-.15,z);g.rotation.y=ry;scene.add(g);
 mesh(uvBox(w+1,1,d+1,2),M.base,0,.35,0,0,g);mesh(new THREE.BoxGeometry(w+1.3,.12,d+1.3),M.dark,0,.88,0,0,g);
 let y=.9;const fh=opt.fh||3.4;
 for(let s=0;s<stories;s++){const sw=w-s*1.6,sd=d-s*1.4;mesh(uvBox(sw,fh,sd,3),M.plaster,0,y+fh/2,0,0,g);
  // kırmızı sütunlar
  const nx=Math.max(2,Math.round(sw/3.2)),nz=Math.max(2,Math.round(sd/3.2));const P=(px,pz)=>mesh(new THREE.CylinderGeometry(.24,.28,fh+.1,10),M.pillar,px,y+fh/2,pz,0,g);
  for(let i=0;i<=nx;i++){const px=-sw/2+sw*i/nx;P(px,sd/2+.08);P(px,-sd/2-.08)}for(let i=1;i<nz;i++){const pz=-sd/2+sd*i/nz;P(sw/2+.08,pz);P(-sw/2-.08,pz)}
  mesh(new THREE.BoxGeometry(sw+.4,.45,sd+.4),M.wood,0,y+fh-.1,0,0,g);
  // yuvarlak pencereler (altın çerçeve) ön yüz
  if(!opt.plain)for(let i=0;i<nx;i++){const px=-sw/2+sw*(i+.5)/nx;if(s===0&&Math.abs(px)<1.5)continue;const r=mesh(new THREE.TorusGeometry(.42,.07,6,18),M.gold,px,y+fh*.6,sd/2+.06,0,g);const c=mesh(new THREE.CircleGeometry(.38,18),M.wood,px,y+fh*.6,sd/2+.05,0,g)}
  if(s===0){mesh(new THREE.PlaneGeometry(2.1,2.9),M.door,0,y+1.45,sd/2+.06,0,g);mesh(new THREE.BoxGeometry(2.6,.3,.3),M.gold,0,y+3.0,sd/2+.12,0,g)}
  y+=fh;const top=s===stories-1;roofOn(g,sw,sd,y+.1,top?(opt.rise||Math.min(sw,sd)*.36):.9,top?1.0:.8,top?.8:.45);if(!top)y+=.9}
 if(opt.sign)signOn(g,opt.sign,0,2.2+fh*.95,d/2+.25,opt.signCol);
 COL.push({x,z,hw:w/2+.6,hd:d/2+.6,ry});return g}
function signOn(par,txt,x,y,z,col='#1d2a3a'){const t=cvTex(256,64,(c,w,h)=>{c.fillStyle=col;c.fillRect(0,0,w,h);c.strokeStyle='#d9a441';c.lineWidth=5;c.strokeRect(4,4,w-8,h-8);c.fillStyle='#f3d36a';c.font='bold 34px KCinzel, serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,h/2+2)});t.repeat.set(1,1);
 mesh(new THREE.PlaneGeometry(2.8,.7),reg(new THREE.MeshStandardMaterial({map:t,roughness:.6})),x,y,z,0,par)}
// --- açık demirhane: sütunlu çatı + ocak ---
function forge2(b){const M=kMats();const g=new THREE.Group();g.position.set(b.x,H(b.x,b.z)-.1,b.z);g.rotation.y=b.ry;scene.add(g);mesh(uvBox(b.w+.6,.7,b.d+.6,2),M.base,0,.25,0,0,g);
 for(const sx of [-1,1])for(const sz of [-1,1])mesh(new THREE.CylinderGeometry(.3,.34,3.6,10),M.pillar,sx*(b.w/2-.3),2.4,sz*(b.d/2-.3),0,g);
 mesh(uvBox(b.w,3.6,.4,3),M.plaster,0,2.4,-b.d/2+.2,0,g);roofOn(g,b.w,b.d,4.3,2.2,1.4,.9);
 const f=mesh(uvBox(2.4,1.3,1.8,1),M.base,-b.w/4,1.25,-b.d/4,0,g);const ch=mesh(uvBox(1.1,4.2,1.1,1),M.base,-b.w/4,3.1,-b.d/2+.6,0,g);
 const emb=mesh(new THREE.BoxGeometry(1.6,.1,1.1),new THREE.MeshBasicMaterial({color:0xff6a20}),-b.w/4,1.95,-b.d/4,0,g);mesh(uvBox(1.2,.8,.6,1),M.dark,b.w/5,1,0,0,g);
 signOn(g,'DEMİRCİ',0,4.0,b.d/2+.4,'#3a1a10');COL.push({x:b.x,z:b.z,hw:b.w/2+.3,hd:b.d/2+.3,ry:b.ry});
 const L=new THREE.PointLight(0xff7a2a,10,10,2);const wp=new THREE.Vector3(-b.w/4,2.4,-b.d/4).applyMatrix4(g.matrixWorld.compose(g.position,g.quaternion,g.scale));L.position.copy(wp);scene.add(L);FIRES.push(L)}
// --- ahır: uzun alçak salon + çit ---
function stable2(b){const M=kMats();hall(b.x,b.z,b.ry,b.w,b.d,1,{plain:1,rise:2,fh:3,sign:'AHIR',signCol:'#2a1a0e'})}
// --- gözcü kulesi: ahşap iskeletli çok katlı kule ---
function tower2(b){const M=kMats();const g=new THREE.Group();g.position.set(b.x,H(b.x,b.z),b.z);scene.add(g);mesh(uvBox(5,1.2,5,2),M.base,0,.4,0,0,g);
 for(let k=0;k<3;k++){const y=1+k*4.2,s=4.2-k*.5;for(const sx of [-1,1])for(const sz of [-1,1])mesh(new THREE.BoxGeometry(.35,4.2,.35),M.wood,sx*s/2,y+2.1,sz*s/2,0,g);
  for(const sz of [-1,1]){const r=mesh(new THREE.BoxGeometry(s,.25,.25),M.wood,0,y+4,sz*s/2,0,g);const c=mesh(new THREE.BoxGeometry(Math.hypot(s,4),.18,.18),M.wood,0,y+2,sz*s/2,0,g);c.rotation.z=Math.atan2(4,s)}
  mesh(new THREE.BoxGeometry(s+.4,.25,s+.4),M.beam,0,y+4.1,0,0,g)}
 roofOn(g,3.2,3.2,13.8,2.2,1,.8);COL.push({x:b.x,z:b.z,r:3.2})}
// --- kapı: iki kalın sütun, çift kiriş, kavisli küçük çatı, boyalı tabela ---
function gate2(x,z,t){const M=kMats();const g=new THREE.Group();g.position.set(x,H(x,z)-.1,z);g.rotation.y=t;scene.add(g);const span=7.5;
 for(const s of [-1,1]){mesh(uvBox(1.6,1,1.6,1),M.base,s*span/2,.4,0,0,g);mesh(new THREE.CylinderGeometry(.42,.48,8,12),M.beam,s*span/2,4.6,0,0,g);mesh(new THREE.BoxGeometry(.2,6,.2),M.gold,s*span/2,4,.47,0,g)}
 mesh(new THREE.BoxGeometry(span+2.4,.55,.8),M.pillar,0,7.6,0,0,g);mesh(new THREE.BoxGeometry(span+.4,.4,.6),M.beam,0,6.4,0,0,g);
 const sg=cvTex(256,96,(c,w,h)=>{c.fillStyle='#21324a';c.fillRect(0,0,w,h);const gr=c.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#b5462c');gr.addColorStop(.5,'#d9a441');gr.addColorStop(1,'#b5462c');c.strokeStyle=gr;c.lineWidth=8;c.strokeRect(5,5,w-10,h-10);c.fillStyle='#f3d36a';c.font='bold 40px KCinzel, serif';c.textAlign='center';c.textBaseline='middle';c.fillText('YELKOR',w/2,h/2+2)});
 for(const s of [1,-1]){const p=mesh(new THREE.PlaneGeometry(3.6,1.3),reg(new THREE.MeshStandardMaterial({map:sg,roughness:.6})),0,7.0,s*.42,s>0?0:Math.PI,g)}
 const R=new THREE.Group();R.position.y=7.9;g.add(R);roofOn(R,span+1.4,1.4,0,1.1,1,.7);
 for(const s of [-1,1])COL.push({x:x+Math.cos(t)*s*span/2,z:z-Math.sin(t)*s*span/2,r:1.1})}
// --- sur: beyaz taş duvar + koyu kiremit başlık + aralıklı çatılı direkler ---
function wall2(pts){const M=kMats();let acc=0;for(let i=0;i<pts.length-1;i++){const [x0,z0]=pts[i],[x1,z1]=pts[i+1];const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0);const cx=(x0+x1)/2,cz=(z0+z1)/2;const y=Math.min(H(x0,z0),H(x1,z1))-.3;
  mesh(uvBox(1,3.4,L+.3,3),M.wall,cx,y+1.7,cz,a);const cap=mesh(new THREE.BoxGeometry(1.7,.3,L+.4),M.cap,cx,y+3.5,cz,a);const c2=mesh(new THREE.BoxGeometry(1.1,.35,L+.4),M.cap,cx,y+3.75,cz,a);
  const n=Math.max(1,Math.round(L/1.6));for(let k=0;k<n;k++){const u=(k+.5)/n;COL.push({x:x0+(x1-x0)*u,z:z0+(z1-z0)*u,r:1})}
  acc+=L;if(acc>11||i===0){acc=0;const g=new THREE.Group();g.position.set(x0,H(x0,z0)-.3,z0);g.rotation.y=a;scene.add(g);mesh(uvBox(1.8,4.6,1.8,2),M.base,0,2.3,0,0,g);const r=new THREE.Group();r.position.y=4.7;g.add(r);roofOn(r,1.6,1.6,0,.9,.6,.45)}}}
// --- çadır ---
function tent(x,z,r=4){const M=kMats();const g=new THREE.Group();g.position.set(x,H(x,z),z);scene.add(g);const d=mesh(new THREE.SphereGeometry(r,20,10,0,Math.PI*2,0,Math.PI/2),M.tent,0,0,0,0,g);d.scale.y=.55;
 mesh(new THREE.CylinderGeometry(r*1.02,r*1.05,.5,20),M.dark,0,.2,0,0,g);COL.push({x,z,r:r*.95})}
// --- fener direği ---
function lampPost(x,z){const M=kMats();const g=new THREE.Group();g.position.set(x,H(x,z),z);scene.add(g);mesh(new THREE.CylinderGeometry(.09,.12,3.2,8),M.beam,0,1.6,0,0,g);
 const l=mesh(new THREE.BoxGeometry(.5,.6,.5),reg(new THREE.MeshStandardMaterial({color:0xffd070,emissive:0xffa040,emissiveIntensity:1.2})),0,3.25,0,0,g)}
// --- heykel (beyaz taş kaide + kuş figürü) ---
function statue(x,z,ry){const M=kMats();const g=new THREE.Group();g.position.set(x,H(x,z),z);g.rotation.y=ry;scene.add(g);mesh(uvBox(1,1.1,1,1),M.base,0,.55,0,0,g);
 const b=mesh(new THREE.SphereGeometry(.42,12,10),M.white,0,1.5,0,0,g);b.scale.set(.8,1.2,.7);mesh(new THREE.ConeGeometry(.28,1,10),M.white,0,2.25,.05,0,g).rotation.x=-.3;
 for(const s of [-1,1]){const w=mesh(new THREE.SphereGeometry(.4,10,8),M.white,s*.4,1.75,-.1,0,g);w.scale.set(.35,1.3,.7);w.rotation.z=s*.5}COL.push({x,z,r:.8})}

buildVillage=async function(){say('Yelkor köyü kuruluyor…');COL.length=0;
 MAT={stone:pbr('japanese_stone_wall'),bstone:pbr('mossy_rock'),wood:pbr('medieval_wood'),plaster:pbr('clay_plaster'),roof:pbr('grey_roof_tiles',1,{mat:{roughness:1}}),door:pbr('hinoki_planks'),
  dark:new THREE.MeshStandardMaterial({color:0x1d1611,roughness:.9}),ridge:new THREE.MeshStandardMaterial({color:0x26282a,roughness:.55,metalness:.2}),lacq:pbr('medieval_wood')};
 const V=VILLAGE,B=CITY.b;
 // meydan ortasında koyu taş daire (geri kalanı arazide toprak)
 const cob=gmat('cobblestone_floor_08','#9a9a9e');groundDisc(V.x,V.z,15,cob,2.6,.06,56,9);
 forge2(B.demirci);
 hall(B.silah.x,B.silah.z,B.silah.ry,9,8,3,{sign:'SİLAHÇI',fh:3});hall(B.zirh.x,B.zirh.z,B.zirh.ry,9,8,3,{sign:'ZIRHÇI',fh:3});
 hall(B.iksir.x,B.iksir.z,B.iksir.ry,9,8,2,{sign:'İKSİRCİ',signCol:'#14281c'});hall(B.depo.x,B.depo.z,B.depo.ry,13,8,1,{sign:'DEPO',rise:2.6});
 stable2(B.ahir);tower2(B.kule);
 SMALL.forEach((s,i)=>{const b=place('ev'+s[1],...s);if(i%3===2){tent(b.x,b.z,3.6)}else hall(b.x,b.z,b.ry,b.w,b.d,1+(i%2),{plain:i%2})});
 for(const [r,t] of GATES){const [x,z]=ANG(r,t);gate2(x,z,t)}
 for(let i=0;i<4;i++){const t0=GATES[i][1]+.12,t1=GATES[(i+1)%4][1]-.12;let a=t0,b=t1;if(b<a)b+=Math.PI*2;const pts=[];for(let k=0;k<=10;k++){const t=a+(b-a)*k/10;pts.push(ANG(i%2?67:66,t))}wall2(pts)}
 // meydan çevresi: heykeller ve fenerler, pazar tezgâhları
 for(let i=0;i<8;i++){const t=i/8*Math.PI*2+.39;const [x,z]=ANG(19,t);i%2?statue(x,z,t+Math.PI):lampPost(x,z)}
 [.32,1.9,3.55,4.25].forEach((t,i)=>{const [x,z]=ANG(27,t);stall(x,z,t+Math.PI,[0x7a2a1e,0x2a4a6a,0x6a5a2a,0x3a5a3a][i])});
 {const [cx,cz]=ANG(44,5.62);for(let i=0;i<5;i++){const a=i/5*6.28;dummy(cx+Math.cos(a)*5,cz+Math.sin(a)*5)}}
 const PR={};for(const id of ['wooden_barrels_01','wooden_crate_02','wooden_bucket_01'])PR[id]=await modelLOD(id,[38,110]);
 const put=(id,x,z,ry=0,s=1)=>PR[id].add(M4(x,H(x,z),z,ry,s));
 for(const k of ['silah','zirh','iksir','depo']){const b=CITY.b[k];const sx=Math.cos(b.ry),sz=-Math.sin(b.ry);put('wooden_crate_02',b.door[0]+sx*3.2,b.door[1]+sz*3.2,b.ry);put('wooden_barrels_01',b.door[0]-sx*3.4,b.door[1]-sz*3.4,b.ry+1)}
 {const b=CITY.b.demirci;put('wooden_bucket_01',b.door[0]+1.5,b.door[1])}
 for(const k in PR)PR[k].finalize();
 for(const [lr,lt,i,dd] of [[19,.39,5,9],[19,3.53,5,9],[62,Math.PI/2,5,9]]){const [x,z]=ANG(lr,lt);const l=new THREE.PointLight(0xffb060,i,dd,2);l.position.set(x,H(x,z)+3.2,z);scene.add(l);FIRES.push(l)}};

/* ---- parlak gökyüzü ve aydınlatma (referans tonları) ---- */
function skyTex(){return cvTex(2048,1024,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1f5fbf');g.addColorStop(.3,'#3f86dc');g.addColorStop(.46,'#8dbbe8');g.addColorStop(.5,'#cfe2f2');g.addColorStop(1,'#a8c4d8');x.fillStyle=g;x.fillRect(0,0,w,h);
 let s=7;const rr=()=>{s=(s*16807)%2147483647;return s/2147483647};
 for(let i=0;i<70;i++){const cx=rr()*w,cy=h*(.22+rr()*.26),sc=.4+rr()*1.2;for(let k=0;k<14;k++){const px=cx+(rr()-.5)*160*sc,py=cy+(rr()-.5)*30*sc,r=(20+rr()*40)*sc*(1-(cy/h)*.8);const gg=x.createRadialGradient(px,py,0,px,py,r);gg.addColorStop(0,'rgba(255,255,255,.85)');gg.addColorStop(.6,'rgba(245,248,255,.4)');gg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gg;x.beginPath();x.arc(px,py,r,0,7);x.fill()}}})}
{const _bl2=buildLighting;buildLighting=async function(){const r=await _bl2.apply(this,arguments);
  if(K_REAL_SKY)scene.background=K_REAL_SKY;scene.backgroundIntensity=.92;scene.backgroundBlurriness=.012;
  scene.fog.color.set(0xa6b7c1);scene.fog.density=Q.fog*.66;renderer.toneMappingExposure=.88;scene.environmentIntensity=.63;
  scene.traverse(o=>{if(o.isHemisphereLight){o.intensity=.70;o.color.set(0xc4d8e5);o.groundColor.set(0x7a7658)}if(o.isDirectionalLight){o.color.set(0xffefd9);o.intensity=2.12}});return r}}
// ---- köy halkı ve muhafız modelleri (Mixamo: Castle Guard 01, Peasant Man, Peasant Girl) ----
const NPCM={};const NPC_W=/Nergis|Melike|Nermin|Gül|Ayşe|Elif|Ece|İlay/;
function npcModel(n){if(n.guard&&NPCM.guard)return NPCM.guard;if(NPC_W.test(n.n||'')&&NPCM.woman)return NPCM.woman;return NPCM.man||WAR}
async function loadNpcModels(){
 const requested=[['guard','npc_guard'],['man','npc_man'],['woman','npc_woman'],['knight','cls_warrior','war'],['armorer','cls_mage','mag'],['master','cls_spirit','spi']];
 await Promise.all(requested.map(async([k,f,cls])=>{try{NPCM[k]=await (cls?clsModel(cls):loadChar(f))}catch(e){console.warn('npc model',f,e)}}));
 await kdLoadVillageNpcs();
}
