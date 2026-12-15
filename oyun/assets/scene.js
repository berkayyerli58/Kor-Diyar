
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {SMAAPass} from 'three/addons/postprocessing/SMAAPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {CSM} from 'three/addons/csm/CSM.js';
import {Tree} from '@dgreenheck/ez-tree';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const $=s=>document.querySelector(s);const L=$('#load');const say=t=>L.textContent=t;
/* ---------------- Grafik ayar seviyeleri (GRAPHICS.md ile aynı) ---------------- */
const PRESETS={
 low:   {name:'Düşük', pr:.75,tex:1,shadow:'none',smaa:false,msaa:0,bloom:false,grass:12000,grassR:28,treeMul:.5,fog:.0062,lod:.6,sharpen:0},
 medium:{name:'Orta',  pr:1,  tex:1,shadow:'single',smaa:true,msaa:0,bloom:false,grass:32000,grassR:40,treeMul:.75,fog:.0052,lod:.8,sharpen:.15},
 high:  {name:'Yüksek',pr:1,  tex:1,shadow:'csm',smaa:true,msaa:0,bloom:true,grass:60000,grassR:52,treeMul:1,fog:.0046,lod:1,sharpen:.22},
 ultra: {name:'Ultra', pr:1,  tex:2,shadow:'csm',smaa:true,msaa:4,bloom:true,grass:95000,grassR:64,treeMul:1,fog:.0042,lod:1.35,sharpen:.25}
};
let qk=(()=>{try{return localStorage.getItem('kut_gfx')||'high'}catch(e){return 'high'}})();if(!PRESETS[qk])qk='high';let Q=PRESETS[qk];

/* ---------------- Renderer ---------------- */
const cv=$('#cv');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',stencil:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,Q.pr));renderer.setSize(innerWidth,innerHeight);
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.82;renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=Q.shadow!=='none';renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const ANISO=Math.min(16,renderer.capabilities.getMaxAnisotropy());
THREE.Cache.enabled=true;renderer.info.autoReset=false;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.25,1400);
camera.position.set(-150,58,150);
const controls=new OrbitControls(camera,cv);controls.target.set(-40,6,20);controls.enableDamping=true;controls.maxPolarAngle=1.48;controls.minDistance=3;controls.maxDistance=420;

/* ---------------- Asset önbelleği (Cache Storage + bellek) ---------------- */
async function cachedFetch(url){try{const c=await caches.open('kut-assets-v1');let r=await c.match(url);if(!r){r=await fetch(url);if(r.ok)c.put(url,r.clone())}return r}catch(e){return fetch(url)}}
const gltfL=new GLTFLoader();const texL=new THREE.TextureLoader();
const _cib=window.createImageBitmap?window.createImageBitmap.bind(window):null;try{window.createImageBitmap=undefined}catch(e){}
function b64(s){const b=atob(s);const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function toGLB(txt){const j=JSON.parse(txt);const parts=[];let off=0;const add=u=>{const o=off;parts.push(u);off+=u.length;const pad=(4-off%4)%4;if(pad){parts.push(new Uint8Array(pad));off+=pad}return o};
 const bufOff=[];(j.buffers||[]).forEach((b,i)=>{const u=b.uri&&b.uri.startsWith('data:')?b64(b.uri.split(',')[1]):new Uint8Array(0);bufOff[i]=add(u)});
 (j.bufferViews||[]).forEach(v=>{v.byteOffset=(v.byteOffset||0)+bufOff[v.buffer||0];v.buffer=0});
 (j.images||[]).forEach(im=>{if(im.uri&&im.uri.startsWith('data:')){const m=im.uri.match(/^data:([^;]+);base64,(.*)$/);const u=b64(m[2]);const o=add(u);j.bufferViews=j.bufferViews||[];j.bufferViews.push({buffer:0,byteOffset:o,byteLength:u.length});im.bufferView=j.bufferViews.length-1;im.mimeType=m[1];delete im.uri}});
 j.buffers=[{byteLength:off}];const bin=new Uint8Array(off);let p=0;for(const u of parts){bin.set(u,p);p+=u.length}
 let js=new TextEncoder().encode(JSON.stringify(j));const jp=(4-js.length%4)%4;const jsP=new Uint8Array(js.length+jp).fill(32);jsP.set(js);
 const out=new Uint8Array(12+8+jsP.length+8+bin.length);const dv=new DataView(out.buffer);dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,out.length,true);
 dv.setUint32(12,jsP.length,true);dv.setUint32(16,0x4E4F534A,true);out.set(jsP,20);dv.setUint32(20+jsP.length,bin.length,true);dv.setUint32(24+jsP.length,0x004E4942,true);out.set(bin,28+jsP.length);return out.buffer}
async function blobTex(url){const r=await cachedFetch(url);const u=URL.createObjectURL(await r.blob());return texL.load(u)}
function lazyTex(url,onL){const t=new THREE.Texture();cachedFetch(url).then(r=>r.blob()).then(b=>{const im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true;onL&&onL(t)};im.src=URL.createObjectURL(b)});return t}

const MODEL={};
async function loadModel(id){if(MODEL[id])return MODEL[id];const r=await cachedFetch('assets/models/'+id+'.json');const txt=await r.text();
 return MODEL[id]=await new Promise((res,rej)=>gltfL.parse(toGLB(txt),'assets/models/',res,rej))}
const TEX={};
function tex(id,kind,size,srgb){const k=`${id}_${kind}_${size}k`;if(TEX[k])return TEX[k];const t=lazyTex('assets/tex/'+k+'.webp');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return TEX[k]=t}
function pbr(id,rep=1,opt={}){const s=opt.size||1;const m=new THREE.MeshStandardMaterial({map:tex(id,'diff',s,true),normalMap:tex(id,'nor',s),roughnessMap:tex(id,'arm',s),aoMap:tex(id,'arm',s),metalness:0,roughness:1,...opt.mat});
 m.aoMapIntensity=.9;m.normalScale.set(1,1);if(rep!==1){for(const t of [m.map,m.normalMap,m.roughnessMap]){t.repeat.set(rep,rep)}}return m}

/* ---------------- Gürültü ---------------- */
function hash(x,z){const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)}
function vnoise(x,z){const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi;const u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf);
 const a=hash(xi,zi),b=hash(xi+1,zi),c=hash(xi,zi+1),d=hash(xi+1,zi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,z,o=5){let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*vnoise(x*f,z*f);f*=2.03;a*=.5}return s}
const sm=t=>t<0?0:t>1?1:t*t*(3-2*t);const clamp=(v,a,b)=>v<a?a:v>b?b:v;const lerp=(a,b,t)=>a+(b-a)*t;

