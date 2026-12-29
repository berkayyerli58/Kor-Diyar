/* Kor Diyar mage: measured mage skeleton, reversible staff grip, balanced
   locomotion. Build locomotion clips once; staff offsets follow the palm. */
function kdMageMath(root){
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),q=b=>b.getWorldQuaternion(new THREE.Quaternion()),p=b=>b.getWorldPosition(V()),bone=n=>kdRigBone(root,n),rot=(x=0,y=0,z=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));
 function set(b,w){b.quaternion.copy(q(b.parent).invert().multiply(w)).normalize();b.updateWorldMatrix(false,true)}
 function pos(b,w){b.position.copy(b.parent.worldToLocal(w.clone()));b.updateWorldMatrix(false,true)}
 function turn(b,from,to){if(from.lengthSq()>1e-8&&to.lengthSq()>1e-8)set(b,new THREE.Quaternion().setFromUnitVectors(from.normalize(),to.normalize()).multiply(q(b)))}
 function ik(a,b,c,target,pole){return kdSolveTwoBone(a,b,c,target,pole,set)}
 return {V,q,p,bone,rot,set,pos,ik};
}
function kdMageLocomotion(g,height=1.78){
 const root=SkeletonUtils.clone(g.scene);root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(root,true),scale=height/(bb.max.y-bb.min.y);root.scale.multiplyScalar(scale);root.position.y=-bb.min.y*scale;root.updateMatrixWorld(true);
 const {V,q,p,bone,rot,set,pos,ik}=kdMageMath(root),hip=bone('Hips'),spine=bone('Spine'),chest=bone('Spine2'),head=bone('Head'),neck=bone('Neck');
 const legs=['Left','Right'].map((s,i)=>({s,sign:i===0?1:-1,a:bone(s+'UpLeg'),b:bone(s+'Leg'),c:bone(s+'Foot'),toe:bone(s+'ToeBase'),arm:bone(s+'Arm'),elbow:bone(s+'ForeArm'),hand:bone(s+'Hand')}));
 if(!hip||!spine||!chest||!head||!neck||legs.some(l=>!l.a||!l.b||!l.c||!l.toe||!l.arm||!l.elbow||!l.hand))return false;
 const bones=[];root.traverse(b=>{if(b.isBone)bones.push(b)});const rest=bones.map(b=>({b,p:b.position.clone(),q:b.quaternion.clone()})),baseHip=p(hip),headQ=q(head),neckQ=q(neck);
 for(const l of legs){l.footQ=q(l.c);l.footP=p(l.c);l.l1=p(l.a).distanceTo(p(l.b));l.l2=p(l.b).distanceTo(p(l.c));l.wristQ=q(l.hand);l.foreQ=q(l.elbow);}
 function pose(mode,t){
  for(const r of rest){r.b.position.copy(r.p);r.b.quaternion.copy(r.q)}root.updateMatrixWorld(true);
  const select=mode==='select',run=mode==='run',moving=run||mode==='walk',phase=t%1,k=phase*2*Math.PI,breathe=Math.sin(k),bob=moving?Math.cos(k*2):breathe,lean=run?.10:moving?.045:0,twist=moving?Math.sin(k)*.045:select?-.045:0;
  pos(hip,V(select?-.012:0,baseHip.y-(moving?(run?.075:.045):.035)+bob*(moving?.012:.004),baseHip.z));
  set(hip,rot(0,twist,select?-.018:0));set(spine,rot(lean*.5,-twist*.4,0));set(chest,rot(lean,-twist*.8,select?.018:0));set(neck,rot(-lean*.35).multiply(neckQ));set(head,rot(-.055+lean*.1,select?.055:0).multiply(headQ));
  const feet=legs.map(l=>{
   if(!moving)return {pt:V(l.sign*.155,l.footP.y,l.footP.z+(select?l.sign*.075:l.sign*.035)),angle:0};
   const f=(phase+(l.sign===1?0:.5))%1,stance=run?.48:.62,reach=run?.36:.29,raise=run?.22:.10;let z,y,angle=0;
   if(f<stance){z=reach*(1-2*f/stance);y=0}else{const u=(f-stance)/(1-stance);z=-reach+2*reach*u*u*(3-2*u);y=raise*Math.sin(Math.PI*u)**2;angle=Math.sin(2*Math.PI*u)*.17}
   return {pt:V(l.sign*.145,l.footP.y+y,l.footP.z+z),angle};
  });
  let lower=0;for(let i=0;i<2;i++){const a=p(legs[i].a),f=feet[i].pt,L=legs[i].l1+legs[i].l2-.007;lower=Math.max(lower,a.y-f.y-Math.sqrt(Math.max(.05,L*L-(a.x-f.x)**2-(a.z-f.z)**2)))}if(lower>0)pos(hip,p(hip).add(V(0,-lower,0)));
  for(let i=0;i<2;i++){const l=legs[i],f=feet[i];ik(l.a,l.b,l.c,f.pt,V(l.sign*.06,0,1));set(l.c,rot(f.angle,l.sign*(select?.055:0)).multiply(l.footQ));
   const swing=moving?Math.cos(k+(l.sign===1?Math.PI:0))*(run?.19:.13):.01*breathe;
   const shoulder=p(l.arm),w=shoulder.clone().add(V(l.sign*(select?.12:l.sign<0?.165:.105),select?-.425:run?-.34:-.44,(select?.11:.09)+swing));
   ik(l.arm,l.elbow,l.hand,w,V(l.sign*.65,-.15,-1));
   // Let the wrist follow the forearm's natural bind-space orientation.
   set(l.hand,q(l.elbow).multiply(l.foreQ.clone().invert()).multiply(l.wristQ));
  }
 }
 for(const mode of ['idle','walk','run','select']){
  const dur=mode==='select'?4.2:mode==='idle'?3.4:mode==='walk'?1.03:.66,n=Math.ceil(dur*30),times=Array.from({length:n+1},(_,i)=>dur*i/n),values=bones.map(()=>[]),hips=[];
  for(let i=0;i<=n;i++){pose(mode,i/n);hips.push(...hip.position.toArray());for(let j=0;j<bones.length;j++){const a=bones[j].quaternion.toArray(),v=values[j],k=v.length;if(k&&a.reduce((s,x,i)=>s+x*v[k-4+i],0)<0)for(let i=0;i<4;i++)a[i]*=-1;v.push(...a)}}
  const tracks=bones.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,values[i]));tracks.push(new THREE.VectorKeyframeTrack(hip.name+'.position',times,hips));const clip=new THREE.AnimationClip(mode==='select'?'kd_select_idle':mode,dur,tracks);clip.userData={kdMageBalanced:true};const at=g.animations.findIndex(a=>a.name===clip.name);if(at<0)g.animations.push(clip);else g.animations[at]=clip;
 }
 return true;
}
function kdMageMount(actor,model,it,kind='mag'){
 const root=actor.obj,{bone,V,q}=kdMageMath(root),hand=bone('RightHand'),upper=bone('RightArm'),elbow=bone('RightForeArm'),middle=bone('RightHandMiddle1'),thumb=bone('RightHandThumb1');
 if(!hand||!upper||!elbow)return null;
 const spirit=kind==='spi'&&!middle&&!thumb;if(!spirit&&(!middle||!thumb))return null;
 const along=spirit?V(0,1,0):middle.position.clone().normalize(),across=spirit?V(-.73,0,.68):thumb.position.clone().sub(middle.position);across.addScaledVector(along,-across.dot(along)).normalize();
 const normal=across.clone().cross(along).normalize();
 const frame=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across,along,normal));
 // The original spirit has a fingerless rig; its hand is in centimetres.
 const grip=spirit?V(0,8.9,-.65).addScaledVector(along,1.4).addScaledVector(normal,2.8):middle.position.clone().multiplyScalar(.95).addScaledVector(normal,.032);
 if(spirit){kdPrepareSpiritGrip(root,hand,across,along,normal);kdSpiritGrip(root,true)}
 const h=new THREE.Group(),inner=model.clone(true);inner.userData={...model.userData};h.add(inner);h.name='kd_staff_equipped';h.position.copy(grip);h.scale.setScalar(1/Math.max(.00001,hand.getWorldScale(V()).x));h.quaternion.setFromUnitVectors(inner.userData.axis,across);h.userData={bladeAxis:inner.userData.axis.clone(),bladeStart:inner.userData.bladeStart,bladeEnd:inner.userData.bladeEnd,kdWeaponScale:1};
 inner.traverse(o=>{if(o.isMesh&&o.material.emissive){o.material=o.material.clone();const plus=it.plus||0;if(plus>=4){o.material.emissive.setHex(plus>=9?0xff7a2a:plus>=7?0xffc840:0x6ab8ff);o.material.emissiveIntensity=plus>=9?.85:plus>=7?.5:.25}}});
 h.userData.kdShaftLower=Math.max(.05,(inner.userData.len||1.75)-(inner.userData.bladeEnd||1.015));kdBindWeaponSocket(actor,h,'Right','staff');actor.kdMageStaff={hand,upper,elbow,middle,thumb,along,across,normal,frame,grip,holder:h,inner,kind,saved:new Map(),fingersSaved:new Map()};return h;
}
function kdMageRestore(actor){const r=actor?.kdMageStaff;if(!r)return;for(const [b,q] of r.saved)b.quaternion.copy(q);r.saved.clear();for(const [b,q] of r.fingersSaved)b.quaternion.copy(q);r.fingersSaved.clear()}
function kdMageDetach(actor){const r=actor?.kdMageStaff;if(!r)return;kdWeaponRigRestore(actor);kdMageRestore(actor);if(r.kind==='spi')kdSpiritGrip(actor.obj,false);kdUnbindWeaponSocket(actor,r.holder);r.inner.traverse(o=>{if(o.isMesh&&o.material?.emissive)o.material.dispose()});actor.kdMageStaff=null}
// This Meshy rig uses one joint chain for the four fingers and one for the
// thumb. Close the two chains around the actual shaft, never around the wrist.
function kdMageCloseGrip(root,r){
 if(r.kind!=='mag'||!r.middle||!r.thumb)return;
 const {V,p,q,set,bone}=kdMageMath(root),handQ=q(r.hand);
 const aim=(b,d)=>{
  if(!b)return;
  if(!r.fingersSaved.has(b))r.fingersSaved.set(b,b.quaternion.clone());
  const from=V(0,1,0).applyQuaternion(q(b)),to=d.normalize().applyQuaternion(handQ);
  set(b,new THREE.Quaternion().setFromUnitVectors(from,to).multiply(q(b)));
 };
 const bend=(a)=>r.along.clone().multiplyScalar(Math.cos(a)).addScaledVector(r.normal,Math.sin(a));
 const mid=[r.middle,bone('RightHandMiddle2'),bone('RightHandMiddle3')];
 mid.forEach((b,i)=>aim(b,bend([.45,1.98,3.20][i])));
 const thumb=[r.thumb,bone('RightHandThumb2'),bone('RightHandThumb3')];
 // Thumb approaches from its own side and caps the closed fingers.
 const thumbDir=(a,n,t)=>r.across.clone().multiplyScalar(a).addScaledVector(r.normal,n).addScaledVector(r.along,t);
 [thumbDir(.18,.77,.52),thumbDir(-.65,.32,.68),thumbDir(-.86,-.20,.33)].forEach((d,i)=>aim(thumb[i],d));
}
function kdMageStaffPose(actor,dt=0){
 const r=actor?.kdMageStaff;if(!r)return;const root=actor.obj,a=actor.an.cur,name=a?.getClip()?.name||'idle';
 kdMageCloseGrip(root,r);
 if(['death','hit','ride'].includes(name))return;
 const {V,p,q,set,ik,bone}=kdMageMath(root),facing=q(root),axis=(x,y,z)=>V(x,y,z).applyQuaternion(facing),moving=name==='run'||name==='walk',cast=/^(atk|cast|power|draw|jumpatk|block|kick|kd_magic_)/.test(name),phase=(a?.time||0)/(a?.getClip()?.duration||1);
 const t=cast?Math.sin(Math.PI*THREE.MathUtils.clamp(phase,0,1))**.75:0,wave=Math.sin(phase*2*Math.PI)*.012;
 // Do NOT solve the arm toward a fixed world-space carry target during gait.
 // The gait already animates the shoulder, elbow and wrist through a natural
 // pendulum. Only adjust the real palm's grip orientation; the shaft travels
 // with the arm, including the backwards half of each swing.
 if(moving||a?.getClip()?.userData?.kdSon||name==='idle'||name==='kd_select_idle'||name==='kd_guard_idle'){
  if(a?.getClip()?.userData?.kdGaitVersion===2){
   r.holder.updateWorldMatrix(true,true);
   const lower=Math.max(.05,(r.inner.userData.len||1.75)-(r.inner.userData.bladeEnd||1.015));
   const end=r.holder.localToWorld(r.inner.userData.axis.clone().normalize().multiplyScalar(-lower));
   const floor=!actor.kdPortrait&&typeof gY==='function'?gY(end.x,end.z):p(root).y;
   if(end.y>=floor+.05){r.carryAxis=null;return} // terrain fallback only
  }
  r.saved.set(r.hand,r.hand.quaternion.clone());
  const running=name==='run',k=phase*2*Math.PI,swing=moving?Math.cos(k-.24):0;
  const localShaft=V(-.065+.015*Math.sin(k),moving?.94:1,moving?(running?.36:.25)+(running?.60:.54)*swing:.17+.012*Math.sin(k)).normalize();
  if(!r.carryAxis||!(dt>0))r.carryAxis=localShaft.clone();else r.carryAxis.lerp(localShaft,1-Math.exp(-Math.min(dt,.1)*17)).normalize();
  let shaft=r.carryAxis.clone().applyQuaternion(facing);
  const w=q(r.hand),actual=r.across.clone().applyQuaternion(w);
  const align=dir=>set(r.hand,new THREE.Quaternion().setFromUnitVectors(actual,dir).multiply(w));
  align(shaft);r.holder.updateWorldMatrix(true,true);
  // The long staff is allowed to swing, but the lower end never scrapes the
  // floor. Tilt it a little farther along the swing rather than pinning the arm.
  const lower=Math.max(.05,(r.inner.userData.len||1.75)-(r.inner.userData.bladeEnd||1.015));
  const end=r.holder.localToWorld(r.inner.userData.axis.clone().normalize().multiplyScalar(-lower));
  const floor=!actor.kdPortrait&&typeof gY==='function'?gY(end.x,end.z):p(root).y;
  const gap=end.y-floor;
  if(Number.isFinite(gap)&&gap<.07){
   const grip=p(r.holder),maxUp=THREE.MathUtils.clamp((grip.y-floor-.075)/lower,.35,.98),local=shaft.clone().applyQuaternion(facing.clone().invert());
   if(local.y>maxUp){const flat=V(local.x,0,local.z);if(flat.lengthSq()<.01)flat.set(-.05,0,.3);flat.normalize().multiplyScalar(Math.sqrt(1-maxUp*maxUp));shaft=axis(flat.x,maxUp,flat.z).normalize();align(shaft);r.holder.updateWorldMatrix(true,true)}
  }
  return;
 }
 r.carryAxis=null;
 if(a?.getClip()?.userData?.kdAsa){// kol, bilek ve asa yönü klibin içindedir; yalnız asanın dibi toprağa girmez
  r.holder.updateWorldMatrix(true,true);const lower=Math.max(.05,(r.inner.userData.len||1.75)-(r.inner.userData.bladeEnd||1.015)),g=p(r.holder),w=q(r.hand),d=r.across.clone().applyQuaternion(w),e=g.clone().addScaledVector(d,-lower),yer=!actor.kdPortrait&&typeof gY==='function'?gY(e.x,e.z):p(root).y;
  if(e.y<yer+.03){const up=THREE.MathUtils.clamp((g.y-yer-.04)/lower,-1,1),f=V(d.x,0,d.z);if(f.lengthSq()<.01)f.copy(axis(-.5,0,.5));f.normalize().multiplyScalar(Math.sqrt(1-up*up));r.saved.set(r.hand,r.hand.quaternion.clone());set(r.hand,new THREE.Quaternion().setFromUnitVectors(d,V(f.x,up,f.z).normalize()).multiply(w));r.holder.updateWorldMatrix(true,true)}
  return;
 }
 const mode=name.startsWith('kd_magic_')?name.slice(9):'',motion=kdMagicMotion(mode,(a?.time||0));
 if(motion){
  r.saved.set(r.hand,r.hand.quaternion.clone());
  const m=KD_MAGIC_MOVES[mode],w=q(r.hand),actual=r.across.clone().applyQuaternion(w),shaft=Number.isInteger(a.getClip().userData.kdVurus)?actual.clone():axis(motion[6],motion[7],motion[8]).normalize();// yeni kombonun asa yönü klibin içindedir
  const align=dir=>set(r.hand,new THREE.Quaternion().setFromUnitVectors(actual,dir).multiply(w));
  align(shaft);r.holder.updateWorldMatrix(true,true);
  const lower=Math.max(.05,(r.inner.userData.len||1.75)-(r.inner.userData.bladeEnd||1.015)),grip=p(r.holder),end=grip.clone().addScaledVector(shaft,-lower),floor=!actor.kdPortrait&&typeof gY==='function'?gY(end.x,end.z):p(root).y;
  const contact=m.plant?Math.max(0,1-Math.abs((a?.time||0)-m.hit)/.15):0,strike=contact>0;
  // On a planting stroke the butt actually meets the ground. Correct only
  // the last few centimetres; the authored lifting and downward swing remain.
  if(strike&&Number.isFinite(floor)&&Math.abs(end.y-floor)<.32){
   for(const b of [r.upper,r.elbow])r.saved.set(b,b.quaternion.clone());
   ik(r.upper,r.elbow,r.hand,p(r.hand).add(V(0,THREE.MathUtils.clamp(floor+.025-end.y,-.22,.22)*contact*contact*(3-2*contact),0)),axis(-.6,-.4,-.65));
   align(shaft);r.holder.updateWorldMatrix(true,true);
  }
  const g=p(r.holder),tip=g.clone().addScaledVector(shaft,-lower),ground=!actor.kdPortrait&&typeof gY==='function'?gY(tip.x,tip.z):p(root).y;
  if(Number.isFinite(ground)&&tip.y<ground+.015){
   const dir=shaft.clone(),flat=V(dir.x,0,dir.z),maxUp=THREE.MathUtils.clamp((g.y-ground-.025)/lower,.18,.999);
   if(flat.lengthSq()<.001)flat.copy(axis(-.15,0,.3));flat.normalize().multiplyScalar(Math.sqrt(1-maxUp*maxUp));flat.y=maxUp;align(flat);r.holder.updateWorldMatrix(true,true);
  }
  return;
 }
 for(const b of [r.upper,r.elbow,r.hand])r.saved.set(b,b.quaternion.clone());
 const area=name==='kd_magic_area'||name==='kd_magic_guard',channel=name==='kd_magic_channel';
 const shoulder=p(r.upper),goal=shoulder.clone().add(axis(-.20-(area?.08:.045)*t,-.43+(area?.43:channel?.29:.22)*t+wave,.20+(area?.14:.29)*t));
 ik(r.upper,r.elbow,r.hand,goal,axis(-.55,-.5,-.8));
 const sweep=Math.sin(phase*2*Math.PI)*t;
 const shaft=axis(-.13-(area?.27:.08)*t+(area?.18:0)*sweep,1-(area?.12:channel?.38:.45)*t,(.12)+(area?.32:channel?.95:1.08)*t).normalize();
 // Direct the fingers forward, with the shaft across the palm. As the body
 // turns, the grip and staff rotate together on the real hand bone.
 const reach=axis(-.12,-.13,.98);reach.addScaledVector(shaft,-reach.dot(shaft)).normalize();
 const face=shaft.clone().cross(reach).normalize(),dest=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(shaft,reach,face)).multiply(r.frame.clone().invert());
 set(r.hand,dest);r.holder.updateWorldMatrix(true,true);
}

