/* =================== DEHŞET (260) ===================
   Tek akış: zeminde kaynayan havuz → bedenin çevresinden yükselen karanlık → başın üstündeki yanan ruh.
   Havuz araziye serilir. Hale gerçek hacim taramasıdır: silindirin içinden geçen bakış ışını örneklenir; kart bedenin arkasında
   durduğundan zırh, yüz ve asa boyanmaz. Gürültü dokusu ve kafatası örgüsü game_bs_ruh.js ile ortaktır.
   Ömür P.fx.bsDehset'ten gelir (kdBsIsik). Büyülü Zırh'ın koruyucu ruhu bu dosyadan etkilenmez.
   Tablolar kademe sırasıyla: Normal, M, G, P. */
const KD_DH_RENK=[
 // sıcak merkez, ana enerji, ruhsal küme, dış kenar, koyu taban
 {mer:0xe9e6f2,ana:0x8d92a6,ruh:0x75639c,ken:0x3b4270,koyu:0x0d0c12,kemik:0xd9cdb8,yanik:0x37313a,cukur:0x241d38,goz:0xffffff,alev:0x74649e,alev2:0x26284a},
 {mer:0x9ed0ff,ana:0x1f52ee,ruh:0x6a46dc,ken:0x1d2ea0,koyu:0x05071a,kemik:0x8dbbff,yanik:0x101f58,cukur:0x130c4a,goz:0xd4ecff,alev:0x3f58ee,alev2:0x1a1a78},
 {mer:0xffdc86,ana:0xd9820c,ruh:0xb8461c,ken:0x64389a,koyu:0x120a05,kemik:0xffb23e,yanik:0x522207,cukur:0x261040,goz:0xffe47e,alev:0x7a42ae,alev2:0x2a154c},
 {mer:0xffa06a,ana:0xf4141f,ruh:0xdc34d0,ken:0x4038e0,koyu:0x120309,kemik:0xff8a20,yanik:0x861206,cukur:0x3b10a8,goz:0xf2d2ff,alev:0x9430f0,alev2:0x2b1ca8}];
const KD_DH_AD=['mer','ana','ruh','ken','kemik','yanik','cukur','goz','alev','alev2'];
const KD_DH_GLSL='uniform vec3 uMerR,uAnaR,uRuhR,uKenR,uKemikR,uYanikR,uCukurR,uGozR,uAlevR,uAlev2R;';
const kdDhU=(uT,o={})=>{const u=kdRuhU(uT,o);for(const k of KD_DH_AD)u['u'+k[0].toUpperCase()+k.slice(1)+'R']={value:new THREE.Color()};return u};
function kdDhRenk(m,q){const u=m.material.uniforms;if(u.uKoyu.kd&&u.uKat.value===q.index)return;kdRuhRenk(u,q);const r=KD_DH_RENK[q.index];u.uKoyu.value.setHex(r.koyu);for(const k of KD_DH_AD)u['u'+k[0].toUpperCase()+k.slice(1)+'R'].value.setHex(r[k])}

