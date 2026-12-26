import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const part=(file,a,b)=>{
 const s=readFileSync(new URL('../'+file+'.js',import.meta.url),'utf8');
 const i=s.indexOf(a),j=s.indexOf(b,i);
 assert.ok(i>=0&&j>i);return s.slice(i,j);
};
test('Ocak tek opak parça, kor maskesi değişken ve saat ortaktır',()=>{
 const source=part('src/game_city3','function kdCoalBed','function kdYelkorShop');
 const g=new THREE.Group(),tUni={uT:{value:1}};
 Function('THREE','mergeGeometries','reg','tUni','g',source+';kdCoalBed(g,0,0)')(THREE,mergeGeometries,m=>m,tUni,g);
 assert.equal(g.children.length,1);
 const {geometry,material}=g.children[0],a=geometry.attributes.kdEmber.array;
 assert.ok(Math.min(...a)===0&&Math.max(...a)>1);
 assert.equal(material.transparent,false);
 const shader={...THREE.ShaderLib.standard,uniforms:{}};
 material.onBeforeCompile(shader);
 assert.equal(shader.uniforms.kdCoalTime,tUni.uT);
 assert.match(shader.vertexShader,/vKdCoal=kdEmber/);
 assert.match(shader.fragmentShader,/totalEmissiveRadiance\+=vec3/);
});
test('Ocak alevi dönmüş ağızdan çıkmaz, bacaya ulaşmaz ve uzakta söner',()=>{
 const camera={position:new THREE.Vector3()},src=part('base_pre','function kdHearthPoints','function buildFire');
 const tick=Function('camera',src+';return kdHearthPoints')(camera);
 const p=new THREE.BufferAttribute(new Float32Array(240),3),size=new THREE.BufferAttribute(new Float32Array(80).fill(1),1);
 const e=new THREE.Vector3(0,1.24,0);
 for(const angle of [0,1.57,4.26159]){
  const c=Math.cos(angle),s=Math.sin(angle);e.kdHearth={c,s};
  for(let t=0;t<8;t+=.05){
   tick(p,size,40,e,t);
   for(let i=40;i<80;i++){
    const x=p.getX(i),z=p.getZ(i);
    assert.ok(Math.abs(x*c-z*s)<.98&&Math.abs(x*s+z*c)<.58);
    assert.ok(p.getY(i)<2.58&&size.getX(i)>0)
   }
  }
 }
 assert.equal(size.getX(39),1);
 camera.position.x=38;tick(p,size,40,e,2);assert.ok(size.array.slice(40).every(x=>x===0));
});
test('Şimşekten sonra son karede ışık döner, azaltılmış harekette parlama yok',()=>{
 const source=part('src/game_yelkor_life','const KD_WEATHER','/* A slow ambient');
 for(const reduced of [true,false]){
  const scene={},api=Function('THREE','matchMedia','scene',source+';return {kdSky,kdTickSky,kdSetSky}')(THREE,()=>({matches:reduced}),scene);
  Object.assign(api.kdSky,{baseEnv:.49,baseBg:.36,bolt:.34});
  api.kdSetSky('firtina','gece');api.kdTickSky(.02);
  assert.equal(scene.environmentIntensity>.49,!reduced);
  api.kdSetSky('acik','ogle');api.kdTickSky(.4);
  assert.equal(scene.environmentIntensity,.49);assert.equal(scene.backgroundIntensity,.36);
 }
});
