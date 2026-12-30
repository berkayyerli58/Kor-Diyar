/* Sakura çizim altyapısı: yapı malzemesi (doku dizisi), dinamik örnekli alanlar (LOD0/1/2 + impostor),
   ağaç üreteci, arazi, su. Yelkor'un çizim yoluna dokunmaz. */
const skU={uT:{value:0},uNight:{value:.4},uWet:{value:0},uSun:{value:new THREE.Vector3(.55,.62,-.56).normalize()},uSunC:{value:new THREE.Color(1,.94,.84)},uDay:{value:1},uP:{value:new THREE.Vector3()},uCam:{value:new THREE.Vector3()}};
let skRootG=null;
async function skImg(url,S){const r=await cachedFetch(url);if(!r.ok)throw Error('Sakura varlığı: '+url);const bm=await _cib(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'});const w=S||bm.width,h=S||bm.height,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(bm,0,0,w,h);return x.getImageData(0,0,w,h)}
async function skTex(url,o={}){const t=await blobTex(url);t.wrapS=t.wrapT=o.clamp?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;t.anisotropy=ANISO;if(o.srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t}
// Yaprak dokusunun küçük kademeleri: ortalama alınca yapraklar tek plakaya dönüşür. Her kademede yaprak-boşluk ayrımı
// ve doluluk korunur, kartın kenarı düzensiz seyrelir.
function skMip(d,w,h,o={}){const L=[{data:d,width:w,height:h}],es=o.esik??107,kare=o.kare||1;let dolu=0,R=0,G=0,B=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>es){dolu++;R+=d[i];G+=d[i+1];B+=d[i+2]}R/=dolu||1;G/=dolu||1;B/=dolu||1;dolu/=w*h;
 let A=new Float32Array(w*h),C=new Float32Array(w*h*3);for(let i=0;i<w*h;i++){A[i]=d[i*4+3]/255;const a=A[i]>.02;C[i*3]=a?d[i*4]:R;C[i*3+1]=a?d[i*4+1]:G;C[i*3+2]=a?d[i*4+2]:B}
 let sd=5;const r=()=>(sd=sd*16807%2147483647)/2147483647;
 for(let k=1;w>1||h>1;k++){const W=Math.max(1,w>>1),H=Math.max(1,h>>1),A2=new Float32Array(W*H),C2=new Float32Array(W*H*3),sx=w>1?1:0,sy=h>1?1:0;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const p=[j*2*w+i*2,j*2*w+i*2+sx,(j*2+sy)*w+i*2,(j*2+sy)*w+i*2+sx],q=j*W+i;let a=0,mx=0,c0=0,c1=0,c2=0,t=0;for(const v of p){const m=A[v];a+=m;mx=Math.max(mx,m);const g=m+.02;t+=g;c0+=C[v*3]*g;c1+=C[v*3+1]*g;c2+=C[v*3+2]*g}a/=4;const s=A[p[(r()*4)|0]];A2[q]=a*.45+s*.55;C2[q*3]=c0/t;C2[q*3+1]=c1/t;C2[q*3+2]=c2/t}
  // doluluğu hedefe eşitleyen çarpan
  const hedef=dolu*Math.max(.74,1-.05*k)*w*h/4,S=Float32Array.from(A2).sort(),esik=S[Math.max(0,Math.min(S.length-1,Math.round(S.length-dolu*Math.max(.74,1-.05*k)*S.length)))]||.5,kat=(es/255)/Math.max(.05,esik),out=new Uint8Array(W*H*4);
  for(let q=0;q<W*H;q++){let a=(A2[q]-esik)*1.7*Math.min(2,kat)+es/255;if(W>=8&&!o.duz){const x=((q%W)+.5)/W*kare%1*2-1,y=((q/W|0)+.5)/H*kare%1*2-1,e=Math.hypot(x,y);a-=Math.max(0,e-.80)*.9*Math.min(1,k/3)}out[q*4]=C2[q*3];out[q*4+1]=C2[q*3+1];out[q*4+2]=C2[q*3+2];out[q*4+3]=Math.max(0,Math.min(1,a))*255}
  L.push({data:out,width:W,height:H});w=W;h=H;A=A2;C=C2}
 return L}
async function skYaprakTex(url,o={}){const im=await skImg(url),L=skMip(im.data,im.width,im.height,o),t=new THREE.DataTexture(new Uint8Array(im.data.buffer),im.width,im.height);L[0]={data:t.image.data,width:im.width,height:im.height};t.mipmaps=L;t.generateMipmaps=false;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=ANISO;t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.userData.ters=1;t.matrixAutoUpdate=false;t.matrix.set(1,0,0,0,-1,1,0,0,1);t.needsUpdate=true;return t}
/* ---------------- yapı malzemesi ---------------- */
let skMatB=null;
async function skBuildMaterial(){
 const S=qk==='low'||qk==='medium'?512:1024,T=(n,k)=>'assets/tex/'+n+'_'+k+'_1k.webp',L=[['medieval_wood'],['hinoki_planks'],['clay_plaster'],['japanese_stone_wall'],['assets/sakura/kawara_d.webp','assets/sakura/kawara_n.webp'],['assets/sakura/thatch_d.webp','assets/sakura/thatch_n.webp'],['cobblestone_floor_08'],['mossy_rock']];
 const mk=async k=>{const d=new Uint8Array(S*S*4*L.length);await Promise.all(L.map(async(l,i)=>{const im=await skImg(l[1]?l[k]:T(l[0],k?'nor':'diff'),S);d.set(im.data,i*S*S*4)}));const t=new THREE.DataArrayTexture(d,S,S,L.length);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=ANISO;if(!k)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
 const [D,N]=await Promise.all([mk(0),mk(1)]);
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,envMapIntensity:.9,side:THREE.DoubleSide});m.shadowSide=THREE.FrontSide;
 m.customProgramCacheKey=()=>'skB6';
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{bD:{value:D},bN:{value:N},uT:skU.uT,uNight:skU.uNight});
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 skP;attribute float skL;varying vec4 vP;varying float vL;varying vec2 vU;varying vec3 vWq;uniform float uT;')
   .replace('#include <begin_vertex>',`#include <begin_vertex>
   vP=skP;vL=skL;vU=uv;vec3 ip=vec3(0.);
   #ifdef USE_INSTANCING
   ip=instanceMatrix[3].xyz;
   #endif
   if(skP.w>0.){float f=ip.x*.31+ip.z*.23,g=uT*2.1+f;transformed.z+=skP.w*(sin(g+position.y*1.6+position.x*2.)*.17+sin(g*1.9+position.y*3.)*.06);transformed.x+=skP.w*sin(g*.7)*.05;}
   vWq=ip+transformed;`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
   precision highp sampler2DArray;uniform sampler2DArray bD;uniform sampler2DArray bN;uniform float uNight;varying vec4 vP;varying float vL;varying vec2 vU;varying vec3 vWq;`)
   .replace('#include <map_fragment>',`float qL=floor(vL+.5);vec3 sA=texture(bD,vec3(vU,floor(vL+.5))).rgb;float sLm=dot(sA,vec3(.3,.59,.11));
    if(vP.z>0.)sA=vec3(.75+.5*sLm);else if(vP.y>.4)sA=vec3(.7+.6*sLm);else if(qL==2.)sA=vec3(.86+clamp(sLm-.42,-.10,.14)*.6)*vec3(1.,.985,.95);else if(qL==7.)sA=mix(sA,vec3(sLm)*vec3(1.05,1.,.93),.68)*1.25;else if(qL==0.)sA=mix(sA,vec3(sLm),.35)*1.75;else if(qL==1.)sA*=1.18;
    diffuseColor.rgb*=sA;
    float grime=fract(sin(dot(floor(vWq.xz*.7),vec2(12.9,78.2)))*4375.5);diffuseColor.rgb*=.94+.1*grime;vec3 kEm=diffuseColor.rgb;if(vP.z>0.)diffuseColor.rgb*=.012;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vP.x+(.5-sLm)*.14,.08,1.);')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=vP.y;')
   .replace('#include <normal_fragment_maps>',`{vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vU),s1=dFdy(vU);vec3 Nn=normal;vec3 q1p=cross(q1,Nn),q0p=cross(Nn,q0);vec3 T=q1p*s0.x+q0p*s1.x,B=q1p*s0.y+q0p*s1.y;float dt=max(dot(T,T),dot(B,B));if(dt>0.&&vP.z<=0.){float iv=inversesqrt(dt);vec3 mp=texture(bN,vec3(vU,floor(vL+.5))).xyz*2.-1.;mp.xy*=vP.y>.4?.25:qL==2.?.4:1.05;normal=normalize(T*iv*mp.x+B*iv*mp.y+Nn*mp.z);}}`)
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vP.z*kEm*vColor.rgb*(vP.z>3.?1.:.35+uNight);')};
 return skMatB=reg(m)}

