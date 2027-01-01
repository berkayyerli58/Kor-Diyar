/* Birlikte oynama: karşı oyuncunun gerçek karakteri, silahı, zırhı, kanadı, bineği, saldırı ve
   yetenek efektleri ile yaratıkların konumu her ekranda aynı görünür. Kayıt, altın ve eşya gönderilmez. */
const KD_SEND=.05,KD_MOBSEND=.1,kdFast=new Map(),kdMobs=new Map(),kdOut=[];
let kdReplay=0,kdDepth=0,kdCur=null,kdSendT=0,kdMobT=0,kdLookT=0,kdLookKey='',kdNpcT=0,kdLookN=0,kdRoomId='',kdFollowSeq=0;
const kdTracks=new Map(),kdR=(n,k=1000)=>Math.round(n*k)/k,kdMs=()=>performance.now();
const kdTogether=()=>kdNet.live&&kdNet.peers.size>0;
/* ---- akış: gönderenin saatine göre tampon ---- */
class KDFlow{
 constructor(){this.off=null;this.buf=[];this.ev=[];this.jit=20;this.at=0}
 clock(ts){const o=kdMs()-ts;if(this.off===null||o<this.off||Math.abs(o-this.off)>4000)this.off=o;else{this.jit+=(Math.min(300,o-this.off)-this.jit)*.05;this.off+=(o-this.off)*.002}this.at=kdMs()}
 // Paket aralığı + ölçülen dalgalanma kadar geriden oynatılır: kayma ve ışınlanma olmaz.
 now(relay){return kdMs()-this.off-Math.min(420,(relay?190:85)+this.jit*1.6)}
 push(s){const b=this.buf,l=b[b.length-1];if(l&&s.ts<=l.ts)return;if(l&&s.ts-l.ts>260)b.push({...l,ts:s.ts-100});b.push(s);while(b.length>60)b.shift()}
 at_(t){const b=this.buf;if(!b.length)return null;while(b.length>2&&b[1].ts<=t)b.shift();const a=b[0],c=b[1];if(!c||t<=a.ts)return a;if(t>=c.ts)return c;const k=(t-a.ts)/(c.ts-a.ts),j=Math.hypot(c.x-a.x,c.z-a.z)>9;const df=Math.atan2(Math.sin(c.f-a.f),Math.cos(c.f-a.f));return{...(k>.5?c:a),x:j?c.x:a.x+(c.x-a.x)*k,z:j?c.z:a.z+(c.z-a.z)*k,f:a.f+df*k}}}
/* ---- oyuncu bağlamı: oyunun kendi silah/duruş/aura kodu karşı oyuncu için de çalışır ---- */
function kdWith(a,fn){
 const s=[P,me,HAND,SWORD0,wHold,wKey,FIT,mount,mSeq,auraWeapon,auraMaterials,auraFlames,auraPhase,kdForgeBatch,kdWingSeq,kdWingWanted,kdBlessingAura,KD_FAN_TRAIL,dead,moving,face,S,castT,pet,pSeq],prev=kdCur;
 [P,me,HAND,SWORD0,wHold,wKey,FIT,mount,mSeq,auraWeapon,auraMaterials,auraFlames,auraPhase,kdForgeBatch,kdWingSeq,kdWingWanted,kdBlessingAura,KD_FAN_TRAIL,dead,moving,face,S,castT,pet,pSeq]=a.ctx;kdCur=a;kdReplay++;
 try{return fn()}finally{kdReplay--;kdCur=prev;
  a.ctx=[P,me,HAND,SWORD0,wHold,wKey,FIT,mount,mSeq,auraWeapon,auraMaterials,auraFlames,auraPhase,kdForgeBatch,kdWingSeq,kdWingWanted,kdBlessingAura,KD_FAN_TRAIL,dead,moving,face,S,castT,pet,pSeq];
  [P,me,HAND,SWORD0,wHold,wKey,FIT,mount,mSeq,auraWeapon,auraMaterials,auraFlames,auraPhase,kdForgeBatch,kdWingSeq,kdWingWanted,kdBlessingAura,KD_FAN_TRAIL,dead,moving,face,S,castT,pet,pSeq]=s}}
