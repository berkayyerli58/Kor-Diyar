/* Kor Diyar weapon rig: semantic bones, reversible animation layers and
   calibrated hand-local sockets. No mesh/vertex scans in the frame loop.
   A new rig may provide obj.userData.kdBoneMap (semantic -> bone name).
   Model-specific grip calibration stays in the corresponding weapon profile. */
const KD_RIG_BONES=new WeakMap();
function kdRigBone(root,name){
 let map=KD_RIG_BONES.get(root);
 if(!map){map=new Map();root.traverse(b=>{if(!b.isBone)return;map.set(b.name,b);const key=b.name.replace(/^.*[:|]/,'').replace(/^mixamorig\d*/i,'').replace(/[^a-z0-9]/gi,'').toLowerCase();map.set(key,b)});KD_RIG_BONES.set(root,map)}
 return map.get(root.userData.kdBoneMap?.[name])||map.get(name)||map.get(name.toLowerCase())||null;
}
function kdRigPoint(b){return b.getWorldPosition(new THREE.Vector3())}
function kdRigQuat(b){return b.getWorldQuaternion(new THREE.Quaternion())}
function kdRigSetWorld(b,q){b.quaternion.copy(kdRigQuat(b.parent).invert().multiply(q)).normalize();b.updateWorldMatrix(false,true)}
// Analytic two-bone solver with stable poles even for straight or folded limbs.
function kdSolveTwoBone(a,b,c,target,pole,set=kdRigSetWorld){
 if(!a||!b||!c||!target||!pole)return false;
 const A=kdRigPoint(a),B=kdRigPoint(b),C=kdRigPoint(c),l1=A.distanceTo(B),l2=B.distanceTo(C),d=target.clone().sub(A);
 if(!Number.isFinite(l1+l2+d.lengthSq()+pole.lengthSq())||Math.min(l1,l2)<1e-6)return false;
 if(d.lengthSq()<1e-12)d.copy(C).sub(A);if(d.lengthSq()<1e-12)d.copy(B).sub(A);
 const m=Math.min(.002,Math.min(l1,l2)*.1),len=THREE.MathUtils.clamp(d.length(),Math.abs(l1-l2)+m,l1+l2-m);d.normalize();
 const u=pole.clone().addScaledVector(d,-pole.dot(d));if(u.lengthSq()<1e-8){u.copy(B).sub(A);u.addScaledVector(d,-u.dot(d))}
 if(u.lengthSq()<1e-8){u.set(Math.abs(d.x)<.7?1:0,Math.abs(d.x)<.7?0:1,0);u.addScaledVector(d,-u.dot(d))}u.normalize();
 const s=(l1*l1+len*len-l2*l2)/(2*len),K=A.clone().addScaledVector(d,s).addScaledVector(u,Math.sqrt(Math.max(0,l1*l1-s*s)));
 const turn=(n,f,t)=>{if(f.lengthSq()>1e-12&&t.lengthSq()>1e-12)set(n,new THREE.Quaternion().setFromUnitVectors(f.normalize(),t.normalize()).multiply(kdRigQuat(n)))};
 turn(a,B.clone().sub(A),K.sub(A));const E=kdRigPoint(b);turn(b,kdRigPoint(c).sub(E),A.addScaledVector(d,len).sub(E));return true;
}
function kdRigLayer(actor,key){return actor[key]||(actor[key]=new Map())}
function kdRigSave(layer,b){if(!layer.has(b))layer.set(b,{q:b.quaternion.clone(),p:b.position.clone()})}
function kdRigUndo(layer){if(!layer)return;for(const [b,v] of layer){b.quaternion.copy(v.q);b.position.copy(v.p)}layer.clear()}
function kdWeaponRigRestore(actor){kdRigUndo(actor?.kdWeaponLayer)}
function kdMountedRestore(actor){kdRigUndo(actor?.kdSeatLayer)}
function kdBindWeaponSocket(actor,holder,side,profile){
 const hand=kdRigBone(actor.obj,side+'Hand');if(!hand||!holder)return null;
 const sockets=actor.kdSockets||(actor.kdSockets=new Map());const old=sockets.get(side);if(old&&old.holder!==holder)old.holder.removeFromParent();
 hand.add(holder);holder.userData.kdSocket={side,profile};
 const r={side,profile,holder,hand,upper:kdRigBone(actor.obj,side+'Arm'),elbow:kdRigBone(actor.obj,side+'ForeArm'),pos:holder.position.clone(),rot:holder.quaternion.clone(),scale:holder.scale.clone(),shift:new THREE.Vector3()};
 // Sample the actual extent in socket metres, with a bounded number of points.
 const V=(x,y,z)=>new THREE.Vector3(x,y,z),u=holder.userData;
 if(profile==='fan')r.points=[V(0,-.44,0),V(0,-.22,0),V(0,.24,0),V(0,.43,0),V(0,u.bladeEnd,0),V(-.18,.44,0),V(.18,.44,0),V(0,.44,-.18),V(0,.44,.18)];
 else if(profile==='bow'){const lo=u.kdAuraBow?.neg||.53,hi=u.kdAuraBow?.pos||.53;r.points=[V(0,.22,0),V(0,-.22,0),V(.12,hi,0),V(.12,-lo,0)]}
 else {const ax=(u.bladeAxis||V(0,1,0)).clone().normalize(),end=u.bladeEnd||.4,start=profile==='staff'?-(u.kdShaftLower||.70):.08;r.points=Array.from({length:6},(_,i)=>ax.clone().multiplyScalar(start+(end-start)*i/5))}
 sockets.set(side,r);return holder;
}
function kdUnbindWeaponSocket(actor,holder){if(!holder)return;kdWeaponRigRestore(actor);for(const [side,r] of actor?.kdSockets||[])if(r.holder===holder)actor.kdSockets.delete(side);holder.removeFromParent()}
function kdRigClear(actor){if(!actor)return;kdWarriorFeetRestore(actor);actor.kdFootState=null;kdWeaponRigRestore(actor);kdMountedRestore(actor);for(const r of actor.kdSockets?.values()||[])r.holder.removeFromParent();actor.kdSockets?.clear();actor.kdSeat=null}
function kdMountedLowerPose(actor,mounted,dt,phase){
 const clip=actor.an?.c?.acts?.ride?.getClip();if(!clip||!actor.meshy)return;
 let state=actor.kdSeat;
 if(!state||state.clip!==clip){
  const tracks=[];for(const t of clip.tracks){const m=t.name.match(/(Hips|(?:Left|Right)(?:UpLeg|Leg|Foot|ToeBase))\.(position|quaternion)$/);if(!m)continue;const b=kdRigBone(actor.obj,m[1]);if(b)tracks.push({b,prop:m[2],sample:t.createInterpolant(),value:m[2]==='position'?new THREE.Vector3():new THREE.Quaternion()})}
  state=actor.kdSeat={clip,tracks,upper:null,weight:0,time:0};
 }
 state.weight=THREE.MathUtils.lerp(state.weight,mounted?1:0,1-Math.exp(-Math.max(0,dt)*23));if(state.weight<.002&&!mounted)return;
 if(mounted){if(Number.isFinite(phase)){state.weight=1;state.time=(phase%1)*clip.duration}else state.time=(state.time+dt)%clip.duration}
 const layer=kdRigLayer(actor,'kdSeatLayer'),w=state.weight;
 for(const t of state.tracks){kdRigSave(layer,t.b);t.value.fromArray(t.sample.evaluate(state.time));if(t.prop==='position')t.b.position.lerp(t.value,w);else t.b.quaternion.slerp(t.value,w)}
 // Yerde çekilmiş vuruşun gövdesi eyere uymaz: kılıçlı binicinin gövdesi biniş duruşunda kalır, kesiş kdMountedCut ile yapılır.
 if(mounted&&kdMountedCutName(actor)){
  if(!state.upper){state.upper=[];for(const t of clip.tracks){const m=t.name.match(/^(.*)\.quaternion$/);if(!m||/(Hips|UpLeg|Leg|Foot|ToeBase|Toe_End)$/.test(m[1])||/Hand(Index|Middle|Ring|Pinky|Thumb)/.test(m[1]))continue;const b=kdRigBone(actor.obj,m[1].replace(/^mixamorig\d*:?/,''));if(b)state.upper.push({b,sample:t.createInterpolant(),value:new THREE.Quaternion()})}}
  for(const t of state.upper){kdRigSave(layer,t.b);t.b.quaternion.copy(t.value.fromArray(t.sample.evaluate(state.time)))}
 }
 actor.obj.updateMatrixWorld(true);
}
// Eyerde kılıç: kaldır, hedefe indir, atın yanından savur, taşıma duruşuna dön. Yönler binicinin önüne göredir (+Z ön, -X sağ).
const KD_MOUNT_CUTS=[
 {up:[[-.45,.72,.42],[-.16,.97,.15]],hit:[[-.68,-.38,.66],[-.65,-.47,.61]],end:[[-.87,-.44,-.21],[-.78,-.52,-.48]],turn:-.49,yat:.39},
 {up:[[-.28,.60,.75],[-.48,.81,.32]],hit:[[.68,-.34,.74],[.69,-.46,.57]],end:[[.93,-.32,.22],[.90,-.37,-.26]],turn:.78,yat:-.46},
 {up:[[.33,.42,.85],[.51,.67,.55]],hit:[[-.69,-.29,.69],[-.73,-.39,.57]],end:[[-.97,-.17,-.14],[-.85,-.19,-.49]],turn:-.57,yat:.43},
 {up:[[-.19,.83,.47],[-.27,.94,-.26]],hit:[[.71,-.44,.59],[.67,-.62,.45]],end:[[.90,-.52,.16],[.80,-.59,-.18]],turn:.85,yat:-.52}];