/* Locomotion v2. Original heel-to-toe / running footfall choreography.
   Targets describe contact-relative foot motion in metres; each body is solved
   against its own proportions, rather than copying another character's pose. */
function kdNaturalGait(g,cls,height){
 const root=SkeletonUtils.clone(g.scene);root.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(root,true),scale=height/(box.max.y-box.min.y);
 if(!Number.isFinite(scale)||scale<=0)return false;
 root.scale.multiplyScalar(scale);root.position.y=-box.min.y*scale;root.updateMatrixWorld(true);
 const {V,p,q,rot,bone,pos,set,ik}=kdMageMath(root),H=bone('Hips'),S=bone('Spine'),M=bone('Spine1'),C=bone('Spine2'),N=bone('Neck'),F=bone('Head');
 const legs=['Left','Right'].map((s,i)=>({sign:i===0?1:-1,a:bone(s+'UpLeg'),b:bone(s+'Leg'),c:bone(s+'Foot'),toe:bone(s+'ToeBase'),clavicle:bone(s+'Shoulder'),arm:bone(s+'Arm'),elbow:bone(s+'ForeArm'),hand:bone(s+'Hand')}));
 if(!H||!S||!M||!C||!N||!F||legs.some(l=>!l.a||!l.b||!l.c||!l.toe||!l.arm||!l.elbow||!l.hand))return false;
 const bones=[];root.traverse(b=>{if(b.isBone)bones.push(b)});const rest=bones.map(b=>({b,p:b.position.clone(),q:b.quaternion.clone()})),base=p(H),baseQ=new Map([H,S,M,C,N,F].map(b=>[b,q(b)])),unit=height/1.78;
 const ninja=cls==='nin',heavy=cls==='war',spirit=cls==='spi',mage=cls==='mag',clamp=THREE.MathUtils.clamp,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 for(const l of legs){l.ankle=p(l.c);l.toeVector=p(l.toe).sub(l.ankle);l.footQ=q(l.c);l.foreQ=q(l.elbow);l.handQ=q(l.hand);l.len=p(l.a).distanceTo(p(l.b))+p(l.b).distanceTo(p(l.c));l.upperLen=p(l.arm).distanceTo(p(l.elbow));l.foreLen=p(l.elbow).distanceTo(p(l.hand))}
 // The fan handle's physical axis crosses the fingers. Rotate around the
 // actual forearm, distributing pronation along the forearm rather than
 // breaking the wrist. This leaves the fan plane outside the right thigh.
 // Measure the shoe sole in the actual skinned mesh, not just from a
 // toe bone. This accounts for heels, pointed boots and different anatomy.
 for(const l of legs){const bins=new Map(),pt=V();
  root.traverse(o=>{if(!o.isSkinnedMesh)return;const verts=o.geometry.attributes.position;
   for(let i=0;i<verts.count;i++){o.getVertexPosition(i,pt);o.localToWorld(pt);
    if(Math.abs(pt.x-l.ankle.x)>.115*unit||pt.y>l.ankle.y+.015*unit||Math.abs(pt.z-l.ankle.z)>.30*unit)continue;
    const v=pt.clone().sub(l.ankle),key=Math.round(v.z/(.008*unit));if(!bins.has(key)||v.y<bins.get(key).y)bins.set(key,v);
   }
  });
  l.sole=[...bins.values()];if(!l.sole.length)l.sole=[V(0,-l.ankle.y,-.075*unit),l.toeVector.clone().setY(-l.ankle.y)];
  l.heel=l.sole.reduce((a,b)=>a.z<b.z?a:b);l.tip=l.sole.reduce((a,b)=>a.z>b.z?a:b);
 }
 const palmAcross=V(-.73,0,.68).normalize(),palmAlong=V(0,1,0),palmNormal=palmAcross.clone().cross(palmAlong);
 const palmLocal=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(palmAcross,palmAlong,palmNormal));
 const middle=bone('RightHandMiddle1'),thumb=bone('RightHandThumb1');
 const staffAlong=middle?.position.clone().normalize(),staffAcross=thumb&&middle?thumb.position.clone().sub(middle.position):null;
 if(staffAcross&&staffAlong)staffAcross.addScaledVector(staffAlong,-staffAcross.dot(staffAlong)).normalize();
 const staffLocal=staffAcross&&staffAlong?new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(staffAcross,staffAlong,staffAcross.clone().cross(staffAlong))):null;
 function carryWrist(l,fan){
  const down=p(l.hand).sub(p(l.elbow)).normalize(),local=fan?palmLocal:staffLocal,localAcross=fan?palmAcross:staffAcross;if(!local||!localAcross)return;
  let across,normal;
  if(fan){
   // Palm normal (the grasp side of the hand) points inward toward the
   // player's own thigh. Match the forearm without bending the wrist.
   const inward=p(H).sub(p(l.hand));inward.y=0;inward.normalize();
   normal=inward.addScaledVector(down,-inward.dot(down)).normalize();across=down.clone().cross(normal).normalize();
  }else{
   const wanted=V(-.13,1,.09);across=wanted.clone().addScaledVector(down,-wanted.dot(down)).normalize();normal=across.clone().cross(down).normalize();
  }
  const dest=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across,down,normal)).multiply(local.clone().invert());
  const current=q(l.hand),from=localAcross.clone().applyQuaternion(current);from.addScaledVector(down,-from.dot(down)).normalize();
  const angle=Math.atan2(down.dot(from.clone().cross(across)),clamp(from.dot(across),-1,1));
  set(l.elbow,new THREE.Quaternion().setFromAxisAngle(down,angle*.72).multiply(q(l.elbow)));set(l.hand,dest);
 }
 const profiles={
  idle:{dur:heavy?8.6:mage?9.4:8.2},select:{dur:heavy?8.0:mage?8.8:7.8},
  // Adım boyu bacak boyuyla orantılıdır: yürüyüşte boyun yaklaşık .7'si, koşuda kısa basış ve
  // gerçek havalanma. Kısa adım aynı hızda bacakları telaşlı gösteriyordu.
  walk:{dur:heavy?1.00:mage?.98:spirit?.92:.90,stance:heavy?.64:mage?.635:spirit?.63:.62,front:(heavy?.335:mage?.345:spirit?.320:.325)*unit,back:(heavy?.445:mage?.425:spirit?.410:.375)*unit,lift:(heavy?.077:ninja?.066:spirit?.075:.085)*unit},
  run:{dur:heavy?.67:mage?.65:spirit?.62:.60,stance:heavy?.265:ninja?.26:.265,front:(heavy?.350:spirit?.340:ninja?.320:.345)*unit,back:(heavy?.450:spirit?.440:ninja?.455:.490)*unit,lift:(heavy?.205:ninja?.180:spirit?.200:.235)*unit}
 };
 // Üst gövde payı: don göğüs dönüşü, yat omzun basan tarafa inişi, pul adım başına öne-arkaya
 // esneme, omz köprücük kemiğinin kola katılması. Her sınıfın yürüyüş karakteri buradan gelir.
 const GOVDE=heavy?{walk:{don:.205,yat:.056,pul:.074,omz:.085},run:{don:.230,yat:.050,pul:.082,omz:.105}}
  :mage?{walk:{don:.140,yat:.034,pul:.044,omz:.055},run:{don:.185,yat:.036,pul:.060,omz:.080}}
  :spirit?{walk:{don:.145,yat:.035,pul:.042,omz:.048},run:{don:.185,yat:.038,pul:.054,omz:.056}}
  :{walk:{don:.175,yat:.050,pul:.054,omz:.050},run:{don:.215,yat:.044,pul:.066,omz:.060}};
 // Distinct armed / empty-hand animations, same measured lower-body stride.
 const variants=['idle','select','walk','run','guard','showcase'].map(mode=>({mode,empty:false}));
 if(heavy||spirit||mage)variants.push(...['idle','select','walk','run','showcase'].map(mode=>({mode,empty:true})));
 for(const {mode,empty} of variants){
  const guard=mode==='guard',show=mode==='showcase',profile=show?{dur:2.8}:guard?profiles.idle:profiles[mode],running=mode==='run',moving=running||mode==='walk',select=mode==='select'||show,dur=profile.dur,Nframes=(spirit||ninja)&&moving?120:Math.ceil(dur*(moving?60:15)),times=Array.from({length:Nframes+1},(_,i)=>dur*i/Nframes),data=bones.map(()=>[]),hips=[];
  const stepLen=moving?(profile.front+profile.back)/profile.stance:0;
  function layout(i,hipY){
   for(const r of rest){r.b.position.copy(r.p);r.b.quaternion.copy(r.q)}root.updateMatrixWorld(true);
   const phase=(i/Nframes)%1,k=phase*Math.PI*2,forward=Math.cos(k),gesture=!show?0:heavy?smooth(phase/.33)*(1-smooth((phase-.37)/.18))-.14*smooth((phase-.43)/.15)*(1-smooth((phase-.62)/.36))
    :mage?smooth(phase/.46)*(1-smooth((phase-.59)/.33))
    :spirit?smooth(phase/.38)*(1-smooth((phase-.49)/.49))
    :smooth(phase/.28)*(1-smooth((phase-.62)/.38));
   // Two breaths per idle loop. Inhale is shorter than exhale. The slower
   // balance cycle supports the feet independently of the rib cage.
   const cycle=2*k+.16*Math.sin(k),breath=moving?0:-Math.cos(cycle+.24*(1-Math.cos(cycle)))*(.91+.09*Math.sin(k))*1.75; // nefes uzaktan da seçilir
   const G=moving?GOVDE[mode]:null,s0=Math.sin(k-.65),settle=s0*(1.5-.5*s0*s0),weight=Math.sin(k-(running?-.32:.34));
   const yaw=moving?-(running?.150:.140)*Math.cos(k-.08)*(heavy?.91:1):
    (guard?(heavy?-.25:mage?-.19:-.22):select?(heavy?-.148:mage?-.11:-.137):-.065)+.030*settle;
   const roll=moving?(running?.024:.038)*weight:(select?-.022:-.012)+.019*settle;
   const lean=moving?(running?(heavy?.285:mage?.265:spirit?.19:.27):heavy?.075:.062):(guard?(heavy?.092:.056):heavy?.017:.007);
   // Ayak basınca gövde öne esner, iterken toparlanır; bel önce, göğüs biraz sonra gelir.
   const pul=g=>moving?G.pul*Math.cos(2*k-g):0;
   const side=moving?(running?.018:.029)*unit*weight:unit*((select?(heavy?.022:.028):.013)+.019*settle);
   pos(H,V(base.x+side,hipY,base.z+(moving?(running?.008:.004)*Math.sin(2*k):.006+.003*Math.sin(k+.38))));
   set(H,rot(lean*.28,yaw,roll).multiply(baseQ.get(H)));
   set(S,rot(lean*.50+pul(.75)*.45-.005*breath,yaw*(moving?.36:.30),roll*.30).multiply(baseQ.get(S)));
   set(M,rot(lean*.77+pul(.95)*.80-.013*breath,moving?G.don*.46*Math.cos(k-.26):-yaw*.43,moving?-G.yat*.45*Math.sin(k-.40):-roll*.30).multiply(baseQ.get(M)));
   const turn=moving?G.don*Math.cos(k-.38):-yaw*.81+.009*breath;
   set(C,rot(lean+pul(1.15)-.022*breath,turn,moving?-G.yat*Math.sin(k-.48):-roll*.68).multiply(baseQ.get(C)));
   const glance=moving?.012*Math.sin(k-.3):(select?.042:.022)*Math.sin(k+.55)+.01*Math.sin(2*k-.45);
   set(N,rot(lean*.24+pul(1.15)*.25-.008*breath,turn*(moving?.22:.32)+glance*.52,-roll*.26).multiply(baseQ.get(N)));
   set(F,rot((heavy?-.012:-.02)+(moving?(running?.009:.004)*Math.sin(2*k):.009*Math.sin(cycle-.7)),(select?.026:0)+glance,-roll*.13).multiply(baseQ.get(F)));
   for(const l of legs)if(l.clavicle){
    const lift=moving?.030*Math.sin(2*k-.58):.030*breath+.005*l.sign*settle;
    const reach=moving?G.omz*Math.cos(k-.50):.009*breath;
    set(l.clavicle,rot(0,reach,l.sign*lift).multiply(q(l.clavicle)));
   }
   const feet=legs.map(l=>{
    const f=(phase+(l.sign===1?0:.5))%1;let z=0,y=0,angle=0;
    if(moving){
     const {stance,front,back,lift}=profile,land=spirit?-.07:running?-.075:-.17,push=running?(heavy?.52:spirit?.50:.56):spirit?.47:heavy?.55:.50,kalk=running?.46:.50;
     if(f<stance){const u=f/stance;z=front-(front+back)*u;angle=land*(1-smooth(u/.22))+push*smooth((u-kalk)/(1-kalk))}
     else{
      const u=(f-stance)/(1-stance),e=smooth(u);
      // Continue a little backwards at toe-off, sweep ahead, then brake
      // before heel strike. The contact section itself is linear in time.
      z=-back+(front+back)*e-(ninja?.52:spirit?.74:1)*stepLen*(1-stance)*u*(1-u)*(1-2*u);
      y=lift*Math.pow(Math.sin(Math.PI*u),spirit?2:running?1.25:1.65)*(ninja?1.44-.88*u:1.21-.42*u);
      angle=push*(1-e)+land*e+(running?(heavy?.13:spirit?.13:.19):.09)*Math.sin(2*Math.PI*u)*(spirit?Math.sin(Math.PI*u):1);
     }
    }else z=(guard?l.sign*(heavy?.127:.105):select?l.sign*(heavy?.085:mage?.069:.078):l.sign*.042)*unit;
    const r=rot(angle),probe=V();let minY=Infinity;
    for(const sample of l.sole)minY=Math.min(minY,probe.copy(sample).applyQuaternion(r).y);
    const clearance=Math.max(-.012*unit,-minY-l.ankle.y)+.004*unit;
    const pivot=angle<0?l.heel:l.tip;z+=pivot.z-probe.copy(pivot).applyQuaternion(r).z;
    const width=moving?clamp(Math.abs(l.ankle.x-base.x)*(heavy?.80:.72),.092*unit,.145*unit):clamp(Math.abs(l.ankle.x-base.x)*(heavy?1.3:1), (heavy?.205:mage?.153:.132)*unit,(heavy?.252:mage?.183:.17)*unit);
    return {pt:V(base.x+l.sign*width,l.ankle.y+y+clearance,l.ankle.z+z),angle};
   });
   return {feet,k,forward,breath,settle,gesture};
  }
  // Support-leg reach sets a smooth ceiling for pelvis height. No
  // permanent deep crouch and no exaggerated vertical camera/body bounce.
  const nominal=base.y-(moving?(running?(heavy?.024:.032):.006):guard?.044:.022)*unit,limits=[];
  for(let i=0;i<Nframes;i++){
   const k=i/Nframes*Math.PI*2,hipY=nominal+(moving?(running?.025:.014)*unit*-Math.cos(2*k-(running?.85:.25)):unit*(-.0036*Math.cos(2*k+.16*Math.sin(k))+.0018*Math.sin(k-.65)));
   const {feet}=layout(i,hipY);let drop=0;
   for(let j=0;j<2;j++){const l=legs[j],a=p(l.a),f=feet[j].pt;drop=Math.max(drop,a.y-f.y-Math.sqrt(Math.max(.012,(l.len-.007)**2-(a.x-f.x)**2-(a.z-f.z)**2)))}
   limits.push(hipY-drop-.003);
  }
  const low=Math.min(...limits),range=(moving?(running?(heavy?.039:.054):.035):.009)*unit;
  // A periodic pelvis curve absorbs the reach constraint across the entire
  // stride. A single offset keeps both legs within reach without clipping
  // individual frames to a sharp ceiling at heel strike.
  let pelvis;
  // Ters sarkaç: gövde basan bacağın üstünde yükselir, iki ayak yerdeyken alçalır.
  // Yükselme payı olmazsa diz hiç açılmaz ve karakter çömelerek yürür.
  if(moving){
   const radius=Math.max(3,Math.round((running?11:8)*Nframes/120));
   pelvis=limits.map((_,i)=>{
    let sum=0,total=0;
    for(let d=-radius;d<=radius;d++){
     const w=1+Math.cos(Math.PI*d/(radius+1));
     sum+=w*limits[(i+d+Nframes)%Nframes];total+=w;
    }
    return sum/total;
   });
   const min=Math.min(...pelvis),span=Math.max(.0001,Math.max(...pelvis)-min);
   const amplitude=(running?(heavy?.040:.042):spirit?.044:ninja?.038:heavy?.050:.042)*unit;
   pelvis=pelvis.map(v=>(v-min)*amplitude/span);
   const floor=Math.min(...limits.map((v,i)=>v-pelvis[i]));
   pelvis=pelvis.map(v=>floor+v);
  }
  const hipAt=i=>{
   if(pelvis)return pelvis[i];
   const at=d=>limits[(i+d+Nframes)%Nframes],ceiling=at(0),avg=(at(-2)+2*at(-1)+3*ceiling+2*at(1)+at(2))/9;
   return Math.min(ceiling,avg,low+range);
  };
  for(let i=0;i<=Nframes;i++){
   const {feet,k,forward,breath,settle,gesture}=layout(i,hipAt(i%Nframes));
   for(let j=0;j<2;j++){
    const l=legs[j],f=feet[j];
    ik(l.a,l.b,l.c,f.pt,V(l.sign*.035,0,1));set(l.c,rot(f.angle,l.sign*(moving?.028:.07),0).multiply(l.footQ));
    // Arms swing from the shoulders with opposite-foot timing. Hands carry
    // through the whole arc; elbows retain a soft bend and fold on the way up.
    const shoulder=p(l.arm),counter=-Math.cos(k-.19)*l.sign,armed=l.sign===-1;
    const sword=heavy&&armed&&!empty,free=empty;
    const swing=moving?counter*(running?(sword?.34:free?.60:armed?(mage?.43:.32):.60):(sword?.31:free?.40:armed?(mage?.33:.22):.36)):(armed&&!empty?(mage?.113:spirit?.07:.05):.045)+.018*breath+.021*l.sign*settle;
    const flourish=show?(heavy?(armed?.68:.12):mage?(armed?.13:.96):spirit?(armed?.68:.22):armed?.62:.43)*gesture:0;
    const guardPitch=guard?(armed?(heavy?.13:mage?.07:.12):.13):0;
    const upperPitch=swing+guardPitch+flourish+(moving&&heavy?(sword?.15:.06):0)+(running?(free||!armed?-.10:.035):.005)+(moving?.027*l.sign*Math.sin(2*k-.35):0),bend=moving?(running?(sword?.62:free?1.22:armed?(mage?1.05:.52):1.22):(sword?.46:free?.21:armed?(mage?.92:.18):.26)):(armed&&!empty?(mage?1.055:spirit?.275:.52):heavy?.42:.34);
    const flex=bend+gesture*(heavy?.30:mage?(armed?.10:.45):spirit?.36:.25)+(guard?(armed?(heavy?.20:mage?.21:.22):.43):0)+(moving?(running?(sword?.065:.12):.055)*(1-l.sign*Math.cos(k-.48)):.021*Math.sin(2*k-.62)+.009*settle);
    // Ay Işığı'nın sol eli geniş eteğe girmesin: kol omuzdan açılır, dirsekte hafifçe içe döner; koşuda salınım serbest kalır.
    const acik=spirit&&!armed?(running?.09:moving?.17:.25):0,on_=acik*.62;
    const outward=acik+(armed&&!empty?(spirit?.535:heavy?(moving?.32:.40):.41):heavy?(moving?.26:.36):.17);
    const arc=show?(heavy&&armed?.22*Math.sin(gesture*3):spirit?.25*gesture:mage&&!armed?.12*gesture:0):0;
    const upper=V(l.sign*(outward+arc),-Math.cos(upperPitch),Math.sin(upperPitch)).normalize(),lower=V(l.sign*((armed&&spirit&&!empty?.07:.025)+on_),-Math.cos(upperPitch+flex),Math.sin(upperPitch+flex)).normalize();
    const wrist=shoulder.clone().addScaledVector(upper,l.upperLen*.995).addScaledVector(lower,l.foreLen*.995);
    ik(l.arm,l.elbow,l.hand,wrist,V(l.sign*(heavy&&!moving?.55:.14),0,-1));
    set(l.hand,q(l.elbow).multiply(l.foreQ.clone().invert()).multiply(l.handQ));
    if(armed&&!empty&&(spirit||mage))carryWrist(l,spirit);
    if(sword){
     // Build a palm frame from the actual forearm, rather than forcing a
     // constant world blade vector (which bent the wrist up to 48 degrees).
     // The handle runs across the palm; longitudinal wrist bend is bounded.
     const fore=p(l.hand).sub(p(l.elbow)).normalize();
     const shaftLocal=V(-.713,-.06,.699).normalize(),longLocal=V(0,1,0).addScaledVector(shaftLocal,-shaftLocal.y).normalize();
     const localFrame=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(shaftLocal,longLocal,shaftLocal.clone().cross(longLocal)));
     const wanted=moving?V(-.16,.10,.98):V(-.10,.62,.78),across=wanted.clone().addScaledVector(fore,-wanted.dot(fore)).normalize();
     // A relaxed 12–16 degree wrist bend lets the blade swing with the arm.
     const angle=(moving?(running?.20:.23):.10)+(moving?.045*counter:.012*breath),shaft=across.clone().multiplyScalar(Math.cos(angle)).addScaledVector(fore,Math.sin(angle)).normalize();
     const long=fore.clone().multiplyScalar(Math.cos(angle)).addScaledVector(across,-Math.sin(angle)).normalize(),normal=shaft.clone().cross(long).normalize();
     const neutral=shaftLocal.clone().applyQuaternion(q(l.hand));neutral.addScaledVector(fore,-neutral.dot(fore)).normalize();
     const twist=Math.atan2(fore.dot(neutral.clone().cross(across)),clamp(neutral.dot(across),-1,1));
     // Forearm pronation carries the grip roll, not the wrist joint alone.
     set(l.elbow,new THREE.Quaternion().setFromAxisAngle(fore,twist*.88).multiply(q(l.elbow)));
     set(l.hand,new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(shaft,long,normal)).multiply(localFrame.invert()));
    }
   }
   hips.push(...H.position.toArray());for(let j=0;j<bones.length;j++){const a=bones[j].quaternion.toArray(),v=data[j],n=v.length;if(n&&a.reduce((s,x,k)=>s+x*v[n-4+k],0)<0)for(let k=0;k<4;k++)a[k]*=-1;v.push(...a)}
  }
  const tracks=bones.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,data[i]));tracks.push(new THREE.VectorKeyframeTrack(H.name+'.position',times,hips));
  const name=show?(empty||ninja?'kd_showcase_unarmed':'kd_showcase_armed'):empty?'kd_'+cls+'_unarmed_'+mode:select?'kd_select_idle':guard?'kd_guard_idle':mode,clip=new THREE.AnimationClip(name,dur,tracks);
  clip.userData={kdBodyGait:moving,kdNaturalIdle:!moving&&!show,kdShowcase:show,kdStrideMeters:stepLen,kdContactPhase:0,kdStance:profile.stance||0,kdGaitVersion:2,kdMageBalanced:mage,kdWarriorGait:heavy,kdSpiritGait:spirit,kdUnarmed:empty,kdFootContacts:legs.map(l=>l.heel.clone().add(l.tip).multiplyScalar(.5).applyQuaternion(l.footQ.clone().invert()).toArray()),kdSoleEdges:legs.map(l=>[l.heel,l.tip].map(v=>v.clone().applyQuaternion(l.footQ.clone().invert()).toArray()))};
  const at=g.animations.findIndex(a=>a.name===name);if(at>=0)g.animations[at]=clip;else g.animations.push(clip);
 }
 return true;
}
// The game renders characters at 1.2x their authored height. Use the actual
// visual scale in stride playback, otherwise the feet travel 20% too fast.
function kdGaitRate(actor,name,speed,fallback=1){
 const clip=actor?.an?.c?.acts?.[actor.an.kdResolveLoop?.(name)||name]?.getClip(),stride=clip?.userData?.kdStrideMeters;
 if(!stride||!Number.isFinite(speed))return fallback;
 const size=actor?.obj?.userData?.kdGaitScale||1;
 return THREE.MathUtils.clamp(speed*clip.duration/(stride*size),.20,2.5);
}