/* ---------------- Dünya düzeni ---------------- */
const SIZE=640,HALF=SIZE/2;
const VILLAGE={x:-70,z:30,r:56,h:5},BATTLE={x:40,z:-120,r:50},GATE={x:236,z:42};
const riverX=z=>150+22*Math.sin(z*.011)+8*Math.sin(z*.031);
const FALL_Z=-168;
const PATHS=[[[-70,30],[-20,22],[40,26],[100,30],[150,31],[195,36],[236,42]],[[-20,22],[0,-30],[22,-80],[38,-118]],[[-70,30],[-110,60],[-150,110]]];
function segDist(px,pz,a,b){const dx=b[0]-a[0],dz=b[1]-a[1];const t=clamp(((px-a[0])*dx+(pz-a[1])*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(px-a[0]-dx*t,pz-a[1]-dz*t)}
function pathDist(x,z){let d=1e9;for(const p of PATHS)for(let i=0;i<p.length-1;i++)d=Math.min(d,segDist(x,z,p[i],p[i+1]));return d}
function riverBed(z){return z<FALL_Z?16:-1.5}
function H(x,z){
 let h=fbm(x*.008,z*.008)*26-8+fbm(x*.03+7,z*.03-3,4)*5;
 const r=Math.max(Math.abs(x),Math.abs(z))/HALF;if(r>.7){const k=sm((r-.7)/.3);h+=k*(70+fbm(x*.02,z*.02)*90)}
 // dağ kütlesi: zindan ve şelale yamacı
 const dm=Math.hypot(x-250,z+40);h+=Math.max(0,1-dm/150)**1.6*55*(0.6+fbm(x*.03,z*.03)*.8);
 if(z<FALL_Z+6)h+=sm((FALL_Z+6-z)/20)*22*Math.max(0,1-Math.abs(x-150)/120);
 // köy düzlüğü
 const dv=Math.hypot(x-VILLAGE.x,z-VILLAGE.z);if(dv<VILLAGE.r+30){const t=sm((dv-VILLAGE.r)/30);h=lerp(VILLAGE.h,h,t)}
 const db=Math.hypot(x-BATTLE.x,z-BATTLE.z);if(db<BATTLE.r+25){const t=sm((db-BATTLE.r)/25);h=lerp(3+fbm(x*.05,z*.05)*2,h,t)}
 // zindan kapısı önü
 const dg=Math.hypot(x-GATE.x+14,z-GATE.z);if(dg<22){h=lerp(13,h,sm((dg-10)/12))}
 // yollar hafif gömülü
 const pd=pathDist(x,z);if(pd<5)h-=.35*(1-pd/5);
 // nehir yatağı ve kıyılar
 const rd=Math.abs(x-riverX(z));const bed=riverBed(z)+(z<FALL_Z?0:0);
 if(rd<26){const t=sm((rd-7)/19);h=lerp(Math.min(h,bed),h,t)}
 return h}
function waterY(z){return z<FALL_Z-1?19.2:1.4}

/* ---------------- Arazi ---------------- */
async function buildTerrain(){
 const seg=Q.tex>1?400:320;const g=new THREE.PlaneGeometry(SIZE,SIZE,seg,seg);g.rotateX(-Math.PI/2);
 const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,H(p.getX(i),p.getZ(i)));g.computeVertexNormals();
 const n=g.attributes.normal;const w0=new Float32Array(p.count*4),w1=new Float32Array(p.count*4);
 // katmanlar: 0 çim, 1 orman zemini, 2 patika, 3 kaya, 4 yanık toprak, 5 kaldırım, 6 çamurlu kıyı
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),slope=1-n.getY(i);const w=[1,0,0,0,0,0,0];
  const f=fbm(x*.02+30,z*.02-11,3);w[1]=sm((f-.48)/.14)*1.2;w[0]=1-w[1]*.85;
  const rd=Math.abs(x-riverX(z));const bank=1-sm((rd-6)/12);w[6]=bank*1.6;
  const pd=pathDist(x,z);const pw=1-sm((pd-1.6)/2.6);w[2]=pw*2.2;
  const dv=Math.hypot(x-VILLAGE.x,z-VILLAGE.z);w[5]=(1-sm((dv-24)/10))*2.6;
  const db=Math.hypot(x-BATTLE.x,z-BATTLE.z);w[4]=(1-sm((db-BATTLE.r+10)/18))*(0.7+fbm(x*.07,z*.07,3))*2;
  w[3]=sm((slope-.18)/.14)*4+sm((y-55)/25)*2;
  let s=0;for(const v of w)s+=v;for(let k=0;k<7;k++){const v=w[k]/s;if(k<4)w0[i*4+k]=v;else w1[i*4+k-4]=v}}
 g.setAttribute('sw0',new THREE.BufferAttribute(w0,4));g.setAttribute('sw1',new THREE.BufferAttribute(w1,4));
 // tek-hücre PBR doku dizileri
 const LAYERS=['aerial_grass_rock','forrest_ground_01','rocky_trail_02','mossy_rock','burned_ground_01','cobblestone_floor_08','brown_mud_leaves_01'];
 const S=Q.tex>1?2048:1024;
 async function arr(kind){const data=new Uint8Array(S*S*4*LAYERS.length);const oc=new OffscreenCanvas(S,S);const cx=oc.getContext('2d',{willReadFrequently:true});
  for(let l=0;l<LAYERS.length;l++){const r=await cachedFetch(`assets/tex/${LAYERS[l]}_${kind}_${S/1024}k.webp`);const bm=await _cib(await r.blob());cx.clearRect(0,0,S,S);cx.drawImage(bm,0,0,S,S);data.set(cx.getImageData(0,0,S,S).data,l*S*S*4)}
  const t=new THREE.DataArrayTexture(data,S,S,LAYERS.length);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=ANISO;if(kind==='diff')t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t}
 say('Arazi dokuları hazırlanıyor…');const [TD,TN,TA]=await Promise.all([arr('diff'),arr('nor'),arr('arm')]);
 const dummyN=new THREE.DataTexture(new Uint8Array([128,128,255,255]),1,1);dummyN.needsUpdate=true;
 const mat=new THREE.MeshStandardMaterial({roughness:1,metalness:0,normalMap:dummyN});
 mat.onBeforeCompile=sh=>{sh.uniforms.tD={value:TD};sh.uniforms.tN={value:TN};sh.uniforms.tA={value:TA};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 sw0;attribute vec4 sw1;varying vec4 vS0;varying vec4 vS1;varying vec3 vWp;varying vec3 vWn;')
   .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvS0=sw0;vS1=sw1;vWp=(modelMatrix*vec4(transformed,1.)).xyz;vWn=normalize(mat3(modelMatrix)*objectNormal);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
precision highp sampler2DArray;uniform sampler2DArray tD;uniform sampler2DArray tN;uniform sampler2DArray tA;varying vec4 vS0;varying vec4 vS1;varying vec3 vWp;varying vec3 vWn;
vec3 tAlb;
vec3 triW(){vec3 b=pow(abs(normalize(vWn)),vec3(4.));return b/(b.x+b.y+b.z);}
vec3 tri(sampler2DArray t,float s,float l){vec3 b=triW();return texture(t,vec3(vWp.zy*s,l)).rgb*b.x+texture(t,vec3(vWp.xz*s,l)).rgb*b.y+texture(t,vec3(vWp.xy*s,l)).rgb*b.z;}vec3 tNor;vec3 tArm;
void terrainSample(){float w[7];w[0]=vS0.x;w[1]=vS0.y;w[2]=vS0.z;w[3]=vS0.w;w[4]=vS1.x;w[5]=vS1.y;w[6]=vS1.z;
 vec2 uv=vWp.xz*.19;vec2 uvR=vWp.zy*.08;float sc[7];sc[0]=.07;sc[1]=.16;sc[2]=.2;sc[3]=.09;sc[4]=.14;sc[5]=.22;sc[6]=.16;
 float hw[7];float tot=0.;vec3 al[7];
 for(int i=0;i<7;i++){hw[i]=0.;if(w[i]<.01)continue;vec2 u=vWp.xz*sc[i];al[i]=i==3?tri(tD,sc[i],3.):texture(tD,vec3(u,float(i))).rgb;float hgt=dot(al[i],vec3(.33));hw[i]=pow(w[i]*(hgt+.35),3.);tot+=hw[i];}
 tAlb=vec3(0);tNor=vec3(0);tArm=vec3(0);
 for(int i=0;i<7;i++){if(hw[i]<=0.)continue;float k=hw[i]/tot;vec2 u=vWp.xz*sc[i];tAlb+=al[i]*k;if(i==3){tNor+=vec3(0.,0.,1.)*k*.6+(tri(tN,sc[i],3.)*2.-1.)*k*.4;tArm+=tri(tA,sc[i],3.)*k;}else{tNor+=(texture(tN,vec3(u,float(i))).xyz*2.-1.)*k;tArm+=texture(tA,vec3(u,float(i))).rgb*k;}}
 float macro=texture(tD,vec3(vWp.xz*.011,0.)).g;tAlb*=mix(.82,1.12,macro);tNor=normalize(tNor);}`)
   .replace('#include <map_fragment>','terrainSample();diffuseColor.rgb*=tAlb*mix(1.,tArm.r,.85);')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(tArm.g,.35,1.);')
   .replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;','vec3 mapN=tNor;');
 };
 const m=new THREE.Mesh(g,reg(mat));m.receiveShadow=true;scene.add(m);return m}

/* ---------------- Gökyüzü, ışık, sis ---------------- */
let sun,csm=null;
async function buildLighting(){
 const r=await cachedFetch('assets/hdri/kloofendal_misty_morning_puresky_2k.json');const j=await r.json();const bin=Uint8Array.from(atob(j.b64),c=>c.charCodeAt(0));
 const hdr=new RGBELoader().parse(bin.buffer);const t=new THREE.DataTexture(hdr.data,hdr.width,hdr.height,THREE.RGBAFormat,hdr.type);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.LinearSRGBColorSpace;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;
 const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(t).texture;scene.background=t;scene.backgroundIntensity=.85;scene.environmentIntensity=.55;scene.backgroundBlurriness=.02;
 scene.fog=new THREE.FogExp2(0x7f8b8e,Q.fog);
 scene.add(new THREE.HemisphereLight(0xb9c6cf,0x3b3427,.25));
 const dir=new THREE.Vector3(-.55,-.62,.56).normalize();
 if(Q.shadow==='csm'){csm=new CSM({maxFar:420,cascades:3,mode:'practical',parent:scene,shadowMapSize:2048,lightDirection:dir,camera,lightIntensity:2.4,shadowBias:-.00025,lightMargin:80});
  csm.lights.forEach(l=>{l.color.set(0xfff0d8);l.shadow.normalBias=.04})}
 else{sun=new THREE.DirectionalLight(0xfff0d8,2.4);sun.position.copy(dir).multiplyScalar(-200);scene.add(sun,sun.target);
  if(Q.shadow==='single'){sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-90,right:90,top:90,bottom:-90,near:1,far:500});sun.shadow.bias=-.0004;sun.shadow.normalBias=.05}}}
const csmMats=[];function reg(m){if(csm&&!csmMats.includes(m)){const prev=m.onBeforeCompile;csm.setupMaterial(m);const mine=m.onBeforeCompile;if(prev&&prev!==mine){m.onBeforeCompile=(sh,r)=>{prev.call(m,sh,r);mine.call(m,sh,r)}}csmMats.push(m)}return m}

/* ---------------- Örnekli LOD sistemi (GPU instancing + mesafeye göre seviye) ---------------- */
const LODGROUPS=[];
class InstLOD{constructor(levels,dists,cast=true){this.levels=levels;this.dists=dists;this.items=[];this.meshes=levels.map(parts=>parts.map(p=>{const m=new THREE.InstancedMesh(p.geo,reg(p.mat),1);m.count=0;m.castShadow=cast&&!p.noShadow;m.receiveShadow=true;m.frustumCulled=false;m.userData.local=p.local;scene.add(m);return m}));LODGROUPS.push(this)}
 add(matrix){this.items.push(matrix.clone())}
 finalize(){const n=this.items.length;this.meshes.forEach(lv=>lv.forEach((m,i)=>{const nm=new THREE.InstancedMesh(m.geometry,m.material,Math.max(1,n));nm.castShadow=m.castShadow;nm.receiveShadow=true;nm.frustumCulled=false;nm.userData.local=m.userData.local;nm.count=0;scene.remove(m);scene.add(nm);lv[i]=nm}));this.pos=this.items.map(m=>new THREE.Vector3().setFromMatrixPosition(m));this.update(camera.position,true)}
 update(cp){const cnt=this.levels.map(()=>0);const tmp=new THREE.Matrix4();const fr=FR;
  for(let i=0;i<this.items.length;i++){const d=this.pos[i].distanceTo(cp);let lv=-1;for(let k=0;k<this.dists.length;k++)if(d<this.dists[k]*Q.lod){lv=k;break}if(lv<0)continue;
   SPH.center.copy(this.pos[i]);SPH.radius=this.radius||8;if(!fr.intersectsSphere(SPH))continue;
   this.meshes[lv].forEach(m=>{tmp.multiplyMatrices(this.items[i],m.userData.local);m.setMatrixAt(cnt[lv],tmp)});cnt[lv]++}
  this.meshes.forEach((lv,k)=>lv.forEach(m=>{m.count=cnt[k];m.visible=cnt[k]>0;m.instanceMatrix.needsUpdate=true}))}}
const FR=new THREE.Frustum(),SPH=new THREE.Sphere(),PM=new THREE.Matrix4();
function partsOf(root){root.updateMatrixWorld(true);const out=[];root.traverse(o=>{if(o.isMesh){const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(mt=>{if(mt.map)mt.map.anisotropy=ANISO;mt.metalness=mt.metalnessMap?1:mt.metalness;mt.envMapIntensity=1});out.push({geo:o.geometry,mat:o.material,local:o.matrixWorld.clone()})}});return out}
async function modelLOD(id,dists=[45,160],cast=true){const [a,b]=await Promise.all([loadModel(id+'_lod0'),loadModel(id+'_lod1')]);const g=new InstLOD([partsOf(a.scene),partsOf(b.scene)],dists,cast);const bb=new THREE.Box3().setFromObject(a.scene);g.radius=bb.getSize(new THREE.Vector3()).length()*.6;g.size=bb.getSize(new THREE.Vector3());g.minY=bb.min.y;return g}
const M4=(x,y,z,ry=0,s=1,rx=0,rz=0)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(s,s,s));
const rnd=(()=>{let s=1337;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();const R=(a,b)=>a+rnd()*(b-a);

/* ---------------- Ağaçlar (EZ-Tree, MIT) ---------------- */
async function buildTrees(){say('Ağaçlar üretiliyor…');
 const kinds=[['Oak Medium',13],['Ash Medium',15],['Pine Medium',17],['Aspen Medium',14],['Oak Large',18],['Pine Large',22]];const groups=[];
 for(const [preset,hgt] of kinds){const lv=[];for(const detail of [1,.45]){const t=new Tree();t.loadPreset(preset);t.options.seed=Math.floor(R(1,99999));
   if(detail<1){for(const k in t.options.branch.sections)t.options.branch.sections[k]=Math.max(2,Math.round(t.options.branch.sections[k]*detail));for(const k in t.options.branch.segments)t.options.branch.segments[k]=Math.max(3,Math.round(t.options.branch.segments[k]*detail));t.options.leaves.count=Math.round(t.options.leaves.count*.55);t.options.leaves.size*=1.35}
   t.generate();t.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(t);const s=hgt/(bb.max.y-bb.min.y);
   const parts=[];for(const m of [t.branchesMesh,t.leavesMesh]){if(!m)continue;parts.push({geo:m.geometry,mat:treeMat(m.material,m===t.leavesMesh,preset),local:new THREE.Matrix4().makeScale(s,s,s)})}lv.push(parts)}
  const g=new InstLOD(lv,[90,330]);g.radius=hgt;groups.push(g)}
 const free=(x,z)=>{const y=H(x,z);if(Math.abs(x)>HALF-20||Math.abs(z)>HALF-20)return false;if(Math.abs(x-riverX(z))<16)return false;if(pathDist(x,z)<6)return false;if(Math.hypot(x-VILLAGE.x,z-VILLAGE.z)<VILLAGE.r+4)return false;if(Math.hypot(x-BATTLE.x,z-BATTLE.z)<BATTLE.r-4)return false;if(y>70)return false;return true};
 const N=Math.round(420*Q.treeMul);let placed=0,tries=0;
 while(placed<N&&tries<N*40){tries++;const x=R(-HALF,HALF),z=R(-HALF,HALF);const f=fbm(x*.02+30,z*.02-11,3);if(f<.43&&rnd()>.12)continue;if(!free(x,z))continue;
  const y=H(x,z);const pine=y>24||z<-140;const g=groups[pine?(rnd()<.5?2:5):[0,1,3,4][Math.floor(rnd()*4)]];g.add(M4(x,y-.3,z,R(0,6.28),R(.8,1.25)));placed++}
 // savaş alanında kuru ağaçlar
 groups.forEach(g=>g.finalize());return placed}
const TREES=[];const TMATS={};const tUni={uT:{value:0}};
function treeMat(src,leaf,preset){const key=preset+(leaf?'L':'B');if(TMATS[key])return TMATS[key];
 const m=new THREE.MeshStandardMaterial({map:src.map||null,normalMap:src.normalMap||null,color:src.color?src.color.clone():0xffffff,roughness:leaf?.75:.92,metalness:0,alphaTest:leaf?.5:0,side:leaf?THREE.DoubleSide:THREE.FrontSide,envMapIntensity:.55});
 if(m.map){m.map.colorSpace=THREE.SRGBColorSpace;m.map.anisotropy=ANISO}if(leaf){m.color.multiplyScalar(.72)}
 m.onBeforeCompile=sh=>{sh.uniforms.uT=tUni.uT;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>',`#include <begin_vertex>
  vec3 ip=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]);float hh=max(0.,position.y);float ph=ip.x*.13+ip.z*.11;
  float sw=(sin(uT*1.1+ph)*.6+sin(uT*2.3+ph*1.7)*.25)*hh*hh*${leaf?'0.0009':'0.0004'};transformed.x+=sw;transformed.z+=sw*.6;
  ${leaf?'transformed+=vec3(sin(uT*4.+position.x*2.+ph),sin(uT*5.+position.z*2.),cos(uT*4.5+position.y*2.))*0.035*hh*.08;':''}`)};
 return TMATS[key]=m}

/* ---------------- Kayalar, uçurumlar, bitki örtüsü ---------------- */
async function scatter(){say('Kayalar ve bitki örtüsü yerleştiriliyor…');
 const rocks=await Promise.all(['rock_moss_set_01','rock_moss_set_02','boulder_01','rock_face_01'].map(id=>modelLOD(id,[55,200])));
 for(let i=0;i<260;i++){const x=R(-HALF+10,HALF-10),z=R(-HALF+10,HALF-10);if(Math.hypot(x-VILLAGE.x,z-VILLAGE.z)<VILLAGE.r)continue;if(pathDist(x,z)<5)continue;
  const y=H(x,z),sl=Math.abs(H(x+1,z)-y)+Math.abs(H(x,z+1)-y);if(sl<.25&&rnd()>.35)continue;const g=rocks[Math.floor(rnd()*4)];g.add(M4(x,y-.4,z,R(0,6.28),R(.8,2.8)))}
 // nehir kenarı kaya dizileri
 for(let z=-300;z<300;z+=7){for(const s of [-1,1]){if(rnd()<.45)continue;const x=riverX(z)+s*R(7,11);const g=rocks[Math.floor(rnd()*3)];g.add(M4(x,H(x,z)-.3,z,R(0,6),R(.7,1.8)))}}
 const cliff=await modelLOD('namaqualand_cliff_01',[90,320]);
 for(const [x,z,s,r] of [[150,FALL_Z-4,5.2,0],[132,FALL_Z-2,4,1.2],[170,FALL_Z-3,4.4,-1.1],[248,10,5,2.4],[262,62,5.5,-.6],[214,72,4,1.6],[230,-8,4.6,.4]])cliff.add(M4(x,H(x,z)-3,z,r,s));
 const veg=await Promise.all(['fern_02','shrub_02'].map(id=>modelLOD(id,[40,90],true)));
 for(let i=0;i<900*Q.treeMul;i++){const x=R(-HALF+20,HALF-20),z=R(-HALF+20,HALF-20);const f=fbm(x*.02+30,z*.02-11,3);if(f<.46)continue;if(pathDist(x,z)<4||Math.abs(x-riverX(z))<9)continue;if(Math.hypot(x-VILLAGE.x,z-VILLAGE.z)<VILLAGE.r)continue;
  veg[rnd()<.6?0:1].add(M4(x,H(x,z)-.1,z,R(0,6.28),R(.7,1.4)))}
 const trunk=await modelLOD('dead_tree_trunk',[60,200]),stump=await modelLOD('tree_stump_01',[45,120]);
 for(let i=0;i<26;i++){const a=R(0,6.28),r=R(10,BATTLE.r+8),x=BATTLE.x+Math.cos(a)*r,z=BATTLE.z+Math.sin(a)*r;(rnd()<.5?trunk:stump).add(M4(x,H(x,z)-.2,z,R(0,6.28),R(.9,1.6)))}
 for(const g of [...rocks,cliff,...veg,trunk,stump])g.finalize()}

/* ---------------- Çimen (örnekli, rüzgârlı) ---------------- */
let grass=null;const gUni={uT:{value:0},uC:{value:new THREE.Vector3()},uR:{value:40}};
function buildGrass(){
 const B=3,SEG=4,pos=[],col=[],idx=[];let vi=0;
 for(let b=0;b<B;b++){const a=b/B*Math.PI+R(-.3,.3),ox=R(-.18,.18),oz=R(-.18,.18),h=R(.45,.85),w=R(.045,.07),bend=R(.15,.35);
  for(let s=0;s<=SEG;s++){const t=s/SEG,ww=w*(1-t*.92),y=h*t,bx=bend*t*t;
   for(const side of [-1,1]){pos.push(ox+Math.cos(a)*ww*side+Math.sin(a)*bx,y,oz+Math.sin(a)*ww*side-Math.cos(a)*bx*0);col.push(t,t,t)}
   if(s<SEG){idx.push(vi,vi+1,vi+2,vi+1,vi+3,vi+2)}vi+=2}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 const mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.82,metalness:0,side:THREE.DoubleSide,vertexColors:true});
 mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,gUni);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;uniform vec3 uC;uniform float uR;varying float vTip;varying float vFade;varying vec3 vGc;')
  .replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 ip=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]);float tip=color.r;vTip=tip;
   float wv=sin(uT*1.7+ip.x*.21+ip.z*.17)*.5+sin(uT*3.1+ip.x*.6)*.18;transformed.x+=wv*tip*tip*.28;transformed.z+=wv*tip*tip*.12;
   float d=distance(ip.xz,uC.xz);vFade=1.-smoothstep(uR*.7,uR,d);transformed*=vFade;
   float n=fract(sin(dot(ip.xz,vec2(12.9898,78.233)))*43758.5453);vGc=mix(vec3(.16,.2,.07),vec3(.3,.31,.12),n);`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vTip;varying float vFade;varying vec3 vGc;')
  .replace('#include <color_fragment>','diffuseColor.rgb=mix(vGc*.45,vGc*1.25+vec3(.04,.04,0.),vTip);');};
 grass=new THREE.InstancedMesh(g,reg(mat),Q.grass);grass.frustumCulled=false;grass.receiveShadow=true;grass.castShadow=false;scene.add(grass);grass.userData.at=new THREE.Vector3(1e9,0,0)}
