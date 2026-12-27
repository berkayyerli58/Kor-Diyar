// Çift el kliplerini oyunun kendi koduyla üretip ölçen yardımcı (test dosyası değildir).
import fs from 'node:fs';import * as THREE from 'three';import {clone} from 'three/addons/utils/SkeletonUtils.js';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
export const read=p=>fs.readFileSync(new URL(p,import.meta.url));
function noImages(b){const n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n);for(const m of j.meshes)for(const p of m.primitives)delete p.material;for(const k of ['images','textures','samplers','materials'])delete j[k];let d=Buffer.from(JSON.stringify(j));d=Buffer.concat([d,Buffer.alloc((4-d.length%4)%4,32)]);const h=Buffer.alloc(20),bh=Buffer.alloc(8);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+d.length+bin.length,8);h.writeUInt32LE(d.length,12);h.writeUInt32LE(0x4e4f534a,16);bh.writeUInt32LE(bin.length,0);bh.writeUInt32LE(0x004e4942,4);return Buffer.concat([h,d,bh,bin])}
const L=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
export const parse=b=>{b=noImages(b);return new Promise((r,j)=>L.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'',r,j))};
export {THREE,clone};

const S=f=>read('../src/'+f).toString(),iron=S('game_iron_sword.js'),vr=S('game_vurus.js');
const code=S('game_weapon_rig.js')+S('game_mage_pose.js')+iron.slice(iron.indexOf('const KD_GRIP_AXIS'),iron.indexOf('function kdPrepareWarriorGrip'))+vr.slice(vr.indexOf('// 187'),vr.indexOf('// Eski silah')).replace(/for\(const \[cls,o\][\s\S]*?\}\);/,'')+S('game_cift_el.js').split('/* ---- OYUN')[0];
export const X=new Function('THREE','SkeletonUtils','P',code+';return {gait:kdNaturalGait,clips:kdCiftClips,bone:kdRigBone,M:KD_CE_M,EL:KD_CE_EL}')(THREE,{clone},{});
export async function kur(){const g=await parse(read('../../oyun/assets/chars/meshy_warrior.glb'));X.gait(g,'war',1.84);X.clips(g,1.84);const r=g.scene,b=new THREE.Box3().setFromObject(r,true),s=1.84/(b.max.y-b.min.y);r.scale.multiplyScalar(s);r.position.y=-b.min.y*s;r.updateMatrixWorld(true);return {g,r,mix:new THREE.AnimationMixer(r)}}
// Klip boyunca: iki avucun ortak sap doğrusuna uzaklığı, avuç arası, bilek açısı, uç yüksekliği.
export function olc({g,r,mix},ad,n=30){const c=g.animations.find(a=>a.name===ad),D=57.2958,o={hata:c.userData.kdTutusHata*100,bilek:0,ucMin:9,ar:[9,0]},b=x=>X.bone(r,x),p=x=>b(x).getWorldPosition(new THREE.Vector3()),q=x=>b(x).getWorldQuaternion(new THREE.Quaternion());mix.stopAllAction();mix.clipAction(c).reset().play();
 for(let i=0;i<=n;i++){mix.setTime(c.duration*Math.min(.9999,i/n));r.updateMatrixWorld(true);const el=(s,k)=>{const h=b(s+'Hand');return p(s+'Hand').add(X.EL[k].pos.clone().multiplyScalar(h.getWorldScale(new THREE.Vector3()).x).applyQuaternion(q(s+'Hand')))},R=el('Right',1),L=el('Left',0),y=R.clone().sub(L),d=y.length();y.normalize();
  o.ar=[Math.min(o.ar[0],d),Math.max(o.ar[1],d)];o.ucMin=Math.min(o.ucMin,R.y+y.y*1.6);for(const s of ['Right','Left'])o.bilek=Math.max(o.bilek,p(s+'Hand').sub(p(s+'ForeArm')).angleTo(new THREE.Vector3(0,1,0).applyQuaternion(q(s+'Hand')))*D)}return o}
