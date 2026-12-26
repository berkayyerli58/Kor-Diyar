/* =================== DEV KIRAN: hedefe atıl, vur, sersemlet ===================
   Koşuyu yalnız arazi ve yapı durdurur; yoldaki yaratıklar iki yana itilir. Hedefe varınca darbe kesin iner.
   Yol gerçekten kapalıysa mana ve bekleme geri verilir: yetenek hiçbir zaman sessizce boşa gitmez. */
const KD_DEV={hiz:25,azami:2.6};
const kdDevSans=lv=>Math.round(Math.min(85,45+1.2*Math.max(1,lv))),kdDevSure=lv=>Math.min(2.6,1.5+.032*Math.max(1,lv));
// Duracağı uzaklık: gövdeye girmeden, silahın yetiştiği kadar yakın.
const kdDevMenzil=t=>{const g=.42+kdBodyRadius(t)+.16;return Math.max(g,Math.min(atkRange(t)+.2,g+.75))};
function kdDevCharge(s,t){
 if(!me||!t)return;cancelCmd();ATK.on=false;clearKeysSoft();
 kdDevRush={actor:me,s,t,age:0,hit:false,sik:0,iz:0,i:SKILLS().findIndex(k=>k.id===s.id)};me.an.lock=0;me.an.loop('run',2.2);
}
// Basılı yön tuşu koşuyu saptırmasın; tuş bırakılıp yeniden basılınca yürüme sürer.
function clearKeysSoft(){moving=false}
function kdDevIade(c,yazi){kdDevRush=null;P.mp=Math.min(S.mp,P.mp+(c.s.mp||0));if(c.i>=0)cds[c.i]=Math.min(cds[c.i],.6);if(yazi)log(yazi,'#ffbd84')}
// Arada kaya ya da yamaç varsa yol bir kez aranır; koşu engelin çevresinden dolanır.
function kdDevYol(c){c.arandi=true;const y=findPath(P.x,P.z,c.t.x,c.t.z);if(!y||!y.length)return;let u=0,x=P.x,z=P.z;for(const n of y){u+=Math.hypot(n[0]-x,n[1]-z);x=n[0];z=n[1]}if(u<(c.yolMax||48)){c.yol=y;c.sik=0;c.son=1e9}}
// Bir adım: önce dosdoğru, engel varsa gitgide açılan açılarla yanından.
function kdDevAdim(yon,boy){for(const a of [0,.35,-.35,.75,-.75,1.15,-1.15,1.5,-1.5]){const x=P.x+Math.sin(yon+a)*boy,z=P.z+Math.cos(yon+a)*boy;if(moveOk(P.x,P.z,x,z)){P.x=x;P.z=z;return true}}return false}
{const prev=update;update=function(dt){
 const c=kdDevRush,ox=P.x,oz=P.z;prev(dt);if(!c||kdDevRush!==c)return;
 if(dead||me!==c.actor||dash){kdDevRush=null;return}
 P.x=ox;P.z=oz; // koşu sırasında yalnız yetenek yürütür
 if(!kdAttackable(c.t)){ // hedef yolda öldü: yakındaki başka düşmana döner
  const y=!c.hit&&ents.filter(e=>kdAttackable(e)&&e.kind==='mob'&&e.state==='chase'&&d2(e)<9).sort((a,b)=>d2(a)-d2(b))[0];
  if(y)c.t=y;else{if(c.hit)kdDevRush=null;else kdDevIade(c);return}}
 c.age+=dt;faceTo(c.t);const R=kdDevMenzil(c.t);
 if(!c.hit){
  if(!c.arandi&&!losOk(P.x,P.z,c.t.x,c.t.z))kdDevYol(c);
  const hiz=c.hiz?c.hiz(c.age):KD_DEV.hiz;let d=d2(c.t),left=Math.min(hiz*dt,d-R),ok=true;
  while(left>0&&(d=d2(c.t))>R){while(c.yol&&Math.hypot(c.yol[0][0]-P.x,c.yol[0][1]-P.z)<.3){c.yol.shift();if(!c.yol.length)c.yol=null}const h=c.yol?c.yol[0]:[c.t.x,c.t.z],s=Math.min(.12,left,d-R+.001);if(!kdDevAdim(Math.atan2(h[0]-P.x,h[1]-P.z),s)){ok=false;break}left-=s}
  for(const e of ents){if(e===c.t||e.kind!=='mob'||e.dead)continue;const q=d2(e),r=.5+kdBodyRadius(e)*.8;if(q<r){const a=q>.05?Math.atan2(e.x-P.x,e.z-P.z):face+1.57,x=P.x+Math.sin(a)*r,z=P.z+Math.cos(a)*r;if(!e.chief&&moveOk(e.x,e.z,x,z)){e.x=x;e.z=z}}}
  d=d2(c.t);{const k=c.yol?Math.hypot(c.yol[0][0]-P.x,c.yol[0][1]-P.z)+c.yol.length*40:d;c.sik=ok&&k<(c.son??1e9)-.02?0:c.sik+dt;c.son=Math.min(c.son??1e9,k)}if(c.sik>.08&&!c.arandi)kdDevYol(c);
  P.y=gY(P.x,P.z);me.obj.position.set(P.x,P.y,P.z);{const h=c.yol?c.yol[0]:[c.t.x,c.t.z];face=Math.atan2(h[0]-P.x,h[1]-P.z)}me.obj.rotation.y=face;me.an.lock=0;me.an.loop(c.kos||'run',c.oran?Math.max(.8,c.oran(Math.max(5,hiz))):2.2,dt);me.an.lock=.12; // kilit: genel döngü araya bekleme duruşu sokmasın

  if(c.izle){if(hiz>0)c.izle(c,dt)}else if((c.iz-=dt)<=0){c.iz=.07;kdSkillParticles(c.s,P.x,P.y+.35,P.z,9,.55,.42,'rise')}
  if(d<=R+.05||c.sik>.3&&d<=atkRange(c.t)+1.2){c.hit=true;c.age=0;faceTo(c.t);c.klip?kdWarClip(...c.klip):kdWarClip(me.an.c.acts.kd_wsk_exec?'wsk_exec':'atk3',.62);return}
  if(c.sik>.45||c.age>(c.azami||KD_DEV.azami))kdDevIade(c,'Hedefe giden yol kapalı.');
  return;
 }
 // savururken hedef kayarsa yanında kalır; darbe mutlaka iner
 const d=d2(c.t);if(d>R+.1)kdDevAdim(Math.atan2(c.t.x-P.x,c.t.z-P.z),Math.min(d-R,12*dt));P.y=gY(P.x,P.z);me.obj.position.set(P.x,P.y,P.z);
 if(c.age>=(c.vurAt||.25*KD_WAR_SKILL_TEMPO)){kdDevRush=null;(c.vur||kdDevVur)(c.s,c.t)}
}}
function kdDevVur(s,t){
 const lv=s.lv||1,x=t.x,z=t.z,boss=t.kind==='boss'||t.chief,sans=kdDevSans(lv)*(boss?.5:1),tutar=t.kind!=='stone'&&Math.random()*100<sans,sure=kdDevSure(lv)*(boss?.4:1);
 kdImpactKick(kdSkillRank(lv).shake);kdSkillArc(P.x,P.y+1.2,P.z,face,4.8,s.col,.34,-.55,2.5);kdDevPatla(lv,x,z);playSnd('hy_yer',x,z,.6,1.1);
 skHit.call(s,t,s.mult,{execute:s.exec,exec2:1});if(!tutar||t.dead)return;
 t.stun=Math.max(t.stun||0,sure);t.atkT=Math.max(t.atkT||0,.3);if(t.an&&t.ch?.acts?.hit&&!t.an.kdDown){t.an.once('hit',1,.06);t.an.lock=Math.min(t.an.lock,.4)}
 const h=(t.obj?.userData?.kdPickBounds?.[4]||2*sizeOf(t))*(t.obj?.scale?.y||1);pop(x,gY(x,z)+h+.9,z,'Sersemledi','sk');kdSersemFx(x,gY(x,z)+h+.18,z,Math.max(.34,Math.min(1.1,kdBodyRadius(t)*.75)),sure);
}
/* ---- görünüş: yerden patlayan ışık halkası; renk yetenek kademesini söyler ---- */
const KD_DEV_RENK=[[0x1f6fd0,0xc4ecff],[0x249a1e,0xc2ff96],[0xd0400e,0xffb878],[0x4a5cf0,0xdcf2ff]];
const KD_DEV_GURULTU=`float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}`;
const KD_DEV_YER=`varying vec2 vUv;uniform float uAge,uPower;uniform vec3 uBase,uHi;${KD_DEV_GURULTU}
 void main(){vec2 p=(vUv-.5)*2.;float r=length(p),a=atan(p.y,p.x);if(r>1.)discard;float k=uAge,ac=1.-pow(1.-min(1.,k*2.6),3.);
 float R=.16+.74*ac,ot=n2(vec2(a*22.,r*5.-k*3.))*.6+n2(vec2(a*57.,r*9.))*.4; // ışınsal, ot gibi teller
 float halka=exp(-pow((r-R)/(.05+.09*ac),2.))*(.45+.95*ot);float ic=smoothstep(R,R*.25,r)*.0+exp(-pow(r/(.30+.45*ac),2.))*(1.-ac*.55)*(.35+.6*ot);
 float serpinti=smoothstep(.55,1.,ot)*smoothstep(R+.02,R*.45,r)*.55;float son=smoothstep(0.,.04,k)*(1.-smoothstep(.34,1.,k));
 float g=(halka+ic+serpinti)*son*smoothstep(1.,.86,r);g=clamp(g*uPower*.82,0.,1.);gl_FragColor=vec4(mix(uBase,uHi,clamp(halka*.62+ic*.28-.15,0.,1.))*g,g*.72);}`;