/* ---------------- örnekli alan ---------------- */
const SK_FIELDS=[];
class SkField{
 constructor(levels,dists,o={}){this.levels=levels;this.dists=dists;this.o=o;this.cs=o.cell||48;this.cells=new Map();this.n=0;this.rad=o.rad||8;this.h=o.h||8;SK_FIELDS.push(this)}
 add(x,y,z,ry=0,s=1,o={}){const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,ry,o.rz||0,'YXZ')),new THREE.Vector3(o.sx||s,o.sy||s,o.sz||s));
  const k=Math.floor(x/this.cs)*4096+Math.floor(z/this.cs);let c=this.cells.get(k);if(!c)this.cells.set(k,c={m:[],c:[],x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,y0:1e9,y1:-1e9});c.m.push(...m.elements);const t=o.tint||SkField.W;c.c.push(t.r??t[0],t.g??t[1],t.b??t[2]);c.x0=Math.min(c.x0,x);c.x1=Math.max(c.x1,x);c.z0=Math.min(c.z0,z);c.z1=Math.max(c.z1,z);c.y0=Math.min(c.y0,y);c.y1=Math.max(c.y1,y);this.n++;return m}
 done(root){
  this.list=[...this.cells.values()].map(c=>({m:new Float32Array(c.m),c:new Float32Array(c.c),n:c.m.length/16,s:new THREE.Sphere(new THREE.Vector3((c.x0+c.x1)/2,(c.y0+c.y1)/2+this.h*.45,(c.z0+c.z1)/2),Math.hypot(c.x1-c.x0,c.z1-c.z0,c.y1-c.y0)/2+this.rad)}));this.cells=null;
  this.meshes=this.levels.map((parts,L)=>parts.map(p=>{const im=new THREE.InstancedMesh(p.geo,p.mat,Math.max(1,this.n));im.count=0;im.frustumCulled=false;im.castShadow=p.cast??(L===0&&this.o.cast!==false);im.receiveShadow=p.receive!==false;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);if(!this.o.notint){im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1,this.n)*3),3);im.instanceColor.setUsage(THREE.DynamicDrawUsage)}im.matrixAutoUpdate=false;if(p.depth)im.customDepthMaterial=p.depth;root.add(im);return im}));return this}
 update(cx,cy,cz,fr){
  if(!this.list)return;const cnt=this.levels.map(()=>0),q=Q.lod,sin=kdUfukSinir();
  for(const c of this.list){const d=Math.hypot(c.s.center.x-cx,c.s.center.z-cz)-c.s.radius*.55;let L=-1;for(let k=0;k<this.dists.length;k++)if(d<this.dists[k]*q){L=k;break}
   if(L<0||d>sin||(d>38&&!fr.intersectsSphere(c.s)))continue;
   for(const im of this.meshes[L]){im.instanceMatrix.array.set(c.m,cnt[L]*16);if(im.instanceColor)im.instanceColor.array.set(c.c,cnt[L]*3)}cnt[L]+=c.n}
  this.meshes.forEach((ps,L)=>ps.forEach(im=>{const n=cnt[L];im.visible=n>0;if(im.count===n&&n===0)return;im.count=n;if(!n)return;im.instanceMatrix.clearUpdateRanges();im.instanceMatrix.addUpdateRange(0,n*16);im.instanceMatrix.needsUpdate=true;if(im.instanceColor){im.instanceColor.clearUpdateRanges();im.instanceColor.addUpdateRange(0,n*3);im.instanceColor.needsUpdate=true}}))}
}
SkField.W=[1,1,1];

