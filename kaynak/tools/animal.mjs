import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune, dedup, textureCompress, resample} from '@gltf-transform/functions';
import sharp from 'sharp';
import fs from 'fs';
// kullanım: node animal.mjs girdi.glb/gltf çıktı.json '{"idle":"regex","walk":"regex",...}' [maxTex]
const [,,inp,out,spec,maxTex]=process.argv;const map=JSON.parse(spec);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc=await io.read(inp);const root=doc.getRoot();
const anims=root.listAnimations();console.log('clips:',anims.map(a=>a.getName()+'('+a.listChannels().length+')').join(', '));
const keep=new Set();
for(const [k,re] of Object.entries(map)){const r=new RegExp(re,'i');const a=anims.find(a=>!keep.has(a)&&r.test(a.getName()));if(a){a.setName(k);keep.add(a)}else console.log('YOK',k)}
anims.forEach(a=>{if(!keep.has(a))a.dispose()});
const T=+maxTex||1024;
await doc.transform(dedup(),resample(),prune(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[T,T],quality:84}));
const {json,resources}=await io.writeJSON(doc,{format:'gltf'});
for(const b of json.buffers||[]){const r=resources[b.uri];b.uri='data:application/octet-stream;base64,'+Buffer.from(r).toString('base64')}
for(const im of json.images||[]){if(im.uri&&resources[im.uri]){im.uri='data:image/webp;base64,'+Buffer.from(resources[im.uri]).toString('base64')}}
fs.writeFileSync(out,JSON.stringify(json));console.log('ok',out,fs.statSync(out).size);
