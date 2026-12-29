/* =================== SALDIRI+ · SOL ELDE TAŞINAN BÜYÜ (259) ===================
   Güçlendirme sürdükçe sol avuçta duran enerji. Düz resim ya da küre örgüsü değildir: küçük bir kartın içinde gerçek hacim taranır,
   örnekleme dünya yönündedir; kamera dönünce katmanlar birbirinin önünden geçer. Gürültü ve renkler game_bs_ruh.js ile ortaktır.
   Ömür yalnız P.fx.aySaldiri'dan okunur; ayrı sayaç ve ağ iletisi yoktur. Hazırlık, hareketin kendi zamanından gelir. */
const KD_EL_SICAK=[0xffe2b4,0xffe9c4,0xffefc2,0xffa63c],KD_EL_SIS0=0x6a5a90,KD_EL_KLIP='kd_magic_aysaldiri';
const KD_EL_FS=`varying vec2 vUv;uniform float uPa,uAd,uMod,uBoy,uVur;uniform vec3 uSag,uUst,uKam,uSic,uBil;
vec3 dy(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);}vec3 dx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
void main(){vec2 p=(vUv-.5)*2.*uPa;float rr=length(p);if(rr>uPa)discard;p/=uBoy;float r=length(p),t=uT,R2=1.42;vec3 o=uSag*p.x+uUst*p.y,em=vec3(0.);float T=1.;
 if(r<R2){float zm=sqrt(R2*R2-r*r),j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),st=2.*zm/uAd;
  for(int i=0;i<14;i++){if(float(i)>=uAd)break;vec3 q=o+uKam*(zm-(float(i)+.38+.24*j)*st);float d=length(q);
   vec3 a=dy(dx(q,.35),t*.62),b=dx(dy(q,.8),-t*.37);float ka=N(q*.33+vec3(0.,-t*.05,t*.03)).w-.5;
   vec4 A=N(a*.40+ka*.22),B=N(b*.62-ka*.30+vec3(.3,t*.04,.1));
   float s1=exp(-pow((d-.80-(A.x-.5)*.34)/.095,2.))*smoothstep(.47,.76,A.y),s2=exp(-pow((d-.60-(B.y-.5)*.30)/.075,2.))*smoothstep(.52,.78,B.x),
    dm=pow(sirt(mix(A.z,B.z,.25)),30.)*exp(-pow((d-.82)/.20,2.))*smoothstep(.40,.62,B.w),
    si=smoothstep(1.42,.62,d)*smoothstep(.12,.55,d)*smoothstep(.50,.78,A.w*.55+B.w*.45);
   float al=clamp((s1*1.25+s2*.8+si*(.85+.14*uKat))*st,0.,.9);
   em+=T*st*(uMor*si*(.75+.16*uKat)+uOrta*s1*(1.10+.06*uKat)+mix(uOrta,uHi,.45)*s2*(.72+.08*uKat)+uHi*dm*(1.5+.55*uKat));em+=T*uKoyu*al*.6;T*=1.-al*.80;}}
 // sıcak çekirdek: düzensiz, yumuşak nabız
 float na=.80+.34*(N(vec3(t*.115,.2,.7)).x-.5)*2.+.10*sin(t*3.6+sin(t*1.3)*1.4),ck=exp(-r*r*mix(66.,20.,uMod)),hl=exp(-r*r*mix(11.5,5.,uMod));
 vec3 is=(uSic*ck*1.15+uCore*ck*ck*.55+mix(uOrta,uSic,.40)*hl*(.22+.02*uKat))*na*(1.+.5*uVur);
 // kısa ömürlü arklar: avuçtan dışa, yüzey boyunca ve bileğe
 float g=0.,px=fwidth(p.x)*.7;
 for(int i=0;i<6;i++){float f=float(i);if(f>1.6+uKat*.85+uVur*1.5+uMod)break;float hz=6.2+f*1.9,Z=t*hz+f*2.37,id=floor(Z),k=fract(Z),s=id*1.13+f*9.7,h=h1(s);if(h<.30-.05*uKat-.2*uVur)continue;
  float env=smoothstep(0.,.10,k)*(1.-smoothstep(.45,1.,k))*(.55+.75*h1(s+.6)),w=(.010+.012*h1(s+.2))/(1.+.6*uMod)+px,e=0.;
  if(f<.5||h<.66){vec3 v=f<.5?normalize(uBil+(vec3(h1(s+1.),h1(s+2.),h1(s+3.))-.5)*.7):normalize(vec3(h1(s+1.),h1(s+2.),h1(s+3.))-.5);vec2 y=vec2(dot(uSag,v),dot(uUst,v));float L=max(.16,length(y));y/=L;L*=.72+.62*h1(s+.4);float u=dot(p,y),x=dot(p,vec2(-y.y,y.x)),b=clamp(u/L,0.,1.),kv=(h1(s+.8)-.5)*.55*b*b,x0=x-kv-zig(u*4.6,s)*.30*smoothstep(0.,.22,b);
   e=w*w/(x0*x0+w*w)*step(0.,u)*smoothstep(L,L*.72,u)*(1.15-.6*b);float ub=L*(.35+.3*h1(s+1.4)),uu=u-ub,lb=L*.42;if(uu>0.&&uu<lb){float yo=h1(s+2.6)>.5?1.:-1.,x1=x-(h1(s+.8)-.5)*.55*(ub/L)*(ub/L)-zig(ub*4.6,s)*.30-yo*uu*.62-zig(uu*8.,s+3.)*.16*smoothstep(0.,.08,uu),w1=w*.62;e+=w1*w1/(x1*x1+w1*w1)*(1.-uu/lb)*.8;}}
  else{float a0=h1(s+1.)*6.28318,a=mod(atan(p.y,p.x)-a0,6.28318),L=.7+1.1*h1(s+.4),x0=r-.84-zig(a*3.2,s)*.20;e=w*w/(x0*x0+w*w)*smoothstep(0.,.14,a)*smoothstep(L,L*.6,a);}
  g+=e*env;}
 vec3 ar=(mix(uHi,uCore,.30)*g*(.85+.10*uKat)+uCore*g*g*.22);
 vec3 c=em*(1.08-.03*uKat)+is+ar;float tv=max(c.r,max(c.g,c.b));c/=max(1.,tv/1.12);float ken=smoothstep(uPa,uPa*.86,rr);
 gl_FragColor=vec4(c*uG*ken,min(.62,(1.-T)*.72+ck*.35+g*.25)*uG*ken);}`;