const kdNewCtx=p=>[p,null,null,null,null,'',null,null,0,null,[],[],0,null,0,null,null,null,false,false,0,{mspd:0,hp:1,mp:1},0,null,0];
const kdItem=(k,it)=>it&&typeof it==='object'&&Number.isInteger(it.tier)&&it.tier>=0&&it.tier<KD_GEAR_TIERS?{type:k,tier:it.tier,plus:clamp(it.plus|0,0,9),r:clamp(it.r|0,0,6),b:[],...(typeof it.gearClass==='string'?{gearClass:it.gearClass.slice(0,8)}:{}),...(it.yay?{yay:1}:{}),...Object.fromEntries(Object.entries(it).filter(([q,v])=>!['type','tier','plus','r','b','gearClass'].includes(q)&&['string','number','boolean'].includes(typeof v)).slice(0,8))}:null;
function kdSetLook(p,l){p.lvl=clamp(l.lvl|0,1,100);p.spec=typeof l.spec==='string'?l.spec.slice(0,24):null;p.eq={};for(const k of SLOTS){const it=kdItem(k,l.eq?.[k]);if(it)p.eq[k]=it}p.kos=kdKosAg(l.kos,p.cls);p.ride=MOUNTS[l.ride]?l.ride:null;p.pet=PETS[l.pet]?l.pet:null;p.petLv=clamp(l.petLv|0,1,100);p.petAd=p.pet?String(l.petAd||PETS[p.pet].n).replace(/[<>]/g,'').slice(0,16):'';p.fx={};for(const k of ['fury','weaponAura','ayBlessing','runHalka','atesHayalet','zehir','gizli','golge','ruzgar','irade']){const f=l.fx?.[k];if(f&&f.t>0)p.fx[k]={v:+f.v||0,t:Math.min(3600,+f.t),cls:k==='ayBlessing'?'spi':p.cls,lv:f.lv,col:f.col}}}
{const base=kdAddPeer;kdAddPeer=async function(v){
 if(!kdNet.live)return base(v);
 const a={v,net:true};kdPeers.set(v.id,a);
 try{
  const g=await clsModel(v.cls);await clsWeapon(v.cls).catch(()=>null);if(kdPeers.get(v.id)!==a)return;
  const p={name:v.name,cls:v.cls,lvl:v.lvl||1,x:v.x,z:v.z,y:gY(v.x,v.z),hp:1,mp:1,eq:{},fx:{},mats:{},inv:[],spec:v.cls==='spi'?null:KD_FIXED_SPEC[v.cls],sk:[],ctl:{dmgNums:true}},look=kdFast.get(v.id)?.look;if(look)kdSetLook(p,look);
  const ch=makeChar(g,CLASSES[v.cls].h,m=>playerModelMaterial(v.cls,g,m)),an=playerModelAnim(ch,g),m={obj:ch.obj,an,meshy:!!g.userData?.meshy};if(v.cls==='nin')an.kdSahip=m;m.kdPeer=fn=>kdWith(a,fn);ch.obj.userData.kdGaitScale=KCH_S;ch.obj.position.set(v.x,p.y,v.z);ch.obj.rotation.y=v.face;scene.add(ch.obj);an.loop('idle');
  a.p=p;a.ctx=kdNewCtx(p);a.ctx[1]=m;
  kdWith(a,()=>{if(FITM){ch.obj.updateMatrixWorld(true);ch.obj.traverse(o=>{if(o.isBone&&/RightHand$/.test(o.name))HAND=o;if(o.isBone&&/LeftHand$/.test(o.name))me.leftHand=o});if(HAND){const ws=new THREE.Vector3();HAND.getWorldScale(ws);FIT={dir:FITM.dir.clone(),grip:FITM.grip.clone().divideScalar(ws.x),len:FITM.len/ws.x}}}if(v.cls==='war'&&me.meshy&&HAND)me.kdIronGrip=kdPrepareWarriorGrip(me.obj,HAND)});
  a.m=m;a.ch=ch;a.an=an;a.dress=0;
  a.label=document.createElement('div');kdPeerName(a.label,a.v);a.label.style.cssText='position:fixed;pointer-events:none;transform:translate(-50%,-100%);left:0;top:0;display:none';$('#hud').appendChild(a.label);
 }catch(err){if(kdPeers.get(v.id)===a)kdRemovePeer(v.id);console.warn('Oyuncu modeli',err)}}}
{const base=kdRemovePeer;kdRemovePeer=function(id){const a=kdPeers.get(id);
 if(a?.ctx)try{kdWith(a,()=>{P.fx={};if(auraWeapon)kdClearWeaponAura();kdDropGlints();dead=true;kdTickBlessing(0);kdTickRunHalka(0);kdWingDetach(me);kdArmorDetach(me);if(mount){kdMountDispose(mount);mount=null}if(pet)kdPetDrop(false);if(KD_FAN_TRAIL){KD_FAN_TRAIL.mesh.removeFromParent();KD_FAN_TRAIL.mesh.geometry.dispose();KD_FAN_TRAIL.mesh.material.dispose();KD_FAN_TRAIL=null}kdOltaSok(me);kdReleasePlayerWeapons(me)})}catch(e){console.warn('Oyuncu temizliği',e)}
 return base(id)}}
function kdDress(a,dt){
 a.dress-=dt;if(a.dress>0)return;a.dress=.4;
 kdWith(a,()=>{
  updWeapon();if(P.eq.silah&&!P.eq.silah.rod&&!wHold&&(a.miss=(a.miss||0)+1)>3){a.miss=0;wKey=''}
  const zg=kdZirhG(P),want=kdGearDefinition(zg,P.cls)?.model||null;if((me.kdArmor?.model||null)!==want&&me.kdArmorRequest!=='failed:'+want)kdSyncArmor(me,P.cls,zg);
  if(P.eq.kanat&&!me.kdWings){kdWingWanted=null;const t=P.eq.kanat.tier;if(!KD_WING_READY.get(t))kdWingAsset(t)?.catch?.(()=>{})}
  if((mount?.id||null)!==P.ride&&a.riding!==P.ride){const id=a.riding=P.ride;if(mount){kdMountDispose(mount);mount=null;kdMountResetRider(me);me.an.lock=0}
   if(id)loadChar(MOUNTS[id].model).then(g=>{if(kdPeers.get(a.v.id)!==a||a.riding!==id)return;const c=makeChar(g,MOUNTS[id].h,m=>reg(m.clone()));kdWith(a,()=>{if(mount)kdMountDispose(mount);mount=kdMountBuild(c,id,MOUNTS[id]);scene.add(mount.obj)})}).catch(()=>{a.riding=undefined})}
  if((pet?.id||null)!==P.pet&&a.petting!==P.pet){const id=a.petting=P.pet;kdPetDrop();
   if(id)kdPetMake(id,P.petLv||1,true).then(q=>{if(kdPeers.get(a.v.id)!==a||a.petting!==id){q.free();return}kdWith(a,()=>{kdPetDrop(false);kdPetPlace(q)})}).catch(()=>{a.petting=undefined})}
  else if(pet&&pet.lvl!==P.petLv){pet.level(P.petLv||1);pet.an.once('joy')}})}
