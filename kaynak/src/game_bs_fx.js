/* =================== BÜYÜLÜ SİLAH USTASI · GÖRÜNÜŞ (250) ===================
   Tek giriş: kdBsFx(ad, kademe, x,y,z, yön, a, b). Hasar vermez; karşı oyuncuda da aynı çağrı çizilir. Renkler yalnız ortak
   beceri kademesinden gelir (kdSkillRank → kdZhRenk); siyah duman yalnız ikinci katmandır.
   Süren etkiler gerçek yüzeylere oturur: kılıcın kendi ağzı, bedenin ve sol kolun kendi örgüsü. Halka, kor ve kafatasları ortak geometri kullanır. */

/* ---- biçimler ---- */
// Parmak ucunda büyüyen çekirdek: karanlık göz, parlak kenar.
const KD_BS_COZEK_FS=`void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x),k=uAge,n=n2(vec2(a*2.2+uSeed,r*4.-k*7.)),R=.30+.08*n,goz=smoothstep(R,R*.55,r),h=exp(-pow((r-R)/.07,2.)),kol=pow(n2(vec2(a*5.+uSeed-k*9.,r*2.+k*4.)),3.)*exp(-r*2.6)*2.2,al=smoothstep(0.,.25,k)*(1.-smoothstep(.90,1.,k));vec3 c=mix(uBase,uHi,h)*(h*1.15+kol)+uCore*h*h*.55;gl_FragColor=vec4(c*al*uGuc,min(.92,goz*.85+h*.5+kol*.35)*al);}`;
// İleri doğru daralan karanlık mızrak: parlak iç tel, iki yanında kopan duman.
const KD_BS_SERIT_GEO=(()=>{const g=new THREE.PlaneGeometry(1,1,22,2);g.translate(.5,0,0);return g})();
const KD_BS_SERIT_VS='varying vec2 vUv;uniform vec3 uYon;uniform float uL,uW;void main(){vUv=uv;vec3 p=uYon*position.x*uL;vec4 m=modelViewMatrix*vec4(p,1.);vec3 t=(modelViewMatrix*vec4(uYon,0.)).xyz;m.xyz+=normalize(cross(t,m.xyz)+vec3(0.,1e-4,0.))*position.y*uW;gl_Position=projectionMatrix*m;}';
const KD_BS_MIZRAK_FS=`uniform float uInce;void main(){float u=vUv.x,v=(vUv.y-.5)*2.,k=uAge,on=1.-pow(1.-min(1.,k*3.6),2.),w=(.07+.62*smoothstep(0.,.20,u)*pow(1.-u,1.25)),n=n2(vec2(u*9.-k*26.+uSeed,v*3.)),m=n2(vec2(u*21.-k*40.,v*7.+uSeed)),e=abs(v+(n-.5)*.30*u)/max(.02,w),govde=1.-smoothstep(.35,1.,e),tel=exp(-pow(v/(.03+.16*w),2.)),yan=smoothstep(1.15,.55,e)*smoothstep(.30,.75,e)*(.15+.95*m*n),bas=exp(-pow((u-on)/.05,2.));float al=smoothstep(on+.02,on-.10,u)*smoothstep(k*1.7-.55,k*1.7-.15,u)*(1.-smoothstep(.72,1.,k))*smoothstep(0.,.04,u);vec3 c=uBase*(yan*1.1+govde*.25*n)+uHi*(tel*.70+yan*.30+bas*govde*.7)+uCore*tel*(.45+.5*bas);gl_FragColor=vec4(c*al*uGuc,min(.86,govde*(1.-uInce)*(.34+.45*n)+tel*.5+yan*.2)*al);}`;
// Saplanan darbenin arkaya saçılan iğneleri. uEgim: ekrandaki yön, uIgne: sayı.
const KD_BS_IGNE_FS=`uniform float uIgne;void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x)/6.28318+.5,k=uAge,e=1.-pow(1.-k,3.2),g=0.,oz=0.;for(int j=0;j<2;j++){float s=a*uIgne+float(j)*.5+uSeed,id=floor(s)+float(j)*37.,f=abs(fract(s)-.5),L=.30+.66*h2(vec2(id,uSeed)),b=L*e,t=(r-b*.35)/max(.05,b*.65),w=.42*(1.-clamp(t,0.,1.))*step(0.,t)*step(t,1.)*(.35+.65*h2(vec2(id,3.)));float q=(1.-smoothstep(w*.4,w+.02,f*r*2.2+f*.15))*step(.01,w);g=max(g,q);oz=max(oz,q*smoothstep(1.,.35,t));}float is=exp(-r*r*(9.+40.*k))*(1.-k),kar=smoothstep(.85,.15,r+(n2(p*3.+uSeed)-.5)*.6)*smoothstep(0.,.12,k)*(1.-smoothstep(.35,.95,k)),son=1.-smoothstep(.32,1.,k);vec3 c=mix(uBase,uHi,g)*g*.95+uCore*(oz*.45+is*.9)+uHi*is*.4;gl_FragColor=vec4(c*son*uGuc*yak(),min(.80,(g*.6+is*.5)*son+kar*.42));}`;
// Yerde dönen pençe kolları: karanlık duman, içe bakan parlak kenar.
const KD_BS_GIRDAP_FS=`uniform float uKol;void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x),k=uAge,on=1.-pow(1.-min(1.,k*1.9),2.),s=(a+r*3.4-k*7.5)*uKol/6.28318,f=fract(s+(n2(p*4.+uSeed)-.5)*.22),kol=smoothstep(0.,.10,f)*smoothstep(.72,.12,f),ken=exp(-pow((f-.10)/.055,2.)),er=n2(p*6.-vec2(k*3.,uSeed)),al=smoothstep(on,on-.22,r)*smoothstep(.14,.34,r)*(1.-smoothstep(.42,1.,k));vec3 c=uBase*kol*er*.55+uHi*ken*(.35+.8*er)+uCore*ken*ken*smoothstep(.45,.9,er)*.55;gl_FragColor=vec4(c*al*uGuc,min(.72,(kol*(.22+.5*er)+ken*.35)*al));}`;
// Avuçtaki halkalar: iç içe, ters yönde dönen rün çemberleri; ortası karanlıktır.
const KD_BS_HALKA_FS=`uniform float uSay,uTers;float hal(float r,float R,float w){return exp(-pow((r-R)/w,2.));}void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x)/6.28318+.5,k=uAge,ac=smoothstep(0.,.30,k),son=1.-smoothstep(.86,1.,k),g=0.,oz=0.;for(int i=0;i<3;i++){float f=float(i);if(f>uSay-.5)break;float R=(.40+.22*f)*mix(.35,1.,smoothstep(.04*f,.32+.06*f,k)),y=mod(f,2.)<.5?1.:-1.,b=a+y*k*(.85-.18*f)+f*.21,n=6.+4.*f,q=fract(b*n)-.5,id=floor(b*n);float c=hal(r,R,.011)*step(.10,fract(b*3.))+hal(r,R+.075,.007)*.6,run=step(abs(q),.30)*hal(r,R+.038,.020)*step(.25,h2(vec2(id,f+uSeed)))*(.4+.6*step(0.,sin(q*31.+id*7.))),dis=smoothstep(.10,.0,abs(q))*smoothstep(.0,.05,r-R-.07)*smoothstep(.16,.09,r-R-.0)*.8;g+=c+run*.9+dis*.5;oz+=c*.35;}float kar=smoothstep(.95,.1,r)*.46,goz=exp(-r*r*24.)*smoothstep(.35,.95,k);vec3 c=mix(uBase,uHi,clamp(g,0.,1.))*g+uCore*(oz+goz*.8);float al=ac*son;gl_FragColor=vec4(c*al*uGuc,min(.85,kar+g*.5+goz*.4)*al);}`;
// Karanlık küre
const KD_BS_KURE_FS=`void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x),k=uAge,n=n2(vec2(a*1.6+k*11.,r*5.+uSeed))*.6+n2(p*7.-k*14.)*.4,R=.52+.05*n,ic=smoothstep(R,R-.10,r),ken=exp(-pow((r-R)/.055,2.)),dis=exp(-max(0.,r-R)*7.)*(1.-ic)*(.30+.75*n),damar=ic*pow(1.-abs(2.*n2(p*4.+vec2(k*9.,uSeed))-1.),7.)*.55;vec3 c=uHi*ken*1.15+uBase*(dis+damar)+uCore*ken*ken*.55;float al=smoothstep(0.,.04,k)*(1.-smoothstep(.97,1.,k));gl_FragColor=vec4(c*al*uGuc,min(.96,ic*.93+ken*.6+dis*.45)*al);}`;
const KD_BS_DUMAN_FS=`void main(){float u=vUv.x,v=(vUv.y-.5)*2.,k=uAge,n=n2(vec2(u*5.+k*16.,v*2.+uSeed))*.6+n2(vec2(u*13.+k*28.,v*5.))*.4,w=(1.-u)*.9+.05,e=1.-smoothstep(.2,1.,abs(v+(n-.5)*.9*u)/w),tel=exp(-pow((v+(n-.5)*.7*u)/(.16*w),2.));float al=e*pow(1.-u,1.2)*smoothstep(0.,.08,k)*(1.-smoothstep(.95,1.,k));vec3 c=uBase*n*.8+uHi*tel*(.35+.5*n);gl_FragColor=vec4(c*al*uGuc,min(.78,(.30+.55*n)*al));}`;
// Kırılma: cam gibi açılan parçalar ve ilerleyen çatlak kenarları. uIc 1 ise halka içe büzülür (çözülen büyü).
const KD_BS_KIRIK_FS=`${KD_CE_GLSL.slice(KD_DEV_GURULTU.length)}uniform float uIc;void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float k=uAge,e=1.-pow(1.-k,2.8),R=mix(.12+.80*e,.92*(1.-e)+.05,uIc);vec2 q=p*(3.4-.9*e)+uSeed,w=vor(q);float ken=1.-smoothstep(.02,.10,w.y-w.x),par=h2(floor(q*1.7)+3.),bant=exp(-pow((r-R)/(.15+.06*par),2.)),ice=smoothstep(R+.05,R*.2,r)*(1.-uIc)*(1.-smoothstep(.12,.55,k)),is=exp(-r*r*16.)*(1.-smoothstep(0.,.35,k))*(1.-uIc*.5),kop=step(.30+.62*k,par+.32),son=1.-smoothstep(.40,1.,k);float g=ken*(bant*1.25+ice*.75)*kop+bant*.20*kop;vec3 c=mix(uBase,uHi,clamp(g*1.2,0.,1.))*g+uCore*(is*.9+ken*bant*kop*.35);gl_FragColor=vec4(c*son*uGuc*yak(),min(.78,(bant*kop*.36+ice*.30+g*.45+is*.4)*son));}`;
/* Dehşet'in yüzleri: özgün, yarı saydam, uzayıp dağılan bir çığlık. Göz çukurları karanlık, gözler ince birer yarıktır. */
// Zırhın arkasında açılan kırık çember.
const KD_BS_CEMBER_FS=`uniform float uDis;void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x)/6.28318+.5,k=uAge,ac=mix(1.-pow(1.-min(1.,k*2.6),3.),1.,0.),R=mix(.66*mix(1.35,1.,ac),.30+.62*ac,uDis),b=a+k*.16,id=floor(b*9.),q=fract(b*9.),par=smoothstep(.02,.08,q)*smoothstep(.98,.90-.25*h2(vec2(id,uSeed)),q),w=.030+.035*h2(vec2(id,4.)),h=(1.-smoothstep(w*.55,w,abs(r-R)))*par,ic=exp(-pow((r-R+.13)/.008,2.))*step(.35,fract(a*5.-k*.4)),dik=pow(1.-abs(2.*n2(vec2(a*24.+uSeed,r*2.-k*3.))-1.),6.)*smoothstep(R,R-.30,r)*smoothstep(R-.45,R-.12,r)*.5,al=smoothstep(0.,.12,k)*(1.-smoothstep(.60,1.,k)),kar=smoothstep(R,.0,r)*(1.-uDis)*.40;vec3 c=mix(uBase,uHi,h*.6)*(h*.9+dik)+uCore*(ic*.55+h*.22);gl_FragColor=vec4(c*al*uGuc*yak(),min(.78,(kar+h*.6+dik*.3)*al));}`;
// Kesiğin izi: tek ince yarık, iki yana ayrılan kor.
const KD_BS_KESIK_FS=`uniform float uEgim;void main(){vec2 p=(vUv-.5)*2.;float k=uAge,c0=cos(uEgim),s0=sin(uEgim);p=mat2(c0,-s0,s0,c0)*p;p.y+=.16*p.x*p.x-.05;float x=p.x,on=-1.+k*7.,w=.11*pow(max(0.,1.-x*x),1.4)*(1.-.75*k),d=abs(p.y),n=n2(vec2(x*7.+uSeed,p.y*9.-k*6.)),y=(1.-smoothstep(w*.25,w+.004,d))*step(x,on),kor=exp(-d*(9.+10.*k))*n*max(0.,1.-x*x)*step(x,on+.2),son=1.-smoothstep(.30,1.,k);vec3 c=uCore*y*.85+uHi*(y*.4+kor*.55)+uBase*kor*.8;gl_FragColor=vec4(c*son*uGuc*yak(),min(.72,(y*.7+kor*.45)*son));}`;

