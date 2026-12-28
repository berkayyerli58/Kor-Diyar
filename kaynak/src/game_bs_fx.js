/* =================== BÜYÜLÜ SİLAH USTASI · GÖRÜNÜŞ (250) ===================
   Tek giriş: kdBsFx(ad, kademe, x,y,z, yön, a, b). Hasar vermez; karşı oyuncuda da aynı çağrı çizilir. Renkler yalnız ortak
   beceri kademesinden gelir (kdSkillRank → kdZhRenk); siyah duman yalnız ikinci katmandır.
   Süren etkiler gerçek yüzeylere oturur: kılıcın kendi ağzı, bedenin ve sol kolun kendi örgüsü. Oyuncu başına en çok sekiz çizim. */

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
const KD_BS_YUZ_FS=`uniform float uAyna;void main(){vec2 p=(vUv-.5)*2.;p.x*=uAyna;float k=uAge,alt=(1.-smoothstep(-.9,.25,p.y)),n=n2(vec2(p.x*3.+uSeed,p.y*2.6+k*5.)),m=n2(vec2(p.x*7.-uSeed,p.y*5.+k*8.));p.x+=(n-.5)*(.09+.34*alt)+.05*sin(p.y*6.+k*10.+uSeed);p.y+=(m-.5)*.06;float ac=smoothstep(.08,.40,k);vec2 q=p-vec2(0.,.16);float d=length(q*vec2(1.62-.25*step(0.,q.y),q.y>0.?1.25:.92)),bas=1.-smoothstep(.56,.80,d),rim=exp(-pow((d-.66)/.10,2.));
 vec2 e=vec2(abs(p.x)-.225,p.y-.24);e.y-=e.x*.62;float cuk=1.-smoothstep(.55,1.15,length(e/vec2(.165,.105))),goz=exp(-pow(e.y/.020,2.)-pow(e.x/.085,2.)),kas=exp(-pow((e.y-.125+.30*e.x*e.x)/.030,2.))*(1.-smoothstep(.08,.24,abs(e.x))),burun=(1.-smoothstep(.5,1.,abs(p.x)/(.035+.11*clamp(.10-p.y,0.,.16))))*smoothstep(-.09,-.04,p.y)*(1.-smoothstep(.02,.10,p.y));
 vec2 a=vec2(p.x,p.y+.36);float ag=1.-smoothstep(.72,1.05,length(a/vec2(.135+.035*ac,.07+.23*ac))),agk=exp(-pow((length(a/vec2(.135+.035*ac,.07+.23*ac))-1.)/.16,2.)),yan=exp(-pow((abs(p.x)-.36-.10*p.y)/.05,2.))*(1.-smoothstep(-.05,.12,p.y))*smoothstep(-.55,-.2,p.y),sac=pow(1.-abs(2.*n2(vec2(p.x*9.+uSeed,p.y*1.6-k*4.))-1.),4.)*smoothstep(.15,.75,abs(p.y-.1)+abs(p.x)*.5);
 float lif=.35+.9*pow(n2(vec2(p.x*13.+uSeed,p.y*2.2-k*3.)),1.5),del=max(cuk,max(ag,burun)),g=(bas*(.10+.30*m)+rim*.40*lif+kas*.38*bas+agk*.30*bas*lif+yan*.26*bas+sac*.42*(1.-smoothstep(.70,1.05,length(p))))*(1.-del*.94),er=n2(p*4.+uSeed)*.6+n2(p*10.)*.4,coz=smoothstep(k*1.45-.62,k*1.45-.36,er),al=smoothstep(0.,.14,k)*coz*(1.-smoothstep(.86,1.,k))*(1.-smoothstep(.86,1.,length(p)));float teeth=ag*smoothstep(.54,.84,abs(a.y)/(.07+.23*ac))*smoothstep(.0,.42,cos(a.x*106.));
 float smoke=smoothstep(.24,.78,er)*(1.-smoothstep(.48,1.,length(p)))*(1.-del);
 vec3 c=mix(uBase,uHi,clamp(rim*.5*lif+kas*.6,0.,.8))*g*1.42+uBase*smoke*.78+uCore*(goz*1.85+teeth*.65);
 gl_FragColor=vec4(c*al*min(1.36,uGuc),min(.88,(bas*.39+del*bas*.56+g*.40+goz*.55+smoke*.34)*al));}`;
