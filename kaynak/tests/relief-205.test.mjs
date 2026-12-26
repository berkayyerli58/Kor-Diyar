import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const src=read('../src/game_cls.js'),html=read('../shell.html');
test('dragon band uses one fixed mesh with a seamless repeat and no camera dependencies',()=>{
 const make=Function('THREE',src.slice(src.indexOf('function kdDragonBand('),src.indexOf('const previewPlinth='))+';return kdDragonBand')(THREE);
 const ink=new THREE.Texture(),band=make(ink);
 assert.ok(band.isMesh&&band.material.isShaderMaterial);
 assert.equal(band.material.uniforms.inkMap.value,ink);
 assert.equal(band.geometry.parameters.openEnded,true);
 assert.ok(band.geometry.parameters.radiusBottom<.96);
 const bounds=new THREE.Box3().setFromObject(band,true);
 assert.ok(bounds.max.y<-.039&&bounds.min.y>-.18);
 band.updateMatrix();const start=band.matrix.clone();band.material.uniforms.phase.value=1;band.updateMatrix();
 assert.ok(start.equals(band.matrix));assert.equal(band.position.y,-.101);assert.equal(band.rotation.y,0);
 assert.ok(src.includes('mask.wrapS=THREE.RepeatWrapping'));
 const bytes=readFileSync(new URL('../../oyun/assets/ui/twin-ink.webp',import.meta.url));
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');assert.ok(bytes.length<64000);
});
test('region backgrounds dim the courtyard without rotating wood hues',()=>{
 for(const key of ['ayaz','sakura']){
  const line=html.split('\n').find(l=>l.includes('body[data-kdview='+key+'] #menuBack img.menu-art'));
  assert.match(line,/brightness\(\.5\d\)/);assert.doesNotMatch(line,/hue-rotate/);
 }
 assert.ok(html.includes('filter:brightness(.62) saturate(.85)'));
});