/* ---- karşı oyuncunun her karesi ---- */
kdPeerMove=function(a,dt){
 const f=kdFast.get(a.v.id);if(!a.ctx||!f||f.off===null||kdMs()-f.at>3500)return false;
 const t=f.now(!f.peer?.direct),s=f.at_(t);if(!s)return false;
 kdDress(a,dt);const near=Math.hypot(s.x-P.x,s.z-P.z)<75;
 kdWith(a,()=>{
  const ox=P.x,oz=P.z,o=me.obj;P.x=s.x;P.z=s.z;P.y=gY(s.x,s.z);face=s.f;moving=!!s.m;const travel=Math.min(3,Math.hypot(P.x-ox,P.z-oz)),was=dead;dead=!!s.d;
  while(f.ev.length&&f.ev[0].ts<=t){const e=f.ev.shift();try{kdEvent(a,e.e,t-e.ts)}catch(x){console.warn('Efekt',e.e?.[0],e.e?.[1],x)}}
  for(const k in P.fx){P.fx[k].t-=dt;if(P.fx[k].t<=0||dead)delete P.fx[k]}
  const vy=!mount&&moving&&Math.abs(o.position.y-P.y)<.45&&travel<1?o.position.y+(P.y-o.position.y)*(1-Math.exp(-dt*22)):P.y;
  o.position.set(P.x,vy+kdDownLift(me.an),P.z);if(me.kdRideYaw!==undefined)o.rotation.set(0,me.kdRideYaw,0,'YXZ');const df=Math.atan2(Math.sin(face-o.rotation.y),Math.cos(face-o.rotation.y));o.rotation.y+=df*Math.min(1,dt*16);
  if(dead&&!was){me.an.reset();me.an.once('death',1);me.an.lock=99}else if(!dead){if(was){me.an.reset();me.an.loop('idle')}if(mount&&me.an.c.acts.ride)me.an.loop('ride');else if(!s.l||me.an.lock<=0){if(!s.l&&me.an.lock>0&&s.c!==f.oc)me.an.lock=0;me.an.loop(Object.hasOwn(me.an.c.acts,s.c)&&s.c!=='ride'?s.c:'idle',s.r||1,dt)}}
  // Undo reversible near-field pose layers even when crossing beyond 75 m.
  kdOltaRestore(me);kdWarriorFeetRestore(me);kdWeaponRigRestore(me);kdRigEditRestore(me);kdDualDaggerRestore(me);kdBowRestore(me);kdMageRestore(me);kdFanRestore(me);kdMountedRestore(me);me.secondaryMotion?.restore();
  if(!near){me.kdFootState=null;me.kdVA=null;if(me.kdOlta){const o=me.kdOlta;for(const q of [o.grp,o.line,o.sam,o.kan,o.par,o.tut])if(q)q.visible=false}me.an.update(dt);if(mount)kdMountTick(mount,dt,P.x,P.y,P.z,o.rotation.y,travel/Math.max(.001,dt),CFG.player.walk*1.4,TIME,MOUNTS[mount.id]);return}
  me.secondaryMotion??=new KDSecondaryMotion(o);
me.an.update(dt);me.kdMounted=!!mount;
  if(mount){kdMountTick(mount,dt,P.x,P.y,P.z,o.rotation.y,travel/Math.max(.001,dt),CFG.player.walk*1.4,TIME,MOUNTS[mount.id]);mount.obj.visible=true}
  kdMountedLowerPose(me,!!mount,dt,mount?.phase);if(mount)kdMountApplyRider(me,mount,dt);if(!dead)kdWarriorPlantFeet(me,dt,travel,gY);else me.kdFootState=null;
  me.secondaryMotion.apply(dt,dead?0:P.x-ox,dead?0:P.z-oz,!!mount);kdBowPose(me,dt);kdMageStaffPose(me,dt);kdFanPose(me);kdDualDaggerPose(me);if(!dead)kdWeaponRigAfterPose(me,dt,!!mount);kdOltaPose(me,dt);kdFanTipTick(me,dt);kdFanTrailUpdate(dt,me);me.kdTurnLevel=f.spin;kdBladeTrail(dt,me);
  tickWeaponAura(dt);kdTickBlessing(dt);kdTickRunHalka(dt);kdSyncWings(dt);if(pet){pet.gT=1e9;tickPet(dt)}});
 return true};
