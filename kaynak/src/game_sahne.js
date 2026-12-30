/* =================== MEŞALE SAHNESİ (278) ===================
   Giriş ve karakter ekranlarının tek arka planı. Çizim (anqa-gate / login-cinematic) gölgelendiricide akşam ışığına çevrilir ve canlanır:
   bayraklar ve kurdeleler sallanır, vadide sis akar, fenerler titreşir. İki bronz meşale gerçek 3B'dir; alevlerinin ışığı karaktere vurur.
   Sınıf değişince alevler kabarır. Doku yüklenemezse shell.html'deki durağan resim görünmeye devam eder. */
const KD_MS={kur:false,t:0,parla:0,grup:null,arka:null,gor:{},isik:[],alev:[],mod:'',ayak:[.255,.166],uzak:8,boy:1.14,fare:[0,0],yer:[0,0]};
const KD_MS_GUR=`float h1(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
 float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<OKT;i++){v+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return v;}`;
const kdMsTanim=()=>({OKT:qk==='low'||qk==='potato'?3:4});
/* ---- arka plan: tam ekran, kırpma uzayında ---- */
const KD_MS_ARKA_FS=`varying vec2 vUv;uniform sampler2D img;uniform vec2 olc,kay,mL,mR,fl;uniform float t,giris,parla,oran;
 ${KD_MS_GUR}
 float kutu(vec2 p,vec2 c,vec2 r){vec2 d=abs(p-c)/r;return (1.-smoothstep(.55,1.,d.x))*(1.-smoothstep(.75,1.,d.y));}
 float nokta(vec2 p,vec2 c,float r){vec2 d=(p-c)*vec2(1.776,1.);return exp(-dot(d,d)/(r*r));}
 void main(){
  vec2 p=(vUv-.5)*olc+.5+kay;float ti=t;
  if(giris<.5){
   // bayraklar ve kurdeleler: üst uç sabit, aşağı indikçe salınır
   float b=kutu(p,vec2(.211,.525),vec2(.039,.200))+kutu(p,vec2(.781,.525),vec2(.039,.200)),k=kutu(p,vec2(.352,.62),vec2(.036,.13))+kutu(p,vec2(.646,.61),vec2(.036,.14));
   float as=clamp((.70-p.y)*2.6,0.,1.);p.x+=b*as*(.0052*sin(ti*1.5+p.y*17.+p.x*9.)+.0026*sin(ti*2.9+p.y*31.));p.y+=b*as*.0016*sin(ti*1.9+p.x*40.);
   as=clamp((.70-p.y)*5.,0.,1.);p.x+=k*as*(.0040*sin(ti*2.1+p.y*26.)+.0020*sin(ti*3.7+p.y*50.));
   // akçaağaç dalları
   float d=smoothstep(.80,.92,p.y)*smoothstep(.46,.30,p.x);p+=d*vec2(.0022*sin(ti*1.3+p.x*30.),.0016*sin(ti*1.7+p.x*24.));
  }
  // meşalenin üstünde sıcak hava titremesi
  vec2 a=vec2(oran,1.);for(int i=0;i<2;i++){vec2 m=i==0?mL:mR,d=(vUv-m)*a;float g=exp(-d.x*d.x*70.)*smoothstep(-.02,.10,d.y)*smoothstep(.62,.15,d.y);p+=(1.-giris)*g*.0013*vec2(sin(d.y*62.-ti*7.5+d.x*20.),cos(d.y*48.-ti*6.1));}
  vec3 c=texture2D(img,clamp(p,.001,.999)).rgb;float l=dot(c,vec3(.2126,.7152,.0722));
  if(giris<.5){
   // akşam: mavi gökyüzü kora döner, gölgeler derinleşir
   float mavi=smoothstep(-.03,.10,c.b-c.r)*smoothstep(.30,.60,p.y+.12);vec3 gok=mix(vec3(.80,.40,.24),vec3(.25,.18,.27),smoothstep(.34,.84,p.y));
   vec3 ak=mix(vec3(l),c,.80);ak=pow(ak,vec3(1.28))*vec3(.40,.345,.375);ak=mix(ak,gok*pow(l,1.55)*.92,mavi);
   float bul=smoothstep(.62,.95,l)*smoothstep(.42,.70,p.y);ak+=bul*vec3(.20,.085,.04)*(1.-mavi*.4);
   // vadide akan sis
   float v=smoothstep(.315,.37,p.x)*smoothstep(.685,.63,p.x)*smoothstep(.205,.27,p.y)*smoothstep(.60,.36,p.y),s=fb(vec2(p.x*5.-ti*.035,p.y*9.+ti*.012))*.62+fb(vec2(p.x*11.+ti*.05,p.y*17.))*.38;ak=mix(ak,vec3(.46,.27,.22),v*smoothstep(.38,.78,s)*.62);
   // batan güneşin nabzı
   ak+=vec3(1.,.46,.18)*nokta(p,vec2(.50,.35),.15)*(.080+.018*sin(ti*.7));
   // çizimdeki fenerler
   float fen=0.;fen+=nokta(p,vec2(.069,.540),.055)*(.8+.35*vn(vec2(ti*3.1,1.)));fen+=nokta(p,vec2(.931,.537),.055)*(.8+.35*vn(vec2(ti*2.7,5.)));fen+=nokta(p,vec2(.893,.481),.035)*(.7+.4*vn(vec2(ti*3.4,9.)));fen+=nokta(p,vec2(.111,.357),.045)*(.8+.4*vn(vec2(ti*2.9,13.)));fen+=nokta(p,vec2(.867,.357),.045)*(.8+.4*vn(vec2(ti*3.3,17.)));
   ak+=c*vec3(1.15,.62,.24)*fen*1.25+vec3(.34,.13,.03)*fen*.55;
   // meşale ışığı: duvar, sütun ve taş zemin gerçekten aydınlanır
   for(int i=0;i<2;i++){vec2 m=i==0?mL:mR,d=(vUv-m)*a;float g=i==0?fl.x:fl.y,r=dot(d,d);float zem=smoothstep(.24,.16,vUv.y);
    ak+=pow(c,vec3(1.08))*vec3(1.22,.62,.27)*g*(.82/(1.+r*24.)+zem*.42*exp(-d.x*d.x*9.))*(1.+.8*parla);ak+=vec3(1.,.40,.11)*g*.060*exp(-r*17.);}
   c=ak;
   // yer sisi
   float y=smoothstep(.20,.03,vUv.y);c=mix(c,vec3(.20,.095,.065),y*smoothstep(.35,.85,fb(vec2(vUv.x*4.-ti*.05,vUv.y*10.)))*.38);
   float ke=smoothstep(.30,.74,abs(vUv.x-.5)*1.02+abs(vUv.y-.52)*.30);c*=1.-.70*ke;
  }else{
   // giriş: gün batımı nefes alır, kale dumanı akar, büyücünün elindeki ışık titreşir
   c*=vec3(.95,.87,.84);float gun=nokta(p,vec2(.373,.855),.21);c+=c*vec3(1.05,.46,.15)*gun*(.42+.12*sin(ti*.9)+.10*vn(vec2(ti*1.7,3.)));c+=vec3(.52,.17,.04)*gun*.15;
   float mor=nokta(p,vec2(.487,.665),.075);c+=vec3(.50,.20,.95)*mor*max(0.,l+.12)*(.55+.55*vn(vec2(ti*3.,8.)));
   float s=fb(vec2(p.x*4.-ti*.045,p.y*7.+ti*.02)),y=smoothstep(.42,.02,p.y);c=mix(c,vec3(.23,.10,.075),y*smoothstep(.42,.80,s)*.46);
   float kiz=smoothstep(.10,0.,vUv.y)*(.6+.4*vn(vec2(vUv.x*6.+ti*.5,ti)));c+=vec3(.62,.19,.035)*kiz*.30*(1.-vUv.x*.7);
  }
  gl_FragColor=vec4(c+(h1(vUv*913.+fract(t))-.5)*.010,1.);
 }`;
