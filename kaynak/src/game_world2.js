
/* =================== İKİNCİ KÖY, ZİNDAN, EVCİL HAYVAN, BİNEK, MENÜ MÜZİĞİ =================== */
// V2 ve DG world dosyasında (H düzleştirmesi) tanımlı
const SAFE2={x:V2.x,z:V2.z,r:40};
{const _is=inSafe;inSafe=function(){return _is()||Math.hypot(P.x-SAFE2.x,P.z-SAFE2.z)<SAFE2.r}}
{const _zn=zoneName;zoneName=function(){if(Math.hypot(P.x-V2.x,P.z-V2.z)<SAFE2.r)return'Karataş';if(DGS.on)return'Kadim Mağara';return _zn()}}
{const _Z=ZONES;ZONES=()=>{const z=_Z();z.splice(1,0,['Karataş (2. köy)',V2.x+6,V2.z+10]);return z}}
// canavarlar ikinci köye girmez
{const _zp=zonePoint;zonePoint=function(c){for(let i=0;i<6;i++){const p=_zp(c);if(Math.hypot(p[0]-V2.x,p[1]-V2.z)>SAFE2.r+10&&Math.hypot(p[0]-DG.x,p[1]-DG.z)>DG.r+14)return p}return _zp(c)}}

async function buildWorld2(){say('Karataş ve Kadim Mağara kuruluyor…');const V=V2;
 // köy: farklı yerleşim, daha küçük, yayla köyü
 house(V.x-14,V.z-16,.35,12,8,2,true);house(V.x+16,V.z-12,-.5,9,7,1);house(V.x+18,V.z+14,-2.4,10,7,1);house(V.x-18,V.z+12,2.2,8,6,1);
 pagoda(V.x+2,V.z-30,3);gate(V.x-2,V.z+34,Math.PI);
 wallRun([[V.x-30,V.z+30],[V.x-36,V.z],[V.x-26,V.z-26]]);wallRun([[V.x+28,V.z+30],[V.x+36,V.z],[V.x+26,V.z-26]]);
 for(const [x,z,r] of [[V.x-14,V.z-16,7.4],[V.x+16,V.z-12,6],[V.x+18,V.z+14,6.2],[V.x-18,V.z+12,5.2],[V.x+2,V.z-30,5.8]])COL.push({x,z,r});
 const A={};for(const id of ['wooden_barrels_01','wooden_crate_02','wooden_lantern_01','stone_fire_pit','namaqualand_cliff_01','rock_face_01','rock_moss_set_02','dead_tree_trunk'])A[id]=await modelLOD(id,[38,140]);
 const put=(id,x,z,ry=0,s=1,y)=>A[id].add(M4(x,y===undefined?H(x,z):y,z,ry,s));
 put('stone_fire_pit',V.x,V.z,0,1.4);put('wooden_barrels_01',V.x+8,V.z-6,1);put('wooden_crate_02',V.x-8,V.z+4,.3);put('wooden_crate_02',V.x-9,V.z+5.3,1.2,.9);
 for(const [lx,lz] of [[6,-8],[-6,-8],[6,14],[-6,14],[2,30],[-6,30]])put('wooden_lantern_01',V.x+lx,V.z+lz,RS(0,6),1.3);
 // zindan: kayalık halka, doğal sınır
 const n=22;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=DG.r+5+RS(0,3),x=DG.x+Math.cos(a)*r,z=DG.z+Math.sin(a)*r;put(i%2?'namaqualand_cliff_01':'rock_face_01',x,z,-a+Math.PI/2+RS(-.3,.3),RS(3.2,4.4),H(x,z)-1.5)}
 for(let i=0;i<14;i++){const a=RS(0,6.28),r=RS(8,DG.r-4),x=DG.x+Math.cos(a)*r,z=DG.z+Math.sin(a)*r;put(i%3?'rock_moss_set_02':'dead_tree_trunk',x,z,RS(0,6),RS(.9,1.5))}

 const lights=[[V.x,V.z,14,16],[V.x+6,V.z-8,6,9],[V.x-6,V.z+14,6,9]];for(const [x,z,i,d] of lights){const l=new THREE.PointLight(0xff9a4a,i,d,2);l.position.set(x,H(x,z)+1.4,z);scene.add(l);FIRES.push(l)}
 for(let i=0;i<5;i++){const a=i/5*6.283,x=DG.x+Math.cos(a)*(DG.r-3),z=DG.z+Math.sin(a)*(DG.r-3);put('stone_fire_pit',x,z,0,1.2);const l=new THREE.PointLight(0xff4a2a,9,16,2);l.position.set(x,H(x,z)+1.3,z);scene.add(l);FIRES.push(l);EMB.push(new THREE.Vector3(x,H(x,z)+1,z))}
 for(const k in A)A[k].finalize();
 }