/* Parçacıklar: 0 avuca çekilir, 1 haleden kopar, 2 kısa yörünge, 3 kıvılcım. Tek çizim, hareket ekran kartında. */
const KD_EL_NOKTA_GEO=(()=>{const n=26,A=new Float32Array(n*4);let r=41;const q=()=>(r=r*16807%2147483647)/2147483647;for(let i=0;i<n;i++)A.set([i%4,q(),q(),q()],i*4);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('aA',new THREE.BufferAttribute(A,4));return g})();
const KD_EL_NOKTA_VS=`attribute vec4 aA;uniform float uT,uG,uR,uPix,uSay;uniform vec3 uMer,uGec;varying float vA,vK;void main(){float m=aA.x,t=fract(uT*(.55+.7*aA.w)*(m>2.5?1.9:1.)+aA.y),a=aA.z*6.2832+uT*(aA.w-.5)*2.,z=aA.y*2.-1.,s=sqrt(max(0.,1.-z*z));vec3 d=vec3(cos(a)*s,z,sin(a)*s),p;float b=1.;
 if(m<.5)p=d*mix(1.75,.12,t*t);else if(m<1.5)p=d*(.82+.85*t)+vec3(0.,.35*t*t,0.);else if(m<2.5){float f=a+uT*2.6;p=vec3(cos(f),.35*sin(f*1.7+aA.y*6.),sin(f))*.92;}else{p=d*(.7+1.15*t)-vec3(0.,.5*t*t,0.);b=1.25;}
 vK=m>2.5?1.:.35;vA=uG*sin(3.1416*t)*step(aA.z,uSay);vec4 q=viewMatrix*vec4(uMer+p*uR-uGec*t*(m<.5?0.:.6),1.);gl_Position=vA<.01?vec4(2.,2.,2.,1.):projectionMatrix*q;gl_PointSize=clamp(.017*b*(.6+.8*aA.w)*uPix/max(.6,-q.z),1.,11.);}`;