// A separate measured morph for the spirit's fingerless hand. No hand model or
// vertex positions are permanently overwritten; unequipping opens the palm.
function kdPrepareSpiritGrip(root,hand,axis,along,normal){
 if(root.userData.kdSpiritPrepared)return;root.userData.kdSpiritPrepared=true;
 const origin=new THREE.Vector3(0,8.9,-.65),nrm=normal.clone().negate(),R=2.8,T=1.4;
 root.traverse(o=>{
  if(!o.isSkinnedMesh||o.geometry.morphAttributes.position?.length)return;
  const bi=o.skeleton.bones.indexOf(hand),g=o.geometry,p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;if(bi<0||!p||!si||!sw)return;
  const to=o.skeleton.boneInverses[bi].clone().multiply(o.bindMatrix),back=to.clone().invert(),d=new Float32Array(p.count*3),v=new THREE.Vector3(),l=new THREE.Vector3();let count=0;
  for(let i=0;i<p.count;i++){
   let w=0;for(let k=0;k<4;k++)if(si.getComponent(i,k)===bi)w+=sw.getComponent(i,k);if(w<.55)continue;
   v.fromBufferAttribute(p,i);l.copy(v).applyMatrix4(to).sub(origin);const a=l.dot(axis),t=l.dot(along),z=l.dot(nrm),ang=THREE.MathUtils.clamp((t-T)/R,0,2.45),f=THREE.MathUtils.clamp((w-.55)/.35,0,1)*THREE.MathUtils.clamp((4.4-a)/1.4,0,1);if(ang<.01||f<.01)continue;
   const radius=Math.max(.65,R+z),nt=T+radius*Math.sin(ang),nz=-R+radius*Math.cos(ang);
   l.addScaledVector(along,(nt-t)*f).addScaledVector(nrm,(nz-z)*f).add(origin).applyMatrix4(back).sub(v);d.set(l.toArray(),i*3);count++;
  }
  if(count>35){const geo=g.clone();geo.morphTargetsRelative=true;const attr=new THREE.BufferAttribute(d,3);attr.name='kdSpiritGrip';geo.morphAttributes.position=[attr];o.geometry=geo;o.updateMorphTargets();o.userData.kdSpiritGrip=true}
 });
}
function kdSpiritGrip(root,on){root.traverse(o=>{if(o.userData.kdSpiritGrip&&o.morphTargetInfluences)o.morphTargetInfluences[0]=on?1:0})}