/* ---- olaylar: hareket klipleri, efektler, sesler ---- */
const kdEntKey=e=>e?.korKey||e?.huntSlot?.id||e?.kdKey||null;
function kdEnc(v,d=0){
 if(v==null||typeof v==='boolean')return v??null;if(typeof v==='number')return Number.isFinite(v)?kdR(v):0;if(typeof v==='string')return v.slice(0,80);
 if(v.isVector3)return{$v:v.toArray().map(n=>kdR(n))};if(v.isColor)return{$c:v.getHex()};if(v.isTexture){for(const k in TX)if(TX[k]===v)return{$t:k};return null}
 if(typeof v==='function'){const p=v();if(!p?.isVector3)return null;const id=++kdFollowSeq;kdTracks.set(id,{fn:v,end:kdMs()+4500});return{$f:id,p:p.toArray().map(n=>kdR(n))}}
 if(v.obj&&Number.isFinite(v.x))return{$e:1,x:kdR(v.x),z:kdR(v.z),k:!!v.kdCritical};if(d>2)return null;if(Array.isArray(v))return v.slice(0,12).map(q=>kdEnc(q,d+1));
 const o={};let n=0;for(const k in v){if(n++>26)break;if(typeof v[k]!=='function')o[k]=kdEnc(v[k],d+1)}return o}
function kdDec(v,a){
 if(v==null||typeof v!=='object')return v??undefined;if(Array.isArray(v))return v.map(q=>kdDec(q,a));if(v.$v)return new THREE.Vector3(...v.$v);if(v.$c!==undefined)return new THREE.Color(v.$c);if(v.$t)return TX[v.$t];
 if(v.$f){const f=kdFast.get(a.v.id),q=new THREE.Vector3(...v.p);f.tr.set(v.$f,q);if(f.tr.size>40)f.tr.delete(f.tr.keys().next().value);return()=>q}
 if(v.$e)return{x:v.x,z:v.z,kdCritical:v.k,kind:'mob',kdCfg:{size:1}};const o={};for(const k in v)o[k]=kdDec(v[k],a);return o}
const kdFX={};
function kdEmit(e){if(kdOut.length<90)kdOut.push(e)}
const kdSharing=()=>started&&!kdReplay&&!kdDepth&&kdTogether()&&kdPeers.size>0;
function kdWrap(name,fn,filter){kdFX[name]=fn;return function(...args){
 if(kdReplay)return fn.apply(this,args);
 if(kdSharing()&&(!filter||filter(args)))kdEmit(['v',name,args.map(v=>typeof v==='function'&&/shoot$/.test(name)?null:kdEnc(v))]); // merminin isabet işlevi asla gönderim sırasında çalıştırılmaz
 kdDepth++;try{return fn.apply(this,args)}finally{kdDepth--}}}
