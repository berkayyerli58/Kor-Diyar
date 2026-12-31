// Yeni kostüm zırhları: sadeleştirir, sonra öznitelikleri meshopt ile paketler (konum ve ağırlık kaybı görünmez düzeyde). node m.mjs girdi çıktı oran
import {NodeIO,VertexLayout} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';import {weld,simplify,quantize,reorder} from '@gltf-transform/functions';import {MeshoptSimplifier,MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';
const [,,a,b,r]=process.argv;await MeshoptSimplifier.ready;await MeshoptEncoder.ready;await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder}).setVertexLayout(VertexLayout.SEPARATE),d=await io.read(a);
if(+r<1)await d.transform(weld({}),simplify({simplifier:MeshoptSimplifier,ratio:+r,error:.0012,lockBorder:false}));
for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){const w=p.getAttribute('WEIGHTS_0');if(w){const x=w.getArray(),o=new Uint8Array(x.length);for(let i=0;i<x.length;i+=4){let s=0,k=0;for(let j=0;j<4;j++){o[i+j]=Math.round(x[i+j]*255);s+=o[i+j];if(o[i+j]>o[i+k])k=j}o[i+k]+=255-s}w.setArray(o).setNormalized(true)}
 // konum 1/50 mm'ye yuvarlanır: kayan nokta kalır, sıkışması iyileşir
 const q=p.getAttribute('POSITION'),v=q.getArray();for(let i=0;i<v.length;i++)v[i]=Math.round(v[i]*32768)/32768;q.setArray(v)}
await d.transform(quantize({pattern:/^(NORMAL|TEXCOORD_0)$/,quantizeNormal:10,quantizeTexcoord:14}),reorder({encoder:MeshoptEncoder}));
d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});await io.write(b,d);
let v=0,t=0;for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){v+=p.getAttribute('POSITION').getCount();t+=p.getIndices().getCount()/3}console.log(b.split('/').pop(),v,t);
