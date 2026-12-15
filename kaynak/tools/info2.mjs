import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {getBounds} from '@gltf-transform/functions';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
for(const f of process.argv.slice(2)){const d=await io.read(f);const r=d.getRoot();let tris=0;for(const m of r.listMeshes())for(const p of m.listPrimitives()){const i=p.getIndices();tris+=(i?i.getCount():p.getAttribute('POSITION').getCount())/3}
const b=getBounds(r.listScenes()[0]);console.log(f.split('/').pop(),'tris',tris|0,'meshes',r.listMeshes().length,'mats',r.listMaterials().length,'tex',r.listTextures().length,r.listTextures().slice(0,3).map(t=>t.getSize()&&t.getSize().join('x')).join(','),'size',b.max.map((v,i)=>(v-b.min[i]).toFixed(1)).join('x'))}
