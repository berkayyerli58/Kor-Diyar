/* =================== SAVAŞÇI BECERİLERİ (219) ===================
   Beş becerinin ortak kademe ölçüsü; Öfke'nin beden hareketi, patlaması ve bedende dolaşan enerjisi;
   Kılıç Çevirme'nin gerçek kılıçtan doğan katmanları; Hamle'nin koşusu ve temas anındaki patlaması.
   Yalnız görünüş ve hareket: hasar, süre, bekleme ve kayıt alanları burada değişmez. */
// Ortak kademe: Normal, Master, Grand Master, Perfect Master. Beceriler bu tabloyu kendi ayarıyla çarpar.
const KD_SAVAS_KADEME=Object.freeze([
 {guc:.62,boy:.78,adet:.45,dalga:1,beden:.80,ses:.80},
 {guc:.84,boy:.96,adet:.75,dalga:1,beden:.93,ses:.90},
 {guc:1.0,boy:1.14,adet:1.05,dalga:2,beden:1.05,ses:1},
 {guc:1.18,boy:1.34,adet:1.45,dalga:3,beden:1.16,ses:1.1}]);
const KD_SAVAS_AYAR=Object.freeze({
 ofke:{r:2.5,zerre:44,toz:7,vurus:.54,birik:.13},
 donus:{temas:16},
 hamle:{r:2.5,zerre:40,toz:9,menzil:12,kat:2.15,itme:[.7,.9,1.1,1.35]}});
const kdSavasK=lv=>KD_SAVAS_KADEME[kdSkillRank(lv||1).index];

/* ---- Öfke'nin beden hareketi: hazırlan, enerjiyi göğse topla, kolları açarak boşalt, dövüş duruşuna dön ---- */
{
 // zaman, sağ el, sol el, kılıç yönü, eğilme, dönme, çökme, yatma, sıçrama, adım
 const K=[
  [.15,.15,-.36,.20,.15,-.36,.20,-.40,-.42,.80,.28,0,.12,0,0,.26],
  [.32,-.05,-.17,.27,-.05,-.17,.27,-.62,.76,.18,.44,0,.19,0,0,.32],
  [.45,-.09,-.13,.24,-.09,-.14,.24,-.56,.81,.14,.55,0,.245,0,0,.34],
  [.54,.45,.09,-.03,.45,.12,-.02,-.80,.56,-.18,-.24,0,-.012,0,0,.36],
  [.72,.44,.03,-.05,.44,.05,-.03,-.84,.50,-.14,-.21,0,.0,0,0,.36],
  [.88,.34,-.22,.08,.32,-.24,.09,-.58,-.06,.80,-.05,0,.05,0,0,.28]];
 // Baş, omuz kaldırma, omzu öne alma: ayrı kanal. Artı baş aşağı bakar.
 const B=[[0,0,0,0],[.15,.22,.05,.10],[.32,.34,.20,.30],[.45,.42,.27,.36],[.54,-.44,.06,-.30],[.72,-.40,.04,-.26],[.88,-.08,.02,-.05],[1.1,0,0,0]];
 for(let i=0;i<4;i++){const g=KD_SAVAS_KADEME[i].beden,son=i===3?.012:0;
  KD_WSK_MOVES['fury'+(i||'')]={d:1.10,hit:KD_SAVAS_AYAR.ofke.vurus,
   k:K.map((r,n)=>{const a=[...r];a[0]+=n===2?son:0;a[10]*=g;a[12]*=g;a[15]*=.7+.3*g;if(n===3||n===4){a[2]+=(g-1)*.42;a[5]+=(g-1)*.42;a[1]=Math.min(.49,a[1]*(.9+.1*g));a[4]=Math.min(.49,a[4]*(.9+.1*g))}return a}),
   bas:B.map(([t,a,b,c])=>[t,a*g,b*g,c*g])};
 }
 /* Hamle: kılıç geride başlar, ön ayak yere basar, hız inen kesiğe aktarılır. */
 const GERI=[.36,-.22,-.27,.22,-.16,.30,-.46,-.06,-.90,.36,-.46,.10,0,0,.30];
 KD_WSK_MOVES.hamlekos={d:1,hit:1,yalniz:1,k:[[.5,...GERI]],a:GERI,z:GERI};
 KD_WSK_MOVES.hamle={d:.74,hit:.20,chain:1,a:GERI,k:[
  [.09,.15,.40,-.14,.10,.26,.20,-.08,.74,-.66,-.04,-.36,.05,-.03,.10,.44],
  [.20,-.02,-.25,.47,.05,-.26,.40,.02,-.32,.95,.55,.12,.29,.03,0,.64],
  [.33,-.03,-.33,.41,.07,-.31,.34,.02,-.44,.90,.60,.06,.33,.02,0,.66],
  [.52,0,-.33,.38,.08,-.29,.31,.02,-.36,.93,.42,.04,.25,.01,0,.54]],
  z:[.08,-.36,.26,.11,-.32,.24,-.04,-.24,.97,.16,0,.12,0,0,.26]};
}
/* Koşu klibi: bacaklar oyunun kendi koşusundan, gövde öne yatık, kılıç geride. */
function kdHamleKosuKlibi(g,height){
 const kos=g.animations.find(c=>c.name==='run');if(!kos||g.animations.some(c=>c.name==='kd_wsk_hamlekos'))return false;
 const root=SkeletonUtils.clone(g.scene);root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(root,true),sc=height/(bb.max.y-bb.min.y);root.scale.multiplyScalar(sc);root.position.y=-bb.min.y*sc;
 const mix=new THREE.AnimationMixer(root),act=mix.clipAction(kos);act.play();
 const {V,q,p,rot,bone,set,ik}=kdMageMath(root),H=bone('Hips'),S=bone('Spine'),C=bone('Spine2'),N=bone('Neck'),F=bone('Head'),kol=['Left','Right'].map((n,i)=>({sign:i?-1:1,clav:bone(n+'Shoulder'),arm:bone(n+'Arm'),elbow:bone(n+'ForeArm'),hand:bone(n+'Hand')}));
 if(!H||!S||!C||kol.some(l=>!l.arm||!l.elbow||!l.hand))return false;
 const bones=[];root.traverse(b=>{if(b.isBone)bones.push(b)});const n=Math.max(12,Math.ceil(kos.duration*40)),times=[],data=bones.map(()=>[]),hips=[],R=KD_WSK_MOVES.hamlekos.a;
 for(let i=0;i<=n;i++){const t=kos.duration*i/n;times.push(t);mix.setTime(Math.min(t,kos.duration*.9999));root.updateMatrixWorld(true);
  const u=t/kos.duration*Math.PI*2;
  set(S,rot(.13,-.10,0).multiply(q(S)));set(C,rot(.17,-.26,0).multiply(q(C)));if(N)set(N,rot(-.10,.16,0).multiply(q(N)));if(F)set(F,rot(-.14,.16,0).multiply(q(F)));
  for(const l of kol){const h=l.sign<0?[R[0],R[1],R[2]]:[R[3],R[4]+.05*Math.sin(u),R[5]+.07*Math.cos(u)],foreQ=q(l.elbow),wristQ=q(l.hand);kdOmuzKat(l,l.clav,h,.8,{rot,set,q});const s=p(l.arm);
   ik(l.arm,l.elbow,l.hand,s.clone().add(V(l.sign*h[0],h[1]+(l.sign<0?.02*Math.sin(u*2):0),h[2])),V(l.sign*.75,-.40,-.35));set(l.hand,q(l.elbow).multiply(foreQ.invert()).multiply(wristQ))}
  hips.push(...H.position.toArray());for(let j=0;j<bones.length;j++){const x=bones[j].quaternion.toArray(),v=data[j],k=v.length;if(k&&x.reduce((s,y,i)=>s+y*v[k-4+i],0)<0)for(let i=0;i<4;i++)x[i]*=-1;v.push(...x)}
 }
 const tracks=bones.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,data[i]));tracks.push(new THREE.VectorKeyframeTrack(H.name+'.position',times,hips));
 const clip=new THREE.AnimationClip('kd_wsk_hamlekos',kos.duration,tracks);clip.userData={...kos.userData,kdSurekli:true};g.animations.push(clip);mix.stopAllAction();return true;
}
{const o=kdNaturalGait;kdNaturalGait=function(g,c,h){const v=o(g,c,h);if(v&&c==='war')try{kdHamleKosuKlibi(g,h)}catch(e){console.warn('Hamle koşusu',e.message)}return v}}

