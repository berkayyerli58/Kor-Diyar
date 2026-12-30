/* =================== GÖKYÜZÜ (265) ===================
   Rayleigh, Mie ve ozon saçılması ile hacimli bulutlar yarım küre haritasına çizilir. Harita dilim dilim yenilenir:
   her karede küçük bir parça hesaplanır, gökyüzü ve ırmak yansıması aynı haritayı okur. */
const KD_GOK_OKU=`uniform sampler2D uGok;
 vec4 gokOku(vec3 d){return texture2D(uGok,vec2(atan(d.x,d.z)*.15915494+.5,.006+.988*sqrt(clamp(d.y,0.,1.))));}`;
const KD_GOK_GLSL=`
 uniform vec3 gs,gv;uniform float nt,cl,tm,su,adim;
 float h1(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(h1(i),h1(i+vec3(1.,0.,0.)),f.x),mix(h1(i+vec3(0.,1.,0.)),h1(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h1(i+vec3(0.,0.,1.)),h1(i+vec3(1.,0.,1.)),f.x),mix(h1(i+vec3(0.,1.,1.)),h1(i+1.),f.x),f.y),f.z);}
 const float RE=6360.,RT=6440.;const vec3 bR=vec3(5.8e-3,13.5e-3,33.1e-3),bO=vec3(.65e-3,1.88e-3,.085e-3);const float bM=2.6e-3;
 vec3 yogun(float h){return vec3(exp(-h/8.),exp(-h/1.25),max(0.,1.-abs(h-25.)/15.));}
 float cikis(vec3 o,vec3 d,float R){float b=dot(o,d),c=dot(o,o)-R*R,q=b*b-c;return q<0.?-1.:-b+sqrt(q);}
 vec3 sonum(vec3 od){return exp(-(bR*od.x+bM*1.1*od.y+bO*od.z));}
 // Güneşten gelen ışığın bir noktaya kadar kalan payı
 vec3 gunes(vec3 o,vec3 s){float b=dot(o,s),yer=b*b-dot(o,o)+(RE-4.)*(RE-4.);if(b<0.&&yer>0.)return vec3(0.);float L=cikis(o,s,RT)/6.;vec3 od=vec3(0.);for(int i=0;i<6;i++){vec3 p=o+s*L*(float(i)+.5);od+=yogun(max(0.,length(p)-RE));}return sonum(od*L);}
 vec3 sacilma(vec3 d,out vec3 Tu){
  vec3 o=vec3(0.,RE+.12,0.);float L=cikis(o,d,RT),mu=dot(d,gv),k=.76,t=0.;vec3 od=vec3(0.),R=vec3(0.),M=vec3(0.);
  float pR=.0597*(1.+mu*mu),pM=.1194*(1.-k*k)*(1.+mu*mu)/((2.+k*k)*pow(1.+k*k-2.*k*mu,1.5));
  for(int i=0;i<14;i++){float a=(float(i)+1.)/14.,t1=L*a*a,dt=t1-t;vec3 p=o+d*(t+dt*.5);vec3 y=yogun(max(0.,length(p)-RE))*dt;od+=y*.5;vec3 T=sonum(od)*gunes(p,gs);od+=y*.5;R+=T*y.x;M+=T*y.y;t=t1;}
  Tu=sonum(od);vec3 coklu=(R*bR+M*bM)*.055;
  return 21.*su*(R*bR*pR+M*bM*pM+coklu);}
 vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
 // Yumru gürültüsü: bulutun kabarık, karnabahar gibi kenarı buradan gelir.
 float yumru(vec3 p){vec3 q=p-.5,i=floor(q);float m=1.;for(int k=0;k<8;k++){vec3 c=i+vec3(float(k-(k/2)*2),float(k/2-(k/4)*2),float(k/4));vec3 r=c+.15+.7*h3(c)-p;m=min(m,dot(r,r));}return 1.-min(1.,sqrt(m)*1.15);}
 float bulut(vec3 p,float ince){
  float y=(p.y-1.5)/2.1;if(y<0.||y>1.)return 0.;vec3 q=vec3(p.xz-vec2(.0085,.0031)*tm,p.y);
  float iri=n3(vec3(q.xy*.20,tm*.0016))*.58+n3(vec3(q.xy*.47+3.7,tm*.003))*.42;
  float bol=smoothstep(.25,.75,n3(vec3(q.xy*.045,9.))),esik=mix(.565-.10*bol,.17,cl);
  float g=smoothstep(esik,esik+mix(.27,.38,cl),iri);if(g<.01)return 0.;
  float tav=.20+.80*g,prof=smoothstep(0.,.07,y)*(1.-smoothstep(tav*.62,tav,y));float d=g*prof;if(d<.01)return 0.;d=sqrt(d);
  vec3 e=vec3(q.x,p.y*1.1,q.y);float k=yumru(e*1.9)*.62;if(ince>.5)k+=yumru(e*4.6+2.)*.26+n3(e*13.)*.12;else k+=.17;
  return clamp((d-(1.-k)*(.86-.30*cl))/(1.-(1.-k)*.80),0.,1.);}
 vec4 gokHesap(vec3 d,vec2 px){
  vec3 Tu;vec3 S=sacilma(d,Tu);float y=max(d.y,0.);
  vec3 gece=nt*mix(vec3(.034,.056,.105),vec3(.0075,.0155,.045),pow(y,.42));
  float ay=max(0.,dot(d,gv));gece+=nt*vec3(.05,.07,.105)*(pow(ay,14.)*.42+pow(ay,120.)*.8);
  // Alacakaranlıkta güneş inmişken bile gök lacivert kalır.
  S+=gece+vec3(.010,.018,.040)*(1.-nt)*(1.-smoothstep(-.02,.2,gs.y));
  float alc=smoothstep(-.10,.03,gs.y)*(1.-smoothstep(.06,.30,gs.y));S+=alc*vec3(.115,.030,.052)*exp(-pow((y-.17)/.16,2.))*(.45+.55*max(0.,dot(normalize(d.xz+1e-4),normalize(gs.xz+1e-4))));
  vec3 gri=vec3(.30,.335,.375)*(su*smoothstep(-.12,.35,gs.y)*1.5+nt*.09+.05);S=mix(S,gri*mix(1.15,.72,y),cl*.80);
  vec3 o2=vec3(0.,RE+2.2,0.),G=gunes(o2,gs)*21.*su*(1.-.80*cl)*.155*mix(vec3(1.18,.80,.74),vec3(1.),smoothstep(.02,.34,gs.y))+nt*vec3(.10,.135,.20)*(1.-.7*cl);
  vec3 amb=mix(vec3(.17,.245,.36)*smoothstep(-.14,.5,gs.y)*1.35+G*.085,gri*.85,cl*.8)+nt*vec3(.012,.018,.032)+vec3(.012,.014,.024);
  float T=1.;vec3 C=vec3(0.);
  if(d.y>.004){
   float ry=RE*d.y,t0=sqrt(ry*ry+2.*RE*1.5+2.25)-ry,t1=sqrt(ry*ry+2.*RE*3.6+12.96)-ry;
   if(t0<120.){t1=min(t1,t0+16.);float N=adim,dt=(t1-t0)/N,j=fract(52.9829189*fract(dot(px,vec2(.06711056,.00583715))));float mu=dot(d,gv);
    float faz=.34+.66*(.72*(1.-.36)/pow(1.36-1.2*mu,1.5)*.42+.28);
    for(int i=0;i<40;i++){if(float(i)>=N||T<.03)break;float t=t0+(float(i)+.5+(j-.5)*(adim>15.?.36:.10))*dt;vec3 p=d*t;p.y=length(vec3(p.x,p.y+RE,p.z))-RE;float q=bulut(p,1.);
     if(q>.004){float od=0.;vec3 l=normalize(gv+vec3(0.,.10,0.));od+=bulut(p+l*.16,0.)*.20;od+=bulut(p+l*.44,0.)*.34;od+=bulut(p+l*1.0,0.)*.62;
      float isik=exp(-od*5.2)*.78+exp(-od*1.2)*.22,toz=1.-.55*exp(-q*4.5)*(1.-max(0.,mu));float yk=clamp((p.y-1.5)/2.1,0.,1.);
      vec3 Lc=G*isik*faz*toz*2.05+amb*(.50+.72*yk);float a=1.-exp(-q*dt*9.);C+=T*a*Lc;T*=1.-a;}}
    float uz=exp(-t0*.021)*smoothstep(.004,.03,d.y);vec3 Cn=C;C=Cn*uz;T=1.-(1.-T)*uz;}
   // Yüksekte ince tüy bulutlar
   vec2 c=d.xz/(d.y+.10)*vec2(.95,.42)+tm*vec2(.0007,.0002);c.x+=n3(vec3(c*.8,2.))*1.1;float s=n3(vec3(c*vec2(1.2,4.6),1.))*.55+n3(vec3(c*vec2(2.9,11.),4.))*.30+n3(vec3(c*vec2(6.,25.),7.))*.15;
   s=smoothstep(.50,.84,s)*smoothstep(.35,.7,n3(vec3(c*.62,11.)))*smoothstep(.03,.22,d.y)*.40*(1.-cl);S=mix(S,G*.62+amb*.9,s*T);
  }
  S=S*T+C;S=1.-exp(-S*1.02);
  return vec4(pow(max(S,0.),vec3(.4545)),T);}`;
