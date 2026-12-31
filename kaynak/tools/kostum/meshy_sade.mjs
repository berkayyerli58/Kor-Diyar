// Yüksek çözünürlüklü silahı sadeleştirir: node meshy_sade.mjs girdi çıktı hedefÜçgen   (gltf-transform kurulu klasörden çalıştırılır)
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {weld,simplify,prune,dedup,flatten,join} from '@gltf-transform/functions';import {MeshoptSimplifier} from 'meshoptimizer';
const [,,a,b,h]=process.argv;await MeshoptSimplifier.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS),d=await io.read(a);
const say=()=>{let t=0;for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives())t+=(p.getIndices()?.getCount()||p.getAttribute('POSITION').getCount())/3;return t};
for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives())for(const s of p.listSemantics())if(!['POSITION','NORMAL','TEXCOORD_0'].includes(s))p.setAttribute(s,null);
await d.transform(flatten(),join(),weld({}));const t0=say();for(const e of [.0006,.0015,.003,.006]){if(say()<=h*1.05)break;await d.transform(simplify({simplifier:MeshoptSimplifier,ratio:Math.min(1,h/say()),error:e,lockBorder:false}))}
await d.transform(prune());await io.write(b,d);console.log(b.split('/').pop(),Math.round(t0),'→',Math.round(say()));
