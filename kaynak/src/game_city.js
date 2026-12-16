
/* =================== KUT KASABASI (baştan) =================== */
// Planlı orta çağ kasabası: merkez meydan + çeşme, 4 cadde ve kapı, meydana bakan dükkânlar, pazar, ahır, eğitim alanı, muhafız kulesi.
const CITY={b:{}};// yapı adı → {x,z,ry,w,d,door:[x,z]}
const ANG=(r,t)=>[VILLAGE.x+Math.sin(t)*r,VILLAGE.z+Math.cos(t)*r];
function place(name,r,t,w,d){const [x,z]=ANG(r,t);const ry=t+Math.PI;const dx=Math.sin(ry),dz=Math.cos(ry);const b={x,z,ry,w,d,door:[x+dx*(d/2+2.6),z+dz*(d/2+2.6)],face:ry};CITY.b[name]=b;return b}
// yerleşim (çağrıldığı anda NPC'ler doğru yere alınsın diye önce hesaplanır)
const LAYOUT=[['han',38,.62,16,10],['demirci',37,1.12,11,8],['silah',35,2.0,9,8],['zirh',35,2.62,9,8],['iksir',37,3.72,9,8],['depo',38,4.22,13,8],['ahir',78,.60,18,9],['egitim',44,5.62,0,0],['kule',57,1.36,6,6]];
for(const l of LAYOUT)place(...l);
const SMALL=[[54,.2,8,7],[55,.95,8,7],[54,1.82,8,7],[54,2.98,8,7],[53,3.42,8,7],[55,4.0,8,7],[55,5.95,8,7],[52,6.2,8,7]];

// NPC'ler kendi binalarının önüne
function npcAt(id,b,n){const N=NPCS.find(x=>x.id===id);if(!N)return;const [x,z]=CITY.b[b].door;N.x=x;N.z=z;N.f=CITY.b[b].face+Math.PI}
npcAt('demirci','demirci');npcAt('tuccar','iksir');npcAt('simyaci','iksir');npcAt('ustasi','egitim');
{const s=NPCS.find(x=>x.id==='simyaci');const t=NPCS.find(x=>x.id==='tuccar');if(s&&t){const b=CITY.b.iksir;const sx=Math.cos(b.ry)*2.2,sz=-Math.sin(b.ry)*2.2;s.x+=sx;s.z+=sz;t.x-=sx;t.z-=sz;t.n='Tüccar Ayaz';t.r='Genel eşya ve iksir'}}
{const m=NPCS.find(x=>x.id==='muhtar');if(m){m.x=VILLAGE.x+4.5;m.z=VILLAGE.z+4.5;m.f=Math.PI*1.25}}
{const u=NPCS.find(x=>x.id==='ustasi');const e=CITY.b.egitim;if(u){const [x,z]=ANG(44-9,5.62);u.x=x;u.z=z;u.f=5.62}}
const addNpc=(id,n,r,b,off,open)=>{const B=CITY.b[b];const [x,z]=B.door;const ox=Math.cos(B.ry)*(off||0),oz=-Math.sin(B.ry)*(off||0);NPCS.push({id,n,r,x:x+ox,z:z+oz,f:B.face+Math.PI,open})};
addNpc('silahci','Silahçı Kerem','Silah dükkânı','silah',0,()=>{SHOPF='w';openSys('shop')});
addNpc('zirhci','Zırhçı Melike','Zırh dükkânı','zirh',0,()=>{SHOPF='a';openSys('shop')});
addNpc('depocu','Depocu Hasan','Depo','depo',0,()=>openDepot());
addNpc('hanci','Hancı Nermin','Han · dinlen','han',0,()=>{P.hp=S.hp;P.mp=S.mp;save();log('Handa dinlendin: can ve mana doldu, ilerleme kaydedildi.','#9fe8b0');playSnd('book')});
addNpc('seyis0','Ahır Ustası Gül','Binekler','ahir',-3,()=>openSys('stable'));
// muhafızlar: kapılarda nöbet, ikisi caddede devriye
const GATES=[[92,Math.PI/2],[94,Math.PI],[92,-Math.PI/2],[94,0]];
GATES.forEach(([r,t],i)=>{const [x,z]=ANG(r-7,t);const ox=Math.cos(t)*3.4,oz=-Math.sin(t)*3.4;NPCS.push({id:'muhafiz'+i,n:'Kasaba Muhafızı',r:'Nöbetçi',x:x+ox,z:z+oz,f:t,guard:1,open:()=>log('Muhafız: "Kapılar açık, yolcu. Mühürlerden uzak dur."','#c8b48a')})});
const PATROL=[{id:'devriye0',pts:[ANG(20,Math.PI/2),ANG(84,Math.PI/2)]},{id:'devriye1',pts:[ANG(20,Math.PI),ANG(86,Math.PI)]}];
for(const p of PATROL)NPCS.push({id:p.id,n:'Devriye Muhafızı',r:'Devriye',x:p.pts[0][0],z:p.pts[0][1],f:0,guard:1,patrol:p.pts,pi:1,open:()=>log('Muhafız: "Devriyedeyim, sonra konuşalım."','#c8b48a')});
// mağaza filtresi ve yakınlık: silahçı/zırhçı da tüccar sayılır
let SHOPF='';{const _n=nearNpc;nearNpc=function(id){if(id==='tuccar')return['tuccar','silahci','zirhci'].some(k=>_n(k));return _n(id)}}
{const _s=openSys;openSys=function(k){if(k==='shop'&&!NPC_OPEN_ID().match(/silahci|zirhci/))SHOPF='';_s(k)}}
function NPC_OPEN_ID(){return (typeof NPC_OPEN!=='undefined'&&NPC_OPEN&&NPC_OPEN.id)||''}