/* ---- çizim yardımcıları ---- */
const kdBsSerit=(C,fs,x,y,z,yon,L,w,om,o={})=>{const m=new THREE.Mesh(KD_BS_SERIT_GEO,kdZhMalz(C,fs,{uYon:{value:yon.clone().normalize()},uL:{value:L},uW:{value:w},uInce:{value:o.ince||0},...(o.u||{})},KD_BS_SERIT_VS));m.name='bs_serit';m.position.set(x,y,z);m.frustumCulled=false;m.renderOrder=7;return kdFxAdd(m,om,false,o.iz||null,{priority:o.on??5,delay:o.gec||0})};
// Dünyada duran levha: yüzü dir yönüne bakar.
const kdBsLevha=(C,fs,x,y,z,dir,en,om,o={})=>{const m=new THREE.Mesh(KD_KARE_GEO,kdZhMalz(C,fs,o.u||{}));m.name='bs_levha';m.position.set(x,y,z);m.rotation.set(o.eg||0,dir,0,'YXZ');m.scale.setScalar(en);m.frustumCulled=false;m.renderOrder=o.ro||6;return kdFxAdd(m,om,false,o.iz||null,{priority:o.on??4,delay:o.gec||0})};
const kdBsUc=(a,k=.96)=>{const h=a?.kdMageStaff?.holder,u=h?.userData;
 if(!h?.parent)return kdAyKemik(a,'RightHand');
 const axis=u.bladeAxis||new THREE.Vector3(0,1,0);
 return h.localToWorld(axis.clone().multiplyScalar((u.bladeStart||0)*(1-k)+(u.bladeEnd||1)*k))};
const kdBsGogus=a=>kdAyKemik(a,'Spine2',1.35);
const kdBsAvucu=a=>kdAyKemik(a,'LeftHandMiddle2',1.25);

