/* Original Kor Diyar assassin locomotion. The Meshy bind pose has a rotated
   pelvis, staggered hip sockets and a twisted chest. Build balanced keyframes
   once at model load; no per-frame IK burden on the game renderer. */
function kdAssassinLocomotion(g,clone=SkeletonUtils.clone){
 const root=clone(g.scene);root.updateMatrixWorld(true);
 const box=new THREE.Box3().setFromObject(root,true),scale=1.72/Math.max(.01,box.max.y-box.min.y);
 root.scale.multiplyScalar(scale);root.position.y-=box.min.y*scale;root.updateMatrixWorld(true);
 const bone=n=>root.getObjectByName('mixamorig'+n);
 const names=['Hips','Spine','Spine1','Spine2','Neck','Head','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftFoot','RightFoot','LeftToeBase','RightToeBase','LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand'];
 if(!names.every(n=>bone(n)))return false;
 const idle=g.animations.find(a=>a.name==='idle');if(!idle)return false;
 const mixer=new THREE.AnimationMixer(root);mixer.clipAction(idle).play();mixer.update(0);root.updateMatrixWorld(true);
 const bones=[];root.traverse(b=>{if(b.isBone)bones.push(b)});
 const rest=bones.map(b=>({b,pos:b.position.clone(),q:b.quaternion.clone()}));
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Y=V(0,1,0),F=V(0,0,1);
 const point=b=>b.getWorldPosition(V()),wq=b=>b.getWorldQuaternion(new THREE.Quaternion());
 const rotate=(axis,angle)=>new THREE.Quaternion().setFromAxisAngle(axis,angle);
 const aim=(pitch,yaw=0,roll=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch,yaw,roll,'YXZ'));
 function setQ(b,q){b.quaternion.copy(wq(b.parent).invert().multiply(q)).normalize();b.updateWorldMatrix(false,true)}
 function setP(b,p){b.position.copy(b.parent.worldToLocal(p.clone()));b.updateWorldMatrix(false,true)}
 function basis(side,up){const y=up.clone().normalize(),x=side.clone().addScaledVector(y,-side.dot(y)).normalize(),z=x.clone().cross(y).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))}
 const hip=bone('Hips'),s0=bone('Spine'),s1=bone('Spine1'),chest=bone('Spine2'),neck=bone('Neck'),head=bone('Head');
 const hipFrame=basis(bone('LeftUpLeg').position.clone().sub(bone('RightUpLeg').position),s0.position).invert();
 const chestFrame=basis(point(bone('LeftArm')).sub(point(bone('RightArm'))).applyQuaternion(wq(chest).invert()),neck.position).invert();
 const limbs=['Left','Right'].map((side,i)=>{
  const a=bone(side+'UpLeg'),b=bone(side+'Leg'),c=bone(side+'Foot'),toe=bone(side+'ToeBase');
  const dir=point(toe).sub(point(c)),theta=Math.atan2(dir.x,dir.z);
  const footQ=rotate(Y,(i===0?.065:-.065)-theta).multiply(wq(c));
  return {sign:i===0?1:-1,a,b,c,toe,footQ,l1:point(a).distanceTo(point(b)),l2:point(b).distanceTo(point(c)),arm:bone(side+'Arm'),elbow:bone(side+'ForeArm'),hand:bone(side+'Hand')};
 });
 function turn(b,from,to){if(from.lengthSq()<1e-9||to.lengthSq()<1e-9)return;setQ(b,new THREE.Quaternion().setFromUnitVectors(from.normalize(),to.normalize()).multiply(wq(b)))}
 function solve(a,b,c,target,pole){
  const A=point(a),B=point(b),C=point(c),l1=A.distanceTo(B),l2=B.distanceTo(C);
  const d=target.clone().sub(A),l=THREE.MathUtils.clamp(d.length(),Math.abs(l1-l2)+.003,l1+l2-.004);d.normalize();
  const p=pole.clone().addScaledVector(d,-pole.dot(d));if(p.lengthSq()<1e-8)p.copy(F).addScaledVector(d,-F.dot(d));p.normalize();
  const x=(l1*l1+l*l-l2*l2)/(2*l),K=A.clone().addScaledVector(d,x).addScaledVector(p,Math.sqrt(Math.max(0,l1*l1-x*x)));
  turn(a,B.clone().sub(A),K.clone().sub(A));const E=point(b),W=point(c);
  turn(b,W.sub(E),A.clone().addScaledVector(d,l).sub(E));
 }
 let headCorrection=new THREE.Quaternion();
 const smooth=t=>t*t*(3-2*t);
 function foot(mode,phase,sign){
  if(mode==='idle')return {p:V(sign*.160,.121,sign===1?.015:-.015),pitch:0};
  if(mode==='select')return {p:V(sign===1?.135:-.145,.121,sign===1?.070:-.065),pitch:0};
  const run=mode==='run',stance=run?.48:.62,reach=run?.335:.25,raise=run?.235:.105;
  const f=(phase+(sign===1?0:.5))%1;
  let z,dy,pitch=0;
  if(f<stance){z=reach*(1-2*f/stance);dy=0}
  else{const u=(f-stance)/(1-stance);z=-reach+2*reach*smooth(u);dy=raise*Math.sin(Math.PI*u)**2;pitch=Math.sin(2*Math.PI*u)*(run?.22:.13)}
  return {p:V(sign*.145,.121+dy,z),pitch};
 }
 function pose(mode,t,faceReference=false){
  for(const r of rest){r.b.position.copy(r.pos);r.b.quaternion.copy(r.q)}root.updateMatrixWorld(true);
  const selecting=mode==='select',moving=mode!=='idle'&&!selecting,run=mode==='run',phase=t%1,k=phase*Math.PI*2;
  const step=moving?Math.sin(k):0,bob=moving?Math.cos(k*2):Math.sin(k),lean=run?.11:moving?.025:0;
  const hipYaw=selecting?-.105:moving?step*(run?.048:.035):0;
  const feet=limbs.map(l=>foot(mode,phase,l.sign));
  setP(hip,V(selecting?-.021+.002*bob:moving?.009*Math.sin(k):0,selecting?.851+.0025*bob:mode==='idle'?.857+.003*bob:(run?.805:.826)+.012*bob,selecting?.012:0));
  setQ(hip,aim(run?.025:selecting?.014:0,hipYaw,selecting?-.035:moving?.012*Math.sin(k):0).multiply(hipFrame));
  // Preserve each femur/shin length and lower the pelvis only enough for a planted foot.
  let lower=0;
  for(let i=0;i<2;i++){const l=limbs[i],a=point(l.a),p=feet[i].p,dx=a.x-p.x,dz=a.z-p.z;const maxY=Math.sqrt(Math.max(.1,(l.l1+l.l2-(mode==='idle'?.005:.009))**2-dx*dx-dz*dz));lower=Math.max(lower,a.y-p.y-maxY)}
  if(lower>0)setP(hip,point(hip).add(V(0,-lower,0)));
  // Realigned shoulders/head remain centered above the pelvis. Movement is forward,
  // with a slight counter-rotation and no permanent side lean.
  setQ(s0,aim(lean*.65,selecting?.02:-hipYaw*.3,selecting?.025:0));
  setQ(s1,aim(lean*.9,selecting?.048:-hipYaw*.5,selecting?.036:0));
  setQ(chest,aim(selecting?-.025+Math.sin(k)*.009:lean,selecting?.075:-hipYaw*.75,selecting?.026:0).multiply(chestFrame));
  // The raw head joint axes are not the anatomical face axes on this asset.
  // Retain the old reference only while constructing the face morphs; the
  // animation uses the calibrated face orientation and a relaxed neck.
  setQ(neck,faceReference?aim(0):aim(selecting?.062:.064+lean*.22,selecting?.033:0,0));
  setQ(head,faceReference?aim(0):aim(selecting?.020+Math.sin(k)*.005:run?.069:.040,selecting?.066+.010*Math.sin(k):0,0).multiply(headCorrection));
  for(let i=0;i<2;i++){const l=limbs[i],f=feet[i];
   solve(l.a,l.b,l.c,f.p,V(l.sign*.06,0,1));
   setQ(l.c,rotate(Y,selecting?l.sign*.085:0).multiply(rotate(V(1,0,0),f.pitch)).multiply(l.footQ));
   // Easy arm swing on the opposite phase of the stride. No lifted, hunched shoulders.
   const shoulder=point(l.arm),swing=moving?Math.cos(k+(l.sign===1?Math.PI:0))*(run?.17:.13):0;
   const wrist=shoulder.clone().add(V(l.sign*(selecting?(l.sign===1?.072:.066):run?.09:.075),selecting?(l.sign===1?-.455:-.348):run?-.38:-.425,selecting?(l.sign===1?.035:.100)+.004*bob:(run?.09:.055)+swing));
   solve(l.arm,l.elbow,l.hand,wrist,V(l.sign*.48,-.12,-1));
   if(selecting){
    // Wrist and relaxed fingers follow the forearm; no fixed T-pose palms.
    const side=l.sign===1?'Left':'Right',index=bone(side+'HandIndex1'),pinky=bone(side+'HandPinky1');
    if(index&&pinky){const along=V(0,1,0),across=pinky.position.clone().sub(index.position);across.addScaledVector(along,-across.dot(along)).normalize();
     const palm=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across,along,across.clone().cross(along).normalize()));
     const y=V(l.sign*.035,-1,.07).normalize(),x=V(l.sign*.17,0,1);x.addScaledVector(y,-x.dot(y)).normalize();
     const dest=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,x.clone().cross(y).normalize())).multiply(palm.invert());
     // Blend rather than forcing an unnatural 180-degree wrist roll.
     setQ(l.hand,wq(l.hand).slerp(dest,.52));
     for(const finger of ['Index','Middle','Ring','Pinky'])for(let j=1;j<=3;j++){const b=bone(side+'Hand'+finger+j);if(!b)continue;const axis=across.clone().applyQuaternion(wq(l.hand));setQ(b,rotate(axis,[0,.17,.26,.15][j]).multiply(wq(b)))}
    }
   }
  }
 }
 // This original Meshy asset has no facial bones or blend shapes. Build one
 // small model-specific focus expression on its own mesh, in the corrected
 // idle pose. Weight only head vertices on the front of the face; hair/neck
 // and the rest of the body are kept intact.
 pose('idle',0,true);
 const faceBase=point(head);
 if(kdAssassinRefineFace(root,faceBase))g.userData={...(g.userData||{}),kdFaceRefined:true};
 const focusMeshes=[];
 root.traverse(o=>{
  if(!o.isSkinnedMesh||o.geometry.morphAttributes.position?.length)return;
  const geo=o.geometry,p=geo.attributes.position,si=geo.attributes.skinIndex,sw=geo.attributes.skinWeight;
  if(!p||!si||!sw)return;
  const headIndex=o.skeleton.bones.findIndex(b=>b.name==='mixamorigHead');if(headIndex<0)return;
  const delta=new Float32Array(p.count*3),v=V(),m=new THREE.Matrix3();
  const gauss=(v,r)=>Math.exp(-.5*(v/r)**2);
  const trans=(i,v)=>o.localToWorld(o.applyBoneTransform(i,v.clone()));
  let touched=0;
  for(let i=0;i<p.count;i++){
   let weight=0;for(let k=0;k<4;k++)if(si.getComponent(i,k)===headIndex)weight+=sw.getComponent(i,k);
   if(weight<.74)continue;
   v.fromBufferAttribute(p,i);const world=trans(i,v),x=world.x-faceBase.x-.022,y=world.y-faceBase.y,z=world.z-faceBase.z;
   if(z<.035||z>.13||Math.abs(x)>.062||y<-.006||y>.113)continue;
   const mask=Math.min(1,(z-.035)/.027)*Math.min(1,(.062-Math.abs(x))/.012);
   const brow=gauss(Math.abs(x)-.023,.016)*gauss(y-.078,.011);
   const upperEye=gauss(Math.abs(x)-.025,.015)*gauss(y-.057,.008);
   const mouth=gauss(x,.017)*gauss(y-.016,.007);
   // Slight inward brow/lid movement and relaxed mouth rather than a frozen
   // grimace. Displacements are bounded to just a few millimetres at 1.72 m.
   const d=V(-Math.sign(x)*.0016*brow,-.0034*brow-.0016*upperEye,-.0021*mouth).multiplyScalar(mask*weight);
   if(d.lengthSq()<1e-9)continue;
   const dx=trans(i,v.clone().add(V(1,0,0))).sub(world),dy=trans(i,v.clone().add(V(0,1,0))).sub(world),dz=trans(i,v.clone().add(V(0,0,1))).sub(world);
   m.set(dx.x,dy.x,dz.x,dx.y,dy.y,dz.y,dx.z,dy.z,dz.z).invert();d.applyMatrix3(m);
   delta.set(d.toArray(),i*3);touched++;
  }
  if(touched>20){const att=new THREE.BufferAttribute(delta,3);att.name='kdFocus';geo.morphTargetsRelative=true;geo.morphAttributes.position=[att];focusMeshes.push(geo)}
 });
 if(focusMeshes.length)g.scene.traverse(o=>{if(o.isSkinnedMesh&&focusMeshes.includes(o.geometry))o.updateMorphTargets()});
 const faceFrame=kdAssassinFaceFrame(root);
 // A fallback still corrects the obvious upward tilt if the original texture
 // atlas is unavailable. The original model uses the measured orientation.
 headCorrection=faceFrame?faceFrame.clone().invert():aim(.205,-.22,-.08);
 const result=[];
 for(const mode of ['idle','walk','run','select']){
  const duration=mode==='select'?4.6:mode==='idle'?2.8:mode==='walk'?1.03:.66,n=Math.ceil(duration*30),times=Array.from({length:n+1},(_,i)=>duration*i/n);
  const qs=bones.map(()=>[]),ps=[];
  for(let i=0;i<=n;i++){pose(mode,i/n);ps.push(...hip.position.toArray());
   for(let j=0;j<bones.length;j++){const q=bones[j].quaternion.toArray(),v=qs[j],p=v.length;if(p&&q.reduce((a,x,k)=>a+x*v[p-4+k],0)<0)for(let k=0;k<4;k++)q[k]*=-1;v.push(...q)}
  }
  const tracks=bones.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,qs[i]));
  tracks.push(new THREE.VectorKeyframeTrack(hip.name+'.position',times,ps));
  const clip=new THREE.AnimationClip(mode==='select'?'kd_select_idle':mode,duration,tracks);clip.userData=mode==='select'?{kdSelectionPortrait:true}:{kdBalancedLocomotion:true};result.push(clip);
 }
 // Original melee/skill/reaction/death clips and the textured GLB stay intact.
 for(const c of result){const i=g.animations.findIndex(a=>a.name===c.name);if(i>=0)g.animations[i]=c;else g.animations.push(c)}
 mixer.stopAllAction();return true;
}