// Original per-ability choreography. Keyframes are hand targets relative to
// each shoulder, shaft direction in character space, and full-body effort.
// r/l = [outward, up, forward], staff = [side, up, forward],
// body = [forward lean, turn, knee bend, side lean].
const KD_MAGIC_REST=[.165,-.43,.10,.13,-.43,.10,-.04,1,.17,0,0,0,0];
const KD_MAGIC_MOVES=({
 // Three non-skill staff releases: outside thrust, backhand sweep, overhead drive.
 volley1:{d:.72,hit:.30,normal:true,k:[
  [.14,.27,-.22,-.14,.18,-.18,.24,-.40,.89,-.18,-.04,-.30,.038,-.03],
  [.30,.15,-.12,.52,.26,-.23,.16,-.06,.53,.85,.14,.28,.065,.03],
  [.46,.20,-.18,.39,.19,-.28,.22,-.12,.76,.63,.09,.16,.04,.02]]},
 volley2:{d:.74,hit:.34,normal:true,k:[
  [.15,.02,-.09,.33,.32,-.12,.29,.41,.74,.49,.04,.37,.041,.05],
  [.34,.35,-.07,.40,.14,-.15,.42,-.24,.46,.86,.13,-.32,.059,-.06],
  [.51,.41,-.16,.16,.16,-.19,.32,-.47,.78,.42,.04,-.39,.032,-.04]]},
 volley3:{d:.89,hit:.51,normal:true,k:[
  [.25,.26,.33,.07,.30,.04,.30,-.26,.94,-.26,-.12,-.30,.034,-.045],
  [.39,.22,.29,.26,.18,.02,.42,-.14,.96,.29,-.04,-.17,.048,-.03],
  [.51,.13,-.16,.52,.23,-.28,.29,-.08,.32,.96,.25,.23,.107,.045],
  [.64,.16,-.24,.45,.27,-.29,.24,-.09,.47,.88,.18,.19,.084,.04]]},
 // Dördüncü vuruşun gövdesi game_vurus.js tablosundadır; burada yalnız asa dibinin yere değme anı kullanılır.
 volley4:{d:.90,hit:.468,normal:true,plant:true,k:[
  [.34,.22,.24,.24,.20,.18,.26,-.06,.98,.12,-.16,-.12,.02,0],
  [.468,.20,-.34,.34,.32,-.12,.12,-.03,1,.05,.24,.10,.19,0],
  [.61,.20,-.36,.33,.33,-.18,.08,-.03,1,.05,.27,.12,.21,0]]},
 atesfirt:{d:1.06,hit:.32,plant:true,k:[
  [.18,.30,.38,.04,.24,.12,.31,-.26,.95,.13,-.13,-.24,.02,-.06],
  [.32,.30,-.49,.26,.35,-.13,.42,-.04,1,.04,.33,.10,.17,.07],
  [.55,.31,-.42,.32,.39,.04,.33,-.16,.98,.12,.12,.08,.07,.02]]},
 buzmizrak:{d:.83,hit:.30,k:[
  [.15,.18,-.08,-.31,.22,-.10,.26,-.25,.65,-.72,-.08,-.48,.04,-.06],
  [.30,.20,-.12,.48,.28,-.25,.26,-.10,.42,.93,.23,.30,.08,.04],
  [.47,.26,-.24,.33,.30,-.31,.12,-.18,.75,.55,.10,.12,.03,.02]]},
 yildirim:{d:.97,hit:.33,k:[
  [.17,.33,.28,.03,.13,-.04,.30,-.30,.91,-.13,-.10,-.22,.02,-.06],
  [.33,.23,.20,.34,.30,.04,.38,-.12,.84,.54,.06,.28,.045,.03],
  [.53,.34,-.12,.34,.45,-.13,.19,-.43,.66,.61,.13,-.15,.04,.04]]},
 meteor:{d:1.18,hit:.40,plant:true,k:[
  [.23,.25,.51,-.06,.16,.35,.23,-.15,.91,-.36,-.22,-.22,.015,-.04],
  [.40,.32,-.50,.30,.34,-.28,.37,-.08,1,.04,.38,.15,.20,.09],
  [.67,.32,-.40,.21,.27,-.17,.35,-.10,.98,.20,.16,.07,.08,.04]]},
 ruhpatl:{d:.94,hit:.35,k:[
  [.18,.28,-.04,.13,.15,-.04,.24,-.59,.79,.08,-.09,-.30,.055,-.08],
  [.35,.47,.03,.21,.46,.04,.22,-.72,.69,.08,.07,.06,.08,.03],
  [.57,.32,-.16,.17,.32,-.21,.28,-.25,.95,.14,.04,-.08,.035,.02]]},
 golgezincir:{d:1.01,hit:.32,k:[
  [.16,.27,-.14,-.11,.14,.02,.34,-.57,.78,-.25,-.12,-.40,.04,-.06],
  [.32,.33,-.11,.37,.39,-.01,.32,-.50,.69,.52,.19,.39,.07,.07],
  [.49,.27,-.08,.43,.19,-.17,.40,-.14,.62,.78,.13,-.14,.055,-.02],
  [.68,.32,-.27,.25,.29,-.25,.23,-.24,.94,.21,.04,.09,.02,.01]]},
 // Free palm claws three times while the staff braces rather than copies the lightning cast.
 golgepence:{d:1.01,hit:.32,k:[
  [.15,.18,-.04,.04,.23,.23,-.12,-.12,.98,.14,-.06,.24,.04,.02],
  [.32,.20,-.29,.28,.11,.06,.49,-.05,.97,.20,.13,-.22,.08,-.03],
  [.44,.22,-.12,.16,.38,.13,.22,-.14,.98,.06,.09,.34,.08,.04],
  [.56,.25,-.30,.10,.06,-.08,.51,-.10,.97,.18,.21,-.34,.09,-.03],
  [.71,.22,-.29,.15,.28,-.18,.24,-.09,.98,.13,.07,-.10,.04,0]]},
 // Gather cinders in the free palm, then cast down and forward.
 alevdarbe:{d:.97,hit:.33,k:[
  [.17,.27,.10,.12,.18,.36,.15,-.20,.96,.15,-.14,-.14,.035,-.02],
  [.26,.23,.17,.16,.17,.35,.30,-.15,.97,.13,-.09,-.10,.04,.01],
  [.33,.26,-.20,.31,.09,-.12,.52,-.13,.89,.43,.20,.21,.095,.03],
  [.51,.28,-.27,.25,.22,-.29,.35,-.18,.94,.28,.15,.15,.07,.02],
  [.70,.25,-.32,.15,.26,-.30,.14,-.11,.98,.14,.03,.04,.025,0]]},
 // Defensive ritual: the raised open palm traces a rune; no ground strike.
 runhalka:{d:1.16,hit:.46,k:[
  [.22,.23,-.18,.16,.19,.10,.17,-.08,.98,.16,-.035,-.22,.04,-.02],
  [.46,.30,-.13,.21,.36,.32,.25,-.24,.96,.13,-.08,.04,.065,.025],
  [.70,.29,-.19,.23,.32,.19,.39,-.15,.96,.21,.06,.22,.045,.015],
  [.88,.24,-.28,.18,.24,-.10,.29,-.10,.98,.12,.01,.09,.02,0]]},
 karakure:{d:.80,hit:.25,k:[
  [.13,.16,-.06,.27,.12,-.08,.37,-.20,.92,.34,-.08,-.17,.05,-.03],
  [.25,.33,-.02,.40,.22,.02,.44,-.40,.76,.52,.14,.12,.07,.04],
  [.50,.26,-.20,.36,.31,-.15,.34,-.16,.88,.44,.10,.08,.02,.02]]},
 bosluk:{d:1.28,hit:1.05,plant:true,k:[
  [.24,.28,.37,-.05,.19,.20,.24,-.38,.88,-.13,-.15,-.34,.025,-.07],
  [.55,.32,.24,.21,.30,.12,.34,-.22,.95,.20,-.06,.20,.07,.035],
  [.87,.28,.40,.11,.25,.23,.30,-.12,.99,.05,-.11,-.10,.04,-.03],
  [1.05,.32,-.51,.30,.40,-.29,.27,-.05,1,.04,.42,.13,.19,.09]]},
 ilahidarbe:{d:.85,hit:.35,k:[
  [.16,.23,.15,-.13,.14,.20,.28,-.28,.92,-.28,-.10,-.25,.025,-.045],
  [.35,.25,-.10,.42,.34,.10,.38,-.10,.70,.70,.16,.25,.06,.04],
  [.54,.32,-.25,.25,.30,-.12,.32,-.16,.94,.20,.05,.08,.025,.01]]},
 ruhmizrak:{d:.90,hit:.35,k:[
  [.17,.24,-.02,-.34,.20,-.18,.37,-.12,.53,-.84,-.07,-.44,.06,-.05],
  [.35,.21,-.15,.52,.24,-.28,.35,-.06,.32,.95,.22,.29,.08,.05],
  [.55,.31,-.20,.34,.32,-.25,.20,-.20,.82,.55,.09,.10,.03,.02]]},
 kutsal:{d:1.04,hit:.35,plant:true,k:[
  [.17,.24,.40,.07,.22,.35,.12,-.22,.94,.23,-.20,-.09,.02,-.02],
  [.35,.32,-.50,.28,.46,-.02,.25,-.04,1,.02,.30,.05,.17,.045],
  [.62,.35,-.29,.20,.43,.07,.18,-.21,.96,.16,.09,-.04,.05,-.02]]},
 yargi:{d:1.39,hit:1.20,k:[
  [.24,.27,.33,-.10,.18,.32,.20,-.27,.91,-.20,-.20,-.23,.02,-.035],
  [.59,.32,.50,.12,.24,.47,.18,-.13,.98,.12,-.18,.10,.025,.02],
  [.94,.28,.28,.28,.28,.31,.35,-.20,.91,.46,-.06,.02,.05,.025],
  [1.20,.31,-.18,.40,.38,-.19,.33,-.25,.75,.63,.25,.18,.11,.055]]},
 ejderalev:{d:1.18,hit:.25,k:[
  [.12,.24,.10,-.19,.20,-.08,.28,-.26,.82,-.51,-.11,-.35,.045,-.04],
  [.25,.31,-.11,.42,.29,-.20,.39,-.13,.56,.82,.24,.25,.10,.04],
  [.56,.37,-.08,.30,.35,-.16,.33,-.45,.53,.72,.21,-.16,.11,.055],
  [.89,.29,-.15,.38,.31,-.23,.28,-.14,.65,.75,.13,.19,.055,.03]]},
 ruhpence:{d:.92,hit:.25,k:[
  [.12,.31,.12,-.21,.20,.04,.29,-.65,.60,-.42,-.08,-.40,.045,-.07],
  [.25,.38,-.09,.35,.34,-.10,.31,-.64,.60,.48,.18,.35,.08,.06],
  [.41,.24,.12,.37,.37,.04,.28,-.15,.64,.76,.08,-.35,.07,-.04],
  [.62,.39,-.22,.21,.28,-.25,.24,-.44,.81,.37,.13,.18,.04,.04]]},
 kadimnefes:{d:1.03,hit:.35,k:[
  [.20,.34,.21,-.12,.15,.04,.36,-.43,.84,-.33,-.12,-.27,.04,-.035],
  [.35,.26,-.02,.46,.33,-.12,.37,-.12,.49,.85,.24,.22,.09,.05],
  [.69,.32,-.11,.38,.28,-.16,.32,-.28,.71,.65,.14,.07,.055,.025]]},
 ejderfirt:{d:1.20,hit:.40,k:[
  [.21,.32,.36,-.08,.24,.27,.24,-.41,.85,-.28,-.16,-.37,.025,-.07],
  [.40,.43,.06,.22,.45,.12,.24,-.75,.62,.19,.09,.37,.10,.07],
  [.63,.31,.16,.36,.37,.20,.30,-.26,.86,.43,.06,-.24,.06,-.045],
  [.85,.33,-.24,.30,.32,-.18,.29,-.19,.91,.33,.12,.12,.04,.03]]},
 nightfire:{d:1.16,hit:.46,plant:true,k:[
  [.23,.25,.52,-.07,.17,.30,.19,-.20,.94,-.26,-.20,-.19,.015,-.035],
  [.46,.32,-.51,.28,.32,-.22,.41,-.05,1,.03,.34,.13,.18,.08],
  [.71,.30,-.20,.27,.28,.01,.32,-.17,.98,.13,.04,.08,.035,.02]]},
 goldspirit:{d:1.08,hit:.42,k:[
  [.20,.22,.26,.11,.17,.23,.31,-.13,.99,.08,-.13,-.14,.025,-.02],
  [.42,.34,.42,.12,.36,.38,.25,-.26,.94,.20,-.18,.16,.04,.025],
  [.68,.33,-.08,.24,.39,.12,.32,-.31,.93,.16,.06,.05,.025,.02]]}
});
// Adım, baş eğimi, baş yönü, omuz ve sol bilek: yalnız istenen harekette tanımlıdır.
function kdMagicEk(m,t){const L=m.ek;if(!L)return null;let k=1;while(k<L.length-1&&L[k][0]<t)k++;const a=L[k-1],b=L[k],v=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))),u=v*v*(3-2*v);return [1,2,3,4,5].map(i=>a[i]+(b[i]-a[i])*u)}
function kdMagicMotion(mode,seconds){
 const m=KD_MAGIC_MOVES[mode];if(!m)return null;
 const frames=[[0,...KD_MAGIC_REST],...m.k,[m.d,...KD_MAGIC_REST]],t=THREE.MathUtils.clamp(seconds,0,m.d);
 let k=1;while(k<frames.length-1&&frames[k][0]<t)k++;
 const a=frames[k-1],b=frames[k],v=THREE.MathUtils.clamp((t-a[0])/(b[0]-a[0]),0,1),u=v*v*(3-2*v);
 return a.slice(1).map((x,j)=>x+(b[j+1]-x)*u);
}