/* ---- alev: burulan gürültüden diller; renk ısıdan gelir ---- */
const KD_MS_ALEV_FS=`varying vec2 vUv;uniform float t,seed,guc,parla,kat;uniform vec3 ton;
 ${KD_MS_GUR}
 void main(){
  float x=(vUv.x-.5)*2.,e=vUv.y,T=t*1.18+seed*7.3;
  float w=fb(vec2(x*1.15+seed,e*1.55-T*1.25)),w2=fb(vec2(x*2.6-seed*2.+w*1.1,e*3.1-T*2.05));
  float sx=x+(w-.47)*1.75*pow(e,.85)+(w2-.47)*.80*e+.07*sin(T*1.9)*e;
  float dil=fb(vec2(sx*3.3+seed*5.,T*.80)),boy=(.20+1.05*dil)*guc*(1.+.30*parla);
  float en=mix(.62,.10,pow(clamp(e/max(.05,boy),0.,1.),.72))*smoothstep(-.10,.13,e);
  float ic=1.-abs(sx)/max(.02,en),g=smoothstep(0.,.62,ic)*(1.-smoothstep(boy*.52,boy*1.04,e+(w2-.5)*.34));
  // kopan küçük diller
  float kop=smoothstep(.61,.74,fb(vec2(sx*3.4+seed,e*3.6-T*1.75)))*smoothstep(.42,.05,abs(sx))*smoothstep(boy*1.45,boy*.75,e)*smoothstep(boy*.55,boy*.85,e);
  float isi=clamp(g*(1.18-.62*e/max(.05,boy))+.26*g*(w2-.35)+kop*.42,0.,1.25);
  isi*=smoothstep(0.,.38,1.-abs(x))*smoothstep(0.,.05,e)*smoothstep(1.,.58,e);
  float ip=.72+.42*smoothstep(.34,.70,w2);isi*=ip;vec3 c=vec3(1.45*pow(isi,1.12),1.02*pow(isi,2.25),.42*pow(isi,4.6));c=mix(c,c*ton*1.5,.55*(1.-isi)*step(.01,ton.r+ton.g+ton.b));
  // tabanda saydam mavimsi yanma
  c+=vec3(.05,.09,.24)*g*smoothstep(.20,.02,e)*.8;
  gl_FragColor=vec4(c*kat,clamp(isi*1.5,0.,1.));}`;
