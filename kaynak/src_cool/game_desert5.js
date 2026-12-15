/* =================== KUMHİSAR 5 — lisanslı profesyonel canavar modelleri (Sketchfab, CC-BY) ===================
   Akrep, kobra, golem, iskelet, örümcek, kum solucanı ve deve/tilki çevre hayvanları gerçek modellerle değiştirildi.
   Seviye, TP, düşüş ve savaş kayıtları korunur; yalnızca görünüm (model, kaplama tonu, boy, takılar) değişir. */
const KMOD={};
const KMODF={scorpion:'mon_scorpion',cobra:'mon_cobra',golem:'mon_golem',skeleton:'mon_skeleton',spider:'mon_spider',sandworm:'mon_sandworm',camel:'crit_camel',fennec:'crit_fennec'};
function kAlias(g){const A=g.animations,has=n=>A.some(c=>c.name===n),cp=(n,src)=>{const s=A.find(c=>c.name===src);if(s&&!has(n)){const c=s.clone();c.name=n;A.push(c)}};
 cp('run','walk');cp('walk','idle');cp('atk2','atk1');cp('atk3','atk1');return g}
{const _ln=loadNpcModels;loadNpcModels=async function(){await _ln();await Promise.all(Object.entries(KMODF).map(async([k,f])=>{try{KMOD[k]=kAlias(await loadChar(f))}catch(e){console.warn('model',f,e)}}))}}
const kTint=(col,o={})=>m=>{const n=o.rock?new THREE.MeshStandardMaterial():m.clone();n.color=(n.color||new THREE.Color(1,1,1)).clone().multiply(new THREE.Color(col));if(o.mul)n.color.setRGB(o.mul[0],o.mul[1],o.mul[2]);n.metalness=Math.min(n.metalness||0,o.metal??.15);n.roughness=Math.max(n.roughness??.7,o.rough??.55);
 if(o.rock){n.vertexColors=false;n.color=new THREE.Color(col);n.map=tex('cliff_side','diff',1,true);n.normalMap=tex('cliff_side','nor',1);n.roughness=.92}if(o.em){n.emissive=new THREE.Color(o.em);n.emissiveMap=ktex('cracks');n.emissiveIntensity=o.ei||1}n.userData.baseEm=n.emissive?n.emissive.clone():new THREE.Color(0);return reg(n)};
function crownM(s=1){const g=new THREE.Group();const G=KMATS.gold();for(let i=0;i<7;i++){const a=i/7*Math.PI*2;g.add(kMesh(new THREE.ConeGeometry(.05*s,.28*s,5),G,Math.cos(a)*.16*s,.1*s,Math.sin(a)*.16*s))}g.add(kMesh(new THREE.TorusGeometry(.17*s,.03*s,6,18),G,0,0,0,Math.PI/2));return g}
const KGLB={
 zakrep:{m:'scorpion',h:.75,tint:0xe8c070},zirhliakrep:{m:'scorpion',h:.85,tint:0x6a4a34,rough:.45},
 kumyilan:{m:'cobra',h:.2,tint:0xe0c890,mul:[2.6,2.15,1.5]},engerek:{m:'cobra',h:.22,tint:0xa88858,mul:[1.9,1.55,1.1],dress:ch=>attachTo(ch,/head/i,hornPair(0x3a2a1a),[0,.02,0],[0,0,0],.6)},kobra:{m:'cobra',h:.28,tint:0x6a7060},
 golem:{m:'golem',h:2.6,tint:0xe8c898,rock:1},colorumcek:{m:'spider',h:1,tint:0xb8946a,dy:1.0},iskelet:{m:'skeleton',h:1.9,tint:0xf0e6d0},solucan:{m:'sandworm',h:5.5,tint:0xe8c898}};
const KGLBB={skarath:{m:'scorpion',h:.9,tint:0x8a4a2a,rough:.4,dress:ch=>{const b=ch.obj.getObjectByProperty('isBone',true);if(b)attachTo(ch,/./,crownM(1),[0,.2,0])}},
 nefara:{m:'cobra',h:.32,tint:0x2a3a30,dress:ch=>attachTo(ch,/head/i,crownM(.9),[0,.08,0])},ghorak:{m:'golem',h:2.8,tint:0x9a7050,rock:1,em:0xff6a10,ei:1.4}};
