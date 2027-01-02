
/* =================== NADİRLİK, DÜŞÜRME, YERDEKİ EŞYA =================== */

// beceri kitapları, sandıklar, malzemeler: tek bir merkezi tanım
const MATDEF={
 change:{n:'Efsun Değiştirme',c:'#9fd0ff',d:'Eşyanın efsunlarını yeniden belirler.'},
 add:{n:'Efsun Ekleme',c:'#9fd0ff',d:'Boş yuvaya yeni efsun ekler.'},
 protect:{n:'Koruma Tılsımı',c:'#f3d36a',d:'Geliştirmede eşyanın yanmasını önler.'},
 upstone:{n:'Demirci Taşı',c:'#d8c48a',d:'+4 ve üzeri geliştirmelerde gerekir.'},
 claw:{n:'Ucube Pençesi',c:'#c9b8a0',d:'Çorak Ucubelerinden. Geliştirme malzemesi.'},
 hide:{n:'Dev Derisi',c:'#c9b8a0',d:'Yağmacı Devlerden. Geliştirme malzemesi.'},
 bone:{n:'Kemik Tozu',c:'#e8e2d2',d:'Kemik Kemirenlerden. Geliştirme malzemesi.'},
 shade:{n:'Gölge Özü',c:'#b49ad8',d:'Gölge İblislerinden. Geliştirme malzemesi.'},
 frost:{n:'Buz Kristali',c:'#9fd8ff',d:'Kar Devlerinden. Geliştirme malzemesi.'},
 book0:{n:'Kitap: Kılıç Fırtınası',c:'#f3c240',d:'Savaşçı. Kılıç Fırtınası yeteneğini 1 kademe geliştirir.',book:0},
 book1:{n:'Kitap: Hücum',c:'#f3c240',d:'Savaşçı. Hücum yeteneğini 1 kademe geliştirir.',book:1},
 book2:{n:'Kitap: Kut Kalkanı',c:'#f3c240',d:'Savaşçı. Kut Kalkanı yeteneğini 1 kademe geliştirir.',book:2},
 book3:{n:'Kitap: Gök Yarığı',c:'#f3c240',d:'Savaşçı. Gök Yarığı yeteneğini 1 kademe geliştirir.',book:3},
 chest_alkarisi:{n:'Alkarısı Sandığı',c:'#ff9a5a',d:'Alkarısı\'ndan düşer. Açınca nadir ödüller verir.',chest:'alkarisi'},
 chest_tepegoz:{n:'Tepegöz Sandığı',c:'#ff9a5a',d:'Tepegöz\'den düşer. Açınca nadir ödüller verir.',chest:'tepegoz'}
};
const ZMAT={bozkurt:'claw',domuz:'hide',kemik:'bone',orumcek:'shade',golem:'frost'};
const LOOT_DEF={
 levelDiff:{freeGap:5,stepPct:15,minMult:10,aboveBonusPct:3,aboveMaxPct:30},
 pickRange:4,despawn:150,maxGround:160,pity:{on:true,stepPct:8,maxPct:100},
 tables:{
  mob:{gold:1,rolls:[{cat:'equip',ch:9,rar:[78,18,4,0,0,0,0],plus:[86,11,3]},{cat:'potion',ch:16,min:1,max:2},{cat:'zmat',ch:14,min:1,max:2},{cat:'mat',id:'change',ch:3},{cat:'mat',id:'add',ch:1.5},{cat:'book',ch:.4}]},
  seal:{gold:1.6,rolls:[{cat:'book',ch:32,pity:true},{cat:'equip',ch:55,rar:[30,42,20,7,1,0,0],plus:[55,32,13]},{cat:'mat',id:'change',ch:60,min:1,max:3},{cat:'mat',id:'add',ch:35,min:1,max:2},{cat:'mat',id:'protect',ch:12},{cat:'mat',id:'upstone',ch:45,min:1,max:3},{cat:'zmat',ch:80,min:2,max:5},{cat:'potion',ch:50,min:2,max:4}]},
  boss:{gold:1,rolls:[{cat:'chest',ch:100},{cat:'equip',ch:100,n:2,rar:[0,25,40,25,8,2,0],plus:[25,35,25,15]},{cat:'book',ch:70,n:2},{cat:'mat',id:'upstone',ch:100,min:3,max:6},{cat:'zmat',ch:100,min:4,max:8}]}},
 chests:{
  alkarisi:{gold:[3000,6000],rolls:[{cat:'equip',ch:100,n:2,rar:[0,10,45,33,10,2,0],plus:[20,35,30,15]},{cat:'book',ch:80,n:2},{cat:'mat',id:'change',ch:100,min:3,max:6},{cat:'mat',id:'add',ch:80,min:2,max:4},{cat:'mat',id:'protect',ch:50,min:1,max:2},{cat:'mat',id:'upstone',ch:100,min:4,max:8}]},
  tepegoz:{gold:[9000,16000],rolls:[{cat:'equip',ch:100,n:3,rar:[0,0,35,40,18,6,1],plus:[10,30,35,25]},{cat:'book',ch:100,n:3},{cat:'mat',id:'change',ch:100,min:5,max:9},{cat:'mat',id:'add',ch:100,min:3,max:6},{cat:'mat',id:'protect',ch:80,min:1,max:3},{cat:'mat',id:'upstone',ch:100,min:6,max:12}]}}
};
const loot=()=>CFG.loot;
function lvlMult(srcLvl){const L=loot().levelDiff,d=P.lvl-srcLvl;if(d>L.freeGap)return Math.max(L.minMult/100,1-(d-L.freeGap)*L.stepPct/100);if(d<0)return 1+Math.min(L.aboveMaxPct,-d*L.aboveBonusPct)/100;return 1}
function wpick(w){let s=0;for(const v of w)s+=v;let r=Math.random()*s;for(let i=0;i<w.length;i++){r-=w[i];if(r<0)return i}return 0}
function makeItem(type,lvl,rar,plus){const it=newItem(type,lvl,0);it.r=rar;it.plus=plus;const [a,b]=RAR[rar].b;const n=RI(a,b);for(let i=0;i<n;i++){const x=rollBonus(type,it.b.map(q=>q.k));if(x){x.v=Math.round(x.v*(1+rar*.08));it.b.push(x)}}return it}
// bir kaynağın ödüllerini üretir (gerçek envantere dokunmaz)
function rollTable(tab,src,mult,pk){const out=[];
 for(const r of tab.rolls){const n=r.n||1;for(let k=0;k<n;k++){let ch=r.ch;
  if(r.cat==='equip'||r.cat==='potion'||r.cat==='zmat')ch*=mult*(1+(S.dropb||0)/100);
  if(r.pity&&loot().pity.on&&pk){ch+=Math.min(loot().pity.maxPct,(P.pity[pk]||0)*loot().pity.stepPct)}
  if(Math.random()*100>=ch){if(r.pity&&pk)P.pity[pk]=(P.pity[pk]||0)+1;continue}
  if(r.pity&&pk)P.pity[pk]=0;
  const q=RI(r.min||1,r.max||1);
  if(r.cat==='equip'){let rar=wpick(r.rar);if(src.lvl<12)rar=Math.min(rar,3);out.push({kind:'item',it:makeItem(SLOTS[RI(0,4)],src.lvl,rar,wpick(r.plus||[100]))})}
  else if(r.cat==='potion')out.push({kind:'pot',q});
  else if(r.cat==='zmat')out.push({kind:'mat',id:src.zmat||'claw',q});
  else if(r.cat==='mat')out.push({kind:'mat',id:r.id,q});
  else if(r.cat==='book')out.push({kind:'mat',id:'book'+RI(0,3),q:1});
  else if(r.cat==='cry'){const ks=Object.keys(CRY);const q_=src.lvl<10?1:src.lvl<22?RI(1,2):RI(2,3);out.push({kind:'cry',id:ks[RI(0,ks.length-1)]+'_'+q_,q})}
  else if(r.cat==='chest'&&src.chest)out.push({kind:'mat',id:'chest_'+src.chest,q:1})}}
 return out}
