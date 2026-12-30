/* =================== YELKOR YENİ NESİL: YAPI KİTİ ===================
   Görünüm Stili "Yeni Nesil" iken köy bu kitle kurulur; "Klasik"te hiçbir satırı çalışmaz ve hiçbir dokusu yüklenmez.
   Parçalar üç boyutlu nesne olarak değil, doğrudan köşe dizilerine yazılır: malzeme × hücre başına tek çizim.
   Kat 0 her uzaklıkta, kat 1 (kiremit sırtı, mertek, kafes, ufak eşya) yalnız yakında çizilir.
   Köşe rengi: RGB boya tonu × önceden hesaplanmış köşe karanlığı, A temizlik (1 temiz, 0 nemli ve isli). */
const YN={mat:new Map(),top:new Map(),hucre:44,uT:{value:0},uGece:{value:0},uRuz:{value:new THREE.Vector3(.8,.5,1)},obek:[],n:0,kay:[],fener:[],duman:[],heykel:[],ocak:null,tutsu:null};
/* ---- malzemeler ---- */
const YN_DOKU={ahsap:[2.2,2.2],boya:[2.4,2.4],siva:[3.2,3.2],kiremit:[2.4,2.04],blok:[2.7,2.7],tas:[1.5,1.5],kumas:[.8,.8],duvar:[3,3],tahta:[2,2],metal:[1,1],altin:[1,1],isik:[1,1],tabela:[1,1],yaprak:[1,1],su:[1,1]};
const ynTexC=new Map();
function ynTex(ad,k,srgb){const n=ad+'_'+k;if(ynTexC.has(n))return ynTexC.get(n);const t=lazyTex('assets/yelkor-nextgen/textures/'+n+'.webp');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;if(srgb)t.colorSpace=THREE.SRGBColorSpace;ynTexC.set(n,t);return t}
const YN_GUR='float ynH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float ynN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ynH(i),ynH(i+vec3(1.,0.,0.)),f.x),mix(ynH(i+vec3(0.,1.,0.)),ynH(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(ynH(i+vec3(0.,0.,1.)),ynH(i+vec3(1.,0.,1.)),f.x),mix(ynH(i+vec3(0.,1.,1.)),ynH(i+1.),f.x),f.y),f.z);}';
/* Eskime: kir ve nem alt kısımda toplanır, büyük ölçekli ton farkı doku tekrarını gizler. Yosun yalnız yukarı bakan nemli taş ve kiremitte. */
function ynYama(m,ad){
 const yosun=ad==='blok'||ad==='tas'||ad==='duvar'?.55:ad==='kiremit'?.30:0,ruz=ad==='kumas'||ad==='yaprak',isik=ad==='isik';
 const k0=m.customProgramCacheKey?.call(m)||'',p0=m.onBeforeCompile;
 m.onBeforeCompile=(sh,r)=>{p0?.call(m,sh,r);sh.uniforms.ynT=YN.uT;sh.uniforms.ynG=YN.uGece;sh.uniforms.ynR=YN.uRuz;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vYn;'+(isik?'varying vec2 vYu;':'')+'uniform float ynT;uniform vec3 ynR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvYn=position;'+(isik?'vYu=uv;':'')+(ruz?`{float s=1.-color.a,f=dot(position,vec3(.55,.23,.41));float a=sin(ynT*1.7+f)*.6+sin(ynT*3.1+f*2.3)*.28+.35;transformed.xz+=ynR.xy*s*a*ynR.z*.30;transformed.y-=s*s*a*a*.05;}`:''));
  let f=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vYn;uniform float ynT,ynG;'+YN_GUR);
  if(isik)f=f.replace('#include <color_fragment>','diffuseColor.rgb*=vColor.rgb*mix(.34,.80,clamp(ynIsi(),0.,1.));').replace('#include <emissivemap_fragment>','{float tit=.90+.10*sin(ynT*(2.1+fract(vYn.x*3.7)*2.)+vYn.x*4.+vYn.z*3.);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.56,.22)*vColor.a*tit*(.03+1.9*ynG)*ynIsi();}').replace('void main() {','float ynIsi(){float lif=.82+.36*ynN(vYn*vec3(3.1,9.,3.1));if(vYu.x<-.5){float k=abs(dot(normalize(vNormal),normalize(vViewPosition)));return lif*mix(.42,1.25,k*k);}vec2 q=vYu*2.-1.;float r=length(q*vec2(.82,.92)-vec2(.10,-.22));return lif*(.10+1.05*exp(-r*r*2.3));}\nvoid main() {').replace('varying vec3 vYn;','varying vec3 vYn;varying vec2 vYu;');
  else if(ruz)f=f.replace('#include <color_fragment>','diffuseColor.rgb*=vColor.rgb;');
  if(!isik&&ad!=='yaprak'){f=f.replace('varying vec3 vYn;','varying vec3 vYn;varying float vYi;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.55,.23)*vYi*ynG*3.4;');sh.vertexShader=sh.vertexShader.replace('varying vec3 vYn;','varying vec3 vYn;varying float vYi;attribute float ynI;').replace('vYn=position;','vYn=position;vYi=ynI;')}
  if(isik||ruz){}
  else f=f.replace('#include <color_fragment>',`diffuseColor.rgb*=vColor.rgb;{float n=ynN(vYn*.42)*.6+ynN(vYn*1.31+7.)*.4,kir=1.-vColor.a;diffuseColor.rgb*=.80+.40*n;
   diffuseColor.rgb*=mix(vec3(1.),vec3(.44,.41,.34),clamp(kir*(.30+1.1*n),0.,1.));${yosun?`float yk=smoothstep(.15,.8,normalize(cross(dFdx(vYn),dFdy(vYn))).y*sign(1.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.105,.040),clamp((kir*.75+.25)*smoothstep(.50,.72,ynN(vYn*.9+3.)*.65+ynN(vYn*5.)*.35)*${yosun.toFixed(2)}*(.4+.6*yk),0.,.8));`:''}}`);
  sh.fragmentShader=f};
 m.customProgramCacheKey=()=>k0+'|yn:'+(isik?'i':ruz?'r':'y'+yosun);return m}