/* ---- Yer dalgası, ışık sütunu, toz ---- */
// Arazinin üstüne serilen tek dalga ile çevresinden yükselen akım.
function kdYerDalga(renk,x,z,r,guc=1,om=.8,gec=0,tac=1){
 const p={base:new THREE.Color(renk[0]),hi:new THREE.Color(renk[1])},n=VQ()<.6?14:20,P3=[],U=[],I=[];
 for(let a=0;a<=n;a++)for(let b=0;b<=n;b++){const u=b/n,v=a/n,px=(u*2-1)*r,pz=(v*2-1)*r;P3.push(px,gY(x+px,z+pz)+.09,pz);U.push(u,v);if(a<n&&b<n){const k=a*(n+1)+b;I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P3,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
 const m=new THREE.Mesh(g,kdDevMalz(p,KD_FX_VS,KD_DEV_YER,{uPower:{value:guc}}));m.position.set(x,0,z);m.renderOrder=4;kdFxAdd(m,om,true,null,{priority:2,delay:gec});
 if(!tac)return;const c=new THREE.CylinderGeometry(r*.60,r*.42,r*.55*tac,32,1,true);c.translate(0,r*.27*tac,0);const t=new THREE.Mesh(c,kdDevMalz(p,KD_FX_VS,KD_DEV_TAC,{uPower:{value:guc*.8}}));t.position.set(x,gY(x,z)-.05,z);t.renderOrder=5;
 kdFxAdd(t,om*.85,true,(m,k)=>{const s=.55+.70*(1-(1-k)**3);m.scale.set(s,1,s)},{priority:2,delay:gec});
}
const KD_SUTUN_GEO=(()=>{const g=new THREE.PlaneGeometry(1,1);g.translate(0,.5,0);return g})(),KD_KARE_GEO=new THREE.PlaneGeometry(1,1);
const kdSavasMalz=(fs,u,ek)=>new THREE.ShaderMaterial({uniforms:{uAge:{value:0},...u},vertexShader:KD_FX_VS,fragmentShader:fs,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false,...ek});
function kdSutun(renk,x,z,en,boy,om,gec){const o=new THREE.Mesh(KD_SUTUN_GEO,kdSavasMalz(KD_YILDIZ_FS,{uTur:{value:1},uA:{value:new THREE.Color(renk)}}));o.position.set(x,gY(x,z)-.05,z);o.frustumCulled=false;o.renderOrder=5;
 kdFxAdd(o,om,false,(o,t)=>{o.rotation.set(0,Math.atan2(camera.position.x-x,camera.position.z-z),0);o.scale.set(en*(1-.35*t),boy*(.35+.65*Math.min(1,t*3)),1)},{priority:1,delay:gec})}
function kdYildizFx(renk,x,y,z,boy,om,gec=0){const o=new THREE.Mesh(KD_KARE_GEO,kdSavasMalz(KD_YILDIZ_FS,{uTur:{value:0},uA:{value:new THREE.Color(renk)}}));o.position.set(x,y,z);o.scale.setScalar(boy);o.frustumCulled=false;o.renderOrder=8;kdFxAdd(o,om,false,o=>o.quaternion.copy(camera.quaternion),{priority:2,delay:gec})}
const KD_TOZ_VS='attribute vec3 aYon;attribute vec2 aBil;uniform float uAge,uPix;varying float vA,vS;void main(){float e=1.-pow(1.-uAge,3.);vec4 m=modelViewMatrix*vec4(position+aYon*e,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(220.,aBil.x*(.45+.9*e)*uPix/max(1.,-m.z));vA=smoothstep(0.,.10,uAge)*pow(1.-uAge,1.5);vS=aBil.y;}';
const KD_TOZ_FS='uniform vec3 uA;varying float vA,vS;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);if(r>1.)discard;float k=n(q*2.2+vS*9.)*.6+n(q*5.+vS*21.)*.4;float a=smoothstep(1.,.1,r+(k-.5)*.9)*vA*.42;if(a<.01)discard;gl_FragColor=vec4(uA*(.72+.5*k),a);}';
// Kısa süren toz: tek çizim, ışık katmaz.
function kdTozFx(x,y,z,adet,r,om=.8){
 const n=Math.max(3,Math.round(adet*(VQ()<.6?.6:1))),A=[],B=[],C=[];for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.6,d=r*(.25+.2*Math.random());A.push(Math.sin(a)*d,.10,Math.cos(a)*d);B.push(Math.sin(a)*r*(.5+.5*Math.random()),.25+.45*Math.random(),Math.cos(a)*r*(.5+.5*Math.random()));C.push(.75+.6*Math.random(),Math.random())}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));g.setAttribute('aYon',new THREE.Float32BufferAttribute(B,3));g.setAttribute('aBil',new THREE.Float32BufferAttribute(C,2));
 const o=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{uAge:{value:0},uPix:{value:innerHeight*.9*(renderer.getPixelRatio?.()||1)},uA:{value:new THREE.Color(0x8f7d62)}},vertexShader:KD_TOZ_VS,fragmentShader:KD_TOZ_FS,transparent:true,depthWrite:false}));
 o.position.set(x,y,z);o.frustumCulled=false;o.renderOrder=3;kdFxAdd(o,om,true,null,{priority:1});
}