function srcOf(e){const c=cfgOf(e);if(e.kind==='mob')return{lvl:c.lvl,gold:c.gold,zmat:ZMAT[e.type],tab:e.elite?'elite':'mob',key:'m_'+e.type};
 if(e.kind==='stone')return{lvl:c.lvl,gold:c.gold,zmat:ZMAT[c.guard],tab:'seal',key:'s_'+e.type};return{lvl:c.lvl,gold:c.gold,zmat:ZMAT[c.summon],tab:'boss',key:'b_'+e.type,chest:e.type}}
function dropLoot(e){const s=srcOf(e),m=lvlMult(s.lvl),tab=loot().tables[s.tab];const out=rollTable(tab,s,m,s.key);
 const g=Math.max(1,Math.round(s.gold*(tab.gold||1)*R(.8,1.25)*Math.min(1,m)*(1+(S.goldb||0)/100)));out.unshift({kind:'gold',q:g});
 const n=out.length;out.forEach((d,i)=>{const a=i/n*6.283+R(-.3,.3),r=n>1?R(1.2,2.6)+sizeOf(e)*.3:0;spawnDrop(d,e.x+Math.cos(a)*r,e.z+Math.sin(a)*r)})}
const ddesc=d=>d.kind==='kuSeal'?'Kanatlı Mührü':d.kind==='cry'?cryName(d.id)+(d.q>1?` x${d.q}`:''):d.kind==='gold'?`${fmt(d.q)} akçe`:d.kind==='pot'?`HP İksiri x${d.q}`:d.kind==='mat'?MATDEF[d.id].n+(d.q>1?` x${d.q}`:''):itemName(d.it);
const dcol=d=>d.kind==='kuSeal'?'#ffcd64':d.kind==='cry'?CRY[d.id.split('_')[0]].c:d.kind==='gold'?'#f3d36a':d.kind==='item'?rarOf(d.it).c:d.kind==='mat'?MATDEF[d.id].c:'#ff9a8a';
const drank=d=>d.kind==='kuSeal'?2:d.kind==='item'?d.it.r:d.kind==='mat'&&(MATDEF[d.id].book!==undefined||MATDEF[d.id].chest)?3:0;