kdSkillCastVfx=kdWrap('cast',kdSkillCastVfx);kdRankCastAccent=kdWrap('accent',kdRankCastAccent);kdKureFx=kdWrap('kure',kdKureFx);kdSkillImpactVfx=kdWrap('impact',kdSkillImpactVfx);kdDragonRoarVfx=kdWrap('roar',kdDragonRoarVfx);kdWarWave=kdWrap('wave',kdWarWave);kdFanContactVfx=kdWrap('fan',kdFanContactVfx);kdStrikeSparks=kdWrap('strike',kdStrikeSparks);kdHitFx=kdWrap('hitfx',kdHitFx);
kdHavaSpin=kdWrap('hspin',kdHavaSpin);kdDevPatla=kdWrap('dev',kdDevPatla);kdSersemFx=kdWrap('sersem',kdSersemFx);kdSkillField=kdWrap('field',kdSkillField);kdSkillVeil=kdWrap('veil',kdSkillVeil);kdSkillParticles=kdWrap('parts',kdSkillParticles);kdSkillArc=kdWrap('arc',kdSkillArc);kdSkillLink=kdWrap('link',kdSkillLink);
kdNinCizgi=kdWrap('ncizgi',kdNinCizgi);kdNinPuf=kdWrap('ninpuf',kdNinPuf);kdNinHalka=kdWrap('nhalka',kdNinHalka);kdNinIsin=kdWrap('nisin',kdNinIsin);kdNinBuhar=kdWrap('nbuhar',kdNinBuhar);kdNinCatlak=kdWrap('ncatlak',kdNinCatlak);kdNinSuret=kdWrap('nsuret',kdNinSuret);kdNinOk=kdWrap('nok',kdNinOk);kdNinYagmur=kdWrap('nyagmur',kdNinYagmur);kdNinEjder=kdWrap('nejder',kdNinEjder);kdNinGuclen=kdWrap('nguclen',kdNinGuclen);
kdMagicColumns=kdWrap('cols',kdMagicColumns);kdMagicOrb=kdWrap('orb',kdMagicOrb);kdMagicCrown=kdWrap('crown',kdMagicCrown);kdMagicShoot=kdWrap('mshoot',kdMagicShoot);shoot=kdWrap('shoot',shoot);
decal=kdWrap('decal',decal);flash=kdWrap('flash',flash);lightBurst=kdWrap('light',lightBurst);ringFx=kdWrap('ring',ringFx);pillarFx=kdWrap('pillar',pillarFx);sparkFx=kdWrap('spark',sparkFx);
pop=kdWrap('pop',pop,a=>a[4]!=='xp');
kdFX.bow=(d,r,p)=>kdBowStart(d,r,p);{const old=kdBowStart;kdBowStart=function(d,r,p){if(kdReplay)return old(d,r,p);const share=kdSharing();kdDepth++;let ok;try{ok=old(d,r,p)}finally{kdDepth--}if(ok&&share)kdEmit(['v','bow',[d,r,p||0]]);return ok}}
{const old=playSnd;kdFX.snd=(c,x,z,v,r)=>{if(Math.hypot(x-kdHome.x,z-kdHome.z)<45)return old(c,x,z,v??1,r??1,kdHome);return false};playSnd=function(c,x,z,v,r){if(kdReplay)return kdFX.snd(c,x??P.x,z??P.z,v,r);if(kdSharing()&&!/^step|amb|music|^ui/.test(c)&&!/^akce|^coin|^pick|^loot/.test(c))kdEmit(['v','snd',[c,kdR(x??P.x),kdR(z??P.z),v??1,r??1]]);return old(c,x,z,v,r)}}
{const old=kdImpactKick;kdImpactKick=function(...a){if(!kdReplay)return old(...a)}}
{const old=log;log=function(...a){if(!kdReplay)return old(...a)}}
{const old=later;later=(t,fn)=>{const a=kdReplay?kdCur:null,d=kdDepth;return old(t,a?()=>{if(kdPeers.get(a.v.id)===a)kdWith(a,fn)}:d?()=>{kdDepth++;try{fn()}finally{kdDepth--}}:fn)}}
const kdHome={x:0,z:0};
{const old=Anim.prototype.once;Anim.prototype.once=function(n,ts=1,fade=.1){const r=old.call(this,n,ts,fade);
 if(!kdReplay&&started&&kdTogether()&&kdPeers.size&&n!=='death'){if(me&&this===me.an){if(!kdDepth){this.kdSaid=['o',n,kdR(ts),kdR(fade),0];if(n.startsWith('kd_wsk_nin_d_'))this.kdSaid[7]=me.kdNinSkillLv||1;kdEmit(this.kdSaid)}}else if(this.kdE&&!this.kdE.dead){const k=kdEntKey(this.kdE);if(k)kdEmit(['m',k,n,kdR(ts),kdR(fade)])}}return r}}
{const old=addEnt;addEnt=function(e){const r=old(e);if(e.an)e.an.kdE=e;return r}}
function kdEvent(a,e,age){
 if(e[0]==='o'){if(age<900&&Object.hasOwn(me.an.c.acts,e[1])){if(e[1].startsWith('kd_wsk_nin_d_'))me.kdNinSkillLv=Number(e[7])||1;Anim.prototype.once.call(me.an,e[1],e[2],e[3]);if(e[4]>0)me.an.lock=e[4];
  if(mount&&(e[5]===0||e[5]===1)&&e[6]>0&&e[7]>=.12&&e[7]<=3&&typeof kdBvBasla==='function'){const b=kdBvBasla(me,e[5],e[7],Math.min(e[6],e[7]*.9),+e[8]||0,+e[9]||0);b.t=Math.min(e[7]*.5,Math.max(0,age/1000||0))}}}
 else if(e[0]==='v'){if(age<900&&kdFX[e[1]])kdFX[e[1]](...e[2].map(v=>kdDec(v,a)))}
 else if(e[0]==='m'){const m=ents.find(q=>!q.dead&&kdEntKey(q)===e[1]);if(m?.an&&age<700){m.an.once(e[2],e[3],e[4]);if(e[5]>0)m.an.lock=e[5]}}
 else if(e[0]==='b'){const m=ents.find(q=>q.chief&&!q.dead&&kdEntKey(q)===e[1]);if(m)kdLocal(()=>later(1.25,()=>{if(!m.dead&&!dead&&canBeHit()&&!inSafe()&&Math.hypot(P.x-e[2],P.z-e[3])<=6)hurtMe(m.chief.atk*1.6,false,m,true)}))}}