/* ---- Öfke ---- */
const KD_OFKE_RENK=[[0x9c7420,0xffe27a],[0xbe5a12,0xffa94d],[0xa00a12,0xff4a3a],[0xb81400,0xff8a1e]];
// Kırmızı parçacıklar göğse çekilir.
function kdOfkeBirik(lv,x,y,z){const k=kdSavasK(lv),i=kdSkillRank(lv||1).index,c=KD_OFKE_RENK[i];
 kdCekFx(c,x,y,z,Math.round(KD_SAVAS_AYAR.ofke.zerre*k.adet),1.0+.25*k.boy,.46);if(i>1)kdCekFx([0x7a0a20,0xff4a3a],x,y-.25,z,Math.round(22*k.adet),1.7,.36,.08);
}
const KD_CEK_VS='attribute vec4 aK;uniform float uAge,uPix;varying float vA,vS;void main(){float t=clamp(uAge*1.18-aK.w*.18,0.,1.),e=t*t*(1.6-.6*t);float s=e*2.6+aK.z,c=cos(s),d=sin(s);vec3 q=position*(1.-e);q=vec3(q.x*c-q.z*d,q.y,q.x*d+q.z*c);vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(aK.x*uPix/max(1.,-m.z)*(1.-.45*e),1.,40.);vA=smoothstep(0.,.2,t)*(1.-smoothstep(.93,1.,t));vS=aK.w;}';
const KD_CEK_FS='uniform vec3 uBase,uHi;varying float vA,vS;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;float c=exp(-r*r*46.),h=exp(-r*r*13.);gl_FragColor=vec4(mix(uBase,uHi,c),(c*.8+h*.32)*vA);}';
function kdCekFx(renk,x,y,z,n,r,om,gec=0,izle=null){n=Math.max(8,Math.round(n*(VQ()<.6?.6:1)));const A=[],K=[];for(let i=0;i<n;i++){const a=Math.random()*6.283,u=Math.random()*1.5-.75,w=Math.sqrt(1-u*u),d=r*(.65+.5*Math.random());A.push(Math.sin(a)*w*d,u*d,Math.cos(a)*w*d);K.push(.06+.11*Math.random(),0,Math.random()*.5,Math.random())}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(K,4));
 const o=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{uAge:{value:0},uPix:{value:innerHeight*.9*(renderer.getPixelRatio?.()||1)},uBase:{value:new THREE.Color(renk[0])},uHi:{value:new THREE.Color(renk[1])}},vertexShader:KD_CEK_VS,fragmentShader:KD_CEK_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
 o.position.set(x,y,z);o.frustumCulled=false;o.renderOrder=7;kdFxAdd(o,om,true,izle,{priority:2,delay:gec})}
// Kolların tam açıldığı an: göğüsten patlama, yerden yükselen akım, dairesel basınç dalgası, toz.
function kdOfkePatla(lv,x,y,z){
 const i=kdSkillRank(lv||1).index,k=kdSavasK(lv),A=KD_SAVAS_AYAR.ofke,c=KD_OFKE_RENK[i],yer=gY(x,z),r=A.r*k.boy;
 kdYildizFx([0xff5a3a,0xff6a34,0xff4436,0xff8a3a][i],x,y,z,1.5+.75*k.boy*(1+.35*(i>1)),.36);
 kdYerDalga(c,x,z,r,.80*k.guc,.72+.08*i,0,.75+.25*i);
 if(i>0)kdYerDalga([0x8e1408,0xff7a2a],x,z,r*1.32,.52*k.guc,.85,.10,0);
 if(i>1)kdYerDalga([0x6a0a1e,0xff5a3c],x,z,r*1.62,.50*k.guc,1.0,.20,.55);
 kdFisFx(c,x,y,z,Math.round(A.zerre*k.adet),1.5+1.1*k.boy,.62+.08*i);
 kdTozFx(x,yer,z,A.toz+2*i,r*.62,.75);
 if(i===3){kdYerDalga([0xa84a08,0xffd27a],x,z,r*1.9,.50,1.05,.30,0);kdFisFx([0xc05a10,0xffe09a],x,y-.6,z,26,3.2,.85);for(let n=0;n<6;n++){const a=n*1.047+.3,d=1.25+.35*(n%2);kdSutun(n%2?0xff8a30:0xe0301c,x+Math.sin(a)*d,z+Math.cos(a)*d,.85+.2*(n%3),2.1+.7*(n%3),.52+.07*(n%3),.03+.035*n)}}
 lightBurst(x,y,z,0xff5a2a,7+4*i,.28);
}
// Merkezden dışa saçılan kıvılcım.
const KD_FIS_VS='attribute vec3 aYon;attribute vec2 aBil;uniform float uAge,uPix;varying float vA,vS;void main(){float e=1.-pow(1.-uAge,2.6);vec3 q=position+aYon*e;q.y-=.9*uAge*uAge;vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(aBil.x*uPix/max(1.,-m.z)*(1.-.5*uAge),1.,36.);vA=smoothstep(0.,.05,uAge)*pow(1.-uAge,1.25)*(.65+.35*sin(uAge*40.+aBil.y*30.));vS=aBil.y;}';
function kdFisFx(renk,x,y,z,n,r,om,dir=null){n=Math.max(6,Math.round(n*(VQ()<.6?.6:1)));const A=[],B=[],C=[];for(let i=0;i<n;i++){const a=dir===null?Math.random()*6.283:dir+(Math.random()-.5)*2.1,u=dir===null?Math.random()*1.35-.45:Math.random()*.75-.1,w=Math.sqrt(Math.max(.05,1-u*u)),d=r*(.35+.65*Math.random());A.push(Math.sin(a)*w*.22,u*.2,Math.cos(a)*w*.22);B.push(Math.sin(a)*w*d,u*d,Math.cos(a)*w*d);C.push(.05+.10*Math.random(),Math.random())}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));g.setAttribute('aYon',new THREE.Float32BufferAttribute(B,3));g.setAttribute('aBil',new THREE.Float32BufferAttribute(C,2));
 const o=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{uAge:{value:0},uPix:{value:innerHeight*.9*(renderer.getPixelRatio?.()||1)},uBase:{value:new THREE.Color(renk[0])},uHi:{value:new THREE.Color(renk[1])}},vertexShader:KD_FIS_VS,fragmentShader:KD_CEK_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
 o.position.set(x,y,z);o.frustumCulled=false;o.renderOrder=7;kdFxAdd(o,om,true,null,{priority:2})}