// ---- yer kaplamaları: arazinin şeklini izleyen taş/toprak/çamur şeritler ----
function groundStrip(pts,w,mat,ts=4,lift=.06){const segs=[];for(let i=0;i<pts.length-1;i++){const [x0,z0]=pts[i],[x1,z1]=pts[i+1];const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(L/1.5));for(let k=0;k<n;k++)segs.push([x0+(x1-x0)*k/n,z0+(z1-z0)*k/n,x1-x0,z1-z0,L])}
 const [lx,lz]=pts[pts.length-1];segs.push([lx,lz,segs.length?segs[segs.length-1][2]:1,segs.length?segs[segs.length-1][3]:0,1]);
 const pos=[],uv=[],idx=[];let acc=0;segs.forEach((s,i)=>{const [x,z,dx,dz,L]=s;const l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l;for(const side of [-1,1]){const px=x+nx*w/2*side,pz=z+nz*w/2*side;pos.push(px,H(px,pz)+lift,pz);uv.push((side+1)/2*w/ts,acc/ts)}if(i<segs.length-1)acc+=Math.hypot(segs[i+1][0]-x,segs[i+1][1]-z);if(i>0){const a=(i-1)*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.renderOrder=1;scene.add(m);return m}
function groundDisc(cx,cz,r,mat,ts=4,lift=.07,seg=40,rings=8){const pos=[],uv=[],idx=[];pos.push(cx,H(cx,cz)+lift,cz);uv.push(cx/ts,cz/ts);
 for(let k=1;k<=rings;k++)for(let i=0;i<seg;i++){const a=i/seg*6.2832,rr=r*k/rings,x=cx+Math.cos(a)*rr,z=cz+Math.sin(a)*rr;pos.push(x,H(x,z)+lift,z);uv.push(x/ts,z/ts)}
 for(let i=0;i<seg;i++)idx.push(0,1+(i+1)%seg,1+i);for(let k=1;k<rings;k++){const a0=1+(k-1)*seg,a1=1+k*seg;for(let i=0;i<seg;i++){const j=(i+1)%seg;idx.push(a0+i,a0+j,a1+i,a0+j,a1+j,a1+i)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.renderOrder=1;scene.add(m);return m}
const gmat=(id,col)=>{const m=pbr(id,1,{mat:{roughness:.95}});m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2;if(col)m.color=new THREE.Color(col);return reg(m)};

// ---- yapı üreticileri (kapalı gövde, gerçek çatı, baca, kepenkli pencere) ----
function gable(g,w,d,y,rise,over,mat){const half=w/2+over,slope=Math.hypot(half,rise),ang=Math.atan2(rise,half);
 for(const s of [-1,1]){const r=mesh(uvBox(slope,.28,d+over*2,2),mat,s*half/2,y+rise/2,0,0,g);r.rotation.z=-s*ang}
 const tri=new THREE.Shape();tri.moveTo(-w/2,0);tri.lineTo(w/2,0);tri.lineTo(0,rise*.97);tri.lineTo(-w/2,0);const tg=new THREE.ExtrudeGeometry(tri,{depth:.2,bevelEnabled:false});const uv=tg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2.2,uv.getY(i)/2.2);
 for(const s of [-1,1]){const m_=mesh(tg,MAT.plaster,0,y,s*(d/2)-(s>0?.2:0),0,g)}
 mesh(uvBox(.3,.3,d+over*2+.1,1),MAT.wood,0,y+rise+.05,0,0,g)}
function timber(g,w,h,y,zf,rot=0){// cephe kirişleri: dikmeler + çapraz destek
 const f=new THREE.Group();f.position.set(0,0,zf);f.rotation.y=rot;g.add(f);const n=Math.max(2,Math.round(w/2.2));
 for(let i=0;i<=n;i++)mesh(uvBox(.22,h,.12,1),MAT.dark,-w/2+i*w/n,y+h/2,.02,0,f);mesh(uvBox(w+.1,.22,.12,1),MAT.dark,0,y+.11,.02,0,f);mesh(uvBox(w+.1,.22,.12,1),MAT.dark,0,y+h-.11,.02,0,f);
 for(let i=0;i<n;i+=2){const L=Math.hypot(w/n,h-.4);const b=mesh(uvBox(.16,L,.1,1),MAT.dark,-w/2+(i+.5)*w/n,y+h/2,.03,0,f);b.rotation.z=Math.atan2(w/n,h-.4)*(i%4?1:-1)}}
function windowAt(g,x,y,z,ry){const f=new THREE.Group();f.position.set(x,y,z);f.rotation.y=ry;g.add(f);mesh(uvBox(1.1,1.2,.12,1),MAT.dark,0,0,0,0,f);mesh(uvBox(1.35,.14,.22,1),MAT.wood,0,-.67,.06,0,f);
 for(const s of [-1,1]){const sh=mesh(uvBox(.55,1.2,.07,1),MAT.door,s*.86,0,.08,0,f);sh.rotation.y=s*.5}}
function mhouse(x,z,ry,w,d,stories,opt={}){const g=new THREE.Group();g.position.set(x,H(x,z),z);g.rotation.y=ry;scene.add(g);
 mesh(uvBox(w+.6,.9,d+.6,2),MAT.bstone,0,.15,0,0,g);const h1=3.2;let y=.6;
 mesh(uvBox(w,h1,d,2.4),opt.stone?MAT.bstone:MAT.stone,0,y+h1/2,0,0,g);
 mesh(uvBox(1.7,2.5,.16,1.2),MAT.door,0,y+1.25,d/2+.05,0,g);mesh(uvBox(2.2,.26,.36,1),MAT.wood,0,y+2.62,d/2+.12,0,g);for(const s of [-1,1])mesh(uvBox(.24,2.7,.3,1),MAT.wood,s*1,y+1.35,d/2+.1,0,g);
 for(const s of [-1,1])if(w>7)windowAt(g,s*w*.3,y+1.7,d/2+.06,0);windowAt(g,0,y+1.7,-d/2-.06,Math.PI);
 y+=h1;for(let s=1;s<stories;s++){const h2=2.9;mesh(uvBox(w+.5,h2,d+.5,2.2),MAT.plaster,0,y+h2/2,0,0,g);mesh(uvBox(w+.7,.3,d+.7,1),MAT.wood,0,y+.05,0,0,g);
  timber(g,w+.5,h2,y,d/2+.26);timber(g,w+.5,h2,y,-d/2-.26,Math.PI);for(const s2 of [-1,1])windowAt(g,s2*w*.25,y+1.5,d/2+.32,0);y+=h2}
 const ow=stories>1?w+.5:w;gable(g,ow,stories>1?d+.5:d,y,Math.max(2.2,ow*.42),.75,MAT.roof);
 if(opt.chimney!==false){mesh(uvBox(1,3.2,1,1),MAT.bstone,ow*.28,y+1.9,-d*.15,0,g);mesh(uvBox(1.25,.25,1.25,1),MAT.stone,ow*.28,y+3.5,-d*.15,0,g)}
 if(opt.sign)signBoard(g,w/2+.2,y-1,d/2+.6,opt.sign,opt.signCol);
 COL.push({x,z,hw:w/2+.35,hd:d/2+.35,ry});return g}
function signBoard(g,x,y,z,txt,col='#2a1a0c'){const c=document.createElement('canvas');c.width=256;c.height=96;const k=c.getContext('2d');k.fillStyle=col;k.fillRect(0,0,256,96);k.strokeStyle='#8a6a3e';k.lineWidth=6;k.strokeRect(4,4,248,88);
 k.fillStyle='#e8cf8f';k.font='700 34px KCinzel, Cinzel, serif';k.textAlign='center';k.textBaseline='middle';k.fillText(txt,128,50);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.82),new THREE.MeshStandardMaterial({map:t,roughness:.8}));m.position.set(x-.1,y,z);m.rotation.y=Math.PI/2.6;g.add(m);
 const arm=mesh(uvBox(1.6,.12,.12,1),MAT.dark,x-.6,y+.55,z-.2,0,g)}
function forge(b){const g=new THREE.Group();g.position.set(b.x,H(b.x,b.z),b.z);g.rotation.y=b.ry;scene.add(g);const {w,d}=b;
 mesh(uvBox(w+.6,.5,d+.6,2),MAT.bstone,0,0,0,0,g);mesh(uvBox(w,3.4,.5,2),MAT.bstone,0,1.9,-d/2+.25,0,g);for(const s of [-1,1])mesh(uvBox(.5,3.4,d,2),MAT.bstone,s*(w/2-.25),1.9,0,0,g);
 for(const s of [-1,1])mesh(uvBox(.4,3.6,.4,1),MAT.wood,s*(w/2-.3),1.9,d/2-.2,0,g);mesh(uvBox(w+.2,.4,.45,1),MAT.wood,0,3.7,d/2-.2,0,g);gable(g,w,d,3.6,2.4,.8,MAT.roof);
 mesh(uvBox(2.4,1.2,1.8,1),MAT.bstone,-w*.25,.9,-d/2+1.4,0,g);mesh(uvBox(1.4,6.5,1.4,1),MAT.bstone,-w*.25,4.2,-d/2+1.2,0,g);
 const an=new THREE.Group();an.position.set(w*.12,0,.6);g.add(an);mesh(uvBox(.5,.8,.5,1),MAT.wood,0,.65,0,0,an);mesh(uvBox(1.1,.32,.42,1),MAT.dark,0,1.2,0,0,an);mesh(uvBox(.5,.2,.3,1),MAT.dark,.68,1.26,0,0,an);
 const fl=new THREE.PointLight(0xff7a2a,10,10,2);g.add(fl);fl.position.set(-w*.25,1.6,-d/2+2.2);FIRES.push(fl);const wp=new THREE.Vector3();g.updateMatrixWorld(true);fl.getWorldPosition(wp);EMB.push(wp.clone());
 for(let i=0;i<2;i++)mesh(uvBox(.9,.9,.9,1),MAT.wood,w*.35,.95,-d*.2+i*1.1,0,g);
 const b2=COL;b2.push({x:b.x,z:b.z,r:Math.min(w,d)/2+.4})}
function stable(b){const g=new THREE.Group();g.position.set(b.x,H(b.x,b.z),b.z);g.rotation.y=b.ry;scene.add(g);const {w,d}=b;
 mesh(uvBox(w,.4,d,2),MAT.wood,0,.2,0,0,g);mesh(uvBox(w,3,.3,2),MAT.wood,0,1.7,-d/2,0,g);for(const s of [-1,1])mesh(uvBox(.3,3,d,2),MAT.wood,s*w/2,1.7,0,0,g);
 const n=5;for(let i=0;i<=n;i++){mesh(uvBox(.35,3.4,.35,1),MAT.wood,-w/2+i*w/n,1.7,d/2-.2,0,g);if(i<n)mesh(uvBox(.12,1.2,d-.6,1),MAT.wood,-w/2+(i+1)*w/n,.9,0,0,g)}
 gable(g,w,d,3.3,2,.7,MAT.roof);for(let i=0;i<4;i++)mesh(uvBox(1.2,.7,.9,1),MAT.plaster,-w/2+1.4+i*3.2,.6,-d/2+.9,0,g);
 // çit
 for(let i=0;i<=8;i++){const x=-w/2+i*w/8;mesh(uvBox(.18,1.2,.18,1),MAT.wood,x,.6,d/2+5,0,g)}mesh(uvBox(w,.14,.1,1),MAT.wood,0,.95,d/2+5,0,g);mesh(uvBox(w,.14,.1,1),MAT.wood,0,.5,d/2+5,0,g);
 COL.push({x:b.x,z:b.z,hw:w/2+.3,hd:d/2+.3,ry:b.ry})}
function tower(b){const g=new THREE.Group();g.position.set(b.x,H(b.x,b.z),b.z);scene.add(g);const cg=new THREE.CylinderGeometry(3.2,3.6,11,16);const uv=cg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*5,uv.getY(i)*3);
 mesh(cg,MAT.bstone,0,5.4,0,0,g);mesh(new THREE.CylinderGeometry(3.8,3.8,.8,16),MAT.stone,0,11.2,0,0,g);for(let i=0;i<10;i++){const a=i/10*6.283;mesh(uvBox(1,1,.6,1),MAT.stone,Math.sin(a)*3.4,12.1,Math.cos(a)*3.4,a,g)}
 const d=mesh(uvBox(1.6,2.6,.2,1),MAT.door,0,1.6,3.45,0,g);const t=b.ry;g.rotation.y=t;COL.push({x:b.x,z:b.z,r:4})}
