import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import * as THREE from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url)),animal=read('../src/game_beast_moves.js').toString()+read('../src/game_beast_rig.js').toString()+read('../src/game_meshy_animals.js').toString(),wing=read('../src/game_wings.js').toString();
const animalCode=animal.slice(0,animal.indexOf('// Retired horses')),wingCode=wing.slice(0,wing.indexOf('let kdWingSeq='));
const api=new Function('THREE','TYPES','SLOTS','SkeletonUtils',animalCode+wingCode+';return {animals:KD_MESHY_ANIMALS,rig:kdRigAnimal,wingRig:kdWingRig,wingFrame:kdWingFrame,wingPose:kdWingPose,wingDetach:kdWingDetach,wingTypes:KD_WING_TYPES}')(THREE,{},[],{clone});
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
function stripTextures(b){const l=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+l)),bin=b.subarray(28+l);for(const m of j.meshes)for(const p of m.primitives)delete p.material;for(const k of ['materials','textures','images','samplers'])delete j[k];let data=Buffer.from(JSON.stringify(j));data=Buffer.concat([data,Buffer.alloc((4-data.length%4)%4,32)]);const h=Buffer.alloc(20),bh=Buffer.alloc(8);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+data.length+bin.length,8);h.writeUInt32LE(data.length,12);h.writeUInt32LE(0x4e4f534a,16);bh.writeUInt32LE(bin.length,0);bh.writeUInt32LE(0x004e4942,4);return Buffer.concat([h,data,bh,bin])}
async function model(id){const raw=read('../../oyun/assets/meshy/'+(id==='fox'?'red_fox':id)+'.glb'),b=stripTextures(raw);assert.ok(raw.length<(id==='fox'?3300000:id.startsWith('forest_')?2100000:1500000),id);return await new Promise((r,j)=>loader.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'',r,j))}
test('all ten creature models are real optimized models with valid locomotion and separate cloned skeletons',async()=>{
 assert.equal(Object.keys(api.animals).length,31);
 for(const id of ['forest_bobcat','cat_ginger','horse_ivory','horse_war','lynxwolf','wolf','ram_regal','ember'])assert.ok(!api.animals[id],id);
 for(const [id,o] of Object.entries(api.animals)){
  const g=await model(id),a=api.rig(g,o),m=a.scene.children[0],p=m.geometry.attributes.position,w=m.geometry.attributes.skinWeight;assert.ok(p.count>100,id);assert.ok(a.animations.length===(o.profile==='beast'?a.animations.filter(c=>/^atk/.test(c.name)).length+8:id==='saber'?10:11),id+' animations '+a.animations.length);assert.ok(a.animations.some(c=>c.name==='idle_bak')&&(id==='saber'||a.animations.some(c=>c.name==='idle_ot')),id+' bekleme klipleri');assert.ok(m.geometry.index.count/3<(id==='fox'?27000:id.startsWith('forest_')?31000:o.profile==='beast'?22500:13000),id);assert.equal(m.skeleton.bones.length,id==='saber'?20:o.profile==='beast'?19:12,id);
  for(let i=0;i<w.count;i++){assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-5,id)}
  const b=clone(a.scene),m2=b.children[0];assert.notEqual(m2.skeleton,m.skeleton);const mix=new THREE.AnimationMixer(b);const run=a.animations.find(c=>c.name==='run');mix.clipAction(run).play();mix.setTime(run.duration*.25);b.updateMatrixWorld(true);
  assert.ok(m2.skeleton.bones.some(b=>Math.abs(b.rotation.x)>.08),id+' moving bones');assert.ok(m2.skeleton.bones.every(b=>b.quaternion.toArray().every(Number.isFinite)),id);
 }
});
test('yeni hayvanlar dururken dört bacağı da modelin düz duruşunda kalır, yere basan ön diz kırılmaz',async()=>{
 for(const [id,o] of Object.entries(api.animals)){if(o.profile!=='beast')continue;const a=api.rig(await model(id),o),bend=(clip,u,j)=>{const c=a.animations.find(c=>c.name===clip),t=c.tracks.find(t=>t.name==='KDKnee_'+j+'.quaternion'),i=Math.round(u*(t.times.length-1))*4;return 2*Math.acos(Math.min(1,Math.abs(t.values[i+3])))};
  for(const j of [0,1,2,3])for(const u of [0,.3,.7])assert.ok(bend('idle',u,j)<.001,id+' idle');
  const atk=a.animations.filter(c=>/^atk/.test(c.name));assert.ok(atk.length>=3&&atk.some(c=>c.name==='atk3'),id);
  assert.equal(new Set(atk.map(c=>c.userData.kdMove)).size,atk.length,id+' her saldırı ayrı');
  for(const c of atk){assert.ok(c.userData.kdHit>.2&&c.userData.kdHit<c.duration*.7,id+c.name);const t=c.tracks.find(t=>t.name==='KDAnimalRoot.quaternion').values;assert.ok(Math.abs(Math.abs(t.at(-1))-1)<.02,id+c.name+' başladığı yöne döner')}
 }
});
test('all three wing models have a two-sided skinned mount, stable spine attachment and disposal',async()=>{
 const actor={obj:new THREE.Group()};const spine=new THREE.Bone(),neck=new THREE.Bone(),L=new THREE.Bone(),R=new THREE.Bone();spine.name='mixamorigSpine2';spine.position.set(0,1.25,0);neck.name='mixamorigNeck';neck.position.set(0,.25,0);L.name='mixamorigLeftArm';L.position.set(.2,.10,0);R.name='mixamorigRightArm';R.position.set(-.2,.10,0);spine.add(neck,L,R);actor.obj.add(spine);
 for(const [i,w] of api.wingTypes.entries()){const g=await model(w.id),scene=api.wingRig(g,w.width),obj=clone(scene),m=obj.children[0],weight=m.geometry.attributes.skinWeight;assert.ok(m.isSkinnedMesh);m.geometry.computeBoundingBox();assert.ok(Math.abs(m.geometry.boundingBox.getSize(new THREE.Vector3()).x-w.width)<.01);let left=0,right=0;for(let j=0;j<weight.count;j++)if(weight.getY(j)>.9){const k=m.geometry.attributes.skinIndex.getY(j);if(k===1)left++;else if(k===2)right++}assert.ok(left>100&&right>100);
 actor.obj.add(obj);actor.kdWings={tier:i,obj,left:obj.getObjectByName('KDWingLeft'),right:obj.getObjectByName('KDWingRight'),age:0,motion:0};api.wingPose(actor,.1,0);assert.ok(obj.position.z<-.16);const p=obj.position.clone(),q=obj.quaternion.clone();spine.rotation.x=.18;for(let k=0;k<20;k++)api.wingPose(actor,.05,1);assert.ok(q.angleTo(obj.quaternion)>.04);assert.ok(p.distanceTo(obj.position)<.20);assert.ok(Math.abs(actor.kdWings.left.rotation.y)<.12);assert.ok(Math.abs(actor.kdWings.left.rotation.y+actor.kdWings.right.rotation.y)<1e-8);api.wingDetach(actor);assert.equal(obj.parent,null);spine.rotation.x=0;
 }
});

