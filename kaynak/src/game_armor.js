/* Rigged armor on the live actor. The original body mesh and its morphs are
 retained; only body triangles are hidden while a fitted garment is present.
 The new mesh is driven by the same skeleton, not a second animator. */
const KD_ARMOR_CACHE=new Map();
function kdArmorAsset(d){
 if(!KD_ARMOR_CACHE.has(d.model)){
  const task=kdLoadAsset(d.model,{profile:'humanoid'}).then(g=>{
   let skin=null;g.scene.traverse(o=>{if(o.isSkinnedMesh)skin=o});
   if(!skin)throw Error('Zırh iskeleti bulunamadı');
   return skin;
  });
  KD_ARMOR_CACHE.set(d.model,task);task.catch(()=>KD_ARMOR_CACHE.delete(d.model));
 }
 return KD_ARMOR_CACHE.get(d.model);
}
function kdArmorHeadGeometry(original,d){
 const g=original.clone(),p=g.attributes.position,index=g.index,out=[];
 if(!index)throw Error('Karakter indeksi eksik');
 for(let i=0;i<index.count;i+=3){
  const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
  if([a,b,c].every(k=>p.getY(k)>=d.headMin&&p.getY(k)<=(d.headMax??Infinity)))out.push(a,b,c);
 }
 if(out.length<30)throw Error('Karakter baş maskesi bulunamadı');
 g.clearGroups();g.setIndex(out);g.setDrawRange(0,out.length);return g;
}
// Preserve the original character's anatomical hands and their exact grip
// morph/animation. Imported gloves are cropped at the wrist during fitting.
function kdArmorHandsGeometry(body){
 const original=body.geometry,g=original.clone(),p=g.attributes.position,index=g.index;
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
 g.clearGroups();g.setIndex(out);g.setDrawRange(0,out.length);return g;
}
function kdArmorCloneSkin(body,geometry,material,isPreview){
 const skin=new THREE.SkinnedMesh(geometry,material);skin.userData.kdEquipment=true;
 skin.position.copy(body.position);skin.quaternion.copy(body.quaternion);skin.scale.copy(body.scale);skin.frustumCulled=false;
 skin.castShadow=!isPreview&&Q.shadow!=='none';skin.receiveShadow=!isPreview;body.parent.add(skin);
 skin.bind(body.skeleton,body.bindMatrix.clone());skin.bindMode=body.bindMode;skin.updateMatrixWorld(true);return skin;
}
function kdArmorDetach(actor){
 if(!actor)return;actor.kdArmorRequest=null;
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
 a.skin.removeFromParent();a.gloves.removeFromParent();
 a.head.dispose();if(activeHead!==a.head)activeHead.dispose();a.hands.dispose();if(a.gloves.geometry!==a.hands)a.gloves.geometry.dispose();
 if(a.skin.geometry!==a.sourceGeo)a.skin.geometry.dispose();a.skin.material.dispose();a.gloves.material.dispose();
 actor.kdArmor=null;
}
function kdArmorAttach(actor,src,d,isPreview){
 let body=null;
 actor.obj.traverse(o=>{if(!body&&o.isSkinnedMesh&&!o.userData.kdEquipment)body=o});
 if(!body||!body.skeleton)throw Error('Karakter iskeleti bulunamadı');
 const ss=src.skeleton,bs=body.skeleton;
 // The generated mesh uses the exact same bind pose and indexed joints.
 if(ss.bones.length!==bs.bones.length||ss.bones.some((b,i)=>b.name!==bs.bones[i].name||ss.boneInverses[i].elements.some((q,k)=>Math.abs(q-bs.boneInverses[i].elements[k])>1e-3)))throw Error('Zırh ve karakter iskeleti uyuşmuyor');
 const original=body.geometry,head=kdArmorHeadGeometry(original,d),hands=kdArmorHandsGeometry(body);
 const material=src.material.clone();kdPbrMaterial(material);material.envMapIntensity=isPreview?.8:1;if(!isPreview)reg(material);
 const skin=kdArmorCloneSkin(body,src.geometry,material,isPreview);skin.name='KDArmor_'+d.cls;
 // The wrist joins a thin glove made from the real hand, not a distorted,
 // independently modelled hand. This preserves the native weapon contact.
 const gloveMaterial=new THREE.MeshStandardMaterial({color:({war:0x4c382a,mag:0x24222b,spi:0xaaa8b7})[d.cls]||0x444444,roughness:.72,metalness:.10,side:THREE.DoubleSide});
 gloveMaterial.envMapIntensity=isPreview?.65:1;if(!isPreview)reg(gloveMaterial);
 const gloves=kdArmorCloneSkin(body,hands,gloveMaterial,isPreview);gloves.name='KDArmorNativeGloves_'+d.cls;
 for(const k of ['kdIronGrip','kdSpiritGrip'])if(body.userData[k])gloves.userData[k]=true;
 const morph=body.morphTargetInfluences?.slice();if(morph&&gloves.morphTargetInfluences)morph.forEach((v,i)=>gloves.morphTargetInfluences[i]=v);
 actor.kdArmor={skin,body,original,head,hands,gloves,sourceGeo:src.geometry,model:d.model};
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
 if(actor.kdArmor)kdArmorDetach(actor);
 if(!wanted)return true;
 actor.kdArmorRequest=wanted;
 try{
  const src=await kdArmorAsset(d);
  if(actor.kdArmorRequest!==wanted||(isPreview?preview!==actor:me!==actor))return false;
  kdArmorAttach(actor,src,d,isPreview);actor.kdArmorRequest=null;
  if(isPreview)previewDirty=true;
  return true;
 }catch(e){
  if(actor.kdArmorRequest===wanted){if(actor.kdArmor)kdArmorDetach(actor);actor.kdArmorRequest='failed:'+wanted;if(!isPreview)log('Zırh modeli yüklenemedi; eski görünüm korunuyor.','#ff8a70')}
  console.warn('Zırh uyarlama',cls,e);return false;
 }
}
function kdSyncPreviewArmor(actor,cls){
 const it=menuMode==='create'?{type:'zirh',tier:0}:slotsOf(ACC.user)[selSlot]?.eq?.zirh;
 const want=kdGearDefinition(it,cls)?.model||null;
 if(actor?.kdArmorRequest==='failed:'+want)return;
 return kdSyncArmor(actor,cls,it,true);
}
{const old=setPlayerClass;setPlayerClass=async function(c){kdArmorDetach(me);await old(c);await kdSyncArmor(me,c,P.eq.zirh)}}
{const old=equipSel;equipSel=function(){const prev=P.eq.zirh;const result=old();if(prev!==P.eq.zirh&&me){me.kdArmorRequest=null;kdSyncArmor(me,P.cls,P.eq.zirh)}return result}}
{const old=update;update=function(dt){old(dt);if(!me?.meshy)return;const wanted=kdGearDefinition(P.eq.zirh,P.cls)?.model||null;if((me.kdArmor?.model||null)!==wanted&&(!wanted||me.kdArmorRequest!==wanted&&me.kdArmorRequest!=='failed:'+wanted))kdSyncArmor(me,P.cls,P.eq.zirh)}}
{const old=backToSelect;backToSelect=function(){kdArmorDetach(me);return old()}}