/* ---- yerdeki eşyalar: nesne havuzu ---- */
const coinMat=new THREE.MeshStandardMaterial({color:0xd9a441,metalness:1,roughness:.32,envMapIntensity:1.4});
const coinGeo=(()=>{const gs=[];for(let i=0;i<9;i++){const g=new THREE.CylinderGeometry(.075,.075,.016,16);const a=i*2.4,r=i?.06+.03*(i%3):0;g.rotateX(R(-.25,.25));g.rotateZ(R(-.25,.25));g.translate(Math.cos(a)*r,.01+i*.012,Math.sin(a)*r);gs.push(g.toNonIndexed())}return mergeGeometries(gs)})();
const pouchMat=new THREE.MeshStandardMaterial({color:0x5a3b22,roughness:.85});
const beamGeo=new THREE.CylinderGeometry(.06,.18,3.2,10,1,true);beamGeo.translate(0,1.6,0);
const DROPS=[],DPOOL=[];const LL=$('#lootL');
function spawnDrop(d,x,z){if(DROPS.length>=loot().maxGround){const i=DROPS.findIndex(o=>o.d?.kind!=='kuSeal');if(i>=0)freeDrop(DROPS.splice(i,1)[0])}
 let o=DPOOL.pop();if(!o){const g=new THREE.Group();const coin=new THREE.Mesh(coinGeo,reg(coinMat));coin.castShadow=true;const pouch=new THREE.Group();const beam=new THREE.Mesh(beamGeo,fxMat(0xffffff,.5));
  g.add(coin,pouch,beam);const el=document.createElement('div');el.className='lt';LL.appendChild(el);o={g,coin,pouch,beam,el};el.onclick=ev=>{ev.stopPropagation();cmdPick(o)}}
 o.d=d;o.x=x;o.z=z;o.t=0;o.vy=4;o.h=1.2;o.g.visible=true;scene.add(o.g);
 o.coin.visible=d.kind==='gold';o.pouch.clear();
 if(d.kind!=='gold'){const isW=d.kind==='item'&&d.it.type==='silah'&&WPN[d.it.tier-1];const m=isW?WPN[d.it.tier-1].clone(true):(BAG?BAG.clone(true):null);if(m){if(isW){const w=new THREE.Group();w.add(m);w.quaternion.setFromUnitVectors(WPN[d.it.tier-1].userData.axis,new THREE.Vector3(1,0,0));w.position.y=.06;o.pouch.add(w)}else o.pouch.add(m)}}
 const rk=drank(d);o.beam.visible=rk>=2;if(rk>=2)o.beam.material.color.set(dcol(d));
 o.el.textContent=ddesc(d);if(d.kind==='kuSeal'){const icon=document.createElement('span');icon.style.cssText='display:inline-block;width:25px;height:25px;vertical-align:middle;pointer-events:none';icon.innerHTML=kuMuIcon();o.el.prepend(icon)}o.el.style.color=dcol(d);o.el.style.display='';o.el.classList.toggle('rare',rk>=3);
 o.g.position.set(x,gY(x,z)+1.2,z);DROPS.push(o);if(rk>=3)rareNote(d)}
