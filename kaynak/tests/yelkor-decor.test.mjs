import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url)),animal=read('../src/game_meshy_animals.js').toString();
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
function stripTextures(b){const l=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+l)),bin=b.subarray(28+l);for(const m of j.meshes)for(const p of m.primitives)delete p.material;for(const k of ['materials','textures','images','samplers'])delete j[k];let data=Buffer.from(JSON.stringify(j));data=Buffer.concat([data,Buffer.alloc((4-data.length%4)%4,32)]);const h=Buffer.alloc(20),bh=Buffer.alloc(8);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+data.length+bin.length,8);h.writeUInt32LE(data.length,12);h.writeUInt32LE(0x4e4f534a,16);bh.writeUInt32LE(bin.length,0);bh.writeUInt32LE(0x004e4942,4);return Buffer.concat([h,data,bh,bin])}
async function model(id){const raw=read('../../oyun/assets/meshy/'+id+'.glb'),b=stripTextures(raw);assert.ok(raw.length<950000,id);return await new Promise((r,j)=>loader.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'',r,j))}
test('Yelkor loads three compact buildings/props and keeps all four gate approaches clear',async()=>{
 const scene=new THREE.Scene(),COL=[],city=read('../src/game_city3.js').toString(),layout=read('../src/game_city.js').toString();
 const gates=new Function(layout.match(/const GATES=.*?;/)[0]+'return GATES')();
 const code=animal.slice(animal.indexOf('function kdMeshyGeometry'),animal.indexOf('// Kılıç dişli kaplan'))+city.slice(city.indexOf('const KD_YELKOR_DECOR'),city.indexOf('buildVillage=async',city.indexOf('const KD_YELKOR_DECOR')));
 const api=new Function('THREE','COL','scene','GATES','ANG','H','kdLoadMeshy',code+';return {load:kdLoadYelkorDecor,build:kdYelkorBuilding,lights:kdYelkorLanterns,assets:KD_YELKOR_DECOR}')(THREE,COL,scene,gates,(r,t)=>[r*Math.sin(t),r*Math.cos(t)],()=>0,model);
 assert.equal(api.build('pagoda',{}),false);api.lights();assert.equal(COL.length,0);
 await api.load();
 for(const [id,max] of Object.entries({pagoda:23000,pavilion:12000,lantern:2700})){
  const {geo,size}=api.assets[id];assert.ok(Math.abs(size.y-1)<.001);
  assert.ok(geo.index.count/3<=max&&geo.index.count>3000);
  assert.ok(geo.index.array.every(i=>i<geo.attributes.position.count));
  for(const v of Object.values(geo.attributes))assert.ok(v.array.every(Number.isFinite));
 }
 api.lights();assert.equal(scene.children[0].count,10);
 for(const [r,t] of gates){
  const near=COL.filter(p=>Math.hypot(p.x-r*Math.sin(t),p.z-r*Math.cos(t))<8);
  assert.equal(near.length,2);for(const p of near)assert.ok(Math.abs(p.x*Math.cos(t)-p.z*Math.sin(t))-p.r>4);
 }
 for(const id of ['pagoda','pavilion','pavilion'])assert.ok(api.build(id,{x:30,z:20,ry:1,w:8,d:7}));
 assert.equal(COL.length,13);assert.equal(scene.children[2].geometry,scene.children[3].geometry);
});