function refillGrass(cp){const R2=Q.grassR;gUni.uR.value=R2;const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),s=new THREE.Vector3();let n=0;let tries=0;
 while(n<Q.grass&&tries<Q.grass*4){tries++;const a=Math.random()*6.283,r=Math.sqrt(Math.random())*R2,x=cp.x+Math.cos(a)*r,z=cp.z+Math.sin(a)*r;
  if(Math.abs(x-riverX(z))<8.5)continue;if(pathDist(x,z)<2.4)continue;if(Math.hypot(x-VILLAGE.x,z-VILLAGE.z)<34)continue;if(Math.hypot(x-BATTLE.x,z-BATTLE.z)<BATTLE.r-10)continue;
  const y=H(x,z);if(Math.abs(H(x+1,z)-y)+Math.abs(H(x,z+1)-y)>.9)continue;if(y>55)continue;
  e.set(0,Math.random()*6.28,0);q.setFromEuler(e);const sc=.8+Math.random()*.7;s.set(sc,sc*(.8+Math.random()*.6),sc);m.compose(v.set(x,y-.03,z),q,s);grass.setMatrixAt(n++,m)}
 grass.count=n;grass.instanceMatrix.needsUpdate=true;grass.userData.at.copy(cp)}

/* ---------------- Su: nehir ve şelale ---------------- */
const waterMats=[];
function buildWater(){const wn=lazyTex('assets/tex/water_nor.webp');wn.wrapS=wn.wrapT=THREE.RepeatWrapping;
 const mk=()=>{const m=new THREE.MeshPhysicalMaterial({color:0x1d3a3a,roughness:.06,metalness:0,transparent:true,opacity:.86,normalMap:wn,normalScale:new THREE.Vector2(.55,.55),envMapIntensity:1.35,clearcoat:.6,clearcoatRoughness:.08});m.normalMap=wn.clone();m.normalMap.repeat.set(1,6);m.normalMap.needsUpdate=true;waterMats.push(m);return m};
 for(const [z0,z1,yf] of [[-320,FALL_Z-1,19.2],[FALL_Z+5,320,1.4]]){const segs=120,pos=[],uv=[],idx=[];for(let i=0;i<=segs;i++){const z=z0+(z1-z0)*i/segs,cx=riverX(z),hw=14;pos.push(cx-hw,yf,z,cx+hw,yf,z);uv.push(0,i/segs*((z1-z0)/14),1,i/segs*((z1-z0)/14));if(i<segs){const b=i*2;idx.push(b,b+2,b+1,b+1,b+2,b+3)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=mk();m.normalMap.repeat.set(1,1);const w=new THREE.Mesh(g,reg(m));w.receiveShadow=true;scene.add(w)}
 // şelale: dikey akış + köpük + sis
 const c=document.createElement('canvas');c.width=128;c.height=512;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,128,512);for(let i=0;i<260;i++){const px=Math.random()*128,w=Math.random()*3+1,l=Math.random()*200+60,py=Math.random()*512;const gr=x.createLinearGradient(0,py,0,py+l);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,`rgba(255,255,255,${Math.random()*.6+.3})`);gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(px,py,w,l);x.fillRect(px,py-512,w,l)}
 const ft=new THREE.CanvasTexture(c);ft.wrapS=ft.wrapT=THREE.RepeatWrapping;
 const fm=new THREE.MeshStandardMaterial({vertexColors:true,color:0xdfeae8,alphaMap:ft,transparent:true,opacity:.92,roughness:.15,depthWrite:false,side:THREE.DoubleSide,envMapIntensity:1.2});fm.userData.flow=ft;waterMats.push(fm);
 const cx=riverX(FALL_Z);const fg=new THREE.PlaneGeometry(26,19.6,8,12);{const p=fg.attributes.position,c=[];for(let i=0;i<p.count;i++){const v=(p.getY(i)+9.8)/19.6,u=(p.getX(i)+13)/26;const a=Math.min(1,v<.92?1:(1-v)/.08)*Math.min(1,Math.min(u,1-u)/.12)*Math.min(1,v/.06+.25);c.push(1,1,1,a)}fg.setAttribute('color',new THREE.Float32BufferAttribute(c,4))}const fall=new THREE.Mesh(fg,fm);fall.position.set(cx,10.4,FALL_Z+.8);scene.add(fall);
 const fall2=fall.clone();fall2.material=fm.clone();fall2.material.alphaMap=ft;fall2.position.z+=1.4;fall2.scale.set(.9,1,1);scene.add(fall2);
 const mistT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
 const mist=new THREE.Group();for(let i=0;i<40;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:mistT,transparent:true,opacity:.25,depthWrite:false,color:0xe8f0f0}));s.position.set(cx+R(-14,14),R(1,6),FALL_Z+R(2,10));s.scale.setScalar(R(5,10));s.userData.v=R(.3,.9);mist.add(s)}scene.add(mist);WF.mist=mist}