/* ---- yeni NPC'ler (2. köy) ---- */
NPCS.push({id:'bekci',n:'Zindan Bekçisi Kaya',r:'Kadim Mağara girişi',x:V2.x+4,z:V2.z+22,f:Math.PI,open:()=>openSys('dungeon')},
 {id:'seyis',n:'Seyis Aras',r:'Binekler',x:V2.x-10,z:V2.z-4,f:Math.PI*.5,open:()=>openSys('stable')},
 {id:'terbiye',n:'Hayvan Terbiyecisi İlay',r:'Evcil hayvanlar',x:V2.x+10,z:V2.z+2,f:-Math.PI*.5,open:()=>openSys('pets')});

/* ---- evcil hayvanlar ---- */
// modelin baş kemiğine bakarak yönünü otomatik hizala (baş +Z'ye bakmalı)
function headYaw(obj){obj.updateMatrixWorld(true);let h=null,t=null;obj.traverse(o=>{if(!o.isBone)return;if(!h&&/head/i.test(o.name)&&!/end|top|nub/i.test(o.name))h=o;if(!t&&/tail/i.test(o.name))t=o});if(!h&&!t)return 0;
 const v=h?obj.worldToLocal(h.getWorldPosition(new THREE.Vector3())):new THREE.Vector3();if(t){const tv=obj.worldToLocal(t.getWorldPosition(new THREE.Vector3()));v.sub(tv)}if(Math.hypot(v.x,v.z)<1e-4)return 0;return -Math.atan2(v.x,v.z)}
const PETS={fox:{n:'Kızıl Tilki',model:'pet_fox',h:.55,price:5000,lvl:5,bonus:'Altın +%10, otomatik altın toplama',st:'goldp',v:10,autoGold:true},
 fowl:{n:'Beç Tavuğu',model:'pet_fowl',h:.45,price:3000,lvl:3,bonus:'Tecrübe +%5',st:'expb',v:5}};
let pet=null,pSeq=0;
async function summonPet(id){const my=++pSeq;if(pet){scene.remove(pet.obj);pet=null}if(!id){P.pet=null;calc();return}const D=PETS[id];let g;try{g=await loadChar(D.model)}catch(e){log('Evcil hayvan modeli yüklenemedi.','#ff8a70');return}
 if(my!==pSeq)return;if(pet){scene.remove(pet.obj);pet=null}
 const ch=makeChar(g,D.h,m=>reg(m.clone()));const pyaw=headYaw(ch.obj);ch.obj.children.forEach(c=>c.rotation.y+=0);scene.add(ch.obj);pet={ry:pyaw,id,obj:ch.obj,an:new Anim(ch),x:P.x-1.5,z:P.z-1.5,face:0};pet.an.loop('idle');P.pet=id;calc();log(`${D.n} yanında.`,'#9fe8b0')}