// Dehşet'in basıncı: yerde ilerleyen ince cephe ve arkasında çöken gölge.
const KD_BS_BASINC_FS=`void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;vec2 d=p/max(r,.001);float k=uAge,R=.96*(1.-pow(1.-k,2.5)),n=n2(d*4.+uSeed+p*3.)*.6+n2(d*13.-k*3.)*.4,on=cep(r,R,.020,.05)*(.35+.9*n),golge=smoothstep(R,R*.45,r)*(1.-smoothstep(.05,.85,k))*(.35+.5*n),dis=pow(1.-abs(2.*n2(d*9.+uSeed)-1.),5.)*smoothstep(R*.35,R,r)*step(r,R)*.6,son=1.-smoothstep(.45,1.,k);vec3 c=mix(uBase,uHi,on)*(on+dis*.6)+uCore*on*on*.35;gl_FragColor=vec4(c*son*uGuc,min(.74,golge+on*.4)*son);}`;
// Zırhın arkasında açılan kırık çember.
const KD_BS_CEMBER_FS=`uniform float uDis;void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x)/6.28318+.5,k=uAge,ac=mix(1.-pow(1.-min(1.,k*2.6),3.),1.,0.),R=mix(.66*mix(1.35,1.,ac),.30+.62*ac,uDis),b=a+k*.16,id=floor(b*9.),q=fract(b*9.),par=smoothstep(.02,.08,q)*smoothstep(.98,.90-.25*h2(vec2(id,uSeed)),q),w=.030+.035*h2(vec2(id,4.)),h=(1.-smoothstep(w*.55,w,abs(r-R)))*par,ic=exp(-pow((r-R+.13)/.008,2.))*step(.35,fract(a*5.-k*.4)),dik=pow(1.-abs(2.*n2(vec2(a*24.+uSeed,r*2.-k*3.))-1.),6.)*smoothstep(R,R-.30,r)*smoothstep(R-.45,R-.12,r)*.5,al=smoothstep(0.,.12,k)*(1.-smoothstep(.60,1.,k)),kar=smoothstep(R,.0,r)*(1.-uDis)*.40;vec3 c=mix(uBase,uHi,h*.6)*(h*.9+dik)+uCore*(ic*.55+h*.22);gl_FragColor=vec4(c*al*uGuc*yak(),min(.78,(kar+h*.6+dik*.3)*al));}`;
// Kesiğin izi: tek ince yarık, iki yana ayrılan kor.
const KD_BS_KESIK_FS=`uniform float uEgim;void main(){vec2 p=(vUv-.5)*2.;float k=uAge,c0=cos(uEgim),s0=sin(uEgim);p=mat2(c0,-s0,s0,c0)*p;p.y+=.16*p.x*p.x-.05;float x=p.x,on=-1.+k*7.,w=.11*pow(max(0.,1.-x*x),1.4)*(1.-.75*k),d=abs(p.y),n=n2(vec2(x*7.+uSeed,p.y*9.-k*6.)),y=(1.-smoothstep(w*.25,w+.004,d))*step(x,on),kor=exp(-d*(9.+10.*k))*n*max(0.,1.-x*x)*step(x,on+.2),son=1.-smoothstep(.30,1.,k);vec3 c=uCore*y*.85+uHi*(y*.4+kor*.55)+uBase*kor*.8;gl_FragColor=vec4(c*son*uGuc*yak(),min(.72,(y*.7+kor*.45)*son));}`;