const KD_DEV_TAC=`varying vec2 vUv;uniform float uAge,uPower;uniform vec3 uBase,uHi;${KD_DEV_GURULTU}
 void main(){float k=uAge,y=vUv.y,x=vUv.x*6.2832;float tel=n2(vec2(cos(x)*9.+sin(x)*13.,y*2.2-k*5.))*.55+n2(vec2(cos(x)*31.+sin(x)*27.,y*4.-k*7.))*.45;
 float boy=.35+.65*n2(vec2(cos(x)*4.+3.,sin(x)*4.));float g=smoothstep(boy,boy*.1,y)*smoothstep(.34,.86,tel)*(1.-y)*smoothstep(0.,.05,k)*(1.-smoothstep(.25,.95,k));
 g=clamp(g*1.25*uPower,0.,1.);gl_FragColor=vec4(mix(uBase,uHi,(1.-y)*.45)*g,g*.5);}`;
const KD_DEV_YILDIZ=`varying vec2 vUv;uniform float uAge;uniform vec3 uBase,uHi;
 void main(){vec2 p=(vUv-.5)*2.;float r=length(p),a=atan(p.y,p.x)/6.2832,d=abs(r-.78);float t=fract(a*3.-uAge*7.);
 float iz=exp(-d*d*620.)*pow(t,2.6),bas=exp(-pow(d/.085,2.)-pow((t-.93)/.055,2.));float son=smoothstep(0.,.04,uAge)*(1.-smoothstep(.86,1.,uAge));
 float g=clamp((iz*.9+bas*1.4)*son,0.,1.);gl_FragColor=vec4(mix(uBase,uHi,bas)*g,g*.9);}`;
