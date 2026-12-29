import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url)),animal=read('../src/game_meshy_animals.js').toString();
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
function stripTextures(b){const l=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+l)),bin=b.subarray(28+l);for(const m of j.meshes)for(const p of m.primitives)delete p.material;for(const k of ['materials','textures','images','samplers'])delete j[k];let data=Buffer.from(JSON.stringify(j));data=Buffer.concat([data,Buffer.alloc((4-data.length%4)%4,32)]);const h=Buffer.alloc(20),bh=Buffer.alloc(8);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+data.length+bin.length,8);h.writeUInt32LE(data.length,12);h.writeUInt32LE(0x4e4f534a,16);bh.writeUInt32LE(bin.length,0);bh.writeUInt32LE(0x004e4942,4);return Buffer.concat([h,data,bh,bin])}
async function model(id){const raw=read('../../oyun/assets/meshy/'+id+'.glb'),b=stripTextures(raw);assert.ok(raw.length<(950000),id);return await new Promise((r,j)=>loader.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'',r,j))}
test('Yelkor loads compact buildings and props and keeps all four gate approaches clear',async()=>{
 const scene=new THREE.Scene(),COL=[],city=read('../src/game_city3.js').toString(),layout=read('../src/game_city.js').toString();
 const gates=new Function(layout.match(/const GATES=.*?;/)[0]+'return GATES')();
 const code=animal.slice(animal.indexOf('function kdMeshyGeometry'),animal.indexOf('// Kılıç dişli kaplan'))+city.slice(city.indexOf('const KD_YELKOR_DECOR'),city.indexOf('buildVillage=async',city.indexOf('const KD_YELKOR_DECOR')));
 const api=new Function('THREE','COL','scene','GATES','ANG','H','kdLoadMeshy',code+';return {load:kdLoadYelkorDecor,build:kdYelkorLot,lights:kdYelkorLanterns,assets:KD_YELKOR_DECOR}')(THREE,COL,scene,gates,(r,t)=>[r*Math.sin(t),r*Math.cos(t)],()=>0,model);
 assert.equal(api.build('pagoda',{}),false);api.lights();assert.equal(COL.length,0);
 await api.load();
 for(const [id,max] of Object.entries({pavilion:12000,lantern:2700,hall:9000,spring:11000,jade:13500,moon:8000})){
  const {geo,size}=api.assets[id];assert.ok(Math.abs(size.y-1)<.001);
  assert.ok(geo.index.count/3<=max&&geo.index.count>3000);
  assert.ok(geo.index.array.every(i=>i<geo.attributes.position.count));
  for(const v of Object.values(geo.attributes))assert.ok(v.array.every(Number.isFinite));
 }
 api.lights();assert.equal(scene.children[0].count,8);
 for(const [r,t] of gates){
  const near=COL.filter(p=>Math.hypot(p.x-r*Math.sin(t),p.z-r*Math.cos(t))<8);
  assert.equal(near.length,2);for(const p of near)assert.ok(Math.abs(p.x*Math.cos(t)-p.z*Math.sin(t))-p.r>4);
 }
 for(const id of ['moon','pavilion','pavilion'])assert.ok(api.build(id,{x:30,z:20,ry:1},8,7,9));
 assert.equal(COL.length,11);assert.equal(scene.children[2].geometry,scene.children[3].geometry);
});