/* ---- çizim yardımcıları ---- */
const kdBsSerit=(C,fs,x,y,z,yon,L,w,om,o={})=>{const m=new THREE.Mesh(KD_BS_SERIT_GEO,kdZhMalz(C,fs,{uYon:{value:yon.clone().normalize()},uL:{value:L},uW:{value:w},uInce:{value:o.ince||0},...(o.u||{})},KD_BS_SERIT_VS));m.name='bs_serit';m.position.set(x,y,z);m.frustumCulled=false;m.renderOrder=7;return kdFxAdd(m,om,false,o.iz||null,{priority:o.on??5,delay:o.gec||0})};
// Dünyada duran levha: yüzü dir yönüne bakar.
const kdBsLevha=(C,fs,x,y,z,dir,en,om,o={})=>{const m=new THREE.Mesh(KD_KARE_GEO,kdZhMalz(C,fs,o.u||{}));m.name='bs_levha';m.position.set(x,y,z);m.rotation.set(o.eg||0,dir,0,'YXZ');m.scale.setScalar(en);m.frustumCulled=false;m.renderOrder=o.ro||6;return kdFxAdd(m,om,false,o.iz||null,{priority:o.on??4,delay:o.gec||0})};
const kdBsUc=(a,k=.96)=>{const h=a?.kdBs?.holder,u=h?.userData;return h?.parent?h.localToWorld(new THREE.Vector3(0,u.bladeStart+(u.bladeEnd-u.bladeStart)*k,0)):kdAyKemik(a,'RightHand')};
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
  else if(ad==='keskin'){if(uz>1)return;const yer=q=>kdBsUc(ben,Math.max(0,Math.min(1,(q*om-.28)/Math.max(.1,om-.30)))),p=yer(0);
   kdZhKare(C,KD_BS_COZEK_FS,p.x,p.y,p.z,.40+.09*i,.40+.09*i,om,0,{},(o,q)=>{o.position.copy(yer(q));o.visible=q*om>.24},false,4);
   if(!uz)for(let q=0;q<3+i;q++)later(.32+(om-.36)*q/(3+i),()=>{if(ben?.kdBsAd!=='keskin'||!ben.kdBs)return;const e=kdBsUc(ben,q/(3+i));kdZhZerre(C,e.x,e.y,e.z,6+i,{hiz:.45,yukari:.8,dus:.5,r:.05,om:.5})});
   later(om+.02,()=>{if(!ben?.kdBs||ben.kdBsAd!=='keskin')return;const e=kdBsUc(ben,.9);kdZhKare(C,KD_BS_IGNE_FS,e.x,e.y,e.z,(.55+.10*i),(.55+.10*i),.24,0,{uIgne:{value:7+2*i}},null,false,4);lightBurst(e.x,e.y,e.z,C.r[1],3+2*i,.16)})}
  else if(ad==='dehset'){const p=kdBsGogus(ben);kdCekFx([0x0d0914,C.r[1]],p.x,p.y-.2,p.z,Math.round((26+10*i)*k.adet),1.9+.2*i,om*.85,.05,kdAyIz(ben,kdBsGogus));if(uz<2)kdAyYer(C,KD_BS_GIRDAP_FS,x,z,1.5+.15*i,om+.15,{u:{uKol:{value:3+i}},on:3})}
  else if(ad==='zirh'){const p=kdBsGogus(ben);if(uz<2)kdBsLevha(C,KD_BS_CEMBER_FS,x-sx*.42,p.y+.05,z-sz*.42,dir,1.75+.18*i,om+.25,{u:{uDis:{value:0}},on:5});kdCekFx([C.r[1],C.r[2]],p.x,p.y,p.z,Math.round((22+9*i)*k.adet),1.7+.15*i,om*.8,.10,kdAyIz(ben,kdBsGogus));if(ben)ben.kdBsZirhAc=now+om*.55}},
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
 dehset(C,x,y,z,dir,a,b,uz){const i=C.i,k=C.k,n=[1,2,3,5][i],ben=me;kdAyYer(C,KD_BS_BASINC_FS,x,z,3.72+.60*i,1.04+.09*i,{on:6});
  // Central spectre rises above the head. Paired echoes fan out below it.
  for(let q=0;q<(uz>1?1:n);q++){
   const side=q%2?1:-1,f=dir+side*(.96+.96*Math.floor((q-1)/2)),X=Math.sin(f),Z=Math.cos(f);
   const size=(q?1.52:2.08)*(.98+.13*i),reach=q?2.02+.28*i:0;
   kdZhKare(C,KD_BS_YUZ_FS,x,y+2.6,z,size,size,1.28+.11*i,.045*q,{uAyna:{value:side}},(o,t)=>{
    const e=1-(1-t)**2.6,g=.52+.48*kdAyS(0,.26,t),d=reach*(.22+.78*e);
    o.position.set(x+X*d,y+(q?1.04+.23*q:2.38)+e*(q?.83:1.32),z+Z*d);
    o.scale.set(size*g,size*g*(1+.18*t),1)
   },false,q?4:6)
  }
  if(uz>1)return;kdZhZerre(C,x,y+.8,z,16+6*i,{hiz:2.4,yukari:1.0,dus:.5,r:.3,om:.75});kdTozFx(x,gY(x,z),z,5+i,1.6,.7);lightBurst(x,y+1.3,z,C.r[1],5+2*i,.22);if(ben)ben.kdBsDehAc=now},
 zirh(C,x,y,z,dir,a,b,uz){const i=C.i,ben=me,p=kdBsGogus(ben),sx=Math.sin(dir),sz=Math.cos(dir);if(ben)ben.kdBsZirhVur=now;
  if(!uz)kdAySarmal(C,x,y,z,.92,{r0:.42,r1:1.22+.14*i,boy:2.18,tur:1.12,don:.68,say:2+i,en:.08+.016*i});
  kdBsLevha(C,KD_BS_CEMBER_FS,x,p.y,z,dir,1.5+.2*i,.55,{u:{uDis:{value:1}},on:6});if(uz>1)return;
  if(i>0)kdBsLevha(C,KD_BS_CEMBER_FS,x,gY(x,z)+.9,z,dir,1.9+.2*i,.60,{u:{uDis:{value:1}},eg:-Math.PI/2,gec:.05,on:4});kdZhZerre(C,x,y+.35,z,16+6*i,{hiz:1.5,yukari:.9,dus:.6,r:.35,boydan:1.4,om:.7});lightBurst(p.x,p.y,p.z,C.r[1],5+2*i,.20)},
 korudu(C,x,y,z,dir,a,b,uz){const ben=me;if(ben){ben.kdBsVurT=now;ben.kdBsVurD=dir}if(uz>1||!throttle('bskor',.14))return;kdBsLevha(C,KD_BS_KIRIK_FS,x+Math.sin(dir)*.52,y+1.2,z+Math.cos(dir)*.52,dir,.85+.10*C.i,.30,{u:{uIc:{value:0}},on:3})},
 yansidi(C,x,y,z,dir,tx,tz,uz){const s=new THREE.Vector3(tx-x,(gY(tx,tz)+1.0)-(y+1.15),tz-z),L=Math.min(6,s.length());kdBsSerit(C,KD_BS_MIZRAK_FS,x+Math.sin(dir)*.35,y+1.15,z+Math.cos(dir)*.35,s,Math.max(.6,L-.35),.16+.03*C.i,.24,{ince:1,on:5});if(uz<2)kdZhKare(C,KD_BS_IGNE_FS,tx,gY(tx,tz)+1.0,tz,.8,.8,.26,.07,{uIgne:{value:7}},null,false,3)},
 emdi(C,x,y,z,dir,a,b,uz){if(uz>1)return;const p=kdBsGogus(me);kdCekFx([C.r[1],C.r[0]],p.x,p.y,p.z,8+2*C.i,.75,.34,0,kdAyIz(me,kdBsGogus))},
 kesti(C,x,y,z,dir,g,b,uz){const i=C.i,e=(1.0+.20*i)*Math.max(.5,Math.min(1.4,g))*Math.min(1.35,C.k.boy);kdZhKare(C,KD_BS_KESIK_FS,x,y,z,e,e,.28,0,{uEgim:{value:-1.1+2.2*Math.random()}},null,false,4);if(uz<2)kdZhZerre(C,x,y,z,6+2*i,{yon:dir,yay:.7,hiz:1.5+.2*i,dus:.8,r:.06,om:.42})}
};
let kdBsIsitma=false;
function kdBsFx(ad,lv,x,y,z,dir=0,a=0,b=0){if(![lv,x,y,z,dir,a,b].every(Number.isFinite)||!Object.hasOwn(KD_BS_CIZ,ad))return;const uz=kdBsIsitma?0:kdZhUzak(x,z);if(uz>2)return;lv=Math.max(1,Math.min(34,lv));const C=kdZhRenk(lv),boost=uz||ad==='temas'||ad==='korudu'?1:1.24;
 KD_BS_CIZ[ad]({...C,k:{...C.k,guc:C.k.guc*boost,boy:C.k.boy*(1+(boost-1)*.66)},lv},x,y,z,dir,a,b,uz)}
kdBsFx=kdWrap('bsfx',kdBsFx);

/* =================== süren görünüş ===================
   Kılıç kabuğu: gerçek ağzın örgüsünden kesilir; uAU ağız boyu, uAK keskin kenara yakınlık. */
