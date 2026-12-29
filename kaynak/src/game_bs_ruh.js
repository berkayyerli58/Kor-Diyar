/* =================== BÜYÜLÜ SİLAH USTASI · RUH (258) ===================
   Büyülü Keskinlik, Dehşet ve Büyülü Zırh'ın yüzeyleri. Hepsi tek bir küçük 3B gürültü dokusunu (32³, dört ayrı alan) okur:
   duman, damar, çözülme ve kalkan akışı aynı ucuz örneklemeden doğar. Geometri ve doku bütün oyuncularda ortaktır.
   Kafatası özgün bir modeldir (tools/ruh/kafa.py). Renk ortak beceri kademesinden gelir; buradaki tablolar yalnız gölge ve ara tondur. */
const KD_RUH_KOYU=[0x17181d,0x0b0f2c,0x1c1107,0x17050f],KD_RUH_ORTA=[0x8f95a6,0x3a55e0,0xb8690f,0xb5101f],KD_RUH_MOR=[0x3a3b46,0x4b3f86,0x5a3210,0x4a0f4a];
let KD_RUH_N=null;
function kdRuhGurultu(){
 if(KD_RUH_N)return KD_RUH_N;const S=32,A=new Uint8Array(S*S*S*4);let r=58391;const rnd=()=>((r=Math.imul(r^r>>>15,2246822519)+0x6d2b79f5|0)>>>0)/4294967296;
 for(let c=0;c<4;c++){const V=new Float32Array(S*S*S);let o=0;
  for(const [L,w] of [[4,.56],[8,.29],[16,.15]]){const G=Float32Array.from({length:L*L*L},rnd),h=S/L,m=L-1;let i=0;
   for(let z=0;z<S;z++){const Z=z/h|0,w_=z/h-Z,w2=w_*w_*(3-2*w_),z0=Z*L*L,z1=(Z+1&m)*L*L;for(let y=0;y<S;y++){const Y=y/h|0,v_=y/h-Y,v2=v_*v_*(3-2*v_),y0=Y*L,y1=(Y+1&m)*L;for(let x=0;x<S;x++,i++){const X=x/h|0,u_=x/h-X,u=u_*u_*(3-2*u_),X1=X+1&m,q=(a,b)=>G[a+b+X]+(G[a+b+X1]-G[a+b+X])*u,a=q(z0,y0)+(q(z0,y1)-q(z0,y0))*v2,b=q(z1,y0)+(q(z1,y1)-q(z1,y0))*v2;V[i]+=w*(a+(b-a)*w2)}}}}
  let s=0;for(const v of V)o+=v;o/=V.length;for(const v of V)s+=(v-o)**2;s=Math.sqrt(s/V.length);for(let i=0;i<V.length;i++)A[i*4+c]=Math.max(0,Math.min(255,127.5+(V[i]-o)/s*50))}
 const t=KD_RUH_N=new THREE.Data3DTexture(A,S,S,S);t.format=THREE.RGBAFormat;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t}

const KD_RUH_U=`uniform highp sampler3D uN;uniform float uT,uG,uKat;uniform vec3 uKoyu,uOrta,uMor,uBase,uHi,uCore;
vec4 N(vec3 p){return texture(uN,p);}float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float sirt(float n){return 1.-abs(2.*n-1.);}
float kir(float x){float i=floor(x);return mix(h1(i),h1(i+1.),fract(x))-.5;}
float zig(float x,float s){return kir(x+s*17.)*.62+kir(x*2.7+s*31.)*.27+kir(x*6.3+s*53.)*.13;}
`;
const kdRuhU=(uT,o={})=>({uN:{value:kdRuhGurultu()},uT,uG:{value:0},uKat:{value:0},uKoyu:{value:new THREE.Color()},uOrta:{value:new THREE.Color()},uMor:{value:new THREE.Color()},uBase:{value:new THREE.Color()},uHi:{value:new THREE.Color()},uCore:{value:new THREE.Color()},...o});
function kdRuhRenk(u,q){if(u.uKat.value===q.index&&u.uKoyu.kd)return;u.uKoyu.kd=1;u.uKat.value=q.index;u.uKoyu.value.setHex(KD_RUH_KOYU[q.index]);u.uOrta.value.setHex(KD_RUH_ORTA[q.index]);u.uMor.value.setHex(KD_RUH_MOR[q.index]);u.uBase.value.setHex(q.base);u.uHi.value.setHex(q.hi);u.uCore.value.setHex(q.core)}
const kdRuhMalz=(vs,fs,u,o={})=>{const m=new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:KD_RUH_U+fs,transparent:true,depthWrite:false,toneMapped:false,...o});m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;return m};