const KD_MS_DUZ_VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
/* Kıvılcım: her nokta kendi evresinde kasnaktan yükselir; hesap ekran kartındadır. */
const KD_MS_KIV_VS=`attribute vec4 a;uniform float t,parla,pix,yay;varying float vA,vS;
 void main(){float f=fract(a.w+t*(.13+.16*a.y)),h=f*(1.5+1.5*a.y)*(1.+.4*parla),q=a.x*6.2832;
  vec3 p=position+vec3(sin(q)*.13+sin(t*1.4+q*3.+h*2.6)*.16*f+yay*(a.z-.5)*f,h,cos(q)*.13+cos(t*1.1+q*2.+h*2.1)*.15*f+yay*.4*(a.y-.5)*f);
  vA=smoothstep(0.,.06,f)*pow(1.-f,1.35)*(.55+.45*sin(t*13.+q*9.));vS=a.y;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp((.011+.017*a.z)*pix/max(.5,-m.z),1.5,16.);}`;
const KD_MS_KIV_FS='varying float vA,vS;void main(){float r=length(gl_PointCoord*2.-1.);float k=exp(-r*r*7.),h=exp(-r*r*1.9)*.28;gl_FragColor=vec4(mix(vec3(1.,.34,.05),vec3(1.,.80,.42),k*(.5+.5*vS)),(k+h)*vA*(1.-smoothstep(.8,1.,r)));}';
/* Havada süzülen kor: bütün ekrana yayılır, yakındaki büyük ve yumuşaktır. */
const KD_MS_KOR_VS=`attribute vec4 a;uniform float t,oran,pix;varying float vA,vB;
 void main(){float f=fract(a.w+t*(.020+.045*a.y)),x=a.x*2.4-1.2+.10*sin(t*.5+a.w*40.)+.05*sin(t*1.7+a.x*50.),y=-1.12+2.3*f;
  vB=smoothstep(.80,1.,a.z);vA=smoothstep(0.,.10,f)*smoothstep(1.,.62,f)*(.45+.55*sin(t*(1.5+3.*a.y)+a.x*70.))*mix(.80,.26,vB);gl_Position=vec4(x,y,0.,1.);gl_PointSize=mix(1.6+3.2*a.z*a.z,13.,vB)*pix;}`;