function tickPet(dt){if(!pet)return;const D=PETS[pet.id];const tx=P.x-Math.sin(face)*2.2+Math.cos(face)*1.2,tz=P.z-Math.cos(face)*2.2-Math.sin(face)*1.2;const dx=tx-pet.x,dz=tz-pet.z,d=Math.hypot(dx,dz);
 if(d>40){pet.x=tx;pet.z=tz}else if(d>.6){const sp=Math.min(d*2.2,d>6?13:5.5);pet.x+=dx/d*sp*dt;pet.z+=dz/d*sp*dt;pet.face=Math.atan2(dx,dz);pet.an.loop(sp>7?'run':'walk',sp>7?1:sp/3)}else pet.an.loop('idle');
 pet.obj.position.set(pet.x,gY(pet.x,pet.z),pet.z);let df=pet.face+pet.ry-pet.obj.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));pet.obj.rotation.y+=df*Math.min(1,dt*8);pet.an.update(dt);
 if(D.autoGold){pet.gT=(pet.gT||0)-dt;if(pet.gT<=0){pet.gT=.5;for(const o of DROPS){if(o.d&&o.d.kind==='gold'&&Math.hypot(o.x-P.x,o.z-P.z)<9){pickDrop(o);break}}}}}

/* ---- binekler: Sketchfab CC-BY modelleri indirilince MOUNTS listesine eklenir ---- */
const MOUNTS={// her biri ayrı bir model (renk değişimiyle üretilmiş binek yok)
 donkey:{n:'Eyerli Eşek',model:'mnt_donkey',h:1.75,spd:30,price:8000,lvl:5,seat:1.15,ry:Math.PI/2},
 bear:{n:'Boz Ayı',model:'mnt_bear',h:1.55,spd:40,price:40000,lvl:20,seat:1.3,ry:0},
 buffalo:{n:'Kara Manda',model:'mnt_buffalo',h:1.75,spd:42,price:60000,lvl:25,seat:1.5,ry:0},
 deer:{n:'Orman Geyiği',model:'mnt_deer',h:1.9,spd:48,price:25000,lvl:15,seat:1.25,ry:0},
 phoenix:{n:'Kor Anka (uçan)',model:'mnt_phoenix',h:2.2,spd:60,price:150000,lvl:35,seat:1.1,ry:0,fly:2.2},
 dragon:{n:'Kızıl Ejder (koşarken uçar)',model:'mnt_dragon',h:2.6,spd:80,price:400000,lvl:45,seat:1.75,ry:0,flyRun:5}};
let mount=null,mSeq=0;
async function rideMount(id){const my=++mSeq;if(mount){scene.remove(mount.obj);mount=null;P.ride=null;calc();if(me)me.an.lock=0;if(!id){log('Binekten indin.','#b9a98a');return}}
 if(!id)return;const D=MOUNTS[id];if(!D)return;if(DGS.on){log('Zindanda bineğe binilemez.','#ff8a70');return}let g;try{g=await loadChar(D.model)}catch(e){log('Binek modeli yüklenemedi.','#ff8a70');return}
 if(my!==mSeq)return;if(mount){scene.remove(mount.obj);mount=null}
 const ch=makeChar(g,D.h,m=>reg(m.clone()));scene.add(ch.obj);mount={id,obj:ch.obj,an:new Anim(ch),ry:headYaw(ch.obj)};mount.an.loop('idle');P.ride=id;calc();log(`${D.n} bineğine bindin. (R: in)`,'#9fd0ff')}