/* ---- kafatası ---- */
let KD_RUH_KAFA=null,KD_RUH_KAFA_IS=null;const KD_RUH_KAFA_U={uKn:{value:null},uKm:{value:null}};
const KD_RUH_KAFA_GEO=new THREE.BufferGeometry();KD_RUH_KAFA_GEO.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,0,0,0,0,0],3));KD_RUH_KAFA_GEO.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,0,0,0,0],2));KD_RUH_KAFA_GEO.setAttribute('aC',new THREE.Float32BufferAttribute([0,0,0],1));
function kdRuhKafaOku(d,g=KD_RUH_KAFA_GEO){
 const b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,p=new Int16Array(b(d.p)),P3=new Float32Array(p.length);for(let i=0;i<p.length;i++)P3[i]=p[i]/32767*d.o;
 g.setAttribute('position',new THREE.BufferAttribute(P3,3));g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(b(d.u)),2,true));g.setAttribute('aC',new THREE.BufferAttribute(Float32Array.from(new Uint8Array(b(d.c))),1));g.setIndex(new THREE.BufferAttribute(new Uint16Array(b(d.i)),1));return g}
function kdRuhYukle(){return KD_RUH_KAFA_IS??=Promise.all([fetch('assets/fx/ruh_kafa.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}),...['n','m'].map(k=>texL.loadAsync('assets/fx/ruh_kafa_'+k+'.webp'))]).then(([d,n,m])=>{
  for(const t of [n,m]){t.colorSpace=THREE.NoColorSpace;t.anisotropy=4}kdRuhKafaOku(d);KD_RUH_KAFA_U.uKn.value=n;KD_RUH_KAFA_U.uKm.value=m;KD_RUH_KAFA=true;try{renderer.initTexture(n);renderer.initTexture(m)}catch(e){}}).catch(e=>{console.warn('Ruh kafatası',e.message);KD_RUH_KAFA_IS=null})}
const KD_RUH_KAFA_VS=`attribute float aC;uniform float uCene;uniform vec3 uGeri;varying vec3 vP,vE;varying vec2 vUv;
void main(){vUv=uv;vP=position;vec3 p=position;if(aC>.5){float c=cos(uCene),s=sin(uCene);vec2 q=p.yz-vec2(-.09,-.045);p.yz=vec2(-.09,-.045)+mat2(c,s,-s,c)*q;}
float w=smoothstep(.22,-.50,p.z)+.30*smoothstep(-.05,.45,p.y);p+=uGeri*w*w;vec4 m=modelViewMatrix*vec4(p,1.);vE=-m.xyz;gl_Position=projectionMatrix*m;}`;
/* uDog: 0-1 doğuş (önce gözler, sonra kaş, burun, dişler). uDag: dağılma. uRuh: koruyucu ruhta daha saydam. */
const KD_RUH_KAFA_FS=`uniform sampler2D uKn,uKm;uniform float uDog,uDag,uGoz,uRuh;uniform mat3 normalMatrix;varying vec3 vP,vE;varying vec2 vUv;
void main(){vec3 m=texture2D(uKm,vUv).xyz,n=normalize(normalMatrix*(texture2D(uKn,vUv).xyz*2.-1.)),V=normalize(vE);float ao=m.r*m.r,ndv=clamp(dot(n,V),0.,1.),t=uT;
 vec4 a=N(vP*.85+vec3(0.,-t*.050,t*.026)),b=N(vP*2.1+vec3(t*.04,-t*.07,0.));float nz=a.x*.62+b.y*.38;
 vec3 g=vec3(abs(vP.x)-.142,vP.y+.022,vP.z-.170);float eg=g.y-g.x*.35,e=length(vec3(g.x*.78,eg*1.35,g.z*.55)),goz=exp(-e*e*mix(620.,360.,uRuh)),hale=exp(-e*e*95.);
 float on=smoothstep(-.20,.24,vP.z),alt=smoothstep(.47,.12,vP.y),dis=smoothstep(.55,.72,m.b)*smoothstep(-.20,-.25,vP.y)*smoothstep(.12,.2,vP.z);
 float nef=smoothstep(1.5,2.6,uKat)*smoothstep(.56,.80,N(vec3(t*.021,.3,t*.013)).w)*.30;
 float yer=mix(.80,mix(.42,.62,smoothstep(-.10,-.22,vP.y)),smoothstep(.42,.36,abs(vP.y+.02)))*(1.-dis*.05);float dog=smoothstep(yer-.22,yer+.10,uDog*1.12+(nz-.5)*.30);
 float kal=.12+.86*on*alt+.08*ao-nef*(1.-dis)-uDag*1.35,al=smoothstep(0.,.34,kal-nz+.24)*dog;al=max(al,dis*dog*smoothstep(1.,.35,uDag+nz*.3));
 float key=pow(max(0.,dot(n,normalize(vec3(-.42,.80,.42)))),1.35),fil=max(0.,dot(n,normalize(vec3(.45,-.78,.35)))),kenar=pow(1.-ndv,2.6);
 vec3 kem=mix(vec3(.035,.032,.038),vec3(.66,.61,.57),m.b*m.b*1.1);kem=mix(kem,kem*(uOrta*1.7+.12),.52);
 vec3 c=kem*(key*1.55*ao+.03+.09*ao)+uOrta*fil*ao*.20+uMor*kenar*.34+uKoyu*.30;
 float nab=smoothstep(.42,.72,N(vP*.7+vec3(0.,t*.09,0.)).z),cat=m.g*(.22+1.25*nab)*(.45+.22*uKat);
 float ag=smoothstep(.62,.10,m.r)*smoothstep(-.13,-.20,vP.y)*smoothstep(-.06,.10,vP.z)*smoothstep(.40,.66,N(vP*vec3(1.9,1.1,1.9)+vec3(0.,-t*.24,t*.05)).y);
 float gzl=uGoz*smoothstep(.0,.16,uDog)*(.82+.36*(N(vec3(t*.19,.7,vP.x>0.?.1:.6)).x-.5)*2.);
 vec3 is=mix(uBase,uHi,.55)*cat+mix(uOrta,uHi,.35)*ag*(.25+.42*uKat)*uGoz+mix(uOrta,uHi,.5)*hale*gzl*(.55+.14*uKat)+(uHi*.95+uCore*.9)*goz*gzl*(1.25+.18*uKat);
 float gm=clamp(goz*1.4+hale*.5,0.,1.)*gzl;al*=mix(1.,.80,uRuh);is*=1.+.35*uRuh;c*=mix(1.,.72,uRuh);
 float A=clamp(max(al*.95,gm*.85)*uG,0.,1.);if(A<.035)discard;gl_FragColor=vec4((c*al+is*max(al,gm))*uG,A);}`;

/* ---- duman kartları: tek çizim, konum ve ömür ekran kartında ----
   uMod 0 Dehşet'in dumanı · 1 kalkandan kopan teller · 2 hazırlıkta yerden yükselen karanlık */
const kdRuhKart=n=>{const g=new THREE.InstancedBufferGeometry(),A=new Float32Array(n*4);let r=77;const q=()=>(r=r*16807%2147483647)/2147483647;for(let i=0;i<n;i++){A[i*4]=(i+.5*q())/n;A[i*4+1]=q();A[i*4+2]=(i*.618)%1;A[i*4+3]=q()}g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('aS',new THREE.InstancedBufferAttribute(A,4));g.instanceCount=n;return g};
const KD_RUH_DUMAN_GEO=[kdRuhKart(15),kdRuhKart(7)];
const KD_RUH_DUMAN_VS=`attribute vec4 aS;uniform float uT,uG,uMod,uBoy,uYuk;uniform vec3 uMer,uHiz,uSag,uUst,uKam;varying vec2 vUv;varying vec3 vS;
void main(){vUv=position.xy+.5;vS=vec3(aS.x*5.+aS.w,aS.y,0.);float a=aS.y*6.28318,en=1.,boy=1.,al;vec3 c=uMer,X=uSag,Y=uUst;
 if(uMod<.5){float t=fract(uT*(.13+.10*aS.w)+aS.x),on=step(.80,aS.z);c+=uBoy*(uSag*cos(a)*(.30-.10*t)+vec3(0.,1.,0.)*(sin(a)*.24-.10-.52*on+.62*t*(1.-.75*on)))-uKam*uBoy*mix(.30,-.46,on)-uHiz*(.02+.085*t);float d=(aS.w-.5)*1.6*t+a,s=sin(d),k=cos(d);X=uSag*k+uUst*s;Y=uUst*k-uSag*s;en=boy=uBoy*(.52+.72*t)*mix(1.,.72,on);al=smoothstep(0.,.22,t)*(1.-smoothstep(.42,1.,t))*mix(1.,.30,on);}
 else if(uMod<1.5){float t=fract(uT*(.20+.13*aS.w)+aS.z),f=aS.x*6.28318+uT*(.30+.22*aS.w),y=(aS.y-.52)*1.55,r=sqrt(max(.05,1.-y*y*.92));vec3 n=vec3(sin(f)*r,y,cos(f)*r),T=vec3(cos(f),.18*(aS.w-.5),-sin(f));c+=uBoy*n*(1.0+.13*t)*vec3(1.,1.06,1.)-uHiz*.045*t;vec3 q=T-uKam*dot(T,uKam);float L=length(q);X=L>.05?q/L:uSag;Y=normalize(cross(uKam,X));en=uBoy*(.80+.50*t)*(.45+.60*L);boy=uBoy*(.17+.20*t);float ark=dot(n,uKam);al=smoothstep(0.,.25,t)*(1.-smoothstep(.5,1.,t))*(.16+.70*smoothstep(.25,-.55,ark));}
 else{float t=fract(uT*(.55+.35*aS.w)+aS.x),r=uBoy*(1.-.62*t);c+=vec3(sin(a+t*2.2)*r,.06+uYuk*t,cos(a+t*2.2)*r);en=boy=.34+.42*t;al=smoothstep(0.,.22,t)*(1.-smoothstep(.55,1.,t))*(.45+.55*smoothstep(.2,-.4,dot(vec3(sin(a),0.,cos(a)),uKam)));}
 vS.z=al;vec4 m=viewMatrix*vec4(c+X*position.x*en+Y*position.y*boy,1.);gl_Position=al*uG<.004?vec4(2.,2.,2.,1.):projectionMatrix*m;}`;
const KD_RUH_DUMAN_FS=`varying vec2 vUv;varying vec3 vS;void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;vec3 q=vec3(p*.30,vS.x)+vec3(0.,-uT*.045,uT*.030),w=N(q*.8).xyz-.5;float n=N(q+w*.42).x*.60+N(q*2.4-w*.7).y*.40,al=smoothstep(0.,.46,(1.-r)*1.22-(1.-n)*1.02+.16),ken=al*(1.-al)*4.*smoothstep(.45,.75,n),d=pow(sirt(N(q*1.5+w*.6).z),16.)*al*smoothstep(.45,.65,n)*uKat*.16,A=al*vS.z*uG;
 vec3 c=mix(uKoyu,uMor,.18+.30*ken)*(.55+.75*n);gl_FragColor=vec4(c*A*.86+(uOrta*ken*(.10+.045*uKat)+uHi*d)*vS.z*uG,min(.86,A*.80));}`;

/* ---- Büyülü Zırh: karanlık hacim, iki ayrı hızda akan enerji, kırık kenar ---- */
const KD_BS_WARD_GEO=new THREE.SphereGeometry(1,44,30);
const KD_BS_WARD_VS=`uniform highp sampler3D uN;uniform float uT,uYer;varying vec3 vD,vN,vE;varying float vH;void main(){vD=position;vec3 q=position*.40+vec3(0.,-uT*.035,uT*.02);float d=texture(uN,q).x-.5+(texture(uN,q*2.1).y-.5)*.35;vec3 p=position*(1.+d*.25);vec4 w=modelMatrix*vec4(p,1.);vH=w.y-uYer;vN=normalMatrix*normal;vec4 m=viewMatrix*w;vE=-m.xyz;gl_Position=projectionMatrix*m;}`;
/* uKur: aşağıdan yukarı kuruluş. uCoz: yüzey kopa kopa dağılır. Darbe: uHitDirection yönünden yayılan tek dalga. */
const KD_BS_WARD_FS=`varying vec3 vD,vN,vE;varying float vH;uniform float uKur,uCoz,uHitTime,uHitStrength,uShieldRadius,uLod;uniform vec3 uHitDirection;
void main(){vec3 n=normalize(vD);float ndv=abs(dot(normalize(vN),normalize(vE))),t=uT,arka=gl_FrontFacing?0.:1.;
 float ang=acos(clamp(dot(n,uHitDirection),-1.,1.)),ht=uHitTime,dal=0.,vur=0.;if(ht<.45){float R=2.5*(1.-pow(1.-clamp((ht-.03)/.24,0.,1.),1.7));dal=exp(-pow((ang-R)/(.13+.22*ht),2.))*(1.-smoothstep(.20,.45,ht))*step(.03,ht)*uHitStrength;vur=exp(-ang*ang*9.)*(1.-smoothstep(.02,.13,ht))*uHitStrength;}
 vec3 q=n*.46,w=N(q*.75+vec3(t*.012,-t*.028,-t*.017)).xyz-.5;w+=dal*.22;
 vec4 a=N(q*1.05+w*.46+vec3(t*.050,-t*.042,0.)),b=N(q*vec3(2.0,2.5,2.0)-w*.72+vec3(-t*.064,t*.038,t*.050));
 float dum=smoothstep(.34,.82,a.x*.64+b.y*.36),kap=smoothstep(.40,.66,b.x*.55+a.w*.45);
 float s1=sirt(mix(a.z,b.z,.20)),s2=sirt(mix(b.w,a.y,.42)),akim=.45+.55*smoothstep(.35,.75,N(q*.9+vec3(-t*.11,t*.05,t*.08)).y);
 float tel=smoothstep(.950,.996,s1)*kap,hale=pow(max(0.,s1),13.)*(.12+.88*kap)*(1.-.45*smoothstep(1.5,3.,uKat)),ince=uKat>.5&&uLod<1.5?smoothstep(.945,.995,s2)*smoothstep(.44,.66,a.w)*(.35+.17*uKat):0.;
 float sil=smoothstep(.0,.34,ndv),fr=pow(1.-ndv,2.3)*sil*(.03+1.05*smoothstep(.50,.80,a.x*.55+b.x*.45));
 float yuk=n.y*.5+.5,kes=uKur*1.36-yuk-(a.x-.5)*.42,kur=smoothstep(0.,.10,kes),cep=exp(-pow((kes-.05)/.055,2.))*step(uKur,.985);
 float coz=smoothstep(-.02,.16,b.x*.55+a.x*.45-uCoz*1.05+.12),cozk=exp(-pow((b.x*.55+a.x*.45-uCoz*1.05+.14)/.05,2.))*step(.02,uCoz);
 float yer=smoothstep(-.03,.34,vH),K=kur*coz*yer*sil;
 float gucl=(.66+.12*uKat)*uG,on=mix(.24+.62*pow(1.-ndv,1.3),1.,arka);
 vec3 is=uOrta*(hale*(.30+.07*uKat)*akim+fr*(.62+.12*uKat))+uMor*dum*.10+mix(uOrta,uHi,.62)*(tel*(.52+.10*uKat)*akim+ince*.36+fr*fr*.38)+uCore*pow(tel,3.)*kap*akim*.07*uKat;
 is+=(uHi*.75+uCore*.18)*cep*.62*smoothstep(.3,.7,b.x)+uOrta*cozk*.55+(uHi*dal*(.35+.9*smoothstep(.35,.75,b.x))+uOrta*dal*.35)*.95+(uHi*.75+uCore*.35)*vur*.8*smoothstep(.2,.6,b.x);
 float kar=(dum*(.30+.060*uKat)+.05+hale*.12+tel*.2+fr*.30+dal*.18)*mix(.20+.62*(1.-ndv),1.30,arka);
 vec3 c=uKoyu*kar*.9+is*gucl*on;float tav=max(c.r,max(c.g,c.b));c*=1./max(1.,tav/.92);gl_FragColor=vec4(c*K,min(.60,kar*uG)*K);}`;
/* Koruyucu ruhun arkasında yörüngeyi izleyen, yarım saniyeden kısa duman. */
const KD_RUH_IZ_VS=`uniform float uAci,uBoy,uR,uT;uniform vec3 uMer,uHiz;varying vec2 vUv;void main(){vUv=uv;float u=position.x,f=uAci-u*uBoy;vec3 p=uMer+vec3(sin(f),0.,cos(f))*uR*(1.+.05*u)+vec3(0.,position.y*(.40-.12*u)+.05*u*sin(u*9.-uT*3.),0.)-uHiz*u*.06;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const KD_RUH_IZ_FS=`varying vec2 vUv;void main(){float u=vUv.x,v=(vUv.y-.5)*2.;vec3 q=vec3(u*.62+uT*.30,v*.20,uT*.05);float n=N(q).x*.6+N(q*2.3).y*.4,e=smoothstep(0.,.45,(1.-abs(v))*1.15-(1.-n)*.95+.10)*pow(1.-u,1.3)*smoothstep(0.,.10,u),d=pow(sirt(N(q*1.4+3.).z),14.)*e;vec3 c=mix(uKoyu,uMor,.25)*e*.9+(uOrta*e*(1.-e)*.9+uHi*d*.45)*(.35+.18*uKat);gl_FragColor=vec4(c*uG,min(.8,e*.82)*uG);}`;

/* ---- Büyülü Keskinlik ----
   Şerit: kabzadan başa yürüyen, çatallanan, her an başka yerde doğan arklar. uOn: hazırlıkta enerjinin vardığı yer. */
const KD_BS_ARC_FS=`varying vec2 vUv;uniform float uW,uL,uOn,uVur,uDuman;
float ark(float u,float x,float s,float A){return abs(x-zig(u*9.,s)*A*smoothstep(0.,.10,u)*(1.-.35*u));}
void main(){float u=vUv.x,x=(vUv.y-.5)*uW,px=fwidth(x)*.75+.0009,g=0.,cek=0.,tk=.0021+.0004*uKat;
 for(int i=0;i<5;i++){float f=float(i);if(f>1.5+uKat+uVur)break;float hz=1.9+f*.63,T=uT*hz+f*3.71,id=floor(T),k=fract(T),s=id*1.7+f*13.3,p=h1(s);if(p<.14-.05*uKat)continue;
  float u0=h1(s+.31)*.62,L=.22+.55*h1(s+.77),a=clamp((u-u0)/L,0.,1.),ic=step(u0,u)*step(u,u0+L),env=smoothstep(0.,.10,k)*(1.-smoothstep(.38,.92,k)),yur=smoothstep(a-.12,a,k*3.6),s2=s+floor(T*7.)*.37;
  float d=ark(u,x,s2,.20+.05*f),w=tk*(1.25-.75*a)+px,q=w*w/(d*d+w*w),don=.45+.55*smoothstep(-.6,.5,sin(u*13.+s*5.+uT*2.));
  g+=q*ic*env*yur*don;cek+=exp(-d*44.)*ic*env*yur*.42;
  float ub=u0+L*(.25+.45*h1(s+1.9)),lb=L*.34,y=u-ub;if(y>0.&&y<lb){float yo=h1(s+2.3)>.5?1.:-1.,kok=zig(ub*9.,s2)*(.20+.05*f)*(1.-.35*ub),db=abs(x-kok-yo*y*uL*.42-zig(u*19.,s2+4.)*.05*smoothstep(0.,.05,y)),wb=w*.62;g+=wb*wb/(db*db+wb*wb)*env*yur*.75*(1.-y/lb);}}
 vec3 q=vec3(x*1.6,u*uL*.55-uT*.16,uT*.07);float n=N(q).x*.6+N(q*2.6+1.).y*.4,den=.050+.040*n+.018*uKat*n,kab=smoothstep(den,den*.25,abs(x+(n-.5)*.05)),ak=smoothstep(.50,.80,N(vec3(x*1.1,u*uL*.42-uT*.42,.4)).z);
 float uc=smoothstep(0.,.07,u)*smoothstep(1.,.93,u),kes=smoothstep(uOn+.015,uOn-.05,u),cp=exp(-pow((u-uOn)/.045,2.))*step(uOn,.995)*exp(-abs(x)*20.);
 float P=(1.+.75*uVur)*(.80+.10*uKat);vec3 c=uKoyu*kab*.55*uDuman+(uOrta*(kab*ak*.55*uDuman+cek*.75)+uHi*g*1.05+uCore*g*g*(.30+.12*uKat))*P;c*=uc*kes;c+=(uHi+uCore*.5)*cp*.9;
 gl_FragColor=vec4(c*uG,min(.80,(kab*(.42+.30*n)*uDuman+g*.45)*uc*kes+cp*.4)*uG);}`;
/* Asanın kendi yüzeyi: çatlaktan sızar gibi akan enerji. Uç ve model olduğu gibi görünür. */
const KD_RUH_DERI_VS=`uniform float uOlc;varying vec3 vP,vN,vE;varying float vU;uniform vec3 uEks;uniform vec2 uAra;void main(){vP=position*uOlc;vU=(dot(position,uEks)-uAra.x)/max(.01,uAra.y-uAra.x);vN=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);m.xyz+=vN*.0045;vE=-m.xyz;gl_Position=projectionMatrix*m;}`;
const KD_RUH_DERI_FS=`varying vec3 vP,vN,vE;varying float vU;uniform float uOn,uVur;void main(){float kes=smoothstep(uOn+.02,uOn-.06,vU);if(kes<.01)discard;float f=1.-abs(dot(normalize(vN),normalize(vE)));vec3 q=vP*1.5,w=N(q+vec3(0.,-uT*.10,0.)).xyz-.5;float n=N(q*2.0+w*.6+vec3(0.,-uT*.22,uT*.04)).x,s=pow(sirt(N(q*1.6+w*.8+vec3(uT*.03,-uT*.15,0.)).z),11.),k=smoothstep(.42,.70,n);
 float P=(.55+.16*uKat)*(1.+.6*uVur);vec3 c=uKoyu*.40*k+(uOrta*(s*.75*k+pow(f,2.4)*.42*k)+uHi*pow(s,3.)*k*.65)*P;gl_FragColor=vec4(c*kes*uG,min(.55,k*.34+s*.25)*kes*uG);}`;
/* Tek kart, üç yüz: 0 kabza çekirdeği, 1 asanın başı, 2 avuçta sıkışan karanlık. */
const KD_BS_GRIP_FS=`varying vec2 vUv;uniform float uTur,uVur;void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x),t=uT,g=0.;vec3 q=vec3(p*.26,t*.06+uTur*.3),w=N(q-vec3(0.,t*.03,0.)).xyz-.5;float n=N(q*1.3+w*.5).x*.6+N(q*2.9-w*.4).y*.4,sn=1.-smoothstep(.62,1.,r);
 for(int i=0;i<4;i++){float f=float(i);if(f>.6+uKat*.8+uTur)break;float T=t*(2.3+f*.7)+f*5.1,id=floor(T),k=fract(T),s=id*1.3+f*7.7,al=h1(s)*6.28318,L=(.30+.55*h1(s+.4))*(uTur>.5?1.:.62);vec2 d=vec2(cos(al),sin(al));float y=dot(p,d),x=dot(p,vec2(-d.y,d.x))-(zig(y*6.,s+floor(T*6.))*.62*smoothstep(0.,.3,y)+(h1(s+.9)-.5)*y*y*1.3),wd=.013+fwidth(x)*.6;g+=step(.04,y)*step(y,L)*wd*wd/(x*x+wd*wd)*smoothstep(0.,.12,k)*(1.-smoothstep(.35,.85,k))*(1.-y/L*.7);}
 vec3 c;float A;
 if(uTur<.5){float cek=exp(-r*r*150.),hl=exp(-r*5.2)*(.35+.9*n);c=(uOrta*hl*.55+uHi*(cek*.75+g*.7)+uCore*cek*.55)*(.70+.15*uKat+.5*uVur);A=min(.6,exp(-r*4.)*.42*n+cek*.5+g*.3);}
 else if(uTur<1.5){float R=.52-.22*uVur,dm=smoothstep(0.,.42,(1.-r)*1.05-(1.-n)*1.0+.10),kr=pow(sirt(N(q*1.4+w*.7+vec3(0.,0.,t*.05)).z),9.)*dm,is=exp(-r*r*(30.-20.*uVur))*uVur;c=uKoyu*dm*.75+(uOrta*(kr*.8+dm*(1.-dm)*.6)+uHi*(g*.85+is*.55)+uCore*(g*g*.25+is*is*.5))*(.62+.15*uKat+.5*uVur);A=min(.72,dm*(.34+.12*uVur)+g*.35+is*.4);}
 else{float yam=N(vec3(cos(a)*.21,sin(a)*.21,t*.31)).x-.5,R=.36+.42*yam+.18*(n-.5),ic=smoothstep(R+.03,R-.20,r),kn=exp(-pow((r-R)/.06,2.))*smoothstep(.40,.66,N(vec3(cos(a)*.3,sin(a)*.3,-t*.4+.5)).y),em=smoothstep(.35,.75,N(vec3(a*.32+r*.9-t*.25,r*.5+t*.45,.2)).x)*smoothstep(.98,.42,r)*(1.-ic);c=uKoyu*(ic*.8+em*.3)+(uOrta*(kn*.7*n+em*.30)+uHi*(kn*kn*smoothstep(.45,.75,n)*.8+g*.75))*(.7+.15*uKat);A=min(.9,ic*.86+kn*.4+em*.34);}
 gl_FragColor=vec4(c*sn*uG,A*sn*uG);}`;

/* Dehşet'in salınışı: yerde dağılan karanlık duman; önünde kopuk kor, düzgün halka yok. */
const KD_RUH_BASINC_FS=`uniform highp sampler3D uN;uniform vec3 uKoyu,uOrta;void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float k=uAge;vec2 d=p/max(r,.001);vec4 a=texture(uN,vec3(p*.62-d*k*.16,k*.13+uSeed*.1)),b=texture(uN,vec3(p*1.5-d*k*.34,k*.2+.4));float n=a.x*.6+b.y*.4,R=.94*(1.-pow(1.-k,2.6)),y=r+(n-.5)*.62,duman=smoothstep(R+.06,R-.30,y)*smoothstep(R-1.0,R-.20,y)*smoothstep(.36,.66,n),tel=pow(1.-abs(2.*a.z-1.),18.)*smoothstep(R-.40,R-.05,y)*smoothstep(R+.10,R-.02,y)*smoothstep(.45,.65,b.w),son=(1.-smoothstep(.30,1.,k))*smoothstep(1.,.78,r);vec3 c=uKoyu*duman*.8+(uOrta*tel*.9+uHi*tel*tel*.5)*uGuc*.8;gl_FragColor=vec4(c*son,min(.80,duman*.85+tel*.2)*son);}`;