function freeDrop(o){scene.remove(o.g);o.el.style.display='none';o.d=null;DPOOL.push(o)}
function invFree(){return INV_N-P.inv.length}
function pickDrop(o,click){if(!o.d)return false;const dist=Math.hypot(o.x-P.x,o.z-P.z);if(dist>loot().pickRange*(click?2:1)){if(click)log('Eşya çok uzakta, biraz yaklaş.','#b9a98a');return false}
 const d=o.d;if(d.kind==='kuSeal')return kuMuAl(o);if(d.kind==='item'&&invFree()<=0){if(!o.warned){log('Envanter dolu! Eşya yerde bekliyor.','#ff8a70');o.warned=1}return false}
 if(d.kind==='gold')P.gold+=d.q;else if(d.kind==='pot')P.pot+=d.q;else if(d.kind==='mat'){P.mats[d.id]=(P.mats[d.id]||0)+d.q;qEvent('collect',d.id,d.q)}else if(d.kind==='cry')P.cry[d.id]=(P.cry[d.id]||0)+d.q;else P.inv.push(d.it);
 log('Toplandı: '+ddesc(d),dcol(d));d.kind==='gold'?(playSnd('coin',undefined,undefined,.5)||tone(1320,.06,'sine',.03)):sfx.drop();
 const i=DROPS.indexOf(o);if(i>=0)DROPS.splice(i,1);freeDrop(o);refreshWins();return true}
function pickNear(){let n=0;for(const o of DROPS.slice())if(Math.hypot(o.x-P.x,o.z-P.z)<loot().pickRange*1.6&&pickDrop(o))n++;if(!n)log('Yakında toplanacak eşya yok.','#b9a98a')}
function tickDrops(dt){const w=innerWidth,h=innerHeight;
 for(const o of DROPS.slice()){o.t+=dt;if(o.d.kind!=='kuSeal'&&o.t>loot().despawn){DROPS.splice(DROPS.indexOf(o),1);freeDrop(o);continue}
  const gy=gY(o.x,o.z);if(o.h>0){o.vy-=18*dt;o.h=Math.max(0,o.h+o.vy*dt)}o.g.position.set(o.x,gy+o.h+.02,o.z);o.pouch.rotation.y+=dt*.4;
  if(o.d.kind==='gold'&&Math.hypot(o.x-P.x,o.z-P.z)<1.6&&!dead){pickDrop(o);continue}
  if(o.beam.visible)o.beam.material.opacity=.3+.15*Math.sin(now*3+o.x);
  const dd=Math.hypot(o.x-camera.position.x,o.z-camera.position.z);if(dd>45){o.el.style.display='none';continue}
  tv.set(o.x,gy+.7,o.z).project(camera);if(tv.z>1){o.el.style.display='none';continue}o.el.style.display='';o.el.style.transform=`translate(${(tv.x*.5+.5)*w}px,${(-tv.y*.5+.5)*h}px) translate(-50%,-100%)`}}
let rnT=0;function rareNote(d){const b=$('#rareN');const r=d.kind==='item'?rarOf(d.it):null;
 b.innerHTML=`<small>${d.kind==='item'?esc(r.n.toLocaleUpperCase('tr'))+' EŞYA BULUNDU':MATDEF[d.id].chest?'PATRON SANDIĞI DÜŞTÜ':'BECERİ KİTABI DÜŞTÜ'}</small><b style="color:${dcol(d)}">${esc(ddesc(d))}</b>`;
 b.className='on';clearTimeout(rnT);rnT=setTimeout(()=>b.className='',3800);[523,784,1046].forEach((f,i)=>tone(f,.22,'triangle',.05,i*.1))}

/* =================== KADİM MÜHÜRLER =================== */
const SEALDEF={s1:{name:'Pas Tutmuş Mühür',lvl:5,el:'Toprak',rar:'Sıradan',base:'rock_moss_set_01',shape:'cluster'},s2:{name:'Kemik Yazıtlı Mühür',lvl:10,el:'Ruh',rar:'Sıradan',base:'boulder_01',shape:'obelisk'},
 s3:{name:'Gölge Kuyusu Mührü',lvl:20,el:'Gölge',rar:'Nadir',base:'rock_face_01',shape:'float'},s4:{name:'Ayaz Tacı Mührü',lvl:30,el:'Buz',rar:'Nadir',base:'boulder_01',shape:'spires'}};