const KD_BS_CIZ={
 // a: becerinin sırası (KD_BS_AD), b: bırakmaya kalan süre
 hazir(C,x,y,z,dir,a,b,uz){const ben=me,ad=KD_BS_AD[a|0],i=C.i,k=C.k,sx=Math.sin(dir),sz=Math.cos(dir),om=Math.max(.2,b-.04);if(!ad)return;if(ben){ben.kdBsLv=C.lv;ben.kdBsAd=ad}
  if(ad==='parmak'){const iz=kdAyIz(ben,kdBsAvucu),p=kdBsAvucu(ben);kdCekFx([0x120c1c,C.r[1]],p.x,p.y,p.z,Math.round((16+8*i)*k.adet),.62+.10*i,om*.86,.04,iz);if(uz>1)return;kdZhKare(C,KD_BS_COZEK_FS,p.x,p.y,p.z,.46+.10*i,.46+.10*i,om*.80,om*.20,{},iz,false,4);if(i>1&&!uz)kdCekFx([C.r[2],C.r[0]],p.x,p.y,p.z,Math.round(12*k.adet),.9+.1*i,om*.5,om*.42,iz)}
  else if(ad==='donus'){if(uz>1)return;
   later(.24,()=>{if(!ben?.obj)return;kdZhZerre(C,x,gY(x,z)+.05,z,14+6*i,{hiz:.7,yukari:2.2,dus:-.15,r:.75,om:.62,dag:.3});if(!uz)kdCeTas(C,x,z,5+2*i,.8,.62)});
   const iz=o=>{const p=ben?.obj?.position;if(p){o.position.x=p.x;o.position.z=p.z}};
   kdAySarmal(C,x,y,z,.80+.05*i,{r0:.55,r1:1.73+.22*i,boy:1.76+.22*i,tur:.95,en:.132+.019*i,don:1.35,say:2+Math.min(3,i),y0:.05,gec:.38,on:4,iz});
   if(i>1){const yol=[],R0=.75,R1=1.55+.12*i;for(let q=0;q<=30;q++){const u=q/30,f=dir+.6+u*8.4,r=R0+(R1-R0)*u;yol.push(new THREE.Vector3(Math.sin(f)*r,.35+2.15*u+.10*Math.sin(u*14),Math.cos(f)*r))}
    kdAyEjder(C,x,y,z,yol,.98,{ol:i>2?.34:.27,ac:.35,bas:k=>Math.min(.985,.10+.92*kdAyS(0,.78,k)),cene:k=>.25+.3*Math.sin(k*9)**2,coz:k=>kdAyS(.62,1,k),gor:()=>.62,lod:1,gec:.36})}}
  else if(ad==='cozme'){const iz=o=>{const p=kdBsAvucu(ben),f=ben?.obj?.rotation.y??dir;o.position.set(p.x+Math.sin(f)*.10,p.y,p.z+Math.cos(f)*.10);o.rotation.y=f};const p=kdBsAvucu(ben);if(uz<2)kdBsLevha(C,KD_BS_HALKA_FS,p.x,p.y,p.z,dir,(.52+.13*i)*k.boy,om,{u:{uSay:{value:i>0?3:2},uTers:{value:0}},iz,on:5,gec:.03});kdCekFx([0x140e20,C.r[1]],p.x,p.y,p.z,Math.round((12+6*i)*k.adet),.8,om*.8,.10,iz)}
  else if(ad==='keskin'&&uz<2){
   if(ben)later(Math.max(.05,b),()=>{const p=ben.obj?.parent&&kdBsUc(ben,1);if(p&&!uz)kdZhZerre(C,p.x,p.y,p.z,5+3*i,{hiz:1.5,yukari:.5,dus:1.0,r:.04,om:.42})})
  }
  else if(ad==='dehset'||ad==='zirh'){
   if(!uz){const p=ad==='zirh'?kdBsAvucu(ben):kdBsGogus(ben);kdCekFx([0x120d18,C.r[1]],p.x,p.y,p.z,8+3*i,.95,om*.8,.06,kdAyIz(ben,ad==='zirh'?kdBsAvucu:kdBsGogus))}
  }},
 parmak(C,x,y,z,dir,a,b,uz){const i=C.i,k=C.k,yon=new THREE.Vector3(Math.sin(dir),0,Math.cos(dir));kdBsSerit(C,KD_BS_MIZRAK_FS,x-yon.x*.10,y,z-yon.z*.10,yon,(2.0+.25*i),(.57+.13*i)*k.boy,.39+.035*i,{on:7});if(uz>1)return;
  if(i>0)kdBsSerit(C,KD_BS_MIZRAK_FS,x,y+.04,z,yon.clone().add(new THREE.Vector3(yon.z*.12,.07,-yon.x*.12)),1.5+.2*i,.18+.04*i,.26,{ince:1,gec:.03,on:4});if(i>1)kdBsSerit(C,KD_BS_MIZRAK_FS,x,y-.03,z,yon.clone().add(new THREE.Vector3(-yon.z*.13,-.04,yon.x*.13)),1.6+.2*i,.18+.04*i,.28,{ince:1,gec:.04,on:4});
  kdZhZerre(C,x+yon.x*.3,y,z+yon.z*.3,10+4*i,{yon:dir,yay:.35,hiz:2.4+.3*i,dus:.5,r:.06,om:.42});if(!uz)kdTozFx(x-yon.x*.4,gY(x,z),z-yon.z*.4,2+i,.5,.5);lightBurst(x+yon.x*.5,y,z+yon.z*.5,C.r[1],4+2*i,.14)},
 temas(C,x,y,z,dir,a,b,uz){const i=C.i,k=C.k,ad=KD_BS_AD[a|0];
  if(ad==='parmak'){kdZhKare(C,KD_BS_IGNE_FS,x,y,z,(1.35+.25*i)*k.boy,(1.35+.25*i)*k.boy,.36+.04*i,0,{uIgne:{value:9+3*i}},null,false,6);if(uz>1)return;kdZhZerre(C,x,y,z,12+5*i,{yon:dir,yay:.75,hiz:2.0+.3*i,yukari:.7,dus:1.3,r:.1,om:.6,iri:1.15});kdTozFx(x,gY(x,z),z,3+i,.7,.6);if(i>2&&!uz)kdZhKare(C,KD_BS_KIRIK_FS,x,y,z,1.5*k.boy,1.5*k.boy,.42,.05,{uIc:{value:0}},null,false,4)}
  else if(ad==='donus'){kdZhKare(C,KD_BS_KESIK_FS,x,y,z,1.35*k.boy,1.35*k.boy,.30,0,{uEgim:{value:.35-.7*Math.random()}},null,false,4);if(!uz)kdZhZerre(C,x,y,z,8+2*i,{yon:dir,yay:.8,hiz:1.7,dus:.9,r:.08,om:.45})}
  else{kdZhKare(C,KD_BS_KIRIK_FS,x,y,z,1.05*k.boy,1.05*k.boy,.34,0,{uIc:{value:0}},null,false,3);if(!uz)kdZhZerre(C,x,y,z,7+2*i,{hiz:1.3,dus:.7,r:.1,om:.45})}lightBurst(x,y,z,C.r[1],3+2*i,.16)},
 inis(C,x,y,z,dir,R,b,uz){const i=C.i,Y=gY(x,z);kdAyYer(C,KD_BS_GIRDAP_FS,x,z,(R||3.6)*1.02,.82+.06*i,{u:{uKol:{value:4+i}},on:6});if(uz>1)return;kdCeCatlak(C,x,z,1.15+.22*i,.95,0,.62);kdTozFx(x,Y,z,6+2*i,1.5+.2*i,.8);if(!uz)kdCeTas(C,x,z,7+3*i,1.0+.15*i,.66);if(i>1)kdZhZerre(C,x,Y+.1,z,16+4*i,{hiz:3.0,yukari:.7,dus:1.2,r:.5,om:.6});playSnd('bs_inis',undefined,undefined,.42,1)},
 // dir: uçuş süresi, a/b: varış noktası
 kure(C,x,y,z,T,tx,tz,uz){const i=C.i,k=C.k,bas=new THREE.Vector3(x,y,z),son=new THREE.Vector3(tx,gY(tx,tz)+1.1,tz),yon=son.clone().sub(bas).normalize(),iz=(o,q)=>o.position.lerpVectors(bas,son,q),b0=(.70+.14*i)*Math.min(1.48,k.boy);
  kdZhKare(C,KD_BS_KURE_FS,x,y,z,b0,b0,T,0,{},iz,false,7);kdBsSerit(C,KD_BS_DUMAN_FS,x,y,z,yon.clone().negate(),1.85+.42*i,b0*1.22,T,{iz,on:5});if(uz>1)return;
  if(i>0)kdBsLevha(C,KD_BS_HALKA_FS,x,y,z,Math.atan2(yon.x,yon.z),b0*1.25,T,{u:{uSay:{value:1+Math.min(2,i-0)},uTers:{value:1}},iz,on:4});
  if(!uz){const n=3+i;for(let q=1;q<=n;q++)later(T*q/(n+1),()=>{const p=bas.clone().lerp(son,q/(n+1));kdZhZerre(C,p.x,p.y,p.z,6,{hiz:.55,dus:.25,r:.08,om:.45})})}
  // çıkışta avuçtan tek itiş halkası
  kdBsLevha(C,KD_BS_CEMBER_FS,x+yon.x*.15,y,z+yon.z*.15,Math.atan2(yon.x,yon.z),(.8+.15*i)*k.boy,.30,{u:{uDis:{value:1}},on:4});playSnd('bs_kure',undefined,undefined,.34,1)},
 kurevur(C,x,y,z,dir,R,b,uz){const i=C.i,k=C.k;kdZhKare(C,KD_BS_KIRIK_FS,x,y,z,(R||2.2)*(1.28+.15*i),(R||2.2)*(1.28+.15*i),.66+.06*i,0,{uIc:{value:0}},null,false,7);playSnd('bs_kurevur',x,z,.48,1);if(uz>1)return;kdZhZerre(C,x,y,z,16+6*i,{hiz:2.2+.2*i,yukari:.8,dus:1.1,r:.2,om:.65,iri:1.1});if(i>1&&!uz)kdZhKare(C,KD_BS_KIRIK_FS,x,y,z,(R||2.2)*.7,(R||2.2)*.7,.40,.08,{uIc:{value:0}},null,false,4);kdTozFx(x,gY(x,z),z,3+i,.9,.6);lightBurst(x,y,z,C.r[1],6+3*i,.20)},
 // Büyüsü çözülen oyuncunun üstünde: parçalanan hâle içe büzülür.
 cozuldu(C,x,y,z,dir,a,b,uz){const ben=me,iz=kdAyIz(ben,kdBsGogus),h=y+1.25;kdZhKare(C,KD_BS_KIRIK_FS,x,h,z,2.5*Math.min(1.3,C.k.boy),2.5*Math.min(1.3,C.k.boy),.70,0,{uIc:{value:1}},iz,false,7);if(uz<2)kdZhZerre(C,x,y+.4,z,18+5*C.i,{hiz:1.5,yukari:1.2,dus:1.0,r:.45,boydan:1.4,om:.9});playSnd('bs_cozuldu',x,z,.5,1)},
 dehset(C,x,y,z,dir,a,b,uz){
  if(kdBsIsitma)return;
  if(!uz)kdZhZerre(C,x,y+.8,z,9+3*C.i,{hiz:.72,yukari:1.5,dus:.5,r:.35,om:.8})
 },
 zirh(C,x,y,z,dir,a,b,uz){
  if(me){me.kdBsZirhVur=now;me.kdBsVurT=null}
  if(!uz)kdZhZerre(C,x,y+.9,z,8+2*C.i,{hiz:1.2,yukari:.24,dus:.55,r:.35,om:.52})
 },
 korudu(C,x,y,z,dir,a,b,uz){const ben=me;if(ben&&!(now-(ben.kdBsVurT??-9)<.09)){ben.kdBsVurT=now;ben.kdBsVurD=dir;ben.kdBsVurG=.85+.10*C.i}if(uz>1||!throttle('bskor',.32))return;const R=1.18+.045*C.i;if(!uz)kdZhZerre(C,x+Math.sin(dir)*R,y+1.1,z+Math.cos(dir)*R,3+C.i,{yon:dir,yay:.9,hiz:.9,dus:.7,r:.06,om:.32});playSnd('bs_zirhvur',x,z,.26,1)},
 yansidi(C,x,y,z,dir,tx,tz,uz){const s=new THREE.Vector3(tx-x,(gY(tx,tz)+1.0)-(y+1.15),tz-z),L=Math.min(6,s.length());kdBsSerit(C,KD_BS_MIZRAK_FS,x+Math.sin(dir)*.35,y+1.15,z+Math.cos(dir)*.35,s,Math.max(.6,L-.35),.16+.03*C.i,.24,{ince:1,on:5});if(uz<2)kdZhKare(C,KD_BS_IGNE_FS,tx,gY(tx,tz)+1.0,tz,.8,.8,.26,.07,{uIgne:{value:7}},null,false,3)},
 emdi(C,x,y,z,dir,a,b,uz){if(uz>1)return;const p=kdBsGogus(me);kdCekFx([C.r[1],C.r[0]],p.x,p.y,p.z,8+2*C.i,.75,.34,0,kdAyIz(me,kdBsGogus))},
 kesti(C,x,y,z,dir,g,b,uz){const i=C.i,e=(1.0+.20*i)*Math.max(.5,Math.min(1.4,g))*Math.min(1.35,C.k.boy);kdZhKare(C,KD_BS_KESIK_FS,x,y,z,e*.72,e*.72,.24,0,{uEgim:{value:-1.1+2.2*Math.random()}},null,false,4);if(uz<2)kdZhZerre(C,x,y,z,3+i,{yon:dir,yay:.7,hiz:1.5+.2*i,dus:.8,r:.06,om:.42})}
};
let kdBsIsitma=false;
function kdBsFx(ad,lv,x,y,z,dir=0,a=0,b=0){if(![lv,x,y,z,dir,a,b].every(Number.isFinite)||!Object.hasOwn(KD_BS_CIZ,ad))return;const uz=kdBsIsitma?0:kdZhUzak(x,z);if(uz>2)return;lv=Math.max(1,Math.min(34,lv));const C=kdZhRenk(lv),boost=uz||ad==='temas'||ad==='korudu'?1:1.24;
 KD_BS_CIZ[ad]({...C,k:{...C.k,guc:C.k.guc*boost,boy:C.k.boy*(1+(boost-1)*.66)},lv},x,y,z,dir,a,b,uz)}