const KD_BS_KABUK=new WeakMap();
function kdBsAgizGeo(inner){
 const k0=inner.children[0];if(!k0)return null;const kaynak=[];inner.updateMatrixWorld(true);const ters=inner.matrixWorld.clone().invert(),u=inner.userData,sy=inner.scale.y||1,y0=u.bladeStart/sy,y1=u.bladeEnd/sy;
 inner.traverse(o=>{if(o.isMesh&&o.geometry?.attributes.position&&o.name!=='KDOriginalForgedMark'&&!o.userData.kdBsEk&&!o.isInstancedMesh)kaynak.push(o)});const an=kaynak[0]?.geometry;if(!an)return null;if(KD_BS_KABUK.has(an))return KD_BS_KABUK.get(an);
 const P3=[],N=[],A=[],v=new THREE.Vector3(),n=new THREE.Vector3(),nm=new THREE.Matrix3(),W=[];
 for(const o of kaynak){const g=o.geometry,p=g.attributes.position,q=g.attributes.normal,ix=g.index,m=ters.clone().multiply(o.matrixWorld);nm.getNormalMatrix(m);const say=ix?ix.count:p.count;
  for(let i=0;i+2<say;i+=3){const T=[0,1,2].map(j=>ix?ix.getX(i+j):i+j),K=T.map(t=>v.fromBufferAttribute(p,t).applyMatrix4(m).clone());if(K.some(c=>c.y<y0-.012))continue;T.forEach((t,j)=>{if(q)n.fromBufferAttribute(q,t).applyMatrix3(nm).normalize();else n.set(0,0,1);P3.push(K[j].x,K[j].y,K[j].z);N.push(n.x,n.y,n.z);W.push([(K[j].y-y0)/(y1-y0),K[j].x])})}}
 if(!P3.length){KD_BS_KABUK.set(an,null);return null}
 // Her yükseklikte ağzın kendi genişliği: kenar maskesi eğri ağızlarda da kenarı izler.
 const B=24,lo=Array(B+1).fill(1e9),hi=Array(B+1).fill(-1e9);for(const [t,x] of W){const b=Math.max(0,Math.min(B,Math.round(t*B)));lo[b]=Math.min(lo[b],x);hi[b]=Math.max(hi[b],x)}for(let i=1;i<=B;i++)if(lo[i]>1e8){lo[i]=lo[i-1];hi[i]=hi[i-1]}for(let i=B-1;i>=0;i--)if(lo[i]>1e8){lo[i]=lo[i+1];hi[i]=hi[i+1]}
 for(const [t,x] of W){const b=Math.max(0,Math.min(B,t*B)),i=Math.min(B-1,Math.floor(b)),f=b-i,l=lo[i]+(lo[i+1]-lo[i])*f,h=hi[i]+(hi[i+1]-hi[i])*f;A.push(t,Math.min(1,Math.abs((x-(l+h)/2)/Math.max(.004,(h-l)/2))))}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P3,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aA',new THREE.Float32BufferAttribute(A,2));KD_BS_KABUK.set(an,g);return g}
const KD_BS_KABUK_VS='attribute vec2 aA;varying vec2 vA;varying vec3 vN,vE,vP;uniform float uSis,uT;void main(){vA=aA;vP=position;vec3 n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);m.xyz+=n*uSis*(.35+.65*aA.y);vN=n;vE=-m.xyz;gl_Position=projectionMatrix*m;}';
const KD_BS_YUZEY='varying vec2 vA;varying vec3 vN,vE,vP;uniform float uT,uG,uKat,uDalga;uniform vec3 uBase,uHi,uCore;'+KD_DEV_GURULTU;
const KD_BS_AGIZ_FS=KD_BS_YUZEY+`void main(){float t=vA.x,k=vA.y,f=pow(1.-abs(dot(normalize(vN),normalize(vE))),2.2),n=n2(vec2(t*9.-uT*1.9,vP.x*22.+uT*.3))*.6+n2(vec2(t*23.-uT*3.4,vP.x*41.))*.4,ken=smoothstep(.62,1.,k),dik=pow(1.-abs(2.*n2(vec2(t*6.-uT*.8,vP.x*9.+vP.z*9.))-1.),7.),par=exp(-pow((fract(t*.8-uT*.42)-.5)/.07,2.)),dal=exp(-pow((t-uDalga)/.09,2.)),on=smoothstep(uDalga+.04,uDalga-.06,t);
 float kk=step(.5,uKat),kg=step(1.5,uKat),kp=step(2.5,uKat);float g=ken*(.26+.34*n+.16*kk)+f*(.16+.10*uKat)+dik*(.20+.16*kk)*(.4+.6*n)+par*ken*.55+kg*smoothstep(.45,.85,n)*.24+kp*dik*.30;g=g*on+dal*1.1;g*=uG*smoothstep(-.02,.10,t);vec3 c=mix(uBase,uHi,clamp(ken*.7+f+par*.4,0.,1.));c=mix(c,uCore,clamp(par*ken*.7+dal*.8+kp*(1.-ken)*dik*.6,0.,1.));gl_FragColor=vec4(c*g,min(.62,g*.40));}`;
const KD_BS_HALE_FS=KD_BS_YUZEY+`void main(){float t=vA.x,k=vA.y,f=abs(dot(normalize(vN),normalize(vE))),n=n2(vec2(t*6.-uT*2.6,vP.x*16.+vP.z*16.+uT*.6))*.55+n2(vec2(t*15.-uT*5.2,vP.x*33.))*.45,al=smoothstep(.34,.72,n+.07*uKat*(.3+t*.5))*(.35+.65*k)*smoothstep(-.02,.16,t)*smoothstep(uDalga+.04,uDalga-.06,t);float g=al*(.30+.10*uKat)*uG*(1.-.55*f);vec3 c=mix(uBase,uHi,smoothstep(.55,.95,n))+uCore*step(2.5,uKat)*pow(n,4.)*.9;gl_FragColor=vec4(c*g*1.15,min(.40,al*.30*uG));}`;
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
// Dehşet'in yerdeki silik işareti ve başın üstündeki küçük damga; çözülmüş oyuncuda kırık mühür.
const KD_BS_YER_FS=`varying vec2 vUv;uniform float uT,uG,uKat;uniform vec3 uBase,uHi,uCore;${KD_DEV_GURULTU}void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x),s=a/6.28318+uT*.012,q=fract(s*5.)-.5,n=n2(p*3.+uT*.25),L=.52+.20*cos(q*6.28318),h=exp(-pow((r-L)/.022,2.)),d=exp(-pow(q*r/.026,2.))*smoothstep(.20,.32,r)*smoothstep(.80,.55,r),i=exp(-pow((r-.30)/.014,2.))*step(.3,fract(s*10.)),kar=smoothstep(.95,.2,r)*(.20+.22*n);float g=(h*.55+d*.5+i*.45*step(.5,uKat))*(.45+.55*n)*uG;gl_FragColor=vec4(mix(uBase,uHi,h*.5)*g*.75,min(.5,(kar+g*.25)*uG));}`;
const KD_BS_DAMGA_FS=`varying vec2 vUv;uniform float uT,uG,uTur;uniform vec3 uBase,uHi,uCore;${KD_DEV_GURULTU}void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float g,k;if(uTur<.5){vec2 e=vec2(abs(p.x)-.30,p.y-.10);e.y-=e.x*.6;float goz=1.-smoothstep(.6,1.,length(e/vec2(.24,.11)));float ag=1.-smoothstep(.65,1.,length((p-vec2(0.,-.42))/vec2(.16,.24)));g=goz+ag*.8+exp(-pow((r-.86)/.05,2.))*step(.25,fract(atan(p.y,p.x)*.9549))*.7;k=1.-smoothstep(.7,.98,r);}
 else{float c=p.x+.16*sin(p.y*7.)+.05,yr=smoothstep(.05,.09,abs(c)),h=exp(-pow((r-.72)/.07,2.))*yr,b=(1.-smoothstep(.055,.10,abs(p.y+p.x*.9)))*step(r,.55)*yr,b2=(1.-smoothstep(.055,.10,abs(p.y-p.x*.9)))*step(r,.55)*yr;g=h+max(b,b2);k=1.-smoothstep(.7,.98,r);}float s=.75+.25*sin(uT*2.4);gl_FragColor=vec4(mix(uBase,uHi,.65)*g*s*uG+uCore*g*g*.15*uG,min(.85,k*.42+g*.5)*uG);}`;
const kdBsMalz=(vs,fs,u)=>{const m=new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,toneMapped:false});m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;return m};
const kdBsRenkU=()=>({uBase:{value:new THREE.Color()},uHi:{value:new THREE.Color()},uCore:{value:new THREE.Color()}});
const kdBsRenkYaz=(u,r)=>{u.uBase.value.setHex(r.base);u.uHi.value.setHex(r.hi);u.uCore.value.setHex(r.core)};
const KD_BS_ISIKLAR=new Set(),KD_BS_SUREN=[['keskin','bsKeskin'],['dehset','bsDehset'],['zirh','bsZirh'],['coz','bsCozuk']];
// One camera-facing ribbon in world space. Noise follows the steel, not the screen.
const KD_BS_ARC_FS=`varying vec2 vUv;
uniform float uT,uG,uKat;
uniform vec3 uBase,uHi,uCore;
${KD_DEV_GURULTU}
void main(){
 float x=vUv.x,y=vUv.y*2.-1.,t=uT*2.3;
 float endMask=smoothstep(0.,.10,x)*(1.-smoothstep(.90,1.,x));
 float span=.12+.88*endMask;
 float flicker=n2(vec2(4.*x,t));
 float wave=(n2(vec2(9.*x,t*2.))-.5)*.60+(n2(vec2(22.*x,-t*3.))-.5)*.23;
 float a=abs(y-span*(.33+wave)),b=abs(y+span*(.4-wave*.73+.12*sin(x*28.+t)));
 float d=min(a,b);
 float core=1.-smoothstep(.012,.055+fwidth(d)*.42,d);
 float haze=exp(-y*y*4.)*(.32+.54*flicker)+.62*exp(-9.*d);
 float spark=exp(-abs(x-fract(t*.63))*32.-abs(y)*4.);
 float g=uG*endMask*(1.-smoothstep(.76,1.,abs(y)));
 vec3 c=uBase*haze+uHi*(.44*haze+.28*spark)+uCore*(.65+.13*uKat)*core;
 gl_FragColor=vec4(c*g,.18*g*haze);
}`;
function kdBsArc(s,blade,q,g){
 const u=s.arc.material.uniforms;
 s.arc.position.copy(blade[0]);
 const dir=u.uYon.value.subVectors(blade[1],blade[0]);
 u.uL.value=dir.length();dir.normalize();
 u.uW.value=.52+.115*q.index;
 u.uG.value=g*(.58+.18*q.power);u.uKat.value=q.index;
 kdBsRenkYaz(u,q)
}
function kdBsIsikKur(a){
 const s={a,G:new THREE.Group(),g:{keskin:0,dehset:0,zirh:0,coz:0,kol:0},T:Math.random()*20,imza:'',bak:0,dalga:1.3,lv:{},x:1e9,z:1e9};s.G.name='bs_suren';
 const U4=f=>({value:Array.from({length:4},f)});s.nu={uK:{value:Array.from({length:6},()=>new THREE.Vector3())},uB:U4(()=>new THREE.Color()),uH:U4(()=>new THREE.Color()),uG:U4(()=>0),uR:U4(()=>0),uT:{value:0},uPix:{value:600},uSey:{value:1}};
 s.arc=new THREE.Mesh(KD_BS_SERIT_GEO,kdBsMalz(KD_BS_SERIT_VS,KD_BS_ARC_FS,{...kdBsRenkU(),uT:s.nu.uT,uG:{value:0},uKat:{value:0},uYon:{value:new THREE.Vector3()},uW:{value:0},uL:{value:0}}));
 s.arc.material.side=THREE.DoubleSide;s.arc.renderOrder=7;s.arc.visible=false;
 s.nok=new THREE.Points(KD_BS_NOKTA_GEO,kdBsMalz(KD_BS_NOKTA_VS,KD_BS_NOKTA_FS,s.nu));s.nok.renderOrder=7;
 const g=new THREE.PlaneGeometry(1.9,1.9,8,8);g.rotateX(-Math.PI/2);s.yer=new THREE.Mesh(g,kdBsMalz(KD_FX_VS,KD_BS_YER_FS,{...kdBsRenkU(),uT:s.nu.uT,uG:{value:0},uKat:{value:0}}));Object.assign(s.yer.material,{polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-12});s.yer.renderOrder=4;
 s.dam=new THREE.Mesh(KD_KARE_GEO,kdBsMalz(KD_FX_VS,KD_BS_DAMGA_FS,{...kdBsRenkU(),uT:s.nu.uT,uG:{value:0},uTur:{value:0}}));s.dam.renderOrder=8;
 for(const o of [s.nok,s.yer,s.dam,s.arc]){o.frustumCulled=false;s.G.add(o)}KD_BS_ISIKLAR.add(s);return s}
