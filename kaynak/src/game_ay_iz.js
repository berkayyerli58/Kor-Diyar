/* =================== AY IŞIĞI · EJDERHA İZİ, KÜKREME PATLAMASI, KUTSAMA PERDESİ (292) ===================
   Yalnız görünüştür. Bütün renkler becerinin kademe tablosundan (C.r: öz, taban, parlak) gelir; burada sabit renk yoktur.
   Her katman tek çizimdir; geometri paylaşılır ya da efekt bitince silinir. Gerçek ışık eklenmez. */
const KD_AY_IZ_VS=`attribute vec3 aT;attribute vec2 aS;varying vec2 vS;varying float vD;uniform float uAge,uOran,uEn,uSeed,uDal;
void main(){vS=aS;float h=min(1.,uAge*uOran),d=h-aS.x;vD=d;vec4 m=modelViewMatrix*vec4(position,1.);vec3 t=(modelViewMatrix*vec4(aT,0.)).xyz;vec2 q=vec2(-t.y,t.x);q/=max(.0001,length(q));
 // iz ejderhanın ardında açılır: başa yakın dar, geride geniş ve dalgalı
 float w=uEn*(.34+.92*smoothstep(0.,.42,d)+.35*uAge)*(.90+.10*sin(aS.x*17.+uSeed))*(.12+.88*smoothstep(.02,.24,aS.x));m.xy+=q*(aS.y*w+uDal*sin(aS.x*9.-uAge*7.+uSeed)*smoothstep(0.,.3,d));gl_Position=projectionMatrix*m;}`;
const KD_AY_IZ_FS=`varying vec2 vS;varying float vD;uniform float uBoy,uKat2;
void main(){if(vD<0.)discard;float k=uAge,v=abs(vS.y),u=vS.x*uBoy,ak=k*uBoy;
 float n=n2(vec2(u*1.15-ak*.55,vS.y*2.3+uSeed))*.60+n2(vec2(u*2.9-ak*1.1,vS.y*5.2-uSeed))*.40;
 float duman=smoothstep(1.,.10,v+(.5-n)*.95)*(.30+.85*n);
 // uzun, ince ışık çizgileri: hız duygusunu bunlar verir
 float a=n2(vec2(u*.62-ak*1.5,vS.y*17.+uSeed*3.)),b=n2(vec2(u*1.3-ak*2.2,vS.y*33.-uSeed)),cizgi=(pow(a,5.)*2.6+pow(b,7.)*3.2)*(1.-smoothstep(.55,1.,v));
 float oz=exp(-v*v*mix(26.,9.,smoothstep(0.,.35,vD)))*(.55+.7*n);
 float one=smoothstep(0.,.018,vD)*smoothstep(0.,.07,vS.x),geri=1.-smoothstep(.40,1.02,vD+.10*n),son=1.-smoothstep(.70,1.,k);
 float g=(duman*mix(.62,.26,uKat2)+cizgi*mix(.45,1.15,uKat2)+oz*mix(.42,.85,uKat2))*one*geri*son*uGuc;
 vec3 c=mix(uBase,uHi,clamp(.18+n*.62+cizgi*.5,0.,1.));c=mix(c,uCore,clamp(oz*.62*(1.-vD)+cizgi*.42,0.,.92));
 gl_FragColor=vec4(c*g*1.12,min(.72,g*.46));}`;
