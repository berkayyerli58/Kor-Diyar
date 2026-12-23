import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
const pre=fs.readFileSync(new URL('../base_pre.js',import.meta.url),'utf8');
const code=pre.slice(pre.indexOf('function kdPickRect('),pre.indexOf('const CUR=k=>'));
function setup(width=1920,height=1080,dist=12){
 const camera=new THREE.PerspectiveCamera(45,width/height,.1,500);
 camera.position.set(0,dist*.6,dist*.8);camera.lookAt(0,1,0);camera.updateMatrixWorld(true);
 const ents=[],NPCS=[],DROPS=[];
 const api=new Function('THREE','camera','innerWidth','innerHeight','ents','NPCS','DROPS','d2','gY','pv',code+';return {kdPickRect,kdPickScore,hoverAt}')(THREE,camera,width,height,ents,NPCS,DROPS,e=>Math.hypot(e.x,e.z),()=>0,new THREE.Vector3());
 const mob=(x,z,scale=1,bounds=[-.6,0,-1.4,.6,1.7,1.4],yaw=0)=>{const o=new THREE.Group();o.position.set(x,0,z);o.rotation.y=yaw;o.scale.setScalar(scale);o.userData.kdPickBounds=bounds;const e={kind:'mob',obj:o,x,z,dead:false};ents.push(e);return e};
 const screen=(o,x,y,z)=>{const p=o.localToWorld(new THREE.Vector3(x,y,z)).project(camera);return [(p.x*.5+.5)*width,(-p.y*.5+.5)*height]};
 return {...api,ents,NPCS,DROPS,mob,screen};
}
test('creature selection covers actual head, legs, flank and rotated long body at normal and far camera zoom',()=>{
 for(const [w,h,d] of [[1920,1080,12],[1280,720,24],[1920,1080,6]]){
  const a=setup(w,h,d),e=a.mob(0,0,.6,[-.7,0,-1.4,.7,2,1.4],Math.PI/2);
  for(const p of [[0,1.9,1.3],[0,.08,-1.25],[.65,1,0],[-.65,1,0]])assert.equal(a.hoverAt(...a.screen(e.obj,...p))?.o,e);
  const r=a.kdPickRect(e);assert.ok(r.hw>=17&&r.hh>=15);assert.equal(a.hoverAt(r.x+r.hw+35,r.y),null);
 }
});
test('small creatures have a forgiving target area; hidden or dead creatures are not selectable',()=>{
 const a=setup(1280,720,24),e=a.mob(0,0,.22);const r=a.kdPickRect(e);
 assert.equal(a.hoverAt(r.x+16,r.y+14)?.o,e);e.dead=true;assert.equal(a.hoverAt(r.x,r.y),null);e.dead=false;e.obj.visible=false;assert.equal(a.hoverAt(r.x,r.y),null);
});
test('close creatures choose the body underneath the pointer, not an unrelated group member',()=>{
 const a=setup(),one=a.mob(-1.6,0,.6),two=a.mob(1.6,0,.6);
 const r1=a.kdPickRect(one),r2=a.kdPickRect(two);assert.equal(a.hoverAt(r1.x,r1.y)?.o,one);assert.equal(a.hoverAt(r2.x,r2.y)?.o,two);
});
test('old default run speed is migrated once and custom panel values are preserved',()=>{
 assert.ok(pre.includes('walk:6,atkSpeed:.55'));
 const s=pre.slice(pre.indexOf("const saveCfg=()=>ls('kut_cfg_v5',CFG)"),pre.indexOf('const RAR='));
 for(const [walk,done,expected] of [[9,false,6],[6,false,6],[7.5,false,7.5],[9,true,9]]){
  const cfg={player:{walk},upgrade:{statPer:12}},saved={kut_walk6_v1:done};new Function('CFG','ls','DEF',s)(cfg,(k,v)=>v===undefined?saved[k]:(saved[k]=v),{player:{baseAtk:14,atkLvl:3.2},upgrade:{statPer:8}});assert.equal(cfg.player.walk,expected);assert.equal(saved.kut_walk6_v1,true);
 }
});