function gateHouse(x,z,ry){const g=new THREE.Group();g.position.set(x,H(x,z),z);g.rotation.y=ry;scene.add(g);
 for(const s of [-1,1]){mesh(uvBox(3,8,3.4,2),MAT.bstone,s*4.2,4,0,0,g);mesh(uvBox(3.4,.6,3.8,1),MAT.stone,s*4.2,8.2,0,0,g);for(let i=0;i<3;i++)mesh(uvBox(.8,.8,.6,1),MAT.stone,s*4.2-1+i,8.9,1.6,0,g)}
 mesh(uvBox(5.4,2,3.4,2),MAT.bstone,0,7,0,0,g);const sh=new THREE.Shape();sh.moveTo(-2.7,0);sh.lineTo(2.7,0);sh.lineTo(2.7,1.2);sh.quadraticCurveTo(0,2.4,-2.7,1.2);sh.lineTo(-2.7,0);
 for(const s of [-1,1]){const dr=mesh(uvBox(2.4,5.2,.18,1),MAT.door,s*3.3,2.6,1.8,0,g);dr.rotation.y=s*1.2}
 for(const s of [-1,1])COL.push({x:x+Math.cos(ry)*s*4.2,z:z-Math.sin(ry)*s*4.2,r:1.9})}
function stall(x,z,ry,col){const g=new THREE.Group();g.position.set(x,H(x,z),z);g.rotation.y=ry;scene.add(g);mesh(uvBox(3.4,.2,2.2,1),MAT.wood,0,.1,0,0,g);
 for(const [a,b] of [[-1.5,-.95],[1.5,-.95],[-1.5,.95],[1.5,.95]])mesh(uvBox(.14,2.6,.14,1),MAT.wood,a,1.3,b,0,g);mesh(uvBox(3.2,.9,1.6,1),MAT.wood,0,.55,.2,0,g);
 const cm=reg(new THREE.MeshStandardMaterial({color:col,roughness:.9,side:THREE.DoubleSide}));const c=new THREE.Mesh(new THREE.PlaneGeometry(3.8,2.6,6,1),cm);const p=c.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*2)*.06);c.geometry.computeVertexNormals();
 c.rotation.x=-Math.PI/2+.32;c.position.set(0,2.7,0);c.castShadow=true;g.add(c);for(let i=0;i<4;i++){const k=mesh(uvBox(.5,.4,.5,1),MAT.plaster,-1.1+i*.75,1.2,.2,0,g)}COL.push({x,z,r:1.8})}