kdBsFx=kdWrap('bsfx',kdBsFx);
// Keskinlik açıkken normal atışın isabeti: kısa, karanlık bir çatlak.
{const o=kdContactVisual;kdContactVisual=function(t,heavy,melee){const r=o.apply(this,arguments);if(!melee&&P?.cls==='mag'&&P.fx?.bsKeskin?.t>0&&t&&throttle('bskes',.12))kdBsFx('kesti',P.fx.bsKeskin.lv||1,t.x,gY(t.x,t.z)+(t.kind==='stone'?1.8:1.15*sizeOf(t)),t.z,face,heavy?1.15:.85);return r}}

/* Persistent staff, body and shield effects. */
const KD_BS_YUZEY='varying vec2 vA;varying vec3 vN,vE,vP;uniform float uT,uG,uKat,uDalga;uniform vec3 uBase,uHi,uCore;'+KD_DEV_GURULTU;
/* Beden kabuğu: oyuncunun o anki zırhının örgüsü. Zırh sürerken seçici kenar ışığı, çatlak damarları ve darbenin geldiği yönde dalga. */
const KD_BS_BEDEN_VS=`#include <common>
#include <skinning_pars_vertex>
attribute float aW;varying vec3 vN,vE,vP,vD;varying float vW;uniform float uSis,uOl;uniform vec3 uBas;
void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec3 n=normalize(normalMatrix*objectNormal);vec4 m=modelViewMatrix*vec4(transformed,1.);m.xyz+=n*uSis;vN=n;vE=-m.xyz;vP=(position-uBas)*uOl;vW=aW;vD=normalize((vec4(n,0.)*viewMatrix).xyz);gl_Position=projectionMatrix*m;}`;
const KD_BS_VOR=KD_CE_GLSL.slice(KD_CE_GLSL.indexOf('vec2 vor'));
const KD_BS_ZIRH_FS=`varying vec3 vN,vE,vP,vD;varying float vW;uniform float uT,uG,uKat,uAc,uVur;uniform vec3 uBase,uHi,uCore,uVy;${KD_DEV_GURULTU}${KD_BS_VOR}
void main(){float f=1.-abs(dot(normalize(vN),normalize(vE))),rim=pow(f,3.0);vec2 q=vP.xy*7.+vec2(vP.z*3.);vec2 w=vor(q+.4*vec2(n2(q*1.7),n2(q*1.7+7.)));float n=n2(vP.xy*4.+vec2(vP.z*3.,-uT*.55)),damar=(1.-smoothstep(.015,.075,w.y-w.x))*smoothstep(.46,.72,n),cat=(1.-smoothstep(.02,.13,w.y-w.x))*uAc*smoothstep(1.35,.1,length(vP.xy-vec2(0.,.42))),d=dot(vD,uVy),dal=exp(-pow((d-(1.-uVur*1.7))/.16,2.))*(1.-uVur)*step(uVur,.999),sec=.55+.45*n2(vP.xy*2.+uT*.2);
 float g=rim*(.42+.12*uKat)*sec+damar*(.20+.11*uKat)*(.6+.4*sin(uT*1.7+n*9.))+cat*1.25+dal*(.55+.5*damar)+uAc*rim*.8;g*=uG;vec3 c=mix(uBase,uHi,clamp(rim*.8+dal+cat*.4,0.,1.));c=mix(c,uCore,clamp(cat*.5+dal*damar,0.,1.));gl_FragColor=vec4(c*g,min(.5,g*.32));}`;
/* Büyülü sol kol: karanlık taş yüzey, ince parlak dikişler. Deri ve kumaş omza doğru görünür kalır. */
const KD_BS_KOL_FS=`varying vec3 vN,vE,vP,vD;varying float vW;uniform float uT,uG,uKat;uniform vec3 uBase,uHi,uCore;${KD_DEV_GURULTU}${KD_BS_VOR}
void main(){float f=1.-abs(dot(normalize(vN),normalize(vE)));vec2 q=vP.xy*5.+vec2(vP.z*4.3,vP.z*2.1),w=vor(q+.35*vec2(n2(q*2.),n2(q*2.+5.)));float dik=1.-smoothstep(.02,.085,w.y-w.x),yuz=.5+.5*h2(floor(q*1.3)),isik=.35+.65*max(0.,dot(normalize(vN),normalize(vec3(.3,.8,.5)))),akis=.5+.5*sin(uT*1.5-vP.y*3.+n2(q)*5.),kap=smoothstep(.55,.98,vW);
 vec3 tas=mix(vec3(.030,.027,.040),vec3(.105,.096,.125),yuz*isik)+vec3(.10,.10,.13)*pow(f,3.)*isik;float s=dik*(.30+.55*akis*akis)*(.75+.12*uKat);vec3 c=tas*(1.-s)+mix(uBase,uHi,akis)*s*uG+uCore*pow(dik,3.)*pow(akis,6.)*.35*uG;float al=kap*(.80-.10*yuz);gl_FragColor=vec4(c*al,al);}`;
const KD_BS_KOL_GEO=new WeakMap(),KD_BS_BOY_GEO=new WeakMap();
const kdBsOlcu=g=>{let o=KD_BS_BOY_GEO.get(g);if(!o){if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,s=b.getSize(new THREE.Vector3()),m=Math.max(s.x,s.y,s.z)||1;o={bas:new THREE.Vector3((b.min.x+b.max.x)/2,b.min.y,(b.min.z+b.max.z)/2),ol:2/m};KD_BS_BOY_GEO.set(g,o)}return o};
function kdBsKolGeo(o){
 const g=o.geometry;if(KD_BS_KOL_GEO.has(g))return KD_BS_KOL_GEO.get(g);const si=g.attributes.skinIndex,sw=g.attributes.skinWeight,p=g.attributes.position,B=new Set();o.skeleton.bones.forEach((b,i)=>{if(/LeftForeArm|LeftHand/.test(b.name))B.add(i)});let y=null;
 if(si&&sw&&B.size&&p){const W=new Float32Array(p.count);for(let i=0;i<p.count;i++){let w=0;for(let k=0;k<4;k++)if(B.has(si.getComponent(i,k)))w+=sw.getComponent(i,k);W[i]=w}const I=[],ix=g.index,n=ix?ix.count:p.count;for(let i=0;i+2<n;i+=3){const a=ix?ix.getX(i):i,b=ix?ix.getX(i+1):i+1,c=ix?ix.getX(i+2):i+2;if(W[a]>.5&&W[b]>.5&&W[c]>.5)I.push(a,b,c)}
  if(I.length>60){y=new THREE.BufferGeometry();for(const k of ['position','normal','skinIndex','skinWeight'])if(g.attributes[k])y.setAttribute(k,g.attributes[k]);y.setAttribute('aW',new THREE.BufferAttribute(W,1));y.setIndex(I);const bb=new THREE.Box3(),v=new THREE.Vector3();for(const i of I)bb.expandByPoint(v.fromBufferAttribute(p,i));const s=bb.getSize(v),m=Math.max(s.x,s.y,s.z)||1;y.userData={bas:bb.min.clone(),ol:3/m}}}
 KD_BS_KOL_GEO.set(g,y);return y}