function kdBsKilicEk(s,r){ // gerçek ağza oturan iki kabuk
 if(s.kab?.h===r.holder)return s.kab;kdBsKilicSok(s);const g=kdBsAgizGeo(r.inner);if(!g)return s.kab={h:r.holder,L:[]};
 const u={...kdBsRenkU(),uT:s.nu.uT,uG:{value:0},uKat:{value:0},uDalga:{value:0},uSis:{value:.0022}},u2={...u,uSis:{value:.02},uG:{value:0}},A=new THREE.Mesh(g,kdBsMalz(KD_BS_KABUK_VS,KD_BS_AGIZ_FS,u)),B=new THREE.Mesh(g,kdBsMalz(KD_BS_KABUK_VS,KD_BS_HALE_FS,u2));B.material.side=THREE.DoubleSide;
 for(const m of [A,B]){m.userData.kdBsEk=true;m.name='bs_agiz';m.castShadow=m.receiveShadow=false;m.frustumCulled=false;m.renderOrder=6;r.inner.add(m)}return s.kab={h:r.holder,L:[A,B],u,u2}}
function kdBsKilicSok(s){for(const m of s.kab?.L||[]){m.removeFromParent();m.material.dispose()}s.kab=null}
const kdBsBedenler=a=>{const L=[];a.obj.traverseVisible(o=>{if(o.isSkinnedMesh&&o.skeleton?.bones.length>8&&!o.userData.kdBsEk&&o.geometry.attributes.skinIndex&&!o.material?.transparent&&!/kd_|wing|pelerin/i.test(o.name))L.push(o)});return L};
function kdBsBedenEk(s,kol,zirh){
 const L=kdBsBedenler(s.a),im=L.map(o=>o.uuid+o.geometry.uuid).join()+'|'+ +kol+ +zirh;if(im===s.imza)return;s.imza=im;kdBsBedenSok(s,false);s.bed=[];
 const ek=(o,g,fs,olc,sis,tur)=>{const u={...kdBsRenkU(),uT:s.nu.uT,uG:{value:0},uKat:{value:0},uAc:{value:0},uVur:{value:1},uVy:{value:new THREE.Vector3(0,0,1)},uSis:{value:sis},uOl:{value:olc.ol},uBas:{value:olc.bas}},m=new THREE.SkinnedMesh(g,kdBsMalz(KD_BS_BEDEN_VS,fs,u));m.bind(o.skeleton,o.bindMatrix);m.bindMode=o.bindMode;m.userData.kdBsEk=true;m.name='bs_beden';m.castShadow=m.receiveShadow=false;m.frustumCulled=false;m.renderOrder=tur?3:5;m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);o.parent.add(m);s.bed.push({m,u,tur})};
 for(const o of L){if(kol){const g=kdBsKolGeo(o);if(g)ek(o,g,KD_BS_KOL_FS,g.userData,.0028,1)}if(zirh)ek(o,o.geometry,KD_BS_ZIRH_FS,kdBsOlcu(o.geometry),.006,0)}}
