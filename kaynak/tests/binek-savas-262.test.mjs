import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url)),S=p=>read('../src/'+p).toString();
function noImages(b){const len=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+len)),bin=b.subarray(28+len);for(const m of j.meshes)for(const p of m.primitives)delete p.material;for(const k of ['images','textures','samplers','materials'])delete j[k];
 let d=Buffer.from(JSON.stringify(j));d=Buffer.concat([d,Buffer.alloc((4-d.length%4)%4,32)]);const h=Buffer.alloc(20),bh=Buffer.alloc(8);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+d.length+bin.length,8);h.writeUInt32LE(d.length,12);h.writeUInt32LE(0x4e4f534a,16);bh.writeUInt32LE(bin.length,0);bh.writeUInt32LE(0x004e4942,4);const o=Buffer.concat([h,d,bh,bin]);return o.buffer.slice(o.byteOffset,o.byteOffset+o.byteLength)}
const pre=read('../base_pre.js').toString(),savas=S('game_binek_savas.js'),combat=S('game_combat.js');
const kod=S('game_weapon_rig.js')+S('game_iron_sword.js').split('// Keep the existing generic equipment slot')[0]+pre.slice(pre.indexOf('class Anim{'),pre.indexOf('function tintMat'))
 +';let dead=false,me=null,P={},face=0,window={};const gY=()=>0,sizeOf=()=>1;let kdMarkContact=()=>{},kdBladeTrail=()=>{},kdBladeTrailCiz=()=>{},kdMountResetRider=()=>{},kdMountTick=()=>{},kdMountApplyRider=()=>{},kdMountDispose=()=>{};'+savas;
const api=new Function('THREE','SkeletonUtils','mergeGeometries','reg',kod+';return {Anim,bone:kdRigBone,fit:kdFitWarriorWeapon,bind:kdBindWeaponSocket,after:(...a)=>kdWeaponRigAfterPose(...a),restore:kdWeaponRigRestore,seat:kdMountedLowerPose,unseat:kdMountedRestore,basla:kdBvBasla,faz:kdBvFaz,tur:kdBvTur,TEMAS:KD_BV_TEMAS,kilic:KD_BV_KILIC,hancer:KD_BV_HANCER,cift:KD_BV_CIFT,govde:KD_BV_GOVDE,bilek:KD_BV_BILEK}')(THREE,{},()=>{},m=>m);
const V=(...v)=>new THREE.Vector3(...v),pt=b=>b.getWorldPosition(V());
async function binici(){
 const g=await new Promise((r,j)=>new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(noImages(read('../../oyun/assets/chars/meshy_warrior.glb')),'',r,j)),root=g.scene,bb=new THREE.Box3().setFromObject(root,true),s=1.84/(bb.max.y-bb.min.y);root.scale.multiplyScalar(s);const obj=new THREE.Group();obj.add(root);obj.updateMatrixWorld(true);
 const mixer=new THREE.AnimationMixer(root),acts={};for(const c of g.animations)acts[c.name]=mixer.clipAction(c);const an=new api.Anim({mixer,acts});an.kdBlend=true;an.loop('ride');an.update(0);
 const a={obj,meshy:true,an,kdMounted:true},hand=api.bone(obj,'RightHand'),h=new THREE.Group();h.scale.setScalar(1/hand.getWorldScale(V()).x);h.userData={bladeAxis:V(0,1,0),bladeStart:.1,bladeEnd:.9};hand.add(h);api.fit(h,V(0,1,0));h.userData.bladeAxis??=V(0,1,0);api.bind(a,h,'Right','sword');
 a.kare=dt=>{api.restore(a);api.unseat(a);an.update(dt);api.seat(a,true,dt,.2);api.after(a,dt,true)};a.uc=()=>h.localToWorld(h.userData.bladeAxis.clone().multiplyScalar(h.userData.bladeEnd));a.el=hand;return a}
