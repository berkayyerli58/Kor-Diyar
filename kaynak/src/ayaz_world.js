/* Ayaz Dağları dünyası: yükseklik, karlı arazi, donmuş sular, gökyüzü ve kuzey ışığı, kar yağışı, ayak izi. Yerel koordinat. */
const AYO=AYW.ox,ayData={},AY_FIELDS=[],AY_LAMPS=[],AY_EMIT=[],ayAnim={};
let ayHgt=null,ayRoot=null;
const AY_SUN=new THREE.Vector3(.46,.50,.73).normalize();
const ayU={uT:skU.uT,uDay:{value:1},uC:{value:new THREE.Vector3()},uP:{value:new THREE.Vector3()},uCl:{value:.3},uKar:{value:0},uRz:{value:.3},uSis:{value:0},uAu:{value:0},uFog:{value:new THREE.Color()},uSun:{value:AY_SUN.clone()}};
let ayRnd=(()=>{let s=45060;return(a=0,b=1)=>{s=(s*16807)%2147483647;return a+s/2147483647*(b-a)}})();
function ayGround(x,z){
 if(!ayHgt)return 0;const N=AYW.n,u=clamp((x+AYW.half)/AYW.cell,0,N-1.001),v=clamp((z+AYW.half)/AYW.cell,0,N-1.001),i=u|0,j=v|0,f=u-i,g=v-j,p=j*N+i,a=ayHgt[p],b=ayHgt[p+1],c=ayHgt[p+N],d=ayHgt[p+N+1];
 return f+g<=1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g)}
const aySlope=(x,z)=>Math.hypot(ayGround(x+1.5,z)-ayGround(x-1.5,z),ayGround(x,z+1.5)-ayGround(x,z-1.5))/3;
function ayIce(x,z){let y=-1e9;const r=ayRiverNear(x,z);if(r&&r.d<r.w+3.3)y=r.y;const l=ayLakeAt(x,z);if(l&&l.q<1.22)y=Math.max(y,l.l.y);return y}
function ayDeck(x,z){for(const b of AY_BRIDGES){const dx=x-b.x,dz=z-b.z;if(Math.abs(dx)>30||Math.abs(dz)>30)continue;const u=(dx*b.dx+dz*b.dz)/b.half,v=Math.abs(dx*b.dz-dz*b.dx);if(Math.abs(u)<=1.01&&v<=b.w)return b.y+ayYay(b)*(1-Math.min(1,u*u))}return -1e9}
const ayYay=b=>b.kind==='halat'?-.55:b.rise; // asma köprü ortada sarkar
const ayHeight=(x,z)=>Math.max(ayGround(x,z),ayIce(x,z),ayDeck(x,z));
const ayM=(k,x,z)=>{const m=ayData['m'+k],n=m.width,i=clamp((x+AYW.half)/1600*n|0,0,n-1),j=clamp((z+AYW.half)/1600*n|0,0,n-1),p=(j*n+i)*4;return[m.data[p]/255,m.data[p+1]/255,m.data[p+2]/255]};
async function ayLoadData(){
 if(ayHgt)return;const [h,m1,m2]=await Promise.all(['h','m1','m2'].map(k=>skImg('assets/maps/ayaz_'+k+'.webp')));
 const n=h.width*h.height,H_=new Float32Array(n);for(let i=0;i<n;i++)H_[i]=AYW.hMin+(h.data[i*4]*256+h.data[i*4+1])/65535*AYW.hSpan;ayData.m1=m1;ayData.m2=m2;ayHgt=H_;
 const N=AYW.n,F=new Uint16Array(n*4),hf=THREE.DataUtils.toHalfFloat;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,a=H_[j*N+Math.max(0,i-1)],b=H_[j*N+Math.min(N-1,i+1)],c=H_[Math.max(0,j-1)*N+i],d=H_[Math.min(N-1,j+1)*N+i];let x=(a-b)/(2*AYW.cell),z=(c-d)/(2*AYW.cell);const l=Math.hypot(x,1,z);F[k*4]=hf(x/l);F[k*4+1]=hf(1/l);F[k*4+2]=hf(z/l);F[k*4+3]=hf(H_[k])}
 const T=new THREE.DataTexture(F,N,N,THREE.RGBAFormat,THREE.HalfFloatType);T.minFilter=T.magFilter=THREE.LinearFilter;T.needsUpdate=true;ayData.hn=T;
 const mt=m=>{const t=new THREE.DataTexture(new Uint8Array(m.data.buffer),m.width,m.height);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t};ayData.t1=mt(m1);ayData.t2=mt(m2);
 [ayData.kd,ayData.kn,ayData.buz]=await Promise.all([skTex('assets/tex/snow_02_diff_1k.webp',{srgb:true}),skTex('assets/tex/snow_02_nor_1k.webp'),skTex('assets/ayaz/buz.webp')])}