kdOfkeBirik=kdWrap('obirik',kdOfkeBirik);kdOfkePatla=kdWrap('opatla',kdOfkePatla);
// Beceri kullanımı: enerji önce toplanır, patlama kolların açıldığı anda çıkar. Ses ve sarsıntı aynı andadır.
function kdOfkeOyna(s){
 const ben=me,i=s.rank,ad='wsk_fury'+(i||''),A=KD_SAVAS_AYAR.ofke;kdWarClip(me.an.c.acts['kd_'+ad]?ad:'power',1.10/KD_WAR_SKILL_TEMPO);
 const ok=()=>!dead&&me===ben&&/kd_wsk_fury|power/.test(kdFlowClip());
 later(A.birik,()=>{if(ok()){kdOfkeBirik(s.lv,P.x,P.y+1.18,P.z);kdNida(false,.16,'sessiz')}});
 later(A.vurus,()=>{if(!ok())return;kdOfkePatla(s.lv,P.x,P.y+1.2,P.z);kdImpactKick(kdSkillRank(s.lv).shake);
  if(P.opt?.nida!==false)kdNida(true,.34+.05*i);kdYetenekSes(s);if(i>1)playSnd('hy_yer',P.x,P.z,.34,.9)});
}

/* ---- Öfke sürerken: omuz, kol ve sırttan yükselen kızıl enerji. Bir oyuncu = bir çizim. ---- */
const KD_OFKE_N=[16,26,38,54],KD_OFKE_AURA_VS='attribute float aYas,aBoy;uniform float uPix,uGuc;varying float vA,vY;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;vY=aYas;vA=smoothstep(0.,.16,aYas)*pow(1.-aYas,1.3)*uGuc;gl_PointSize=clamp(aBoy*(1.-.45*aYas)*uPix/max(1.,-m.z),1.,64.);}';
const KD_OFKE_AURA_FS='uniform vec3 uBase,uHi;varying float vA,vY;void main(){vec2 q=gl_PointCoord*2.-1.;q.x*=1.5+.9*(.5-.5*q.y);float r=length(q);if(r>1.)discard;float c=exp(-r*r*7.),h=exp(-r*r*2.6);gl_FragColor=vec4(mix(uBase,uHi,c*(1.-vY)),(c*.62+h*.30)*vA);}';
function kdOfkeAura(dt,actor){
 let a=actor.kdOfkeAura;const f=P.fx?.fury,ac=f?.t>0&&!dead&&P.cls==='war'&&actor.obj.visible&&camera.position.distanceTo(actor.obj.position)<34;
 if(!a){if(!ac)return;
  const b=n=>kdRigBone(actor.obj,n),K=['Left','Right'].map(s=>['Shoulder','Arm','ForeArm','Hand'].map(x=>b(s+x))),sirt=b('Spine2');if(K.flat().some(x=>!x)||!sirt)return;
  const n=KD_OFKE_N[3],g=new THREE.BufferGeometry();for(const [k,c] of [['position',3],['aYas',1],['aBoy',1]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*c),c).setUsage(THREE.DynamicDrawUsage));
  const o=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{uPix:{value:1},uGuc:{value:0},uBase:{value:new THREE.Color(0xb01212)},uHi:{value:new THREE.Color(0xff8a3c)}},vertexShader:KD_OFKE_AURA_VS,fragmentShader:KD_OFKE_AURA_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));o.name='kd_ofke_aura';o.frustumCulled=false;o.renderOrder=6;
  a=actor.kdOfkeAura={o,K,sirt,guc:0,z:Array.from({length:n},(_,i)=>({t:1+i/n,om:1,vx:0,vy:0,vz:0}))};KD_OFKE_AURALAR.push([a,actor])}
 a.son=now;a.guc=Math.max(0,Math.min(1,a.guc+(ac?dt*3:-dt*2.2)));if(a.guc<=0){a.o.removeFromParent();return}if(!a.o.parent)scene.add(a.o);
 const i=kdSkillRank(f?.lv||a.lv||1).index;if(f)a.lv=f.lv;const n=Math.round(KD_OFKE_N[i]*(VQ()<.6?.6:1)),pz=a.o.geometry.attributes.position,yas=a.o.geometry.attributes.aYas,boy=a.o.geometry.attributes.aBoy,u=a.o.material.uniforms,v=kdOfkeV;
 // Dövüş duruşunda omuz ve kol; becerinin ilk saniyesinde eller de parlar.
 const yeni=/wsk_fury/.test(actor.an?.cur?.getClip()?.name||'');
 for(let j=0;j<n;j++){const q=a.z[j];q.t+=dt/q.om;
  if(q.t>=1){if(!ac){yas.setX(j,1);continue}q.t=q.t>1.9?Math.random():0;q.om=.38+.34*Math.random();
   if(j%7===6){a.sirt.getWorldPosition(v[0]);v[0].x+=(Math.random()-.5)*.26;v[0].y+=.12+.1*Math.random();v[0].z+=(Math.random()-.5)*.26}
   else{const k=a.K[j%2],s=yeni?1+j%3:[0,0,1,1,2][j%5],m=Math.random();k[s].getWorldPosition(v[0]);k[Math.min(3,s+1)].getWorldPosition(v[1]);v[0].lerp(v[1],m)}
   const w=.05+.03*Math.random(),h=Math.random()*6.283;pz.setXYZ(j,v[0].x+Math.sin(h)*w,v[0].y+.04,v[0].z+Math.cos(h)*w);q.vx=Math.sin(h)*.10;q.vz=Math.cos(h)*.10;q.vy=.55+.55*Math.random()+.12*i;boy.setX(j,.20+.14*Math.random()+.035*i)}
  pz.setXYZ(j,pz.getX(j)+q.vx*dt,pz.getY(j)+q.vy*dt,pz.getZ(j)+q.vz*dt);yas.setX(j,q.t)}
 a.o.geometry.setDrawRange(0,n);pz.needsUpdate=yas.needsUpdate=boy.needsUpdate=true;u.uPix.value=innerHeight*.9*(renderer.getPixelRatio?.()||1);u.uGuc.value=a.guc*(.72+.16*i);u.uHi.value.setHex([0xff6a3c,0xff8434,0xff5a3a,0xffa646][i]);
}
const kdOfkeV=[new THREE.Vector3(),new THREE.Vector3()],KD_OFKE_AURALAR=[];