/* Model-specific facial polish, generated once from the actual head skin.
   Weld only coincident points for the surface calculation, retain the authored
   UV islands, skin indices, weights and indices. Keep the correction local to
   the face and strictly bounded so the original portrait stays recognizable. */
function kdAssassinRefineFace(root,head){
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),smooth=t=>{t=THREE.MathUtils.clamp(t,0,1);return t*t*(3-2*t)};
 let done=false;
 root.traverse(o=>{
  if(!o.isSkinnedMesh)return;const geo=o.geometry,p=geo.attributes.position,n=geo.attributes.normal,si=geo.attributes.skinIndex,sw=geo.attributes.skinWeight,idx=geo.index;
  if(!p||!n||!si||!sw||!idx)return;
  if(geo.userData.kdFaceRefined){done=true;return}
  const hi=o.skeleton.bones.findIndex(b=>b.name==='mixamorigHead');if(hi<0)return;
  const mask=new Float32Array(p.count),lookup=new Int32Array(p.count).fill(-1),groups=[],byKey=new Map(),tmp=V();
  const trans=(i,v)=>o.localToWorld(o.applyBoneTransform(i,v.clone()));
  // Pose-space landmarks from this specific character, rescaled to 1.72m.
  for(let i=0;i<p.count;i++){
   let weight=0;for(let k=0;k<4;k++)if(si.getComponent(i,k)===hi)weight+=sw.getComponent(i,k);if(weight<.70)continue;
   tmp.fromBufferAttribute(p,i);const world=trans(i,tmp),x=world.x-head.x-.022,y=world.y-head.y,z=world.z-head.z;
   if(Math.abs(x)>.091||y<-.046||y>.148||z<.012||z>.145)continue;
   let k=[tmp.x,tmp.y,tmp.z].map(a=>Math.round(a/.000085)).join(':');
   let gi=byKey.get(k);
   if(gi===undefined){gi=groups.length;byKey.set(k,gi);groups.push({ids:[],p:world,links:new Set(),w:0,x,y,z})}
   const g=groups[gi];g.ids.push(i);lookup[i]=gi;
   // Leave ears, hairline, back of head and neck unchanged.
   const w=smooth((z-.026)/.027)*smooth((.076-Math.abs(x))/.022)*smooth((y+.025)/.025)*smooth((.119-y)/.031)*weight;
   g.w=Math.max(g.w,w);
  }
  for(let i=0;i<idx.count;i+=3){
   const a=lookup[idx.getX(i)],b=lookup[idx.getX(i+1)],c=lookup[idx.getX(i+2)];
   for(const [u,v] of [[a,b],[b,c],[c,a]])if(u>=0&&v>=0&&u!==v){groups[u].links.add(v);groups[v].links.add(u)}
  }
  if(groups.filter(g=>g.w>.1).length<40)return;
  const out=groups.map(g=>g.p.clone());
  for(let pass=0;pass<2;pass++){
   const next=out.map(v=>v.clone());
   for(let i=0;i<groups.length;i++){
    const g=groups[i];if(g.w<.015||g.links.size<2)continue;
    const center=V();let total=0;for(const k of g.links){const ng=groups[k],d=out[i].distanceTo(out[k]);if(d<.00005||d>.055)continue;
     const w=1/Math.max(.006,d);center.addScaledVector(out[k],w);total+=w}
    if(total<=0)continue;center.divideScalar(total);
    // Preserve the eye/lip silhouette while reducing faceted cheeks, nose and chin.
    const feature=Math.max(Math.exp(-(((g.y-.058)/.010)**2))*.72,Math.exp(-(((g.y-.015)/.010)**2))*.70);
    const d=center.sub(out[i]).multiplyScalar(.47*g.w*(1-feature));if(d.length()>.0032)d.setLength(.0032);
    next[i].add(d);
   }
   for(let i=0;i<out.length;i++)out[i].copy(next[i]);
  }
  const originalN=new Float32Array(n.array),mat=new THREE.Matrix3();
  for(let k=0;k<groups.length;k++){
   const g=groups[k],change=out[k].sub(g.p);
   if(g.w>0){
    const chin=Math.exp(-(((g.y+.004)/.021)**2))*Math.exp(-(((Math.abs(g.x)-.026)/.017)**2));
    const mouth=Math.exp(-(((g.y-.016)/.009)**2))*Math.exp(-(((Math.abs(g.x)-.020)/.012)**2));
    // Less pointed chin and a very slight lifted lip corner, still neutral.
    change.x+=Math.sign(g.x)*.0026*chin*g.w;change.y+=.0016*mouth*g.w;
    if(change.length()>.0060)change.setLength(.0060);
   }
   for(const i of g.ids){
    mask[i]=g.w;if(change.lengthSq()<1e-12)continue;
    const v=V().fromBufferAttribute(p,i),q=trans(i,v),dx=trans(i,v.clone().add(V(1,0,0))).sub(q),dy=trans(i,v.clone().add(V(0,1,0))).sub(q),dz=trans(i,v.clone().add(V(0,0,1))).sub(q);
    mat.set(dx.x,dy.x,dz.x,dx.y,dy.y,dz.y,dx.z,dy.z,dz.z).invert();
    const pos=v.add(change.clone().applyMatrix3(mat));p.setXYZ(i,pos.x,pos.y,pos.z);
   }
  }
  p.needsUpdate=true;geo.computeVertexNormals();const smoothN=new Float32Array(n.array);
  for(let i=0;i<p.count;i++){
   const orig=V().fromArray(originalN,i*3),g=lookup[i]>=0?groups[lookup[i]]:null;
   if(!g||g.w<.015){n.setXYZ(i,orig.x,orig.y,orig.z);continue}
   const local=V().fromArray(smoothN,i*3),avg=V();
   // Equal-position UV seam duplicates have a shared smooth skin normal. Do not
   // blend opposite-facing hair or separate islands of the ear.
   for(const k of g.ids){const v=V().fromArray(smoothN,k*3);if(v.dot(local)>.22)avg.add(v)}
   if(avg.lengthSq()<1e-8)avg.copy(local);else avg.normalize();
   const q=orig.lerp(avg,.94*g.w).normalize();n.setXYZ(i,q.x,q.y,q.z)
  }
  n.needsUpdate=true;geo.setAttribute('kdFaceMask',new THREE.BufferAttribute(mask,1));geo.computeBoundingBox();geo.computeBoundingSphere();geo.userData.kdFaceRefined=true;done=true;
 });
 return done;
}