mountSoon=()=>{if(mount)rideMount(null);else if(P.mnt&&MOUNTS[P.mnt])rideMount(P.mnt);else log('Bineğin yok. Karataş\'ndaki Seyis Aras\'tan alabilirsin.','#b9a98a')};
let lastPX=0,lastPZ=0;
function tickMount(dt){if(!mount||!me)return;const D=MOUNTS[mount.id];const sp=Math.hypot(P.x-lastPX,P.z-lastPZ)/Math.max(dt,1e-3);mount.alt=(mount.alt||0)+(((D.flyRun&&sp>9)?D.flyRun:0)-(mount.alt||0))*Math.min(1,dt*1.5);
 mount.obj.position.set(P.x,gY(P.x,P.z)+(D.fly?D.fly+Math.sin(TIME*2)*.25:0)+mount.alt,P.z);mount.obj.rotation.y=me.obj.rotation.y+mount.ry+(D.ry||0);mount.an.loop(sp>9?'run':sp>.5?'walk':'idle',sp>9?Math.min(1.6,sp/14):Math.max(.6,sp/4));mount.an.update(dt);
 me.obj.position.y+=D.seat-.85+(D.fly?D.fly+Math.sin(TIME*2)*.25:0)+mount.alt;
 if(me.meshy&&me.an.c.acts.ride)return; // new rigs have an absolute seated pose, no accumulating leg rotations
 // binici oturma pozu: Mixamo bacak kemikleri animasyondan sonra bükülür
 if(!me.legs){const L={};me.obj.traverse(o=>{if(!o.isBone)return;for(const k of ['LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftFoot','RightFoot'])if(new RegExp(k+'$').test(o.name))L[k]=o});me.legs=L}
 const L=me.legs;if(L.LeftUpLeg&&L.RightUpLeg){L.LeftUpLeg.rotateX(-1.25);L.RightUpLeg.rotateX(-1.25);L.LeftUpLeg.rotateZ(-.42);L.RightUpLeg.rotateZ(.42);if(L.LeftLeg)L.LeftLeg.rotateX(1.35);if(L.RightLeg)L.RightLeg.rotateX(1.35);if(L.LeftFoot)L.LeftFoot.rotateX(-.3);if(L.RightFoot)L.RightFoot.rotateX(-.3)}if(me.an.lock<=.05){me.an.loop('idle');me.an.lock=.1}}
{const _c=calc;calc=function(){_c();if(!S)return;if(P.ride&&MOUNTS[P.ride])S.mspd=(S.mspd||0)+MOUNTS[P.ride].spd;if(P.pet&&PETS[P.pet]&&PETS[P.pet].st==='expb')S.expb=(S.expb||0)+PETS[P.pet].v}}
{const _k=kill;kill=function(e){const g0=P.gold;_k(e);if(P.pet&&PETS[P.pet]&&PETS[P.pet].st==='goldp'&&P.gold>g0)P.gold+=Math.round((P.gold-g0)*PETS[P.pet].v/100)}}

/* =================== KADİM MAĞARA (zindan) =================== */
const DGS={on:false,wave:0,list:[],t:0,boss:null,cd:0};
const dgType=()=>{const L=Object.entries(CFG.monsters).sort((a,b)=>a[1].lvl-b[1].lvl);let t=L[0][0];for(const [k,c] of L)if(c.lvl<=P.lvl+3)t=k;return t};
function dgEnter(){if(P.lvl<8){log('Kadim Mağara için en az Sv. 8 olmalısın.','#ff8a70');return}if(DGS.cd>0){log(`Mağara ${Math.ceil(DGS.cd)} sn sonra yeniden açılır.`,'#b9a98a');return}
 if(mount)rideMount(null);closeAll();cancelCmd();teleFx&&teleFx(P.x,P.z);DGS.ret=[P.x,P.z];P.x=DG.x;P.z=DG.z+DG.r-6;P.y=gY(P.x,P.z);face=Math.PI;DGS.on=true;DGS.wave=0;DGS.t=3;DGS.list=[];banner('Kadim Mağara');log('Üç dalga canavar ve mağaranın hükümdarı seni bekliyor. Çıkmak için zindan bekçisi penceresini kullan.','#f3d36a')}