function fountain(x,z){const g=new THREE.Group();g.position.set(x,H(x,z),z);scene.add(g);mesh(new THREE.CylinderGeometry(4,4.3,.9,8),MAT.stone,0,.45,0,0,g);mesh(new THREE.CylinderGeometry(3.6,3.6,.92,8),MAT.dark,0,.47,0,0,g);
 const wm=reg(new THREE.MeshStandardMaterial({color:0x2a4a5a,roughness:.08,metalness:.3,transparent:true,opacity:.86}));const w=new THREE.Mesh(new THREE.CircleGeometry(3.55,8),wm);w.rotation.x=-Math.PI/2;w.position.y=.82;g.add(w);CITY.water=w;
 mesh(new THREE.CylinderGeometry(.5,.7,2.6,10),MAT.stone,0,1.6,0,0,g);mesh(new THREE.CylinderGeometry(1.5,.6,.5,10),MAT.stone,0,2.9,0,0,g);mesh(new THREE.CylinderGeometry(.25,.35,1,8),MAT.stone,0,3.5,0,0,g);COL.push({x,z,r:4.4});CITY.fx=[x,z]}
function dummy(x,z){const g=new THREE.Group();g.position.set(x,H(x,z),z);g.rotation.y=R(0,6);scene.add(g);mesh(new THREE.CylinderGeometry(.12,.14,2.2,8),MAT.wood,0,1.1,0,0,g);mesh(uvBox(1.5,.12,.12,1),MAT.wood,0,1.6,0,0,g);
 const sm=reg(new THREE.MeshStandardMaterial({color:0x8a7650,roughness:1}));const s=new THREE.Mesh(new THREE.CylinderGeometry(.35,.32,.9,10),sm);s.position.y=1.5;s.castShadow=true;g.add(s);const h=new THREE.Mesh(new THREE.SphereGeometry(.26,10,8),sm);h.position.y=2.2;g.add(h);COL.push({x,z,r:.5})}