// Karşı oyuncunun olayından doğan ama bana etki eden işler kendi bağlamımda çalışır.
function kdLocal(fn){kdAfter.push(fn)}const kdAfter=[];
/* ---- yaratıklar: tek yönetici, herkes aynı kareyi görür ---- */
function kdMobState(e){const k=kdEntKey(e),r=k&&kdMobs.get(k);return r&&kdMs()-r.at<1500?r:null}
function kdDrives(e){
 const r=kdMobState(e);if(e.kdClaim){if(!r||!r.claim||kdNet.id<r.id)return true;e.kdClaim=false;return false}if(r?.claim)return false;
 for(const f of kdFast.values())if(f.last&&f.netId<kdNet.id&&Math.hypot(f.last.x-e.hx,f.last.z-e.hz)<108&&r?.id===f.netId)return false;return true}
{const base=kdFollowHunt;kdFollowHunt=function(e,dt){
 const k=kdEntKey(e);if(!kdTogether()||!k)return base(e,dt);
 if(kdDrives(e))return false;const r=kdMobState(e),f=kdFast.get(r?.room);if(!r||!f)return false;
 const c=cfgOf(e);if(!e.passive&&!r.claim&&r.st===0&&d2(e)<c.aggro&&canBeHit()&&!inSafe()){e.kdClaim=true;return false}
 const s=r.flow.at_(f.now(!f.peer?.direct));if(!s)return true;
 if(Math.hypot(s.x-e.x,s.z-e.z)>12){e.x=s.x;e.z=s.z}else{const q=1-Math.exp(-22*dt);e.x+=(s.x-e.x)*q;e.z+=(s.z-e.z)*q}e.face=s.f;e.moving=!!s.m;e.state=['idle','chase','return'][s.st]||'idle';e.wp=null;return true}}
{const old=updMob;updMob=function(e,dt){old(e,dt);if(kdTogether()){if(e.state==='chase')e.kdClaim=true;else if(e.state==='idle')e.kdClaim=false}}}
{const old=hurtEnt;hurtEnt=function(e,m,k){const r=old(e,m,k);if(kdTogether()&&e.kind==='mob'&&!e.dead&&!kdMobState(e)?.claim)e.kdClaim=true;return r}}
{const old=kdBossSlam;kdBossSlam=function(e){if(!kdTogether()||!kdMobState(e))return old(e);if(!kdDrives(e))return;const t=e.slamAt;old(e);if(e.slamAt!==t&&kdPeers.size)kdEmit(['b',kdEntKey(e),kdR(e.x),kdR(e.z)])}}
// Kor Taşı koruyucuları iki ekranda aynı kimlikle doğar.
let kdWave=null;{const old=kdKorWaves;kdKorWaves=function(e){kdWave={e,n:{}};try{return old(e)}finally{kdWave=null}}}
{const old=spawnMob;spawnMob=function(...a){const m=old(...a);if(m&&kdWave){const w=kdWave.e.waveDone,i=kdWave.n[w]=(kdWave.n[w]??-1)+1;m.kdKey='kg_'+kdWave.e.korKey+'_'+w+'_'+i}return m}}
/* ---- gönderim ---- */
function kdLook(){const f=k=>{const x=P.fx?.[k];return x?.t>0?{v:x.v,t:kdR(x.t,10),lv:x.lv,col:x.col}:undefined},eq={};for(const k of SLOTS)if(P.eq?.[k])eq[k]=kdItem(k,P.eq[k]);return{t:'l',r:kdRoomId,pid:kdMyId(),role:myRole(),title:P.title||'',cls:P.cls,name:P.name,lvl:P.lvl,spec:P.spec,eq,kos:kdKosPaket(P),ride:mount?P.ride:null,pet:pet?P.pet:null,petLv:pet?.lvl||1,petAd:pet?kdPetName(P.pet):'',fx:{fury:f('fury'),weaponAura:f('weaponAura'),ayBlessing:f('ayBlessing'),runHalka:f('runHalka'),atesHayalet:f('atesHayalet'),zehir:f('zehir'),gizli:f('gizli'),golge:f('golge'),ruzgar:f('ruzgar'),irade:f('irade')}}}
function kdShare(dt){
 if(!kdRoomId||!started||!me||!kdInField()){kdOut.length=0;return}
 kdHome.x=P.x;kdHome.z=P.z;kdSendT-=dt;kdMobT-=dt;kdLookT-=dt;
 if(kdLookT<=0){kdLookT=.35;if((kdLookN=(kdLookN+1)%17)===0)kdLookKey='';const l=kdLook(),k=JSON.stringify([l,l.fx.weaponAura&&1,l.fx.ayBlessing&&1,l.fx.runHalka&&1,l.fx.atesHayalet&&1,l.fx.zehir&&Math.floor(l.fx.zehir.t/4)],(q,v)=>q==='t'&&typeof v==='number'?undefined:v);if(k!==kdLookKey){kdLookKey=k;kdNet.send(null,l)}}
 const said=me.an.kdSaid;if(said){said[4]=kdR(Math.max(0,me.an.lock));me.an.kdSaid=null}
 const ts=kdR(kdMs(),10);
 if(P.fx?.gizli?.t>0)for(let i=kdOut.length-1;i>=0;i--)if(['v','o'].includes(kdOut[i][0]))kdOut.splice(i,1);
 if(kdOut.length){const ev=kdOut.splice(0);for(const e of ev)if(e[0]==='m'){const m=ents.find(q=>kdEntKey(q)===e[1]);e[5]=kdR(Math.max(0,m?.an?.lock||0))}kdNet.send(null,{t:'e',r:kdRoomId,ts,e:ev})}
 if(kdSendT<=0){kdSendT=Math.max(0,kdSendT+KD_SEND);const m={t:'f',r:kdRoomId,ts,spin:me.kdTurnLevel||1,hide:!dead&&P.fx?.gizli?.t>0?1:0,x:kdR(P.x),z:kdR(P.z),f:kdR(face),c:me.an.cur?.getClip()?.name||'idle',v:kdR(me.an.rate||1),m:moving||dash||CMD?1:0,l:me.an.lock>0?1:0,d:dead?1:0};
  if(kdTracks.size){m.k=[];const t=kdMs();for(const [id,q] of kdTracks){const p=t<q.end?q.fn():null;if(!p?.isVector3){kdTracks.delete(id);continue}m.k.push([id,...p.toArray().map(n=>kdR(n))])}}
  if(kdMobT<=0){kdMobT=KD_MOBSEND;const list=[],t=kdMs();for(const e of ents){if(e.kind!=='mob'||e.dead||!e.obj.visible)continue;const k=kdEntKey(e);if(!k||!kdDrives(e))continue;let near=false;for(const f of kdFast.values())if(f.last&&Math.hypot(f.last.x-e.x,f.last.z-e.z)<112){near=true;break}if(!near)continue;
    const st=e.state==='idle'?0:e.state==='chase'?1:2,sig=kdR(e.x,50)+'|'+kdR(e.z,50)+'|'+st+(e.kdClaim?1:0)+(e.moving?1:0)+kdR(e.face,10);if(sig===e.kdSig&&t-(e.kdSigT||0)<600)continue;e.kdSig=sig;e.kdSigT=t;list.push([k,kdR(e.x,100),kdR(e.z,100),kdR(e.face,100),st,e.moving?1:0,e.kdClaim?1:0]);if(list.length>=40)break}if(list.length)m.b=list}
  kdNet.send(null,m,true)}
 kdNpcT-=dt;if(kdNpcT<=0){kdNpcT=1.5;if(kdNet.host()===kdNet.id){const l=NPCS.filter(n=>n.patrol&&n.an&&d2(n)<120).slice(0,16).map(n=>[n.id,kdR(n.x,100),kdR(n.z,100),n.pi,kdR(Math.max(0,n.wait||0),10)]);if(l.length)kdNet.send(null,{t:'n',l})}}}
{const old=update;update=function(dt){old(dt);while(kdAfter.length)kdAfter.shift()();if(kdTogether())kdShare(dt);else{kdOut.length=0;kdTracks.clear()}}}
/* ---- alım ---- */
const kdNum=(...n)=>n.every(v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<1e7);
function kdFlowOf(m,p){if(typeof m.r!=='string'||!m.r)return null;let f=kdFast.get(m.r);if(!f){let look=null;
 // Oda el değiştirince oyuncunun kimliği yenilenir; modeli silinmez, yeni kimliğe taşınır.
 for(const [k,q] of kdFast)if(q.netId===p.id){look=q.look;kdFast.delete(k);const a=kdPeers.get(k);if(a?.ch&&!kdPeers.has(m.r)){kdPeers.delete(k);a.v={...a.v,id:m.r};kdPeers.set(m.r,a)}else if(a)kdRemovePeer(k)}
 f=new KDFlow();f.tr=new Map();if(look)f.look={...look,r:m.r};kdFast.set(m.r,f)}f.netId=p.id;f.peer=p;return f}