/* ---------------- ağaç üreteci ---------------- */
function skTreeGeo(o,seed,lod=0){
 let s=seed*48271%2147483647;const r=(a=0,b=1)=>{s=s*16807%2147483647;return a+s/2147483647*(b-a)},g=(a=1)=>(r()+r()+r()-1.5)*a*1.33;
 const bp=[],bn=[],bu=[],bi=[],tips=[],V=(x,y,z)=>new THREE.Vector3(x,y,z),up=V(0,1,0);
 const tube=(pts,rs,seg)=>{const base=bp.length/3;let L=0;let ref=V(1,0,0);for(let i=0;i<pts.length;i++){const t=(pts[i+1]||pts[i]).clone().sub(pts[i-1]||pts[i]).normalize();const a=ref.clone().addScaledVector(t,-ref.dot(t)).normalize(),b=t.clone().cross(a);ref=a;if(i)L+=pts[i].distanceTo(pts[i-1]);for(let j=0;j<=seg;j++){const q=j/seg*6.28318,c=Math.cos(q),d=Math.sin(q),nx=a.x*c+b.x*d,ny=a.y*c+b.y*d,nz=a.z*c+b.z*d,fl=i===0&&o.flare?1+o.flare*Math.pow(Math.abs(Math.sin(q*2.5+1)),2):1;bp.push(pts[i].x+nx*rs[i]*fl,pts[i].y+ny*rs[i],pts[i].z+nz*rs[i]*fl);bn.push(nx,ny,nz);bu.push(j/seg*Math.max(1,Math.round(rs[0]*7)),L*.55)}}
  for(let i=0;i<pts.length-1;i++)for(let j=0;j<seg;j++){const a=base+i*(seg+1)+j;bi.push(a,a+seg+1,a+1,a+1,a+seg+1,a+seg+2)}};
 const grow=(p,d,len,rad,lv)=>{const n=lv===0?9:lv===1?6:4,pts=[p.clone()],rs=[rad],dir=d.clone(),q=p.clone(),wob=o.wob[lv]??.2;
  for(let i=1;i<=n;i++){dir.x+=g(wob);dir.z+=g(wob);dir.y+=g(wob*.6)+(o.up[lv]??0)/n;dir.normalize();q.addScaledVector(dir,len/n);pts.push(q.clone());rs.push(Math.max(.012,rad*(1-(o.tap[lv]??.7)*i/n)))}
  const seg=[lod?6:10,lod?4:6,lod?3:4,3][lv]||3;if(!(lod&&lv>2))tube(pts,rs,seg);
  if(lv>=o.lev){for(let i=Math.max(1,n-(o.tipN||2));i<=n;i++)tips.push([pts[i],dir.clone(),lv]);return}
  const c=o.ch[lv],st=o.st[lv],tw=r(0,6.28);
  for(let k=0;k<c;k++){const t=st+(1-st)*(k+r(.1,.9))/c,f=t*n,i=Math.min(n-1,f|0),pp=pts[i].clone().lerp(pts[i+1],f-i),rr=rs[i]*(o.rr[lv]??.62),az=tw+k*2.39996+g(.35),an=(o.an[lv]??.9)*(1+g(.18)),ax=pts[i+1].clone().sub(pts[i]).normalize();const sd=V(Math.cos(az),0,Math.sin(az));sd.addScaledVector(ax,-sd.dot(ax)).normalize();const nd=ax.multiplyScalar(Math.cos(an)).addScaledVector(sd,Math.sin(an)).normalize();grow(pp,nd,o.len[lv+1]*(o.cone?Math.max(.16,1.08-t):r(.75,1.15)),rr,lv+1)}
  if(!o.cone&&lv<o.lev)grow(pts[n],dir,o.len[lv+1]*.85,rs[n],lv+1)};
 grow(V(0,-.35,0),V(o.lean||0,1,(o.lean||0)*.4).normalize(),o.len[0],o.rad,0);
 if(o.roots)for(let k=0;k<o.roots;k++){const a=k/o.roots*6.28+g(.3),c=Math.cos(a),d=Math.sin(a),L=o.rad*r(3,5.2);tube([V(c*o.rad*.5,o.rad*1.5,d*o.rad*.5),V(c*o.rad*1.25,o.rad*.55,d*o.rad*1.25),V(c*L*.62+g(.2),.1,d*L*.62+g(.2)),V(c*L,-.35,d*L)],[o.rad*.42,o.rad*.36,o.rad*.22,.03],lod?4:6)}
 // yaprak kümeleri: çapraz dal kartları, taç merkezinden dışa bakan yumuşak normaller
 const cc=V(0,0,0);tips.forEach(t=>cc.add(t[0]));cc.multiplyScalar(1/Math.max(1,tips.length));let sp=0;tips.forEach(t=>sp=Math.max(sp,t[0].distanceTo(cc)));
 const lp=[],ln=[],lu=[],lc=[],li=[];let T=tips;const want=Math.round((o.cards||240)*(lod?.60:1.45));if(T.length>want){T=[];for(let i=0;i<want;i++)T.push(tips[Math.floor(i*tips.length/want)])}
 const rep=Math.max(1,Math.round(want/Math.max(1,T.length)));
 for(const [p,d,lv] of T)for(let q=0;q<rep;q++){const S=(o.size||1.5)*r(.62,1.12)*(lod?1.16:.90),out=p.clone().sub(cc);const pp=p.clone().add(V(g(.42*S),g(.3*S),g(.42*S)));
  const dir=d.clone().multiplyScalar(.6).add(out.clone().normalize().multiplyScalar(.5)).add(V(g(.5),(o.leafUp??.25)+g(.4),g(.5))).normalize(),sd=V(g(1),g(.3),g(1)).cross(dir).normalize(),N0=out.clone().multiplyScalar(1/sp);N0.y+=.45;
  for(let e=0;e<(lod?1:2);e++){const sx=e?sd.clone().applyAxisAngle(dir,1.4+g(.3)):sd,b=lp.length/3,dep=clamp(out.length()/sp,0,1),sh=.44+.50*Math.pow(dep,1.4)+(pp.y-cc.y)/sp*.20+g(.07);for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){const k=pp.clone().addScaledVector(sx,(u-.5)*S).addScaledVector(dir,(v-.42)*S),nn=N0.clone().add(k.clone().sub(pp).multiplyScalar(.35/S)).normalize();lp.push(k.x,k.y,k.z);ln.push(nn.x,nn.y,nn.z);lu.push(u,v);lc.push(sh,sh,sh)}li.push(b,b+1,b+2,b,b+2,b+3)}}
 const mk=(p,n,u,i,c)=>{const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));if(c)G.setAttribute('color',new THREE.Float32BufferAttribute(c,3));G.setIndex(i);G.computeBoundingBox();G.computeBoundingSphere();return G};
 return{wood:mk(bp,bn,bu,bi),leaf:lp.length?mk(lp,ln,lu,li,lc):null,tris:(bi.length+li.length)/3}
}
const SK_TREES={ // len: gövde,ana dal,dal,ince dal. Daha uzun gövde, açık dal arası, küçük yaprak kümeleri.
 sakA:{tex:'blossom',size:.98,cards:560,rad:.30,flare:.4,roots:6,lean:.14,lev:3,len:[3.3,4.1,2.6,1.35],ch:[4,4,4],st:[.70,.45,.35],an:[.82,.72,.75],rr:[.66,.58,.5],tap:[.30,.62,.75,.85],wob:[.17,.22,.26,.30],up:[0,.30,.02,-.22],tipN:2},
 sakB:{tex:'blossom',size:.95,cards:470,rad:.25,flare:.35,roots:5,lean:-.24,lev:3,len:[3.9,3.5,2.3,1.25],ch:[4,4,3],st:[.60,.42,.35],an:[.78,.74,.72],rr:[.62,.58,.5],tap:[.36,.62,.75,.85],wob:[.22,.24,.27,.30],up:[0,.40,.08,-.12],tipN:2},
 sakC:{tex:'blossom',size:.86,cards:620,rad:.32,flare:.35,roots:6,lean:.10,lev:3,len:[4.0,3.8,2.5,2.4],ch:[5,4,3],st:[.70,.45,.35],an:[.95,.8,.6],rr:[.58,.58,.45],tap:[.32,.62,.75,.85],wob:[.13,.20,.20,.12],up:[0,.02,-.95,-2.7],leafUp:-.7}, // salkım (shidare)
 sakG:{tex:'blossom',size:1.35,cards:2300,rad:1.15,flare:.6,roots:10,lean:.18,lev:3,len:[6.2,10.2,6.2,3.1],ch:[6,6,4],st:[.60,.38,.3],an:[1.0,.72,.7],rr:[.66,.58,.5],tap:[.28,.6,.72,.82],wob:[.2,.24,.25,.28],up:[0,.24,-.02,-.25],tipN:2}, // meydandaki ulu ağaç
 mapA:{tex:'maple',size:1.0,cards:520,rad:.27,flare:.35,roots:5,lean:.12,lev:3,len:[3.5,3.8,2.5,1.35],ch:[4,4,4],st:[.60,.40,.35],an:[.78,.78,.75],rr:[.62,.58,.5],tap:[.36,.62,.75,.85],wob:[.16,.20,.22,.25],up:[0,.20,-.05,-.18],tipN:2},
 mapB:{tex:'maple',size:1.12,cards:640,rad:.38,flare:.4,roots:6,lean:-.06,lev:3,len:[5.6,4.6,2.9,1.5],ch:[6,4,3],st:[.52,.38,.35],an:[.78,.74,.72],rr:[.56,.58,.5],tap:[.45,.62,.75,.85],wob:[.12,.19,.23,.25],up:[0,.42,.12,-.08],tipN:2},
 pinA:{tex:'pine',size:1.05,cards:440,rad:.34,flare:.35,roots:6,lean:.32,lev:3,len:[7.4,3.5,1.8,.75],ch:[8,5,2],st:[.50,.42,.45],an:[1.32,.7,.6],rr:[.40,.58,.55],tap:[.62,.6,.7,.8],wob:[.24,.18,.18,.1],up:[0,.12,.35,.6],leafUp:.9}, // kara çam (katmanlı)
 pinB:{tex:'pine',size:1.4,cards:420,rad:.34,flare:.3,roots:5,lean:.03,lev:2,cone:1,len:[17,3.6,1.5],ch:[40,6],st:[.20,.28],an:[1.5,.85],rr:[.26,.55],tap:[.93,.7,.8],wob:[.035,.10,.16],up:[0,-.22,.08],leafUp:.2}, // sedir (sugi)
 dedA:{tex:null,rad:.38,flare:.4,roots:6,lean:.2,lev:3,len:[3.6,3.4,2.2,1.3],ch:[4,4,3],st:[.45,.3,.3],an:[.95,.85,.8],rr:[.62,.6,.55],tap:[.45,.6,.7,.9],wob:[.24,.28,.3,.3],up:[0,.15,.1,.05]},
 dedB:{tex:null,rad:.3,flare:.4,roots:5,lean:-.3,lev:3,len:[4.6,2.6,1.8,1.1],ch:[5,3,3],st:[.35,.3,.3],an:[1.1,.9,.8],rr:[.5,.6,.55],tap:[.6,.6,.7,.9],wob:[.26,.3,.3,.3],up:[0,.1,.1,.05]},
 buA:{tex:'maple',size:.9,cards:70,rad:.06,lev:1,len:[.7,.8],ch:[7],st:[.05],an:[.9],rr:[.7],tap:[.6,.8],wob:[.2,.2],up:[0,.2]}
};
const skLeafM={},skWindV=(k)=>`#include <begin_vertex>
 {vec3 ip=instanceMatrix[3].xyz;float ph=ip.x*.17+ip.z*.13,hh=max(0.,position.y),gu=.65+.35*sin(uT*.31+ip.x*.011+ip.z*.017);
 float sw=(sin(uT*.95+ph)*.6+sin(uT*2.05+ph*1.7)*.22)*hh*hh*.0011*gu;transformed.x+=sw;transformed.z+=sw*.55;${k?'transformed+=vec3(sin(uT*3.1+position.x*2.3+ph),sin(uT*3.7+position.z*2.1+ph),cos(uT*3.3+position.y*2.7))*.028*gu;':''}}`;