function kdRideBeat(actor,name){
 const a=actor.an.cur,clip=a.getClip(),d=clip.duration,beat=actor.kdRideBeat;
 const recorded=beat?.action===a,mark=recorded?beat.mark:clip.userData?.kdContact/d;
 return {step:recorded?beat.step%4:/[1-4]$/.test(name)?Number(name.slice(-1))-1:0,
  u:THREE.MathUtils.clamp(a.time/d,0,1),c:THREE.MathUtils.clamp(Number.isFinite(mark)?mark:.42,.22,.7)};
}
function kdMountedCutName(actor){
 const n=actor?.an?.cur?.getClip()?.name||'';if(!/atk|wsk/.test(n)||/bow|fan|dagger|volley/.test(n))return null;
 for(const r of actor.kdSockets?.values()||[])if(r.profile==='sword'&&r.side==='Right')return n;return null;
}
function kdMountedCut(actor,r,name,V,set){
 const {step,u,c}=kdRideBeat(actor,name),K=KD_MOUNT_CUTS[step],S=(p,q)=>THREE.MathUtils.smoothstep(u,p,q);
 const L=kdRigPoint(r.upper).distanceTo(kdRigPoint(r.elbow))+kdRigPoint(r.elbow).distanceTo(kdRigPoint(r.hand));
 const w1=S(0,c*.54),w2=S(c*.54,c),w3=S(c,c+(1-c)*.38),w4=S(c+(1-c)*.43,1);
 const mix=i=>{const carry=i?[-.05,.52,.85]:[-.42,-.80,.40],v=new THREE.Vector3(...carry);
  v.lerp(new THREE.Vector3(...K.up[i]),w1);if(w2>0)v.lerp(new THREE.Vector3(...K.hit[i]),w2);if(w3>0)v.lerp(new THREE.Vector3(...K.end[i]),w3);if(w4>0){
   v.lerp(new THREE.Vector3(...carry),w4);
   // Raise the blade over the neck when returning from the opposite flank.
   if(step%2){const arc=4*w4*(1-w4);v.y+=arc*(i?.76:.40);v.z+=arc*.48}
  }return v.normalize()};
 // Gövde kesişe katılır; kalça eyerde kalır.
 // Bel önce, göğüs sonra döner; hazırlıkta geri çekilir, darbede vurulan yana eğilir.
 const sira=lead=>{
  const x=u+lead*Math.sin(Math.PI*u),prep=THREE.MathUtils.smoothstep(x,0,c*.46),
   hit=THREE.MathUtils.smoothstep(x,c*.32,c),release=1-THREE.MathUtils.smoothstep(x,c+.06,1);
  return [K.turn*(hit-.35*prep*(1-hit))*release,(.25*hit-.07*prep*(1-hit))*release,K.yat*hit*release]
 };
 const twist=sira(0)[0],root=actor.obj,rq=kdRigQuat(root),axis=new THREE.Vector3(0,1,0).applyQuaternion(rq),fwd=new THREE.Vector3(1,0,0).applyQuaternion(rq),yan=new THREE.Vector3(0,0,1).applyQuaternion(rq);
 for(const [n,k,on] of [['Spine',.30,.060],['Spine1',.33,.030],['Spine2',.37,0]]){const b=kdRigBone(root,n);if(!b)continue;const [tw,lean,yt]=sira(on);set(b,new THREE.Quaternion().setFromAxisAngle(axis,tw*k).multiply(new THREE.Quaternion().setFromAxisAngle(fwd,lean*k)).multiply(new THREE.Quaternion().setFromAxisAngle(yan,yt*k)).multiply(kdRigQuat(b)));root.updateMatrixWorld(true)}
 const hd=kdRigBone(root,'Neck');if(hd){set(hd,new THREE.Quaternion().setFromAxisAngle(axis,-twist*.7).multiply(kdRigQuat(hd)));root.updateMatrixWorld(true)}
 const h=mix(0),b=mix(1),reach=.70+.22*(w1*(1-w2)*.3+w2)*(1-w4),old=kdRigQuat(r.hand);
 kdSolveTwoBone(r.upper,r.elbow,r.hand,kdRigPoint(r.upper).add(V(h.x,h.y,h.z).multiplyScalar(L*Math.min(.95,reach))),V(-.75,-.45,-.45),set);
 // Kılıcı istenen yöne çevir, sonra avucu ön kolla aynı hatta döndür: bilek kırılmaz.
 const aim=V(b.x,b.y,b.z),cur=(r.holder.userData.bladeAxis||new THREE.Vector3(0,1,0)).clone().applyQuaternion(r.rot).applyQuaternion(old).normalize(),q=new THREE.Quaternion().setFromUnitVectors(cur,aim).multiply(old);
 const arm=kdRigPoint(r.hand).sub(kdRigPoint(r.elbow)).normalize(),long=new THREE.Vector3(0,1,0).applyQuaternion(q),lat=arm.clone().addScaledVector(aim,-arm.dot(aim));
 if(lat.lengthSq()>.02){lat.normalize();long.addScaledVector(aim,-long.dot(aim)).normalize();q.premultiply(new THREE.Quaternion().setFromAxisAngle(aim,Math.atan2(aim.dot(long.clone().cross(lat)),long.dot(lat))))}
 set(r.hand,q);
}
function kdRigBody(actor){
 if(actor.kdBodyCapsules)return actor.kdBodyCapsules;
 const b=n=>kdRigBone(actor.obj,n),h=b('Hips'),neck=b('Neck'),chest=b('Spine2'),head=b('Head');
 if(!h||!neck||!head||!chest)return null;
 const width=b('LeftArm')&&b('RightArm')?kdRigPoint(b('LeftArm')).distanceTo(kdRigPoint(b('RightArm'))):.34;
 // Conservative inner-body proxies, scaled by the actual rig dimensions.
 const w=Math.max(.68,Math.min(1.35,width/.34));
 return actor.kdBodyCapsules=[[h,chest,.12*w],[chest,neck,.116*w],[neck,head,.079*w],...['Left','Right'].map(s=>[b(s+'UpLeg'),b(s+'Leg'),.070*w])].filter(c=>c[0]&&c[1]);
}
function kdRigPenetration(r,caps){
 const result=new THREE.Vector3(),p=new THREE.Vector3(),v=new THREE.Vector3(),d=new THREE.Vector3();let max=0;
 for(const local of r.points){p.copy(local);r.holder.localToWorld(p);for(const [a,b,rad] of caps){
  v.subVectors(b,a);const f=THREE.MathUtils.clamp(d.subVectors(p,a).dot(v)/Math.max(1e-8,v.lengthSq()),0,1);d.copy(p).sub(v.multiplyScalar(f).add(a));const dist=d.length(),pen=rad-dist;
  if(pen>max&&dist>1e-5){max=pen;result.copy(d).multiplyScalar(pen/dist)}
 }}return result;
}
/* Contact pinning for every measured humanoid gait. Keeps the
   stance foot in world space across actual movement and direction changes;
   small, reversible corrections leave the authored heel/toe roll intact. */
