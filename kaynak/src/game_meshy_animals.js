/* User-supplied Meshy creatures. Small shared meshes are auto-rigged once;
   every spawned instance has its own skeleton and bounded animation mixer. */
const KD_MESHY_ANIMALS=Object.freeze({
 cat_grey:{yaw:0,sit:true},cat_real:{yaw:0},cat_goose:{yaw:-Math.PI/2},
 rabbit:{yaw:0,sit:true},pig:{yaw:0},fox:{yaw:0},ram_curly:{yaw:0},saber:{yaw:0}
});
const KD_MESHY_ASSETS=new Map(),KD_MESHY_RIGS=new Map();
async function kdLoadMeshy(id){
 if(!/^[a-z_]+$/.test(id))throw Error('Invalid model name');
 if(!KD_MESHY_ASSETS.has(id)){
  const promise=(async()=>{const r=await cachedFetch('assets/meshy/'+id+'.glb');if(!r.ok)throw Error('Model '+id+': '+r.status);const b=await r.arrayBuffer();return await new Promise((ok,fail)=>gltfL.parse(b,'',ok,fail))})();
  KD_MESHY_ASSETS.set(id,promise);promise.catch(()=>KD_MESHY_ASSETS.delete(id));
 }
 return KD_MESHY_ASSETS.get(id)
}
function kdMeshyGeometry(g,yaw=0){
 let src=null;g.scene.traverse(o=>{if(!src&&o.isMesh)src=o});if(!src)throw Error('Missing mesh');
 g.scene.updateMatrixWorld(true);const geo=src.geometry.clone();geo.applyMatrix4(src.matrixWorld);geo.rotateY(yaw);geo.computeBoundingBox();
 const box=geo.boundingBox,center=box.getCenter(new THREE.Vector3());geo.translate(-center.x,-box.min.y,-center.z);geo.scale(1/Math.max(.01,box.max.y-box.min.y),1/Math.max(.01,box.max.y-box.min.y),1/Math.max(.01,box.max.y-box.min.y));geo.computeBoundingBox();return {geo,mat:src.material,box:geo.boundingBox};
}
function kdRigAnimal(g,opts={}){
 const {geo,mat,box}=kdMeshyGeometry(g,opts.yaw||0),P=geo.attributes.position,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=THREE.MathUtils.clamp;
 const halfX=Math.max(.06,box.max.x),halfZ=Math.max(.10,box.max.z),bones=[];
 function bone(name,parent,point){const b=new THREE.Bone();b.name=name;b.position.copy(point);if(parent)parent.add(b);bones.push(b);return b}
 const root=bone('KDAnimalRoot',null,V(0,.42,0)),body=bone('KDAnimalBody',root,V(0,.17,0)),head=bone('KDAnimalHead',body,V(0,.13,halfZ*.42)),tail=bone('KDAnimalTail',body,V(0,-.03,-halfZ*.64));
 const legs=[];
 for(let zsign of [1,-1])for(let xsign of [1,-1]){
  // Average actual low vertices in each quadrant. Use model proportions
  // rather than stretching the same four-legged skeleton over every animal.
  let sx=0,sz=0,n=0;
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(y<(opts.sit?.20:.24)&&x*xsign>halfX*.10&&z*zsign>halfZ*.08){sx+=x;sz+=z;n++}}
  const x=n?sx/n:xsign*halfX*.59,z=n?sz/n:zsign*halfZ*.49,hy=opts.sit?.38:.52,ky=opts.sit?.18:.25;
  const upper=bone('KDLeg_'+legs.length,body,V(x,hy-.59,z)),lower=bone('KDKnee_'+legs.length,upper,V(0,ky-hy,zsign*.025));
  legs.push({upper,lower,x,z,hy,ky,ix:bones.indexOf(upper),il:bones.indexOf(lower),phase:(xsign*zsign>0?0:Math.PI)})
 }
 const ids=new Uint16Array(P.count*4),weights=new Float32Array(P.count*4),smooth=(a,b,v)=>THREE.MathUtils.smoothstep(v,a,b);
 for(let i=0;i<P.count;i++){
  const x=P.getX(i),y=P.getY(i),z=P.getZ(i);let leg=legs[0],dist=Infinity;
  for(const l of legs){const d=((x-l.x)/Math.max(.065,halfX))**2+((z-l.z)/Math.max(.12,halfZ))**2;if(d<dist){dist=d;leg=l}}
  const limb=(1-smooth(leg.hy-.13,leg.hy+.10,y))*(1-smooth(.35,2.8,dist)),knee=1-smooth(leg.ky-.10,leg.ky+.14,y);
  const h=smooth(halfZ*.26,halfZ*.82,z)*smooth(.40,.77,y),t=(1-smooth(-halfZ*.98,-halfZ*.63,z))*smooth(.22,.58,y);
  const tip=Math.max(h,t)*(1-limb),off=4*i;ids.set([1,leg.ix,leg.il,h>t?2:3],off);weights.set([Math.max(0,1-limb-tip),limb*(1-knee),limb*knee,tip],off)
 }
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(ids,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
 const mesh=new THREE.SkinnedMesh(geo,mat);mesh.name='KDAnimalMesh';mesh.add(root);mesh.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));mesh.frustumCulled=false;
 const scene=new THREE.Group();scene.add(mesh);const clips=[];
 const baseBody=body.position.clone(),baseRoot=root.position.clone(),quat=(x,y=0,z=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z)).toArray();
 function make(name,d,fn,loop=false){
  const steps=Math.ceil(d*24),times=Array.from({length:steps+1},(_,i)=>d*i/steps),bodyPos=[],rootPos=[],trackBones=[root,body,head,tail,...legs.flatMap(l=>[l.upper,l.lower])],qs=trackBones.map(()=>[]);
  for(const tm of times){const u=tm/d,k=fn(u),{lift=0,forward=0,rootPitch=0,fall=0,lean=0,headPitch=0,tailSwing=0,phase=0,stride=0,kick=0}=k;
   bodyPos.push(baseBody.x,baseBody.y+lift,baseBody.z+forward);rootPos.push(baseRoot.x,baseRoot.y-(Math.abs(fall)*.15),baseRoot.z);
   qs[0].push(...quat(rootPitch,0,fall));qs[1].push(...quat(lean,0,Math.sin(phase)*stride*.035));qs[2].push(...quat(headPitch,0,0));qs[3].push(...quat(0,tailSwing,.07*tailSwing));
   legs.forEach((l,j)=>{const a=Math.sin(phase+l.phase),upper=a*stride+(j<2?kick:0),bend=Math.max(0,-a)*stride*.65;qs[4+j*2].push(...quat(upper));qs[5+j*2].push(...quat(bend));})
  }
  const tracks=[new THREE.VectorKeyframeTrack(body.name+'.position',times,bodyPos),new THREE.VectorKeyframeTrack(root.name+'.position',times,rootPos),...trackBones.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,qs[i]))];
  const clip=new THREE.AnimationClip(name,d,tracks);clip.userData={kdAnimal:true};clips.push(clip)
 }
 make('idle',2.8,u=>({lift:.008*Math.sin(u*Math.PI*2),headPitch:.045*Math.sin(u*2*Math.PI),tailSwing:.07*Math.sin(u*2*Math.PI)}),true);
 for(const [name,d,amp] of [['walk',.72,.27],['run',.49,.53]])make(name,d,u=>{const p=u*Math.PI*2;return{phase:p,stride:opts.sit?amp*.47:amp,lift:opts.sit?Math.max(0,Math.sin(p))*.085:(1-Math.cos(p*2))*.018,lean:opts.sit?Math.sin(p)*.09:Math.sin(p*2)*.035,headPitch:-Math.sin(p*2)*.035,tailSwing:Math.sin(p)*.17}},true);
 for(const [name,d,amp] of [['atk1',.82,1],['atk2',.92,1.1],['atk3',1.16,1.4]])make(name,d,u=>{const w=Math.sin(Math.PI*u),hit=Math.sin(Math.PI*Math.min(1,Math.max(0,(u-.26)/.50)));return{forward:Math.max(0,hit)*.14*amp,lift:Math.max(0,hit)*.045,lean:Math.sin(Math.PI*2*u)*.13*amp,headPitch:-Math.sin(Math.PI*2*u)*.24*amp,kick:w*.26,tailSwing:w*.22}});
 make('hit',.38,u=>({lean:-.16*Math.sin(Math.PI*u),forward:-.055*Math.sin(Math.PI*u),headPitch:.13*Math.sin(Math.PI*u)}));
 make('roar',.9,u=>({headPitch:-.34*Math.sin(Math.PI*u),lift:.025*Math.sin(Math.PI*u),tailSwing:.15*Math.sin(Math.PI*u)}));
 make('death',1.1,u=>({fall:Math.PI*.49*THREE.MathUtils.smoothstep(u,0,1),headPitch:.08*u}));
 return {scene,animations:clips,userData:{kdMeshyAnimal:true}};
}
async function kdLoadAnimal(id){if(!KD_MESHY_RIGS.has(id)){const p=kdLoadMeshy(id).then(g=>kdRigAnimal(g,KD_MESHY_ANIMALS[id]));KD_MESHY_RIGS.set(id,p);p.catch(()=>KD_MESHY_RIGS.delete(id))}return KD_MESHY_RIGS.get(id)}
// Retired horses are no longer offered or loaded. Refund ownership once, before the normal character save.
{const old=loadChar;loadChar=function(id){if(id.startsWith('kd_')&&KD_MESHY_ANIMALS[id.slice(3)])return kdLoadAnimal(id.slice(3));return old(id)}}
function kdRetireHorses(p){
 const prices={ivory:18000,warhorse:32000},retired=id=>Object.hasOwnProperty.call(prices,id),owned=Array.isArray(p.mounts)?p.mounts:[];
 const refund=[...new Set(owned)].reduce((sum,id)=>sum+(retired(id)?prices[id]:0),0);
 p.mounts=owned.filter(id=>!retired(id));if(retired(p.mnt))p.mnt=p.mounts.find(id=>MOUNTS[id])||null;if(retired(p.ride))p.ride=null;
 if(refund)p.gold=(Number(p.gold)||0)+refund;
 return refund;
}
{const old=migrateP;migrateP=function(){old();kdRetireHorses(P)}}
// The supplied workshop is a sheet of disconnected props, not a building.
 // Extract discrete objects from the sheet so nothing floats in front of the forge.
