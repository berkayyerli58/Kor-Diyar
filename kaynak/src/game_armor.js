// Shape the bind mesh once, before gait generation. Limb offsets move the sockets
// with the hands; the skeleton's inverse bind matrices stay compatible with gear.
// Zırhlar gerçek beden ölçüsüne göre üretilir; burada yalnız çok hafif bir dolgunluk kalır.
// Beden kendi ölçüsünde kalır; geniş ölçek zırhla birleşince karakter basık görünüyordu.
const KD_PHYSIQUE={
 war:{chest:.01,waist:-.03,arm:.02,leg:0,depth:0},
 mag:{chest:.11,waist:.05,arm:.07,leg:.05,depth:.05},
 spi:{chest:.02,waist:-.01,arm:0,leg:0,depth:.01}
};
// Zırhın kol ve bacak parçaları bedene yaklaştırılır. Göğüs ve bel bedenle aynı kalmalı: eklemler ortaktır.
const KD_ARMOR_SLIM={war:{arm:-.15,leg:-.24,depth:-.06},mag:{arm:-.07,leg:-.18,depth:-.02},spi:{arm:-.02,leg:0,depth:0}};
function kdFitPhysique(g,cls,armor=false){
 const fit=armor?{...KD_PHYSIQUE[cls],...KD_ARMOR_SLIM[cls]}:KD_PHYSIQUE[cls];if(!KD_PHYSIQUE[cls]||g.userData?.kdPhysique)return;
 let body;g.scene.traverse(o=>{if(o.isSkinnedMesh&&!body)body=o});if(!body)return;
 const {bones,boneInverses}=body.skeleton;
 const bind=body.bindMatrix.clone().invert();
 const joints=bones.map((b,i)=>new THREE.Vector3().setFromMatrixPosition(bind.clone().multiply(boneInverses[i].clone().invert())));
 const index=n=>bones.findIndex(b=>b.name.endsWith(n)),joint=n=>joints[index(n)];
 const hip=joint('Hips'),neck=joint('Neck'),head=joint('Head');
 if(!hip||!neck||!head||['Left','Right'].some(s=>['Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot'].some(k=>!joint(s+k))))return;
 const offsets=[];
 for(const side of ['Left','Right']){
  for(const [part,tip,k] of [['Shoulder','Arm',fit.chest],['UpLeg','UpLeg',fit.waist*.88]]){
   const bone=bones[index(side+part)],parent=bones.indexOf(bone.parent);
   if(parent<0)return;
   const dx=(joint(side+tip).x-hip.x)*k;
   const local=boneInverses[parent].clone().multiply(body.bindMatrix);
   offsets.push([bone,new THREE.Vector3(dx,0,0).applyMatrix3(new THREE.Matrix3().setFromMatrix4(local))]);
  }
 }
 const axes=bones.map(b=>{
  const side=b.name.includes('Left')?'Left':b.name.includes('Right')?'Right':null;
  if(!side)return null;
  if(/Hand|Toe/.test(b.name))return {fixed:true};
  const part=b.name.split(side).pop();
  const end={Arm:'ForeArm',ForeArm:'Hand',UpLeg:'Leg',Leg:'Foot',Foot:'Foot'}[part];
  if(!end)return null;
  const a=joint(side+part),b2=joint(side+end);
  return {a,b:b2,part,k:part.endsWith('Arm')?fit.arm:fit.leg};
 });
 const geo=body.geometry.clone(),{position:p,skinIndex:si,skinWeight:sw}=geo.attributes;
 const smooth=THREE.MathUtils.smoothstep;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const upper=smooth(y,hip.y,neck.y),fade=1-smooth(y,neck.y-.025,head.y);
  let dx=0,dz=0;
  for(let j=0;j<4;j++){
   const w=sw.getComponent(i,j);if(!w)continue;
   const axis=axes[si.getComponent(i,j)];if(axis?.fixed)continue;
   if(axis){
    const {a,b,part,k}=axis,t=THREE.MathUtils.clamp((y-a.y)/(b.y-a.y||1),0,1);
    const gain=w*k*(part==='ForeArm'?1-smooth(t,.48,.95):part==='Foot'?.45:1);
    dx+=gain*(x-a.x-(b.x-a.x)*t);dz+=gain*(z-a.z-(b.z-a.z)*t);
   }else{
    dx+=w*fade*(x-hip.x)*(fit.waist+(fit.chest-fit.waist)*upper);
    dz+=w*fade*(z-hip.z)*fit.depth;
   }
  }
  p.setXYZ(i,x+dx,y,z+dz);
 }
 geo.computeBoundingBox();geo.computeBoundingSphere();body.geometry=geo;
 for(const [b,delta] of offsets)b.position.add(delta);
 g.scene.updateMatrixWorld(true);g.userData={...g.userData,kdPhysique:cls};
}
/* Rigged armor on the live actor. The original body mesh and its morphs are
 retained; only body triangles are hidden while a fitted garment is present.
 The new mesh is driven by the same skeleton, not a second animator. */
