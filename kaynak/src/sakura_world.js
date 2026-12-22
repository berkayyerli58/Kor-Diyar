/* Sakura dünyası: yükseklik verisi, arazi parçaları, akarsular, bitki örtüsü, yerleşim ve parçacıklar. */
const SKO=SKW.ox,skData={};
let skHgt=null;
// Oyuncu ayağı ile çizilen üçgenler aynı köşegeni kullanır.
function skGround(x,z){
 if(!skHgt)return 0;const N=SKW.n,u=clamp((x+SKW.half)/SKW.cell,0,N-1.001),v=clamp((z+SKW.half)/SKW.cell,0,N-1.001),i=u|0,j=v|0,f=u-i,g=v-j,p=j*N+i,a=skHgt[p],b=skHgt[p+1],c=skHgt[p+N],d=skHgt[p+N+1];
 return f+g<=1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g)}
const skSlope=(x,z)=>Math.hypot(skGround(x+1.5,z)-skGround(x-1.5,z),skGround(x,z+1.5)-skGround(x,z-1.5))/3;
const SK_PIER={x:536,z:388.5,l:14,w:1.45,y:0};
function skDeck(x,z){
 for(const b of SK_BRIDGES){const dx=x-b.x,dz=z-b.z;if(Math.abs(dx)>24||Math.abs(dz)>24)continue;const u=(dx*b.dx+dz*b.dz)/b.half,v=Math.abs(dx*b.dz-dz*b.dx);if(Math.abs(u)<=1.01&&v<=b.w)return b.y+b.rise*(1-Math.min(1,u*u))}
 if(Math.abs(x-SK_PIER.x)<SK_PIER.w&&Math.abs(z-SK_PIER.z)<=SK_PIER.l/2+.3)return SK_PIER.y;return -1e9}