const KD_EL_NOKTA_FS=`varying float vA,vK;uniform vec3 uSic;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float c=exp(-r*7.);gl_FragColor=vec4((mix(uOrta,uHi,.5+.5*vK)*c+uSic*c*c*.7*vK)*vA,c*.4*vA);}`;
const KD_EL_IZ_FS=`varying vec2 vUv;void main(){float u=vUv.x,v=(vUv.y-.5)*2.,n=N(vec3(u*.5+uT*.7,v*.22,uT*.1)).x,e=smoothstep(0.,.6,(1.-abs(v))*1.1-(1.-n)*.85)*(1.-u)*(1.-u);gl_FragColor=vec4((mix(uMor,uOrta,.6)*e*.55+uHi*e*e*.30)*uG,e*.25*uG);}`;
const KD_EL_HEPSI=new Set(),KD_EL_PARCA=['el','iz','nok','bas'],KD_EL_V=[0,1,2,3,4].map(()=>new THREE.Vector3());
function kdElKur(a){
 const v=x=>({value:x}),T=v(Math.random()*30),E=[0,1,2].map(()=>v(new THREE.Vector3())),s={a,T,E,G:new THREE.Group(),g:0,lv:1,hz:0,kay:new THREE.Vector3(),on:new THREE.Vector3(),yeni:true,son:0},sic=v(new THREE.Color()),kur=(k,m,ro)=>{s[k]=m;m.name='ay_'+k;m.frustumCulled=false;m.renderOrder=ro;m.visible=false;m.castShadow=m.receiveShadow=false;s.G.add(m)};s.sic=sic;s.G.name='ay_el_buyu';
 const hac=(mod,pa)=>new THREE.Mesh(KD_KARE_GEO,kdRuhMalz(KD_FX_VS,KD_EL_FS,kdRuhU(T,{uPa:v(pa),uAd:v(12),uMod:v(mod),uBoy:v(1),uVur:v(0),uSag:E[0],uUst:E[1],uKam:E[2],uSic:sic,uBil:v(new THREE.Vector3(0,-1,0))})));
 kur('el',hac(0,1.85),9);kur('bas',hac(1,2.5),9);
 kur('iz',new THREE.Mesh(KD_BS_SERIT_GEO,kdRuhMalz(KD_BS_SERIT_VS,KD_EL_IZ_FS,kdRuhU(T,{uYon:v(new THREE.Vector3(0,1,0)),uL:v(.1),uW:v(.16)}),{side:THREE.DoubleSide})),8);
 kur('nok',new THREE.Points(KD_EL_NOKTA_GEO,kdRuhMalz(KD_EL_NOKTA_VS,KD_EL_NOKTA_FS,kdRuhU(T,{uR:v(.13),uPix:v(600),uSay:v(1),uMer:v(new THREE.Vector3()),uGec:v(s.kay),uSic:sic}))),10);
 return s}
function kdElBirak(a){const s=a?.kdElBuyu;if(!s)return;a.kdElBuyu=null;KD_EL_HEPSI.delete(s);s.G.removeFromParent();for(const k of KD_EL_PARCA)s[k].material.dispose()}
function kdElRenk(m,s,q){const u=m.material.uniforms;kdRuhRenk(u,q);if(!q.index)u.uMor.value.setHex(KD_EL_SIS0)}
/* Avuç merkezi: parmak kökü ile bilek arasından avuç yönüne. Parmak kemiği olmayan iskelette ön kolun uzantısı kullanılır. */
function kdElAvuc(s,a,c,bil){
 const [P1,P2,P3]=KD_EL_V;if(!s.k||s.kObj!==a.obj){s.kObj=a.obj;s.k=['LeftHand','LeftHandMiddle1','LeftHandThumb1','LeftForeArm','LeftHandIndex1'].map(n=>kdRigBone(a.obj,n))}const [el,orta,bas,kol,isaret]=s.k;if(!el)return false;
 el.getWorldPosition(c);if(kol){kol.getWorldPosition(P1);bil.subVectors(P1,c).normalize()}else bil.set(0,-1,0);const kok=orta||isaret;
 if(kok&&bas){kok.getWorldPosition(P1).sub(c);const L=P1.length()||.08;bas.getWorldPosition(P2).sub(c);P3.copy(P1).cross(P2).normalize();c.addScaledVector(P1,.72).addScaledVector(P3,Math.min(.05,L*.45))}
 else c.addScaledVector(bil,-.085);return true}