function skLeafMat(tx,key,o={}){if(skLeafM[key])return skLeafM[key];const m=new THREE.MeshStandardMaterial({map:tx,alphaTest:o.at??.42,side:THREE.DoubleSide,roughness:.82,metalness:0,vertexColors:o.vc!==false,envMapIntensity:.85});m.customProgramCacheKey=()=>'skLeaf'+(o.nowind?'n':'')+(o.card?'c':'');
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uT:skU.uT,uSun:skU.uSun,uSunC:skU.uSunC,uDay:skU.uDay,uP:skU.uP});sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;varying vec3 vWl;').replace('#include <begin_vertex>',o.nowind?'#include <begin_vertex>':o.card?`#include <begin_vertex>
 {vec3 ip=instanceMatrix[3].xyz;float t=uv.y;t*=t;transformed.x+=(sin(uT*1.4+ip.x*.4+ip.z*.3)*.10+sin(uT*3.1+ip.z)*.03)*t;transformed.z+=sin(uT*1.1+ip.z*.5)*.07*t;}`:skWindV(1)).replace('#include <project_vertex>','#include <project_vertex>\n vWl=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uSun,uSunC,uP;uniform float uDay;varying vec3 vWl;')
  .replace('#include <alphatest_fragment>',`{ // mip alfasını koru, kamera ile oyuncu arasındaki yaprakları yumuşakça seyrelt
   vec3 a=cameraPosition,b=uP-a;float L=length(b),t=dot(vWl-a,b)/(L*L);float cd=distance(vWl,a);if((t>.02&&t<.95)||cd<7.){float d=distance(vWl,a+b*clamp(t,0.,1.));float f=min(smoothstep(1.3,4.2,d),smoothstep(2.5,7.,cd));float h=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(h>f*1.02+.10)discard;}}
  #include <alphatest_fragment>`)
  .replace('#include <color_fragment>','#include <color_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(l),diffuseColor.rgb,.80)*.93;}')
  .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n #ifdef DOUBLE_SIDED\n normal*=faceDirection;\n #endif')
  .replace('#include <emissivemap_fragment>',`{vec3 V=normalize(vWl-cameraPosition);float tr=pow(max(0.,dot(V,uSun)),3.)*.42+.05;totalEmissiveRadiance+=diffuseColor.rgb*(uSunC*tr*uDay*.55+vec3(.115,.118,.125)*(.25+.75*uDay));}`)};
 return skLeafM[key]=reg(m)}
