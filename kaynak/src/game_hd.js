/* =================== HD GÖRÜNTÜ ===================
   Dünya kendi hedefine çizilir (derinlik de okunabilsin diye), sonra tek geçişte birleştirilir:
   temas gölgesi (yarım çözünürlük), gökyüzü, hava derinliği, parlama, renk ve keskinlik.
   Hedef, ekranla aynı ton ve renk uzayında çizilir; böylece büyü ve yetenek renkleri değişmez. */
const kdHd={rt:null,ao:[],w:0,h:0,sun:new THREE.Vector3(),v:new THREE.Vector3(),day:1,dusk:0};
const kdHdOn=()=>!!(Q.fxq||Q.ao)&&!KD_LAB&&!kdHd.bad;
// İlk karede ekran kartı hata verirse eski, doğrudan çizime dönülür.
function kdHdCheck(){if(kdHd.ok)return;const g=renderer.getContext(),e=g.getError();if(e){kdHd.bad=e;console.warn('HD görüntü desteklenmedi, düz çizim kullanılıyor: '+e);kdHdFree()}else kdHd.ok=1}
function kdHdFree(){kdHd.rt?.depthTexture?.dispose();kdHd.rt?.dispose();kdHd.ao.forEach(r=>r.dispose());kdHd.rt=null;kdHd.ao=[];kdHd.w=0}
function kdHdTarget(){
 if(!started||!kdHdOn()){if(kdHd.rt)kdHdFree();return null}
 const s=renderer.getDrawingBufferSize(kdHd.sz??=new THREE.Vector2()),aa=kdGfxLive.aa?4:0;
 if(kdHd.rt&&kdHd.w===s.x&&kdHd.h===s.y&&kdHd.rt.samples===aa)return kdHd.rt;
 if(!kdHd.ok){const g=renderer.getContext();for(let i=0;i<20&&g.getError();i++);}
 kdHdFree();kdHd.w=s.x;kdHd.h=s.y;
 const d=new THREE.DepthTexture(s.x,s.y,THREE.UnsignedIntType);d.minFilter=d.magFilter=THREE.NearestFilter;
 const r=kdHd.rt=new THREE.WebGLRenderTarget(s.x,s.y,{samples:aa,depthTexture:d,depthBuffer:true,stencilBuffer:false,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
 r.texture.internalFormat='RGBA8';r.texture.colorSpace=THREE.SRGBColorSpace;r.isXRRenderTarget=true;
 if(Q.ao){const o={depthBuffer:false,stencilBuffer:false,generateMipmaps:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter},W=Math.max(1,s.x>>1),H=Math.max(1,s.y>>1);kdHd.ao=[new THREE.WebGLRenderTarget(W,H,o),new THREE.WebGLRenderTarget(W,H,o)]}
 return r}
const KD_HD_GLSL=`uniform sampler2D dep;uniform vec4 pj;
 float lz(vec2 q){float d=texture2D(dep,q).r;return pj.z*pj.w/(pj.w-d*(pj.w-pj.z));}
 vec3 vp(vec2 q,float z){return vec3((q*2.-1.)*pj.xy*z,-z);}`;
// R: köşe karanlığı, G: güneşe doğru kısa temas gölgesi, BA: derinlik (bulanıklaştırma sınırı için)
const kdHdAo=(N,M)=>kdFxM({dep:null,pj:new THREE.Vector4(),px:new THREE.Vector2(),sv:new THREE.Vector3(),sk:1,H:720},KD_HD_GLSL+`uniform vec2 px;uniform vec3 sv;uniform float sk,H;
 vec2 pk(float z){float a=clamp(z/200.,0.,1.)*255.;return vec2(floor(a)/255.,fract(a));}
 // Örnek noktası tam çözünürlükteki pikselin ortasına oturtulur; yarım çözünürlükte sınıra düşerse düz zeminde yatay çizgi oluşur.
 vec2 ort(vec2 q){return(floor(q/px+.25)+.5)*px;}
 void main(){vec2 uu=u;vec2 u=ort(uu);float z=lz(u);if(z>95.){gl_FragColor=vec4(1.,1.,1.,1.);return;}
  vec3 P=vp(u,z);vec2 e=px;float zl=lz(u-vec2(e.x,0.)),zr=lz(u+vec2(e.x,0.)),zd=lz(u-vec2(0.,e.y)),zt=lz(u+vec2(0.,e.y));
  vec3 dx=abs(zl-z)<abs(zr-z)?P-vp(u-vec2(e.x,0.),zl):vp(u+vec2(e.x,0.),zr)-P,dy=abs(zd-z)<abs(zt-z)?P-vp(u-vec2(0.,e.y),zd):vp(u+vec2(0.,e.y),zt)-P;
  vec3 n=normalize(cross(dx,dy));vec2 fp=floor(gl_FragCoord.xy);float ig=fract(52.9829189*fract(dot(fp,vec2(.06711056,.00583715)))),a=ig*6.2832,o=0.;
  const float R=1.15;float rp=min(R*H/(2.*pj.y*z),H*.16);
  for(int i=0;i<${N};i++){float t=(float(i)+.35+.6*ig)/${N}.;vec2 q=u+vec2(cos(a),sin(a))*t*t*rp*vec2(px.x/px.y,1.)/H;a+=2.399963;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;
   q=ort(q);float sz=lz(q);vec3 v=vp(q,sz)-P;float vv=dot(v,v),vn=dot(v,n)-.012-.0035*z;float f=max(0.,1.-vv/(R*R));o+=f*f*max(0.,vn)/sqrt(vv+.0025);}
  float ao=clamp(1.-o*(2.35/${N}.)*1.35,0.,1.);ao=mix(ao,1.,smoothstep(45.,90.,z));
  float c=1.,eg=min(.2,.6*max(min(abs(zl-z),abs(zr-z)),min(abs(zd-z),abs(zt-z))));
  if(sk>.02&&z<42.&&dot(n,sv)>.03){float L=.42+.012*z,j=.5+.5*ig;for(int i=1;i<=${M};i++){vec3 p=P+n*(.012+.0016*z)+sv*L*(float(i)-j)/${M}.;if(p.z>-.3)break;vec2 q=p.xy/(-p.z*pj.xy)*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)break;float d=-p.z-lz(q);if(d>.018+.0012*z+eg&&d<.34){c=float(i)/${M}.*.45;break;}}c=mix(c,1.,smoothstep(26.,42.,z));}
  gl_FragColor=vec4(ao,c,pk(z));}`);
const kdHdBlur=kdFxM({t:null,d:new THREE.Vector2()},`uniform sampler2D t;uniform vec2 d;float uz(vec4 s){return(s.b*255.+s.a)/255.*200.;}
 void main(){vec4 c=texture2D(t,u);float z=uz(c),w=.30;vec2 s=c.rg*w;for(int i=1;i<4;i++){float g=i==1?.24:i==2?.15:.08;for(int k=-1;k<2;k+=2){vec4 q=texture2D(t,u+d*float(i*k));float b=g*max(0.,1.-abs(uz(q)-z)/(.05+.035*z));s+=q.rg*b;w+=b;}}gl_FragColor=vec4(s/w,c.ba);}`);
const KD_HD_YENI=(()=>{try{return localStorage.getItem('kut_gorunum')==='klasik'?0:1}catch(_){return 1}})();
const kdHdOut=kdFxM({t:null,b:null,r:null,ao:null,dep:null,pj:new THREE.Vector4(),px:new THREE.Vector2(),camXZ:new THREE.Vector2(),uUf:new THREE.Vector2(1e6,2e6),ap:new THREE.Vector2(1,1),rc:new THREE.Color(1,.86,.62),rk:0,bk:0,rich:0,aon:0,sv:new THREE.Vector3(),cw:new THREE.Matrix3(),cy:0,gy:0,fd:.004,fc:new THREE.Color(),sky:0,day:1,dusk:0,blue:0,flash:0,cl:0,tm:0,sk:1,hz:0,yn:KD_HD_YENI,nes:KD_YN?1:0,ssr:0,sis:0,uGok:null,gun:new THREE.Color(1,1,1),ge:0},KD_HD_GLSL+KD_GOK_SON+`
 uniform vec3 gun;uniform float ge,ssr,sis,nes;
 uniform sampler2D t,b,r,ao;uniform vec2 px,ap,camXZ,uUf;uniform vec3 rc,sv,fc;uniform mat3 cw;uniform float yn,rk,bk,rich,aon,cy,gy,fd,sky,day,dusk,blue,flash,cl,tm,sk,hz;
 float h2(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
 float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
 float fb(vec2 p){return n2(p)*.5+n2(p*2.1+7.)*.26+n2(p*4.3+3.)*.14+n2(p*9.1)*.10;}
 float uz(vec4 s){return(s.b*255.+s.a)/255.*200.;}
 // Gökyüzü game_gok.js'te hesaplanan haritadan okunur; güneş, ay ve yıldız burada eklenir.
 vec3 gok(vec3 d){return min(vec3(1.),gokSon(d,cw*sv,gun,ge,cl,tm)+vec3(.26,.29,.32)*flash*(1.-gokOku(d).a));}
 // Bulut gölgesi: rüzgârla kayan yumuşak lekeler, yalnız güneş varken.
 float bgol(vec2 p){p=p*.0052-vec2(.0085,.0031)*tm*.42;return smoothstep(.47,.66,n2(p)*.62+n2(p*2.3+5.)*.28+n2(p*5.1)*.10);}
 // Ekran uzayı yansıması yalnız ırmak pikselinde yürür: köprü, ağaç, kıyı ve kaya suya düşer.
 vec4 suYan(vec3 wd,vec3 P,vec2 w,float z){
  float ka=1./(1.+z*.035);vec2 e=vec2(n2(w*1.7+tm*vec2(.3,.9))-.5,n2(w*1.9+9.-tm*vec2(.5,.8))-.5)*.075*ka+vec2(n2(w*.45+tm*.35)-.5,n2(w*.5+4.-tm*.3)-.5)*.05;
  vec3 N=normalize(vec3(e.x,1.,e.y)),R=reflect(wd,N);R.y=abs(R.y);vec3 V=normalize(R*cw);float f=pow(1.-clamp(dot(-wd,N),0.,1.),5.),t0=0.,t1=.35+z*.012;vec2 q=vec2(0.);float ok=0.;
  for(int i=0;i<22;i++){vec3 p=P+V*t1;if(p.z>-.2)break;q=p.xy/(-p.z*pj.xy)*.5+.5;if(q.x<0.||q.x>1.||q.y>1.||q.y<0.)break;float d=lz(q),g=-p.z-d;
   if(g>.04&&g<1.2+t1*.35&&d<pj.w*.6){for(int k=0;k<4;k++){float m=(t0+t1)*.5;p=P+V*m;q=p.xy/(-p.z*pj.xy)*.5+.5;if(-p.z-lz(q)>.04)t1=m;else t0=m;}ok=1.;break;}
   t0=t1;t1*=1.33;}
  vec2 k=smoothstep(vec2(0.),vec2(.09),q)*smoothstep(vec2(0.),vec2(.09,.05),1.-q);return vec4(texture2D(t,clamp(q,0.,1.)).rgb,ok*k.x*k.y*(.05+.93*f));}
 void main(){vec3 c=texture2D(t,u).rgb;float raw=texture2D(dep,u).r,z=pj.z*pj.w/(pj.w-raw*(pj.w-pj.z));vec3 vd=vp(u,1.);vec3 wd=normalize(cw*vd);
  if(rich>0.){vec3 a1=texture2D(t,u+vec2(px.x,0.)).rgb,a2=texture2D(t,u-vec2(px.x,0.)).rgb,a3=texture2D(t,u+vec2(0.,px.y)).rgb,a4=texture2D(t,u-vec2(0.,px.y)).rgb,mn=min(c,min(min(a1,a2),min(a3,a4))),mx=max(c,max(max(a1,a2),max(a3,a4)));
   vec3 am=sqrt(clamp(min(mn,1.-mx)/max(mx,.02),0.,1.))*(-.105*rich)*(1.-.45*nes);c=clamp((c+(a1+a2+a3+a4)*am)/(1.+4.*am),0.,1.);}
  if(ssr>.5&&sky>.5&&raw<.99999&&wd.y<0.){vec3 W=vec3(camXZ.x,cy,camXZ.y)+wd*length(vd)*z;float sv_=W.z<-200.?19.2:1.4;
   if((W.z<-200.||W.z>-140.)&&abs(W.y-sv_)<.06+z*.0016&&abs(W.x-155.-28.*sin(W.z*.008)-12.*sin(W.z*.021+.4))<32.){vec4 y=suYan(wd,vp(u,z),W.xz,z);c=mix(c,y.rgb*.93,y.a);}}
  if(raw>=.99999){if(sky>.5)c=gok(wd);}
  else{float fog=exp(-fd*fd*z*z),lum=dot(c,vec3(.3,.59,.11));
   if(aon>.5){vec2 q=u/(2.*px)-.5,f=fract(q),i=(floor(q)+.5)*2.*px;float W=0.;vec2 A=vec2(0.);
    for(int k=0;k<4;k++){vec2 o=vec2(float(k-(k/2)*2),float(k/2));vec4 s=texture2D(ao,i+o*2.*px);float w=(o.x>.5?f.x:1.-f.x)*(o.y>.5?f.y:1.-f.y)*(.002+max(0.,1.-abs(uz(s)-z)/(.06+.05*z)));A+=s.rg*w;W+=w;}
    A/=W;float g=fog*(1.-smoothstep(.80,1.,lum)*.8);vec3 k=A.r*mix(vec3(1.),vec3(1.)+c*(1.-A.r)*.55,.8);k=pow(k,vec3(.86));
    c*=mix(vec3(1.),k,g);c*=mix(vec3(1.),vec3(.60,.63,.70),(1.-A.g)*g*sk);}
   if(sky>.5){vec2 g=camXZ+wd.xz*length(vd)*z;c*=1.-.30*bgol(g)*day*(1.-cl)*fog*fog;}
   if(hz>0.){float s=max(0.,dot(wd,cw*sv)),far=1.-exp(-z*.0052);vec3 in_=mix(mix(vec3(.50,.60,.72),vec3(.63,.62,.68),dusk),mix(vec3(.96,.86,.66),vec3(.97,.79,.59),dusk),pow(s,5.))*max(.16,max(day,dusk*.9));
    if(sky>.5){vec4 uf=gokOku(vec3(wd.x,.008,wd.z));in_=mix(uf.rgb,vec3(.50,.64,.80)*(day+.25*dusk)+uf.rgb*(1.-day-.25*dusk),.42+.24*day);}
    c=mix(c,in_,far*far*(.24-.06*day*(1.-cl)+.24*pow(s,4.))*hz);
    float y=cy+wd.y*length(vd)*z,low=(1.-exp(-z*.012))*exp(-max(0.,y-gy+1.)/5.5);if(sky>.5)low=0.;if(sky>.5&&cl>.15&&z>12.){
     vec2 ground=wd.xz*length(vd)*z;
     low*=.72+.56*n2((ground+camXZ)*.026+vec2(tm*.011,0.));
    }
    c=mix(c,fc*1.12,(1.-.4*nes)*low*(.10+.26*(1.-day))*hz*smoothstep(9.,32.,z));}
   // Vadi sisi: ırmak düzlüğünde toplanır, sabah belirgin, gece ince; güneşe doğru ışır.
   if(sis>.01){vec3 W=vec3(camXZ.x,cy,camXZ.y)+wd*length(vd)*z;vec2 g=W.xz;float no=.45+.75*n2(g*.017+vec2(tm*.010,tm*.004))*(.6+.6*n2(g*.049-tm*.012)),kal=(1.-exp(-max(0.,z-14.)*.0085))*exp(-max(0.,W.y-4.)/7.5)*sis*no;
    vec4 uf=gokOku(vec3(wd.x,.02,wd.z));vec3 sr=mix(uf.rgb,vec3(1.,.88,.72),.62*dusk)+gun*pow(max(0.,dot(wd,cw*sv)),6.)*.22;c=mix(c,min(sr,vec3(1.)),clamp(kal,0.,.72));}
   // Sisle tamamen kapanan uzaklık (dağ perdesi) gökyüzüne karışır.
   // Ufuk pusu: yatay uzaklıkla artar; yüksek dağların silueti hafifçe kalır.
   if(sky>.5&&uUf.x<1e5){float hd=length(wd.xz)*length(vd)*z,wy=cy+wd.y*length(vd)*z,u_=clamp((hd-uUf.x)/(uUf.y-uUf.x),0.,1.);u_=u_*u_*(3.-2.*u_);u_*=1.-.36*smoothstep(26.,80.,wy-gy)*smoothstep(uUf.y,uUf.y*1.25,hd);if(u_>0.){vec3 H=vec3(0.),yn_=normalize(vec3(wd.x,0.,wd.z));float wt=0.;for(int i=0;i<6;i++){float q=float(i)*1.0472+.3;vec3 g_=normalize(vec3(cos(q),.24,sin(q)));float w=pow(.55+.45*dot(g_,yn_),3.);H+=gokOku(g_).rgb*w;wt+=w;}H/=wt;float l_=dot(H,vec3(.2126,.7152,.0722));H=mix(vec3(l_),H,.85);H+=gun*pow(max(0.,dot(wd,cw*sv)),5.)*.10;H=mix(H,gok(wd),smoothstep(.05,.17,wd.y));c=mix(c,min(H,vec3(1.)),u_);}}
   if(sky>.5){float k=smoothstep(.90,.992,1.-fog);if(k>0.)c=mix(c,gok(wd),k);}}
  if(sky>.5){
   float luma=dot(c,vec3(.2126,.7152,.0722));
   c=mix(vec3(luma),c,1.+.115*yn-.095*nes);
   c=mix(c,c*c*(3.-2.*c),(.20-.13*nes)*yn*(.4+.6*day));
   // Yeni Nesil: gölge soğuk, ışık sıcak; doygun kırmızı ve sarı yeşil geri çekilir.
   if(nes>.5){float mx=max(c.r,max(c.g,c.b)),st=mx-min(c.r,min(c.g,c.b));c=mix(c,vec3(luma)+(c-vec3(luma))*.80,smoothstep(.34,.75,st));c+=vec3(-.006,.001,.012)*(1.-smoothstep(0.,.42,luma))*day+vec3(.012,.006,-.008)*smoothstep(.45,.9,luma)*(day+dusk);}
  }else{
  float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c=mix(c,c*c*(3.-2.*c),.05+.19*day);c+=vec3(.018,.006,-.014)*smoothstep(.35,.9,l)-vec3(.010,.002,-.014)*(1.-smoothstep(0.,.35,l))*step(.01,l);
  // Yeni renk: sarı-kahve örtüyü çeker, gölgeyi soğutur, orta tonları açar; ten ve ateş sıcak kalır.
  if(yn>.5){float L=dot(c,vec3(.3,.59,.11)),mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),st=mx-mn;
   vec3 n=c*vec3(.965,1.,1.085);n=mix(n,vec3(L)*vec3(.93,1.,1.10),.16*(1.-smoothstep(.18,.45,st)));
   n+=vec3(-.010,.002,.020)*(1.-smoothstep(.0,.38,L));n=pow(max(n,0.),vec3(.90));n=mix(n,n*n*(3.-2.*n),.42);
   c=mix(vec3(dot(n,vec3(.3,.59,.11))),n,1.10);}
  }
  vec3 g=bk>0.?texture2D(b,u).rgb*bk:vec3(0.);if(rk>0.)g+=texture2D(r,u).r*rc*rk;c=1.-(1.-clamp(c,0.,1.))*(1.-clamp(g,0.,1.));
  vec2 q=u-.5;c*=1.-dot(q,q)*mix(.26,.12,nes);c+=(h2(gl_FragCoord.xy+fract(tm)*61.)-.5)/255.;gl_FragColor=vec4(c,1.);}`);
kdHd.out=kdHdOut;let kdHdAoM=null,kdHdAoQ=0;
const kdHdOut_=()=>!(typeof znOn!=='undefined'&&znOn),kdHdYel=()=>kdHdOut_()&&!(typeof skBase!=='undefined'&&skBase.on)&&!(typeof ayBase!=='undefined'&&ayBase.on);
function kdHdPost(rt){
 kdFxSize();const [a,b,c,d]=kdFxP.rt,auto=renderer.autoClear,su=renderer.shadowMap.needsUpdate,{w,h}=kdHd,px=[1/w,1/h];renderer.autoClear=false;
 const ty=Math.tan(camera.fov*Math.PI/360),pj=[ty*camera.aspect,ty,camera.near,camera.far],out=kdHdOut_(),L=csm?csm.lights[0]:sun;
 const sv=kdHd.sun.copy(csm?csm.lightDirection:sunOff).normalize();if(csm)sv.negate();const wsun=kdHd.v.copy(sv);sv.transformDirection(camera.matrixWorldInverse);
 const O=kdHdOut.uniforms,sunK=out&&L?clamp(L.intensity/2.2,0,1):0;
 if(Q.ao&&kdHd.ao.length){
  if(!kdHdAoM||kdHdAoQ!==Q.ao){kdHdAoM?.dispose();kdHdAoQ=Q.ao;kdHdAoM=Q.ao>1?kdHdAo(16,14):kdHdAo(9,9)}
  const U=kdHdAoM.uniforms;U.dep.value=rt.depthTexture;U.pj.value.set(...pj);U.px.value.set(...px);U.sv.value.copy(sv);U.sk.value=sunK;U.H.value=h;
  kdFxDraw(kdHdAoM,kdHd.ao[0]);const B=kdHdBlur.uniforms;B.t.value=kdHd.ao[0].texture;B.d.value.set(2/w,0);kdFxDraw(kdHdBlur,kdHd.ao[1]);B.t.value=kdHd.ao[1].texture;B.d.value.set(0,2/h);kdFxDraw(kdHdBlur,kdHd.ao[0]);
  O.ao.value=kdHd.ao[0].texture;O.aon.value=1}else O.aon.value=0;
 let rk=0;
 if(Q.fxq){
  kdFxBright.uniforms.t.value=rt.texture;kdFxBright.uniforms.px.value.set(...px);kdFxDraw(kdFxBright,a);
  const U=kdFxBlur.uniforms,bl=(s,t,x,y)=>{U.t.value=s.texture;U.d.value.set(x/s.width,y/s.height);kdFxDraw(kdFxBlur,t)};bl(a,c,1,0);bl(c,d,0,1);bl(d,c,1.7,0);bl(c,d,0,1.7);
  if(Q.fxq>1&&out&&L){const v=wsun,f=camera.getWorldDirection(kdHd.v2??=new THREE.Vector3()).dot(v);
   if(f>.05&&L.intensity>.25){v.multiplyScalar(500).add(camera.position).project(camera);const off=Math.max(Math.abs(v.x),Math.abs(v.y));rk=clamp((1.9-off)/.9,0,1)*clamp((f-.05)*2.4,0,1)*clamp(L.intensity/2.4,.2,1)*.62;
    if(rk>.01){kdFxRay.uniforms.t.value=a.texture;kdFxRay.uniforms.s.value.set(v.x*.5+.5,v.y*.5+.5);kdFxRay.uniforms.k.value=1;kdFxDraw(kdFxRay,b);bl(b,c,1,0)}else rk=0}}}
 O.t.value=rt.texture;O.b.value=d?.texture||null;O.r.value=c?.texture||null;O.dep.value=rt.depthTexture;O.pj.value.set(...pj);O.px.value.set(...px);if(L)O.rc.value.copy(L.color);O.rk.value=kdHdYel()?rk*(1-kdAir.cloud)*(kdAir.day+kdAir.dusk):rk;O.bk.value=Q.fxq?(Q.fxq>1?.58:.42)*(kdHdYel()?.78:1):0;O.rich.value=Q.fxq>1?1:.75;
 O.sv.value.copy(sv);O.cw.value.setFromMatrix4(camera.matrixWorld);O.cy.value=camera.position.y;O.gy.value=P.y||0;O.fd.value=scene.fog?.density||0;if(scene.fog)O.fc.value.copy(scene.fog.color).convertLinearToSRGB();
 const W=typeof kdSky!=='undefined'?kdSky.now:{c:0,f:0},yel=kdHdYel();O.camXZ.value.set(camera.position.x,camera.position.z);O.blue.value=yel?kdAir.blue:0;O.flash.value=yel?kdSky.flash:0;O.sky.value=yel?1:0;O.sis.value=yel?kdVadiSis():0;O.ssr.value=yel&&Q.det&&Q.fxq?1:0;if(yel){O.uGok.value=kdGok.rt?.texture||null;kdGokGun(O)}O.day.value=kdHd.day;O.dusk.value=kdHd.dusk;O.cl.value=Math.min(1,W.c+W.f*.6);O.tm.value=now%10000;O.sk.value=sunK*(1-.8*W.c);O.hz.value=out&&Q.fxq?(yel?1:.6)*(1-.5*W.f):0;
 kdFxDraw(kdHdOut,null);kdHdCheck();renderer.autoClear=auto;renderer.shadowMap.needsUpdate=su;
}
/* ---- ışık: daha güçlü güneş, daha sıcak akşam, daha mavi gece ---- */
{const old=kdTickSky;kdTickSky=function(dt){old(dt);kdHd.day=kdAir.day;kdHd.dusk=kdAir.dusk}}

/* =================== YAKIN DETAY ===================
   Tek 256 piksellik doku: RG kumaş dokuması, BA metal çiziği (eğim). Uzakta mip ortalaması sıfıra iner, titremez. */
let kdDetTex=null;const kdDrizzle={value:new THREE.Vector3()},kdWet={value:0},kdDetSun={value:new THREE.Vector3(0,1,0)};
function kdDetMap(){
 if(kdDetTex)return kdDetTex;const N=256,A=new Float32Array(N*N),B=new Float32Array(N*N);let s=9;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*32,v=y/N*32,o=(Math.floor(u)+Math.floor(v))%2,f=u%1-.5,g=v%1-.5;A[y*N+x]=(o?Math.cos(f*3.1)*(1-g*g*2.2):Math.cos(g*3.1)*(1-f*f*2.2))*.75+(r()-.5)*.34}
 for(let i=0;i<N*N;i++)B[i]=(r()-.5)*.24;
 for(let k=0;k<230;k++){let x=r()*N,y=r()*N;const a=(r()-.5)*1.1+(r()<.25?1.57:0),L=14+r()*90,d=(r()<.7?-1:1)*(.25+r()*.75);for(let i=0;i<L;i++){x+=Math.cos(a);y+=Math.sin(a);const w=Math.sin(Math.PI*i/L)*d,j=((y&255)*N)+(x&255);B[j]+=w;B[((y+1&255)*N)+(x&255)]+=w*.4}}
 const D=new Uint8Array(N*N*4),at=(M,x,y)=>M[(y&255)*N+(x&255)];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const j=(y*N+x)*4;D[j]=128+clamp((at(A,x-1,y)-at(A,x+1,y))*62,-127,127);D[j+1]=128+clamp((at(A,x,y-1)-at(A,x,y+1))*62,-127,127);D[j+2]=128+clamp((at(B,x-1,y)-at(B,x+1,y))*70,-127,127);D[j+3]=128+clamp((at(B,x,y-1)-at(B,x,y+1))*70,-127,127)}
 const t=kdDetTex=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=Math.min(8,ANISO);t.needsUpdate=true;return t}
