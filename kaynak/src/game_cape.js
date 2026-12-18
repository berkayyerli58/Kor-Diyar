/* Player capes: original fitted cloth, all five existing equipment tiers.
 * The shoulder attachment is measured once from the actual character mesh.
 * Lightweight animated fabric hangs from the spine, not the world origin. */
const KD_CAPE_STYLES=[
 {cloth:0x49372b,trim:0x8d755c,len:.53},
 {cloth:0x263d35,trim:0xb7a17a,len:.56},
 {cloth:0x602a28,trim:0xb78a57,len:.59},
 {cloth:0x273d69,trim:0xc2d0db,len:.62},
 {cloth:0x35243d,trim:0xd8b16b,len:.65}
];
function kdCapeFrame(actor){
 const o=actor.obj,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),bone=n=>kdRigBone(o,n);
 const c=bone('Spine2')||bone('Spine1')||bone('Spine'),n=bone('Neck'),l=bone('LeftArm'),r=bone('RightArm');
 if(!c||!l||!r)return null;
 o.updateWorldMatrix(true,true);
 const rootQ=o.getWorldQuaternion(new THREE.Quaternion()),chest=kdRigPoint(c),left=kdRigPoint(l),right=kdRigPoint(r),shoulder=left.clone().add(right).multiplyScalar(.5);
 const side=left.clone().sub(right).normalize(),up=n?kdRigPoint(n).sub(chest).normalize():V(0,1,0).applyQuaternion(rootQ);
 up.addScaledVector(side,-up.dot(side)).normalize();
 if(up.lengthSq()<.5)return null;
 const forward=side.clone().cross(up).normalize();
 if(forward.dot(V(0,0,1).applyQuaternion(rootQ))<0){side.negate();forward.negate()}
 const rot=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,up,forward));
 const width=left.distanceTo(right),height=o.userData.kdPickBounds?.[4]||2.05;
 // Shoulder vertex samples exclude the center, where long hair may lie.
 if(!actor.kdCapeFit){
  const samples=[],v=V();o.traverse(m=>{if(!m.isSkinnedMesh||m.name==='KDBackWings')return;
   const a=m.geometry.attributes.position,step=Math.max(1,Math.floor(a.count/5500));
   for(let i=0;i<a.count;i+=step){m.getVertexPosition(i,v);m.localToWorld(v);v.sub(shoulder);
    const sx=Math.abs(v.dot(side)),sy=v.dot(up),d=-v.dot(forward);
    if(sx>width*.13&&sx<width*.46&&sy>-.16&&sy<.065&&d>0)samples.push(d)}
  });samples.sort((a,b)=>a-b);
  const depth=samples.length>16?THREE.MathUtils.clamp(samples[Math.floor(samples.length*.87)]+.012,.085,.29):width*.34;
  actor.kdCapeFit={depth,width:THREE.MathUtils.clamp(width*1.11,.34,.69),height};
 }
 const fit=actor.kdCapeFit,anchor=shoulder.addScaledVector(up,.018).addScaledVector(forward,-fit.depth);
 return {pos:o.worldToLocal(anchor),rot:rootQ.clone().invert().multiply(rot)};
}
function kdCapeMesh(tier,fit){
 const st=KD_CAPE_STYLES[tier],cols=18,rows=24,P=new Float32Array((cols+1)*(rows+1)*3),C=new Float32Array(P.length),idx=[];
 const base=new THREE.Color(st.cloth),trim=new THREE.Color(st.trim);
 for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){
  const i=y*(cols+1)+x,u=x/cols*2-1,v=y/rows;
  const border=x===0||x===cols||y===rows||y===0,brocade=(tier>=2&&((x===2||x===cols-2)&&y>3))||(tier===4&&y>=rows-2);
  const c=(border||brocade?trim:base).clone().multiplyScalar(.86+.14*Math.cos(u*Math.PI*3)*(.3+.7*v));C.set(c.toArray(),i*3);
  if(y<rows&&x<cols){const j=i+cols+1;idx.push(i,j,i+1,i+1,j,j+1)}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3).setUsage(THREE.DynamicDrawUsage));geo.setAttribute('color',new THREE.BufferAttribute(C,3));geo.setIndex(idx);
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:tier>=3?.78:.91,metalness:0});
 if(typeof reg==='function')reg(mat);
 const mesh=new THREE.Mesh(geo,mat);mesh.name='KDPelerin';mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
 return {tier,mesh,cols,rows,width:fit.width,length:fit.height*st.len,age:0,motion:0,turn:0,seat:0,last:null,prevYaw:null};
}
function kdCapeDetach(actor){const c=actor?.kdCape;if(!c)return;c.mesh.removeFromParent();c.mesh.geometry.dispose();const m=c.mesh.material;if(typeof csmMats!=='undefined'){const i=csmMats.indexOf(m);if(i>=0)csmMats.splice(i,1)}if(typeof csm!=='undefined')csm?.shaders?.delete(m);m.dispose();actor.kdCape=null}
function kdCapeAttach(actor,tier){
 if(!actor||!Number.isInteger(tier)||!KD_CAPE_STYLES[tier])return null;
 kdCapeDetach(actor);const frame=kdCapeFrame(actor);if(!frame)return null;
 const c=kdCapeMesh(tier,actor.kdCapeFit);actor.obj.add(c.mesh);actor.kdCape=c;kdCapePose(actor,0);return c;
}
function kdCapePose(actor,dt){
 const c=actor?.kdCape;if(!c)return;const frame=kdCapeFrame(actor);if(!frame)return;
 dt=THREE.MathUtils.clamp(Number.isFinite(dt)?dt:0,0,.1);
 const o=actor.obj,now=o.getWorldPosition(new THREE.Vector3()),yaw=o.rotation.y,dist=c.last?Math.hypot(now.x-c.last.x,now.z-c.last.z):0;
 const speed=dt>0&&dist<2?dist/dt:0,turn=c.prevYaw==null||dt<=0?0:Math.atan2(Math.sin(yaw-c.prevYaw),Math.cos(yaw-c.prevYaw))/dt;
 c.last=now;c.prevYaw=yaw;c.age+=dt;
 const a=1-Math.exp(-dt*6);c.motion+=(THREE.MathUtils.clamp(speed/6,0,1)-c.motion)*a;c.turn+=(THREE.MathUtils.clamp(turn*.045,-.20,.20)-c.turn)*a;c.seat+=((actor.kdMounted?1:0)-c.seat)*a;
 c.mesh.position.copy(frame.pos);c.mesh.quaternion.copy(frame.rot);
 const mesh=c.mesh,geo=mesh.geometry,at=geo.attributes.position,down=new THREE.Vector3(0,-1,0).applyQuaternion(frame.rot.clone().invert()),t=c.age;
 // Top row is pinned to the shoulders. Lower rows billow and follow gravity,
 // easing backwards on a mount instead of clipping through its hind legs.
 for(let y=0;y<=c.rows;y++)for(let x=0;x<=c.cols;x++){
  const v=y/c.rows,u=x/c.cols*2-1,w=c.width*(.43+.24*Math.sin(v*Math.PI*.85)),d=v*v,fold=Math.sin(u*Math.PI*3.5+.30*v),sway=(Math.sin(t*2.6-v*4)*.015+c.turn*.42)*d;
  const length=c.length*(1-.27*c.seat-.10*c.motion),px=u*w+sway+down.x*length*v*.72;
  const py=down.y*length*v*(1-.075*c.motion*d)-.014*u*u*(1-v);
  const pz=down.z*length*v*.72-.018-.062*(1-u*u)*Math.exp(-v*5)-.060*v-.095*v*v-(.42*c.motion+.40*c.seat)*v*v+.020*fold*Math.sin(v*Math.PI*.92)+(.011+.025*c.motion)*Math.sin(t*(2.8+2.1*c.motion)-v*5+u*2.4)*d;
  at.setXYZ(y*(c.cols+1)+x,px,py,pz);
 }
 at.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
}
function kdSyncCape(dt){
 if(!me)return;const tier=P.eq?.pelerin?.tier,key=Number.isInteger(tier)&&KD_CAPE_STYLES[tier]?tier:null;
 if(me.kdCape&&me.kdCape.tier!==key)kdCapeDetach(me);
 if(key!==null&&!me.kdCape)kdCapeAttach(me,key);
 if(me.kdCape)kdCapePose(me,dt);
}
{const old=update;update=function(dt){old(dt);kdSyncCape(dt)}}
{const old=setPlayerClass;setPlayerClass=async function(c){kdCapeDetach(me);return old(c)}}
{const old=backToSelect;backToSelect=function(){kdCapeDetach(me);return old()}}