function dgLeave(win){DGS.list.forEach(e=>{if(!e.dead)removeEnt(e)});DGS.list=[];if(DGS.boss){removeEnt(DGS.boss);delete CFG.bosses.zindan;DGS.boss=null}DGS.on=false;DGS.cd=win?60:20;const [x,z]=DGS.ret||[V2.x,V2.z+12];P.x=x;P.z=z;P.y=gY(x,z);log(win?'Mağaradan zaferle döndün.':'Mağaradan ayrıldın.','#b9a98a')}
function dgWave(){DGS.wave++;const t=dgType(),c=CFG.monsters[t];
 if(DGS.wave<=2){const n=DGS.wave===1?6:9;for(let i=0;i<n;i++){const a=R(0,6.28),r=R(4,DG.r-6);const e=spawnMob(t,true,DG.x+Math.cos(a)*r,DG.z+Math.sin(a)*r-4);e.dg=1;if(DGS.wave===2&&i<2)makeElite(e);DGS.list.push(e)}banner(`Dalga ${DGS.wave}/3: ${c.name}`)}
 else{const lv=Math.max(c.lvl+4,P.lvl+2);CFG.bosses.zindan={name:'Mağara Hükümdarı Gürzek',model:'Warrok',lvl:lv,hp:Math.round(c.hp*22),atk:Math.round(c.atk*2.2),def:c.def+6,spd:5.5,exp:c.exp*40,gold:c.gold*60,size:2.4,x:DG.x,z:DG.z-6,respawn:1e9,slamDmg:Math.round(c.atk*3.2),slamR:9,slamCd:7,chargeDmg:Math.round(c.atk*2.6),chargeCd:10,summon:t,sumCount:3,enrage:30,color:'#5a3a2a'};
  BOSSMODEL.zindan='wrok';DGS.boss=spawnBoss('zindan');DGS.boss.dg=1;banner('Mağara Hükümdarı Gürzek uyandı!',true)}}
function tickDungeon(dt){if(DGS.cd>0)DGS.cd-=dt;if(!DGS.on)return;
 const dx=P.x-DG.x,dz=P.z-DG.z,d=Math.hypot(dx,dz);if(d>DG.r){P.x=DG.x+dx/d*DG.r;P.z=DG.z+dz/d*DG.r}// doğal sınır: kayalık halka
 if(dead)return;if(DGS.t>0){DGS.t-=dt;if(DGS.t<=0&&DGS.wave<3)dgWave();return}
 if(DGS.wave<3&&DGS.list.every(e=>e.dead)){DGS.list=DGS.list.filter(e=>!e.dead);DGS.t=4;log(`Dalga ${DGS.wave} temizlendi.`,'#9fe8b0')}
 if(DGS.wave===3&&DGS.boss&&DGS.boss.dead&&!DGS.won){DGS.won=true;banner('Kadim Mağara fethedildi!');P.mats.chest_alkarisi=(P.mats.chest_alkarisi||0)+1;log('Ödül: Alkarısı Sandığı envantere eklendi.','#f3d36a');later(12,()=>{DGS.won=false;dgLeave(true)});log('12 saniye içinde köye döneceksin.','#f3d36a')}}
{const _u=update;update=function(dt){_u(dt);tickDungeon(dt);tickMount(dt);tickPet(dt);lastPX=P.x;lastPZ=P.z}}

