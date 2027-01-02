
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {CSM} from 'three/addons/csm/CSM.js';
import {Tree} from '@dgreenheck/ez-tree';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const $=s=>document.querySelector(s);const L=$('#load');let say=t=>console.debug('[Kor Diyar]',t);
const GAME_BUILD='2027.01.02.312';window.__version=GAME_BUILD;
/* ---------------- Grafik ayar seviyeleri (GRAPHICS.md ile aynı) ---------------- */
const PRESETS={
 low:   {name:'Düşük', pr:.75,tex:1,shadow:'none',smaa:false,msaa:0,bloom:false,grass:12000,grassR:28,treeMul:.5,fog:.0062,lod:.6,sharpen:0},
 medium:{name:'Orta',  pr:1,  tex:1,shadow:'single',smaa:true,msaa:0,bloom:false,grass:32000,grassR:40,treeMul:.75,fog:.0052,lod:.8,sharpen:.15},
 high:  {name:'Yüksek',pr:1,  tex:1,shadow:'csm',smaa:true,msaa:0,bloom:true,grass:60000,grassR:52,treeMul:1,fog:.0046,lod:1,sharpen:.22},
 ultra: {name:'Ultra', pr:1,  tex:2,shadow:'csm',smaa:true,msaa:4,bloom:true,grass:95000,grassR:64,treeMul:1,fog:.0042,lod:1.35,sharpen:.25}
};
let qk=(()=>{try{return localStorage.getItem('kut_gfx')||'high'}catch(e){return 'high'}})();if(!PRESETS[qk])qk='high';let Q=PRESETS[qk];

/* GFX_OPTIONS */
/* ---------------- Renderer ---------------- */
const cv=$('#cv');
const renderer=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:!!kdGfxRead().values.aa,powerPreference:'high-performance',stencil:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,Q.pr));renderer.setSize(innerWidth,innerHeight);
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.82;renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=Q.shadow!=='none';renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const ANISO=Math.min(16,renderer.capabilities.getMaxAnisotropy());
THREE.Cache.enabled=true;renderer.info.autoReset=false;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(45,innerWidth/innerHeight,.25,1400);
camera.position.set(-150,58,150);

/* ---------------- Asset önbelleği (Cache Storage + bellek) ---------------- */
// Başlatıcı bütün dosyaları zaten diskte tutar ve ETag ile doğrular. Tarayıcı önbelleğine ikinci bir kopya çıkarmak her güncellemede
// yüzlerce dosyayı yeniden okuyup yazıyordu; yerel sunucuda dosya doğrudan okunur. Sesler, model ve dokuların önüne geçmez.
const KD_YEREL=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
async function cachedFetch(url){const ek=/assets\/sfx\//.test(url)?{priority:'low'}:undefined;if(KD_YEREL)return fetch(url,ek);try{const c=await caches.open('kut-assets-'+GAME_BUILD);let r=await c.match(url);if(!r){r=await fetch(url,ek);if(r.ok)c.put(url,r.clone())}return r}catch(e){return fetch(url)}}
const gltfL=new GLTFLoader();gltfL.setMeshoptDecoder(MeshoptDecoder);try{caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('kut-assets-')&&(KD_YEREL||k!=='kut-assets-'+GAME_BUILD)).map(k=>caches.delete(k)))).catch(()=>{})}catch(e){}const texL=new THREE.TextureLoader();
const _cib=window.createImageBitmap?window.createImageBitmap.bind(window):null;try{window.createImageBitmap=undefined}catch(e){}
function b64(s){const b=atob(s);const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function toGLB(txt){const j=JSON.parse(txt);const parts=[];let off=0;const add=u=>{const o=off;parts.push(u);off+=u.length;const pad=(4-off%4)%4;if(pad){parts.push(new Uint8Array(pad));off+=pad}return o};
 const bufOff=[];(j.buffers||[]).forEach((b,i)=>{const u=b.uri&&b.uri.startsWith('data:')?b64(b.uri.split(',')[1]):new Uint8Array(0);bufOff[i]=add(u)});
 (j.bufferViews||[]).forEach(v=>{v.byteOffset=(v.byteOffset||0)+bufOff[v.buffer||0];v.buffer=0;const m=v.extensions&&v.extensions.EXT_meshopt_compression;if(m){m.byteOffset=(m.byteOffset||0)+bufOff[m.buffer||0];m.buffer=0}});
 (j.images||[]).forEach(im=>{if(im.uri&&im.uri.startsWith('data:')){const m=im.uri.match(/^data:([^;]+);base64,(.*)$/);const u=b64(m[2]);const o=add(u);j.bufferViews=j.bufferViews||[];j.bufferViews.push({buffer:0,byteOffset:o,byteLength:u.length});im.bufferView=j.bufferViews.length-1;im.mimeType=m[1];delete im.uri}});
 j.buffers=[{byteLength:off}];const bin=new Uint8Array(off);let p=0;for(const u of parts){bin.set(u,p);p+=u.length}
 let js=new TextEncoder().encode(JSON.stringify(j));const jp=(4-js.length%4)%4;const jsP=new Uint8Array(js.length+jp).fill(32);jsP.set(js);
 const out=new Uint8Array(12+8+jsP.length+8+bin.length);const dv=new DataView(out.buffer);dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,out.length,true);
 dv.setUint32(12,jsP.length,true);dv.setUint32(16,0x4E4F534A,true);out.set(jsP,20);dv.setUint32(20+jsP.length,bin.length,true);dv.setUint32(24+jsP.length,0x004E4942,true);out.set(bin,28+jsP.length);return out.buffer}
async function blobTex(url){const r=await cachedFetch(url);const u=URL.createObjectURL(await r.blob());try{return await texL.loadAsync(u)}finally{URL.revokeObjectURL(u)}}
function lazyTex(url,onL){const t=new THREE.Texture();cachedFetch(url).then(r=>r.blob()).then(b=>{const im=new Image();const u=URL.createObjectURL(b);im.onload=()=>{URL.revokeObjectURL(u);t.image=im;t.needsUpdate=true;onL&&onL(t)};im.onerror=()=>URL.revokeObjectURL(u);im.src=u});return t}

const MODEL={};
async function loadModel(id){if(MODEL[id])return MODEL[id];return MODEL[id]=await kdLoadAsset('assets/models/'+id+'.json',{profile:'static'})}
const TEX={};
function tex(id,kind,size,srgb){const k=`${id}_${kind}_${size}k`;if(TEX[k])return TEX[k];const t=lazyTex('assets/tex/'+k+'.webp');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return TEX[k]=t}
const KD_TEX2K=new Set(['aerial_grass_rock','brown_mud_leaves_01','burned_ground_01','cliff_side','cobblestone_floor_08','forrest_ground_01','japanese_stone_wall','mossy_rock','rocky_trail_02']);
function pbr(id,rep=1,opt={}){const s=opt.size||(Q.tex>1&&KD_TEX2K.has(id)?2:1);const m=new THREE.MeshStandardMaterial({map:tex(id,'diff',s,true),normalMap:tex(id,'nor',s),roughnessMap:tex(id,'arm',s),aoMap:tex(id,'arm',s),metalness:0,roughness:1,...opt.mat});
 m.aoMapIntensity=.9;m.normalScale.set(1,1);if(rep!==1){for(const t of [m.map,m.normalMap,m.roughnessMap]){t.repeat.set(rep,rep)}}return m}

/* ---------------- Gürültü ---------------- */
function hash(x,z){const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)}
function vnoise(x,z){const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi;const u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf);
 const a=hash(xi,zi),b=hash(xi+1,zi),c=hash(xi,zi+1),d=hash(xi+1,zi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,z,o=5){let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*vnoise(x*f,z*f);f*=2.03;a*=.5}return s}
const sm=t=>t<0?0:t>1?1:t*t*(3-2*t);const clamp=(v,a,b)=>v<a?a:v>b?b:v;const lerp=(a,b,t)=>a+(b-a)*t;

/* YELKOR_TERRAIN */

/* ---------------- Arazi ---------------- */
// World-space cover links the terrain palette and deterministic grass cells.
function kdMeadowCover(x,z){
 const broad=fbm(x*.027+13.7,z*.027-7.2,3),fine=fbm(x*.083-4.1,z*.083+16.8,2);
 return sm((broad-.24)/.31)*.73+sm((fine-.18)/.38)*.27;
}
function kdTerrainWeights(x,z,y,slope){
 const cover=kdMeadowCover(x,z),wood=fbm(x*.018+30,z*.018-11,3);
 const forest=(.025+.64*sm((wood-.32)/.28))*(.67+.33*(1-cover)),w=[1-forest,forest,0,0,0,0,0];
 const rd=Math.abs(x-riverX(z)),channel=yelkorChannelScale(z),bank=1-sm((rd/channel-8)/16);w[6]=bank*1.9;
 const pw=yelkorRoadWeight(x,z);w[2]=pw*5.4;
 const dv=Math.hypot(x-VILLAGE.x,z-VILLAGE.z);
 // The village already has actual road/pavement meshes. Preserve its original dirt plaza.
 const pl=1-sm((dv-82)/12),pt=sm((fbm(x*.07+5,z*.07-2,2)-.53)/.07);w[2]+=pl*.7*(1-pt*.65);w[0]+=pl*pt*1.2;w[1]*=1-pl;
 const db=Math.hypot(x-BATTLE.x,z-BATTLE.z);w[4]=(1-sm((db-BATTLE.r+10)/18))*(0.7+fbm(x*.07,z*.07,3))*2;
 w[3]=sm((slope-.10)/.23)*4.4+sm((y-77)/40)*1.8+yelkorCascadeFactor(z)*(1-sm((rd-24)/11))*sm((y-waterY(z)+1)/3)*2.8+(yelkorKaynakta(x,z,0)?(1-sm((yelkorKaynakYer(x,z)[1]-3)/4))*3:0);
 const sum=w.reduce((a,b)=>a+b,0)||1;return w.map(v=>v/sum);
}
function kdGrassDensity(x,z,y,grad){
 if((Math.max(Math.abs(x),Math.abs(z))>YELKOR_WALK_LIMIT+8)||yelkorReserved(x,z,2))return 0;
 const dv=dVil(x,z),rd=Math.abs(x-riverX(z))/yelkorChannelScale(z),road=yelkorRoadAt(x,z,true);
 if(dv<100||rd<10||(rd<28&&y<waterY(z)+.5)||grad>.72||y>80||Math.hypot(x-BATTLE.x,z-BATTLE.z)<BATTLE.r-6)return 0;
 if(road&&road.d<road.w+1.1)return 0;
 const meadow=kdMeadowCover(x,z),edge=sm((dv-100)/15)*sm((rd-10)/11)*(road?sm((road.d-road.w-1.1)/3.9):1);
 const slope=1-sm((grad-.30)/.42),alt=1-sm((y-59)/21);
 return (.14+.73*sm((meadow-.14)/.70))*edge*slope*alt;
}
let kdTerrainArr=null;
async function buildTerrain(){
 const seg=Q.tex>1?400:320;const g=new THREE.PlaneGeometry(SIZE,SIZE,seg,seg);g.rotateX(-Math.PI/2);
 const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,H(p.getX(i),p.getZ(i)));g.computeVertexNormals();
 const n=g.attributes.normal;const w0=new Float32Array(p.count*4),w1=new Float32Array(p.count*4);
 // 0 çim, 1 orman zemini, 2 patika, 3 kaya, 4 yanık toprak, 5 kaldırım, 6 çamur
 for(let i=0;i<p.count;i++){const w=kdTerrainWeights(p.getX(i),p.getZ(i),p.getY(i),1-n.getY(i));
  for(let k=0;k<7;k++){if(k<4)w0[i*4+k]=w[k];else w1[i*4+k-4]=w[k]}}
 g.setAttribute('sw0',new THREE.BufferAttribute(w0,4));g.setAttribute('sw1',new THREE.BufferAttribute(w1,4));
 // tek-hücre PBR doku dizileri
 const LAYERS=['aerial_grass_rock','forrest_ground_01','rocky_trail_02','mossy_rock','burned_ground_01','cobblestone_floor_08','brown_mud_leaves_01'];
  async function arr(kind){const S=Q.tex>1&&kind!=='arm'?2048:1024;const data=new Uint8Array(S*S*4*LAYERS.length);const oc=new OffscreenCanvas(S,S);const cx=oc.getContext('2d',{willReadFrequently:true});
  for(let l=0;l<LAYERS.length;l++){const r=await cachedFetch(`assets/tex/${LAYERS[l]}_${kind}_${S/1024}k.webp`);const bm=await _cib(await r.blob());cx.clearRect(0,0,S,S);cx.drawImage(bm,0,0,S,S);data.set(cx.getImageData(0,0,S,S).data,l*S*S*4)}
  const t=new THREE.DataArrayTexture(data,S,S,LAYERS.length);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=ANISO;if(kind==='diff')t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;t.onUpdate=()=>{t.onUpdate=null;t.source.data={width:S,height:S,depth:LAYERS.length,data:null}};return t}
 say('Arazi dokuları hazırlanıyor…');const [TD,TN,TA]=await Promise.all([arr('diff'),arr('nor'),arr('arm')]);kdTerrainArr=[TD,TN,TA];
 const dummyN=new THREE.DataTexture(new Uint8Array([128,128,255,255]),1,1);dummyN.needsUpdate=true;
 const mat=new THREE.MeshStandardMaterial({roughness:1,metalness:0,normalMap:dummyN});
 mat.onBeforeCompile=sh=>{sh.uniforms.tD={value:TD};sh.uniforms.tN={value:TN};sh.uniforms.tA={value:TA};sh.uniforms.kdDT={value:kdDetMap()};sh.uniforms.kdYol={value:kdYolDoku()};sh.uniforms.kdWet=kdWet;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 sw0;attribute vec4 sw1;varying vec4 vS0;varying vec4 vS1;varying vec3 vWp;varying vec3 vWn;')
   .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvS0=sw0;vS1=sw1;vWp=(modelMatrix*vec4(transformed,1.)).xyz;vWn=normalize(mat3(modelMatrix)*objectNormal);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
precision highp sampler2DArray;uniform sampler2DArray tD;uniform sampler2DArray tN;uniform sampler2DArray tA;uniform sampler2D kdDT,kdYol;uniform float kdWet;varying vec4 vS0;varying vec4 vS1;varying vec3 vWp;varying vec3 vWn;
vec3 tAlb;vec3 tNor;vec3 tArm;float tVeg;float tWet=0.;
float kdH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float kdN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(kdH(i),kdH(i+vec2(1.,0.)),f.x),mix(kdH(i+vec2(0.,1.)),kdH(i+1.),f.x),f.y);}
vec3 triW(){vec3 b=pow(abs(normalize(vWn)),vec3(4.));return b/max(.0001,b.x+b.y+b.z);}
vec3 tri(sampler2DArray t,float s,float l){vec3 b=triW();return texture(t,vec3(vWp.zy*s,l)).rgb*b.x+texture(t,vec3(vWp.xz*s,l)).rgb*b.y+texture(t,vec3(vWp.xy*s,l)).rgb*b.z;}
void terrainSample(){
 float w[7];w[0]=vS0.x;w[1]=vS0.y;w[2]=vS0.z;w[3]=vS0.w;w[4]=vS1.x;w[5]=vS1.y;w[6]=vS1.z;
 float sc[7];sc[0]=.118;sc[1]=.185;sc[2]=.24;sc[3]=.09;sc[4]=.17;sc[5]=.22;sc[6]=.19;
 vec2 world=vWp.xz;float broad=kdN(world*.014+vec2(11.,-3.)),patchV=kdN(world*.049+vec2(-8.,19.));
 vec2 warp=(vec2(kdN(world*.027+vec2(7.,23.)),kdN(world*.027+vec2(41.,-9.)))-.5)*1.28;
 float hw[7];float tot=0.;vec3 al[7];vec2 texuv[7];
 for(int i=0;i<7;i++){hw[i]=0.;if(w[i]<.012)continue;vec2 u=world*sc[i]+(i<3?warp:warp*.23);texuv[i]=u;
  vec3 c=i==3?tri(tD,sc[i],3.):texture(tD,vec3(u,float(i))).rgb;
  // Rotated detail samples break repeating meadow and trail patches; other layers remain inexpensive.
  if(i<3){vec2 u2=mat2(.80,.60,-.60,.80)*u*1.21+vec2(.37,.79);
   c=mix(c,texture(tD,vec3(u2,float(i))).rgb,.23+.28*patchV);
   if(i==0){float dry=smoothstep(.46,.80,kdN(world*.034+vec2(70.,22.))*.7+kdN(world*.0085+vec2(3.,8.))*.42);c=c*mix(mix(vec3(.80,1.13,.86),vec3(.66,1.20,.80),broad),vec3(1.08,1.06,.74),dry*.55)+vec3(.003,.006,.008);}
   else if(i==1)c=c*mix(vec3(.84,1.03,.93),vec3(.72,1.10,.92),broad);
  }
  if(i==2||i==3||i==5||i==6){float l=dot(c,vec3(.299,.587,.114));vec3 target=i==2?vec3(.36,.28,.18):i==3?vec3(.28,.30,.31):i==5?vec3(.25,.24,.23):vec3(.25,.23,.16);c=mix(c,target*(.42+l*1.6),.17);}
  al[i]=c;float hgt=dot(c,vec3(.2126,.7152,.0722));hw[i]=pow(max(0.,w[i]),1.27)*(.84+.36*hgt);tot+=hw[i];}
 tAlb=vec3(0.);tNor=vec3(0.);tArm=vec3(0.);tVeg=0.;
 for(int i=0;i<7;i++){if(hw[i]<=0.)continue;float k=hw[i]/max(.0001,tot);vec2 u=texuv[i];tAlb+=al[i]*k;
  if(i<2)tVeg+=k;
  if(i==3){tNor+=vec3(0.,0.,1.)*k*.6+(tri(tN,sc[i],3.)*2.-1.)*k*.4;tArm+=tri(tA,sc[i],3.)*k;}
  else{vec3 nn=texture(tN,vec3(u,float(i))).xyz*2.-1.;if(i<2)nn.xy*=.56;tNor+=nn*k;tArm+=texture(tA,vec3(u,float(i))).rgb*k;}}
 tAlb*=mix(1.,.92+.14*broad+.06*(patchV-.5),tVeg);
 {// Canlı çayır yeşili; kuru yamaçlar kendi rengini korur.
  float l=dot(tAlb,vec3(.3,.59,.11));tAlb=mix(tAlb,l*mix(vec3(.72,1.17,.40),vec3(.92,1.10,.42),patchV),tVeg*mix(.52,.22,smoothstep(.5,.8,kdN(world*.034+vec2(70.,22.)))));
  // Patika: iki teker izi, ortada seyrek ot, kenarda çakıl; yağmurda izlerde su birikir.
  float yd=texture2D(kdYol,world/1400.+.5).r*8.,yk=1.-tVeg;
  if(yk>.02&&yd<7.8){float gr=kdN(world*.9);
  float iz=exp(-pow((yd-.95+.22*(gr-.5))/.24,2.))*yk*smoothstep(.25,.6,kdN(world*.11+3.));tAlb*=1.-.30*iz;tWet=max(tWet,iz*kdWet*.9);
  float cak=smoothstep(.70,.80,kdN(world*7.3)*.55+kdN(world*15.1+4.)*.45)*yk*smoothstep(.6,2.2,yd);tAlb=mix(tAlb,vec3(.42,.39,.33)*(.55+.9*kdN(world*23.)),cak*.62);
  tAlb=mix(tAlb,tAlb*vec3(.78,1.10,.62),yk*(1.-smoothstep(.15,.55,yd))*.45*smoothstep(.45,.7,kdN(world*.5+8.)));}}
 {float egim=1.-normalize(vWn).y,cip=smoothstep(.075,.20,egim+(patchV-.5)*.09)*tVeg;tAlb=mix(tAlb,vec3(.155,.128,.088)*(.62+.9*dot(tAlb,vec3(.8,1.6,.6))),cip*.62);}
${Q.det?`{vec4 d=(texture(kdDT,world*1.9)-.502)*2.;vec2 g=d.ba*.75+d.rg*.10;tNor.xy+=g*mix(.42,.10,tVeg);tAlb*=1.+(g.x+g.y)*mix(.24,.10,tVeg);
  if(tVeg>.05){vec4 e=(texture(kdDT,world*vec2(.62,.47)+warp)-.502)*2.,h=(texture(kdDT,world.yx*vec2(.171,.143)+warp*.5)-.502)*2.;float cl=kdN(world*.55)*.55+kdN(world*1.9+3.)*.45,tuft=(e.b+e.a)*.8+(h.b+h.a)*.5;
   tNor.xy+=(e.ba*.42+h.ba*.30)*tVeg;tAlb*=mix(vec3(1.),mix(vec3(.62,.70,.58),vec3(1.24,1.20,.98),smoothstep(.22,.78,cl))*(1.+tuft*.42),tVeg);}
  float pd=smoothstep(.58-.40*kdWet,.84-.40*kdWet,kdN(world*.21+4.)*.6+kdN(world*1.1)*.4)*(1.-tVeg)*step(.9,normalize(vWn).y)*(.30+.70*kdWet);tWet=pd;tArm.g=mix(tArm.g,.15,pd);tAlb*=1.-.36*pd;}`:''}
 tNor=normalize(tNor+vec3(0.,0.,.08));}`)
   .replace('#include <map_fragment>','terrainSample();diffuseColor.rgb*=tAlb*mix(1.,tArm.r,mix(.80,.44,tVeg));')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(clamp(tArm.g,.15,1.),max(.84,tArm.g),tVeg);')
   .replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;','vec3 mapN=tNor;')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor=mix(material.specularColor,vec3(.15),tWet*(.3+.7*kdWet));');
 };
 const m=new THREE.Mesh(g,reg(mat));m.receiveShadow=true;scene.add(m);return m}

/* ---------------- Gökyüzü, ışık, sis ---------------- */
let sun,csm=null,K_REAL_SKY=null;
async function buildLighting(){
 const r=await cachedFetch('assets/hdri/kloofendal_misty_morning_puresky_2k.json');const j=await r.json();const bin=Uint8Array.from(atob(j.b64),c=>c.charCodeAt(0));
 const hdr=new RGBELoader().parse(bin.buffer);const t=new THREE.DataTexture(hdr.data,hdr.width,hdr.height,THREE.RGBAFormat,hdr.type);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.LinearSRGBColorSpace;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;
 const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(t).texture;scene.background=t;K_REAL_SKY=t;scene.backgroundIntensity=.85;scene.environmentIntensity=.55;scene.backgroundBlurriness=.02;
 scene.fog=new THREE.FogExp2(0x7f8b8e,Q.fog);
 scene.add(new THREE.HemisphereLight(0xb9c6cf,0x3b3427,.25));
 const dir=new THREE.Vector3(-.55,-.62,.56).normalize();
 if(Q.shadow==='csm'){csm=new CSM({maxFar:420,cascades:3,mode:'practical',parent:scene,shadowMapSize:Q.smap||2048,lightDirection:dir,camera,lightIntensity:2.4,shadowBias:-.00025,lightMargin:80});
  csm.lights.forEach(l=>{l.color.set(0xfff0d8);l.shadow.normalBias=.04})}
 else{sun=new THREE.DirectionalLight(0xfff0d8,2.4);sun.position.copy(dir).multiplyScalar(-200);scene.add(sun,sun.target);
  if(Q.shadow==='single'){sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-90,right:90,top:90,bottom:-90,near:1,far:500});sun.shadow.bias=-.0004;sun.shadow.normalBias=.05}}}
const csmMats=[];function reg(m){if(csm&&!csmMats.includes(m)){const prev=m.onBeforeCompile;csm.setupMaterial(m);const mine=m.onBeforeCompile;if(prev&&prev!==mine){m.onBeforeCompile=(sh,r)=>{prev.call(m,sh,r);mine.call(m,sh,r)};if(!Object.hasOwn(m,'customProgramCacheKey')){const key='csm:'+prev.toString();m.customProgramCacheKey=()=>key}}csmMats.push(m)}return m}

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
function partsOf(root){root.updateMatrixWorld(true);const out=[];root.traverse(o=>{if(o.isMesh){const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(mt=>{if(mt.map)mt.map.anisotropy=ANISO;mt.metalness=mt.metalnessMap?1:mt.metalness;mt.envMapIntensity=1;if(typeof kdDogalMalz==='function')kdDogalMalz(mt)});out.push({geo:o.geometry,mat:o.material,local:o.matrixWorld.clone()})}});return out}
async function modelLOD(id,dists=[45,160],cast=true){const [a,b]=await Promise.all([loadModel(id+'_lod0'),loadModel(id+'_lod1')]);const g=new InstLOD([partsOf(a.scene),partsOf(b.scene)],dists,cast);const bb=new THREE.Box3().setFromObject(a.scene);g.radius=bb.getSize(new THREE.Vector3()).length()*.6;g.size=bb.getSize(new THREE.Vector3());g.minY=bb.min.y;return g}
/* 285 · Kaya takımı modeli 6 metreye yayılmış altı yedi ayrı kayadır. Yamaçta tek noktaya göre konunca kenardakiler havada kalıyordu:
   her kaya kendi altındaki zemine oturur ve yamaca yaslanır. finalize yerine çağrılır; çizim sayısı değişmez. */
function kdKayaOturt(g){
 const L=g.levels,n=L[0].length;if(n<2||L.some(l=>l.length!==n)){g.finalize();return []}
 const yer=p=>new THREE.Vector3().setFromMatrixPosition(p.local),es=(l,p)=>{const a=yer(p);return l.reduce((x,y)=>yer(x).distanceTo(a)<=yer(y).distanceTo(a)?x:y)},cast=g.meshes[0][0].castShadow,out=[];
 for(const m of g.meshes.flat())scene.remove(m);LODGROUPS.splice(LODGROUPS.indexOf(g),1);
 const W=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3(),up=new THREE.Vector3(0,1,0),nr=new THREE.Vector3(),eg=new THREE.Quaternion(),mp=new THREE.Vector3(),mq=new THREE.Quaternion(),ms=new THREE.Vector3();
 for(const a of L[0]){
  const o=new InstLOD(L.map(l=>[es(l,a)]),g.dists,cast),geo=a.geo;if(!geo.boundingBox)geo.computeBoundingBox();o.radius=g.radius;const b=geo.boundingBox,ls=new THREE.Vector3().setFromMatrixScale(a.local),yari=Math.max(b.max.x,b.max.z)*ls.x,ters=a.local.clone().invert(),ly=yer(a).y;
  for(const M of g.items){
   M.decompose(mp,mq,ms);W.multiplyMatrices(M,a.local).decompose(p,q,s);const d=Math.max(.35,yari*ms.x*.7),e=Math.max(-.45*ms.x,Math.min(0,mp.y-H(mp.x,mp.z)));
   nr.set((H(p.x-d,p.z)-H(p.x+d,p.z))/(2*d),1,(H(p.x,p.z-d)-H(p.x,p.z+d))/(2*d));const yat=Math.hypot(nr.x,nr.z);if(yat>1.3)nr.set(nr.x*1.3/yat,1,nr.z*1.3/yat);nr.normalize();
   // Çarpışma da takımın ortasında dev bir daire değil, her kayanın kendi yerindedir.
   const cr=yari*ms.x*.75;if(cr>.65&&yelkorRoadClearance(p.x,p.z,cr+1)&&!yelkorReserved(p.x,p.z,cr))COL.push({x:p.x,z:p.z,r:cr});
   p.y=H(p.x,p.z)+e;p.addScaledVector(nr,ly*ms.x-.03);q.premultiply(eg.setFromUnitVectors(up,nr));o.add(new THREE.Matrix4().compose(p,q,s).multiply(ters))}
  o.finalize();out.push(o)}
 return out}
const M4=(x,y,z,ry=0,s=1,rx=0,rz=0)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(s,s,s));
const rnd=(()=>{let s=1337;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();const RS=(a,b)=>a+rnd()*(b-a);

/* ---------------- Ağaçlar (EZ-Tree, MIT) ---------------- */
async function buildTrees(){say('Ağaçlar üretiliyor…');const kdKeep=kdHuntLayout();
 const kinds=[['Oak Medium',13],['Ash Medium',15],['Pine Medium',17],['Aspen Medium',14],['Oak Large',18],['Pine Large',22],['Ash Small',8],['Oak Small',9],['Pine Small',10],['Aspen Small',9]];const groups=[];
 for(const [preset,hgt] of kinds){const lv=[],seed=Math.floor(RS(1,99999));for(const detail of [1,.45]){const t=new Tree();t.loadPreset(preset);t.options.seed=seed;
   if(detail<1){for(const k in t.options.branch.sections)t.options.branch.sections[k]=Math.max(2,Math.round(t.options.branch.sections[k]*detail));for(const k in t.options.branch.segments)t.options.branch.segments[k]=Math.max(3,Math.round(t.options.branch.segments[k]*detail));t.options.leaves.count=Math.round(t.options.leaves.count*.55);t.options.leaves.size*=1.35}
   t.generate();t.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(t);const s=hgt/(bb.max.y-bb.min.y);
   const parts=[];for(const m of [t.branchesMesh,t.leavesMesh]){if(!m)continue;parts.push({geo:m.geometry,mat:treeMat(m.material,m===t.leavesMesh,preset),local:new THREE.Matrix4().makeScale(s,s,s)})}lv.push(parts)}
  if(typeof kdAgacKart==='function')lv.push(kdAgacKart(lv[0],hgt));
  const g=new InstLOD(lv,[52,118,640]);g.radius=hgt;groups.push(g)}
 const mixTree=(pine,x,z)=>{
  const palette=pine?[2,5,8,2,5,8,1,3,6,9]:Math.abs(x-riverX(z))<55?[1,3,6,9,3,9,0,7]:[0,1,3,4,6,7,9,0,8,2];
  return palette[Math.floor(rnd()*palette.length)];
 };
 const treeLocations=new Map();
 const treeKey=(x,z)=>Math.floor(x/8)+','+Math.floor(z/8);
 const spaced=(x,z)=>{const i=Math.floor(x/8),j=Math.floor(z/8);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const q=treeLocations.get((i+a)+','+(j+b));if(q&&Math.hypot(x-q[0],z-q[1])<7.6)return false}return !treeLocations.has(treeKey(x,z))};
 const free=(x,z)=>{if(!spaced(x,z)||kdKeep(x,z)||yelkorManzara(x,z)||yelkorScenicReserved(x,z,2)||yelkorReserved(x,z,10))return false;const y=H(x,z);if(Math.abs(x)>HALF-20||Math.abs(z)>HALF-20)return false;if(Math.abs(x-riverX(z))<16)return false;if(!yelkorRoadClearance(x,z,8))return false;if(yelkorFieldAt(x,z)||HUNT_CENTERS.some(row=>row.some(([cx,cz])=>(x-cx)**2+(z-cz)**2<14**2)))return false;if(Math.hypot(x-VILLAGE.x,z-VILLAGE.z)<VILLAGE.r+4)return false;if(Math.hypot(x-BATTLE.x,z-BATTLE.z)<BATTLE.r-4)return false;const edge=Math.max(Math.abs(x),Math.abs(z)),foothill=edge>=YELKOR_FOOTHILL_START&&edge<YELKOR_WALK_LIMIT-8;if(y>(foothill?135:70))return false;if(foothill&&Math.abs(H(x+1,z)-y)+Math.abs(H(x,z+1)-y)>1.2)return false;return true};
 const N=Math.round(930*Q.treeMul);let placed=0,tries=0;
 while(placed<N&&tries<N*40){tries++;const x=RS(-HALF,HALF),z=RS(-HALF,HALF);const f=fbm(x*.02+30,z*.02-11,3);if(f<.43&&rnd()>.12)continue;if(!free(x,z))continue;
  const y=H(x,z);const pine=y>24||z<-140;const g=groups[mixTree(pine,x,z)];const sc=RS(.8,1.25);g.add(M4(x,y-.3,z,RS(0,6.28),sc));COL.push({x,z,r:.48*sc});if(typeof kdFloraAgac==='function')kdFloraAgac(x,z,sc);treeLocations.set(treeKey(x,z),[x,z]);placed++}
 // Art-directed woodland groups, with a clear road corridor and quiet open meadows.
 for(const b of YELKOR_GROVES){const total=Math.round(b.n*.65*Q.treeMul);let count=0;
  for(let i=0;i<total*22&&count<total;i++){const a=RS(0,Math.PI*2),r=Math.sqrt(rnd()),x=b.x+Math.cos(a)*b.rx*r,z=b.z+Math.sin(a)*b.rz*r;
   if(!free(x,z)||yelkorFieldAt(x,z))continue;const y=H(x,z);if(Math.abs(H(x+1,z)-y)+Math.abs(H(x,z+1)-y)>1.1)continue;const k=mixTree(b.pine,x,z),sc=RS(.78,1.18);groups[k].add(M4(x,y-.23,z,RS(0,6.28),sc));COL.push({x,z,r:.48*sc});if(typeof kdFloraAgac==='function')kdFloraAgac(x,z,sc);treeLocations.set(treeKey(x,z),[x,z]);count++;placed++}}
 // savaş alanında kuru ağaçlar
 groups.forEach(g=>typeof kdAgacAlan==='function'?kdAgacAlan(g):g.finalize());return placed}
// Ağaç ağaç ton farkı: koyu orman yeşili, taze açık yeşil, hafif sararmış.
const KD_AGAC_TON='(kdTreeTint<.45?mix(vec3(.70,.86,.70),vec3(.90,1.05,.80),kdTreeTint*2.2):kdTreeTint<.82?mix(vec3(.95,1.12,.74),vec3(1.22,1.24,.72),(kdTreeTint-.45)*2.7):mix(vec3(1.12,1.08,.78),vec3(1.34,1.10,.66),(kdTreeTint-.82)*5.5))';
const TREES=[];const TMATS={};const tUni={uT:{value:0}};
function treeMat(src,leaf,preset){const key=preset+(leaf?'L':'B');if(TMATS[key])return TMATS[key];
 const m=new THREE.MeshStandardMaterial({map:src.map||null,normalMap:src.normalMap||null,color:src.color?src.color.clone():0xffffff,roughness:leaf?.75:.92,metalness:0,alphaTest:leaf?.5:0,side:leaf?THREE.DoubleSide:THREE.FrontSide,envMapIntensity:.55});
 if(m.map){m.map.colorSpace=THREE.SRGBColorSpace;m.map.anisotropy=ANISO}if(leaf){m.color.multiplyScalar(.72)}if(leaf)m.color.multiplyScalar(1.11);else if(!m.normalMap){m.normalMap=tex('bark_brown_02','nor',1);m.normalScale.set(.48,.48);}
 m.onBeforeCompile=sh=>{sh.uniforms.uT=tUni.uT;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;\nvarying float kdTreeTint;').replace('#include <begin_vertex>',`#include <begin_vertex>
  vec3 ip=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]);float hh=max(0.,position.y);float ph=ip.x*.13+ip.z*.11;kdTreeTint=fract(sin(dot(ip.xz,vec2(12.83,7.91)))*4217.37);
  float sw=(sin(uT*1.1+ph)*.6+sin(uT*2.3+ph*1.7)*.25)*hh*hh*${leaf?'0.0009':'0.0004'};transformed.x+=sw;transformed.z+=sw*.6;
  ${leaf?'transformed+=vec3(sin(uT*4.+position.x*2.+ph),sin(uT*5.+position.z*2.),cos(uT*4.5+position.y*2.))*0.035*hh*.08;':''}`);sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float kdTreeTint;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*='+(leaf?KD_AGAC_TON:'mix(vec3(.86,.95,.87),vec3(1.07,1.01,.94),kdTreeTint)')+';');};
 m.customProgramCacheKey=()=>leaf?(/Aspen/.test(preset)?'kdTreeLeafAspen3':'kdTreeLeaf3'):'kdTreeBark2';if(typeof kdYakinEri==='function')kdYakinEri(m,leaf?2.4:1.2,leaf?5.4:3.4);return TMATS[key]=m}

/* ---------------- Kayalar, uçurumlar, bitki örtüsü ---------------- */
async function scatter(){say('Kayalar ve bitki örtüsü yerleştiriliyor…');
 const rocks=await Promise.all(['rock_moss_set_01','rock_moss_set_02','boulder_01','rock_face_01'].map(id=>modelLOD(id,[55,200])));
 for(let i=0;i<260;i++){const x=RS(-HALF+10,HALF-10),z=RS(-HALF+10,HALF-10);if(Math.hypot(x-VILLAGE.x,z-VILLAGE.z)<VILLAGE.r)continue;if(yelkorScenicReserved(x,z,8)||yelkorReserved(x,z,15)||!yelkorRoadClearance(x,z,12))continue;if(yelkorFieldAt(x,z)&&rnd()>.06)continue;
  if(Math.abs(z-FALL_Z)<40&&Math.abs(x-riverX(z))<54)continue;const y=H(x,z),sl=Math.abs(H(x+1,z)-y)+Math.abs(H(x,z+1)-y);if(sl<.25&&rnd()>.35)continue;const g=rocks[Math.floor(rnd()*4)];g.add(M4(x,y-.4,z,RS(0,6.28),RS(.8,2.8)))}
 // nehir kenarı kaya dizileri
 for(let z=-600;z<600;z+=13){if(Math.abs(z-FALL_Z)<32)continue;for(const s of [-1,1]){if(rnd()<.55)continue;const x=riverX(z)+s*RS(16,23);if(yelkorScenicReserved(x,z,8)||yelkorReserved(x,z,15)||!yelkorRoadClearance(x,z,13)||YELKOR_BRIDGES.some(b=>Math.abs(b.z-z)<16))continue;const g=rocks[Math.floor(rnd()*3)];g.add(M4(x,H(x,z)-.3,z,RS(0,6),RS(.7,1.8)))}}
 const cliff=await modelLOD('namaqualand_cliff_01',[90,320]);
 for(const [x,z,s,r] of [[-287,20,3.2,1],[-246,-91,2.7,2.2],[420,110,3.4,-.6]])if(!yelkorReserved(x,z,18)&&yelkorRoadClearance(x,z,18))cliff.add(M4(x,H(x,z)-3,z,r,s));
 const veg=await Promise.all(['fern_02','shrub_02'].map(id=>modelLOD(id,[40,90],true)));
 for(let i=0;i<900*Q.treeMul;i++){const x=RS(-HALF+20,HALF-20),z=RS(-HALF+20,HALF-20);const f=fbm(x*.02+30,z*.02-11,3);if(f<.46)continue;if(yelkorScenicReserved(x,z,1)||yelkorReserved(x,z,3)||!yelkorRoadClearance(x,z,2)||Math.abs(x-riverX(z))<16)continue;if(yelkorFieldAt(x,z)&&rnd()>.2)continue;if(Math.hypot(x-VILLAGE.x,z-VILLAGE.z)<VILLAGE.r)continue;
  veg[rnd()<.6?0:1].add(M4(x,H(x,z)-.1,z,RS(0,6.28),RS(.7,1.4)))}
 // River margins and trail verges: real fern/shrub instances, never on bridge or walking lane.
 for(let z=-400;z<450;z+=18){for(const side of [-1,1]){if(rnd()>.75)continue;const x=riverX(z)+side*RS(24,34);if(!yelkorRoadClearance(x,z,4)||yelkorReserved(x,z,5)||H(x,z)<waterY(z)+.65||Math.abs(z-FALL_Z)<18)continue;
   for(let i=0;i<3;i++){const px=x+RS(-2,2),pz=z+RS(-3,3);if(!yelkorRoadClearance(px,pz,3)||yelkorReserved(px,pz,3)||H(px,pz)<waterY(pz)+.45)continue;veg[0].add(M4(px,H(px,pz)-.06,pz,RS(0,6.28),RS(.75,1.15)))}}}
 const trunk=await modelLOD('dead_tree_trunk' ,[60,200]),stump=await modelLOD('tree_stump_01',[45,120]);
 for(let i=0;i<26;i++){const a=RS(0,6.28),r=RS(10,BATTLE.r+8),x=BATTLE.x+Math.cos(a)*r,z=BATTLE.z+Math.sin(a)*r;(rnd()<.5?trunk:stump).add(M4(x,H(x,z)-.2,z,RS(0,6.28),RS(.9,1.6)))}
 kdKayaOturt(rocks[0]);kdKayaOturt(rocks[1]);for(const g of [...rocks.slice(2),cliff,...veg,trunk,stump])g.finalize()}

/* ---------------- Çimen (örnekli, rüzgârlı) ---------------- */
let grass=null;const gUni={uT:{value:0},uC:{value:new THREE.Vector3()},uR:{value:40}};
function buildGrass(){
 const B=4,SEG=3,pos=[],col=[],idx=[];let vi=0;
 for(let b=0;b<B;b++){const a=b/B*Math.PI+RS(-.3,.3),ox=RS(-.12,.12),oz=RS(-.12,.12),h=RS(.32,.61),w=RS(.024,.046),bend=RS(.10,.24);
  for(let s=0;s<=SEG;s++){const t=s/SEG,ww=w*(1-t*.95),y=h*t,bx=bend*t*t;
   for(const side of [-1,1]){pos.push(ox+Math.cos(a)*ww*side+Math.sin(a)*bx,y,oz+Math.sin(a)*ww*side-Math.cos(a)*bx);col.push(t,t,t)}
   if(s<SEG){idx.push(vi,vi+1,vi+2,vi+1,vi+3,vi+2)}vi+=2}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 const mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,side:THREE.DoubleSide,vertexColors:true});
 mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,gUni);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;uniform vec3 uC;uniform float uR;varying float vTip;varying float vFade;varying vec3 vGc;')
  .replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 ip=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]);float tip=color.r;vTip=tip;
   float wv=sin(uT*1.25+ip.x*.16+ip.z*.14)*.55+sin(uT*2.1+ip.z*.42)*.18;transformed.x+=wv*tip*tip*.13;transformed.z+=wv*tip*tip*.08;
   float d=distance(ip.xz,uC.xz);vFade=1.-smoothstep(uR*.72,uR*1.05,d);transformed*=vFade;
   float n=fract(sin(dot(ip.xz,vec2(12.9898,78.233)))*43758.5453);float patchV=.5+.5*sin(ip.x*.055+sin(ip.z*.065)*1.7);vGc=mix(vec3(.13,.145,.055),vec3(.18,.225,.083),patchV)*(.92+.17*n);`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vTip;varying float vFade;varying vec3 vGc;')
  .replace('#include <color_fragment>','diffuseColor.rgb=vGc*mix(.62,1.05,smoothstep(0.,1.,vTip));');};
 grass=new THREE.InstancedMesh(g,reg(mat),Math.max(1,Q.grass));grass.frustumCulled=false;grass.receiveShadow=true;grass.castShadow=false;scene.add(grass);grass.userData.at=new THREE.Vector3(1e9,0,0)}