function kdWarriorFeetRestore(actor){kdRigUndo(actor?.kdFootLayer)}
// Positive means the shoe needs to rise; negative means it can settle.
function kdSoleGroundOffset(ankle,q,scale,edges,contact,terrain){
 let correction=-Infinity;
 for(const e of edges||[]){const v=new THREE.Vector3().fromArray(e).multiplyScalar(scale).applyQuaternion(q).add(ankle),h=terrain(v.x,v.z);
  if(Number.isFinite(h))correction=Math.max(correction,h+.004*scale-v.y)}
 if(!Number.isFinite(correction)){const h=terrain(contact.x,contact.z);if(Number.isFinite(h))correction=h-contact.y}
 return Number.isFinite(correction)?THREE.MathUtils.clamp(correction,-.07*scale,.07*scale):0;
}
// Idle shoe alignment: the measured heel-to-toe axis follows the bounded
// terrain grade. Never replace the animator's roll during a moving stride.
function kdIdleSoleRotation(ankle,q,scale,edges,terrain){
 const neutral=new THREE.Quaternion();
 if(!edges||edges.length<2||typeof terrain!=='function')return neutral;
 const a=new THREE.Vector3().fromArray(edges[0]).multiplyScalar(scale).applyQuaternion(q).add(ankle),
       b=new THREE.Vector3().fromArray(edges[1]).multiplyScalar(scale).applyQuaternion(q).add(ankle),
       ha=terrain(a.x,a.z),hb=terrain(b.x,b.z);
 if(!Number.isFinite(ha)||!Number.isFinite(hb))return neutral;
 const src=b.clone().sub(a),dst=src.clone();if(Math.hypot(src.x,src.z)<.035*scale)return neutral;
 dst.y+=hb-ha;if(src.lengthSq()<1e-7||dst.lengthSq()<1e-7)return neutral;
 const d=new THREE.Quaternion().setFromUnitVectors(src.normalize(),dst.normalize()),ang=neutral.angleTo(d);
 return neutral.slerp(d,Math.min(1,.19/Math.max(ang,1e-6)));
}
function kdWarriorPlantFeet(actor,dt,travel,terrain){
 const act=actor?.an?.cur,clip=act?.getClip(),u=clip?.userData,weight=act?.getEffectiveWeight()||0;
 const moving=!!u?.kdBodyGait,idle=!!u?.kdNaturalIdle&&!moving;
 if(!actor?.meshy||actor.kdMounted||actor.kdPortrait||!(moving||idle)||!u.kdFootContacts||
    (moving&&travel<.00005)||weight<.83){if(actor)actor.kdFootState=null;return}
 const root=actor.obj,phase=((act.time/clip.duration)%1+1)%1,scale=root.userData.kdGaitScale||1;
 if(actor.kdFootState?.clip!==clip){actor.kdFootState=[{},{}];actor.kdFootState.clip=clip}
 const layer=kdRigLayer(actor,'kdFootLayer'),rootQ=kdRigQuat(root),blend=THREE.MathUtils.smoothstep(weight,.83,1);
 const damp=1-Math.exp(-Math.max(0,Math.min(.08,dt))*25),set=(b,q)=>{kdRigSave(layer,b);kdRigSetWorld(b,q)};
 for(let i=0;i<2;i++){const side=i?'Right':'Left',state=actor.kdFootState[i],f=(phase+i*.5)%1,stance=u.kdStance;
  const hip=kdRigBone(root,side+'UpLeg'),knee=kdRigBone(root,side+'Leg'),foot=kdRigBone(root,side+'Foot');if(!hip||!knee||!foot)continue;
  if(moving&&f>=stance){state.anchor=null;state.height=0;continue}
  const q=kdRigQuat(foot),pos=kdRigPoint(foot),edges=u.kdSoleEdges?.[i];
  // In an idle pose both feet stay planted. A limited pitch follows the
  // actual heel/toe ground difference; smooth the pitch when stopping or
  // traversing a terrain seam instead of snapping to an uneven triangle.
  let footQ=q;
  if(idle&&typeof terrain==='function'){
   const delta=kdIdleSoleRotation(pos,q,scale,edges,terrain);
   state.slope??=new THREE.Quaternion();state.slope.slerp(delta,damp);
   footQ=new THREE.Quaternion().slerp(state.slope,blend).multiply(q);
  }
  const local=new THREE.Vector3().fromArray(u.kdFootContacts[i]).multiplyScalar(scale).applyQuaternion(footQ),contact=pos.clone().add(local);
  const error=new THREE.Vector3();let ramp=1;
  if(moving){
   if(!state.anchor||state.phase>f+.05||state.last?.distanceTo(contact)>.45)state.anchor=contact.clone();
   state.phase=f;state.last=contact.clone();
   error.copy(state.anchor).sub(contact);error.y=0;
   // Reset after discontinuities; do not drag the ankle across an obstacle.
   if(error.length()>.18){state.anchor.copy(contact);error.set(0,0,0)}
   ramp=THREE.MathUtils.smoothstep(f/stance,0,.17)*(1-THREE.MathUtils.smoothstep(f/stance,.78,1));
  }
  // Compare the actual sole with terrain instead of the smoothed root Y.
  if(typeof terrain==='function')error.y=kdSoleGroundOffset(pos,footQ,scale,edges,contact,terrain);
  state.height=(state.height||0)+(error.y-(state.height||0))*damp;
  error.y=state.height;error.multiplyScalar(blend);
  error.clampLength(0,.085*scale).multiplyScalar(ramp);
  const pole=new THREE.Vector3((i?-1:1)*(u.kdSpiritGait?.035:.06),0,1).applyQuaternion(rootQ);
  if(error.lengthSq()>=1e-8)kdSolveTwoBone(hip,knee,foot,pos.add(error),pole,set);
  if(error.lengthSq()>=1e-8||footQ.angleTo(q)>1e-5)set(foot,footQ);
 }
}
// Clearance along the calibrated weapon shape, not the character root. A
// terrain step beneath the tip can be higher than beneath the owner's feet.
function kdRigGroundLift(r,terrain){
 if(typeof terrain!=='function')return 0;
 const p=new THREE.Vector3();let lift=0;
 for(const v of r.points){p.copy(v);r.holder.localToWorld(p);const h=terrain(p.x,p.z);if(Number.isFinite(h))lift=Math.max(lift,h+.025-p.y)}
 return Math.min(.12,lift);
}
function kdWeaponRigAfterPose(actor,dt,mounted=false){
 const sockets=actor.kdSockets;if(!sockets?.size)return;
 const name=actor.an?.cur?.getClip()?.name||'idle',layer=kdRigLayer(actor,'kdWeaponLayer'),root=actor.obj;
 if(name==='death'||name==='hit'){for(const r of sockets.values())r.shift.set(0,0,0);return;}
 // Ninja's authored clips solve both arms and the bowstring together.
 // Only a small dagger carry clearance is allowed; never re-solve the
 // bow, draw hand, attacks or skill poses.
 const ninCarry=!mounted&&!!actor.kdNin&&/^kd_nin_[db]_(idle|walk|run|guard|select)$/.test(name);
 if(!mounted&&actor.kdNin&&/^kd_(nin_|vr_nd|wsk_nin_)/.test(name)&&!ninCarry){for(const r of sockets.values())r.shift.set(0,0,0);return}
 const q=kdRigQuat(root),V=(x,y,z)=>new THREE.Vector3(x,y,z).applyQuaternion(q),caps=kdRigBody(actor)?.map(([a,b,r])=>[kdRigPoint(a),kdRigPoint(b),r])||[];
 const set=(b,v)=>{kdRigSave(layer,b);kdRigSetWorld(b,v)};
 for(const r of sockets.values()){
  if(!r.holder.parent||!r.upper||!r.elbow)continue;
  if(r.profile==='bow'&&actor.kdBow?.shot||ninCarry&&/^kd_nin_b_/.test(name)&&r.profile!=='bow'){r.shift.set(0,0,0);continue}
  const side=r.side==='Right'?-1:1,carry=mounted&&name==='ride'&&r.profile!=='bow';
  // On the measured single-cut clips bring the shoulder-side hand forward
  // near contact. Preserve the socket and original follow-through on either side.
  if(!mounted&&r.profile==='sword'&&r.holder.userData.bladeAxis&&/^kd_atk[123]$/.test(name)){
   const action=actor.an.cur,marker=action.getClip().userData?.kdContact;
   const distance=Math.abs(action.time-marker);
   if(distance<.145){
    const u=(1-THREE.MathUtils.smoothstep(distance,0,.145))*action.getEffectiveWeight();
    const wrist=kdRigPoint(r.hand),old=kdRigQuat(r.hand),upper=kdRigPoint(r.upper);
    const length=upper.distanceTo(kdRigPoint(r.elbow))+wrist.distanceTo(kdRigPoint(r.elbow));
    const high=name==='kd_atk3',low=name==='kd_atk1';
    const reach=V(low?-.15:-.36,low?-.73:high?.12:-.36,1).normalize().multiplyScalar(length*.82);
    const target=wrist.clone().lerp(upper.add(reach),u);
    const blade=r.holder.userData.bladeAxis.clone().applyQuaternion(r.rot).applyQuaternion(old).normalize();
    const aim=V(low?.15:high?.25:.19,low?.16:high?-.14:-.09,1).normalize();
    const delta=new THREE.Quaternion().setFromUnitVectors(blade,aim);
    kdSolveTwoBone(r.upper,r.elbow,r.hand,target,V(.78,low?.54:high?-.73:.38,.42),set);
    const desired=delta.multiply(old);
    const arm=kdRigPoint(r.hand).sub(kdRigPoint(r.elbow)).normalize();
    const long=new THREE.Vector3(0,1,0).applyQuaternion(desired);
    // Match the hand's longitudinal direction to the forearm while retaining
    // a limited wrist hinge. Roll the palm about the blade before bending.
    const lateral=arm.clone().addScaledVector(aim,-arm.dot(aim)).normalize();
    const roll=Math.atan2(aim.dot(long.clone().cross(lateral)),long.dot(lateral));
    desired.premultiply(new THREE.Quaternion().setFromAxisAngle(aim,roll));
    long.set(0,1,0).applyQuaternion(desired);
    const bend=new THREE.Quaternion().setFromUnitVectors(long,arm);
    desired.premultiply(new THREE.Quaternion().slerp(bend,Math.max(0,1-.43/Math.max(.001,long.angleTo(arm)))));
    set(r.hand,old.slerp(desired,u));
   }
  }
  if(!mounted&&r.profile==='sword'&&r.side==='Right'&&name.startsWith('kd_wsk_'))kdWskBlade(actor,r,name,set,q);
  const cut=mounted&&r.profile==='sword'&&r.side==='Right'&&kdMountedCutName(actor);if(cut)kdMountedCut(actor,r,cut,V,set);
  // The free hand stays low in front of the saddle instead of swinging with the cut.
  if((cut||carry)&&r.profile==='sword'&&r.side==='Right'){
   const hip=kdRigBone(root,'Hips'),arm=kdRigBone(root,'LeftArm'),fore=kdRigBone(root,'LeftForeArm'),hand=kdRigBone(root,'LeftHand');
   if(hip&&arm&&fore&&hand)kdSolveTwoBone(arm,fore,hand,kdRigPoint(hip).add(V(.14,.13,.36)),V(.62,-.56,-.42),set);
  }
  if(carry){
   const aim=kdRigPoint(r.upper).add(V(side*.19,-.37,.18)),old=kdRigQuat(r.hand);
   kdSolveTwoBone(r.upper,r.elbow,r.hand,aim,V(side*.6,-.35,-.8),set);
   const localAxis=r.holder.userData.bladeAxis||new THREE.Vector3(0,1,0),actual=localAxis.clone().applyQuaternion(r.rot).applyQuaternion(old);
   let direction=r.profile==='staff'?V(side*.15,.96,.20):r.profile==='sword'?V(side*.05,.52,.85):V(side*.68,-.61,.40);
   if(r.profile==='fan'){
    const along=kdRigPoint(r.hand).sub(kdRigPoint(r.elbow)).normalize(),inward=V(-side,0,0);
    const normal=inward.addScaledVector(along,-inward.dot(along)).normalize(),across=along.clone().cross(normal).normalize();
    const la=new THREE.Vector3(0,1,0),lx=new THREE.Vector3(-.73,0,.68).normalize(),ln=lx.clone().cross(la);
    const frame=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(lx,la,ln));
    set(r.hand,new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across,along,normal)).multiply(frame.invert()));
   }else set(r.hand,new THREE.Quaternion().setFromUnitVectors(actual.normalize(),direction.normalize()).multiply(old));
  }
  // Correct only actual body penetration, not normal arm swing or authored
  // skill timing. Bound the correction, and ease back to the original pose.
  r.holder.updateWorldMatrix(true,true);const push=kdRigPenetration(r,caps);
  const groundedCarry=!mounted&&!actor.kdPortrait&&/^(idle|walk|run|kd_guard_idle|kd_select_idle|kd_nin_[db]_(idle|walk|run|guard|select))$/.test(name);
  const lift=groundedCarry&&typeof gY==='function'?kdRigGroundLift(r,gY):0;
  if(r.profile==='bow'&&actor.kdNin)push.set(0,0,0);
  const gripCarry=ninCarry||r.profile==='fan'&&/^(idle|run|walk|kd_guard_idle|kd_select_idle)$/.test(name);
  const limit=ninCarry?.055:gripCarry?.09:/^(idle|run|walk|ride|kd_select)/.test(name)?.18:.11;
  if(push.lengthSq()>1e-8)push.add(V(side*.025,0,0));push.clampLength(0,limit);
  // Upward-only terrain correction, spatially tiny. The wrist and socket
  // retain the local grip; combat choreography and grounded staff taps are not changed.
  if(lift>0)push.y=Math.max(push.y,lift);
  r.shift.lerp(push,1-Math.exp(-Math.max(.001,dt)*28));
  if(lift>0)r.shift.y=Math.max(r.shift.y,lift*.8);
  if(r.shift.lengthSq()>1e-6){
   const wrist=kdRigQuat(r.hand);
   kdSolveTwoBone(r.upper,r.elbow,r.hand,kdRigPoint(r.hand).add(r.shift),V(side*.65,-.25,-.8),set);
   // Carry corrections move the forearm and palm as a unit. Resetting the
   // old world wrist here would undo the measured grip and bend the wrist.
   if(!gripCarry)set(r.hand,wrist);
   r.holder.updateWorldMatrix(true,true);
  }
 }
}
// Disposal of class-specific resources is separate from the socket registry.
function kdReleasePlayerWeapons(actor){
 if(!actor)return;kdWeaponRigRestore(actor);kdBowDetach(actor);kdMageDetach(actor);kdFanDetach(actor);kdDualDaggerDetach(actor);if(actor.kdIronGrip)kdSetWarriorGrip(actor.obj,false);kdRigClear(actor)
}