// Işık hem karda hem çimde okunur: rengini zeminin üstüne basar, üstüne parlaklık ekler.
const kdDevMalz=(...a)=>{const m=kdFxMaterial(...a);m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;return m};
function kdDevPatla(lv,x,z){
 if(![x,z].every(Number.isFinite))return;const i=kdSkillRank(lv||1).index,tek=(renk,r,guc,om,gec)=>{
  const p={base:new THREE.Color(renk[0]),hi:new THREE.Color(renk[1])},n=VQ()<.6?14:22,P3=[],U=[],I=[];
  for(let a=0;a<=n;a++)for(let b=0;b<=n;b++){const u=b/n,v=a/n,px=(u*2-1)*r,pz=(v*2-1)*r;P3.push(px,gY(x+px,z+pz)+.09,pz);U.push(u,v);if(a<n&&b<n){const k=a*(n+1)+b;I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P3,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
  const m=new THREE.Mesh(g,kdDevMalz(p,KD_FX_VS,KD_DEV_YER,{uPower:{value:guc}}));m.position.set(x,0,z);m.renderOrder=4;kdFxAdd(m,om,true,null,{priority:2,delay:gec});
  const c=new THREE.CylinderGeometry(r*.60,r*.42,r*.52,36,1,true);c.translate(0,r*.26,0);const t=new THREE.Mesh(c,kdDevMalz(p,KD_FX_VS,KD_DEV_TAC,{uPower:{value:guc*.8}}));t.position.set(x,gY(x,z)-.05,z);t.renderOrder=5;kdFxAdd(t,om*.8,true,(m,k)=>{const s=.55+.75*(1-(1-k)**3);m.scale.set(s,1,s)},{priority:2,delay:gec})};
 tek(KD_DEV_RENK[i],2.7+.45*i,.95+.12*i,.95,0);if(i===3)tek(KD_DEV_RENK[1],4.9,.62,1.15,.10);
 lightBurst(x,gY(x,z)+1,z,KD_DEV_RENK[i][1],12+4*i,.30);
}
// Sersemleyen yaratığın başının üstünde dönen üç ışık; süre bitince söner.
function kdSersemFx(x,y,z,r,sure){
 if(![x,y,z,r,sure].every(Number.isFinite)||sure<=0)return;const g=new THREE.PlaneGeometry(2,2);g.rotateX(-Math.PI/2);
 const m=new THREE.Mesh(g,kdDevMalz({base:new THREE.Color(0xd8700c),hi:new THREE.Color(0xfff2c0)},KD_FX_VS,KD_DEV_YILDIZ));m.position.set(x,y,z);m.scale.set(r*1.6,1,r*1.6);m.rotation.set(.16,0,.10);m.renderOrder=8;kdFxAdd(m,Math.min(4,sure),true,null,{priority:2});
}