function refillGrass(cp){const R2=Q.grassR;gUni.uR.value=R2;const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),s=new THREE.Vector3();let n=0;let tries=0;
 while(n<Q.grass&&tries<Q.grass*4){tries++;const a=Math.random()*6.283,r=Math.sqrt(Math.random())*R2,x=cp.x+Math.cos(a)*r,z=cp.z+Math.sin(a)*r;
  if(Math.abs(x-riverX(z))<8.5)continue;if(pathDist(x,z)<2.4)continue;if(Math.hypot(x-VILLAGE.x,z-VILLAGE.z)<34)continue;if(Math.hypot(x-BATTLE.x,z-BATTLE.z)<BATTLE.r-10)continue;
  const y=H(x,z);if(Math.abs(H(x+1,z)-y)+Math.abs(H(x,z+1)-y)>.9)continue;if(y>55)continue;
  e.set(0,Math.random()*6.28,0);q.setFromEuler(e);const sc=.8+Math.random()*.7;s.set(sc,sc*(.8+Math.random()*.6),sc);m.compose(v.set(x,y-.03,z),q,s);grass.setMatrixAt(n++,m)}
 grass.count=n;grass.instanceMatrix.needsUpdate=true;grass.userData.at.copy(cp)}

/* ---------------- Su: nehir ve şelale ---------------- */
// One owner for water meshes. Never reinterpret the river's five-vertex rows.
const waterMats=[], WF={};
// Opak ırmak: yatak, emilme ve ışık ağı gölgelendiricide hesaplanır; saydam sıralama ve ek çizim hedefi gerekmez.
// uKanal ırmak uzayında derinlik, engel köpüğü ve akış sapmasını taşır (game_su.js).
function stableWaterMaterial(fall=false,basin=null){
 const flat=new THREE.DataTexture(new Uint8Array([128,128,255,255]),1,1,THREE.RGBAFormat);flat.needsUpdate=true;
 const uniforms=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{
  uTime:{value:0},uFall:{value:fall?1:0},uNormals:{value:flat},uDropZ:{value:FALL_END},uKanal:{value:null},uGok:{value:null},uRain:{value:0},uGece:{value:0},uYan:{value:new THREE.Vector2()},
  uGv:{value:new THREE.Vector3(.5,.7,-.5)},uGun:{value:new THREE.Color(1,.95,.85)},uSky3:{value:new THREE.Vector3(1,0,0)},uHd:{value:typeof Q!=='undefined'&&Q.det?1:0}
 }]);
 const m=new THREE.ShaderMaterial({uniforms,transparent:false,depthWrite:true,depthTest:true,side:THREE.DoubleSide,fog:true,
 vertexShader:`
 varying vec3 vWaterWorld;varying vec2 vWaterUV;varying float vRapid;
 #include <fog_pars_vertex>
 void main(){
  vWaterUV=uv;vWaterWorld=(modelMatrix*vec4(position,1.)).xyz;vRapid=1.-abs(normal.y);
  vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`,
 fragmentShader:`
 uniform float uTime,uFall,uDropZ,uHd,uRain;
 uniform sampler2D uNormals,uKanal;
 uniform vec3 uSky3,uGv,uGun;uniform float uGece;uniform vec2 uYan;
 varying vec3 vWaterWorld;varying vec2 vWaterUV;varying float vRapid;
 #include <fog_pars_fragment>
 ${typeof KD_GOK_OKU==='undefined'?'':KD_GOK_OKU}
 float waterHash(vec2 p){p=fract(p*vec2(.1031,.11369));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
 float waterNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(waterHash(i),waterHash(i+vec2(1,0)),f.x),mix(waterHash(i+vec2(0,1)),waterHash(i+vec2(1,1)),f.x),f.y);}
 float irmakX(float z){return 155.+28.*sin(z*.008)+12.*sin(z*.021+.4);}
 vec2 dalga(vec2 q){return texture2D(uNormals,q).rg*2.-1.;}
 // Akış iki evreli kaydırılır: doku yatağın yönünü izler, uzayıp bozulmaz.
 vec2 akan(vec2 p,vec2 F,float hiz,float s,float t){float a=fract(t),b=fract(t+.5);return mix(dalga((p-F*hiz*a)*s),dalga((p-F*hiz*b)*s+.37),abs(a*2.-1.));}
 vec2 taslar(vec2 p,out float ton){vec2 i=floor(p),f=fract(p);float m=9.,m2=9.;ton=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));float h=waterHash(i+g+3.);vec2 r=g+.5+.38*vec2(sin(h*40.),cos(h*71.))-f;float d=dot(r,r);if(d<m){m2=m;m=d;ton=h;}else if(d<m2)m2=d;}return vec2(sqrt(m),sqrt(m2));}
 float kostik(vec2 p,float t){float c=0.;for(int k=0;k<2;k++){float s=k==0?1.:1.63;vec2 q=p*s+vec2(t*.23,-t*.17)*(k==0?1.:-1.2);q+=.35*vec2(sin(q.y*1.7+t),cos(q.x*1.9-t*.8));c+=1.-abs(waterNoise(q*1.35)*2.-1.);}return pow(clamp(c*.5,0.,1.),5.);}
 void main(){
  vec2 p=vWaterWorld.xz;float t=uTime,z=p.y;
  vec3 see=cameraPosition-vWaterWorld;float wd=length(see);vec3 V=see/wd;
  float day=uSky3.x,du=uSky3.y,cl=uSky3.z,acik=1.-cl*.72,isik=.10+.90*day+.55*du+.10*uGece;
  float ax=p.x-irmakX(z);vec4 kn=texture2D(uKanal,${basin?'vWaterUV':'vec2(ax/72.+.5,z/1400.+.5)'});
  ${basin?'kn.ba=vec2(.5);':''}
  float D=kn.r*4.+.02,engel=kn.g;vec2 sap=(kn.ba-.5)*2.;
  vec2 F=normalize(vec2(.224*cos(z*.008)+.252*cos(z*.021+.4),1.)+sap*1.5);
  bool yan=dot(uYan,uYan)>.5;if(yan){F=uYan;ax=dot(p,vec2(-uYan.y,uYan.x));z=dot(p,uYan);D=.30;engel=0.;sap=vec2(0.);}
  float rapid=uFall*smoothstep(.02,.30,vRapid),pool=yan?0.:smoothstep(uDropZ+1.,uDropZ+4.,z)*(1.-smoothstep(uDropZ+6.,uDropZ+30.,z)),hiz=mix(.5,1.7,smoothstep(.1,1.7,D))+2.6*uFall+1.2*pool;
  float yakin=1.-smoothstep(12.,75.,wd),orta=1.-smoothstep(60.,260.,wd);
  vec2 n=akan(p,F,hiz*2.1,.061,t*.21)*.20+akan(p.yx*vec2(1.,-1.)+7.,F.yx*vec2(1.,-1.),hiz*1.5,.163,t*.29+.3)*.17;
  if(uHd>.5)n+=(akan(p,F,hiz,.47,t*.45+.1)*.15+akan(mat2(.8,-.6,.6,.8)*p,mat2(.8,-.6,.6,.8)*F,hiz*.8,.93,t*.6)*.10)*yakin;
  n*=mix(.30,1.,orta)*mix(.45,1.25,waterNoise(p*vec2(.045,.028)-F*t*.05))*(1.+1.4*pool+1.8*rapid);
  n+=sap*.16*sin(engel*26.-t*3.)*engel;
  // Yağmur halkaları
  if(uRain>.05&&yakin>0.)for(int k=0;k<2;k++){vec2 q=p*(k==0?1.35:2.2)+float(k)*5.3,c=floor(q),r=fract(q)-.5;float h=waterHash(c),a=fract(t*1.25+h),R=length(r)-a*.44;n+=r*R*exp(-R*R*700.)*(1.-a)*60.*uRain*yakin*step(.25,h);}
  vec3 N=normalize(vec3(n.x,1.,n.y));float face=max(dot(N,V),.0);
  float fres=.022+.93*pow(1.-face,5.);fres=min(fres,.90)*mix(.62,1.,yakin);
  // Su altı: kırılan bakış yatağa iner; kum, çakıl, ışık ağı ve derinliğe göre emilme.
  vec3 Tr=refract(-V,N,.752);float yol=D/max(.32,-Tr.y);vec2 dip=p+Tr.xz*yol;
  vec3 gunes=uGun*acik*max(0.,uGv.y)*1.25+vec3(.055,.075,.115)*uGece,ortam=mix(vec3(.10,.14,.20),vec3(.52,.62,.70),clamp(day+du*.55,0.,1.))*(.35+.65*isik);
  vec3 kum=mix(vec3(.205,.180,.125),vec3(.31,.275,.195),waterNoise(dip*.7)*.6+waterNoise(dip*3.1)*.4);
  if(uHd>.5&&D<3.1){float a,b;vec2 g=taslar(dip*2.3,a),h=taslar(dip*6.1+4.,b);
   float ku=smoothstep(.0,.20,h.y-h.x)*step(.28,b),bu=smoothstep(.02,.24,g.y-g.x)*step(.46,a);
   kum=mix(kum*.92,mix(vec3(.23,.22,.20),vec3(.45,.41,.34),fract(b*7.3))*(1.10-.75*h.x),ku*yakin*.85);
   kum=mix(kum*(1.-.35*step(.46,a)*(1.-bu)),mix(vec3(.17,.185,.17),vec3(.40,.385,.35),fract(a*5.7))*(1.18-.80*g.x),bu*.92);
   kum=mix(kum,vec3(.10,.15,.055),smoothstep(.52,.78,waterNoise(dip*.42+8.))*.5);}
  float ag=uHd>.5?kostik(dip*.85,t*.9)*exp(-D*.55)*smoothstep(.05,.35,D)*orta:0.;
  vec3 em=exp(-yol*vec3(.98,.30,.235)),altta=kum*(ortam*.62+gunes*(.75+2.3*ag))*em;
  vec3 su=mix(vec3(.085,.185,.105),vec3(.014,.105,.098),smoothstep(.15,1.25,D))*vec3(1.12,.86,.86);su=mix(su,vec3(.006,.044,.070),smoothstep(1.2,3.2,D));
  vec3 govde=altta+su*(ortam*.75+gunes*.42)*(1.-exp(-yol*.95));
  // Yansıma: gerçek gökyüzü haritası; kıyıya yatık bakışta ağaç koyuluğu.
  vec3 Rf=reflect(-V,N);Rf.y=abs(Rf.y)+.012;Rf=normalize(Rf);vec3 gok=${basin?'mix(vec3(1.4,.32,.09),vec3(.09,.045,.12),smoothstep(.0,.55,Rf.y))':'pow(gokOku(Rf).rgb,vec3(2.35))*.86'};
  float kiyi=smoothstep(.03,.27,Rf.y+.07*waterNoise(vec2(atan(Rf.x,Rf.z)*22.,2.))-.035);gok=mix(vec3(.050,.078,.046)*(isik+.12),gok,mix(.26,1.,kiyi));
  vec3 renk=mix(govde,gok,fres);
  vec3 Hv=normalize(uGv+V);float nh=max(dot(N,Hv),0.);float par=pow(nh,900.)*7.+pow(nh,140.)*.55+pow(nh,26.)*.045;
  renk+=(uGun*acik+vec3(.30,.38,.52)*uGece*(1.-cl))*par*(.35+.65*orta);
  // Köpük: kıyı, kaya ve ayak çevresi, çağlayan ve altındaki havuz.
  vec3 kopuk=vec3(.80,.85,.86)*(ortam*.66+gunes*.50);
  vec2 kq=p-F*t*hiz*.42;float kp=waterNoise(kq*1.9)*.5+waterNoise(kq*4.7+n*3.)*.32+waterNoise(kq*10.5)*.18;
  float dal=.5+.5*sin(D*17.-t*1.15+waterNoise(p*.55)*7.),kk=(1.-smoothstep(.03,.34+.10*dal,D))*smoothstep(.40,.66,kp+.16*dal)*.62;
  kk=max(kk,smoothstep(.12,.80,engel)*smoothstep(.36,.62,kp+.12*engel)*.85);
  kk=max(kk,pool*smoothstep(.40-.10*pool,.70,kp)*.78);
  if(yan)kk=max(kk,smoothstep(.70,.99,abs(vWaterUV.x*2.-1.)+.25*(kp-.5))*.75);
  if(uFall>.5){vec2 q=vec2(ax*.85,z*.24-t*1.55);q.x+=(waterNoise(q*.8)-.5)*1.4;float s=waterNoise(q*vec2(1.6,1.))*.5+waterNoise(q*vec2(4.6,1.7)+3.)*.32+waterNoise(q*vec2(11.,3.4))*.18;
   kk=max(kk,clamp(rapid*(.30+1.15*smoothstep(.30,.68,s))+.22*smoothstep(.50,.74,s),0.,.96));renk=mix(renk,vec3(.10,.24,.25)*(ortam+gunes*.5),rapid*.45);}
  renk=mix(renk,kopuk,clamp(kk,0.,.96)*mix(.55,1.,orta));
  gl_FragColor=vec4(pow(max(renk,vec3(.0)),vec3(.4545)),1.);
  #include <fog_fragment>
 }`});
 m.userData.water=true;m.userData.fall=fall;if(basin)m.uniforms.uKanal.value=basin;else waterMats.push(m);
 // Keep a valid neutral normal until the existing asset finishes loading.
 lazyTex('assets/tex/water_nor.webp',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.NoColorSpace;m.uniforms.uNormals.value=t;flat.dispose()});
 return m;
}
function buildWater(){
 const m=stableWaterMaterial(),river=[];
 for(const [z0,z1,yf] of [[-HALF,FALL_START,waterY(FALL_START)],[FALL_END,HALF,waterY(FALL_END)]]){
  const segs=Math.ceil((z1-z0)/3.5),pos=[],uv=[],idx=[];
  for(let i=0;i<=segs;i++){const z=lerp(z0,z1,i/segs),cx=riverX(z),l=yelkorBankWidth(cx,z,yf,-1),r=yelkorBankWidth(cx,z,yf,1);
   for(let j=0;j<5;j++){const t=j/4,x=cx+lerp(-l,r,t);pos.push(x,yf,z);uv.push(t,z/14);}
   if(i<segs)for(let j=0;j<4;j++){const b=i*5+j;idx.push(b,b+5,b+1,b+1,b+5,b+6)}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
  const w=new THREE.Mesh(g,m);w.name='Yelkor Irmak';w.userData.water=true;scene.add(w);river.push(w);
 }
 // A continuous contoured cascade follows the same elevation function as the terrain.
 const fm=stableWaterMaterial(true),fp=[],fu=[],fi=[],rows=Math.ceil((FALL_END-FALL_START)/.55),colsN=16;
 for(let i=0;i<=rows;i++){
  const t=i/rows,z=lerp(FALL_START,FALL_END,t),cx=riverX(z),level=waterY(z);
  const l=yelkorBankWidth(cx,z,level,-1),r=yelkorBankWidth(cx,z,level,1);
  for(let j=0;j<=colsN;j++){const u=j/colsN,x=cx+lerp(-l,r,u);
   const ripple=Math.sin(t*Math.PI)*(.09*(fbm(x*.31,z*.27,3)-.5)+.04*Math.sin(x*1.27+z*.51));
   fp.push(x,level+ripple,z);fu.push(u,z/14);
   if(i<rows&&j<colsN){const k=i*(colsN+1)+j;fi.push(k,k+colsN+1,k+1,k+1,k+colsN+1,k+colsN+2)}}
 }
 const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));fg.setAttribute('uv',new THREE.Float32BufferAttribute(fu,2));fg.setIndex(fi);fg.computeVertexNormals();fg.computeBoundingSphere();
 const fall=new THREE.Mesh(fg,fm);fall.name='Yelkor Selale';scene.add(fall);
 WF.river=river;WF.fall=fall;
}
window.__waterAudit=()=>({rivers:(WF.river||[]).map(w=>({vertices:w.geometry.attributes.position.count,triangles:w.geometry.index.count/3,opaque:!w.material.transparent,depth:w.material.depthWrite})),waterfall:!!WF.fall});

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
 const b=mesh(g,MAT.bstone,cx,1.2,z,0);
 for(const s of [-1,1]){const rail=new THREE.Group();rail.position.set(cx,0,z+s*(w/2-.25));rail.rotation.y=0;scene.add(rail);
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
 for(const [lx,lz] of [[8,-20],[-10,-20],[30,0],[30,-12],[-14,14],[10,16],[46,8],[46,-14],[12,-46],[4,-46]])put('wooden_lantern_01',V.x+lx,V.z+lz,RS(0,6),1.3);
 for(const k in P)P[k].finalize();
 // fener ve ocak ışıkları
 for(const [lx,lz] of [[0,0],[8,-20],[-10,-20],[46,8]]){const l=new THREE.PointLight(0xff9a4a,lx||lz?6:14,lx||lz?9:16,2);l.position.set(V.x+lx,H(V.x+lx,V.z+lz)+(lx||lz?1.4:1.2),V.z+lz);scene.add(l);FIRES.push(l)}}
const FIRES=[];
// Keep the village's small batches compact. Outside town, spatial batches
// have independent bounds, so bridge/gate/temple triangles are frustum culled
// instead of forcing the same material's whole-world mesh into every view.
function kdStaticChunk(x,z,V){
 return Math.hypot(x-V.x,z-V.z)<V.r+24?'town':Math.floor(x/140)+','+Math.floor(z/140);
}
function mergeStatic(){scene.updateMatrixWorld(true);const by=new Map(),rm=[];
 scene.traverse(o=>{if(o.isMesh&&o.userData.st){
  let g=o.geometry.clone().applyMatrix4(o.matrixWorld);g.deleteAttribute('uv1');
  if(g.index){const indexed=g;g=indexed.toNonIndexed();indexed.dispose()}
  if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
  for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
  g.computeBoundingBox();const center=g.boundingBox.getCenter(new THREE.Vector3()),cell=kdStaticChunk(center.x,center.z,VILLAGE);
  let chunks=by.get(o.material);if(!chunks)by.set(o.material,chunks=new Map());let list=chunks.get(cell);if(!list)chunks.set(cell,list=[]);list.push(g);rm.push(o);
 }});
 rm.forEach(o=>o.parent.remove(o));let n=0;
 for(const [m,chunks] of by)for(const [cell,gs] of chunks){
  const g=mergeGeometries(gs);gs.forEach(q=>q.dispose());if(!g)continue;
  g.computeBoundingBox();g.computeBoundingSphere();const me=new THREE.Mesh(g,m);me.name='KDStatic_'+cell;
  me.castShadow=me.receiveShadow=true;scene.add(me);n++;
 }return n}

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
  const b=new THREE.Mesh(uvBox(1.3,hh,L/n+.05,2),reg(MAT.bstone));b.position.set(px,H(px,pz)+hh/2-.4,pz);b.rotation.set(RS(-.04,.04),ry,RS(-.05,.05));b.castShadow=b.receiveShadow=true;scene.add(b)}};
 ruin(BATTLE.x-30,BATTLE.z-14,.5,22,4.2);ruin(BATTLE.x+26,BATTLE.z-26,2.1,18,3.6);ruin(BATTLE.x+8,BATTLE.z+34,-1.3,14,3);ruin(BATTLE.x-36,BATTLE.z+20,1.1,10,2.4);
 const W={};for(const id of ['antique_katana_01','antique_estoc','ornate_war_hammer','ornate_medieval_mace','wooden_axe','kite_shield','stone_fire_pit'])W[id]=await modelLOD(id,[30,80]);
 for(let i=0;i<46;i++){const a=RS(0,6.28),r=RS(2,BATTLE.r-6),x=BATTLE.x+Math.cos(a)*r,z=BATTLE.z+Math.sin(a)*r;const ids=Object.keys(W).filter(k=>k!=='stone_fire_pit');const id=ids[Math.floor(rnd()*ids.length)];
  const stuck=rnd()<.35&&id!=='kite_shield';W[id].add(M4(x,H(x,z)+(stuck?.6:.04),z,RS(0,6.28),1,stuck?RS(-.3,.3)+(id.includes('katana')||id.includes('estoc')?-Math.PI/2:0):-Math.PI/2*(id==='kite_shield'?1:0)+RS(-.1,.1),stuck?RS(-.2,.2):Math.PI/2*(id==='kite_shield'?0:1)))}
 for(const [dx,dz] of [[0,0],[-22,10],[18,-20]]){const x=BATTLE.x+dx,z=BATTLE.z+dz;W.stone_fire_pit.add(M4(x,H(x,z),z,RS(0,6),1.3));const l=new THREE.PointLight(0xff7a2a,10,14,2);l.position.set(x,H(x,z)+1.3,z);scene.add(l);FIRES.push(l);EMB.push(new THREE.Vector3(x,H(x,z)+.6,z))}
 for(const [x,z] of [[GATE.x-8,GATE.z-7],[GATE.x-8,GATE.z+7]]){const l=new THREE.PointLight(0xff8a3a,12,18,2);l.position.set(x,H(x,z)+3.2,z);scene.add(l);FIRES.push(l);EMB.push(new THREE.Vector3(x,H(x,z)+2.6,z))}
 for(const k in W)W[k].finalize();door.finalize()}
