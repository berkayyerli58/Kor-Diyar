/* GM Model Workshop — independent skeletons and editable, reversible pose
   layers. The working world renderer is reused offscreen; no second WebGL
   context is required and shared source models are never modified. */
let KD_LAB=null;
const KD_LAB_MODELS={nin:'Ninja',war:'Savaşçı',spi:'Ay Işığı',mag:'Kara Büyücü',asn:'Suikastçı (arşiv)',...Object.fromEntries(Object.keys(KD_MESHY_ANIMALS).map(k=>[k,k])),npc_chronicler:'Bilgin',npc_darksteel:'Muhafız',npc_green:'Yeşil NPC',npc_peasant:'Köylü',npc_wanderer:'Gezgin',wings_crimson:'Kızıl Tutulma',wings_lightning:'Şimşek Kanatları',wings_feather:'Göksel Tüy'};
const KD_RIG_EDIT_VERSION=2,KD_RIG_EDIT_CLASSES=['war','spi','mag'];
const kdEditNum=(n,lo,hi,f=0)=>Number.isFinite(Number(n))?THREE.MathUtils.clamp(Number(n),lo,hi):f;
const kdEditVector=(a,lim)=>[0,1,2].map(i=>kdEditNum(a?.[i],-lim,lim));
const kdEditSafeKey=k=>typeof k==='string'&&k.length<=100&&/^[\w .:\-]+$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
function kdRigEditSanitize(data,asset){
 const result={version:KD_RIG_EDIT_VERSION,asset:String(asset||data?.asset||'').slice(0,140),poses:Object.create(null)};
 if(!data||data.version!==KD_RIG_EDIT_VERSION||data.asset!==result.asset)return result;
 for(const [scope,p] of Object.entries(data.poses||{}).slice(0,96)){
  if(scope!=='*'&&!kdEditSafeKey(scope)||!p||typeof p!=='object')continue;
  const q={sockets:Object.create(null),bones:Object.create(null)};
  for(const side of ['Right','Left'])if(p.sockets?.[side]){
   const v=p.sockets[side];q.sockets[side]={position:kdEditVector(v.position,12),rotation:kdEditVector(v.rotation,60),size:kdEditNum(v.size,.75,1.25,1)};
  }
  for(const [name,value] of Object.entries(p.bones||{}).slice(0,96))if(kdEditSafeKey(name))q.bones[name]=kdEditVector(value,45);
  if(p.grip!==undefined&&p.grip!==null)q.grip=kdEditNum(p.grip,0,1,1);
  result.poses[scope]=q;
 }
 return result;
}
function kdRigEditPoseFor(profile,scope,create=false){
 if(!profile.poses[scope]&&create)profile.poses[scope]={sockets:Object.create(null),bones:Object.create(null)};
 return profile.poses[scope]||{sockets:{},bones:{}};
}
function kdRigEditRestore(actor){
 const layer=actor?.kdEditLayer;if(!layer)return;
 for(const [b,v] of layer.bones){b.quaternion.copy(v)}
 for(const [h,v] of layer.holders){h.position.copy(v.p);h.quaternion.copy(v.q);h.scale.copy(v.s)}
 for(const [o,influence] of layer.morphs)if(o.morphTargetInfluences)o.morphTargetInfluences[0]=influence;
 actor.kdEditLayer=null;
}
function kdRigEditCombined(p,clip){
 if(!p)return null;const a=kdRigEditPoseFor(p,'*'),b=clip&&clip!=='*'?kdRigEditPoseFor(p,clip):{sockets:{},bones:{}},out={sockets:{},bones:{},grip:b.grip??a.grip};
 for(const side of ['Right','Left'])if(a.sockets[side]||b.sockets[side]){
  const x=a.sockets[side],y=b.sockets[side];out.sockets[side]={position:kdEditVector([0,1,2].map(i=>(x?.position?.[i]||0)+(y?.position?.[i]||0)),12),rotation:kdEditVector([0,1,2].map(i=>(x?.rotation?.[i]||0)+(y?.rotation?.[i]||0)),60),size:kdEditNum((x?.size||1)*(y?.size||1),.75,1.25,1)};
 }
 for(const n of new Set([...Object.keys(a.bones),...Object.keys(b.bones)]))out.bones[n]=kdEditVector([0,1,2].map(i=>(a.bones[n]?.[i]||0)+(b.bones[n]?.[i]||0)),45);
 return out;
}
// Applied after the base animation/class hand pose, before collision IK,
// and undone before the mixer writes the next frame. No cumulative drift.
function kdRigEditApply(actor,profile=actor?.kdRigEditProfile){
 if(!actor?.obj||!profile)return;
 const clip=actor.an?.cur?.getClip()?.name||'idle',p=kdRigEditCombined(profile,clip);
 if(!p||(!Object.keys(p.sockets).length&&!Object.keys(p.bones).length&&p.grip===undefined))return;const layer={bones:new Map(),holders:new Map(),morphs:new Map()},toQ=a=>new THREE.Quaternion().setFromEuler(new THREE.Euler(...a.map(x=>x*Math.PI/180),'XYZ'));
 for(const [name,v] of Object.entries(p.bones)){if(!v.some(Boolean))continue;const b=actor.obj.getObjectByName(name)||kdRigBone(actor.obj,name);if(!b?.isBone)continue;layer.bones.set(b,b.quaternion.clone());b.quaternion.multiply(toQ(v)).normalize()}
 actor.obj.updateMatrixWorld(true);
 for(const [side,v] of Object.entries(p.sockets)){
  const s=actor.kdSockets?.get(side);if(!s?.holder||!s.holder.parent)continue;const h=s.holder,ws=Math.max(.00001,s.hand.getWorldScale(new THREE.Vector3()).x);
  layer.holders.set(h,{p:h.position.clone(),q:h.quaternion.clone(),s:h.scale.clone()});
  h.position.add(new THREE.Vector3().fromArray(v.position).multiplyScalar(.01/ws));h.quaternion.multiply(toQ(v.rotation)).normalize();h.scale.multiplyScalar(v.size);
 }
 if(p.grip!==undefined&&actor.kdSockets?.size)actor.obj.traverse(o=>{if((o.userData.kdIronGrip||o.userData.kdSpiritGrip)&&o.morphTargetInfluences?.length){layer.morphs.set(o,o.morphTargetInfluences[0]);o.morphTargetInfluences[0]=p.grip}});
 actor.kdEditLayer=layer;actor.obj.updateMatrixWorld(true);
}
function kdLabKey(kind,id){return 'kd-model-workshop-v2:'+String(ACC.user||'local')+':'+kind+':'+id}
function kdLabStored(kind,id){try{return kdRigEditSanitize(JSON.parse(localStorage.getItem(kdLabKey(kind,id))||'null'),id)}catch(_){return kdRigEditSanitize(null,id)}}
function kdLabSetLive(actor,asset){if(!actor)return;const p=staffCan('test')&&KD_RIG_EDIT_CLASSES.includes(asset)?kdLabStored('live',asset):null;actor.kdRigEditProfile=p&&Object.keys(p.poses).length?p:null}
function kdLabMake(g,sc,id='',processed=false){
 const root=SkeletonUtils.clone(g.scene),group=new THREE.Group();group.add(root);root.updateMatrixWorld(true);
 const bb=new THREE.Box3().setFromObject(root,true),height=bb.max.y-bb.min.y;if(!Number.isFinite(height)||height<.0001||bb.isEmpty())throw Error('Geçersiz model boyutu');
 const playable=KD_RIG_EDIT_CLASSES.includes(id);const scale=((CLASSES[id]?.h||1.8)*(playable&&typeof KCH_S!=='undefined'?KCH_S:1))/height;root.scale.multiplyScalar(scale);root.position.multiplyScalar(scale);root.position.y-=bb.min.y*scale;
 if(!playable){root.position.x-=bb.getCenter(new THREE.Vector3()).x*scale;root.position.z-=bb.getCenter(new THREE.Vector3()).z*scale;}
 const body=new Map(),bones=new Map(),ownGeos=new Set(),ownMats=new Set();
 root.traverse(o=>{if(o.isBone)bones.set(o.name,{b:o,p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()});if(o.isMesh){
   const copy=m=>processed&&playable&&typeof playerModelMaterial==='function'?playerModelMaterial(id,g,m,true):m.clone();o.material=Array.isArray(o.material)?o.material.map(copy):copy(o.material);
   for(const m of Array.isArray(o.material)?o.material:[o.material])ownMats.add(m);
   body.set(o,{geo:o.geometry,mats:(Array.isArray(o.material)?o.material:[o.material]).map(m=>({m,map:m.map,color:m.color?.clone()}))});o.frustumCulled=false;
 }});
 sc.add(group);group.updateMatrixWorld(true);const helper=new THREE.SkeletonHelper(root);helper.visible=false;sc.add(helper);
 const mixer=new THREE.AnimationMixer(root),acts=Object.fromEntries((g.animations||[]).map(c=>[c.name,mixer.clipAction(c)]));
 const actor={obj:group,meshy:!!g.userData?.meshy,an:{cur:null,c:{mixer,acts}}};
 return {g,id,processed,root,group,actor,helper,mixer,acts,action:null,body,bones,ownGeos,ownMats,height:height*scale,weapon:null,clip:'',scene:sc};
}
function kdLabReleaseWeapon(s){
 if(!s)return;const a=s.actor;kdWeaponRigRestore(a);kdRigEditRestore(a);kdFanRestore(a);kdMageRestore(a);
 if(a.kdFan)kdFanDetach(a);if(a.kdMageStaff)kdMageDetach(a);
 if(s.weapon?.parent)kdUnbindWeaponSocket(a,s.weapon);
 if(a.kdIronGrip)kdSetWarriorGrip(a.obj,false);
 for(const m of s.weaponMats||[])m.dispose();s.weaponMats=new Set();s.weapon=null;
}
async function kdLabMountWeapon(s,mode,tier=0){
 const request=(s.weaponSeq||0)+1;s.weaponSeq=request;kdLabReleaseWeapon(s);if(!s.processed||mode==='none'||!KD_RIG_EDIT_CLASSES.includes(s.id))return;
 const a=s.actor,hand=kdRigBone(a.obj,'RightHand');if(!hand)throw Error('Sağ el kemiği yok');
 const before=new Set();s.root.traverse(o=>{if(o.isMesh)before.add(o.geometry)});
 if(s.id==='spi'){s.weapon=kdFanMount(a,{tier,plus:0});}
 else if(s.id==='mag'){const w=await clsWeapon('mag');if(s.disposed||request!==s.weaponSeq)return;if(!w)throw Error('Asa yüklenemedi');s.weapon=kdMageMount(a,w,{tier,plus:0},'mag')}
 else{
  const w=tier===0?(KD_IRON_SWORD||await loadIronSword()):WPN[Math.max(0,tier-1)];if(s.disposed||request!==s.weaponSeq)return;if(!w)throw Error('Kılıç yüklenemedi');
  const holder=new THREE.Group(),inner=w.clone(true);inner.userData={...w.userData};
  s.weaponMats=new Set();inner.traverse(o=>{if(o.isMesh){o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();for(const m of Array.isArray(o.material)?o.material:[o.material])s.weaponMats.add(m)}});
  holder.add(inner);holder.scale.setScalar(1/Math.max(.00001,hand.getWorldScale(new THREE.Vector3()).x));kdScaleHeldWeapon(inner,holder);
  if(!a.kdIronGrip)a.kdIronGrip=kdPrepareWarriorGrip(a.obj,hand);
  kdFitWarriorWeapon(holder,inner.userData.axis);kdSetWarriorGrip(a.obj,true);kdBindWeaponSocket(a,holder,'Right','sword');s.weapon=holder;
 }
 if(!s.weapon)throw Error('Silah bağlantısı oluşturulamadı');
 // A new measured hand morph belongs only to this isolated view.
 for(const [o,record] of s.body)if(o.geometry!==record.geo&&!before.has(o.geometry)){s.ownGeos.add(o.geometry);record.geo=o.geometry}
}
function kdLabDispose(s){if(!s||s.disposed)return;s.disposed=true;kdLabReleaseWeapon(s);s.mixer.stopAllAction();s.mixer.uncacheRoot(s.root);s.group.removeFromParent();s.helper.removeFromParent();s.helper.dispose();s.group.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()});for(const g of s.ownGeos)g.dispose();for(const m of s.ownMats)m.dispose()}
function kdLabResetBones(s){for(const {b,p,q,s:scale} of s.bones.values()){b.position.copy(p);b.quaternion.copy(q);b.scale.copy(scale)}s.group.updateMatrixWorld(true)}
function kdLabSetClip(s,name,phase=0){
 if(!s)return;kdWeaponRigRestore(s.actor);kdRigEditRestore(s.actor);kdMageRestore(s.actor);kdFanRestore(s.actor);s.mixer.stopAllAction();kdLabResetBones(s);s.action=s.acts[name]||null;s.clip=name;s.actor.an.cur=s.action;
 if(s.action){s.action.reset().play();s.action.time=s.action.getClip().duration*phase;s.mixer.update(0)}
}
function kdLabTickView(s,l,dt,phase=null){
 if(!s)return;const a=s.actor;kdWeaponRigRestore(a);kdRigEditRestore(a);kdMageRestore(a);kdFanRestore(a);kdMountedRestore(a);
 if(s.action){if(phase!==null){s.action.time=Math.min(s.action.getClip().duration-.00001,Math.max(0,phase*s.action.getClip().duration));s.mixer.update(0)}else s.mixer.update(dt)}
 s.group.updateMatrixWorld(true);
 if(s.processed){if(s.action){kdMageStaffPose(a,dt);kdFanPose(a)}kdRigEditApply(a,l.profile);if(s.action)kdWeaponRigAfterPose(a,dt,s.clip==='ride')}
}
function kdLabMaterialSettings(l){
 const channel=l.$('channel').value,level=+l.$('lod').value;
 for(const s of [l.raw,l.live].filter(Boolean)){s.helper.visible=l.$('bones').checked;
  for(const [o,record] of s.body){const L=typeof LODG!=='undefined'?LODG.get(record.geo):null;o.geometry=s.processed&&L?L[level]||record.geo:record.geo;
   for(const {m,map,color} of record.mats){m.wireframe=l.$('wire').checked;if(m.color){m.map=channel==='pbr'?map:(channel==='map'?map:m[channel]||null);m.color.copy(channel==='pbr'?color:new THREE.Color(m.map?0xffffff:0x343434));m.needsUpdate=true}}
  }
 }
}
function kdLabStatus(l,message,error=false){l.$('status').textContent=message;l.$('status').classList.toggle('kd-lab-error',error)}
function kdLabClipLabel(name){
 const known={idle:'Bekleme',walk:'Yürüme',run:'Koşma',ride:'Binek',death:'Ölüm',hit:'Darbe tepkisi',cast:'Büyü',atk1:'Saldırı 1',atk2:'Saldırı 2',atk3:'Saldırı 3',kd_atk1:'Normal kombo 1',kd_atk2:'Normal kombo 2',kd_atk3:'Normal kombo 3',kd_fan_atk1:'Çan kombo 1',kd_fan_atk2:'Çan kombo 2',kd_fan_atk3:'Çan dönüş vuruşu',kd_select_idle:'Seçim ekranı',kd_war_unarmed_idle:'Silahsız bekleme',kd_war_unarmed_walk:'Silahsız yürüme',kd_war_unarmed_run:'Silahsız koşma'};
 return known[name]||(name.startsWith('kd_magic_')?'Yetenek · '+name.slice(9).replaceAll('_',' '):name)
}
function kdLabBoneLabel(n){const k=n.replace(/^.*[:|]/,'').replace(/^mixamorig\d*/i,''),side=k.startsWith('Left')?'Sol ':k.startsWith('Right')?'Sağ ':'',key=k.replace(/^(Left|Right)/,'');const tr={Hips:'Kalça',Spine:'Bel',Spine1:'Omurga',Spine2:'Göğüs',Neck:'Boyun',Head:'Kafa',Shoulder:'Omuz',Arm:'Üst kol',ForeArm:'Dirsek / ön kol',Hand:'El / bilek',UpLeg:'Üst bacak',Leg:'Diz',Foot:'Ayak',ToeBase:'Ayak ucu'};return side+(tr[key]||key)}
function kdLabDraft(l){return kdRigEditPoseFor(l.profile,l.$('scope').value==='clip'?(l.$('clip').value||'idle'):'*',true)}
function kdLabRefreshFields(l){
 const p=kdLabDraft(l),v=p.sockets[l.$('side').value]||{position:[0,0,0],rotation:[0,0,0],size:1},b=p.bones[l.$('bone').value]||[0,0,0];
 for(const [ids,vals] of [[['px','py','pz'],v.position],[['rx','ry','rz'],v.rotation],[['bx','by','bz'],b]])ids.forEach((k,i)=>kdLabField(l,k,vals[i]));
 kdLabField(l,'size',v.size);kdLabField(l,'grip',p.grip??1);const scope=l.$('scope').value==='clip'?kdLabClipLabel(l.$('clip').value||'idle'):'Tüm hareketler';l.$('scopeNote').textContent=scope;
 l.$('boneCount').textContent=Object.keys(p.bones).filter(k=>p.bones[k].some(Boolean)).length+' düzenlenen eklem';const has=!!l.live?.actor.kdSockets?.get(l.$('side').value);l.$('weaponNote').textContent=has?'Gerçek oyun silahı · cm / derece':'Bu elde silah yok; eklemler ayarlanabilir.';for(const k of ['px','py','pz','rx','ry','rz','size','grip']){const disabled=!has||(k==='grip'&&l.live?.id==='mag');l.$(k).disabled=disabled;const r=l.panel.querySelector('[data-lab-range="'+k+'"]');if(r)r.disabled=disabled}
}
function kdLabField(l,key,value){l.$(key).value=value;const r=l.panel.querySelector('[data-lab-range="'+key+'"]');if(r)r.value=value}
function kdLabEdit(l,key,value){
 if(!staffCan('inspect')||!l.live)return;const d=kdLabDraft(l),side=l.$('side').value,name=l.$('bone').value;
 if(['px','py','pz','rx','ry','rz','size'].includes(key)){
  const s=d.sockets[side]||(d.sockets[side]={position:[0,0,0],rotation:[0,0,0],size:1});
  if(key==='size')s.size=kdEditNum(value,.75,1.25,1);
  else if(key[0]==='p')s.position['xyz'.indexOf(key[1])]=kdEditNum(value,-12,12);
  else s.rotation['xyz'.indexOf(key[1])]=kdEditNum(value,-60,60);
 }else if(['bx','by','bz'].includes(key)&&name){const b=d.bones[name]||(d.bones[name]=[0,0,0]);b['xyz'.indexOf(key[1])]=kdEditNum(value,-45,45)}
 else if(key==='grip')d.grip=kdEditNum(value,0,1,1);
 kdLabRefreshFields(l);l.$('dirty').textContent='Kaydedilmemiş değişiklik';
}
function kdLabSetAnimation(l,name){const def=name===''?'':l.live?.acts[name]?name:(l.live?.acts.idle?'idle':Object.keys(l.live?.acts||{})[0]||'');l.$('clip').value=def;kdLabSetClip(l.live,def,0);kdLabSetClip(l.raw,def===''?'':l.raw?.acts[def]?def:(l.raw?.acts.idle?'idle':''),0);l.$('time').value=0;kdLabRefreshFields(l)}
function kdLabPopulate(l){
 const g=l.live.g;const names=Object.keys(l.live.acts),ordered=['idle','walk','run','kd_atk1','kd_atk2','kd_atk3','kd_fan_atk1','kd_fan_atk2','kd_fan_atk3','ride','hit','death'];const sorted=[...ordered.filter(n=>names.includes(n)),...names.filter(n=>!ordered.includes(n))];
 l.$('clip').replaceChildren(new Option('Bind / T-poz',''),...sorted.map(n=>new Option(kdLabClipLabel(n),n)));
 const bones=[...l.live.bones.keys()];l.$('bone').replaceChildren(new Option('Eklem seç',''),...bones.map(n=>new Option(kdLabBoneLabel(n),n)));
 l.$('bone').value=bones.find(n=>/RightHand$/.test(n))||bones.find(n=>/Spine2$/.test(n))||bones[0]||'';
 l.$('report').textContent=JSON.stringify({oyun:g.userData?.kdModelReport||kdInspectModel(g),dosya:l.raw&&(l.raw.g.userData?.kdModelReport||kdInspectModel(l.raw.g))},null,2);
 l.$('name').textContent=KD_LAB_MODELS[l.id]||l.id.replace('yerel:','');l.$('modelInfo').textContent=(((g.userData?.kdModelReport?.triangles)||kdInspectModel(g).triangles).toLocaleString('tr-TR'))+' üçgen · '+bones.length+' kemik · '+names.length+' animasyon';
 kdLabMaterialSettings(l);kdLabSetAnimation(l,names.includes('idle')?'idle':names[0]||'');
}
async function kdLabGameAsset(id){
 if(KD_RIG_EDIT_CLASSES.includes(id))return clsModel(id);
 if(KD_MESHY_ANIMALS[id])return kdLoadAnimal(id);
 if(id.startsWith('npc_'))return kdVillageNpcRig(await kdLoadMeshy(id),id);
 if(id.startsWith('wings_'))return kdLoadMeshy(id);
 return kdLabRawAsset(id);
}
async function kdLabRawAsset(id){const cls=MESHY_MODELS[id],url=cls?'assets/chars/meshy_'+cls+'.glb':'assets/meshy/'+(id==='fox'?'red_fox':id)+'.glb',r=await cachedFetch(url);if(!r.ok)throw Error('GLB '+r.status+' · '+url);return kdParseAsset(await r.arrayBuffer(),cls?'humanoid':'native',url.slice(0,url.lastIndexOf('/')+1),{configure:false})}
async function kdLabEnsureRaw(l){
 if(l.raw||l.rawLoading||!l.id||l.id.startsWith('yerel:'))return;const token=l.token,id=l.id;l.rawLoading=true;
 try{const g=await kdLabRawAsset(id);if(KD_LAB!==l||token!==l.token)return;l.raw=kdLabMake(g,l.scenes[0],id,false);kdLabSetClip(l.raw,l.$('clip').value===''?'':l.raw.acts[l.$('clip').value]?l.$('clip').value:(l.raw.acts.idle?'idle':''),+l.$('time').value);kdLabMaterialSettings(l);l.$('report').textContent=JSON.stringify({oyun:l.live.g.userData?.kdModelReport||kdInspectModel(l.live.g),dosya:g.userData?.kdModelReport||kdInspectModel(g)},null,2);kdLabStatus(l,'GLB ve oyun modeli hazır.')}
 catch(e){if(KD_LAB===l&&token===l.token){kdLabStatus(l,'Ham GLB açılamadı: '+e.message+' · Oyun modeli görünmeye devam ediyor.',true);l.$('view').value='game'}}
 finally{if(KD_LAB===l&&token===l.token)l.rawLoading=false}
}
async function kdLabLoad(l,id,file=null){
 if(!staffCan('inspect'))return;const token=++l.token;l.loading=true;kdLabStatus(l,'Oyun modeli hazırlanıyor…');l.$('dirty').textContent='';l.$('view').value='game';l.rawLoading=false;
 for(const v of [l.live,l.raw,...l.crowd])kdLabDispose(v);l.live=l.raw=null;l.crowd=[];l.$('crowd').value='0';
 try{let g;if(file){if(file.size>100*1024*1024)throw Error('GLB sınırı 100 MB');g=await kdParseAsset(await file.arrayBuffer(),'native','',{configure:false})}else g=await kdLabGameAsset(id);
  if(KD_LAB!==l||token!==l.token||!staffCan('inspect'))return;
  l.id=file?'yerel:'+file.name:id;l.profile=kdLabStored('draft',l.id);l.saved=kdRigEditSanitize(l.profile,l.id);l.live=kdLabMake(g,l.scenes[1],id,true);l.live.id=l.id;
  l.$('scale').value=1;l.$('yaw').value=0;l.$('weapon').value=KD_RIG_EDIT_CLASSES.includes(id)?'yes':'none';l.$('tier').value='0';l.$('scope').value='all';
  l.$('weapon').disabled=!KD_RIG_EDIT_CLASSES.includes(id);l.$('tier').disabled=!['war','spi'].includes(id);
  if(file)l.raw=kdLabMake(g,l.scenes[0],l.id,false);
  kdLabPopulate(l);kdLabStatus(l,(g.userData?.meshy||!KD_RIG_EDIT_CLASSES.includes(id)?'Model hazır.':'Eski yedek model görüntüleniyor; Meshy yüklemesini kontrol et.'));
  // Do not block the visible body on optional equipment/LOD or raw GLB.
  try{await kdLabMountWeapon(l.live,l.$('weapon').value,0)}catch(e){kdLabStatus(l,'Model hazır · '+e.message,true)}
  if(KD_LAB!==l||token!==l.token)return;kdLabRefreshFields(l);buildCharLOD(g.scene).catch(e=>console.warn(e));
 }catch(e){if(KD_LAB===l&&token===l.token)kdLabStatus(l,'Model yüklenemedi: '+e.message,true)}
 finally{if(KD_LAB===l&&token===l.token)l.loading=false}
}
function kdLabCrowd(l,n){for(const s of l.crowd)kdLabDispose(s);l.crowd=[];if(!l.live)return;for(let i=0;i<Math.min(30,n);i++){const s=kdLabMake(l.live.g,l.scenes[1],l.id,false);s.group.position.set((i%6-2.5)*.85,0,-(Math.floor(i/6)+1)*1.1);s.group.scale.setScalar(.8);kdLabSetClip(s,s.acts.walk?'walk':'idle',(i*.13)%1);l.crowd.push(s)}}
function kdLabSave(l,apply=false){
 if(!staffCan(apply?'test':'inspect')||!l.id)return;
 const p=kdRigEditSanitize(l.profile,l.id);try{localStorage.setItem(kdLabKey('draft',l.id),JSON.stringify(p));l.saved=kdRigEditSanitize(p,l.id);l.$('dirty').textContent='Kaydedildi';if(apply){
   if(!KD_RIG_EDIT_CLASSES.includes(l.id)){kdLabStatus(l,'Canlıya uygulama yalnızca oynanabilir sınıflarda kullanılabilir.',true);return}
   localStorage.setItem(kdLabKey('live',l.id),JSON.stringify(p));if(me&&P.cls===l.id)kdLabSetLive(me,l.id);admLog('Model düzenleme profili oyuna uygulandı: '+l.id);kdLabStatus(l,'Bu hesapta '+(KD_LAB_MODELS[l.id]||l.id)+' için aktif. Diğer bilgisayarlar için JSON dışa aktar.');
  }else kdLabStatus(l,'Taslak kaydedildi. Canlı oyunda değişiklik yok.');
 }catch(e){kdLabStatus(l,'Kaydedilemedi: '+e.message,true)}
}
function kdLabClearLive(l){if(!staffCan('test')||!KD_RIG_EDIT_CLASSES.includes(l.id))return;localStorage.removeItem(kdLabKey('live',l.id));if(me&&P.cls===l.id)me.kdRigEditProfile=null;kdLabStatus(l,'Canlı oyunda varsayılan tutuş ve poz yeniden etkin.');admLog('Model düzenleme canlı profil kaldırıldı: '+l.id)}
function kdLabExport(l){if(!staffCan('inspect')||!l.id)return;const b=new Blob([JSON.stringify(kdRigEditSanitize(l.profile,l.id),null,2)],{type:'application/json'}),url=URL.createObjectURL(b),a=document.createElement('a');a.href=url;a.download='Kor-Diyar-'+l.id.replace(/[^\w-]/g,'_')+'-poz.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function kdLabRange(key,label,lo,hi,step=1,value=0){return '<label class="kd-lab-axis"><span>'+label+'</span><input data-lab-range="'+key+'" type="range" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+value+'"><input data-lab="'+key+'" type="number" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+value+'"></label>'}
function kdLabClose(){const l=KD_LAB;if(!l)return;KD_LAB=null;++l.token;cancelAnimationFrame(l.raf);for(const s of [l.live,l.raw,...l.crowd])kdLabDispose(s);l.target.dispose();l.axes.geometry.dispose();l.axes.material.dispose();for(const o of l.stageOwned){o.geometry?.dispose();if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose()}l.panel.remove();PAUSED=l.wasPaused;for(const k in keys)keys[k]=false}
function kdLabCamera(l,v,cam,aspect){
 const focus=l.$('focus').value,center=new THREE.Vector3(0,v.height*.51,0),b=focus==='hand'?kdRigBone(v.root,l.$('side').value+'Hand'):focus==='head'?kdRigBone(v.root,'Head'):null;
 if(b)b.getWorldPosition(center);center.add(l.pan);
 const dist=l.distance*(focus==='body'?Math.max(1,v.height/1.8):.47)*Math.max(1,.80/aspect);cam.aspect=aspect;cam.updateProjectionMatrix();cam.position.set(center.x+Math.sin(l.yaw)*Math.cos(l.pitch)*dist,center.y+Math.sin(l.pitch)*dist,center.z+Math.cos(l.yaw)*Math.cos(l.pitch)*dist);cam.lookAt(center);cam.updateMatrixWorld(true)
}
function kdLabScene(renderer,l,sc,v,x,width,height){
 const cam=l.camera;kdLabCamera(l,v,cam,width/height);
 const pick=l.$('bone').value;if(v===l.live&&l.$('axes').checked&&pick){const b=v.bones.get(pick)?.b;l.axes.visible=!!b;if(b){b.getWorldPosition(l.axes.position);b.getWorldQuaternion(l.axes.quaternion)}}else l.axes.visible=false;
 l.target.viewport.set(x,0,width,height);l.target.scissor.set(x,0,width,height);l.target.scissorTest=true;renderer.setRenderTarget(l.target);renderer.render(sc,cam);
}
function kdLabRender(l){
 const canvas=l.$('canvas'),w=Math.max(2,Math.min(1280,Math.floor(canvas.clientWidth))),h=Math.max(2,Math.floor(canvas.clientHeight*w/Math.max(2,canvas.clientWidth)));
 if(w!==l.target.width||h!==l.target.height){l.target.setSize(w,h);canvas.width=w;canvas.height=h;l.pixels=new Uint8Array(w*h*4);l.image=l.ctx.createImageData(w,h)}
 if(!l.pixels){canvas.width=w;canvas.height=h;l.pixels=new Uint8Array(w*h*4);l.image=l.ctx.createImageData(w,h)}
 if(!l.live)return;
 const r=renderer,target=r.getRenderTarget(),vp=r.getViewport(new THREE.Vector4()),scissor=r.getScissor(new THREE.Vector4()),scissorTest=r.getScissorTest(),autoClear=r.autoClear;
 try{r.autoClear=true;r.info.reset();const view=l.$('view').value;
  if(view==='split'&&l.raw){const half=Math.floor(w/2);kdLabScene(r,l,l.scenes[0],l.raw,0,half,h);kdLabScene(r,l,l.scenes[1],l.live,half,w-half,h)}
  else if(view==='raw'&&l.raw)kdLabScene(r,l,l.scenes[0],l.raw,0,w,h);
  else kdLabScene(r,l,l.scenes[1],l.live,0,w,h);
  r.readRenderTargetPixels(l.target,0,0,w,h,l.pixels);
  for(let y=0;y<h;y++)l.image.data.set(l.pixels.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);
  l.ctx.putImageData(l.image,0,0);l.stats={calls:r.info.render.calls,triangles:r.info.render.triangles};
 }finally{r.setRenderTarget(target);r.setViewport(vp);r.setScissor(scissor);r.setScissorTest(scissorTest);r.autoClear=autoClear}
}
function openModelLab(){
 if(!staffCan('inspect'))return;if(KD_LAB){kdLabClose();return}
 const panel=document.createElement('section');panel.id='kdModelLab';panel.className='kd-model-lab kd-workshop';
 panel.innerHTML='<header><div><strong>3D Model Atölyesi</strong><small data-lab="modelInfo">Model yükleniyor</small></div><button data-lab="close" type="button">Kapat ✕</button></header>'+
 '<div class="kd-lab-toolbar"><label>Model <select data-lab="asset"></select></label><label>Görünüm <select data-lab="view"><option value="game">Oyun modeli</option><option value="split">Yan yana karşılaştır</option><option value="raw">Ham GLB</option></select></label><label class="kd-lab-file">GLB yükle <input data-lab="file" type="file" accept=".glb"></label><button data-lab="reload">Yenile</button><label><input data-lab="bones" type="checkbox"> İskelet</label><label><input data-lab="wire" type="checkbox"> Tel kafes</label></div>'+
 '<div class="kd-lab-layout"><main class="kd-lab-stage"><div class="kd-lab-stagebar"><b data-lab="name">Oyun modeli</b><span><button data-lab="front">Ön</button><button data-lab="back">Arka</button><button data-lab="left">Sol</button><button data-lab="right">Sağ</button><button data-lab="zoomout">−</button><button data-lab="zoomin">+</button><label><select data-lab="focus"><option value="body">Tüm vücut</option><option value="hand">El yakın plan</option><option value="head">Yüz yakın plan</option></select></label></span></div><canvas data-lab="canvas"></canvas><div class="kd-lab-stats" data-lab="fps">—</div><div class="kd-lab-timeline"><button data-lab="restart">Başa al</button><button data-lab="prevframe">◀</button><label><input type="checkbox" data-lab="play" checked> Oynat</label><button data-lab="nextframe">▶</button><input data-lab="time" type="range" min="0" max="1" step=".001" value="0"><span data-lab="clock">0.00 sn</span></div><div class="kd-lab-status" data-lab="status" role="status"></div></main>'+
 '<aside class="kd-lab-editor"><div class="kd-lab-edit-head"><b>Animasyon ve düzenleme</b><label>Animasyon <select data-lab="clip"></select></label><label>Uygulama alanı <select data-lab="scope"><option value="all">Tüm hareketler</option><option value="clip">Seçili animasyon</option></select></label><small data-lab="scopeNote">Tüm hareketler</small></div>'+
 '<details open><summary>Silah tutuşu</summary><div class="kd-lab-editorbody"><label>Silah <select data-lab="weapon"><option value="yes">Gerçek silah</option><option value="none">Silahsız</option></select></label><label>Kademe <select data-lab="tier"><option value="0">1. Kademe</option><option value="1">2. Kademe</option><option value="2">3. Kademe</option><option value="3">4. Kademe</option><option value="4">5. Kademe</option></select></label><label>El <select data-lab="side"><option value="Right">Sağ el</option><option value="Left">Sol el</option></select></label><small data-lab="weaponNote"></small><div class="kd-lab-subhead">Sap konumu (cm)</div>'+kdLabRange('px','X',-12,12,.1)+kdLabRange('py','Y',-12,12,.1)+kdLabRange('pz','Z',-12,12,.1)+'<div class="kd-lab-subhead">Sap dönüşü (°)</div>'+kdLabRange('rx','X',-60,60)+kdLabRange('ry','Y',-60,60)+kdLabRange('rz','Z',-60,60)+kdLabRange('size','Boyut',.75,1.25,.01,1)+kdLabRange('grip','Kavrama',0,1,.01,1)+'<button data-lab="resetSocket">Silahı sıfırla</button></div></details>'+
 '<details open><summary>Eklem ve bilek</summary><div class="kd-lab-editorbody"><label>Eklem <select data-lab="bone"></select></label><label><input type="checkbox" data-lab="axes" checked> Eksenleri göster</label>'+kdLabRange('bx','X',-45,45)+kdLabRange('by','Y',-45,45)+kdLabRange('bz','Z',-45,45)+'<small data-lab="boneCount"></small><button data-lab="resetBone">Eklem sıfırla</button></div></details>'+
 '<details><summary>Model / grafik önizleme</summary><div class="kd-lab-editorbody"><label>Ölçek <input data-lab="scale" type="number" min=".5" max="1.5" step=".05" value="1"></label><label>Model yönü <input data-lab="yaw" type="number" min="-360" max="360" step="5" value="0">°</label><label>Oynatma hızı <select data-lab="speed"><option value=".25">0.25×</option><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option></select></label><label>LOD <select data-lab="lod"><option value="0">Orijinal</option><option value="1">Orta</option><option value="2">Uzak</option></select></label><label>Materyal <select data-lab="channel"><option value="pbr">PBR</option><option value="map">Renk</option><option value="normalMap">Normal</option><option value="metalnessMap">Metallic</option><option value="roughnessMap">Roughness</option><option value="aoMap">AO</option><option value="emissiveMap">Işık</option></select></label><label>Kalabalık <select data-lab="crowd"><option value="0">Kapalı</option><option>12</option><option>30</option></select></label><small>Ölçek, yön ve hız sadece önizlemedir.</small></div></details>'+
 '<details><summary>Model ve doku raporu</summary><pre data-lab="report"></pre></details></aside></div>'+
 '<footer class="kd-lab-footer"><span data-lab="dirty"></span><button data-lab="undo">Kaydedilene dön</button><button data-lab="resetAll">Tüm ayarları sıfırla</button><button data-lab="export">JSON dışa aktar</button><label class="kd-lab-file">JSON içe aktar<input data-lab="import" type="file" accept=".json,application/json"></label><button data-lab="clearLive">Canlı ayarı kaldır</button><button data-lab="save">Taslağı kaydet</button><button data-lab="apply" class="kd-lab-primary">Kaydet ve oyuna uygula</button></footer>';
 document.body.appendChild(panel);const $=k=>panel.querySelector('[data-lab="'+k+'"]'),canvas=$('canvas'),ctx=canvas.getContext('2d',{alpha:false});if(!ctx){panel.remove();log('Model atölyesi çizim alanı başlatılamadı.','#ff8a70');return}
 const scenes=[new THREE.Scene(),new THREE.Scene()],stageOwned=[];
 for(const sc of scenes){sc.background=new THREE.Color(0x292825);sc.environment=scene.environment;
  sc.add(new THREE.HemisphereLight(0xd3e4ff,0x9a7a59,2.1));const key=new THREE.DirectionalLight(0xffead0,3.0),fill=new THREE.DirectionalLight(0xd4e6ff,1.4);key.position.set(3,4,4);fill.position.set(-3,2,-3);sc.add(key,fill);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(3.8,64),new THREE.MeshStandardMaterial({color:0x3b3730,roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.015;sc.add(floor);stageOwned.push(floor);
  const grid=new THREE.GridHelper(7,14,0x968266,0x554e40);grid.position.y=-.01;sc.add(grid);stageOwned.push(grid)
 }
 const axes=new THREE.AxesHelper(.16);axes.visible=false;scenes[1].add(axes);
 const target=new THREE.WebGLRenderTarget(2,2,{depthBuffer:true,type:THREE.UnsignedByteType,format:THREE.RGBAFormat});target.texture.colorSpace=THREE.SRGBColorSpace;target.samples=0;
 const l=KD_LAB={panel,$,ctx,target,scenes,stageOwned,axes,camera:new THREE.PerspectiveCamera(36,1,.03,90),raw:null,live:null,crowd:[],profile:kdRigEditSanitize(null,'war'),saved:null,id:'',token:0,raf:0,yaw:.22,pitch:.12,distance:4.0,pan:new THREE.Vector3(),last:0,measure:0,frames:0,wasPaused:PAUSED,loading:false};
 clearMoveState();PAUSED=true;
 $('asset').replaceChildren(...Object.entries(KD_LAB_MODELS).map(([id,n])=>new Option(n,id)));$('asset').value=KD_RIG_EDIT_CLASSES.includes(P.cls)?P.cls:'war';
 function event(k,e){
  if(!staffCan('inspect'))return kdLabClose();if(k==='close')return kdLabClose();
  if(k==='asset'||k==='reload'){kdLabLoad(l,$('asset').value);return}
  if(k==='file'&&e.target.files?.[0]){kdLabLoad(l,'',e.target.files[0]);return}
  if(k==='view'){if($('view').value!=='game')kdLabEnsureRaw(l);return}
  if(k==='front'||k==='back'||k==='left'||k==='right'){l.yaw={front:0,back:Math.PI,left:-Math.PI/2,right:Math.PI/2}[k];l.pitch=.10;l.pan.set(0,0,0);return}
  if(k==='zoomin'||k==='zoomout'){l.distance=THREE.MathUtils.clamp(l.distance*(k==='zoomin'?.84:1.19),1.1,12);return}
  if(!l.live||l.loading)return;
  if(k==='clip'){kdLabSetAnimation(l,$('clip').value);return}
  if(k==='restart'||k==='prevframe'||k==='nextframe'){const d=l.live.action?.getClip().duration||1;$('play').checked=false;$('time').value=k==='restart'?0:THREE.MathUtils.clamp(+$('time').value+(k==='prevframe'?-1:1)/(d*30),0,1);return}
  if(k==='time'){$('play').checked=false;return}
  if(k==='scope'||k==='bone'||k==='side'){kdLabRefreshFields(l);return}
  if(k==='weapon'||k==='tier'){const v=l.live;kdLabMountWeapon(v,$('weapon').value,+$('tier').value).then(()=>{if(KD_LAB===l&&l.live===v)kdLabRefreshFields(l)}).catch(e=>kdLabStatus(l,e.message,true));return}
  if(['wire','bones','lod','channel'].includes(k)){kdLabMaterialSettings(l);return}
  if(k==='crowd'){kdLabCrowd(l,+$('crowd').value);return}
  if(k==='scale'||k==='yaw'){l.live.group.scale.setScalar(kdEditNum($('scale').value,.5,1.5,1));l.live.group.rotation.y=kdEditNum($('yaw').value,-360,360)*Math.PI/180;return}
  if(k==='save'||k==='apply'){kdLabSave(l,k==='apply');return}
  if(k==='clearLive'){kdLabClearLive(l);return}
  if(k==='undo'||k==='resetAll'){l.profile=k==='undo'?kdRigEditSanitize(l.saved,l.id):kdRigEditSanitize(null,l.id);kdLabRefreshFields(l);$('dirty').textContent='Taslak değiştirildi';return}
  if(k==='resetSocket'){const p=kdLabDraft(l);delete p.sockets[$('side').value];delete p.grip;kdLabRefreshFields(l);$('dirty').textContent='Kaydedilmemiş değişiklik';return}
  if(k==='resetBone'){delete kdLabDraft(l).bones[$('bone').value];kdLabRefreshFields(l);$('dirty').textContent='Kaydedilmemiş değişiklik';return}
  if(k==='export'){kdLabExport(l);return}
  if(k==='import'&&e.target.files?.[0]){const f=e.target.files[0];if(f.size>1024*1024){kdLabStatus(l,'Profil dosyası çok büyük.',true);return}f.text().then(txt=>{if(KD_LAB!==l)return;const p=JSON.parse(txt);if(p.asset!==l.id||p.version!==KD_RIG_EDIT_VERSION)throw Error('Profil başka modele ait veya sürümü uyumsuz.');l.profile=kdRigEditSanitize(p,l.id);kdLabRefreshFields(l);$('dirty').textContent='İçe aktarıldı; henüz canlıya uygulanmadı.'}).catch(e=>kdLabStatus(l,e.message,true));e.target.value='';return}
  if(['px','py','pz','rx','ry','rz','bx','by','bz','size','grip'].includes(k))kdLabEdit(l,k,e.target.value);
 }
 panel.addEventListener('click',e=>{const b=e.target.closest('button[data-lab]');if(b)event(b.dataset.lab,e)});
 panel.addEventListener('change',e=>{if(e.target.dataset.lab)event(e.target.dataset.lab,e)});
 panel.addEventListener('input',e=>{if(e.target.dataset.labRange)kdLabEdit(l,e.target.dataset.labRange,e.target.value);else if(e.target.dataset.lab==='time')$('play').checked=false});
 panel.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();kdLabClose()}});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('pointerdown',e=>canvas.setPointerCapture(e.pointerId));canvas.addEventListener('pointermove',e=>{if(!e.buttons)return;if(e.buttons===2||e.shiftKey){l.pan.x-=e.movementX*.004;l.pan.y+=e.movementY*.004}else{l.yaw-=e.movementX*.012;l.pitch=THREE.MathUtils.clamp(l.pitch+e.movementY*.01,-1,1)}});
 canvas.addEventListener('wheel',e=>{e.preventDefault();l.distance=THREE.MathUtils.clamp(l.distance*Math.exp(e.deltaY*.001),1.1,12)},{passive:false});
 function draw(t){if(KD_LAB!==l)return;if(!staffCan('inspect'))return kdLabClose();l.raf=requestAnimationFrame(draw);if(t-l.last<1000/30-2)return;const dt=Math.min(.10,(t-(l.last||t))/1000);l.last=t;
  try{if(l.live){const advance=$('play').checked?dt*(+$('speed').value||1):0,phase=$('play').checked?null:+$('time').value;
   kdLabTickView(l.live,l,advance,phase);kdLabTickView(l.raw,l,advance,phase);for(const s of l.crowd)kdLabTickView(s,l,advance,null);
   if(l.live.action){const d=l.live.action.getClip().duration;if(phase===null)$('time').value=(l.live.action.time%d)/d;$('clock').textContent=l.live.action.time.toFixed(2)+' / '+d.toFixed(2)+' sn'}
   const t0=performance.now();kdLabRender(l);l.frames++;if(t-l.measure>500){$('fps').textContent=(l.measure?Math.round(l.frames*1000/(t-l.measure)):'—')+' FPS · '+(performance.now()-t0).toFixed(1)+' ms · '+(l.stats?.triangles||0).toLocaleString('tr-TR')+' üçgen';l.measure=t;l.frames=0}
  }}catch(e){if(l.drawError!==e.message){l.drawError=e.message;kdLabStatus(l,'Çizim hatası: '+e.message+' · Yenile ile tekrar dene.',true);console.warn(e)}}
 }
 l.raf=requestAnimationFrame(draw);kdLabLoad(l,$('asset').value);
}
{const old=setPlayerClass;setPlayerClass=async function(c){const result=await old(c);kdLabSetLive(me,c);return result}}
{const old=backToSelect;backToSelect=function(){if(KD_LAB)kdLabClose();return old()}}
