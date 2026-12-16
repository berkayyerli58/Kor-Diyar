/* Yelkor 1–5: real licensed quadrupeds, bounded hunting grounds, independent quest chain.
   Old open-world seals, bosses and other unfinished monster families remain disabled. */
const YELKOR_STARTERS={
 vadi_manda:{name:'Yaban Mandası',model:'mnt_buffalo',lvl:2,hp:84,atk:11,def:2,spd:4.0,exp:23,gold:7,size:.58,aggro:0,count:11,zx:-167,zz:254,zr:26,skill:'Boynuz Darbesi',sMult:1.45,sCd:7,color:'#a9a39a',shape:'q',passive:true},
 vadi_ayi:{name:'Orman Ayısı',model:'mnt_bear',lvl:4,hp:174,atk:20,def:4,spd:4.7,exp:39,gold:12,size:.66,aggro:7.5,count:8,zx:-96,zz:322,zr:26,skill:'Pençe Savuruşu',sMult:1.55,sCd:8,color:'#a49a87',shape:'q',passive:false}
};
const STARTER_MODELS=new Map();
for(const [id,d] of Object.entries(YELKOR_STARTERS)){
 const c={...d,starterId:id};DEF.monsters[id]=c;CFG.monsters[id]={...c,...CFG.monsters[id],starterId:id,model:d.model,zx:d.zx,zz:d.zz,zr:d.zr};
 ZMAT[id]='hide';
}
MATDEF.hide.n='Yaban Derisi';MATDEF.hide.d='Yaban hayvanlarından elde edilen geliştirme malzemesi.';
async function loadStarterModels(){
 await Promise.all(Object.entries(YELKOR_STARTERS).map(async([id,d])=>{
  try{const g=await loadChar(d.model);if(!['idle','walk','run'].every(n=>g.animations.some(a=>a.name===n)))throw Error('Eksik hareket animasyonu');STARTER_MODELS.set(id,g)}
  catch(e){console.warn('Yelkor: '+d.name+' modeli yüklenemedi; bölge boş bırakıldı.',e)}
 }));
}
function starterSafe(c,x,z,ignore=null){
 return navRegion(x,z)==='yelkor'&&Math.hypot(x-VILLAGE.x,z-VILLAGE.z)>SAFE.r+24&&Math.hypot(x-DG.x,z-DG.z)>DG.r+16&&Math.hypot(x-c.zx,z-c.zz)<=c.zr&&yelkorRoadClearance(x,z,4.5)&&!yelkorReserved(x,z,5)&&walkable(x,z)&&
 !ents.some(e=>e!==ignore&&!e.dead&&e.starter&&Math.hypot(e.x-x,e.z-z)<4.2);
}
function starterPoint(c,ignore=null){
 for(let i=0;i<90;i++){const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*c.zr,x=c.zx+Math.cos(a)*r,z=c.zz+Math.sin(a)*r;if(starterSafe(c,x,z,ignore))return[x,z]}
 for(let r=0;r<=c.zr;r+=3)for(let i=0;i<24;i++){const a=i*Math.PI/12,x=c.zx+Math.cos(a)*r,z=c.zz+Math.sin(a)*r;if(starterSafe(c,x,z,ignore))return[x,z]}
 return null;
}
// Root-space combat curves, combined with the model's original skeletal idle.
function starterCombatClips(ch,root,yaw,id){
 const base=root.position.clone(),q0=root.quaternion.clone(),dir=new THREE.Vector3(Math.sin(-yaw),0,Math.cos(-yaw)),right=new THREE.Vector3(dir.z,0,-dir.x),bear=id==='vadi_ayi';
 const idle=ch.acts.idle.getClip(),bones=[];
 root.updateWorldMatrix(true,true);
 root.traverse(b=>{if(!b.isBone)return;const n=b.name;
  const role=/^(Rig)?Head_/.test(n)?'head':/^(Rig)?Neck1_/.test(n)?'neck':/^(RigLFLeg1|LegFL1)_/.test(n)?'left':/^(RigRFLeg1|LegFR1)_/.test(n)?'right':null;
  if(!role)return;const src=idle.tracks.find(t=>t.name===n+'.quaternion');
  bones.push({role,b,src,axis:new THREE.Vector3(1,0,0).applyQuaternion(b.getWorldQuaternion(new THREE.Quaternion()).invert()).normalize()});
 });
 const add=(name,times,forward,lift,pitch,roll=[],joints={})=>{
  const pos=[],rot=[];
  for(let i=0;i<times.length;i++){const p=base.clone().addScaledVector(dir,forward[i]);p.y+=lift[i];pos.push(...p.toArray());
   const q=new THREE.Quaternion().setFromAxisAngle(right,pitch[i]).multiply(new THREE.Quaternion().setFromAxisAngle(dir,roll[i]||0)).multiply(q0);rot.push(...q.toArray())}
  const active=bones.filter(b=>joints[b.role]),used=new Set(['.position','.quaternion',root.name+'.position',root.name+'.quaternion',...active.map(b=>b.b.name+'.quaternion')]);
  const tracks=[...idle.tracks.filter(t=>!used.has(t.name)).map(t=>t.clone()),new THREE.VectorKeyframeTrack('.position',times,pos),new THREE.QuaternionKeyframeTrack('.quaternion',times,rot)];
  for(const {role,b,src,axis} of active){const values=[],sample=src?.createInterpolant();
   for(let i=0;i<times.length;i++){const q=sample?new THREE.Quaternion().fromArray(sample.evaluate(times[i]%idle.duration)):b.quaternion.clone();q.multiply(new THREE.Quaternion().setFromAxisAngle(axis,joints[role][i]||0));values.push(...q.normalize().toArray())}
   tracks.push(new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,values));
  }
  const clip=new THREE.AnimationClip(name,times.at(-1),tracks);ch.acts[name]=ch.mixer.clipAction(clip);
 };
 // Ayı ön pençesini kaldırıp savurur; manda başını indirip boynuzuyla atılır.
 add('atk1',[0,.18,.39,.64,.95],[0,-.15,bear?.48:.75,.18,0],[0,bear?.20:.03,.07,.02,0],[0,bear?-.20:.10,bear?.08:-.18,.02,0],[0,bear?.08:0,bear?-.16:0,0,0],bear?{left:[0,-.62,.42,.1,0],head:[0,-.08,.15,0,0]}:{head:[0,.27,-.30,.06,0],neck:[0,.14,-.16,0,0]});
 add('atk2',[0,.2,.4,.7,1],[0,-.12,.55,.17,0],[0,bear?.20:.02,.05,0,0],[0,-.09,.10,-.04,0],[0,bear?-.12:.06,bear?.18:-.09,.04,0],bear?{right:[0,-.65,.46,.08,0],head:[0,-.1,.12,0,0]}:{head:[0,.20,-.21,.08,0],neck:[0,.12,-.12,0,0]});
 add('atk3',[0,.28,.52,.83,1.2],[0,-.25,.90,.25,0],[0,bear?.35:.04,.12,.03,0],[0,bear?-.30:.16,.14,.03,0],[],bear?{left:[0,-.50,.36,.08,0],right:[0,-.50,.36,.08,0],head:[0,-.17,.22,.03,0]}:{head:[0,.35,-.42,.09,0],neck:[0,.18,-.21,0,0]});
 add('hit',[0,.10,.25,.38],[0,-.13,-.04,0],[0,.02,0,0],[0,-.1,.04,0],[0,.06,-.03,0],{head:[0,-.15,.08,0]});
 add('roar',[0,.25,.65,1],[0,0,0,0],[0,.08,.1,0],[0,-.14,-.18,0],[],{head:[0,-.18,-.20,0]});
 add('death',[0,.25,.75,1.35],[0,-.1,-.16,-.16],[0,.06,.16,.12],[0,0,.04,.04],[0,.16,1.2,1.4]);
}
{const old=charFor;charFor=function(kind,c,type){
 const g=kind==='mob'&&STARTER_MODELS.get(type);if(!g)return old(kind,c,type);
 const ch=makeChar(g,2.4,m=>{const n=tintMat(m,c.color,0,.86);n.color.lerp(new THREE.Color(1,1,1),.7);return n});
 const root=ch.obj.children[0],yaw=headYaw(ch.obj),pivot=new THREE.Group();ch.obj.remove(root);pivot.add(root);pivot.rotation.y=yaw;ch.obj.add(pivot);
 starterCombatClips(ch,root,yaw,type);ch.obj.scale.setScalar(c.size);return ch;
}}
{const old=makeElite;makeElite=function(e){if(YELKOR_STARTERS[e.type])return;return old(e)}}
{const old=tagMob;tagMob=function(e){if(e.starter){e.passive=!!YELKOR_STARTERS[e.type].passive;e.leash=25;return}return old(e)}}
{const old=spawnMob;spawnMob=function(type,guard,x,z){
 if(!YELKOR_STARTERS[type])return old(type,guard,x,z);
 if(!STARTER_MODELS.has(type))return null;const c=CFG.monsters[type];if(x===undefined){const p=starterPoint(c);if(!p)return null;[x,z]=p}
 const e=old(type,guard,x,z);e.starter=true;e.home=[x,z];e.passive=!!YELKOR_STARTERS[type].passive;e.obj.position.set(x,gY(x,z),z);return e;
}}
{const old=zonePoint;zonePoint=function(c){return c.starterId?(starterPoint(c)||ents.find(e=>e.starter&&e.type===c.starterId&&walkable(e.hx,e.hz))?.home||[c.zx,c.zz]):old(c)}}
// Only the two explicitly enabled species spawn. Preserve dungeon encounters.
syncCounts=function(){
 for(const e of ents.slice())if(!e.dg&&(!e.starter||!YELKOR_STARTERS[e.type]))removeEnt(e);
 for(const [id,d] of Object.entries(YELKOR_STARTERS)){const list=ents.filter(e=>e.starter&&!e.dg&&e.type===id),count=STARTER_MODELS.has(id)?clamp(Math.round(CFG.monsters[id].count||0),0,18):0;
  for(let i=list.length;i<count;i++){if(!spawnMob(id))break}for(let i=count;i<list.length;i++)removeEnt(list[i]);
 }
};
function starterMove(e,tx,tz,spd,dt){
 const dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz);if(d<.4)return true;
 const s=Math.min(d,spd*dt),nx=e.x+dx/d*s,nz=e.z+dz/d*s;let moved=false;
 if(e.state==='idle'&&ents.some(o=>o!==e&&o.starter&&!o.dead&&Math.hypot(o.x-nx,o.z-nz)<2.1)){e.blocked=(e.blocked||0)+dt;return false}
 if(moveOk(e.x,e.z,nx,nz)){e.x=nx;e.z=nz;moved=true}
 else if(Math.abs(dx)>.05&&moveOk(e.x,e.z,nx,e.z)){e.x=nx;moved=true}
 else if(Math.abs(dz)>.05&&moveOk(e.x,e.z,e.x,nz)){e.z=nz;moved=true}
 e.face=Math.atan2(dx,dz);e.moving=moved;e.blocked=moved?0:(e.blocked||0)+dt;
 return d<=s+.4;
}
{const old=updMob;updMob=function(e,dt){
 if(!e.starter)return old(e,dt);const c=cfgOf(e),d=d2(e),hd=Math.hypot(e.x-e.hx,e.z-e.hz);e.moving=false;
 if(e.state==='idle'){
  if(!e.passive&&d<c.aggro&&canBeHit()&&!inSafe()){e.state='chase';e.wp=null;e.an.once('roar',1.25);playSnd('roar',e.x,e.z,.45,.85);return}
  e.wait-=dt;if(e.wait>0)return;
  if(!e.wp){const a=R(0,6.28),r=R(2,8),x=e.hx+Math.cos(a)*r,z=e.hz+Math.sin(a)*r;e.wp=starterSafe(c,x,z,e)?[x,z]:[e.hx,e.hz];e.blocked=0}
  if(starterMove(e,...e.wp,c.spd*.34,dt)||e.blocked>.8){e.wp=null;e.wait=R(2,6)}return;
 }
 if(e.state==='chase'){
  if(!canBeHit()||inSafe()||hd>25||d>34||e.blocked>1.5){e.state='return';e.blocked=0;return}
  if(e.an.lock>0)return;
  if(d>reach(e)+.05){starterMove(e,P.x,P.z,c.spd,dt);return}
  e.face=Math.atan2(P.x-e.x,P.z-e.z);e.atkT-=dt;e.sT-=dt;
  if(e.atkT<=0){const m=e.sT<=0?c.sMult:1;if(m>1)e.sT=c.sCd;mobAttack(e,c,m);e.atkT=2.1;playSnd(e.passive?'mhurt':'roar',e.x,e.z,.32,e.passive?.7:.9)}return;
 }
 if(e.state==='return'){
  if(starterMove(e,e.hx,e.hz,c.spd,dt)){e.state='idle';e.hp=e.maxhp;e.wait=R(1,4);e.blocked=0}
  else if(e.blocked>2){e.hp=Math.min(e.maxhp,e.hp+dt*8);e.wp=null;if(d>24&&walkable(e.hx,e.hz)){e.x=e.hx;e.z=e.hz;e.state='idle';e.hp=e.maxhp;e.blocked=0}}
 }
}}
const STARTER_QUESTS=[
 {id:'ys1',name:'Vadiye İlk Av',d:'Güney kapısından Kızıl Vadi’ye in. Yaban Mandası (4) yen, Muhtar Tolun’a dön.',ev:'kill',t:'vadi_manda',n:4,lvl:1,rw:{gold:240,exp:88,mats:{pot_hp_m:3}}},
 {id:'ys2',name:'Ormanın Pençesi',d:'Kızıl Vadi’nin güneydoğusunda 4 Orman Ayısı yen ve Muhtar Tolun’a dön.',ev:'kill',t:'vadi_ayi',n:4,lvl:3,rw:{gold:420,exp:150,mats:{pot_hp_m:4,upstone:1}}},
 {id:'ys3',name:'Dericinin Siparişi',d:'Yaban hayvanlarından düşen 3 deri parçasını topla ve Muhtar Tolun’a götür.',ev:'collect',t:'hide',n:3,lvl:4,rw:{gold:350,exp:120,mats:{upstone:2}}}
].map(q=>({...q,yelkorStarter:true}));
QUEST_DEF.push(...STARTER_QUESTS);QUEST_DEF.sort((a,b)=>a.lvl-b.lvl);
const starterPrereq=(p,id)=>{const i=STARTER_QUESTS.findIndex(q=>q.id===id);return i<=0||p.q.done.includes(STARTER_QUESTS[i-1].id)};
YELKOR_ATLAS.push({id:'av_manda',name:'Yaban Mandası av alanı',x:-167,z:254,type:'field',level:'1–3 · Sakin',visit:20},{id:'av_ayi',name:'Orman Ayısı av alanı',x:-96,z:322,type:'field',level:'3–5 · Saldırgan',visit:20});
const starterMarker=q=>atlasPoint(q?.t==='vadi_ayi'?'av_ayi':'av_manda');
{const old=qAccept;qAccept=function(id){const q=qDef(id);if(!q?.yelkorStarter)return old(id);
 if(!nearNpc('muhtar')){log('Av görevini Muhtar Tolun’dan al.','#d4bb92');return}
 if(!starterPrereq(P,id)){log('Önce önceki av görevini tamamla.','#d4bb92');return}
 if(!STARTER_MODELS.size||(q.ev==='kill'&&!STARTER_MODELS.has(q.t))){log('Av bölgesi modeli yüklenemedi; görev geçici olarak kapalı.','#d4bb92');return}
 old(id);if(P.q.act[id]!==undefined)atlasWay=starterMarker(q);
}}
{const old=qTurn;qTurn=function(id){old(id);if(STARTER_QUESTS.some(q=>q.id===id)&&P.q.done.includes(id))atlasWay=null}}
{const old=renderSysBody;renderSysBody=function(){old();if(sysKind!=='quest'||$('#wSys').hidden)return;for(const b of $('#sysBd').querySelectorAll('[data-qa]')){const q=qDef(b.dataset.qa);if(q?.yelkorStarter&&!starterPrereq(P,q.id)){b.disabled=true;b.textContent='Önceki görev gerekli'}}}}
{const old=renderTut;let markup='';renderTut=function(){if(!started||DGS.on||navRegion(P.x,P.z)!=='yelkor')return old();const q=STARTER_QUESTS.find(q=>!P.q.done.includes(q.id));if(!q)return old();
 const n=P.q.act[q.id],active=n!==undefined,how=active?(n>=q.n?'Muhtar Tolun’a dön ve görevi teslim et.':q.d):P.lvl<q.lvl?'Bu görev için '+q.lvl+'. seviyeye ulaş.':'Muhtar Tolun’dan av görevini al.';
 TUTEL.hidden=false;const h='<div class="k-tt">Kızıl Vadi · '+STARTER_QUESTS.filter(q=>P.q.done.includes(q.id)).length+'/3</div><div class="k-st cur"><b>'+esc(q.name)+(active?' · '+n+'/'+q.n:'')+'</b><span>'+esc(how)+'</span></div>';if(h!==markup||TUTEL.innerHTML!==h){TUTEL.innerHTML=h;markup=h}
}}
window.__starterAudit=()=>({models:[...STARTER_MODELS.keys()],animals:ents.filter(e=>e.starter).map(e=>({type:e.type,x:e.x,z:e.z,hp:e.hp,passive:e.passive,clips:Object.keys(e.ch.acts)})),quests:STARTER_QUESTS.map(q=>q.id)});
