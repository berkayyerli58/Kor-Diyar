import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
const src=readFileSync(new URL('../src/game_city3.js',import.meta.url),'utf8');
const part=(a,b)=>src.slice(src.indexOf('function '+a+'('),src.indexOf('function '+b+'('));
const {slabs,texture}=new Function('lerp',part('kdYelkorSlabData','kdSlabMaterial')+';return {slabs:kdYelkorSlabData,texture:kdSlabTextureData}')((a,b,t)=>a+(b-a)*t);
test('Meydan · değişen taş boyu, dairesel metal şerit boşluğu, üçgen bütçesi',()=>{
 const g=slabs({x:0,z:0},()=>0);
 assert.equal(g.pos.length%51,0);
 const lengths=[];
 for(let j=0;j<g.pos.length;j+=51){
  const r=[],p=[];
  for(let k=0;k<8;k++){
   const x=g.pos[j+k*3],z=g.pos[j+k*3+2];
   r.push(Math.hypot(x,z));p.push([x,z])
  }
  lengths.push(Math.hypot(p[4][0]-p[0][0],p[4][1]-p[0][1]));
  if(Math.max(...r)<12)continue;
  for(let k=0;k<8;k++){
   const [a,b]=p[k],[x,z]=p[(k+1)%8],u=x-a,v=z-b,t=Math.max(0,Math.min(1,-(a*u+b*v)/(u*u+v*v)));
   assert.ok(Math.hypot(a+t*u,b+t*v)>12.1)
  }
 }
 assert.ok(Math.max(...lengths)-Math.min(...lengths)>.6);
 assert.ok(g.ix.length/3<14000);
 assert.ok(g.col.every(n=>n>=0&&n<=1))
});
test('Andezit · aynı tohum, değişken pürüz, geçerli normal ve renk kanalları',()=>{
 for(const n of [256,512]){
  const d=texture(n);
  if(n===256)assert.deepEqual(d,texture(n));
  let lo=255,hi=0;
  for(const a of Object.values(d))assert.equal(a.length,n*n*4);
  for(let i=0;i<d.a.length;i+=4){
   assert.equal(d.arm[i+2],0);assert.equal(d.a[i+3],255);
   assert.ok(d.normal[i+2]>127);
   lo=Math.min(lo,d.arm[i+1]);hi=Math.max(hi,d.arm[i+1])
  }
  assert.ok(hi-lo>30)
 }
});
test('Sur · temel ve kapak mevcut çarpışma genişliği içinde, malzemeler ortak',()=>{
 const scene=new THREE.Scene(),M={wallStone:new THREE.MeshStandardMaterial(),stoneDark:new THREE.MeshStandardMaterial()};
 const bay=new Function('THREE','scene','uvBox','mesh',part('kdWallBay','wall3')+';return kdWallBay')(THREE,scene,(...a)=>new THREE.BoxGeometry(...a.slice(0,3)),(geo,mat,x,y,z,ry,g)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);g.add(o)});
 bay(13,0,0,0,0,1,M);bay(13,0,0,13,0,2,M);
 const [a,b]=scene.children;
 assert.notEqual(a.children[0].geometry.attributes.uv.getX(0),b.children[0].geometry.attributes.uv.getX(0));
 for(const o of a.children){
  assert.ok(Object.values(M).includes(o.material));
  const box=new THREE.Box3().setFromObject(o);
  assert.ok(box.max.x<=1.05&&box.min.x>=-1.05)
 }
});
