/* Kor Diyar: original level-1 Meshy bow, hand-locked equipment and two-arm archery.
   The bow uses its real grip origin and a single authored string morph. All pose
   offsets are restored before the animation mixer runs, including unequip. */
let KD_STARTER_BOW=null,KD_STARTER_BOW_LOAD=null,KD_ARROW_TEMPLATE=null;
const KD_BOW_DRAW=.22,KD_BOW_REST=.19;
function kdIsBowClass(){return P.cls==='asn'&&P.spec!=='asn_golge'}
function kdHasBow(){return kdIsBowClass()&&!!P.eq?.silah}
function kdBowEquipped(){return kdHasBow()&&!!me?.kdBow&&wHold===me.kdBow.holder}
function kdLoadStarterBow(){
 if(KD_STARTER_BOW)return Promise.resolve(KD_STARTER_BOW);
 if(KD_STARTER_BOW_LOAD)return KD_STARTER_BOW_LOAD;
 return KD_STARTER_BOW_LOAD=(async()=>{const r=await cachedFetch('assets/models/asn_bow_lv01.glb');if(!r.ok)throw Error('Yay GLB '+r.status);
  const g=await new Promise((resolve,reject)=>r.arrayBuffer().then(b=>gltfL.parse(b,'',resolve,reject),reject));
  g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.material=reg(o.material.clone());o.material.envMapIntensity=.55}});
  return KD_STARTER_BOW=g.scene;
 })().catch(e=>{console.warn('Başlangıç yayı yüklenemedi',e);return null}).finally(()=>KD_STARTER_BOW_LOAD=null);
}
function kdMakeArrow(){
 if(!KD_ARROW_TEMPLATE){const a=new THREE.Group(),wood=new THREE.MeshStandardMaterial({color:0x9b7048,roughness:.8}),iron=new THREE.MeshStandardMaterial({color:0xcad1d5,metalness:.62,roughness:.36}),feather=new THREE.MeshStandardMaterial({color:0x9b3434,roughness:.85});
  // Arrow points along +Z, origin at the nock.
  const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.56,5),wood);shaft.rotation.x=Math.PI/2;shaft.position.z=.28;a.add(shaft);
  const tip=new THREE.Mesh(new THREE.ConeGeometry(.018,.071,5),iron);tip.rotation.x=Math.PI/2;tip.position.z=.59;a.add(tip);
  const fin=new THREE.BoxGeometry(.005,.031,.085);for(let i=0;i<3;i++){const f=new THREE.Mesh(fin,feather);f.position.set(Math.sin(i*2.094)*.016,Math.cos(i*2.094)*.016,.055);f.rotation.z=-i*2.094;a.add(f)}KD_ARROW_TEMPLATE=a;
 }return KD_ARROW_TEMPLATE.clone(true);
}
function kdBowBone(root,side,name){let b=null;root.traverse(o=>{if(o.isBone&&o.name.endsWith(side+name))b=o});return b}
function kdBowArm(root,side){const upper=kdBowBone(root,side,'Arm'),elbow=kdBowBone(root,side,'ForeArm'),hand=kdBowBone(root,side,'Hand'),index=kdBowBone(root,side,'HandIndex1'),pinky=kdBowBone(root,side,'HandPinky1');
 if(!upper||!elbow||!hand||!index||!pinky)return null;
 const along=new THREE.Vector3(0,1,0),across=pinky.position.clone().sub(index.position);across.addScaledVector(along,-across.dot(along)).normalize();const n=across.clone().cross(along).normalize();
 const palmFrame=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across,along,n));
 const fingers=[];for(const f of ['Index','Middle','Ring','Pinky'])for(let i=1;i<=3;i++){const b=kdBowBone(root,side,'Hand'+f+i);if(b)fingers.push({b,i,rest:b.quaternion.clone()})}
 return {upper,elbow,hand,palmFrame,across,n,along,grip:along.clone().multiplyScalar(.065).addScaledVector(n,.015),fingers};
}
function kdBowRig(actor){const L=kdBowArm(actor.obj,'Left'),R=kdBowArm(actor.obj,'Right');if(!L||!R)return null;return {L,R,saved:new Map(),shot:null,holder:null,arrow:null,bow:null}}
function kdBowRestore(actor){const r=actor?.kdBow;if(!r)return;for(const [b,q] of r.saved)b.quaternion.copy(q);r.saved.clear()}
function kdBowSave(r,b){if(!r.saved.has(b))r.saved.set(b,b.quaternion.clone())}
function kdBowWorldQuat(r,b,q){kdBowSave(r,b);const p=b.parent.getWorldQuaternion(new THREE.Quaternion()).invert();b.quaternion.copy(p.multiply(q)).normalize();b.updateWorldMatrix(false,true)}
function kdBowPoint(b){return b.getWorldPosition(new THREE.Vector3())}
function kdBowTurn(r,b,from,to){const q=new THREE.Quaternion().setFromUnitVectors(from.normalize(),to.normalize()).multiply(b.getWorldQuaternion(new THREE.Quaternion()));kdBowWorldQuat(r,b,q)}
function kdBowIK(r,a,goal,pole){
 const A=kdBowPoint(a.upper),B=kdBowPoint(a.elbow),C=kdBowPoint(a.hand),l1=A.distanceTo(B),l2=B.distanceTo(C);
 if(l1<.01||l2<.01)return;
 const d=goal.clone().sub(A),len=Math.max(Math.abs(l1-l2)+.003,Math.min(l1+l2-.004,d.length()));d.normalize();
 const u=pole.clone().addScaledVector(d,-pole.dot(d));if(u.lengthSq()<1e-6)u.set(0,-1,0).addScaledVector(d,d.y);u.normalize();
 const c=(l1*l1+len*len-l2*l2)/(2*len),ep=A.clone().addScaledVector(d,c).addScaledVector(u,Math.sqrt(Math.max(0,l1*l1-c*c)));
 kdBowTurn(r,a.upper,B.clone().sub(A),ep.clone().sub(A));
 const e=kdBowPoint(a.elbow),h=kdBowPoint(a.hand),end=A.clone().addScaledVector(d,len);
 kdBowTurn(r,a.elbow,h.sub(e),end.sub(e));
}
function kdBowHand(r,a,forward,up){
 const across=up.clone().negate(),along=forward.clone().addScaledVector(across,-forward.dot(across)).normalize(),normal=across.clone().cross(along).normalize();
 const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across,along,normal)).multiply(a.palmFrame.clone().invert());
 kdBowWorldQuat(r,a.hand,q);
}
function kdBowFingers(r,a,strength){
 const axis=a.across.clone().applyQuaternion(a.hand.getWorldQuaternion(new THREE.Quaternion()));
 for(const f of a.fingers){kdBowSave(r,f.b);f.b.quaternion.copy(f.rest);f.b.updateWorldMatrix(false,true);const q=f.b.getWorldQuaternion(new THREE.Quaternion());const rot=new THREE.Quaternion().setFromAxisAngle(axis,([0,.70,1.08,.65][f.i])*strength);kdBowWorldQuat(r,f.b,rot.multiply(q))}
}
function kdBowMount(actor,model,it){
 const r=kdBowRig(actor);if(!r)return null;const h=new THREE.Group(),scale=r.L.hand.getWorldScale(new THREE.Vector3()).x;
 h.name='asn_bow_lv01_equipped';h.scale.setScalar(1/Math.max(.00001,scale));h.position.copy(r.L.grip);
 const bow=model.clone(true);bow.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.userData.kdBowOwnedMaterial=true;const p=it.plus||0;if(p>=4&&o.material.emissive){o.material.emissive.setHex(p>=9?0xff8c39:p>=7?0xffc840:0x6ab8ff);o.material.emissiveIntensity=p>=9?.62:p>=7?.35:.15}}});
 h.add(bow);const arrow=kdMakeArrow();arrow.visible=false;h.add(arrow);
 h.userData.kdAuraBow={axis:new THREE.Vector3(0,1,0),neg:.60,pos:.55};h.userData.kdWeaponScale=1;
 r.L.hand.add(h);r.actor=actor;r.holder=h;r.bow=bow;r.arrow=arrow;actor.kdBow=r;return h;
}
function kdBowDetach(actor){if(!actor?.kdBow)return;const r=actor.kdBow;kdBowRestore(actor);r.holder.removeFromParent();r.bow.traverse(o=>{if(o.userData.kdBowOwnedMaterial)o.material.dispose()});actor.kdBow=null}
function kdBowSmooth(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
function kdBowPose(actor,dt,clock=now){
 const r=actor?.kdBow;if(!r)return;const root=actor.obj,shot=r.shot;
 if(actor===me&&(dead||!kdHasBow()||root!==me.obj)){kdBowRestore(actor);return}
 const cur=actor.an.cur?.getClip().name;
 if(shot&&(clock>shot.end||cur!=='kd_bow_atk'))r.shot=null;
 let lift=0,draw=0,nock=false,aimPitch=0;
 if(r.shot){const s=r.shot,t=Math.max(0,clock-s.start),release=s.release-s.start,end=s.end-s.start;lift=t<release?kdBowSmooth(t/Math.max(.04,release*.46)):1-kdBowSmooth((t-release-.035)/Math.max(.05,end-release-.035));draw=t<release?kdBowSmooth((t-release*.19)/Math.max(.055,release*.81)):Math.max(0,1-(t-release)/.065);nock=t<release;aimPitch=s.pitch||0}
 const rot=root.getWorldQuaternion(new THREE.Quaternion()),axis=v=>new THREE.Vector3(...v).applyQuaternion(rot);
 const W=[1,0,0],F=[0,0,1],U=[0,1,0],left=axis(W),front=axis(F),up=axis(U);
 const L=r.L,R=r.R,sh=kdBowPoint(L.upper),swing=(cur==='run'||cur==='walk')?Math.sin(clock*10)*.035:Math.sin(clock*2)*.013;
 // Low carry across the front of the hips, not upright beside the shoulder.
 // The wrist hangs naturally and only extends forward as the bow is raised to shoot.
 const running=cur==='run'||cur==='walk';
 const carryReach=running?.32:.43;
 const lGoal=sh.clone().addScaledVector(left,.12-.05*lift).addScaledVector(up,-.43+.42*lift+swing*(1-lift)).addScaledVector(front,carryReach+(.44-carryReach)*lift+swing*(1-lift));
 const elbowPole=front.clone().negate().addScaledVector(left,.45).addScaledVector(up,-.20).lerp(left.clone().addScaledVector(up,-.55),lift);
 kdBowIK(r,L,lGoal,elbowPole);
 // During locomotion the long axis spans left-to-right and the string faces up.
 // Turn the entire grip frame together (wrist, bow and fingers), not the mesh alone.
 const carryF=front.clone().multiplyScalar(-.28).addScaledVector(up,-.96).normalize();
 const carryY=left.clone().multiplyScalar(-.97).addScaledVector(up,.23).addScaledVector(front,.07+Math.sin(clock*7)*.035*(running?1:0));
 carryY.addScaledVector(carryF,-carryY.dot(carryF)).normalize();
 const aimF=front.clone().addScaledVector(up,aimPitch*lift).normalize();
 const aimY=up.clone().addScaledVector(aimF,-up.dot(aimF)).normalize();
 const frame=(forward,long)=>{const back=forward.clone().negate();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(back,long,back.clone().cross(long).normalize()))};
 const q=frame(carryF,carryY).slerp(frame(aimF,aimY),lift).normalize();
 const f=new THREE.Vector3(-1,0,0).applyQuaternion(q),vertical=new THREE.Vector3(0,1,0).applyQuaternion(q);
 kdBowHand(r,L,f,vertical);kdBowFingers(r,L,.78);
 r.holder.position.copy(L.grip);r.holder.quaternion.copy(L.hand.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q));r.holder.updateWorldMatrix(true,true);
 // A real nock follows the deforming string; the right wrist is solved to the same point.
 const nockPt=r.holder.localToWorld(new THREE.Vector3(KD_BOW_REST+KD_BOW_DRAW*draw,.015,0));
 if(lift>.002){const rg=kdBowPoint(R.hand),rs=R.hand.getWorldScale(new THREE.Vector3()).x;const want=nockPt.clone().addScaledVector(f,-.05*rs).addScaledVector(up,-.015);const reach=rg.lerp(want,lift);
  kdBowIK(r,R,reach,left.clone().negate().addScaledVector(up,.18));kdBowHand(r,R,f,vertical);kdBowFingers(r,R,.66*lift)}
 r.bow.traverse(o=>{if(o.isMesh&&o.morphTargetInfluences)o.morphTargetInfluences[0]=draw});
 r.arrow.visible=nock;r.arrow.position.set(KD_BOW_REST+KD_BOW_DRAW*draw,.015,0);r.arrow.rotation.set(0,-Math.PI/2,0);
}
function kdBowStart(duration,release,pitch=0){
 if(!kdBowEquipped()||!me.an.c.acts.kd_bow_atk)return false;
 const a=me.an.c.acts.kd_bow_atk;me.an.once('kd_bow_atk',a.getClip().duration/duration,.075);me.an.lock=duration;
 me.kdBow.shot={start:now,release:now+release,end:now+duration,pitch};return true;
}
function kdBowSource(){if(!kdBowEquipped())return null;const p=me.kdBow.holder.localToWorld(new THREE.Vector3(-.035,.015,0));return p.toArray()}
function kdBowAimPitch(t){if(!t)return 0;return THREE.MathUtils.clamp((gY(t.x,t.z)+(t.kind==='stone'?2:1.2*sizeOf(t))-P.y-1.35)/Math.max(2,d2(t)),-.24,.30)}
// Keep the existing generic equipment slot, bonuses, upgrading and inventory. The
// model follows the equipped item, not a permanently baked weapon on the body.
{const old=updWeapon;updWeapon=function(){
 if(!me)return;
 if(!kdIsBowClass()||!me.meshy||!me.leftHand){if(me.kdBow){kdBowDetach(me);wHold=null;wKey=''}return old()}
 const it=P.eq?.silah,key='kd_bow_'+(it?it.u+'_'+it.tier+'_'+it.plus:'empty');
 if(wKey===key)return;
 if(me.kdBow)kdBowDetach(me);if(wHold){wHold.removeFromParent();wHold=null}wKey=key;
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