const EMB=[];
/* ateş ve duman parçacıkları */
let fireSys=null;
// Six tapered tongues share the existing point pool. Four tips detach as sparks.
function kdHearthPoints(p,size,start,e,t){
 const fade=Math.max(0,Math.min(1,(35-camera.position.distanceTo(e))/15));
 const {c,s}=e.kdHearth;
 for(let k=0;k<6;k++){
  const phase=t*(5+k*.37)+k*9.76;
  const h=.39+.12*Math.sin(phase)+.07*Math.sin(phase*1.8);
  for(let j=0;j<6;j++){
   const u=1-(1-j/5)**1.36,i=start+k*6+j;
   const x=(k-2.5)*.24+u*(.08*Math.sin(phase-u*3)+.04),z=.14*Math.cos(k*5)+.05*u*Math.sin(phase);
   p.setXYZ(i,e.x+c*x+s*z,e.y+.054+h*u,e.z+c*z-s*x);
   size.setX(i,fade*(.69-.46*u)*(.9+.1*Math.cos(phase+u)));
  }
 }
 for(let k=0;k<4;k++){
  const u=(t*(.61+k*.075)+k*.38)%1,i=start+36+k;
  p.setXYZ(i,e.x+.39*Math.cos(7*k+u),e.y+u*1.23,e.z+.19*Math.sin(k+u));
  size.setX(i,fade*.073*(1-u));
 }
}
function buildFire(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const r=g.createRadialGradient(32,32,1,32,32,32);r.addColorStop(0,'rgba(255,240,200,1)');r.addColorStop(.35,'rgba(255,140,40,.8)');r.addColorStop(1,'rgba(120,20,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
 const ft=new THREE.CanvasTexture(c);const N=EMB.length*40;const geo=new THREE.BufferGeometry();const p=new Float32Array(N*3),life=new Float32Array(N);
 for(let i=0;i<N;i++){life[i]=Math.random()}geo.setAttribute('position',new THREE.BufferAttribute(p,3));geo.setAttribute('life',new THREE.BufferAttribute(life,1));
 const m=new THREE.PointsMaterial({map:ft,size:1.1,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xffb060,sizeAttenuation:true});
 if(EMB.some(e=>e.kdHearth)){
  geo.setAttribute('kdFlameScale',new THREE.BufferAttribute(new Float32Array(N).fill(1),1));
  m.onBeforeCompile=sh=>{sh.vertexShader='attribute float kdFlameScale; varying float vKdFlame;\n'+sh.vertexShader.replace('gl_PointSize = size;',`vKdFlame=kdFlameScale; gl_PointSize = size * kdFlameScale;
   if(kdFlameScale<=0.)gl_Position=vec4(2.,2.,2.,1.);`);
   sh.fragmentShader='varying float vKdFlame;\n'+sh.fragmentShader.replace('#include <map_particle_fragment>',`#include <map_particle_fragment>
    if(vKdFlame<.99 && vKdFlame>.08){
     diffuseColor.rgb*=vec3(1.,.40+.49*vKdFlame,.12);
     diffuseColor.a*=.46;
    }`);
  };
 }
 fireSys=new THREE.Points(geo,m);fireSys.frustumCulled=false;scene.add(fireSys);fireSys.userData.seed=Float32Array.from({length:N},()=>Math.random())}
function tickFire(dt){if(!fireSys)return;const p=fireSys.geometry.attributes.position,l=fireSys.geometry.attributes.life,sd=fireSys.userData.seed;
 const scales=fireSys.geometry.attributes.kdFlameScale;
 for(let i=0;i<l.count;i++){
  if(i%40===0&&EMB[i/40].kdHearth){kdHearthPoints(p,scales,i,EMB[i/40],TIME);i+=39;continue}
  let v=l.getX(i)+dt*(.7+sd[i]*.6);if(v>1)v-=1;l.setX(i,v);const e=EMB[Math.floor(i/40)];const a=sd[i]*40;p.setXYZ(i,e.x+Math.sin(a+v*3)*.35*(1-v),e.y+v*2.4,e.z+Math.cos(a+v*2)*.35*(1-v))}
 if(scales)scales.needsUpdate=true;
 p.needsUpdate=true;l.needsUpdate=true;FIRES.forEach((f,i)=>f.intensity=(f.userData.b??=f.intensity)*(f.userData.kdHearth?.96+.04*Math.sin(TIME*7):.85+Math.sin(TIME*13+i*7)*.08+Math.sin(TIME*23+i)*.06))}

/* ---------------- Son işleme: SMAA/MSAA, minimum bloom, kontrollü keskinlik, ACES ---------------- */
let worldFrameIndex=0;
let kdAutoScale=1;function kdWorldPixelRatio(){const px=Math.max(1,innerWidth*innerHeight),base=Math.min(devicePixelRatio,1.5);return Math.min(base*Q.pr,Math.sqrt(Q.maxPixels*Math.max(1,Q.pr*Q.pr)/px))*kdAutoScale}
function resetWorldFramebuffer(){renderer.resetState();renderer.setRenderTarget(null);renderer.setPixelRatio(kdWorldPixelRatio());renderer.setSize(innerWidth,innerHeight);renderer.setViewport(0,0,innerWidth,innerHeight);renderer.setScissor(0,0,innerWidth,innerHeight);renderer.setScissorTest(false);renderer.autoClear=true;renderer.setClearColor(0x000000,1);renderer.shadowMap.enabled=Q.shadow!=='none';renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;worldFrameIndex=0;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();if(csm)csm.updateFrustums()}
// three.js iskelet dokusunu çizim numarası değişince yeniler ve numarayı sahneyi taradıktan sonra artırır.
// Gölgenin atlandığı karelerde numara aynı kalıyor, gövde elindeki silahın bir kare gerisinde çiziliyordu.
function renderWorldFrame(){renderer.info.render.frame++;const rt=kdHdTarget();renderer.setRenderTarget(rt);renderer.setViewport(0,0,innerWidth,innerHeight);renderer.setScissorTest(false);renderer.autoClear=true;worldFrameIndex++;renderer.shadowMap.needsUpdate=renderer.shadowMap.enabled&&kdShadowPlan(worldFrameIndex);const t=typeof performance!=='undefined'?performance.now():0;renderer.render(scene,camera);if(rt)kdHdPost(rt);if(typeof PF!=='undefined')PF.rnd=performance.now()-t}
window.__renderAudit=()=>({frame:worldFrameIndex,ratio:renderer.getPixelRatio(),shadow:renderer.shadowMap.enabled,draw:renderer.info.render.calls});
function buildPost(){resetWorldFramebuffer()}
addEventListener('resize',()=>{if(!started&&!enterBusy&&previewModeActive){setupPreviewRender(true);return}resetWorldFramebuffer()});



const R=(a,b)=>a+Math.random()*(b-a), RI=(a,b)=>Math.floor(a+Math.random()*(b-a+1));

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(n).toLocaleString('tr-TR');
const clone=o=>JSON.parse(JSON.stringify(o));
function ls(k,v){try{if(v===undefined){const s=localStorage.getItem(k);return s?JSON.parse(s):null}localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function lsDel(k){try{localStorage.removeItem(k)}catch(e){}}
function merge(d,s){if(s===undefined||s===null)return clone(d);if(typeof s!=='object'||Array.isArray(s)||Array.isArray(d))return clone(s);const o=clone(d);for(const k in s){o[k]=(d[k]&&typeof d[k]==='object'&&!Array.isArray(d[k]))?merge(d[k],s[k]):s[k]}return o}

/* ---------- AYARLAR (yönetim panelinden değişir) ---------- */
/* DENGE_VERI */
const DEF={
 player:{baseHp:260,hpLvl:46,baseMp:120,mpLvl:12,baseAtk:9,atkLvl:3.2,baseDef:4,defLvl:2,walk:6,atkSpeed:.55},
 mounts:{horse:{name:'Bozkır Atı',speed:21},dragon:{name:'Gök Ejderi',speed:46,climb:20,maxAlt:230}},
 skills:[
  {name:'Kılıç Fırtınası',mult:1.6,radius:7,mp:15,cd:4},
  {name:'Hücum',mult:2.2,radius:4,mp:20,cd:7,dist:13},
  {name:'Kut Kalkanı',reduce:40,dur:8,mp:30,cd:20},
  {name:'Gök Yarığı',mult:4,radius:12,mp:50,cd:15},
  {name:'Ejder Nefesi',mult:2.5,radius:8,mp:10,cd:2.5}
 ],
 monsters:{
  bozkurt:{name:'Bozkurt',model:'Dog',lvl:2,hp:140,atk:14,def:2,spd:6,exp:22,gold:6,size:1.3,aggro:13,count:45,zx:95,zz:75,zr:105,skill:'Diş Darbesi',sMult:1.8,sCd:6,color:'#8d939c',shape:'q'},
  domuz:{name:'Ork Yağmacı',model:'Orc',lvl:6,hp:320,atk:24,def:5,spd:5,exp:48,gold:14,size:1.1,aggro:11,count:35,zx:-150,zz:95,zr:95,skill:'Balta Savurma',sMult:2,sCd:7,color:'#4a3326',shape:'q'},
  kemik:{name:'Kemik Akıncı',model:'Skeleton_Warrior',lvl:12,hp:700,atk:42,def:10,spd:5.5,exp:115,gold:30,size:1,aggro:14,count:35,zx:175,zz:-165,zr:105,skill:'Lanetli Kesik',sMult:2.2,sCd:6,color:'#d9d2bf',shape:'h'},
  orumcek:{name:'Gölge İblis',model:'BlueDemon',lvl:18,hp:1200,atk:65,def:16,spd:7,exp:210,gold:50,size:1.25,aggro:15,count:30,zx:-190,zz:-175,zr:95,skill:'Gölge Pençesi',sMult:2.4,sCd:8,color:'#3b2a4e',shape:'s'},
  golem:{name:'Kar Devi',model:'Yeti',lvl:26,hp:2600,atk:95,def:28,spd:4,exp:430,gold:110,size:1.7,aggro:12,count:22,zx:280,zz:230,zr:105,skill:'Yer Sarsıntısı',sMult:2.6,sCd:9,color:'#7b7468',shape:'h'}
 },
 stones:{
  s1:{name:'Soluk Kut Çekirdeği',lvl:5,hp:1800,def:4,guard:'bozkurt',gCount:4,waves:3,exp:320,gold:150,count:6,respawn:25,zx:95,zz:75,zr:115,skill:'Kut Dalgası',sDmg:18,sCd:6,color:'#7a5cff'},
  s2:{name:'Kara Kut Çekirdeği',lvl:12,hp:5000,def:10,guard:'kemik',gCount:4,waves:3,exp:900,gold:420,count:6,respawn:30,zx:175,zz:-165,zr:115,skill:'Kara Dalga',sDmg:45,sCd:6,color:'#3a1460'},
  s3:{name:'Zehirli Kut Çekirdeği',lvl:20,hp:9000,def:18,guard:'orumcek',gCount:4,waves:4,exp:2000,gold:900,count:5,respawn:35,zx:-190,zz:-175,zr:105,skill:'Zehir Dalgası',sDmg:80,sCd:5,color:'#3fbf6a'},
  s4:{name:'Kızıl Kut Çekirdeği',lvl:28,hp:15000,def:30,guard:'golem',gCount:3,waves:4,exp:4200,gold:2000,count:5,respawn:40,zx:280,zz:230,zr:115,skill:'Kızıl Dalga',sDmg:130,sCd:5,color:'#d8332a'}
 },
 bosses:{
  alkarisi:{name:'Alkarısı',model:'Demon',lvl:16,hp:12000,atk:70,def:14,spd:6,exp:4000,gold:2500,size:2.6,x:-230,z:-260,respawn:90,slamDmg:140,slamR:9,slamCd:8,chargeDmg:110,chargeCd:11,summon:'orumcek',sumCount:4,enrage:25,color:'#6a2445'},
  tepegoz:{name:'Tepegöz',model:'Orc_Skull',lvl:30,hp:40000,atk:140,def:30,spd:5,exp:16000,gold:9000,size:3.6,x:-300,z:300,respawn:120,slamDmg:260,slamR:12,slamCd:9,chargeDmg:200,chargeCd:12,summon:'golem',sumCount:3,enrage:25,color:'#9a6a46'}
 },
 upgrade:{chance:[98,95,90,75,65,55,35,25,15],cost:[150,300,600,1200,2500,5000,10000,25000,50000],burnFrom:0,carpan:[1,1.5,2,3,4,5,6,8,10,12,15,18,22,28]},
 efsun:{addChance:70,max:5,pool:[
  {k:'hp',n:'Maks. HP',min:100,max:2000,p:0,t:'zirh kolye kask'},
  {k:'mp',n:'Maks. MP',min:50,max:600,p:0,t:'kolye kask'},
  {k:'atkv',n:'Saldırı Değeri',min:10,max:60,p:0,t:'silah kolye'},
  {k:'defv',n:'Savunma',min:5,max:60,p:0,t:'zirh kask ayak'},
  {k:'crit',n:'Kritik Vuruş Şansı',min:1,max:10,p:1,t:'silah kolye ayak'},
  {k:'pierce',n:'Delici Vuruş Şansı',min:1,max:10,p:1,t:'silah kask'},
  {k:'vsmon',n:'Canavarlara Karşı Güç',min:2,max:20,p:1,t:'silah kolye kask'},
  {k:'vsstone',n:'Kor Taşlarına Karşı Güç',min:2,max:20,p:1,t:'silah zirh'},
  {k:'vsboss',n:'Patronlara Karşı Güç',min:2,max:15,p:1,t:'silah kolye'},
  {k:'aspd',n:'Saldırı Hızı',min:2,max:15,p:1,t:'silah ayak kask'},
  {k:'mspd',n:'Hareket Hızı',min:2,max:15,p:1,t:'ayak'},
  {k:'leech',n:'HP Emme',min:1,max:8,p:1,t:'silah zirh'},
  {k:'expb',n:'Tecrübe Bonusu',min:2,max:20,p:1,t:'kolye kask'},
  {k:'reduce',n:'Hasar Azaltma',min:1,max:10,p:1,t:'zirh ayak'}
 ]},
 look:{char:'Knight',horse:'horse-01',dragon:'Dragon_Evolved',dragonSize:3.2,horseSize:1,horseSeat:1.3,dragonSeat:7,dragonSeatZ:-0.4},
 anims:{}
};

Object.assign(DEF.monsters.bozkurt,{name:'Çorak Ucubesi',size:.82,count:12,zx:-150,zz:-40,zr:50,color:'#b0a594',skill:'Pençe Darbesi'});
Object.assign(DEF.monsters.domuz,{name:'Yağmacı Dev',size:.92,count:10,zx:-20,zz:112,zr:42,color:'#8a6a52',skill:'Ezici Yumruk'});
Object.assign(DEF.monsters.kemik,{name:'Kemik Kemiren',size:1,count:10,zx:40,zz:-112,zr:40,color:'#d6d0c0',skill:'Lanetli Pençe'});
Object.assign(DEF.monsters.orumcek,{name:'Gölge İblis',size:1.1,count:8,zx:96,zz:-30,zr:30,color:'#6a5a8a'});
Object.assign(DEF.monsters.golem,{name:'Kar Devi',size:1.3,count:6,zx:200,zz:128,zr:34,color:'#c8d4dc'});
Object.assign(DEF.stones.s1,{name:'Pas Tutmuş Mühür',lvl:5,waves:3,skill:'Toprak Titreşimi',color:'#d88a3a',count:4,zx:-150,zz:-40,zr:58});Object.assign(DEF.stones.s2,{name:'Kemik Yazıtlı Mühür',lvl:10,hp:3800,waves:3,skill:'Ruh Çığlığı',color:'#e8dcc0',count:3,zx:40,zz:-112,zr:44});
Object.assign(DEF.stones.s3,{name:'Gölge Kuyusu Mührü',lvl:20,waves:3,skill:'Gölge Dalgası',color:'#8a5cff',count:3,zx:96,zz:-30,zr:34});Object.assign(DEF.stones.s4,{name:'Ayaz Tacı Mührü',lvl:30,hp:16000,waves:3,skill:'Ayaz Patlaması',color:'#7fd8ff',count:2,zx:200,zz:128,zr:38});
Object.assign(DEF.bosses.alkarisi,{size:1.9,x:40,z:-158});Object.assign(DEF.bosses.tepegoz,{size:2.6,x:210,z:40});
DEF.denge=KD_DENGE_VARS();
/* Denge 266: kayıtlı eski ganimet, demirci, efsun ve yaratık tabloları yeni kuralların önüne geçemez.
   Geçiş bir kez çalışır; önce ayarların tamamı yedeklenir. */
function kdDengeGoc(c){
 if(!c||c.dengeGoc===266)return c;const o={...c};
 for(const k of ['loot','upgrade','drops','monsters','stones','denge'])delete o[k];
 if(o.efsun)o.efsun={...o.efsun,pool:undefined};if(o.efsun)delete o.efsun.pool;
 if(c.loot)o.loot=Object.fromEntries(['pickRange','despawn','maxGround'].filter(k=>Number.isFinite(c.loot[k])).map(k=>[k,c.loot[k]]));
 o.dengeGoc=266;return o}
let CFG=(()=>{const c=ls('kut_cfg_v5');if(c&&c.dengeGoc!==266){ls('kut_cfg_yedek_265',c);const y=kdDengeGoc(c);ls('kut_cfg_v5',y);return merge(DEF,y)}if(c?.denge&&c.denge.surum!==KD_DENGE_SURUM){delete c.denge.binek;if(!(c.denge.surum>=2))delete c.denge.can;if(!(c.denge.surum>=3)){for(const k of ['ganimet','malz','tas','mobVurus','sandik'])delete c.denge[k];if(c.upgrade){delete c.upgrade.chance;delete c.upgrade.burnFrom}}if(!(c.denge.surum>=5)){const b=c.denge.baslangic;}if(!(c.denge.surum>=6)){const b=c.denge.baslangic;if(b&&!b.akce&&!b.can&&!b.mana)delete c.denge.baslangic}/* 285: silah, 15 kırmızı, 10 mavi iksir, 500 akçe; elle değiştirilmiş paket durur */c.denge.surum=KD_DENGE_SURUM}/* 269: yaratık canı tablosu yenilendi, öteki ayarlar durur */return merge(DEF,c)})();CFG.dengeGoc=266;
const saveCfg=()=>ls('kut_cfg_v5',CFG);
const kdDn=()=>CFG.denge;
// Denge 103: eski kayıtlı saldırı değerleri bir kez yenilenir.
if(!ls('kut_denge119')){for(const k of Object.keys(CFG.monsters||{}))if(k.startsWith('zn_')||k.startsWith('sk_'))delete CFG.monsters[k]}
if(!ls('kut_denge119')){for(const k of ['baseAtk','atkLvl'])CFG.player[k]=DEF.player[k];if(ls('kut_cfg_v5'))saveCfg();ls('kut_denge119',true)}
// Eski varsayılan 9'u bir defaya mahsus yeni 6'ya taşı; özel panel ayarları korunur.
if(!ls('kut_walk6_v1')){if(CFG.player.walk===9){CFG.player.walk=6;saveCfg()}ls('kut_walk6_v1',true)}

const RAR=[{n:'Normal',c:'#ece7dc',m:1,b:[0,1]},{n:'Nadir',c:'#6fd46a',m:1.08,b:[1,2]},{n:'Epik',c:'#b47aff',m:1.16,b:[2,3]},{n:'Efsanevi',c:'#f3c240',m:1.26,b:[3,4]},
 {n:'Mitik',c:'#ff4b3a',m:1.38,b:[4,5]},{n:'İlahi',c:'#7fd8ff',m:1.5,b:[5,5]},{n:'Kadim',c:'#c9b48a',m:1.65,b:[5,5]}];
const rarOf=it=>RAR[it&&it.r||0];
const SLOTS=['silah','zirh','kask','ayak','kolye'];
const TYPES={
 silah:{n:'Silah',stat:'atk',sl:'Saldırı Değeri',base:[16,46,88,140,190],tiers:['Demir Kılıç','Uzun Estok','Kadim Katana','Süslü Savaş Çekici','Kadim Gürz']},
 zirh:{n:'Zırh',stat:'def',sl:'Savunma',base:[8,16,26,38,55],tiers:['Deri Zırh','Pullu Zırh','Akıncı Zırhı','Gök Zırhı','Ejder Pulu Zırh']},
 kask:{n:'Kask',stat:'def',sl:'Savunma',base:[4,9,15,22,32],tiers:['Deri Börk','Demir Miğfer','Alp Miğferi','Gök Miğferi','Ejder Tacı']},
 ayak:{n:'Ayakkabı',stat:'def',sl:'Savunma',base:[3,7,12,18,26],tiers:['Çarık','Deri Çizme','Akıncı Çizmesi','Rüzgâr Çizmesi','Ejder Çizmesi']},
 kolye:{n:'Kolye',stat:'hp',sl:'Maks. HP',base:[60,140,260,420,650],tiers:['Kemik Kolye','Kurt Dişi Kolye','Bakır Muska','Gök Taşı Muska','Ejder Gözü']}
};
const TC=['#c7c7c7','#8fd06a','#6ab0f0','#c890f5','#f3b844'];
const ICON={
 silah:'<polygon points="9,23 25,5 29,5 29,9 11,25"/><rect x="3" y="23.5" width="11" height="3" transform="rotate(-45 8.5 25)"/><circle cx="5.5" cy="28.5" r="2.6"/>',
 zirh:'<path d="M9 6 L14 4 Q17 8 20 4 L25 6 L30 12 L26 15 L25 30 L9 30 L8 15 L4 12 Z"/>',
 kask:'<path d="M5 22 Q5 6 17 5 Q29 6 29 22 L23 22 L23 16 L11 16 L11 22 Z"/><rect x="15" y="16" width="4" height="10"/>',
 ayak:'<path d="M10 4 L19 4 L19 20 L29 24 L29 30 L8 30 Z"/>',
 kolye:'<path d="M7 5 Q17 22 27 5" fill="none" stroke="#d8c48a" stroke-width="2.5"/><circle cx="17" cy="22" r="7"/>'
};
const icon=it=>kdItemIcon(it);
const plusCol=p=>p>=9?'#ff9a3c':p>=7?'#f3d36a':p>=4?'#9fd0ff':'#f3e9d2';
const pool=k=>CFG.efsun.pool.find(p=>p.k===k);
const bText=(b,it)=>{const p=pool(b.k);if(!p)return '?';const v=it?kdEfEtkin(b,it):b.v;return p.p?`${p.n} %${v}`:`${p.n} +${v}`};
const poolFor=t=>CFG.efsun.pool.filter(p=>p.t.split(/\s+/).includes(t));
// Efsun değeri eşyanın seviyesine göre sınırlıdır; yüksek değer nadirdir (denge_veri.js).
function rollBonus(type,ex,tier=0){const l=poolFor(type).filter(p=>!ex.includes(p.k));if(!l.length)return null;const p=l[RI(0,l.length-1)];return{k:p.k,v:kdEfZar(kdDn(),p.k,tier,p,Math.random)}}
const kdEfEtkin=(b,it)=>kdEfGecerli(kdDn(),b,it?.tier,pool(b.k));
let uid=Date.now();
// Kademe seviyeleri: her eşya türü bu seviyelerde yeni bir parça verir.
const KD_TIER_LV=[1,8,15,20,25,30,35,40,45,50,55,60,65,70],KD_GEAR_TIERS=14,KD_DUSME_LV=60; // 65 ve 70 rastgele düşmez, dükkânda satılmaz
const kdTierOf=l=>{let t=0;while(t+1<KD_GEAR_TIERS&&l>=KD_TIER_LV[t+1])t++;return t};
function newItem(type,lvl,nb){const tier=Math.min(kdTierOf(lvl),(TYPES[type]?.base?.length||KD_GEAR_TIERS)-1);const it={u:uid++,type,tier,plus:0,b:[]};const n=nb!==undefined?nb:RI(0,2);for(let i=0;i<n;i++){const b=rollBonus(type,it.b.map(x=>x.k),tier);if(b)it.b.push(b)}return it}
// Eşyanın gerçek gücü: bilgi penceresi, karakter hesabı ve demirci aynı işlevi okur.
const itemStat=it=>it.rod||it.type==='kostum'?0:Math.round(kdDengeGuc(kdDn(),it.type,it.tier,it.plus,TYPES[it.type].base[it.tier])*rarOf(it).m);
const itemName=(it,c=P.cls)=>kdGearName(it,c)+(kdArtisiz(it)?'':` +${it.plus||0}`);
function tipHTML(it){if(it.type==='kanat')return '<div class="tn">'+esc(itemName(it))+'</div><div class="tl">Sv. 1 · Kozmetik · Sırtta takılır</div><div class="tl">Savaş bonusu vermez.</div>';const T=TYPES[it.type];const max=CFG.efsun.max;let h=`<div class="tn" style="color:${rarOf(it).c}">${esc(itemName(it))}</div><div class="tl" style="color:${rarOf(it).c}">${rarOf(it).n}</div><div class="tl">${T.n} · Seviye ${KD_TIER_LV[it.tier]}+</div><div class="tl" style="color:#f3e9d2">${T.sl} +${itemStat(it)}</div><div style="height:6px"></div>`;
 it.b.forEach(b=>h+=`<div class="tb">${esc(bText(b,it))}</div>`);for(let i=it.b.length;i<max;i++)h+=`<div class="te">— boş efsun yuvası —</div>`;
 return h+`<div class="tl" style="margin-top:6px">Satış: ${fmt(sellPrice(it))} akçe</div>`}
const sellPrice=it=>it.rod?blkSatisDegeri(it):it.bound?0:(it.tier+1)*kdDn().ekonomi.satisKat*(1+it.plus);

/* ---------- OYUNCU ---------- */
/* Başlangıç paketi: +0 silah ve zırh (karaktere bağlı), küçük iksirler ve akçe. Başka hiçbir şey verilmez. */
function newPlayer(){const B=kdDn().baslangic,p={lvl:1,exp:0,gold:B.akce,x:0,y:1,z:8,hp:1,mp:1,inv:[],eq:{},mats:{pot_mp_s:B.mana},pot:B.can};
 for(const t of ['silah'])p.eq[t]={...newItem(t,1,0),bound:true};
 return p}
let P=ls('kut_save_v1')||newPlayer();
P.mats=Object.assign({change:0,add:0,protect:0},P.mats||{});P.eq=P.eq||{};P.inv=P.inv||[];
let S={};
function calc(){const c=CFG.player,L=P.lvl;const s={hp:c.baseHp+c.hpLvl*(L-1)+90+Math.min(29,L-1)*30,mp:c.baseMp+c.mpLvl*(L-1),atk:c.baseAtk+c.atkLvl*(L-1),def:c.baseDef+c.defLvl*(L-1),crit:5,pierce:0,vsmon:0,vsstone:0,vsboss:0,aspd:0,mspd:0,leech:0,expb:0,reduce:0};
 for(const sl of SLOTS){const it=P.eq[sl];if(!it)continue;s[TYPES[it.type].stat]+=itemStat(it);if(it.s)kdSocketAdd(it,s);for(const b of it.b){const k=b.k==='atkv'?'atk':b.k==='defv'?'def':b.k;s[k]=(s[k]||0)+kdEfEtkin(b,it)}}
 s.crit=Math.min(s.crit,80);s.reduce=Math.min(s.reduce,60);s.aspd=Math.min(s.aspd,100);S=s;P.hp=Math.min(P.hp,S.hp);P.mp=Math.min(P.mp,S.mp)}
calc();if(P.hp<=1){P.hp=S.hp;P.mp=S.mp}
// Seviye atlamak için kendi seviyende gereken av sayısı: CFG.denge.exp.av. Tablo 70'te biter, üstü aynı sayıyla sürer.
const kdNeedKills=l=>kdTabloAra(kdDn().exp.av,Math.min(l,kdDn().exp.av.at(-1)[0]));
// Tek kaynaktan gelen tecrübe, seviyenin belli bir payını aşamaz: bir canavar seviye atlatmaz.
const KD_XP_CAP={mob:.05,stone:.12,boss:.15,quest:.30};
const kdXpLimit=(x,from,lvl=P.lvl,ev=S.expb||0)=>Math.min(x,Math.max(1,Math.round(need(lvl)*(KD_XP_CAP[from]||.3)*(1+Math.min(500,ev)/100))));
const need=l=>Math.round((10+5*l+.55*l*l)*kdNeedKills(l));
let save=()=>{ls('kut_save_v1',P);idbSave()};

/* ---------- UI yardımcıları ---------- */
function log(t,c){const d=document.createElement('div');d.textContent=t;if(c)d.style.color=c;const L=$('#log');L.appendChild(d);while(L.children.length>9)L.firstChild.remove()}
let bnT;function banner(t,bad){const b=$('#banner');b.textContent=t;b.className='';void b.offsetWidth;b.className='on'+(bad?' bad':'');}
let AC=null;
function tone(f,d=.12,type='square',v=.04,delay=0){if(!AC)return;try{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;const t=AC.currentTime+delay;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.03)}catch(e){}}
const sfx={hit:()=>tone(140,.08,'sawtooth',.03),crit:()=>{tone(220,.1,'sawtooth',.04);tone(330,.12,'square',.03,.05)},ef:()=>{[880,1175,1568].forEach((f,i)=>tone(f,.18,'sine',.05,i*.06))},up:()=>{[523,659,784,1046].forEach((f,i)=>tone(f,.2,'triangle',.06,i*.08))},burn:()=>{tone(110,.4,'sawtooth',.06);tone(70,.5,'square',.05,.1)},lvl:()=>{[392,523,659,784,1046].forEach((f,i)=>tone(f,.25,'triangle',.06,i*.09))},drop:()=>tone(990,.08,'sine',.04)};


/* =================== OYUN: DÜNYA BAĞLANTISI =================== */
const BR=YELKOR_BRIDGES[0];
function deckY(x,z){if(Math.abs(z-BR.z)>BR.w||Math.abs(x-BR.cx)>BR.half)return -1e9;const u=(x-BR.cx)/BR.half;return 5.1+2.75*(1-u*u)}
const gY=(x,z)=>Math.max(H(x,z),deckY(x,z));
const isWater=(x,z,h=H(x,z))=>Math.abs(x-riverX(z))<30&&h<waterY(z)+.25;
const COL=[];
function walkable(x,z){if(Math.abs(x)>HALF-28||Math.abs(z)>HALF-28)return false;
 if(deckY(x,z)<-1e8){const h=H(x,z);if(isWater(x,z,h))return false;if(Math.abs(H(x+1,z)-H(x-1,z))+Math.abs(H(x,z+1)-H(x,z-1))>3.4)return false}
 for(const c of COL){const dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz<c.r*c.r)return false}return true}
const SAFE={x:VILLAGE.x,z:VILLAGE.z,r:50};
const SPAWN={x:VILLAGE.x,z:VILLAGE.z+7};
{const V=VILLAGE;for(const [x,z,r] of [[V.x-6,V.z-26,8.4],[V.x-30,V.z-8,6.2],[V.x+22,V.z-6,6.6],[V.x-24,V.z+22,5.8],[V.x+18,V.z+24,6.2],[V.x+4,V.z+36,5.2],[V.x-40,V.z+40,6.6],[V.x,V.z,1.6]])COL.push({x,z,r})}

/* ---------- karakter modelleri (Mixamo, iskelet animasyonlu) ---------- */
let WAR=null,MUT=null;
async function loadChar(id){return await kdLoadAsset('assets/chars/'+id+'.json',{profile:'native',fresh:true})}
// Modelin ölçüsü ve görüş küresi bir kez hesaplanır. Eskiden her yaratık doğduğunda on binlerce köşe
// kemiklerle yeniden dönüştürülüyor, sürü doğarken oyun yüzlerce milisaniye duruyordu.
const KD_MODEL_OLCU=new WeakMap();
function kdModelOlcu(scene){
 let iz='';scene.traverse(o=>{if(o.isMesh)iz+=o.geometry.uuid+','});let k=KD_MODEL_OLCU.get(scene);if(k?.iz===iz)return k.kutu;
 scene.updateMatrixWorld(true);const kutu=new THREE.Box3().setFromObject(scene,true);
 scene.traverse(o=>{if(o.isSkinnedMesh){o.computeBoundingSphere();o.boundingSphere.radius*=1.7}});
 KD_MODEL_OLCU.set(scene,{iz,kutu});return kutu;
}
function makeChar(g,h,matFn){const bb=kdModelOlcu(g.scene),root=SkeletonUtils.clone(g.scene);root.updateMatrixWorld(true);const s=h/Math.max(.01,bb.max.y-bb.min.y);
 root.scale.multiplyScalar(s);root.position.multiplyScalar(s);root.position.y-=bb.min.y*s;const mats=[];
 root.traverse(m=>{if(m.isMesh){m.castShadow=Q.shadow!=='none';m.receiveShadow=true;m.frustumCulled=false;m.material=Array.isArray(m.material)?m.material.map(matFn):matFn(m.material);mats.push(...(Array.isArray(m.material)?m.material:[m.material]))}});
 const obj=new THREE.Group();obj.add(root);obj.userData.kdPickBounds=[bb.min.x*s,0,bb.min.z*s,bb.max.x*s,h,bb.max.z*s];const mixer=new THREE.AnimationMixer(root);const acts={};for(const c of g.animations)acts[c.name]=mixer.clipAction(c);return {obj,mixer,acts,mats}}
class Anim{constructor(c){this.c=c;this.cur=null;this.lock=0}
 _go(a,once,fade,ts){const previousWeight=this.kdBlend&&this.kdActive?.has(a)?a.getEffectiveWeight():0,previousTime=a.time; a.reset();a.enabled=true;a.setEffectiveTimeScale(ts);a.setEffectiveWeight(1);a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,once?1:Infinity);a.clampWhenFinished=once;
  if(this.cur&&this.cur!==a){
   // Warp speeds clips by the ratio of their durations: a long idle could
   // accelerate a short cast several times at its first keyframes.
   const from=this.cur.getClip().userData,to=a.getClip().userData,authored=from?.kdSaber||to?.kdSaber||from?.kdBodyGait||to?.kdBodyGait||from?.kdMagicPose||to?.kdMagicPose||from?.kdMageBalanced||to?.kdMageBalanced||this.cur.getClip().name.startsWith('kd_')||a.getClip().name.startsWith('kd_');
   // Continue the same supporting foot when changing run/walk speed.
   if(!once&&from?.kdBodyGait&&to?.kdBodyGait&&from?.kdGaitVersion===2&&to?.kdGaitVersion===2){a.time=(this.cur.time/this.cur.getClip().duration%1)*a.getClip().duration;fade=Math.min(fade,.16)}
   else if(!once&&(from?.kdGaitVersion===2||to?.kdGaitVersion===2)&&!this.cur.getClip().name.startsWith('kd_magic_'))fade=Math.min(fade,to?.kdBodyGait?.17:.22);
   if(this.kdBlend){
    if(previousWeight>0&&!once)a.time=previousTime;
    const fromWeights=new Map();for(const old of this.kdActive||[this.cur])if(old!==a){const w=old.getEffectiveWeight();if(w>1e-4)fromWeights.set(old,w);else old.stop()}
    const total=[...fromWeights.values()].reduce((sum,w)=>sum+w,0);
    if(total>1e-5){for(const [old,w] of fromWeights){old.stopFading();old.setEffectiveWeight(w/total*(1-previousWeight));fromWeights.set(old,w/total*(1-previousWeight))}a.setEffectiveWeight(previousWeight);this.kdTransition={from:fromWeights,to:a,start:previousWeight,time:0,duration:Math.max(.025,fade)};this.kdActive=new Set([...fromWeights.keys(),a])}
    else {this.kdTransition=null;this.kdActive=new Set([a]);}
   }else a.crossFadeFrom(this.cur,fade,!authored);
  }a.play();this.cur=a;this.rate=ts;if(this.kdBlend&&!this.kdActive)this.kdActive=new Set([a])}
 loop(n,ts=1,dt=1/60){if(this.lock>0)return;const a=this.c.acts[n];if(!a)return;if(this.cur===a){if((this.kdMeasuredMotion||a.getClip().userData?.kdWarriorGait)&&a.getClip().userData?.kdBodyGait){this.rate=ts;a.setEffectiveTimeScale(ts)}else if(a.getClip().userData?.kdBodyGait){this.rate+=(ts-this.rate)*(1-Math.exp(-Math.max(0,Math.min(.1,dt))*11));a.setEffectiveTimeScale(this.rate)}else a.setEffectiveTimeScale(ts);return}this._go(a,false,.25,ts)}
 once(n,ts=1,fade=.1){const a=this.c.acts[n];if(!a)return 0;this._go(a,true,fade,ts);const d=a.getClip().duration/ts;this.lock=d*.9;return d}
 reset(){this.lock=0;this.cur=null;this.kdTransition=null;this.kdActive=null;this.c.mixer.stopAllAction()}
 update(dt){this.lock-=dt;const tr=this.kdTransition;if(tr){tr.time+=dt;const u=Math.min(1,tr.time/tr.duration),w=u*u*(3-2*u);for(const [old,weight] of tr.from)old.setEffectiveWeight(weight*(1-w));tr.to.setEffectiveWeight(tr.start+(1-tr.start)*w);if(u>=1){for(const old of tr.from.keys())old.stop();this.kdActive=new Set([tr.to]);this.kdTransition=null}}this.c.mixer.update(this.kdContactPause?kdContactTime(this,dt):dt)}}
function tintMat(src,col,em,rough=.74){const m=src.clone();m.metalness=0;m.roughness=rough;m.envMapIntensity=.85;m.color=new THREE.Color(1,1,1).lerp(new THREE.Color(col),.42);
 m.emissive=new THREE.Color(em||0);m.emissiveIntensity=1;m.userData.baseEm=m.emissive.clone();return reg(m)}

/* ---------- Kut Çekirdeği: yosunlu kaya + ışıyan kristal kümesi ---------- */
const crystalGeo=(()=>{const parts=[];const mk=(r,h)=>{const a=new THREE.CylinderGeometry(r*.82,r,h,6,1,false);a.translate(0,h/2,0);const b=new THREE.ConeGeometry(r*.82,r*1.9,6);b.translate(0,h+r*.95,0);
  const m=mergeGeometries([a.toNonIndexed(),b.toNonIndexed()]);m.computeVertexNormals();return m};
 const spec=[[.55,3.4,0,0,0,0],[.36,2.3,.55,.2,.42,.3],[.32,2,-.5,-.15,-.38,.5],[.28,1.6,.1,-.55,.2,-.45],[.24,1.3,-.25,.5,-.3,-.35],[.2,1.1,.62,-.35,.5,.1]];
 for(const [r,h,x,z,tx,tz] of spec){const g=mk(r,h);g.rotateX(tz);g.rotateZ(-tx);g.translate(x,0,z);parts.push(g)}return mergeGeometries(parts)})();
function buildStone(c){const g=new THREE.Group();
 const col=new THREE.Color(c.color);const mat=reg(new THREE.MeshPhysicalMaterial({color:col.clone().lerp(new THREE.Color(0xffffff),.25),emissive:col,emissiveIntensity:.9,roughness:.12,metalness:0,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.4,transparent:true,opacity:.93}));
 const cr=new THREE.Mesh(crystalGeo,mat);cr.position.y=1.1;cr.castShadow=true;g.add(cr);
 const rune=new THREE.Mesh(new THREE.RingGeometry(2.6,2.85,64),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
 rune.rotation.x=-Math.PI/2;rune.position.y=.12;g.add(rune);g.userData={cr,rune,mat,mats:[mat]};return g}

/* ---------- VARLIKLAR ---------- */
const ents=[];
let kdHold=0,kdSlowT=0,kdSlowK=1,kdDuelState=null,kdRoomAct=null,kdPartyState=null,kdPlayerMenu=null,kdRoomUI=null;
const cfgOf=e=>e.kdCfg?e.kdCfg:e.chief?e.chief:e.kind==='mob'?CFG.monsters[e.type]:e.kind==='stone'?CFG.stones[e.type]:CFG.bosses[e.type];
const sizeOf=e=>e.kind==='stone'?2.2:(cfgOf(e)?.size||1);
function zonePoint(c){for(let t=0;t<80;t++){const a=R(0,6.283),r=Math.sqrt(Math.random())*c.zr,x=c.zx+Math.cos(a)*r,z=c.zz+Math.sin(a)*r;if(walkable(x,z)&&Math.hypot(x-SAFE.x,z-SAFE.z)>SAFE.r+8)return[x,z]}return[c.zx,c.zz]}
function charFor(kind,c,type){const M_=(kind==='boss'?BOSSMODEL[type]:MOBMODEL[type])==='wrok'&&WROK?WROK:MUT;const ch=makeChar(M_,2.4,m=>tintMat(m,c.color,kind==='boss'?0x200404:0));ch.obj.scale.setScalar(c.size||1);return ch}
function addEnt(e){e.obj.userData.ent=e;scene.add(e.obj);ents.push(e);return e}
function spawnMob(type,guard,x,z){const c=CFG.monsters[type];const ch=charFor('mob',c,type);
 const e=addEnt({kind:'mob',type,obj:ch.obj,ch,an:new Anim(ch),mats:ch.mats,guard:!!guard,hp:c.hp,maxhp:c.hp,x:0,z:0,hx:0,hz:0,state:'idle',atkT:0,sT:R(1,c.sCd),wait:R(0,3),wp:null,dead:false,rT:0,face:R(0,6),flash:0,ac:R(0,1)});
 if(x===undefined)[x,z]=zonePoint(c);e.x=e.hx=x;e.z=e.hz=z;e.an.loop('idle');return e}
function spawnStone(type){const c=CFG.stones[type];const obj=buildStone(c,type);const e=addEnt({kind:'stone',type,obj,mats:obj.userData.mats,hp:c.hp,maxhp:c.hp,x:0,z:0,dead:false,rT:0,waveDone:0,sT:c.sCd,flash:0,face:0});
 [e.x,e.z]=zonePoint(c);return e}
function spawnBoss(type){const c=CFG.bosses[type];const ch=charFor('boss',c,type);
 const e=addEnt({kind:'boss',type,obj:ch.obj,ch,an:new Anim(ch),mats:ch.mats,hp:c.hp,maxhp:c.hp,x:c.x,z:c.z,hx:c.x,hz:c.z,state:'idle',atkT:0,slT:4,chT:6,dead:false,rT:0,face:0,flash:0,sum1:false,sum2:false,enr:false,charge:null,ac:0});
 e.an.loop('idle');return e}
function removeEnt(e){
 if(e.korKey){const u=e.obj.userData;for(const m of [u.korMist,u.korWarning])if(m){m.removeFromParent();m.dispose?.();m.geometry.dispose();m.material.dispose()}}
 scene.remove(e.obj);const i=ents.indexOf(e);if(i>=0)ents.splice(i,1);if(target===e)setTarget(null)}
function syncCounts(){for(const [t,c] of Object.entries(CFG.monsters)){const l=ents.filter(e=>e.kind==='mob'&&e.type===t&&!e.guard);for(let i=l.length;i<c.count;i++)spawnMob(t);for(let i=c.count;i<l.length;i++)removeEnt(l[i])}
 for(const [t,c] of Object.entries(CFG.stones)){const l=ents.filter(e=>e.kind==='stone'&&e.type===t);for(let i=l.length;i<c.count;i++)spawnStone(t);for(let i=c.count;i<l.length;i++)removeEnt(l[i])}}
const setEm=(e,r,g,b)=>{for(const m of e.mats)m.emissive.setRGB(r,g,b)};
const resetEm=e=>{for(const m of e.mats){if(e.kind==='stone')m.emissive.set(cfgOf(e).color);else if(e.enr)m.emissive.setRGB(.3,0,0);else m.emissive.copy(m.userData.baseEm||new THREE.Color(0))}};

/* ---------- EFEKTLER ---------- */
const G={b:new THREE.BoxGeometry(1,1,1),s:new THREE.SphereGeometry(1,12,10),cy:new THREE.CylinderGeometry(1,1,1,16,1,true),ring:new THREE.RingGeometry(.86,1,64),disc:new THREE.CircleGeometry(1,48)};
const MPOOL=new Map();
function poolMat(map,color,op){const k=map?map.uuid:'_';let L=MPOOL.get(k);if(!L)MPOOL.set(k,L=[]);let m=L.pop();if(!m){m=new THREE.MeshBasicMaterial({map:map||null,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});m.userData.pk=k}m.color.set(color);m.opacity=op;m.visible=true;return m}
function releaseMats(o){o.traverse(c=>{const m=c.material;if(m&&m.userData&&m.userData.pk){const L=MPOOL.get(m.userData.pk);if(L&&L.length<400&&!L.includes(m))L.push(m)}})}
const fxMat=(color,op=1)=>poolMat(null,color,op);
const fx=[];
// Efekt ilk güncellemesinden önce çizilmez: ölçüsü verilmemiş parça bir kare 1 metrelik beyaz küp görünüyordu.
function addFx(mesh,life,upd){mesh.visible=false;scene.add(mesh);fx.push({mesh,life,t:0,upd,yeni:true})}
function ringFx(x,y,z,r,color,life=.5){const m=new THREE.Mesh(G.ring,fxMat(color));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);addFx(m,life,(f,k)=>{const s=r*(.25+.75*k);m.scale.set(s,s,s);m.material.opacity=1-k})}
function pillarFx(x,z,color){const y=H(x,z);const m=new THREE.Mesh(G.cy,fxMat(color));m.position.set(x,y+12,z);addFx(m,.5,(f,k)=>{m.scale.set(.5*(1-k)+.08,24,.5*(1-k)+.08);m.material.opacity=1-k})}
// Kıvılcım uçuş yönünde uzayan ince bir çizgidir; konumu geçen süreden hesaplanır, FPS'e bağlı değildir.
const KD_KIV_Z=new THREE.Vector3(0,0,1),kdKivV=new THREE.Vector3();
function sparkFx(x,y,z,color,n=6){for(let i=0;i<n;i++){const m=new THREE.Mesh(G.b,fxMat(color)),v=new THREE.Vector3(R(-1,1),R(.25,1.25),R(-1,1)).multiplyScalar(R(2.6,4.8)),omur=R(.24,.42),boy=R(.10,.20),en=R(.010,.018);
 addFx(m,omur,(f,k)=>{const t=f.t,yav=t*(1-.55*k);m.position.set(x+v.x*yav,y+v.y*yav-6.5*t*t,z+v.z*yav);kdKivV.set(v.x,v.y-13*t,v.z).normalize();m.quaternion.setFromUnitVectors(KD_KIV_Z,kdKivV);m.scale.set(en*(1-k*.6),en*(1-k*.6),boy*(1-k*.75));m.material.opacity=1-k*k})}}
const tele=[];
function teleFx(x,z,r,t,dmg,source){if(![x,z,r,t,dmg].every(Number.isFinite)||r<=0||t<=0)return;const g=new THREE.Group();const y=H(x,z)+.15;const a=new THREE.Mesh(G.ring,fxMat(0xff3322,.9));const b=new THREE.Mesh(G.disc,fxMat(0xff2211,.22));
 a.rotation.x=b.rotation.x=-Math.PI/2;g.add(a,b);g.position.set(x,y,z);g.scale.setScalar(r);scene.add(g);tele.push({g,b,x,z,r,t,T:t,dmg,source})}
const shieldFx=new THREE.Mesh(new THREE.SphereGeometry(1.25,32,16),fxMat(0x6ab8ff,.16));shieldFx.scale.set(1,1.5,1);shieldFx.visible=false;scene.add(shieldFx);
const hitQ=[];const later=(t,fn)=>hitQ.push({t,fn});

/* ---------- HASAR YAZILARI ---------- */
const dmgs=[],KD_DAMAGE_POOL=[];const DL=$('#dmgs');
function kdDamageRecycle(d){d.el.remove();if(KD_DAMAGE_POOL.length<60)KD_DAMAGE_POOL.push(d.el)}
function kdDamageMotion(t,critical){
 const k=Math.min(1,t/.16),arrival=1-Math.pow(1-k,3),rise=1.12*(1-Math.exp(-2.65*t))+.22*t,scale=.86+.14*arrival+(critical?.18:.065)*Math.sin(k*Math.PI);
 return {rise,scale,alpha:Math.max(0,Math.min(1,1-(t-.74)/.36))};
}
function pop(x,y,z,txt,cls=''){
 if(P.ctl&&!P.ctl.dmgNums&&cls!=='me'&&cls!=='sk')return;
 const el=KD_DAMAGE_POOL.pop()||document.createElement('div');el.className='dmg '+cls;el.textContent=txt;el.style.left=el.style.top='0px';el.style.opacity='1';el.style.display='none';DL.appendChild(el);
 dmgs.push({el,p:new THREE.Vector3(x+R(-.48,.48),y,z+R(-.48,.48)),t:0,critical:cls==='cr'});
 if(dmgs.length>60)kdDamageRecycle(dmgs.shift());
}

/* ---------- OYUN DURUMU ---------- */
const keys={};let target=null,started=false,god=false;
let atkCd=0,potCd=0,dead=false,deadT=0,lastHurt=0,shield=0,now=0,face=0,moving=false,combo=0,comboT=0,dash=null;
const cds=[0,0,0,0];
let yaw=Math.PI*.15,pitch=.66,dist=12,distT=12;
let me=null;
function setTarget(e){target=e;$('#tf').hidden=!e;updTF()}
function updTF(){if(!target)return;const c=cfgOf(target);if(!c){setTarget(null);return}
 $('#tfn').textContent=(target.elite?'Elit ':'')+c.name;$('#tfl').textContent=`Sv. ${c.lvl}`+(target.kind==='boss'?' · PATRON':target.korKey?' · Kor Taşı':target.kind==='stone'?' · Kadim Mühür · '+((SEALDEF[target.type]||{}).el||''):'');
 $('#tfb').style.width=clamp(target.hp/target.maxhp*100,0,100)+'%';$('#tfh').textContent=`${fmt(Math.max(0,target.hp))} / ${fmt(target.maxhp)}`;
 $('#tfs').textContent=target.kind==='stone'?target.korKey?`Koruyucu kademesi: ${target.waveDone} / 3`:`Koruyucu dalgası: ${target.waveDone}/${c.waves}`:target.kind==='boss'?(target.enr?'ÖFKELİ! Saldırılar hızlandı':`Yetenekler: Yer Darbesi, Hücum, Çağırma`):`Yetenek: ${c.skill}`}
const canBeHit=()=>!dead;
const inSafe=()=>navRegion(P.x,P.z)==="sakura"||Math.hypot(P.x-SAFE.x,P.z-SAFE.z)<SAFE.r;
const d2=e=>Math.hypot(e.x-P.x,e.z-P.z);
const reach=e=>1.9+sizeOf(e)*.9;
function nearest(r){let b=null,bd=r;for(const e of ents){if(e.dead)continue;const d=d2(e);if(d<bd){bd=d;b=e}}return b}

// Kısa, kamera-yerel darbe tepkileri. Hasar veya hareket durumunu değiştirmez.
const KD_IMPACT=Object.freeze({
 rankNormal:[.028,.14,false],rankMaster:[.075,.21,false],rankGrand:[.115,.30,false],rankPerfect:[.185,.42,false],hava:[.24,.70,false,9],wingEquip:[.064,.26,false],hit:[.042,.15,false],finisher:[.072,.20,false],critical:[.085,.21,false],skill:[.078,.21,false],cast:[.068,.18,false],castHeavy:[.110,.24,false],invoke:[.098,.26,false],
 saber:[.083,.20,true],saberHeavy:[.115,.25,true],hurt:[.055,.17,true],elite:[.075,.20,true],boss:[.095,.23,true]
});
const KD_PULSE={sal:3,age:0,amp:0,dur:0,incoming:false,side:1};
function kdImpactKick(kind){const [amp,dur,incoming,sal=3]=KD_IMPACT[kind]||KD_IMPACT.hit;
 // Kalabalıkta aynı anda alınan darbeler üst üste eklenip ekranı savurmaz.
 if(KD_PULSE.age<KD_PULSE.dur*.55&&KD_PULSE.amp>=amp&&KD_PULSE.incoming===incoming)return;
 Object.assign(KD_PULSE,{age:0,amp,dur,incoming,sal,side:-KD_PULSE.side});
}
function kdImpactOffset(dt,enabled=true){
 const p=KD_PULSE;p.age=Math.min(p.dur,p.age+Math.max(0,dt));
 if(!enabled){p.age=p.dur;return [0,0,0]}
 if(!p.dur||p.age>=p.dur)return [0,0,0];
 const k=p.age/p.dur,a=p.amp*Math.pow(1-k,1.5);
 const wave=Math.sin(k*Math.PI*p.sal),rise=p.sal>3?Math.sin(k*Math.PI*(p.sal-2)+.6):Math.sin(k*Math.PI),side=p.side;
 return [side*a*wave*.8,a*rise*(p.incoming?-.55:.36),a*rise*(p.incoming?.38:-.16)];
}
// Düz vuruş sabittir: aynı silah, aynı yaratık, hep aynı sayı. Yalnız kritik, delici, artı basma ve eşya değiştirir.
const KD_DUZ=new Set(['normal','finisher','secondary']),kdZar=kind=>KD_DUZ.has(kind)?1:R(.9,1.1);
// Beceri ve süreli hasar düz vuruşun katı olarak yazılır: savunma her küçük darbeden ayrı ayrı düşülmez, toplam hedeflenen kadar olur.
function hurtEnt(e,mult,kind){if(e.dead)return;const c=cfgOf(e),kat=kind==='skill'||kind==='dot'?mult/kdDuzBirim():1;let base=S.atk*kdZar(kind)*mult/kat;let def=c.def*(e.kind==='stone'?kdDn().tas.savunma/100:1),cls='';
 const delici=Math.random()*100<S.pierce&&def>0;if(delici)def=0;
 let d=kdDengeVerilen(kdDn(),base,def)*kat;d*=1+(e.kind==='mob'?S.vsmon:e.kind==='stone'?S.vsstone:S.vsboss)/100;if((kind==='normal'||kind==='finisher'||kind==='secondary')&&S.ort)d*=1+S.ort/100;
 const crit=Math.random()*100<S.crit;e.kdCritical=crit;if(crit){d*=2;cls='cr'}
 if(c.lvl>P.lvl+6)d*=.7;d=Math.max(1,Math.round(d));if(e.kuTavan)d=Math.min(d,e.kuTavan);if(!kdCoopStrike(e,d))e.hp-=d;e.flash=.085;if(kind!=='dot'&&kind!=='secondary')kdImpactKick(crit?'critical':kind==='finisher'?'finisher':kind==='skill'||mult>=1.4?'skill':'hit');
 const s=sizeOf(e),hy=e.kind==='stone'?4.5:2.6*s;pop(e.x,H(e.x,e.z)+hy+.6,e.z,fmt(d)+(delici?' delici':''),cls);if(typeof kdTemasSes==='function')kdTemasSes(e,kind,crit,delici);if(kind!=='dot')sparkFx(e.x,H(e.x,e.z)+hy*.55,e.z,crit?0xe5b15e:0xc4a17b,kind==='secondary'?1:crit?5:3);if(kind!=='dot'&&kind!=='secondary'&&kind!=='skill'&&(mult>=1.4||crit)){const col=({war:0xffc47a,asn:0xa8e9bd,mag:0xff7840,spi:0x8edfff})[P.cls]||0xffd6a0;const y=H(e.x,e.z)+hy*.55;flash(e.x,y,e.z,col,Math.min(1.35,.55+mult*.2),.12);sparkFx(e.x,y,e.z,col,Math.min(7,Math.round(3+mult)));if(kind==='skill'||mult>=1.4){ringFx(e.x,H(e.x,e.z)+.12,e.z,Math.min(3,1+mult*.35),col,.24);lightBurst(e.x,y,e.z,col,Math.min(14,4+mult*2),.14);}}
 if(S.leech>0){const h=d*S.leech/100;P.hp=Math.min(S.hp,P.hp+h)}
 if(e.kind!=='stone'&&e.state!=='return')e.state='chase';if(e.kind==='stone')sealHurtFx(e);
 if(e.korKey)kdKorWaves(e);else if(e.kind==='stone'){const th=Math.floor((1-e.hp/e.maxhp)*(c.waves+1));while(e.waveDone<Math.min(th,c.waves)){e.waveDone++;
  for(let i=0;i<c.gCount;i++){const a=R(0,6.28);const m=spawnMob(c.guard,true,e.x+Math.cos(a)*5,e.z+Math.sin(a)*5);m.state='chase';m.an.once('roar',1.3)}log(`${c.name} koruyucularını çağırdı! (${e.waveDone}/${c.waves})`,'#d8a8ff');ringFx(e.x,H(e.x,e.z)+.3,e.z,10,new THREE.Color(c.color).getHex(),.7)}}
 if(e.hp<=0)kill(e);if(e===target)updTF()}

