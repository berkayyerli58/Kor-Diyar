/* Kor Diyar: original level-1 Meshy bow, hand-locked equipment and two-arm archery.
   The bow uses its real grip origin and a single authored string morph. All pose
   offsets are restored before the animation mixer runs, including unequip. */
let KD_STARTER_BOW=null,KD_STARTER_BOW_LOAD=null,KD_ARROW_TEMPLATE=null;
const KD_BOW_DRAW=.22,KD_BOW_REST=.19,KD_ARROW_LENGTH=.82;
function kdIsBowClass(){return P.cls==='asn'&&P.spec!=='asn_golge'}
function kdHasBow(){return kdIsBowClass()&&!!P.eq?.silah}
function kdBowEquipped(){return kdHasBow()&&!!me?.kdBow&&wHold===me.kdBow.holder}
function kdLoadStarterBow(){
 if(KD_STARTER_BOW)return Promise.resolve(KD_STARTER_BOW);
 if(KD_STARTER_BOW_LOAD)return KD_STARTER_BOW_LOAD;
 return KD_STARTER_BOW_LOAD=(async()=>{const g=typeof kdLoadAsset==='function'?await kdLoadAsset('assets/models/asn_bow_lv01.glb',{profile:'static'}):await (async()=>{const r=await cachedFetch('assets/models/asn_bow_lv01.glb');if(!r.ok)throw Error('Yay GLB '+r.status);return new Promise((resolve,reject)=>r.arrayBuffer().then(b=>gltfL.parse(b,'',resolve,reject),reject))})();
  g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.material=reg(o.material.clone());o.material.envMapIntensity=.55}});
  return KD_STARTER_BOW=g.scene;
 })().catch(e=>{console.warn('Başlangıç yayı yüklenemedi',e);return null}).finally(()=>KD_STARTER_BOW_LOAD=null);
}
function kdMakeArrow(){
 if(!KD_ARROW_TEMPLATE){const a=new THREE.Group(),wood=new THREE.MeshStandardMaterial({color:0x9b7048,roughness:.8}),iron=new THREE.MeshStandardMaterial({color:0xcad1d5,metalness:.62,roughness:.36}),feather=new THREE.MeshStandardMaterial({color:0x9b3434,roughness:.85});
  // Arrow points along +Z, origin at the nock.
  const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.73,8),wood);shaft.rotation.x=Math.PI/2;shaft.position.z=.365;a.add(shaft);
  const tip=new THREE.Mesh(new THREE.ConeGeometry(.028,.105,6),iron);tip.rotation.x=Math.PI/2;tip.position.z=KD_ARROW_LENGTH-.0525;a.add(tip);
  const fin=new THREE.BoxGeometry(.006,.047,.122);for(let i=0;i<3;i++){const f=new THREE.Mesh(fin,feather);f.position.set(Math.sin(i*2.094)*.023,Math.cos(i*2.094)*.023,.072);f.rotation.z=-i*2.094;a.add(f)}KD_ARROW_TEMPLATE=a;
 }return KD_ARROW_TEMPLATE.clone(true);
}
function kdBowBone(root,side,name){return kdRigBone(root,side+name)}
function kdBowArm(root,side){const upper=kdBowBone(root,side,'Arm'),elbow=kdBowBone(root,side,'ForeArm'),hand=kdBowBone(root,side,'Hand'),index=kdBowBone(root,side,'HandIndex1'),pinky=kdBowBone(root,side,'HandPinky1');
 if(!upper||!elbow||!hand||!index||!pinky)return null;
 const along=new THREE.Vector3(0,1,0),across=pinky.position.clone().sub(index.position);across.addScaledVector(along,-across.dot(along)).normalize();const n=across.clone().cross(along).normalize();
 const palmFrame=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across,along,n));
 const fingers=[];for(const f of ['Index','Middle','Ring','Pinky'])for(let i=1;i<=3;i++){const b=kdBowBone(root,side,'Hand'+f+i);if(b)fingers.push({b,i,rest:b.quaternion.clone()})}
 const thumbs=[];for(let i=1;i<=3;i++){const b=kdBowBone(root,side,'HandThumb'+i);if(b)thumbs.push({b,rest:b.quaternion.clone(),i})}
 return {upper,elbow,hand,palmFrame,across,n,along,thumbs,grip:along.clone().multiplyScalar(.065).addScaledVector(n,.015),fingers};
}
function kdBowRig(actor){
 const root=actor.obj,L=kdBowArm(root,'Left'),R=kdBowArm(root,'Right');if(!L||!R)return null;
 const bone=n=>kdBowBone(root,'',n),body={hip:bone('Hips'),spine:bone('Spine'),spine1:bone('Spine1'),chest:bone('Spine2'),neck:bone('Neck'),head:bone('Head')};
 body.legs=['Left','Right'].map(side=>({upper:kdBowBone(root,side,'UpLeg'),elbow:kdBowBone(root,side,'Leg'),hand:kdBowBone(root,side,'Foot')}));
 const faces=[];root.traverse(o=>{if(o.isSkinnedMesh&&Number.isInteger(o.morphTargetDictionary?.kdFocus))faces.push({mesh:o,index:o.morphTargetDictionary.kdFocus})});
 return {L,R,body,faces,saved:new Map(),savedP:new Map(),shot:null,holder:null,arrow:null,bow:null};
}
function kdBowRestore(actor){const r=actor?.kdBow;if(!r)return;for(const [b,q] of r.saved)b.quaternion.copy(q);r.saved.clear();for(const [b,p] of r.savedP)b.position.copy(p);r.savedP.clear();for(const f of r.faces)f.mesh.morphTargetInfluences[f.index]=0}
function kdBowSave(r,b){if(!r.saved.has(b))r.saved.set(b,b.quaternion.clone())}
function kdBowWorldQuat(r,b,q){kdBowSave(r,b);const p=b.parent.getWorldQuaternion(new THREE.Quaternion()).invert();b.quaternion.copy(p.multiply(q)).normalize();b.updateWorldMatrix(false,true)}
function kdBowPoint(b){return b.getWorldPosition(new THREE.Vector3())}
function kdBowTurn(r,b,from,to){const q=new THREE.Quaternion().setFromUnitVectors(from.normalize(),to.normalize()).multiply(b.getWorldQuaternion(new THREE.Quaternion()));kdBowWorldQuat(r,b,q)}
function kdBowIK(r,a,goal,pole){return kdSolveTwoBone(a.upper,a.elbow,a.hand,goal,pole,(b,q)=>kdBowWorldQuat(r,b,q))}
function kdBowHandQuat(a,forward,up){
 const across=up.clone().negate(),along=forward.clone().addScaledVector(across,-forward.dot(across)).normalize(),normal=across.clone().cross(along).normalize();
 const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across,along,normal)).multiply(a.palmFrame.clone().invert());
 return q;
}
function kdBowHand(r,a,forward,up){kdBowWorldQuat(r,a.hand,kdBowHandQuat(a,forward,up))}
function kdBowFingers(r,a,strength){
 const axis=a.across.clone().applyQuaternion(a.hand.getWorldQuaternion(new THREE.Quaternion()));
 for(const f of a.fingers){kdBowSave(r,f.b);f.b.quaternion.copy(f.rest);f.b.updateWorldMatrix(false,true);const q=f.b.getWorldQuaternion(new THREE.Quaternion());const rot=new THREE.Quaternion().setFromAxisAngle(axis,([0,.70,1.08,.65][f.i])*strength);kdBowWorldQuat(r,f.b,rot.multiply(q))}
 // Thumb opposes the finger chain rather than pointing out of the fist.
 const handQ=kdRigQuat(a.hand);for(const f of a.thumbs||[]){
  kdBowSave(r,f.b);f.b.quaternion.copy(f.rest);f.b.updateWorldMatrix(false,true);
  const q=kdRigQuat(f.b),from=new THREE.Vector3(0,1,0).applyQuaternion(q);
  const to=a.across.clone().multiplyScalar([0,.65,.85,.82][f.i]).addScaledVector(a.n,[0,.62,.35,.10][f.i]).addScaledVector(a.along,[0,.42,.4,.3][f.i]).normalize().applyQuaternion(handQ);
  const dest=new THREE.Quaternion().setFromUnitVectors(from,to).multiply(q);kdBowWorldQuat(r,f.b,q.slerp(dest,Math.min(1,strength*.83)));
 }
}
function kdBowMount(actor,model,it){
 const r=kdBowRig(actor);if(!r)return null;const h=new THREE.Group(),scale=r.L.hand.getWorldScale(new THREE.Vector3()).x;
 h.name='asn_bow_lv01_equipped';h.scale.setScalar(1/Math.max(.00001,scale));h.position.copy(r.L.grip);
 const bow=model.clone(true);bow.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.userData.kdBowOwnedMaterial=true;const p=it.plus||0;if(p>=4&&o.material.emissive){o.material.emissive.setHex(p>=9?0xff8c39:p>=7?0xffc840:0x6ab8ff);o.material.emissiveIntensity=p>=9?.62:p>=7?.35:.15}}});
 h.add(bow);const arrow=kdMakeArrow();arrow.visible=false;h.add(arrow);
 h.userData.kdAuraBow={axis:new THREE.Vector3(0,1,0),neg:.60,pos:.55};h.userData.kdWeaponScale=1;
 // The bow-to-palm transform is constant, even while aiming/drawing.
 h.quaternion.copy(kdBowHandQuat(r.L,new THREE.Vector3(-1,0,0),new THREE.Vector3(0,1,0)).invert());
 kdBindWeaponSocket(actor,h,'Left','bow');r.actor=actor;r.holder=h;r.bow=bow;r.arrow=arrow;actor.kdBow=r;return h;
}
function kdBowDetach(actor){if(!actor?.kdBow)return;const r=actor.kdBow;kdWeaponRigRestore(actor);kdBowRestore(actor);kdUnbindWeaponSocket(actor,r.holder);r.bow.traverse(o=>{if(o.userData.kdBowOwnedMaterial)o.material.dispose()});actor.kdBow=null}
function kdBowSmooth(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
// Grounded, asymmetric stance. All offsets are layered on the balanced mixer
// pose and restored on the next frame; no root teleport or cumulative drift.
function kdBowStance(r,w,draw,recoil,pitch,left,front,up,rising){
 const b=r.body;if(!b.hip||!b.spine||!b.spine1||!b.chest||!b.neck||!b.head||b.legs.some(l=>!l.upper||!l.elbow||!l.hand))return;
 const q=n=>n.getWorldQuaternion(new THREE.Quaternion());
 const rot=(axis,angle)=>new THREE.Quaternion().setFromAxisAngle(axis,angle);
 const turn=(base,yaw,lean=0,roll=0)=>rot(up,yaw).multiply(rot(left,lean)).multiply(rot(front,roll)).multiply(base);
 const hip=kdBowPoint(b.hip),hq=q(b.hip),sq=q(b.spine),s1q=q(b.spine1),cq=q(b.chest),nq=q(b.neck),headQ=q(b.head);
 const feet=b.legs.map(l=>({p:kdBowPoint(l.hand),q:q(l.hand)}));
 if(!r.actor?.kdMounted){if(!r.savedP.has(b.hip))r.savedP.set(b.hip,b.hip.position.clone());
 // Left foot leads, right heel braces; weight settles as the string tightens.
 b.hip.position.copy(b.hip.parent.worldToLocal(hip.addScaledVector(front,.042*w+.012*draw-.015*recoil).addScaledVector(left,.022*w).addScaledVector(up,-.035*w-.009*draw)));
 b.hip.updateWorldMatrix(false,true);
 kdBowWorldQuat(r,b.hip,turn(hq,-.28*w,.035*w));}
 kdBowWorldQuat(r,b.spine,turn(sq,-.38*w,.055*w));
 kdBowWorldQuat(r,b.spine1,turn(s1q,-.50*w,.082*w));
 kdBowWorldQuat(r,b.chest,turn(cq,-.65*w-.045*draw+.055*recoil,.08*w-.045*recoil));
 // Eyes remain on the target while the chest opens; keep the neck near vertical.
 kdBowWorldQuat(r,b.neck,turn(nq,-.13*w,-pitch*.34*w,.018*w));
 kdBowWorldQuat(r,b.head,turn(headQ,-.045*w,-pitch*.70*w-.025*w,.035*w));
 if(!r.actor?.kdMounted)for(let i=0;i<2;i++){
  const leg=b.legs[i],f=feet[i],sign=i===0?1:-1;
  const goal=f.p.clone().addScaledVector(front,(i===0?.185:-.085)*w).addScaledVector(left,sign*.032*w);
  // A small lift during the stepping motion, not during the planted aim.
  goal.addScaledVector(up,Math.sin(Math.PI*w)*(rising?.042:.025));
  kdBowIK(r,leg,goal,front.clone().addScaledVector(left,sign*.12));
  kdBowWorldQuat(r,leg.hand,rot(up,(i===0?-.14:-.49)*w).multiply(f.q));
 }
 for(const f of r.faces)f.mesh.morphTargetInfluences[f.index]=Math.min(1,.40*w+.60*draw);
}
function kdBowPose(actor,dt,clock=now){
 const r=actor?.kdBow;if(!r)return;const root=actor.obj,shot=r.shot;
 if(actor===me&&(dead||!kdHasBow()||root!==me.obj)){kdBowRestore(actor);return}
 const cur=actor.an.cur?.getClip().name;
 if(shot&&(clock>shot.end||cur!=='kd_bow_atk'))r.shot=null;
 let lift=0,draw=0,nock=false,aimPitch=0,stance=0,recoil=0,rising=false,follow=0;
 if(r.shot){
  const s=r.shot,t=Math.max(0,clock-s.start),release=s.release-s.start,end=s.end-s.start,after=t-release;
  rising=t<release;
  const ready=kdBowSmooth(t/Math.max(.035,release*.58)),settle=1-kdBowSmooth((after-.07)/Math.max(.055,end-release-.07));
  stance=rising?ready:settle;
  lift=rising?kdBowSmooth(t/Math.max(.035,release*.48)):1-kdBowSmooth((after-.055)/Math.max(.055,end-release-.055));
  draw=rising?kdBowSmooth((t-release*.18)/Math.max(.055,release*.74)):Math.max(0,1-after/.045);
  follow=rising?0:Math.sin(Math.PI*kdBowSmooth(after/Math.max(.08,end-release)))*lift;
  recoil=rising?0:Math.exp(-after*24)*(1-Math.exp(-after*95));
  nock=rising&&ready>.06;aimPitch=s.pitch||0;
 }
 const rot=root.getWorldQuaternion(new THREE.Quaternion()),axis=v=>new THREE.Vector3(...v).applyQuaternion(rot);
 const left=axis([1,0,0]),front=axis([0,0,1]),up=axis([0,1,0]);
 if(stance>0)kdBowStance(r,stance,draw,recoil,aimPitch,left,front,up,rising);
 const L=r.L,R=r.R,sh=kdBowPoint(L.upper),swing=(cur==='run'||cur==='walk')?Math.sin(clock*10)*.035:Math.sin(clock*2)*.013;
 const running=cur==='run'||cur==='walk',carryReach=running?.32:.43;
 const carryGoal=sh.clone().addScaledVector(left,.12).addScaledVector(up,-.43+swing).addScaledVector(front,carryReach+swing);
 const aimF=front.clone().addScaledVector(up,aimPitch).normalize();
 const aimGoal=sh.clone().addScaledVector(left,-.165).addScaledVector(up,.072-.025*recoil).addScaledVector(aimF,.39-.020*recoil);
 const lGoal=carryGoal.lerp(aimGoal,lift);
 const elbowPole=front.clone().negate().addScaledVector(left,.45).addScaledVector(up,-.20).lerp(left.clone().addScaledVector(up,-.60),lift);
 kdBowIK(r,L,lGoal,elbowPole);
 const carryF=front.clone().multiplyScalar(-.28).addScaledVector(up,-.96).normalize();
 const carryY=left.clone().multiplyScalar(-.97).addScaledVector(up,.23).addScaledVector(front,.07+Math.sin(clock*7)*.035*(running?1:0));
 carryY.addScaledVector(carryF,-carryY.dot(carryF)).normalize();
 const aimY=up.clone().addScaledVector(aimF,-up.dot(aimF)).normalize();
 const frame=(forward,long)=>{const back=forward.clone().negate();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(back,long,back.clone().cross(long).normalize()))};
 const q=frame(carryF,carryY).slerp(frame(aimF,aimY),lift).normalize();
 const f=new THREE.Vector3(-1,0,0).applyQuaternion(q),vertical=new THREE.Vector3(0,1,0).applyQuaternion(q);
 kdBowHand(r,L,f,vertical);kdBowFingers(r,L,.78);
 r.holder.updateWorldMatrix(true,true);
 // Drawing hand's palm, not the wrist center, follows the actual string. After
 // release the string snaps forward but the hand follows through beside the cheek.
 const nockX=KD_BOW_REST+KD_BOW_DRAW*draw;
 const nockPt=r.holder.localToWorld(new THREE.Vector3(rising?nockX:KD_BOW_REST+KD_BOW_DRAW,.015,0));
 if(lift>.002){
  const handQ=kdBowHandQuat(R,f,vertical),rs=R.hand.getWorldScale(new THREE.Vector3()).x;
  const grip=R.grip.clone().multiplyScalar(rs).applyQuaternion(handQ);
  const want=nockPt.clone().sub(grip).addScaledVector(f,-.105*follow).addScaledVector(left,-.045*follow);
  const reach=kdBowPoint(R.hand).lerp(want,lift);
  kdBowIK(r,R,reach,left.clone().negate().addScaledVector(front,-.4).addScaledVector(up,-.18));kdBowWorldQuat(r,R.hand,handQ);
  kdBowFingers(r,R,(rising?.72:.22)*lift);
 }
 r.bow.traverse(o=>{if(o.isMesh&&o.morphTargetInfluences)o.morphTargetInfluences[0]=draw});
 r.arrow.visible=nock;r.arrow.position.set(nockX,.015,0);r.arrow.rotation.set(0,-Math.PI/2,0);
 // Spawn the travelling arrow at the visible arrowhead, including the final
 // full draw position on the release frame (not at the character's shoulder).
 if(r.shot&&(rising||!r.shot.launch))r.shot.launch=r.holder.localToWorld(new THREE.Vector3(nockX-KD_ARROW_LENGTH,.015,0)).toArray();
}
function kdBowStart(duration,release,pitch=0){
 if(!kdBowEquipped()||!me.an.c.acts.kd_bow_atk)return false;
 const a=me.an.c.acts.kd_bow_atk;me.an.once('kd_bow_atk',a.getClip().duration/duration,.075);me.an.lock=duration;
 me.kdBow.shot={start:now,release:now+release,end:now+duration,pitch};return true;
}
function kdBowSource(){if(!kdBowEquipped())return null;const r=me.kdBow;if(r.shot?.launch)return r.shot.launch.slice();return r.holder.localToWorld(new THREE.Vector3(-.035,.015,0)).toArray()}
function kdBowAimPitch(t){if(!t)return 0;return THREE.MathUtils.clamp((gY(t.x,t.z)+(t.kind==='stone'?2:1.2*sizeOf(t))-P.y-1.35)/Math.max(2,d2(t)),-.24,.30)}
// Keep the existing generic equipment slot, bonuses, upgrading and inventory. The
// model follows the equipped item, not a permanently baked weapon on the body.
{const old=updWeapon;updWeapon=function(){
 if(!me)return;
 if(!kdIsBowClass()||!me.meshy||!me.leftHand){if(me.kdBow){kdBowDetach(me);wHold=null;wKey=''}return old()}
 const it=P.eq?.silah,key='kd_bow_'+(it?it.u+'_'+it.tier+'_'+it.plus:'empty');
 if(wKey===key)return;
 if(me.kdBow)kdBowDetach(me);if(me.kdDualDagger)kdDualDaggerDetach(me);if(wHold){kdUnbindWeaponSocket(me,wHold);wHold=null}wKey=key;
 if(!it){if(ATK.actor===me)ATK.on=false;return}
 const actor=me;
 if(!KD_STARTER_BOW){kdLoadStarterBow().then(b=>{if(me!==actor||wKey!==key)return;wKey='';if(b)updWeapon();else old()});return}
 wHold=kdBowMount(me,KD_STARTER_BOW,it);
 if(wHold)kdBowPose(me,0);
 else{wKey='';old()}
 }}
{const old=applyWeaponNames;applyWeaponNames=function(){old();if(kdIsBowClass()){TYPES.silah.n='Yay';TYPES.silah.tiers=['Kızıl Av Yayı','Uzun Av Yayı','Gölge Yayı','Kadim Yay','Gece Yayı']}}}
SPEC_EL.addEventListener('click',()=>later(.12,()=>{applyWeaponNames();refreshWins()}));
{const old=isRanged;isRanged=()=>P.cls==='asn'?kdHasBow():old()}
{const old=atkRange;atkRange=e=>P.cls==='asn'&&!kdHasBow()?1.9+(e?sizeOf(e):1)*.9+(mount?.9:0):old(e);pReach=atkRange}