test('retired mount ownership refunds purchase once and selects a valid remaining mount',()=>{
 const code=animal.slice(animal.indexOf('function kdRetireHorses('),animal.indexOf('{const old=migrateP;'));
 const retire=new Function('MOUNTS',code+';return kdRetireHorses;')({donkey:{},bear:{}});
 const p={mounts:['ivory','warhorse','ivory','donkey'],mnt:'warhorse',ride:'ivory',gold:100};
 assert.equal(retire(p),50000);assert.deepEqual(p,{mounts:['donkey'],mnt:'donkey',ride:null,gold:50100});
 assert.equal(retire(p),0);assert.equal(p.gold,50100);
 const q={mounts:['ivory'],mnt:'ivory',ride:'ivory',gold:0};assert.equal(retire(q),18000);assert.equal(q.mnt,null);assert.equal(q.ride,null);
});

test('saber anatomy has a rigid skull, independent support paws, and authored contact frames',async()=>{
 const a=api.rig(await model('saber'),api.animals.saber),m=a.scene.children[0],p=m.geometry.attributes.position;
 const verts=Array.from({length:p.count},(_,i)=>new THREE.Vector3().fromBufferAttribute(p,i));
 const face=verts.map((v,i)=>v.z>.68?i:-1).filter(i=>i>=0);assert.ok(face.length>80);
 const r=face[0],s=face.reduce((best,i)=>verts[r].distanceTo(verts[i])>verts[r].distanceTo(verts[best])?i:best,r);
 const root=a.scene,clips=a.animations,clip=n=>clips.find(c=>c.name===n),mixer=new THREE.AnimationMixer(root),paw=name=>root.getObjectByName('KDSaber_'+name+'_Paw');
 const check=(n,t)=>{mixer.stopAllAction();const c=clip(n),act=mixer.clipAction(c);act.reset().setLoop(THREE.LoopOnce,1);act.clampWhenFinished=true;act.play();mixer.setTime(t);root.updateMatrixWorld(true);m.skeleton.update();
  const posed=verts.map((_,i)=>m.getVertexPosition(i,new THREE.Vector3()));assert.ok(posed.every(v=>v.toArray().every(Number.isFinite)));
  assert.ok(Math.abs(posed[r].distanceTo(posed[s])-verts[r].distanceTo(verts[s]))<.0002,n+' skull deformation');
  assert.ok(Math.min(...posed.map(p=>p.y))>-.045,n+' ground penetration');
  return {left:paw('ForeL').getWorldPosition(new THREE.Vector3()),right:paw('ForeR').getWorldPosition(new THREE.Vector3()),height:root.getObjectByName('KDSaber_Root').position.y};
 };
 for(const c of clips){for(let i=0;i<=8;i++)check(c.name,c.duration*i/8)}
 const idle=check('idle',0),wind=check('atk1',.23),claw=check('atk1',.46),bite=check('atk2',.53),pounce=check('atk3',.50);
 assert.ok(wind.left.y>idle.left.y+.20);assert.ok(claw.left.z>idle.left.z+.30);assert.ok(claw.left.x>idle.left.x+.10);
 assert.ok(pounce.height>idle.height+.17);assert.ok(pounce.right.y>idle.right.y+.20);
 assert.ok(bite.right.z>idle.right.z+.17);assert.ok(claw.left.distanceTo(bite.left)>.15);
 for(const [name,t] of [['atk1',.46],['atk2',.53],['atk3',.69]]){const c=clip(name);assert.equal(c.userData.contact,t);assert.ok(c.userData.strikeTrace.every(path=>path.length>=5&&path.every(frame=>frame.p.every(Number.isFinite))));}
});
test('saber damage lands once at contact, supports dodging, cancellation and terrain blocking',()=>{
 const starter=read('../src/game_yelkor_starter.js').toString(),attack=animal.slice(animal.indexOf('const KD_SABER_ATTACKS='),animal.indexOf('function kdRigSaber('));
 const code=starter.slice(starter.indexOf('function kdSaberGaitRate('),starter.indexOf('{const old=updMob;updMob=function(e,dt){'));
 const env=new Function(attack+code+`
 const kdMobKat=()=>1;let P={x:0,y:0,z:1.55},hits=0,blocked=false,safe=false;
 const phases=[],kdSaberVisual=(e,c,a,phase)=>phases.push(phase);
 const H=()=>0,R=()=>1,canBeHit=()=>true,inSafe=()=>safe,moveOk=()=>!blocked,pop=()=>{},playSnd=()=>{},sparkFx=()=>{},hurtMe=()=>++hits;
 function actor(){const an={cur:{},once(n){this.cur={name:n};return KD_SABER_ATTACKS[n].duration}};return{x:0,z:0,face:0,an,state:'chase',dead:false}}
 const c={size:.6,atk:10,sCd:8,spd:4.52};
 return {start:(e,m)=>kdSaberStart(e,c,m),step:(e,dt)=>kdSaberTick(e,c,dt),actor,hits:()=>hits,set:(x,z)=>Object.assign(P,{x,z}),block:v=>blocked=v,safe:v=>safe=v,rate:w=>kdSaberGaitRate(c,w),phases};
 `)();
 const a=env.actor();env.start(a,1);env.step(a,.45);assert.equal(env.hits(),0);env.step(a,.02);assert.equal(env.hits(),1);env.step(a,.7);assert.equal(env.hits(),1);assert.equal(a.kdSaberAtk,null);assert.deepEqual(env.phases,['release','impact']);
 const b=env.actor();env.start(b,1.5);env.set(0,-1);env.step(b,.8);assert.equal(env.hits(),1);env.set(0,1.55);env.step(b,.1);assert.equal(env.hits(),1);
 const c=env.actor();env.start(c,1);c.an.cur={name:'hit'};env.step(c,.6);assert.equal(env.hits(),1);assert.equal(c.kdSaberAtk,null);
 const d=env.actor();env.start(d,1);env.block(true);env.step(d,.6);assert.equal(env.hits(),1);env.block(false);
 const e=env.actor();env.start(e,1.5);env.safe(true);env.step(e,.8);assert.equal(env.hits(),1);env.safe(false);
 const f=env.actor();env.start(f,1.5);env.step(f,.68);assert.equal(env.hits(),1);env.step(f,.02);assert.equal(env.hits(),2);env.step(f,.24);assert.equal(env.phases.at(-1),'land');
 assert.ok(env.rate(true)>0&&env.rate(false)>0);
});
test('creature attack effects follow baked paw paths, render three bands and respect the shared FX budget',async()=>{
 const a=api.rig(await model('saber'),api.animals.saber),source=read('../src/game_yelkor_starter.js').toString(),code=source.slice(source.indexOf('const KD_SABER_TRAIL_FS='),source.indexOf('function kdSaberGaitRate('));
 const created=[],kicks=[],sounds=[],flashes=[];
 const p={x:0,y:0,z:1.6},camera={position:new THREE.Vector3(4,5,7)},renderer={getPixelRatio:()=>1};
 const f=new Function('THREE','P','camera','renderer','created','kicks','sounds','flashes',`
 const KD_FX_VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
 const innerHeight=1080,H=()=>0,VQ=()=>.7,kdFxAdd=(o,life,own,update,opts)=>{created.push({o,life,own,opts});return o};
 const kdMobSes=()=>true,kdImpactKick=k=>kicks.push(k),playSnd=(...s)=>sounds.push(s),flash=(...a)=>flashes.push(a);
 `+code+';return {visual:kdSaberVisual,swipe:kdSaberSwipeFx}')(THREE,p,camera,renderer,created,kicks,sounds,flashes);
 const c={size:.6},e={x:0,z:0},attack=(n)=>({clip:n,face:0,action:{getClip:()=>a.animations.find(c=>c.name===n)}});
 const claw=attack('atk1');f.visual(e,c,claw,'release');assert.equal(created.length,1);
 const g=created[0].o.geometry,trace=claw.action.getClip().userData.strikeTrace[0];assert.equal(g.attributes.position.count,trace.length*6);assert.ok(Array.from(g.attributes.position.array).every(Number.isFinite));assert.equal(created[0].own,true);assert.equal(created[0].opts.priority,1);
 assert.equal(created[0].o.material.blending,THREE.NormalBlending);
 f.visual(e,c,claw,'impact');assert.deepEqual(kicks,['saber']);assert.equal(flashes.length,1);assert.ok(created.at(-1).o.isPoints);
 const heavy=attack('atk3');f.visual(e,c,heavy,'prepare');f.visual(e,c,heavy,'release');f.visual(e,c,heavy,'land');assert.equal(kicks.length,1);f.visual(e,c,heavy,'impact');assert.equal(kicks.at(-1),'saberHeavy');assert.ok(created.every(x=>x.own&&x.life<=.85));
 const before=created.length;f.visual({x:90,z:0},c,claw,'release');assert.equal(created.length,before);
 for(const x of created){x.o.geometry.dispose();x.o.material.dispose()}
});

