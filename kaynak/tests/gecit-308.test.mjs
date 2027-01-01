import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const src=readFileSync(new URL('../src/game_gecit.js',import.meta.url),'utf8');
const zemin=src.slice(src.indexOf('const LS_Z='),src.indexOf('{const r=navRegion'));
test('50 ayrı doğuş konumu, simetrik yollar, açık merkez',()=>{
 const [yer,yol]=Function(zemin+'return [kdLsYer,kdLsYol]')();
 const set=new Set();
 for(let i=0;i<25;i++)for(const t of ['A','B']){
  const [x,z]=yer(t,i);assert.ok(yol(x,z+1800));set.add(x+','+z)
 }
 assert.equal(set.size,50);
 for(let z=-47;z<=47;z++){
  assert.ok(yol(0,z));for(let x=-30;x<=30;x++)assert.equal(yol(x,z),yol(-x,-z))
 }
 assert.ok(!yol(11,9)&&!yol(0,50))
});
test('Kül Geçidi gerçek sıkıştırılmış modellerle sahneye yerleşir',async()=>{
 globalThis.ProgressEvent??=class {};
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const load=async id=>{
  const j=JSON.parse(readFileSync(new URL('../../oyun/assets/models/'+id+'.json',import.meta.url)));
  delete j.textures;delete j.images;delete j.materials;
  for(const m of j.meshes)for(const p of m.primitives)delete p.material;
  return loader.parseAsync(JSON.stringify(j),'')
 };
 const root=new THREE.Group();
 const kur=Function('THREE','loadModel',zemin+src.slice(src.indexOf('async function kdLsRuins'))+'return kdLsRuins')(THREE,load);
 await kur(root);
 const say=root.children.map(o=>o.count);
 for(const n of [2,4,10,52,50])assert.ok(say.includes(n),say.join(','));
 const box=new THREE.Box3().setFromObject(root);
 assert.ok(box.min.z< -50&&box.max.z>50&&box.max.y>15)
});
test('Savaşta geri sayım, kendi takımın ve dışarıdaki oyuncu hasar alamaz',()=>{
 const kdLs={on:'test'},w={key:'test',taraf:'A',a:['ben','biz'],b:['rakip'],bekle:2};
 const uygun=Function('kdLs','kdLonDurum','kdRoomId',src.slice(src.indexOf('function kdLsRakip'),src.indexOf('function kdLsOlum'))+'return kdLsRakip')(kdLs,{sav:w},'ben');
 assert.ok(!uygun('rakip'));w.bekle=0;assert.ok(uygun('rakip'));assert.ok(!uygun('biz')&&!uygun('başka'));kdLs.down=1;assert.ok(!uygun('rakip'))
});
