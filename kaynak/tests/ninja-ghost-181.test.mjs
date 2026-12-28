import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
const src=readFileSync(new URL('../src/game_ninja_sanat.js',import.meta.url),'utf8');
const body=src.slice(src.indexOf('function kdNinSuretTemizle('),src.indexOf('/* Enerji oku:'));
function fixture(clone=SkeletonUtils.clone){
 const root=new THREE.Group(),mesh=new THREE.SkinnedMesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial()),bone=new THREE.Bone();
 mesh.add(bone);mesh.bind(new THREE.Skeleton([bone]));root.add(mesh);
 const scene=new THREE.Scene(),me={obj:root},callbacks=[];
 const ctx=vm.createContext({THREE,kdNinArt:()=>({base:0xb0a7bf,hi:0xfff0ed}),SkeletonUtils:{clone},me,scene,KD_NIN_SURET_VS:'',KD_NIN_SURET_FS:'',addFx:(_,dur,fn)=>callbacks.push(fn)});
 vm.runInContext(body+'\nthis.ghost=kdNinSuret;this.clear=kdNinSuretTemizle;',ctx);
 return {ctx,scene,me,mesh,callbacks};
}
test('all three active ghosts released, shared source geometry remains owned by character',()=>{
 const f=fixture();for(let i=0;i<3;i++)f.ctx.ghost();
 const old=f.me.kdSuret.L.slice();let shaders=0,textures=0,geometry=0;
 f.mesh.geometry.addEventListener('dispose',()=>geometry++);
 for(const s of old){s.mat.addEventListener('dispose',()=>shaders++);s.obj.traverse(o=>{if(o.isSkinnedMesh){o.skeleton.computeBoneTexture();o.skeleton.boneTexture.addEventListener('dispose',()=>textures++)}})}
 assert.equal(f.scene.children.length,3);
 f.me.kdArmor={model:'new'};f.ctx.ghost();
 assert.equal(f.scene.children.length,1);assert.equal(shaders,3);assert.equal(textures,3);assert.equal(geometry,0);
 for(const s of old){assert.equal(s.obj.parent,null);assert.equal(s.obj.visible,false)}
 for(const fn of f.callbacks.slice(0,3))fn(null,1);
 assert.equal(f.scene.children[0].visible,true);
 f.ctx.clear(f.me);assert.equal(f.scene.children.length,0);
});
test('mismatched clone does not retry recursively',()=>{
 let calls=0;const f=fixture(root=>{calls++;const clone=SkeletonUtils.clone(root);clone.add(new THREE.Bone());return clone});
 f.ctx.ghost();assert.equal(calls,1);assert.equal(f.scene.children.length,0);assert.equal(f.me.kdSuret.L.length,0);
});
test('three slots reused; old fade callback cannot hide new ghost',()=>{
 const f=fixture();for(let i=0;i<4;i++)f.ctx.ghost();assert.equal(f.scene.children.length,3);
 f.callbacks[0](null,1);assert.equal(f.me.kdSuret.L[0].obj.visible,true);
 f.callbacks[3](null,1);assert.equal(f.me.kdSuret.L[0].obj.visible,false);
});