/* ---- Kılıç Çevirme: kılıcın geçtiği her nokta bir kez kaydedilir, katmanlar aynı kaydı farklı okur ---- */
const KD_DON_SIRA=208;
const KD_DON_VS='attribute vec3 aUc,aOrta;attribute vec4 aB;uniform float uT,uOmur,uAc,uYer,uH,uYuk;uniform vec2 uS;varying vec4 v;void main(){float s=mix(uS.x,uS.y,aB.y),k=clamp((uT-aB.x)/uOmur,0.,1.),e=1.-(1.-k)*(1.-k);vec3 q=mix(position,aUc,s);vec2 d=q.xz-aOrta.xz;d/=max(.001,length(d));q.xz+=d*uAc*e;q.y=mix(q.y,aOrta.y+uH,uYer)+uYuk*e;v=vec4(k,aB.y,aB.z,aB.w);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}';
const KD_DON_FS=`uniform vec3 uKoyu,uAcik,uUc;uniform float uGuc,uTur,uEnerji;varying vec4 v;
 float kdBand(float d){return exp(-d*d);}
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
 void main(){float k=v.x,s=v.y,yol=v.w;float son=(1.-smoothstep(.25,1.,k)),bas=v.z;float a=0.,b=0.;
  if(uTur<.5){float kn=kdBand((s-.90)*11.);float g=smoothstep(0.,.8,s)*(1.-smoothstep(.94,1.,s));a=g*(.34+.42*n(vec2(s*22.,yol*1.3)))+kn*.85;b=kn*pow(1.-k,2.)+.25*g;}
  else if(uTur<1.5){float t=n(vec2(s*13.,yol*2.2-k*2.))*n(vec2(s*31.+4.,yol*3.6));float orta=sin(3.1416*s);a=orta*(.16+1.55*t)+kdBand((s-.78+.18*k)*12.)*.40;b=t*1.2;}
  else{float t=pow(n(vec2(s*24.,yol*2.6-k*3.)),2.)*1.7;float on=kdBand((s-.80)*7.);a=(t+on*.5)*sin(3.1416*pow(s,.75));b=on*.6+t*.5;}
  // A broad wake below the cutting edge, with one moving crest on the outer wave.
  if(uEnerji>0.){
   float edge=sin(3.14159265*s),flow=n(vec2(yol*2.4-k*1.8,s*5.+k));
   float crest=kdBand((s-.64+.17*k-.20*(flow-.5))*6.);
   float wake=edge*(.44+.56*flow);
   a+=uEnerji*(uTur<.5?wake*.40:uTur<1.5?wake*.34+crest*.46:wake*.34);
   b+=uEnerji*crest*.17;
   a*=smoothstep(0.,.58,yol);
   if(uTur>.5)a*=smoothstep(0.,.095,k);
  }
  a*=son*son*bas*uGuc;if(a<.004)discard;vec3 c=mix(uKoyu,uAcik,clamp(b+.25,0.,1.));c=mix(c,uUc,clamp(b*b*(1.-k)*.9,0.,1.));gl_FragColor=vec4(c,min(a,.92));}`;
// Katman: tür, iç/dış oran, açılma, ömür, güç, zemin, yükseklik, yükselme.
// Üç Yönlü Kesme ile aynı kdSkillRank paletini kullan. Normal iz gümüş kalır.
const KD_DON_KAT=Object.freeze([
 [[0,.24,1.02,.10,.24,.80],[1,.62,1.16,.35,.34,.34]],
 [[0,.16,1.09,.16,.35,1.06],[1,.44,1.38,.68,.52,.91],[2,.62,1.60,.60,.48,.52,1,.13]],
 [[0,.16,1.10,.16,.38,1],[1,.46,1.48,.94,.65,1.06],[1,.34,.86,.42,.50,.62],[2,.70,1.80,1,.62,.56,1,.13]],
 [[0,.14,1.14,.18,.50,1.22],[1,.53,1.59,1.20,.90,1.15],[1,.92,1.36,1.60,1.05,.90,0,0,.42],[1,.32,.92,.52,.70,.95],[2,.66,2.05,1.35,1,.88,1,.13]]]);