/* ---- pencereler: zindan, ahır, evcil hayvanlar ---- */
{const _r=renderSysBody;renderSysBody=function(){if(!['dungeon','stable','pets'].includes(sysKind))return _r();if($('#wSys').hidden)return;let h='',title='';
 if(sysKind==='dungeon'){title='Kadim Mağara';h=DGS.on?`<p class="note">Şu an mağaradasın. Dalga ${DGS.wave}/3.</p><button class="mb" data-dg="out">Mağaradan çık</button>`:
  `<p class="note">Kayalık bir halkanın içinde üç dalga: iki canavar dalgası ve Mağara Hükümdarı. Canavarlar seviyene göre seçilir. Ödül: patron sandığı, bol tecrübe ve akçe.</p><p class="note">Gereken: Sv. 8 · Bekleme: zaferden sonra 60 sn</p><button class="mb" data-dg="in" ${P.lvl<8||DGS.cd>0?'disabled':''}>${DGS.cd>0?'Bekleme '+Math.ceil(DGS.cd)+' sn':'Mağaraya gir'}</button>`}
 if(sysKind==='pets'){title='Evcil hayvanlar';h=`<p class="note">Evcil hayvan seni izler ve küçük bir bonus verir.</p>`+Object.entries(PETS).map(([k,p])=>{const own=(P.pets||[]).includes(k);return`<div class="skr"><div class="skn"><b>${esc(p.n)}</b><small>Sv. ${p.lvl} · ${fmt(p.price)} akçe</small></div><div class="ske">${esc(p.bonus)}</div>${own?`<button class="mb" data-pet="${P.pet===k?'':k}">${P.pet===k?'Gönder':'Çağır'}</button>`:`<button class="mb" data-petb="${k}" ${P.lvl<p.lvl||P.gold<p.price?'disabled':''}>Satın al</button>`}</div>`}).join('')}
 if(sysKind==='stable'){title='Ahır';const L=Object.entries(MOUNTS);h=L.length?`<p class="note">R: bin/in. Binek hareket hızını artırır; zindanda kullanılamaz.</p>`+L.map(([k,m])=>{const own=(P.mounts||[]).includes(k);return`<div class="skr"><div class="skn"><b>${esc(m.n)}</b><small>Sv. ${m.lvl} · ${fmt(m.price)} akçe</small></div><div class="ske">Hız +%${m.spd}</div>${own?`<button class="mb" data-mnt="${k}">${P.mnt===k?'Seçili':'Seç'}</button>`:`<button class="mb" data-mntb="${k}" ${P.lvl<m.lvl||P.gold<m.price?'disabled':''}>Satın al</button>`}</div>`}).join(''):
  `<p class="note">Binek yok.</p>`}
 if(sysKind==='stable')h+=`<p class="note">Modeller (CC BY 4.0): Eşek, Ayı — WildMesh 3D; Afrika Mandası — voltairevillela; Anka — norberto3d; Orman Geyiği — chemchamroeun1988; Kızıl Ejder — Regina Cachoa (Sketchfab).</p>`;
 if(sysKind==='pets')h+=`<p class="note">Modeller: Tilki — PixelMannen (CC0), rig: tomkranis (CC BY 4.0); Beç Tavuğu — mousebear3 (CC BY 4.0, Sketchfab).</p>`;
 $('#sysT').textContent=title;$('#sysBd').innerHTML=h}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-dg],[data-pet],[data-petb],[data-mnt],[data-mntb]');if(!b)return;const d=b.dataset;
 if(d.dg==='in')dgEnter();if(d.dg==='out'){dgLeave(false);closeAll()}
 if(d.petb){const p=PETS[d.petb];if(P.gold<p.price)return;P.gold-=p.price;P.pets=[...(P.pets||[]),d.petb];summonPet(d.petb);save()}
 if(d.pet!==undefined)summonPet(d.pet||null).then(save);
 if(d.mntb){const m=MOUNTS[d.mntb];if(P.gold<m.price)return;P.gold-=m.price;P.mounts=[...(P.mounts||[]),d.mntb];P.mnt=d.mntb;save()}
 if(d.mnt){P.mnt=d.mnt;save()}
 renderSysBody()});
// giriş/çıkışta evcil hayvan ve binek durumu
{const _e=enterWorld;enterWorld=async function(){await _e();if(me)me.legs=null;if(P.pet&&PETS[P.pet])summonPet(P.pet);P.ride=null;calc()}}
{const _b=backToSelect;backToSelect=function(){if(pet){scene.remove(pet.obj);pet=null}if(mount){scene.remove(mount.obj);mount=null}if(DGS.on)dgLeave(false);_b()}}
window.__dg=()=>({on:DGS.on,wave:DGS.wave,alive:DGS.list.filter(e=>!e.dead).length,boss:DGS.boss?[DGS.boss.hp,DGS.boss.dead]:null});
window.__dgIn=()=>{P.lvl=Math.max(P.lvl,10);dgEnter()};window.__dgKill=()=>{DGS.list.forEach(e=>{if(!e.dead)hurtEnt(e,1e6)});if(DGS.boss&&!DGS.boss.dead)DGS.boss.hp=1};
window.__mnt=id=>{P.mounts=Object.keys(MOUNTS);P.mnt=id;rideMount(id)};window.__pet=id=>{P.pets=['fox','fowl'];summonPet(id||'fox')};window.__v2=()=>{P.x=V2.x+6;P.z=V2.z+10;P.y=gY(P.x,P.z)};