/* ---- Vuruşta gövde sırası (üç sınıf ortak) ----
   Güç yerden gelir: önce kalça döner, bel ve göğüs onu izler, en son omuz ve kol. Ağırlık hazırlıkta
   geri ayağa, darbede ön ayağa geçer. Elin yolu ve darbe anı değişmez. */
function kdSira(oku,t){const e=Math.min(1,t/.12);return[.075,.050,.025].map(d=>oku(t+d*e))}
function kdAgirlik(t,hit,d){
 const K=[[0,0],[hit*.52,-.8],[hit,.85],[hit+(d-hit)*.28,1],[d,0]];let i=1;while(i<4&&K[i][0]<t)i++;
 const a=K[i-1],b=K[i],v=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));return a[1]+(b[1]-a[1])*v*v*(3-2*v);
}
// Köprücük kemiği eli izler: el öne giderken omuz öne açılır, yukarı kalkarken omuz da kalkar.
function kdOmuzKat(l,clav,h,w,{rot,set,q}){
 if(!clav)return;const c=(x,a,b)=>Math.max(a,Math.min(b,x));
 set(clav,rot(0,-l.sign*c((h[2]-.12)*.34,-.13,.15)*w,l.sign*c((h[1]+.22)*.26,-.04,.16)*w).multiply(q(clav)));
}
/* Four distinct casting poses, animated with the whole body. The right-hand
   weapon rig follows these clips, while the left hand gathers/directs energy. */
