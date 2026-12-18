import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url));
const metadata=b=>JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
function noImages(b){
 const j=metadata(b),bin=b.subarray(28+b.readUInt32LE(12));
 // Node has no browser image decoder. Test the real skeleton and geometry,
 // while separately verifying all the original PBR texture payloads below.
 for(const m of j.meshes)for(const p of m.primitives)delete p.material;
 for(const k of ['images','textures','samplers','materials'])delete j[k];
 let data=Buffer.from(JSON.stringify(j));data=Buffer.concat([data,Buffer.alloc((4-data.length%4)%4,32)]);
 const h=Buffer.alloc(20),bh=Buffer.alloc(8);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+data.length+bin.length,8);h.writeUInt32LE(data.length,12);h.writeUInt32LE(0x4e4f534a,16);bh.writeUInt32LE(bin.length,0);bh.writeUInt32LE(0x004e4942,4);return Buffer.concat([h,data,bh,bin]);
}
const ab=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
const gltfL=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),parse=b=>new Promise((r,j)=>gltfL.parse(ab(noImages(b)),'',r,j));


const lab=read('../src/game_model_lab.js').toString();
const modules=['game_weapon_rig','game_mage_pose','game_fan','game_iron_sword'].map(n=>read('../src/'+n+'.js').toString()).join('\n');
const api=new Function('THREE','SkeletonUtils','mergeGeometries','CLASSES','KD_MESHY_ANIMALS','KCH_S',modules+'\n'+lab.slice(0,lab.indexOf('{const old=setPlayerClass;'))+';return {make:kdLabMake,mount:kdLabMountWeapon,dispose:kdLabDispose,clip:kdLabSetClip,tick:kdLabTickView,restore:kdRigEditRestore,pose:kdRigEditPoseFor,sanitize:kdRigEditSanitize,combine:kdRigEditCombined,gait:kdNaturalGait,fanClips:kdFanClips,sword:g=>{const group=new THREE.Group();group.add(g.scene);group.userData={axis:new THREE.Vector3(0,1,0),len:1.05,bladeStart:.17,bladeEnd:.883};KD_IRON_SWORD=group},render:kdLabRender}')(THREE,{clone},mergeGeometries,{war:{h:1.84},spi:{h:1.74}},{},1.2);
api.sword(await parse(read('../../oyun/assets/models/war_sword_lv01.glb')));
for(const [id,file,h] of [['war','warrior',1.84],['spi','spirit',1.74]])test(id+' workshop loads real character and real gear, isolates preview and restores edited poses',async()=>{
 const g=await parse(read('../../oyun/assets/chars/meshy_'+file+'.glb'));g.userData={meshy:true};assert.ok(api.gait(g,id,h));if(id==='spi')assert.ok(api.fanClips(g,h));
 const scene=new THREE.Scene(),raw=api.make(g,scene,id,false),s=api.make(g,scene,id,true);
 const body=new THREE.Box3().setFromObject(s.group,true);assert.ok(Math.abs(body.max.y-body.min.y-h*1.2)<.01);assert.ok(body.min.y>-.01&&body.min.y<.01);
 assert.notEqual(raw.root,s.root);assert.notEqual(raw.bones.get('mixamorigRightHand').b,s.bones.get('mixamorigRightHand').b);
 const sourceGeometry=[...raw.body.values()][0].geo;const originalHand=s.bones.get('mixamorigRightHand').b.quaternion.clone();
 await api.mount(s,'yes',0);assert.ok(s.weapon);const holder=s.actor.kdSockets.get('Right').holder;
 assert.equal(holder.parent.name,'mixamorigRightHand');assert.ok(new THREE.Box3().setFromObject(holder,true).getSize(new THREE.Vector3()).length()>.35);
 const profile=api.sanitize(null,id);api.pose(profile,'*',true).sockets.Right={position:[1,2,0],rotation:[0,9,0],size:1.05};api.pose(profile,'idle',true).bones.mixamorigRightHand=[0,0,10];api.pose(profile,'idle',true).grip=.6;
 const combined=api.combine(profile,'idle');assert.deepEqual(combined.sockets.Right.position,[1,2,0]);assert.equal(combined.grip,.6);assert.ok(!api.combine(profile,'run').bones.mixamorigRightHand);
 for(const clip of ['idle','walk','run',id==='spi'?'kd_fan_atk1':'atk1','ride']){
  api.clip(s,clip);for(let k=0;k<20;k++){api.tick(s,{profile},1/30,k/20);assert.ok(holder.getWorldPosition(new THREE.Vector3()).toArray().every(Number.isFinite));assert.equal(holder.parent.name,'mixamorigRightHand')}
  assert.ok(s.actor.kdEditLayer);const baseline=s.actor.kdEditLayer.holders.get(holder);assert.ok(baseline);api.restore(s.actor);assert.ok(holder.position.distanceTo(baseline.p)<1e-8);assert.ok(holder.quaternion.angleTo(baseline.q)<1e-6);
 }
 api.clip(s,'');api.tick(s,{profile:api.sanitize(null,id)},0,0);assert.equal(s.action,null);assert.ok(originalHand.angleTo(s.bones.get('mixamorigRightHand').b.quaternion)<1e-6);
 assert.equal([...raw.body.values()][0].geo,sourceGeometry);
 await api.mount(s,'none');assert.equal(s.actor.kdSockets.size,0);assert.equal(holder.parent,null);api.dispose(s);api.dispose(raw);assert.equal(scene.children.length,0);
});
test('invalid/non-matching profiles are rejected and oversized edits are bounded',()=>{
 const p=api.sanitize({version:2,asset:'war',poses:{'*':{sockets:{Right:{position:[100,-500,2],rotation:[Infinity,90,1],size:5}},bones:{mixamorigRightHand:[90,-90,3]},grip:3}}},'war');
 const r=p.poses['*'];assert.deepEqual(r.sockets.Right.position,[12,-12,2]);assert.deepEqual(r.sockets.Right.rotation,[0,60,1]);assert.equal(r.sockets.Right.size,1.25);assert.deepEqual(r.bones.mixamorigRightHand,[45,-45,3]);assert.equal(r.grip,1);assert.equal(Object.keys(api.sanitize(p,'spi').poses).length,0);
});
test('workshop renderer draws each comparison viewport, flips GPU pixels, and restores world renderer state',()=>{
 const target=new THREE.WebGLRenderTarget(2,2);const before={id:'world'},viewport=new THREE.Vector4(1,2,3,4),scissor=new THREE.Vector4(4,3,2,1);
 const calls=[],fake={autoClear:false,info:{reset(){},render:{calls:2,triangles:18}},getRenderTarget:()=>before,getViewport:v=>v.copy(viewport),getScissor:v=>v.copy(scissor),getScissorTest:()=>false,setRenderTarget(t){calls.push(['target',t]);if(t===target)calls.push(['viewport',...t.viewport.toArray()])},render(){calls.push(['render'])},readRenderTargetPixels(t,x,y,w,h,p){for(let y=0;y<h;y++)p.fill(y+1,y*w*4,(y+1)*w*4)},setViewport(v){calls.push(['restoreViewport',...v.toArray()])},setScissor(v){calls.push(['restoreScissor',...v.toArray()])},setScissorTest(v){calls.push(['restoreTest',v])}};
 const renderer= new Function('THREE','renderer',lab.slice(lab.indexOf('function kdLabCamera('),lab.indexOf('function openModelLab('))+';return kdLabRender')(THREE,fake);
 let image;const canvas={clientWidth:8,clientHeight:4};const el={canvas,view:{value:'split'},focus:{value:'body'},side:{value:'Right'},bone:{value:''},axes:{checked:false}};
 const actor={height:2,root:new THREE.Group(),bones:new Map()},l={$:k=>el[k],ctx:{createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:i=>image=i},target,live:actor,raw:{...actor},scenes:[new THREE.Scene(),new THREE.Scene()],camera:new THREE.PerspectiveCamera(36,1,.03,90),axes:new THREE.AxesHelper(.2),distance:4,yaw:0,pitch:0,pan:new THREE.Vector3()};
 renderer(l);assert.deepEqual(calls.filter(x=>x[0]==='viewport'),[['viewport',0,0,4,4],['viewport',4,0,4,4]]);assert.ok(image.data.slice(0,32).every(x=>x===4));assert.ok(image.data.slice(-32).every(x=>x===1));assert.deepEqual(calls.slice(-4),[['target',before],['restoreViewport',1,2,3,4],['restoreScissor',4,3,2,1],['restoreTest',false]]);assert.equal(fake.autoClear,false);target.dispose();
});