function ynMat(ad){
 if(YN.mat.has(ad))return YN.mat.get(ad);let m;const v={vertexColors:true},T=(a,o={})=>new THREE.MeshStandardMaterial({map:ynTex(a,'diff',true),normalMap:ynTex(a,'nor'),roughnessMap:ynTex(a,'arm'),aoMap:ynTex(a,'arm'),roughness:1,metalness:0,...v,...o});
 if(ad==='duvar')m=pbr('japanese_stone_wall',1,{mat:v});else if(ad==='tahta')m=pbr('hinoki_planks',1,{mat:v});
 else if(ad==='metal')m=new THREE.MeshStandardMaterial({normalMap:ynTex('tas','nor'),normalScale:new THREE.Vector2(.35,.35),roughness:.50,metalness:.80,...v});
 else if(ad==='altin')m=new THREE.MeshStandardMaterial({normalMap:ynTex('tas','nor'),normalScale:new THREE.Vector2(.30,.30),roughness:.44,metalness:.78,...v});
 else if(ad==='isik')m=new THREE.MeshStandardMaterial({roughness:.85,metalness:0,...v});
 else if(ad==='tabela')m=new THREE.MeshStandardMaterial({map:ynTabelaTex(),roughness:.72,metalness:0,...v});
 else if(ad==='yaprak')m=new THREE.MeshStandardMaterial({map:ynTex('yaprak','diff',true),alphaTest:.42,side:THREE.DoubleSide,roughness:.9,metalness:0,...v});
 else if(ad==='kumas')m=T('kumas',{side:THREE.DoubleSide});
 else m=T(ad,ad==='kiremit'?{normalScale:new THREE.Vector2(1.15,1.15)}:{});
 m.name='yn_'+ad;if(!['isik','tabela','yaprak','kumas','duvar','tahta','metal','altin'].includes(ad)){m.userData.kdKind='world';m.userData.kdSurface={ahsap:'wood',boya:'wood',kiremit:'roof_tile',siva:'plaster'}[ad]||'stone'}
 if(['ahsap','boya','tahta'].includes(ad))m.userData.kdDryTimber=true;
 ynYama(m,ad);YN.mat.set(ad,reg(m));return m}
