import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import * as THREE from 'three';import {clone} from 'three/addons/utils/SkeletonUtils.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8'),pre=read('../base_pre.js'),haz=read('../src/game_hazirla.js');
const model=(h=2)=>{const g=new THREE.BoxGeometry(1,h,1,2,8,2);g.translate(0,h/2+.1,0);const n=g.attributes.position.count;g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(new Array(n*4).fill(0),4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(Array.from({length:n*4},(_,i)=>i%4?0:1),4));const b=new THREE.Bone(),m=new THREE.SkinnedMesh(g,new THREE.MeshStandardMaterial()),s=new THREE.Group();m.add(b);m.bind(new THREE.Skeleton([b]));s.add(m);return {scene:s,mesh:m}};
test('model bounds are measured once per model, refreshed when geometry changes, and clones inherit a culling sphere',()=>{
 const olcu=new Function('THREE',pre.slice(pre.indexOf('const KD_MODEL_OLCU='),pre.indexOf('function makeChar('))+';return kdModelOlcu')(THREE),{scene,mesh}=model();
 let say=0;const old=mesh.getVertexPosition.bind(mesh);mesh.getVertexPosition=(...a)=>{say++;return old(...a)};
 const a=olcu(scene),ilk=say;assert.ok(ilk>0);assert.ok(Math.abs(a.min.y-.1)<1e-5&&Math.abs(a.max.y-2.1)<1e-5);
 for(let i=0;i<20;i++)assert.equal(olcu(scene),a);assert.equal(say,ilk,'no repeated vertex walk');
 let kure=null;clone(scene).traverse(o=>{if(o.isSkinnedMesh)kure=o.boundingSphere});assert.ok(kure?.radius>1,'spawned creature needs no first-frame sphere');
 mesh.geometry=model(3).mesh.geometry;assert.ok(olcu(scene).max.y>3,'changed body is measured again');
});
test('loading waits for real program completion but never blocks entry forever',async()=>{
 const src=haz.slice(haz.indexOf('const kdNefes='),haz.indexOf('async function kdYaratikIsit')),bekle=new Function('renderer',src+';return kdProgramBekle')({info:{programs:[]}});
 let t=0;const P=[{isReady:()=>t>=100},{isReady:()=>t>=250}],uyu=async ms=>{t+=ms},saat=()=>t;
 assert.equal(await bekle(5000,()=>P,uyu,saat),0);assert.ok(t>=250&&t<300);
 t=0;assert.equal(await bekle(400,()=>[{isReady:()=>false}],uyu,saat),1);assert.ok(t>=400&&t<450);
});