// Yol boyunca kameraya dönen şerit. Y: yerel noktalar, oran: ömür / gidiş süresi (baş yolun sonuna 1/oran anında varır).
function kdAyIzGeo(Y){const n=Y.length,P3=[],T=[],S=[],I=[],m=6;for(let i=0;i<n;i++){const t=Y[Math.min(n-1,i+1)].clone().sub(Y[Math.max(0,i-1)]).normalize();for(let j=0;j<=m;j++){P3.push(Y[i].x,Y[i].y,Y[i].z);T.push(t.x,t.y,t.z);S.push(i/(n-1),j/m*2-1);if(i<n-1&&j<m){const q=i*(m+1)+j;I.push(q,q+1,q+m+1,q+1,q+m+2,q+m+1)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P3,3));g.setAttribute('aT',new THREE.Float32BufferAttribute(T,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(S,2));g.setIndex(I);return g}
function kdAyIzCiz(C,x,y,z,Y,om,oran,{en=1.3,guc=1,gec=0,kat=2}={}){
 let boy=0;for(let i=1;i<Y.length;i++)boy+=Y[i].distanceTo(Y[i-1]);
 for(let q=0;q<kat;q++){const m=new THREE.Mesh(kdAyIzGeo(Y),kdAyMalz(C,KD_AY_IZ_FS,KD_AY_IZ_VS,{uOran:{value:oran},uEn:{value:en*(q?.62:1.18)},uDal:{value:q?.05:.12},uBoy:{value:boy},uKat2:{value:q},uGuc:{value:Math.min(1.5,.62+.52*C.k.guc)*guc}}));
  m.name='ay_iz';m.position.set(x,y,z);m.frustumCulled=false;m.renderOrder=q?6:5;kdFxAdd(m,om,true,null,{priority:q?5:4,delay:gec})}}

/* ---- Kükreme: yerden dışa açılan duman hâlesi, dik ışık telleri, işlemeli yer halkası ve ortadaki parlama ---- */
const KD_AY_PATLA_GEO=(()=>{const L=[],N=26;for(let i=0;i<N;i++){const g=new THREE.PlaneGeometry(1,1),h=i*2.39996,ic=i%3===0,n=g.attributes.position.count,a=[];for(let j=0;j<n;j++)a.push(h,ic?.42:.80+.20*((i*.618)%1),.70+.55*((i*.73)%1),(i*.37)%1);g.setAttribute('aO',new THREE.Float32BufferAttribute(a,4));L.push(g)}const g=mergeGeometries(L);L.forEach(q=>q.dispose());return g})();
const KD_AY_PATLA_VS='attribute vec4 aO;varying vec2 vUv;varying float vT;uniform float uAge,uR;void main(){vUv=uv;vT=aO.w;float k=uAge,ac=1.-pow(1.-min(1.,k*1.55),3.2),a=aO.x+k*(.35+.3*aO.w);vec3 o=vec3(sin(a),0.,cos(a))*uR*aO.y*ac;o.y=.35+aO.z*(.45+1.7*k*(.4+aO.w));vec4 m=modelViewMatrix*vec4(o,1.);float d=aO.w*6.+k*(aO.w-.5)*1.6,b=uR*(.30+.36*ac)*aO.z;m.xy+=mat2(cos(d),-sin(d),sin(d),cos(d))*position.xy*b;gl_Position=projectionMatrix*m;}';
const KD_AY_PATLA_FS=`varying float vT;void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float k=uAge,n=n2(p*1.9+vT*19.+k*.8)*.55+n2(p*4.3-vT*11.+k*1.5)*.30+n2(p*9.+vT*7.)*.15,al=smoothstep(1.,.12,r+(.5-n)*1.05)*smoothstep(0.,.05,k)*pow(1.-k,1.35);
 float sicak=pow(max(0.,1.-k*2.3),2.)*smoothstep(.9,.0,r)*(.5+n);vec3 c=mix(uBase*.85,uHi,clamp(n*1.15-.18+sicak*.6,0.,1.));c=mix(c,uCore,clamp(sicak*.85,0.,.9));float g=al*(.30+.50*n+1.1*sicak)*uGuc;gl_FragColor=vec4(c*g*.74,min(.50,al*(.24+.28*n)));}`;
const KD_AY_TEL_GEO=(()=>{const L=[],N=22;for(let i=0;i<N;i++){const g=new THREE.PlaneGeometry(1,1,1,4);g.translate(0,.5,0);const n=g.attributes.position.count,a=[];for(let j=0;j<n;j++)a.push(i*2.39996,.16+.84*((i*.618)%1),.35+.65*((i*.7548)%1),(i*.37)%1);g.setAttribute('aO',new THREE.Float32BufferAttribute(a,4));L.push(g)}const g=mergeGeometries(L);L.forEach(q=>q.dispose());return g})();
const KD_AY_TEL_VS='attribute vec4 aO;varying vec2 vUv;varying float vT;uniform float uAge,uR;void main(){vUv=uv;vT=aO.w;vec3 o=vec3(sin(aO.x),0.,cos(aO.x))*uR*aO.y;vec4 m=modelViewMatrix*vec4(o+vec3(0.,position.y*(1.2+3.6*aO.z),0.),1.);m.x+=position.x*(.05+.20*step(.72,aO.w));gl_Position=projectionMatrix*m;}';
const KD_AY_TEL_FS=`varying float vT;void main(){float x=abs(vUv.x-.5)*2.,y=vUv.y,k=clamp((uAge-.02-vT*.30)*1.9,0.,1.),on=smoothstep(0.,.10,k)*(1.-smoothstep(.35,1.,k)),g=(exp(-x*x*14.)*.8+exp(-x*x*3.)*.30)*smoothstep(0.,.05,y)*(1.-smoothstep(.25,1.,y+.25*k))*on*uGuc;vec3 c=mix(uHi,uCore,exp(-x*x*20.)*(1.-y));gl_FragColor=vec4(c*g*1.25,min(.6,g*.45));}`;
const KD_AY_RUNHALKA_FS=`void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x+.00001),k=uAge,ac=1.-pow(1.-min(1.,k*3.2),3.),R=.93*ac,q=r/max(.05,R);if(q>1.06)discard;
 float dis=exp(-pow((q-.965)/.018,2.)),ic=exp(-pow((q-.80)/.010,2.))*.7,bant=smoothstep(.79,.82,q)*smoothstep(.96,.93,q);
 // kıvrık dal işlemesi: iki yönlü sarmallar
 float s=a*8.+k*.9,y=(q-.88)/.075,kiv=abs(sin(s)*.72-y),kv2=abs(length(vec2(fract(s/3.14159)-.5,y*.42))-.23),dal=(1.-smoothstep(.05,.17,kiv))*.9+(1.-smoothstep(.02,.06,kv2))*.8;
 float n=n2(p*4.+uSeed)*.6+n2(p*11.-k*2.)*.4,sis=exp(-pow((q-.90)/.16,2.))*n*.50+(1.-smoothstep(0.,.85,q))*n*.34*pow(1.-k,1.5);
 float son=smoothstep(0.,.03,k)*(1.-smoothstep(.55,1.,k)),g=(dis*1.15+ic+bant*dal*.75+sis)*son*uGuc;vec3 c=mix(uBase,uHi,clamp(dis*.9+dal*bant*.6+n*.25,0.,1.));c=mix(c,uCore,clamp(dis*(1.-k)*.55,0.,.7));gl_FragColor=vec4(c*g,min(.72,g*.55));}`;
const KD_AY_PARLA_FS=`void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x+.00001),k=uAge,n=n2(vec2(a*5.+uSeed,r*2.-k*4.))*.6+n2(vec2(a*13.,r*4.-k*6.))*.4,isin=pow(n,2.6)*exp(-r*2.1)*2.2,oz=exp(-r*r*mix(5.,16.,k)),son=smoothstep(0.,.05,k)*pow(1.-k,1.6),g=(oz*1.1+isin)*son*(1.-smoothstep(.75,1.,r))*uGuc;gl_FragColor=vec4(mix(mix(uBase,uHi,oz),uCore,clamp(oz*.9,0.,.9))*g,min(.7,g*.5));}`;
function kdAyKukremePatla(C,x,y,z,r,uz){
 const i=C.i,guc=Math.min(1.45,.66+.50*C.k.guc),ek=(geo,fs,vs,om,gec,on,yy=0)=>{const m=new THREE.Mesh(geo,kdAyMalz(C,fs,vs,{uR:{value:r*(1.02+.05*i)},uGuc:{value:guc}}));m.name='ay_patla';m.position.set(x,y+yy,z);m.frustumCulled=false;m.renderOrder=5;kdFxAdd(m,om,false,null,{priority:on,delay:gec})};
 kdAyYer(C,KD_AY_RUNHALKA_FS,x,z,r*1.10,1.55+.12*i,{on:7,u:{uGuc:{value:guc}}});ek(KD_AY_PATLA_GEO,KD_AY_PATLA_FS,KD_AY_PATLA_VS,1.45+.14*i,.10,7);if(uz>1)return;
 ek(KD_AY_TEL_GEO,KD_AY_TEL_FS,KD_AY_TEL_VS,1.25+.1*i,.08,5);kdAyKare(C,KD_AY_PARLA_FS,new THREE.Vector3(x,y+1.25,z),r*(.95+.08*i),.62+.06*i,{on:5,gec:.10,u:{uGuc:{value:guc}}})}

/* ---- Kutsama sürerken: bedeni saran, dışa bakan ışık dişleri. Yerdeki dumanlı hale ayak halkasının kendi çiziminde (KD_AY_HALKA_FS). ---- */
const KD_AY_PERDE_GEO=new THREE.PlaneGeometry(1,1);
const KD_AY_PERDE_VS='varying vec2 vUv;uniform vec2 uBoyut;void main(){vUv=uv;vec4 m=modelViewMatrix*vec4(0.,(uv.y-.5)*uBoyut.y,0.,1.);m.x+=(uv.x-.5)*uBoyut.x;gl_Position=projectionMatrix*m;}';
const KD_AY_PERDE_FS=`varying vec2 vUv;uniform float uT,uG,uKat,uVur,uAc;uniform vec3 uBase,uHi,uCore;${KD_DEV_GURULTU}
void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float a=atan(p.x,p.y+.00001),N=18.+2.*uKat,s=a/6.28318*N+.5,id=floor(s),f=abs(fract(s)-.5)*2.,h=h2(vec2(id,3.7)),nab=.70+.30*sin(uT*(1.1+h)+h*6.28);
 // diş: içte geniş, dışa doğru sivrilen yumuşak ışık
 float bas=.70+.02*sin(uT*.9+id),boy=(.17+.09*h)*uAc,u=(r-bas)/boy,dis=u>0.&&u<1.?(1.-smoothstep((1.-u)*.02,(1.-u)*.84,f))*smoothstep(0.,.16,u)*(1.-u*.55)*nab:0.;
 float n=n2(vec2(a*2.6+uT*.16,r*3.-uT*.35))*.6+n2(vec2(a*7.-uT*.3,r*7.))*.4,sis=exp(-pow((r-.70)/.115,2.))*(.20+.62*n),halka=exp(-pow((r-.69)/.022,2.))*.20;
 vec2 y=vec2(a*3.5,r*9.);vec2 yi=floor(y);float yh=h2(yi+floor(uT*.7+h2(yi)*7.)),yd=length((fract(y)-.5)*vec2(1.,1.2)),yil=step(.955,yh)*exp(-yd*yd*70.)*step(.62,r);
 // ayak ucunda yer halesine karışır, yüzün önünü kapatmaz
 float alt=smoothstep(-1.,-.70,p.y),g=(dis*.62+sis*.30+halka+yil*.9+uVur*(sis+dis)*.8)*uG*alt*(1.-smoothstep(.93,1.,r));vec3 c=mix(uBase,uHi,clamp(.35+dis*.7+n*.3,0.,1.));c=mix(c,uCore,clamp(yil+uVur*.4+dis*.16,0.,.9));gl_FragColor=vec4(c*g*1.45,min(.36,g*.26));}`;
function kdAyPerdeKur(V){const m=new THREE.Mesh(KD_AY_PERDE_GEO,new THREE.ShaderMaterial({uniforms:{...V,uAc:{value:0},uBoyut:{value:new THREE.Vector2(2.35,3.05)}},vertexShader:KD_AY_PERDE_VS,fragmentShader:KD_AY_PERDE_FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,toneMapped:false}));m.name='ay_perde';m.frustumCulled=false;m.renderOrder=5;return m}