// Count only regular hunts within five levels. The streak is local to this character.
let kdStreak=null;
function kdHuntBonus(e,c){
 if(!e.starter||e.guard||e.chief||!e.huntSlot||Math.abs(P.lvl-c.lvl)>5)return 0;
 if(!kdStreak||kdStreak.owner!==me||now-kdStreak.time>kdDn().seri.sure)kdStreak={owner:me,n:0};
 kdStreak.time=now;
 const n=++kdStreak.n,Z=kdDn().seri,pct=Math.min(Z.tavan,Z.oran*Math.floor(n/Z.her));
 if(n%Z.her===0)log('Av serisi ×'+n+' · +%'+pct+' TP · '+Z.sure+' sn içinde ava devam et.','#ffd286');
 return pct;
}
function kill(e){const c=cfgOf(e);e.dead=true;kdElitBitir(e);if(e.an){e.an.once('death',1,.15);e.an.lock=99;e.dyingT=2.6}else e.obj.visible=false;
 qEvent(e.kind==='mob'?'kill':e.kind==='stone'?'seal':'boss',e.type);const lf=kdExpKat(c.lvl)*(e.guard?kdDn().exp.koruyucu/100:1);let ex=Math.round(c.exp*(1+(S.expb+kdHuntBonus(e,c))/100)*lf*(e.elite?kdDn().elit.exp/100:1)*(e.kdShare??1));e.kdShare=undefined;{const f=e.kind==='stone'?'stone':e.kind==='boss'||e.chief?'boss':'mob';ex=kdXpLimit(ex,f);gainExp(ex)}P.gold+=Math.round(c.gold*(kdElitMi(e)?kdDn().elit.akce/100:1)*(1+(S.goldb||0)/100));pop(e.x,H(e.x,e.z)+3,e.z,`+${fmt(ex)} TP`,'xp');
 dropLoot(e);
 if(e.kind==='boss'){banner(`${c.name} yenildi!`);log(`${c.name} yenildi! `,'#f3d36a');ringFx(e.x,H(e.x,e.z)+.5,e.z,25,0xffd24a,1.2)}
 if(e.kind==='stone'){log(`${c.name} yok edildi!`,'#d8a8ff');if(!e.korKey)ringFx(e.x,H(e.x,e.z)+.5,e.z,14,new THREE.Color(c.color).getHex(),.9);if(!e.korKey)for(let i=0;i<5;i++)pillarFx(e.x+R(-3,3),e.z+R(-3,3),new THREE.Color(c.color).getHex());e.obj.visible=false;sealShatter(e)}
 if(e.guard){e.rT=1e9;e.removeAfter=true}else e.rT=e.kind==='mob'?(e.huntSlot?c.respawn:14):c.respawn;
 if(target===e)setTarget(null);refreshWins()}
function gainExp(x){P.exp+=x;while(P.lvl<100&&P.exp>=need(P.lvl)){P.exp-=need(P.lvl);P.lvl++;P.sp=(P.sp||0)+1;calc();P.hp=S.hp;P.mp=S.mp;banner(`Seviye ${P.lvl}!`);sfx.lvl();log(`Seviye atladın: ${P.lvl}`,'#f3d36a');ringFx(P.x,P.y+.3,P.z,6,0xffd24a,1);pillarFx(P.x,P.z,0xffd24a)}}
function hurtMe(d,raw,source,heavy=false){if(god||dead||!Number.isFinite(d)||d<=0)return 0;if(raw)d*=1-(S.eres||0)/100;if(!raw)d=kdDengeAlinan(kdDn(),d,S.def);d*=1-S.reduce/100;if(shield>0)d*=1-SHIELD_R/100;if(typeof kdAyAlinan==='function')d=kdAyAlinan(d,source,!raw&&!heavy);if(typeof kdKorumaPay==='function')d=kdKorumaPay(d,source);d=Math.min(P.hp,Math.max(0,Math.round(d)));
 if(!d||!Number.isFinite(d))return 0;
 const kind=source?.kind==='boss'?(heavy?'boss':'elite'):source?.elite||heavy||source?.kind==='stone'?'elite':'hurt';
 P.hp-=d;lastHurt=now;if(typeof kdYaraSes==='function')kdYaraSes(d,P.hp<=0);kdImpactKick(kind);pop(P.x,P.y+2.6,P.z,'-'+fmt(d),'me');
 if(P.hp<=0){P.hp=0;die()}else hitReact(source?.kind==='boss'?'boss':kind==='elite'?'elite':'mob');return d}
function die(){dead=true;deadT=4;kdStreak=null;$('#dead').hidden=false;setTarget(null);if(me){me.an.once('death',1,.15);me.an.lock=99}for(const e of ents)if(e.state==='chase')e.state='return'}

/* ---------- SALDIRI VE YETENEKLER ---------- */
function faceTo(e){face=Math.atan2(e.x-P.x,e.z-P.z)}
function basicAttack(){if(atkCd>0||dead||dash)return;let t=target&&!target.dead?target:null;if(!t||d2(t)>reach(t)+.5){const n=nearest(5.5);if(n&&d2(n)<=reach(n)+.5){t=n;setTarget(n)}}
 if(!t)return;if(d2(t)>reach(t)+.5)return;faceTo(t);const sp=1+S.aspd/100;atkCd=CFG.player.atkSpeed/sp*1.35;
 if(now-comboT>1.4)combo=0;const seq=[['atk1',.22],['atk2',.26],['atk3',.3]];const s=seq[combo%3];combo++;comboT=now;if(me)me.an.once(s[0],1.45*sp);
 later(s[1]/sp,()=>{if(!t.dead&&d2(t)<=reach(t)+1.2)hurtEnt(t,combo%3===0?1.25:1)})}
function inR(x,z,r){return ents.filter(e=>!e.dead&&Math.hypot(e.x-x,e.z-z)<r+sizeOf(e)*.6)}
function skill(i){if(dead||i>3)return;const s=skStat(i);if(cds[i]>0)return;if(P.mp<s.mp){log('Yeterli MP yok','#9fd0ff');return}
 P.mp-=s.mp;cds[i]=s.cd;pop(P.x,P.y+3,P.z,s.name,'sk');
 if(i===0){if(me)me.an.once('atk3',1.6);later(.35,()=>{ringFx(P.x,P.y+.4,P.z,s.radius,0xffe9a8,.45);ringFx(P.x,P.y+1.2,P.z,s.radius*.8,0xffffff,.35);inR(P.x,P.z,s.radius).forEach(e=>hurtEnt(e,s.mult))})}
 if(i===1){const fx_=Math.sin(face),fz=Math.cos(face);dash={dx:fx_,dz:fz,left:s.dist,hit:new Set(),s};if(me)me.an.once('run',2.2,.05)}
 if(i===2){shield=s.dur;if(me)me.an.once('block',1);log(`${s.name}: ${s.dur} sn boyunca %${s.reduce} hasar azaltma`,'#9fd0ff')}
 if(i===3){const x=P.x,z=P.z;if(me)me.an.once('power',1.2);ringFx(x,P.y+.4,z,s.radius,0x9fd0ff,.6);later(.9,()=>{for(let k=0;k<8;k++){const a=R(0,6.28),r=R(0,s.radius);pillarFx(x+Math.cos(a)*r,z+Math.sin(a)*r,0xbfe0ff)}ringFx(x,H(x,z)+.4,z,s.radius,0xffffff,.5);inR(x,z,s.radius).forEach(e=>hurtEnt(e,s.mult))})}}
function potion(){if(dead||kdNoPot())return false;if(P.hp>=S.hp){log('Canın zaten dolu, iksir kullanmaya gerek yok.','#b9a98a');return false}if(potCd>0||pcd2>0)return false;if(P.pot<=0){log('Can iksiri kalmadı','#ff8a70');return false}P.pot--;potCd=1;const h=Math.min(Math.round(S.hp*.35),Math.ceil(S.hp-P.hp));P.hp=Math.min(S.hp,P.hp+h);pop(P.x,P.y+2.6,P.z,'+'+fmt(h),'hl');tone(660,.15,'sine',.04);refreshWins();save();return true}
const mountSoon=()=>log('Binekler yeni grafik sistemine taşınıyor; bir sonraki güncellemede geliyor.','#f3d36a');

/* ---------- GİRDİ ---------- */
// game_arayuz.js: ses grubunun payı ve mini harita yakınlığı
let kdSesPay=()=>1,KDMZ=(()=>{try{const v=+localStorage.getItem('kut_mmz');return v>=.4&&v<=2.5?v:1}catch(_){return 1}})();
const typing=e=>e.target&&e.target.matches&&e.target.matches('input,textarea,select');
// Menü açıkken yalnızca menü denetimleri tuş alır. Dünya saati çalışır.
addEventListener('keydown',e=>{
 if(!started||ESC.hidden||e.code==='Escape')return;
 e.stopImmediatePropagation();
 if(!ESC.contains(e.target)||!['Tab','Space','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.code))e.preventDefault();
},true);
addEventListener('keydown',e=>{if(typing(e))return;const k=e.code;
 if(k==='F9'){e.preventDefault();toggleWin('wAdm');return}
 if(k==='Escape'){closeAll();return}
 if(!started||PAUSED||PAUSED_LD||dead)return;keys[k]=true;
 if(k==='Space'||k==='Tab'||MOVE_KEYS.has(k))e.preventDefault();
 if(e.repeat)return;
 if(k==='Space'&&!kdBlkTus())kdQueueFanAttack();
 ({Digit1:()=>kdQuickUse(0),Digit2:()=>kdQuickUse(1),Digit3:()=>kdQuickUse(2),Digit4:()=>kdQuickUse(3),Digit5:()=>kdQuickUse(4),Digit6:()=>kdQuickUse(5),Digit7:()=>kdQuickUse(6),Digit8:()=>kdQuickUse(7),Digit9:()=>kdQuickUse(8),KeyQ:()=>kdQuickUse(9),KeyE:talkNear,KeyT:()=>sakuraMenu(),KeyJ:()=>kdCharToggle('quest'),KeyG:()=>openSys('guide'),KeyZ:pickNear,KeyL:()=>toggleWin('wSk'),KeyP:()=>toggleWin('wPet'),
   Tab:tabTarget,KeyO:()=>openSys('opts'),KeyI:()=>toggleWin('wInv'),KeyC:()=>toggleWin('wChar'),KeyU:()=>toggleWin('wUp')}[k]||(()=>{}))()});
addEventListener('keyup',e=>{keys[e.code]=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=false;kdFanQueuedUntil=-Infinity});
// Text input must not steer the avatar; clicking ordinary panel buttons does not reset keys.
addEventListener('focusin',e=>{if(typing(e)){for(const k in keys)keys[k]=false;kdFanQueuedUntil=-Infinity}});
/* fare girdisi game_ctl.js içinde (Girdi Yöneticisi) */

/* ---------- GÜNCELLEME ---------- */
function stepTo(e,tx,tz,spd,dt){const dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz);if(d<.05)return true;const s=Math.min(d,spd*dt);const nx=e.x+dx/d*s,nz=e.z+dz/d*s;
 if(!isWater(nx,nz)||deckY(nx,nz)>-1e8){e.x=nx;e.z=nz}e.face=Math.atan2(dx,dz);e.moving=true;return d<=s}
// Aynı hareket üst üste gelmez.
function kdPickAttack(e){const A=e.an.c.acts,all=['atk1','atk2','atk4','atk5'].filter(n=>A[n]),l=all.filter(n=>n!==e.kdLastAtk);return e.kdLastAtk=(l.length?l:all)[Math.floor(Math.random()*(l.length||all.length))]||'atk1'}
// Vuruşlar ara vermeden gelir: iki saldırı arası en az-en çok saniye. dmg, sıklaşan vuruşun toplam hasarını eski düzeyde tutar.
const KD_MOB_TEMPO={get min(){return kdDn().mobVurus.enAz},get max(){return Math.max(this.min,kdDn().mobVurus.enCok)},get dmg(){return KD_MOB_GUC*kdDn().mobVurus.guc/100}},KD_MOB_GUC=.66;
// Patronlar kendi gücünde kalır; sıradan yaratığın vuruşu oyuncunun canına ve zırhına göre ayarlıdır (denge_veri.js · KD_VURUS_REF).
const kdMobKat=(e,c)=>e.chief||!(c.lvl>0)?KD_MOB_TEMPO.dmg:kdVurusHamOf(kdDn(),c.lvl)/(16+7*c.lvl+.2*c.lvl*c.lvl)*kdDn().mobVurus.guc/100;
// Commit once to the target line. Only the local AI owns this stride.
// Progress uses the combat clock, including the final partial frame at kdHit.
function kdRushStart(e,c,hit,duration,heavy,weapon=null,lastHit=hit){
 const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz),size=sizeOf(e);
 const small=/fox|rabbit/.test(c.model),brute=weapon?.agir||/bear|bison|forest_ox/.test(c.model);
 const stop=weapon?(brute?1.72:weapon.atilir?1.14:1.34):
  /^(zn|ku)_/.test(e.type||'')?Math.min(2.1,.4+size):c.quad?Math.max(.66,Math.min(2.25,.39+size*(small?1.15:1.36))):1.28;
 const face=d>.001?Math.atan2(dx,dz):e.face||0;
 const a=e.kdRush={face,x:Math.sin(face),z:Math.cos(face),start:now,hit:Math.max(.01,hit),
  lastHit,end:Math.max(lastHit+.04,duration*.86),action:e.an.cur,stop,heavy,brute,weapon,small,
  distance:Math.max(0,Math.min(d-stop,small?1.94:2.05)),done:0,back:0,
  height:weapon?1.1:Math.min(1.25,Math.max(.36,size*1.42))};
 e.face=face;e.moving=false;
 return a
}
function kdRushLive(e,a){
 return a===e.kdRush&&!e.dead&&e.state==='chase'&&e.an.cur===a.action&&!(e.stun>0||e.kt>0)&&canBeHit()&&!inSafe()
}
function kdRushStep(e,a,travel){
 if(!travel||e.root>0)return 0;
 const n=Math.ceil(Math.abs(travel)/.11),ds=travel/n;
 const near=e.starter?kdStarterNeighbors(e):null;
 let moved=0;
 for(let i=0;i<n;i++){
  const dx=P.x-e.x,dz=P.z-e.z,f=dx*a.x+dz*a.z;
  const step=ds>0?Math.min(ds,f-a.stop):ds;
  if(ds>0&&step<=.00001)break;
  const x=e.x+step*a.x,z=e.z+step*a.z;
  if(!moveOk(e.x,e.z,x,z))break;
  let blocked=false;
  if(near)for(const o of near){
   const gap=Math.min(1.38,.50*(sizeOf(e)+sizeOf(o))+.19);
   if(Math.hypot(o.x-x,o.z-z)<gap&&(o.x-e.x)*step*a.x+(o.z-e.z)*step*a.z>0){blocked=true;break}
  }
  if(blocked)break;
  e.x=x;e.z=z;moved+=step
 }
 return moved
}
function kdRushTick(e,a,t=now-a.start){
 if(!kdRushLive(e,a)){if(e.kdRush===a)e.kdRush=null;return false}
 e.face=a.face;e.moving=false;
 const prep=a.brute?.44:a.small?.30:.37;
 const u=Math.max(0,Math.min(1,(t/a.hit-prep)/(1-prep)));
 const target=a.distance*u*u*(3-2*u);
 if(target>a.done&&!a.stopped){
  const delta=target-a.done,step=kdRushStep(e,a,delta);
  a.done+=step;if(step<delta-.0001)a.stopped=true;
  if(!a.dust&&step>0){
   a.dust=true;
   if(VQ()>=.6&&camera.position.distanceTo(e.obj.position)<22){
    kdSaberDebris(e.x,H(e.x,e.z)+.04,e.z,a.face+Math.PI,a.small?.42:a.brute?.93:.63,false,false)
   }
  }
 }
 if(t>a.lastHit){
  // Set the lead foot back only partially. Stay in pursuit, never snap home.
  const p=Math.max(0,Math.min(1,((t-a.lastHit)/(a.end-a.lastHit)-.2)/.8));
  const back=Math.min(a.done,a.brute?.36:.48)*p*p*(3-2*p);
  if(back>a.back){kdRushStep(e,a,a.back-back);a.back=back}
 }
 if(t>=a.end)e.kdRush=null;
 return true
}
function kdRushContact(e,a){
 if(!kdRushLive(e,a))return false;
 if(!a.contact){kdRushTick(e,a,a.hit);a.contact=true}
 const dx=P.x-e.x,dz=P.z-e.z,f=dx*a.x+dz*a.z;
 return f>=0&&Math.abs(dx*a.z-dz*a.x)<(a.small?.57:a.brute?.98:.78)
  &&Math.hypot(dx,dz)<=a.stop+(a.weapon?.48:.34)&&moveOk(e.x,e.z,P.x,P.z)
}
function kdRushImpact(e,a){
 const x=P.x-a.x*.23,z=P.z-a.z*.23,y=P.y+a.height;
 kdSaberDebris(x,y,z,a.face,a.small?.48:a.brute?.96:.70,true,a.heavy&&VQ()>=.6);
 flash(x,y,z,a.weapon?0xffdfa0:0xffb477,a.heavy?.62:.39,.09)
}
function mobAttack(e,c,m){e.atkT=1.6;const ua=e.an;const clip=m>1?'atk3':kdPickAttack(e);const mark=ua.c.acts[clip]?.getClip()?.userData?.kdHit,rate=mark?1.4:1.25,d=ua.once(clip,rate);
 if(m>1){pop(e.x,H(e.x,e.z)+sizeOf(e)*2.6+1.2,e.z,c.skill,'sk');ringFx(P.x,P.y+.3,P.z,2.5,0xff5040,.35)}
 const impact=mark?mark/rate:e.starter&&cfgOf(e).quad?({atk1:.39,atk2:.4,atk3:.52}[clip]/1.25):Math.min(.55,d*.45);
 const a=kdRushStart(e,c,impact,d,m>1);
 later(impact,()=>{
  if(!kdRushContact(e,a))return;
  const damage=hurtMe(c.atk*m*(m===1?kdFuryRisk():1)*(e.starter?kdMobKat(e,c):1)*(e.kdGuc||1)*(e.chief?1.4:kdElitMi(e)?kdDn().elit.atk/100:e.elite?1.4:1)*R(.9,1.1),false,e,m>1);
  if(damage>0)kdRushImpact(e,a)
 })
}
function updMob(e,dt){const c=cfgOf(e);const d=d2(e);const hd=Math.hypot(e.x-e.hx,e.z-e.hz);e.moving=false;
 if(e.state==='idle'){if(!e.guard){if(e.wait>0)e.wait-=dt;else{if(!e.wp){const a=R(0,6.28),r=R(2,12);e.wp=[e.hx+Math.cos(a)*r,e.hz+Math.sin(a)*r]}if(stepTo(e,e.wp[0],e.wp[1],c.spd*.3,dt)){e.wp=null;e.wait=R(3,8)}}}
  if(d<c.aggro*(typeof kdNinGizK==='function'?kdNinGizK():1)&&canBeHit()&&!inSafe()){e.state='chase';if(Math.random()<.5)e.an.once('roar',1.4)}}
 else if(e.state==='chase'){if(!canBeHit()||inSafe()||(!e.guard&&hd>45)){e.state='return';return}
  if(e.an.lock>0||e.kt>0)return;
  if(d>reach(e)-.3+.6)stepTo(e,P.x,P.z,c.spd,dt);else{e.face=Math.atan2(P.x-e.x,P.z-e.z);e.atkT-=dt;e.sT-=dt;
   if(e.atkT<=0){let m=1;if(e.sT<=0){m=c.sMult;e.sT=c.sCd}mobAttack(e,c,m)}}}
 else if(e.state==='return'){if(e.guard){e.state='idle';return}if(stepTo(e,e.hx,e.hz,c.spd*1.4,dt)){e.state='idle';e.hp=e.maxhp}else e.hp=Math.min(e.maxhp,e.hp+e.maxhp*.2*dt)}}
function updBoss(e,dt){const c=cfgOf(e);const d=d2(e);const hd=Math.hypot(e.x-e.hx,e.z-e.hz);e.moving=false;const em=e.enr?.6:1,sp=c.spd*(e.enr?1.4:1);
 if(!e.enr&&e.hp/e.maxhp*100<c.enrage){e.enr=true;banner(`${c.name} öfkelendi!`,true);resetEm(e);e.an.once('roar',1.2)}
 if(!e.sum1&&e.hp/e.maxhp<.7||!e.sum2&&e.hp/e.maxhp<.4){if(e.hp/e.maxhp<.4)e.sum2=true;e.sum1=true;e.an.once('roar',1.3);for(let i=0;i<c.sumCount;i++){const a=R(0,6.28);const m=spawnMob(c.summon,true,e.x+Math.cos(a)*7,e.z+Math.sin(a)*7);m.state='chase'}log(`${c.name} yardımcılarını çağırdı!`,'#ff8a70');ringFx(e.x,H(e.x,e.z)+.4,e.z,14,0xff5040,.8)}
 if(e.state==='idle'){if(hd>1)stepTo(e,e.hx,e.hz,sp*.5,dt);if(d<24&&canBeHit()){e.state='chase';e.an.once('roar',1.1)}return}
 if(e.state==='return'){if(stepTo(e,e.hx,e.hz,sp*1.5,dt)){e.state='idle';e.hp=e.maxhp;e.sum1=e.sum2=e.enr=false;resetEm(e)}return}
 if(!canBeHit()||hd>75||inSafe()){e.state='return';e.charge=null;return}
 if(e.charge){e.charge.t-=dt;const done=stepTo(e,e.charge.x,e.charge.z,sp*4.5,dt);if(done||e.charge.t<=0){if(d2(e)<4+c.size*.6)hurtMe(c.chargeDmg,true,e,true);ringFx(e.x,H(e.x,e.z)+.3,e.z,5,0xff7a40,.4);e.charge=null}return}
 if(e.an.lock>0)return;
 e.slT-=dt;e.chT-=dt;
 if(e.slT<=0){e.slT=c.slamCd*em;e.an.once('atk3',1.2);teleFx(P.x,P.z,c.slamR,1.4,c.slamDmg*(e.enr?1.3:1),e);pop(e.x,H(e.x,e.z)+c.size*2.6+1.5,e.z,'Yer Darbesi','sk');return}
 else if(e.chT<=0&&d>7){e.chT=c.chargeCd*em;e.charge={x:P.x,z:P.z,t:1};pop(e.x,H(e.x,e.z)+c.size*2.6+1.5,e.z,'Hücum!','sk');return}
 if(d>reach(e)-.3)stepTo(e,P.x,P.z,sp,dt);else{e.face=Math.atan2(P.x-e.x,P.z-e.z);e.atkT-=dt;if(e.atkT<=0){e.atkT=1.8*em;const dd=e.an.once(Math.random()<.5?'atk1':'atk2',1.15);later(Math.min(.6,dd*.45),()=>{if(!e.dead&&canBeHit()&&!inSafe()&&d2(e)<reach(e)+1.5&&moveOk(e.x,e.z,P.x,P.z))hurtMe(c.atk*(e.enr?1.3:1)*R(.9,1.1),false,e,e.enr)})}}}
// The perimeter follows the terrain at the actual damage radius.
function kdKorVisual(e,c,dt,dist){
 const u=e.obj.userData;
 if(dist>65){if(u.korMist){u.korMist.visible=false;u.korWarning.visible=false}return}
 const damage=clamp(1-e.hp/e.maxhp,0,1),rank=clamp(Math.round(c.lvl/5),1,5);
 if(!u.korMist){
  // Soft camera-facing smoke and a low halo, batched in one draw per nearby stone.
  const geo=new THREE.PlaneGeometry(1,1),count=rank+8;
  geo.setAttribute('phase',new THREE.InstancedBufferAttribute(Float32Array.from({length:count},(_,i)=>i),1));
  const gems=new THREE.InstancedMesh(geo,new THREE.ShaderMaterial({
   transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,
   uniforms:{tint:{value:new THREE.Color(c.color)},clock:{value:0},strength:{value:1}},
   vertexShader:`attribute float phase; varying vec2 v; varying float seed;
   void main(){v=uv*2.-1.;seed=phase;vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
    p.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);gl_Position=projectionMatrix*p;}`,
   fragmentShader:`varying vec2 v; varying float seed;uniform float clock,strength;uniform vec3 tint;
   void main(){
    vec2 q=v;float t=clock+seed*5.67;
    q.x+=.13*sin(q.y*5.+t)+.07*sin(q.y*9.-t);q.y+=.08*sin(6.*q.x+t);
    float r=dot(q,q),fade=1.-smoothstep(.42,1.,dot(v,v));
    float fog=(.13+.055*sin(7.*q.x+4.*q.y+t))*exp(-2.7*r)*fade;
    float halo=.56*exp(-3.8*dot(v,v))*fade;
    gl_FragColor=vec4(tint, strength*(seed<.5?halo:fog));}`
  }),count);
  gems.instanceMatrix.setUsage(THREE.DynamicDrawUsage);gems.frustumCulled=false;
  const ring=new THREE.RingGeometry(7.72,8,96);ring.rotateX(-Math.PI/2);
  const a=ring.attributes.position;
  for(let i=0;i<a.count;i++)a.setY(i,H(e.x+a.getX(i),e.z+a.getZ(i))-e.obj.position.y+.13);
  const warning=new THREE.Mesh(ring,new THREE.MeshBasicMaterial({color:0xff5938,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
  u.korWarning=warning;u.korMist=gems;u.korMarker=new THREE.Object3D();u.korClock=0;
  e.obj.add(gems,warning);
 }
 const gems=u.korMist,m=u.korMarker;
 gems.visible=true;u.korClock+=dt*(.6+.09*rank+damage*1.6);
 const time=u.korClock;
 const charge=dist<12&&canBeHit()?clamp(1-e.sT/1.25,0,1):0;
 u.korWarning.visible=charge>0;u.korWarning.material.opacity=.25+.68*charge;
 u.rune.scale.setScalar(1+.08*damage+.16*charge+.025*Math.sin(time*3));
 u.rune.material.opacity=.41+.17*damage+.35*charge;
 u.mat.emissiveIntensity=(e.flash>0?2.1:.79+.25*Math.sin(time*3))*(1+.75*damage)+charge*.55;
 gems.material.uniforms.clock.value=time;
 gems.material.uniforms.strength.value=(.86+.15*Math.sin(time*2.7)+damage*.29+charge*.4)*clamp((65-dist)/15,0,1);
 m.position.set(0,.31,0);m.scale.set(5.9,1.48,1);m.updateMatrix();gems.setMatrixAt(0,m.matrix);
 for(let i=1;i<gems.count;i++){
  const life=(time*.24+(i-1)/(gems.count-1))%1,theta=time*.48+i*2.4;
  const r=.68+.55*life+.22*Math.sin(i+time),size=(1.75+life)*Math.sin(Math.PI*life);
  m.position.set(r*Math.cos(theta),.13+life*(2.5+rank*.14),r*Math.sin(theta));
  m.scale.set(size,size*1.32,1);m.updateMatrix();gems.setMatrixAt(i,m.matrix);
 }
 gems.instanceMatrix.needsUpdate=true;
}
function updStone(e,dt){const c=cfgOf(e);const u=e.obj.userData;u.cr.rotation.y+=dt*.25;u.rune.rotation.z+=dt*.6;const k=.75+.35*Math.sin(now*2.2+e.x);const ck=u.crack||0;u.mat.emissiveIntensity=(e.flash>0?2:k)*(1+ck*1.6)+(ck>.5&&Math.random()<.08?1.5:0);u.cr.position.y=(u.shape==='float'?.2+Math.sin(now*1.3+e.x)*.25:-.04);u.rune.material.opacity=.35+.25*k;
 const dist=d2(e);if(e.korKey)kdKorVisual(e,c,dt,dist);
}// Taş kendisi vurmaz; yalnız koruyucuları saldırır.

let saveT=0,mmT=0,hudT=0,frameN=0;
let kdCamGround=null;
function kdCameraGround(y,dt,x,z){
 const prev=kdCamGround;
 if(!prev||Math.hypot(x-prev.x,z-prev.z)>4||Math.abs(y-prev.y)>1.6){kdCamGround={x,y,z};return y}
 prev.x=x;prev.z=z;prev.y+= (y-prev.y)*(1-Math.exp(-Math.max(0,Math.min(.1,dt))*(typeof P!=="undefined"&&P.cls==="spi"?6:13)));
 prev.y=Math.max(y-.20,Math.min(y+.20,prev.y));return prev.y;
}
const tv=new THREE.Vector3();
let kdStartEase=.42;
function update(dt){const hairPX=P.x,hairPZ=P.z;now+=dt;frameN++;
 if(dead){deadT-=dt;if(deadT<=0){dead=false;$('#dead').hidden=true;P.x=SPAWN.x;P.z=SPAWN.z;P.y=gY(P.x,P.z);P.hp=S.hp;P.mp=S.mp;if(me){me.an.reset();me.an.loop('idle')}log('Köyde dirildin','#9fd0ff')}}
 let ix=0,iz=0;if(keys.KeyW||keys.ArrowUp)iz+=1;if(keys.KeyS||keys.ArrowDown)iz-=1;if(keys.KeyA||keys.ArrowLeft)ix-=1;if(keys.KeyD||keys.ArrowRight)ix+=1;
 moving=false;
 if(!dead&&!(kdHold>0)&&!kdWarSequence?.spin){
  if(dash?.at){if(kdAtbAdim(dt))moving=true}// at becerileri: game_at_beceri.js
  else if(dash){const st=Math.min(dash.left,40*dt);for(let k=0;k<st;k+=.5){const nx=P.x+dash.dx*.5,nz=P.z+dash.dz*.5;if(!moveOk(P.x,P.z,nx,nz)||typeof kdDuelBlocks==="function"&&kdDuelBlocks(P.x,P.z,nx,nz)){dash.left=0;break}P.x=nx;P.z=nz;inR(P.x,P.z,dash.s.radius).forEach(e=>dash.hit.add(e))}
   dash.left-=st;face=Math.atan2(dash.dx,dash.dz);if(dash.left<=0){dash.hit.forEach(e=>hurtEnt(e,dash.s.mult));ringFx(P.x,gY(P.x,P.z)+.4,P.z,dash.s.radius,0xff9a50,.4);if(me&&!/^kd_wsk_dash/.test(kdFlowClip()))me.an.once('atk2',1.5);dashImpact(dash.s,dash.st||0);dash=null}}
  else{const fx_=-Math.sin(yaw),fz=-Math.cos(yaw),rx=-fz,rz=fx_;let dx=fx_*iz+rx*ix,dz=fz*iz+rz*ix;
   // SPACE yalnız saldırı animasyonundaki kontrollü adımı üretir; normal koşu başlatmaz.
   const L=Math.hypot(dx,dz);const walk=keys.ShiftLeft||keys.ShiftRight;const spd=CFG.player.walk*(P.cls==='nin'&&!mount?.96:1)*(1+S.mspd/100)*kdSlowK*(walk?(mount?.38:.26):1);
   const atking=me&&me.an.lock>0&&me.an.cur&&/atk|kick|power|kd_magic_|kd_wsk_/.test(me.an.cur.getClip().name)&&!(L>0&&kdFlowFree()&&!kdFanAttackRequested())||kdVurusSeri();
   // Vuruş sürerken basılı yön tuşu araya tek karelik koşu sokmaz; yön sıradaki vuruşa aktarılır.
   kdGirdiYon=L>0?Math.atan2(dx,dz):null;if(L>0&&!atking&&me&&me.an.lock>0&&kdFlowFree())me.an.lock=0;
   if(L>0&&!atking){dx/=L;dz/=L;const go=spd*kdStartEase*dt,nx=P.x+dx*go,nz=P.z+dz*go;if(moveOk(P.x,P.z,nx,P.z))P.x=nx;if(moveOk(P.x,P.z,P.x,nz))P.z=nz;face=Math.atan2(dx,dz);moving=true}else if(L===0&&runCmd(dt))moving=true;
   if(CMD?.skillRange==null){if(kdFanAttackRequested()&&!(CMD?.k==='attack'&&moving))basicAttack()}kdVurusYonle(dt);tickAttackAdvance()}
  P.y=gY(P.x,P.z)}
 // İlk adım yumuşak başlar; karakter bir anda tam hıza sıçramaz.
 kdStartEase=moving?Math.min(1,kdStartEase+dt*4.6):Math.max(.42,kdStartEase-dt*7);
 atkCd-=dt;potCd-=dt;shield-=dt;for(let i=0;i<SKN;i++)cds[i]=Math.max(0,cds[i]-dt);
 for(let i=hitQ.length-1;i>=0;i--){const h=hitQ[i];h.t-=dt;if(h.t<=0){hitQ.splice(i,1);h.fn()}}
 if(!dead){P.mp=Math.min(S.mp,P.mp+S.mp*.02*dt);if(now-lastHurt>5)P.hp=Math.min(S.hp,P.hp+S.hp*.03*dt)}
 if(typeof kdKorPush==='function')kdKorPush();
 // oyuncu modeli
 if(me){const oldY=me.obj.position.y,oldDist=Math.hypot(me.obj.position.x-P.x,me.obj.position.z-P.z),visY=!mount&&moving&&oldDist<1&&Math.abs(oldY-P.y)<.45?Math.max(P.y-.055,Math.min(P.y+.055,oldY+(P.y-oldY)*(1-Math.exp(-dt*22)))):P.y;me.obj.position.set(P.x,visY+kdDownLift(me.an),P.z);if(!mount&&typeof kdInisKay==='function')kdInisKay(dt);if(me.kdRideYaw!==undefined)me.obj.rotation.set(0,me.kdRideYaw,0,'YXZ');let df=face-me.obj.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));me.obj.rotation.y+=df*(1-Math.exp(-dt*(moving?18:13)));
  // Koşarken dönüşün içine hafifçe yatar.
  if(!mount){const lean=moving?-Math.max(-.085,Math.min(.085,df*.20)):0;me.obj.rotation.z+=(lean-me.obj.rotation.z)*Math.min(1,dt*9)}
  if(!dead){const walk=keys.ShiftLeft||keys.ShiftRight,travel=Math.hypot(P.x-hairPX,P.z-hairPZ),pace=travel/Math.max(.001,dt),mode=walk&&pace<CFG.player.walk*(P.cls==='nin'&&!mount?.96:1)*(1+S.mspd/100)*.5?'walk':'run',prefix='kd_'+P.cls+'_unarmed_',unarmed=(!P.eq.silah||P.eq.silah.rod)&&!!me.an.c.acts[prefix+'idle'],name=unarmed?prefix+mode:mode;if(mount&&me.an.c.acts.ride)me.an.loop('ride');else if(moving&&travel>.00001)me.an.loop(name,kdGaitRate(me,name,pace,mode==='walk'?1:Math.min(1.5,CFG.player.walk*(P.cls==='nin'&&!mount?.96:1)*(1+S.mspd/100)/9*1.05)),dt);else me.an.loop(unarmed?prefix+'idle':kdCombatIdle(me))}
  if(!me.secondaryMotion)me.secondaryMotion=new KDSecondaryMotion(me.obj);
  kdOltaRestore(me);kdWarriorFeetRestore(me);kdWeaponRigRestore(me);kdRigEditRestore(me);kdDualDaggerRestore(me);kdBowRestore(me);kdMageRestore(me);kdFanRestore(me);kdMountedRestore(me);kdRestUndo(me);me.secondaryMotion.restore();me.an.update(dt);kdRestTick(me,P.cls,dt,!dead&&!mount&&!moving&&!dash&&!P.eq.silah?.rod);me.kdMounted=!!mount;tickMount(dt,Math.hypot(P.x-hairPX,P.z-hairPZ));kdMountedLowerPose(me,!!mount,dt,mount?.phase);if(mount)kdMountApplyRider(me,mount,dt);if(!dead)kdWarriorPlantFeet(me,dt,Math.hypot(P.x-hairPX,P.z-hairPZ),gY);else me.kdFootState=null;me.secondaryMotion.apply(dt,dead?0:P.x-hairPX,dead?0:P.z-hairPZ,!!mount);kdBowPose(me,dt);kdMageStaffPose(me,dt);kdFanPose(me);kdDualDaggerPose(me);if(!dead)kdRigEditApply(me);if(!dead)kdWeaponRigAfterPose(me,dt,!!mount);kdOltaPose(me,dt);kdFanTipTick(me,dt);kdFanTrailUpdate(dt,me)}
 shieldFx.visible=shield>0;if(shield>0){shieldFx.position.set(P.x,P.y+1.2,P.z);shieldFx.material.opacity=.1+.06*Math.sin(now*6)}
 // varlıklar
 for(const e of ents.slice()){
  if(e.dead){e.kdRush=null;if(e.dyingT>0){e.dyingT-=dt;if(e.an)e.an.update(dt);if(e.dyingT<=0){e.obj.visible=false;if(e.removeAfter){removeEnt(e);continue}}}
   e.rT-=dt;if(e.rT<=0){const c=cfgOf(e);e.dead=false;e.obj.visible=true;e.hp=e.maxhp=Math.round(c.hp*(e.elite?2.5:1));kdElitYenile(e);e.flash=0;if(e.an){e.an.reset();e.an.loop('idle')}
    if(e.kind==='mob'){[e.x,e.z]=e.huntSlot?e.huntSlot.pos:zonePoint(c);e.hx=e.x;e.hz=e.z;e.state='idle';e.wp=null;e.fleeAfter=0;e.wait=R(1,3);e.blocked=0;e.kt=0;e.kdRecoilDuration=0;e.atkT=0}else if(e.kind==='stone'){[e.x,e.z]=e.korKey?(typeof kdTasKoy==='function'?kdTasKoy(e,c):[c.zx,c.zz]):zonePoint(c);e.waveDone=0;e.sT=c.sCd;e.obj.userData.crack=0}else{e.x=e.hx=c.x;e.z=e.hz=c.z;e.state='idle';e.sum1=e.sum2=e.enr=false;resetEm(e)}}continue}
  const d=d2(e);const far=d>230;e.obj.visible=!far;if(far&&e.state!=='chase')continue;
  const prevX=e.x,prevZ=e.z;
  if(e.kind==='mob'){if(e.chief)kdBossSlam(e);if(!kdFollowHunt(e,dt))updMob(e,dt);else e.kdRush=null;if(e.kdRush)kdRushTick(e,e.kdRush)}else if(e.kind==='boss')updBoss(e,dt);else updStone(e,dt);
  if(e.dead)continue;
  e.obj.position.set(e.x,H(e.x,e.z)+kdDownLift(e.an),e.z);
  if(e.kind!=='stone'){let r=e.face-e.obj.rotation.y;r=Math.atan2(Math.sin(r),Math.cos(r));e.obj.rotation.y+=r*Math.min(1,dt*8);kdEgim(e,dt,d);
   const c=cfgOf(e),walking=e.state==='idle';
   if(d<40&&e.moving){const pace=Math.min(c.spd*1.5,Math.hypot(e.x-prevX,e.z-prevZ)/Math.max(.001,dt));e.kdMoveSpeed=(e.kdMoveSpeed??pace)+(pace-(e.kdMoveSpeed??pace))*Math.min(1,dt*9)}else e.kdMoveSpeed=undefined;
   e.an.loop(e.moving?(walking?'walk':'run'):'idle',e.moving?(c.model==='kd_saber'?kdSaberGaitRate(c,walking,e.kdMoveSpeed):kdBeastGaitRate(e,c,walking)||(walking?1:Math.min(1.4,c.spd/6))):1,dt);
   // animasyon seviyesi: yakında her kare, uzakta seyrek
   const step=d<70?1:d<140?2:4;e.ac+=dt;if(frameN%step===0){e.an.update(e.ac);e.ac=0}}
  if(e.flash>0){e.flash-=dt;if(e.kind!=='stone')setEm(e,.45,.12,.06)}else if(e.flashOn!==false&&e.kind!=='stone'){resetEm(e)}}
 for(let i=tele.length-1;i>=0;i--){const t=tele[i];t.t-=dt;t.b.material.opacity=.15+.35*(1-t.t/t.T);if(t.t<=0){scene.remove(t.g);tele.splice(i,1);ringFx(t.x,H(t.x,t.z)+.4,t.z,t.r,0xff6030,.5);sparkFx(t.x,H(t.x,t.z)+.5,t.z,0xffa060,12);
  if(Math.hypot(P.x-t.x,P.z-t.z)<t.r&&canBeHit()&&!inSafe()&&!t.source?.dead)hurtMe(t.dmg,true,t.source,true)}}
 for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.t+=dt;if(f.yeni){f.yeni=false;f.mesh.visible=true}f.upd(f,clamp(f.t/f.life,0,1));if(f.t>=f.life){scene.remove(f.mesh);releaseMats(f.mesh);fx.splice(i,1)}}
 // kamera (yere ve nesnelere gömülmez)
 dist+=(distT-dist)*(1-Math.exp(-dt*9));const kay=typeof kdInisKam==='function'?kdInisKam(dt):[0,0,0],tx=P.x+kay[0],ty=kdCameraGround(P.y,dt,P.x,P.z)+1.7+kay[1],tz=P.z+kay[2];
 let cx=tx+dist*Math.cos(pitch)*Math.sin(yaw),cz=tz+dist*Math.cos(pitch)*Math.cos(yaw),cy=ty+dist*Math.sin(pitch);cy=Math.max(cy,gY(cx,cz)+1.2);
 camera.position.set(cx,cy,cz);camera.lookAt(tx,ty,tz);
 // yazılar
 const w=innerWidth,h=innerHeight;
 for(let i=dmgs.length-1;i>=0;i--){const d=dmgs[i];d.t+=dt;if(d.t>1.1){kdDamageRecycle(d);dmgs.splice(i,1);continue}const m=kdDamageMotion(d.t,d.critical);tv.copy(d.p);tv.y+=m.rise;tv.project(camera);
  if(tv.z>1||tv.z< -1||Math.abs(tv.x)>1.15||Math.abs(tv.y)>1.15){d.el.style.display='none';continue}d.el.style.display='';d.el.style.transform='translate3d('+((tv.x*.5+.5)*w).toFixed(1)+'px,'+((-tv.y*.5+.5)*h).toFixed(1)+'px,0) translate(-50%,-50%) scale('+m.scale.toFixed(3)+')';d.el.style.opacity=m.alpha}
 hudT-=dt;if(hudT<=0){hudT=.1;updHud()}mmT-=dt;if(mmT<=0){mmT=.15;drawMini()}
 tickDrops(dt);tickAutoLoot(dt);tickMarks(dt);tickHover(dt);tickNames();tickTrail(dt);tickVLight(dt);tickDashFx(dt);npcWatch();tickSteps(dt,moving);tickSafe(dt);tickFx(dt);tickNpcs(dt);if(frameN%10===0)renderFxBar();if(frameN%30===0)updWeapon();
 saveT-=dt;if(saveT<=0){saveT=8;save()}}