// yeni canavar: Kum Solucanı (Kum Devleri Ovası çevresindeki kumullar)
DMON.solucan={n:'Kum Solucanı',lvl:26,kind:'glb',m:[1.5,1.2,1.2,1.3],spd:5,size:1,z:[300,470,110],cnt:6,v:'boss',mat:'kum_kristali',sk:'Kumdan Fırlayış'};
{const d=DMON.solucan,st=kStat(d.lvl,d.m);const [zx,zz]=KC(d.z[0],d.z[1]);const def={name:d.n,model:'proc',lvl:d.lvl,...st,spd:d.spd,size:d.size,aggro:14,count:d.cnt,zx,zz,zr:d.z[2],skill:d.sk,sMult:2.2,sCd:8,color:'#c8a060',shape:'q'};DEF.monsters.solucan=def;CFG.monsters.solucan=Object.assign({},def,CFG.monsters.solucan&&CFG.monsters.solucan.lvl===d.lvl?CFG.monsters.solucan:{});ZMAT.solucan=d.mat}
{const _cf=charFor;charFor=function(kind,c,type){const g=kind==='boss'?KGLBB[type]:KGLB[type];if(g&&KMOD[g.m]){try{const ch=makeChar(KMOD[g.m],g.h,kTint(g.tint,g));if(g.dress)g.dress(ch);if(g.dy){const w=new THREE.Group();w.add(ch.obj);ch.obj.position.y=g.dy;ch.obj=w}ch.obj.scale.multiplyScalar(c.size||1);ch.kd=(kind==='boss'?DBOSS:DMON)[type];ch.glb=1;return ch}catch(e){console.warn('glb char',type,e)}}return _cf(kind,c,type)}}
// ölüm klibi olmayan modeller: yere yığılma (yan yatıp hafifçe gömülme)
const KFALL=[];{const _k=kill;kill=function(e){_k(e);if(e.ch&&e.ch.glb&&!e.ch.acts.death&&e.obj){KFALL.push({o:e.obj,t:0,r0:e.obj.rotation.z,y0:e.obj.position.y})}}}
{const _u=update;update=function(dt){_u(dt);for(let i=KFALL.length-1;i>=0;i--){const f=KFALL[i];f.t+=dt;const k=Math.min(1,f.t/.7);f.o.rotation.z=f.r0+k*k*1.45;f.o.position.y=f.y0-k*.15;if(f.t>3)KFALL.splice(i,1)}}}
// çevre hayvanları: deve ve tilki gerçek modelle
{const _bc=buildCritters;buildCritters=function(){const r=_bc.apply(this,arguments);for(const c of KCR){const m=c.k==='deve'?'camel':c.k==='tilki'?'fennec':null;if(!m||!KMOD[m])continue;
  try{scene.remove(c.ch.obj);const ch=makeChar(KMOD[m],m==='camel'?2.2:.45,mm=>reg(mm.clone()));ch.an=new Anim(ch);ch.obj.position.copy(c.ch.obj.position);scene.add(ch.obj);c.ch=ch;ch.an.loop(m==='fennec'?'walk':'idle')}catch(e){console.warn(e)}}return r}}
// heykeller: akrep ve kobra heykelleri de gerçek modelden, taş kaplamayla
{const _ks=kStatue;kStatue=function(key,lx,lz,ry,sc,mat,pose,t){const g=KGLB[key];if(!g||!KMOD[g.m])return _ks(key,lx,lz,ry,sc,mat,pose,t);const [x,z]=KL(lx,lz);const ch=makeChar(KMOD[g.m],g.h*sc*1.4,()=>mat);kPose(ch,KMOD[g.m],pose==='roar'?'atk1':'idle',.6);
  ch.obj.position.set(x,H(x,z)+.5*sc,z);ch.obj.rotation.y=ry;const ped=base3(x,z,ry);dBox(ped,2.2*sc,.5*sc,2.8*sc,dMats().sandD,0,.25*sc,0,2);scene.add(ch.obj);COL.push({x,z,r:1.3*sc});return ch}}