import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
test('rare fox, bear and boar have animated luminous tips on the torso without changing the base material',async()=>{
 const s=read('../src/game_yelkor_starter.js').toString();
 const api2=Function('THREE','mergeGeometries',s.slice(s.indexOf('const kdRidgeKits'),s.indexOf('{const old=charFor;'))+'return {add:kdLuminousRidge,tick:kdPulseRidges,surface:kdRidgeSurface}')(THREE,mergeGeometries);
 for(const id of ['fox','forest_bear','pig']){
  const g=api.rig(await model(id),api.animals[id]),root=clone(g.scene),o=new THREE.Group();
  o.add(root);root.scale.setScalar(2.4);
  const c={starterId:id,band:2,coat:0,model:'kd_'+id},mat=root.children[0].material;
  api2.add(o,c);assert.ok(!o.getObjectByName('Yelkor_Kristal'));
  c.coat=1;api2.add(o,c);
  const gem=o.getObjectByName('Yelkor_Kristal'),surface=api2.surface(o,5);assert.ok(gem&&surface);assert.match(gem.parent.name,/^KDAnimal(Body|Pelvis)$/);assert.equal(gem.parent,surface.bone);assert.equal(gem.children.length,1);assert.ok(surface.samples.length>=2);assert.ok(surface.samples.every(p=>p.y>.5));assert.equal(root.children[0].material,mat);
  const mix=new THREE.AnimationMixer(root);mix.clipAction(g.animations.find(a=>a.name==='run')).play();
  const frame=t=>{mix.setTime(t);o.updateMatrixWorld(true);api2.tick(t);return [gem.matrixWorld.toArray(),gem.children[0].material.uniforms.pulse.value]};
  const a=frame(.01),b=frame(.21);assert.ok(b[0].every(Number.isFinite));assert.notDeepEqual(a[0],b[0]);assert.notEqual(a[1],b[1]);
 }
});