function kdBsBedenSok(s,imza=true){for(const b of s.bed||[]){b.m.removeFromParent();b.m.material.dispose()}s.bed=[];if(imza)s.imza=''}
function kdBsIsikBirak(a){const s=a?.kdBsIsik;if(!s)return;a.kdBsIsik=null;KD_BS_ISIKLAR.delete(s);kdBsKilicSok(s);kdBsBedenSok(s);s.G.removeFromParent();s.yer.geometry.dispose();for(const o of [s.nok,s.yer,s.dam,s.arc])o.material.dispose()}
function kdBsIsik(dt){
 const a=me;if(!a?.obj)return;const F=P.fx||{},r=a.kdBs,var_=!!r||F.bsCozuk?.t>0||F.bsDehset?.t>0||F.bsZirh?.t>0;let s=a.kdBsIsik;if(!var_&&!s)return;if(!a.obj.parent&&!kdReplay){kdBsIsikBirak(a);return}
 if(!s)s=a.kdBsIsik=kdBsIsikKur(a);s.son=now;const o=a.obj.position,uz=kdZhUzak(o.x,o.z),G=s.g,yum=(k,ac,h=2.6)=>G[k]=Math.max(0,Math.min(1,G[k]+(ac&&!dead?dt*h:-dt*h*1.25))),gor=!!a.obj.visible&&uz<3;
 yum('keskin',F.bsKeskin?.t>0&&r,3.2);yum('dehset',F.bsDehset?.t>0);yum('zirh',F.bsZirh?.t>0);yum('coz',F.bsCozuk?.t>0,4);yum('kol',!!r);for(const [k,q] of KD_BS_SUREN)if(F[q]?.t>0)s.lv[k]=F[q].lv;else if(!(G[k]>0))s.lv[k]=0;
 if(!var_&&G.keskin+G.dehset+G.zirh+G.coz+G.kol<=0){kdBsIsikBirak(a);return}
 s.nu.uT.value=(s.nu.uT.value+dt)%1000;if(!s.G.parent)scene.add(s.G);s.G.visible=gor;
 const art=k=>kdSkillRank(s.lv[k]||1),usta=kdSkillRank(Math.max(1,s.lv.keskin||0,s.lv.zirh||0,s.lv.dehset||0,a.kdBsLv||1));
 // kılıç
 if(r&&G.keskin>0&&gor){const K=kdBsKilicEk(s,r),q=art('keskin');s.dalga=Math.min(1.3,(s.acik?s.dalga:0)+dt*2.6);s.acik=1;if(K.u){kdBsRenkYaz(K.u,q);const nab=.92+.08*Math.sin(s.nu.uT.value*3.1);K.u.uG.value=G.keskin*(1.25+.22*q.index)*nab;K.u.uKat.value=q.index;K.u.uDalga.value=s.dalga;K.u2.uG.value=G.keskin*(1.05+.22*q.index);K.u2.uSis.value=.016+.010*q.index;K.L[0].visible=true;K.L[1].visible=uz<1&&VQ()>=.6||q.index>1&&uz<2}}else{if(s.kab)kdBsKilicSok(s);s.acik=0;s.dalga=0}
 // beden ve sol kol
 const zirhAc=G.zirh>0||now<(a.kdBsZirhAc||0)+.9&&a.kdBsZirhAc,cek=a.kdBsZirhAc?Math.max(0,Math.min(1,(now-a.kdBsZirhAc+.05)/.3)):0,ac=Math.max(a.kdBsZirhVur?Math.max(0,1-(now-a.kdBsZirhVur)/.55):0,a.kdBsZirhVur>(a.kdBsZirhAc||0)?0:cek*(now-(a.kdBsZirhAc||-9)<.8?1:0));
 if((s.bak-=dt)<=0||!zirhAc!==!s.zVar){s.bak=.45;s.zVar=!!zirhAc;kdBsBedenEk(s,gor&&uz<2&&!!r,gor&&uz<2&&!!zirhAc)}
 for(const b of s.bed||[]){const u=b.u;if(b.tur){kdBsRenkYaz(u,usta);u.uG.value=.55+.25*usta.index*.6+(a.kdBsDokum&&a.an?.cur?.getClip()?.userData?.kdBsCast?.5:0);u.uKat.value=usta.index}else{const q=G.zirh>0?art('zirh'):usta;kdBsRenkYaz(u,q);u.uG.value=Math.max(G.zirh,ac)*(.78+.14*q.index);u.uKat.value=q.index;u.uAc.value=ac;const v=(now-(a.kdBsVurT??-9))/.42;u.uVur.value=v<0||v>1?1:v;u.uVy.value.set(Math.sin(a.kdBsVurD||0),.15,Math.cos(a.kdBsVurD||0)).normalize()}b.m.visible=gor}
 // parçacıklar
 const U=s.nu;s.arc.visible=false;s.nok.visible=uz<2;if(s.nok.visible){s.k??=['LeftShoulder','RightShoulder','LeftHand','Spine1'].map(n=>kdRigBone(a.obj,n));const K=U.uK.value,w=r?.holder;
  if(w?.parent){const d=w.userData;w.localToWorld(K[0].set(0,d.bladeStart,0));w.localToWorld(K[1].set(0,d.bladeEnd,0));
   if(G.keskin>.01&&gor){s.arc.visible=true;kdBsArc(s,K,art('keskin'),G.keskin)}
  }s.k.forEach((b,i)=>b&&b.getWorldPosition(K[2+i]));K[2].y+=.09;K[3].y+=.09;
  [['keskin',G.keskin*.9],['dehset',G.dehset*.85],[null,r?.8*G.kol*.55:0],['zirh',G.zirh*.75]].forEach(([k,g],i)=>{const q=k?art(k):usta;U.uG.value[i]=g;U.uR.value[i]=q.index;U.uB.value[i].setHex(q.base);U.uH.value[i].setHex(q.hi)});U.uPix.value=innerHeight*.9*(renderer.getPixelRatio?.()||1);U.uSey.value=VQ()<.6?.5:1}
 // yer işareti ve damga
 s.yer.visible=G.dehset>.01&&uz<2;if(s.yer.visible){const u=s.yer.material.uniforms,q=art('dehset');kdBsRenkYaz(u,q);u.uG.value=G.dehset*.8;u.uKat.value=q.index;if(Math.abs(o.x-s.x)+Math.abs(o.z-s.z)>.05){s.x=o.x;s.z=o.z;s.yer.position.set(o.x,0,o.z);const p=s.yer.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,gY(o.x+p.getX(i),o.z+p.getZ(i))+.055);p.needsUpdate=true}}
 const dg=Math.max(G.coz,G.dehset*.8);s.dam.visible=dg>.01&&uz<2;if(s.dam.visible){const u=s.dam.material.uniforms,cz=G.coz>.05;kdBsRenkYaz(u,art(cz?'coz':'dehset'));u.uTur.value=cz?1:0;u.uG.value=dg*.9;const b=a.kdBsBas??=kdRigBone(a.obj,'Head');if(b){b.getWorldPosition(s.dam.position);s.dam.position.y+=cz?.62:.50}s.dam.scale.setScalar(cz?.30:.20);s.dam.quaternion.copy(camera.quaternion)}
}
{const o=kdTickBlessing;kdTickBlessing=function(dt){o(dt);kdBsIsik(dt)}}
{const o=kdRemovePeer;kdRemovePeer=function(id){const m=kdPeers.get(id)?.ctx?.[1],r=o.apply(this,arguments);kdBsIsikBirak(m);return r}}
{const o=backToSelect;backToSelect=function(){kdBsIsikBirak(me);return o.apply(this,arguments)}}
{const o=update;let t=0;update=function(dt){o(dt);if((t+=dt)<1)return;t=0;for(const s of [...KD_BS_ISIKLAR])if(now-s.son>1.5||now<s.son)kdBsIsikBirak(s.a)}}
/* ---- ağız izi: şerit gerçek kabza ucu ve ağız ucundan örneklenir ---- */
{const o=kdBladeTrail;kdBladeTrail=function(dt,a){
 if(P.cls!=='mag'||!a?.kdBs)return o(dt,a);const c=a.an.cur,cl=c?.getClip(),n=cl?.name||'',q=cl?c.time/cl.duration:0,h=a.kdBs.holder,u=h.userData,f=P.fx?.bsKeskin?.t>0?P.fx.bsKeskin:null,v=/^kd_bs_atk(\d)$/.exec(n),d=n==='kd_magic_bsdonus'&&q>.32&&q<.76,H_=v?KD_BS_VURUS[v[1]-1].hit:0,ac=!!v&&q>H_-.22&&q<H_+.22,C=kdZhRenk(d?a.kdBsLv||1:f?.lv||1),ust=v?.[1]==='3';
 kdBladeTrailCiz(dt,a,h,'kdBladeTrail',ac||d,{a:(u.bladeStart+(ust?.55:d?.10:.30)*(u.bladeEnd-u.bladeStart))/u.bladeEnd,col:d||f||ust?C.r[1]:0x8a86a0,hi:d||f?C.r[0]:ust?C.r[2]:0xf2eefc,pow:d?C.k.guc*1.05:f?.85+.22*C.i:ust?.85:.62,life:d?.26:f?.18+.03*C.i:.16})}}