/* ---- zemin havuzu: dolu, akışkan; kenarı dumana karışır ---- */
const KD_DH_HAVUZ_FS=KD_DH_GLSL+`varying vec2 vUv;uniform float uYay,uPat;mat2 don(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
void main(){vec2 p=(vUv-.5)*2.;float r=length(p)*1.04,t=uT;vec2 d=p/max(r,.18);
 vec2 q1=don(t*.17+r*.55)*p,q2=don(-t*.115-r*.35)*p;vec2 w=N(vec3(q1*.34,t*.045)).xw-.5;
 vec4 a=N(vec3(q1*.40+w*.42,t*.060+r*.10)),b=N(vec3(q2*.62-w*.62,.35-t*.052)),c=N(vec3(q1*1.25+w*.5,t*.09+.7));
 // dışa ve içe akış: iki evre birbirine karışır, böylece desen zamanla ışına uzamaz
 float e1=fract(t*.21),e2=fract(t*.21+.5),k1=abs(e1*2.-1.),y1=floor(t*.21)*.37,y2=floor(t*.21+.5)*.37+.19;vec2 dd=d*min(1.,r*2.2);
 float dis=mix(N(vec3(p*.66-dd*(e1-.5)*.30+w*.25,y1)).y,N(vec3(p*.66-dd*(e2-.5)*.30+w*.25,y2)).y,k1),ic=mix(N(vec3(p*.90+dd*(e1-.5)*.26-w*.3,y1+.6)).x,N(vec3(p*.90+dd*(e2-.5)*.26-w*.3,y2+.6)).x,k1);
 float y=(r+(a.x-.5)*.40+(b.w-.5)*.24+(c.y-.5)*.10)/max(.05,uYay),maske=smoothstep(1.02,.42,y),kay=smoothstep(1.10,.75,y);
 float kiz=smoothstep(.26,.70,a.x*.58+dis*.42)*maske,ruh=smoothstep(.47,.70,b.y*.62+ic*.38)*smoothstep(1.04,.40,y),yog=smoothstep(.62,.84,b.y*.5+c.x*.5)*smoothstep(.95,.35,y);
 float ken=smoothstep(.46,.72,b.x*.6+c.w*.4)*smoothstep(.50,.80,y)*kay,mer=exp(-r*r*5.2)*(.35+1.05*smoothstep(.30,.72,ic*.6+c.x*.4));
 float od=0.;for(int i=0;i<3;i++){float f=float(i),h=t*(.23+.07*f)+f*2.2;vec2 o=vec2(cos(h),sin(h*1.13))*(.20+.09*f);od+=exp(-dot(p-o,p-o)*38.)*(.35+.85*N(vec3(t*.12+f*.31,f*.2,.4)).z);}
 float tel=pow(sirt(c.z*.7+a.z*.3),20.)*maske*(.16+.10*uKat),guc=(.62+.13*uKat)*(1.+.75*uPat);
 vec3 em=uAnaR*kiz*(.62+.40*mer)+uRuhR*(ruh*.62+yog*.55)+uKenR*ken*.72+uMerR*(mer*.34+od*.42+yog*.12)+mix(uRuhR,uMerR,.5)*tel;
 float tv=max(em.r,max(em.g,em.b));em/=max(1.,tv/1.15);
 float kar=maske*(.44+.20*a.w)+ken*.22;gl_FragColor=vec4((uKoyu*kar*.8+em*guc)*uG,min(.72,kar)*uG);}`;