function kdMagicPoseClips(g,height){
 const root=SkeletonUtils.clone(g.scene);root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(root,true),s=height/(bb.max.y-bb.min.y);root.scale.multiplyScalar(s);root.position.y=-bb.min.y*s;
 const idle=g.animations.find(c=>c.name==='idle');if(!idle)return false;const mix=new THREE.AnimationMixer(root);mix.clipAction(idle).play();mix.update(0);root.updateMatrixWorld(true);
 const {V,q,p,rot,bone,set,pos,ik}=kdMageMath(root),H=bone('Hips'),S=bone('Spine'),M=bone('Spine1'),C=bone('Spine2'),N=bone('Neck'),F=bone('Head');
 const legs=['Left','Right'].map((name,i)=>({sign:i===0?1:-1,a:bone(name+'UpLeg'),b:bone(name+'Leg'),c:bone(name+'Foot'),clav:bone(name+'Shoulder'),arm:bone(name+'Arm'),elbow:bone(name+'ForeArm'),hand:bone(name+'Hand')}));
 if(!H||!S||!M||!C||!N||!F||legs.some(l=>!l.a||!l.b||!l.c||!l.arm||!l.elbow||!l.hand))return false;
 const bones=[];root.traverse(b=>{if(b.isBone)bones.push(b)});const rest=bones.map(b=>({b,p:b.position.clone(),q:b.quaternion.clone()})),base=p(H),baseQ=new Map([H,S,M,C,N,F].map(b=>[b,q(b)]));
 for(const l of legs){l.foot=p(l.c);l.footQ=q(l.c);l.wrist=p(l.hand);l.wristQ=q(l.hand);l.foreQ=q(l.elbow)}
 for(const [mode,duration] of [['bolt',.86],['area',1.18],['guard',1.18],['channel',1.12]]){
  const n=Math.ceil(duration*36),times=Array.from({length:n+1},(_,i)=>duration*i/n),data=bones.map(()=>[]),hips=[];
  for(let i=0;i<=n;i++){
   for(const a of rest){a.b.position.copy(a.p);a.b.quaternion.copy(a.q)}root.updateMatrixWorld(true);
   const t=i/n,w=Math.sin(t*Math.PI)**1.2,release=Math.exp(-(((t-.40)/.18)**2))*w,area=mode==='area',guard=mode==='guard',channel=mode==='channel',push=(area||guard?.04:.14)*release,turn=(area?-.24:guard?-.06:.25)*w;
   pos(H,base.clone().add(V(-.025*w,-.045*w,push)));set(H,rot(.06*w,turn*.35,-.035*w).multiply(baseQ.get(H)));
   set(S,rot(.10*release,turn*.6,.02*w).multiply(baseQ.get(S)));set(M,rot(.12*release,turn,.03*w).multiply(baseQ.get(M)));set(C,rot((area||guard?-.08:.17)*w,turn*1.1,.05*w).multiply(baseQ.get(C)));set(N,rot(-.05*w,-turn*.35).multiply(baseQ.get(N)));set(F,rot(area?-.09*w:.03*w,-turn*.30).multiply(baseQ.get(F)));
   for(const l of legs){
    const f=l.foot.clone().add(V(l.sign*.045*w,0,l.sign*.09*w));ik(l.a,l.b,l.c,f,V(l.sign*.12,0,1));set(l.c,l.footQ);
    const shoulder=p(l.arm),wrist=l.wrist.clone().lerp(shoulder.clone().add(V(l.sign*(area?.25:guard?.13:.17),area?.12:guard?.04:channel?-.10:-.15,(area?.36:guard?.30:.43)+release*.10)),w);
    ik(l.arm,l.elbow,l.hand,wrist,V(l.sign*.65,-.65,-.60));
    set(l.hand,q(l.elbow).multiply(l.foreQ.clone().invert()).multiply(l.wristQ));
   }
   hips.push(...H.position.toArray());for(let j=0;j<bones.length;j++){const x=bones[j].quaternion.toArray(),v=data[j],k=v.length;if(k&&x.reduce((a,b,i)=>a+b*v[k-4+i],0)<0)for(let i=0;i<4;i++)x[i]*=-1;v.push(...x)}
  }
  const tracks=bones.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,data[i]));tracks.push(new THREE.VectorKeyframeTrack(H.name+'.position',times,hips));const clip=new THREE.AnimationClip('kd_magic_'+mode,duration,tracks);clip.userData={kdMagicPose:mode};g.animations.push(clip);
 }
 // Each skill gets its own sampled full-body clip per actual model rig.
 for(const [name,profile] of Object.entries(KD_MAGIC_MOVES)){
  const n=Math.ceil(profile.d*36),times=Array.from({length:n+1},(_,i)=>profile.d*i/n),data=bones.map(()=>[]),hips=[];
  for(const time of times){
   for(const a of rest){a.b.position.copy(a.p);a.b.quaternion.copy(a.q)}root.updateMatrixWorld(true);
   const f=kdMagicMotion(name,time),[rx,ry,rz,lx,ly,lz,,, ,lean,turn,drop,roll]=f,w=Math.sin(Math.PI*time/profile.d),[fh,fs,fm]=kdSira(t=>kdMagicMotion(name,t),time),yuk=kdAgirlik(time,profile.hit||profile.d*.4,profile.d);
   pos(H,base.clone().add(V(-.035*w+.018*yuk,-drop,Math.max(0,lean)*.22+.030*yuk)));set(H,rot(fh[9]*.35,fh[10]*.42,fh[12]*.45).multiply(baseQ.get(H)));
   set(S,rot(fs[9]*.62,fs[10]*.56,fs[12]*.30).multiply(baseQ.get(S)));set(M,rot(fm[9]*.84,fm[10]*.80,fm[12]*.67).multiply(baseQ.get(M)));
   set(C,rot(lean,turn,roll).multiply(baseQ.get(C)));const ek=kdMagicEk(profile,time),[adim,bas,bak,omuz,bilek]=ek||[0,0,0,0,0];set(N,rot(-lean*.30+bas*.45,-turn*.38+bak*.5,-roll*.28).multiply(baseQ.get(N)));set(F,rot(-lean*.43+bas,-turn*.28+bak,-roll*.35).multiply(baseQ.get(F)));
   for(const l of legs){
    const foot=l.foot.clone().add(ek?V(l.sign*Math.abs(adim)*.10,0,(l.sign>0?1:-.8)*adim*.62):V(l.sign*.035*w,0,l.sign*.06*w));ik(l.a,l.b,l.c,foot,V(l.sign*.13,0,1));set(l.c,l.footQ);
    const hand=l.sign<0?[rx,ry,rz]:[lx,ly,lz];kdOmuzKat(l,l.clav,hand,Math.min(1,w*3.6),{rot,set,q});if(omuz&&l.clav)set(l.clav,rot(0,0,l.sign*omuz).multiply(q(l.clav)));const shoulder=p(l.arm),target=shoulder.clone().add(V(l.sign*hand[0],hand[1],hand[2]));
    const wrist=l.wrist.clone().lerp(target,Math.min(1,w*3.6));ik(l.arm,l.elbow,l.hand,wrist,V(l.sign*.68,-.45,-.38));
    set(l.hand,q(l.elbow).multiply(l.foreQ.clone().invert()).multiply(l.wristQ));if(bilek&&l.sign>0)set(l.hand,rot(-bilek*.95,0,0).multiply(q(l.hand)));
   }
   hips.push(...H.position.toArray());for(let j=0;j<bones.length;j++){const x=bones[j].quaternion.toArray(),v=data[j],k=v.length;if(k&&x.reduce((a,b,i)=>a+b*v[k-4+i],0)<0)for(let i=0;i<4;i++)x[i]*=-1;v.push(...x)}
  }
  const tracks=bones.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,data[i]));tracks.push(new THREE.VectorKeyframeTrack(H.name+'.position',times,hips));
  const clip=new THREE.AnimationClip('kd_magic_'+name,profile.d,tracks);clip.userData={kdMagicPose:name,hit:profile.hit};if(profile.normal)clip.userData.kdContact=profile.hit;g.animations.push(clip);
 }
 mix.stopAllAction();return true;
}