/* Parçacıklar: tek çizim. Küme 0 ağız boyu, 1 omuzlar (Dehşet), 2 sol el, 3 gövde parçaları (Zırh). */
const KD_BS_NOKTA_GEO=(()=>{const P3=[],A=[],add=(e,n)=>{for(let i=0;i<n;i++){P3.push(0,0,0);A.push(e,(i+.5)/n,Math.random(),Math.random())}};add(0,30);add(1,20);add(2,10);add(3,16);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P3,3));g.setAttribute('aA',new THREE.Float32BufferAttribute(A,4));return g})();
const KD_BS_NOKTA_VS='uniform vec3 uK[6],uB[4],uH[4];uniform float uG[4],uR[4],uT,uPix,uSey;attribute vec4 aA;varying vec3 vC;varying float vA,vS;void main(){int e=int(aA.x+.5);float g=uG[e],r=uR[e],t=fract(uT*(.45+.5*aA.w)+aA.z),a=aA.z*43.+uT*(aA.w-.5)*2.6;vec3 y=vec3(sin(a),0.,cos(a)),p;float b=.045;vS=0.;if(e==0){p=mix(uK[0],uK[1],aA.y)+y*(.015+.07*t)+vec3(0.,.05+.26*t,0.)*(.4+.6*aA.w);b=.040+.008*r;}else if(e==1){p=(aA.y<.5?uK[2]:uK[3])+y*(.05+.13*t)+vec3(0.,-.03+.44*t,0.);b=.11;vS=step(.35,aA.w);}else if(e==2){p=uK[4]+y*(.05+.05*t)+vec3(0.,-.04+.16*t,0.);b=.034;}else{p=uK[5]+vec3(sin(a+uT*.35),0.,cos(a+uT*.35))*(.46+.10*aA.w)+vec3(0.,(aA.y-.5)*1.15,0.);b=.050;}vC=mix(uB[e],uH[e],.3+.7*aA.w);float say=step(aA.w,(e==1?.62:.38)+.20*r)*step(aA.z,uSey);vA=g*sin(3.1416*t)*say;vec4 m=viewMatrix*vec4(p,1.);gl_Position=vA<.01?vec4(2.,2.,2.,1.):projectionMatrix*m;gl_PointSize=clamp(b*(.7+.6*aA.z)*uPix/max(.8,-m.z),1.,26.);}';
const KD_BS_NOKTA_FS='varying vec3 vC;varying float vA,vS;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float c=exp(-r*10.),h=exp(-r*2.8);if(vS>.5)gl_FragColor=vec4(vC*h*.16*vA,h*.42*vA);else gl_FragColor=vec4((vC*(.35*h+c)+c*.45)*vA,(c*.6+h*.18)*vA);}';
// Çözülmüş oyuncunun başında kırık mühür.
const KD_BS_DAMGA_FS=`varying vec2 vUv;uniform float uT,uG,uTur;uniform vec3 uBase,uHi,uCore;${KD_DEV_GURULTU}void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float g,k;if(uTur<.5){vec2 e=vec2(abs(p.x)-.30,p.y-.10);e.y-=e.x*.6;float goz=1.-smoothstep(.6,1.,length(e/vec2(.24,.11)));float ag=1.-smoothstep(.65,1.,length((p-vec2(0.,-.42))/vec2(.16,.24)));g=goz+ag*.8+exp(-pow((r-.86)/.05,2.))*step(.25,fract(atan(p.y,p.x)*.9549))*.7;k=1.-smoothstep(.7,.98,r);}
 else{float c=p.x+.16*sin(p.y*7.)+.05,yr=smoothstep(.05,.09,abs(c)),h=exp(-pow((r-.72)/.07,2.))*yr,b=(1.-smoothstep(.055,.10,abs(p.y+p.x*.9)))*step(r,.55)*yr,b2=(1.-smoothstep(.055,.10,abs(p.y-p.x*.9)))*step(r,.55)*yr;g=h+max(b,b2);k=1.-smoothstep(.7,.98,r);}float s=.75+.25*sin(uT*2.4);gl_FragColor=vec4(mix(uBase,uHi,.65)*g*s*uG+uCore*g*g*.15*uG,min(.85,k*.42+g*.5)*uG);}`;
const kdBsMalz=(vs,fs,u)=>{const m=new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,toneMapped:false});m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;return m};
const kdBsRenkU=()=>({uBase:{value:new THREE.Color()},uHi:{value:new THREE.Color()},uCore:{value:new THREE.Color()}});
const kdBsRenkYaz=(u,r)=>{u.uBase.value.setHex(r.base);u.uHi.value.setHex(r.hi);u.uCore.value.setHex(r.core)};
const KD_BS_ISIKLAR=new Set(),KD_BS_SUREN=[['keskin','bsKeskin'],['dehset','bsDehset'],['zirh','bsZirh'],['coz','bsCozuk']];
function kdBsArc(s,blade,q,g){
 const u=s.arc.material.uniforms;
 s.arc.position.copy(blade[0]);
 const dir=u.uYon.value.subVectors(blade[1],blade[0]);
 u.uL.value=dir.length();dir.normalize();
 u.uW.value=.34+.035*q.index;
 u.uG.value=g;kdRuhRenk(u,q)
}
function kdBsIsikKur(a){
 const s={a,G:new THREE.Group(),g:{keskin:0,dehset:0,zirh:0,coz:0,kol:0},T:Math.random()*20,imza:'',bak:0,lv:{},deri:[],hiz:new THREE.Vector3(),es:new THREE.Vector3(1e9,0,0),ard:new THREE.Vector3(1e9,0,0),kay:new THREE.Vector3(),dogT:0,kurT:0};s.G.name='bs_suren';
 const U4=f=>({value:Array.from({length:4},f)});s.nu={uK:{value:Array.from({length:6},()=>new THREE.Vector3())},uB:U4(()=>new THREE.Color()),uH:U4(()=>new THREE.Color()),uG:U4(()=>0),uR:U4(()=>0),uT:{value:s.T},uPix:{value:600},uSey:{value:1}};
 const T=s.nu.uT,v=x=>({value:x}),ekle=(k,geo,vs,fs,u,ro,o)=>{const m=s[k]=new THREE.Mesh(geo,kdRuhMalz(vs,fs,kdRuhU(T,u),o));m.name='bs_'+k;m.visible=false;m.renderOrder=ro;return m};
 for(const [k,ro] of [['arc',8],['kol',8]])ekle(k,KD_BS_SERIT_GEO,KD_BS_SERIT_VS,KD_BS_ARC_FS,{uYon:v(new THREE.Vector3(0,1,0)),uW:v(.3),uL:v(1),uOn:v(1.1),uVur:v(0),uDuman:v(1)},ro,{side:THREE.DoubleSide});
 for(const [k,tur] of [['grip',0],['bas',1],['avuc',2]])ekle(k,KD_KARE_GEO,KD_FX_VS,KD_BS_GRIP_FS,{uTur:v(tur),uVur:v(0)},k==='grip'?7:9);
 ekle('guard',KD_RUH_KAFA_GEO,KD_RUH_KAFA_VS,KD_RUH_KAFA_FS,{...KD_RUH_KAFA_U,uDog:v(1),uDag:v(0),uGoz:v(1),uRuh:v(1),uCene:v(.2),uGeri:v(new THREE.Vector3())},7,{depthWrite:true});
 ekle('ward',KD_BS_WARD_GEO,KD_BS_WARD_VS,KD_BS_WARD_FS,{uKur:v(0),uCoz:v(0),uYer:v(0),uLod:v(0),uHitDirection:v(new THREE.Vector3(0,0,1)),uHitTime:v(9),uHitStrength:v(0),uShieldRadius:v(1.2)},6,{side:THREE.DoubleSide,forceSinglePass:false});
 ekle('iz',KD_BS_SERIT_GEO,KD_RUH_IZ_VS,KD_RUH_IZ_FS,{uAci:v(0),uBoy:v(.62),uR:v(1.2),uMer:v(new THREE.Vector3()),uHiz:v(s.hiz)},6,{side:THREE.DoubleSide});
 const E=[v(new THREE.Vector3()),v(new THREE.Vector3()),v(new THREE.Vector3())];s.eks=E;
 ekle('fear',KD_DH_YUZ_GEO,KD_DH_KAFA_VS,KD_DH_KAFA_FS,{...kdDhU(T,KD_DH_YUZ_U),uDog:v(1),uDag:v(0),uGoz:v(1),uCene:v(.12),uGeri:v(new THREE.Vector3())},7,{depthWrite:true});
 ekle('dum',KD_RUH_DUMAN_GEO[0],KD_DH_ALEV_VS,KD_DH_ALEV_FS,{...kdDhU(T),uBoy:v(1),uMer:v(new THREE.Vector3()),uHiz:v(s.hiz),uSag:E[0],uUst:E[1],uKam:E[2]},6);kdDhKur(s,T,E);
 for(const [k,mod] of [['tel',1],['kast',2]])ekle(k,KD_RUH_DUMAN_GEO[0],KD_RUH_DUMAN_VS,KD_RUH_DUMAN_FS,{uMod:v(mod),uBoy:v(1),uYuk:v(1.2),uMer:v(new THREE.Vector3()),uHiz:v(s.hiz),uSag:E[0],uUst:E[1],uKam:E[2]},mod?6:8);
 s.nok=new THREE.Points(KD_BS_NOKTA_GEO,kdBsMalz(KD_BS_NOKTA_VS,KD_BS_NOKTA_FS,s.nu));s.nok.renderOrder=7;
 s.dam=new THREE.Mesh(KD_KARE_GEO,kdBsMalz(KD_FX_VS,KD_BS_DAMGA_FS,{...kdBsRenkU(),uT:T,uG:{value:0},uTur:{value:1}}));s.dam.renderOrder=8;
 for(const k of KD_BS_PARCA){const o=s[k];o.frustumCulled=false;o.castShadow=o.receiveShadow=false;s.G.add(o)}KD_BS_ISIKLAR.add(s);return s}
