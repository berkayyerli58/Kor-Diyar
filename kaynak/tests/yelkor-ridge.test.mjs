import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'meshoptimizer';
const src=fs.readFileSync(new URL('../src/game_yelkor_starter.js',import.meta.url),'utf8');
const ctx=vm.createContext({THREE,mergeGeometries});
vm.runInContext(src.slice(src.indexOf('const kdRidgeKits='),src.indexOf('{const old=charFor;charFor=function'))+';this.surface=kdRidgeSurface;this.ridge=kdLuminousRidge;this.pulse=kdPulseRidges;',ctx);
function fixture(){
 const obj=new THREE.Group(),root=new THREE.Group();root.scale.setScalar(.67);root.position.set(.31,.28,.75);obj.add(root);
 const g=new THREE.SphereGeometry(1,32,24);g.scale(.42,.53,1.01);g.translate(0,1.3,1.8);
 const n=g.attributes.position.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++)sw[i*4]=1;
 g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));
 const mesh=new THREE.SkinnedMesh(g,new THREE.MeshStandardMaterial()),bone=new THREE.Bone();bone.name='KDAnimalBody';mesh.add(bone);root.add(mesh);
 obj.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton([bone]));obj.updateMatrixWorld(true);return {obj,bone};
}
test('ridge uses actual transformed dorsal vertices and follows its torso; shared kit has exactly two renderables',()=>{
 const {obj,bone}=fixture();const s=ctx.surface(obj,5);assert.ok(s&&s.samples.length>=3);
 for(const p of s.samples){assert.ok(p.z>1&&p.y>1.2);}
 const c={starterId:'test',coat:1,band:3};ctx.ridge(obj,c);const ridge=bone.getObjectByName('Yelkor_Kristal');assert.ok(ridge);assert.equal(ridge.children.length,1);
 const tips=ridge.children[0].geometry.attributes.position;
 obj.updateMatrixWorld(true);const worldTip=new THREE.Vector3().fromBufferAttribute(tips,0).applyMatrix4(ridge.matrixWorld);
 bone.rotation.x=.5;bone.position.y+=.2;obj.updateMatrixWorld(true);
 const moved=new THREE.Vector3().fromBufferAttribute(tips,0).applyMatrix4(ridge.matrixWorld);assert.ok(moved.distanceTo(worldTip)>.1);
 const second=fixture();ctx.ridge(second.obj,c);assert.equal(second.bone.getObjectByName('Yelkor_Kristal').geometry,ridge.geometry);
 const empty=new THREE.Group();ctx.ridge(empty,{starterId:'empty',coat:1,band:1});assert.equal(empty.children.length,0);assert.doesNotThrow(()=>ctx.pulse(1));
});
test('actual compressed deer asset has usable torso anchors above ground, not antlers or feet',async()=>{
 // Geometry and skin only: no browser image decoder required.
 const j=JSON.parse(fs.readFileSync(new URL('../../oyun/assets/chars/mnt_deer.json',import.meta.url),'utf8'));
 for(const m of j.meshes)for(const p of m.primitives)delete p.material;
 delete j.materials;delete j.textures;delete j.images;delete j.samplers;
 j.extensionsRequired=j.extensionsRequired.filter(x=>x!=='EXT_texture_webp');
 j.extensionsUsed=j.extensionsUsed.filter(x=>x!=='EXT_texture_webp');
 globalThis.ProgressEvent??=class{constructor(type,init){Object.assign(this,{type},init)}};
 await MeshoptDecoder.ready;
 const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(JSON.stringify(j),'');
 const root=gltf.scene;root.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(root,true),factor=2.4/(bounds.max.y-bounds.min.y);
 root.scale.multiplyScalar(factor);root.position.multiplyScalar(factor);root.position.y-=bounds.min.y*factor;
 const obj=new THREE.Group();obj.add(root);const s=ctx.surface(obj,6);
 assert.ok(s&&s.samples.length>=2,'real deer spine must support at least two crystals');
 assert.match(s.bone.name,/spine|ribcage|pelvis/i);
 for(const p of s.samples)assert.ok(p.y>.6&&p.y<2.35,'anchor must be on torso, not floor or antlers');
 ctx.ridge(obj,{starterId:'actual-deer',coat:1,band:5});assert.ok(s.bone.getObjectByName('Yelkor_Kristal'));
});