buildVillage=async function(){say('Kut Kasabası kuruluyor…');COL.length=0;
 MAT={stone:pbr('japanese_stone_wall'),bstone:pbr('mossy_rock'),wood:pbr('medieval_wood'),plaster:pbr('clay_plaster'),roof:pbr('grey_roof_tiles',1,{mat:{roughness:1}}),door:pbr('hinoki_planks'),
  dark:new THREE.MeshStandardMaterial({color:0x1d1611,roughness:.9}),ridge:new THREE.MeshStandardMaterial({color:0x26282a,roughness:.55,metalness:.2}),lacq:pbr('medieval_wood')};
 const V=VILLAGE;
 // zemin: taş meydan, taş caddeler, toprak yan yollar, ahır çamuru, pazar ahşap zeminleri
 const cob=gmat('cobblestone_floor_08'),dirt=gmat('rocky_trail_02','#b8a890'),mud=gmat('brown_mud_leaves_01','#8a7a68');
 groundDisc(V.x,V.z,16,cob,3.2);for(const [r,t] of GATES)groundStrip([ANG(14,t),ANG(r+8,t)],5.5,cob,3.2);
 for(const k in CITY.b){const b=CITY.b[k];if(k==='kule')continue;const [dx,dz]=b.door;const t=Math.atan2(dx-V.x,dz-V.z);groundStrip([[dx,dz],ANG(15,t)],2.8,dirt,3)}
 for(const s of SMALL){const [x,z]=ANG(s[0]-s[3]/2-2.6,s[1]);groundStrip([[x,z],ANG(15,s[1])],2.2,dirt,3)}
 {const b=CITY.b.ahir;groundDisc(b.door[0],b.door[1],6.5,mud,3,.08,28,5)}
 groundStrip([ANG(46,1.6),ANG(80,1.75),ANG(120,1.95)],4,dirt,3);groundStrip([ANG(48,3.14),ANG(78,3.05)],4,dirt,3);groundStrip([ANG(46,-1.57),ANG(76,-1.5)],4,dirt,3);groundStrip([ANG(48,0),ANG(82,.1)],4,dirt,3);
 // yapılar
 const B=CITY.b;mhouse(B.han.x,B.han.z,B.han.ry,B.han.w,B.han.d,2,{sign:'HAN',signCol:'#3a1a10'});forge(B.demirci);
 mhouse(B.silah.x,B.silah.z,B.silah.ry,B.silah.w,B.silah.d,2,{sign:'SİLAHÇI'});mhouse(B.zirh.x,B.zirh.z,B.zirh.ry,B.zirh.w,B.zirh.d,2,{sign:'ZIRHÇI'});
 mhouse(B.iksir.x,B.iksir.z,B.iksir.ry,B.iksir.w,B.iksir.d,1,{sign:'İKSİRCİ',signCol:'#14281c'});mhouse(B.depo.x,B.depo.z,B.depo.ry,B.depo.w,B.depo.d,1,{stone:1,sign:'DEPO',chimney:false});
 stable(B.ahir);tower(B.kule);for(const s of SMALL){const b=place('ev'+s[1],...s);mhouse(b.x,b.z,b.ry,b.w,b.d,RI(1,2))}
 for(const [r,t] of GATES){const [x,z]=ANG(r,t);gateHouse(x,z,t)}
 // surlar: kapılar arasında dört yay
 for(let i=0;i<4;i++){const t0=GATES[i][1]+.16,t1=GATES[(i+1)%4][1]-.16;let a=t0,b=t1;if(b<a)b+=Math.PI*2;const pts=[];for(let k=0;k<=8;k++){const t=a+(b-a)*k/8;pts.push(ANG(i%2?47:46,t))}wallRun(pts,3.2)}
 fountain(V.x,V.z);[.32,1.02,1.9,2.6,3.55,4.25].forEach((t,i)=>{const [x,z]=ANG(12.2,t);stall(x,z,t+Math.PI,[0x7a2a1e,0x2a4a6a,0x6a5a2a,0x3a5a3a,0x5a2a4a,0x7a4a1e][i])});
 {const e=CITY.b.egitim;const [cx,cz]=ANG(30,5.62);groundDisc(cx,cz,9,dirt,3,.08,30,5);for(let i=0;i<5;i++){const a=i/5*6.28;dummy(cx+Math.cos(a)*5,cz+Math.sin(a)*5)}for(let i=0;i<20;i++){const a=i/20*6.283;mesh(uvBox(.16,1,.16,1),MAT.wood,cx+Math.cos(a)*9.5,H(cx+Math.cos(a)*9.5,cz+Math.sin(a)*9.5)+.5,cz+Math.sin(a)*9.5,0)}}
 const PR={};for(const id of ['wooden_barrels_01','wooden_crate_02','wooden_lantern_01','wooden_bucket_01','treasure_chest'])PR[id]=await modelLOD(id,[38,110]);
 const put=(id,x,z,ry=0,s=1)=>PR[id].add(M4(x,H(x,z),z,ry,s));
 for(const k of ['silah','zirh','iksir','depo']){const b=CITY.b[k];const sx=Math.cos(b.ry),sz=-Math.sin(b.ry);put('wooden_crate_02',b.door[0]+sx*2.6,b.door[1]+sz*2.6,b.ry);put('wooden_barrels_01',b.door[0]-sx*2.8,b.door[1]-sz*2.8,b.ry+1)}
 {const b=CITY.b.depo;for(let i=0;i<3;i++)put('wooden_crate_02',b.x+Math.cos(b.ry)*(b.w/2+1.2),b.z-Math.sin(b.ry)*(b.w/2+1.2)+i*1.1-1,R(0,6))}
 {const b=CITY.b.demirci;put('wooden_bucket_01',b.door[0]+1.5,b.door[1]);put('treasure_chest',b.x,b.z,b.ry,1)}
 for(const [r,t] of GATES)for(const s of [-1,1]){const [x,z]=ANG(r-4,t+s*.09);put('wooden_lantern_01',x,z,0,1.4)}
 for(let i=0;i<8;i++){const t=i/8*6.283+.39;const [x,z]=ANG(16.5,t);put('wooden_lantern_01',x,z,t,1.3)}
 for(const k in PR)PR[k].finalize();
 for(const [lr,lt,i,dd] of [[0,0,10,14],[16.5,.39,5,9],[16.5,3.53,5,9],[44,Math.PI/2,5,9]]){const [x,z]=lr?ANG(lr,lt):[V.x,V.z];const l=new THREE.PointLight(0xff9a4a,i,dd,2);l.position.set(x,H(x,z)+(lr?1.5:3),z);scene.add(l);FIRES.push(l)}};