const kdGok={rt:null,mat:null,dilim:0,n:0,tam:true,son:null,boy:0};
function kdGokMat(){return kdFxM({gs:new THREE.Vector3(0,1,0),gv:new THREE.Vector3(0,1,0),nt:0,cl:0,tm:0,su:1,adim:18},KD_GOK_GLSL+`
 void main(){float v=max(0.,(u.y-.006)/.988),y=v*v,a=(u.x-.5)*6.2831853,r=sqrt(max(0.,1.-y*y));gl_FragColor=gokHesap(vec3(sin(a)*r,y,cos(a)*r),gl_FragCoord.xy);}`)}
// Gerçek güneş yüksekliği ışık yönünden ayrıdır: gölge yönü gece de çalışır, saçılma ise ufkun altını bilir.
function kdGokYon(){const U=kdGok.mat.uniforms,s=Math.sin((kdSky.phase??.25)*Math.PI*2),e=s>0?s*.86:s*.62,h=Math.cos(e);U.gs.value.set(Math.cos(kdAir.az)*h,Math.sin(e),-Math.sin(kdAir.az)*h);U.gv.value.copy(sunOff).normalize();U.nt.value=Math.min(1,kdAir.night+.35*kdAir.blue);U.cl.value=Math.min(1,kdSky.now.c+kdSky.now.f*.5);U.tm.value=(Date.now()+(typeof kdServerOffset==='number'?kdServerOffset:0))/1000%86400}
function kdGokTick(){
 const Y=Q.fxq?(Q.fxq>1||Q.tex>1?640:448):320;
 if(kdGok.boy!==Y){kdGok.rt?.dispose();kdGok.boy=Y;kdGok.rt=new THREE.WebGLRenderTarget(Y*4,Y,{type:THREE.HalfFloatType,depthBuffer:false,stencilBuffer:false,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.ClampToEdgeWrapping});kdGok.tam=true}
 kdGok.mat??=kdGokMat();const U=kdGok.mat.uniforms,N=kdGok.n=Q.fxq?48:64,k=(kdSky.phase||0)+','+(kdSky.now.c>.5);
 if(kdGok.son!=null&&Math.abs((kdSky.phase||0)-kdGok.son)>.012)kdGok.tam=true;
 if(kdGok.tam||kdGok.dilim>=N){kdGok.dilim=0;kdGokYon();kdGok.son=kdSky.phase||0}
 U.adim.value=Q.fxq>1?26:Q.fxq?20:15;
 const auto=renderer.autoClear,su=renderer.shadowMap.needsUpdate,rt=kdGok.rt,W=rt.width,n=kdGok.tam?N:1,x0=Math.floor(W*kdGok.dilim/N),x1=Math.floor(W*(kdGok.dilim+n)/N);
 renderer.autoClear=false;rt.scissorTest=true;rt.scissor.set(x0,0,x1-x0,rt.height);kdFxDraw(kdGok.mat,rt);renderer.setRenderTarget(null);renderer.autoClear=auto;renderer.shadowMap.needsUpdate=su;
 kdGok.dilim+=n;kdGok.tam=false;return rt.texture}
