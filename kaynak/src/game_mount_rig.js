/* Mount seat rig: calibrate a contact point on the actual posed mesh once.
   Keep the barycentric skin attachment for subsequent frames; do not scan
   geometry or guess a rider height during gameplay. +Z is forward. */
const KD_MOUNT_PROFILES=Object.freeze({
 donkey:{bone:'Spine1_014',mesh:'Saddle',dz:.12,side:.37,drop:.62,fore:.18,probe:.10},
 bear:{bone:'RigSpine2_012',mesh:'Material_003',dz:.03,side:.59,drop:.54,fore:.17,probe:.13},
 buffalo:{bone:'Spine2_04_10',mesh:'Buffalo',dz:-.12,side:.65,drop:.50,fore:.13,probe:.13},
 deer:{bone:'ElkSpine2_036',mesh:'DeerBase02_0',dz:-.12,side:.34,drop:.62,fore:.20,probe:.10},
 phoenix:{bone:'B_Spine_02',mesh:'MatI_Ride_FengHuang_01a',dz:-.06,side:.29,drop:.55,fore:.15,probe:.075}
});
const kdMountV=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
// Triangle crossings in the vertical direction, restricted to the measured
// saddle/back material. Each result stores the real vertex IDs and weights.
function kdMountFindContacts(meshes,root,targets){
 const inv=root.matrixWorld.clone().invert(),out=targets.map(()=>null),v=kdMountV();
 for(const mesh of meshes){const attr=mesh.geometry.attributes.position,idx=mesh.geometry.index,mat=inv.clone().multiply(mesh.matrixWorld),verts=new Float32Array(attr.count*3);
  for(let i=0;i<attr.count;i++){mesh.getVertexPosition(i,v).applyMatrix4(mat);verts.set(v.toArray(),i*3)}
  const count=idx?idx.count:attr.count;const get=i=>idx?idx.getX(i):i;
  for(let i=0;i+2<count;i+=3){const ids=[get(i),get(i+1),get(i+2)],a=ids[0]*3,b=ids[1]*3,c=ids[2]*3,ax=verts[a],az=verts[a+2],bx=verts[b],bz=verts[b+2],cx=verts[c],cz=verts[c+2],den=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);
   if(Math.abs(den)<1e-9)continue;
   for(let k=0;k<targets.length;k++){const t=targets[k],u=((bz-cz)*(t.x-cx)+(cx-bx)*(t.z-cz))/den,w=((cz-az)*(t.x-cx)+(ax-cx)*(t.z-cz))/den,q=1-u-w;
    if(Math.min(u,w,q)<-1e-5)continue;const y=u*verts[a+1]+w*verts[b+1]+q*verts[c+1];if(y<t.minY||y>t.maxY||out[k]&&out[k].y>=y)continue;
    out[k]={mesh,ids,weights:[u,w,q],y};
   }
  }
 }
 return out;
}
function kdMountContactPoint(c,inv=null){
 if(!c)return null;if(c.bone){const p=c.bone.localToWorld(c.local.clone());return inv?p.applyMatrix4(inv):p}
 const v=kdMountV(),sum=kdMountV(),mat=inv?inv.clone().multiply(c.mesh.matrixWorld):c.mesh.matrixWorld;
 for(let i=0;i<c.ids.length;i++)sum.addScaledVector(c.mesh.getVertexPosition(c.ids[i],v),c.weights[i]);
 return sum.applyMatrix4(mat);
}
function kdMountReadSeat(m){
 m.obj.updateWorldMatrix(true,false);m.obj.updateMatrixWorld(true);
 const inv=m.obj.matrixWorld.clone().invert(),[center,front,back,left,right]=m.contacts.map(c=>kdMountContactPoint(c,inv));
 const p=center||kdMountV(0,m.profile.height,0),pitch=front&&back?Math.atan2(front.y-back.y,Math.max(.035,front.z-back.z)):0,roll=left&&right?Math.atan2(left.y-right.y,Math.max(.035,left.x-right.x)):0;
 return {p,pitch,roll};
}
function kdMountBuild(ch,id,definition){
 const obj=new THREE.Group(),body=ch.obj,an=new Anim(ch);obj.add(body);an.kdBlend=true;an.loop(ch.acts.idle?'idle':Object.keys(ch.acts)[0]);an.update(0);obj.updateMatrixWorld(true);
 // Several imported mounts (especially the donkey) turn/translate their
 // skeleton on frame zero. Measuring the untouched bind pose was incorrect.
 body.rotation.y=headYaw(body);obj.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(obj,true);body.position.y-=box.min.y;obj.updateMatrixWorld(true);
 const profile={...(KD_MOUNT_PROFILES[definition.rig||id]||{side:.37,drop:.56,fore:.17,probe:.1}),height:definition.h*.80};
 const bone=profile.bone&&obj.getObjectByName(profile.bone),anchor=bone?obj.worldToLocal(bone.getWorldPosition(kdMountV())):kdMountV(box.getCenter(kdMountV()).x,profile.height,0);
 anchor.z+=profile.dz||0;const meshes=[];obj.traverse(o=>{if(o.isMesh&&(!profile.mesh||(Array.isArray(o.material)?o.material:[o.material]).some(m=>m.name===profile.mesh)))meshes.push(o)});
 const s=profile.probe,make=(x,z)=>({x:anchor.x+x,z:anchor.z+z,minY:anchor.y+.015,maxY:anchor.y+definition.h*.56});
 const targets=[make(0,0),make(0,s),make(0,-s),make(s,0),make(-s,0)];
 let contacts=kdMountFindContacts(meshes,obj,targets);
 // Models with incomplete top surfaces can still use their actual back bone.
 // Existing supported mounts use the resolved mesh contact, not this fallback.
 if(!contacts[0]){
  const local=bone?bone.worldToLocal(obj.localToWorld(kdMountV(anchor.x,anchor.y+definition.h*.16,anchor.z))):null;
  if(bone)contacts[0]={bone,local};else{const socket=new THREE.Object3D();socket.position.set(anchor.x,profile.height,anchor.z);body.add(socket);contacts[0]={bone:socket,local:kdMountV()}}
 }
 const m={id,obj,body,an,profile,contacts,speed:0,phase:0,alt:0,motion:0,ground:0,steer:0};
 // Keep the saddle above the actual player coordinate, instead of offsetting
 // the rider toward the neck on rigs whose origin is at the rear pelvis.
 const rest=kdMountReadSeat(m);body.position.x-=rest.p.x;body.position.z-=rest.p.z;obj.updateMatrixWorld(true);m.rest=kdMountReadSeat(m);m.seat=m.rest;
 // The donkey run clip swings its entire trunk. Measure the rest heading
 // from pelvis to neck, independent of the ears, reins and tail.
 if(id==='donkey'){
  const neck=obj.getObjectByName('Neck_020'),hips=obj.getObjectByName('Pelvis_02');
  if(neck&&hips){
   m.axis={neck,hips,v:kdMountV(),base:body.rotation.y,x:body.position.x,z:body.position.z};
   m.axis.rest=kdTrunkYaw(m.axis);
  }
 }
 if(definition.rig)kdMountRegalia(m,definition.rig);
 return m;
}
function kdTrunkYaw({neck,hips,v}){
 v.setFromMatrixPosition(neck.matrixWorld);
 v.x-=hips.matrixWorld.elements[12];v.z-=hips.matrixWorld.elements[14];
 return Math.atan2(v.x,v.z);
}
function kdMountTick(m,dt,x,y,z,yaw,speed,fastSpeed,time,definition){
 const d=Math.max(0,Math.min(.1,dt));m.speed+=(speed-m.speed)*(1-Math.exp(-d*14));
 const moving=speed>.16,run=moving&&speed>fastSpeed*.58,mode=run?'run':moving?'walk':'idle';
 const name=m.an.c.acts[mode]?mode:m.an.c.acts.idle?'idle':Object.keys(m.an.c.acts)[0];
 const ratio=run?THREE.MathUtils.clamp(speed/Math.max(1,fastSpeed),.72,1.38):moving?THREE.MathUtils.clamp(speed/Math.max(1,fastSpeed*.3),.6,1.35):1;
 const rate=name==='idle'&&moving?1.12:ratio,old=m.an.cur,oldPhase=old?(old.time/Math.max(.001,old.getClip().duration))%1:0;
 m.an.loop(name,rate,d);
 // Preserve the same stride position during walk/run transitions.
 if(m.an.cur!==old&&old&&name!=='idle'&&old.getClip().name!=='idle')m.an.cur.time=oldPhase*m.an.cur.getClip().duration;
 m.an.update(d);
 m.alt+=(((definition.flyRun&&run)?definition.flyRun:0)-m.alt)*(1-Math.exp(-d*1.5));
 const fly=definition.fly?definition.fly+Math.sin(time*2)*.15:0;m.obj.position.set(x,y+fly+m.alt,z);m.obj.rotation.set(0,yaw,0);
 const a=m.an.cur;m.phase=a?(a.time/Math.max(.001,a.getClip().duration))%1:0;m.motion+=(Number(moving)-m.motion)*(1-Math.exp(-d*7));
 const axis=m.axis;
 if(axis){m.body.rotation.y=axis.base;m.body.position.x=axis.x;m.body.position.z=axis.z}
 m.seat=kdMountReadSeat(m);
 if(axis){
  // Correct the visual mesh about its saddle, never the player's steering.
  const delta=kdTrunkYaw(axis)-yaw-axis.rest,turn=-.88*Math.atan2(Math.sin(delta),Math.cos(delta));
  const p=m.seat.p,x=p.x*.20,z=p.z*.36,c=Math.cos(turn),s=Math.sin(turn);
  m.body.rotation.y=axis.base+turn;
  m.body.position.x=x+(axis.x-p.x)*c+(axis.z-p.z)*s;
  m.body.position.z=z+(axis.z-p.z)*c-(axis.x-p.x)*s;
  p.x=x;p.z=z;m.body.updateMatrixWorld(true);
 }
}
function kdMountApplyRider(actor,m,dt){
 if(!actor?.obj||!m?.seat)return;
 const o=actor.obj,hip=kdRigBone(o,'Hips');if(!hip)return;
 const seat=m.seat,rest=m.rest,layer=kdRigLayer(actor,'kdSeatLayer'),clamp=THREE.MathUtils.clamp,w=m.motion,t=m.phase*Math.PI*2;
 const p=clamp(-(seat.pitch-rest.pitch),-.17,.17),r=clamp(seat.roll-rest.roll,-.13,.13);
 // Same exact mount phase; the hips are fixed to the contact while the
 // torso and head absorb gait motion. Static 'ride' clips now come alive.
 const pacePitch=p*.68+.035*w*Math.sin(t*2+.4),paceRoll=r*.72+.022*w*Math.sin(t);
 const yaw=m.obj.rotation.y;actor.kdRideYaw=yaw;
 o.rotation.set(pacePitch,yaw,paceRoll,'YXZ');o.updateWorldMatrix(true,false);o.updateMatrixWorld(true);
 const up=kdMountV(0,1,0).applyQuaternion(o.quaternion),size=(actor.obj.userData.kdPickBounds?.[4]||2.1)/2.1;
 const clearance=clamp(.15*size,.12,.19),target=m.obj.localToWorld(seat.p.clone()).addScaledVector(up,clearance);
 o.position.add(target.sub(hip.getWorldPosition(kdMountV())));o.updateMatrixWorld(true);
 const set=(b,q)=>{kdRigSave(layer,b);kdRigSetWorld(b,q)};
 const currentName=actor.an?.cur?.getClip()?.name||'',atRest=currentName==='ride'||currentName==='idle';
 // Slack in the knee and ankle is solved against each mount's actual flank
 // width. This avoids the legs making the rider appear inside the animal.
 for(const [side,sign] of [['Left',1],['Right',-1]]){
  const a=kdRigBone(o,side+'UpLeg'),b=kdRigBone(o,side+'Leg'),c=kdRigBone(o,side+'Foot');if(!a||!b||!c)continue;
  const ankleQ=kdRigQuat(c),center=hip.getWorldPosition(kdMountV());
  const drop=m.profile.drop*size,fore=m.profile.fore+.018*w*Math.cos(t*2),out=m.profile.side+.018*w*Math.sin(t)*sign;
  const foot=center.add(kdMountV(sign*out,-drop,fore).applyQuaternion(o.quaternion)),pole=kdMountV(sign*.50,-.12,1).applyQuaternion(o.quaternion);
  kdSolveTwoBone(a,b,c,foot,pole,set);set(c,ankleQ);
 }
 // Keep the authored two-handed dagger and bell poses. Add only a
 // supported waist shift during melee basics, never a bow draw or cast.
 if(/^kd_(nin_d|fan|dagger)_atk[1-4]$/.test(currentName)){
  const beat=kdRideBeat(actor,currentName),u=beat.u,c=beat.c,side=beat.step%2?1:-1;
  const roll=-side*.26*THREE.MathUtils.smoothstep(u,.06,c)*(1-THREE.MathUtils.smoothstep(u,c+.08,.98));
  const axis=kdMountV(0,0,1).applyQuaternion(o.quaternion);
  for(const [name,w] of [['Spine',.4],['Spine1',.32],['Spine2',.28],['Neck',-.55]]){
   const b=kdRigBone(o,name);if(b)set(b,new THREE.Quaternion().setFromAxisAngle(axis,w*roll).multiply(kdRigQuat(b)));
  }
 }
 if(atRest){for(const [name,weight] of [['Spine',.40],['Spine1',.29],['Spine2',.17],['Neck',-.24]]){
   const b=kdRigBone(o,name);if(!b)continue;kdRigSave(layer,b);
   // World-aligned counter motion protects odd local axes in imported rigs.
   const offset=new THREE.Quaternion().setFromEuler(new THREE.Euler((-pacePitch+.025*w*Math.cos(t*2))*weight,0,(-paceRoll+.014*w*Math.cos(t))*weight,'YXZ'));
   const q=o.getWorldQuaternion(new THREE.Quaternion());kdRigSetWorld(b,q.clone().multiply(offset).multiply(q.invert()).multiply(kdRigQuat(b)));
  }}
 o.updateMatrixWorld(true);
}
function kdMountResetRider(actor){
 if(!actor)return;actor.kdRideBeat=null;kdMountedRestore(actor);actor.kdSeat=null;actor.kdMounted=false;
 if(actor.kdRideYaw!==undefined){actor.obj.rotation.set(0,actor.kdRideYaw,0,'YXZ');delete actor.kdRideYaw}
}
// Yelkor tören koşumu. Yerel +Z ileri, kalıp eyer temasından ölçülür.
// İki yan tek geometri olur ve omurla birlikte hareket eder.
function kdMountRegalia(m,rig){
 const deer=rig==='deer',bone=m.obj.getObjectByName(m.profile.bone);if(!bone)return;
 const w=deer?.266:.60,h=m.rest.p.y,L=deer?.43:.70,d=deer?.39:.61;
 const silk=deer?0x136168:0x841d29,rim=deer?0x93dfce:0xe59942,brass=0xc28a45;
 const v=[],c=[],V=(...p)=>new THREE.Vector3(...p);
 function tri(a,b,e,color){
  const tint=new THREE.Color(color);
  for(const q of [a,b,e]){v.push(q.x,q.y,q.z);c.push(...tint.toArray())}
 }
 function band(fn,a,b,color,n=14){
  for(let i=0;i<n;i++){
   const x=i/n,y=(i+1)/n,A=fn(x,a),B=fn(x,b),C=fn(y,b),D=fn(y,a);
   tri(A,B,C,color);tri(A,C,D,color)
  }
 }
 for(const sign of [-1,1]){
  function cloth(t,u){
   const z=2*t-1,k=Math.min(1,u*1.55)*Math.PI/2;
   return V(sign*(w*Math.sin(k)+u*.024),h+.012-d*(.63*(1-Math.cos(k))+Math.max(0,u-.645)*(1.39-.58*Math.abs(z)))-z*z*.024,z*L-.085)
  }
  for(let j=0;j<10;j++)band(cloth,j/10,(j+1)/10,j===9?brass:j===8?rim:j===7?0x30202a:silk);
  for(const z of [-.67,0,.67]){
   const p=cloth((1+z)/2,1);
   const ornament=(t,u)=>V(p.x+sign*.012,p.y+.122+d*u*Math.cos(t*2*Math.PI),p.z+d*u*Math.sin(t*2*Math.PI)*.74);
   band(ornament,.12,.18,brass,deer?12:4);band(ornament,0,.077,rim,4);
   const fringe=(t,u)=>V(p.x,p.y-u,p.z+(2*t-1)*(.014+u*.12));
   band(fringe,0,.044,brass,1);band(fringe,.044,.135,silk,1);band(fringe,.135,.156,rim,1)
  }
  for(const t of [.03,.96,.45,.54])band((x,u)=>cloth(t+u,x),0,.018,brass,10)
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));geo.computeVertexNormals();
 const o=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({side:THREE.DoubleSide,vertexColors:true,roughness:.74}));
 o.name='Yelkor_koşum';o.userData.kdTack=true;o.receiveShadow=true;m.obj.add(o);bone.attach(o)
}
function kdMountDispose(m){
 if(!m)return;m.an.reset();m.obj.removeFromParent();const materials=new Set(),skeletons=new Set();m.obj.traverse(o=>{if(o.userData.kdTack)o.geometry.dispose();if(o.isSkinnedMesh)skeletons.add(o.skeleton);if(o.isMesh)for(const mat of Array.isArray(o.material)?o.material:[o.material])materials.add(mat)});for(const sk of skeletons)sk.dispose();for(const mat of materials){if(typeof csmMats!=='undefined'){const i=csmMats.indexOf(mat);if(i>=0)csmMats.splice(i,1)}if(typeof csm!=='undefined')csm?.shaders?.delete(mat);mat.dispose()}
}