/* Asanın yüzeyi: kuşanılan modelin kendi örgüsü ortak geometriyle bir kez daha çizilir; asa değişince yenilenir. */
function kdBsDeri(s,w,ac){
 if(!ac||!w?.parent){if(s.deri.length&&(!ac||!w))kdBsDeriSok(s);return}
 if(s.deriW===w)return;kdBsDeriSok(s);s.deriW=w;const u=w.userData,L=[],E=(u.bladeAxis||KD_BS_Y).clone(),W=new THREE.Vector3(),M=new THREE.Matrix4();w.updateWorldMatrix(true,true);const kok=w.getWorldScale(new THREE.Vector3()).x;
 w.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.userData.kdBsEk&&o.visible&&!o.material?.transparent&&o.geometry?.attributes.normal&&L.length<3)L.push(o)});
 for(const o of L){M.copy(w.matrixWorld).invert().multiply(o.matrixWorld);const uz=E.clone().transformDirection(M.clone().invert()),olc=o.getWorldScale(W).x,orj=new THREE.Vector3().setFromMatrixPosition(M).dot(E),k=Math.max(1e-6,olc/kok);
  const m=new THREE.Mesh(o.geometry,kdRuhMalz(KD_RUH_DERI_VS,KD_RUH_DERI_FS,kdRuhU(s.nu.uT,{uOlc:{value:olc},uEks:{value:uz},uAra:{value:new THREE.Vector2(((u.bladeStart||0)*.3-orj)/k,((u.bladeEnd||1)-orj)/k)},uOn:{value:1.1},uVur:{value:0}})));m.name='bs_deri';m.userData.kdBsEk=true;m.frustumCulled=false;m.renderOrder=5;m.visible=false;o.add(m);s.deri.push(m)}}
const KD_BS_Y=new THREE.Vector3(0,1,0);
function kdBsDeriSok(s){for(const m of s.deri){m.removeFromParent();m.material.dispose()}s.deri=[];s.deriW=null}
const KD_BS_PARCA=['nok','dam','arc','kol','grip','bas','avuc','fear','guard','ward','iz','dum','tel','kast',...KD_DH_PARCA];
const kdBsBedenler=a=>{const L=[];a.obj.traverseVisible(o=>{if(o.isSkinnedMesh&&o.skeleton?.bones.length>8&&!o.userData.kdBsEk&&o.geometry.attributes.skinIndex&&!o.material?.transparent&&!/kd_|wing|pelerin/i.test(o.name))L.push(o)});return L};
function kdBsBedenEk(s,kol,zirh){
 const L=kdBsBedenler(s.a),im=L.map(o=>o.uuid+o.geometry.uuid).join()+'|'+ +kol+ +zirh;if(im===s.imza)return;s.imza=im;kdBsBedenSok(s,false);s.bed=[];
 const ek=(o,g,fs,olc,sis,tur)=>{const u={...kdBsRenkU(),uT:s.nu.uT,uG:{value:0},uKat:{value:0},uAc:{value:0},uVur:{value:1},uVy:{value:new THREE.Vector3(0,0,1)},uSis:{value:sis},uOl:{value:olc.ol},uBas:{value:olc.bas}},m=new THREE.SkinnedMesh(g,kdBsMalz(KD_BS_BEDEN_VS,fs,u));m.bind(o.skeleton,o.bindMatrix);m.bindMode=o.bindMode;m.userData.kdBsEk=true;m.name='bs_beden';m.castShadow=m.receiveShadow=false;m.frustumCulled=false;m.renderOrder=tur?3:5;m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);o.parent.add(m);s.bed.push({m,u,tur})};
 for(const o of L){if(kol){const g=kdBsKolGeo(o);if(g)ek(o,g,KD_BS_KOL_FS,g.userData,.0028,1)}if(zirh)ek(o,o.geometry,KD_BS_ZIRH_FS,kdBsOlcu(o.geometry),.006,0)}
 if(kol&&!KD_BS_ZIRH_ON&&L.length){ek(L[0],L[0].geometry,KD_BS_ZIRH_FS,kdBsOlcu(L[0].geometry),.006,0);const m=KD_BS_ZIRH_ON=s.bed.pop().m;m.removeFromParent();try{renderer.compileAsync?.(m,camera,scene)?.catch?.(()=>{})}catch(e){}}}