/* =================== NADİRLİK, DÜŞÜRME, YERDEKİ EŞYA =================== */

// beceri kitapları, sandıklar, malzemeler: tek bir merkezi tanım
const MATDEF={
 pazar:{n:'Pazar Paketi',c:'#ffd47e',d:'Yelkor meydanında bir tezgâh açar. İlk ilanda tüketilir.',act:'Tezgâh kur'},
 change:{n:'Efsun Değiştirme',c:'#9fd0ff',d:'Eşyanın efsunlarını yeniden belirler.'},
 add:{n:'Efsun Ekleme',c:'#9fd0ff',d:'Boş yuvaya yeni efsun ekler.'},
 protect:{n:'Koruma Tılsımı',c:'#f3d36a',d:'Geliştirmede eşyanın yanmasını önler.'},
 upstone:{n:'Demirci Taşı',c:'#d8c48a',d:'+9 geliştirmesinde ve üretimde kullanılır. Kor Taşı ve patron sandıklarından çıkar.'},
 claw:{n:'Ucube Pençesi',c:'#c9b8a0',d:'Çorak Ucubelerinden. Geliştirme malzemesi.'},
 hide:{n:'Dev Derisi',c:'#c9b8a0',d:'Yağmacı Devlerden. Geliştirme malzemesi.'},
 bone:{n:'Kemik Tozu',c:'#e8e2d2',d:'Kemik Kemirenlerden. Geliştirme malzemesi.'},
 shade:{n:'Gölge Özü',c:'#b49ad8',d:'Gölge İblislerinden. Geliştirme malzemesi.'},
 frost:{n:'Buz Kristali',c:'#9fd8ff',d:'Kar Devlerinden. Geliştirme malzemesi.'},
 book0:{n:'Kitap: Kılıç Fırtınası',c:'#f3c240',d:'Savaşçı. Kılıç Fırtınası yeteneğini 1 kademe geliştirir.',book:0},
 book1:{n:'Kitap: Hücum',c:'#f3c240',d:'Savaşçı. Hücum yeteneğini 1 kademe geliştirir.',book:1},
 book2:{n:'Kitap: Kut Kalkanı',c:'#f3c240',d:'Savaşçı. Kut Kalkanı yeteneğini 1 kademe geliştirir.',book:2},
 book3:{n:'Kitap: Gök Yarığı',c:'#f3c240',d:'Savaşçı. Gök Yarığı yeteneğini 1 kademe geliştirir.',book:3},
 chest_alkarisi:{n:'Alkarısı Sandığı',c:'#ff9a5a',d:'Alkarısı\'ndan düşer. Açınca nadir ödüller verir.',chest:'alkarisi'},
 chest_tepegoz:{n:'Tepegöz Sandığı',c:'#ff9a5a',d:'Tepegöz\'den düşer. Açınca nadir ödüller verir.',chest:'tepegoz'}
};
const ZMAT={bozkurt:'claw',domuz:'hide',kemik:'bone',orumcek:'shade',golem:'frost'};
const LOOT_DEF={
 levelDiff:{freeGap:5,stepPct:15,minMult:10,aboveBonusPct:0,aboveMaxPct:0},
 pickRange:4,despawn:150,maxGround:160,pity:{on:false,stepPct:0,maxPct:0}
};
DEF.loot=LOOT_DEF;CFG.loot=merge(LOOT_DEF,CFG.loot);P.sk=P.sk||[1,1,1,1];P.sp=P.sp||0;P.pity=P.pity||{};P.mats=Object.assign({change:0,add:0,protect:0},P.mats);
const loot=()=>CFG.loot;
const ZT=['claw','hide','bone','shade','frost'];const upNeed=(it,p)=>kdDengeTarif(kdDn(),it.type,it.tier,p);
function upHas(it,p){return Object.entries(upNeed(it,p)).every(([k,v])=>(P.mats[k]||0)>=v)}
function upTake(it,p){for(const [k,v] of Object.entries(upNeed(it,p)))P.mats[k]-=v}
function upRows(it,p){return Object.entries(upNeed(it,p)).map(([k,v])=>`<div class="urow"><span title="${esc(MATDEF[k].d)}">${esc(MATDEF[k].n)}</span><b style="color:${(P.mats[k]||0)>=v?'#9fe08a':'#ff8a70'}">${P.mats[k]||0} / ${v}</b></div>`).join('')}
// Tecrübe katı: kaynağın oyuncuya göre seviyesi (CFG.denge.exp.fark).
const kdExpKat=l=>kdDengeFark(kdDn(),l-P.lvl)/100;
function lvlMult(srcLvl){const L=loot().levelDiff,d=P.lvl-srcLvl;if(d>L.freeGap)return Math.max(L.minMult/100,1-(d-L.freeGap)*L.stepPct/100);if(d<0)return 1+Math.min(L.aboveMaxPct,-d*L.aboveBonusPct)/100;return 1}
function wpick(w){let s=0;for(const v of w)s+=v;let r=Math.random()*s;for(let i=0;i<w.length;i++){r-=w[i];if(r<0)return i}return 0}
function makeItem(type,lvl,rar,plus){const it=newItem(type,lvl,0);it.r=rar;it.plus=plus;const [a,b]=RAR[rar].b;const n=RI(a,b);for(let i=0;i<n;i++){const x=rollBonus(type,it.b.map(q=>q.k),it.tier);if(x)it.b.push(x)}if(type==='silah'&&(P.cls==='nin'&&Math.random()<.5||P.cls==='war'&&P.spec==='war_zihin'&&Math.random()<.7))it.yay=1;return it}
/* Ganimet: CFG.denge.ganimet, elit, malz ve sandik tabloları. Satırlar kdGanimetSatir'dan gelir; bilgi paneli de aynı satırları gösterir. */
const kdMalzOf=tip=>kdDn().malz[tip]||kdMalzVars(tip);
const kdElitMi=e=>!!e?.kdElit;
function kdSandikKimlik(e){ // kaynağın gerçek haritası ve kimliği; taşın adına bakılmaz
 const k=e.korKey||'';let m;
 if(m=/^kor(\d+)[abc]?$/.exec(k))return ({8:'ks_yosun',1:'ks_kehribar',9:'ks_tunc',2:'ks_gece',10:'ks_golge',4:'ks_orman',11:'ks_kan',3:'ks_hudut',5:'ks_ayazkor'})[m[1]]||'kg_cayir';
 if(/^skm/.test(k))return 'kg_'+(CFG.stones[k]?.sandik||'cayir');if(m=/^aym(\d+)_/.exec(k))return 'ka_'+m[1];
 if(e.type==='zn_kralice')return 'kp_kralice';if(/^ku_/.test(e.type||''))return typeof kuSandikOf==='function'?kuSandikOf(e.type.slice(3)):'';if(!e.chief)return e.kind==='boss'&&KD_SANDIK[e.type]?e.type:'';
 const s=e.huntSlot?.id||'';if(/^chief\d$/.test(s))return 'kp_'+s;const p='kp_'+String(e.type).replace(/^(sk|ay)_/,'');return KD_SANDIK[p]?p:''}
const kdSandikMat=id=>KD_SANDIK[id]?'chest_'+id:'';
const kdSandikSatir=id=>{const L=kdDn().sandikOzel[id]||kdDn().sandik[kdSandikTablo(id)]||[];return typeof kuOzSatir==='function'?kuOzSatir(id,L):L};
// Kaynağın düşürebileceği satırlar; elit malzeme oranını katlar. Koruyucular ve patronlar genel ganimet bırakmaz.
function kdGanimetSatir(e){
 const D=kdDn(),q=P.q&&typeof QUEST_DEF!=='undefined'&&e.kind==='mob'?Object.keys(P.q.act||{}).map(id=>QUEST_DEF.find(x=>x.id===id)).find(x=>x?.ev==='collect'&&x.t===ZMAT[e.type]):null,sn=kdSandikMat(kdSandikKimlik(e)),R_=[];
 if(sn)R_.push({k:'mat',id:sn,ch:100});else if(e.kind==='mob')R_.push(...D.ganimet);
 if(e.kind==='mob'&&!sn)for(const [id,ch] of kdMalzOf(e.type))R_.push({k:'mat',id,ch:Math.min(100,ch*(kdElitMi(e)?D.elit.malz/100:1))});
 if(q&&!sn)R_.push({k:'mat',id:q.t,ch:50,gorev:1});
 return R_}
const kdKitaplar=()=>Object.keys(MATDEF).filter(k=>/^book_/.test(k)&&KD_KITAP_DAL.includes(MATDEF[k].spec)&&SPECS[MATDEF[k].spec]?.act[MATDEF[k].book]);
const KD_ESYA_TUR=['silah','zirh','kask','kalkan','kolye','bilezik','ayak'];
// Çekilen ödülü oyunun eşya biçimine çevirir.
function kdOdulYap(o,lvl){
 if(o.tur==='iksir')return Math.random()<.35?{kind:'mat',id:'pot_mp_s',q:o.q}:{kind:'pot',q:o.q};
 if(o.tur==='buyuk')return {kind:'mat',id:Math.random()<.35?'pot_mp_l':'pot_hp_l',q:o.q};
 if(o.tur==='mat')return MATDEF[o.id]?{kind:'mat',id:o.id,q:o.q}:null;
 if(o.tur==='kitap'){const L=kdKitaplar();return L.length?{kind:'mat',id:L[RI(0,L.length-1)],q:1}:null}
 if(o.tur==='cry'){const ks=Object.keys(CRY),n=lvl<10?1:lvl<22?RI(1,2):RI(2,3);return {kind:'cry',id:ks[RI(0,ks.length-1)]+'_'+n,q:1}}
 if(o.tur==='esya'){const it=makeItem(KD_ESYA_TUR[RI(0,KD_ESYA_TUR.length-1)],Math.min(lvl,KD_DUSME_LV),o.r,o.plus);if(it.type==='silah'||it.type==='zirh'){it.gearClass=KD_PLAYABLE_CLASSES[RI(0,KD_PLAYABLE_CLASSES.length-1)];if(Math.random()<.5)it.gearClass=P.cls;delete it.yay;if(it.type==='silah'&&it.gearClass==='nin'&&Math.random()<.5)it.yay=1}return {kind:'item',it}}
 return null}
function srcOf(e){const c=cfgOf(e);return {lvl:c.lvl,gold:c.gold}}
function dropLoot(e){
 const c=cfgOf(e),m=lvlMult(c.lvl),sn=!!kdSandikKimlik(e),x=e.kind==='boss'||e.chief?1:e.kind==='stone'?1.6:kdElitMi(e)?kdDn().elit.akce/100:1;
 const out=kdGanimetCek(kdDn(),kdGanimetSatir(e),{bonus:S.dropb||0,kat:sn?1:m,sabit:sn}).map(o=>kdOdulYap(o,c.lvl)).filter(Boolean);
 // Sandığın içi sabittir; etkinlikte eşya oranı fazladan sandık verir (+%100 = bir sandık daha).
 if(sn){const s=out.find(o=>/^chest_/.test(o.id||''));if(s)s.q=(s.q||1)+kdEvSandik(Math.random)}
 out.unshift({kind:'gold',q:Math.max(1,Math.round(c.gold*x*R(.8,1.25)*Math.min(1,m)*(1+(S.goldb||0)/100)))});
 const n=out.length;out.forEach((d,i)=>{const a=i/n*6.283+R(-.3,.3),r=n>1?R(1.2,2.6)+sizeOf(e)*.3:0;spawnDrop(d,e.x+Math.cos(a)*r,e.z+Math.sin(a)*r)})}
const ddesc=d=>d.kind==='cry'?cryName(d.id)+(d.q>1?` x${d.q}`:''):d.kind==='gold'?`${fmt(d.q)} akçe`:d.kind==='pot'?`HP İksiri x${d.q}`:d.kind==='mat'?MATDEF[d.id].n+(d.q>1?` x${d.q}`:''):itemName(d.it);
const dcol=d=>d.kind==='cry'?CRY[d.id.split('_')[0]].c:d.kind==='gold'?'#f3d36a':d.kind==='item'?rarOf(d.it).c:d.kind==='mat'?MATDEF[d.id].c:'#ff9a8a';
const drank=d=>d.kind==='item'?d.it.r:d.kind==='mat'&&(MATDEF[d.id].book!==undefined||MATDEF[d.id].chest)?3:0;

/* ---- yerdeki eşyalar: nesne havuzu ---- */
const coinMat=new THREE.MeshStandardMaterial({color:0xd9a441,metalness:1,roughness:.32,envMapIntensity:1.4});
const coinGeo=(()=>{const gs=[];for(let i=0;i<9;i++){const g=new THREE.CylinderGeometry(.075,.075,.016,16);const a=i*2.4,r=i?.06+.03*(i%3):0;g.rotateX(R(-.25,.25));g.rotateZ(R(-.25,.25));g.translate(Math.cos(a)*r,.01+i*.012,Math.sin(a)*r);gs.push(g.toNonIndexed())}return mergeGeometries(gs)})();
const pouchMat=new THREE.MeshStandardMaterial({color:0x5a3b22,roughness:.85});
const beamGeo=new THREE.CylinderGeometry(.06,.18,3.2,10,1,true);beamGeo.translate(0,1.6,0);
const DROPS=[],DPOOL=[];const LL=$('#lootL');
function spawnDrop(d,x,z){if(DROPS.length>=loot().maxGround){const o=DROPS.shift();freeDrop(o)}
 let o=DPOOL.pop();if(!o){const g=new THREE.Group();const coin=new THREE.Mesh(coinGeo,reg(coinMat));coin.castShadow=true;const pouch=new THREE.Group();const beam=new THREE.Mesh(beamGeo,fxMat(0xffffff,.5));
  g.add(coin,pouch,beam);const el=document.createElement('div');el.className='lt';LL.appendChild(el);o={g,coin,pouch,beam,el};el.onclick=ev=>{ev.stopPropagation();cmdPick(o)}}
 o.warned=false;o.d=d;o.x=x;o.z=z;o.t=0;o.vy=4;o.h=1.2;o.g.visible=true;scene.add(o.g);
 o.coin.visible=d.kind==='gold';o.pouch.clear();
 if(d.kind!=='gold'){const isW=d.kind==='item'&&d.it.type==='silah'&&WPN[d.it.tier-1];const m=isW?WPN[d.it.tier-1].clone(true):(BAG?BAG.clone(true):null);if(m){if(isW){const w=new THREE.Group();w.add(m);w.quaternion.setFromUnitVectors(WPN[d.it.tier-1].userData.axis,new THREE.Vector3(1,0,0));w.position.y=.06;o.pouch.add(w)}else o.pouch.add(m)}}
 const rk=drank(d),forgeDrop=d.kind==='mat'&&(ZT.includes(d.id)||d.id==='upstone');
 o.beam.visible=rk>=2||forgeDrop;
 o.beam.scale.set(1,rk>=3?1.35:rk>=2?1:.33,1);
 if(forgeDrop)o.beam.material.color.set(dcol(d));if(rk>=2)o.beam.material.color.set(dcol(d));
 o.el.textContent=ddesc(d);o.el.style.color=dcol(d);o.el.style.display='';o.el.classList.toggle('rare',rk>=3);
 o.g.position.set(x,gY(x,z)+1.2,z);DROPS.push(o);if(rk>=3)rareNote(d)}
function freeDrop(o){scene.remove(o.g);o.el.style.display='none';o.d=null;DPOOL.push(o)}
function invFree(){return INV_N-P.inv.length}
function pickDrop(o,click){if(!o.d)return false;const dist=Math.hypot(o.x-P.x,o.z-P.z);if(dist>loot().pickRange*(click?2:1)){if(click)log('Eşya çok uzakta, biraz yaklaş.','#b9a98a');return false}
 const d=o.d;if(d.kind==='item'&&invFree()<=0){if(!o.warned){log('Envanter dolu! Eşya yerde bekliyor.','#ff8a70');o.warned=1}return false}
 if(d.kind==='gold')P.gold+=d.q;else if(d.kind==='pot')P.pot+=d.q;else if(d.kind==='mat'){P.mats[d.id]=(P.mats[d.id]||0)+d.q;if(!d.eski)qEvent('collect',d.id,d.q)}else if(d.kind==='cry')P.cry[d.id]=(P.cry[d.id]||0)+d.q;else P.inv.push(d.it);
 log('Toplandı: '+ddesc(d),dcol(d));
 const i=DROPS.indexOf(o);if(i>=0)DROPS.splice(i,1);freeDrop(o);refreshWins();save();return true}
function pickNear(){
 if(dead)return;
 const near=DROPS.filter(o=>o.d&&Math.hypot(o.x-P.x,o.z-P.z)<=loot().pickRange);
 if(!near.length){log('Yakında toplanacak eşya yok.','#b9a98a');return}
 for(const o of near.sort((a,b)=>drank(b.d)-drank(a.d)))pickDrop(o);
}
function tickDrops(dt){const w=innerWidth,h=innerHeight;
 for(const o of DROPS.slice()){o.t+=dt;if(o.t>loot().despawn){DROPS.splice(DROPS.indexOf(o),1);freeDrop(o);continue}
  const gy=gY(o.x,o.z);if(o.h>0){o.vy-=18*dt;o.h=Math.max(0,o.h+o.vy*dt)}o.g.position.set(o.x,gy+o.h+.02,o.z);o.pouch.rotation.y+=dt*.4;
  if(o.d.kind==='gold'&&Math.hypot(o.x-P.x,o.z-P.z)<1.6&&!dead){pickDrop(o);continue}
  if(o.beam.visible)o.beam.material.opacity=.3+.15*Math.sin(now*3+o.x);
  const dd=Math.hypot(o.x-camera.position.x,o.z-camera.position.z);if(dd>45){o.el.style.display='none';continue}
  tv.set(o.x,gy+.7,o.z).project(camera);if(tv.z>1){o.el.style.display='none';continue}o.el.style.display='';o.el.style.transform=`translate(${(tv.x*.5+.5)*w}px,${(-tv.y*.5+.5)*h}px) translate(-50%,-100%)`}}
let rnT=0;function rareNote(d){const b=$('#rareN');const r=d.kind==='item'?rarOf(d.it):null;
 b.innerHTML=`<small>${d.kind==='item'?esc(r.n.toLocaleUpperCase('tr'))+' EŞYA BULUNDU':d.id==='chest_kor'?'KOR SANDIĞI · Z İLE TOPLA':MATDEF[d.id].chest?'PATRON SANDIĞI DÜŞTÜ':'BECERİ KİTABI DÜŞTÜ'}</small><b style="color:${dcol(d)}">${esc(ddesc(d))}</b>`;
 b.className='on';clearTimeout(rnT);rnT=setTimeout(()=>b.className='',3800);[523,784,1046].forEach((f,i)=>tone(f,.22,'triangle',.05,i*.1))}

/* =================== KADİM MÜHÜRLER =================== */
const SEALDEF={s1:{name:'Pas Tutmuş Mühür',lvl:5,el:'Toprak',rar:'Sıradan',base:'rock_moss_set_01',shape:'cluster'},s2:{name:'Kemik Yazıtlı Mühür',lvl:10,el:'Ruh',rar:'Sıradan',base:'boulder_01',shape:'obelisk'},
 s3:{name:'Gölge Kuyusu Mührü',lvl:20,el:'Gölge',rar:'Nadir',base:'rock_face_01',shape:'float'},s4:{name:'Ayaz Tacı Mührü',lvl:30,el:'Buz',rar:'Nadir',base:'boulder_01',shape:'spires'}};

function sealGeo(shape){const parts=[];const prism=(r,h,x,z,tx,tz,y=0)=>{const a=new THREE.CylinderGeometry(r*.8,r,h,6);a.translate(0,h/2,0);const b=new THREE.ConeGeometry(r*.8,r*1.8,6);b.translate(0,h+r*.9,0);
  const m=mergeGeometries([a.toNonIndexed(),b.toNonIndexed()]);m.rotateX(tz);m.rotateZ(-tx);m.translate(x,y,z);parts.push(m)};
 if(shape==='twin'){for(const d of [-1,1])prism(.51,3.5,d*.4,0,d*.22,0);prism(.33,1.8,0,.45,0,.1)}
 if(shape==='crown'){prism(.56,3.7,0,0,0,0);for(let j=0;j<5;j++){const a=j*2*Math.PI/5;prism(.29,1.6,.68*Math.cos(a),.68*Math.sin(a),.43*Math.cos(a),.43*Math.sin(a),.95)}}
 if(shape==='cluster'){[[.55,3.2,0,0,0,0],[.36,2.2,.55,.2,.42,.3],[.32,1.9,-.5,-.15,-.38,.5],[.28,1.5,.1,-.55,.2,-.45],[.24,1.2,-.25,.5,-.3,-.35]].forEach(a=>prism(...a))}
 if(shape==='obelisk'){const o=new THREE.CylinderGeometry(.55,.9,4.6,4);o.rotateY(Math.PI/4);o.translate(0,2.3,0);parts.push(o.toNonIndexed());const t=new THREE.ConeGeometry(.55*1.41,1.2,4);t.rotateY(Math.PI/4);t.translate(0,5.2,0);parts.push(t.toNonIndexed())}
 if(shape==='float'){const o=new THREE.OctahedronGeometry(1.1,0);o.scale(.8,1.7,.8);o.translate(0,3.2,0);parts.push(o);for(let i=0;i<6;i++){const a=i/6*6.283;const s=new THREE.OctahedronGeometry(.28,0);s.scale(.7,1.6,.7);s.translate(Math.cos(a)*1.9,3+Math.sin(i*1.7)*.5,Math.sin(a)*1.9);parts.push(s)}}
 if(shape==='spires'){for(let i=0;i<9;i++){const a=i/9*6.283,r=i?1.1:0;prism(i?.32:.5,i?R(1.6,2.8):4,Math.cos(a)*r,Math.sin(a)*r,i?Math.cos(a)*.35:0,i?Math.sin(a)*.35:0)}}
 const g=mergeGeometries(parts.map(p=>p.index?p.toNonIndexed():p));g.computeVertexNormals();return g}
const SEALGEO={};
buildStone=function(c,type){const sd=SEALDEF[type]||SEALDEF.s1;const g=new THREE.Group(); const col=new THREE.Color(c.color);const mat=reg(new THREE.MeshPhysicalMaterial({color:sd.shape==='obelisk'?new THREE.Color(0xb8ab92):col.clone().lerp(new THREE.Color(0xffffff),.25),emissive:col,emissiveIntensity:.9,
  roughness:sd.shape==='obelisk'?.7:.12,metalness:0,clearcoat:sd.shape==='obelisk'?0:1,clearcoatRoughness:.08,envMapIntensity:1.3,transparent:sd.shape!=='obelisk',opacity:.93,
  emissiveMap:sd.shape==='obelisk'?runeTex():null}));
 const cr=new THREE.Mesh(SEALGEO[sd.shape]||(SEALGEO[sd.shape]=sealGeo(sd.shape)),mat);cr.position.y=sd.shape==='float'?.2:-.04;cr.castShadow=true;g.add(cr);
 const rune=new THREE.Mesh(new THREE.RingGeometry(2.6,2.85,64),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
 rune.rotation.x=-Math.PI/2;rune.position.y=.12;g.add(rune);g.userData={cr,rune,mat,mats:[mat],shape:sd.shape};return g};
let RUNE=null;function runeTex(){if(RUNE)return RUNE;const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,512);x.strokeStyle='#fff';x.lineWidth=5;x.lineCap='round';
 for(let r=0;r<9;r++)for(let k=0;k<3;k++){const cx=50+k*78,cy=40+r*54;x.beginPath();for(let s=0;s<4;s++){const a=R(0,6.28),l=R(8,18);x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l)}x.stroke()}
 RUNE=new THREE.CanvasTexture(c);RUNE.colorSpace=THREE.SRGBColorSpace;return RUNE}
// mühür hasar alınca: çatlak ışıması artar, kıvılcım saçar
function sealHurtFx(e){const u=e.obj.userData;const k=1-e.hp/e.maxhp;u.crack=k;sparkFx(e.x,H(e.x,e.z)+2.2,e.z,new THREE.Color(cfgOf(e).color).getHex(),4+Math.round(k*6))}
function sealShatter(e){const c=cfgOf(e);const col=new THREE.Color(c.color).getHex();const sd=SEALDEF[e.type]||SEALDEF.s1;const geo=new THREE.OctahedronGeometry(.32,0);
 for(let i=0;i<16;i++){const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:1.2,roughness:.2,transparent:true}));m.position.set(e.x,H(e.x,e.z)+R(1,3.5),e.z);m.scale.set(R(.6,1.4),R(1,2.2),R(.6,1.4));
  const v=new THREE.Vector3(R(-1,1),R(.6,1.6),R(-1,1)).multiplyScalar(R(5,9));const w=new THREE.Vector3(R(-6,6),R(-6,6),R(-6,6));
  addFx(m,1.6,(f,k)=>{const dt=f.t-(f.prevT||0);f.prevT=f.t;m.position.addScaledVector(v,dt);v.y-=16*dt;const gy=H(m.position.x,m.position.z)+.2;if(m.position.y<gy){m.position.y=gy;v.multiplyScalar(.35);v.y=Math.abs(v.y)}m.rotation.x+=w.x*dt;m.rotation.y+=w.y*dt;m.material.opacity=k>.7?(1-k)/.3:1;if(k>=1){m.material.dispose();if(i===0)geo.dispose()}})}
 playSnd('shatter',e.x,e.z,1)||[180,120,90].forEach((f,i)=>tone(f,.5,'sawtooth',.05,i*.07));tone(110,.5,'sawtooth',.04)}

/* =================== KADEMELİ YETENEKLER VE BECERİ KİTAPLARI =================== */
const STAGES=[{n:'Normal',to:15,c:'#ffe27a'},{n:'Master',to:24,c:'#ffa94d'},{n:'Grand Master',to:33,c:'#ff5a4a'},{n:'Perfect Master',to:34,c:'#ff7a2a'}];
const SKMAX=34;
const skLv=i=>(P.sk&&P.sk[i])||1;
const stageOf=l=>STAGES.findIndex(s=>l<=s.to);
function skStat(i){const s=CFG.skills[i],l=skLv(i)-1;return{...s,mult:s.mult?s.mult*(1+.06*l):0,radius:s.radius?s.radius*(1+.012*l):0,cd:s.cd*Math.max(.6,1-.012*l),mp:Math.round(s.mp*Math.max(.7,1-.01*l)),reduce:s.reduce?Math.min(70,s.reduce+l):0,dur:s.dur?s.dur+l*.2:0}}
function skillUp(i,useBook){const l=skLv(i);if(l>=SKMAX){log('Bu yetenek zaten Aşkın kademesinde.','#b9a98a');return}
 if(l<STAGES[0].to){if(P.sp<=0){log('Beceri puanın yok. Seviye atlayınca kazanırsın.','#ff8a70');return}P.sp--}
 else{const k='book'+i;if(!(P.mats[k]>0)){log(`Bu kademe için ${MATDEF[k].n} gerekir.`,'#ff8a70');return}P.mats[k]--;
  if(me){me.an.once('cast',1.1)}playSnd('book');qEvent('book','*');[392,494,587].forEach((f,j)=>tone(f,.3,'sine',.04,j*.12))}
 P.sk[i]=l+1;const st=STAGES[stageOf(l+1)];const up=stageOf(l+1)!==stageOf(l);
 if(up){banner(`${SKILLS()[i].n}: ${st.n} kademesi!`);sfx.lvl()}log(`${SKILLS()[i].n} seviye ${l+1} (${st.n})`,st.c);pillarFx(P.x,P.z,0xffd24a);renderHot();refreshWins();save()}
function useMat(id){if(id==='pazar')return kdBazOpen('sell');const m=MATDEF[id];if(!m||!(P.mats[id]>0))return;
 if(m.book!==undefined){skillUp(m.book,true);return}
 if(m.chest){openChest(m.chest);return}
 if(m.pot){usePot(m.pot);return}}
function renderSk(){const B=$('#skBd');B.innerHTML=`<p class="note">Beceri puanı: <b>${P.sp}</b> · Çırak kademesi (1-10) puanla, Uzman, Usta, Kadim ve Aşkın kademeleri beceri kitabıyla geliştirilir.</p>`+
 [0,1,2,3].map(i=>{const s=skStat(i),l=skLv(i),st=STAGES[stageOf(l)],bk=P.mats['book'+i]||0,needBook=l>=STAGES[0].to;
  const eff=[s.mult?`Hasar x${s.mult.toFixed(2)}`:'',s.radius?`Alan ${s.radius.toFixed(1)} m`:'',s.reduce?`Hasar azaltma %${s.reduce}`:'',s.dur?`Süre ${s.dur.toFixed(1)} sn`:'',`MP ${s.mp}`,`Bekleme ${s.cd.toFixed(1)} sn`].filter(Boolean).join(' · ');
  return`<div class="skr"><div class="skn" style="border-color:${st.c}"><b>${esc(s.name)}</b><small style="color:${st.c}">${st.n} · Sv. ${l}/${SKMAX}</small></div><div class="ske">${eff}</div>
  <button class="mb" data-sku="${i}" ${l>=SKMAX?'disabled':''}>${l>=SKMAX?'En üst kademe':needBook?`Kitap oku (${bk})`:'Geliştir (1 puan)'}</button></div>`}).join('')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sku]');if(b){skillUp(+b.dataset.sku);return}const u=e.target.closest('[data-use]');if(u){useMat(u.dataset.use)}});

/* =================== PATRON SANDIKLARI =================== */
let kdSandikAn=-1;
// Tek sandık açar. Ödül çantaya sığmayacaksa sandık harcanmaz; ödül ve tüketim aynı adımda yazılır.
function openChest(id){
 const k='chest_'+id,s=KD_SANDIK[id],t=performance.now();if(!s||!(P.mats[k]>0)||dead||t-kdSandikAn<140)return;
 if(invFree()<1){log('Sandık için çantada en az 1 boş yer gerekir.','#ff8a70');return}
 kdSandikAn=t;const D=kdDn(),lvl=s[2],A=D.sandikAkce;
 const rew=kdGanimetCek(D,kdSandikSatir(id),{bolge:s[1],sabit:true}).map(o=>kdOdulYap(o,lvl)).filter(Boolean);
 rew.unshift({kind:'gold',q:Math.round(lvl*R(A.en,A.cok)*(s[5]?A.patron:1))});
 P.mats[k]--;for(const d of rew){if(d.kind==='cry')P.cry[d.id]=(P.cry[d.id]||0)+d.q;else if(d.kind==='gold')P.gold+=d.q;else if(d.kind==='pot')P.pot+=d.q;else if(d.kind==='mat')P.mats[d.id]=(P.mats[d.id]||0)+d.q;else P.inv.push(d.it)}
 if(typeof kdTagClassGear==='function')kdTagClassGear(P);kdSandikBildir(k,rew);playSnd('chest')||sfx.drop();refreshWins();save();return rew}

/* =================== SİLAH: ELDE GÖRÜNEN MODEL =================== */
const WPN=[];let BAG=null;const WIDS=['antique_estoc','antique_katana_01','ornate_war_hammer','ornate_medieval_mace'];const HEAVY={ornate_war_hammer:1,ornate_medieval_mace:1};
let HAND=null,SWORD0=null,wHold=null,wKey='';
function partsByShape(root){const L=[];root.traverse(o=>{if(o.isSkinnedMesh){const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const d=g.boundingBox.getSize(new THREE.Vector3()).toArray().sort((a,b)=>b-a);L.push({o,n:g.attributes.position.count,d})}});
 L.sort((a,b)=>b.n-a.n);const body=L[0]&&L[0].o;const rest=L.slice(1);const sw=rest.slice().sort((a,b)=>(b.d[0]/b.d[1])-(a.d[0]/a.d[1]))[0];const r2=rest.filter(x=>x!==sw);const sh=r2.slice().sort((a,b)=>(a.d[2]/a.d[0])-(b.d[2]/b.d[0]))[0];
 return{body,sword:sw&&sw.o,shield:sh&&sh.o,helmet:(r2.find(x=>x!==sh)||{}).o}}
function weaponFit(){// orijinal kılıcın el kemiğine göre konumu (bağlama pozunda)
 const root=me.obj;const sw=partsByShape(root).sword;if(!sw)return null;SWORD0=sw;const sk=sw.skeleton;const bi=sk.bones.findIndex(b=>/RightHand$/.test(b.name));if(bi<0)return null;HAND=sk.bones[bi];
 const inv=new THREE.Matrix4().multiplyMatrices(sk.boneInverses[bi],sw.bindMatrix);const p=sw.geometry.attributes.position,v=new THREE.Vector3(),pts=[];for(let i=0;i<p.count;i+=3){v.fromBufferAttribute(p,i).applyMatrix4(inv);pts.push(v.clone())}
 const c=new THREE.Vector3();pts.forEach(q=>c.add(q));c.divideScalar(pts.length);let far=pts[0],fd=0;for(const q of pts){const d=q.distanceTo(c);if(d>fd){fd=d;far=q}}let far2=far,fd2=0;for(const q of pts){const d=q.distanceTo(far);if(d>fd2){fd2=d;far2=q}}
 let tip=far.length()>far2.length()?far:far2,butt=tip===far?far2:far;const dir=tip.clone().sub(butt).normalize();const g=butt.clone().addScaledVector(dir,dir.dot(new THREE.Vector3().sub(butt)));
 return{dir,grip:g,len:tip.distanceTo(butt)}}
