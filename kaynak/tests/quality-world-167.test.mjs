import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import * as THREE from 'three';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8'),part=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert.ok(i>=0&&j>i);return s.slice(i,j)};
const city=read('../src/game_city3.js'),atlas=read('../src/game_yelkor_atlas.js'),pre=read('../base_pre.js'),starter=read('../src/game_yelkor_starter.js'),cls=read('../src/game_cls.js'),audio=read('../src/game_audio.js');
test('physical stone slabs are deterministic, upward-facing, terrain following, capped and not overlapping',()=>{
 const f=new Function('lerp',part(city,'function kdYelkorSlabData','function kdYelkorSlabs')+';return kdYelkorSlabData')((a,b,t)=>a+(b-a)*t);
 const V={x:-70,z:30},H=(x,z)=>42+x*.002+z*.005,mesh=f(V,H);
 assert.deepEqual(mesh,f(V,H));assert.ok(mesh.ix.length/3>5000&&mesh.ix.length/3<16000);
 assert.equal(mesh.pos.length,mesh.col.length);assert.equal(mesh.pos.length/3*2,mesh.uv.length);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(mesh.pos,3));g.setIndex(mesh.ix);g.computeVertexNormals();
 const a=g.attributes.position,n=g.attributes.normal;assert.ok(a.array.every(Number.isFinite));
 for(let i=0;i<a.count;i++){const d=a.getY(i)-H(a.getX(i),a.getZ(i));assert.ok(d>=.0049&&d<=.0361);assert.ok(Math.hypot(a.getX(i)-V.x,a.getZ(i)-V.z)>4.08);assert.ok(n.getY(i)>.22);}
});
test('region gates use actual Yelkor terrain; both post footings outside roads and all arches are walkable',()=>{
 const terrain=read('../src/yelkor_terrain.js'),nav=read('../src/navigation.js'),maps=read('../src/game_maps.js');
 const ctx=vm.createContext({Math,console});
 vm.runInContext(part(pre,'function hash(','/* YELKOR_TERRAIN */')+terrain+`
 const COL=[];let walkable;
 function deckY(x,z){let y=-1e9;for(const b of YELKOR_BRIDGES)if(Math.abs(x-b.cx)<=b.half&&Math.abs(z-b.z)<=b.w){const u=(x-b.cx)/b.half;y=Math.max(y,b.y0+b.rise*(1-u*u))}return y}
 const isWater=(x,z,h)=>Math.abs(x-riverX(z))<30&&h<waterY(z)+.25;
 `+nav+part(maps,'let COLG=null','// ---- Tepegöz ve arenası')+part(atlas,'const YELKOR_WAYMARKS=','const YELKOR_GATE_POINTS=')+part(atlas,'const kdGateRoads=','function kdRegionGate'),ctx);
 const sites=vm.runInContext(`YELKOR_WAYMARKS.filter(m=>kdGateRoads.has(m.road)).map(m=>{const r=YELKOR_ROADS.find(r=>r.id===m.road),s=kdGateSite(r,m.i);return {label:m.label,ok:!!s,clear:s&&s.posts.every(([x,z])=>yelkorRoadClearance(x,z,2.55))&&walkable(s.x,s.z),s}})`,ctx);
 console.log('Gate sites:',sites.map(s=>[s.label,s.ok,s.clear]));assert.equal(sites.filter(s=>s.ok).length,6);assert.ok(sites.every(s=>!s.ok||s.clear));assert.ok(sites.find(s=>s.label==='SÖĞÜT OVASI').ok);
});
test('spatial neighborhood and steering preserve speed, avoid crowds, and retain remote simulation boundary',()=>{
 const E=(x,z)=>({x,z,hx:x,hz:z,starter:true,kind:'mob',size:1}),e=E(0,0),peer=E(.6,1),far=E(60,60),dead={...E(-.5,1),dead:true},ents=[e,peer,far,dead];
 const kit=new Function('ents','sizeOf', 'let frameN=1;'+part(starter,'const KD_MOB_GRID=','function starterMove')+';return {near:kdStarterNeighbors,steer:kdMobSteer,next:()=>frameN++}')(ents,o=>o.size);
 assert.deepEqual(kit.near(e),[peer]);const [x,z]=kit.steer(e,0,1,kit.near(e));assert.ok(x<0&&z>0&&Math.abs(Math.hypot(x,z)-1)<1e-7);
 peer.x=90;kit.next();assert.deepEqual(kit.near(e),[]);assert.deepEqual(kit.steer(e,0,1,[]),[0,1]);
 assert.match(pre,/if\(!kdFollowHunt\(e,dt\)\)updMob\(e,dt\)/);
});
test('face weighting only follows head and neck, and material program preserves texture and geometric normals',()=>{
 const a=new THREE.BufferGeometry();
 a.setAttribute('skinIndex',new THREE.Uint16BufferAttribute([0,1,2,3,1,0,2,3,2,0,1,3],4));a.setAttribute('skinWeight',new THREE.Float32BufferAttribute([.8,.2,0,0,.6,.4,0,0,1,0,0,0],4));
 const g={scene:{traverse:fn=>fn({isSkinnedMesh:true,geometry:a,skeleton:{bones:['Head','Neck','LeftHand','Spine'].map(name=>({name}))}})},userData:{}};
 const f=new Function('THREE',part(cls,'const KD_FACE_EYES=','// Keep face shading soft')+';return {weights:kdFaceWeight,material:kdNaturalFaceMaterial}')(THREE);
 assert.equal(f.weights(g),2);const w=a.attributes.kdFaceWeight.array;assert.ok(w[0]>.9&&w[1]>.7&&w[2]===0);
 const mat=f.material(new THREE.MeshStandardMaterial()),sh={uniforms:{},vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader};
 mat.onBeforeCompile(sh);assert.match(sh.fragmentShader,/kdFaceSkin/);assert.match(sh.fragmentShader,/metalnessFactor\*=1\.-kdFaceSkin/);assert.match(sh.fragmentShader,/#include <map_fragment>/);
});
test('wood resonances are distinct original short bounded signals with a short decay and no downloads',()=>{
 const sample=new Function(part(audio,'function kdWoodSample','function kdWoodImpact')+';return kdWoodSample')(),n=7680,a=sample(new Float32Array(n),48000,17),b=sample(new Float32Array(n),48000,20);
 assert.notDeepEqual(a,b);assert.ok(a.every(Number.isFinite));assert.ok(a.some(x=>Math.abs(x)>.15)&&Math.max(...a.map(Math.abs))<1);assert.ok(Math.max(...a.slice(-1500).map(Math.abs))<.03);
});
test('all four supplied textured character meshes have local eyelid geometry, bounded movement and natural blink timing',()=>{
 const f=new Function('THREE',part(cls,'const KD_FACE_EYES=','// Keep face shading soft')+';return {eyes:KD_FACE_EYES,delta:kdBlinkDelta,amount:kdBlinkAmount}')(THREE);
 for(const [id,c] of Object.entries({war:'warrior',mag:'mage',spi:'spirit',nin:'ninja'})){
  const raw=fs.readFileSync(new URL('../../oyun/assets/chars/meshy_'+c+'.glb',import.meta.url)),len=raw.readUInt32LE(12),j=JSON.parse(raw.subarray(20,20+len)),a=j.accessors[j.meshes[0].primitives[0].attributes.POSITION],b=j.bufferViews[a.bufferView],start=28+len+(b.byteOffset||0)+(a.byteOffset||0),stride=b.byteStride||12;let hits=0,maximum=0;
  for(let i=0;i<a.count;i++){const base=start+i*stride,xyz=[0,4,8].map(q=>raw.readFloatLE(base+q)),delta=f.delta(...xyz,f.eyes[id]);if(Math.abs(delta)>.00015){hits++;assert.ok(Math.abs(xyz[1]-f.eyes[id][2])<.021&&Math.abs(xyz[0])<.060);maximum=Math.max(maximum,Math.abs(delta));}}
  console.log(c,hits,maximum);assert.ok(hits>15&&hits<650&&maximum<.012&&maximum>.003);
 }
 assert.equal(f.amount(.099,0),1);assert.equal(f.amount(.24,0),0);assert.ok(f.amount(.045,0)>.2&&f.amount(.16,0)<1);
});
test('new creature material preserves authored textures, four-step phase differs from run/hop and damage text eases within lifetime',()=>{
 const src=read('../src/game_meshy_animals.js'),api=new Function('THREE',part(src,'function kdAnimalLegPhase','function kdRigAnimal')+part(src,'function kdNaturalCreatureMaterial','async function kdLoadAnimal')+';return {phase:kdAnimalLegPhase,mat:kdNaturalCreatureMaterial}')(THREE);
 assert.equal(new Set([0,1,2,3].map(j=>api.phase(j,'walk',false,0))).size,4);
 assert.equal(new Set([0,1,2,3].map(j=>api.phase(j,'run',true,0))).size,2);
 const original=new THREE.MeshStandardMaterial({map:new THREE.Texture(),metalness:.5,roughness:.3,emissiveIntensity:2}),n=api.mat(original);
 assert.equal(n.map,original.map);assert.equal(n.metalness,0);assert.ok(n.roughness>=.82&&n.emissiveIntensity===0&&original.metalness===.5);
 const motion=new Function(part(pre,'function kdDamageMotion','function pop')+';return kdDamageMotion')();
 assert.ok(motion(.1,true).scale>motion(.1,false).scale);assert.ok(motion(.8,false).rise>motion(.4,false).rise);
 assert.equal(motion(.2,false).alpha,1);assert.ok(motion(1.1,false).alpha<1e-9);
});
test('static batches retain one material batch inside town but use separate cull bounds for distant regions',async()=>{
 const {mergeGeometries}=await import('three/addons/utils/BufferGeometryUtils.js'),VILLAGE={x:0,z:0,r:80},scene=new THREE.Scene(),mat=new THREE.MeshStandardMaterial();
 for(const x of [0,48,250,400]){const m=new THREE.Mesh(new THREE.BoxGeometry(3,3,3),mat);m.position.x=x;m.userData.st=true;scene.add(m)}
 const f=new Function('THREE','mergeGeometries','scene','VILLAGE',part(pre,'function kdStaticChunk','/* ---------------- Zindan')+';return mergeStatic')(THREE,mergeGeometries,scene,VILLAGE);
 assert.equal(f(),3);assert.equal(scene.children.length,3);const town=scene.getObjectByName('KDStatic_town');assert.ok(town.geometry.boundingBox.max.x<51);assert.ok(scene.children.filter(m=>m!==town).every(m=>m.geometry.boundingSphere.radius<3));
});
