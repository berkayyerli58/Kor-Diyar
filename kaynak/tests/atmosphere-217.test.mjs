import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const read=n=>readFileSync(new URL('../src/game_'+n+'.js',import.meta.url),'utf8');
function cut(s,a,b){let i=s.indexOf(a),j=s.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return s.slice(i,j)}
const life=read('yelkor_life'),hd=read('hd'),kor=read('kor');
const skySource=cut(life,'const KD_WEATHER','/* A slow ambient');
test('Yelkor • solar states stay continuous and neutral skylight survives golden hour',()=>{
 const {sample,sky,set,tick}=Function('THREE','kdServerOffset',skySource+';return {sample:kdAtmosphere,sky:kdSky,set:kdSetSky,tick:kdTickSky}')(THREE,0);
 let prev;
 for(let i=0;i<=1440;i++){
  const a=sample(i/1440,sky.now);
  assert.ok(Math.abs(a.day+a.dusk+a.blue+a.night-1)<1e-7);
  assert.ok(a.elevation>.15&&a.elevation<.9);
  if(prev)assert.ok(Math.abs(a.day-prev.day)<.02&&Math.abs(a.blue-prev.blue)<.04);
  prev={...a};
 }
 const dusk=sample(.485,sky.now);
 assert.ok(dusk.dusk>.85&&dusk.sun.r>dusk.sun.b&&dusk.fill.b>=dusk.fill.r);
 assert.ok(sample(.541,sky.now).blue>.9);
 assert.ok(sample(.75,sky.now).night>.99);
 set('acik','ogle');tick(.016);set('yagmur','aksam');tick(.016);
 assert.ok(sky.phase<.27&&sky.now.r>0&&sky.now.r<.1);
 for(let i=0;i<600;i++)tick(1/60);
 assert.ok(sky.now.r>.89&&sky.now.c>.84);
});
test('rain • one instanced batch, fixed camera avoids height queries, covered drops excluded',()=>{
 const camera={position:new THREE.Vector3()},cache={n:0};
 const api=Function('THREE','qk','camera','CITY','gY','kdAir','now',cut(life,'function kdRainCovered','function kdValleyWeather')+';return {make:kdRainBatch,move:kdRainMove,cover:kdRainCovered}')(THREE,'high',camera,{b:{a:{x:0,z:0,w:8,d:6,ry:.7}}},()=>{cache.n++;return 4},{wind:.5},3);
 const batch=api.make(420);api.move(batch,.9);
 assert.ok(batch.geometry.isInstancedBufferGeometry);
 const seed=batch.geometry.attributes.seed;
 assert.equal(seed.getW(0),-1);
 assert.equal(cache.n,420);api.move(batch,.9);assert.equal(cache.n,420);
 camera.position.x=5;api.move(batch,.9);assert.ok(cache.n>420&&cache.n<520);
 assert.ok(seed.array.every(Number.isFinite));
});
test('wetness • distinct material responses and bounded roughness',()=>{
 const response=Function('THREE',cut(hd,'function kdRainResponse','function kdDetail')+';return kdRainResponse')(THREE);
 assert.ok(response('soil',0).y>response('wood',0).y);
 assert.ok(response('metal',1).x<response('stone',0).x);
 assert.ok(response('roof',0).z>response('grass',0).z);
});
test('Kor mineral geometry • three families, original contact envelope and cache',()=>{
 const {geo,mineral}=Function('THREE','mergeGeometries','fbm',cut(kor,'function kdKorRock','function kdKorMat')+';return {geo:kdKorGeo,mineral:kdMineral}')(THREE,mergeGeometries,()=>.5);
 for(const [id,f,h,r] of [[3,1,5.5,1.26],[5,2,6,1.34],[1,3,3.8,1.02],[8,0,3.3,.92]]){
  const key='kor'+id;assert.equal(mineral(key),f);
  const a=geo(key);assert.equal(geo(key),a);assert.equal(a.h,h*1.12);assert.equal(a.r,r*1.32);
  for(const mesh of [a.body,a.orbit])assert.ok(mesh.attributes.position.array.every(Number.isFinite));
 }
});

test('Yelkor • lighting writes match the sky across profiles and stop outside the valley',()=>{
 const scene=new THREE.Scene(),sun=new THREE.DirectionalLight(0xfff0d8,2.4),fill=new THREE.HemisphereLight(0xb9c6cf,0x3b3427,.25);
 scene.add(sun,fill);scene.fog=new THREE.FogExp2();
 const renderer={},sunOff=new THREE.Vector3();
 const body=cut(life,'let yelkorLightT','{const old=renderSysBody');
 let local=true;
 const api=Function('THREE','scene','renderer','sun','sunOff','kdHdYel',
 'const kdHdOn=()=>true,kdUfukR=()=>250;let update=()=>{},started=true,window={__ready:true},csm=null,Q={fog:.004},YELKOR_FLAGS=[],kdRainLines=null;'+skySource+body+
 ';return (p,c)=>{kdAtmosphere(p,{c,r:0,f:0,s:0});update(.4)}')(THREE,scene,renderer,sun,sunOff,()=>local);
 api(.485,0);assert.ok(sun.color.r>sun.color.b&&fill.color.b>=fill.color.r);
 const height=sunOff.y;api(.25,0);assert.ok(sunOff.y>height&&Math.abs(sunOff.length()-200)<.01);
 const clear=sun.intensity;api(.25,1);assert.ok(sun.intensity<clear*.25);
 local=false;renderer.toneMappingExposure=.321;api(.75,0);assert.equal(renderer.toneMappingExposure,.321);
});
