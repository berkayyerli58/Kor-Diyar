/* Yelkor zemin örtüsü. Hücre başına tek örnekli çizim: kısa çimen, uzun ot, yonca, çiçek kümeleri, eğrelti, saz.
   Atlas kodla çizilir. Yerleşim yalnız koordinattan hesaplanır; her açılışta ve her oyuncuda aynıdır. Çarpışma ve oyun mantığı yoktur. */
const KD_FL={N:4,K:256,mat:null,geo:null,geoFar:null,tas:null,dal:null};
const kdFlRast=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
function kdFloraAtlas(){
 const K=KD_FL.K,S=K*KD_FL.N,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true}),r=kdFlRast(9127),R_=(a,b)=>a+(b-a)*r();
 const renk=(h,s,l)=>`hsl(${h},${s}%,${l}%)`;
 // Kökten uca incelen, yana yatan yaprak
 const yaprak=(bx,by,uz,aci,gen,h,s,l,kiv=.35)=>{const ex=bx+Math.sin(aci)*uz,ey=by-Math.cos(aci)*uz,k=kiv*uz*Math.sign(aci||1),mx=bx+Math.sin(aci*.35)*uz*.55,my=by-uz*.6,g=x.createLinearGradient(bx,by,ex,ey);
  g.addColorStop(0,renk(h-8,s*.8,l*.42));g.addColorStop(.45,renk(h,s,l*.85));g.addColorStop(1,renk(h+6,s*.9,l*1.25));x.fillStyle=g;x.beginPath();x.moveTo(bx-gen,by);x.quadraticCurveTo(mx-gen*.8,my,ex+k*.15,ey);x.quadraticCurveTo(mx+gen*.8,my,bx+gen,by);x.fill()};
 const tutam=(n,uz0,uz1,gen,h,s,l,yay=.62)=>{for(let i=0;i<n;i++){const t=r()*2-1;yaprak(K/2+t*K*.27,K-2,R_(uz0,uz1)*K*(1-.35*t*t),t*yay+R_(-.22,.22),R_(gen*.7,gen*1.25),h+R_(-9,9),s+R_(-8,8),l+R_(-6,7))}};
 const oval=(cx,cy,a,b,ro,dol)=>{x.save();x.translate(cx,cy);x.rotate(ro);x.fillStyle=dol;x.beginPath();x.ellipse(0,0,a,b,0,0,7);x.fill();x.restore()};
 const sap=(x0,y0,x1,y1,w,cz)=>{x.strokeStyle=cz;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(x0,y0);x.quadraticCurveTo((x0+x1)/2+(x1-x0)*.2,(y0+y1)/2,x1,y1);x.stroke()};
 const cicek=(cx,cy,b,yp,h,s,l,goz)=>{const ez=R_(.55,.9);for(let i=0;i<yp;i++){const a=i/yp*6.283+R_(-.1,.1);oval(cx+Math.cos(a)*b*.62,cy+Math.sin(a)*b*.62*ez,b*.52,b*.27,Math.atan2(Math.sin(a)*ez,Math.cos(a)),renk(h+R_(-4,4),s,l*R_(.82,1.06)))}oval(cx,cy,b*.27,b*.23*ez,0,goz)};
 const CIZ=[
  ()=>tutam(46,.45,.80,3.1,82,38,34),()=>tutam(40,.40,.95,3.0,76,36,36),()=>tutam(54,.35,.70,2.9,88,36,31),()=>tutam(34,.55,.95,2.8,64,34,42),
  // tohum başaklı uzun ot
  ()=>{tutam(26,.5,.85,2.6,72,34,37,.45);for(let i=0;i<9;i++){const t=r()*2-1,tx=K/2+t*K*.34,ty=K*R_(.06,.28);sap(K/2+t*K*.14,K-2,tx,ty+18,1.7,renk(58,32,38));for(let j=0;j<9;j++)oval(tx+(j%2?3:-3)-t*j*.7,ty+j*4.6,2.1,4.2,(j%2?.5:-.5),renk(46,38,R_(48,62)))}},
  ()=>{tutam(20,.4,.7,2.4,60,34,40,.5);for(let i=0;i<12;i++){const t=r()*2-1,tx=K/2+t*K*.36,ty=K*R_(.10,.38);sap(K/2+t*K*.14,K-2,tx,ty,1.4,renk(52,30,42));for(let j=0;j<16;j++)oval(tx+R_(-8,8),ty+R_(-4,24),1.4,2.8,R_(-.8,.8),renk(38,34,R_(48,66)))}},
  // yonca ve geniş yapraklı yer bitkisi
  ()=>{for(let i=0;i<58;i++){const t=r()*2-1,cx=K/2+t*K*.42,cy=K-R_(10,K*.42)*(1-.45*t*t),b=R_(7,12),h=R_(88,112),l=R_(24,38);sap(K/2+t*K*.3,K-2,cx,cy,1.3,renk(92,30,22));for(let j=0;j<3;j++){const a=j*2.094+R_(-.2,.2)-1.57;oval(cx+Math.cos(a)*b*.7,cy+Math.sin(a)*b*.45,b*.62,b*.42,a,renk(h,36,l))}}},
  ()=>{for(let i=0;i<15;i++){const t=(i/14*2-1)*.95+R_(-.08,.08),uz=K*R_(.45,.80)*(1-.3*t*t),a=t*1.05,h=R_(84,104),l=R_(25,36),bx=K/2+t*16;for(let j=0;j<16;j++){const q=j/15,px=bx+Math.sin(a*(.5+.5*q))*uz*q,py=K-4-Math.cos(a*(.5+.5*q))*uz*q,b=uz*.10*Math.sin(Math.PI*Math.min(1,q*.9+.12));oval(px,py,b*.95+2,3.4,a+1.57+(j%2?.7:-.7),renk(h,37,l*(.8+.35*q)))}}},
  // çiçekler: papatya, düğün çiçeği, çan çiçeği, gelincik
  ()=>{tutam(20,.3,.6,2.4,84,34,33);for(let i=0;i<9;i++){const t=(i/8*2-1)*.9,cx=K/2+t*K*.36,cy=K*R_(.12,.48);sap(K/2+t*K*.16,K-2,cx,cy,2,renk(88,34,28));cicek(cx,cy,R_(13,17),11,48,20,90,renk(45,78,48))}},
  ()=>{tutam(22,.3,.6,2.4,82,36,34);for(let i=0;i<12;i++){const t=(i/11*2-1)*.92,cx=K/2+t*K*.38,cy=K*R_(.16,.55);sap(K/2+t*K*.16,K-2,cx,cy,1.8,renk(86,36,28));cicek(cx,cy,R_(9,12),5,48,76,56,renk(40,70,40))}},
  ()=>{tutam(18,.3,.55,2.4,90,32,31);for(let i=0;i<8;i++){const t=(i/7*2-1)*.9,tx=K/2+t*K*.32,ty=K*R_(.08,.3);sap(K/2+t*K*.14,K-2,tx,ty,2.1,renk(96,28,25));for(let j=0;j<10;j++)oval(tx+(j%2?6:-6)*(1-j*.03)-t*j,ty+6+j*8,4.6,6,(j%2?-.6:.6),renk(R_(252,272),38,R_(48,64)))}},
  ()=>{tutam(20,.3,.55,2.4,80,34,33);for(let i=0;i<6;i++){const t=(i/5*2-1)*.85,cx=K/2+t*K*.34,cy=K*R_(.14,.46),b=R_(13,18);sap(K/2+t*K*.14,K-2,cx,cy,2,renk(88,30,27));for(let j=0;j<4;j++){const a=j*1.571+.4;oval(cx+Math.cos(a)*b*.4,cy+Math.sin(a)*b*.3,b*.62,b*.48,a,renk(R_(6,14),66,R_(38,48)))}oval(cx,cy,b*.22,b*.18,0,'#1c1410')}},
  // saz: uzun yaprak ve kahverengi koçan
  ()=>{for(let i=0;i<26;i++){const t=r()*2-1;yaprak(K/2+t*K*.25,K-2,K*R_(.6,.97),t*.26+R_(-.06,.06),R_(2.2,3.6),74+R_(-10,8),32,33+R_(-5,6),.12)}for(let i=0;i<5;i++){const t=(i/4*2-1)*.8,cx=K/2+t*K*.26,cy=K*R_(.05,.2);sap(K/2+t*K*.18,K-2,cx,cy,2.2,renk(62,28,32));oval(cx,cy+16,4.6,15,t*.1,renk(24,42,24))}},
  ()=>{for(let i=0;i<34;i++){const t=r()*2-1;yaprak(K/2+t*K*.3,K-2,K*R_(.5,.95),t*.34+R_(-.08,.08),R_(2,3.2),66+R_(-10,8),30,36+R_(-6,7),.14)}},
  // eğrelti
  ()=>{for(let i=0;i<11;i++){const t=(i/10*2-1),a=t*1.12,uz=K*R_(.62,.92)*(1-.2*t*t),h=R_(86,100),l=R_(24,34);let px=K/2+t*10,py=K-3;for(let j=0;j<26;j++){const q=j/25,b=a*(.35+.9*q),nx=px+Math.sin(b)*uz/26,ny=py-Math.cos(b)*uz/26,w=uz*.17*Math.sin(Math.PI*Math.min(1,.16+q*.86));sap(px,py,nx,ny,2,renk(h-14,32,l*.7));for(const y of [-1,1])oval(nx+Math.cos(b)*w*.5*y,ny+Math.sin(b)*w*.5*y+w*.12,w*.54,2.6+w*.05,b+y*.28,renk(h,36,l*(.85+.3*q)));px=nx;py=ny}}},
  // yabani çalı sürgünü
  ()=>{for(let i=0;i<13;i++){const t=(i/12*2-1),tx=K/2+t*K*.40,ty=K*R_(.10,.42)+t*t*K*.18;sap(K/2+t*14,K-2,tx,ty,2.6,renk(30,24,22));for(let j=0;j<17;j++){const q=.18+.82*j/16,px=K/2+t*14+(tx-K/2-t*14)*q,py=K-2+(ty-K+2)*q;oval(px+R_(-11,11),py+R_(-8,8),R_(6,10),R_(3.6,5.4),R_(-1.4,1.4),renk(R_(80,100),35,R_(22,38)))}}}
 ];
 CIZ.forEach((f,i)=>{x.save();x.beginPath();x.rect(i%4*K,Math.floor(i/4)*K,K,K);x.clip();x.translate(i%4*K,Math.floor(i/4)*K);f();x.restore()});
 // Saydam piksele komşu renk yayılır; uzakta koyu kenar oluşmaz.
 const im=x.getImageData(0,0,S,S),d=im.data;for(let i=0;i<16;i++){let a=0,b=0,g=0,n=0;const ox=i%4*K,oy=Math.floor(i/4)*K;for(let y=0;y<K;y+=2)for(let u=0;u<K;u+=2){const o=((oy+y)*S+ox+u)*4;if(d[o+3]>200){a+=d[o];b+=d[o+1];g+=d[o+2];n++}}a/=n;b/=n;g/=n;for(let y=0;y<K;y++)for(let u=0;u<K;u++){const o=((oy+y)*S+ox+u)*4;if(d[o+3]<90){d[o]=a;d[o+1]=b;d[o+2]=g}}}
 // Satırlar ters çevrilir: DataTexture alttan başlar.
 const D=new Uint8Array(d.length);for(let y=0;y<S;y++)D.set(d.subarray((S-1-y)*S*4,(S-y)*S*4),y*S*4);
 const t=new THREE.DataTexture(D,S,S,THREE.RGBAFormat);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=Math.min(4,ANISO);t.needsUpdate=true;t.onUpdate=()=>{t.onUpdate=null;t.source.data={width:S,height:S,data:null}};return t}
