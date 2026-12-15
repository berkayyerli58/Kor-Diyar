import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune,dedup,weld,simplify,textureCompress,flatten,join,center,getBounds,transformMesh} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
const [,,inp,outBase,r0,r1,targetH,tex]=process.argv;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);await MeshoptSimplifier.ready;
async function make(ratio,T,suffix){const doc=await io.read(inp);
 await doc.transform(dedup(),flatten(),join(),weld({tolerance:0.0001}),center({pivot:'below'}));
 const sc=doc.getRoot().listScenes()[0];const b=getBounds(sc);const s=(+targetH)/(b.max[1]-b.min[1]);for(const n of sc.listChildren()){const t=n.getScale();n.setScale([t[0]*s,t[1]*s,t[2]*s]);const p=n.getTranslation();n.setTranslation([p[0]*s,p[1]*s,p[2]*s])}
 await doc.transform(flatten(),simplify({simplifier:MeshoptSimplifier,ratio,error:ratio<.3?0.5:0.002,lockBorder:false}),prune(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[T,T],quality:80}));
 let tris=0;for(const m of doc.getRoot().listMeshes())for(const p of m.listPrimitives()){const i=p.getIndices();tris+=(i?i.getCount():p.getAttribute('POSITION').getCount())/3}
 const {json,resources}=await io.writeJSON(doc,{format:'gltf'});for(const b of json.buffers||[])b.uri='data:application/octet-stream;base64,'+Buffer.from(resources[b.uri]).toString('base64');
 for(const im of json.images||[])if(im.uri&&resources[im.uri])im.uri='data:image/webp;base64,'+Buffer.from(resources[im.uri]).toString('base64');
 const out=outBase+suffix+'.json';fs.writeFileSync(out,JSON.stringify(json));console.log('ok',out,tris|0,(fs.statSync(out).size/1e6).toFixed(1)+'MB')}
await make(+r0,+tex||1024,'_lod0');if(+r1>0)await make(+r1,256,'_lod1');