let skBark=null;function skBarkMat(){if(skBark)return skBark;const m=new THREE.MeshStandardMaterial({map:tex('bark_brown_02','diff',1,true),normalMap:tex('bark_brown_02','nor',1),roughness:.95,envMapIntensity:.7});m.normalScale.set(1.3,1.3);m.customProgramCacheKey=()=>'skBark';m.onBeforeCompile=sh=>{sh.uniforms.uT=skU.uT;sh.uniforms.uP=skU.uP;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;varying vec3 vWl;').replace('#include <begin_vertex>',skWindV(0)).replace('#include <project_vertex>','#include <project_vertex>\n vWl=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uP;varying vec3 vWl;').replace('#include <map_fragment>','#include <map_fragment>\n{vec3 a=cameraPosition,b=uP-a;float L=length(b),t=dot(vWl-a,b)/(L*L);float cd=distance(vWl,a);if((t>.02&&t<.9)||cd<6.){float d=min(distance(vWl,a+b*clamp(t,0.,1.)),max(0.,cd-2.5)*.6);float h=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(h>smoothstep(.2,1.4,d)+.12)discard;}diffuseColor.rgb*=mix(vec3(.62,.66,.52),vec3(1.),smoothstep(0.,2.2,vWl.y-instY));}').replace('varying vec3 vWl;','varying vec3 vWl;varying float instY;');sh.vertexShader=sh.vertexShader.replace('varying vec3 vWl;','varying vec3 vWl;varying float instY;').replace('#include <project_vertex>','instY=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).y;\n#include <project_vertex>')};return skBark=reg(m)}
// impostor: LOD0 iki yönden dokuya çizilir, uzakta çapraz iki kart
function skImpostor(parts,h,rad){
 const W=512,H=512,rt=new THREE.WebGLRenderTarget(W*2,H,{samples:4}),sc=new THREE.Scene(),half=rad*1.04,cam=new THREE.OrthographicCamera(-half,half,h*1.02,-.5,.1,200),pr=[renderer.getRenderTarget(),renderer.autoClear,renderer.toneMapping,renderer.shadowMap.enabled];const cc=new THREE.Color();renderer.getClearColor(cc);const ca=renderer.getClearAlpha();
 sc.add(new THREE.HemisphereLight(0xffffff,0x8a8680,2.6));const dl=new THREE.DirectionalLight(0xffffff,1.1);dl.position.set(.4,1,.5);sc.add(dl);
 for(const p of parts){const s=p.mat,m=new THREE.MeshLambertMaterial({map:s.map,alphaTest:s.alphaTest?.35:0,side:THREE.DoubleSide,vertexColors:!!p.geo.attributes.color});sc.add(new THREE.Mesh(p.geo,m))}
 renderer.setClearColor(0,0);renderer.toneMapping=THREE.NoToneMapping;renderer.shadowMap.enabled=false;renderer.autoClear=false;renderer.setRenderTarget(rt);renderer.clear();
 for(let i=0;i<2;i++){rt.viewport.set(i*W,0,W,H);rt.scissor.set(i*W,0,W,H);rt.scissorTest=true;renderer.setRenderTarget(rt);cam.position.set(i?100:0,0,i?0:100);cam.lookAt(0,0,0);cam.updateMatrixWorld();renderer.render(sc,cam)}
 const px=new Uint8Array(W*2*H*4);renderer.readRenderTargetPixels(rt,0,0,W*2,H,px);renderer.setRenderTarget(pr[0]);renderer.autoClear=pr[1];renderer.toneMapping=pr[2];renderer.shadowMap.enabled=pr[3];renderer.setClearColor(cc,ca);rt.dispose();
 let R=0,G=0,B=0,n=0;for(let i=0;i<px.length;i+=4)if(px[i+3]>200){R+=px[i];G+=px[i+1];B+=px[i+2];n++}R/=n||1;G/=n||1;B/=n||1;const lut=Uint8Array.from({length:256},(_,i)=>{const v=i/255;return 255*(v<.0031308?v*12.92:1.055*v**(1/2.4)-.055)});
 for(let i=0;i<px.length;i+=4){const a=px[i+3]/255;for(let k=0;k<3;k++){const v=a>.05?Math.min(255,px[i+k]/a):[R,G,B][k];px[i+k]=lut[v*a+[R,G,B][k]*(1-a)|0]}}
 const t=new THREE.DataTexture(px,W*2,H);t.colorSpace=THREE.SRGBColorSpace;t.mipmaps=skMip(px,W*2,H,{esik:84,duz:1});t.generateMipmaps=false;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.needsUpdate=true;
 const g=new THREE.BufferGeometry(),p=[],nn=[],u=[],c=[],ix=[];for(let i=0;i<2;i++){const b=p.length/3;for(const [a,v] of [[0,0],[1,0],[1,1],[0,1]]){const s=(a*2-1)*half,y=-.5+(h*1.02+.5)*v;p.push(i?0:s,y,i?-s:0);const l=[i?.35:(a-.5)*.9,.75,i?-(a-.5)*.9:.35];nn.push(...l);u.push((i+a)/2,v);c.push(1,1,1)}ix.push(b,b+1,b+2,b,b+2,b+3)}
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);
 const m=new THREE.MeshStandardMaterial({map:t,alphaTest:.33,side:THREE.DoubleSide,roughness:.95,vertexColors:true,envMapIntensity:.85});m.customProgramCacheKey=()=>'skImp';m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n #ifdef DOUBLE_SIDED\n normal*=faceDirection;\n #endif').replace('#include <alphatest_fragment>','#include <alphatest_fragment>')};
 return{geo:g,mat:reg(m),cast:false,receive:false}
}