// Dense nearby foliage stays three-dimensional. A distant cell uses two
// crossed cards, keeping silhouette coverage without the third alpha layer.
const KD_FL_CANDIDATES=3.0;
function kdFloraLod(c,x,z){
 const o=c.mesh;if(!o?.userData.kdFloraPlants)return;
 const d=Math.hypot((c.ix+.5)*GCELL-x,(c.iz+.5)*GCELL-z);
 const far=o.geometry===KD_FL.geoFar;
 // Hysteresis prevents flickering at the transition during short movements.
 const next=d>(far?24:32)?KD_FL.geoFar:KD_FL.geo;
 if(o.geometry!==next)o.geometry=next;
}
function kdFloraHazir(){
 if(KD_FL.mat)return;
 const pos=[],uv=[],nor=[],idx=[];for(let i=0;i<3;i++){const a=i*Math.PI/3+.2,c=Math.cos(a)*.5,s=Math.sin(a)*.5,e=.10,nx=-Math.sin(a)*e,nz=Math.cos(a)*e,o=i*4;pos.push(-c,0,-s,c,0,s,-c+nx,1,-s+nz,c+nx,1,s+nz);uv.push(0,0,1,0,0,1,1,1);for(let k=0;k<4;k++)nor.push(0,1,0);idx.push(o,o+1,o+2,o+1,o+3,o+2)}
 const g=KD_FL.geo=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeBoundingSphere();
 const far=KD_FL.geoFar=g.clone();far.setIndex(idx.slice(0,12));far.computeBoundingSphere();
 const m=new THREE.MeshStandardMaterial({map:kdFloraAtlas(),roughness:1,metalness:0,side:THREE.DoubleSide,alphaTest:.36,envMapIntensity:.55});
 // instanceColor: r parlaklık, g sıcaklık, b atlas gözü. Düşük ayarda rüzgâr kapalıdır.
 const ruzgar=Q.grass>110?1:0;
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,gUni);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;uniform vec3 uC;uniform float uR;varying vec3 vFl;')
   .replace('#include <uv_vertex>',`#include <uv_vertex>
   {float k=floor(instanceColor.b*16.+.5);vec2 gz=vec2(mod(k,4.),3.-floor(k*.25));vMapUv=(gz+clamp(uv,.012,.988))*.25;}`)
   .replace('#include <color_vertex>','vFl=vec3(instanceColor.rg,uv.y);')
   .replace('#include <begin_vertex>',`#include <begin_vertex>
   {vec3 ip=instanceMatrix[3].xyz;float d=distance(ip.xz,uC.xz);transformed*=1.-smoothstep(uR*.70,uR*1.04,d);
   ${ruzgar?'float w=(sin(uT*1.3+ip.x*.17+ip.z*.13)*.6+sin(uT*2.7+ip.z*.5+ip.x*.3)*.25)*uv.y*uv.y;transformed.x+=w*.11;transformed.z+=w*.07;':''}}`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vFl;').replace('#include <color_fragment>','')
   .replace('#include <map_fragment>',`#include <map_fragment>
   diffuseColor.rgb*=vFl.r*2.15*mix(vec3(.93,1.,.86),vec3(1.24,1.02,.70),vFl.g)*mix(.80,1.08,smoothstep(0.,.75,vFl.z));`)
   // Kartın iki yüzü de yer gibi aydınlanır; dik kart karanlık yüz göstermez.
   .replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
 m.customProgramCacheKey=()=>'kd-flora-1'+ruzgar+(csm?'c':'');KD_FL.mat=reg(m);if(typeof kdLeaf==='function')kdLeaf(m,.35);
 // Taş: gürültüyle bozulmuş küre; alt yarısı toprağa oturur.
 const tas=new THREE.IcosahedronGeometry(1,2),tp=tas.attributes.position;for(let i=0;i<tp.count;i++){const X=tp.getX(i),Y=tp.getY(i),Z=tp.getZ(i),k=.74+.42*vnoise(X*1.7+Y*1.1+20,Z*1.7-Y*1.3+20)+.10*vnoise(X*5+30,Z*5+Y*4+30);tp.setXYZ(i,X*k*1.12,Math.max(-.35,Y*k*.68),Z*k)}tas.computeVertexNormals();KD_FL.tas=tas;KD_FL.tasMat=MAT?.bstone;
 // Düşmüş dal: eğri gövde ve iki yan sürgün
 const dal=[];for(const [bx,bz,a,u,r0] of [[0,0,0,1.5,.045],[.35,.02,.75,.62,.024],[-.2,.0,-.62,.5,.02]]){const P_=[];for(let i=0;i<5;i++){const q=i/4-(u>1?.5:0);P_.push(new THREE.Vector3(bx+Math.cos(a)*q*u,.05+.035*Math.sin(q*5+bx*9),bz+Math.sin(a)*q*u+.06*Math.sin(q*4)))}const cv_=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P_),6,r0,5,false);const pp=cv_.attributes.position,uu=cv_.attributes.uv;for(let i=0;i<pp.count;i++)uu.setXY(i,uu.getX(i)*u*1.6,uu.getY(i)*.4);dal.push(cv_)}KD_FL.dal=mergeGeometries(dal);KD_FL.dalMat=kdFlKabuk();
}
function kdFlKabuk(){const m=pbr('bark_brown_02',1,{mat:{color:0xc8b09a,roughness:.94,metalness:0,normalScale:new THREE.Vector2(.7,.7)}});return reg(m)}
// Ağaç yerleri: kök çevresi ayrı bitki alır.
const KD_FL_AGAC=new Map();function kdFloraAgac(x,z,sc){const k=Math.floor(x/GCELL)+','+Math.floor(z/GCELL);let a=KD_FL_AGAC.get(k);if(!a)KD_FL_AGAC.set(k,a=[]);a.push([x,z,sc])}
/* Bir noktanın bitki türü. Büyük ölçekli bölge gürültüsü çiçek türünü, küçük ölçekli gürültü kümeyi seçer. */
function kdFloraTur(x,z,r,o){
 const kume=vnoise(x*.13+40,z*.13+3),bol=vnoise(x*.011+5,z*.011+61),orman=o.orman,a=r();
 const saf=Math.hypot(x-YELKOR_SAFAK.x,z-YELKOR_SAFAK.z);if(saf<30&&kume>.34&&a<(KD_YN?.24:.52)*(1-saf/36))return 8+Math.floor(r()*4);
 if(o.yol<4.2&&a<.30)return a<.14?4:a<.22?5:a<.26?7:15;
 // Çiçekler zemini boyamaz, seyrek kümelerde kalır; sarı tür yalnız kendi bölgesinde azınlıktır.
 if(kume>.60&&!orman&&a<(kume-.60)*(KD_YN?.75:1.7))return bol<.42?8:bol<.50?9:bol<.60?10:a<.05?11:a<.11?9:a<.2?8:0;
 if(orman)return a<.07?14:a<.12?7:a<.15?15:a<.23?6:a<.55?2:a<.80?0:1;
 const uzun=vnoise(x*.06+90,z*.06+12);
 if(uzun>.58&&a<.40)return a<.2?4:a<.3?5:3;
 return a<.05?6:a<.065?7:a<.36?0:a<.66?1:a<.86?2:3}