/* ---- tabela atlası: 2 sütun × 8 satır, elle oyulmuş yazı ---- */
const YN_TABELA=['DEMİRCİ','SİLAHÇI','ZIRHÇI','İKSİRCİ','DEPO','AHIR','YELKOR','KOR TAPINAĞI','PAZAR','HANCI','DOĞU KAPISI','GÜNEY KAPISI','BATI KAPISI','KUZEY KAPISI','GÖZCÜ','YELKOR'];
let ynTabT=null;function ynTabelaTex(){if(ynTabT)return ynTabT;const c=document.createElement('canvas');c.width=1024;c.height=1024;ynTabT=new THREE.CanvasTexture(c);ynTabT.colorSpace=THREE.SRGBColorSpace;ynTabT.anisotropy=ANISO;
 const ciz=()=>{const x=c.getContext('2d');YN_TABELA.forEach((t,i)=>{const X=i%2*512,Y=(i>>1)*128,g=x.createLinearGradient(0,Y,0,Y+128);g.addColorStop(0,'#3a2519');g.addColorStop(.5,'#2a1a12');g.addColorStop(1,'#1c110b');x.fillStyle=g;x.fillRect(X,Y,512,128);
   let s=i*97+5;const r=()=>(s=s*16807%2147483647)/2147483647;for(let k=0;k<90;k++){x.fillStyle=r()<.5?'rgba(0,0,0,.16)':'rgba(190,140,90,.07)';x.fillRect(X,Y+r()*128,512,1+r()*2)}
   x.strokeStyle='#8d6a35';x.lineWidth=5;x.strokeRect(X+9,Y+9,494,110);x.strokeStyle='#4d3518';x.lineWidth=2;x.strokeRect(X+17,Y+17,478,94);
   let f=68;x.textAlign='center';x.textBaseline='middle';do x.font='700 '+f+'px KCinzel,Georgia,serif';while(x.measureText(t).width>440&&(f-=2)>24);x.fillStyle='#120a06';x.fillText(t,X+256,Y+63);const a=x.createLinearGradient(0,Y+34,0,Y+98);a.addColorStop(0,'#e8c988');a.addColorStop(1,'#a87a38');x.fillStyle=a;x.fillText(t,X+256,Y+67)});ynTabT.needsUpdate=true};
 ciz();document.fonts?.load?.('700 60px KCinzel').then(ciz,()=>{});return ynTabT}