bridge=function(){const z=31,cx=riverX(z),span=34,w=7;const shape=new THREE.Shape();const hh=8.5;shape.moveTo(-span/2-5,-3);shape.lineTo(span/2+5,-3);shape.lineTo(span/2+5,hh);shape.lineTo(-span/2-5,hh);shape.lineTo(-span/2-5,-3);
 const hole=new THREE.Path();hole.moveTo(-span/2+2,-3.2);hole.lineTo(span/2-2,-3.2);hole.absarc(0,-3.2,span/2-2,0,Math.PI,false);shape.holes.push(hole);
 const g=new THREE.ExtrudeGeometry(shape,{depth:w,bevelEnabled:false});const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3,uv.getY(i)/3);const b=new THREE.Mesh(g,reg(MAT.stone));b.position.set(cx,waterY(z)-hh+1.6+.4,z-w/2);b.rotation.y=0;b.castShadow=b.receiveShadow=true;scene.add(b)};
// devriye ve muhafız duruşu, çeşme suyu dalgası
{const prev=tickNpcs;tickNpcs=function(dt){for(const n of NPCS){if(!n.patrol||!n.an||!n.o3)continue;const [tx,tz]=n.patrol[n.pi];const dx=tx-n.x,dz=tz-n.z,d=Math.hypot(dx,dz);
 if(d<.35){n.pi=(n.pi+1)%n.patrol.length;n.wait=R(1.2,3);n.an.loop('idle')}
 else if((n.wait||0)>0){n.wait-=dt;n.an.loop('idle')}
 else{const step=Math.min(d,1.45*dt),x=n.x+dx/d*step,z=n.z+dz/d*step;if(walkable(x,z)){n.x=x;n.z=z;n.f=Math.atan2(dx,dz);n.an.loop('walk',.8)}else{n.pi=(n.pi+1)%n.patrol.length;n.wait=1.4;n.an.loop('idle')}}
 n.o3.position.set(n.x,gY(n.x,n.z),n.z);n.o3.rotation.y=n.f}
 prev(dt);if(CITY.water)CITY.water.position.y=.82+Math.sin(now*2)*.015}}
{const _b=buildNpcs;buildNpcs=function(){_b();scene.traverse(o=>{});for(const n of NPCS){if(!n.an)continue;let root=null;n.an.c.mixer&&(root=n.an.c.mixer.getRoot());n.o3=root&&root.parent&&root.parent.type==='Group'?root.parent:root;if(n.guard&&root){const pp=partsByShape(root);if(pp.sword)pp.sword.visible=true;if(pp.shield)pp.shield.visible=true}}}}