function kdPatch(m,key,fn){const p=m.onBeforeCompile,k=m.customProgramCacheKey.call(m);m.onBeforeCompile=(sh,r)=>{p?.call(m,sh,r);fn(sh)};m.customProgramCacheKey=()=>k+'|'+key;return m}
const kdSub=(sh,part,a,b)=>{const s=sh[part];if(s.includes(a))sh[part]=s.replace(a,b)};
// Göz merkezleri: karakter modelinin kendi koordinatında ölçüldü (metre).
const KD_EYES={spirit:[-.027,.030,1.529,.070],mage:[-.030,.031,1.767,.075],warrior:[-.027,.031,1.511,.0686],ninja:[-.031,.031,1.611,.095]};
function kdRainResponse(name,metal){
 const v=THREE.Vector3;
 if(metal>.55||/steel|iron|metal/i.test(name))return new v(.16,.04,.85);
 if(/wood|timber|plank|bark/i.test(name))return new v(.49,.16,.24);
 if(/grass|moss|leaf/i.test(name))return new v(.55,.09,.18);
 if(/soil|dirt|mud|sand|earth/i.test(name))return new v(.54,.33,.22);
 if(/roof|tile/i.test(name))return new v(.23,.16,.73);
 if(/cloth|fabric|silk/i.test(name))return new v(.67,.08,.10);
 return new v(.28,.24,.58);
}
function kdDetail(m){
 const kind=m?.userData?.kdKind;if(!kind||!Q.det||m.userData.kdDet||!m.isMeshStandardMaterial)return m;m.userData.kdDet=1;
 const head=m.userData.kdHead,E=KD_EYES[head],rep=(m.userData.kdRep||26).toFixed(1),H0=head?({spirit:1.39,mage:1.61,warrior:1.365,ninja:1.46})[head]:0;
 return kdPatch(m,'det:'+kind+(head||'')+rep,sh=>{
  sh.uniforms.kdDrizzle=kdDrizzle;sh.uniforms.kdDT={value:kdDetMap()};sh.uniforms.kdResponse={value:kdRainResponse(m.userData.kdSurface||m.name,m.metalness)};sh.uniforms.kdWet=m.userData.kdDryTimber?{value:0}:kdWet;
  if(E){kdSub(sh,'vertexShader','#include <common>','#include <common>\nvarying vec3 vKdP;');kdSub(sh,'vertexShader','#include <begin_vertex>','#include <begin_vertex>\nvKdP=position;')}
  if(kind==='world'){kdSub(sh,'vertexShader','#include <common>','#include <common>\nvarying vec3 vKdW;');kdSub(sh,'vertexShader','#include <project_vertex>','#include <project_vertex>\nvec4 kdw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nkdw=instanceMatrix*kdw;\n#endif\nvKdW=(modelMatrix*kdw).xyz;')}
  kdSub(sh,'fragmentShader','#include <common>','#include <common>\nuniform sampler2D kdDT;uniform vec3 kdResponse,kdDrizzle;uniform float kdWet;float kdSkin=0.,kdHair=0.,kdEye=0.,kdWv=0.;'+(E?'varying vec3 vKdP;':'')+(kind==='world'?'varying vec3 vKdW;float kdVN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}':''));
  let f='#include <normal_fragment_maps>\n#if defined(USE_NORMALMAP_TANGENTSPACE)\n{';
  if(kind==='char')f+=`vec3 A=diffuseColor.rgb;float L=dot(A,vec3(.3,.59,.11)),rg=A.r/max(A.g,.001),gb=A.g/max(A.b,.001);
   kdSkin=smoothstep(.13,.24,L)*smoothstep(1.12,1.26,rg)*(1.-smoothstep(2.3,2.9,rg))*smoothstep(.92,1.02,gb)*(1.-smoothstep(1.55,1.95,gb))*(1.-smoothstep(.1,.35,metalnessFactor));`;
  if(E)f+=`if(vKdP.y>${H0.toFixed(3)}){kdHair=(1.-smoothstep(.035,.085,L))*(1.-smoothstep(.2,.5,metalnessFactor));vec3 q=vec3(min(abs(vKdP.x-(${E[0]})),abs(vKdP.x-${E[1]})),vKdP.y-${E[2]},vKdP.z-${E[3]});kdEye=1.-smoothstep(.75,1.05,length(q/vec3(.0135,.0062,.020)));kdHair*=1.-kdEye;kdSkin*=1.-kdEye;}else kdSkin*=step(.0,1.);`;
  if(kind==='world')f+=`vec4 d=(texture2D(kdDT,vNormalMapUv*5.3)-.502)*2.;vec2 g=d.ba*.9+d.rg*.12;normal=normalize(normal+(tbn[0]*g.x+tbn[1]*g.y)*.34);diffuseColor.rgb*=1.+(g.x+g.y)*.22;
   vec3 wn=inverseTransformDirection(normal,viewMatrix);float up=smoothstep(.55,.95,wn.y),pn=kdVN(vKdW.xz*.33)*.65+kdVN(vKdW.xz*1.7)*.35,w=up*smoothstep(.56-.42*kdWet,.86-.42*kdWet,pn)*kdWet;
   kdWv=w*kdResponse.z;roughnessFactor=mix(roughnessFactor,min(roughnessFactor,kdResponse.x),w*.88);diffuseColor.rgb*=1.-kdResponse.y*(.25*kdWet*up+.75*w);normal=normalize(mix(normal,nonPerturbedNormal,w*.55*kdWet));
   if(w*kdDrizzle.y>.16&&vViewPosition.z<30.&&kdResponse.z>.4){
    vec2 cell=vKdW.xz*1.72,delta=fract(cell)-.5;
    float age=fract(kdDrizzle.x*1.6+fract(dot(floor(cell),vec2(.618,.317))));
    float ring=length(delta)-age*.46;
    vec2 slope=delta*ring*exp(-ring*ring*610.)*(1.-age)*kdDrizzle.y*w;
    normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,0.,slope.y)*9.);
   }}`;
  else f+=`vec4 d=(texture2D(kdDT,vNormalMapUv*${rep})-.502)*2.;float mt=smoothstep(.25,.7,metalnessFactor),k=(1.-kdSkin)*(1.-kdHair)*(1.-kdEye);vec2 g=mix(d.rg*.62,d.ba,mt)*k;
   normal=normalize(normal+(tbn[0]*g.x+tbn[1]*g.y)*mix(.42,.30,mt));diffuseColor.rgb*=1.+(g.x+g.y)*mix(.26,.16,mt);roughnessFactor=clamp(roughnessFactor+(abs(g.x)+abs(g.y))*.16*mt,.05,1.);
   roughnessFactor=mix(roughnessFactor,.62,kdSkin*.78);roughnessFactor=mix(roughnessFactor,.53,kdHair*.6);roughnessFactor=mix(roughnessFactor,.07,kdEye);metalnessFactor*=1.-kdEye;}`;
  kdSub(sh,'fragmentShader','#include <normal_fragment_maps>',f+'\n#endif');
  if(kind==='world')kdSub(sh,'fragmentShader','#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor=mix(material.specularColor,vec3(.15),kdWv*(.3+.7*kdWet));');
  if(kind==='char')kdSub(sh,'fragmentShader','#include <lights_fragment_end>',`#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
  {vec3 l=directionalLights[0].direction,c=directionalLights[0].color,v=normalize(vViewPosition);float nl=dot(normal,l);
   reflectedLight.directDiffuse+=kdSkin*diffuseColor.rgb*c*vec3(.105,.030,.014)*exp(-pow((nl-.04)/.30,2.));reflectedLight.indirectDiffuse*=1.+kdSkin*vec3(.10,.035,.02);
   float rim=pow(1.-max(0.,dot(normal,v)),4.);reflectedLight.directSpecular+=kdSkin*rim*c*vec3(.030,.024,.020);
   if(kdHair>.01){vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),T=normalize(up-normal*dot(up,normal)+normal*(texture2D(kdDT,vNormalMapUv*9.).b-.5)*.5),hv=normalize(l+v);float th=dot(T,hv),s=sqrt(max(0.,1.-th*th));reflectedLight.directSpecular+=kdHair*c*max(0.,nl*.7+.3)*(vec3(.050,.046,.044)*pow(s,48.)+diffuseColor.rgb*.55*pow(s,12.));}
   if(kdEye>.01){vec3 hv=normalize(l*.35+v+vec3(.10,.42,.0));float s=pow(max(0.,dot(normalize(normal+v*.35),hv)),210.);reflectedLight.directSpecular+=kdEye*vec3(.55)*s;reflectedLight.indirectDiffuse*=1.+kdEye*.25;}}
  #endif`);
 });
}
// Yaprak ve çimen: güneş arkadan gelince ışığı geçirir.
function kdLeaf(m,k=1){if(!Q.det||m.userData.kdDet)return m;m.userData.kdDet=1;if(k===1&&kdGfxLive.aa)m.alphaToCoverage=true;return kdPatch(m,'yaprak'+k,sh=>{
 sh.uniforms.kdDrizzle=kdDrizzle;
 kdSub(sh,'vertexShader','#include <common>','#include <common>\nuniform vec3 kdDrizzle;');
 kdSub(sh,'vertexShader','#include <begin_vertex>',`#include <begin_vertex>
  transformed.x+=kdDrizzle.z*.024*clamp(position.y,0.,1.)*sin(kdDrizzle.x*2.1+position.y*.8+modelMatrix[3].x);
 `);
 // Uzakta küçülen yaprak dokusu delik deşik görünmesin: kapladığı alan korunur.
 if(k===1)kdSub(sh,'fragmentShader','#include <alphatest_fragment>',`#ifdef USE_MAP
 {vec2 ts=vec2(textureSize(map,0)),a=dFdx(vMapUv*ts),b=dFdy(vMapUv*ts);diffuseColor.a*=1.+.30*max(0.,.5*log2(max(dot(a,a),dot(b,b))));}
 #endif
 #include <alphatest_fragment>`);
 kdSub(sh,'fragmentShader','#include <lights_fragment_end>',`#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
  {vec3 l=directionalLights[0].direction,c=directionalLights[0].color,v=normalize(vViewPosition);float b=pow(max(0.,dot(-v,normalize(l+normal*.25))),3.),w=max(0.,-dot(normal,l))*.5+.5;
   reflectedLight.directDiffuse+=diffuseColor.rgb*c*vec3(.92,1.05,.42)*(b*.30+w*.055)*${k.toFixed(2)};}
  #endif`)})}