function kdSmithPiece(geo,x0,x1,y0,y1){
 const p=geo.attributes.position,index=geo.index,tri=[];
 for(let i=0;i<index.count;i+=3){const v=[index.getX(i),index.getX(i+1),index.getX(i+2)];if(v.every(j=>p.getX(j)>=x0&&p.getX(j)<=x1&&p.getY(j)>=y0&&p.getY(j)<=y1))tri.push(...v)}
 if(tri.length<30)return null;
 const out=new THREE.BufferGeometry(),map=new Map(),indices=[],attrs={position:[],normal:[],uv:[]};
 for(const j of tri){if(!map.has(j)){map.set(j,map.size);for(const [key,a] of Object.entries(attrs)){const v=geo.attributes[key];for(let k=0;k<v.itemSize;k++)a.push(v.array[j*v.itemSize+k])}}indices.push(map.get(j))}
 for(const [key,a] of Object.entries(attrs))out.setAttribute(key,new THREE.Float32BufferAttribute(a,geo.attributes[key].itemSize));out.setIndex(indices);out.computeBoundingBox();const b=out.boundingBox,c=b.getCenter(new THREE.Vector3());out.translate(-c.x,-b.min.y,-c.z);return out
}
{const old=buildVillage;buildVillage=async function(){await old();try{
 const b=CITY.b.demirci;if(!b)return;const g=await kdLoadMeshy('smith_tools'),{geo,mat}=kdMeshyGeometry(g);
 const pieces=[[-.50,-.265,.70,1.01,.82],[-.26,.015,.70,1.01,.78]];
 for(let i=0;i<pieces.length;i++){const [x0,x1,y0,y1,h]=pieces[i],part=kdSmithPiece(geo,x0,x1,y0,y1);if(!part)continue;part.computeBoundingBox();const height=part.boundingBox.max.y-part.boundingBox.min.y;if(height<.05)continue;const m=new THREE.Mesh(part,mat);m.name='kd_smith_tools_'+i;m.scale.setScalar(h/height);const off=3.6+i*1.35,x=b.door[0]+Math.cos(b.ry)*off,z=b.door[1]-Math.sin(b.ry)*off;m.position.set(x,gY(x,z)+.04,z);m.rotation.y=b.ry;m.castShadow=true;m.receiveShadow=true;scene.add(m)}geo.dispose();
 }catch(e){console.warn('Demirci atölye modeli yüklenemedi',e)}}}