/* =================== MENÜ MÜZİĞİ: özgün, kodla üretilen (lisans gerekmez) =================== */
const MUS={on:true,node:null,t:null};try{MUS.on=localStorage.getItem('kut_music')!=='0'}catch(e){}
function musicStart(){if(!MUS.on||MUS.node)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}if(AC.state==='suspended')AC.resume();
 const out=AC.createGain();out.gain.value=0;out.gain.linearRampToValueAtTime(.32*VOL.music*VOL.master,AC.currentTime+4);
 // yankı: üretilmiş dürtü yanıtı
 const conv=AC.createConvolver();const len=AC.sampleRate*3.2,ir=AC.createBuffer(2,len,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}conv.buffer=ir;
 const wet=AC.createGain();wet.gain.value=.55;conv.connect(wet);wet.connect(out);out.connect(AC.destination);
 // derin dron: iki kayık testere + alçak geçiren
 const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;lp.Q.value=.7;const dg=AC.createGain();dg.gain.value=.11;lp.connect(dg);dg.connect(out);dg.connect(conv);
 const os=[];for(const [f,dt] of [[55,0],[55.4,7],[82.4,-5]]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;o.connect(lp);o.start();os.push(o)}
 const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=.05;lg.gain.value=160;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();os.push(lfo);
 // pentatonik telli çalgı ezgisi (A minör pentatonik), rastgele ama kurallı
 const sc=[220,261.6,293.7,329.6,392,440,523.3,587.3];let step=0,last=3;
 const pluck=(f,t,v)=>{const o=AC.createOscillator(),o2=AC.createOscillator(),g=AC.createGain(),bp=AC.createBiquadFilter();o.type='triangle';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*2.01;bp.type='lowpass';bp.frequency.setValueAtTime(f*6,t);bp.frequency.exponentialRampToValueAtTime(f*1.5,t+1.2);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+2.4);o.connect(bp);o2.connect(bp);bp.connect(g);g.connect(out);g.connect(conv);o.start(t);o2.start(t);o.stop(t+2.5);o2.stop(t+2.5)};
 const tick=()=>{const t=AC.currentTime+.05;const phrase=Math.floor(step/8)%4;if(Math.random()<(step%8===0?.95:.55)){last=Math.max(0,Math.min(sc.length-1,last+[-2,-1,-1,0,1,1,2][Math.floor(Math.random()*7)]));pluck(sc[last]*(phrase===3?.5:1),t,.16)}
  if(step%16===0)pluck(110,t,.12);if(step%32===24)pluck(sc[(last+2)%sc.length],t+.18,.08);step++};
 MUS.t=setInterval(tick,520);MUS.node={out,os}}