function kdDonKur(){
 const n=KD_DON_SIRA,g=new THREE.BufferGeometry(),I=[];for(const [k,c] of [['position',3],['aUc',3],['aOrta',3],['aB',4]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*2*c),c).setUsage(THREE.DynamicDrawUsage));
 for(let i=0;i<n-1;i++){const j=i*2;I.push(j,j+1,j+2,j+1,j+3,j+2)}g.setIndex(I);g.setDrawRange(0,0);
 return{g,n:0,t:0,yol:0,son:null,kat:-1,M:Array.from({length:5},()=>{const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uT:{value:0},uOmur:{value:1},uAc:{value:0},uYer:{value:0},uH:{value:0},uYuk:{value:0},uS:{value:new THREE.Vector2(0,1)},uKoyu:{value:new THREE.Color()},uAcik:{value:new THREE.Color()},uUc:{value:new THREE.Color()},uGuc:{value:1},uTur:{value:0},uEnerji:{value:0}},vertexShader:KD_DON_VS,fragmentShader:KD_DON_FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false}));m.frustumCulled=false;m.visible=false;m.renderOrder=6;m.name='kd_donus';return m})};
}
const kdDonV=Array.from({length:3},()=>new THREE.Vector3());
function kdDonus(dt,actor,hold,lv){
 let d=actor.kdDon;const c=actor.an.cur?.getClip()?.name==='kd_wsk_spin'&&actor.an.lock>0,tm=c?actor.an.cur.time:0,on=c&&tm>.30&&tm<1.0&&!dead&&hold?.userData?.bladeAxis;
 if(!d){if(!on)return;d=actor.kdDon=kdDonKur()}
 d.t+=dt;d.gor=now;
 if(on&&!d.acik){d.acik=true;d.n=0;d.t=0;d.yol=0;d.son=null;d.kiv=0;d.parladi=false;
  const art=kdSkillRank(lv||1),rank=art.index,L=KD_DON_KAT[rank],az=VQ()<.6||camera.position.distanceTo(actor.obj.position)>26;
  d.rank=rank;d.near=camera.position.distanceTo(actor.obj.position)<=26;
  const power=rank?art.power:0;
  d.omur=0;d.colors=[art.base,art.hi];d.pulse=0;
  d.M.forEach((m,i)=>{
   const k=az&&L.length>3&&i===L.length-2?null:L[i];
   m.userData.ac=!!k;if(!k)return;
   const u=m.material.uniforms;
   u.uTur.value=k[0];u.uS.value.set(k[1],k[2]);u.uAc.value=k[3];u.uOmur.value=k[4];
   u.uEnerji.value=Math.min(power,1.2)*(i<=1?1:.45);
   u.uGuc.value=k[5]*(1+power*(i===1?.22:.10));
   u.uKoyu.value.setHex(rank?art.base:i?0x7f97ad:0x8fa2b8);
   u.uAcik.value.setHex(rank?art.hi:i?0xd5e6f2:0xe4eef8);
   u.uUc.value.setHex(rank?art.core:0xffffff);
   u.uYer.value=k[6]||0;u.uH.value=k[7]||0;u.uYuk.value=k[8]||0;
   d.omur=Math.max(d.omur,k[4])
  });
  if(rank&&d.near)kdRankGlow({t:'spin',lv})
 }
 if(!on)d.acik=false;
 if(on&&dt>0){
  const u=hold.userData,o=actor.obj.position,[a,b]=kdDonV;hold.localToWorld(a.copy(u.bladeAxis).multiplyScalar(u.bladeEnd*.10));hold.localToWorld(b.copy(u.bladeAxis).multiplyScalar(u.bladeEnd));
  // Kare hızı düşükken de iz kırılmaz: iki kare arası gövde çevresinde yay olarak doldurulur.
  const kut=q=>({h:Math.atan2(q.x-o.x,q.z-o.z),r:Math.hypot(q.x-o.x,q.z-o.z),y:q.y}),A=kut(a),B=kut(b),s=d.son,yer=gY(o.x,o.z);
  if(s){const fark=(x,y)=>{let f=x-y;while(f>Math.PI)f-=6.28319;while(f<-Math.PI)f+=6.28319;return f},da=fark(A.h,s.A.h),db=fark(B.h,s.B.h),hiz=Math.abs(db)/dt,adim=Math.max(1,Math.min(10,Math.ceil(Math.abs(db)/.085))),raw=Math.max(0,Math.min(1,(hiz-2.5)/6)),
    guc=d.rank?Math.max(raw,s.g*Math.exp(-dt*12)):raw;
   for(let i=1;i<=adim&&d.n<KD_DON_SIRA;i++){const f=i/adim,ox=s.x+(o.x-s.x)*f,oz=s.z+(o.z-s.z)*f,L=(p,q)=>p+(q-p)*f,ha=s.A.h+da*f,hb=s.B.h+db*f,ra=L(s.A.r,A.r),rb=L(s.B.r,B.r),j=d.n*2,G=d.g.attributes,t=d.t-dt*(1-f);d.yol+=Math.abs(db)/adim;
    for(let e=0;e<2;e++){G.position.setXYZ(j+e,ox+Math.sin(ha)*ra,L(s.A.y,A.y),oz+Math.cos(ha)*ra);G.aUc.setXYZ(j+e,ox+Math.sin(hb)*rb,L(s.B.y,B.y),oz+Math.cos(hb)*rb);G.aOrta.setXYZ(j+e,ox,yer,oz);G.aB.setXYZW(j+e,t,e,L(s.g,guc)*(d.rank?Math.min(1,(1-tm+dt*(1-f))/.15):1),d.yol)}d.n++}
   if(d.n)for(const k in d.g.attributes)d.g.attributes[k].needsUpdate=true;d.son={A,B,x:o.x,z:o.z,g:guc}}
  else d.son={A,B,x:o.x,z:o.z,g:0};
  d.bit=d.t;
  // Kılıcın ucundan kopan kıvılcım ve ayak dibinde kalkan toz; ikisi de kılıcın bulunduğu yerden çıkar.
  const i=d.rank;
  if(d.near&&i&&!d.parladi&&d.son.g>.55){
   d.parladi=true;
   kdYildizFx(d.colors[1],b.x,b.y,b.z,1.55*KD_SAVAS_KADEME[i].boy,.23);
  }
  // Her istemci kendi kılıç örneğini çizer. İkinci bir ağ olayı gönderme.
  if(d.near&&i>=2&&d.pulse<3&&tm>=.38+.17*d.pulse){
   d.pulse++;
   kdFX.parts({t:'cone',lv},b.x,b.y,b.z,22,.65,.55,'forward',
    Math.atan2(b.x-o.x,b.z-o.z),{priority:1,size:1.25});
   if(i===3&&d.pulse===1)kdFX.parts({t:'spin',lv},o.x,o.y+.15,o.z,72,2.9,1.25,'burst',0,{priority:2,size:1.55});
  }
  if((d.kiv-=dt)<=0&&d.son.g>.6&&d.near){
   d.kiv=VQ()<.6?.16:.11;
   if(i)kdFisFx(d.colors,b.x,b.y,b.z,Math.round(10*KD_SAVAS_KADEME[i].adet),.85+.22*i,.44,Math.atan2(b.x-o.x,b.z-o.z));
   if((d.tz=!d.tz))kdTozFx(o.x+(b.x-o.x)*.8,gY(b.x,b.z),o.z+(b.z-o.z)*.8,2+i,.6+.12*i,.55)
  }
 }
 const gor=d.n>2&&d.t-(d.bit||0)<(d.omur||0);d.g.setDrawRange(0,gor?(d.n-1)*6:0);
 for(const m of d.M){const v=gor&&m.userData.ac;if(v){m.material.uniforms.uT.value=d.t;if(!m.parent)scene.add(m)}else if(m.parent)m.removeFromParent();m.visible=v}
}
// Kılıç hedefe değdiği an: kısa ve güçlü kıvılcım.
function kdDonusTemas(lv,x,y,z,dir){
 const art=kdSkillRank(lv||1),k=kdSavasK(lv);
 kdFisFx(art.index?[art.base,art.core]:[0x8a7050,0xfff0d0],x,y,z,Math.round(KD_SAVAS_AYAR.donus.temas*k.adet),.9+.8*k.boy,.42,dir);
 if(art.index>1)kdYildizFx(art.hi,x,y,z,1.2+.35*art.index,.20)
}
kdDonusTemas=kdWrap('dtemas',kdDonusTemas);
{const o=kdBladeTrail;kdBladeTrail=function(dt,actor){o(dt,actor);if(!actor?.an||typeof scene==='undefined'||P.cls!=='war')return;kdDonus(dt,actor,wHold,actor.kdTurnLevel);kdOfkeAura(dt,actor)}}
// Ayrılan oyuncunun ve değişen karakterin çizimleri bırakılır.
{const o=update;let t=0;update=function(dt){o(dt);if((t+=dt)<1)return;t=0;for(let i=KD_OFKE_AURALAR.length-1;i>=0;i--){const [a,c]=KD_OFKE_AURALAR[i];if(now-a.son>1.5){a.o.removeFromParent();a.o.geometry.dispose();a.o.material.dispose();c.kdOfkeAura=null;KD_OFKE_AURALAR.splice(i,1)}}}}

