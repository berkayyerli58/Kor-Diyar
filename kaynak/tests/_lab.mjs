import fs from 'node:fs';import * as THREE from 'three';import {clone} from 'three/addons/utils/SkeletonUtils.js';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
export const read=p=>fs.readFileSync(new URL(p,import.meta.url));
function noImages(b){const n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n);for(const m of j.meshes)for(const p of m.primitives)delete p.material;for(const k of ['images','textures','samplers','materials'])delete j[k];let d=Buffer.from(JSON.stringify(j));d=Buffer.concat([d,Buffer.alloc((4-d.length%4)%4,32)]);const h=Buffer.alloc(20),bh=Buffer.alloc(8);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+d.length+bin.length,8);h.writeUInt32LE(d.length,12);h.writeUInt32LE(0x4e4f534a,16);bh.writeUInt32LE(bin.length,0);bh.writeUInt32LE(0x004e4942,4);return Buffer.concat([h,d,bh,bin])}
const L=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
export const parse=b=>{b=noImages(b);return new Promise((r,j)=>L.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'',r,j))};
export {THREE,clone};
