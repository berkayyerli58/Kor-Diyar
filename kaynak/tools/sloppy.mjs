import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {prune} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';import fs from 'fs';
const [,,inp,ratio]=process.argv;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);await MeshoptSimplifier.ready;
const json=JSON.parse(fs.readFileSync(inp));const doc=await io.readJSON({json,resources:{}});let tot=0;
for(const m of doc.getRoot().listMeshes())for(const p of m.listPrimitives()){const pos=p.getAttribute('POSITION').getArray();let idx=p.getIndices();let ia=idx?idx.getArray():Uint32Array.from({length:pos.length/3},(_,i)=>i);
 const I=new Uint32Array(ia);const tgt=Math.floor(I.length*(+ratio)/3)*3;const [out]=MeshoptSimplifier.simplifySloppy(I,new Float32Array(pos),3,null,tgt,0.05);
 const map=new Map();const ni=new Uint32Array(out.length);for(let i=0;i<out.length;i++){let v=map.get(out[i]);if(v===undefined){v=map.size;map.set(out[i],v)}ni[i]=v}
 const order=[...map.keys()];for(const sem of p.listSemantics()){const a=p.getAttribute(sem);const e=a.getElementSize();const src=a.getArray();const dst=new src.constructor(order.length*e);order.forEach((o,j)=>{for(let k=0;k<e;k++)dst[j*e+k]=src[o*e+k]});const na=doc.createAccessor().setType(a.getType()).setArray(dst).setNormalized(a.getNormalized()).setBuffer(doc.getRoot().listBuffers()[0]);p.setAttribute(sem,na)}
 const acc=doc.createAccessor().setType('SCALAR').setArray(ni).setBuffer(doc.getRoot().listBuffers()[0]);p.setIndices(acc);tot+=out.length/3}
await doc.transform(prune());const {json:j2,resources}=await io.writeJSON(doc,{format:'gltf'});for(const b of j2.buffers||[])if(resources[b.uri])b.uri='data:application/octet-stream;base64,'+Buffer.from(resources[b.uri]).toString('base64');
for(const im of j2.images||[])if(im.uri&&resources[im.uri])im.uri='data:image/webp;base64,'+Buffer.from(resources[im.uri]).toString('base64');fs.writeFileSync(inp,JSON.stringify(j2));console.log('ok',inp,tot|0,(fs.statSync(inp).size/1e6).toFixed(1))
