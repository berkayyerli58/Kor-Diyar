// node paketle.mjs <ham klasör> : at ve koşum GLB'lerini oyuna hazırlar (assets/at)
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTTextureWebP} from '@gltf-transform/extensions';import {prune,dedup,resample} from '@gltf-transform/functions';import sharp from 'sharp';import {mkdirSync,existsSync,writeFileSync,statSync} from 'node:fs';
const H=process.argv[2]||'/tmp/at',C=new URL('../../../oyun/assets/at/',import.meta.url).pathname,io=new NodeIO().registerExtensions(ALL_EXTENSIONS);mkdirSync(C,{recursive:true});
const webp=(g,px,q,o={})=>sharp(g,{limitInputPixels:false}).resize(px,px,{kernel:'lanczos3'}).webp({quality:q,effort:6,smartSubsample:true,...o}).toBuffer();
const AD={horse_Canter:'run',horse_Idle:'idle',horse_Idle1:'idle1',horse_Turn_Left:'turnL',horse_Turn_Right:'turnR',horse_Walk:'walk',horse_Walk_Back:'back'};
if(process.argv.includes('at')){
 const d=await io.read('/root/isler/Meshy_AI_Chestnut_Thunder_20261229_animate.glb'),r=d.getRoot();d.createExtension(EXTTextureWebP).setRequired(true);
 for(const a of r.listAnimations())a.setName(AD[a.getName()]);
 const m=r.listMaterials()[0].setName('at').setDoubleSided(false),B=m.getBaseColorTexture(),N=m.getNormalTexture(),O=m.getMetallicRoughnessTexture();
 for(const [t,px,q] of [[B,2048,90],[N,2048,86],[O,1024,84]])t.setImage(await webp(Buffer.from(t.getImage()),px,q)).setMimeType('image/webp');
 for(const me of r.listMeshes())for(const p of me.listPrimitives())p.setAttribute('TANGENT',null);
 await d.transform(resample(),dedup(),prune());await io.write(C+'at.glb',d);writeFileSync(C+'koyu.webp',await webp(H+'/koyu.png',2048,90));console.log('at',statSync(C+'at.glb').size>>10,'KB')}
for(const k of process.argv.slice(3).filter(x=>x!=='at')){if(!existsSync(`${H}/${k}_ham.glb`)){console.log('yok',k);continue}
 const d=await io.read(`${H}/${k}_ham.glb`),r=d.getRoot();d.createExtension(EXTTextureWebP).setRequired(true);for(const m of r.listMaterials())m.dispose();
 const T=async(f,q)=>d.createTexture(f).setImage(await webp(`${H}/${k}_${f}.png`,2048,q)).setMimeType('image/webp'),m=d.createMaterial('kosum').setBaseColorTexture(await T('renk',88)).setNormalTexture(await T('nor',84)).setMetallicRoughnessTexture(await T('orm',82)).setMetallicFactor(1).setRoughnessFactor(1).setDoubleSided(k!=='k1');
 for(const me of r.listMeshes())for(const p of me.listPrimitives())p.setMaterial(m);await d.transform(dedup(),prune());await io.write(C+k+'.glb',d);console.log(k,statSync(C+k+'.glb').size>>10,'KB')}