const skHeight=(x,z)=>Math.max(skGround(x,z),skDeck(x,z));
function skWaterAt(x,z){let y=-1e9;const r=skRiverNear(x,z);if(r&&r.d<r.w+4)y=r.y;const l=skLakeAt(x,z);if(l&&l.q<1.25)y=Math.max(y,l.l.y);return y}
const skM=(k,x,z)=>{const m=skData['m'+k],n=m.width,i=clamp((x+SKW.half)/1600*n|0,0,n-1),j=clamp((z+SKW.half)/1600*n|0,0,n-1),p=(j*n+i)*4;return[m.data[p]/255,m.data[p+1]/255,m.data[p+2]/255]};
async function skLoadData(){
 if(skHgt)return;const [h,m1,m2]=await Promise.all(['h','m1','m2'].map(k=>skImg('assets/maps/sakura_'+k+'.webp')));
 const n=h.width*h.height,H_=new Float32Array(n);for(let i=0;i<n;i++)H_[i]=SKW.hMin+(h.data[i*4]*256+h.data[i*4+1])/65535*SKW.hSpan;skData.m1=m1;skData.m2=m2;skHgt=H_;
 // normal + yükseklik dokusu
 const N=SKW.n,F=new Uint16Array(n*4),hf=THREE.DataUtils.toHalfFloat;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,a=H_[j*N+Math.max(0,i-1)],b=H_[j*N+Math.min(N-1,i+1)],c=H_[Math.max(0,j-1)*N+i],d=H_[Math.min(N-1,j+1)*N+i];let x=(a-b)/(2*SKW.cell),z=(c-d)/(2*SKW.cell);const l=Math.hypot(x,1,z);F[k*4]=hf(x/l);F[k*4+1]=hf(1/l);F[k*4+2]=hf(z/l);F[k*4+3]=hf(H_[k])}
 const T=new THREE.DataTexture(F,N,N,THREE.RGBAFormat,THREE.HalfFloatType);T.minFilter=T.magFilter=THREE.LinearFilter;T.needsUpdate=true;skData.hn=T;
 const mt=m=>{const t=new THREE.DataTexture(new Uint8Array(m.data.buffer),m.width,m.height);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t};skData.t1=mt(m1);skData.t2=mt(m2);
 SK_PIER.y=SK_LAKES[0].y+.98;
}
/* ---------------- arazi ---------------- */
const SK_CH=[];
function skTerrain(root){
 const [D,N_,A]=kdTerrainArr,mat=new THREE.MeshStandardMaterial({roughness:1,metalness:0,envMapIntensity:.9});mat.customProgramCacheKey=()=>'skTerrain1';
 mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{tD:{value:D},tN:{value:N_},tA:{value:A},hn:{value:skData.hn},m1:{value:skData.t1},m2:{value:skData.t2},uT:skU.uT});
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform sampler2D hn;varying vec3 vWp;')
   .replace('#include <beginnormal_vertex>','vec2 huv=((modelMatrix*vec4(position,1.)).xz-vec2('+SKO+'.,0.)+800.)/1600.*(800./801.)+.5/801.;vec3 objectNormal=normalize(texture2D(hn,huv).xyz);')
   .replace('#include <project_vertex>','#include <project_vertex>\n vWp=(modelMatrix*vec4(transformed,1.)).xyz-vec3('+SKO+'.,0.,0.);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
precision highp sampler2DArray;uniform sampler2DArray tD,tN,tA;uniform sampler2D hn,m1,m2;varying vec3 vWp;vec3 kNw;vec3 kArm;vec3 kDet;float kWet;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
void lay(inout vec3 al,inout vec3 nn,inout vec3 ar,inout float tot,float w,float L,float s,float far,vec2 wp,vec3 tint,float nk){
 if(w<.015)return;vec2 u=wp*s;vec3 c=texture(tD,vec3(u,L)).rgb,a=texture(tA,vec3(u,L)).rgb,n=texture(tN,vec3(u,L)).xyz*2.-1.;
 vec2 u2=mat2(.80,.60,-.60,.80)*u*.37+vec2(.37,.79);vec3 c2=texture(tD,vec3(u2,L)).rgb;c=mix(c,c2,.32+.4*far);
 float hgt=dot(c,vec3(.3,.6,.1));float k=pow(w,1.35)*(.55+1.1*hgt);al+=c*tint*k;ar+=a*k;nn+=vec3(n.xy*nk,n.z)*k;tot+=k;}
vec3 trip(sampler2DArray t,float s,float L,vec3 b){return texture(t,vec3(vWp.zy*s,L)).rgb*b.x+texture(t,vec3(vWp.xz*s,L)).rgb*b.y+texture(t,vec3(vWp.xy*s,L)).rgb*b.z;}
vec3 kTerrain(){
 vec2 wp=vWp.xz,uv=(wp+800.)/1600.;vec4 q=texture2D(hn,uv*(800./801.)+.5/801.);kNw=normalize(q.xyz);vec3 a=texture2D(m1,uv).rgb,b=texture2D(m2,uv).rgb;
 float dist=distance(cameraPosition-vec3(${SKO}.,0.,0.),vWp),far=smoothstep(30.,190.,dist);
 float n1=ns(wp*.045),n2=ns(wp*.31+7.),n3=ns(wp*.0105+3.),sl=1.-kNw.y;
 float rock=smoothstep(.17,.36,sl+(n2-.5)*.09+(n1-.5)*.07)*(1.-a.g),snow=smoothstep(168.,212.,vWp.y+(n1-.5)*42.)*smoothstep(.52,.24,sl);
 float pave=a.g,road=a.r*(1.-pave),wet=a.b*(1.-pave);road=smoothstep(.18,.74,road+(n2-.5)*.34);wet=smoothstep(.12,.78,wet+(n2-.5)*.26);
 float forest=smoothstep(.25,.85,b.r+(n2-.5)*.42),dry=smoothstep(.2,.9,b.g+(n1-.5)*.5),keep=(1.-rock)*(1.-road)*(1.-pave)*(1.-wet*.92);
 vec2 wv=wp+(vec2(ns(wp*.05+9.),ns(wp*.05-31.))-.5)*2.4;vec3 al=vec3(0.),nn=vec3(0.),ar=vec3(0.);float tot=0.;
 vec3 gA=mix(vec3(.74,1.16,.66),vec3(1.10,1.24,.62),n3)*mix(vec3(.88,1.,.92),vec3(1.12,1.04,.86),n1);
 lay(al,nn,ar,tot,keep*(1.-forest*.86)*(1.-dry*.8),0.,.125,far,wv,gA,.62);
 lay(al,nn,ar,tot,keep*forest*(1.-dry*.5),1.,.19,far,wv,mix(vec3(.80,.94,.72),vec3(1.02,.96,.74),n1),.8);
 lay(al,nn,ar,tot,keep*dry*.95,4.,.16,far,wv,vec3(1.22,1.12,1.02),.9);
 lay(al,nn,ar,tot,road*(1.-rock*.6),2.,.23,far,wv,vec3(1.04,.92,.78),1.);
 lay(al,nn,ar,tot,wet*(1.-rock*.7),6.,.2,far,wv,vec3(.92,.90,.82),1.);
 if(pave>.015){vec2 pu=wp;lay(al,nn,ar,tot,smoothstep(.2,.7,pave+(n2-.5)*.25)*1.25,5.,.205,far,pu,mix(vec3(1.12,1.08,1.),vec3(.86,.90,.80),smoothstep(.45,.8,n1)),1.15);}
 if(rock>.015){vec3 bb=pow(abs(kNw),vec3(4.));bb/=bb.x+bb.y+bb.z;vec3 c=mix(trip(tD,.085,3.,bb),trip(tD,.021,3.,bb),.35+.35*far);float str=ns(vec2(vWp.y*.42+n1*5.,n3*9.)),l=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(l)*vec3(1.05,1.,.93),.62)*mix(.78,1.24,str)*1.22;c=mix(c,c*vec3(.72,.98,.60),smoothstep(.5,.2,sl)*.55*(1.-dry));
  vec3 n=trip(tN,.085,3.,bb)*2.-1.;float k=pow(rock,1.35)*(.55+1.1*l)*1.15;al+=c*k;ar+=trip(tA,.085,3.,bb)*k;nn+=vec3(n.xy*1.2,n.z)*k;tot+=k;}
 tot=max(tot,1e-4);al/=tot;ar/=tot;kDet=normalize(nn/tot+vec3(0.,0.,.05));
 // dökülmüş taç yaprakları / kızıl yapraklar
 float lit=b.b*(1.-rock)*(1.-wet)*smoothstep(.25,.6,n1+n2*.4);vec3 pc=mix(vec3(.74,.36,.44),vec3(.55,.16,.06),smoothstep(250.,330.,wp.x));
 if(dist<70.){vec2 g=wp*7.5,id=floor(g);vec2 o=vec2(h1(id),h1(id+17.))-.5;float d=length((fract(g)-.5-o*.62)*vec2(1.,1.7));float s=step(1.-lit*.34,h1(id+31.))*smoothstep(.30,.20,d);al=mix(al,pc*(.8+.4*h1(id+5.)),s*(1.-smoothstep(38.,70.,dist)));}
 al=mix(al,pc*.62,lit*.17*smoothstep(26.,72.,dist)+lit*.05);
 al=mix(al,vec3(.80,.84,.90),snow);ar.g=mix(ar.g,.7,snow);
 al*=.90+.20*n3;float w2=pave*(1.-rock)*smoothstep(.60,.68,ns(wp*.16+3.)+(n2-.5)*.10)*smoothstep(.97,.995,kNw.y);kWet=max(wet*.55,w2);al*=1.-.42*kWet;ar.g=mix(ar.g,.36,kWet*.8);ar.g=mix(ar.g,.10,w2);al*=1.-.35*w2;kDet=mix(kDet,vec3(0.,0.,1.),w2*.94);kArm=ar;kDet=mix(kDet,vec3(0.,0.,1.),far*.45);return al;}`)
   .replace('#include <map_fragment>','diffuseColor.rgb*=kTerrain()*mix(1.,kArm.r,.62);')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(kArm.g,.09,1.);')
   .replace('#include <normal_fragment_maps>','{vec3 T=normalize(vec3(1.,-kNw.x/max(.15,kNw.y),0.)),B=normalize(cross(T,kNw));vec3 w=normalize(T*kDet.x-B*kDet.y+kNw*kDet.z);normal=normalize((viewMatrix*vec4(w,0.)).xyz);}')};
 const M=reg(mat),n=16,cs=50,C=SKW.cell;
 // Üç ayrıntı düzeyi ortak indeks; kenarlar etekle kapanır.
 const steps=[1,2,5],idx=steps.map(st=>{const m=cs/st,a=[],W=m+1;for(let j=0;j<m;j++)for(let i=0;i<m;i++){const p=j*W+i;a.push(p,p+W,p+1,p+1,p+W,p+W+1)}const base=W*W,ring=[];for(let i=0;i<m;i++)ring.push(i);for(let j=0;j<m;j++)ring.push(j*W+m);for(let i=m;i>0;i--)ring.push(m*W+i);for(let j=m;j>0;j--)ring.push(j*W);for(let k=0;k<ring.length;k++){const q=(k+1)%ring.length;a.push(ring[k],ring[q],base+k,ring[q],base+q,base+k)}return{ring,ix:new THREE.Uint16BufferAttribute(a,1),W}});
 for(let cj=0;cj<n;cj++)for(let ci=0;ci<n;ci++){const lv=steps.map((st,L)=>{const {ring,ix,W}=idx[L],p=new Float32Array((W*W+ring.length)*3);let lo=1e9,hi=-1e9;for(let j=0;j<W;j++)for(let i=0;i<W;i++){const gi=ci*cs+i*st,gj=cj*cs+j*st,k=(j*W+i)*3,h=skHgt[gj*SKW.n+gi];p[k]=gi*C-SKW.half;p[k+1]=h;p[k+2]=gj*C-SKW.half;lo=Math.min(lo,h);hi=Math.max(hi,h)}ring.forEach((r,q)=>{const k=(W*W+q)*3;p[k]=p[r*3];p[k+1]=p[r*3+1]-6;p[k+2]=p[r*3+2]});
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(ix);g.boundingSphere=new THREE.Sphere(new THREE.Vector3((ci+.5)*cs*C-SKW.half,(lo+hi)/2,(cj+.5)*cs*C-SKW.half),Math.hypot(cs*C*.71,(hi-lo)/2+4));const m=new THREE.Mesh(g,M);m.receiveShadow=true;m.castShadow=false;m.visible=false;m.matrixAutoUpdate=false;root.add(m);return m});SK_CH.push({x:(ci+.5)*cs*C-SKW.half,z:(cj+.5)*cs*C-SKW.half,lv,cur:-1})}
 // harita dışı uzak sıradağlar
 const seg=300,rings=[[806,-30,0],[930,120,1],[1080,235,1],[1230,175,1],[1340,20,0]],p=[],ix=[];rings.forEach(([r,h,k])=>{for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a),sq=r/Math.pow(Math.pow(Math.abs(c),6)+Math.pow(Math.abs(s),6),1/6),q=(i%seg)/seg*Math.PI*2,nz=k?fbm(Math.cos(q)*4+r*.01+20,Math.sin(q)*4+9,5)*1.5-.35+.5*Math.abs(Math.sin(q*13+r)):1;p.push(c*sq,h*(k?.35+nz:1),s*sq)}});for(let j=0;j<rings.length-1;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i;ix.push(a,a+1,a+seg+1,a+1,a+seg+2,a+seg+1)}
 const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));fg.setIndex(ix);const fg2=fg.toNonIndexed();fg2.computeVertexNormals();fg.computeVertexNormals();const fm=new THREE.MeshStandardMaterial({color:0x4f5a58,roughness:1,side:THREE.DoubleSide});fm.customProgramCacheKey=()=>'skFar';fm.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>','#include <project_vertex>\nvWp=transformed;');sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <map_fragment>','float kq=sin(vWp.x*.071+sin(vWp.z*.043)*2.+vWp.y*.03)*.5+.5,kr=sin(vWp.z*.19+vWp.x*.15+sin(vWp.y*.11)*2.)*.5+.5;diffuseColor.rgb*=.62+.42*kq+.26*kr;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.89,.93),smoothstep(150.,230.,vWp.y+sin(vWp.x*.05)*14.+sin(vWp.z*.071)*12.));')};const f=new THREE.Mesh(fg,reg(fm));f.frustumCulled=false;root.add(f)
}
function skTerrainLOD(cx,cz){for(const c of SK_CH){const d=Math.hypot(Math.max(0,Math.abs(c.x-cx)-50),Math.max(0,Math.abs(c.z-cz)-50))/Q.lod,L=d<70?0:d<240?1:2;if(L!==c.cur){c.lv.forEach((m,i)=>m.visible=i===L);c.cur=L}}}

/* ---------------- su ---------------- */
async function skWater(root){
 const nt=await skTex('assets/tex/water_nor.webp');const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{hn:{value:null},nt:{value:null},sky:{value:null},uT:{value:0},uDay:{value:1},uSun:{value:new THREE.Vector3()},uSunC:{value:new THREE.Color()}}]),
  vertexShader:`attribute vec4 fl;varying vec3 vW;varying vec4 vF;varying vec2 vU;varying float vSp;