for(const id of ['forest_bear','forest_bison'])test(id+' muzzle stays rigid in all nine clips',async()=>{
 const a=api.rig(await model(id),api.animals[id]),mesh=a.scene.children[0],p=mesh.geometry.attributes.position;
 const face=[],v=new THREE.Vector3(),ref=new THREE.Vector3();
 for(let i=0;i<p.count;i++)if(p.getZ(i)>.47&&p.getY(i)>.34)face.push(i);
 assert.ok(face.length>150);
 const nose=face.reduce((a,b)=>p.getZ(a)>p.getZ(b)?a:b);
 ref.fromBufferAttribute(p,nose);
 const distances=face.map(i=>ref.distanceTo(v.fromBufferAttribute(p,i)));
 const mix=new THREE.AnimationMixer(a.scene);
 for(const clip of a.animations){
  mix.clipAction(clip).reset().play();
  for(const f of [.18,.39,.65,.87]){
   mix.setTime(clip.duration*f);a.scene.updateMatrixWorld(true);mesh.skeleton.update();
   mesh.getVertexPosition(nose,ref);
   for(let k=0;k<face.length;k+=7)assert.ok(Math.abs(mesh.getVertexPosition(face[k],v).distanceTo(ref)-distances[k])<1e-5,clip.name);
  }
  mix.stopAllAction();
 }
});

