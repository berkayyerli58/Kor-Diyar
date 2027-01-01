/* Karanlık Ağ Zindanı mimari takımı: yontma taş bloklar, kemerler, sütunlar, oluklar ve ağlar.
   Dokular kendi üretimimiz (tools/zindan). Işık, yüklemede duvarların kestiği üç boyutlu ışık hacmine pişirilir:
   meşale sayısı arttıkça oyun yavaşlamaz, ışık duvarın arkasına geçmez. */
const ZNO=4000; // zindanın dünya konumu (x)
const zndT={},ZN_U={uT:{value:0},zA:{value:null},zB:{value:null},zO:{value:new THREE.Vector3()},zS:{value:new THREE.Vector3(1,1,1)},zFl:{value:new THREE.Vector4(1,1,1,1)},zP:{value:new THREE.Vector3()}};
// Düşük ayarlarda dokular küçültülür: ekran kartı belleği dörtte bire iner
const znKucuk=()=>Q.tex>1||qk==='high'?1:qk==='medium'?1024:512;
function znBoy(t,m=znKucuk()){const i=t?.image;if(!i||m===1||t.userData.boy||Math.max(i.width,i.height)<=m)return;t.userData.boy=1;const k=m/Math.max(i.width,i.height),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);t.image=c;t.flipY=t.flipY&&!(typeof ImageBitmap!=='undefined'&&i instanceof ImageBitmap);t.needsUpdate=true;i.close?.()}
function znTex(n,srgb,rep=true){if(zndT[n])return zndT[n];const t=lazyTex('assets/zindan/'+n+'.webp',()=>{znBoy(t);t.userData.ok=1});if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return zndT[n]=t}
// Hacim ışığını ekler. o.yer: zemin (ıslaklık, kir), o.duvar: duvar (yosun, akıntı izi), o.canli: yaratık.
function znLit(m,o={}){
 m.userData.zn=o;const prev=m.onBeforeCompile,key='zn'+JSON.stringify(o),pk=Object.hasOwn(m,'customProgramCacheKey')?m.customProgramCacheKey():'';
 m.onBeforeCompile=(sh,r)=>{prev?.call(m,sh,r);Object.assign(sh.uniforms,ZN_U);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vZw;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 zp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nzp=instanceMatrix*zp;\n#endif\nvZw=(modelMatrix*zp).xyz;}');
  // meşaleler hacme pişirildiği için nokta ışıklar bu malzemelerde ikinci kez hesaplanmaz
  let f=sh.fragmentShader.replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace(/#if \( NUM_POINT_LIGHTS > 0 \)/,'#if ( 0 > 1 )')).replace('#include <common>',`#include <common>
varying vec3 vZw;uniform float uT;uniform highp sampler3D zA,zB;uniform vec3 zO,zS,zP;uniform vec4 zFl;
float zh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float zn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(zh(i),zh(i+vec3(1,0,0)),f.x),mix(zh(i+vec3(0,1,0)),zh(i+vec3(1,1,0)),f.x),f.y),mix(mix(zh(i+vec3(0,0,1)),zh(i+vec3(1,0,1)),f.x),mix(zh(i+vec3(0,1,1)),zh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float zWet=0.;`);
  if(o.yer||o.duvar)f=f.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 q=vZw-zO;float a=zn(q*.23),b=zn(q*.71+9.),c=zn(q*2.3+4.);float n=a*.5+b*.33+c*.17;
 diffuseColor.rgb*=.66+.68*n;
 ${o.yer?`zWet=smoothstep(.575,.66,a*.62+b*.38);float ks=smoothstep(.50,.68,b*.55+c*.45);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.80,.70,.56),ks*.6);diffuseColor.rgb*=1.-.45*zWet;`
  :`float yk=1.-smoothstep(.0,1.9,q.y-b*1.1);float ak=smoothstep(.56,.80,zn(vec3(q.x*1.9+q.z*1.9,q.y*.16,q.z*.6)))*smoothstep(8.,1.,q.y);diffuseColor.rgb*=1.-.42*yk-.34*ak;zWet=ak*.55;`}
 float ys=smoothstep(.55,.74,zn(q*.42+31.)*.6+c*.4)*${o.yer?'.30':'(1.-smoothstep(.6,3.6,q.y))*.9'}${o.kule?'*.25':''};diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.45+vec3(.012,.021,.006),ys);}`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.13,zWet);')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,zWet*.82));');
  f=f.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
{vec3 gn=inverseTransformDirection(${o.yer||o.duvar?'nonPerturbedNormal':'normal'},viewMatrix),u=((vZw+gn*.55-zO)/zS).xzy;vec4 A=texture(zA,u),B=texture(zB,u);
 vec3 E=A.rgb*(1.+A.a*.022*sin(uT*1.9+vZw.x*.05+vZw.z*.04));float dl=min(length(B.xyz),.92);vec3 Lw=dl>.001?B.xyz/length(B.xyz):vec3(0.,1.,0.);vec3 Lv=normalize((viewMatrix*vec4(Lw,0.)).xyz);
 float nl=dot(normal,Lv);reflectedLight.indirectDiffuse+=E*material.diffuseColor*((1.-dl)*(.62+.38*gn.y)+dl*(1.55*max(nl,0.)+.10));
 vec3 Hv=normalize(Lv+geometryViewDir);float rg=max(material.roughness,.12),a2=rg*rg*rg*rg,nh=max(dot(normal,Hv),0.),dd=nh*nh*(a2-1.)+1.,D=min(a2/(dd*dd),9.),fz=pow(1.-max(dot(geometryViewDir,Hv),0.),5.);vec3 fr=material.specularColor+(1.-material.specularColor)*fz;
 reflectedLight.indirectSpecular+=E*dl*D*max(nl,0.)*fr*${o.canli?'.62':'.50'};${o.canli?'float rm=pow(1.-max(dot(normal,geometryViewDir),0.),3.);reflectedLight.indirectDiffuse+=E*rm*.050;reflectedLight.indirectSpecular+=E*max(material.specularColor-.05,0.)*(.30+.55*max(nl,0.)+.35*max(dot(normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)),0.));':''}}`);
  // ağ, kameraya yakınsa ya da oyuncunun önüne düşüyorsa silinir
  if(o.ag)f=f.replace('#include <opaque_fragment>',`#include <opaque_fragment>
{vec3 a=cameraPosition,b=zP-a;float t=dot(vZw-a,b)/dot(b,b),d=distance(vZw,a+b*clamp(t,0.,1.));gl_FragColor.a*=smoothstep(2.5,7.,distance(vZw,a))*(t<.95?smoothstep(1.5,4.,d):1.);}`);
  if(o.sutun)f=f.replace('#include <dithering_fragment>',`#include <dithering_fragment>
{vec3 a=cameraPosition,b=zP-a;float t=dot(vZw-a,b)/dot(b,b);if(t<.93){float d=distance(vZw,a+b*clamp(t,0.,1.));float k=smoothstep(1.0,2.5,d+max(0.,t-.8)*7.);vec2 g=mod(gl_FragCoord.xy,4.);float th=(mod(g.x*2.+g.y*3.+floor(g.x*.5)*5.,8.)+.5)/8.;if(k<th*.92+.04)discard;}}`);
  sh.fragmentShader=f};
 m.customProgramCacheKey=()=>key+pk;return m}
const ZNM={};
function znMats(){if(ZNM.duvar)return ZNM;const M=(n,o,l,rep=1)=>{const a=znTex(n+'_arm');const m=new THREE.MeshStandardMaterial({map:znTex(n+'_diff',true),normalMap:znTex(n+'_nor'),roughnessMap:a,aoMap:a,metalness:0,vertexColors:true,envMapIntensity:.35,...o});m.normalScale.setScalar(rep);return znLit(reg(m),l)};
 ZNM.duvar=M('duvar',{},{duvar:1});ZNM.tas=M('tas',{},{duvar:1,sutun:1});ZNM.sutun=M('tas',{},{duvar:1,sutun:1});ZNM.kusak=M('kusak',{},{duvar:1},1.25);ZNM.yer=M('doseme',{},{yer:1});ZNM.muhur=M('muhur',{},{yer:1},1.2);ZNM.muhurD=M('muhur',{},{duvar:1},1.2);
 ZNM.ipek=M('ipek',{envMapIntensity:.4},{});ZNM.demir=znLit(reg(new THREE.MeshStandardMaterial({color:0x4a433d,roughness:.52,metalness:.55,vertexColors:true,normalMap:znTex('tas_nor'),envMapIntensity:.6})),{sutun:1});
 const web=(n)=>{const m=new THREE.MeshStandardMaterial({map:znTex(n,true,false),color:0xffffff,roughness:.9,transparent:true,depthWrite:false,side:THREE.DoubleSide,envMapIntensity:.2});return znLit(reg(m),{ag:1})};ZNM.agK=web('ag_kose');ZNM.agP=web('ag_perde');ZNM.agC=web('ag_cember');
 ZNM.bez=znLit(reg(new THREE.MeshStandardMaterial({color:0x7a0d0c,roughness:.95,side:THREE.DoubleSide,vertexColors:true,normalMap:znTex('ipek_nor'),envMapIntensity:.15})),{bez:1});return ZNM}
// Oda renkleri: gri mahzen, zehir yeşili, soluk ağ, kızıl. Doku ve gölgelendirici ortaktır.
const ZN_RENK=[null,[.86,.95,.80],[.98,.94,.90],[.84,.74,.71]],znRk={};
function znRenk(k,r){if(!r||!/^(duvar|tas|sutun|yer|kusak|muhur|muhurD)$/.test(k))return ZNM[k];const id=k+r;if(znRk[id])return znRk[id];const b=ZNM[k],m=new THREE.MeshStandardMaterial({map:b.map,normalMap:b.normalMap,roughnessMap:b.roughnessMap,aoMap:b.aoMap,metalness:0,vertexColors:true,envMapIntensity:b.envMapIntensity});m.normalScale.copy(b.normalScale);m.color.setRGB(...ZN_RENK[r]).multiplyScalar(r===3&&k==='sutun'?.52:1);return znRk[id]=znLit(reg(m),b.userData.zn)}
const ZN_UV={duvar:4.8,tas:2.4,sutun:2.4,yer:4.8,demir:.8,ipek:1.2,bez:1.2,kusak:1,muhur:1,muhurD:1};
class ZnKit{
 constructor(seed=7){this.b={};this.s=seed*7919+13;this.M=new THREE.Matrix4();this.st=[];this.tint=[1,1,1]}
 r(a=0,b=1){this.s=this.s*16807%2147483647;return a+this.s/2147483647*(b-a)}
 push(x,y,z,ry=0,rx=0,rz=0,sc=1){this.st.push(this.M.clone());this.M.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(sc,sc,sc)));return this}
 pop(){this.M=this.st.pop();return this}
 buf(k){return this.b[k]??={p:[],n:[],u:[],c:[],i:[]}}
 v(k,x,y,z,a,b,c,u,v,ao=1){const B=this.buf(k),e=this.M.elements,s=ZN_UV[k]||1;B.p.push(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]);let X=e[0]*a+e[4]*b+e[8]*c,Y=e[1]*a+e[5]*b+e[9]*c,Z=e[2]*a+e[6]*b+e[10]*c;const l=Math.hypot(X,Y,Z)||1;B.n.push(X/l,Y/l,Z/l);if(k==='kusak')B.u.push(u/4.8,v/1.2);else B.u.push(u/s,v/s);B.c.push(this.tint[0]*ao,this.tint[1]*ao,this.tint[2]*ao);return B.p.length/3-1}
 q(k,a,b,c,d){this.b[k].i.push(a,b,c,a,c,d)}
 // Köşeleri aşınmış blok: kenarlar yuvarlatılmış normal taşır, boyut ve yer hafifçe oynar
 blok(k,x,y,z,w,h,d,o={}){const j=o.j??.012,bv=Math.min(o.bev??.05,w*.3,h*.3,d*.3),W=w/2,H=h/2,D=d/2,ou=this.r(0,9),ov=this.r(0,9),t=1+this.r(-.10,.10),[a0,a1]=o.ao||[1,1];this.push(x+this.r(-j,j),y,z+this.r(-j,j),o.ry||0,o.rx||0,o.rz||0);
  const F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],id={};
  for(let f=0;f<6;f++){if(o.at&&o.at.includes(f))continue;const n=F[f],ax=n[0]?[0,0,-n[0]]:[1,0,0],by=n[1]?[0,0,-n[1]]:[0,1,0];if(n[2]<0)ax[0]=-1;
   for(const [s,q] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const S=[ax[0]*s+by[0]*q+n[0],ax[1]*s+by[1]*q+n[1],ax[2]*s+by[2]*q+n[2]],p=[S[0]*(W-(n[0]?0:bv)),S[1]*(H-(n[1]?0:bv)),S[2]*(D-(n[2]?0:bv))];const u=(p[0]*ax[0]+p[2]*ax[2])+ou,v=(p[1]*by[1]+p[2]*by[2])+ov;id[f+'|'+S.map(Math.sign).join()]=this.v(k,...p,...n,u,v,t*(a0+(a1-a0)*(p[1]/h+.5)))}
   const g=c=>id[f+'|'+c.join()],C=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,q])=>[ax[0]*s+by[0]*q+n[0],ax[1]*s+by[1]*q+n[1],ax[2]*s+by[2]*q+n[2]].map(Math.sign));this.q(k,...C.map(g))}
  // pah yüzleri: kendi köşeleri ve kendi doku düzlemi vardır, desen uzamaz
  const B=this.b[k],P=i=>new THREE.Vector3().fromArray(B.p,i*3),Nn=i=>new THREE.Vector3().fromArray(B.n,i*3),sc=ZN_UV[k]||1,kop=(i,u,v)=>{B.p.push(B.p[i*3],B.p[i*3+1],B.p[i*3+2]);B.n.push(B.n[i*3],B.n[i*3+1],B.n[i*3+2]);B.c.push(B.c[i*3],B.c[i*3+1],B.c[i*3+2]);B.u.push(u/sc,v/sc);return B.p.length/3-1};
  const E=(f,g,c1,c2)=>{const a=id[f+'|'+c1],b=id[f+'|'+c2],c=id[g+'|'+c2],d=id[g+'|'+c1];if([a,b,c,d].some(v=>v===undefined))return;const L=P(a).distanceTo(P(b)),w=bv*1.41,q=[kop(a,ou,ov),kop(b,ou+L,ov),kop(c,ou+L,ov+w),kop(d,ou,ov+w)],N=Nn(a).add(Nn(c)),X=P(b).sub(P(a)).cross(P(c).sub(P(a)));if(X.dot(N)>0)this.q(k,...q);else this.q(k,...q.reverse())};
  for(const s of[1,-1])for(const t2 of[1,-1]){const sx=s>0?0:1,sy=t2>0?2:3,sz=t2>0?4:5;E(sx,sy,[s,t2,-1].join(),[s,t2,1].join());E(sx,sz,[s,-1,t2].join(),[s,1,t2].join());E(s>0?2:3,sz,[-1,s,t2].join(),[1,s,t2].join());
   for(const e of[1,-1]){const c=[s,t2,e].join(),a=id[sx+'|'+c],b=id[sy+'|'+c],d=id[(e>0?4:5)+'|'+c];if([a,b,d].some(v=>v===undefined))continue;const q=[kop(a,ou,ov),kop(b,ou+bv,ov),kop(d,ou,ov+bv)],X=P(b).sub(P(a)).cross(P(d).sub(P(a)));if(X.dot(Nn(a).add(Nn(b)).add(Nn(d)))>0)B.i.push(...q);else B.i.push(q[0],q[2],q[1])}}
  return this.pop()}
 // düzlem parça: u yönü ax, v yönü ay; ao(u,v)
 yuz(k,o,ax,ay,w,h,nu,nv,ao,uv=[0,0],dis=null){const n=new THREE.Vector3(...ax).cross(new THREE.Vector3(...ay)).normalize(),I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu*w,v=j/nv*h,e=dis?dis(u,v):0;I.push(this.v(k,o[0]+ax[0]*u+ay[0]*v+n.x*e,o[1]+ax[1]*u+ay[1]*v+n.y*e,o[2]+ax[2]*u+ay[2]*v+n.z*e,n.x,n.y,n.z,u+uv[0],v+uv[1],ao?ao(u,v):1))}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;this.q(k,I[a],I[a+1],I[a+nu+2],I[a+nu+1])}return this}
 // döner gövde: P=[[r,y,ao],…]; n<=8 ise köşeli
 torna(k,x,z,P,n=16,o={}){this.push(x,o.y||0,z,o.ry||0,o.rx||0,o.rz||0);const fl=n<=8,ou=this.r(0,5);let L=0;for(let j=0;j<P.length-1;j++){const [r0,y0,a0=1]=P[j],[r1,y1,a1=1]=P[j+1],dl=Math.hypot(r1-r0,y1-y0),nr=(y1-y0)/(dl||1),ny=-(r1-r0)/(dl||1),R=Math.max(r0,r1,.1);
   for(let i=0;i<n;i++){const A=i/n*6.28319,B=(i+1)/n*6.28319,m=(A+B)/2,N=t=>fl?[Math.sin(m)*nr,ny,Math.cos(m)*nr]:[Math.sin(t)*nr,ny,Math.cos(t)*nr];const q=[[A,r0,y0,a0,0],[B,r0,y0,a0,0],[B,r1,y1,a1,1],[A,r1,y1,a1,1]].map(([t,r,y,a,e])=>this.v(k,Math.sin(t)*r,y,Math.cos(t)*r,...N(t),t*R+ou,L+e*dl,a));this.q(k,...q)}L+=dl}return this.pop()}
 // kemer: taş taş dizilmiş; merkez (0,y), yarıçap R, kalınlık t, derinlik d; sivri: iki merkezli
 kemer(k,R,y,t,d,n,z=0,o={}){const e=o.sivri||0,Ro=R+e,am=Math.acos(e/Ro),m=Math.max(3,Math.round(n/2));for(const s of[-1,1])for(let i=0;i<m;i++){const a=(i+.5)/m*am,rr=Ro+t/2+(i%2)*.035,L=am/m*(Ro+t/2)*.985;this.blok(k,s*(Math.cos(a)*rr-e),y+Math.sin(a)*rr,z,t+(i%2)*.07,L,d*(i%2?1.05:1),{rz:s*a,bev:o.bev??.05,ao:o.ao})}const top=y+Math.sin(am)*(Ro+t/2);if(o.kilit!==0)this.blok(k,0,top+.04,z+.05,t*.85,t*1.5,d*1.2,{bev:.06});return top}
 mesh(k,root,o={}){const B=this.b[k];if(!B?.i.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(B.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));g.setIndex(B.i);const m=new THREE.Mesh(g,znMats()[k]);m.receiveShadow=true;m.castShadow=false;m.matrixAutoUpdate=false;root.add(m);return m}
}
/* ---------------- pişmiş ışık hacmi ---------------- */
// L: {x,y,z,c:[r,g,b],i,R,f} ; oda birleşimi dışındaki doğrultular duvardır
function znBake(rects,L,box,cell=1){
 const [x0,x1,z0,z1,hy]=box,nx=Math.ceil((x1-x0)/cell),nz=Math.ceil((z1-z0)/cell),YS=[.4,1.8,3.4,5.4,7.6,10],ny=YS.length,A=new Float32Array(nx*nz*ny*4),B=new Float32Array(nx*nz*ny*4);
 const kut=L.map(l=>rects.findIndex(r=>l.x>=r[0]&&l.x<=r[1]&&l.z>=r[2]&&l.z<=r[3]));
 const see=(ax,az,l,ri,li)=>{if(kut[li]===ri)return true;const bx=l.x,bz=l.z,d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/.9),yk=rects.filter(r=>r[0]<=Math.max(ax,bx)&&r[1]>=Math.min(ax,bx)&&r[2]<=Math.max(az,bz)&&r[3]>=Math.min(az,bz));for(let k=1;k<n;k++){const t=k/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;if(!yk.some(r=>x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3]))return false}return true};
 const amb=rects.map(r=>{const a=[0,0,0];for(const l of L)if(l.x>=r[0]&&l.x<=r[1]&&l.z>=r[2]&&l.z<=r[3])for(let k=0;k<3;k++)a[k]+=l.c[k]*l.i*l.R*l.R;const s=(r[1]-r[0])*(r[3]-r[2]);return a.map(v=>v/s*.040)});
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let X=x0+(i+.5)*cell,Z=z0+(j+.5)*cell,ri=-1,bd=9e9,cx=X,cz=Z;for(let k=0;k<rects.length;k++){const r=rects[k],qx=clamp(X,r[0]+.35,r[1]-.35),qz=clamp(Z,r[2]+.35,r[3]-.35),d=Math.hypot(qx-X,qz-Z);if(d<bd){bd=d;ri=k;cx=qx;cz=qz}}if(bd>3)continue;X=cx;Z=cz;
  const V=[];for(let li=0;li<L.length;li++){const l=L[li],p=l.x-X,q=l.z-Z;if(p*p+q*q<l.R*l.R&&see(X,Z,l,ri,li))V.push(l)}
  for(let y=0;y<ny;y++){let r=amb[ri][0],g=amb[ri][1],b=amb[ri][2],dx=0,dy=0,dz=0,w=0,fl=0;for(const l of V){const ex=l.x-X,ey=l.y-YS[y],ez=l.z-Z,d2=ex*ex+ey*ey+ez*ez,q=d2/(l.R*l.R);if(q>=1)continue;const e=l.i*(1-q)*(1-q)/(1+d2*.16),m=(l.c[0]+l.c[1]+l.c[2])*e,d=Math.sqrt(d2)+.5;r+=l.c[0]*e;g+=l.c[1]*e;b+=l.c[2]*e;dx+=ex/d*m;dy+=ey/d*m;dz+=ez/d*m;w+=m;fl+=m*(l.f||0)}
   const T=r+g+b,p=(y*nz*nx+j*nx+i)*4;A[p]=r;A[p+1]=g;A[p+2]=b;A[p+3]=T?fl/T:0;B[p]=dx/(T||1);B[p+1]=dy/(T||1);B[p+2]=dz/(T||1);B[p+3]=1}}
 // yükseklik örnekleri eşit aralıklı olsun diye yeniden dizilir
 const N=8,mk=S=>{const o=new Uint16Array(nx*nz*N*4),h=THREE.DataUtils.toHalfFloat;for(let y=0;y<N;y++){const Y=(y+.5)/N*hy;let k=0;while(k<ny-2&&YS[k+1]<Y)k++;const t=clamp((Y-YS[k])/(YS[k+1]-YS[k]),0,1);for(let q=0;q<nx*nz*4;q++)o[y*nx*nz*4+q]=h(S[k*nx*nz*4+q]*(1-t)+S[(k+1)*nx*nz*4+q]*t)}const x=new THREE.Data3DTexture(o,nx,nz,N);x.format=THREE.RGBAFormat;x.type=THREE.HalfFloatType;x.minFilter=x.magFilter=THREE.LinearFilter;x.wrapS=x.wrapT=x.wrapR=THREE.ClampToEdgeWrapping;x.needsUpdate=true;return x};
 ZN_U.zA.value=mk(A);ZN_U.zB.value=mk(B);ZN_U.zO.value.set(x0+ZNO,0,z0);ZN_U.zS.value.set(nx*cell,hy,nz*cell);return {nx,nz}}
/* ---------------- canlı yüzeyler ---------------- */
const ZN_NOISE='float zh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float zn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(zh(i),zh(i+vec2(1,0)),f.x),mix(zh(i+vec2(0,1)),zh(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return zn(p)*.55+zn(p*2.1+7.)*.28+zn(p*4.3+3.)*.17;}';
const ZNF={};
function znFx(){if(ZNF.zehir)return ZNF;const V='varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',F={uT:ZN_U.uT,fC:{value:new THREE.Color()},fD:{value:.01},uKor:{value:0}};ZNF.fog=F;
 // zehir: koyu, ağır akan sıvı; damarlar parlar, kabarcıklar kabarıp söner
 const Z=fall=>new THREE.ShaderMaterial({uniforms:{...F,uAk:{value:fall?1:0}},transparent:!!fall,depthWrite:!fall,side:fall?THREE.DoubleSide:THREE.FrontSide,vertexShader:V,fragmentShader:`uniform float uT,fD,uAk;uniform vec3 fC;varying vec2 vU;varying vec3 vW;${ZN_NOISE}
 void main(){vec2 p=uAk>.5?vec2(vU.x*2.2,vU.y*1.1+uT*1.25):vW.xz*.85+vec2(uT*.035,uT*.10);vec2 q=vec2(fb(p*1.3+uT*.03),fb(p*1.3+5.-uT*.04));float n=fb(p*1.6+q*1.9),e=.05;float nx=fb((p+vec2(e,0))*1.6+q*1.9)-n,nz=fb((p+vec2(0,e))*1.6+q*1.9)-n;
 float vein=smoothstep(.40,.60,n)*(1.-smoothstep(.60,.82,n));vec3 c=mix(vec3(.004,.022,.003),vec3(.055,.27,.012),smoothstep(.25,.75,n));c+=vec3(.12,.46,.03)*vein*.60;
 vec2 g=vW.xz*2.1,ic=floor(g),fc=fract(g)-.5;float h=zh(ic),t=fract(uT*(.16+h*.22)+h*7.),rad=.30*smoothstep(0.,.8,t)*step(.60,h);vec2 o=(vec2(zh(ic+3.),zh(ic+9.))-.5)*.35;float d=length(fc-o);float bub=uAk>.5?0.:smoothstep(rad,rad-.05,d)*step(t,.93);c=mix(c,vec3(.14,.46,.04)+vec3(.5,.8,.25)*smoothstep(.10,.0,length(fc-o-vec2(-rad,rad)*.35)),bub*.75);
 vec3 N=normalize(vec3(-nx*7.,1.,-nz*7.)),E=normalize(cameraPosition-vW);float sp=pow(max(dot(reflect(-E,N),normalize(vec3(.3,.85,.2))),0.),36.);c+=vec3(.55,.85,.45)*sp*.55+vec3(.05,.13,.03)*pow(1.-max(dot(N,E),0.),3.);
 float a=1.;if(uAk>.5){float ed=smoothstep(0.,.22,vU.x)*smoothstep(1.,.78,vU.x);a=ed*(.72+.28*n);c*=1.15;}
 c*=vec3(.62,.56,.60);float D=distance(vW,cameraPosition)*fD;c=mix(fC,c,exp(-D*D));gl_FragColor=vec4(c,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});ZNF.zehir=Z(false);ZNF.selale=Z(true);
 // yer sisi
 ZNF.sis=new THREE.ShaderMaterial({uniforms:{...F,uC:{value:new THREE.Color(.10,.11,.10)},uR:{value:new THREE.Vector4()}},transparent:true,depthWrite:false,vertexShader:V,fragmentShader:`uniform float uT;uniform vec3 uC;varying vec2 vU;varying vec3 vW;${ZN_NOISE} void main(){float n=fb(vW.xz*.16+vec2(uT*.028,uT*.017)+vW.y*3.)*fb(vW.xz*.31-vec2(uT*.021,0.)+9.);float e=smoothstep(0.,.09,vU.x)*smoothstep(1.,.91,vU.x)*smoothstep(0.,.09,vU.y)*smoothstep(1.,.91,vU.y);float d=distance(vW,cameraPosition);gl_FragColor=vec4(uC,clamp((n-.13)*1.1,0.,.15)*e*smoothstep(1.5,7.,d));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
 // alev: kameraya dönen, alttan üste incelen
 ZNF.alev=new THREE.ShaderMaterial({uniforms:F,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute float s;varying vec2 vU;varying float vS;void main(){vU=uv;vS=s;vec3 o=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float k=length(instanceMatrix[1].xyz);vec3 f=cameraPosition-o;f.y=0.;f=normalize(f);vec3 r=vec3(f.z,0.,-f.x);vec3 w=o+r*position.x*k+vec3(0.,1.,0.)*position.y*k+f*.05;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:`uniform float uT;varying vec2 vU;varying float vS;${ZN_NOISE}
 void main(){vec2 p=vec2(vU.x-.5,vU.y);float t=uT*1.7+vS*17.;float w=(fb(vec2(p.x*3.2+vS*9.,p.y*2.4-t))-.5)*(.18+.62*p.y);float x=p.x+w*.72;float b=.21*pow(max(0.,1.-p.y),.62)*smoothstep(0.,.12,p.y+.05);float n=fb(vec2(x*7.+vS,p.y*4.6-t*1.7));float f=smoothstep(b,b*.15,abs(x)+(n-.42)*.13*(.4+p.y));f*=smoothstep(1.,.55,p.y+(n-.5)*.7);float core=smoothstep(.35,1.,f)*(1.-p.y*.8);vec3 c=mix(vec3(1.,.20,.02),vec3(1.,.60,.16),f)*f+vec3(1.,.80,.46)*core*.9;float g=exp(-dot((vU-vec2(.5,.30))*vec2(1.,1.),(vU-vec2(.5,.30)))*15.)*.10;gl_FragColor=vec4(c*1.55+vec3(1.,.42,.12)*g,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
 // buhar ve kıvılcım: hareketi köşe programında
 ZNF.toz=new THREE.ShaderMaterial({uniforms:{...F,uPx:{value:600}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute vec4 a;attribute vec3 c;uniform float uT,uPx;varying vec3 vC;varying float vA;void main(){float t=fract(uT*a.x+a.y);vec3 p=position;p.y+=t*a.z;p.x+=sin(uT*.7+a.y*40.)*.35;p.z+=cos(uT*.6+a.y*31.)*.35;vA=sin(t*3.1416);vC=c;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(90.,a.w*uPx/max(.5,-m.z));}',fragmentShader:'varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);float k=smoothstep(.5,.0,d);gl_FragColor=vec4(vC*k*k*vA,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});return ZNF}