const KD_MS_KOR_FS='varying float vA,vB;void main(){float r=length(gl_PointCoord*2.-1.),k=mix(exp(-r*r*5.),(1.-smoothstep(.45,1.,r))*.55,vB);gl_FragColor=vec4(mix(vec3(1.,.42,.09),vec3(1.,.74,.36),k*.7),k*max(0.,vA));}';
/* Akçaağaç yaprağı */
const KD_MS_YAP_VS=`attribute vec4 a;uniform float t,oran;varying vec2 vUv;varying float vI;
 void main(){float f=fract(a.w+t*(.028+.022*a.y)),q=t*(.7+a.y)+a.x*40.;vec2 k=position.xy*(.020+.020*a.z);float c=cos(q),s=sin(q);k=mat2(c,s,-s,c)*k;k.y*=.35+.65*abs(cos(q*.63+a.z*9.));k.x*=.55+.45*abs(sin(q*.41));
  vec2 p=vec2(-1.15+a.x*1.7+f*.75+.07*sin(t*.9+a.z*30.),1.15-2.35*f);vI=.55+.45*cos(q*.63+a.z*9.);vUv=uv;gl_Position=vec4(p+k*vec2(1./oran,1.)*2.,.9995,1.);}`;
const KD_MS_YAP_FS='uniform sampler2D yap;varying vec2 vUv;varying float vI;void main(){float m=texture2D(yap,vUv).a;if(m<.2)discard;gl_FragColor=vec4(mix(vec3(.20,.025,.015),vec3(.86,.17,.045),vI),smoothstep(.2,.6,m)*.88);}';
function kdMsYaprak(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.translate(32,34);x.fillStyle='#fff';x.beginPath();
 const U=[[0,30],[5,15],[9,20],[11,10],[24,16],[20,6],[29,1],[17,-6],[19,-13],[8,-10],[2,-14],[2,-28],[-2,-28],[-2,-14],[-8,-10],[-19,-13],[-17,-6],[-29,1],[-20,6],[-24,16],[-11,10],[-9,20],[-5,15]];U.forEach(([a,b],i)=>i?x.lineTo(a,-b):x.moveTo(a,-b));x.closePath();x.fill();const t=new THREE.CanvasTexture(c);t.generateMipmaps=true;return t}
/* ---- bronz meşale ---- */
function kdMsBronz(){// dövme bronz: yön haritası kodla üretilir
 const n=128,d=new Uint8Array(n*n*4),H=new Float32Array(n*n);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;
 for(let k=0;k<210;k++){const cx=r()*n,cy=r()*n,R=4+r()*7;for(let y=-R|0;y<=R;y++)for(let x=-R|0;x<=R;x++){const q=(x*x+y*y)/(R*R);if(q<1){const i=((cy+y+n)%n|0)*n+((cx+x+n)%n|0);H[i]=Math.max(H[i]-.0,H[i]*.45+(1-q)*.8)}}}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const g=(a,b)=>H[((b+n)%n)*n+(a+n)%n],X=(g(x-1,y)-g(x+1,y))*1.1,Y=(g(x,y-1)-g(x,y+1))*1.1,L=Math.hypot(X,Y,1),i=(y*n+x)*4;d[i]=(X/L*.5+.5)*255;d[i+1]=(Y/L*.5+.5)*255;d[i+2]=(1/L*.5+.5)*255;d[i+3]=255}
 const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(5,3);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 return new THREE.MeshStandardMaterial({color:0x5a4029,metalness:.90,roughness:.47,normalMap:t,normalScale:new THREE.Vector2(.55,.55)})}