const SEALBASE={};
function sealGeo(shape){const parts=[];const prism=(r,h,x,z,tx,tz,y=0)=>{const a=new THREE.CylinderGeometry(r*.8,r,h,6);a.translate(0,h/2,0);const b=new THREE.ConeGeometry(r*.8,r*1.8,6);b.translate(0,h+r*.9,0);
  const m=mergeGeometries([a.toNonIndexed(),b.toNonIndexed()]);m.rotateX(tz);m.rotateZ(-tx);m.translate(x,y,z);parts.push(m)};
 if(shape==='cluster'){[[.55,3.2,0,0,0,0],[.36,2.2,.55,.2,.42,.3],[.32,1.9,-.5,-.15,-.38,.5],[.28,1.5,.1,-.55,.2,-.45],[.24,1.2,-.25,.5,-.3,-.35]].forEach(a=>prism(...a))}
 if(shape==='obelisk'){const o=new THREE.CylinderGeometry(.55,.9,4.6,4);o.rotateY(Math.PI/4);o.translate(0,2.3,0);parts.push(o.toNonIndexed());const t=new THREE.ConeGeometry(.55*1.41,1.2,4);t.rotateY(Math.PI/4);t.translate(0,5.2,0);parts.push(t.toNonIndexed())}
 if(shape==='float'){const o=new THREE.OctahedronGeometry(1.1,0);o.scale(.8,1.7,.8);o.translate(0,3.2,0);parts.push(o);for(let i=0;i<6;i++){const a=i/6*6.283;const s=new THREE.OctahedronGeometry(.28,0);s.scale(.7,1.6,.7);s.translate(Math.cos(a)*1.9,3+Math.sin(i*1.7)*.5,Math.sin(a)*1.9);parts.push(s)}}
 if(shape==='spires'){for(let i=0;i<9;i++){const a=i/9*6.283,r=i?1.1:0;prism(i?.32:.5,i?R(1.6,2.8):4,Math.cos(a)*r,Math.sin(a)*r,i?Math.cos(a)*.35:0,i?Math.sin(a)*.35:0)}}
 const g=mergeGeometries(parts.map(p=>p.index?p.toNonIndexed():p));g.computeVertexNormals();return g}
const SEALGEO={};
buildStone=function(c,type){const sd=SEALDEF[type]||SEALDEF.s1;const g=new THREE.Group();const base=SEALBASE[sd.base];
 if(base){const r=base.clone(true);r.scale.setScalar(sd.shape==='obelisk'?1.1:1.3);r.position.y=-.5;r.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;reg(m.material)}});g.add(r)}
 const col=new THREE.Color(c.color);const mat=reg(new THREE.MeshPhysicalMaterial({color:sd.shape==='obelisk'?new THREE.Color(0xb8ab92):col.clone().lerp(new THREE.Color(0xffffff),.25),emissive:col,emissiveIntensity:.9,
  roughness:sd.shape==='obelisk'?.7:.12,metalness:0,clearcoat:sd.shape==='obelisk'?0:1,clearcoatRoughness:.08,envMapIntensity:1.3,transparent:sd.shape!=='obelisk',opacity:.93,
  emissiveMap:sd.shape==='obelisk'?runeTex():null}));
 const cr=new THREE.Mesh(SEALGEO[sd.shape]||(SEALGEO[sd.shape]=sealGeo(sd.shape)),mat);cr.position.y=sd.shape==='float'?.2:1.1;cr.castShadow=true;g.add(cr);
 const rune=new THREE.Mesh(new THREE.RingGeometry(2.6,2.85,64),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
 rune.rotation.x=-Math.PI/2;rune.position.y=.12;g.add(rune);g.userData={cr,rune,mat,mats:[mat],shape:sd.shape};return g};
let RUNE=null;function runeTex(){if(RUNE)return RUNE;const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,512);x.strokeStyle='#fff';x.lineWidth=5;x.lineCap='round';
 for(let r=0;r<9;r++)for(let k=0;k<3;k++){const cx=50+k*78,cy=40+r*54;x.beginPath();for(let s=0;s<4;s++){const a=R(0,6.28),l=R(8,18);x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l)}x.stroke()}
 RUNE=new THREE.CanvasTexture(c);RUNE.colorSpace=THREE.SRGBColorSpace;return RUNE}