/* ---- köşe toplayıcı ---- */
class YnTop{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[];this.v=0}}
const ynH01=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
const ynRenk=new Map(),ynC=h=>{let c=ynRenk.get(h);if(!c){const q=new THREE.Color(h);ynRenk.set(h,c=[q.r,q.g,q.b])}return c};
/* Bir yapı: kendi koordinatında (ön +z) çizer. sac: [yükseklik, yarı en, yarı derinlik] saçak gölgesi düşen gövdeler. */
class YnYapi{
 constructor(x,z,ry,y=H(x,z)){this.m=new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z);this.st=[];this.L=new THREE.Matrix4();this.x=x;this.z=z;this.ry=ry;this.y=y;this.sac=[];this.ton=1;this.s=Math.abs(Math.round(x*13+z*7))+1;this.kat=0;this.kirY=.9;this.cel=[Math.floor(x/YN.hucre),Math.floor(z/YN.hucre)]}
 r(a=0,b=1){this.s=(this.s*16807)%2147483647;return a+(b-a)*this.s/2147483647}
 it(x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1){this.st.push(this.L.clone());this.L.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(s,s,s)));return this}
 geri(){this.L=this.st.pop();return this}
 topla(mat,kat){const k=mat+'|'+kat+'|'+this.cel[0]+','+this.cel[1];let t=YN.top.get(k);if(!t){t=new YnTop();t.mat=mat;t.kat=kat;t.cel=this.cel;YN.top.set(k,t)}return t}
 // yapı koordinatındaki noktada köşe karanlığı ve kir
 ao(x,y,z,ny){let a=ny<-.5?.60:1;if(y<.55)a*=.70+.30*Math.max(0,y)/.55;for(const [Y,W,D,h=1.5] of this.sac)if(y<Y+.05&&y>Y-h&&Math.abs(x)<W&&Math.abs(z)<D)a*=1-.50*(1-(Y-y)/h);return a}
 /* P: konum dizisi, N: normal, U: doku; hepsi yerel. I: indeks. c: ton, a: elle temizlik */
 yaz(mat,P,N,U,I,o={}){
  const t=this.topla(mat,o.k??this.kat),eg=mat==='isik'||mat==='tabela'||mat==='yaprak'?0:.020,e=this.L.elements,g=this.m.elements,c=o.c?ynC(o.c):[1,1,1],b=t.v,n=P.length/3,ton=(o.t??1)*(1+(ynH01(this.s++,n)-.5)*(o.f??.10)),ham=mat==='isik'||mat==='yaprak'||mat==='kumas';
  for(let i=0;i<n;i++){const j=i*3,px=P[j],py=P[j+1],pz=P[j+2],x=e[0]*px+e[4]*py+e[8]*pz+e[12],y=e[1]*px+e[5]*py+e[9]*pz+e[13],z=e[2]*px+e[6]*py+e[10]*pz+e[14];
   let nx=e[0]*N[j]+e[4]*N[j+1]+e[8]*N[j+2],ny=e[1]*N[j]+e[5]*N[j+1]+e[9]*N[j+2],nz=e[2]*N[j]+e[6]*N[j+1]+e[10]*N[j+2];const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
   // El işi eğrilik: yer değiştirme konumun düzgün bir fonksiyonudur, birleşen parçalar ayrılmaz.
   const ex=eg*(Math.sin(y*1.15+z*.73+this.x)+.6*Math.sin(y*2.7+x*.9)),ey=eg*.7*(Math.sin(x*.83+z*.61+this.z)+.5*Math.sin(x*2.1-z*1.4)),ez=eg*(Math.sin(y*1.32+x*.67+this.z)+.6*Math.sin(y*2.3-z*.8)),X=x+ex,Z=z+ez;
   t.p.push(g[0]*X+g[4]*y+g[8]*Z+g[12],y+ey+g[13],g[2]*X+g[6]*y+g[10]*Z+g[14]);t.n.push(g[0]*nx+g[8]*nz,ny,g[2]*nx+g[10]*nz);t.u.push(U[i*2],U[i*2+1]);
   const ao=(mat==='isik'?1:this.ao(x,y,z,ny))*ton*(o.g?o.g[i]:1),kir=o.a!=null?(o.a.length?o.a[i]:o.a):ham?1:1-Math.max(0,1-y/this.kirY)*.8;t.c.push(c[0]*ao,c[1]*ao,c[2]*ao,kir)}
  for(const q of I)t.i.push(b+q);t.v+=n;return this}
 /* kutu: merkez x,y,z. Ahşabın damarı en uzun eksene yatar; her parça dokunun başka yerinden okur. bol: dikey bölme (gölge geçişi için) */
 kutu(mat,w,h,d,x,y,z,o={}){
  // Görünen ahşap ve taşta keskin kenar kalmaz; ince parça ve bölmeli yüzey düz kutudur.
  if(!o.bol&&!o.atla&&Math.min(w,h,d)>=.075&&mat!=='isik'&&mat!=='kumas'&&mat!=='siva')return this.pah(mat,w,h,d,x,y,z,{b:Math.min(.028,Math.min(w,h,d)*.2),alt:1,...o});
  const [su,sv]=YN_DOKU[mat]||[1,1],q=this.s+(++YN.n),ou=ynH01(q,1),ov=ynH01(q,2),dam=mat==='ahsap'||mat==='boya',uz=dam?(w>=h&&w>=d?0:h>=d?1:2):-1,A=[w/2,h/2,d/2],P=[],N=[],U=[],I=[],atla=o.atla||'';
  if(o.ry||o.rx||o.rz){this.it(x,y,z,o.ry||0,o.rx||0,o.rz||0);x=y=z=0;var don=1}
  for(let f=0;f<6;f++){const ax=f>>1,s=f&1?-1:1;if(atla.includes('xXyYzZ'[f]))continue;const a1=ax===0?2:0,a2=ax===1?2:1,B=ax!==1&&o.bol||1,E=ax!==1&&o.enb||1,b=P.length/3;
   for(let j=0;j<=B;j++)for(let i=0;i<=E;i++){const v=[0,0,0];v[ax]=s*A[ax];v[a1]=(i/E*2-1)*A[a1];v[a2]=(j/B*2-1)*A[a2];P.push(v[0]+x,v[1]+y,v[2]+z);N.push(ax===0?s:0,ax===1?s:0,ax===2?s:0);const p=v[a1],r=v[a2];if(uz===a2)U.push(r/su+ou,p/sv+ov);else if(uz===ax)U.push(p/su+ou,r/sv+ov);else U.push(p/su+ou,r/sv+ov)}
   const don2=(ax===0?-s:ax===1?-s:s)>0;for(let j=0;j<B;j++)for(let i=0;i<E;i++){const k=b+j*(E+1)+i,m=k+E+1;don2?I.push(k,k+1,m+1,k,m+1,m):I.push(k,m+1,k+1,k,m,m+1)}}
  if(mat==='isik')U.fill(-1);this.yaz(mat,P,N,U,I,o);if(don)this.geri();return this}
 /* pahlı kutu: kenarı kırık taş ve kalın kiriş; ışığı kenarından yakalar */
 pah(mat,w,h,d,x,y,z,o={}){
  const b=Math.min(o.b??.035,w*.3,h*.3,d*.3),[su,sv]=YN_DOKU[mat]||[1,1],q=this.s+(++YN.n),ou=ynH01(q,1),ov=ynH01(q,2),dam=mat==='ahsap'||mat==='boya',uz=dam?(w>=h&&w>=d?0:h>=d?1:2):-1,A=[w/2,h/2,d/2],P=[],N=[],U=[],I=[];
  if(o.ry||o.rx||o.rz){this.it(x,y,z,o.ry||0,o.rx||0,o.rz||0);x=y=z=0;var don=1}
  const uvk=(v,ax)=>{const a1=ax===0?2:0,a2=ax===1?2:1;return uz===a2?[v[a2]/su+ou,v[a1]/sv+ov]:[v[a1]/su+ou,v[a2]/sv+ov]};
  const dort=(V,n,ax)=>{const k=P.length/3;for(const v of V){P.push(v[0]+x,v[1]+y,v[2]+z);N.push(...n);U.push(...uvk(v,ax))}const e1=[0,1,2].map(i=>V[1][i]-V[0][i]),e2=[0,1,2].map(i=>V[2][i]-V[0][i]),c=(e1[1]*e2[2]-e1[2]*e2[1])*n[0]+(e1[2]*e2[0]-e1[0]*e2[2])*n[1]+(e1[0]*e2[1]-e1[1]*e2[0])*n[2];if(V.length===4)c>0?I.push(k,k+1,k+2,k,k+2,k+3):I.push(k,k+2,k+1,k,k+3,k+2);else c>0?I.push(k,k+1,k+2):I.push(k,k+2,k+1)};
  for(let ax=0;ax<3;ax++){const a=(ax+1)%3,c=(ax+2)%3;for(const s of [-1,1]){if(ax===1&&s<0&&o.alt!==1)continue;const V=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const v=[0,0,0];v[ax]=s*A[ax];v[a]=i*(A[a]-b);v[c]=j*(A[c]-b);return v}),n=[0,0,0];n[ax]=s;dort(V,n,ax)}
   for(const i of [-1,1])for(const j of [-1,1]){if((a===1&&i<0||c===1&&j<0)&&o.alt!==1)continue;const n=[0,0,0];n[a]=i*.7071;n[c]=j*.7071;const V=[[-1,0],[1,0],[1,1],[-1,1]].map(([k,m])=>{const v=[0,0,0];v[ax]=k*(A[ax]-b);v[a]=i*(m?A[a]-b:A[a]);v[c]=j*(m?A[c]:A[c]-b);return v});dort(V,n,a);
    // Kırık kenarın normali iki komşu yüzün normaline döner: kenar düz pah değil, yuvarlak görünür.
    const q=N.length-12;for(let e=0;e<4;e++){const m=e>1,t=[0,0,0];t[m?c:a]=m?j:i;for(let d=0;d<3;d++)N[q+e*3+d]=t[d]}}}
  this.yaz(mat,P,N,U,I,o);if(don)this.geri();return this}
 // iki nokta arasında dikdörtgen kesitli çubuk; g genişlik (yatay), k kalınlık
 cubuk(mat,a,b,g,k,o={}){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],yat=Math.hypot(dx,dz),L=Math.hypot(yat,dy);this.it((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.atan2(dx,dz),-Math.atan2(dy,yat));this[o.pah?'pah':'kutu'](mat,g,k,L,0,0,0,o);return this.geri()}
 // dönel yüzey: K=[[yarıçap,y],...]
 torna(mat,K,x,y,z,n=12,o={}){const [su,sv]=YN_DOKU[mat]||[1,1],P=[],N=[],U=[],I=[],ou=ynH01(++YN.n,3),dam=mat==='ahsap'||mat==='boya',ik=mat==='isik';let boy=0;
  // komşu halkaların normali 50 dereceden az kırılıyorsa yumuşatılır
  const no=K.slice(1).map(([r,q],j)=>{const l=Math.hypot(r-K[j][0],q-K[j][1])||1;return [(q-K[j][1])/l,-(r-K[j][0])/l]}),or=(i,j)=>{const a=no[i],c=no[j];if(!a||!c||a[0]*c[0]+a[1]*c[1]<.64)return no[i];const l=Math.hypot(a[0]+c[0],a[1]+c[1])||1;return [(a[0]+c[0])/l,(a[1]+c[1])/l]};
  for(let j=0;j<K.length-1;j++){const [r0,y0]=K[j],[r1,y1]=K[j+1],l=Math.hypot(r1-r0,y1-y0);if(l<1e-5)continue;const n0=or(j,j-1),n1=or(j,j+1),b=P.length/3;
   for(let i=0;i<=n;i++){const a=i/n*6.2832,c=Math.cos(a),s=Math.sin(a);for(const [r,Y,v,q] of [[r0,y0,boy,n0],[r1,y1,boy+l,n1]]){P.push(x+c*r,y+Y,z+s*r);N.push(c*q[0],q[1],s*q[0]);if(ik){U.push(-1,0);continue}const e=i/n*Math.max(.35,6.2832*Math.max(r0,r1));dam?U.push(v/su+ou,e/sv):U.push(e/su,v/sv+ou)}if(i<n){const k=b+i*2;if(r0>1e-4)I.push(k,k+1,k+2);if(r1>1e-4)I.push(k+1,k+3,k+2)}}boy+=l}
  return this.yaz(mat,P,N,U,I,o)}
 /* süpürme: yol noktaları [x,y,z,ölçek], kesit [[yan,yukarı],...] (saat yönünde, açık ya da kapalı) */
 supur(mat,yol,kes,o={}){const [su,sv]=YN_DOKU[mat]||[1,1],P=[],N=[],U=[],I=[],n=yol.length,m=kes.length,ou=ynH01(++YN.n,4),dam=mat==='ahsap'||mat==='boya';const F=[];
  for(let i=0;i<n;i++){const a=yol[Math.max(0,i-1)],b=yol[Math.min(n-1,i+1)];let tx=b[0]-a[0],ty=b[1]-a[1],tz=b[2]-a[2];const l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;let sx,sy,sz;if(o.yan){[sx,sy,sz]=o.yan}else{sx=tz;sy=0;sz=-tx;const q=Math.hypot(sx,sz)||1;sx/=q;sz/=q}
   F.push({p:yol[i],s:[sx,sy,sz],u:[ty*sz-tz*sy,tz*sx-tx*sz,tx*sy-ty*sx],k:yol[i][3]??1,t:[tx,ty,tz]})}
  if(F[0].u[1]<0&&!o.yan)for(const f of F)f.u=f.u.map(v=>-v);if(o.yan&&o.ters)for(const f of F)f.u=f.u.map(v=>-v);
  const nk=(f,q)=>[0,1,2].map(i=>f.p[i]+(f.s[i]*q[0]+f.u[i]*q[1])*f.k);let el=0;
  for(let j=0;j<(o.kapali===false?m-1:m);j++){const a=kes[j],b=kes[(j+1)%m],dx=b[0]-a[0],dy=b[1]-a[1],w=Math.hypot(dx,dy);if(w<1e-5)continue;const na=[-dy/w,dx/w],k0=P.length/3;let bo=0;
   for(let i=0;i<n;i++){const f=F[i];if(i)bo+=Math.hypot(f.p[0]-F[i-1].p[0],f.p[1]-F[i-1].p[1],f.p[2]-F[i-1].p[2]);for(const [q,e] of [[a,el],[b,el+w]]){P.push(...nk(f,q));N.push(...[0,1,2].map(i=>f.s[i]*na[0]+f.u[i]*na[1]));dam?U.push(bo/su+ou,e/sv):U.push(e/su,bo/sv+ou)}
    if(i<n-1){const k=k0+i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}}el+=w}
  if(o.kapak!==false)for(const [f,s] of [[F[0],-1],[F[n-1],1]]){const k=P.length/3;for(const q of kes){P.push(...nk(f,q));N.push(...f.t.map(v=>v*s));U.push(q[0]/su,q[1]/sv)}for(let j=1;j<m-1;j++)I.push(k,k+j,k+j+1)}
  // yüzlerin yönü normalle eşleştirilir
  for(let i=0;i<I.length;i+=3){const [a,b,c]=[I[i]*3,I[i+1]*3,I[i+2]*3],e1=[P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]],e2=[P[c]-P[a],P[c+1]-P[a+1],P[c+2]-P[a+2]],d=(e1[1]*e2[2]-e1[2]*e2[1])*N[a]+(e1[2]*e2[0]-e1[0]*e2[2])*N[a+1]+(e1[0]*e2[1]-e1[1]*e2[0])*N[a+2];if(d<0){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}}
  return this.yaz(mat,P,N,U,I,o)}
 // çift yönlü düz kart (yaprak, kumaş): merkezden aşağı h, genişlik w; hücre: atlas numarası
 kart(mat,w,h,x,y,z,ry=0,o={}){const c=Math.cos(ry),s=Math.sin(ry),P=[],N=[],U=[],I=[],A=[],n=o.bol||1,m=o.enb||1,e=o.e||0;for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){const q=i/m-.5,t=j/n,b=e*Math.sin(Math.PI*t)*.5+(o.dal||0)*Math.sin(q*w*5+1)*t;P.push(x+c*q*w+s*b,y-t*h,z-s*q*w+c*b);N.push(s,mat==='yaprak'?.75:.12,c);if(o.hucre!=null){const X=o.hucre%4,Y=o.hucre>>2;U.push((X+.01+.98*i/m)/4,1-(Y+.01+.98*t)/4)}else U.push(q*w/YN_DOKU[mat][0],-t*h/YN_DOKU[mat][1]);A.push(1-(o.ruz||0)*(o.kok?1-t:t));if(i<m&&j<n){const k=j*(m+1)+i;I.push(k,k+m+1,k+1,k+1,k+m+1,k+m+2)}}
  return this.yaz(mat,P,N,U,I,{...o,a:A})}
 tabela(i,w,x,y,z,ry=0,o={}){const h=w/4,s=(i%2)/2,t=1-(i>>1)/8;this.it(x,y,z,ry);this.pah('ahsap',w+.22,h+.20,.12,0,0,-.075,{c:'#5a3d29',alt:1,k:0});this.yaz('tabela',[-w/2,-h/2,0,w/2,-h/2,0,w/2,h/2,0,-w/2,h/2,0],[0,0,1,0,0,1,0,0,1,0,0,1],[s+.004,t-.121,s+.496,t-.121,s+.496,t-.004,s+.004,t-.004],[0,1,2,0,2,3],{a:1,k:0,f:0,...o});return this.geri()}
 carp(w,d,x=0,z=0,ek={}){const c=Math.cos(this.ry),s=Math.sin(this.ry);COL.push({x:this.x+c*x+s*z,z:this.z-s*x+c*z,hw:w/2,hd:d/2,ry:this.ry,...(w*d<14?{ch:1.5}:null),...ek});return this}
 carpR(x,z,r){const c=Math.cos(this.ry),s=Math.sin(this.ry);COL.push({x:this.x+c*x+s*z,z:this.z-s*x+c*z,r});return this}
 // pencere ve fener: köşelere yazılacak ışığın kaynağı (yer: zemine de leke düşer)
 kaynak(x,y,z,g,yer){const p=this.dunya(x,y,z);YN.kay.push([p.x,p.y,p.z,g,yer?0:1]);return this}
 dunya(x,y,z){return new THREE.Vector3(x,y,z).applyMatrix4(this.L).applyMatrix4(this.m)}
}
/* ---- toplanan köşeler tek seferde GPU ağına döner ---- */
/* Gece ışığı: her köşe, yakınındaki fener ve pencerelerden aldığı ışığı bir kez hesaplar. Gerçek ışık sayısı artmaz, duvarda yumuşak bir sönme olur. */
function ynIsikIzgara(){const G=new Map(),h=6;for(const q of YN.kay){const k=Math.floor(q[0]/h)+','+Math.floor(q[2]/h);let a=G.get(k);if(!a)G.set(k,a=[]);a.push(q)}return (x,z)=>{const i=Math.floor(x/h),j=Math.floor(z/h),L=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const q=G.get((i+a)+','+(j+b));if(q)L.push(...q)}return L}}
function ynBitir(hedef=scene){
 let uc=0;const izg=ynIsikIzgara(),yak=new Map(),al=(x,z)=>{const k=Math.floor(x/3)+','+Math.floor(z/3);let v=yak.get(k);if(!v)yak.set(k,v=izg((Math.floor(x/3)+.5)*3,(Math.floor(z/3)+.5)*3));return v};for(const t of YN.top.values()){if(!t.v)continue;const g=new THREE.BufferGeometry(),n=t.v,N=new Int8Array(n*4),C=new Uint8Array(n*4);for(let i=0;i<n;i++){for(let j=0;j<3;j++)N[i*4+j]=Math.max(-127,Math.min(127,Math.round(t.n[i*3+j]*127)));for(let j=0;j<4;j++)C[i*4+j]=Math.max(0,Math.min(255,Math.round((j<3?Math.min(1,t.c[i*4+j]):t.c[i*4+j])*255)))}
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(t.p),3));if(!['isik','yaprak'].includes(t.mat))for(let i=0;i<n;i++){const x=t.p[i*3],y=t.p[i*3+1],z=t.p[i*3+2];let s=0;for(const q of al(x,z)){const dx=q[0]-x,dy=q[1]-y,dz=q[2]-z,d2=dx*dx+dy*dy+dz*dz;if(d2>26)continue;const d=Math.sqrt(d2)+.001,c=(dx*t.n[i*3]+dy*t.n[i*3+1]+dz*t.n[i*3+2])/d;s+=q[3]*Math.max(0,.28+.72*c)*(1-d2/26)**2/(1+d2*1.1)}N[i*4+3]=Math.min(127,Math.round(s*127))}
  const nb=new THREE.InterleavedBuffer(N,4);g.setAttribute('ynI',new THREE.InterleavedBufferAttribute(nb,1,3,true));g.setAttribute('normal',new THREE.InterleavedBufferAttribute(nb,3,0,true));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(t.u),2));g.setAttribute('color',new THREE.BufferAttribute(C,4,true));
  g.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(t.i):new Uint16Array(t.i),1));g.computeBoundingSphere();g.computeBoundingBox();const o=new THREE.Mesh(g,ynMat(t.mat));o.name='yn_'+t.mat+'_'+t.kat;o.matrixAutoUpdate=false;o.receiveShadow=t.mat!=='isik';o.castShadow=t.mat!=='isik'&&t.mat!=='tabela'&&(t.kat===0||t.mat==='yaprak'||t.mat==='kumas');o.userData.yn=1;hedef.add(o);uc+=t.i.length/3;
  if(t.kat){const s=g.boundingSphere;YN.obek.push({o,x:s.center.x,y:s.center.y,z:s.center.z,r:s.radius})}}
 if(YN.kay.length)ynLekeKur();YN.kay.length=0;YN.top.clear();YN.ucgen=(YN.ucgen||0)+uc;return uc}