const KD_ARMOR_CACHE=new Map();
// A small, physically raised set of clasps on upper-tier armour. Bind-space
// surface probes and native skin indices/weights preserve the same deformation.
function kdArmorClasp(src,d){
 if(!(d.tier>=7&&d.tier<100)||d.cls==='nin')return null;
 const geo=src.geometry,{position:pos,skinIndex:si,skinWeight:sw}=geo.attributes;
 if(!pos||!si||!sw)return null;
 const probeMat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),probe=new THREE.Mesh(geo,probeMat),ray=new THREE.Raycaster();
 const parts=[],height=d.headMin-.25;
 for(const [x,y,r] of [[0,height+.024,.021],[-.046,height-.018,.011],[.046,height-.018,.011]]){
  ray.set(new THREE.Vector3(x,y,.65),new THREE.Vector3(0,0,-1));const h=ray.intersectObject(probe)[0];
  if(!h?.face||h.point.z<.001)continue;
  const n=h.face.normal.clone().normalize();if(n.z<0)n.negate();if(n.z<.45)continue;
  const verts=[h.face.a,h.face.b,h.face.c],p=new THREE.Vector3();verts.sort((a,b)=>p.fromBufferAttribute(pos,a).distanceToSquared(h.point)-p.fromBufferAttribute(pos,b).distanceToSquared(h.point));const v=verts[0];
  const g=new THREE.OctahedronGeometry(1).scale(r*(d.cls==='spi'?1.2:.86),r*(d.cls==='mag'?1.4:1),.0045);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),n));g.translate(...h.point.clone().addScaledVector(n,.003).toArray());
  const c=g.attributes.position.count,j=new Uint16Array(c*4),w=new Float32Array(c*4);
  for(let i=0;i<c;i++)for(let k=0;k<4;k++){j[i*4+k]=si.getComponent(v,k);w[i*4+k]=sw.getComponent(v,k);}
  g.setAttribute('skinIndex',new THREE.BufferAttribute(j,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(w,4));parts.push(g);
 }
 probeMat.dispose();
 if(!parts.length)return null;const g=mergeGeometries(parts);parts.forEach(p=>p.dispose());return g;
}
function kdArmorAsset(d){
 if(!KD_ARMOR_CACHE.has(d.model)){
  const task=kdLoadAsset(d.model,{profile:'humanoid'}).then(g=>{
   kdFitPhysique(g,d.cls,d.tier<100);// kostüm bedene ölçülerek üretildi, ayrıca inceltilmez
   let skin=null;g.scene.traverse(o=>{if(o.isSkinnedMesh)skin=o});
   if(!skin)throw Error('Zırh iskeleti bulunamadı');
   skin.userData.kdClasp=kdArmorClasp(skin,d);return skin;
  });
  KD_ARMOR_CACHE.set(d.model,task);task.catch(()=>KD_ARMOR_CACHE.delete(d.model));
 }
 return KD_ARMOR_CACHE.get(d.model);
}
// Baş ve el maskesi modele bağlıdır, zırha değil: üçgen listesi bir kez bulunur.
const KD_ARMOR_MASKE=new WeakMap(),kdArmorMaske=(g,k,is)=>{const a=g.attributes.position;let m=KD_ARMOR_MASKE.get(a);if(!m)KD_ARMOR_MASKE.set(a,m={});const key=k+'/'+(g.index?.count||0);return m[key]??=is()};
function kdArmorHeadGeometry(original,d,sacKemik){
 const hazir=KD_ARMOR_MASKE.get(original.attributes.position)?.['bas'+d.headMin+'/'+(d.headMax??'')+'/'+(original.index?.count||0)],g=original.clone();if(hazir){g.clearGroups();g.setIndex(hazir);g.setDrawRange(0,hazir.length);return g}
 const p=g.attributes.position,index=g.index,out=[];
 if(!index)throw Error('Karakter indeksi eksik');
 // Atkuyruğu baş sınırının altına iner; kemiğine bağlı üçgenler korunur.
 const sac=sacKemik?.size?new Uint8Array(p.count):null,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
 if(sac)for(let i=0;i<p.count;i++){let w=0;for(let k=0;k<4;k++)if(sacKemik.has(si.getComponent(i,k)))w+=sw.getComponent(i,k);if(w>.45)sac[i]=1}
 for(let i=0;i<index.count;i+=3){
  const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
  if([a,b,c].every(k=>sac?.[k]||p.getY(k)>=d.headMin&&p.getY(k)<=(d.headMax??Infinity)))out.push(a,b,c);
 }
 if(out.length<30)throw Error('Karakter baş maskesi bulunamadı');
 kdArmorMaske(original,'bas'+d.headMin+'/'+(d.headMax??''),()=>out);
 g.clearGroups();g.setIndex(out);g.setDrawRange(0,out.length);return g;
}
// Preserve the original character's anatomical hands and their exact grip
// morph/animation. Imported gloves are cropped at the wrist during fitting.
function kdArmorHandsGeometry(body){
 const original=body.geometry,g=original.clone(),p=g.attributes.position,index=g.index,hazir=KD_ARMOR_MASKE.get(original.attributes.position)?.['el/'+(index?.count||0)];
 if(hazir){g.clearGroups();g.setIndex(hazir);g.setDrawRange(0,hazir.length);return g}
 const bs=body.skeleton,poses=[];
 for(const side of ['Left','Right']){
  const locate=part=>bs.bones.findIndex(b=>b.name.endsWith(side+part));
  const h=locate('Hand'),f=locate('ForeArm');if(h<0||f<0)continue;
  const local=i=>new THREE.Vector3().setFromMatrixPosition(body.bindMatrix.clone().invert().multiply(bs.boneInverses[i].clone().invert()));
  const wrist=local(h),dir=wrist.clone().sub(local(f)).normalize();
  const joints=new Set(bs.bones.map((b,i)=>b.name.includes(side+'Hand')?i:-1).filter(i=>i>=0));
  poses.push({wrist,dir,joints});
 }
 const si=p.count&&g.attributes.skinIndex,sw=g.attributes.skinWeight,v=new THREE.Vector3(),valid=new Uint8Array(p.count);
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);
  for(const {wrist,dir,joints} of poses){
   const q=v.clone().sub(wrist),t=q.dot(dir),r=q.addScaledVector(dir,-t).length();
   let weight=0;for(let k=0;k<4;k++)if(joints.has(si.getComponent(i,k)))weight+=sw.getComponent(i,k);
   if(t>=-.045&&t<=.23&&r<.10&&(weight>.15||t>-.028)){valid[i]=1;break}
  }
 }
 const out=[];for(let i=0;i<index.count;i+=3){const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);if(valid[a]&&valid[b]&&valid[c])out.push(a,b,c)}
 if(out.length<90)throw Error('Karakter el maskesi bulunamadı');
 kdArmorMaske(original,'el',()=>out);
 g.clearGroups();g.setIndex(out);g.setDrawRange(0,out.length);return g;
}
function kdArmorCloneSkin(body,geometry,material,isPreview){
 const skin=new THREE.SkinnedMesh(geometry,material);skin.userData.kdEquipment=true;
 skin.position.copy(body.position);skin.quaternion.copy(body.quaternion);skin.scale.copy(body.scale);skin.frustumCulled=false;
 skin.castShadow=!isPreview&&Q.shadow!=='none';skin.receiveShadow=!isPreview;body.parent.add(skin);
 skin.bind(body.skeleton,body.bindMatrix.clone());skin.bindMode=body.bindMode;skin.updateMatrixWorld(true);return skin;
}
function kdArmorDetach(actor){
 if(!actor)return;actor.kdArmorRequest=null;if(typeof kdNinSuretTemizle==='function')kdNinSuretTemizle(actor);
 const a=actor.kdArmor;
 if(!a)return;
 const morph=a.body.morphTargetInfluences?.slice(),activeHead=a.body.geometry;
 let original=a.original;
 // A grip morph may have been prepared while wearing armor; carry it back to
 // the full native mesh instead of reverting to a stale open hand.
 if(activeHead.morphAttributes.position?.length&&!original.morphAttributes.position?.length){
  original=original.clone();original.morphTargetsRelative=activeHead.morphTargetsRelative;original.morphAttributes={...activeHead.morphAttributes};
 }
 a.body.geometry=original;a.body.updateMorphTargets();
 if(morph&&a.body.morphTargetInfluences)morph.forEach((v,i)=>a.body.morphTargetInfluences[i]=v);
 a.skin.removeFromParent();a.gloves.removeFromParent();if(a.clasp){a.clasp.removeFromParent();a.clasp.material.dispose()}
 a.head.dispose();if(activeHead!==a.head)activeHead.dispose();a.hands.dispose();if(a.gloves.geometry!==a.hands)a.gloves.geometry.dispose();
 if(a.skin.geometry!==a.sourceGeo)a.skin.geometry.dispose();a.skin.material.dispose();a.gloves.material.dispose();
 actor.kdArmor=null;
}
// Yaka merkezini boyun kesitine getir. Omuz plakaları ve miğferler ayrı kalır.
const KD_NIN_YAKA=new WeakMap();
function kdNinYaka(geo){
 if(KD_NIN_YAKA.has(geo))return KD_NIN_YAKA.get(geo);
 const g=geo.clone(),p=g.attributes.position;
 const S=THREE.MathUtils.smoothstep;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(y<1.433||y>1.575)continue;
  const w=S(y,1.433,1.49)*(1-S(y,1.54,1.575))*(1-S(Math.hypot(x,z+.039),.103,.155));
  if(w>0)p.setXYZ(i,x,y-.021*w*S(y,1.45,1.53),z+.024*w)
 }
 p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();KD_NIN_YAKA.set(geo,g);return g
}
function kdArmorAttach(actor,src,d,isPreview){
 if(typeof kdNinSuretTemizle==='function')kdNinSuretTemizle(actor);
 let body=null;
 actor.obj.traverse(o=>{if(!body&&o.isSkinnedMesh&&!o.userData.kdEquipment)body=o});
 if(!body||!body.skeleton)throw Error('Karakter iskeleti bulunamadı');
 const ss=src.skeleton,bs=body.skeleton;
 // The generated mesh uses the exact same bind pose and indexed joints.
 if(ss.bones.length!==bs.bones.length||ss.bones.some((b,i)=>b.name!==bs.bones[i].name||ss.boneInverses[i].elements.some((q,k)=>Math.abs(q-bs.boneInverses[i].elements[k])>1e-3)))throw Error('Zırh ve karakter iskeleti uyuşmuyor');
 const original=body.geometry,head=kdArmorHeadGeometry(original,d,d.cls==='nin'?new Set(body.skeleton.bones.map((b,i)=>/ponytail/i.test(b.name)?i:-1).filter(i=>i>=0)):null),hands=kdArmorHandsGeometry(body);
 const material=src.material.clone();kdPbrMaterial(material);material.envMapIntensity=isPreview?.8:1;if(!isPreview)reg(material);
 const skin=kdArmorCloneSkin(body,d.cls==='nin'&&d.tier<100?kdNinYaka(src.geometry):src.geometry,material,isPreview);skin.name='KDArmor_'+d.cls;
 // The wrist joins a thin glove made from the real hand, not a distorted,
 // independently modelled hand. This preserves the native weapon contact.
 const gloveMaterial=d.cls==='nin'||d.tier>=100?body.material.clone():new THREE.MeshStandardMaterial({color:(d.glove??({war:0x4c382a,mag:0x24222b,spi:0xaaa8b7})[d.cls])||0x444444,roughness:.72,metalness:.10,side:THREE.DoubleSide});
 gloveMaterial.envMapIntensity=isPreview?.65:1;if(!isPreview)reg(gloveMaterial);
 const gloves=kdArmorCloneSkin(body,hands,gloveMaterial,isPreview);gloves.name='KDArmorNativeGloves_'+d.cls;
 for(const k of ['kdIronGrip','kdSpiritGrip'])if(body.userData[k])gloves.userData[k]=true;
 const morph=body.morphTargetInfluences?.slice();if(morph&&gloves.morphTargetInfluences)morph.forEach((v,i)=>gloves.morphTargetInfluences[i]=v);
 const claspGeo=src.userData?.kdClasp;
 const clasp=claspGeo&&(isPreview||Q.det)?kdArmorCloneSkin(body,claspGeo,new THREE.MeshStandardMaterial({color:({war:0xb59860,mag:0x9284a2,spi:0xd8cdaa,nin:0x858e95})[d.cls],metalness:.71,roughness:.51}),isPreview):null;
 if(clasp){clasp.name='KDArmorForgedClasp';clasp.castShadow=false;}
 actor.kdArmor={skin,body,original,head,hands,gloves,clasp,sourceGeo:d.cls==='nin'&&d.tier<100?skin.geometry:src.geometry,model:d.model};
 body.geometry=head;body.updateMorphTargets();if(morph&&body.morphTargetInfluences)morph.forEach((v,i)=>body.morphTargetInfluences[i]=v);
 // Retain the original native grip solvers.
 if(d.cls==='war'&&actor===me&&HAND){kdPrepareWarriorGrip(actor.obj,HAND);kdSetWarriorGrip(actor.obj,!!P.eq.silah)}
 if(d.cls==='spi'){actor.obj.userData.kdSpiritPrepared=false;if(actor.kdFan){const along=new THREE.Vector3(0,1,0),across=new THREE.Vector3(-.73,0,.68).normalize(),normal=across.clone().cross(along).normalize();kdPrepareSpiritGrip(actor.obj,actor.kdFan.hand,across,along,normal);kdSpiritGrip(actor.obj,true)}}
}
async function kdSyncArmor(actor,cls,it,isPreview=false){
 if(!actor?.meshy)return false;
 const d=it?.type==='zirh'&&kdGearAllowed(it,cls,Infinity)?kdGearDefinition(it,cls):null;
 const wanted=d?.model||null;
 if((actor.kdArmor?.model||null)===wanted){actor.kdArmorRequest=null;return true;}
 if(wanted&&(actor.kdArmorRequest===wanted||actor.kdArmorRequest==='failed:'+wanted))return false;
 if(!wanted){if(actor.kdArmor)kdArmorDetach(actor);return true}
 // Yeni zırh hazır olana kadar eskisi üstte kalır.
 actor.kdArmorRequest=wanted;
 try{
  const src=await kdArmorAsset(d);
  if(actor.kdArmorRequest!==wanted||(isPreview?preview!==actor:me!==actor&&!actor.kdPeer))return false;
  if(!isPreview&&typeof kdGiysiIsit==='function'){await kdGiysiIsit(src);if(actor.kdArmorRequest!==wanted||me!==actor&&!actor.kdPeer)return false}
  if(actor.kdArmor)kdArmorDetach(actor);
  if(actor.kdPeer)actor.kdPeer(()=>kdArmorAttach(actor,src,d,isPreview));else kdArmorAttach(actor,src,d,isPreview);actor.kdArmorRequest=null;
  if(isPreview)previewDirty=true;
  return true;
 }catch(e){
  if(actor.kdArmorRequest===wanted){if(actor.kdArmor)kdArmorDetach(actor);actor.kdArmorRequest='failed:'+wanted;if(!isPreview)log('Zırh modeli yüklenemedi; eski görünüm korunuyor.','#ff8a70')}
  console.warn('Zırh uyarlama',cls,e);return false;
 }
}
function kdSyncPreviewArmor(actor,cls){
 const it=menuMode==='create'?null:kdZirhG(slotsOf(ACC.user)[selSlot]);
 const want=kdGearDefinition(it,cls)?.model||null;
 if(actor?.kdArmorRequest==='failed:'+want)return;
 return kdSyncArmor(actor,cls,it,true);
}
/* Görünen zırh: kostüm takılıysa onun vekili, yoksa gerçek zırh. Savaş hesabı yalnız P.eq'i okur. */
function kdZirhG(p){const g=p?.eq?.zirh||null,k=kdKosTanim(p?.kos?.zirh);const c=p?.cls||'war';return g&&k&&k.tur==='zirh'&&kdKosSinif(k,c)?{type:'zirh',tier:k.no,plus:g.plus|0,b:[],gearClass:c}:g}
// Kostümün boyası artıya göre solmaz; gerçek zırh kendi + değerini gösterir.
const kdZirhIsik=(a,p)=>/assets\/kostum\//.test(a?.model||'')?7:Math.min(9,p?.eq?.zirh?.plus||0);
{const old=setPlayerClass;setPlayerClass=async function(c){kdArmorDetach(me);await old(c);await kdSyncArmor(me,c,kdZirhG(P))}}
{const old=equipSel;equipSel=function(){const prev=kdZirhG(P);const result=old();if(prev!==kdZirhG(P)&&me){me.kdArmorRequest=null;kdSyncArmor(me,P.cls,kdZirhG(P))}return result}}
{const old=update;update=function(dt){old(dt);if(!me?.meshy)return;const wanted=kdGearDefinition(kdZirhG(P),P.cls)?.model||null;if((me.kdArmor?.model||null)!==wanted&&(!wanted||me.kdArmorRequest!==wanted&&me.kdArmorRequest!=='failed:'+wanted))kdSyncArmor(me,P.cls,kdZirhG(P))}}
{const old=backToSelect;backToSelect=function(){kdArmorDetach(me);return old()}}
