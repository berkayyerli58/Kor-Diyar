/* Kor Diyar: level-1 sword, authored grip coordinates and a reversible hand pose.
 * The Meshy warrior has no finger bones; bend only right-hand weighted vertices
 * in bind-space. The weapon and fist then follow the existing hand bone together.
 */
let KD_IRON_SWORD=null;
async function loadIronSword(){
 try{
  const g=typeof kdLoadAsset==='function'?await kdLoadAsset('assets/models/war_sword_lv01.glb',{profile:'static'}):await (async()=>{const r=await cachedFetch('assets/models/war_sword_lv01.glb');if(!r.ok)throw Error('Demir Kılıç GLB '+r.status);const buf=await r.arrayBuffer();return new Promise((resolve,reject)=>gltfL.parse(buf,'',resolve,reject))})();
  const inner=new THREE.Group();inner.name='war_sword_lv01';inner.add(g.scene);
  inner.userData={axis:new THREE.Vector3(0,1,0),len:1.05,bladeStart:.17,bladeEnd:.883};
  inner.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.material=reg(o.material.clone())}});
  return KD_IRON_SWORD=inner;
 }catch(e){console.warn('Demir Kılıç yüklenemedi, eski silah kullanılacak.',e);return null}
}
/* 1–9. kademe silahları: tutma noktası (0,0,0), ağız +Y. Yüklenene kadar önceki model görünür. */
const KD_TIER_META={war:[[1.10,.17,.90],[1.17,.17,.97],[1.29,.21,1.06],[1.20,.55,.95],[1.28,.17,1.08],[1.25,.17,1.06],[1.36,.17,1.16],[1.48,.18,1.20],[1.47,.19,1.21],[1.38,.17,1.12],[1.42,.18,1.17],[1.40,.19,1.13],[1.54,.20,1.26]],mag:[[1.79,.70,1.00],[1.83,.66,1.04],[1.83,.68,1.09],[1.80,.70,1.00],[1.90,.72,1.10],[1.90,.74,1.10],[1.96,.72,1.18],[1.88,.70,1.09],[1.98,.72,1.18],[1.86,.70,.97],[1.95,.72,1.14],[1.92,.70,1.02],[1.98,.72,1.05]]};
const KD_TIER_W=new Map();
// Seçim ekranı: model inene kadar bekler
const kdSilahVar=t=>t>=1&&t<KD_GEAR_TIERS||!!kdKosYol(t);
async function kdTierWeaponReady(cls,tier){if(!kdSilahVar(tier))return null;for(let i=0;i<120;i++){const w=kdTierWeapon(cls,tier);if(w)return w;await new Promise(r=>setTimeout(r,125))}return null}
// Original raised maker's marks follow the actual mesh surface. They never
// cross the measured palm or extend the weapon length. One small batched mesh.
function kdForgedRelief(inner,cls,tier,start,end){
 if(tier<3||tier>=100||!Number.isFinite(start)||end<=start+.05)return null;
 inner.updateMatrixWorld(true);
 const ray=new THREE.Raycaster(),parts=[],p=new THREE.Vector3(),normal=new THREE.Vector3(),forward=new THREE.Vector3(0,0,1),q=new THREE.Quaternion(),box=new THREE.Box3().setFromObject(inner);
 const lo=start+.028,span=Math.min(.09,(end-start)*.27),ys=tier>=8?[lo,lo+span*.5,lo+span]:[lo+span*.40,lo+span];
 for(const y of ys)for(const side of [-1,1]){
  const x=cls==='nin'?0:cls==='spi'?0:((ys.indexOf(y)%2?1:-1)*.008);
  ray.set(p.set(x,y,side*(Math.max(Math.abs(box.min.z),Math.abs(box.max.z))+.2)),new THREE.Vector3(0,0,-side));
  const hit=ray.intersectObject(inner,true)[0];if(!hit?.face)continue;
  normal.copy(hit.face.normal).applyMatrix3(new THREE.Matrix3().getNormalMatrix(hit.object.matrixWorld)).normalize();
  if(normal.z*side<0)normal.negate();if(normal.z*side<.40)continue;
  const size=cls==='nin'?.006:cls==='spi'?.009:cls==='mag'?.011:.010;
  const g=new THREE.OctahedronGeometry(1).scale(size,size*(cls==='mag'?1.5:1),.0024);
  q.setFromUnitVectors(forward,normal);g.applyQuaternion(q);g.translate(...hit.point.clone().addScaledVector(normal,.0016).toArray());parts.push(g);
 }
 if(!parts.length)return null;
 const geo=mergeGeometries(parts);parts.forEach(g=>g.dispose());
 const m=reg(new THREE.MeshStandardMaterial({color:cls==='war'?0xb49560:cls==='mag'?0x9477a7:cls==='spi'?0xc0c7a4:0x8b9699,metalness:.76,roughness:.53}));
 const detail=new THREE.Mesh(geo,m);detail.name='KDOriginalForgedMark';detail.castShadow=false;detail.receiveShadow=true;inner.add(detail);return detail;
}
function kdTierWeapon(cls,tier){
 if(!kdSilahVar(tier)||typeof kdLoadAsset!=='function')return null;const key=cls+tier;
 if(!KD_TIER_W.has(key)){KD_TIER_W.set(key,null);
  kdLoadAsset(kdKosYol(tier)||'assets/silah/'+cls+'_t'+tier+'.glb',{profile:'static'}).then(g=>{
   const inner=new THREE.Group();inner.name='kd_silah_'+key;inner.add(g.scene);const m=KD_KOSTUM_NO.get(tier)?.meta||KD_TIER_META[cls]?.[tier-1];if(m)inner.userData={axis:new THREE.Vector3(0,1,0),len:m[0],bladeStart:m[1],bladeEnd:m[2]};
   inner.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.material=reg(o.material.clone());o.material.side=THREE.DoubleSide}});
   kdForgedRelief(inner,cls,tier,m?.[1]??.29,m?.[2]??.52);KD_TIER_W.set(key,inner);if(typeof updWeapon==='function')updWeapon();
  }).catch(e=>console.warn('Silah modeli',key,e))}
 return KD_TIER_W.get(key);
}
const kdTierKey=(cls,it)=>it&&kdSilahVar(it.tier)?(kdTierWeapon(cls,it.tier)?'':'~'):'';
const KD_GRIP_AXIS=new THREE.Vector3(-.713,-.06,.699).normalize();
const KD_GRIP_ACROSS=new THREE.Vector3(0,1,0).addScaledVector(KD_GRIP_AXIS,-KD_GRIP_AXIS.y).normalize();
const KD_GRIP_NORMAL=KD_GRIP_ACROSS.clone().cross(KD_GRIP_AXIS).normalize();
const KD_GRIP_ORIGIN=new THREE.Vector3(-.5,9.5,-.8);
const KD_GRIP_R=3.1,KD_GRIP_T=1.6;
const KD_GRIP_POS=KD_GRIP_ORIGIN.clone().addScaledVector(KD_GRIP_ACROSS,KD_GRIP_T).addScaledVector(KD_GRIP_NORMAL,-KD_GRIP_R);
const KD_GRIP_ROT=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(KD_GRIP_ACROSS,KD_GRIP_AXIS,KD_GRIP_NORMAL));
function kdPrepareWarriorGrip(root,hand){
 // Only the original fingerless warrior uses these measured local coordinates.
 if(!hand||hand.children.some(b=>b.isBone))return false;
 let changed=0;
 root.traverse(o=>{
  if(!o.isSkinnedMesh||!o.skeleton||o.geometry.morphAttributes.position?.length)return;
  const bi=o.skeleton.bones.indexOf(hand);if(bi<0)return;
  const g=o.geometry,p=g.attributes.position,js=g.attributes.skinIndex,ws=g.attributes.skinWeight,n=g.attributes.normal;
  if(!p||!js||!ws)return;
  const toHand=o.skeleton.boneInverses[bi].clone().multiply(o.bindMatrix),back=toHand.clone().invert();
  const hn=new THREE.Matrix3().getNormalMatrix(toHand),bn=new THREE.Matrix3().getNormalMatrix(back);
  const dp=new Float32Array(p.count*3),dn=n?new Float32Array(n.count*3):null;
  const v=new THREE.Vector3(),v0=new THREE.Vector3(),local=new THREE.Vector3(),norm=new THREE.Vector3(),origNorm=new THREE.Vector3();
  let count=0;
  for(let i=0;i<p.count;i++){
   let w=0;for(let k=0;k<4;k++)if(js.array[i*4+k]===bi)w+=ws.array[i*4+k]*(ws.normalized?(ws.array instanceof Uint8Array?1/255:ws.array instanceof Uint16Array?1/65535:1):1);
   if(w<=.55)continue;
   v0.fromBufferAttribute(p,i);local.copy(v0).applyMatrix4(toHand).sub(KD_GRIP_ORIGIN);
   const s=local.dot(KD_GRIP_AXIS),t=local.dot(KD_GRIP_ACROSS),z=local.dot(KD_GRIP_NORMAL);
   const angle=Math.max(0,Math.min(2.65,(t-KD_GRIP_T)/KD_GRIP_R));
   const f=Math.max(0,Math.min(1,(3.9-s)/1.5))*Math.max(0,Math.min(1,(w-.55)/.35));
   if(angle<1e-6||f<1e-6)continue;
   const radius=Math.max(.65,KD_GRIP_R+z);
   const t1=KD_GRIP_T+radius*Math.sin(angle),z1=-KD_GRIP_R+radius*Math.cos(angle);
   v.copy(local).addScaledVector(KD_GRIP_ACROSS,(t1-t)*f).addScaledVector(KD_GRIP_NORMAL,(z1-z)*f).add(KD_GRIP_ORIGIN).applyMatrix4(back).sub(v0);
   dp.set(v.toArray(),i*3);
   if(dn){
    origNorm.fromBufferAttribute(n,i);norm.copy(origNorm).applyMatrix3(hn).normalize();
    norm.applyAxisAngle(KD_GRIP_AXIS,angle*f).applyMatrix3(bn).normalize().sub(origNorm);
    dn.set(norm.toArray(),i*3);
   }
   count++;
  }
  if(count<40)return;
  const geom=g.clone();geom.morphTargetsRelative=true;
  geom.morphAttributes.position=[new THREE.BufferAttribute(dp,3)];
  if(dn)geom.morphAttributes.normal=[new THREE.BufferAttribute(dn,3)];
  o.geometry=geom;o.updateMorphTargets();o.userData.kdIronGrip=true;changed+=count;
 });
 return changed>0;
}
function kdSetWarriorGrip(root,active){
 root.traverse(o=>{if(o.userData.kdIronGrip&&o.morphTargetInfluences)o.morphTargetInfluences[0]=active?1:0});
}
// Convert each authored weapon's local blade axis into the one measured palm frame.
function kdFitWarriorWeapon(holder,axis){
 const align=new THREE.Quaternion().setFromUnitVectors(axis.clone().normalize(),new THREE.Vector3(0,1,0));
 holder.position.copy(KD_GRIP_POS);holder.quaternion.copy(KD_GRIP_ROT).multiply(align);
 holder.userData.kdCalibratedGrip=true;
}
function kdFitIronSword(holder){kdFitWarriorWeapon(holder,new THREE.Vector3(0,1,0))}