const WF={};

/* ---------------- Asya esintili köy (PBR malzemelerle modellenmiş yapılar) ---------------- */
let MAT={};
function uvBox(w,h,d,ts=2){const g=new THREE.BoxGeometry(w,h,d);const uv=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<uv.count;i++){const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i));const sx=nx>.5?d:w,sy=ny>.5?d:h;uv.setXY(i,uv.getX(i)*sx/ts,uv.getY(i)*sy/ts)}g.setAttribute('uv1',uv.clone());return g}
function roofGeo(len,dep,rise,curl=.9,seg=18){// kavisli, uçları kalkık çatı yüzeyi (tek eğim)
 const pos=[],uv=[],idx=[];const nx=seg,nz=10;for(let i=0;i<=nx;i++){const u=i/nx;const x=(u-.5)*len;const endCurl=Math.pow(Math.abs(u-.5)*2,6)*curl;
  for(let j=0;j<=nz;j++){const v=j/nz;const z=v*dep;const y=rise*(1-Math.pow(v,.62))+v*v*.35+endCurl*(.3+v*.9)-(v>.92?0:0);pos.push(x,y,z);uv.push(x/2.2,z/1.6)}}
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=i*(nz+1)+j,b=a+nz+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('uv1',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
function mesh(g,m,x,y,z,ry=0,par){const o=new THREE.Mesh(g,reg(m));o.userData.st=true;o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;(par||scene).add(o);return o}
function roof(par,w,d,y,rise,over=1.6,curl=1){const L=w+over*2,D=d/2+over;for(const s of [1,-1]){const r=mesh(roofGeo(L,D,rise,curl),MAT.roof,0,y,0,0,par);r.rotation.y=s>0?0:Math.PI;r.material.side=THREE.DoubleSide}
 const ridge=mesh(new THREE.CylinderGeometry(.28,.28,L*.92,10),MAT.ridge,0,y+rise+.18,0,0,par);ridge.rotation.z=Math.PI/2;
 for(const s of [-1,1]){const orn=mesh(new THREE.ConeGeometry(.3,1.3,8),MAT.ridge,s*L*.46,y+rise+.7,0,0,par);orn.rotation.z=-s*.5}}
function house(x,z,ry,w,d,stories=1,big=false){const g=new THREE.Group();g.position.set(x,H(x,z),z);g.rotation.y=ry;scene.add(g);
 const baseH=1.1;mesh(uvBox(w+1.2,baseH,d+1.2,2),MAT.stone,0,baseH/2-.3,0,0,g);
 // basamaklar
 for(let i=0;i<3;i++)mesh(uvBox(2.6,.28,.6,2),MAT.stone,0,.14+i*.28-.3,d/2+1.2+(2-i)*.55,0,g);
 const wallH=3.1;let y=baseH-.3;
 for(let s=0;s<stories;s++){const sw=w-s*1.6,sd=d-s*1.4;
  // sütunlar
  const cols=Math.max(2,Math.round(sw/2.4));for(let i=0;i<=cols;i++)for(const zz of [-sd/2,sd/2]){mesh(new THREE.CylinderGeometry(.2,.24,wallH,12),MAT.wood,-sw/2+i*sw/cols,y+wallH/2,zz,0,g)}
  for(const xx of [-sw/2,sw/2])mesh(new THREE.CylinderGeometry(.2,.24,wallH,12),MAT.wood,xx,y+wallH/2,0,0,g);
  // sıvalı duvarlar ve ahşap kuşaklar
  mesh(uvBox(sw-.1,wallH*.98,sd-.1,2.2),MAT.plaster,0,y+wallH/2,0,0,g);
  for(const hh of [.25,wallH-.2])mesh(uvBox(sw+.3,.24,sd+.3,1.5),MAT.wood,0,y+hh,0,0,g);
  // kafesli pencereler ve kapı
  for(let i=1;i<cols;i+=2){const px=-sw/2+i*sw/cols+sw/cols/2;const win=new THREE.Group();win.position.set(px,y+wallH*.56,sd/2+.06);g.add(win);
   mesh(uvBox(1.3,1.1,.1,1),MAT.dark,0,0,0,0,win);for(let k=-2;k<=2;k++){mesh(uvBox(.05,1.05,.06,1),MAT.wood,k*.26,0,.05,0,win);mesh(uvBox(1.25,.05,.06,1),MAT.wood,0,k*.21,.05,0,win)}}
  if(s===0){mesh(uvBox(1.7,2.4,.12,1.2),MAT.door,0,y+1.2,sd/2+.06,0,g);mesh(uvBox(2.1,.22,.3,1),MAT.wood,0,y+2.5,sd/2+.12,0,g)}
  // çatı
  const ry2=y+wallH+.12;roof(g,sw,sd,ry2,big?2.6:2.1,big?2:1.6,big?1.3:1);
  y=ry2+.9}
 return g}
function pagoda(x,z,floors=4){const g=new THREE.Group();g.position.set(x,H(x,z),z);scene.add(g);mesh(uvBox(9,1.4,9,2),MAT.stone,0,.4,0,0,g);let y=1.1,w=6.4;
 for(let f=0;f<floors;f++){const h=f===0?3.2:2.3;for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]])mesh(new THREE.CylinderGeometry(.18,.2,h,10),MAT.wood,a*w/2,y+h/2,b*w/2,0,g);
  mesh(uvBox(w-.2,h*.97,w-.2,2),MAT.plaster,0,y+h/2,0,0,g);mesh(uvBox(w+.3,.22,w+.3,1.5),MAT.wood,0,y+h-.15,0,0,g);
  // dört yöne kavisli saçak
  for(let k=0;k<4;k++){const r=mesh(roofGeo(w+3.2,w/2+1.6,1.4,1.1),MAT.roof,0,y+h+.05,0,k*Math.PI/2,g);r.material.side=THREE.DoubleSide;r.position.set(0,y+h+.05,0)}
  y+=h+1.2;w*=.8}
 const sp=mesh(new THREE.CylinderGeometry(.08,.16,4,8),MAT.ridge,0,y+1.4,0,0,g);for(let i=0;i<5;i++)mesh(new THREE.TorusGeometry(.34-i*.04,.06,6,16),MAT.ridge,0,y+.5+i*.55,0,0,g).rotation.x=Math.PI/2}