const AY_GLN=`float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}`;
/* ---------------- arazi: taze, ezilmiş, kirli kar; buzlu kaya; donmuş toprak ---------------- */
const AY_CH=[];
function ayTerrain(root){
 const [D,N_,A]=kdTerrainArr,mat=new THREE.MeshStandardMaterial({roughness:1,metalness:0,envMapIntensity:1});mat.customProgramCacheKey=()=>'ayTerrain1';
 mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{tD:{value:D},tN:{value:N_},tA:{value:A},kd:{value:ayData.kd},kn:{value:ayData.kn},hn:{value:ayData.hn},m1:{value:ayData.t1},m2:{value:ayData.t2},uT:ayU.uT,uKar:ayU.uKar});
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform sampler2D hn;varying vec3 vWp;')
   .replace('#include <beginnormal_vertex>',`vec2 huv=((modelMatrix*vec4(position,1.)).xz-vec2(${AYO}.,0.)+800.)/1600.*(800./801.)+.5/801.;vec3 objectNormal=normalize(texture2D(hn,huv).xyz);`)
   .replace('#include <project_vertex>',`#include <project_vertex>\n vWp=(modelMatrix*vec4(transformed,1.)).xyz-vec3(${AYO}.,0.,0.);`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
precision highp sampler2DArray;uniform sampler2DArray tD,tN,tA;uniform sampler2D hn,m1,m2,kd,kn;uniform float uKar;varying vec3 vWp;vec3 kNw;vec3 kDet;float kRo;float kPar;
${AY_GLN}
vec3 trip(sampler2DArray t,float s,float L,vec3 b){return texture(t,vec3(vWp.zy*s,L)).rgb*b.x+texture(t,vec3(vWp.xz*s,L)).rgb*b.y+texture(t,vec3(vWp.xy*s,L)).rgb*b.z;}
vec3 kTerrain(){
 vec2 wp=vWp.xz,uv=(wp+800.)/1600.;vec4 q=texture2D(hn,uv*(800./801.)+.5/801.);kNw=normalize(q.xyz);vec3 a=texture2D(m1,uv).rgb,b=texture2D(m2,uv).rgb;
 float dist=distance(cameraPosition-vec3(${AYO}.,0.,0.),vWp),far=smoothstep(26.,170.,dist);
 float n1=ns(wp*.045),n2=ns(wp*.31+7.),n3=ns(wp*.0105+3.),n4=ns(wp*1.9),sl=1.-kNw.y;
 // kar: iki ölçekte doku, rüzgâr yığıntısı, sırtlarda parlak, çukurda mavi
 vec2 ru=vec2(dot(wp,vec2(.86,.5)),dot(wp,vec2(-.5,.86)));float ri=sin(ru.x*2.1+ns(wp*.42)*5.5+n1*4.);
 vec3 s1=texture2D(kd,wp*.115).rgb,s2=texture2D(kd,mat2(.8,.6,-.6,.8)*wp*.031).rgb;float sg=dot(mix(s1,s2,.45+.3*far),vec3(.333));
 vec3 snow=mix(vec3(.60,.70,.86),vec3(.90,.935,.98),smoothstep(.30,.72,sg*.8+n1*.32+n3*.12));
 vec3 sn=mix(texture2D(kn,wp*.115).xyz,texture2D(kn,mat2(.8,.6,-.6,.8)*wp*.031).xyz,.4)*2.-1.;sn.xy*=.95;
 float wind=smoothstep(.35,.8,b.b+(n1-.5)*.5)*(1.-far);sn.xy+=vec2(.86,.5)*cos(ru.x*2.1+ns(wp*.42)*5.5+n1*4.)*.17*(.35+wind);snow*=1.+.045*ri*(.3+wind);
 vec3 al=snow;vec3 nn=sn;float ro=.86;
 // donmuş toprak ve taşlık: kar seyrelir
 float frozen=smoothstep(.42,.92,b.g*.9+(n2-.5)*.55+(n1-.5)*.7)*(1.-a.g);
 if(frozen>.02){vec2 w2=wp+(vec2(n1,n3)-.5)*3.;vec3 e=mix(texture(tD,vec3(w2*.17,2.)).rgb,texture(tD,vec3(w2*.13,3.)).rgb,smoothstep(.4,.7,n3+n2*.3));e=mix(vec3(dot(e,vec3(.333))),e,.55)*vec3(.72,.77,.86);float k=frozen*smoothstep(.30,.72,n4*.45+n2*.45+dot(e,vec3(.5)));al=mix(al,e,k*.86);nn=mix(nn,texture(tN,vec3(w2*.15,3.)).xyz*2.-1.,k);ro=mix(ro,.78,k);}
 // orman altı: iğne yaprak, dal kırıntısı
 float forest=smoothstep(.45,1.,b.r+(n2-.5)*.6)*(1.-a.g);{vec3 e=texture(tD,vec3(wp*.21,1.)).rgb*vec3(.62,.60,.58);al=mix(al,e,forest*smoothstep(.56,.80,n4*.5+ns(wp*.8+4.)*.5)*.62);}
 // yol: ezilmiş kar, çamur izi, buzlanma
 float road=smoothstep(.16,.72,a.r+(n2-.5)*.34)*(1.-a.g);if(road>.01){vec3 e=texture(tD,vec3(wp*.23,2.)).rgb*vec3(.74,.73,.76);float cr=smoothstep(.38,.66,n4*.35+n2*.4+ns(wp*.12+20.)*.35);vec3 p=mix(vec3(.60,.655,.73)*(.72+.42*sg),e,cr*.60);p=mix(p,vec3(.42,.55,.68),a.b*.45*(1.-cr));al=mix(al,p,road*.9);nn=mix(nn,mix(sn*vec3(1.6,1.6,1.),texture(tN,vec3(wp*.23,2.)).xyz*2.-1.,cr),road*.8);ro=mix(ro,mix(.55,.8,cr),road);}
 // taş döşeme: derzlerde kar kalır
 float pave=smoothstep(.2,.7,a.g+(n2-.5)*.22);if(pave>.01){vec3 c=texture(tD,vec3(wp*.205,5.)).rgb;vec3 n=texture(tN,vec3(wp*.205,5.)).xyz*2.-1.;float g=dot(c,vec3(.333));vec3 p=vec3(g)*vec3(.88,.95,1.08)*1.05;float ks=max(smoothstep(.40,.22,g+(n1-.5)*.12),smoothstep(.52,.74,n1*.55+n2*.38+uKar*.10));p=mix(p,snow*.93,ks*.92);al=mix(al,p,pave);nn=mix(nn,mix(n*vec3(1.2,1.2,1.),sn,ks),pave);ro=mix(ro,mix(.62,.86,ks),pave);}
 // su kıyısı: buz tutmuş bant
 float wet=smoothstep(.30,.86,a.b+(n2-.5)*.3)*(1.-a.g)*(1.-road);al=mix(al,vec3(.56,.72,.84)*(.8+.3*sg),wet*.55);ro=mix(ro,.32,wet*.7);
 // yalçın kaya: çatlaklarda kar, üstünde ince buz
 float rock=smoothstep(.20,.40,sl+(n2-.5)*.11+(n1-.5)*.09)*(1.-a.g*.9);kPar=1.-rock;
 if(rock>.01){vec3 bb=pow(abs(kNw),vec3(4.));bb/=bb.x+bb.y+bb.z;vec3 c=mix(trip(tD,.085,3.,bb),trip(tD,.021,3.,bb),.4+.35*far);float str=ns(vec2(vWp.y*.36+n1*5.,n3*9.)),l=dot(c,vec3(.333));c=vec3(l)*mix(vec3(.72,.82,.98),vec3(.98,.98,1.),str)*mix(.70,1.22,str)*1.12;
  vec3 n=trip(tN,.085,3.,bb)*2.-1.;float led=smoothstep(.46,.62,(1.-sl)*.55+ns(vec2(vWp.y*.9+n2*2.,dot(wp,vec2(.13,.11))))*.42+(n2-.5)*.25);c=mix(c,snow*.96,led*.88);float ice=smoothstep(.62,.80,ns(wp*.07+vWp.y*.05)+.12*n2)*(1.-led);c=mix(c,vec3(.44,.62,.78)*(.6+.8*l),ice*.6);
  al=mix(al,c,rock);nn=mix(nn,mix(n*vec3(1.3,1.3,1.),sn,led),rock);ro=mix(ro,mix(mix(.86,.30,ice),.88,led),rock);}
 al=mix(al,al*vec3(.86,.93,1.05),smoothstep(150.,230.,vWp.y)*.5);al*=.93+.13*n3;
 kRo=ro;kDet=normalize(vec3(nn.xy*(1.-far*.5),max(.2,nn.z)));return al;}`)
   .replace('#include <map_fragment>','diffuseColor.rgb*=kTerrain();')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(kRo,.09,1.);')
   .replace('#include <normal_fragment_maps>','{vec3 T=normalize(vec3(1.,-kNw.x/max(.15,kNw.y),0.)),B=normalize(cross(T,kNw));vec3 w=normalize(T*kDet.x-B*kDet.y+kNw*kDet.z);normal=normalize((viewMatrix*vec4(w,0.)).xyz);}')
   // yakın karda tek tek kristal parıltısı
   .replace('#include <emissivemap_fragment>',`{float d=length(vViewPosition);if(d<34.){vec2 g=vWp.xz*24.;vec2 id=floor(g);float r=h1(id),tw=h1(id+floor(vViewPosition.xy*2.5));totalEmissiveRadiance+=vec3(.75,.88,1.)*step(.985,r)*step(.86,tw)*smoothstep(.42,.1,length(fract(g)-.5))*kPar*smoothstep(34.,8.,d)*.55*diffuseColor.b;}}`)};
 const M=reg(mat),n=16,cs=50,C=AYW.cell;
 const steps=[1,2,5],idx=steps.map(st=>{const m=cs/st,a=[],W=m+1;for(let j=0;j<m;j++)for(let i=0;i<m;i++){const p=j*W+i;a.push(p,p+W,p+1,p+1,p+W,p+W+1)}const base=W*W,ring=[];for(let i=0;i<m;i++)ring.push(i);for(let j=0;j<m;j++)ring.push(j*W+m);for(let i=m;i>0;i--)ring.push(m*W+i);for(let j=m;j>0;j--)ring.push(j*W);for(let k=0;k<ring.length;k++){const q=(k+1)%ring.length;a.push(ring[k],ring[q],base+k,ring[q],base+q,base+k)}return{ring,ix:new THREE.Uint16BufferAttribute(a,1),W}});
 for(let cj=0;cj<n;cj++)for(let ci=0;ci<n;ci++){const lv=steps.map((st,L)=>{const {ring,ix,W}=idx[L],p=new Float32Array((W*W+ring.length)*3);let lo=1e9,hi=-1e9;for(let j=0;j<W;j++)for(let i=0;i<W;i++){const gi=ci*cs+i*st,gj=cj*cs+j*st,k=(j*W+i)*3,h=ayHgt[gj*AYW.n+gi];p[k]=gi*C-AYW.half;p[k+1]=h;p[k+2]=gj*C-AYW.half;lo=Math.min(lo,h);hi=Math.max(hi,h)}ring.forEach((r,q)=>{const k=(W*W+q)*3;p[k]=p[r*3];p[k+1]=p[r*3+1]-6;p[k+2]=p[r*3+2]});
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(ix);g.boundingSphere=new THREE.Sphere(new THREE.Vector3((ci+.5)*cs*C-AYW.half,(lo+hi)/2,(cj+.5)*cs*C-AYW.half),Math.hypot(cs*C*.71,(hi-lo)/2+4));const m=new THREE.Mesh(g,M);m.receiveShadow=true;m.visible=false;m.matrixAutoUpdate=false;root.add(m);return m});AY_CH.push({x:(ci+.5)*cs*C-AYW.half,z:(cj+.5)*cs*C-AYW.half,lv,cur:-1})}
 // harita dışındaki karlı sıradağlar
 const seg=300,rings=[[806,-30,0],[930,150,1],[1080,290,1],[1230,230,1],[1340,20,0]],p=[],ix=[];rings.forEach(([r,h,k])=>{for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a),sq=r/Math.pow(Math.pow(Math.abs(c),6)+Math.pow(Math.abs(s),6),1/6),q=(i%seg)/seg*Math.PI*2,nz=k?fbm(Math.cos(q)*4+r*.01+60,Math.sin(q)*4+19,5)*1.6-.35+.55*Math.abs(Math.sin(q*11+r)):1;p.push(c*sq,h*(k?.35+nz:1),s*sq)}});for(let j=0;j<rings.length-1;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i;ix.push(a,a+1,a+seg+1,a+1,a+seg+2,a+seg+1)}
 const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));fg.setIndex(ix);fg.computeVertexNormals();const fm=new THREE.MeshStandardMaterial({color:0xb9c6d8,roughness:1,side:THREE.DoubleSide});fm.customProgramCacheKey=()=>'ayFar';fm.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>','#include <project_vertex>\nvWp=transformed;');sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;'+AY_GLN).replace('#include <map_fragment>','float kr=ns(vec2(dot(vWp.xz,vec2(.031,.027)),vWp.y*.055))*.6+ns(vWp.xz*.021+vWp.y*.03)*.5;diffuseColor.rgb=mix(vec3(.20,.24,.31),vec3(.78,.84,.92),smoothstep(.38,.62,kr+(vWp.y-120.)*.0012));')};const f=new THREE.Mesh(fg,reg(fm));f.frustumCulled=false;root.add(f)}
function ayTerrainLOD(cx,cz){for(const c of AY_CH){const d=Math.hypot(Math.max(0,Math.abs(c.x-cx)-50),Math.max(0,Math.abs(c.z-cz)-50))/Q.lod,L=d<70?0:d<240?1:2;if(L!==c.cur){c.lv.forEach((m,i)=>m.visible=i===L);c.cur=L}}}
/* ---------------- donmuş sular: çatlak, kabarcık, üstünde sürüklenen kar ---------------- */
function ayWater(root){
 const mat=new THREE.MeshStandardMaterial({roughness:.2,metalness:0,envMapIntensity:1.15,side:THREE.DoubleSide});mat.customProgramCacheKey=()=>'ayBuz1';
 mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{bz:{value:ayData.buz},hn:{value:ayData.hn},uT:ayU.uT,uKar:ayU.uKar,uDay:ayU.uDay});sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 fl;varying vec3 vWp,vF;').replace('#include <project_vertex>',`#include <project_vertex>\nvF=fl;vWp=(modelMatrix*vec4(transformed,1.)).xyz-vec3(${AYO}.,0.,0.);`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vWp,vF;uniform sampler2D bz,hn;uniform float uT,uKar,uDay;float kRo,kKar;${AY_GLN}`)
  .replace('#include <map_fragment>',`{vec2 p=vWp.xz,w=(vec2(ns(p*.09),ns(p*.09+40.))-.5)*7.;float g=texture2D(hn,(p+800.)/1600.*(800./801.)+.5/801.).a,dep=max(0.,vWp.y-g),fall=smoothstep(.35,.9,vF.z);
   vec3 V=normalize(cameraPosition-vec3(${AYO}.,0.,0.)-vWp);vec2 px=V.xz/max(.25,V.y);vec3 A=texture2D(bz,(p+w)*.045).rgb,A2=texture2D(bz,(p+w-px*.35)*.083+.31).rgb,A3=texture2D(bz,(p-px*.8)*.052+.6).rgb;
   float cl=A3.g*.6+ns(p*.05)*.5;vec3 c=mix(vec3(.030,.135,.215),vec3(.16,.42,.55),smoothstep(.25,.95,cl))*(1.-.35*smoothstep(.2,2.,dep));c+=vec3(.32,.46,.52)*A2.b*.30;
   c=mix(c,vec3(.66,.83,.92),clamp(A.r*.85+A2.r*.40,0.,1.)*.72);
   float sr=ns(vec2(dot(p,vec2(.86,.5))*.35-uT*.02,dot(p,vec2(-.5,.86))*.09))*.6+ns(p*.23)*.4;kKar=max(smoothstep(.55-.10*uKar,.72,sr+(ns(p*2.3)-.5)*.16),smoothstep(.34,.02,dep-(ns(p*.9)-.5)*.35));kKar*=1.-fall;
   c=mix(c,vec3(.80,.865,.94)*(.86+.2*ns(p*3.)),kKar*.93);kRo=mix(.10+.22*A.g+.35*A.r,.88,kKar);
   if(fall>0.){float st=ns(vec2(vF.x*9.,vWp.y*.22))*.55+ns(vec2(vF.x*24.,vWp.y*.5+3.))*.45;vec3 f=mix(vec3(.20,.46,.62),vec3(.86,.94,.99),smoothstep(.28,.72,st));c=mix(c,f,fall);kRo=mix(kRo,.16+.4*st,fall);}
   diffuseColor.rgb=c;}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(kRo,.07,1.);')
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(.02,.09,.13)*(1.-kKar)*(.15+.5*uDay);')};reg(mat);
 const add=(p,f,ix)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('fl',new THREE.Float32BufferAttribute(f,3));g.setIndex(ix);g.computeVertexNormals();const nr=g.attributes.normal;for(let i=0;i<nr.count;i++)if(nr.getY(i)<0)nr.setXYZ(i,-nr.getX(i),-nr.getY(i),-nr.getZ(i));g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.matrixAutoUpdate=false;root.add(m)};const falls=[];
 for(const r of AY_RIVER_LINES){const L=r.line;for(let s0=0;s0<L.length-1;s0+=60){const part=L.slice(s0,Math.min(L.length,s0+61)),p=[],f=[],ix=[],W=8;
   part.forEach((q,i)=>{const gi=s0+i,a=L[Math.max(0,gi-1)],b=L[Math.min(L.length-1,gi+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,dr=Math.max(0,(a[2]-b[2])/l),hw=q[3]+(dr>.6?1.4:3.4);for(let k=0;k<=W;k++){const t=k/W*2-1;p.push(q[0]-dz/l*hw*t,q[2]+(dr>.5?.35*Math.sin(k*2.3+i*.4):0),q[1]+dx/l*hw*t);f.push(t*hw*.3,0,dr)}if(i<part.length-1&&!AY_LAKES.some(k=>Math.hypot((q[0]-k.x)/k.rx,(q[1]-k.z)/k.rz)<.95&&Math.hypot((part[i+1][0]-k.x)/k.rx,(part[i+1][1]-k.z)/k.rz)<.95))for(let k=0;k<W;k++){const c=i*(W+1)+k;ix.push(c,c+1,c+W+1,c+1,c+W+2,c+W+1)}
    if(dr>.7){const F=falls.at(-1);if(F&&Math.hypot(F.x-q[0],F.z-q[1])<18){F.y1=b[2]}else falls.push({x:q[0],z:q[1],y0:a[2],y1:b[2],w:q[3],dx:dx/l,dz:dz/l})}});add(p,f,ix)}}
 for(const l of AY_LAKES){const p=[l.x,l.y,l.z],f=[0,0,0],ix=[],R=12,S=56;for(let j=1;j<=R;j++)for(let i=0;i<=S;i++){const a=i/S*6.28318,q=j/R*1.22;p.push(l.x+Math.cos(a)*l.rx*q,l.y-.012,l.z+Math.sin(a)*l.rz*q);f.push(0,0,0)}for(let i=0;i<S;i++)ix.push(0,1+i+1,1+i);for(let j=0;j<R-1;j++)for(let i=0;i<S;i++){const a=1+j*(S+1)+i;ix.push(a,a+1,a+S+1,a+1,a+S+2,a+S+1)}add(p,f,ix)}
 return falls}
/* ---------------- gökyüzü: hareketli bulut, yıldız, kuzey ışığı ---------------- */
function aySkyMat(dl){return new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{uT:ayU.uT,uDay:dl?{value:1}:ayU.uDay,uCl:dl?{value:.45}:ayU.uCl,uAu:dl?{value:0}:ayU.uAu,uSis:dl?{value:0}:ayU.uSis,uFog:ayU.uFog,uSun:ayU.uSun},defines:{ADIM:qk==='low'?7:14},vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 vD;uniform float uT,uDay,uCl,uAu,uSis;uniform vec3 uFog,uSun;${AY_GLN}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
void main(){vec3 d=normalize(vD);float h=max(d.y,0.),sd=max(dot(d,uSun),0.);
 vec3 gun=mix(vec3(.47,.66,.90),vec3(.085,.235,.60),pow(h,.48)),gece=mix(vec3(.050,.080,.145),vec3(.008,.016,.045),pow(h,.6));vec3 c=mix(gece,gun,uDay);
 c+=vec3(1.,.86,.66)*(pow(sd,9.)*.20+pow(sd,300.)*2.5+smoothstep(.99955,.99975,sd)*14.)*uDay;
 if(uDay<.9){vec2 s=d.xz/(1.+abs(d.y))*210.;vec2 i=floor(s);float r=h1(i);float st=step(.988,r)*smoothstep(.38,.05,length(fract(s)-.5))*(.6+.4*sin(uT*2.+r*900.));c+=vec3(.8,.9,1.)*st*(1.-uDay)*smoothstep(.02,.25,h)*1.1;float mo=max(dot(d,normalize(vec3(-.4,.55,-.73))),0.);c+=vec3(.75,.86,1.)*(smoothstep(.99965,.9998,mo)*1.6+pow(mo,60.)*.07)*(1.-uDay);}
 // kuzey ışığı: yüksek katmanda dalgalanan perdeler
 if(uAu>.01&&d.y>.03){vec3 au=vec3(0.);for(int k=0;k<ADIM;k++){float f=float(k)/float(ADIM);float y=.62+f*.95;vec2 p=d.xz/max(d.y+.10,.12)*y;p+=vec2(uT*.010,uT*.004);float w=ns(p*.55+vec2(uT*.02,0.))*3.2;float l=abs(sin(p.x*.62+p.y*.35+w));float per=pow(1.-l,7.)*(.45+.75*ns(vec2(p.x*7.+w*3.,p.y*1.5+uT*.12)));vec3 r=mix(vec3(.10,1.,.42),mix(vec3(.10,.52,1.),vec3(.62,.20,1.),smoothstep(.45,1.,f)),smoothstep(.15,.6,f));au+=r*per*(1.-f*.75);}c+=au/float(ADIM)*uAu*4.2*smoothstep(.03,.22,d.y);}
 if(d.y>.005){vec2 p=d.xz/(d.y+.16);float n=fb(p*1.05+vec2(uT*.0085,uT*.003)),n2=fb(p*2.6-vec2(uT*.006,0.)+n);float e=mix(.70,.16,uCl),m=smoothstep(e,e+.30,n*.72+n2*.30);float ic=smoothstep(.2,.9,n2*.6+n*.5);vec3 cg=mix(vec3(.96,.97,1.),vec3(.42,.52,.68),ic*(.55+.45*uCl))+vec3(1.,.86,.72)*pow(sd,5.)*.25*(1.-uCl);vec3 cn=mix(vec3(.085,.11,.17),vec3(.025,.035,.065),ic);c=mix(c,mix(cn,cg,uDay),m*smoothstep(.0,.16,d.y)*(.90+.1*uCl));}
 c=mix(c,uFog*mix(vec3(1.),vec3(1.12,1.18,1.28),uSis),max(smoothstep(.16,-.02,d.y)*.92,uSis));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})}
let aySky=null;
function aySkyKur(root){const g=new THREE.SphereGeometry(1,32,20),m=new THREE.Mesh(g,aySkyMat(false));m.frustumCulled=false;m.renderOrder=-10;root.add(m);const s=new THREE.Scene(),q=new THREE.Mesh(g,aySkyMat(true));q.material.vertexShader='varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(position*20.,1.);}';ayU.uFog.value.setRGB(.70,.79,.90);s.add(q);const pm=new THREE.PMREMGenerator(renderer);aySky={env:pm.fromScene(s,0,.1,60).texture};pm.dispose()}
/* ---------------- hava: ortak saatten hesaplanır, aynı bölgedeki herkes aynı havayı görür ---------------- */
const AY_HAVA={acik:['Açık',{c:.18,k:0,s:0,r:.25}],hafif:['Hafif kar',{c:.55,k:.38,s:.10,r:.45}],yogun:['Yoğun kar',{c:.85,k:.85,s:.34,r:.75}],sis:['Sis',{c:.62,k:.06,s:.72,r:.15}],tipi:['Tipi',{c:.96,k:1,s:.80,r:1.7}]};
const AY_SIRA=['acik','hafif','acik','yogun','hafif','acik','sis','hafif','tipi','acik','hafif','yogun'],AY_HAVA_MS=300000;
const ayHavaAd=t=>{const n=Math.floor(t/AY_HAVA_MS);return AY_SIRA[(n*5+Math.floor(n/12)*7)%12]};
const AY_ES={acik:'acik',bulut:'hafif',yagmur:'yogun',firtina:'tipi',sis:'sis'}; // yönetici panelindeki hava seçimi
const ayW={ad:'acik',sec:'',c:.18,k:0,s:0,r:.25};
function ayHavaTik(dt){ayW.ad=ayW.sec||AY_ES[kdSky.w]||ayHavaAd(Date.now()+(typeof kdServerOffset==='number'?kdServerOffset:0));const h=AY_HAVA[ayW.ad][1],k=Math.min(1,dt*.22);for(const q of ['c','k','s','r'])ayW[q]+=(h[q]-ayW[q])*k}
/* ---------------- kar taneleri, savrulan kar, nefes, ayak izi ---------------- */
function ayParticles(root){
 const quad=()=>{const g=new THREE.InstancedBufferGeometry(),p=new THREE.PlaneGeometry(1,1);g.index=p.index;g.setAttribute('position',p.attributes.position);g.setAttribute('uv',p.attributes.uv);return g};
 {const n=qk==='low'?1400:qk==='medium'?3200:6500,g=quad(),s=new Float32Array(n*4);for(let i=0;i<n*4;i++)s[i]=Math.random();g.setAttribute('sd',new THREE.InstancedBufferAttribute(s,4));g.instanceCount=n;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:ayU.uT,uC:ayU.uC,uKar:ayU.uKar,uRz:{value:0},uKay:{value:new THREE.Vector2()},uDay:ayU.uDay,hn:{value:ayData.hn}},vertexShader:`attribute vec4 sd;uniform float uT,uKar,uRz;uniform vec2 uKay;uniform vec3 uC;uniform sampler2D hn;varying vec2 vU;varying float vA;void main(){vec3 B=vec3(34.,15.,34.);float t=uT*(.5+.6*sd.w);vec3 p=sd.xyz*B;p.xz+=uKay*(.75+.5*sd.y)+vec2(sin(t+sd.x*40.),cos(t*.8+sd.z*40.))*.55;p.y-=uT*(1.15+1.3*sd.w);p=mod(p-uC+B*.5,B)-B*.5+uC+vec3(0.,3.,0.);float g=texture2D(hn,(p.xz-vec2(${AYO}.,0.)+800.)/1600.).a,D=distance(p,uC);float on=step(sd.x*.999,uKar)*step(g,p.y);vec4 v=viewMatrix*vec4(p,1.);float s=(.026+.040*sd.w*sd.w+.012*uKar)*on*(1.+D*.03);v.xy+=position.xy*s*vec2(1.+uRz*.35,1.);vU=uv;vA=smoothstep(18.,10.,D)*smoothstep(.6,2.0,D);gl_Position=projectionMatrix*v;}`,fragmentShader:`uniform float uDay;varying vec2 vU;varying float vA;void main(){float r=length(vU-.5)*2.;float a=smoothstep(1.,.25,r)*vA*.88;if(a<.01)discard;gl_FragColor=vec4(vec3(.90,.95,1.)*(.28+.72*uDay),a);
#include <colorspace_fragment>
}`});const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=5;root.add(o);ayAnim.kar=m;ayAnim.karO=o}
 // yerden savrulan kar bulutu ve bacalar
 const lum=`varying vec2 vU;varying float vA;varying vec3 vC;`;
 {const E=AY_EMIT,n=E.reduce((a,e)=>a+e.n,0),g=quad(),a=new Float32Array(n*4),b=new Float32Array(n*4),c=new Float32Array(n*4);let i=0;for(const e of E)for(let k=0;k<e.n;k++,i++){a.set([e.x,e.y,e.z,(k+Math.random())/e.n],i*4);b.set([e.s,e.h,e.v,e.w||0],i*4);c.set([...e.c,e.a*(e.t===2?-1:1)],i*4)}g.setAttribute('ia',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('ib',new THREE.InstancedBufferAttribute(b,4));g.setAttribute('ic',new THREE.InstancedBufferAttribute(c,4));g.instanceCount=n;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uT:ayU.uT,uDay:ayU.uDay,uRz:ayU.uRz},vertexShader:`attribute vec4 ia,ib,ic;uniform float uT,uDay,uRz;${lum}void main(){float t=fract(ia.w+uT*ib.z),r=fract(ia.w*57.31),q=fract(ia.w*91.7);bool ko=ic.w<0.;vec3 p=ia.xyz;p.y+=t*ib.y;float sp=ko?.25:1.;p.x+=(r-.5)*ib.w*(1.-t*.6)+t*t*uRz*4.5*sp+sin(uT*1.3+r*40.)*.12*t;p.z+=(q-.5)*ib.w*(1.-t*.6)+t*t*uRz*2.2*sp;vec4 w=modelMatrix*vec4(p,1.),v=viewMatrix*w;float s=ib.x*(ko?(1.-t):(.35+1.1*t));float an=r*6.28+t*1.2;vec2 o=mat2(cos(an),sin(an),-sin(an),cos(an))*position.xy;v.xy+=o*s;float D=length(v.xyz);vU=uv;vA=abs(ic.w)*sin(min(1.,t*1.15+.06)*3.1416)*smoothstep(160.,90.,D);vC=ic.rgb*(ko?2.2:(.20+.80*uDay));if(ko)vA=-vA;gl_Position=projectionMatrix*v;}`,fragmentShader:`${lum}void main(){float r=length(vU-.5)*2.;float a=smoothstep(1.,0.,r);a*=a*abs(vA);if(a<.004)discard;gl_FragColor=vec4(vC*a,vA<0.?0.:a);}`});const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=4;root.add(o)}
 // oyuncu çevresi: koşarken savrulan kar ve nefes buharı
 {const N=160,g=quad(),a=new Float32Array(N*4),b=new Float32Array(N*4);a.fill(-1e3);const A=new THREE.InstancedBufferAttribute(a,4),B=new THREE.InstancedBufferAttribute(b,4);A.setUsage(THREE.DynamicDrawUsage);B.setUsage(THREE.DynamicDrawUsage);g.setAttribute('ia',A);g.setAttribute('ib',B);g.instanceCount=N;const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:ayU.uT,uDay:ayU.uDay},vertexShader:`attribute vec4 ia,ib;uniform float uT;varying vec2 vU;varying float vA;void main(){float bu=step(0.,ib.w)*0.+step(4.,ib.w),l=mod(ib.w,4.),t=(uT-ia.w)/l;vec3 p=ia.xyz+ib.xyz*(uT-ia.w);p.y-=(1.-bu)*2.6*(uT-ia.w)*(uT-ia.w);vec4 v=viewMatrix*vec4(p,1.);float on=step(0.,t)*step(t,1.);v.xy+=position.xy*on*mix(.10+.34*t,.07+.30*t,bu);vU=uv;vA=(1.-t)*mix(.62,.20,bu);gl_Position=projectionMatrix*v;}`,fragmentShader:`uniform float uDay;varying vec2 vU;varying float vA;void main(){float a=smoothstep(1.,.1,length(vU-.5)*2.)*vA;if(a<.01)discard;gl_FragColor=vec4(vec3(.93,.96,1.)*(.25+.72*uDay),a);
#include <colorspace_fragment>
}`});const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=5;scene.add(o);let i=0;ayAnim.puf=(x,y,z,vx,vy,vz,l,bu=0)=>{a.set([x,y,z,now],i*4);b.set([vx,vy,vz,l+(bu?4:0)],i*4);i=(i+1)%N;A.needsUpdate=B.needsUpdate=true};ayAnim.pufO=o}
 // ayak izi havuzu: iz çukuru koyulaşır, kenarı aydınlanır, 22 sn'de silinir
 {const N=180,g=new THREE.InstancedBufferGeometry(),p=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);g.index=p.index;g.setAttribute('position',p.attributes.position);g.setAttribute('uv',p.attributes.uv);const a=new Float32Array(N*4),b=new Float32Array(N*4);a.fill(-1e3);const A=new THREE.InstancedBufferAttribute(a,4),B=new THREE.InstancedBufferAttribute(b,4);g.setAttribute('ia',A);g.setAttribute('ib',B);g.instanceCount=N;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{uT:ayU.uT,uDay:ayU.uDay,uKar:ayU.uKar},vertexShader:`attribute vec4 ia,ib;uniform float uT,uKar;varying vec2 vU;varying float vA;void main(){float t=(uT-ia.w)/(22.-10.*uKar);float c=cos(ib.x),s=sin(ib.x);vec2 q=position.xz*vec2(.25,.44)*ib.w;vec3 p=vec3(q.x*c+q.y*s,0.,-q.x*s+q.y*c);p.y=dot(p.xz,ib.yz)+.03;p+=ia.xyz;vU=uv;vA=step(0.,t)*(1.-smoothstep(.35,1.,t));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`uniform float uDay;varying vec2 vU;varying float vA;void main(){vec2 q=(vU-.5)*2.;float a=length((q-vec2(0.,.34))*vec2(1.25,1.65)),b=length((q-vec2(0.,-.48))*vec2(1.6,2.1)),d=min(a,b);float i=smoothstep(.95,.62,d),k=smoothstep(1.35,1.,d)*(1.-i)*step(0.,q.y+.9);float al=max(i*.52,k*.22)*vA;if(al<.01)discard;gl_FragColor=vec4(mix(vec3(.90,.95,1.),vec3(.20,.29,.43),i/(i+k+.001))*(.18+.82*uDay),al);
#include <colorspace_fragment>
}`});const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=1;scene.add(o);let i=0;ayAnim.iz=(x,z,f,s)=>{const y=ayGround(x,z),e=.3;a.set([x+AYO,y,z,now],i*4);b.set([f,(ayGround(x+e,z)-ayGround(x-e,z))/(2*e),(ayGround(x,z+e)-ayGround(x,z-e))/(2*e),s],i*4);i=(i+1)%N;A.needsUpdate=B.needsUpdate=true};ayAnim.izO=o}}