let KD_BS_ZIRH_ON=null;// Zırh'ın gövde katmanı ilk kullanımdan önce derlenir
function kdBsBedenSok(s,imza=true){for(const b of s.bed||[]){b.m.removeFromParent();b.m.material.dispose()}s.bed=[];if(imza)s.imza=''}
function kdBsIsikBirak(a){const s=a?.kdBsIsik;if(!s)return;a.kdBsIsik=null;KD_BS_ISIKLAR.delete(s);kdBsBedenSok(s);kdBsDeriSok(s);s.G.removeFromParent();s.havuz.geometry.dispose();for(const k of KD_BS_PARCA)s[k].material.dispose()}
function kdBsSpirit(m,q,g,size,cam){
 const u=m.material.uniforms;kdRuhRenk(u,q);u.uG.value=g;
 m.visible=true;m.scale.setScalar(size);if(cam)m.quaternion.copy(cam.quaternion)
}
/* Kalkan bel ile göğüs arasında durur; tek koruyucu ruh yüzeyinde dört saniyede bir tur atar. */
const KD_BS_TUR=Math.PI*.5,KD_BS_Q=new THREE.Quaternion();
function kdBsOrbit(s,o,q,g,t,cam){
 const radius=1.18+.045*q.index,angle=t*KD_BS_TUR;
 kdBsSpirit(s.ward,q,g,1,null);s.ward.scale.set(radius,radius*1.05,radius);
 s.ward.position.set(o.x,o.y+.94,o.z);
 kdBsSpirit(s.guard,q,g,.345+.012*q.index,null);
 s.guard.position.set(o.x+radius*Math.sin(angle),o.y+1.02+.07*Math.sin(t*1.9),o.z+radius*Math.cos(angle));
 s.guard.rotation.set(.10*Math.sin(t*1.3),angle+.42,.10*Math.sin(t*.9),'YXZ')
}
/* Hazırlık: hareketin kendi zamanından okunur; başka oyuncuda da aynı çizilir, hareket kesilirse kendiliğinden söner. */
const KD_BS_HAZ={kd_magic_bskeskin:'keskin',kd_magic_bsdehset:'dehset',kd_magic_bszirh:'zirh'};
const kdBsS=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},kdBsPen=(a,b,c,d,x)=>kdBsS(a,b,x)*(1-kdBsS(c,d,x)),KD_BS_V=[0,1,2,3].map(()=>new THREE.Vector3());
function kdBsIsik(dt){
 const a=me;if(!a?.obj)return;const F=P.fx||{},r=kdMagSilahMi()&&a.kdMageStaff,staff=F.bsKeskin?.t>0&&a.kdMageStaff,var_=!!r||!!staff||F.bsCozuk?.t>0||F.bsDehset?.t>0||F.bsZirh?.t>0;let s=a.kdBsIsik;if(!var_&&!s)return;if(!a.obj.parent&&!kdReplay){kdBsIsikBirak(a);return}
 if(!s)s=a.kdBsIsik=kdBsIsikKur(a);s.son=now;const o=a.obj.position,uz=kdZhUzak(o.x,o.z),d=camera.position.distanceTo(o),lod=d<12?0:d<25?1:d<45?2:3,G=s.g,yum=(k,ac,h,i)=>G[k]=Math.max(0,Math.min(1,G[k]+(ac&&!dead?dt*h:-dt*i))),gor=!!a.obj.visible&&uz<3;
 yum('keskin',F.bsKeskin?.t>0&&(r||staff),4.5,2.4);yum('dehset',F.bsDehset?.t>0,1.65,.85);yum('zirh',F.bsZirh?.t>0,2.6,1.15);yum('coz',F.bsCozuk?.t>0,4,5);yum('kol',!!r,2.6,3.2);for(const [k,q] of KD_BS_SUREN)if(F[q]?.t>0)s.lv[k]=F[q].lv;else if(!(G[k]>0))s.lv[k]=0;
 if(!var_&&G.keskin+G.dehset+G.zirh+G.coz+G.kol<=0){kdBsIsikBirak(a);return}
 s.nu.uT.value=(s.nu.uT.value+dt)%1024;if(!s.G.parent)scene.add(s.G);s.G.visible=gor;const T=s.nu.uT.value;
 // hareketin anı: hazırlık ve normal atış
 const kl=a.an?.cur,ad=kl?.getClip().name||'',ud=kl?.getClip().userData,haz=dead?null:KD_BS_HAZ[ad],t=haz?kl.time:-1,atis=!dead&&ad.startsWith('kd_magic_volley'),ht=atis?(ud?.kdContact??ud?.hit??.3):0,topla=atis?kdBsPen(ht-.24,ht-.02,ht+.02,ht+.10,kl.time):0,bosal=atis?kdBsPen(ht-.03,ht+.01,ht+.05,ht+.24,kl.time):0;
 // hız: gövde gerçek hızının yumuşatılmışı; duman ve ruhlar onun gerisinde kalır
 if(s.es.x>1e8||Math.abs(o.x-s.es.x)+Math.abs(o.z-s.es.z)>6){s.es.copy(o);s.ard.copy(o);s.hiz.set(0,0,0);s.dhX=1e9}
 if(dt>0){const k=1-Math.exp(-dt*7),V=KD_BS_V[0].subVectors(o,s.es).divideScalar(dt);V.y=0;if(V.lengthSq()>64)V.setLength(8);s.hiz.lerp(V,k);s.es.copy(o);s.ard.lerp(o,1-Math.exp(-dt*8.5));s.kay.subVectors(s.ard,o);s.kay.y=0;if(s.kay.lengthSq()>.20)s.kay.setLength(.447);s.ard.x=o.x+s.kay.x;s.ard.z=o.z+s.kay.z}
 camera.matrixWorld.extractBasis(s.eks[0].value,s.eks[1].value,s.eks[2].value);
 const art=k=>kdSkillRank(s.lv[k]||(haz===k?a.kdBsLv:0)||1),usta=kdSkillRank(Math.max(1,s.lv.keskin||0,s.lv.zirh||0,s.lv.dehset||0,a.kdBsLv||1)),tav=1/(1+.13*Math.max(0,(G.keskin>.1)+(G.dehset>.1)+(G.zirh>.1)-1));
 // beden kabuğu: yalnız hazırlıkta ve kalkan kurulurken güçlü, sürerken belli belirsiz
 const zirhAc=G.zirh>0||haz==='zirh',ac=haz==='zirh'?kdBsPen(.22,.52,.66,1.05,t):0;
 if((s.bak-=dt)<=0||!zirhAc!==!s.zVar){s.bak=.45;s.zVar=!!zirhAc;kdBsBedenEk(s,gor&&uz<2&&!!r,gor&&lod<2&&!!zirhAc)}
 for(const b of s.bed||[]){const u=b.u;if(b.tur){kdBsRenkYaz(u,usta);u.uG.value=.55+.25*usta.index*.6+(haz?.5:0);u.uKat.value=usta.index}else{const q=art('zirh');kdBsRenkYaz(u,q);u.uG.value=Math.max(G.zirh*(.07+.012*q.index),ac*.34);u.uKat.value=q.index;u.uAc.value=ac*.7;const v=(now-(a.kdBsVurT??-9))/.42;u.uVur.value=v<0||v>1?1:v;u.uVy.value.set(Math.sin(a.kdBsVurD||0),.15,Math.cos(a.kdBsVurD||0)).normalize()}b.m.visible=gor}
 for(const k of KD_BS_PARCA)s[k].visible=false;const U=s.nu,cizi=gor&&uz<3;
 /* Büyülü Zırh */
 const hz=haz==='zirh'?kdBsS(.52,.92,t):0,zg=Math.max(G.zirh,hz>0?1:0);
 if(cizi&&zg>.01){
  const q=art('zirh'),u=s.ward.material.uniforms,yon=a.kdBsVurD||0,ac_=F.bsZirh?.t>0||haz==='zirh';
  kdBsOrbit(s,o,q,tav,T,camera);s.kurT=ac_?Math.max(hz,G.zirh*(hz>0?hz:1)):s.kurT;
  u.uKur.value=ac_?s.kurT:1;u.uCoz.value=ac_?0:1-G.zirh;u.uG.value=tav*(ac_?1:Math.min(1,G.zirh*2.5));u.uYer.value=gY(o.x,o.z);u.uLod.value=lod;u.uShieldRadius.value=s.ward.scale.x;
  u.uHitTime.value=Math.max(0,now-(a.kdBsVurT??-9));u.uHitStrength.value=a.kdBsVurG??1;u.uHitDirection.value.set(Math.sin(yon),.10,Math.cos(yon)).normalize();
  const c=T*KD_BS_TUR,kg=kdBsS(.62,1,u.uKur.value)*(1-u.uCoz.value),x=s.guard.material.uniforms;s.guard.visible=!!KD_RUH_KAFA&&kg>.02;x.uG.value=.7+.3*tav;x.uDog.value=kg;x.uDag.value=.08+.9*u.uCoz.value;x.uGoz.value=.95;x.uCene.value=.20+.07*Math.sin(T*2.3);
  x.uGeri.value.copy(s.hiz).multiplyScalar(-.045/s.guard.scale.x).applyQuaternion(KD_BS_Q.copy(s.guard.quaternion).invert());x.uGeri.value.z-=.16;
  if(lod<3){const z=s.iz.material.uniforms;s.iz.visible=kg>.05;kdRuhRenk(z,q);z.uG.value=kg*tav*(.80+.07*q.index);z.uAci.value=c;z.uR.value=s.ward.scale.x;z.uMer.value.set(o.x,s.guard.position.y,o.z)}
  if(lod<2){const m=s.tel.material.uniforms;s.tel.visible=true;s.tel.geometry=KD_RUH_DUMAN_GEO[lod||VQ()<.6?1:0];kdRuhRenk(m,q);m.uG.value=u.uKur.value*(1-u.uCoz.value)*(.50+.07*q.index);m.uBoy.value=s.ward.scale.x*(haz==='zirh'?.62+.38*hz:1);m.uMer.value.set(o.x,o.y+.94,o.z)}
 }
 /* Dehşet */
 if(cizi&&(G.dehset>.01||haz==='dehset'&&t>.62)){
  const q=art('dehset'),b=a.kdBsBas??=kdRigBone(a.obj,'Head'),u=s.fear.material.uniforms,ac_=F.bsDehset?.t>0,dg=ac_||haz==='dehset'?1:G.dehset,v=KD_BS_V[1];s.dogT=ac_||haz==='dehset'?Math.min(1,s.dogT+dt*(ac_?1.9:.45)):s.dogT;
  if(b)b.getWorldPosition(v);else v.set(o.x,o.y+1.62,o.z);const by=b?Math.max(v.y,o.y+1.2):v.y,sis=1+.24*(1-kdBsS(.2,1,s.dogT));s.basY=s.basY===undefined||Math.abs(by-s.basY)>1.5?by:s.basY+(by-s.basY)*(1-Math.exp(-dt*6));
  kdDhRenk(s.fear,q);kdBsSpirit(s.fear,q,.75+.25*tav,(.66+.018*q.index)*sis,null);s.fear.visible=KD_DH_YUZ;s.fear.position.set(o.x+s.kay.x*1.0,s.basY+.95+.022*q.index+Math.min(.42,.03+d*.036)+.035*Math.sin(T*1.55)+.012*Math.sin(T*3.7),o.z+s.kay.z*1.0);
  const kx=camera.position.x-s.fear.position.x,kz=camera.position.z-s.fear.position.z,ky=s.fear.position.y-camera.position.y,yw=Math.atan2(kx,kz);s.fear.rotation.set(Math.max(-.30,Math.min(.42,ky/Math.max(1,Math.hypot(kx,kz))*-.62))+.05*Math.sin(T*.8),yw+.27*Math.sin(T*.47)+.10*Math.sin(T*1.13),.045*Math.sin(T*.71),'YXZ');
  u.uDog.value=s.dogT;u.uDag.value=dg<1?kdBsS(1,.15,dg):0;u.uGoz.value=dg<1?kdBsS(.72,.98,dg):1;u.uCene.value=.035+.022*Math.sin(T*1.9)+.022*Math.sin(T*.63)+.16*Math.max(0,1-Math.abs(s.dogT-.72)/.28);
  u.uGeri.value.copy(s.hiz).multiplyScalar(-.055).applyQuaternion(KD_BS_Q.copy(s.fear.quaternion).invert());u.uGeri.value.z-=.18;u.uGeri.value.y+=.10;
  if(lod<3){const m=s.dum.material.uniforms;s.dum.visible=true;s.dum.geometry=KD_RUH_DUMAN_GEO[lod?1:0];kdDhRenk(s.dum,q);m.uG.value=Math.max(haz==='dehset'?kdBsS(.55,.85,t):0,Math.min(1,G.dehset*1.6))*(.82+.05*q.index);m.uBoy.value=s.fear.scale.x*(.96+.04*q.index);m.uMer.value.copy(s.fear.position);const z=s.sis;z.visible=s.fear.visible;kdDhRenk(z,q);z.material.uniforms.uG.value=m.uG.value*kdBsS(.05,.6,s.dogT)*(1-.8*u.uDag.value);z.quaternion.copy(camera.quaternion);z.scale.setScalar(s.fear.scale.x*1.28);z.position.copy(s.fear.position).addScaledVector(s.eks[2].value,-.30)}
 }else if(!(F.bsDehset?.t>0))s.dogT=0;
 if(cizi&&(G.dehset>.01||haz==='dehset'||s.dhA+s.dhY>.02))kdDhKare(s,o,art('dehset'),haz==='dehset'?t:-1,G.dehset,F.bsDehset?.t>0,lod,tav,G.zirh>.1,dt);else s.dhA=s.dhY=0;
 /* Yerden yükselen karanlık: Zırh'ın hazırlığı */
 if(cizi&&lod<2&&haz==='zirh'){const m=s.kast.material.uniforms,g=kdBsPen(.12,.42,.70,1.10,t);s.kast.visible=g>.01;s.kast.geometry=KD_RUH_DUMAN_GEO[lod||VQ()<.6?1:0];kdRuhRenk(m,art(haz));m.uG.value=g*.95;m.uBoy.value=.80;m.uYuk.value=.4+1.1*kdBsS(.15,.75,t);m.uMer.value.set(o.x,o.y,o.z)}
 /* Sol avuç: üç hazırlıkta da güç önce burada sıkışır */
 if(cizi&&lod<2&&haz){const g=haz==='keskin'?kdBsPen(.16,.44,.78,.92,t):haz==='zirh'?kdBsPen(.16,.42,.60,.82,t):kdBsPen(.26,.50,.80,1.0,t);if(g>.01){const p=kdBsAvucu(a),m=s.avuc.material.uniforms;kdBsSpirit(s.avuc,art(haz),g,(haz==='keskin'?.42:.50)*(1.25-.35*g),camera);s.avuc.position.copy(p);m.uVur.value=0}}
 /* Büyülü Keskinlik */
 const w=a.kdMageStaff?.holder,hk=haz==='keskin'&&!(G.keskin>=1)?kdBsS(.56,.825,t):0,kg=Math.max(G.keskin,hk>0?1:0);kdBsDeri(s,w,cizi&&lod<2&&kg>.01);
 if(cizi&&w?.parent&&(kg>.01||haz==='keskin')){
  const e=w.userData,K=U.uK.value,q=art('keskin'),X=e.bladeAxis||KD_BS_Y;w.localToWorld(K[0].copy(X).multiplyScalar(.04));w.localToWorld(K[1].copy(X).multiplyScalar(e.bladeEnd||1));
  const on=G.keskin>=1||!(hk>0)?1.1:hk*1.02,vur=Math.max(topla*.9,bosal,haz==='keskin'?kdBsPen(.80,.84,.88,1.12,t):0);
  if(kg>.01){const u=s.arc.material.uniforms;s.arc.visible=true;kdBsArc(s,K,q,kg*tav*(1+.35*topla));u.uOn.value=on;u.uVur.value=vur;
   for(const m of s.deri){m.visible=true;const y=m.material.uniforms;kdRuhRenk(y,q);y.uG.value=kg*tav;y.uOn.value=on;y.uVur.value=vur}
   if(lod<3){kdBsSpirit(s.bas,q,kg*tav*kdBsS(.82,1,on),(.50+.045*q.index)*(1-.18*topla+.30*bosal),camera);s.bas.position.copy(K[1]);s.bas.material.uniforms.uVur.value=vur}}
  if(lod<3){const g=Math.max(kg,haz==='keskin'?kdBsS(.30,.60,t)*.9:0);if(g>.01){kdBsSpirit(s.grip,q,g*tav,.40+.035*q.index,camera);w.localToWorld(s.grip.position.set(0,0,0));s.grip.material.uniforms.uVur.value=vur*.6}}
  // sol elden asaya atlayan ince arklar
  if(haz==='keskin'&&lod<2){const g=kdBsPen(.26,.42,.60,.74,t);if(g>.01){const p=kdBsAvucu(a),u=s.kol.material.uniforms,y=u.uYon.value;s.kol.visible=true;s.kol.position.copy(p);y.subVectors(K[0],p);u.uL.value=Math.max(.05,y.length());y.normalize();u.uW.value=.24;u.uG.value=g*tav;u.uVur.value=.8;u.uDuman.value=.45;kdRuhRenk(u,q)}}
 }
 // sol elin seyrek koru; başka hiçbir küme çizilmez
 s.nok.visible=uz<2&&gor&&!!r;if(s.nok.visible){s.el??=kdRigBone(a.obj,'LeftHand');s.el?.getWorldPosition(U.uK.value[4]);U.uG.value[2]=.44*G.kol;U.uR.value[2]=usta.index;U.uB.value[2].setHex(usta.base);U.uH.value[2].setHex(usta.hi);U.uPix.value=innerHeight*.9*(renderer.getPixelRatio?.()||1);U.uSey.value=VQ()<.6?.5:1}
 s.dam.visible=G.coz>.01&&uz<2;if(s.dam.visible){const u=s.dam.material.uniforms;kdBsRenkYaz(u,art('coz'));u.uG.value=G.coz*.9;const b=a.kdBsBas??=kdRigBone(a.obj,'Head');if(b){b.getWorldPosition(s.dam.position);s.dam.position.y+=.62}s.dam.scale.setScalar(.30);s.dam.quaternion.copy(camera.quaternion)}
}
{const o=kdTickBlessing;kdTickBlessing=function(dt){o(dt);kdBsIsik(dt)}}
{const o=kdRemovePeer;kdRemovePeer=function(id){const m=kdPeers.get(id)?.ctx?.[1],r=o.apply(this,arguments);kdBsIsikBirak(m);return r}}
{const o=backToSelect;backToSelect=function(){kdBsIsikBirak(me);return o.apply(this,arguments)}}
{const o=update;let t=0;update=function(dt){o(dt);if((t+=dt)<1)return;t=0;for(const s of [...KD_BS_ISIKLAR])if(now-s.son>1.5||now<s.son)kdBsIsikBirak(s.a)}}
/* ---- ısınma ---- */
let KD_BS_ORNEK=null;
function kdBsOrnekler(){if(KD_BS_ORNEK)return KD_BS_ORNEK;const L=KD_BS_ORNEK=[],c=camera.position,x=P?.x??c.x,z=P?.z??c.z,y=gY(x,z),isik=lightBurst,ses=playSnd,son=later;kdBsIsitma=true;lightBurst=()=>{};playSnd=()=>false;later=()=>{};kdDepth++;
 try{for(const [ad,a] of [['hazir',0],['hazir',1],['hazir',2],['hazir',5],['parmak',0],['temas',0],['temas',1],['inis',2],['kure',x+1],['kurevur',2],['dehset',0],['zirh',0]]){const n=KD_SPELL_FX.length;try{kdBsFx(ad,34,x,y+.5,z,.3,a,ad==='hazir'?.4:z+1)}catch(e){console.warn('Kılıç ısınma',ad,e.message)}for(const f of KD_SPELL_FX.splice(Math.min(n,KD_SPELL_FX.length))){scene.remove(f.obj);if(L.some(o=>o.material.fragmentShader===f.obj.material.fragmentShader&&o.material.vertexShader===f.obj.material.vertexShader)){if(f.own)f.obj.geometry.dispose();f.obj.material.dispose();continue}f.obj.visible=true;f.obj.frustumCulled=false;f.obj.kdPaylas=true;L.push(f.obj)}}
  const s=kdBsIsikKur(null);KD_BS_ISIKLAR.delete(s);for(const k of KD_BS_PARCA){const o=s[k];o.visible=true;o.removeFromParent();o.kdPaylas=true;L.push(o)}const D=new THREE.Mesh(KD_KARE_GEO,kdRuhMalz(KD_RUH_DERI_VS,KD_RUH_DERI_FS,kdRuhU(s.nu.uT,{uOlc:{value:1},uEks:{value:new THREE.Vector3(0,1,0)},uAra:{value:new THREE.Vector2(0,1)},uOn:{value:1},uVur:{value:0}})));D.kdPaylas=true;D.frustumCulled=false;L.push(D)
 }finally{kdBsIsitma=false;lightBurst=isik;playSnd=ses;later=son;kdDepth--}return L}
{const o=enterWorld;enterWorld=async function(){if(P?.cls==='mag'||kdPeers.size)await kdRuhYukle();return o.apply(this,arguments)}}
{const o=kdSavasIsit;kdSavasIsit=function(){const L=o();return kdMagSilahMi()?L.concat(kdBsOrnekler()):L}}
const kdBsArkada=()=>{kdRuhYukle();if(KD_BS_ORNEK)return;try{const G=new THREE.Group();G.add(...kdBsOrnekler());renderer.compileAsync?.(G,camera,scene)?.catch?.(()=>{})}catch(e){console.warn('Kılıç ısınma',e.message)}};
{const o=kdMagDalSec;kdMagDalSec=function(){const r=o.apply(this,arguments);if(r&&kdMagSilahMi())kdBsArkada();return r}}
{const o=kdAddPeer;kdAddPeer=async function(v){if(v?.cls==='mag'&&P?.cls!=='mag')kdBsArkada();return o.apply(this,arguments)}}