// Zeminde fener ışığı: araziyi izleyen yumuşak daireler, tek çizim
function ynLekeKur(){const S=[];for(const q of YN.kay){if(q[4])continue;const y=H(q[0],q[2]);if(q[1]-y<5.2&&q[1]>y)S.push([q[0],y,q[2],Math.min(1,q[3]*1.5)*(1-(q[1]-y)/9)])}if(!S.length)return;const P=[],U=[],A=[],I=[],n=6,R=3.6;for(const [x,y,z,a] of S){const b=P.length/3;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const u=i/n*2-1,v=j/n*2-1,X=x+u*R,Z=z+v*R;P.push(X,H(X,Z)+.035,Z);U.push(u,v);A.push(a);if(i<n&&j<n){const k=b+j*(n+1)+i;I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('a',new THREE.Float32BufferAttribute(A,1));g.setIndex(I);const m=new THREE.ShaderMaterial({uniforms:{g:YN.uGece},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,vertexShader:'attribute float a;varying vec2 u;varying float v;void main(){u=uv;v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float g;varying vec2 u;varying float v;void main(){float d=dot(u,u);float k=exp(-d*3.6)*(1.-smoothstep(.55,1.,d));gl_FragColor=vec4(vec3(.34,.165,.055)*k*v*g*.62,1.);}'});
 const o=new THREE.Mesh(g,m);o.name='yn_leke';o.renderOrder=2;o.frustumCulled=false;o.onBeforeRender=()=>{};scene.add(o);YN.leke=o}
// Ayrıntı katı hücresine yaklaşınca açılır; açma ve kapama uzaklığı farklıdır, sınırda yanıp sönmez.
function ynLod(c){const R=(Q.lod||1)*(qk==='ultra'?78:qk==='high'?60:qk==='medium'?42:26);for(const b of YN.obek){const d=Math.hypot(b.x-c.x,b.y-c.y,b.z-c.z)-b.r;b.o.visible=d<(b.o.visible?R+6:R)}}
