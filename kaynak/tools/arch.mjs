import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune,dedup,weld,simplify,textureCompress,flatten,join,center} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
const [,,inp,out,ratio,maxTex]=process.argv;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read(inp);
await MeshoptSimplifier.ready;const T=+maxTex||1024;
await doc.transform(dedup(),flatten(),join(),weld({tolerance:0.0001}),simplify({simplifier:MeshoptSimplifier,ratio:+ratio,error:0.002,lockBorder:true}),prune(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[T,T],quality:82}));
let tris=0;for(const m of doc.getRoot().listMeshes())for(const p of m.listPrimitives()){const i=p.getIndices();tris+=(i?i.getCount():p.getAttribute('POSITION').getCount())/3}
const {json,resources}=await io.writeJSON(doc,{format:'gltf'});
for(const b of json.buffers||[]){b.uri='data:application/octet-stream;base64,'+Buffer.from(resources[b.uri]).toString('base64')}
for(const im of json.images||[]){if(im.uri&&resources[im.uri])im.uri='data:image/webp;base64,'+Buffer.from(resources[im.uri]).toString('base64')}
fs.writeFileSync(out,JSON.stringify(json));console.log('ok',out,tris|0,(fs.statSync(out).size/1e6).toFixed(1)+'MB')