function gate(x,z,ry){const g=new THREE.Group();g.position.set(x,H(x,z),z);g.rotation.y=ry;scene.add(g);
 for(const s of [-1,1]){mesh(uvBox(1.1,.8,1.1,1),MAT.stone,s*3,.4,0,0,g);mesh(new THREE.CylinderGeometry(.32,.36,6.2,14),MAT.lacq,s*3,3.9,0,0,g)}
 mesh(uvBox(7.8,.5,.6,1.5),MAT.lacq,0,6.2,0,0,g);mesh(uvBox(7,.35,.45,1.5),MAT.lacq,0,5.2,0,0,g);mesh(uvBox(1.2,.9,.2,1),MAT.dark,0,5.75,.3,0,g);
 roof(g,7.6,1.6,6.45,.9,1.1,1.4)}
function wallRun(pts,h=2.6){for(let i=0;i<pts.length-1;i++){const [x0,z0]=pts[i],[x1,z1]=pts[i+1];const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0);const cx=(x0+x1)/2,cz=(z0+z1)/2;const y=Math.min(H(x0,z0),H(x1,z1));
 const w=mesh(uvBox(.9,h,L,2),MAT.stone,cx,y+h/2-.2,cz,a);const cap=new THREE.Group();cap.position.set(cx,y+h-.2,cz);cap.rotation.y=a;scene.add(cap);roof(cap,0.0001,0,0,.35,.0,0);cap.scale.set(1,1,1);
 const r=mesh(roofGeo(L,1.1,.45,.3,8,6),MAT.roof,cx,y+h-.25,cz,a-Math.PI/2);r.material.side=THREE.DoubleSide;const r2=mesh(roofGeo(L,1.1,.45,.3,8,6),MAT.roof,cx,y+h-.25,cz,a+Math.PI/2);r2.material.side=THREE.DoubleSide}}
function bridge(){const z=31,cx=riverX(z),span=34,w=7;const shape=new THREE.Shape();const hh=8.5;shape.moveTo(-span/2-5,-3);shape.lineTo(span/2+5,-3);shape.lineTo(span/2+5,hh-4.6);shape.quadraticCurveTo(0,hh+.9,-span/2-5,hh-4.6);shape.lineTo(-span/2-5,-3);
 const hole=new THREE.Path();hole.moveTo(-span/2+3,-3.1);hole.lineTo(span/2-3,-3.1);hole.quadraticCurveTo(0,hh*1.35,-span/2+3,-3.1);shape.holes.push(hole);
 const g=new THREE.ExtrudeGeometry(shape,{depth:w,bevelEnabled:true,bevelSize:.15,bevelThickness:.15,bevelSegments:2,curveSegments:24});g.translate(0,0,-w/2);
 const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2.5,uv.getY(i)/2.5);g.setAttribute('uv1',uv.clone());
 const b=mesh(g,MAT.bstone,cx,1.2,z,Math.PI/2);
 for(const s of [-1,1]){const rail=new THREE.Group();rail.position.set(cx+s*(w/2-.25),0,z);rail.rotation.y=Math.PI/2;scene.add(rail);
  for(let i=0;i<=10;i++){const t=i/10;const xx=-span/2-4+t*(span+8);const yy=1.2+Math.max(-1.4,(hh-4.4)-Math.pow(xx/(span/2+5),2)*(hh-4.6));mesh(uvBox(.5,1.5,.5,1),MAT.bstone,xx,yy+.6+1.2,0,0,rail);if(i<10){const x2=-span/2-4+(i+1)/10*(span+8);const y2=1.2+Math.max(-1.4,(hh-4.4)-Math.pow(x2/(span/2+5),2)*(hh-4.6));const L=Math.hypot(x2-xx,y2-yy);const bar=mesh(uvBox(L,.32,.32,1),MAT.bstone,(xx+x2)/2,(yy+y2)/2+2.6,0,0,rail);bar.rotation.z=Math.atan2(y2-yy,x2-xx)}}}}
async function buildVillage(){say('Köy inşa ediliyor…');
 MAT={stone:pbr('japanese_stone_wall'),bstone:pbr('mossy_rock'),wood:pbr('medieval_wood'),plaster:pbr('clay_plaster'),roof:pbr('grey_roof_tiles',1,{mat:{roughness:1}}),door:pbr('hinoki_planks'),
  dark:new THREE.MeshStandardMaterial({color:0x14100c,roughness:.9}),ridge:new THREE.MeshStandardMaterial({color:0x26282a,roughness:.55,metalness:.2}),lacq:pbr('hinoki_planks',1,{mat:{color:0x7a2016,roughness:.55}})};
 const V=VILLAGE;
 house(V.x-6,V.z-26,0,14,9,2,true);house(V.x-30,V.z-8,Math.PI/2,10,7,1);house(V.x+22,V.z-6,-Math.PI/2,11,7,1);house(V.x-24,V.z+22,Math.PI*.85,9,7,1);house(V.x+18,V.z+24,-Math.PI*.8,10,7,2);house(V.x+4,V.z+36,Math.PI,8,6,1);
 pagoda(V.x-40,V.z+40,5);gate(V.x+44,V.z-3,Math.PI/2);gate(V.x+8,V.z-48,0);
 wallRun([[V.x+44,V.z+5],[V.x+38,V.z+30],[V.x+18,V.z+50],[V.x-14,V.z+56]]);wallRun([[V.x+44,V.z-11],[V.x+36,V.z-38],[V.x+16,V.z-48]]);wallRun([[V.x,V.z-48],[V.x-26,V.z-46],[V.x-48,V.z-28]]);
 bridge();
 // aksesuarlar
 const P={};for(const id of ['wooden_barrels_01','wooden_crate_02','wooden_lantern_01','stone_fire_pit','wooden_bucket_01','treasure_chest','katana_stand_01'])P[id]=await modelLOD(id,[38,110]);
 const put=(id,x,z,ry=0,s=1)=>P[id].add(M4(x,H(x,z),z,ry,s));
 put('wooden_barrels_01',V.x+14,V.z-14,.4);put('wooden_barrels_01',V.x-20,V.z+6,2);put('wooden_crate_02',V.x+16,V.z-12,.2);put('wooden_crate_02',V.x+15.5,V.z-10.8,1.1,.9);put('wooden_crate_02',V.x-19,V.z+9,.6);
 put('stone_fire_pit',V.x,V.z,0,1.4);put('wooden_bucket_01',V.x+2.5,V.z+1.2);put('treasure_chest',V.x-8,V.z-17,.0,1.2);put('katana_stand_01',V.x+4,V.z-18,Math.PI);
 for(const [lx,lz] of [[8,-20],[-10,-20],[30,0],[30,-12],[-14,14],[10,16],[46,8],[46,-14],[12,-46],[4,-46]])put('wooden_lantern_01',V.x+lx,V.z+lz,R(0,6),1.3);
 for(const k in P)P[k].finalize();
 // fener ve ocak ışıkları
 for(const [lx,lz] of [[0,0],[8,-20],[-10,-20],[46,8]]){const l=new THREE.PointLight(0xff9a4a,lx||lz?6:14,lx||lz?9:16,2);l.position.set(V.x+lx,H(V.x+lx,V.z+lz)+(lx||lz?1.4:1.2),V.z+lz);scene.add(l);FIRES.push(l)}}