// Son görüntü: haritaya güneş, ay ve yıldız eklenir. Harita sRGB değer taşır; w bulutun geçirdiği ışıktır.
const KD_GOK_SON=KD_GOK_OKU+(KD_YN?`
 vec4 gokYum(vec3 d){vec2 c=vec2(atan(d.x,d.z)*.15915494+.5,.006+.988*sqrt(clamp(d.y,0.,1.))),e=1.15/vec2(textureSize(uGok,0));vec4 s=texture2D(uGok,c)*.25;s+=(texture2D(uGok,c+vec2(e.x,0.))+texture2D(uGok,c-vec2(e.x,0.))+texture2D(uGok,c+vec2(0.,e.y))+texture2D(uGok,c-vec2(0.,e.y)))*.125;s+=(texture2D(uGok,c+e)+texture2D(uGok,c-e)+texture2D(uGok,c+vec2(e.x,-e.y))+texture2D(uGok,c+vec2(-e.x,e.y)))*.0625;return s;}`:'\n vec4 gokYum(vec3 d){return gokOku(d);}')+`
 vec3 gokH3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
 float gokN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gokH3(vec3(i,1.)).x,gokH3(vec3(i+vec2(1.,0.),1.)).x,f.x),mix(gokH3(vec3(i+vec2(0.,1.),1.)).x,gokH3(vec3(i+1.,1.)).x,f.x),f.y);}
 // Ufuktaki uzak sıradağlar: üç katman, karlı zirve, mesafeyle göğe karışan mavi.
 float dagN(vec2 p){return 1.-abs(gokN(p)*2.-1.);}
 float dagH(vec2 a,float k){vec2 p=a*(2.3+k*1.9)+k*17.;float h=dagN(p);return h*h*.52+dagN(p*2.3+3.)*.27+dagN(p*5.1)*.13+dagN(p*11.)*.08;}
 vec4 daglar(vec3 d,vec3 s,vec3 gun,float ge,float kap,vec3 ufuk,vec3 gk){
  vec4 o=vec4(gk,0.);if(d.y>.30||d.y<-.02)return o;vec2 a=normalize(d.xz);float y=d.y/length(d.xz);
  for(int i=0;i<3;i++){float k=float(i),H=(i==0?.105:i==1?.075:.050)+(i==0?.185:i==1?.115:.085)*dagH(a,k)*(.55+.9*gokN(a*1.6+k*5.+2.))-.03;if(y>H)continue;
   vec2 e=vec2(a.y,-a.x)*.012;float f=(H-y),yam=dagH(a+e,k)-dagH(a-e,k);
   vec2 q=vec2(dot(a,vec2(.8,.6)),dot(a,vec2(-.6,.8)))*(22.+k*9.)+vec2(y*31.,-y*17.);float oluk=dagN(q)*.6+dagN(q*2.1+vec2(y*40.,4.))*.4;
   float yan=dot(normalize(vec2(e)),normalize(s.xz+1e-4)),isik=clamp(.46-yam*yan*3.4+(oluk-.5)*.75+.12*s.y,0.,1.);
   float kar=smoothstep(.030,.0,f-(oluk-.35)*.055)*(i==2?0.:1.)*smoothstep(i==0?.11:.135,i==0?.17:.20,H);
   vec3 kaya=mix(vec3(.23,.30,.30),vec3(.34,.40,.38),oluk)*(i==2?vec3(.80,1.02,.80):vec3(1.)),c=mix(kaya,vec3(.90,.94,1.),kar);
   float gz=max(gun.r,.0)*(1.-.75*kap);vec3 L=vec3(.42,.52,.66)*(.24+.76*max(gun.r,.05))*(1.-.55*ge)+gun*isik*.95*(1.-.75*kap)+vec3(.13,.18,.28)*ge*(.4+isik);
   float uz=(i==0?.62:i==1?.46:.30)+.30*exp(-max(0.,y)*26.)+.25*kap;c=mix(c*L,ufuk*mix(vec3(1.),vec3(.80,.91,1.05),clamp(gun.b*1.2,0.,1.)),clamp(uz,0.,.97));
   float kn=smoothstep(0.,.0016,f);o=vec4(mix(o.rgb,c,kn),max(o.a,kn));}
  return o;}
 vec3 gokSon(vec3 d,vec3 s,vec3 gun,float ge,float kap,float tm){
  vec4 m=gokYum(d);vec3 c=m.rgb;vec4 dag=daglar(d,s,gun,ge,kap,gokOku(vec3(d.x,.006,d.z)).rgb,c);if(dag.a>.995)return dag.rgb;float T=m.a,mu=dot(d,s),ac=acos(clamp(mu,-1.,1.));
  float disk=1.-smoothstep(.0105,.0135,ac),hale=exp(-ac*ac*2600.)*.42+exp(-ac*26.)*.30+exp(-ac*7.)*.09;
  c=1.-(1.-c)*(1.-clamp(gun*(1.-ge)*(1.-kap)*(disk*1.2+hale*(.35+.65*T))*(.25+.75*T),0.,1.));
  if(ge>.02){float uf=smoothstep(.0,.22,d.y)*T*ge*(1.-kap);
   if(uf>.003){float kus=exp(-pow(dot(d,normalize(vec3(.42,.38,-.82)))/.20,2.)),sis=gokN(d.xz*7.+d.y*5.)*.6+gokN(d.xz*17.-d.y*9.)*.4;c+=uf*kus*(.25+sis)*vec3(.050,.056,.085)*.9;
    for(int k=0;k<2;k++){float O=k==0?95.:210.;vec3 p=d*O,i=floor(p);vec3 h=gokH3(i+float(k)*17.);float var=step(k==0?.945:.915-.05*kus,h.x);if(var>0.){vec3 q=(i+.25+.5*gokH3(i+5.));float r=length(cross(d,normalize(q)))*O;float g=(k==0?1.:.55)*pow(h.y,3.)+.10,tit=.80+.20*sin(tm*(1.6+3.*h.z)+h.x*90.);
     c+=uf*g*tit*mix(vec3(.72,.82,1.),vec3(1.,.90,.74),h.z)*exp(-r*r*(k==0?52.:38.));}}}
   float R=.0245,q=ac/R;vec3 ayak=vec3(0.);if(q<1.){vec3 e=normalize(cross(s,vec3(0.,1.,0.))),f=cross(e,s);vec2 a=vec2(dot(d,e),dot(d,f))/R;float z=sqrt(max(0.,1.-dot(a,a)));float leke=smoothstep(.40,.72,gokN(a*1.7+4.)*.62+gokN(a*4.1)*.38),kr=gokN(a*9.)*.10;ayak=vec3(.95,.955,.93)*(.99-.30*leke-kr)*(.60+.40*z);}
   float ka=(1.-smoothstep(.94,1.,q))*ge*T;c=mix(c,ayak,ka);c+=ge*(1.-kap)*(1.-ka)*vec3(.40,.47,.60)*(exp(-ac*34.)*.34+exp(-ac*9.)*.10)*(.3+.7*T);}
  return dag.a>0.?mix(c,dag.rgb,dag.a):c;}`;

function kdGokGun(O){const a=kdAir,k=a.day+a.dusk;O.gun.value.setRGB(1,.90-.20*a.dusk,.74-.42*a.dusk).multiplyScalar(k);O.ge.value=Math.min(1,a.night+.45*a.blue)}
const kdVadiSis=()=>{const a=kdAir,f=kdSky.phase??.25,sabah=f<.25||f>.93?1:0;return Math.min(1,a.dusk*(sabah?.95:.34)+(sabah?.22*Math.max(0,1-f/.13)*a.day:0)+a.night*.26+a.blue*.30+a.rain*.18)*(1-.4*a.cloud)};