function prepWeapon(src,id){const m=src.scene.clone(true);m.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(m);const sz=bb.getSize(new THREE.Vector3());const ax=sz.x>sz.y&&sz.x>sz.z?'x':sz.y>sz.z?'y':'z';
 // kabza ucu: kılıçta kesiti geniş (siper) olan uç, gürz ve çekiçte ince uç
 const slice=(lo)=>{const b=new THREE.Box3();const v=new THREE.Vector3();m.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);const t=(v[ax]-bb.min[ax])/sz[ax];if(lo?t<.2:t>.8)b.expandByPoint(v)}});const s=b.getSize(new THREE.Vector3());s[ax]=0;return s.length()};
 const wLo=slice(true),wHi=slice(false);let hiltLo=wLo>wHi;if(HEAVY[id])hiltLo=!hiltLo;
 const axis=new THREE.Vector3();axis[ax]=hiltLo?1:-1;const gripFraction=HEAVY[id]?.14:.07;const grip=bb.getCenter(new THREE.Vector3());grip[ax]=hiltLo?bb.min[ax]+sz[ax]*gripFraction:bb.max[ax]-sz[ax]*gripFraction;
 m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.material=o.material.clone();reg(o.material)}});const inner=new THREE.Group();inner.add(m);m.position.sub(grip);const bladeEnd=sz[ax]*(1-gripFraction),bladeStart=bladeEnd*(HEAVY[id]?.72:.20);inner.userData={axis,len:sz[ax],bladeStart,bladeEnd};return inner}
function updWeapon(){if(!me||!HAND)return;const it=P.eq.silah;const key=it?it.tier+'_'+it.plus+'_'+(it.r||0):'none';if(key===wKey)return;wKey=key;
 if(wHold){HAND.remove(wHold);wHold=null}const tier=it?it.tier:0;const W_=tier>0?WPN[tier-1]:null;SWORD0.visible=!W_;
 if(W_&&FIT){const ws=new THREE.Vector3();HAND.getWorldScale(ws);const h=new THREE.Group();const inner=W_.clone(true);inner.userData=W_.userData;h.add(inner);h.position.copy(FIT.grip);h.scale.setScalar(1/ws.x);
  h.quaternion.setFromUnitVectors(inner.userData.axis,FIT.dir);HAND.add(h);wHold=h}
 // geliştirme seviyesine göre enerji
 const p=it?it.plus:0;const col=p>=9?0xff7a2a:p>=7?0xffc840:p>=4?0x6ab8ff:0x000000;const k=p>=9?1.2:p>=7?.7:p>=4?.35:0;
 const tgt=wHold||SWORD0;if(tgt)tgt.traverse(o=>{if(o.isMesh&&o.material.emissive){if(!o.userData.mc&&o!==SWORD0){o.material=o.material.clone();o.userData.mc=1}o.material.emissive.setHex(k?col:0);o.material.emissiveIntensity=k||1}})}
let FIT=null;


/* =================== EK EKİPMAN YUVALARI =================== */
Object.assign(TYPES,{
 kalkan:{n:'Kalkan',stat:'def',sl:'Savunma',base:[6,12,20,30,44],tiers:['Kayın Kalkan','Demir Kalkan','Akıncı Kalkanı','Gök Kalkanı','Kadim Kalkan']},
 eldiven:{n:'Eldiven',stat:'atk',sl:'Saldırı Değeri',base:[3,6,10,15,22],tiers:['Deri Eldiven','Zincir Eldiven','Akıncı Eldiveni','Gök Eldiveni','Kadim Eldiven']},
 kupe:{n:'Küpe',stat:'hp',sl:'Maks. HP',base:[30,70,130,210,320],tiers:['Bakır Küpe','Gümüş Küpe','Kehribar Küpe','Gök Taşı Küpe','Kadim Küpe']},
 yuzuk:{n:'Yüzük',stat:'atk',sl:'Saldırı Değeri',base:[4,8,13,19,27],tiers:['Demir Yüzük','Gümüş Yüzük','Mühürlü Yüzük','Gök Yüzüğü','Kadim Yüzük']},
 kemer:{n:'Kemer',stat:'hp',sl:'Maks. HP',base:[40,90,160,250,380],tiers:['Deri Kemer','Tokalı Kemer','Akıncı Kuşağı','Gök Kuşağı','Kadim Kuşak']}});
SLOTS.push('kalkan','eldiven','kupe','yuzuk','kemer');
Object.assign(ICON,{
 kalkan:'<path d="M17 3 L29 7 Q29 22 17 31 Q5 22 5 7 Z"/><path d="M17 7 L17 27" stroke="#1a1008" stroke-width="1.5"/>',
 eldiven:'<path d="M9 30 L9 16 L8 8 Q8 6 10 6 Q12 6 12 8 L13 14 L13 5 Q13 3 15 3 Q17 3 17 5 L17 13 L18 5 Q18 3 20 3 Q22 3 22 5 L22 14 L24 9 Q25 7 27 8 Q28 9 27 11 L24 22 L24 30 Z"/>',
 kupe:'<circle cx="17" cy="8" r="4" fill="none" stroke="#d8c48a" stroke-width="2"/><path d="M17 12 L22 22 L17 31 L12 22 Z"/>',
 yuzuk:'<circle cx="17" cy="20" r="9" fill="none" stroke-width="4" stroke="currentColor"/><path d="M12 9 L17 3 L22 9 L17 13 Z"/>',
 kemer:'<rect x="3" y="13" width="28" height="9" rx="2"/><rect x="13" y="11" width="9" height="13" fill="none" stroke="#d8c48a" stroke-width="2"/>'});
{const ext={hp:'kemer kupe',mp:'kupe',atkv:'eldiven yuzuk',defv:'kalkan eldiven',crit:'yuzuk kupe eldiven',pierce:'yuzuk',vsmon:'eldiven yuzuk',vsstone:'kalkan',vsboss:'yuzuk kupe',aspd:'eldiven',leech:'yuzuk',expb:'kupe kemer',reduce:'kalkan kemer'};
 for(const p of CFG.efsun.pool){const e=ext[p.k];if(e)for(const w of e.split(' '))if(!p.t.split(/\s+/).includes(w))p.t+=' '+w}}
// Retired capes are removed from equipment, inventory and depot once.
 // Preserve their previous sell value so existing players do not lose gold.
function kdRetireCapes(p){
 let refund=0;const retire=it=>{if(it?.type!=='pelerin')return false;refund+=(Math.max(0,Math.min(4,Number(it.tier)||0))+1)*60*(1+Math.max(0,Math.min(9,Number(it.plus)||0)));return true};
 if(p.eq)for(const k of Object.keys(p.eq))if(k==='pelerin'||p.eq[k]?.type==='pelerin'){retire(p.eq[k]);delete p.eq[k]}
 for(const k of ['inv','depot'])if(Array.isArray(p[k]))p[k]=p[k].filter(it=>!retire(it));
 if(refund)p.gold=(Number(p.gold)||0)+refund;return refund;
}
kdRetireCapes(P);
const INV_N=180;

/* =================== İKSİRLER, PARŞÖMENLER, AKTİF ETKİLER =================== */
const POT_DEF={
 hp_m:{n:'Orta HP İksiri',c:'#ff8a8a',heal:.5,cd:1,price:120},hp_l:{n:'Büyük HP İksiri',c:'#ff5a5a',heal:.85,cd:1,price:320},
 mp_s:{n:'MP İksiri',c:'#7fb8ff',mana:.4,cd:1,price:90},mp_l:{n:'Büyük MP İksiri',c:'#4f8fff',mana:.85,cd:1,price:260},
 swift:{n:'Rüzgâr İksiri',c:'#b8f0c8',fx:'mspd',v:20,t:90,price:400,d:'Hareket hızı +%20 (90 sn)'},
 fury:{n:'Öfke İksiri',c:'#ffb070',fx:'aspd',v:15,t:90,price:500,d:'Saldırı hızı +%15 (90 sn)'},
 iron:{n:'Demir Deri İksiri',c:'#c8c8c8',fx:'defp',v:25,t:120,price:450,d:'Savunma +%25 (120 sn)'},
 wis:{n:'Bilgelik İksiri',c:'#e8d070',fx:'expb',v:50,t:600,price:1500,d:'Deneyim +%50 (10 dk)'},
 luckg:{n:'Bereket İksiri',c:'#f3d36a',fx:'goldb',v:50,t:600,price:1200,d:'Akçe +%50 (10 dk)'},
 hunt:{n:'Avcı İksiri',c:'#d8a8ff',fx:'dropb',v:30,t:600,price:1800,d:'Eşya düşme şansı +%30 (10 dk)'},
 ward:{n:'Element Direnci İksiri',c:'#9fd8ff',fx:'eres',v:25,t:180,price:700,d:'Mühür ve patron yetenek hasarı -%25 (3 dk)'},
 town:{n:'Köye Dönüş Parşömeni',c:'#e8dcc0',scroll:'town',price:150,d:'Seni Kut Köyü\'ne ışınlar.'},
 tele:{n:'Işınlanma Parşömeni',c:'#e8dcc0',scroll:'tele',price:400,d:'Seçtiğin bölgeye ışınlar.'}};
const FXN={mspd:'Hız',aspd:'Öfke',defp:'Demir Deri',expb:'Bilgelik',goldb:'Bereket',dropb:'Avcı',eres:'Direnç'};
for(const [k,p] of Object.entries(POT_DEF))MATDEF['pot_'+k]={n:p.n,c:p.c,d:p.d||(p.heal?`Canın %${p.heal*100}'ini yeniler.`:`Mananın %${p.mana*100}'ini yeniler.`),pot:k};
Object.assign(MATDEF,{luck:{n:'Kut Tılsımı',c:'#ffd88a',d:'Geliştirme başarı şansını +%10 artırır.'}});
P.fx=P.fx||{};P.opt=Object.assign({autoPot:false,autoPct:35},P.opt||{});
let pcd2=0;
function usePot(k){const p=POT_DEF[k],key='pot_'+k;if(!p||!(P.mats[key]>0)||dead)return;
 if(p.heal&&kdNoPot())return false;
 if(p.heal||p.mana){if(p.heal&&P.hp>=S.hp){log('Canın zaten dolu, iksir kullanmaya gerek yok.','#b9a98a');return false}if(p.mana&&P.mp>=S.mp){log('SP zaten dolu, iksir kullanmaya gerek yok.','#b9a98a');return false}if(pcd2>0||potCd>0)return;pcd2=p.cd;if(p.heal){const h=Math.round(S.hp*p.heal);P.hp=Math.min(S.hp,P.hp+h);pop(P.x,P.y+2.6,P.z,'+'+fmt(h),'hl')}else{P.mp=Math.min(S.mp,P.mp+S.mp*p.mana)}tone(660,.15,'sine',.04)}
 else if(p.fx){P.fx[p.fx]={v:p.v,t:p.t};calc();log(`${p.n}: ${p.d}`,p.c);[523,659].forEach((f,i)=>tone(f,.2,'sine',.04,i*.1))}
 else if(p.scroll==='town'){P.x=SPAWN.x;P.z=SPAWN.z;P.y=gY(P.x,P.z);setTarget(null);ringFx(P.x,P.y+.3,P.z,4,0x9fd0ff,.6);log('Kut Köyü\'ne döndün.','#9fd0ff')}
 else if(p.scroll==='tele'){openSys('tele');return}
 P.mats[key]--;refreshWins();save()}
function tickFx(dt){let ch=false;for(const k in P.fx){P.fx[k].t-=dt;if(P.fx[k].t<=0){delete P.fx[k];ch=true;log(`${FXN[k]} etkisi sona erdi.`,'#b9a98a')}}if(ch)calc();pcd2-=dt;
 if(P.opt.autoPot&&!dead&&P.hp/S.hp*100<P.opt.autoPct&&pcd2<=0&&potCd<=0){const k=['hp_l','hp_m'].find(x=>P.mats['pot_'+x]>0);if(k)usePot(k);else if(P.pot>0)potion()}}
function renderFxBar(){const b=$('#fxbar');const h=Object.entries(P.fx).map(([k,f])=>`<span class="fxi" title="${FXN[k]}"><b>${FXN[k]}</b>${Math.ceil(f.t)} sn</span>`).join('');if(b.dataset.h!==h){b.innerHTML=h;b.dataset.h=h}}

/* =================== SİMYA KRİSTALLERİ =================== */
const CRY={fire:{n:'Ateş',c:'#ff7a3a',st:'atkp',per:4,u:'Saldırı +%'},ice:{n:'Buz',c:'#8fd8ff',st:'defp',per:5,u:'Savunma +%'},bolt:{n:'Yıldırım',c:'#f3e46a',st:'aspd',per:2,u:'Saldırı hızı +%'},
 earth:{n:'Toprak',c:'#c8a060',st:'hpp',per:6,u:'Maks. HP +%'},soul:{n:'Ruh',c:'#e8e8ff',st:'mpp',per:8,u:'Maks. MP +%'},shadow:{n:'Gölge',c:'#a07aff',st:'crit',per:1.5,u:'Kritik +%'}};
const CQ=['Kırık','Ham','Saf','Parlak','Kusursuz'];
P.cry=P.cry||{};P.cs=P.cs||[null,null,null,null,null,null];
const cryName=k=>{const [t,q]=k.split('_');return`${CQ[q-1]} ${CRY[t].n} Kristali`};
function cryBonus(k){const [t,q]=k.split('_');return{st:CRY[t].st,v:CRY[t].per*q}}

/* =================== HESAP: ETKİ VE KRİSTAL BONUSLARI =================== */
const _calcBase=calc;
calc=function(){_calcBase();if(!S)return;S.goldb=0;S.dropb=0;S.eres=0;let ap=0,dp=0,hp=0,mpp=0;
 for(const [k,f] of Object.entries(P.fx||{})){if(k==='defp')dp+=f.v;else S[k]=(S[k]||0)+f.v}
 for(const c of P.cs||[]){if(!c)continue;const b=cryBonus(c);if(b.st==='atkp')ap+=b.v;else if(b.st==='defp')dp+=b.v;else if(b.st==='hpp')hp+=b.v;else if(b.st==='mpp')mpp+=b.v;else S[b.st]=(S[b.st]||0)+b.v}
 S.atk=Math.round(S.atk*(1+ap/100));S.def=Math.round(S.def*(1+dp/100));S.hp=Math.round(S.hp*(1+hp/100));S.mp=Math.round(S.mp*(1+mpp/100));S.crit=Math.min(S.crit,80);S.aspd=Math.min(S.aspd,100);S.mspd=Math.min(S.mspd||0,60)};
calc();

/* =================== GÖREVLER =================== */
const QUEST_DEF=[
 {id:'q1',name:'Çorak Temizliği',d:'Köyün batısındaki Çorak Ucubelerinden 8 tane kes.',ev:'kill',t:'bozkurt',n:8,lvl:1,rw:{gold:600,exp:300,mats:{pot_hp_m:5}}},
 {id:'q2',name:'İlk Mühür',d:'Pas Tutmuş Mühür\'ü bul ve yok et.',ev:'seal',t:'s1',n:1,lvl:2,rw:{gold:1200,exp:700,mats:{book0:1,upstone:2}}},
 {id:'q3',name:'Demircinin Siparişi',d:'Demirci için 5 Ucube Pençesi topla.',ev:'collect',t:'claw',n:5,lvl:3,rw:{gold:900,exp:500,mats:{luck:1,upstone:2}}},
 {id:'q4',name:'Okuyan Savaşçı',d:'Bir beceri kitabı okuyarak yeteneğini geliştir.',ev:'book',t:'*',n:1,lvl:3,rw:{gold:800,exp:600,mats:{pot_fury:2}}},
 {id:'q5',name:'Keskin Kenar',d:'Bir eşyayı demircide +3 veya üstüne çıkar.',ev:'upg',t:'*',n:3,lvl:4,rw:{gold:1500,exp:900,mats:{protect:2}}},
 {id:'q6',name:'Yağmacı Akını',d:'Güneydeki Yağmacı Devlerden 10 tane kes.',ev:'kill',t:'domuz',n:10,lvl:6,rw:{gold:2400,exp:2200,mats:{pot_hp_l:5,upstone:3}}},
 {id:'q7',name:'Kemik Yazıtları',d:'Savaş alanındaki Kemik Yazıtlı Mühür\'ü yok et.',ev:'seal',t:'s2',n:1,lvl:9,rw:{gold:4000,exp:5000,mats:{book1:1,book2:1}}},
 {id:'q8',name:'Alkarısı\'nın Sonu',d:'Savaş alanının güneyindeki Alkarısı\'nı yen.',ev:'boss',t:'alkarisi',n:1,lvl:14,rw:{gold:12000,exp:15000,mats:{book3:2,luck:3}}}];
P.q=P.q||{act:{},done:[]};
const qDef=id=>QUEST_DEF.find(q=>q.id===id);
function kdQuestMatch(q,t){return q.t==='*'||q.t===t||!!q.also?.includes(t)}
function qEvent(ev,t,n=1){let ch=false;for(const [id,c] of Object.entries(P.q.act)){const q=qDef(id);if(!q||q.ev!==ev||!kdQuestMatch(q,t))continue;const v=ev==='upg'?Math.max(c,n):Math.min(q.n,c+n);if(v!==c){P.q.act[id]=v;ch=true;if(v>=q.n){banner(`Ödülün hazır: ${q.name}`);log(q.yelkorStarter?`${q.name}: hedef tamam. Ödülünü görev kartından ya da Görevler (J) penceresinden al.`:`${q.name}: hedef tamam. Köy Muhtarı'na dön.`,'#f3d36a');sfx.lvl()}}}if(ch){renderQT();refreshWins()}}
function qAccept(id){const q=qDef(id);if(!q||P.q.act[id]!==undefined||P.q.done.includes(id))return;if(P.lvl<q.lvl){log(`Bu görev için Sv. ${q.lvl} gerekir.`,'#ff8a70');return}P.q.act[id]=0;
 if(q.ev==='collect')P.q.act[id]=Math.min(q.n,P.mats[q.t]||0);log(`Görev alındı: ${q.name}`,'#f3d36a');renderQT();renderSysBody();save()}
function qTurn(id){const q=qDef(id);if(!q||!(P.q.act[id]>=q.n))return;if(!q.yelkorStarter&&!nearNpc(q.npc||'muhtar')){log(q.npc==='balikci'?'Görevi teslim etmek için Balıkçı Ustası’nın yanına git.':'Görevi teslim etmek için Köy Muhtarı\'nın yanına git.','#ff8a70');return}
 if(q.ev==='collect'){if((P.mats[q.t]||0)<q.n){log('Malzemeler eksik.','#ff8a70');return}P.mats[q.t]-=q.n}
 delete P.q.act[id];P.q.done.push(id);P.gold+=q.rw.gold;P.pot=(P.pot||0)+(q.rw.pot||0);gainExp(kdXpLimit(q.rw.exp,'quest'));for(const [k,v] of Object.entries(q.rw.mats||{}))P.mats[k]=(P.mats[k]||0)+v;
 log(`Ödül: ${q.rw.gold?fmt(q.rw.gold)+' akçe, ':''}${fmt(q.rw.exp)} TP${q.rw.pot?', Can İksiri (Küçük) x'+q.rw.pot:''}${Object.entries(q.rw.mats||{}).map(([k,v])=>', '+MATDEF[k].n+' x'+v).join('')}`,'#f3d36a');sfx.up();renderQT();renderSysBody();save()}
function renderQT(){const el=$('#qtrack');const h=Object.entries(P.q.act).map(([id,c])=>{const q=qDef(id);return q&&!q.yelkorStarter?`<div class="${c>=q.n?'ok':''}"><b>${esc(q.name)}</b> ${c}/${q.n}</div>`:''}).join('');el.innerHTML=h;el.hidden=!h}

/* =================== KÖY NPC'LERİ =================== */
const NPCS=[{id:'demirci',n:'Demirci Ozan',r:'Silah ve zırh geliştirme',x:VILLAGE.x+9,z:VILLAGE.z-16,f:Math.PI*.9,open:()=>{if($('#wUp').hidden)toggleWin('wUp');if($('#wInv').hidden)toggleWin('wInv')}},
 {id:'tuccar',n:'Tüccar Ayaz',r:'İksir, parşömen ve ekipman',x:VILLAGE.x+15,z:VILLAGE.z+8,f:-Math.PI*.6,open:()=>openSys('shop')},
 {id:'simyaci',n:'Simyacı Nergis',r:'Kristal işleme ve üretim',x:VILLAGE.x-15,z:VILLAGE.z+6,f:Math.PI*.4,open:()=>openSys('alch')},
 {id:'muhtar',n:'Köy Muhtarı Tolun',r:'Lonca ve görevler',x:VILLAGE.x-4,z:VILLAGE.z+12,f:Math.PI,open:()=>openSys('headman')}];
function nearNpc(id){const n=NPCS.find(q=>q.id===id);return n&&Math.hypot(P.x-n.x,P.z-n.z)<6}
function buildNpcs(){for(const n of NPCS){const ch=npcAppearance(n);ch.obj.position.set(n.x,gY(n.x,n.z),n.z);ch.obj.rotation.y=n.f;
  scene.add(ch.obj);n.an=new Anim(ch);n.an.loop('idle',n.idleRate||1);n.an.c.mixer.update(Math.random()*3);
  const el=document.createElement('div');el.className='lt npc';el.innerHTML=`<b>${esc(n.n)}</b><small>${esc(n.r)}</small>`;el.onclick=e=>{e.stopPropagation();talk(n)};$('#lootL').appendChild(el);n.el=el;if(!n.patrol)COL.push({x:n.x,z:n.z,r:.8,npc:n.id})}}
function talk(n){if(Math.hypot(P.x-n.x,P.z-n.z)>7){log(`${n.n} ile konuşmak için yaklaş.`,'#b9a98a');return}n.open();tone(440,.08,'sine',.03)}
// NPC labels use their real screen-space rectangles. Nearer NPCs win overlapping
// labels; labels remain anchored to their NPC (no false offsets or model changes).
const KD_NPC_LABEL_MEASURE=new WeakMap();
function kdNpcLabelLayout(candidates,w,h,gap=4){
 const shown=[],rects=[];
 for(const c of candidates.slice().sort((a,b)=>a.d-b.d||(a.id<b.id?-1:a.id>b.id?1:0))){
  const left=c.x-c.w/2,right=c.x+c.w/2,top=c.y-c.h,bottom=c.y;
  if(![left,right,top,bottom,c.d].every(Number.isFinite)||c.w<=0||c.h<=0||right<=0||left>=w||bottom<=0||top>=h)continue;
  if(rects.some(r=>left<r.right+gap&&right>r.left-gap&&top<r.bottom+gap&&bottom>r.top-gap))continue;
  rects.push({left,right,top,bottom});shown.push(c);
 }
 return shown;
}
function tickNpcs(dt){
 const w=innerWidth,h=innerHeight,candidates=[];
 const key=w+'x'+h+'|'+document.body.className+'|'+(document.fonts?.status||'');
 for(const n of NPCS){
  if(!n.an)continue;
  const d=Math.hypot(n.x-camera.position.x,n.z-camera.position.z);
  if(d<80)n.an.update(dt);
  if(!n.el)continue;
  if(d>40){n.el.style.display='none';continue}
  tv.set(n.x,gY(n.x,n.z)+(n.lookHeight||2.35),n.z).project(camera);
  if(!Number.isFinite(tv.x)||!Number.isFinite(tv.y)||!Number.isFinite(tv.z)||tv.z>1||tv.z<-1){n.el.style.display='none';continue}
  const x=(tv.x*.5+.5)*w,y=(-tv.y*.5+.5)*h;
  const cached=KD_NPC_LABEL_MEASURE.get(n.el);
  const c={n,id:String(n.id),x,y,d:Math.hypot(P.x-n.x,P.z-n.z),cached};
  if(cached?.key!==key||cached.text!==n.el.textContent){n.el.style.display='';c.cached=null}
  candidates.push(c);
 }
 // Batch the rare size reads before writing final transforms; no layout reads on normal frames.
 for(const c of candidates){
  if(!c.cached){const el=c.n.el; c.cached={key,text:el.textContent,w:el.offsetWidth,h:el.offsetHeight};if(c.cached.w>0&&c.cached.h>0)KD_NPC_LABEL_MEASURE.set(el,c.cached)}
  c.w=c.cached.w;c.h=c.cached.h;
 }
 const shown=new Set(kdNpcLabelLayout(candidates,w,h));
 for(const c of candidates){
  const el=c.n.el;
  el.style.display=shown.has(c)?'':'none';
  if(shown.has(c))el.style.transform=`translate(${Math.round(c.x-c.w/2)}px,${Math.round(c.y-c.h)}px)`;
 }
}
function talkNear(){const n=NPCS.slice().sort((a,b)=>Math.hypot(P.x-a.x,P.z-a.z)-Math.hypot(P.x-b.x,P.z-b.z))[0];if(n&&Math.hypot(P.x-n.x,P.z-n.z)<6)talk(n);else log('Yakında konuşulacak kimse yok.','#b9a98a')}

/* =================== ÇOK AMAÇLI PENCERE: TÜCCAR, SİMYA, ÜRETİM, GÖREV, REHBER =================== */
let sysKind='shop',alchTab='cry';
function openSys(k){if(k==='quest'){$('#wSys').hidden=true;kdCharSwitch('quest');return}sysKind=k;$('#wSys').hidden=false;renderSysBody()}
const SHOPW=[0,1,2,3,4].map(t=>({t,price:[300,1500,6000,20000,60000][t]}));
const RECIPES=[
 {id:'r1',n:'Büyük HP İksiri x2',need:{mz_tavsan:3},gold:100,out:{mats:{pot_hp_l:2}}},
 {id:'r2',n:'Demirci Taşı',need:{mz_kurt:3,mz_domuz:3,mz_geyik:2},gold:1500,out:{mats:{upstone:1}}},
 {id:'r3',n:'Kut Tılsımı',need:{mz_orman:4,mz_hudut:2,upstone:2},gold:6000,out:{mats:{luck:1}}},
 {id:'r4',n:'Köye Dönüş Parşömeni x3',need:{mz_yun:2},gold:50,out:{mats:{pot_town:3}}},
 {id:'r5',n:'Ham Ruh Kristali',need:{mz_orman:3},gold:500,out:{cry:'soul_2'}},
 {id:'r6',n:'Ham Toprak Kristali',need:{mz_domuz:4},gold:500,out:{cry:'earth_2'}},
 {id:'r7',n:'Alp Silahı (Nadir)',need:{mz_kurt:4,mz_ayi:3,upstone:2},gold:6000,out:{item:['silah',14,1]}},
 {id:'r8',n:'Alp Zırhı (Nadir)',need:{mz_yun:6,mz_ayi:3,upstone:2},gold:5000,out:{item:['zirh',14,1]}}];
function canCraft(r){return P.gold>=r.gold&&Object.entries(r.need).every(([k,v])=>(P.mats[k]||0)>=v)}
function craft(id){const r=RECIPES.find(x=>x.id===id);if(!r||!canCraft(r))return;if(r.out.item&&invFree()<1){log('Envanter dolu.','#ff8a70');return}
 P.gold-=r.gold;for(const [k,v] of Object.entries(r.need))P.mats[k]-=v;
 if(r.out.mats)for(const [k,v] of Object.entries(r.out.mats))P.mats[k]=(P.mats[k]||0)+v;if(r.out.cry)P.cry[r.out.cry]=(P.cry[r.out.cry]||0)+1;if(r.out.item){const [t,l,rr]=r.out.item;P.inv.push(makeItem(t,l,rr,0))}
 log(`Üretildi: ${r.n}`,'#f3d36a');[392,523,659].forEach((f,i)=>tone(f,.18,'triangle',.05,i*.07));renderSysBody();save()}
function cryCombine(k){const [t,q]=k.split('_');if(+q>=5||(P.cry[k]||0)<3)return;const cost=(+q)*400;if(P.gold<cost){log('Akçe yetmiyor.','#ff8a70');return}P.gold-=cost;P.cry[k]-=3;const nk=t+'_'+(+q+1);P.cry[nk]=(P.cry[nk]||0)+1;log(`Birleştirildi: ${cryName(nk)}`,CRY[t].c);sfx.ef();renderSysBody();save()}
function cryEquip(k){const i=P.cs.indexOf(null);if(i<0){log('Kristal yuvaların dolu. Önce birini çıkar.','#ff8a70');return}if(!(P.cry[k]>0))return;P.cry[k]--;P.cs[i]=k;calc();renderSysBody();save()}
function cryRemove(i){const k=P.cs[i];if(!k)return;P.cry[k]=(P.cry[k]||0)+1;P.cs[i]=null;calc();renderSysBody();save()}
const ZONES=()=>[['Yelkor · Kızıl Hisar',SPAWN.x,SPAWN.z],["Sakura · Tanyeli Meydanı",2000,345],["Ayaz Dağları · Akhisar",-2200,520],...YELKOR_FIELDS.map(f=>[f.name,f.x,f.z])];
const dropSummary=e=>kdGanimetSatir(e).map(r=>'<span>'+esc(kdSatirAd(r))+' <b>%'+String(+r.ch.toFixed(2)).replace('.',',')+'</b></span>').join('');
function renderSysBody(){if($('#wSys').hidden)return;const B=$('#sysBd');let h='',title='';
 if(sysKind==='shop'){title='Tüccar Ayaz';h=`<p class="note">Akçe: <b>${fmt(P.gold)}</b>. Satmak için envanterde eşyayı seçip "Sat" düğmesine bas.</p><h4>İksir ve parşömenler</h4><div class="shg">`+Object.entries(POT_DEF).map(([k,p])=>`<div class="shi"><b style="color:${p.c}">${esc(p.n)}</b><small>${esc(MATDEF['pot_'+k].d)}</small><button class="mb sm" data-buy="pot:${k}" ${P.gold<p.price?'disabled':''}>${fmt(p.price)} akçe</button></div>`).join('')+`<div class="shi"><b style="color:#ff9a8a">HP İksiri (küçük)</b><small>Canın %35'ini yeniler (Q).</small><button class="mb sm" data-buy="hp:1" ${P.gold<40?'disabled':''}>40 akçe</button></div></div><h4>Silahlar (Normal, +0)</h4><div class="shg">`+SHOPW.map(w=>`<div class="shi"><b>${esc(TYPES.silah.tiers[w.t])}</b><small>Seviye ${w.t*7+1}+ · Saldırı ${TYPES.silah.base[w.t]}</small><button class="mb sm" data-buy="w:${w.t}" ${P.gold<w.price?'disabled':''}>${fmt(w.price)} akçe</button></div>`).join('')+`</div>`}
 if(sysKind==='alch'){title='Simyacı Nergis';h=`<div class="ag"><button class="mb ${alchTab==='cry'?'on':''}" data-at="cry">Kristaller</button><button class="mb ${alchTab==='craft'?'on':''}" data-at="craft">Üretim</button></div>`;
  if(alchTab==='cry'){h+=`<p class="note">Aynı türden 3 kristal birleşince bir üst kaliteye çıkar. Yuvaya takılan kristaller karakterine güç verir.</p><div class="csl">${P.cs.map((k,i)=>`<div class="cs" style="--c:${k?CRY[k.split('_')[0]].c:'#3a2a18'}">${k?`<b>${esc(cryName(k))}</b><small>${CRY[k.split('_')[0]].u}${cryBonus(k).v}</small><button class="mb sm" data-cr="${i}">Çıkar</button>`:'<small>Boş yuva</small>'}</div>`).join('')}</div>
   <div class="shg">${Object.keys(P.cry).filter(k=>P.cry[k]>0).map(k=>{const t=k.split('_')[0],q=+k.split('_')[1];return`<div class="shi"><b style="color:${CRY[t].c}">${esc(cryName(k))} x${P.cry[k]}</b><small>${CRY[t].u}${cryBonus(k).v}</small><span><button class="mb sm" data-ce="${k}">Tak</button>${q<5?`<button class="mb sm" data-cc="${k}" ${P.cry[k]<3?'disabled':''}>3 → 1 birleştir (${fmt(q*400)})</button>`:''}</span></div>`}).join('')||'<p class="tl">Henüz kristalin yok. Mühürlerden ve yaratıklardan düşer.</p>'}</div>`}
  else h+=`<div class="shg">${RECIPES.map(r=>`<div class="shi"><b>${esc(r.n)}</b><small>${Object.entries(r.need).map(([k,v])=>`<span style="color:${(P.mats[k]||0)>=v?'#9fe08a':'#ff8a70'}">${esc(MATDEF[k].n)} ${P.mats[k]||0}/${v}</span>`).join(' · ')} · ${fmt(r.gold)} akçe</small><button class="mb sm" data-cf="${r.id}" ${canCraft(r)?'':'disabled'}>Üret</button></div>`).join('')}</div>`}
 if(sysKind==='quest'){title='Görevler';h=QUEST_DEF.map(q=>{const a=P.q.act[q.id],done=P.q.done.includes(q.id);const st=done?'<span class="tl">Tamamlandı</span>':a!==undefined?(a>=q.n?`<button class="mb sm" data-qt="${q.id}">Teslim et</button>`:`<span class="tl">${a}/${q.n}</span>`):`<button class="mb sm" data-qa="${q.id}" ${P.lvl<q.lvl?'disabled':''}>Görevi al${P.lvl<q.lvl?' (Sv. '+q.lvl+')':''}</button>`;
  return`<div class="qr ${done?'dn':''}"><div><b>${esc(q.name)}</b><small>${esc(q.d)}</small><small class="rw">Ödül: ${fmt(q.rw.gold)} akçe · ${fmt(q.rw.exp)} TP${Object.entries(q.rw.mats||{}).map(([k,v])=>' · '+esc(MATDEF[k].n)+' x'+v).join('')}</small></div>${st}</div>`}).join('')+`<p class="note">Görevleri Köy Muhtarı Tolun'dan alıp ona teslim edersin.</p>`}
 if(sysKind==='guide'){title='Avlanma Rehberi';h=`<h4>Yaratıklar</h4>`+Object.entries(CFG.monsters).map(([k,c])=>`<div class="gr"><b>${esc(c.name)}</b> <small>Sv. ${c.lvl} · ${esc(c.name)} Ovası</small><div class="gd">${dropSummary({kind:'mob',type:k})}</div></div>`).join('')+
  `<h4>Kadim Mühürler</h4>`+Object.entries(CFG.stones).map(([k,c])=>`<div class="gr"><b>${esc(c.name)}</b> <small>Sv. ${c.lvl} · ${esc((SEALDEF[k]||{}).el||'')} · koruyucu: ${esc(CFG.monsters[c.guard].name)}</small><div class="gd">${dropSummary({kind:'stone',type:k,korKey:k})}</div></div>`).join('')+
  `<h4>Patronlar</h4>`+Object.entries(CFG.bosses).map(([k,c])=>`<div class="gr"><b>${esc(c.name)}</b> <small>Sv. ${c.lvl} · özel sandık: ${esc(MATDEF['chest_'+k].n)}</small><div class="gd">${dropSummary({kind:'boss',type:k})}</div></div>`).join('')}
 if(sysKind==='tele'){title='Işınlanma';h=`<p class="note">Bir bölge seç. Parşömen ışınlanınca harcanır.</p><div class="ag">${ZONES().map(([n,x,z],i)=>`<button class="mb" data-tz="${i}">${esc(n)}</button>`).join('')}</div>`}
 if(sysKind==='sakura'){title='Köyler arası geçiş';h=sakuraPanel()}
 if(sysKind==='zindan'||sysKind==='zindanh'){title='Karanlık Ağ Zindanı';h=zindanPanel()}
 if(sysKind==='opts'){title='Ayarlar';h=optsHTML()}
 $('#sysT').textContent=title;B.innerHTML=h}
document.addEventListener('click',e=>{const t=e.target.closest('[data-buy],[data-at],[data-cf],[data-cc],[data-ce],[data-cr],[data-qa],[data-qt],[data-tz],[data-up2]');if(!t)return;const d=t.dataset;
 if(d.buy){const [k,v]=d.buy.split(':');if(sysKind==='shop'&&!nearNpc('tuccar')){log('Alışveriş için Tüccar Ayaz\'ın yanına git.','#ff8a70');return}
  if(k==='pot'){const p=POT_DEF[v];if(P.gold<p.price)return;P.gold-=p.price;P.mats['pot_'+v]=(P.mats['pot_'+v]||0)+1}
  if(k==='hp'){if(P.gold<40)return;P.gold-=40;P.pot++}
  if(k==='w'){const w=SHOPW[+v];if(P.gold<w.price)return;if(invFree()<1){log('Envanter dolu.','#ff8a70');return}P.gold-=w.price;P.inv.push(makeItem('silah',w.t*7,0,0))}
  tone(990,.06,'sine',.03);renderSysBody();refreshWins();save()}
 if(d.at){alchTab=d.at;renderSysBody()}if(d.cf)craft(d.cf);if(d.cc)cryCombine(d.cc);if(d.ce)cryEquip(d.ce);if(d.cr!==undefined)cryRemove(+d.cr);if(d.qa)qAccept(d.qa);if(d.qt)qTurn(d.qt);
 if(d.tz!==undefined){if(!(P.mats.pot_tele>0))return;const z=ZONES()[+d.tz];if(!z||DGS.on||dead)return;if(/sakura|ayaz/.test(navRegion(z[1],z[2])+navRegion(P.x,P.z))){if(sakuraTravel(z[1],z[2],z[0])){P.mats.pot_tele--;save()}return}P.mats.pot_tele--;P.x=z[1];P.z=z[2];if(!walkable(P.x,P.z)){for(let r=2;r<40;r+=2){const a=R(0,6.28);if(walkable(z[1]+Math.cos(a)*r,z[2]+Math.sin(a)*r)){P.x=z[1]+Math.cos(a)*r;P.z=z[2]+Math.sin(a)*r;break}}}P.y=gY(P.x,P.z);$('#wSys').hidden=true;ringFx(P.x,P.y+.3,P.z,4,0x9fd0ff,.6);log(`Işınlandın: ${z[0]}`,'#9fd0ff');save()}});

/* =================== ELİT YARATIKLAR =================== */
// Sıradan av noktalarında küçük bir olasılıkla doğar. Patron ve bölge hâkimleriyle ilgisi yoktur; onların e.elite işareti kdElit taşımaz.
function makeElite(e){e.elite=true;const c=cfgOf(e);e.maxhp=e.hp=Math.round(c.hp*kdDn().elit.can/100);e.obj.scale.setScalar((c.size||1)*1.15);for(const m of e.mats){m.userData.baseEm=new THREE.Color(.16,.05,.0);m.emissive.copy(m.userData.baseEm)}}
const kdElitBiten=new Map();
function kdElitYenile(e){
 const s=e.huntSlot;if(e.kind!=='mob'||e.chief||e.guard||!s?.id||!kdElitOlur(s.id))return;
 const D=kdDn(),t=Date.now()+(typeof kdServerOffset==='number'?kdServerOffset:0),w=Math.floor(t/1000/Math.max(20,D.elit.ara)),c=cfgOf(e);
 const ol=c.lvl>=3&&kdElitBiten.get(s.id)!==w&&kdElitZar(D,s.id,t);
 // Hafif sıcak ışıltı. Modeller havuzdan geri geldiği için elit olmayan doğuşta eski ışık geri konur.
 for(const m of e.mats||[]){if(!m.emissive||m.emissiveMap)continue;const eski=m.userData.kdElitEm;if(ol&&!eski){m.userData.kdElitEm=m.userData.baseEm||new THREE.Color(0);m.userData.baseEm=new THREE.Color(.085,.052,.012);m.emissive.copy(m.userData.baseEm)}else if(!ol&&eski){m.userData.baseEm=eski;delete m.userData.kdElitEm;m.emissive.copy(eski)}}
 if(ol===!!e.kdElit){if(ol)e.hp=e.maxhp=Math.round(c.hp*D.elit.can/100);return}
 e.kdElit=e.elite=ol;e.hp=e.maxhp=Math.round(c.hp*(ol?D.elit.can/100:1));const k=ol?1.10:1/1.10;e.obj.scale.multiplyScalar(k);}