function kdElTick(dt){
 const a=me;if(!a?.obj)return;const f=P.fx?.aySaldiri,ac=!dead&&f?.ay&&f.t>0,kl=a.an?.cur,hz=!dead&&kl?.getClip().name===KD_EL_KLIP?kl.time:-1;let s=a.kdElBuyu;if(!s&&!ac&&hz<0)return;if(!a.obj.parent&&!kdReplay){kdElBirak(a);return}
 if(!s){s=a.kdElBuyu=kdElKur(a);KD_EL_HEPSI.add(s)}s.son=now;if(ac)s.lv=f.lv;else if(hz>=0&&s.g<=0)s.lv=a.kdCeLv||1;
 const S_=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},hedef=ac?1:0;s.g=Math.max(0,Math.min(1,s.g+(hedef?dt*4.5:-dt/.35)));const on=hz>=0&&hz<.62?S_(.08,.50,hz)*.62:0;s.hz+=(on-s.hz)*(1-Math.exp(-dt*(on>s.hz?22:9)));
 if(!ac&&hz<0&&s.g<=0&&s.hz<.01){kdElBirak(a);return}
 const o=a.obj.position,uz=kdZhUzak(o.x,o.z),d=camera.position.distanceTo(o),gor=!!a.obj.visible&&uz<3&&d<60;if(!s.G.parent)scene.add(s.G);s.G.visible=gor;s.T.value=(s.T.value+dt)%1024;if(!gor){s.yeni=true;return}
 camera.matrixWorld.extractBasis(s.E[0].value,s.E[1].value,s.E[2].value);const q=kdSkillRank(s.lv),i=q.index,c=s.el.position,eu=s.el.material.uniforms;s.sic.value.setHex(KD_EL_SICAK[i]);for(const k of KD_EL_PARCA)s[k].visible=false;
 if(!kdElAvuc(s,a,c,eu.uBil.value))return;const g=Math.max(s.g,s.hz),R=(.108+.009*i)*1.22,dusuk=VQ()<.6,vur=hz>=0?S_(.44,.56,hz)*(1-S_(.60,.95,hz)):0;
 // hızlı harekette 0,1 saniyelik iz: enerji elde kalır, yalnız gölgesi uzar
 if(s.yeni){s.on.copy(c);s.yeni=false}else s.on.lerp(c,1-Math.exp(-dt/.055));s.kay.subVectors(c,s.on);if(s.kay.lengthSq()>.0784)s.kay.setLength(.28);
 kdElRenk(s.el,s,q);s.el.visible=g>.01;s.el.quaternion.copy(camera.quaternion);s.el.scale.setScalar(2*1.85*R);eu.uG.value=Math.min(1,g*1.15);eu.uBoy.value=.45+.55*S_(0,1,g)+.12*vur;eu.uVur.value=vur;eu.uAd.value=d<9?(dusuk?9:12):d<20?8:5;
 const L=s.kay.length();if(L>.045&&d<25){const u=s.iz.material.uniforms;s.iz.visible=true;kdElRenk(s.iz,s,q);s.iz.position.copy(c);u.uYon.value.copy(s.kay).multiplyScalar(-1/L);u.uL.value=L;u.uW.value=R*1.5;u.uG.value=g*S_(.045,.18,L)*.8}
 if(d<25){const u=s.nok.material.uniforms;s.nok.visible=true;kdElRenk(s.nok,s,q);u.uG.value=g*(.75+.09*i);u.uR.value=R;u.uMer.value.copy(c);u.uSay.value=(.34+.20*i)*(d<12&&!dusuk?1:.6);u.uPix.value=innerHeight*.9*(renderer.getPixelRatio?.()||1)}
 // başın üstündeki büyük enerji: yalnız harekette
 if(hz>=0&&uz<2){const u=s.bas.material.uniforms,ku=S_(.20,.54,hz),pa=S_(.56,1.02,hz),gg=ku*(1-S_(.66,1.06,hz));if(gg>.01){const b=s.bk??=kdRigBone(a.obj,'Head'),R2=.36+.045*i;s.bas.visible=true;kdElRenk(s.bas,s,q);if(b)b.getWorldPosition(s.bas.position);else s.bas.position.set(o.x,o.y+1.6,o.z);s.bas.position.y+=.78+.10*pa;s.bas.quaternion.copy(camera.quaternion);s.bas.scale.setScalar(2*2.5*R2);u.uG.value=gg;u.uBoy.value=(.30+.70*ku)*(1+.75*pa);u.uVur.value=kdElNabiz(hz);u.uAd.value=d<14&&!dusuk?13:8}}}