/* Locate facial landmarks on the original atlas and interpolate their actual
   skinned positions, rather than assuming that a bone quaternion faces +Z.
   The resulting basis is anatomical: level eyes, vertical chin-to-forehead,
   and a forward vector perpendicular to both. */
function kdAssassinFaceFrame(root){
 const coords=[[1575,1197],[1506,1233],[1566.05,1264.02],[1504.49,1135.33]],points=Array(4).fill(null);
 root.updateWorldMatrix(true,true);
 root.traverse(o=>{
  if(!o.isSkinnedMesh||!o.geometry.attributes.uv||!o.geometry.index)return;
  const g=o.geometry,uv=g.attributes.uv,idx=g.index,head=o.skeleton.bones.find(b=>b.name==='mixamorigHead');
  if(!head)return;const c=head.getWorldPosition(new THREE.Vector3());
  for(let k=0;k<coords.length;k++){
   if(points[k])continue;
   const u=coords[k][0]/2048,v=coords[k][1]/2048;
   for(let f=0;f<idx.count;f+=3){
    const a=idx.getX(f),b=idx.getX(f+1),d=idx.getX(f+2),ax=uv.getX(a),ay=uv.getY(a),bx=uv.getX(b)-ax,by=uv.getY(b)-ay,dx=uv.getX(d)-ax,dy=uv.getY(d)-ay;
    const det=bx*dy-by*dx;if(Math.abs(det)<1e-12)continue;
    const s=((u-ax)*dy-(v-ay)*dx)/det,t=(bx*(v-ay)-by*(u-ax))/det;
    if(s<-.00001||t<-.00001||s+t>1.00001)continue;
    const p=o.localToWorld(o.getVertexPosition(a,new THREE.Vector3())).multiplyScalar(1-s-t)
     .addScaledVector(o.localToWorld(o.getVertexPosition(b,new THREE.Vector3())),s)
     .addScaledVector(o.localToWorld(o.getVertexPosition(d,new THREE.Vector3())),t);
    if(p.distanceTo(c)<.24){points[k]=p;break}
   }
  }
 });
 if(points.some(p=>!p))return null;
 const x=points[1].clone().sub(points[0]).normalize(),y=points[2].clone().sub(points[3]).normalize();
 // Preserve the eye line as the horizontal axis; orthogonalize the vertical.
 y.addScaledVector(x,-x.dot(y)).normalize();const z=x.clone().cross(y).normalize();
 if(!Number.isFinite(z.x+z.y+z.z)||z.lengthSq()<.95)return null;
 return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
}