#include <common>
#include <fog_pars_vertex>
void main(){vF=fl;vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`uniform sampler2D hn,nt,sky;uniform float uT,uDay;uniform vec3 uSun,uSunC;varying vec3 vW;varying vec4 vF;varying vec2 vU;
#include <common>
#include <fog_pars_fragment>
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
vec3 skyc(vec3 d){d.y=max(d.y,.03);vec2 u=vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);return min(texture2D(sky,u).rgb,vec3(6.));}
void main(){
 vec2 lp=vW.xz-vec2(${SKO}.,0.);float g=texture2D(hn,(lp+800.)/1600.*(800./801.)+.5/801.).a,fall=smoothstep(.28,.9,vF.z),rap=smoothstep(.03,.2,vF.z),dep=vW.y-g;if(fall<.5&&dep<-.04)discard;dep=max(dep,0.);
 // akıntı yönünde iki fazlı kayan dalga
 vec2 f=vF.xy*(.35+vF.z*2.2);float p0=fract(uT*.16),p1=fract(uT*.16+.5),bl=abs(1.-2.*p0);vec2 a=lp*.085;
 vec3 n0=texture2D(nt,a-f*p0*.42).xyz*2.-1.,n1=texture2D(nt,a*1.0+vec2(.37,.61)-f*p1*.42).xyz*2.-1.,n2=texture2D(nt,lp*.31+vec2(uT*.021,-uT*.017)-f*p0*.6).xyz*2.-1.;
 vec2 nx=mix(n0.xy,n1.xy,bl)*.55+n2.xy*.35;float D=distance(cameraPosition,vW);nx*=mix(.62,.16,smoothstep(14.,170.,D))*(1.+rap*1.6);vec3 N=normalize(vec3(nx.x*.55,1.,nx.y*.55)),V=normalize(cameraPosition-vW);
 float nv=max(dot(N,V),.02),fr=.025+.975*pow(1.-nv,5.);vec3 R=reflect(-V,N);vec3 rf=skyc(R)*.58;rf=mix(vec3(.10,.13,.12)*(.4+uDay),rf,smoothstep(.0,.30,R.y+N.x*.05));
 vec3 deep=vec3(.010,.150,.165),shal=vec3(.10,.44,.41);vec3 body=mix(shal,deep,1.-exp(-dep*.75))*(.22+.95*uDay);float al=1.-exp(-dep*1.55);al=mix(al*.93,1.,fr);
 vec3 c=mix(body,rf,clamp(fr*1.05,0.,.92));vec3 Hh=normalize(V+uSun);c+=uSunC*pow(max(dot(N,Hh),0.),420.)*9.*uDay;
 float fn=ns(lp*1.5-f*uT*.9)*.5+ns(lp*4.3-f*uT*1.6+uT*.3)*.3+ns(lp*9.7-f*uT*2.+uT*.4)*.2;float shore=smoothstep(.42,.02,dep-(fn-.5)*.32)*smoothstep(.38,.66,fn+.18*sin(uT*.8+lp.x*.2))*.62;float ww=rap*smoothstep(.46,.74,fn+rap*.12)*.75;
 float foam=clamp(shore+ww+smoothstep(.76,.9,fn)*.22*smoothstep(.5,1.1,length(vF.xy))*smoothstep(120.,30.,D),0.,1.);
 if(fall>0.){float s=vU.y*.55,sp=uT*2.1;float st=ns(vec2(vU.x*13.,s*1.1+sp))*.5+ns(vec2(vU.x*31.,s*2.4+sp*1.7))*.33+ns(vec2(vU.x*70.,s*5.+sp*2.6))*.17;float ed=smoothstep(1.,.62,abs(vU.x)+(st-.5)*.55);float w=smoothstep(.30,.72,st+.16);vec3 fc=mix(vec3(.20,.36,.38),vec3(.93,.97,.98),w)*(.24+.80*uDay);c=mix(c,fc,fall);al=mix(al,ed*mix(.72,1.,w),fall);foam*=1.-fall;}
 c=mix(c,vec3(.90,.95,.94)*(.2+.8*uDay),foam);al=max(al,foam*.9)*smoothstep(-.02,.10,dep+fall);gl_FragColor=vec4(c,al);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`});Object.assign(mat.uniforms,{hn:{value:skData.hn},nt:{value:nt},sky:{value:K_REAL_SKY},uT:skU.uT,uDay:skU.uDay,uSun:skU.uSun,uSunC:skU.uSunC});
 const add=(p,u,f,ix)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('fl',new THREE.Float32BufferAttribute(f,4));g.setIndex(ix);g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.renderOrder=2;m.matrixAutoUpdate=false;root.add(m);return m};
 const falls=[];
 for(const r of SK_RIVER_LINES){let L=r.line;const lk=(r.id==='ana'?p=>Math.hypot((p[0]-SK_LAKES[0].x)/SK_LAKES[0].rx,(p[1]-SK_LAKES[0].z)/SK_LAKES[0].rz)>.96:()=>true);
  // dik yerlerde sık örnek
  for(let s0=0;s0<L.length-1;s0+=60){const part=L.slice(s0,Math.min(L.length,s0+61)),p=[],u=[],f=[],ix=[],W=8;let along=s0*2;
   part.forEach((q,i)=>{const gi=s0+i,a=L[Math.max(0,gi-1)],b=L[Math.min(L.length-1,gi+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,dr=Math.max(0,(a[2]-b[2])/l);if(i)along+=Math.hypot(q[0]-part[i-1][0],q[1]-part[i-1][1],q[2]-part[i-1][2]);const hw=q[3]+(dr>.6?1.2:3.4);
    for(let k=0;k<=W;k++){const t=k/W*2-1;p.push(q[0]-dz/l*hw*t,q[2]+(dr>.6?-.6*t*t+.25*Math.sin(k*2.1+i):0),q[1]+dx/l*hw*t);u.push(t,along);f.push(dx/l,dz/l,dr,0)}
    if(i<part.length-1&&(lk(q)||lk(part[i+1])))for(let k=0;k<W;k++){const c=i*(W+1)+k;ix.push(c,c+1,c+W+1,c+1,c+W+2,c+W+1)}
    if(dr>.9&&a[2]-b[2]>2){const F=falls[falls.length-1];if(F&&Math.hypot(F.x-q[0],F.z-q[1])<16){F.y1=b[2];F.x=b[0];F.z=b[1]}else falls.push({x:b[0],z:b[1],y0:a[2],y1:b[2],w:q[3],dx:dx/l,dz:dz/l})}});
   add(p,u,f,ix)}}
 for(const l of SK_LAKES){const p=[0+l.x,l.y,l.z],u=[0,0],f=[.1,.05,0,0],ix=[],R=10,S=48;for(let j=1;j<=R;j++)for(let i=0;i<=S;i++){const a=i/S*6.28318,q=j/R*1.24;p.push(l.x+Math.cos(a)*l.rx*q,l.y-.012,l.z+Math.sin(a)*l.rz*q);u.push(0,0);f.push(.12*Math.cos(a+1.6),.12*Math.sin(a+1.6),0,0)}for(let i=0;i<S;i++)ix.push(0,1+i+1,1+i);for(let j=0;j<R-1;j++)for(let i=0;i<S;i++){const a=1+j*(S+1)+i;ix.push(a,a+1,a+S+1,a+1,a+S+2,a+S+1)}add(p,u,f,ix)}
 for(const [x,z,w,d,r] of SK_FARMS){const c=Math.cos(r),s=Math.sin(r);for(let k=-1;k<=1;k++){const v0=k*d*.66-d*.3,v1=k*d*.66+d*.3,p=[],u=[],f=[];let y=0;for(let i=-3;i<=3;i++)y+=skGround(x+i*w*.25*c+k*d*.66*s,z-i*w*.25*s+k*d*.66*c)/7;for(const [a,b] of [[-w+1,v0],[w-1,v0],[w-1,v1],[-w+1,v1]]){p.push(x+a*c+b*s,y+.16,z-a*s+b*c);u.push(0,0);f.push(.05,.03,0,0)}add(p,u,f,[0,3,2,0,2,1])}}
 return falls}
