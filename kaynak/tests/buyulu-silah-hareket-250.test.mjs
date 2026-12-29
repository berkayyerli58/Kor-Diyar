import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url));
const mage=read('../../oyun/assets/chars/meshy_mage.glb');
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

const S=p=>read('../src/'+p).toString(),vr=S('game_vurus.js'),source=S('game_weapon_rig.js')+S('game_mage_pose.js')+'let KD_KOMBO_ESKI=false;const kdNinTut=()=>{};'+vr.slice(vr.indexOf('const KD_VR='),vr.indexOf('/* ---- Kara Büyücü ve Ay Işığı ---- 7.'))+vr.slice(vr.indexOf('const KD_VR_AD='),vr.indexOf('// Eski silah katmanları'))+vr.slice(vr.indexOf('function kdVurusClips('),vr.indexOf('/* Ninja · Sağ, sol'))+S('game_bs_hareket.js');
const api=new Function('THREE','SkeletonUtils','mergeGeometries',source+';return {gait:kdNaturalGait,clips:kdBsClips,avuc:kdBsAvuc,V:KD_BS_VURUS,B:KD_BS_BECERI,klip:kdBsKlip}')(THREE,{clone},mergeGeometries);
test('Büyülü Silah Ustası · klipler gerçek büyücü iskeletinde: kılıç avuçta, bilek doğal, ayak yerde, ağız gövdeye ve yere girmez',async()=>{
 const g=await parse(mage),once=()=>g.animations.map(a=>a.name);assert.ok(api.gait(g,'mag',1.78));const eski=new Set(once()),asa=g.animations.find(a=>a.name==='idle');assert.ok(api.clips(g,1.78));for(const n of eski)assert.ok(once().includes(n));assert.equal(g.animations.find(a=>a.name==='idle'),asa,'asalı bekleme değişmez');assert.ok(!once().some(n=>n.startsWith('kd_bs_x')));
 const r=g.scene,bb=new THREE.Box3().setFromObject(r,true),s=1.78/(bb.max.y-bb.min.y);r.scale.multiplyScalar(s);r.position.y=-bb.min.y*s;const obj=new THREE.Group();obj.add(r);obj.updateMatrixWorld(true);const mix=new THREE.AnimationMixer(r),b=n=>r.getObjectByName('mixamorig'+n)||r.getObjectByName(n),V=n=>b(n).getWorldPosition(new THREE.Vector3()),A=api.avuc(r),el=b('RightHand'),taban=Math.min(V('LeftFoot').y,V('RightFoot').y),imza=new Set(),yay=[];
 const h=new THREE.Group();h.position.copy(A.pos);h.quaternion.copy(A.rot);h.scale.setScalar(1/el.getWorldScale(new THREE.Vector3()).x*.94);el.add(h);const kilic=h.quaternion.clone(),asaR=api.avuc(r,0).rot,elAsa=[];
 const L=[...['guard','idle','select','walk','run'].map(n=>['kd_bs_'+n]),...api.V.map((m,i)=>['kd_bs_atk'+(i+1),m]),...Object.entries(api.B).map(([k,m])=>[api.klip(k),m])];
 for(const [ad,m] of L){const c=g.animations.find(a=>a.name===ad);assert.ok(c,ad);if(m){assert.ok(Math.abs(c.duration-m.d)<1e-6);assert.ok(Math.abs(c.userData.kdContact-m.d*m.hit)<1e-6,ad)}mix.stopAllAction();mix.clipAction(c).reset().play();h.quaternion.copy(m?.asa?asaR:kilic);const iz=[];let on=null,uzak=0;
  for(let i=0;i<=48;i++){mix.setTime(Math.min(c.duration*.9995,c.duration*i/48));obj.updateMatrixWorld(true);
   const u=h.localToWorld(new THREE.Vector3(0,1.25,0)),k=h.localToWorld(new THREE.Vector3(0,0,0)),e=V('RightHand'),d=V('RightForeArm'),par=new THREE.Vector3(0,1,0).applyQuaternion(el.getWorldQuaternion(new THREE.Quaternion())),aci=par.angleTo(e.clone().sub(d))*180/Math.PI;assert.ok(aci<46,ad+' bilek '+aci.toFixed(0)+' @'+i);
   assert.ok(Math.min(V('LeftFoot').y,V('RightFoot').y)>taban-.035,ad+' ayak '+i);assert.ok(u.y>-.04,ad+' uç yerde '+u.y.toFixed(2)+' @'+i);
   // ağız gövde eksenine girmez
   const H=V('Hips'),C=V('Neck');for(const q of [.35,.6,.85,1]){const w=k.clone().lerp(u,q),v=C.clone().sub(H),t=Math.max(0,Math.min(1,w.clone().sub(H).dot(v)/v.lengthSq()));assert.ok(w.distanceTo(H.clone().addScaledVector(v,t))>.10,ad+' ağız gövdede @'+i+' '+q)}
   if(ad===api.klip('keskin')){const y=u.clone().sub(k).normalize(),l=V('LeftHandMiddle1').sub(k),boy=l.dot(y);elAsa.push([i/48,boy,l.addScaledVector(y,-boy).length()])}
   if(on){const a=u.distanceTo(on);uzak=Math.max(uzak,a/(c.duration/48))}on=u;iz.push(u.toArray().map(v=>v.toFixed(1)))}
  assert.ok(uzak<50,ad+' uç hızı '+uzak.toFixed(1));assert.ok(!imza.has(iz.join()),ad);imza.add(iz.join());if(/atk/.test(ad)){const p=t=>{mix.setTime(c.duration*t);obj.updateMatrixWorld(true);return h.localToWorld(new THREE.Vector3(0,1.1,0)).sub(V('Hips'))};yay.push(p(m.hit+.14).sub(p(m.hit-.14)).normalize())}}
 // dört ayrı yay: sağdan sola inen, soldan sağa yatay, yükselen, tepeden inen
 assert.ok(yay[0].x>.3&&yay[0].y<0,'1 '+yay[0].toArray());assert.ok(yay[1].x<-.5&&Math.abs(yay[1].y)<.4,'2 '+yay[1].toArray());assert.ok(yay[2].y>.3&&yay[2].x>0,'3 '+yay[2].toArray());assert.ok(yay[3].y<-.6,'4 '+yay[3].toArray());
 // dönüş: gövde yükselir, bir tam tur atar, yere iner
 const c=g.animations.find(a=>a.name===api.klip('donus'));mix.stopAllAction();mix.clipAction(c).reset().play();let tur=0,on=null,ust=0,h0=null;for(let i=0;i<=120;i++){mix.setTime(c.duration*.9995*i/120);obj.updateMatrixWorld(true);const v=V('LeftUpLeg').sub(V('RightUpLeg')),a=Math.atan2(v.x,v.z);if(on!==null){let d=a-on;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;tur+=d}on=a;const y=V('Hips').y;h0??=y;ust=Math.max(ust,y-h0)}assert.ok(Math.abs(tur-2*Math.PI)<.12,'tur '+tur);assert.ok(ust>.2&&ust<.55,'yükselme '+ust)
 // Büyülü Keskinlik: sol el asaya değer, kabzadan başa doğru kayar ve etki anında başa varır
 const T=elAsa.filter(([u])=>u>=.30&&u<=.64);assert.ok(T.length>12&&T.every(([,,d])=>d<.10),'el asadan uzak '+T.map(x=>x[2].toFixed(2)));const S_=elAsa.filter(([u])=>u>=.50&&u<=.66);assert.ok(S_.every((x,i)=>!i||x[1]>=S_[i-1][1]-.005));assert.ok(S_.at(-1)[1]-S_[0][1]>.4)});