/* ---- Hamle ---- */
const KD_HAMLE_RENK=[[0x94722a,0xffe590],[0xc05c14,0xffb15c],[0x9e1010,0xff5a48],[0xcc1e00,0xff7a22]];
const kdHamleMenzil=()=>KD_SAVAS_AYAR.hamle.menzil;
// Koşu hızı yürüyüşün iki katı kadardır; ilk anda kurulur, sonra hızlanır.
function kdHamleHiz(t){const v=Math.min(17,CFG.player.walk*(1+S.mspd/100)*KD_SAVAS_AYAR.hamle.kat),u=Math.max(0,Math.min(1,(t-.10)/.26));return v*(t<.10?0:.45+.55*u*u*(3-2*u))}
function kdHamle(s,t){
 const yakin=d2(t)<=kdDevMenzil(t)+.9,ben=me;faceTo(t);
 if(yakin){if(me.an.c.acts.kd_wsk_slam)kdWarClip('wsk_slam',.98);later(kdMagicRelease(s,.44),()=>{if(dead||me!==ben)return;if(!t.dead)kdHamleVur(s,t)});return}
 kdDevCharge(s,t);const c=kdDevRush;if(!c)return;
 const kos=me.an.c.acts.kd_wsk_hamlekos?'kd_wsk_hamlekos':'run';
 Object.assign(c,{hiz:kdHamleHiz,kos,oran:v=>kdGaitRate(me,kos,v,2.0),yolMax:20,azami:2.4,klip:me.an.c.acts.kd_wsk_hamle?['wsk_hamle',.74/KD_WAR_SKILL_TEMPO]:['atk3',.62],vurAt:.20,vur:kdHamleVur,izle:kdHamleIz});
 me.an.lock=0;me.an.loop(kos,1.2);me.an.lock=.12;playSnd('effort_war',P.x,P.z,.23,.99);
}
// Koşarken: ayak tozu, arkada kalan enerji şeridi, rüzgâr çizgileri.
function kdHamleIz(c,dt){
 if((c.toz=(c.toz||0)-dt)<=0){c.toz=.13;const i=c.s.rank||0;kdHamleAdim(c.s.lv||1,P.x-Math.sin(face)*.25,P.z-Math.cos(face)*.25,face,(c.say=(c.say||0)+1)%2);if(c.say%2)playSnd('step',P.x,P.z,.35+.05*i,1.1)}
}
const KD_SERIT_FS='uniform vec3 uBase,uHi;uniform float uAge,uSeed,uGuc;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}void main(){float x=vUv.x,y=vUv.y;float t=pow(n(vec2(x*1.6-uAge*1.5+uSeed,y*17.+uSeed*3.)),2.2)*2.2;float a=t*sin(3.1416*y)*smoothstep(0.,.35,x)*(1.-smoothstep(.72,1.,x))*(1.-smoothstep(.2,1.,uAge))*uGuc;if(a<.005)discard;gl_FragColor=vec4(mix(uBase,uHi,clamp(t,0.,1.)),min(a,.85));}';
function kdHamleAdim(lv,x,z,dir,tek){
 const i=kdSkillRank(lv||1).index,k=kdSavasK(lv),y=gY(x,z),c=KD_HAMLE_RENK[i];kdTozFx(x,y,z,4+i,.55+.15*i,.50);
 for(let j=0;j<(i>1?2:1);j++){const o=new THREE.Mesh(KD_KARE_GEO,kdSavasMalz(KD_SERIT_FS,{uSeed:{value:tek*3.7+j*8.1+x%7},uGuc:{value:(j?.62:.85)*k.guc},uBase:{value:new THREE.Color(j?[0,0,0xa03a08,0x7a14a0][i]:c[0])},uHi:{value:new THREE.Color(j?[0,0,0xffa04a,0xffd070][i]:c[1])}}));
  o.position.set(x-Math.sin(dir)*.75,y+(j?.42:1.0),z-Math.cos(dir)*.75);o.rotation.set(0,dir-Math.PI/2,0);o.scale.set(2.2+.5*i,(j?.7:1.25)*(.85+.15*i),1);o.frustumCulled=false;o.renderOrder=5;kdFxAdd(o,.30+.05*i,false,null,{priority:0})}
}
// Kılıcın değdiği nokta: enerji patlaması, yer dalgası, kıvılcım, toz.
function kdHamlePatla(lv,x,y,z,dir){
 const i=kdSkillRank(lv||1).index,k=kdSavasK(lv),A=KD_SAVAS_AYAR.hamle,c=KD_HAMLE_RENK[i],r=A.r*k.boy,yer=gY(x,z);
 kdYildizFx(c[1],x,y,z,1.6+1.0*k.boy,.30);kdYerDalga(c,x,z,r,.90*k.guc,.74+.07*i,0,.8+.12*i);
 if(i>0)kdYerDalga([c[0],c[1]],x,z,r*1.38,.50*k.guc,.85,.09,0);
 if(i>1)kdYerDalga([0x8a2a08,0xff9a48],x,z,r*1.70,.50*k.guc,1.0,.18,.5);
 if(i===3)kdYerDalga([0x6a1890,0xffd88a],x,z,r*1.95,.42,1.05,.28,0);
 kdFisFx(c,x,y,z,Math.round(A.zerre*k.adet),1.5+1.2*k.boy,.60+.06*i);if(i>1)kdFisFx([0xb05010,0xfff0c0],x,y,z,Math.round(18*k.adet),2.4+.5*i,.70,dir);
 kdTozFx(x,yer,z,A.toz+3*i,r*.66,.85);decal(x,z,TX.crack,0x92582d,3.6+.5*i,1.6,.66);lightBurst(x,y,z,c[1],8+4*i,.26);
}
kdHamleAdim=kdWrap('hadim',kdHamleAdim);kdHamlePatla=kdWrap('hpatla',kdHamlePatla);
function kdHamleVur(s,t){
 const dir=Math.atan2(t.x-P.x,t.z-P.z),i=kdSkillRank(s.lv||1).index,b=kdBodyRadius(t)*.6,x=t.x-Math.sin(dir)*b,z=t.z-Math.cos(dir)*b,y=gY(t.x,t.z)+Math.min(1.25,.55+.45*sizeOf(t));
 kdHamlePatla(s.lv||1,x,y,z,dir);kdHitFx(s.id,s.lv,x,y,z,dir,.55);kdImpactKick(kdSkillRank(s.lv||1).shake);playSnd('hy_yer',x,z,.55+.06*i,1.02);
 if(me?.an.cur)me.an.kdContactPause={action:me.an.cur,spin:true,hold:.040+.010*i,debt:.040+.010*i,rate:.16};
 skHit.call(s,t,s.mult,{stun:s.stun});RAGE.add(10);
 if(t.dead||t.kdDuel||t.kind!=='mob'||t.chief)return; // patron, taş ve oyuncu geri itilmez
 const yol=KD_SAVAS_AYAR.hamle.itme[i]*(t.elite?.4:1);if(!t.elite)kdKnockDown(t,dir);
 let kalan=.20,once=0;const it=()=>{if(t.dead)return;once+=.02;const u=Math.min(1,once/kalan),p=Math.max(0,once-.02)/kalan,a=yol*((1-(1-u)**2)-(1-(1-p)**2)),nx=t.x+Math.sin(dir)*a,nz=t.z+Math.cos(dir)*a;if(moveOk(t.x,t.z,nx,nz)){t.x=nx;t.z=nz}if(u<1)later(.02,it)};it();
}
/* ---- İlk kullanımda takılma olmasın: bütün programlar yükleme ekranında derlenir ---- */
function kdSavasIsit(){
 const L=KD_SPELL_FX.length,son=[],d=kdDonKur(),ek=new Set(KD_SPELL_FX);d.g.setDrawRange(0,6);d.M[0].visible=true;son.push(d.M[0]);d.M.slice(1).forEach(m=>m.material.dispose());
 const c=camera.position,[x,z]=[P?.x??c.x,P?.z??c.z],y=gY(x,z);
 kdYerDalga([0,0],x,z,.5,.01,.1);kdSutun(0,x,z,.1,.1,.1,0);kdYildizFx(0,x,y,z,.1,.1);kdTozFx(x,y,z,3,.1,.1);kdCekFx([0,0],x,y,z,8,.1,.1);kdFisFx([0,0],x,y,z,6,.1,.1);kdHamleAdim(1,x,z,0,0);
 for(let i=KD_SPELL_FX.length-1;i>=0;i--){const f=KD_SPELL_FX[i];if(ek.has(f))continue;KD_SPELL_FX.splice(i,1);scene.remove(f.obj);f.obj.visible=true;f.obj.frustumCulled=false;son.push(f.obj)}
 const g=new THREE.BufferGeometry();for(const [k,n] of [['position',3],['aYas',1],['aBoy',1]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(3*n),n));son.push(new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{uPix:{value:1},uGuc:{value:0},uBase:{value:new THREE.Color()},uHi:{value:new THREE.Color()}},vertexShader:KD_OFKE_AURA_VS,fragmentShader:KD_OFKE_AURA_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false})));
 return son;
}