const FIRES=[];
function mergeStatic(){scene.updateMatrixWorld(true);const by=new Map();const rm=[];
 scene.traverse(o=>{if(o.isMesh&&o.userData.st){let g=o.geometry.clone().applyMatrix4(o.matrixWorld);g.deleteAttribute('uv1');if(g.index)g=g.toNonIndexed();if(!g.attributes.uv){g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2))}
  for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);(by.get(o.material)||by.set(o.material,[]).get(o.material)).push(g);rm.push(o)}});
 rm.forEach(o=>o.parent.remove(o));let n=0;for(const [m,gs] of by){const g=mergeGeometries(gs);g.computeBoundingSphere();const me=new THREE.Mesh(g,m);me.castShadow=me.receiveShadow=true;scene.add(me);n++}return n}

/* ---------------- Zindan girişi ve savaş alanı ---------------- */
async function buildBattle(){say('Savaş alanı ve zindan kuruluyor…');
 const door=await modelLOD('large_castle_door',[60,200]);
 // zindan girişi: kayaya oyulmuş taş kemer
 {const gy=H(GATE.x-2,GATE.z);const sh=new THREE.Shape();sh.moveTo(-6,0);sh.lineTo(6,0);sh.lineTo(6,7.5);sh.quadraticCurveTo(0,11.5,-6,7.5);sh.lineTo(-6,0);const hole=new THREE.Path();hole.moveTo(-2.6,-.1);hole.lineTo(2.6,-.1);hole.lineTo(2.6,4.6);hole.quadraticCurveTo(0,7.2,-2.6,4.6);hole.lineTo(-2.6,-.1);sh.holes.push(hole);
  const g=new THREE.ExtrudeGeometry(sh,{depth:2.4,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,curveSegments:20});const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2.4,uv.getY(i)/2.4);
  const a=new THREE.Mesh(g,reg(MAT.stone));a.position.set(GATE.x-1.2,gy-.1,GATE.z);a.rotation.y=-Math.PI/2;a.castShadow=a.receiveShadow=true;scene.add(a);
  door.add(M4(GATE.x-1.6,gy,GATE.z,-Math.PI/2,.82))}
 // savaş alanında yıkık surlar (yosunlu taş, kırık üst kenar)
 const ruin=(x,z,ry,L,h)=>{const n=Math.max(3,Math.round(L/1.6));for(let i=0;i<n;i++){const t=(i+.5)/n-.5;const hh=h*(.45+.55*Math.abs(Math.sin(i*1.7+x)))*(rnd()<.2?.4:1);const px=x+Math.sin(ry)*t*L,pz=z+Math.cos(ry)*t*L;
  const b=new THREE.Mesh(uvBox(1.3,hh,L/n+.05,2),reg(MAT.bstone));b.position.set(px,H(px,pz)+hh/2-.4,pz);b.rotation.set(R(-.04,.04),ry,R(-.05,.05));b.castShadow=b.receiveShadow=true;scene.add(b)}};
 ruin(BATTLE.x-30,BATTLE.z-14,.5,22,4.2);ruin(BATTLE.x+26,BATTLE.z-26,2.1,18,3.6);ruin(BATTLE.x+8,BATTLE.z+34,-1.3,14,3);ruin(BATTLE.x-36,BATTLE.z+20,1.1,10,2.4);
 const W={};for(const id of ['antique_katana_01','antique_estoc','ornate_war_hammer','ornate_medieval_mace','wooden_axe','kite_shield','stone_fire_pit'])W[id]=await modelLOD(id,[30,80]);
 for(let i=0;i<46;i++){const a=R(0,6.28),r=R(2,BATTLE.r-6),x=BATTLE.x+Math.cos(a)*r,z=BATTLE.z+Math.sin(a)*r;const ids=Object.keys(W).filter(k=>k!=='stone_fire_pit');const id=ids[Math.floor(rnd()*ids.length)];
  const stuck=rnd()<.35&&id!=='kite_shield';W[id].add(M4(x,H(x,z)+(stuck?.6:.04),z,R(0,6.28),1,stuck?R(-.3,.3)+(id.includes('katana')||id.includes('estoc')?-Math.PI/2:0):-Math.PI/2*(id==='kite_shield'?1:0)+R(-.1,.1),stuck?R(-.2,.2):Math.PI/2*(id==='kite_shield'?0:1)))}
 for(const [dx,dz] of [[0,0],[-22,10],[18,-20]]){const x=BATTLE.x+dx,z=BATTLE.z+dz;W.stone_fire_pit.add(M4(x,H(x,z),z,R(0,6),1.3));const l=new THREE.PointLight(0xff7a2a,10,14,2);l.position.set(x,H(x,z)+1.3,z);scene.add(l);FIRES.push(l);EMB.push(new THREE.Vector3(x,H(x,z)+.6,z))}
 for(const [x,z] of [[GATE.x-8,GATE.z-7],[GATE.x-8,GATE.z+7]]){const l=new THREE.PointLight(0xff8a3a,12,18,2);l.position.set(x,H(x,z)+3.2,z);scene.add(l);FIRES.push(l);EMB.push(new THREE.Vector3(x,H(x,z)+2.6,z))}
 for(const k in W)W[k].finalize();door.finalize()}