/* ---- yükselen karanlık ---- */
const KD_DH_HALE_VS=`uniform vec3 uMer,uSag;uniform float uEn,uBoyu,uGeri;varying vec3 vW;void main(){vec3 k=cameraPosition-uMer;k.y=0.;k=normalize(k+vec3(1e-4,0.,0.));vec3 s=vec3(k.z,0.,-k.x);vec3 w=uMer+s*position.x*2.*uEn+vec3(0.,(position.y+.5)*uBoyu-.12,0.)-k*uGeri;vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const KD_DH_HALE_FS=KD_DH_GLSL+`varying vec3 vW;uniform vec3 uMer,uGerid;uniform float uEn,uBoyu,uGeri,uAd,uYuk,uPat,uYer;
void main(){vec3 y=normalize(vW-cameraPosition),o=cameraPosition-uMer;float A=max(1e-4,dot(y.xz,y.xz)),B=dot(o.xz,y.xz),C=dot(o.xz,o.xz)-uEn*uEn,D=B*B-A*C;if(D<=0.)discard;D=sqrt(D);
 float t0=max(0.,(-B-D)/A),t1=(-B+D)/A,ya=(-.05-o.y)/y.y,yb=(uBoyu-o.y)/y.y;if(abs(y.y)>1e-4){t0=max(t0,min(ya,yb));t1=min(t1,max(ya,yb));}if(t1<=t0)discard;
 vec2 on=-normalize(y.xz);float t=uT,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),st=(t1-t0)/uAd,T=1.;vec3 em=vec3(0.);
 float f1=fract(t*.61),f2=fract(t*.47+.52),kir=N(vec3(t*.08,.2,.1)).x-.5;
 for(int i=0;i<12;i++){if(float(i)>=uAd)break;vec3 p=o+y*(t0+(float(i)+.35+.3*j)*st);float h=p.y;p.xz+=uGerid.xz*h*h*.13;
  float r=length(p.xz),arka=.5-.5*dot(p.xz/max(r,.05),on),u=h/uBoyu;
  float govde=mix(.44,.70,smoothstep(.1,1.35,h))*(1.-.66*smoothstep(1.45,2.45,h));
  float s1=h*.75-t*.55,s2=h*.42-t*.31;vec2 a=mat2(cos(s1),-sin(s1),sin(s1),cos(s1))*p.xz,b=mat2(cos(s2),sin(s2),-sin(s2),cos(s2))*p.xz;
  vec4 n=N(vec3(a.x*.36,h*.23-t*.26,a.y*.36)),m=N(vec3(b.x*.62,h*.13-t*.40,b.y*.62)+n.x*.16);
  float zar=exp(-pow((r-govde-(n.y-.5)*.34)/(.23+.06*u),2.)),ic=smoothstep(uEn,uEn*.62,r);
  float uz=smoothstep(uYuk+.10,uYuk-.42,h+(n.w-.5)*.7)*smoothstep(-.04,.16,h);
  float dum=smoothstep(.36,.76,n.x*.6+m.y*.4)*zar*ic*uz*(1.+.35*smoothstep(1.5,2.2,h)*(1.-smoothstep(2.4,2.75,h)));
  float per=smoothstep(.43,.76,m.x*.70+n.z*.30)*zar*ic*uz*smoothstep(2.55,.45,h+(m.w-.5)*1.5);
  float y1=f1*1.75+(n.z-.5)*.46,y2=f2*1.6+(m.z-.5)*.52,hl=exp(-pow((h-y1)/(.07+.10*f1),2.))*(1.-smoothstep(.66,1.,f1))*smoothstep(0.,.12,f1)+exp(-pow((h-y2)/(.06+.12*f2),2.))*(1.-smoothstep(.62,1.,f2))*smoothstep(0.,.12,f2)*.8;
  hl*=smoothstep(.36,.66,n.w)*exp(-pow((r-govde*.94)/.17,2.))*uz;
  float ag=mix(.16,1.,smoothstep(.12,.80,arka)),al=clamp(dum*(1.55+.22*uKat)*st*ag,0.,.85),alt=exp(-h*2.1);
  em+=T*st*ag*(uAnaR*(per*(1.05+.24*uKat)+hl*(1.25+.25*uKat)+alt*zar*.55*uz)+uRuhR*(per*n.w*.45*alt+hl*.38)+mix(uAlev2R,uRuhR,.30)*dum*.62*smoothstep(1.2,2.2,h));
  em+=T*uKoyu*al*.7;T*=1.-al*.86;}
 em*=(1.+.8*uPat);float tv=max(em.r,max(em.g,em.b));em/=max(1.,tv/.95);float yr=smoothstep(uYer-.02,uYer+.16,vW.y);
 gl_FragColor=vec4(em*uG*yr,min(.74,1.-T)*uG*yr);}`;
/* ---- kor: ayaktan yükselir, bir bölümü ruha çekilir ---- */
const KD_DH_KOR_GEO=(()=>{const n=30,A=new Float32Array(n*4);let r=913;const q=()=>(r=r*16807%2147483647)/2147483647;for(let i=0;i<n;i++)A.set([q(),q(),(i+.5)/n,q()],i*4);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('aA',new THREE.BufferAttribute(A,4));return g})();
const KD_DH_KOR_VS=`attribute vec4 aA;uniform float uT,uG,uPix,uSay,uTepe;uniform vec3 uMer,uGerid;varying float vA,vR;void main(){float t=fract(uT*(.30+.34*aA.w)+aA.x),c=step(.62,aA.y),a=aA.x*39.+aA.y*6.2832+t*(aA.w-.35)*5.;float h=mix(1.7,uTepe,c)*pow(t,.85),r=mix(.34+.62*aA.y,mix(.62,.10,c),smoothstep(0.,1.,t));vec3 p=vec3(sin(a)*r,.05+h,cos(a)*r)-uGerid*h*h*.13;vR=aA.w;vA=uG*smoothstep(0.,.12,t)*(1.-smoothstep(.62,1.,t))*step(aA.z,uSay);vec4 m=viewMatrix*vec4(uMer+p,1.);gl_Position=vA<.01?vec4(2.,2.,2.,1.):projectionMatrix*m;gl_PointSize=clamp(.030*(.5+.9*aA.y)*uPix/max(.8,-m.z),1.,9.);}`;
const KD_DH_KOR_FS=KD_DH_GLSL+`varying float vA,vR;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float c=exp(-r*6.);vec3 k=vR<.45?uAnaR:vR<.75?uRuhR:uMerR;gl_FragColor=vec4((k*c*1.1+uMerR*c*c*.5)*vA,c*.35*vA);}`;
/* ---- ruh kafatası: keskin kemik değil, ışıktan ve dumandan örülmüş yumuşak bir yüz ----
   Dokular bilerek bulanık okunur (mip kayması), ışık sarılarak yayılır, dış çizgi dumana erir; arkası hafifçe görünür. */
const KD_DH_YUZ_GEO=new THREE.BufferGeometry(),KD_DH_YUZ_U={uKn:{value:null},uKm:{value:null}};KD_DH_YUZ_GEO.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,0,0,0,0,0],3));KD_DH_YUZ_GEO.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,0,0,0,0],2));KD_DH_YUZ_GEO.setAttribute('aC',new THREE.Float32BufferAttribute([0,0,0],1));
let KD_DH_YUZ=false,KD_DH_YUZ_IS=null;
function kdDhYukle(){return KD_DH_YUZ_IS??=Promise.all([fetch('assets/fx/ruh_yuz.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}),...['n','m'].map(k=>texL.loadAsync('assets/fx/ruh_yuz_'+k+'.webp'))]).then(([d,n,m])=>{for(const t of [n,m])t.colorSpace=THREE.NoColorSpace;kdRuhKafaOku(d,KD_DH_YUZ_GEO);KD_DH_YUZ_U.uKn.value=n;KD_DH_YUZ_U.uKm.value=m;KD_DH_YUZ=true;try{renderer.initTexture(n);renderer.initTexture(m)}catch(e){}}).catch(e=>{console.warn('Dehşet yüzü',e.message);KD_DH_YUZ_IS=null})}
{const o=kdRuhYukle;kdRuhYukle=function(){return Promise.all([o(),kdDhYukle()])}}
// Tek parça yüz: alt çene dişlerin arasından yumuşakça açılır; arka ve tepe harekette geride kalır.
const KD_DH_KAFA_VS=`uniform float uCene;uniform vec3 uGeri;varying vec3 vP,vE;varying vec2 vUv;void main(){vUv=uv;vP=position;vec3 p=position;float a=abs(atan(p.x/.176,(p.z-.05)/.302)),ym=-.292+.062*pow(min(a,1.3),1.7),k=uCene*smoothstep(ym+.012,ym-.020,p.y)*smoothstep(-.10,.10,p.z);float c=cos(k),s=sin(k);vec2 q=p.yz-vec2(-.05,.02);p.yz=vec2(-.05,.02)+mat2(c,s,-s,c)*q;float w=smoothstep(.22,-.45,p.z)+.30*smoothstep(-.02,.45,p.y);p+=uGeri*w*w;vec4 m=modelViewMatrix*vec4(p,1.);vE=-m.xyz;gl_Position=projectionMatrix*m;}`;
const KD_DH_KAFA_FS=KD_DH_GLSL+`uniform sampler2D uKn,uKm;uniform float uDog,uDag,uGoz;uniform mat3 normalMatrix;varying vec3 vP,vE;varying vec2 vUv;
void main(){vec3 m=texture2D(uKm,vUv,1.3).xyz,V=normalize(vE),yv=normalize(vP*vec3(1.,.86,.80)+vec3(0.,.02,.10)),n=normalize(normalMatrix*mix(yv,normalize(texture2D(uKn,vUv,1.8).xyz*2.-1.),.62));float t=uT,ao=smoothstep(.06,.92,m.r),sil=clamp(dot(normalize(normalMatrix*yv),V),0.,1.);
 vec4 a=N(vP*.70+vec3(0.,-t*.070,t*.03)),b=N(vP*1.5+vec3(t*.04,-t*.12,0.)),k=N(vP*vec3(.95,.60,.95)+vec3(0.,-t*.16,t*.02));float nz=a.x*.66+b.y*.34;
 // çekik göz yarığı: dış ucu yukarıda; küçük, bulanık bir ışık
 vec2 g=vec2(abs(vP.x)-.146,vP.y-.012);g=mat2(.905,-.426,.426,.905)*g;float on=smoothstep(.02,.16,vP.z),cuk=exp(-dot(g*g,vec2(95.,330.)))*on,go=length(vec2(g.x+.012,g.y*1.5)),goz=exp(-go*go*1500.)*on,hale=exp(-go*go*300.)*on;
 float yuz=smoothstep(-.24,.20,vP.z),dis=smoothstep(.50,.78,m.b)*smoothstep(-.10,-.20,vP.y)*smoothstep(-.41,-.37,vP.y)*smoothstep(.10,.2,vP.z);
 float yer=mix(.80,mix(.42,.62,smoothstep(-.10,-.22,vP.y)),smoothstep(.42,.36,abs(vP.y+.02))),dog=smoothstep(yer-.30,yer+.14,uDog*1.16+(nz-.5)*.34);
 float gec=smoothstep(.56,.84,N(vec3(vP.xy*.42,t*.045)).w)*.34*(1.-dis)*(1.-cuk);
 float kenar=smoothstep(.12,.80,sil+(nz-.5)*.40),kal=.16+.84*yuz*smoothstep(.52,.02,vP.y)-gec-uDag*1.5,al=smoothstep(-.06,.52,kal-nz+.30)*dog*kenar;
 float isik=.5+.5*dot(n,normalize(vec3(-.22,.72,.62))),ates=smoothstep(.28,.78,k.x*.6+b.x*.4),isi=clamp(ao*(.18+.78*isik*isik)*(.74+.38*ates),0.,1.2);
 vec3 c=mix(uYanikR*.55,uKemikR,smoothstep(.10,.80,isi))*(.34+.86*isi)+uMerR*smoothstep(.58,1.05,isi)*.22;
 c+=mix(uKemikR,uMerR,.4)*dis*ao*.30+mix(uKemikR,uMerR,.4)*m.g*smoothstep(.36,.70,k.z)*(.16+.07*uKat)*(1.-cuk);
 c*=1.-.82*cuk;c+=uCukurR*cuk*(.55+.50*smoothstep(.3,.7,b.z));
 c=mix(c,mix(uYanikR,uRuhR,.45)*.8,.26*smoothstep(.45,.75,a.y));c+=mix(uAlev2R,uAlevR,b.x)*((1.-kenar)*.9+pow(1.-sil,2.)*.38);
 float ag=smoothstep(.70,.15,m.r)*smoothstep(-.13,-.22,vP.y)*smoothstep(-.06,.10,vP.z);c+=mix(uYanikR,uRuhR,.35)*ag*.26*uGoz;
 float gz=uGoz*smoothstep(0.,.16,uDog)*(.78+.40*(N(vec3(t*.21,.7,vP.x>0.?.1:.6)).x-.5)*2.);
 vec3 is2=mix(uCukurR,uAlevR,.70)*hale*gz*.62+(uGozR*.95+uMerR*.15)*goz*gz;
 float gm=clamp(goz+hale*.45,0.,1.)*gz,OP=.50,A=clamp(max(al*OP,gm*.55)*uG,0.,1.);if(A<.012)discard;
 gl_FragColor=vec4((c*al*(.74+.06*uKat)+is2*max(al,gm))*uG,A);}`;
/* ---- ruhsal alev: tepeden, şakaktan ve çene altından yükselen diller ---- */
const KD_DH_ALEV_VS=`attribute vec4 aS;uniform float uT,uG,uBoy;uniform vec3 uMer,uHiz,uSag,uUst,uKam;varying vec2 vUv;varying vec3 vS;void main(){vUv=position.xy+.5;float t=fract(uT*(.42+.34*aS.w)+aS.x),a=(aS.z-.5)*3.5,on=step(.86,aS.y);vec3 Y=normalize(vec3(0.,1.,0.)*.8+uUst*.35);
 vec2 k=vec2(sin(a)*.37,cos(a)*.34+.06);vec3 c=uMer+uBoy*(uSag*(k.x*(1.-.25*t)+.10*sin(t*4.+aS.x*20.)*t)+Y*(k.y+.40*t))-uKam*uBoy*mix(.26,-.34,on)-uHiz*(.015+.075*t);if(on>.5)c-=Y*uBoy*.62;
 float en=uBoy*(.58+.22*aS.w)*(1.-.30*t),by=uBoy*(.62+.40*aS.w)*(.7+.6*t);vS=vec3(aS.x*7.+aS.w,smoothstep(0.,.18,t)*(1.-smoothstep(.42,1.,t))*mix(.86,.40,on),aS.w);vec4 m=viewMatrix*vec4(c+uSag*position.x*en+Y*position.y*by,1.);gl_Position=vS.y*uG<.004?vec4(2.,2.,2.,1.):projectionMatrix*m;}`;
const KD_DH_ALEV_FS=KD_DH_GLSL+`varying vec2 vUv;varying vec3 vS;void main(){float y=vUv.y,x=(vUv.x-.5)*2.;vec3 q=vec3(x*.20,y*.42-uT*.40,vS.x);float w=(N(q*.7).x-.5)*(.35+1.15*y);float n=N(vec3(x*.26+w*.2,y*.50-uT*.52,vS.x+.3)).x*.6+N(vec3(x*.6,y*1.1-uT*.8,vS.x)).y*.4,g=mix(.86,.22,y)*smoothstep(0.,.16,y),d=(1.-abs(x+w)/max(.05,g)),al=smoothstep(0.,.95,d*1.25-(1.-n)*.85+.12)*smoothstep(1.,.55,y+(.5-n)*.5),ic=smoothstep(.45,1.,al)*smoothstep(.40,.72,n);
 vec3 c=mix(uAlev2R,uAlevR,smoothstep(.25,.85,al+n*.3-.25*y))*al*(.42+.07*uKat)+mix(uAlevR,uGozR,.35)*ic*.12;gl_FragColor=vec4((c+uKoyu*al*.3)*vS.y*uG,min(.60,al*.46)*vS.y*uG);}`;

// Yüzün arkasındaki koyu mor sis: boşluklardan arka plan görünmez, kenarlar bunun içinde erir.
const KD_DH_SIS_FS=KD_DH_GLSL+`varying vec2 vUv;void main(){vec2 p=(vUv-.5)*2.;float r=length(p*vec2(1.12,1.));if(r>1.)discard;vec3 w=N(vec3(p*.30-vec2(0.,uT*.07),uT*.03)).xyz-.5;float n=N(vec3(p*.42-vec2(0.,uT*.11)+w.xy*.4,uT*.04)).x,d=smoothstep(.98,.18,r+(n-.5)*.75);gl_FragColor=vec4((uKoyu*.7+mix(uAlev2R,uAlevR,n)*(.16+.05*uKat))*d*uG,d*.58*uG);}`;
/* ---- kurulum ve kare ---- */
const KD_DH_N=13,KD_DH_PARCA=['havuz','hale','kor','sis'];
function kdDhKur(s,T,E){
 const v=x=>({value:x}),ekle=(k,o,ro)=>{s[k]=o;o.name='bs_'+k;o.visible=false;o.renderOrder=ro};s.dhM=new THREE.Vector3();s.dhG=new THREE.Vector3();s.dhX=1e9;s.dhZ=1e9;s.dhA=0;s.dhY=0;
 const g=new THREE.PlaneGeometry(2,2,KD_DH_N,KD_DH_N);g.rotateX(-Math.PI/2);ekle('havuz',new THREE.Mesh(g,kdRuhMalz(KD_FX_VS,KD_DH_HAVUZ_FS,kdDhU(T,{uYay:v(1),uPat:v(0)}),{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-16})),4);
 ekle('hale',new THREE.Mesh(KD_KARE_GEO,kdRuhMalz(KD_DH_HALE_VS,KD_DH_HALE_FS,kdDhU(T,{uMer:v(s.dhM),uGerid:v(s.dhG),uSag:E[0],uEn:v(1.05),uBoyu:v(2.75),uGeri:v(.22),uAd:v(10),uYuk:v(2.6),uPat:v(0),uYer:v(0)}),{side:THREE.DoubleSide})),5);
 ekle('sis',new THREE.Mesh(KD_KARE_GEO,kdRuhMalz(KD_FX_VS,KD_DH_SIS_FS,kdDhU(T))),5);
 ekle('kor',new THREE.Points(KD_DH_KOR_GEO,kdRuhMalz(KD_DH_KOR_VS,KD_DH_KOR_FS,kdDhU(T,{uMer:v(s.dhM),uGerid:v(s.dhG),uPix:v(600),uSay:v(1),uTepe:v(2.5)}))),7)}
/* t: hazırlık hareketinin zamanı (yoksa -1) · g: güçlendirmenin açılışı 0-1 · ac: güçlendirme sürüyor mu */
function kdDhKare(s,o,q,t,g,ac,lod,tav,zirh,dt){
 const S=kdBsS,cast=t>=0,yer=gY(o.x,o.z),hav=1-S(.35,1.3,o.y-yer),pat=cast?S(.80,.92,t)*(1-S(1.0,1.5,t)):0,Z=Math.max(cast?S(.03,.50,t):0,ac?S(0,.6,g):S(.62,1,g)),H=Math.max(cast?S(.30,.90,t):0,ac?S(0,.8,g):S(.40,1,g));
 // değerler zamanla yumuşar: hazırlıktan kalıcı hâle geçişte sıçrama olmaz
 s.dhA+=(Z-s.dhA)*(1-Math.exp(-dt*(Z>s.dhA?16:14)));s.dhY+=(H-s.dhY)*(1-Math.exp(-dt*(H>s.dhY?14:9)));
 const i=q.index,R=1.08+.045*i;s.dhM.set(o.x,yer,o.z);s.dhG.copy(s.hiz).multiplyScalar(.055);
 if(s.dhA>.01){const m=s.havuz,u=m.material.uniforms;m.visible=true;kdDhRenk(m,q);u.uG.value=Math.min(1,s.dhA*1.3)*hav*(.75+.25*tav);u.uYay.value=(.30+.70*s.dhA)*(1+.16*pat);u.uPat.value=pat;
  if(Math.abs(o.x-s.dhX)+Math.abs(o.z-s.dhZ)>.025){s.dhX=o.x;s.dhZ=o.z;m.position.set(o.x,0,o.z);const p=m.geometry.attributes.position,k=R*1.12;m.scale.set(k,1,k);for(let j=0;j<p.count;j++)p.setY(j,gY(o.x+p.getX(j)*k,o.z+p.getZ(j)*k)+.024);p.needsUpdate=true}}
 if(s.dhY>.01){const m=s.hale,u=m.material.uniforms;m.visible=true;kdDhRenk(m,q);u.uG.value=Math.min(1,s.dhY*1.5)*(zirh?.72:1)*(.7+.3*tav);u.uYuk.value=.15+2.55*s.dhY;u.uPat.value=pat;u.uYer.value=yer;u.uAd.value=lod<1?(VQ()<.6?7:10):lod<2?6:4;
  if(lod<2){const k=s.kor,w=k.material.uniforms;k.visible=true;kdDhRenk(k,q);w.uG.value=s.dhY*(.70+.10*i);w.uSay.value=(.34+.17*i)*(lod?.6:1);w.uTepe.value=Math.max(1.9,s.fear.position.y-yer-.1);w.uPix.value=innerHeight*.9*(renderer.getPixelRatio?.()||1)}}
}
