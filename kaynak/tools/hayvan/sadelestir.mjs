// node h.mjs girdi.glb çıktı.glb üçgen doku
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune,dedup,weld,textureCompress,compactPrimitive} from '@gltf-transform/functions';import sharp from 'sharp';import {MeshoptSimplifier as S} from 'meshoptimizer';
const [,,inp,out,T='14000',X='1024']=process.argv;await S.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS),doc=await io.read(inp),root=doc.getRoot();
for(const s of root.listSkins())s.dispose();for(const a of root.listAnimations())a.dispose();
await doc.transform(weld());
for(const m of root.listMeshes())for(const p of m.listPrimitives()){
 for(const k of p.listSemantics())if(/^(JOINTS|WEIGHTS|TANGENT|COLOR|TEXCOORD_[1-9])/.test(k))p.setAttribute(k,null);
 const P=p.getAttribute('POSITION'),N=p.getAttribute('NORMAL'),U=p.getAttribute('TEXCOORD_0'),n=P.getCount(),pos=new Float32Array(n*3),at=new Float32Array(n*5),e=[];
 for(let i=0;i<n;i++){P.getElement(i,e);pos.set(e.slice(0,3),i*3);if(N){N.getElement(i,e);at.set(e.slice(0,3),i*5)}if(U){U.getElement(i,e);at.set(e.slice(0,2),i*5+3)}}
 let ix=new Uint32Array(p.getIndices().getArray()),before=ix.length/3,tgt=+T*3;
 if(ix.length>tgt*1.15){let r=S.simplifyWithAttributes(ix,pos,3,at,5,[.3,.3,.3,1.6,1.6],null,tgt,.05,['Prune']);console.log('hata',r[1].toFixed(4),r[0].length/3);ix=r[0];
  if(ix.length>tgt*1.6){r=S.simplifyWithAttributes(ix,pos,3,at,5,[.1,.1,.1,.2,.2],null,tgt,.2,['Prune','Permissive']);console.log(' ikinci',r[1].toFixed(4),r[0].length/3);ix=r[0]}}
 p.setIndices(doc.createAccessor().setType('SCALAR').setArray(ix).setBuffer(root.listBuffers()[0]));compactPrimitive(p);
 console.log(inp.split('/').pop().slice(0,50),before,'→',ix.length/3,'köşe',p.getAttribute('POSITION').getCount())}
await doc.transform(dedup(),prune(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[+X,+X],quality:88,slots:/baseColor/}),textureCompress({encoder:sharp,targetFormat:'webp',resize:[+X/2,+X/2],quality:84,slots:/^(?!.*baseColor)/}));
await io.write(out,doc);