// Enlarge along the authored weapon axis, not the hand bone or grip pivot.
// Keep handle thickness very close to its original fit. Per-instance metadata
// is copied so repeated equip/unequip can never compound the visual scale.
const KD_WEAPON_LENGTH_SCALE=1.18,KD_WEAPON_WIDTH_SCALE=1.045,KD_BOW_SCALE=1.14;
function kdScaleHeldWeapon(inner,holder){
 const source=inner.userData,axis=source.axis.clone().normalize(),length=source.len;
 const major=Math.abs(axis.x)>Math.abs(axis.y)&&Math.abs(axis.x)>Math.abs(axis.z)?'x':Math.abs(axis.y)>Math.abs(axis.z)?'y':'z';
 const factor=new THREE.Vector3(KD_WEAPON_WIDTH_SCALE,KD_WEAPON_WIDTH_SCALE,KD_WEAPON_WIDTH_SCALE);factor[major]=KD_WEAPON_LENGTH_SCALE;inner.scale.multiply(factor);
 const start=source.bladeStart??length*.20,end=source.bladeEnd??length*.90;
 inner.userData={...source,len:length*KD_WEAPON_LENGTH_SCALE,bladeStart:start*KD_WEAPON_LENGTH_SCALE,bladeEnd:end*KD_WEAPON_LENGTH_SCALE};
 holder.userData.bladeStart=inner.userData.bladeStart;holder.userData.bladeEnd=inner.userData.bladeEnd;holder.userData.bladeAxis=axis;
 holder.userData.kdWeaponScale=KD_WEAPON_LENGTH_SCALE;
}
