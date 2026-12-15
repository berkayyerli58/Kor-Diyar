import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
for(const f of process.argv.slice(2)){const d=await io.read(f);const r=d.getRoot();let tris=0;for(const m of r.listMeshes())for(const p of m.listPrimitives()){const i=p.getIndices();tris+=(i?i.getCount():p.getAttribute('POSITION').getCount())/3}
console.log(f,'tris',tris|0,'skins',r.listSkins().length,'joints',r.listSkins().map(s=>s.listJoints().length),'tex',r.listTextures().map(t=>t.getSize()&&t.getSize().join('x')).join(','),'\n  anims:',r.listAnimations().map(a=>a.getName()+':'+(a.listSamplers()[0]?a.listSamplers()[0].getInput().getMax([])[0].toFixed(1):'')).join(' | '))}
