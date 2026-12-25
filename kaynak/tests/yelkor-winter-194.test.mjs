import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const src=fs.readFileSync(new URL('../src/game_city3.js',import.meta.url),'utf8');
const dress=Function('THREE','mergeGeometries',src.slice(src.indexOf('function kdWinterShop('),src.indexOf('function kdYelkorShop('))+';return kdWinterShop')(THREE,mergeGeometries);
test('Yelkor winter: shop coordinates, clear approach, no new lights or shadows',()=>{
 for(const key of ['depo','iksir','demirci','ahir','zirh','silah']){
  let tiny=0;
  for(const full of [false,true]){
   const g=new THREE.Group();g.rotation.y=1.3;g.position.set(17,3,-31);
   const z=key==='depo'?5.36:4.86;
   dress(g,key,z,full);
   if(['ahir','zirh','silah'].includes(key)){assert.equal(g.children.length,0);continue}
   assert.equal(g.children.length,2);
   let triangles=0;
   for(const o of g.children){
    assert.ok(o.isMesh&&!o.castShadow);
    const geo=o.geometry,p=geo.attributes.position;
    triangles+=geo.index.count/3;
    assert.equal(geo.attributes.color.count,p.count);
    for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),f=p.getZ(i);
     assert.ok(Number.isFinite(x+y+f)&&Math.abs(f-z)<1.8);
     if(Math.abs(x)<1.75)assert.ok(y>4.1);
     if(key==='demirci'&&y<1)assert.ok(x>0)
    }
   }
   assert.ok(triangles<15000);
   if(full)assert.ok(triangles>tiny);else tiny=triangles;
   if(key==='depo'){
    const p=g.children[0].geometry.attributes.position;
    const yAt=x=>Math.max(...Array.from({length:p.count},(_,i)=>Math.abs(p.getX(i)-x)<.31?p.getY(i):-1));
    assert.ok(yAt(-4.62)>2.5&&yAt(4.66)>2.9)
   }
  }
 }
});