function kdMsMesale(yan,M){
 const g=new THREE.Group(),koyu=M.koyu,mat=M.bronz,V=(r,y)=>new THREE.Vector2(r,y),don=(p,m)=>{const o=new THREE.Mesh(new THREE.LatheGeometry(p,56),m);g.add(o);return o};
 don([V(0,0),V(.215,0),V(.222,.022),V(.205,.040),V(.200,.058),V(.150,.074),V(.128,.098),V(.070,.120),V(.052,.150),V(.044,.200),V(.052,.238),V(.074,.252),V(.076,.268),V(.052,.284),V(.040,.320),V(.036,.420),V(.043,.500),V(.066,.520),V(.068,.538),V(.048,.554),V(.056,.585),V(.090,.612)],mat);
 don([V(.02,.600),V(.090,.604),V(.165,.640),V(.222,.698),V(.250,.768),V(.256,.800),V(.276,.812),V(.280,.832),V(.262,.842),V(.238,.836),V(.228,.800),V(.195,.752),V(.10,.735),V(0,.735)],mat);
 // kasnak dişleri, halkalar ve ayaklar
 for(let i=0;i<14;i++){const a=i/14*6.2832,o=new THREE.Mesh(new THREE.ConeGeometry(.017,.062,6),mat);o.position.set(Math.cos(a)*.268,.866,Math.sin(a)*.268);o.rotation.set(Math.sin(a)*.22,0,-Math.cos(a)*.22);g.add(o)}
 for(let i=0;i<4;i++){const a=i/4*6.2832+.785,o=new THREE.Mesh(new THREE.TorusGeometry(.040,.0075,8,26),mat),k=new THREE.Mesh(new THREE.SphereGeometry(.017,14,10),mat);k.position.set(Math.cos(a)*.248,.742,Math.sin(a)*.248);o.position.set(Math.cos(a)*.262,.702,Math.sin(a)*.262);o.rotation.y=-a+1.5708;g.add(o,k)}
 for(let i=0;i<3;i++){const a=i/3*6.2832+1.5708,c=new THREE.CatmullRomCurve3([[.06,.21],[.15,.20],[.205,.13],[.215,.05],[.262,.012]].map(([r,y])=>new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r)));g.add(new THREE.Mesh(new THREE.TubeGeometry(c,26,.017,9),mat));const t=new THREE.Mesh(new THREE.SphereGeometry(.028,14,10),mat);t.position.set(Math.cos(a)*.264,.022,Math.sin(a)*.264);t.scale.y=.7;g.add(t)}
 // kor yatağı
 const kor=new THREE.Mesh(new THREE.SphereGeometry(.226,40,14,0,6.2832,0,1.05),M.kor);kor.scale.y=.52;kor.position.y=.716;g.add(kor);
 const g2=new THREE.Mesh(new THREE.PlaneGeometry(1.55,1.35),M.golge);g2.rotation.x=-Math.PI/2;g2.position.y=.004;g.add(g2);
 const alev=[];for(const [w,h,z,sd,kt,gc,kx] of [[.92,1.46,-.06,1.3,.78,1.0,0],[.70,1.14,.03,4.7,.52,.94,.055],[.54,.80,.09,8.1,.42,.86,-.06]]){
  const m=new THREE.Mesh(M.kare,new THREE.ShaderMaterial({defines:kdMsTanim(),uniforms:{t:{value:0},seed:{value:sd+yan*2.7},guc:{value:gc},parla:{value:0},kat:{value:kt},ton:{value:new THREE.Color(0,0,0)}},vertexShader:KD_MS_DUZ_VS,fragmentShader:KD_MS_ALEV_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide}));
  m.scale.set(w,h,1);m.position.set(kx,.735+h/2,z);m.renderOrder=6;g.add(m);alev.push(m)}
 const hale=new THREE.Mesh(M.kare,M.hale.clone());hale.scale.set(2.5,2.5,1);hale.position.set(0,1.12,-.08);hale.renderOrder=3;g.add(hale);
 const n=qk==='low'?26:54,b=new THREE.BufferGeometry(),A=new Float32Array(n*4);for(let i=0;i<A.length;i++)A[i]=Math.random();b.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));b.setAttribute('a',new THREE.BufferAttribute(A,4));
 const kv=new THREE.Points(b,M.kiv);kv.position.y=.80;kv.frustumCulled=false;kv.renderOrder=7;g.add(kv);
 const isik=new THREE.PointLight(0xff7630,0,7,1.7);isik.position.set(-yan*.10,1.18,.24);g.add(isik);
 return {g,alev,hale,isik,yan,f:1}}