// mühür hasar alınca: çatlak ışıması artar, kıvılcım saçar
function sealHurtFx(e){const u=e.obj.userData;const k=1-e.hp/e.maxhp;u.crack=k;sparkFx(e.x,H(e.x,e.z)+2.2,e.z,new THREE.Color(cfgOf(e).color).getHex(),4+Math.round(k*6))}
function sealShatter(e){const c=cfgOf(e);const col=new THREE.Color(c.color).getHex();const sd=SEALDEF[e.type]||SEALDEF.s1;const geo=new THREE.OctahedronGeometry(.32,0);
 for(let i=0;i<16;i++){const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:1.2,roughness:.2,transparent:true}));m.position.set(e.x,H(e.x,e.z)+R(1,3.5),e.z);m.scale.set(R(.6,1.4),R(1,2.2),R(.6,1.4));
  const v=new THREE.Vector3(R(-1,1),R(.6,1.6),R(-1,1)).multiplyScalar(R(5,9));const w=new THREE.Vector3(R(-6,6),R(-6,6),R(-6,6));
  addFx(m,1.6,(f,k)=>{const dt=1/60;m.position.addScaledVector(v,dt);v.y-=16*dt;const gy=H(m.position.x,m.position.z)+.2;if(m.position.y<gy){m.position.y=gy;v.multiplyScalar(.35);v.y=Math.abs(v.y)}m.rotation.x+=w.x*dt;m.rotation.y+=w.y*dt;m.material.opacity=k>.7?(1-k)/.3:1})}
 playSnd('shatter',e.x,e.z,1)||[180,120,90].forEach((f,i)=>tone(f,.5,'sawtooth',.05,i*.07));tone(110,.5,'sawtooth',.04)}

/* =================== KADEMELİ YETENEKLER VE BECERİ KİTAPLARI =================== */
const STAGES=[{n:'Çırak',to:10,c:'#c8c2b4'},{n:'Uzman',to:15,c:'#6fd46a'},{n:'Usta',to:20,c:'#6ab0f0'},{n:'Kadim',to:25,c:'#c9b48a'},{n:'Aşkın',to:26,c:'#ffd24a'}];
const SKMAX=26;
const skLv=i=>(P.sk&&P.sk[i])||1;
const stageOf=l=>STAGES.findIndex(s=>l<=s.to);
function skStat(i){const s=CFG.skills[i],l=skLv(i)-1;return{...s,mult:s.mult?s.mult*(1+.06*l):0,radius:s.radius?s.radius*(1+.012*l):0,cd:s.cd*Math.max(.6,1-.012*l),mp:Math.round(s.mp*Math.max(.7,1-.01*l)),reduce:s.reduce?Math.min(70,s.reduce+l):0,dur:s.dur?s.dur+l*.2:0}}
function skillUp(i,useBook){const l=skLv(i);if(l>=SKMAX){log('Bu yetenek zaten Aşkın kademesinde.','#b9a98a');return}
 if(l<STAGES[0].to){if(P.sp<=0){log('Beceri puanın yok. Seviye atlayınca kazanırsın.','#ff8a70');return}P.sp--}
 else{const k='book'+i;if(!(P.mats[k]>0)){log(`Bu kademe için ${MATDEF[k].n} gerekir.`,'#ff8a70');return}P.mats[k]--;
  if(me){me.an.once('cast',1.1)}playSnd('book');qEvent('book','*');[392,494,587].forEach((f,j)=>tone(f,.3,'sine',.04,j*.12))}
 P.sk[i]=l+1;const st=STAGES[stageOf(l+1)];const up=stageOf(l+1)!==stageOf(l);
 if(up){banner(`${CFG.skills[i].name}: ${st.n} kademesi!`);sfx.lvl()}log(`${CFG.skills[i].name} seviye ${l+1} (${st.n})`,st.c);pillarFx(P.x,P.z,0xffd24a);renderHot();refreshWins();save()}
function useMat(id){const m=MATDEF[id];if(!m||!(P.mats[id]>0))return;
 if(m.book!==undefined){skillUp(m.book,true);return}
 if(m.chest){openChest(m.chest);return}
 if(m.pot){usePot(m.pot);return}}