// Dual daggers use independent hand sockets and the original model, not a
// second mesh loosely attached to the root. The retired class stays retired.
function kdDualDaggerMount(actor,model,it){
 const arms=['Right','Left'].map(s=>kdBowArm(actor.obj,s));if(arms.some(a=>!a))return null;
 const state={arms,holders:[],saved:new Map(),savedP:new Map()};actor.kdDualDagger=state;
 for(let i=0;i<2;i++){
  const a=arms[i],side=i?'Left':'Right',h=new THREE.Group(),inner=model.clone(true);inner.userData={...model.userData};h.name='kd_dagger_'+side;h.add(inner);
  // Match actual palm and orient the handle across the closed fingers.
  h.position.copy(a.grip);h.scale.setScalar(1/Math.max(.00001,a.hand.getWorldScale(new THREE.Vector3()).x));
  h.quaternion.setFromUnitVectors(inner.userData.axis.clone().normalize(),a.across.clone().multiplyScalar(i?-1:1));
  h.userData={bladeAxis:inner.userData.axis.clone(),bladeStart:inner.userData.bladeStart,bladeEnd:inner.userData.bladeEnd,kdWeaponScale:1};
  inner.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.userData.kdDaggerOwned=true;const p=it.plus||0;if(p>=4&&o.material.emissive){o.material.emissive.setHex(p>=9?0xff7a2a:p>=7?0xffc840:0x6ab8ff);o.material.emissiveIntensity=p>=9?.62:p>=7?.35:.15}}});
  kdBindWeaponSocket(actor,h,side,'dagger');state.holders.push(h);
 }return state.holders[0];
}
function kdDualDaggerRestore(actor){const r=actor?.kdDualDagger;if(!r)return;for(const [b,q] of r.saved)b.quaternion.copy(q);r.saved.clear()}
function kdDualDaggerDetach(actor){const r=actor?.kdDualDagger;if(!r)return;kdWeaponRigRestore(actor);kdDualDaggerRestore(actor);for(const h of r.holders){kdUnbindWeaponSocket(actor,h);h.traverse(o=>{if(o.userData.kdDaggerOwned)o.material.dispose()})}actor.kdDualDagger=null}
function kdDualDaggerClips(g){
 for(let i=1;i<=3;i++){const old=g.animations.find(a=>a.name==='atk'+i);if(!old)continue;const a=old.clone();a.name='kd_dagger_atk'+i;a.userData={kdDagger:true,kdContact:a.duration*[.37,.43,.50][i-1]};g.animations.push(a)}
}
function kdDualDaggerPose(actor){
 const r=actor?.kdDualDagger;if(!r)return;
 const name=actor.an?.cur?.getClip()?.name||'idle';if(name==='death')return;
 const rootQ=kdRigQuat(actor.obj),V=(x,y,z)=>new THREE.Vector3(x,y,z).applyQuaternion(rootQ),a=actor.an?.cur,t=THREE.MathUtils.clamp((a?.time||0)/(a?.getClip()?.duration||1),0,1),strike=name.startsWith('kd_dagger_atk'),step=Number(name.slice(-1))||1;
 for(let i=0;i<2;i++){
  const arm=r.arms[i],h=r.holders[i],side=i?1:-1,base=kdRigQuat(arm.hand);
  const swing=strike?Math.sin(Math.PI*t)**1.5:0,lead=strike&&(step===3||step===i+1);
  if(lead){const sweep=Math.cos(Math.PI*t)*side,goal=kdRigPoint(arm.upper).add(V(side*.20+sweep*.14,-.42+swing*.28,.09+swing*.40));kdBowIK(r,arm,kdRigPoint(arm.hand).lerp(goal,.65*swing),V(side*.6,-.3,-.8))}
  const shaft=h.userData.bladeAxis.clone().applyQuaternion(h.quaternion).applyQuaternion(base),dir=V(side*(.38+(lead?.30:0)*swing),-.91+(lead?.94:0)*swing,.13+(lead?.68:0)*swing).normalize();
  kdBowWorldQuat(r,arm.hand,new THREE.Quaternion().setFromUnitVectors(shaft.normalize(),dir).multiply(base));kdBowFingers(r,arm,.91);
 }
}