//            0-3 çimen                                  uzun ot              yonca      yaprak     çiçekler                                          saz                    eğrelti    çalı
const KD_FL_BOY=[[.92,.36],[.88,.42],[.96,.32],[.84,.46],[.62,.72],[.58,.62],[.62,.24],[.66,.36],[.52,.44],[.50,.36],[.46,.56],[.48,.50],[.78,1.55],[.74,1.25],[1.05,.58],[.92,.66]];
{const _b=buildGrassCell;buildGrassCell=function(c){
 const X0=c.ix*GCELL,Z0=c.iz*GCELL;if(Math.abs(X0+GCELL/2)>HALF||Math.abs(Z0+GCELL/2)>HALF)return _b(c);
 kdFloraHazir();const r=kdFlRast((c.ix*73856093^c.iz*19349663)>>>0),kat=Q.grass<=110?.42:Q.grass<=240?1:1.5,G=2,n=GCELL/G+1,D=new Float32Array(n*n);let top=0;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=X0+i*G,z=Z0+j*G,y=H(x,z),v=kdGrassDensity(x,z,y,Math.hypot(H(x+1,z)-y,H(x,z+1)-y));D[j*n+i]=v;top=Math.max(top,v)}
 const M=[],C=[],q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),s=new THREE.Vector3(),m=new THREE.Matrix4();
 const koy=(x,z,tur,sc=1,boy=1)=>{const [w,h]=KD_FL_BOY[tur],k=sc*(.78+.5*r());e.set((r()-.5)*.14,r()*6.283,(r()-.5)*.14);q.setFromEuler(e);s.set(w*k,h*k*boy*(.82+.36*r()),w*k);M.push(m.compose(v.set(x,H(x,z)-.035,z),q,s).clone());
  const gen=vnoise(x*.021+3,z*.021+8),kuru=THREE.MathUtils.smoothstep(vnoise(x*.034+70,z*.034+22),.50,.82);C.push((.46+.16*gen+.10*r())*(tur===14?1.02:tur===6||tur===7||tur===15?1.12:1),Math.min(1,.06+.46*kuru+.14*r())*(tur>=8&&tur<=11?.35:1),tur/16)};
 if(top>.02)for(let t=0,N=Math.round(GCELL*GCELL*KD_FL_CANDIDATES*kat);t<N;t++){const fx=r()*(n-1),fz=r()*(n-1),i=Math.min(n-2,fx|0),j=Math.min(n-2,fz|0),a=fx-i,b=fz-j,d00=D[j*n+i],d10=D[j*n+i+1],d01=D[(j+1)*n+i],d11=D[(j+1)*n+i+1],x=X0+fx*G,z=Z0+fz*G;
  let d=(d00*(1-a)+d10*a)*(1-b)+(d01*(1-a)+d11*a)*b;if(d<.01)continue;
  // Yol, su ve yapı kenarında kesin ölçüm yapılır.
  if(Math.min(d00,d10,d01,d11)===0){const y=H(x,z);if(!(kdGrassDensity(x,z,y,0)>0))continue}
  const ada=vnoise(x*.21+13,z*.21+77);if(r()>=d*(.42+1.15*THREE.MathUtils.smoothstep(ada,.22,.62)))continue;
  const yol=yelkorRoadAt(x,z,true),orman=fbm(x*.02+30,z*.02-11,3)>.53;koy(x,z,kdFloraTur(x,z,r,{orman,yol:yol?yol.d-yol.w:99}))}
 // Ağaç kökleri: gövdeyi zemine bağlayan sık halka
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const [ax,az,sc] of KD_FL_AGAC.get((c.ix+i)+','+(c.iz+j))||[]){const h=kdFlRast(((ax*97|0)^(az*57|0))>>>0);for(let k=0,N=Math.round(13*Math.min(1.2,kat));k<N;k++){const an=h()*6.283,ra=(.42+1.7*h()*h())*sc,x=ax+Math.cos(an)*ra,z=az+Math.sin(an)*ra,t=h();if(x<X0||x>=X0+GCELL||z<Z0||z>=Z0+GCELL)continue;koy(x,z,t<.32?14:t<.5?7:t<.64?15:t<.8?2:0,t<.32?.8:.9)}}
 // Saz: yalnız durgun kıyı şeridinde, kümeler halinde
 const cx=X0+GCELL/2,cz=Z0+GCELL/2;if(Math.abs(cx-riverX(cz))<46)for(let t=0,N=Math.round(420*kat);t<N;t++){const x=X0+r()*GCELL,z=Z0+r()*GCELL,rd=Math.abs(x-riverX(z))/yelkorChannelScale(z);if(rd<7.5||rd>19)continue;const y=H(x,z),su=y-waterY(z);if(su<-.32||su>.55||vnoise(x*.15+7,z*.15+31)<.55||Math.abs(z-FALL_Z)<26||yelkorReserved(x,z,2)||YELKOR_BRIDGES.some(b=>Math.abs(b.z-z)<b.w+4)||(typeof BLK_YER!=='undefined'&&BLK_YER.some(b=>x>b.x0-9&&x<b.x1+9&&z>b.z0-9&&z<b.z1+9)))continue;koy(x,z,r()<.45?12:13,.9)}
 // Taş kümeleri ve düşmüş dallar
 const T=[],L=[],kt=Math.floor(r()*2.4);for(let k=0;k<kt;k++){const x=X0+r()*GCELL,z=Z0+r()*GCELL,y=H(x,z),gr=Math.hypot(H(x+1,z)-y,H(x,z+1)-y);if(!(kdGrassDensity(x,z,y,Math.min(gr,.3))>0))continue;const u=2+Math.floor(r()*5);
  for(let i=0;i<u;i++){const an=r()*6.283,ra=i?.35+r()*1.5:0,b=i?.07+.15*r()*r():.20+.26*r(),px=x+Math.cos(an)*ra,pz=z+Math.sin(an)*ra;if(!(kdGrassDensity(px,pz,H(px,pz),0)>0))continue;e.set(r()*.4-.2,r()*6.283,r()*.4-.2);T.push(m.compose(v.set(px,H(px,pz)+b*.10,pz),q.setFromEuler(e),s.set(b*(1+.3*r()),b,b)).clone())}}
 for(const [ax,az] of KD_FL_AGAC.get(c.ix+','+c.iz)||[]){if(r()>.42)continue;const an=r()*6.283,ra=1.3+2.4*r(),x=ax+Math.cos(an)*ra,z=az+Math.sin(an)*ra,y=H(x,z);if(!(kdGrassDensity(x,z,y,0)>0))continue;e.set(0,r()*6.283,0);const k=.6+.8*r();e.z=-Math.atan2(H(x+Math.cos(e.y)*.6,z-Math.sin(e.y)*.6)-H(x-Math.cos(e.y)*.6,z+Math.sin(e.y)*.6),1.2)*-1;e.order='YXZ';L.push(m.compose(v.set(x,y-.01,z),q.setFromEuler(e),s.setScalar(k)).clone());e.order='XYZ'}
 if(!M.length&&!T.length&&!L.length){c.mesh=false;return}
 const kur=(g,mt,A,ek)=>{const o=new THREE.InstancedMesh(g,mt,A.length);A.forEach((a,i)=>o.setMatrixAt(i,a));if(ek)o.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(ek),3);o.receiveShadow=true;o.castShadow=false;o.matrixAutoUpdate=false;o.computeBoundingSphere();return o},P_=[];
 if(M.length){const plants=kur(KD_FL.geo,KD_FL.mat,M,C);plants.userData.kdFloraPlants=true;P_.push(plants)}if(T.length&&KD_FL.tasMat)P_.push(kur(KD_FL.tas,KD_FL.tasMat,T));if(L.length)P_.push(kur(KD_FL.dal,KD_FL.dalMat,L));
 const o=P_[0];if(!o){c.mesh=false;return}for(const p of P_.slice(1))o.add(p);const at=o.dispose.bind(o);o.dispose=()=>{for(const p of P_.slice(1))p.dispose();at()};o.name='kdFlora';scene.add(o);c.mesh=o;kdFloraLod(c,P.x,P.z);
}}
