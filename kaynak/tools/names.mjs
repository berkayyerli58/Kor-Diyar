import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {getBounds} from '@gltf-transform/functions';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const d=await io.read(process.argv[2]);const r=d.getRoot();const cnt={};
for(const n of r.listNodes()){if(!n.getMesh())continue;const k=n.getName().replace(/[._]?\d+$/,'').replace(/\d+/g,'#');cnt[k]=(cnt[k]||0)+1}
console.log(Object.entries(cnt).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+':'+v).join(', ').slice(0,3000));
console.log('MATS',r.listMaterials().map(m=>m.getName()).join(', '))