test('build Yelkor with real uploaded meshes and check paths, counter signs and arch clearances',async()=>{
 const city=read('../src/game_city3.js').toString(),layout=read('../src/game_city.js').toString(),yard=read('../src/game_yelkor.js').toString();
 const part=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert.ok(i>=0&&j>i,a);return s.slice(i,j)};
 const scene=new THREE.Scene(),COL=[],labels=[],VILLAGE={x:-70,z:30},material=new THREE.MeshStandardMaterial();
 const mock={
  Path2D:class {},document:{createElement:()=>({getContext:()=>({
   createLinearGradient:()=>({addColorStop(){}}),fillRect(){},save(){},restore(){},translate(){},stroke(){}
  })})},
  THREE,mergeGeometries,Q:{pr:1},scene,COL,VILLAGE,kdLoadMeshy:model,H:()=>42,FIRES:[],EMB:[],tUni:{uT:{value:0}},
  pbr:()=>material.clone(),reg:m=>m,aMats:()=>new Proxy({},{get:()=>material}),
  uvBox:(w,h,d)=>new THREE.BoxGeometry(w,h,d),
  mesh:(geo,m,x,y,z,ry=0,g=scene)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry;g.add(o);return o},
  sign3:(g,label)=>{labels.push(label);return new THREE.Group()},
  lerp:(a,b,t)=>a+(b-a)*t,modelLOD:async()=>({add(){},finalize(){}}),M4:()=>{},say(){},wall3(){},windmill3(){},bridge(){}
 };
 const source=[
  'const KD_TOWN_SCALE=1.18;let MAT,buildVillage;',part(layout,'const CITY=','// NPC'),layout.match(/const GATES=.*?;/)[0],
  part(layout,'function groundStrip','const gmat=')+layout.match(/const gmat=.*/)[0],
  part(yard,'const YELKOR_STABLE','// All merchants'),
  part(animal,'function kdMeshyGeometry','// Kılıç dişli kaplan'),part(city,'function roofShell','// One solid board'),part(city,'function base3','function shop3'),
  part(city,'const KD_YELKOR_DECOR','function stall3'),city.slice(city.indexOf('{const _bv=buildVillage')),
  'return {buildVillage,GATES,ANG,CITY}'
 ].join('\n');
 const {buildVillage,GATES,ANG,CITY}=new Function(...Object.keys(mock),source)(...Object.values(mock));
 await buildVillage();scene.updateMatrixWorld(true);
 for(const k of ['depo','iksir','demirci']){
  const front=scene.getObjectByName('KisDekor_'+k).parent;
  assert.ok(front.getObjectByName('KisIsik_'+k));
  const parts=front.children.filter(o=>o.isMesh);
  if(k==='iksir')assert.ok(parts.filter(o=>o.geometry.type==='LatheGeometry').length>=9);
  if(k==='demirci')assert.ok(parts.some(o=>o.geometry.type==='CylinderGeometry'&&o.position.y>3&&o.geometry.parameters.radialSegments===4));
 }
 const count=id=>scene.children.filter(o=>o.name==='Yelkor_'+id).length;
 const towers=scene.children.filter(o=>o.name==='Yelkor_Meydan_Feneri');
 assert.equal(towers.length,4);
 assert.equal(scene.getObjectByName('Yelkor_Kapi_Fenerleri').count,8);
 for(const [i,j] of [[0,1],[2,3],[4,5],[7,8]]){
  const [x,z]=ANG(19.5,.36+(i+j)*Math.PI/9);
  assert.ok(towers.some(o=>Math.hypot(o.position.x-x,o.position.z-z)<.001));
  assert.equal(COL.filter(c=>Math.hypot(c.x-x,c.z-z)<.01).length,1);
 }
 assert.equal(count('Sur_Feneri'),4);assert.equal(count('Ejder_Dizisi'),4);
 for(const o of scene.children.filter(o=>['Yelkor_Sur_Feneri','Yelkor_Meydan_Feneri','Yelkor_Ejder_Dizisi'].includes(o.name))){
  assert.equal(o.children.filter(x=>x.isMesh).length,3);
  assert.equal(o.children.find(x=>x.isPoints).geometry.attributes.position.count,o.name.endsWith('Feneri')?3:29);
 }
 assert.equal(count('kapi'),4);assert.equal(count('spring'),1);assert.equal(count('jade'),2);
 assert.ok(count('pavilion')>=10&&count('moon')>=2&&count('timber')===2);
 assert.equal(count('storehouse'),1);assert.equal(count('watchtower'),1);
 for(const m of scene.children.filter(o=>/^Yelkor_(storehouse|timber|watchtower)$/.test(o.name))){
  assert.ok(m.children.length>30);
  m.traverse(o=>{if(o.isMesh)for(const v of Object.values(o.geometry.attributes))assert.ok(v.array.every(Number.isFinite))});
 }
 const path=scene.getObjectByName('Yelkor_paving'),{position,color}=path.geometry.attributes;
 assert.ok(path.material.transparent&&path.material.vertexColors&&!path.material.depthWrite);
 const mask=new Map();
 for(let i=0;i<position.count;i++){
  // 254 ve öncesinde döşeme araziyle aynı düzlemdeydi ve yürürken titreşiyordu.
  assert.ok(position.getY(i)-42>.008&&position.getY(i)-42<.017);
  mask.set([position.getX(i)-VILLAGE.x,position.getZ(i)-VILLAGE.z].join(),color.getW(i));
 }
 const alpha=(x,z)=>mask.get([x,z].join())||0;
 for(const [r,t] of GATES){
  const sample=(d,u)=>alpha(Math.round(d*Math.sin(t)+u*Math.cos(t)),Math.round(d*Math.cos(t)-u*Math.sin(t)));
  assert.ok(sample(40,0)>.8&&sample(40,2)>.05&&sample(40,2)<.88&&sample(40,4)===0);
  assert.ok(sample(r-4,0)>.8&&sample(r+1,0)>.05&&sample(r+1,0)<.8&&sample(r+6,0)===0);
  for(let d=10;d<24;d++)assert.ok(sample(d,0)>.8);
 }
 assert.deepEqual(labels.slice(0,6),['DEMİRCİ','SİLAHÇI','ZIRHÇI','İKSİRCİ','DEPO','AHIR']);
 const clear=(x,z)=>COL.every(c=>{
  const dx=x-c.x,dz=z-c.z,s=Math.sin(c.ry||0),co=Math.cos(c.ry||0);
  return c.hw==null?Math.hypot(dx,dz)>c.r+.25:Math.abs(dx*co-dz*s)>c.hw+.25||Math.abs(dx*s+dz*co)>c.hd+.25;
 });
 for(const t of [.39,3.53]){const [x,z]=ANG(19.5,t);assert.ok(!COL.some(c=>Math.hypot(c.x-x,c.z-z)<.01))}
 assert.ok(clear(VILLAGE.x,VILLAGE.z+7));assert.ok(!clear(VILLAGE.x,VILLAGE.z));
 for(const k of ['demirci','silah','zirh','iksir','depo','ahir'])assert.ok(clear(...CITY.b[k].door),k);
 for(const i of [0,1,2,3,4,5,7,8])assert.ok(clear(...ANG(14,.36+i*Math.PI*2/9)));
 for(const [r,t] of GATES){
  for(let d=4;d<=r+10;d+=.5)assert.ok(clear(...ANG(d,t)),[d,t].join());
  const [x,z]=ANG(r,t),gate=scene.children.find(o=>o.name==='Yelkor_kapi'&&Math.hypot(o.position.x-x,o.position.z-z)<.1);
  for(const dx of [-1.5,0,1.5])for(const h of [.4,1.8,2.8]){
   const from=new THREE.Vector3(x+dx*Math.cos(t)-6*Math.sin(t),42+h,z-dx*Math.sin(t)-6*Math.cos(t));
   const ray=new THREE.Raycaster(from,new THREE.Vector3(Math.sin(t),0,Math.cos(t)),0,12);
   assert.equal(ray.intersectObject(gate,true).length,0);
  }
  // Geçidin iki yanı: kanat yok, kemer taşı duvarla aynı düzlemde değil (titreşim yapardı).
  for(const s of [-1,1])for(const [h,v] of [[.9,0],[1.7,-.35],[1.4,3.85],[2.1,3.85],[1.4,-3.85]]){
   const o=new THREE.Vector3(x+v*Math.sin(t),42+h,z+v*Math.cos(t)),d=new THREE.Vector3(s*Math.cos(t),0,-s*Math.sin(t));
   const hit=new THREE.Raycaster(o,d,0,4).intersectObject(gate,true);
   assert.ok(hit.length&&hit[0].distance>2.68,[h,v,hit[0]?.distance].join());
   const yakin=hit.filter(q=>q.distance<2.76&&q.face.normal.lengthSq()>.5&&q.object!==hit[0].object);
   assert.ok(yakin.every(q=>q.distance-hit[0].distance>.012),[h,v].join());
  }
 }
});