const kdElNabiz=t=>Math.max(0,1-Math.abs(t-.57)/.13);
{const o=kdTickBlessing;kdTickBlessing=function(dt){o(dt);kdElTick(dt)}}
{const o=kdRemovePeer;kdRemovePeer=function(id){const m=kdPeers.get(id)?.ctx?.[1],r=o.apply(this,arguments);kdElBirak(m);return r}}
{const o=backToSelect;backToSelect=function(){kdElBirak(me);return o.apply(this,arguments)}}
{const o=update;let t=0;update=function(dt){o(dt);if((t+=dt)<1)return;t=0;for(const s of [...KD_EL_HEPSI])if(now-s.son>1.5||now<s.son)kdElBirak(s.a)}}
// Programlar öteki Ay Işığı efektleriyle birlikte yükleme ekranında derlenir.
{const o=kdAyOrnekler;let ek=null;kdAyOrnekler=function(){const L=o();if(!ek){const s=kdElKur(null);ek=KD_EL_PARCA.filter(k=>k!=='bas').map(k=>{const m=s[k];m.visible=true;m.removeFromParent();m.kdPaylas=true;return m});L.push(...ek)}return L}}
/* ---- geniş etekli zırhlar: duran ve yürüyen Ay Işığı'nın sol eli etekten çıkar ----
   Düzeltme her karede klibin kendi pozu üstüne kurulur ve bir sonraki kareden önce geri alınır; birikmez. Saldırı ve becerilerde ağırlığı sıfıra iner. */
const KD_AY_ETEK={10:.36},KD_AY_KOL_W={idle:1,kd_guard_idle:1,kd_select_idle:1,walk:.8,run:.35},KD_AY_KOL_T=[0,1,2,3].map(()=>new THREE.Quaternion()),KD_AY_KOL_X=new THREE.Vector3();
function kdAyKolGeri(a){const s=a?.kdAyKol;if(!s?.on)return;s.on=false;s.ust.quaternion.copy(s.q0);s.on_.quaternion.copy(s.q1)}
function kdAyKolAc(a,dt){
 const ek=KD_AY_ETEK[+(/spi_armor_t(\d+)/.exec(a?.kdArmor?.model||'')?.[1]??-1)]||0;let s=a?.kdAyKol;if(!ek&&!s)return;
 if(!s||s.obj!==a.obj){const u=kdRigBone(a.obj,'LeftArm'),o=kdRigBone(a.obj,'LeftForeArm');if(!u||!o)return;s=a.kdAyKol={obj:a.obj,ust:u,on_:o,q0:new THREE.Quaternion(),q1:new THREE.Quaternion(),w:0,on:false}}
 const h=ek*(KD_AY_KOL_W[a.an?.cur?.getClip().name]||0);s.w+=(h-s.w)*(1-Math.exp(-Math.min(.1,dt)*13));if(s.w<.004)return;kdAyKolGeri(a);s.q0.copy(s.ust.quaternion);s.q1.copy(s.on_.quaternion);s.on=true;
 const [F,D,W,K]=KD_AY_KOL_T;a.obj.getWorldQuaternion(F);KD_AY_KOL_X.set(0,0,1).applyQuaternion(F);
 for(const [b,k] of [[s.ust,s.w],[s.on_,-s.w*.30]]){D.setFromAxisAngle(KD_AY_KOL_X,k);b.getWorldQuaternion(W).premultiply(D);b.parent.getWorldQuaternion(K).invert();b.quaternion.copy(K.multiply(W));b.updateWorldMatrix(false,true)}}
{const o=kdFanRestore;kdFanRestore=function(a){kdAyKolGeri(a);return o.apply(this,arguments)}}
{const o=kdFanPose;let t=new WeakMap();kdFanPose=function(a){const r=o.apply(this,arguments);if(a?.kdFan||a?.kdAyKol){const n=performance.now(),e=t.get(a)??n;t.set(a,n);kdAyKolAc(a,Math.max(.001,(n-e)/1000))}return r}}