test('sağ ve sol kesiş tek kapalı döngüdür: başı sonuna eşittir, uç iki yanda iner',()=>{
 for(const K of [api.kilic,api.cift,api.hancer,api.govde,...Object.values(api.bilek)]){assert.equal(K[0][0],0);assert.equal(K.at(-1)[0],2);assert.deepEqual(K[0].slice(1),K.at(-1).slice(1));for(let i=1;i<K.length;i++)assert.ok(K[i][0]>K[i-1][0])}
 const at=(K,t)=>K.find(k=>k[0]===t);assert.ok(at(api.kilic,.42)[1]<0&&at(api.kilic,1.42)[1]>0,'el sağda, sonra solda');assert.ok(at(api.govde,.42)[3]>.2&&at(api.govde,1.42)[3]<-.2,'ağırlık vurulan yana gider')});
test('gerçek iskelette kesişler sıçramadan bağlanır, kalça eyerde kalır, 30/60/144 karede aynı yol çizilir',async()=>{
 const yol={};
 for(const fps of [30,60,144]){
  const a=await binici(),dt=1/fps;assert.equal(api.tur(a),'tek');for(let i=0;i<fps;i++)a.kare(dt);
  const dur=a.uc(),kal=pt(api.bone(a.obj,'Hips')),iv=.5,B=['RightArm','RightForeArm','RightHand','LeftForeArm','Spine2'].map(n=>api.bone(a.obj,n));let son=null,az=9,t=0,k=0;const iz=[];
  api.basla(a,0,iv,iv*api.TEMAS);
  while(t<iv*6-1e-6){a.kare(dt);t+=dt;const q=B.map(b=>b.getWorldQuaternion(new THREE.Quaternion()));if(son)q.forEach((x,i)=>assert.ok(x.angleTo(son[i])/dt<34,B[i].name+' '+fps+' '+(x.angleTo(son[i])/dt).toFixed(1)));son=q;
   if(t>iv*2){az=Math.min(az,a.uc().distanceTo(dur));iz.push([t,a.uc()])}assert.ok(pt(api.bone(a.obj,'Hips')).distanceTo(kal)<1e-6,'kalça eyerden ayrılmaz');
   const on=pt(a.el).sub(pt(a.el.parent)).normalize(),av=V(0,1,0).applyQuaternion(a.el.getWorldQuaternion(new THREE.Quaternion()));assert.ok(on.angleTo(av)<.90,'bilek sınırı');
   if(t>=iv*(k+1)-1e-6&&k<5){k++;api.basla(a,k%2,iv,iv*api.TEMAS)}}
  assert.ok(az>.12,'vuruşlar arasında bekleme duruşuna dönülmez');yol[fps]=iz;
  for(let i=0;i<fps*.35;i++)a.kare(dt);assert.ok(a.uc().distanceTo(dur)<.12,'bırakınca yumuşakça beklemeye iner');a.kdMounted=false;api.restore(a)}
 for(const [t,p] of yol[30]){const L=yol[144],j=L.findIndex(q=>q[0]>=t);if(j<1)continue;const [t0,a]=L[j-1],[t1,b]=L[j];assert.ok(a.clone().lerp(b,(t-t0)/(t1-t0)).distanceTo(p)<.30,'30 ile 144 kare aynı yerde '+t.toFixed(2))}});
test('temas pozu gerçek hasar anına denk gelir; saldırı hızı değişince de',()=>{
 for(const sure of [.3,.5,.9])for(const oran of [.36,.42,.5]){const b={adim:1,sure,temas:sure*oran,t:sure*oran};assert.ok(Math.abs(api.faz(b)-1-api.TEMAS)<.005);let o=-1;for(let i=0;i<=40;i++){b.t=sure*i/40;const f=api.faz(b);assert.ok(f>o);o=f}}});
test('binekte bitirici yoktur, büyücü ve yay kendi yolunda kalır, hasar tek kapıdan geçer',()=>{
 assert.match(combat,/iki=!!mount&&!ranged&&P\.cls!=='mag'/);assert.match(combat,/KD_KOMBO_BINEK=\{pay:\[1,1\]/);assert.match(combat,/heavy=!iki&&adim===ns-1/);assert.ok(!/hurtEnt|landImpact|P\.x=|P\.z=/.test(savas),'görüntü katmanı hasar ve konum yazmaz');
 assert.equal(api.tur({kdMounted:true,kdSockets:new Map([['Right',{profile:'staff',side:'Right'}]])}),null);assert.equal(api.tur({kdMounted:true,kdNin:{yay:true}}),null);assert.equal(api.tur({kdMounted:false,kdFan:{}}),null)});