const EMB=[];
/* ateş ve duman parçacıkları */
let fireSys=null;
function buildFire(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const r=g.createRadialGradient(32,32,1,32,32,32);r.addColorStop(0,'rgba(255,240,200,1)');r.addColorStop(.35,'rgba(255,140,40,.8)');r.addColorStop(1,'rgba(120,20,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
 const ft=new THREE.CanvasTexture(c);const N=EMB.length*40;const geo=new THREE.BufferGeometry();const p=new Float32Array(N*3),life=new Float32Array(N);
 for(let i=0;i<N;i++){life[i]=Math.random()}geo.setAttribute('position',new THREE.BufferAttribute(p,3));geo.setAttribute('life',new THREE.BufferAttribute(life,1));
 const m=new THREE.PointsMaterial({map:ft,size:1.1,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xffb060,sizeAttenuation:true});
 fireSys=new THREE.Points(geo,m);fireSys.frustumCulled=false;scene.add(fireSys);fireSys.userData.seed=Float32Array.from({length:N},()=>Math.random())}
function tickFire(dt){if(!fireSys)return;const p=fireSys.geometry.attributes.position,l=fireSys.geometry.attributes.life,sd=fireSys.userData.seed;
 for(let i=0;i<l.count;i++){let v=l.getX(i)+dt*(.7+sd[i]*.6);if(v>1)v-=1;l.setX(i,v);const e=EMB[Math.floor(i/40)];const a=sd[i]*40;p.setXYZ(i,e.x+Math.sin(a+v*3)*.35*(1-v),e.y+v*2.4,e.z+Math.cos(a+v*2)*.35*(1-v))}
 p.needsUpdate=true;l.needsUpdate=true;FIRES.forEach((f,i)=>f.intensity=(f.userData.b??=f.intensity)*(.85+Math.sin(T*13+i*7)*.08+Math.sin(T*23+i)*.06))}

/* ---------------- Son işleme: SMAA/MSAA, minimum bloom, kontrollü keskinlik, ACES ---------------- */
let composer,sharpPass,bloomPass,smaaPass;
const SharpenShader={uniforms:{tDiffuse:{value:null},res:{value:new THREE.Vector2()},amt:{value:.2}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 res;uniform float amt;varying vec2 vUv;void main(){vec2 p=1./res;vec4 c=texture2D(tDiffuse,vUv);vec3 n=texture2D(tDiffuse,vUv+vec2(0,p.y)).rgb+texture2D(tDiffuse,vUv-vec2(0,p.y)).rgb+texture2D(tDiffuse,vUv+vec2(p.x,0)).rgb+texture2D(tDiffuse,vUv-vec2(p.x,0)).rgb;
 vec3 mn=min(c.rgb,min(texture2D(tDiffuse,vUv+vec2(0,p.y)).rgb,texture2D(tDiffuse,vUv+vec2(p.x,0)).rgb)),mx=max(c.rgb,max(texture2D(tDiffuse,vUv+vec2(0,p.y)).rgb,texture2D(tDiffuse,vUv+vec2(p.x,0)).rgb));
 vec3 s=c.rgb+(c.rgb*4.-n)*amt;gl_FragColor=vec4(clamp(s,mn*.9,mx*1.1),c.a);}`};
function buildPost(){const w=innerWidth*renderer.getPixelRatio(),h=innerHeight*renderer.getPixelRatio();
 const rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:Q.msaa});composer=new EffectComposer(renderer,rt);composer.addPass(new RenderPass(scene,camera));
 if(Q.bloom){bloomPass=new UnrealBloomPass(new THREE.Vector2(w,h),.12,.35,.92);composer.addPass(bloomPass)}
 composer.addPass(new OutputPass());
 if(Q.smaa){smaaPass=new SMAAPass(w,h);composer.addPass(smaaPass)}
 if(Q.sharpen>0){sharpPass=new ShaderPass(SharpenShader);sharpPass.uniforms.res.value.set(w,h);sharpPass.uniforms.amt.value=Q.sharpen;composer.addPass(sharpPass)}}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);if(sharpPass)sharpPass.uniforms.res.value.set(innerWidth*renderer.getPixelRatio(),innerHeight*renderer.getPixelRatio());if(csm)csm.updateFrustums()});

/* ---------------- Serbest kamera, ölçüm turu, FPS ---------------- */
const keys={};addEventListener('keydown',e=>keys[e.code]=true);addEventListener('keyup',e=>keys[e.code]=false);
let free=false;$('#bCam').onclick=()=>{free=!free;controls.enabled=!free;$('#bCam').classList.toggle('on',free)};
let bench=null;const BPATH=[[-150,58,150,-40,6,20],[-95,14,62,-70,7,30],[-60,10,-5,-62,8,-25],[60,14,40,150,4,31],[150,9,-120,150,12,-170],[110,16,-150,40,4,-118],[60,10,-80,40,3,-125],[200,22,60,236,14,42],[120,60,160,-40,6,20]];
$('#bBench').onclick=()=>{bench={t:0,dur:20,frames:[]};$('#bench').textContent='Ölçülüyor…'};
const T0=performance.now();let T=0,last=performance.now(),acc=0,fc=0,lastG=0;
const tmpv=new THREE.Vector3();
window.__shot=(c)=>{window.__pause=true;camera.position.set(c[0],Math.max(c[1],H(c[0],c[2])+1.7),c[2]);controls.target.set(c[3],c[4],c[5]);camera.lookAt(controls.target);camera.updateMatrixWorld();PM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);FR.setFromProjectionMatrix(PM);LODGROUPS.forEach(g=>g.update(camera.position));refillGrass(camera.position);gUni.uC.value.copy(camera.position);if(csm)csm.update();renderer.info.reset();composer.render(.016);const d=renderer.domElement.toDataURL('image/jpeg',.85);return JSON.stringify({d,calls:renderer.info.render.calls,tris:renderer.info.render.triangles})};
function frame(now){if(window.__pause){requestAnimationFrame(frame);return}const dt=Math.min(.1,(now-last)/1000);last=now;T+=dt;
 if(bench){bench.t+=dt;bench.frames.push(dt*1000);const u=Math.min(.9999,bench.t/bench.dur)*(BPATH.length-1),i=Math.floor(u),f=u-i,a=BPATH[i],b=BPATH[i+1],e=f*f*(3-2*f);
  camera.position.set(lerp(a[0],b[0],e),lerp(a[1],b[1],e),lerp(a[2],b[2],e));controls.target.set(lerp(a[3],b[3],e),lerp(a[4],b[4],e),lerp(a[5],b[5],e));camera.lookAt(controls.target);
  if(bench.t>=bench.dur){const fr=bench.frames.slice(10).sort((x,y)=>y-x);const avg=1000/(fr.reduce((s,x)=>s+x,0)/fr.length);const low1=1000/(fr.slice(0,Math.max(1,Math.floor(fr.length*.01))).reduce((s,x)=>s+x,0)/Math.max(1,Math.floor(fr.length*.01)));
   const res={preset:Q.name,avg:+avg.toFixed(1),low1:+low1.toFixed(1),min:+(1000/fr[0]).toFixed(1),res:`${Math.round(innerWidth*renderer.getPixelRatio())}x${Math.round(innerHeight*renderer.getPixelRatio())}`,gpu:GPU};
   window.__bench=res;$('#bench').textContent=`Sonuç (${res.preset}, ${res.res})\nOrtalama ${res.avg} FPS · en düşük %1 ${res.low1} · en düşük ${res.min}`;bench=null}}
 else if(free){const sp=(keys.ShiftLeft?60:20)*dt;camera.getWorldDirection(tmpv);const rgt=new THREE.Vector3().crossVectors(tmpv,camera.up).normalize();
  if(keys.KeyW)camera.position.addScaledVector(tmpv,sp);if(keys.KeyS)camera.position.addScaledVector(tmpv,-sp);if(keys.KeyD)camera.position.addScaledVector(rgt,sp);if(keys.KeyA)camera.position.addScaledVector(rgt,-sp);if(keys.KeyE)camera.position.y+=sp;if(keys.KeyQ)camera.position.y-=sp;
  controls.target.copy(camera.position).addScaledVector(tmpv,10)}
 else{if(window.__cam){const c=window.__cam;camera.position.set(c[0],c[1],c[2]);controls.target.set(c[3],c[4],c[5]);window.__cam=null}controls.update()}
 camera.position.y=Math.max(camera.position.y,H(camera.position.x,camera.position.z)+1.6);
 // sistemler
 PM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);FR.setFromProjectionMatrix(PM);
 if(now-lastG>180){lastG=now;LODGROUPS.forEach(g=>g.update(camera.position))}
 if(grass){gUni.uT.value=T;gUni.uC.value.copy(camera.position);if(grass.userData.at.distanceTo(camera.position)>Q.grassR*.3)refillGrass(camera.position)}
 tUni.uT.value=T;tickActors(dt);
 waterMats.forEach(m=>{if(m.userData.flow){m.userData.flow.offset.y=T*1.3}else{m.normalMap.offset.set(T*.01,-T*.09)}});
 if(WF.mist)WF.mist.children.forEach((s,i)=>{s.position.y+=s.userData.v*dt;s.material.opacity=.22*(1-((s.position.y-1)/8));if(s.position.y>9){s.position.y=1}});
 tickFire(dt);if(csm)csm.update();else if(sun&&sun.castShadow){sun.target.position.set(camera.position.x,0,camera.position.z);sun.position.copy(sun.target.position).add(new THREE.Vector3(110,124,-112))}
 renderer.info.reset();composer.render(dt);window.__info={calls:renderer.info.render.calls,tris:renderer.info.render.triangles};
 acc+=dt;fc++;if(acc>.5){$('#fps').textContent=Math.round(fc/acc);$('#ms').textContent=(acc/fc*1000).toFixed(1)+' ms';const i=renderer.info.render;$('#stat').textContent=`Çizim çağrısı ${i.calls} · üçgen ${(i.triangles/1e6).toFixed(2)} M\nAyar ${Q.name} · çözünürlük ${Math.round(innerWidth*renderer.getPixelRatio())}x${Math.round(innerHeight*renderer.getPixelRatio())}`;window.__fps=Math.round(fc/acc);acc=0;fc=0}
 requestAnimationFrame(frame)}
let GPU='?';try{const gl=renderer.getContext();const ext=gl.getExtension('WEBGL_debug_renderer_info');GPU=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'?'}catch(e){}

/* ---------------- Karakterler (Mixamo, iskelet animasyonlu) ---------------- */
const ACTORS=[];let PLAY=false,player=null;
async function loadChar(id){window.__cs=id+' indiriliyor';const r=await fetch('assets/chars/'+id+'.json');const txt=await r.text();window.__cs=id+' çözülüyor';return await new Promise((res,rej)=>gltfL.parse(toGLB(txt),'assets/chars/',res,rej))}
function hpBar(){const c=document.createElement('canvas');c.width=128;c.height=16;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthWrite:false,transparent:true,toneMapped:false}));s.scale.set(1.5,.19,1);s.renderOrder=5;
 s.userData.draw=(f,col)=>{const x=c.getContext('2d');x.clearRect(0,0,128,16);x.fillStyle='rgba(8,8,10,.78)';x.fillRect(0,0,128,16);x.fillStyle=col;x.fillRect(2,2,124*Math.max(0,f),12);x.strokeStyle='rgba(200,170,110,.7)';x.lineWidth=2;x.strokeRect(1,1,126,14);t.needsUpdate=true};return s}
class Actor{
 constructor(g,o){this.o=o;this.root=SkeletonUtils.clone(g.scene);this.root.updateMatrixWorld(true);
  const bb=new THREE.Box3().setFromObject(this.root,true);const s=o.h/Math.max(.01,bb.max.y-bb.min.y);this.root.scale.multiplyScalar(s);
  this.root.traverse(m=>{if(m.isMesh){m.castShadow=Q.shadow!=='none';m.receiveShadow=true;m.frustumCulled=false;m.material=m.material.clone();Object.assign(m.material,o.mat);m.material.envMapIntensity=o.env??1;reg(m.material)}});
  this.mixer=new THREE.AnimationMixer(this.root);this.acts={};for(const c of g.animations)this.acts[c.name]=this.mixer.clipAction(c);
  this.hp=this.max=o.hp;this.cur=null;this.state='idle';this.lock=0;this.cd=R(.5,1.5);this.hitAt=-1;this.target=null;this.yaw=0;this.dead=0;this.combo=0;this.comboT=0;
  this.bar=hpBar();scene.add(this.bar);this.bar.userData.draw(1,o.col);scene.add(this.root);ACTORS.push(this)}
 play(n,{fade=.2,once=false,ts=1}={}){const a=this.acts[n];if(!a)return 0;const d=a.getClip().duration/ts;if(this.cur===a&&!once)return d;
  a.reset();a.enabled=true;a.setEffectiveTimeScale(ts);a.setEffectiveWeight(1);a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=once;
  if(this.cur&&this.cur!==a){a.crossFadeFrom(this.cur,fade,true)}a.play();this.cur=a;return d}
 place(x,z,yaw=0){this.home=[x,z,yaw];this.root.position.set(x,H(x,z),z);this.yaw=yaw;this.root.rotation.y=yaw}
 face(x,z,dt,k=8){const ty=Math.atan2(x-this.root.position.x,z-this.root.position.z);let d=ty-this.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));this.yaw+=d*Math.min(1,dt*k);this.root.rotation.y=this.yaw;return Math.abs(d)}
 attack(name,frac,dmg,ts=1.1){const d=this.play(name,{once:true,fade:.12,ts});this.state='atk';this.lock=d*.92;this.hitAt=d*frac;this.dmg=dmg;return d}
 hurt(n,from){if(this.state==='dead')return;if(this.state==='block'){n*=.15}this.hp-=n;this.bar.userData.draw(this.hp/this.max,this.o.col);
  if(this.hp<=0){this.hp=0;this.state='dead';this.dead=0;this.play('death',{once:true,fade:.15});return}
  if(this.acts.hit&&this.state!=='atk'&&this.state!=='block'){this.play('hit',{once:true,fade:.08,ts:1.2});this.state='hit';this.lock=.5}}
 move(dx,dz,sp,dt,anim){const x=this.root.position.x+dx*sp*dt,z=this.root.position.z+dz*sp*dt;if(Math.hypot(x-BATTLE.x,z-BATTLE.z)<BATTLE.r+40){this.root.position.x=x;this.root.position.z=z}this.play(anim,{fade:.25})}
}
function enemiesOf(a){return ACTORS.filter(b=>b.o.team!==a.o.team&&b.state!=='dead')}
function aiTick(a,dt){
 if(a.state==='dead'){a.dead+=dt;if(a.dead>6){a.hp=a.max;a.bar.userData.draw(1,a.o.col);a.place(...a.home);a.state='idle';a.cur=null;a.play('idle',{fade:.4})}return}
 if(a.lock>0){const pre=a.lock;a.lock-=dt;if(a.state==='atk'&&a.hitAt>=0){const el=(a.cur?a.cur.time/a.cur.getEffectiveTimeScale():0);if(a.cur&&a.cur.time*1>=a.hitAt*a.cur.getEffectiveTimeScale()){a.hitAt=-1;
   for(const e of enemiesOf(a)){const d=e.root.position.distanceTo(a.root.position);if(d<a.o.reach+.6){const ang=Math.atan2(e.root.position.x-a.root.position.x,e.root.position.z-a.root.position.z);let dd=ang-a.yaw;dd=Math.atan2(Math.sin(dd),Math.cos(dd));if(Math.abs(dd)<1.1)e.hurt(a.dmg*(rnd()<.15?2:1),a)}}}}
  if(a.lock<=0){a.state='idle'}else return}
 if(a===player&&PLAY)return;
 a.cd-=dt;const es=enemiesOf(a);if(!es.length){a.play(a.o.team==='p'?'idle':'idle',{fade:.4});return}
 if(!a.target||a.target.state==='dead'||!es.includes(a.target))a.target=es.sort((p,q)=>p.root.position.distanceTo(a.root.position)-q.root.position.distanceTo(a.root.position))[0];
 const t=a.target,dx=t.root.position.x-a.root.position.x,dz=t.root.position.z-a.root.position.z,d=Math.hypot(dx,dz);
 const off=a.face(t.root.position.x,t.root.position.z,dt);
 if(d>a.o.reach){const run=d>9;a.move(dx/d,dz/d,run?a.o.run:a.o.walk,dt,run?'run':'walk');return}
 // menzilde: saldırganlık sırası (aynı hedefe aynı anda tek yaratık vursun)
 if(a.o.team==='m'&&ACTORS.some(b=>b!==a&&b.o.team==='m'&&b.state==='atk')){a.play('idle',{fade:.3});return}
 if(a.cd<=0&&off<.35){const pick=a.o.moves[Math.floor(rnd()*a.o.moves.length)];a.attack(...pick);a.cd=R(a.o.cd[0],a.o.cd[1]);return}
 if(a.acts.block&&rnd()<dt*.6&&ACTORS.some(b=>b.target===a&&b.state==='atk')){a.play('block',{fade:.1});a.state='block';a.lock=.7;return}
 a.play('idle',{fade:.3})}
function playerTick(dt){const a=player;if(!a||a.state==='dead')return;
 if(a.state==='atk'||a.state==='hit'||(a.state==='block'&&a.lock>0))return;
 camera.getWorldDirection(tmpv);tmpv.y=0;tmpv.normalize();const rx=-tmpv.z,rz=tmpv.x;
 let mx=0,mz=0;if(keys.KeyW){mx+=tmpv.x;mz+=tmpv.z}if(keys.KeyS){mx-=tmpv.x;mz-=tmpv.z}if(keys.KeyD){mx-=rx;mz-=rz}if(keys.KeyA){mx+=rx;mz+=rz}
 if(keys.KeyF){a.play('block',{fade:.1});a.state='block';a.lock=.15;return}
 const m=Math.hypot(mx,mz);if(m>0){mx/=m;mz/=m;a.face(a.root.position.x+mx,a.root.position.z+mz,dt,12);const run=!keys.ShiftLeft;a.move(mx,mz,run?a.o.run:a.o.walk,dt,run?'run':'walk')}else a.play('idle',{fade:.25})}
function playerAttack(k){const a=player;if(!PLAY||!a||a.state==='dead'||a.state==='atk')return;
 const e=enemiesOf(a).sort((p,q)=>p.root.position.distanceTo(a.root.position)-q.root.position.distanceTo(a.root.position))[0];
 if(e&&e.root.position.distanceTo(a.root.position)<a.o.reach+3){a.yaw=Math.atan2(e.root.position.x-a.root.position.x,e.root.position.z-a.root.position.z);a.root.rotation.y=a.yaw}
 if(k==='combo'){const seq=[['atk1',.42,34],['atk2',.5,40],['atk3',.45,58]];if(T-a.comboT>1.6)a.combo=0;const s=seq[a.combo%3];a.combo++;a.comboT=T;a.attack(s[0],s[1],s[2],1.25)}
 else if(k==='kick')a.attack('kick',.45,26,1.2);else if(k==='cast')a.attack('power',.6,80,1.1)}
addEventListener('mousedown',e=>{if(PLAY&&e.button===0&&e.target===renderer.domElement)playerAttack('combo')});
addEventListener('keydown',e=>{if(!PLAY)return;if(e.code==='Digit1')playerAttack('combo');if(e.code==='Digit2')playerAttack('kick');if(e.code==='Digit3')playerAttack('cast')});
async function buildActors(){const [wg,mg]=await Promise.all([loadChar('warrior'),loadChar('mutant')]);
 const W1={team:'p',h:1.86,hp:900,walk:1.7,run:5.2,reach:1.9,cd:[.5,1.3],col:'#b8322a',env:1.1,mat:{metalness:.62,roughness:.44},
  moves:[['atk1',.42,34,1.15],['atk2',.5,40,1.15],['atk3',.45,58,1.1],['kick',.45,26,1.15]]};
 const M1={team:'m',h:2.5,hp:420,walk:1.25,run:4.0,reach:2.3,cd:[1.4,2.6],col:'#8a2a8c',env:.8,mat:{metalness:0,roughness:.74},
  moves:[['atk1',.48,22,1.15],['atk2',.45,18,1.1],['atk3',.55,36,1.1]]};
 player=new Actor(wg,W1);player.place(BATTLE.x,BATTLE.z+12,Math.PI);player.play('idle');
 const sp=[[BATTLE.x-6,BATTLE.z-4],[BATTLE.x+7,BATTLE.z-6]];for(const [x,z] of sp){const m=new Actor(mg,M1);m.place(x,z,0);m.play('roar');m.state='atk';m.lock=R(2,4.5);m.hitAt=-1}
 const b=$('#bCam').parentElement;const btn=document.createElement('button');btn.id='bPlay';btn.textContent='Savaşçıyı yönet';b.appendChild(btn);
 btn.onclick=()=>{PLAY=!PLAY;btn.classList.toggle('on',PLAY);if(PLAY){free=false;$('#bCam').classList.remove('on');controls.enabled=true;const p=player.root.position;controls.target.set(p.x,p.y+1.6,p.z);camera.position.set(p.x+4,p.y+3.4,p.z+6)}
  $('#help').textContent=PLAY?'W A S D: yürü/koş (Shift: yürü) · Sol tık veya 1: kombo · 2: tekme · 3: güç saldırısı · F: blok · Fare sürükle: kamera':'Fare sürükle: döndür · Tekerlek: yakınlaş · Serbest kamerada W A S D + Q E · Shift hızlı'}}
const _pp=new THREE.Vector3();
function tickActors(dt){if(!ACTORS.length)return;if(PLAY)playerTick(dt);
 for(const a of ACTORS){aiTick(a,dt);a.mixer.update(dt);const p=a.root.position;p.y=H(p.x,p.z);
  const far=p.distanceTo(camera.position);a.bar.visible=a.state!=='dead'&&far<45;a.bar.position.set(p.x,p.y+a.o.h+.35,p.z)}
 if(PLAY&&player){const p=player.root.position;_pp.set(p.x,p.y+1.6,p.z);camera.position.add(_pp.clone().sub(controls.target));controls.target.copy(_pp)}}
window.__tick=(s)=>{for(let i=0;i<s*30;i++)tickActors(1/30);return ACTORS.map(a=>a.o.team+':'+a.state+':'+Math.round(a.hp)+':'+(a.cur?a.cur.getClip().name:'-')).join(' ')};

/* ---------------- Başlat ---------------- */
$('#qrow').innerHTML=Object.entries(PRESETS).map(([k,p])=>`<button data-q="${k}" class="${k===qk?'on':''}">${p.name}</button>`).join('');
$('#qrow').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;try{localStorage.setItem('kut_gfx',b.dataset.q)}catch(_){}location.reload()};
(async()=>{try{
 say('Işık ve gökyüzü yükleniyor…');await buildLighting();
 await buildTerrain();buildWater();await buildVillage();mergeStatic();await buildBattle();buildFire();await scatter();await buildTrees();buildGrass();refillGrass(camera.position);
 buildPost();L.hidden=true;{const st=$('#stat');window.__cs='başladı';const t0=performance.now();const tm=setInterval(()=>{if(ACTORS.length){clearInterval(tm);return}$('#help').textContent='Karakterler yükleniyor ('+window.__cs+', '+Math.round((performance.now()-t0)/1000)+' sn)'},1000);
 buildActors().then(()=>{clearInterval(tm);$('#help').textContent='Savaşçıyı yönet düğmesiyle kontrolü al'}).catch(e=>{clearInterval(tm);$('#help').textContent='Karakter hatası: '+e.message;console.error(e)})}$('#hud').hidden=false;$('#help').hidden=false;window.__ready=true;window.__diag=()=>LODGROUPS.map(g=>g.meshes.map(lv=>lv.map(m=>(m.geometry.index?m.geometry.index.count/3:m.geometry.attributes.position.count/3)|0).join('+')+'x'+lv[0].count).join(' | ')+' n='+g.items.length);requestAnimationFrame(frame)
}catch(err){console.error(err);say('Hata: '+err.message)}})();