kdNet.on.f=(m,p)=>{if(!kdNum(m.ts,m.x,m.z,m.f))return;const f=kdFlowOf(m,p);if(!f)return;f.clock(m.ts);
 if(m.ts>=(f.hideTs??-Infinity)){f.hideTs=m.ts;f.hide=!!m.hide&&!m.d}
 f.duelDead=!!m.d;f.spin=Math.min(34,Math.max(1,m.spin|0));f.last={x:m.x,z:m.z,name:p.name,c:String(m.c||'idle').slice(0,60)};f.push({ts:m.ts,x:m.x,z:m.z,f:m.f,c:String(m.c||'idle').slice(0,60),r:clamp(+m.v||1,.05,6),m:m.m,l:m.l,d:m.d});
 if(Array.isArray(m.k))for(const [id,x,y,z] of m.k)if(kdNum(x,y,z))f.tr.get(id)?.set(x,y,z);
 if(Array.isArray(m.b))for(const [k,x,z,fc,st,mv,cl] of m.b.slice(0,60)){if(typeof k!=='string'||!kdNum(x,z,fc))continue;let r=kdMobs.get(k);if(r&&r.id!==p.id&&kdMs()-r.at<900&&r.claim&&!cl)continue;if(!r||r.id!==p.id){r={id:p.id,flow:new KDFlow()};kdMobs.set(k,r)}r.room=m.r;r.at=kdMs();r.claim=!!cl;r.st=st;r.flow.push({ts:m.ts,x,z,f:fc,st,m:mv})}
 if(kdMobs.size>900)for(const [k,r] of kdMobs)if(kdMs()-r.at>5000)kdMobs.delete(k)};
kdNet.on.e=(m,p)=>{if(!kdNum(m.ts)||!Array.isArray(m.e))return;const f=kdFlowOf(m,p);if(!f)return;if(f.off===null)f.clock(m.ts);for(const e of m.e.slice(0,90))if(Array.isArray(e))f.ev.push({ts:m.ts,e});if(f.ev.length>400)f.ev.splice(0,f.ev.length-400)};
kdNet.on.l=(m,p)=>{const f=kdFlowOf(m,p);if(!f)return;f.look=m;const a=kdPeers.get(m.r);if(a?.p&&a.p.cls===m.cls)kdSetLook(a.p,m);else if(a?.ctx)kdRemovePeer(m.r)};
kdNet.on.n=m=>{if(!Array.isArray(m.l))return;for(const [id,x,z,pi,w] of m.l){const n=NPCS.find(q=>q.id===id);if(!n?.patrol||!kdNum(x,z)||!n.patrol[pi])continue;if(Math.hypot(n.x-x,n.z-z)>1.2){n.x=x;n.z=z}n.pi=pi;n.wait=w}};
kdNet.on.join=p=>{kdLookKey='';kdLookT=0;if(started){log(p.name+' oyuna girdi.','#95eddc')}if(p.build!==GAME_BUILD)kdCheckBuild(true)};
kdNet.on.leave=p=>{for(const [k,f] of kdFast)if(f.netId===p.id){kdFast.delete(k);kdRemovePeer(k)}if(started)log(p.name+' oyundan ayrıldı.','#b9a98a')};
kdNet.on.path=()=>{kdLookKey=''};
const kdNetState=()=>!kdNet.live?'Yerel':!kdNet.peers.size?(kdNet.relays?'Oda açık':'Bağlanıyor'):[...kdNet.peers.values()].every(p=>p.direct)?'Doğrudan':'Aktarma';
function kdPeerSpot(id){const f=kdFast.get(id);return f?.hide?null:f?.last||null}
async function kdGoPeer(id){const s=kdPeerSpot(id);if(!s){log('Oyuncunun yeri henüz bilinmiyor.','#ffbd84');return}if(dead||DGS.on)return;const to=navRegion(s.x,s.z);if(!to)return;if(to==='sakura'&&!skRoot){log('Sakura yükleniyor…');await skLoad()}
 let q=null;for(let i=0;i<24&&!q;i++){const x=s.x+(1.6+i*.12)*Math.cos(i*2.4),z=s.z+(1.6+i*.12)*Math.sin(i*2.4);if(walkable(x,z)||to!==navRegion(P.x,P.z)&&to==='sakura'&&sakuraWalk(x-SKO,z))q=[x,z]}if(!q)return;clearMoveState();skArrive(q[0],q[1],s.name);save()}