// Kameranın hemen önündeki dal, yaprak ve gövde noktalı erir; karakteri kapatmaz.
function kdYakinEri(m,a,b){if(!KD_HD_YENI||m.userData.kdEri)return m;m.userData.kdEri=1;return kdPatch(m,'eri'+a,sh=>{kdSub(sh,'fragmentShader','#include <alphatest_fragment>',`#include <alphatest_fragment>
 {float yk=smoothstep(${a.toFixed(1)},${b.toFixed(1)},length(vViewPosition));if(yk<.999&&yk<=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))))discard;}`)})}
{const old=reg;reg=function(m){if(m?.userData){if(m.userData.kdKind==='leaf')kdLeaf(m);else kdDetail(m)}return old(m)}}
{const old=pbr;pbr=function(id,...a){const m=old(id,...a);m.userData.kdKind='world';m.userData.kdSurface=id;return m}}
{const old=treeMat;treeMat=function(src,leaf,preset){const m=old(src,leaf,preset);if(leaf&&!m.userData.kdDet){m.userData.kdKind='leaf'}return m}}
{const old=kdLoadAsset;kdLoadAsset=async function(url,o){const g=await old(url,o);if(Q.det&&!g.userData.kdKindSet){g.userData.kdKindSet=1;
 const ch=url.match(/chars\/meshy_(\w+)\.glb$/)?.[1],kind=ch||/assets\/(armor|silah|chars)\//.test(url)||/npc_/.test(url)?'char':/assets\/models\//.test(url)?'world':null;
 if(kind)g.scene.traverse(q=>{if(!q.isMesh)return;for(const m of Array.isArray(q.material)?q.material:[q.material]){if(!m.isMeshStandardMaterial||!m.normalMap)continue;m.userData.kdKind=/fern|shrub|leaf/i.test(url)?'leaf':kind;if(ch)m.userData.kdHead=ch;if(/silah/.test(url))m.userData.kdRep=12}})}return g}}
{const old=update;update=function(dt){old(dt);if(typeof kdSky!=='undefined'){const r=kdHdYel()?Math.min(1,kdAir.rain):0;kdDrizzle.value.set(now,r,kdHdYel()?kdAir.wind:0);for(const m of waterMats){if(m.uniforms.uHd)m.uniforms.uHd.value=Q.det?1:0;m.uniforms.uSky3?.value.set(kdHd.day,kdHd.dusk,Math.min(1,kdSky.now.c+kdSky.now.f*.5))}kdWet.value+=(r-kdWet.value)*Math.min(1,dt*(r>kdWet.value?.12:.03))}}}

{const old=buildGrass;buildGrass=function(){old.apply(this,arguments);if(grass?.material)kdLeaf(grass.material,.55)}}