test('bütün yeni iskeletlerde burun, ağız ve çene hiçbir harekette esnemez',async()=>{
 for(const [id,o] of Object.entries(api.animals)){if(o.profile!=='beast')continue;const a=api.rig(await model(id),o),mesh=a.scene.children[0],p=mesh.geometry.attributes.position,v=new THREE.Vector3(),ref=new THREE.Vector3();
  let nose=-1;for(let i=0;i<p.count;i++)if(p.getY(i)<o.head[1]+.04&&Math.abs(p.getX(i))<.12&&(nose<0||p.getZ(i)>p.getZ(nose)))nose=i;ref.fromBufferAttribute(p,nose);
  const near=[];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const d=v.distanceTo(ref);if(d<.11&&v.z>o.head[0]+.06)near.push([i,d])}assert.ok(near.length>20,id);
  const mix=new THREE.AnimationMixer(a.scene);let worst=0;for(const clip of a.animations){mix.stopAllAction();mix.clipAction(clip).reset().play();for(const f of [.3,.5,.7]){mix.setTime(clip.duration*f);a.scene.updateMatrixWorld(true);mesh.getVertexPosition(nose,ref);for(let k=0;k<near.length;k+=5)worst=Math.max(worst,Math.abs(mesh.getVertexPosition(near[k][0],v).distanceTo(ref)-near[k][1]))}}
  if(worst>.004)console.log('ESNEME',id,worst.toFixed(4));assert.ok(worst<.012,id+' '+worst)}
});