function renderSk(){const B=$('#skBd');B.innerHTML=`<p class="note">Beceri puanı: <b>${P.sp}</b> · Çırak kademesi (1-10) puanla, Uzman, Usta, Kadim ve Aşkın kademeleri beceri kitabıyla geliştirilir.</p>`+
 [0,1,2,3].map(i=>{const s=skStat(i),l=skLv(i),st=STAGES[stageOf(l)],bk=P.mats['book'+i]||0,needBook=l>=STAGES[0].to;
  const eff=[s.mult?`Hasar x${s.mult.toFixed(2)}`:'',s.radius?`Alan ${s.radius.toFixed(1)} m`:'',s.reduce?`Hasar azaltma %${s.reduce}`:'',s.dur?`Süre ${s.dur.toFixed(1)} sn`:'',`MP ${s.mp}`,`Bekleme ${s.cd.toFixed(1)} sn`].filter(Boolean).join(' · ');
  return`<div class="skr"><div class="skn" style="border-color:${st.c}"><b>${esc(s.name)}</b><small style="color:${st.c}">${st.n} · Sv. ${l}/${SKMAX}</small></div><div class="ske">${eff}</div>
  <button class="mb" data-sku="${i}" ${l>=SKMAX?'disabled':''}>${l>=SKMAX?'En üst kademe':needBook?`Kitap oku (${bk})`:'Geliştir (1 puan)'}</button></div>`}).join('')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sku]');if(b){skillUp(+b.dataset.sku);return}const u=e.target.closest('[data-use]');if(u){useMat(u.dataset.use)}});

/* =================== PATRON SANDIKLARI =================== */
function openChest(id){const k='chest_'+id;if(!(P.mats[k]>0))return;const tab=loot().chests[id];if(!tab)return;
 const rew=rollTable({rolls:tab.rolls},{lvl:cfgOf({kind:'boss',type:id}).lvl,zmat:ZMAT[CFG.bosses[id].summon]},1,null);const g=RI(tab.gold[0],tab.gold[1]);rew.unshift({kind:'gold',q:g});
 const items=rew.filter(d=>d.kind==='item');if(items.length>invFree()){log(`Sandık için envanterde ${items.length} boş yer gerekir.`,'#ff8a70');return}
 P.mats[k]--;for(const d of rew){if(d.kind==='cry')P.cry[d.id]=(P.cry[d.id]||0)+d.q;else if(d.kind==='gold')P.gold+=d.q;else if(d.kind==='pot')P.pot+=d.q;else if(d.kind==='mat')P.mats[d.id]=(P.mats[d.id]||0)+d.q;else P.inv.push(d.it)}
 const W=$('#wChest');$('#chBd').innerHTML=`<div class="chlid"></div><p class="tl" style="text-align:center">${esc(MATDEF[k].n)} açıldı</p><div class="chg">${rew.map((d,i)=>`<div class="chi" style="--c:${dcol(d)};animation-delay:${.25+i*.12}s">${d.kind==='item'?`<div class="ci">${icon(d.it)}</div>`:''}<span>${esc(ddesc(d))}</span>${d.kind==='item'?`<small>${rarOf(d.it).n}</small>`:''}</div>`).join('')}</div>`;
 W.hidden=false;playSnd('chest');[262,330,392,523,659].forEach((f,i)=>tone(f,.3,'triangle',.05,i*.09));refreshWins();save()}

/* =================== SİLAH: ELDE GÖRÜNEN MODEL =================== */
const WPN=[];let BAG=null;const WIDS=['antique_estoc','antique_katana_01','ornate_war_hammer','ornate_medieval_mace'];const HEAVY={ornate_war_hammer:1,ornate_medieval_mace:1};
let HAND=null,SWORD0=null,wHold=null,wKey='';
function partsByShape(root){const L=[];root.traverse(o=>{if(o.isSkinnedMesh){const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const d=g.boundingBox.getSize(new THREE.Vector3()).toArray().sort((a,b)=>b-a);L.push({o,n:g.attributes.position.count,d})}});
 L.sort((a,b)=>b.n-a.n);const body=L[0]&&L[0].o;const rest=L.slice(1);const sw=rest.slice().sort((a,b)=>(b.d[0]/b.d[1])-(a.d[0]/a.d[1]))[0];const r2=rest.filter(x=>x!==sw);const sh=r2.slice().sort((a,b)=>(a.d[2]/a.d[0])-(b.d[2]/b.d[0]))[0];
 return{body,sword:sw&&sw.o,shield:sh&&sh.o,helmet:(r2.find(x=>x!==sh)||{}).o}}