function kdMsKur(){
 if(KD_MS.kur)return;KD_MS.kur=true;const S=KD_MS,kare=new THREE.PlaneGeometry(1,1),U=v=>({value:v});
 const am=new THREE.ShaderMaterial({defines:kdMsTanim(),uniforms:{img:U(null),olc:U(new THREE.Vector2(1,1)),kay:U(new THREE.Vector2()),mL:U(new THREE.Vector2()),mR:U(new THREE.Vector2()),fl:U(new THREE.Vector2()),t:U(0),giris:U(0),parla:U(0),oran:U(1.78)},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy*2.,1.,1.);}',fragmentShader:KD_MS_ARKA_FS,depthTest:false,depthWrite:false,toneMapped:false});
 S.arka=new THREE.Mesh(kare,am);S.arka.frustumCulled=false;S.arka.renderOrder=-1000;S.arka.visible=false;previewScene.add(S.arka);
 for(const [k,u] of [['secim','assets/ui/anqa-gate.webp'],['giris','assets/ui/login-cinematic.webp']])new THREE.TextureLoader().load(u,t=>{t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;S.gor[k]=t;previewDirty=true});
 const M={kare,bronz:kdMsBronz(),golge:new THREE.MeshBasicMaterial({map:previewShadow.material.map,transparent:true,depthWrite:false,toneMapped:false,opacity:.9}),
  kor:new THREE.ShaderMaterial({defines:kdMsTanim(),uniforms:{t:U(0),parla:U(0)},vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 vP;uniform float t,parla;'+KD_MS_GUR+'void main(){vec2 p=vP.xz*26.;float a=fb(p),b=fb(p*2.1+a*2.+t*.10),c=smoothstep(.42,.72,b+.16*sin(t*1.3+a*9.));vec3 k=mix(vec3(.035,.012,.008),vec3(1.,.28,.03),c);k=mix(k,vec3(1.,.80,.34),smoothstep(.66,.95,c*b*1.5));gl_FragColor=vec4(k*(1.05+.5*parla),1.);}',toneMapped:false}),
  hale:new THREE.ShaderMaterial({uniforms:{k:U(.3)},vertexShader:KD_MS_DUZ_VS,fragmentShader:'varying vec2 vUv;uniform float k;void main(){float r=length(vUv*2.-1.);float a=exp(-r*r*5.5)*(1.-smoothstep(.75,1.,r));gl_FragColor=vec4(vec3(1.,.40,.10)*a*k,a*k);}',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}),
  kiv:new THREE.ShaderMaterial({uniforms:{t:U(0),parla:U(0),pix:U(900),yay:U(.9)},vertexShader:KD_MS_KIV_VS,fragmentShader:KD_MS_KIV_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false})};
 S.M=M;S.grup=new THREE.Group();S.grup.name='kd_mesale';S.mes=[-1,1].map(y=>{const m=kdMsMesale(y,M);m.g.matrixAutoUpdate=false;S.grup.add(m.g);return m});previewScene.add(S.grup);
 const nok=(n,vs,fs,ek={})=>{const b=new THREE.BufferGeometry(),A=new Float32Array(n*4);for(let i=0;i<A.length;i++)A[i]=Math.random();b.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));b.setAttribute('a',new THREE.BufferAttribute(A,4));const o=new THREE.Points(b,new THREE.ShaderMaterial({uniforms:{t:U(0),oran:U(1.78),pix:U(1)},vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,toneMapped:false,...ek}));o.frustumCulled=false;o.renderOrder=9;previewScene.add(o);return o};
 S.korlar=nok(qk==='low'?45:95,KD_MS_KOR_VS,KD_MS_KOR_FS);
 {const n=qk==='low'?7:13,b=new THREE.InstancedBufferGeometry();b.index=kare.index;b.attributes.position=kare.attributes.position;b.attributes.uv=kare.attributes.uv;const A=new Float32Array(n*4);for(let i=0;i<A.length;i++)A[i]=Math.random();b.setAttribute('a',new THREE.InstancedBufferAttribute(A,4));b.instanceCount=n;
  S.yaprak=new THREE.Mesh(b,new THREE.ShaderMaterial({uniforms:{t:U(0),oran:U(1.78),yap:U(kdMsYaprak())},vertexShader:KD_MS_YAP_VS,fragmentShader:KD_MS_YAP_FS,transparent:true,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));S.yaprak.frustumCulled=false;S.yaprak.renderOrder=-900;previewScene.add(S.yaprak)}
 addEventListener('pointermove',e=>{S.fare=[e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1]},{passive:true});
 // Taş kaide avlunun rengine çekilir ve zemine yumuşak gölgeyle oturur.
 previewPlinth.traverse(o=>{const m=o.material;if(!m||!m.isMeshStandardMaterial)return;if(m.metalness>.3){m.color.setHex(0x4e3322);m.roughness=.78}else m.color.multiply(new THREE.Color(1.0,.60,.40)).multiplyScalar(.82)});
 previewPlinth.userData.inlay.color.setHex(0x9a6238);previewPlinth.userData.relief.metal.value.setHex(0x6e4126);
 {const g=new THREE.Mesh(new THREE.PlaneGeometry(3.5,2.5),M.golge);g.rotation.x=-Math.PI/2;g.position.y=-.184;g.renderOrder=-1;previewPlinth.add(g)}
 previewLights[1].color.setHex(0xf0b48c);previewLights[0].color.setHex(0xffdcbc);previewHemi.color.setHex(0xe9b79c);previewHemi.groundColor.setHex(0x4a2418);
 // Meşaleler çizimdeki taş zemine çakılıdır: yerleri çizimin bir noktasına göre bulunur (kdMsYerlestir), çizim kayınca onlar da onunla kayar.
 S.grup.matrixAutoUpdate=false;
 previewScene.onBeforeRender=(_r,_s,cam)=>{const S=KD_MS;if(!S.grup.visible)return;S.grup.matrix.copy(cam.matrixWorld);const v=KD_MS_V,u=S.arka.material.uniforms;kdMsYerlestir(cam,u.olc.value,u.kay.value);
  for(const m of S.mes){v.set(0,1.05,0).applyMatrix4(m.g.matrixWorld).project(cam);(m.yan<0?u.mL:u.mR).value.set(v.x*.5+.5,v.y*.5+.5)}}}
const KD_MS_V=new THREE.Vector3();
/* Meşalenin ayağı çizimin aynı zemin noktasında durur. Kenarda duran nesne geniş açıda yana yatık görünür; matristeki eğim bunu geri alır, gövde dimdik kalır. */
function kdMsYerlestir(cam,olc,kay){const S=KD_MS,D=S.uzak,b=S.boy,ty=Math.tan(THREE.MathUtils.degToRad(cam.fov/2)),tx=ty*cam.aspect;
 for(const m of S.mes){const u=Math.max(-.90,Math.min(.90,((m.yan<0?S.ayak[0]:1-S.ayak[0])-.5-kay.x)/olc.x*2)),v=(S.ayak[1]-.5-kay.y)/olc.y*2,X=u*tx*D,Y=v*ty*D;
  m.g.matrix.set(b,0,-X/D*b,X, 0,b,0,Y, 0,0,b,-D, 0,0,0,1)}
 S.grup.updateMatrixWorld(true)}
const kdMsGiris=()=>menuMode==='login'||menuMode==='register'||menuMode==='gfx'||menuMode==='quit';
// Rüzgârlı, düzensiz titreşim: iki yavaş dalga ve ara sıra çöken alev
function kdMsTitre(t,s){const g=x=>{const i=Math.floor(x),f=x-i,h=n=>{const q=Math.sin(n*127.1+s*311.7)*43758.5453;return q-Math.floor(q)};return h(i)+(h(i+1)-h(i))*f*f*(3-2*f)};return .80+.24*g(t*2.3)+.16*g(t*7.1)-.20*Math.max(0,g(t*.8)-.72)/.28}
function kdMsTick(dt){
 const S=KD_MS;kdMsKur();const giris=kdMsGiris(),im=S.gor[giris?'giris':'secim'],dur=previewPlinth.userData.still;S.t+=dur?0:Math.min(.05,dt);S.parla=Math.max(0,S.parla-dt*.85);const p=S.parla*S.parla*(3-2*S.parla),t=S.t,or=innerWidth/innerHeight;
 S.arka.visible=!!im;S.grup.visible=!giris;previewPlinth.visible=previewShadow.visible=!giris;S.yaprak.visible=!giris&&!dur;S.korlar.visible=!dur;document.body.classList.toggle('kd-sahne',!!im);if(!im)return false;
 const u=S.arka.material.uniforms,ia=im.image.width/im.image.height;u.img.value=im;const k=1.035;if(or>ia)u.olc.value.set(1/k,ia/or/k);else u.olc.value.set(or/ia/k,1/k);
 S.yer[0]+=(S.fare[0]-S.yer[0])*Math.min(1,dt*2.2);S.yer[1]+=(S.fare[1]-S.yer[1])*Math.min(1,dt*2.2);u.kay.value.set(S.yer[0]*.0075-(giris?(1-u.olc.value.x)*.5-.016:0),-S.yer[1]*.006);u.t.value=t;u.giris.value=giris?1:0;u.parla.value=p;u.oran.value=or;
 S.mes.forEach((m,i)=>{const f=m.f=kdMsTitre(t,i*3.7+1);u.fl.value.setComponent(i,f*(1+.55*p));m.isik.intensity=(11+12*p)*f;m.isik.position.y=1.15+.05*Math.sin(t*5.3+i);m.hale.material.uniforms.k.value=.30*f+.30*p;for(const a of m.alev){const q=a.material.uniforms;q.t.value=t;q.parla.value=p;q.ton.value.copy(S.ton)}});
 for(const o of [S.M.kor,S.M.kiv]){o.uniforms.t.value=t;o.uniforms.parla.value=p}S.M.kiv.uniforms.pix.value=innerHeight*renderer.getPixelRatio()*1.75;
 for(const o of [S.korlar,S.yaprak]){o.material.uniforms.t.value=t+40;o.material.uniforms.oran.value=or}S.korlar.material.uniforms.pix.value=renderer.getPixelRatio()*Math.max(.8,innerHeight/900);
 return true}
KD_MS.ton=new THREE.Color(0,0,0);const KD_MS_TON={war:[1,.42,.12],mag:[.62,.24,1],spi:[.42,.72,1],nin:[.20,.90,.74]};
// Seçilen sınıfın rengi yalnız kabarma anında alevin dış kenarına karışır.
{const o=showPreview;showPreview=async function(){const c=wantedPreview(),yeni=c&&c!==prevCls&&c!==pendingPreviewClass;if(yeni)KD_MS.yeni=c;return o.apply(this,arguments)}}
{const o=menuCam;menuCam=function(dt){
 if(document.hidden)return;if(MENU.hidden||started)return o.apply(this,arguments);
 const S=KD_MS,ok=kdMsTick(dt);if(S.yeni&&preview&&prevCls===S.yeni){S.yeni=null;S.parla=1;S.tonH=KD_MS_TON[prevCls]}
 const h=S.tonH||[0,0,0],k=S.parla;S.ton.setRGB(h[0]*k,h[1]*k,h[2]*k);
 if(preview&&wantedPreview()){const r=o.apply(this,arguments);return r}
 if(!ok)return o.apply(this,arguments);
 // giriş ekranı ve boş yuva: karaktersiz sahne
 setupPreviewRender();ensurePreviewEnvironment();kdPreviewGrade(false);const m=1.75,d=m/.52/(2*Math.tan(THREE.MathUtils.degToRad(previewCamera.fov/2)));previewCamera.position.set(0,m*.56+.11,d);previewCamera.lookAt(0,m*.56,0);
 if(!previewPlinth.userData.still)previewPlinth.userData.relief.phase.value+=Math.min(dt,.05)*.68;renderer.setRenderTarget(null);renderer.setClearColor(0,0);renderer.info.reset();renderer.render(previewScene,previewCamera);previewDirty=true}}
// Dolgu ışıkları kısılır ki meşalenin sıcak ışığı seçilsin
function kdMsLos(){previewHemi.intensity*=.72;previewLights[0].intensity*=.80;previewLights[1].intensity*=.62;previewScene.environmentIntensity*=.72}
{const o=kdPreviewGrade;kdPreviewGrade=function(a){o(a);if(KD_MS.arka?.visible)kdMsLos()}}
window.__sahne={S:KD_MS,parla:()=>{KD_MS.parla=1},t:v=>{KD_MS.t=v}};