/* ---- canlı güncelleme ---- */
let kdBuildSeen=null,kdBuildT=0,kdReloadAt=0;
// Use the package version, not just an initial commit snapshot. The launcher
// may finish an update before the old page's first status poll.
async function kdCheckBuild(poke){try{
 const r=await fetch(poke?'/__kor_kontrol__':'/__kor_status__',{cache:'no-store'});if(!r.ok)return;
 const s=await r.json();if(s.ready===false||s.phase==='guncelleniyor'||s.phase==='indiriliyor')return;
 const version=typeof s.version==='string'&&/^\d+(?:\.\d+)+$/.test(s.version)?s.version:null;
 const changed=version?version!==GAME_BUILD:!!s.commit&&kdBuildSeen!==null&&s.commit!==kdBuildSeen;
 if(s.commit)kdBuildSeen=s.commit;
 if(changed&&!kdReloadAt){kdReloadAt=Date.now()+8000;banner('Yeni sürüm indirildi');log('Yeni sürüm indirildi. Oyun birkaç saniye içinde kaldığın yerden yenilenecek.','#ffd7aa')}
}catch(_){}}
setInterval(()=>{if(++kdBuildT%3===0)kdCheckBuild(false);if(!kdReloadAt||Date.now()<kdReloadAt)return;
 const busy=started&&!dead&&(ents.some(e=>!e.dead&&e.state==='chase'&&d2(e)<20&&!kdMobState(e)?.claim)||now-lastHurt<4)&&Date.now()-kdReloadAt<90000;if(busy||enterBusy||PAUSED_LD||typeof kuOn!=='undefined'&&kuOn)return;// kulede tırmanış bölünmez: yenileme aşağı inince yapılır
 kdReloadAt=Infinity;kdReloadHere()},2000);
kdCheckBuild(true);
function kdReloadHere(){if(started){save();try{sessionStorage.setItem('kd_devam',JSON.stringify({u:ACC.user,s:selSlot,t:Date.now(),x:P.x,z:P.z}))}catch(_){}}else if(ACC.user)try{sessionStorage.setItem('kd_devam',JSON.stringify({u:ACC.user,s:selSlot,t:Date.now(),m:1}))}catch(_){}location.reload()}
kdResume=function(){let r=null;try{r=JSON.parse(sessionStorage.getItem('kd_devam'));sessionStorage.removeItem('kd_devam')}catch(_){}if(!r||Date.now()-r.t>120000||!accDB().users[r.u]||!r.m&&!slotsOf(r.u)[r.s])return false;ACC.user=r.u;selSlot=r.s;showMenu('select');if(r.m)return true;
 enterWorld().then(()=>{if(started&&navRegion(r.x,r.z)==='yelkor'&&walkable(r.x,r.z)){P.x=r.x;P.z=r.z;P.y=gY(r.x,r.z);me.obj.position.set(P.x,P.y,P.z)}}).catch(e=>{console.warn(e);showMenu('select')});return true};
window.__coop={net:kdNet,fast:kdFast,peers:()=>[...kdPeers.values()].map(a=>({id:a.v.id,n:a.v.name,x:kdR(a.ch?.obj.position.x??0),z:kdR(a.ch?.obj.position.z??0),clip:a.an?.cur?.getClip()?.name,weapon:!!a.ctx?.[4],armor:!!a.m?.kdArmor,wings:!!a.m?.kdWings,mount:a.ctx?.[7]?.id||null,fx:Object.keys(a.p?.fx||{}),net:kdNetState()})),mobs:()=>ents.filter(e=>e.kind==='mob'&&!e.dead).map(e=>[kdEntKey(e),kdR(e.x),kdR(e.z),e.state,kdDrives(e)?1:0,Math.round(e.hp)]),me:()=>[P.x,P.z,face,me?.an.cur?.getClip()?.name],P:()=>P,go:kdGoPeer,spells:()=>KD_SPELL_FX.length,learn:()=>{P.lvl=40;kdEnsureSpec(P,true);const st=specState();st.a=[20,20,20,20,20];god=true;calc();return SKILLS().map(s=>s.n)},cast:i=>{const n=document.querySelector('#log').lastChild;cds[i]=0;P.mp=S.mp;P.sp=99;skill(i);const m=document.querySelector('#log').lastChild;return[cds[i],P.mp,SKILLS()[i]?.n,m!==n?m?.textContent:'']},seen:{}};
{const e0=kdEvent;kdEvent=function(a,e,age){const s=window.__coop.seen,k=e[0]==='v'?'v:'+e[1]:e[0];s[k]=(s[k]||0)+1;return e0(a,e,age)}}