function weaponFit(){// orijinal kılıcın el kemiğine göre konumu (bağlama pozunda)
 const root=me.obj;const sw=partsByShape(root).sword;if(!sw)return null;SWORD0=sw;const sk=sw.skeleton;const bi=sk.bones.findIndex(b=>/RightHand$/.test(b.name));if(bi<0)return null;HAND=sk.bones[bi];
 const inv=new THREE.Matrix4().multiplyMatrices(sk.boneInverses[bi],sw.bindMatrix);const p=sw.geometry.attributes.position,v=new THREE.Vector3(),pts=[];for(let i=0;i<p.count;i+=3){v.fromBufferAttribute(p,i).applyMatrix4(inv);pts.push(v.clone())}
 const c=new THREE.Vector3();pts.forEach(q=>c.add(q));c.divideScalar(pts.length);let far=pts[0],fd=0;for(const q of pts){const d=q.distanceTo(c);if(d>fd){fd=d;far=q}}let far2=far,fd2=0;for(const q of pts){const d=q.distanceTo(far);if(d>fd2){fd2=d;far2=q}}
 let tip=far.length()>far2.length()?far:far2,butt=tip===far?far2:far;const dir=tip.clone().sub(butt).normalize();const g=butt.clone().addScaledVector(dir,dir.dot(new THREE.Vector3().sub(butt)));
 return{dir,grip:g,len:tip.distanceTo(butt)}}
function prepWeapon(src,id){const m=src.scene.clone(true);m.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(m);const sz=bb.getSize(new THREE.Vector3());const ax=sz.x>sz.y&&sz.x>sz.z?'x':sz.y>sz.z?'y':'z';
 // kabza ucu: kılıçta kesiti geniş (siper) olan uç, gürz ve çekiçte ince uç
 const slice=(lo)=>{const b=new THREE.Box3();const v=new THREE.Vector3();m.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);const t=(v[ax]-bb.min[ax])/sz[ax];if(lo?t<.2:t>.8)b.expandByPoint(v)}});const s=b.getSize(new THREE.Vector3());s[ax]=0;return s.length()};
 const wLo=slice(true),wHi=slice(false);let hiltLo=wLo>wHi;if(HEAVY[id])hiltLo=!hiltLo;
 const axis=new THREE.Vector3();axis[ax]=hiltLo?1:-1;const grip=bb.getCenter(new THREE.Vector3());grip[ax]=hiltLo?bb.min[ax]+sz[ax]*(HEAVY[id]?.14:.07):bb.max[ax]-sz[ax]*(HEAVY[id]?.14:.07);
 m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.material=o.material.clone();reg(o.material)}});const inner=new THREE.Group();inner.add(m);m.position.copy(grip).multiplyScalar(-1);inner.userData={axis,len:sz[ax]};return inner}
function updWeapon(){if(!me||!HAND)return;const it=P.eq.silah;const key=it?it.tier+'_'+it.plus+'_'+(it.r||0):'none';if(key===wKey)return;wKey=key;
 if(wHold){HAND.remove(wHold);wHold=null}const tier=it?it.tier:0;const W_=tier>0?WPN[tier-1]:null;SWORD0.visible=!W_;
 if(W_&&FIT){const ws=new THREE.Vector3();HAND.getWorldScale(ws);const h=new THREE.Group();const inner=W_.clone(true);inner.userData=W_.userData;h.add(inner);h.position.copy(FIT.grip);h.scale.setScalar(1/ws.x);
  h.quaternion.setFromUnitVectors(inner.userData.axis,FIT.dir);HAND.add(h);wHold=h}
 // geliştirme seviyesine göre enerji
 const p=it?it.plus:0;const col=p>=9?0xff7a2a:p>=7?0xffc840:p>=4?0x6ab8ff:0x000000;const k=p>=9?1.2:p>=7?.7:p>=4?.35:0;
 const tgt=wHold||SWORD0;if(tgt)tgt.traverse(o=>{if(o.isMesh&&o.material.emissive){if(!o.userData.mc&&o!==SWORD0){o.material=o.material.clone();o.userData.mc=1}o.material.emissive.setHex(k?col:0);o.material.emissiveIntensity=k||1}})}
let FIT=null;