function musicStop(){if(!MUS.node)return;const {out,os}=MUS.node;clearInterval(MUS.t);MUS.t=null;out.gain.cancelScheduledValues(AC.currentTime);out.gain.setValueAtTime(out.gain.value,AC.currentTime);out.gain.linearRampToValueAtTime(0,AC.currentTime+2);setTimeout(()=>{os.forEach(o=>{try{o.stop()}catch(e){}});out.disconnect()},2300);MUS.node=null}
// tarayıcı sesi ancak bir tıklamadan sonra açar
MENU.addEventListener('pointerdown',()=>{if(!started)musicStart()});
{const _e=enterWorld;enterWorld=async function(){musicStop();await _e()}}
{const _b=backToSelect;backToSelect=function(){_b();musicStart()}}
{const _rm=renderMenu;renderMenu=function(){_rm();const r=MENU.querySelector('.mrow');if(r&&!MENU.querySelector('[data-mus]')){const b=document.createElement('button');b.type='button';b.className='mb';b.dataset.mus=1;b.textContent='Müzik: '+(MUS.on?'Açık':'Kapalı');b.onclick=e=>{e.stopPropagation();MUS.on=!MUS.on;try{localStorage.setItem('kut_music',MUS.on?'1':'0')}catch(_){}MUS.on?musicStart():musicStop();b.textContent='Müzik: '+(MUS.on?'Açık':'Kapalı')};r.appendChild(b)}}}
window.__mus=()=>({on:MUS.on,playing:!!MUS.node});
window.__mb=()=>{if(!mount)return 'none';mount.obj.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(mount.obj,true);let n=0;mount.obj.traverse(o=>{if(o.isMesh)n++});return JSON.stringify({id:mount.id,min:b.min.toArray().map(v=>+v.toFixed(1)),max:b.max.toArray().map(v=>+v.toFixed(1)),meshes:n,pos:mount.obj.position.toArray().map(v=>+v.toFixed(1)),sc:mount.obj.scale.x})};
window.__pb=()=>{if(!pet)return 'none';const b=new THREE.Box3().setFromObject(pet.obj,true);return JSON.stringify([b.min.toArray().map(v=>+v.toFixed(1)),b.max.toArray().map(v=>+v.toFixed(1))])};
window.__mm=()=>{if(!mount)return 'none';const r=[];mount.obj.traverse(o=>{if(o.isMesh)r.push([o.visible,o.material.opacity,o.material.transparent,o.material.alphaTest,!!o.material.map,o.material.side,o.isSkinnedMesh])});return JSON.stringify({ry:mount.ry.toFixed(2),meY:me.obj.position.y.toFixed(2),PY:P.y.toFixed(2),inScene:!!mount.obj.parent,vis:mount.obj.visible,r:r.slice(0,4)})};
window.__al=()=>{if(!mount)return 'none';mount.obj.updateMatrixWorld(true);let h=null,t=null;mount.obj.traverse(o=>{if(!o.isBone)return;if(!h&&/head/i.test(o.name)&&!/end|top|nub/i.test(o.name))h=o;if(!t&&/tail/i.test(o.name))t=o});
 const hp=h.getWorldPosition(new THREE.Vector3()),tp=t?t.getWorldPosition(new THREE.Vector3()):mount.obj.position.clone();const d=hp.sub(tp);const fwd=new THREE.Vector3(0,0,1).applyQuaternion(me.obj.getWorldQuaternion(new THREE.Quaternion()));
 let hb=null;me.obj.traverse(o=>{if(!hb&&o.isBone&&/Head$/.test(o.name))hb=o});let nose='';if(hb){const a=hb.localToWorld(new THREE.Vector3(0,0,10)).sub(hb.getWorldPosition(new THREE.Vector3()));nose=[a.x,a.z].map(v=>v.toFixed(2)).join(',')}
 return JSON.stringify({id:mount.id,head:h&&h.name,tail:t&&t.name,dir:[d.x.toFixed(2),d.z.toFixed(2)],meFwd:[fwd.x.toFixed(2),fwd.z.toFixed(2)],riderNoseLocalZ:nose,ry:mount.ry.toFixed(2)})};
/* ---- test kancaları: saldırı ölçümü ---- */
window.__hits=0;{const _h=hurtEnt;hurtEnt=function(e,m,k){if(!e.dead)window.__hits++;return _h(e,m,k)}}
window.__fightSetup=(mounted)=>{const e=ents.filter(x=>x.kind==='mob'&&!x.dead).sort((a,b)=>d2(a)-d2(b))[0];P.x=e.x+3;P.z=e.z+3;P.y=gY(P.x,P.z);e.state='idle';window.__hits=0;window.__tgt=e;god=true;if(mounted){P.mounts=Object.keys(MOUNTS);rideMount('donkey')}return d2(e).toFixed(1)};
window.__fightGo=()=>{cmdAttack(window.__tgt);window.__hits=0;window.__t0=now;window.__hp0=window.__tgt.hp;return 'go'};
window.__fightRes=()=>JSON.stringify({gameT:(now-window.__t0).toFixed(2),iv:atkInterval().toFixed(2),dmg:Math.round(window.__hp0-window.__tgt.hp),hits:window.__hits,tHp:window.__tgt.hp,dead:window.__tgt.dead,d:d2(window.__tgt).toFixed(1),cmd:CMD&&CMD.k,lock:me.an.lock.toFixed(2),cur:me.an.cur&&me.an.cur.getClip().name,mount:!!mount});
