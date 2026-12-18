/* Kor Diyar mage: measured mage skeleton, reversible staff grip, balanced
   locomotion. Build locomotion clips once; staff offsets follow the palm. */
function kdMageMath(root){
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),q=b=>b.getWorldQuaternion(new THREE.Quaternion()),p=b=>b.getWorldPosition(V()),bone=n=>root.getObjectByName('mixamorig'+n),rot=(x=0,y=0,z=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));
 function set(b,w){b.quaternion.copy(q(b.parent).invert().multiply(w)).normalize();b.updateWorldMatrix(false,true)}
 function pos(b,w){b.position.copy(b.parent.worldToLocal(w.clone()));b.updateWorldMatrix(false,true)}
 function turn(b,from,to){if(from.lengthSq()>1e-8&&to.lengthSq()>1e-8)set(b,new THREE.Quaternion().setFromUnitVectors(from.normalize(),to.normalize()).multiply(q(b)))}
 function ik(a,b,c,target,pole){const A=p(a),B=p(b),C=p(c),l1=A.distanceTo(B),l2=B.distanceTo(C),d=target.clone().sub(A),len=THREE.MathUtils.clamp(d.length(),Math.abs(l1-l2)+.003,l1+l2-.004);d.normalize();const u=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),s=(l1*l1+len*len-l2*l2)/(2*len),K=A.clone().addScaledVector(d,s).addScaledVector(u,Math.sqrt(Math.max(0,l1*l1-s*s)));turn(a,B.sub(A),K.sub(A));const E=p(b);turn(b,p(c).sub(E),A.addScaledVector(d,len).sub(E))}
 return {V,q,p,bone,rot,set,pos,ik};
}
function kdMageLocomotion(g){
 const root=SkeletonUtils.clone(g.scene);root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(root,true),scale=1.78/(bb.max.y-bb.min.y);root.scale.multiplyScalar(scale);root.position.y=-bb.min.y*scale;root.updateMatrixWorld(true);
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
   const shoulder=p(l.arm),w=shoulder.clone().add(V(l.sign*(select?.12:.105),select?-.425:run?-.34:-.44,(select?.11:.09)+swing));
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
function kdMageMount(actor,model,it){
 const root=actor.obj,{bone,V,q}=kdMageMath(root),hand=bone('RightHand'),upper=bone('RightArm'),elbow=bone('RightForeArm'),middle=bone('RightHandMiddle1'),thumb=bone('RightHandThumb1');
 if(!hand||!upper||!elbow||!middle||!thumb)return null;
 const along=middle.position.clone().normalize(),across=thumb.position.clone().sub(middle.position);across.addScaledVector(along,-across.dot(along)).normalize();
 const normal=across.clone().cross(along).normalize();
 const frame=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across,along,normal));
 // Grip sits within the palm, not the old paladin wrist offset.
 const grip=middle.position.clone().multiplyScalar(.58).addScaledVector(normal,.016);
 const h=new THREE.Group(),inner=model.clone(true);inner.userData={...model.userData};h.add(inner);h.name='kd_staff_equipped';h.position.copy(grip);h.scale.setScalar(1/Math.max(.00001,hand.getWorldScale(V()).x));h.quaternion.setFromUnitVectors(inner.userData.axis,across);h.userData={bladeAxis:inner.userData.axis.clone(),bladeStart:inner.userData.bladeStart,bladeEnd:inner.userData.bladeEnd,kdWeaponScale:1};
 inner.traverse(o=>{if(o.isMesh&&o.material.emissive){o.material=o.material.clone();const plus=it.plus||0;if(plus>=4){o.material.emissive.setHex(plus>=9?0xff7a2a:plus>=7?0xffc840:0x6ab8ff);o.material.emissiveIntensity=plus>=9?.85:plus>=7?.5:.25}}});
 hand.add(h);actor.kdMageStaff={hand,upper,elbow,middle,thumb,along,across,normal,frame,grip,holder:h,inner,saved:new Map()};return h;
}
function kdMageRestore(actor){const r=actor?.kdMageStaff;if(!r)return;for(const [b,q] of r.saved)b.quaternion.copy(q);r.saved.clear()}
function kdMageDetach(actor){const r=actor?.kdMageStaff;if(!r)return;kdMageRestore(actor);r.holder.removeFromParent();r.inner.traverse(o=>{if(o.isMesh&&o.material?.emissive)o.material.dispose()});actor.kdMageStaff=null}
function kdMageStaffPose(actor){
 const r=actor?.kdMageStaff;if(!r)return;const root=actor.obj,a=actor.an.cur,name=a?.getClip()?.name||'idle';
 if(['death','hit','ride'].includes(name))return;
 const {V,p,q,set,ik,bone}=kdMageMath(root),facing=q(root),axis=(x,y,z)=>V(x,y,z).applyQuaternion(facing),moving=name==='run'||name==='walk',cast=/^(atk|cast|power|draw|jumpatk|block|kick)/.test(name),phase=(a?.time||0)/(a?.getClip()?.duration||1);
 const t=cast?Math.sin(Math.PI*THREE.MathUtils.clamp(phase,0,1))**.75:0,wave=moving?Math.sin(phase*2*Math.PI)*.035:Math.sin(phase*2*Math.PI)*.012;
 for(const b of [r.upper,r.elbow,r.hand])r.saved.set(b,b.quaternion.clone());
 const shoulder=p(r.upper),goal=shoulder.clone().add(axis(-.20-.045*t,-.43+.22*t+wave,.20+(moving?.045:0)+.27*t));
 ik(r.upper,r.elbow,r.hand,goal,axis(-.55,-.5,-.8));
 const shaft=axis(-.13-.08*t,1-.30*t,(moving?.54:.12)+.72*t).normalize();
 // Direct the fingers forward, with the shaft across the palm. As the body
 // turns, the grip and staff rotate together on the real hand bone.
 const reach=axis(-.12,-.13,.98);reach.addScaledVector(shaft,-reach.dot(shaft)).normalize();
 const face=shaft.clone().cross(reach).normalize(),dest=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(shaft,reach,face)).multiply(r.frame.clone().invert());
 set(r.hand,dest);r.holder.updateWorldMatrix(true,true);
}