function kdElitBitir(e){if(!e.kdElit)return;const t=Date.now()+(typeof kdServerOffset==='number'?kdServerOffset:0);kdElitBiten.set(e.huntSlot?.id,Math.floor(t/1000/Math.max(20,kdDn().elit.ara)))}

/* =================== KAYIT: INDEXEDDB (yerel depo yedekli) =================== */
let IDB=null;try{const rq=indexedDB.open('kut_oyun',1);rq.onupgradeneeded=()=>rq.result.createObjectStore('kayit');rq.onsuccess=()=>{IDB=rq.result;idbLoad()}}catch(e){}
function idbSave(){if(!IDB)return;try{P.ts=Date.now();IDB.transaction('kayit','readwrite').objectStore('kayit').put(JSON.parse(JSON.stringify(P)),'oyuncu')}catch(e){}}
function idbLoad(){try{const g=IDB.transaction('kayit').objectStore('kayit').get('oyuncu');g.onsuccess=()=>{const v=g.result;if(v&&v.ts&&(!P.ts||v.ts>P.ts+2000)&&!started){Object.assign(P,v);calc();log('Kayıt IndexedDB\'den yüklendi.','#9fd0ff')}}}catch(e){}}


/* =================== AYARLAR (oyuncu) =================== */
P.ctl=Object.assign({sens:1,zoom:1,smooth:1,clickMove:true,autoAtk:true,autoLoot:false,lootF:{gold:true,pot:true,equip:false,book:true,mat:true,rare:true,minRar:2},follow:40,dmgNums:true,names:true,aoeAim:true,impactShake:true},P.ctl||{});

/* =================== YOL BULMA: önbellekli ızgara + A* =================== */
/* NAVIGATION_MODULE */

/* =================== KARAKTER KONTROLCÜSÜ: tek emir =================== */
let CMD=null;// {k:'move'|'attack'|'npc'|'pick'|'seal', ...}
function cancelCmd(){CMD=null;mark.visible=false}
function goTo(x,z,then){const p=findPath(P.x,P.z,x,z);if(!p){log('Oraya ulaşılamıyor.','#ff8a70');showMark(x,z,true);return false}CMD={k:'move',path:p,i:0,then};return true}
function cmdAttack(e){setTarget(e);CMD={k:'attack',e,path:null,rp:0,lx:e.x,lz:e.z}}
function cmdNpc(n){if(!n)return;const path=navNpcPath(P.x,P.z,n);if(!path){cancelCmd();log('Bu kişiye ulaşılabilecek yol bulunamadı.','#b9a98a');return}CMD={k:'npc',n,path,i:0,lx:n.x,lz:n.z,rp:.7,tries:0}}
function cmdPick(o){const path=findPath(P.x,P.z,o.x,o.z);if(!path){cancelCmd();return}CMD={k:'pick',o,path,i:0}}
function followPath(c,spd,dt,stopAt=.3){if(!c.path||c.i>=c.path.length)return true;const [tx,tz]=c.path[c.i];const dx=tx-P.x,dz=tz-P.z,d=Math.hypot(dx,dz);
 const last=c.i===c.path.length-1;if(d<(last?stopAt:.23)){c.i++;return c.i>=c.path.length}
 const s=Math.min(d,spd*dt);const nx=P.x+dx/d*s,nz=P.z+dz/d*s;let moved=false;if(moveOk(P.x,P.z,nx,nz)){P.x=nx;P.z=nz;moved=true}else{if(Math.abs(nx-P.x)>.001&&moveOk(P.x,P.z,nx,P.z)){P.x=nx;moved=true}if(Math.abs(nz-P.z)>.001&&moveOk(P.x,P.z,P.x,nz)){P.z=nz;moved=true}}
 face=Math.atan2(dx,dz);c.stuck=moved?0:(c.stuck||0)+dt;if(c.stuck>.8){const end=c.path[c.path.length-1];c.retries=(c.retries||0)+1;c.path=c.retries>2?null:findPath(P.x,P.z,end[0],end[1]);c.i=0;c.stuck=0;if(!c.path){c.failed=true;return true}}return false}
function runCmd(dt){if(!CMD||dead||dash)return false;const spd=CFG.player.walk*(P.cls==='nin'&&!mount?.96:1)*(1+S.mspd/100);const atking=me&&me.an.lock>0&&me.an.cur&&/atk|kick|power|cast|kd_magic_/.test(me.an.cur.getClip().name);
 if(CMD.k==='move'){if(atking)return false;const done=followPath(CMD,spd,dt);if(done){const t=CMD.failed?null:CMD.then;if(CMD.failed)log('Yol kapalı. Başka bir noktayı seç.','#b9a98a');cancelCmd();if(t)t()}return !done}
 if(CMD.k==='attack'){const e=CMD.e;if(!e||e.dead){cancelCmd();return false}const d=d2(e),r=CMD.skillRange??pReach(e);if(d>P.ctl.follow+20){cancelCmd();log('Hedef çok uzaklaştı.','#b9a98a');return false}
  if(d>r+.2){if(atking)return false;CMD.rp-=dt;if(!CMD.path||CMD.rp<=0||Math.hypot(e.x-CMD.lx,e.z-CMD.lz)>2.5){CMD.path=findPath(P.x,P.z,e.x,e.z);if(!CMD.path){cancelCmd();return false}CMD.i=0;CMD.rp=.7;CMD.lx=e.x;CMD.lz=e.z}followPath(CMD,spd,dt,r*.6);if(CMD.failed){cancelCmd();return false}return true}
  if(atking)return false;faceTo(e);if(CMD.skillRange==null&&(P.ctl.autoAtk||keys.Space))basicAttack();return false}
 if(CMD.k==='npc'){const n=CMD.n;if(Math.hypot(P.x-n.x,P.z-n.z)<3.2){face=Math.atan2(n.x-P.x,n.z-P.z);const gear=CMD.forgeGear;cancelCmd();NPC_OPEN=n;if(gear&&(n.svc||n.id)==='demirci')kdShowForge(gear);else kdNpcKonus(n);return false}if(atking)return false;CMD.rp-=dt;if(CMD.rp<=0&&Math.hypot(n.x-CMD.lx,n.z-CMD.lz)>2){CMD.path=navNpcPath(P.x,P.z,n);CMD.i=0;CMD.lx=n.x;CMD.lz=n.z;CMD.rp=.7;if(!CMD.path){cancelCmd();return false}}const arrived=followPath(CMD,spd,dt,.35);if(arrived&&Math.hypot(P.x-n.x,P.z-n.z)>=3.2){cancelCmd();log('Bu kişiye yaklaşmak için tekrar tıkla.','#b9a98a');return false}return true}
 if(CMD.k==='pick'){const o=CMD.o;if(!o.d){cancelCmd();return false}if(Math.hypot(P.x-o.x,P.z-o.z)<loot().pickRange*.8){pickDrop(o);cancelCmd();return false}if(atking)return false;if(followPath(CMD,spd,dt,1)&&Math.hypot(P.x-o.x,P.z-o.z)>=loot().pickRange*.8){cancelCmd();return false}return true}
 return false}
let NPC_OPEN=null;// NPC'den uzaklaşınca menüleri kapat
function npcWatch(){if(!NPC_OPEN)return;if(Math.hypot(P.x-NPC_OPEN.x,P.z-NPC_OPEN.z)>9){const id=NPC_OPEN.id;NPC_OPEN=null;if(id==='demirci'){$('#wUp').hidden=true}else $('#wSys').hidden=true}}
// NPC menüleri yalnızca yanındayken
talk=function(n){CMD=null;cmdNpc(n)};
talkNear=function(){const n=NPCS.slice().sort((a,b)=>Math.hypot(P.x-a.x,P.z-a.z)-Math.hypot(P.x-b.x,P.z-b.z))[0];if(n&&Math.hypot(P.x-n.x,P.z-n.z)<8)cmdNpc(n);else log('Yakında konuşulacak kimse yok.','#b9a98a')};

/* =================== İŞARETLER: tıklama noktası, hedef halkası, alan önizleme =================== */
const mark=new THREE.Mesh(new THREE.RingGeometry(.55,.75,40),fxMat(0xf3d36a,.9));mark.rotation.x=-Math.PI/2;mark.visible=false;scene.add(mark);let markT=0;
function showMark(x,z,bad){mark.position.set(x,gY(x,z)+.08,z);mark.material.color.set(bad?0xff5040:0xf3d36a);mark.visible=true;markT=bad?.6:1}
const tRing=new THREE.Mesh(new THREE.RingGeometry(.92,1,64),new THREE.MeshBasicMaterial({color:0xff4a3a,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));tRing.rotation.x=-Math.PI/2;tRing.visible=false;scene.add(tRing);
const aoe=new THREE.Group();{const a=new THREE.Mesh(new THREE.RingGeometry(.96,1,64),fxMat(0x9fd0ff,.9));const b=new THREE.Mesh(new THREE.CircleGeometry(1,48),fxMat(0x6ab8ff,.12));a.rotation.x=b.rotation.x=-Math.PI/2;aoe.add(a,b)}aoe.visible=false;scene.add(aoe);
let AIM=null;// {i, x, z}
function tickMarks(dt){if(mark.visible){markT-=dt;const k=Math.max(0,markT);mark.scale.setScalar(.6+k*.6);mark.material.opacity=k;if(markT<=0)mark.visible=false}
 if(target&&!target.dead){const s=target.kind==='stone'?2.8:target.kind==='boss'?1.6*sizeOf(target):.9*sizeOf(target)+.2;tRing.visible=true;tRing.position.set(target.x,H(target.x,target.z)+.07,target.z);tRing.scale.setScalar(s);
  tRing.material.color.set(target.kind==='boss'?0xc040ff:target.kind==='stone'?0x6ad8ff:target.elite?0xffa030:0xff4a3a);tRing.rotation.z+=dt*.6}else tRing.visible=false}

/* =================== GİRDİ YÖNETİCİSİ =================== */
const RC=new THREE.Raycaster(),NDC=new THREE.Vector2();
function groundAt(cx,cy){NDC.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);RC.setFromCamera(NDC,camera);const o=RC.ray.origin,d=RC.ray.direction;let prev=0;
 for(let t=1;t<320;t+=1.5){const x=o.x+d.x*t,z=o.z+d.z*t,y=o.y+d.y*t;if(y<gY(x,z)){let a=prev,b=t;for(let k=0;k<10;k++){const m=(a+b)/2;const xm=o.x+d.x*m,zm=o.z+d.z*m;if(o.y+d.y*m<gY(xm,zm))b=m;else a=m}return[o.x+d.x*b,o.z+d.z*b]}prev=t}return null}
const pv=new THREE.Vector3();
// Görünür 3B gövdenin döndürülmüş sınırlarını ekrana yansıt. Tek küçük nokta yerine
// baş, gövde ve bacakların tamamı hedeflenir; küçük tilkiler için asgari piksel alanı.
function kdPickRect(e){
 const o=e.obj,b=o.userData.kdPickBounds||(e.kind==='stone'?[-2.1,0,-2.1,2.1,5.2,2.1]:[-.7,0,-.7,.7,2.4,.7]);
 o.updateWorldMatrix(true,false);
 let l=Infinity,r=-Infinity,t=Infinity,bt=-Infinity,z=0,n=0;
 for(let i=0;i<8;i++){pv.set(b[i&1?3:0],b[i&2?4:1],b[i&4?5:2]).applyMatrix4(o.matrixWorld).project(camera);
  if(pv.z<-1||pv.z>1||!Number.isFinite(pv.x+pv.y+pv.z))continue;
  const x=(pv.x*.5+.5)*innerWidth,y=(-pv.y*.5+.5)*innerHeight;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);bt=Math.max(bt,y);z+=pv.z;n++}
 if(!n||r<0||l>innerWidth||bt<0||t>innerHeight)return null;
 const x=(l+r)/2,y=(t+bt)/2,hw=Math.max(17,(r-l)/2),hh=Math.max(15,(bt-t)/2);return {x,y,hw,hh,z:z/n};
}
function kdPickScore(rect,cx,cy){if(!rect)return Infinity;const dx=Math.abs(cx-rect.x),dy=Math.abs(cy-rect.y),outside=Math.hypot(Math.max(0,dx-rect.hw),Math.max(0,dy-rect.hh));
 if(outside>12)return Infinity;
 // Önce gövdeye isabet, sonra merkez yakınlığı ve az farkla öndeki yaratık.
 return outside*2+Math.hypot(dx/rect.hw,dy/rect.hh)*12+rect.z*.6;
}
function hoverAt(cx,cy){let best=null,bd=Infinity,kind='';camera.updateMatrixWorld(true);const scr=(x,y,z)=>{pv.set(x,y,z).project(camera);if(pv.z<-1||pv.z>1)return Infinity;return Math.hypot((pv.x*.5+.5)*innerWidth-cx,(-pv.y*.5+.5)*innerHeight-cy)};
 for(const e of ents){if(e.dead||!e.obj.visible||d2(e)>90)continue;const q=kdPickRect(e);if(q&&e.korKey){q.hw=Math.max(q.hw*1.35,26);q.hh=Math.max(q.hh*1.08,34)}const d=kdPickScore(q,cx,cy)-(e.korKey?2.5:0);if(d<bd){bd=d;best=e;kind=e.kind}}
 for(const n of NPCS){const d=Math.min(scr(n.x,gY(n.x,n.z)+1.2,n.z),scr(n.x,gY(n.x,n.z)+.5,n.z));if(d<36&&d*.5<bd){bd=d*.5;best=n;kind='npc'}}
 for(const o of DROPS){if(!o.d)continue;const d=scr(o.x,gY(o.x,o.z)+.2,o.z);if(d<28&&d*.65+3<bd){bd=d*.65+3;best=o;kind='drop'}}return best?{o:best,kind}:null}
const CUR=k=>`url(assets/ui/cur_${k}.png) 3 3, ${k==='no'?'not-allowed':k==='move'?'default':'pointer'}`;
let curK='';function setCur(k){if(k!==curK){curK=k;cv.style.cursor=CUR(k)}}
let drag=null,hovT=0,hov=null,lastMove=null;
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{if(drag)return;drag={x:e.clientX,y:e.clientY,moved:0,b:e.button,id:e.pointerId};try{cv.setPointerCapture(e.pointerId)}catch(_){}
 // Sol tık basıldığı anda işler; bırakmayı beklemez, fare kaysa da kaybolmaz.
 if(e.button===0&&started&&!PAUSED)worldClick(e.clientX,e.clientY)});
cv.addEventListener('pointermove',e=>{lastMove=e;if(drag&&drag.id===e.pointerId){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;
 if(drag.moved>5&&drag.b===2){yaw-=dx*.006*P.ctl.sens;pitch=clamp(pitch+dy*.005*P.ctl.sens,.05,1.3)}}});
cv.addEventListener('pointerup',e=>{const d=drag;drag=null;try{cv.releasePointerCapture(e.pointerId)}catch(_){}if(!d||d.moved>5||!started)return;
 if(d.b===2){if(AIM){AIM=null;aoe.visible=false}else if(!dead&&!PAUSED&&!kdPetPick(e.clientX,e.clientY))kdSocialPick?.(e.clientX,e.clientY);return}});
cv.addEventListener('wheel',e=>{e.preventDefault();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?800:1);distT=clamp(distT*Math.exp(clamp(delta/100,-3,3)*.12*P.ctl.zoom),6,24)},{passive:false});
function worldClick(cx,cy){if(dead)return;
 if(AIM){const g=groundAt(cx,cy);if(g){castAim(AIM.i,g[0],g[1])}return}
 const h=hoverAt(cx,cy);
 if(!h&&kdSocialPick?.(cx,cy))return; // oyuncuya sol tık da menüyü açar
 if(h){if(h.kind==='npc'){talk(h.o);return}if(h.kind==='drop'){cmdPick(h.o);return}cmdAttack(h.o);return}
 if(!P.ctl.clickMove)return;const g=groundAt(cx,cy);if(!g)return;kdClickFree();if(goTo(g[0],g[1]))showMark(g[0],g[1]);setTarget(null)}
// Yere tıklamak, tuşla yürümek gibi süren normal vuruşu hemen bırakır.
function kdClickFree(){const an=me?.an;if(!an||an.kdDown||kdWarSequence||kdDevRush||!/atk|volley/.test(kdFlowClip()))return;ATK.on=false;ATK.chain=null;an.lock=0;atkCd=Math.min(atkCd,.15);kdFanQueuedUntil=-Infinity}
function tickHover(dt){hovT-=dt;if(hovT>0||!lastMove||drag)return;hovT=.07;
 if(AIM){const g=groundAt(lastMove.clientX,lastMove.clientY);if(g){AIM.x=g[0];AIM.z=g[1];const s=skStat(AIM.i);aoe.visible=true;aoe.position.set(g[0],gY(g[0],g[1])+.1,g[1]);aoe.scale.setScalar(s.radius);const far=Math.hypot(g[0]-P.x,g[1]-P.z)>AIM_RANGE;aoe.children[0].material.color.set(far?0xffb060:0x9fd0ff)}setCur('aim');return}
 hov=hoverAt(lastMove.clientX,lastMove.clientY);if(!hov){setCur('move');return}
 setCur(hov.kind==='npc'?(hov.o.id==='tuccar'?'shop':'talk'):hov.kind==='drop'?'grab':hov.kind==='boss'?'boss':hov.kind==='stone'?'seal':'atk')}
// klavye: hareket tuşu tüm otomatik emirleri iptal eder
addEventListener('keydown',e=>{if(typing(e)||!started)return;if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))cancelCmd();if(e.code==='Escape'){cancelCmd();if(AIM){AIM=null;aoe.visible=false}}});
// Tab: yakındaki düşmanlar arasında dolaş
let tabI=0;function tabTarget(){const l=ents.filter(e=>!e.dead&&e.obj.visible&&d2(e)<35).sort((a,b)=>d2(a)-d2(b));if(!l.length)return;tabI=(tabI+1)%l.length;if(target&&l[tabI]===target)tabI=(tabI+1)%l.length;setTarget(l[tabI])}

/* =================== İSİM VE CAN GÖSTERGELERİ (havuzlu) =================== */
const NP=[];for(let i=0;i<22;i++){const el=document.createElement('div');el.className='np';el.innerHTML='<span></span><i><b></b></i>';$('#lootL').appendChild(el);NP.push({el,n:el.firstChild,b:el.querySelector('b'),i:el.querySelector('i'),e:null,txt:''})}
function tickNames(){if(frameN%2)return;const w=innerWidth,h=innerHeight;let k=0;
 if(P.ctl.names){const l=ents.filter(e=>!e.dead&&e.obj.visible&&d2(e)<38);if(target&&!target.dead&&!l.includes(target))l.push(target);l.sort((a,b)=>d2(a)-d2(b));
  for(const e of l){if(k>=NP.length)break;const c=cfgOf(e);const s=sizeOf(e),hy=e.obj.userData.h?e.obj.userData.h+.9:e.kind==='stone'?5.6:e.kind==='boss'?2.75*s:2.65*s;tv.set(e.x,H(e.x,e.z)+hy,e.z).project(camera);if(tv.z>1)continue;
   const p=NP[k++];const cls='np '+(e.kind==='boss'?'boss':e.kind==='stone'?'seal':e.elite?'elite':e.state==='chase'?'aggr':'')+(e===target?' sel':'');if(p.el.className!==cls)p.el.className=cls;
   const txt=`Sv.${c.lvl} ${e.elite?'Elit ':''}${c.name}`;if(p.txt!==txt){p.n.textContent=txt;p.txt=txt}const f=e.hp/e.maxhp;p.i.style.display=(f<1||e===target)?'':'none';p.b.style.width=(f*100).toFixed(1)+'%';
   p.el.style.display='';p.el.style.transform=`translate(${((tv.x*.5+.5)*w)|0}px,${((-tv.y*.5+.5)*h)|0}px) translate(-50%,-100%)`}}
 for(;k<NP.length;k++)if(NP[k].el.style.display!=='none')NP[k].el.style.display='none'}

/* =================== VFX MOTORU =================== */
const VQ=()=>Q.name==='Düşük'?.45:Q.name==='Orta'?.7:1;// kaliteye göre yoğunluk
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const TX={
 soft:canvasTex(64,64,(x,w)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}),
 arc:canvasTex(256,32,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.7,'rgba(255,255,255,.65)');g.addColorStop(1,'#fff');x.fillStyle=g;x.fillRect(0,0,w,h);const v=x.createLinearGradient(0,0,0,h);v.addColorStop(0,'rgba(0,0,0,1)');v.addColorStop(.5,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,1)');x.globalCompositeOperation='destination-out';x.fillStyle=v;x.fillRect(0,0,w,h)}),
 crack:canvasTex(256,256,(x)=>{x.strokeStyle='#fff';x.lineCap='round';const br=(px,py,a,l,wd,d)=>{if(d>5||l<6)return;const nx=px+Math.cos(a)*l,ny=py+Math.sin(a)*l;x.lineWidth=wd;x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();br(nx,ny,a+R(-.5,.5),l*.72,wd*.7,d+1);if(Math.random()<.5)br(nx,ny,a+R(-1.2,1.2),l*.55,wd*.6,d+1)};for(let i=0;i<9;i++)br(128,128,i/9*6.283+R(-.2,.2),R(26,40),5,0)}),
 glyph:canvasTex(256,256,(x)=>{x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.arc(128,128,118,0,7);x.stroke();x.lineWidth=2;x.beginPath();x.arc(128,128,100,0,7);x.stroke();for(let i=0;i<12;i++){const a=i/12*6.283;x.save();x.translate(128+Math.cos(a)*109,128+Math.sin(a)*109);x.rotate(a);x.beginPath();x.moveTo(-5,-5);x.lineTo(5,0);x.lineTo(-5,5);x.moveTo(0,-6);x.lineTo(0,6);x.stroke();x.restore()}
  x.lineWidth=3;for(let i=0;i<6;i++){const a=i/6*6.283;x.beginPath();x.moveTo(128+Math.cos(a)*60,128+Math.sin(a)*60);x.lineTo(128+Math.cos(a+2.094)*60,128+Math.sin(a+2.094)*60);x.stroke()}})};
const vMat=(map,col,op=1)=>poolMat(map,col,op);
const GEO={plane:new THREE.PlaneGeometry(1,1),arc:new THREE.RingGeometry(.75,1,48,1,0,2.4),disc:new THREE.CircleGeometry(1,48)};
// yere yatırılmış doku (çatlak, glif, yanık)
function decal(x,z,tex,col,size,life,op=.9,spin=0){const m=new THREE.Mesh(GEO.plane,vMat(tex,col,op));m.rotation.x=-Math.PI/2;m.position.set(x,gY(x,z)+.06,z);m.scale.setScalar(size);addFx(m,life,(f,k)=>{m.material.opacity=op*(k<.15?k/.15:1-Math.max(0,(k-.5)/.5));m.rotation.z+=spin/60})}
// kavisli kılıç hilali
function slashArc(x,y,z,rotY,r,col,life=.28,tilt=0,sweep=2.4){const m=new THREE.Mesh(GEO.arc,vMat(TX.arc,col,1));m.position.set(x,y,z);m.rotation.set(-Math.PI/2+tilt,0,rotY);m.scale.setScalar(r);
 addFx(m,life,(f,k)=>{m.rotation.z=rotY-sweep*.5+k*sweep;m.material.opacity=1-k*k;m.scale.setScalar(r*(1+k*.15))})}
// parlak çakma noktası
function flash(x,y,z,col,size,life=.18){const m=new THREE.Mesh(GEO.plane,vMat(TX.soft,col,1));m.position.set(x,y,z);m.scale.setScalar(size);addFx(m,life,(f,k)=>{m.quaternion.copy(camera.quaternion);m.scale.setScalar(size*(1+k));m.material.opacity=1-k})}
// yıldırım: kırıklı yol boyunca ince silindirler
const boltGeo=new THREE.CylinderGeometry(.06,.06,1,5,1,true);boltGeo.translate(0,.5,0);
function bolt(x,z,h,col){const g=new THREE.Group();let px=x+R(-1.5,1.5),py=gY(x,z)+h,pz=z+R(-1.5,1.5);const n=8;const gy=gY(x,z);
 for(let i=1;i<=n;i++){const t=i/n;const nx=lerp(px,x,t)+(i<n?R(-.8,.8):0),ny=lerp(gy+h,gy,t),nz=lerp(pz,z,t)+(i<n?R(-.8,.8):0);const a=new THREE.Vector3(px,py,pz),b=new THREE.Vector3(nx,ny,nz);const m=new THREE.Mesh(boltGeo,vMat(null,col,1));m.position.copy(a);m.scale.set(1,a.distanceTo(b),1);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());g.add(m);px=nx;py=ny;pz=nz}
 scene.add(g);fx.push({mesh:g,life:.32,t:0,upd:(f,k)=>{g.children.forEach(c=>c.material.opacity=(1-k)*(Math.random()<.3?.4:1))}});flash(x,gY(x,z)+.4,z,col,4,.25)}
// tek, havuzlu dinamik ışık
const vLight=new THREE.PointLight(0xffffff,0,14,2);scene.add(vLight);let vLT=0;function lightBurst(x,y,z,col,i=30,t=.3){vLight.position.set(x,y,z);vLight.color.set(col);vLight.intensity=i;vLT=t}
function tickVLight(dt){if(vLT>0){vLT-=dt;vLight.intensity*=.86;if(vLT<=0)vLight.intensity=0}}

/* ---- silah izi (şerit) ---- */
const TRN=14;const trailGeo=new THREE.BufferGeometry();trailGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(TRN*2*3),3));trailGeo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(TRN*2*2),2));
{const idx=[];for(let i=0;i<TRN-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}trailGeo.setIndex(idx);const uv=trailGeo.attributes.uv;for(let i=0;i<TRN;i++){uv.setXY(i*2,i/(TRN-1),0);uv.setXY(i*2+1,i/(TRN-1),1)}}
const trailMat=vMat(canvasTex(64,16,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'#fff');x.fillStyle=g;x.fillRect(0,0,w,h)}),0xcfe6ff,.85);
const trail=new THREE.Mesh(trailGeo,trailMat);trail.frustumCulled=false;trail.visible=false;scene.add(trail);const TP=[];let trailOn=0;
const _a=new THREE.Vector3(),_b=new THREE.Vector3();
function bladePts(){if(!HAND||!FIT||(P.cls==='war'&&!wHold))return null;if(wHold?.userData.bladeEnd){wHold.updateWorldMatrix(true,false);const a=wHold.userData.bladeAxis||new THREE.Vector3(0,1,0);return[wHold.localToWorld(a.clone().multiplyScalar(wHold.userData.bladeStart)),wHold.localToWorld(a.clone().multiplyScalar(wHold.userData.bladeEnd))]}let len=FIT.len;if(wHold)len=wHold.children[0].userData.len;const base=FIT.grip.clone().addScaledVector(FIT.dir,len*.22),tip=FIT.grip.clone().addScaledVector(FIT.dir,len*.98);
 if(wHold){const ws=new THREE.Vector3();HAND.getWorldScale(ws);base.copy(FIT.grip).addScaledVector(FIT.dir,len*.22/ws.x);tip.copy(FIT.grip).addScaledVector(FIT.dir,len*.98/ws.x)}HAND.updateWorldMatrix(true,false);return[HAND.localToWorld(base),HAND.localToWorld(tip)]}
let trailHolder=null;
function tickTrail(dt){TP.length=0;trail.visible=false;trailOn=0}

/* ---- yetenek kademesine göre efektler ---- */
const STG_COL=[0xfff0ed,0xa3caff,0xffce58,0xff976b];
function chestPos(){return[P.x,P.y+1.2,P.z]}
basicAttack=function(){if(atkCd>0||dead||dash)return;let t=target&&!target.dead?target:null;if(!t||d2(t)>reach(t)+.5){const n=nearest(5.5);if(n&&d2(n)<=reach(n)+.5){t=n;setTarget(n)}}
 if(!t)return;if(d2(t)>reach(t)+.5)return;faceTo(t);const sp=1+S.aspd/100;atkCd=CFG.player.atkSpeed/sp*1.35;
 if(now-comboT>1.4)combo=0;const seq=[['atk1',.22,-.4],['atk2',.26,.5],['atk3',.3,0]];const s=seq[combo%3];combo++;comboT=now;const heavy=combo%3===0;if(me)me.an.once(s[0],1.45*sp);
 later(s[1]/sp,()=>{if(t.dead||d2(t)>reach(t)+1.2)return;hurtEnt(t,heavy?1.25:1);const hy=t.kind==='stone'?2:1.2*sizeOf(t);slashArc(t.x,H(t.x,t.z)+hy,t.z,face+Math.PI/2,1.1+sizeOf(t)*.3,0xffffff,.2,s[2]);
  if(heavy){flash(t.x,H(t.x,t.z)+hy,t.z,0xffe0b0,1.6);lightBurst(t.x,H(t.x,t.z)+hy,t.z,0xffd0a0,12,.15)}swing()})};
skill=function(i){if(dead||i>3)return;const s=skStat(i);if(cds[i]>0)return;if(P.mp<s.mp){log('Yeterli MP yok','#9fd0ff');return}
 if(i===3&&P.ctl.aoeAim&&!AIM){AIM={i,x:P.x,z:P.z};aoe.visible=true;log('Hedef alanı seç: sol tık uygula, sağ tık veya Esc iptal.','#9fd0ff');return}
 if(i===1)cancelCmd();P.mp-=s.mp;cds[i]=s.cd;const st=stageOf(skLv(i)),col=STG_COL[st],q=VQ();pop(P.x,P.y+3,P.z,s.name,'sk');
 if(i===0){if(me)me.an.once('atk3',1.6);const [x,y,z]=chestPos();lightBurst(x,y,z,col,6,.25);
  later(.32,()=>{const n=Math.round((2+st)*q);for(let k=0;k<n;k++)later(k*.05,()=>slashArc(P.x,P.y+.7+k*.18,P.z,face+k*2.1,s.radius*(.55+k*.08),k%2?col:0xffffff,.35,R(-.25,.25),3.6));
   ringFx(P.x,P.y+.3,P.z,s.radius,col,.4);if(st>=2)decal(P.x,P.z,TX.crack,0xffd8a0,s.radius*1.6,1.6,.7);if(st>=3){flash(P.x,P.y+1,P.z,col,s.radius*.9,.3);lightBurst(P.x,P.y+1.5,P.z,col,30,.3)}
   inR(P.x,P.z,s.radius).forEach(e=>hurtEnt(e,s.mult));sfxSkill(0,st)})}
 if(i===1){const fx_=Math.sin(face),fz=Math.cos(face);dash={dx:fx_,dz:fz,left:s.dist,hit:new Set(),s,st};if(me)me.an.once('run',2.2,.05);sfxSkill(1,st)}
 if(i===2){shield=s.dur;if(me)me.an.once('block',1);decal(P.x,P.z,TX.glyph,col,4.5,1.4,.9,2.5);shieldFx.material.color.set(col);flash(P.x,P.y+1.2,P.z,col,3.5,.35);lightBurst(P.x,P.y+1.5,P.z,col,18,.4);sfxSkill(2,st);log(`${s.name}: ${s.dur.toFixed(0)} sn boyunca %${s.reduce} hasar azaltma`,'#9fd0ff')}
 if(i===3)castAim(3,P.x+Math.sin(face)*6,P.z+Math.cos(face)*6,true)};
const AIM_RANGE=22;
function castAim(i,x,z,direct){const s=skStat(i);if(!direct){if(cds[i]>0||P.mp<s.mp){AIM=null;aoe.visible=false;return}const d=Math.hypot(x-P.x,z-P.z);
  if(d>AIM_RANGE){const tx=x,tz=z;goTo(x-(x-P.x)/d*(AIM_RANGE-2),z-(z-P.z)/d*(AIM_RANGE-2),()=>castAim(i,tx,tz));AIM=null;aoe.visible=false;return}
  AIM=null;aoe.visible=false;cancelCmd();P.mp-=s.mp;cds[i]=s.cd}
 const st=stageOf(skLv(i)),col=STG_COL[st],q=VQ();face=Math.atan2(x-P.x,z-P.z);if(me)me.an.once('power',1.2);pop(P.x,P.y+3,P.z,s.name,'sk');
 decal(x,z,TX.glyph,0x9fd0ff,s.radius*2.1,1.3,.8,-1.5);ringFx(x,gY(x,z)+.3,z,s.radius,0x9fd0ff,.9);sfxSkill(3,st);
 later(.85,()=>{const n=Math.round((4+st*2)*q);for(let k=0;k<n;k++)later(k*.045,()=>{const a=R(0,6.283),r=Math.sqrt(Math.random())*s.radius;bolt(x+Math.cos(a)*r,z+Math.sin(a)*r,R(14,22),k%3?0xbfe0ff:col)});
  lightBurst(x,gY(x,z)+4,z,0xbfe0ff,60,.45);ringFx(x,gY(x,z)+.4,z,s.radius,0xffffff,.5);if(st>=1)decal(x,z,TX.crack,0x9fd0ff,s.radius*1.9,2.2,.75);
  inR(x,z,s.radius).forEach(e=>hurtEnt(e,s.mult))})}
// Hücum bitişi: varolan dash mantığı sonunda çağrılır
function dashImpact(s,st){const col=STG_COL[st];ringFx(P.x,gY(P.x,P.z)+.4,P.z,s.radius*1.3,col,.45);flash(P.x,P.y+1,P.z,col,3,.25);sparkFx(P.x,P.y+.4,P.z,col,Math.round(10*VQ()));if(st>=2)decal(P.x,P.z,TX.crack,0xffc080,s.radius*2,1.4,.7);lightBurst(P.x,P.y+1,P.z,col,25,.25)}
let dashTrailT=0;function tickDashFx(dt){if(!dash||dash.at)return;dashTrailT-=dt;if(dashTrailT<=0){dashTrailT=.03;flash(P.x,P.y+1,P.z,STG_COL[dash.st||0],1.2,.3)}}

/* =================== SESLER (kategori, önbellek, sınır, konum) =================== */
const SND={buf:{},list:{},live:0,max:14};
async function loadSnd(cat,files){SND.list[cat]=[];for(const f of files){try{const r=await cachedFetch('assets/sfx/'+f);if(!r.ok)continue;const ab=await r.arrayBuffer();SND.list[cat].push(ab);if(/^(gem|stonehit|blade|chain|chest|coin|book|pick)$/.test(cat))SND.list["ui_al_"+cat]=SND.list[cat];
 if(/^(gem|coin2|chain|blade|wood|metal|kirik|chest|fire)$/.test(cat))SND.list["ui_is_"+cat]=SND.list[cat];
 // Split natural takes by character, without downloading a file twice.
 if(/^nida_[ek]$/.test(cat)){
  const bank=(cat==='nida_e'?['war','mag']:['nin','spi'])[files.indexOf(f)<2?0:1];
  (SND.list['nida_'+bank]??=[]).push(ab);
  if(bank==='nin'||bank==='war')SND.list['nida_'+bank+'_'+(files.indexOf(f)+1)]=[ab]
 }
 if(/^aci_[ek]$/.test(cat))(SND.list['olum_'+cat.at(-1)]??=[]).push(ab)}catch(e){}}}
function playSnd(cat,x,z,vol=1,rate=1,listener=null){if(!AC)return false;const L=SND.list[cat];if(!L||!L.length)return false;const voice=/^(nida_|effort_|aci_|olum_)/.test(cat),own=voice&&x===undefined;
 if(SND.live>=SND.max+(own?2:0))return true;
 // Avoid the last two takes where the pool allows it.
 SND.son??={};const recent=SND.son[cat]??=[];
 const choices=L.map((_,i)=>i).filter(i=>!recent.includes(i));
 const k=choices[RI(0,choices.length-1)]??0;
 recent.unshift(k);recent.length=Math.min(recent.length,2,L.length-1);
 const seq=own?(SND.nidaId=(SND.nidaId||0)+1):0;
 // Capture the local listener before a remote player's temporary context or
 // asynchronous audio decoding can change P. Respect both sound sliders.
 const lx=listener?.x??P.x,lz=listener?.z??P.z,lyaw=yaw;
 const go=b=>{try{if(own&&(seq!==SND.nidaId||P.opt?.nida===false||(dead&&!cat.startsWith('olum_')))||SND.live>=SND.max+(own?2:0))return;
  let v=vol*(typeof VOL==='undefined'?1:clamp(VOL.master??1,0,1)*clamp(VOL.sfx??1,0,1))*(typeof kdSesPay==='function'?kdSesPay(cat,listener):1);
  if(x!==undefined){const d=Math.hypot(x-lx,z-lz);v*=clamp(1-d/45,0,1)}
  if(v<=.005)return;
  const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=rate*(voice?(/_(nin|mag|war)(_|$)/.test(cat)?1:R(.993,1.007)):R(.955,1.045));const g=AC.createGain();
  g.gain.value=v*.7*(voice?R(.95,1.04):1);const pn=AC.createStereoPanner?AC.createStereoPanner():null;
  if(pn&&x!==undefined){const ang=Math.atan2(x-lx,z-lz)-(lyaw+Math.PI);pn.pan.value=clamp(-Math.sin(ang),-1,1)*.7;s.connect(g);g.connect(pn);pn.connect(AC.destination)}else{s.connect(g);g.connect(AC.destination)}
  if(own){
   const last=SND.nida,t=AC.currentTime;
   if(last){last.g.gain.setTargetAtTime(0,t,.009);try{last.s.stop(t+.04)}catch{}}
   SND.nida={s,g}
  }
  s.onended=()=>{SND.live--;if(own&&SND.nida?.s===s)SND.nida=null};s.start();SND.live++}catch(e){}};
 const key=cat.replace(/^ui_(al|is)_/,'')+k;
 if(SND.buf[key])go(SND.buf[key]);
 else{
  SND.pending??={};
  if(SND.pending[key])SND.pending[key].push(go);
  else{
   SND.pending[key]=[go];
   AC.decodeAudioData(L[k].slice(0),b=>{
    SND.buf[key]=b;const waiting=SND.pending[key];delete SND.pending[key];
    for(const play of waiting)play(b)
   },()=>{delete SND.pending[key]})
  }
 }
 return true}
function swing(){playSnd('swing',undefined,undefined,.55)||tone(R(300,380),.07,'triangle',.02)}
function sfxSkill(i,st){const ok=playSnd(i===3?'shatter':i===2?'magic':'swing',undefined,undefined,.8);if(!ok){if(i===0)[220,330].forEach((f,k)=>tone(f,.18,'sawtooth',.03,k*.06));if(i===1)tone(160,.3,'sawtooth',.04);if(i===2)[523,784,1046].forEach((f,k)=>tone(f,.25,'sine',.03,k*.07));if(i===3)[90,70].forEach((f,k)=>tone(f,.6,'sawtooth',.05,.85+k*.1))}}
function optsHTML(){const c=P.ctl;const cb=(k,l,o=c,g='ctl')=>`<label class="chk"><input type="checkbox" data-opt="${g}.${k}" ${o[k]?'checked':''}> ${l}</label>`;
 const rg=(k,l,a,b,st,o=c,g='ctl')=>`<label class="chk">${l} <input type="range" min="${a}" max="${b}" step="${st}" value="${o[k]}" data-opt="${g}.${k}"> <b>${o[k]}</b></label>`;
 return`<h4>Fare ve kamera</h4>${rg('sens','Fare hassasiyeti',.3,2.5,.1)}${rg('zoom','Yakınlaştırma hızı',.3,3,.1)}${rg('follow','Hedef takip mesafesi (m)',15,80,5)}${cb('clickMove','Tıklayarak hareket')}${cb('autoAtk','Hedefe tıklayınca otomatik saldırı')}
 <h4>Savaş ve ekran</h4>${cb('impactShake','Darbe sarsıntısı')}${cb('dmgNums','Hasar rakamlarını göster')}${cb('names','Yaratık isimlerini göster')}${cb('autoPot','Otomatik HP iksiri',P.opt,'opt')}${rg('autoPct','Otomatik iksir eşiği %',15,70,5,P.opt,'opt')}
 <h4>Otomatik toplama</h4>${cb('autoLoot','Yakındaki eşyaları otomatik topla')}${[['gold','Akçe'],['pot','İksir'],['equip','Ekipman'],['book','Beceri kitabı'],['mat','Malzeme'],['rare','Nadir eşyalar']].map(([k,l])=>cb(k,l,c.lootF,'lf')).join('')}
 <p class="note">Kısayollar: W A S D hareket · sol tık yürü, saldır, konuş, topla · sağ tık sürükle kamera · 1-4 yetenek · Q iksir · Z topla · E konuş · Ctrl+G bineğe bin/in · X binek gösterisi · Tab hedef değiştir · I U K L J G O pencereler · Esc iptal</p>`}