/* ---- depo: 40 yuvalık kişisel saklama ---- */
function openDepot(){P.depot=P.depot||[];openSys('depot')}
{const _r=renderSysBody;renderSysBody=function(){if(sysKind!=='depot')return _r();if($('#wSys').hidden)return;P.depot=P.depot||[];
 $('#sysT').textContent='Depo';$('#sysBd').innerHTML=`<p class="k-note">Eşyaya tıklayarak depo ile çanta arasında taşı. Depo ${P.depot.length}/40 · Çanta ${P.inv.length}/${INV_N}</p>
 <h4 class="k-sub">Depo</h4><div class="k-grid">${Array.from({length:40},(_,i)=>{const it=P.depot[i];return`<div class="slot" ${it?`data-dep="${i}"`:''}>${it?slotHTML(it):''}</div>`}).join('')}</div>
 <h4 class="k-sub">Çanta</h4><div class="k-grid">${P.inv.map((it,i)=>`<div class="slot" data-dinv="${i}">${slotHTML(it)}</div>`).join('')}</div>`}}
document.addEventListener('click',e=>{const a=e.target.closest('[data-dep]'),b=e.target.closest('[data-dinv]');if(!a&&!b)return;if(!nearNpc('depocu')){log('Depoya erişmek için Depocu Hasan\'ın yanına git.','#ff8a70');return}
 if(a){if(P.inv.length>=INV_N){log('Çanta dolu.','#ff8a70');return}P.inv.push(P.depot.splice(+a.dataset.dep,1)[0])}else{if(P.depot.length>=40){log('Depo dolu.','#ff8a70');return}P.depot.push(P.inv.splice(+b.dataset.dinv,1)[0])}playSnd('loot');refreshWins();renderSysBody();save()});
window.__city=()=>JSON.stringify(Object.fromEntries(Object.entries(CITY.b).slice(0,9).map(([k,b])=>[k,[b.x|0,b.z|0]])));
window.__goNpc=id=>{const n=NPCS.find(x=>x.id===id);P.x=n.x+Math.sin(n.f)*2.5;P.z=n.z+Math.cos(n.f)*2.5;P.y=gY(P.x,P.z);face=Math.atan2(n.x-P.x,n.z-P.z);return [n.x|0,n.z|0]};
