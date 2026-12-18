/* Cosmetic test equipment, no combat bonus. One back-mounted skinned mesh,
   anchored from the actor's shoulder/spine frame, not a floating world object. */
const KD_WING_TYPES=[
 {id:'wings_crimson',name:'Kızıl Tutulma Kanatları',width:1.83,col:'#d96b79'},
 {id:'wings_lightning',name:'Şimşek Kanatları',width:1.83,col:'#79bfff'},
 {id:'wings_feather',name:'Göksel Tüy Kanatları',width:1.62,col:'#f2db9f'}
];
TYPES.kanat={n:'Kanat',stat:'def',sl:'Kozmetik',base:[0,0,0],tiers:KD_WING_TYPES.map(w=>w.name)};SLOTS.push('kanat');
const KD_WING_RIGS=new Map();
function kdWingRig(g,width){
 const {geo,mat,box}=kdMeshyGeometry(g),P=geo.attributes.position;
 const s=width/Math.max(.01,box.max.x-box.min.x);geo.scale(s,s,s);geo.computeBoundingBox();
 const b=geo.boundingBox,central=[];
 for(let i=0;i<P.count;i++)if(Math.abs(P.getX(i))<width*.095)central.push(P.getY(i));
 central.sort((a,b)=>a-b);const pivot=central.length?central[Math.floor(central.length*.62)]:(b.max.y-b.min.y)*.57;
 geo.translate(0,-pivot,-b.max.z+.018);geo.computeBoundingBox();
 const root=new THREE.Bone(),left=new THREE.Bone(),right=new THREE.Bone();root.name='KDBackRoot';left.name='KDWingLeft';right.name='KDWingRight';left.position.x=.08;right.position.x=-.08;root.add(left,right);
 const idx=new Uint16Array(P.count*4),weights=new Float32Array(P.count*4);
 for(let i=0;i<P.count;i++){const x=P.getX(i),w=THREE.MathUtils.smoothstep(Math.abs(x),.055,.29);idx.set([0,x>0?1:2,0,0],i*4);weights.set([1-w,w,0,0],i*4)}
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(idx,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
 const m=new THREE.SkinnedMesh(geo,mat);m.name='KDBackWings';m.add(root);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton([root,left,right]));m.frustumCulled=false;
 const scene=new THREE.Group();scene.add(m);return scene;
}
async function kdWingAsset(tier){const w=KD_WING_TYPES[tier];if(!w)return null;if(!KD_WING_RIGS.has(tier)){const p=kdLoadMeshy(w.id).then(g=>kdWingRig(g,w.width));KD_WING_RIGS.set(tier,p);p.catch(()=>KD_WING_RIGS.delete(tier))}return KD_WING_RIGS.get(tier)}
function kdWingDetach(actor){if(!actor?.kdWings)return;const w=actor.kdWings;w.obj?.removeFromParent();w.obj?.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()});actor.kdWings=null}
function kdWingFrame(actor){
 const o=actor.obj,bone=n=>o.getObjectByName('mixamorig'+n)||o.getObjectByName(n),s=bone('Spine2')||bone('Spine1')||bone('Spine'),n=bone('Neck'),l=bone('LeftArm'),r=bone('RightArm');
 o.updateWorldMatrix(true,true);const rootQ=o.getWorldQuaternion(new THREE.Quaternion()),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
 if(!s)return {position:V(0,1.28,-.19),rotation:new THREE.Quaternion()};
 const c=s.getWorldPosition(V()),up=n?n.getWorldPosition(V()).sub(c).normalize():V(0,1,0).applyQuaternion(rootQ);
 let side=l&&r?l.getWorldPosition(V()).sub(r.getWorldPosition(V())).normalize():V(1,0,0).applyQuaternion(rootQ);side.addScaledVector(up,-side.dot(up)).normalize();
 if(side.lengthSq()<.5)side=V(1,0,0).applyQuaternion(rootQ);
 let front=side.clone().cross(up).normalize();if(front.dot(V(0,0,1).applyQuaternion(rootQ))<0){side.negate();front.negate()}
 const u=front.clone().cross(side).normalize(),rot=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,u,front));
 // Fit each character's own shoulder/back thickness (armor, body shape)
 // once, from its animated skin, and then track the calibrated spine.
 if(!Number.isFinite(actor.kdWingClearance)){
  const depths=[],v=V();o.traverse(m=>{if(!m.isSkinnedMesh||m.name==='KDBackWings')return;const attr=m.geometry.attributes.position,step=Math.max(1,Math.floor(attr.count/7000));for(let i=0;i<attr.count;i+=step){m.getVertexPosition(i,v);m.localToWorld(v);v.sub(c);if(Math.abs(v.dot(u)-.055)<.17&&Math.abs(v.dot(side))<.23)depths.push(-v.dot(front))}});
  depths.sort((a,b)=>a-b);actor.kdWingClearance=depths.length>16?THREE.MathUtils.clamp(depths[Math.floor(depths.length*.94)]+.035,.16,.31):.19;
 }
 const pos=c.addScaledVector(u,.055).addScaledVector(front,-actor.kdWingClearance);
 return{position:o.worldToLocal(pos),rotation:rootQ.invert().multiply(rot)}
}
function kdWingPose(actor,dt,movement=0){
 const w=actor?.kdWings;if(!w?.obj)return;const frame=kdWingFrame(actor);w.obj.position.copy(frame.position);w.obj.quaternion.copy(frame.rotation);w.age+=Math.max(0,Math.min(.1,dt));
 w.motion+=(THREE.MathUtils.clamp(movement,0,1)-w.motion)*(1-Math.exp(-dt*5));const t=w.age,roll=.028*Math.sin(t*2.25)+w.motion*.040*Math.sin(t*7.1),fold=.035*Math.sin(t*2.25+.6)+w.motion*.072*Math.sin(t*7.1+.4);w.left.rotation.set(.015,fold,roll);w.right.rotation.set(.015,-fold,-roll)
}
let kdWingSeq=0,kdWingWanted=null;
function kdSyncWings(dt){
 const actor=me,tier=P.eq?.kanat?.tier,valid=actor&&Number.isInteger(tier)&&KD_WING_TYPES[tier],key=valid?tier:null;
 if(!actor){kdWingWanted=null;return}
 if(actor.kdWings?.tier!==key){
  if(actor.kdWings)kdWingDetach(actor);
  if(key!==null&&(kdWingWanted?.actor!==actor||kdWingWanted.tier!==key)){
   const seq=++kdWingSeq;kdWingWanted={actor,tier:key};kdWingAsset(key).then(g=>{
    if(seq!==kdWingSeq||me!==actor||P.eq?.kanat?.tier!==key||!g)return;
    const obj=SkeletonUtils.clone(g);actor.obj.add(obj);actor.kdWings={tier:key,obj,left:obj.getObjectByName('KDWingLeft'),right:obj.getObjectByName('KDWingRight'),age:0,motion:0};kdWingPose(actor,0,0);
   }).catch(e=>{if(seq===kdWingSeq){log('Kanat modeli yüklenemedi.','#ff8a70');console.warn(e)}})
  }else if(key===null&&kdWingWanted){kdWingWanted=null;++kdWingSeq}
 }
 if(actor.kdWings)kdWingPose(actor,dt,moving?1:0)
}
{const old=update;update=function(dt){old(dt);kdSyncWings(dt)}}
{const old=backToSelect;backToSelect=function(){++kdWingSeq;kdWingWanted=null;kdWingDetach(me);return old()}}