document.addEventListener('input',e=>{const p=e.target.dataset&&e.target.dataset.opt;if(!p)return;const [g,k]=p.split('.');const o=g==='ctl'?P.ctl:g==='opt'?P.opt:P.ctl.lootF;o[k]=e.target.type==='checkbox'?e.target.checked:parseFloat(e.target.value);const b=e.target.parentNode.querySelector('b');if(b)b.textContent=o[k];save()});
// otomatik toplama (filtreli)
let alT=0;function tickAutoLoot(dt){if(!P.ctl.autoLoot||dead)return;alT-=dt;if(alT>0)return;alT=.4;const f=P.ctl.lootF;
 for(const o of DROPS){if(!o.d||Math.hypot(o.x-P.x,o.z-P.z)>loot().pickRange)continue;const d=o.d;const ok=d.kind==='gold'?f.gold:d.kind==='pot'?f.pot:d.kind==='item'?(f.equip||(f.rare&&d.it.r>=f.minRar)):d.kind==='mat'?(MATDEF[d.id].book!==undefined?f.book:f.mat):f.mat;if(ok){pickDrop(o);break}}}

/* ---- shader ön derleme: bütün efekt materyalleri bir kez çizilir, sonra havuza döner ---- */
function warmFx(){const g=new THREE.Group();const add=m=>{const x=new THREE.Mesh(GEO.plane,m);x.position.copy(camera.position).add(new THREE.Vector3(0,-500,0));g.add(x)};
 for(const t of [null,TX.soft,TX.arc,TX.crack,TX.glyph,trailMat.map,RUNE||runeTex()])add(poolMat(t,0xffffff,0));add(new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,transparent:true}));
 scene.add(g);try{renderer.compile(scene,camera)}catch(e){}scene.remove(g);releaseMats(g)}
function warmAudio(){
 if(!AC)return;
 for(const cat in SND.list){
  // yaratık, balık ve öteki sınıf sesleri ilk çalındığında açılır (playSnd bekletir); girişte altı yüz ses birden çözülmez
  if(/^(ui_(al|is)_|hy_|ay_|sv_|olta_)/.test(cat))continue;
  SND.list[cat].forEach((ab,k)=>{
   const key=cat+k;SND.pending??={};
   if(!ab||SND.buf[key]||SND.pending[key])return;
   SND.pending[key]=[];
   AC.decodeAudioData(ab.slice(0),b=>{
    SND.buf[key]=b;const waiting=SND.pending[key];delete SND.pending[key];
    for(const play of waiting)play(b)
   },()=>{delete SND.pending[key]})
  })
 }
}
/* ---- son güvenli nokta: haritadan düşme / sıkışma koruması ---- */
let safeT=0;const SAFEP={x:0,z:0,ok:false};
function tickSafe(dt){if(dead)return;safeT-=dt;const region=navRegion(P.x,P.z);
 if(walkable(P.x,P.z)){if(safeT<=0||SAFEP.region!==region){SAFEP.x=P.x;SAFEP.z=P.z;SAFEP.region=region;SAFEP.ok=true;safeT=1}return}
 if(dash)return;const safe=region&&SAFEP.ok&&SAFEP.region===region&&walkable(SAFEP.x,SAFEP.z)?[SAFEP.x,SAFEP.z]:region?navNearest(P.x,P.z,12):null;
 const fallback=[SPAWN.x,SPAWN.z],p=safe||navNearest(...fallback,12)||fallback;
 P.x=p[0];P.z=p[1];P.y=gY(P.x,P.z);cancelCmd();if(me)me.obj.position.set(P.x,P.y,P.z);SAFEP.ok=true;SAFEP.x=P.x;SAFEP.z=P.z;SAFEP.region=navRegion(P.x,P.z);safeT=1}

/* =================== GERÇEK SES KÜTÜPHANESİ (Kenney, CC0) =================== */
(async()=>{try{const r=await cachedFetch('assets/sfx/index.json');const idx=await r.json();for(const [cat,files] of Object.entries(idx))loadSnd(cat,files)}catch(e){}})();
{const t0={...sfx};
 sfx.hit=()=>{playSnd('hit',undefined,undefined,.7)||t0.hit()};
 sfx.crit=()=>{playSnd('metal',undefined,undefined,.8)||t0.crit();playSnd('hit',undefined,undefined,.6)};
 sfx.drop=()=>{playSnd('loot',undefined,undefined,.6)||t0.drop()}}
let stepT=0,kdFootfall=-1;function tickSteps(dt,mv){
 if(!mv||dead){stepT=0;kdFootfall=-1;return}
 const a=me?.an?.cur,c=a?.getClip();
 if(!mount&&c?.userData?.kdBodyGait&&c.userData.kdGaitVersion===2){
  const beat=Math.floor(((a.time/c.duration)%1)*2);if(beat!==kdFootfall){kdFootfall=beat;playSnd(inSafe()?'step_stone':'step_grass',undefined,undefined,P.cls==='spi'?.14:.28)}return;
 }
 kdFootfall=-1;stepT-=dt;if(stepT<=0){const walk=keys.ShiftLeft||keys.ShiftRight;stepT=walk?.55:.34;playSnd(inSafe()?'step_stone':'step_grass',undefined,undefined,.28)}
}

/* ---------- HUD ---------- */
const HOT=[{k:'1',c:'#c08a2a'},{k:'2',c:'#c0552a'},{k:'3',c:'#2a7ac0'},{k:'4',c:'#6a4ad0'},{k:'Q',c:'#b02a2a'}];
function renderHot(){$('#hot').innerHTML=HOT.map((h,i)=>{const n=i<4?CFG.skills[i].name:'İksir';return`<div class="hk" data-h="${i}" style="--c:${h.c}"><b>${h.k}</b>${esc(n)}</div>`}).join('')}
$('#hot').addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(!b)return;const i=+b.dataset.h;if(i<4)skill(i);else potion()});
function updHud(){$('#lv').textContent=P.lvl;$('#hpb').style.width=P.hp/S.hp*100+'%';$('#hpt').textContent=`HP ${fmt(P.hp)} / ${fmt(S.hp)}`;$('#mpi').style.width=P.mp/S.mp*100+'%';$('#mpt').textContent=`MP ${fmt(P.mp)} / ${fmt(S.mp)}`;
 $('#gold').textContent=`${fmt(P.gold)} akçe · İksir ${P.pot} · Saldırı ${fmt(S.atk)} · Savunma ${fmt(S.def)}${god?' · ÖLÜMSÜZ':''}`;
 const n=need(P.lvl);$('#xpi').style.width=P.exp/n*100+'%';$('#xpt').textContent=`TP ${fmt(P.exp)} / ${fmt(n)} (%${(P.exp/n*100).toFixed(1)})`;
 const els=$('#hot').children;for(let i=0;i<SKN&&els[i];i++){const ci=i;els[i].style.setProperty('--cd',cds[ci]>0?cds[ci]/skStat(ci).cd*100:0)}
 if(els[SKN])els[SKN].style.setProperty('--cd',potCd>0?potCd*100:0);if(target&&(target.dead||d2(target)>70))setTarget(null);if(target)updTF();
 kdMapReadout(zoneName(),P.x,P.z,fpsV)}
// Harita modülleri her karede #pos alanına rota ekler. Eski metni sıfırla, FPS ayrı kalsın.
function kdMapReadout(region,x,z,fps,nowMs=Date.now()){
 const set=(id,v)=>{const e=$(id);if(e.textContent!==v)e.textContent=v};
 set('#kdArea',region);set('#kdXZ',Math.round(x)+', '+Math.round(z));set('#pos','');set('#kdFps',fps+' FPS');
 const clock=$('#kdTime'),sec=Math.floor(nowMs/1000);
 if(clock.kdSecond===sec)return;
 clock.kdSecond=sec;
 const d=new Date(nowMs),two=n=>String(n).padStart(2,'0');
 clock.textContent=[d.getHours(),d.getMinutes(),d.getSeconds()].map(two).join(':');
 const date=two(d.getDate())+'.'+two(d.getMonth()+1)+'.'+d.getFullYear();
 set('#kdDate',date);clock.title='Cihazın yerel saati · '+date
}
function zoneName(){return yelkorLandName(P.x,P.z)}
const mm=$('#mmc').getContext('2d');
function drawMini(){const W=180,sc=W/2/120/KDMZ;mm.clearRect(0,0,W,W);mm.save();mm.beginPath();mm.arc(90,90,90,0,7);mm.clip();mm.fillStyle='#22351d';mm.fillRect(0,0,W,W);
 const vx=90+(SAFE.x-P.x)*sc,vz=90+(SAFE.z-P.z)*sc;mm.fillStyle='#9c8a5e';mm.beginPath();mm.arc(vx,vz,SAFE.r*sc,0,7);mm.fill();mm.strokeStyle='#3d7fb0';mm.lineWidth=4;mm.beginPath();for(let z=-320;z<=320;z+=20){const x=90+(riverX(z)-P.x)*sc,y=90+(z-P.z)*sc;z===-320?mm.moveTo(x,y):mm.lineTo(x,y)}mm.stroke();
 for(const r of YELKOR_ROADS){mm.strokeStyle='#c3a579';mm.lineWidth=r.width*sc*2;mm.beginPath();r.points.forEach(([x,z],i)=>{const a=90+(x-P.x)*sc,b=90+(z-P.z)*sc;i?mm.lineTo(a,b):mm.moveTo(a,b)});mm.stroke()}
 for(const n of NPCS){if(n.guard)continue;const x=90+(n.x-P.x)*sc,y=90+(n.z-P.z)*sc;if(x<0||x>180||y<0||y>180)continue;mm.fillStyle=n.id==='seyis0'?'#f5ba59':'#c7e8a8';mm.beginPath();mm.arc(x,y,2.2,0,7);mm.fill()}
 for(const e of ents){if(e.dead)continue;const x=90+(e.x-P.x)*sc,y=90+(e.z-P.z)*sc;if(x<-5||x>185||y<-5||y>185)continue;
  mm.fillStyle=e.kind==='boss'?'#ffcc33':e.kind==='stone'?'#c59bff':'#e5533d';const r=e.kind==='boss'?5:e.kind==='stone'?3.5:1.8;mm.beginPath();mm.arc(x,y,r,0,7);mm.fill()}

 mm.translate(90,90);mm.rotate(-face+Math.PI);mm.fillStyle='#fff';mm.beginPath();mm.moveTo(0,-7);mm.lineTo(5,6);mm.lineTo(-5,6);mm.closePath();mm.fill();mm.restore()}

/* ---------- PENCERELER ---------- */
let sel=null;const getSel=()=>!sel?null:sel.src==='eq'?P.eq[sel.slot]||null:P.inv[sel.i]||null;
function toggleWin(id){if(id==='wSk'||id==='wChar'){kdCharToggle(id==='wSk'?'skills':'status');return}const w=$('#'+id);w.hidden=!w.hidden;if(!w.hidden)renderWin(id);}
function closeAll(){['wInv','wUp','wAdm','wSk','wChest','wSys','wChar'].forEach(i=>$('#'+i).hidden=true);$('#tip').hidden=true}
function renderWin(id){if(id==='wChar')kdRenderCharacter(true);if(id==='wInv')renderInv();if(id==='wUp')renderUp();if(id==='wAdm')renderAdm()}
function refreshWins(){renderSysBody();if(!$('#wChar').hidden)kdRenderCharacter(true);['wInv','wUp'].forEach(i=>{if(!$('#'+i).hidden)renderWin(i)})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b){toggleWin(b.dataset.w);return}if(e.target.closest('[data-close]')){const win=e.target.closest('.win');win.hidden=true;if(win.id==='wChar')$('#wSk').hidden=true;$('#tip').hidden=true}});
$('#helpB').onclick=()=>{$('#intro').hidden=false};
const isSel=(src,k)=>sel&&sel.src===src&&(src==='eq'?sel.slot===k:sel.i===k);
const slotHTML=it=>it?icon(it)+(it.plus?`<span class="pl">+${it.plus}</span>`:''):'';
function renderInv(){$('#eqs').innerHTML=SLOTS.map(s=>`<div class="slot ${isSel('eq',s)?'sel':''}" data-eq="${s}">${P.eq[s]?slotHTML(P.eq[s]):`<span class="ph">${TYPES[s].n}</span>`}</div>`).join('');
 let g='';for(let i=0;i<INV_N;i++)g+=`<div class="slot ${isSel('inv',i)?'sel':''}" data-i="${i}">${slotHTML(P.inv[i])}</div>`;$('#grid').innerHTML=g;
 $('#mats').innerHTML=`<span>Akçe <b>${fmt(P.gold)}</b></span><span>HP İksiri <b>${P.pot}</b></span>`+Object.keys(MATDEF).filter(k=>P.mats[k]>0).map(k=>{const m=MATDEF[k];const u=m.book!==undefined?'Oku':m.chest?'Aç':m.pot?'Kullan':'';return`<span class="mt" title="${esc(m.d)}"><i style="color:${m.c}">${esc(m.n)}</i> <b>${P.mats[k]}</b>${u?`<button class="mb sm" data-use="${k}">${u}</button>`:''}</span>`}).join('')}
function equipSel(){const it=getSel();if(!it||dead)return;if(sel.src==='inv'){if(!SLOTS.includes(it.type))return;if(typeof kdGearAllowed==='function'&&!kdGearAllowed(it)){log('Bu ekipman sınıfına veya seviyene uygun değil.','#ff8a70');return}const old=P.eq[it.type];P.eq[it.type]=it;if(old)P.inv[sel.i]=old;else P.inv.splice(sel.i,1);sel={src:'eq',slot:it.type}}
 else{if(P.inv.length>=INV_N){log('Envanter dolu','#ff8a70');return}P.inv.push(it);delete P.eq[sel.slot];sel={src:'inv',i:P.inv.length-1}}calc();refreshWins();save();if(typeof kdIslemSes==='function')kdIslemSes(it.type==='silah'?'blade':'chain',.33,sel.src==='eq'?1:.82)}
const W=$('#wInv'),tip=$('#tip');
W.addEventListener('click',e=>{const s=e.target.closest('[data-eq],[data-i]');if(!s)return;sel=s.dataset.eq?{src:'eq',slot:s.dataset.eq}:{src:'inv',i:+s.dataset.i};if(!getSel())sel=null;kdSelected=null;kdSelectVisual();if(!$('#wUp').hidden)renderUp();});
W.addEventListener('dblclick',e=>{if(e.button!==0)return;const s=e.target.closest('[data-eq],[data-i]');if(!s)return;sel=s.dataset.eq?{src:'eq',slot:s.dataset.eq}:{src:'inv',i:+s.dataset.i};if(getSel())equipSel()});
let tipMarkup='',tipW=0,tipH=0,tipVW=0,tipVH=0;
function tipOn(it,e){if(!it){if(!tip.hidden)tip.hidden=true;return}const markup=tipHTML(it),changed=markup!==tipMarkup;if(changed){tip.innerHTML=markup;kdBellTipLayout(it,tip);tipMarkup=markup}if(tip.hidden){tip.hidden=false;tipW=0}if(changed||!tipW||tipVW!==innerWidth||tipVH!==innerHeight){const r=tip.getBoundingClientRect();tipW=r.width;tipH=r.height;tipVW=innerWidth;tipVH=innerHeight}tipMove(e)}
function tipMove(e){
 const bag=e.target?.closest?.('#wInv');
 if(bag){
  const r=bag.getBoundingClientRect();
  const x=r.left>=tipW+12?r.left-tipW-6:r.right+6;
  tip.style.left=Math.max(4,Math.min(innerWidth-tipW-4,x))+'px';
  tip.style.top=Math.max(4,Math.min(innerHeight-tipH-4,e.clientY-tipH*.5))+'px';
  return
 }
 if(tip.firstElementChild?.classList.contains('kd-bell')){
  const x=e.clientX+16+tipW>innerWidth-8?e.clientX-tipW-16:e.clientX+16;
  const y=e.clientY+12+tipH>innerHeight-8?e.clientY-tipH-12:e.clientY+12;
  tip.style.left=Math.max(8,Math.min(innerWidth-tipW-8,x))+'px';
  tip.style.top=Math.max(8,Math.min(innerHeight-tipH-8,y))+'px';return
 }
 tip.style.left=Math.max(0,Math.min(innerWidth-tipW-8,e.clientX+16))+'px';tip.style.top=Math.max(0,Math.min(innerHeight-tipH-8,e.clientY+12))+'px'}
document.addEventListener('pointermove',e=>{if(!started||e.target.closest?.('#kd-ticaret'))return;tipOn(kdTipTarget(e.target),e)});
$('#bEq').onclick=equipSel;

// geliştirme
const kdForgeChance=(p,luck)=>kdDengeSans(CFG.upgrade,p,luck),kdForgeUcret=(it,p)=>kdDengeUcret(CFG.upgrade,it.tier,p);
// Başlangıç eşyasında ilk +7 denemesi karakter başına bir kez ücretsiz korunur.
const kdForgeHak=(it,p)=>!!it?.bound&&p===6&&!P.ucretsizKoruma;
function kdForgeLimit(){return Math.min(9,CFG.upgrade.chance.length,CFG.upgrade.cost.length)}
function renderUp(){const it=getSel(),B=$('#upBd');if(it&&kdArtisiz(it)){B.innerHTML='<p class="tl">Görünüm eşyaları geliştirilemez.</p>';return}if(!it){B.innerHTML='<p class="tl">Envanterden (I) bir eşya seç. +6’ya kadar yalnızca akçe gerekir; +7, +8 ve +9 yaratıklardan düşen malzemeler ister. Taşları M ile bul, ganimeti Z ile topla.</p><button class="mb" data-w="wInv">Envanteri aç</button>';return}
 const U=CFG.upgrade,p=it.plus;if(p>=kdForgeLimit()){B.innerHTML=`<div class="ubox"><div class="slot big" data-tipsel>${slotHTML(it)}</div><div><div class="tn" style="color:${plusCol(p)}">${esc(itemName(it))}</div><div class="tl">En yüksek seviyede.</div></div></div><div id="upRes"></div>`;return}
 const nx={...it,plus:p+1};
 B.innerHTML=`<div class="ubox"><div class="slot big" id="upSlot" data-tipsel>${slotHTML(it)}</div><div><div class="tn" style="color:${plusCol(p)}">${esc(itemName(it))}</div><div class="tl">+${p} → <b style="color:${plusCol(p+1)}">+${p+1}</b></div></div></div>
 <div class="urow"><span>${TYPES[it.type].sl}</span><b>${itemStat(it)} → ${itemStat(nx)}</b></div>
 <div class="urow"><span>Başarı şansı</span><b id="upOdds">%${kdForgeChance(p,false)}</b></div>
 <div class="urow"><span>Ücret</span><b>${fmt(kdForgeUcret(it,p))} akçe</b></div>${upRows(it,p)}
 <div class="urow"><span>Başarısız olursa</span><b id="upRisk" style="color:${p+1>U.burnFrom?'#ff7a60':'#9fd0ff'}">${p+1>U.burnFrom?'Eşya yanar':'Seviye korunur'}</b></div>
 <label class="chk"><input type="checkbox" id="upProt" ${P.mats.protect&&p+1>U.burnFrom&&U.chance[p]<100?'':'disabled'}> Koruma Tılsımı kullan (${P.mats.protect} adet)</label>
 <label class="chk"><input type="checkbox" id="upLuck" ${P.mats.luck&&U.chance[p]<100?'':'disabled'}> Kut Tılsımı kullan (+%10 şans, ${P.mats.luck||0} adet)</label><button class="mb" id="upGo" ${P.gold<kdForgeUcret(it,p)||!upHas(it,p)?'disabled':''}>Geliştir</button><div id="upRes"></div>`;
 const go=$('#upGo'),luck=$('#upLuck'),prot=$('#upProt'),risk=$('#upRisk');
 const view=()=>{
  const odds=kdForgeChance(p,luck.checked),burn=p+1>U.burnFrom&&!prot.checked&&odds<100;
  $('#upOdds').textContent='%'+odds;
  risk.textContent=odds===100?'Başarı kesin':burn?'Eşya yanar':prot.checked?'Tılsım korur':'Seviye korunur';
  risk.style.color=burn?'#ff7a60':'#9fe08a';
  go.textContent=go.disabled?'Akçe veya malzeme eksik':burn?'Geliştir · Yanma riski var':'Geliştir';
 };
 luck.onchange=prot.onchange=view;view();
 go.onclick=()=>{
  if(getSel()!==it||it.plus!==p){renderUp();return}
  if(p+1>U.burnFrom&&!(prot.checked&&P.mats.protect>0)&&kdForgeChance(p,luck.checked&&P.mats.luck>0)<100&&
   !confirm(itemName(it)+' başarısızlıkta kalıcı olarak yok olacak. Devam edilsin mi?'))return;
  doUp();
 }
}
function doUp(){const it=getSel();if(!it||it.rod||kdArtisiz(it)||it.plus>=kdForgeLimit())return;const U=CFG.upgrade,p=it.plus;const ucret=kdForgeUcret(it,p);if(P.gold<ucret||!upHas(it,p))return;if(!nearNpc('demirci')){log('Geliştirme için Demirci Ozan\'ın yanına git.','#ff8a70');return}const luck=$('#upLuck').checked&&P.mats.luck>0&&U.chance[p]<100,riskli=p+1>U.burnFrom&&kdForgeChance(p,luck)<100,hak=riskli&&kdForgeHak(it,p),tilsim=riskli&&!hak&&$('#upProt').checked&&P.mats.protect>0,prot=hak||tilsim;
 P.gold-=ucret;if(tilsim)P.mats.protect--;if(hak)P.ucretsizKoruma=1;if(luck)P.mats.luck--;upTake(it,p);
 if(Math.random()*100<kdForgeChance(p,luck)){it.plus++;qEvent('upg','*',it.plus);calc();renderUp();const s=$('#upSlot');s?.classList.add('shine');$('#upRes').innerHTML=`<span style="color:#f3d36a">BAŞARILI! +${it.plus}</span>`;if(typeof kdIslemSes==='function')kdIslemSes('gem',.48,.92+Math.max(0,it.plus-6)*.11);else sfx.up();if(it.plus>=7)banner(`${itemName(it)}!`)}
 else{if(p+1>U.burnFrom&&!prot){const name=itemName(it);if(sel.src==='eq')delete P.eq[sel.slot];else P.inv.splice(sel.i,1);sel=null;calc();renderUp();$('#upBd').classList.add('shake');setTimeout(()=>$('#upBd').classList.remove('shake'),500);$('#upBd').insertAdjacentHTML('beforeend',`<div id="upRes" style="color:#ff6a50">${esc(name)} YANDI!</div>`);if(typeof kdIslemSes==='function')kdIslemSes('kirik',.6,.68);else sfx.burn()}
  else{renderUp();$('#upRes').innerHTML=`<span style="color:#ff8a70">Başarısız${hak?' · Başlangıç koruması eşyayı kurtardı':tilsim?' · Tılsım eşyayı korudu':''}</span>`;$('#upBd').classList.add('shake');setTimeout(()=>$('#upBd').classList.remove('shake'),500);if(typeof kdIslemSes==='function')kdIslemSes('wood',.44,.69)}}
 refreshWins2('wUp');save();return true}
function refreshWins2(skip){['wInv'].forEach(i=>{if(i!==skip&&!$('#'+i).hidden)renderWin(i)})}


/* ---------- YÖNETİM PANELİ ---------- */
const TABS=[['gfx','Grafik'],['denge','OYUN DENGESİ'],['mon','Canavarlar'],['stone','Kadim Mühürler'],['boss','Patronlar'],['skill','Yetenekler'],['efsun','Efsun'],['mount','Binek ve Oyuncu'],['act','Hile ve Işınlanma'],['cfg','Ayar Dosyası']];
let tab='gfx';
const N=(k,l)=>({k,l,t:'n'}),T=(k,l)=>({k,l,t:'t'}),C=(k,l)=>({k,l,t:'c'}),SEL=(k,l)=>({k,l,t:'s'});
const FM=[T('name','Ad'),N('lvl','Sv'),N('hp','Can'),N('atk','Saldırı'),N('def','Savunma'),N('spd','Hız'),N('exp','TP'),N('gold','Akçe'),N('size','Boyut'),N('aggro','Görüş'),N('count','Adet'),N('zx','Bölge X'),N('zz','Bölge Z'),N('zr','Yarıçap'),T('skill','Yetenek'),N('sMult','Yet. çarpan'),N('sCd','Yet. süre'),C('color','Renk')];
const FS=[T('name','Ad'),N('lvl','Sv'),N('hp','Can'),N('def','Savunma'),SEL('guard','Koruyucu'),N('gCount','Dalga başı'),N('waves','Dalga'),N('exp','TP'),N('gold','Akçe'),N('count','Adet'),N('respawn','Doğma sn'),N('zx','Bölge X'),N('zz','Bölge Z'),N('zr','Yarıçap'),T('skill','Yetenek'),N('sDmg','Yet. hasar'),N('sCd','Yet. süre'),C('color','Renk')];
const FB=[T('name','Ad'),N('lvl','Sv'),N('hp','Can'),N('atk','Saldırı'),N('def','Savunma'),N('spd','Hız'),N('exp','TP'),N('gold','Akçe'),N('size','Boyut'),N('x','X'),N('z','Z'),N('respawn','Doğma sn'),N('slamDmg','Yer darbesi'),N('slamR','Darbe alanı'),N('slamCd','Darbe süre'),N('chargeDmg','Hücum'),N('chargeCd','Hücum süre'),SEL('summon','Çağırdığı'),N('sumCount','Çağırma adedi'),N('enrage','Öfke %'),C('color','Renk')];
function inp(path,f,v){if(f.t==='s'){const o=f.opts||Object.entries(CFG.monsters).map(([k,m])=>[k,m.name]);return`<select data-p="${path}">${o.map(([k,l])=>`<option value="${esc(k)}" ${k===v?'selected':''}>${esc(l)}</option>`).join('')}</select>`}
 return`<input type="${f.t==='n'?'number':f.t==='c'?'color':'text'}" ${f.t==='n'?'step="any"':''} data-p="${path}" value="${esc(v??'')}">`}
function mapTable(root,map,fields){return`<div class="scroll"><table><tr>${fields.map(f=>`<th>${f.l}</th>`).join('')}</tr>${Object.entries(map).map(([id,o])=>`<tr>${fields.map(f=>`<td>${inp(`${root}.${id}.${f.k}`,f,o[f.k])}</td>`).join('')}</tr>`).join('')}</table></div>`}
function objRow(root,o,fields){return`<div class="scroll"><table><tr>${fields.map(f=>`<th>${f.l}</th>`).join('')}</tr><tr>${fields.map(f=>`<td>${inp(`${root}.${f.k}`,f,o[f.k])}</td>`).join('')}</tr></table></div>`}
function renderAdm(){$('#admTabs').innerHTML=TABS.map(([k,l])=>`<button class="mb ${k===tab?'on':''}" data-tab="${k}">${l}</button>`).join('');const B=$('#admBd');let h='';
 if(tab==='gfx'){h=`<p class="note">Grafik kalitesini seç. Seçim kaydedilir ve sayfa yeniden yüklenir. Hedef: GTX 1660 Ti, 1080p, Yüksek ayarda 60 FPS.</p><div class="ag">${Object.entries(PRESETS).map(([k,p])=>`<button class="mb ${k===qk?'on':''}" data-q="${k}">${esc(p.name)}</button>`).join('')}</div>
  <p class="note">Şu an: <b>${esc(Q.name)}</b> · ${fpsV} FPS · çözünürlük ${Math.round(innerWidth*renderer.getPixelRatio())}x${Math.round(innerHeight*renderer.getPixelRatio())} · gölge ${Q.shadow==='csm'?'kademeli (3)':Q.shadow==='single'?'tek':'kapalı'} · çimen ${fmt(Q.grass)} · ${Q.smaa?'SMAA':''}${Q.msaa?' + MSAA x'+Q.msaa:''}${Q.bloom?' · hafif parlama':''}</p>
  <p class="note">Modeller: savaşçı ve canavarlar Mixamo (iskelet animasyonlu), dünya Poly Haven ve ambientCG (CC0) PBR malzemeleri, ağaçlar EZ-Tree. Canavarların boyut ve rengini Canavarlar sekmesinden değiştirebilirsin.</p>`}
 if(tab==='denge')h=typeof kdDengePanel==='function'?kdDengePanel():'';
 if(tab==='mon')h=`<p class="note">Her canavarın canı, saldırısı, yeteneği, sayısı ve bölgesi. Değişiklik anında oyuna yansır.</p>`+mapTable('monsters',CFG.monsters,FM);
 if(tab==='stone')h=`<p class="note">Canı azaldıkça her dalgada koruyucu canavar çağırırlar. Yakındaysan "Kut Dalgası" ile vururlar.</p>`+mapTable('stones',CFG.stones,FS);
 if(tab==='boss')h=`<p class="note">Patronlar yer darbesi (kırmızı alan), hücum, %70 ve %40 canda yardımcı çağırma ve öfke evresi kullanır.</p>`+mapTable('bosses',CFG.bosses,FB);
 if(tab==='skill')h=CFG.skills.map((s,i)=>`<h4>${i<4?'Tuş '+(i+1):'Ejderhadayken 1'}</h4>`+objRow('skills.'+i,s,Object.keys(s).map(k=>k==='name'?T(k,'Ad'):N(k,{mult:'Hasar çarpanı',radius:'Alan',mp:'MP',cd:'Bekleme sn',dist:'Mesafe',reduce:'Azaltma %',dur:'Süre sn'}[k]||k)))).join('');
 if(tab==='efsun')h=objRow('efsun',CFG.efsun,[N('addChance','Ekleme şansı %'),N('max','En fazla satır')])+`<h4>Efsun havuzu</h4><p class="note">"Eşyalar" alanına eşya türlerini boşlukla yaz: silah zirh kask ayak kolye. Yüzde ise 1, düz değer ise 0. Seviyeye göre sınırlar OYUN DENGESİ › Efsun Sınırları bölümündedir.</p><div class="scroll"><table><tr><th>Ad</th><th>Yüzde</th><th>Eşyalar</th></tr>${CFG.efsun.pool.map((p,i)=>`<tr>${[T('n'),N('p'),T('t')].map(f=>`<td>${inp(`efsun.pool.${i}.${f.k}`,f,p[f.k])}</td>`).join('')}</tr>`).join('')}</table></div>`;
 if(tab==='mount')h=`<p class="note">Binekler (at, ejderha ve yeni binek sistemi) yeni grafik motoruna taşınıyor.</p><h4>Oyuncu temel değerleri</h4>`+objRow('player',CFG.player,[N('baseHp','Temel HP'),N('hpLvl','HP/sv'),N('baseMp','Temel MP'),N('mpLvl','MP/sv'),N('baseAtk','Temel saldırı'),N('atkLvl','Saldırı/sv'),N('baseDef','Temel savunma'),N('defLvl','Savunma/sv'),N('walk','Yürüme hızı'),N('atkSpeed','Vuruş arası sn')]);
 if(tab==='act'){const tp=[['Kut Köyü',SPAWN.x,SPAWN.z],...Object.values(CFG.monsters).map(c=>[c.name+' Ovası',c.zx,c.zz]),...Object.values(CFG.bosses).map(c=>[c.name+' Arenası',c.x+20,c.z+20])];
  h=`<h4>Oyuncu</h4><div class="ag">${[['lv1','+1 Seviye'],['lv10','+10 Seviye'],['gold','+100.000 akçe'],['mch','+50 Efsun Değiştirme'],['madd','+20 Efsun Ekleme'],['mpr','+10 Koruma Tılsımı'],['pot','+50 İksir'],['item','Seviyeme uygun 5 eşya'],['heal','Canı doldur'],['god',god?'Ölümsüzlüğü kapat':'Ölümsüzlüğü aç']].map(([a,l])=>`<button class="mb" data-act="${a}">${l}</button>`).join('')}</div>
  <h4>Işınlan</h4><div class="ag">${tp.map((t,i)=>`<button class="mb" data-tp="${i}">${esc(t[0])}</button>`).join('')}</div>
  <h4>Dünya</h4><div class="ag"><button class="mb" data-act="respawn">Tüm canavarları dirilt</button><button class="mb" data-act="killguard">Çağrılmış koruyucuları sil</button></div>
  <h4>Kayıt</h4><div class="ag"><button class="mb red" data-act="reset">Karakteri sıfırla</button></div>`;B.dataset.tp=JSON.stringify(tp)}
 if(tab==='cfg')h=`<p class="note">Tüm ayarlarını kopyalayıp saklayabilir, sonra buraya yapıştırıp geri yükleyebilirsin.</p><textarea id="cfgOut" readonly>${esc(JSON.stringify(CFG,null,1))}</textarea><div class="ag"><button class="mb" id="cfgCopy">Kopyala</button></div><textarea id="cfgIn" placeholder="Ayar metnini buraya yapıştır"></textarea><div class="ag"><button class="mb" id="cfgLoad">Yükle</button><button class="mb red" id="cfgReset">Varsayılan ayarlara dön</button></div>`;
 B.innerHTML=h;
 if(tab==='cfg'){$('#cfgCopy').onclick=()=>{const t=$('#cfgOut');t.select();try{navigator.clipboard.writeText(t.value).then(()=>log('Ayarlar kopyalandı','#9fd0ff'),()=>log('Metni seçtim, Ctrl+C ile kopyala','#f3d36a'))}catch(e){log('Metni seçtim, Ctrl+C ile kopyala','#f3d36a')}};
  $('#cfgLoad').onclick=()=>{try{CFG=merge(DEF,JSON.parse($('#cfgIn').value));applyAll();log('Ayarlar yüklendi','#9fd0ff')}catch(e){log('Ayar metni okunamadı','#ff8a70')}};
  $('#cfgReset').onclick=e=>{if(e.target.dataset.sure){CFG=clone(DEF);applyAll();log('Varsayılan ayarlara dönüldü','#9fd0ff')}else{e.target.dataset.sure=1;e.target.textContent='Emin misin? Tekrar bas'}}}}
function applyAll(){saveCfg();for(const e of ents){const c=cfgOf(e);if(!c)continue;e.maxhp=c.hp;e.hp=Math.min(e.hp,c.hp);if(e.kind!=='stone')e.obj.scale.setScalar(c.size)}syncCounts();calc();renderHot();renderAdm()}
$('#admTabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b){tab=b.dataset.tab;renderAdm()}});
$('#admBd').addEventListener('change',e=>{const el=e.target;const p=el.dataset.p;if(!p)return;const parts=p.split('.');let o=CFG;for(let i=0;i<parts.length-1;i++)o=o[parts[i]]=o[parts[i]]||{};const k=parts[parts.length-1];
 o[k]=el.type==='number'?(parseFloat(el.value)||0):el.value;saveCfg();
 if(parts[0]==='monsters'||parts[0]==='stones'||parts[0]==='bosses'){for(const e of ents){if(e.type!==parts[1])continue;const c=cfgOf(e);if(k==='hp'){e.maxhp=c.hp;e.hp=Math.min(e.hp,c.hp);if(e.hp<=0&&!e.dead)e.hp=1}
   if(k==='size'&&e.kind!=='stone')e.obj.scale.setScalar(c.size);if(k==='color'){if(e.kind==='stone'){for(const m of e.mats){m.emissive.set(c.color);m.color.set(c.color).lerp(new THREE.Color(0xffffff),.25)}}else for(const m of e.mats)m.color=new THREE.Color(1,1,1).lerp(new THREE.Color(c.color),.42)}
   if(e.kind==='boss'&&(k==='x'||k==='z')){e.hx=c.x;e.hz=c.z;if(e.state==='idle'){e.x=c.x;e.z=c.z}}if(k==='zx'||k==='zz'){if(e.kind==='mob'&&!e.guard){[e.hx,e.hz]=zonePoint(c);e.x=e.hx;e.z=e.hz}else if(e.kind==='stone')[e.x,e.z]=zonePoint(c)}}
  if(k==='count')syncCounts();if(k==='name'&&parts[0]==='monsters'&&tab!=='mon')renderAdm()}
 if(parts[0]==='player'||parts[0]==='upgrade'||parts[0]==='efsun')calc();if(parts[0]==='skills')renderHot();refreshWins()});
$('#admBd').addEventListener('click',e=>{const b=e.target.closest('[data-act],[data-tp],[data-q]');if(!b)return;
 if(b.dataset.q){try{localStorage.setItem('kut_gfx',b.dataset.q)}catch(_){}save();log('Grafik ayarı kaydedildi, sayfa yenileniyor…','#9fd0ff');setTimeout(()=>location.reload(),300);return}
 if(b.dataset.tp){const t=JSON.parse($('#admBd').dataset.tp)[+b.dataset.tp];let x=t[1],z=t[2];if(!walkable(x,z)){const p=[x,z];for(let i=0;i<40&&!walkable(p[0],p[1]);i++){p[0]+=R(-8,8);p[1]+=R(-8,8)}x=p[0];z=p[1]}P.x=x;P.z=z;P.y=gY(x,z);log(`Işınlandın: ${t[0]}`,'#9fd0ff');return}
 const a=b.dataset.act;
 const A={lv1:()=>gainExp(need(P.lvl)-P.exp),lv10:()=>{for(let i=0;i<10;i++)gainExp(need(P.lvl)-P.exp)},gold:()=>P.gold+=100000,mch:()=>P.mats.change+=50,madd:()=>P.mats.add+=20,mpr:()=>P.mats.protect+=10,pot:()=>P.pot+=50,
  item:()=>{for(let i=0;i<4&&P.inv.length<INV_N;i++)P.inv.push(newItem(SLOTS[i%2],P.lvl))},heal:()=>{P.hp=S.hp;P.mp=S.mp},god:()=>{god=!god;renderAdm()},
  respawn:()=>{for(const e of ents){if(e.dead)e.rT=0}},killguard:()=>{ents.filter(e=>e.guard).forEach(removeEnt)},
  reset:()=>{if(b.dataset.sure){P=newPlayer();P.x=SPAWN.x;P.z=SPAWN.z;P.y=gY(P.x,P.z);calc();P.hp=S.hp;P.mp=S.mp;sel=null;save();log('Karakter sıfırlandı','#9fd0ff');renderAdm()}else{b.dataset.sure=1;b.textContent='Emin misin? Tekrar bas'}}};
 if(A[a]){A[a]();if(a!=='reset'&&a!=='god')log('Panel: '+b.textContent,'#9fd0ff');calc();refreshWins();save()}});