/* ---- ısınma ---- */
let KD_BS_ORNEK=null;
function kdBsOrnekler(){if(KD_BS_ORNEK)return KD_BS_ORNEK;const L=KD_BS_ORNEK=[],c=camera.position,x=P?.x??c.x,z=P?.z??c.z,y=gY(x,z),isik=lightBurst,ses=playSnd,son=later;kdBsIsitma=true;lightBurst=()=>{};playSnd=()=>false;later=()=>{};kdDepth++;
 try{for(const [ad,a] of [['hazir',0],['hazir',1],['hazir',2],['hazir',5],['parmak',0],['temas',0],['temas',1],['inis',2],['kure',x+1],['kurevur',2],['dehset',0],['zirh',0]]){const n=KD_SPELL_FX.length;try{kdBsFx(ad,34,x,y+.5,z,.3,a,ad==='hazir'?.4:z+1)}catch(e){console.warn('Kılıç ısınma',ad,e.message)}for(const f of KD_SPELL_FX.splice(Math.min(n,KD_SPELL_FX.length))){scene.remove(f.obj);if(L.some(o=>o.material.fragmentShader===f.obj.material.fragmentShader&&o.material.vertexShader===f.obj.material.vertexShader)){if(f.own)f.obj.geometry.dispose();f.obj.material.dispose();continue}f.obj.visible=true;f.obj.frustumCulled=false;f.obj.kdPaylas=true;L.push(f.obj)}}
  const s=kdBsIsikKur(null);KD_BS_ISIKLAR.delete(s);for(const o of [s.nok,s.yer,s.dam,s.arc]){o.removeFromParent();o.kdPaylas=true;L.push(o)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,.01,0,.01,0,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1],3));g.setAttribute('aA',new THREE.Float32BufferAttribute([0,0,0,0,0,0],2));for(const fs of [KD_BS_AGIZ_FS,KD_BS_HALE_FS]){const m=new THREE.Mesh(g,kdBsMalz(KD_BS_KABUK_VS,fs,{...kdBsRenkU(),uT:{value:0},uG:{value:0},uKat:{value:0},uDalga:{value:0},uSis:{value:0}}));m.position.set(x,y,z);m.frustumCulled=false;m.kdPaylas=true;L.push(m)}
 }finally{kdBsIsitma=false;lightBurst=isik;playSnd=ses;later=son;kdDepth--}return L}
{const o=kdSavasIsit;kdSavasIsit=function(){const L=o();return kdMagSilahMi()?L.concat(kdBsOrnekler()):L}}
const kdBsArkada=()=>{if(KD_BS_ORNEK)return;try{const G=new THREE.Group();G.add(...kdBsOrnekler());renderer.compileAsync?.(G,camera,scene)?.catch?.(()=>{})}catch(e){console.warn('Kılıç ısınma',e.message)}};
{const o=kdMagDalSec;kdMagDalSec=function(){const r=o.apply(this,arguments);if(r&&kdMagSilahMi())kdBsArkada();return r}}
{const o=kdAddPeer;kdAddPeer=async function(v){if(v?.cls==='mag'&&P?.cls!=='mag')kdBsArkada();return o.apply(this,arguments)}}
