/* =================== AT BECERİLERİ, BİNEK GÖSTERİSİ, TAM TAKIM GÜCÜ (295) ===================
   Beceriler yalnız kendi atının (kostümlü ya da kostümsüz) sırtında çalışır; at seviyesiyle açılır ve güçlenir. Binince çubuğun ilk dört gözü at becerilerine döner,
   inince oyuncunun kendi dizilimi olduğu gibi geri gelir. Yerdeki beceriler ve binekteki düz vuruş değişmez.
   Hasar "düz vuruş sayısı" olarak yazılır (kat), bu yüzden sınıf dengesi ve yönetim panelindeki binek gücü burada da geçerlidir. Gerçek ışık yoktur. */
const KD_ATB=[
 {id:'hucum',n:'Dörtnal Hücumu',at:1,kat:[1.9,3.2],cd:9,sp:.05,len:13,en:1.55,d:'Atın dörtnala ileri atılır; yoluna çıkan düşmanlara çarpar ve onları savurur.'},
 {id:'kasirga',n:'Eyer Kasırgası',at:5,kat:[1.05,1.85],vur:2,cd:8,sp:.05,r:4.6,silah:1,d:'Atın olduğu yerde döner, silahın çevrendeki bütün düşmanları iki kez biçer.'},
 {id:'saha',n:'Şaha Kalkış',at:10,kat:[2.7,4.4],cd:14,sp:.08,r:5.2,stun:1.3,d:'Atın şaha kalkıp toynaklarını yere indirir; sarsıntı çevredeki düşmanları sersemletir.'},
 {id:'ruzgar',n:'Rüzgâr Nefesi',at:15,hiz:[18,30],dur:8,cd:36,sp:.08,d:'Atının nefesi açılır; kısa bir süre çok daha hızlı koşar.'}];
const KD_ATB_KARE=.86,kdAtbCd=[0,0,0,0];let kdAtbRuzgar=0,kdAtbGosterCd=0,kdAtbBar=null;
const kdAtbLv=()=>Math.max(1,P.at?.lv|0),kdAtbOran=(c,lv)=>c[0]+(c[1]-c[0])*Math.min(1,(lv-1)/24);
// Kendi atının üstünde misin? Eski binekler (at dışındakiler) bu çubuğu açmaz.
const kdAtbAcik=()=>!!(started&&!kdReplay&&!dead&&mount&&mount.id==='at'&&mount===AT?.m);
const kdAtbSp=b=>Math.max(5,Math.round((S?.mp||100)*b.sp));
const kdAtbSayi=(b,lv)=>[b.kat?'Hasar '+(b.vur?b.vur+' × ':'')+'%'+Math.round(kdAtbOran(b.kat,lv)*100)+' (düz vuruşa göre)':'',b.len?'Mesafe '+b.len+' m':'',b.r?'Alan '+String(b.r).replace('.',',')+' m':'',b.stun?'Sersemletme '+String(b.stun).replace('.',',')+' sn':'',b.hiz?'Hız +%'+Math.round(kdAtbOran(b.hiz,lv)):'',b.dur?'Süre '+b.dur+' sn':'','SP '+kdAtbSp(b),'Bekleme '+b.cd+' sn'].filter(Boolean).join(' · ');
const kdAtbKademe=lv=>lv>=25?3:lv>=20?2:lv>=10?1:0;
const kdAtbIkon=(i,sz=46,lv=kdAtbLv())=>'<i class="sk-ic" style="background-image:url(assets/ui/at_beceri.webp);background-position:'+-kdAtbKademe(lv)*sz+'px '+-i*sz+'px;background-size:'+4*sz+'px auto"></i>';

/* ---- çubuk: binince ilk dört göz at becerisidir; oradaki iksirler boş ya da beceri gözlerine kayar. Kayıtlı dizilim hiç değişmez. ---- */
function kdAtbGorunum(q){
 const v=q.slice();for(let i=0;i<4;i++)v[i]={kind:'atb',id:i};const tas=q.slice(0,4).filter(a=>a&&a.kind!=='skill');
 for(const a of tas){let y=v.findIndex((x,i)=>i>3&&!x);if(y<0)y=v.findIndex((x,i)=>i>3&&x.kind==='skill');if(y<0)break;v[y]=a}return v}
{const o=kdQuickSlots;kdQuickSlots=function(){const q=o.apply(this,arguments);return kdAtbAcik()?kdAtbGorunum(q):q}}
{const o=kdQuickAssign;kdQuickAssign=function(){if(kdAtbAcik()){kdUyar('atbd','Çubuk şu an at becerilerini gösteriyor. Dizmek için attan in.');return false}return o.apply(this,arguments)}}
{const o=kdQuickUse;kdQuickUse=function(i){const a=kdAtbAcik()&&kdQuickSlots()[i];return a?.kind==='atb'?kdAtbKullan(a.id):o.apply(this,arguments)}}
{const o=kdRenderQuick;kdRenderQuick=function(){const r=o.apply(this,arguments);if(!kdAtbAcik())return r;const E=$('#kslots').children,lv=kdAtbLv();
 kdQuickSlots().forEach((a,i)=>{const el=E[i+1];if(a?.kind!=='atb'||!el)return;const b=KD_ATB[a.id],kapali=lv<b.at;el.className='k-slot kd-quick kd-atb'+(kapali?' lock':'');el.draggable=false;el.title=b.n+'\n'+b.d+'\n'+(kapali?'At seviyesi '+b.at+' olunca açılır':kdAtbSayi(b,lv));
  el.innerHTML=kdAtbIkon(a.id,46,lv)+'<b class="k-key">'+KD_KEYS[i]+'</b><s class="k-cd"></s><u class="k-cdt"></u><u class="k-cnt">'+(kapali?'Sv. '+b.at:'')+'</u>'});return r}}
{const o=kdTickQuick;kdTickQuick=function(){const r=o.apply(this,arguments);if(!kdAtbAcik())return r;const E=$('#kslots').children,lv=kdAtbLv();
 for(let i=0;i<4;i++){const el=E[i+1],b=KD_ATB[i],c=kdAtbCd[i];if(!el?.classList.contains('kd-atb'))continue;el.style.setProperty('--cd',Math.min(100,100*c/b.cd));el.querySelector('.k-cdt').textContent=c>0?(c>=1?Math.ceil(c):c.toFixed(1)):'';el.querySelector('.k-cnt').textContent=lv<b.at?'Sv. '+b.at:'';el.classList.toggle('nomp',lv>=b.at&&P.mp<kdAtbSp(b))}return r}}

/* ---- kullanım ---- */
// Yön: basılı yön tuşu, yoksa yakındaki hedef, yoksa bakılan yer.
function kdAtbYon(uz){if(kdGirdiYon!=null)return kdGirdiYon;const t=kdAttackable(target)?target:null;return t&&d2(t)<uz&&d2(t)>.4?Math.atan2(t.x-P.x,t.z-P.z):face}
function kdAtbKullan(i){
 const b=KD_ATB[i],lv=kdAtbLv(),m=AT?.m;if(!b||!kdAtbAcik()||PAUSED||kdHold>0)return false;
 if(lv<b.at){kdUyar('atbs',b.n+' atın '+b.at+'. seviyeye gelince açılır.');return false}
 if(kdAtbCd[i]>0||dash||m.kdSaha&&m.kdSaha.tur!=='goster')return false;
 if(b.silah&&(!P.eq?.silah||P.eq.silah.rod)){kdUyar('atbk','Önce silahını kuşan.');return false}
 const sp=kdAtbSp(b);if(P.mp<sp){log('Yeterli SP yok','#9fd0ff');return false}
 const dev=typeof CMD!=='undefined'&&CMD?.k==='attack'?CMD.e||CMD.t:null;P.mp-=sp;kdAtbCd[i]=b.cd;ATK.on=false;ATK.chain=null;cancelCmd();if(me)me.an.lock=0;m.kdSaha=null;pop(P.x,P.y+3.2,P.z,b.n,'sk');
 if(b.id==='hucum'){face=kdAtbYon(15);dash={at:1,tip:'hucum',dx:Math.sin(face),dz:Math.cos(face),left:b.len,hit:new Set(),s:b,st:0,lv,t:0}}
 else if(b.id==='kasirga')dash={at:1,tip:'don',dx:0,dz:0,left:9,t:0,T:KD_ATB_KARE,f0:face,s:b,st:0,lv,n:0,hit:new Set()};
 else if(b.id==='saha')dash={at:1,tip:'saha',dx:0,dz:0,left:9,t:0,s:b,st:0,lv,n:0,hit:new Set()};
 else{kdAtbRuzgar=b.dur;calc()}
 if(dash)dash.dev=dev;kdAtbGor(b.id,me,m,P.x,P.z,face,true);kdAtbYay(b.id);renderHot();return true}
// Ağ: yalnız beceri adı, yer ve yön gider; karşı ekran aynı sahneyi kendi çizer. Hasar her zamanki vuruş yolundan geçer.
function kdAtbYay(ad){if(kdSharing())kdEmit(['atb',ad,kdR(P.x),kdR(P.z),kdR(face)])}
const KD_ATB_AD=new Set([...KD_ATB.map(b=>b.id),'goster']);
{const o=kdEvent;kdEvent=function(a,e,age){if(e[0]!=='atb')return o.apply(this,arguments);if(!(age<900)||!KD_ATB_AD.has(e[1])||![e[2],e[3],e[4]].every(Number.isFinite))return;const m=mount?.id==='at'?mount:a.atY?.m;if(m)kdAtbGor(e[1],me,m,e[2],e[3],e[4],false)}}
function kdAtbVur(e,b,lv){
 if(!kdAttackable(e)||!(e.korKey||losOk(P.x,P.z,e.x,e.z)))return false;
 hurtEnt(e,kdAtbOran(b.kat,lv)*kdDuzBirim()*kdDn().binek.guc/100,'skill');return !e.dead}
// Beceri bitince süren saldırı emri kaldığı yerden devam eder.
function kdAtbBit(){const e=dash?.dev;dash=null;if(e&&kdAttackable(e)&&typeof cmdAttack==='function')cmdAttack(e)}
// base_pre.js: hareket döngüsündeki atılış dalı buraya gelir. Uzunluk kare hızından bağımsızdır.
function kdAtbAdim(dt){
 const q=dash,b=q.s;q.t+=dt;
 if(q.tip==='hucum'){
  const hiz=Math.min(24,CFG.player.walk*(1+(S.mspd||0)/100)+11),st=Math.min(q.left,hiz*dt);let g=0,dur=false;
  while(g<st-1e-6){const h=Math.min(.4,st-g),nx=P.x+q.dx*h,nz=P.z+q.dz*h;if(!moveOk(P.x,P.z,nx,nz)||kdDuelBlocks(P.x,P.z,nx,nz)){dur=true;break}P.x=nx;P.z=nz;g+=h;
   for(const e of inR(P.x,P.z,b.en))if(!q.hit.has(e)&&kdAttackable(e)){q.hit.add(e);const yan=Math.sign((e.x-P.x)*q.dz-(e.z-P.z)*q.dx)||1,d=face+yan*.7;if(kdAtbVur(e,b,q.lv)&&!kdKnockDown(e,d,true))kdZihinIt(e,e.x-Math.sin(d),e.z-Math.cos(d),5.2,.26);if(q.hit.size===1||q.hit.size===4)kdImpactKick('saberHeavy')}}
  face=Math.atan2(q.dx,q.dz);q.left-=g;if(dur||q.left<=.01)kdAtbBit();return true}
 if(q.tip==='don'){
  const u=Math.min(1,q.t/q.T),e=u*u*(3-2*u);face=q.f0+e*Math.PI*2;
  for(const z of [.30,.68])if(q.t>=q.T*z&&q.n===(z>.5?1:0)){q.n++;let n=0;for(const e of inR(P.x,P.z,b.r))if(n<14){if(kdAtbVur(e,b,q.lv))kdZihinIt(e,P.x,P.z,q.n>1?4.2:1.6,.2);n++}if(n)kdImpactKick('saberHeavy')}
  if(u>=1){face=q.f0;kdAtbBit()}return false}
 if(q.t>=KD_SAHA.vur&&!q.n){q.n=1;kdImpactKick('hava');let n=0;
  for(const e of inR(P.x,P.z,b.r)){if(n>=14)break;n++;if(!kdAtbVur(e,b,q.lv)||e.kind==='stone')continue;const s=e.kind==='boss'||e.chief?.4:e.kdPvp||e.kdDuel?.7:b.stun;e.stun=Math.max(e.stun||0,s);if(e.kind==='mob'&&!kdKnockDown(e,Math.atan2(e.x-P.x,e.z-P.z)))kdZihinIt(e,P.x,P.z,3.4,.22);if(typeof kdSersemFx==='function'&&e.kind!=='boss'&&n<7)kdSersemFx(e.x,gY(e.x,e.z)+2.1*sizeOf(e),e.z,.5,s)}}
 if(q.t>=KD_SAHA.son)kdAtbBit();return false}
{const o=basicAttack;basicAttack=function(){if(dash?.at)return;return o.apply(this,arguments)}}
{const o=kdAtTus;kdAtTus=function(){if(dash?.at)return;return o.apply(this,arguments)}}
{const o=kdAtAyril;kdAtAyril=function(){if(dash?.at)dash=null;kdAtbRuzgar=0;if(AT?.m)AT.m.kdSaha=null;return o.apply(this,arguments)}}
{const o=die;die=function(){if(dash?.at)dash=null;kdAtbRuzgar=0;if(AT?.m)AT.m.kdSaha=null;return o.apply(this,arguments)}}
{const o=calc;calc=function(){const r=o.apply(this,arguments);if(S&&P&&!kdReplay&&kdAtbRuzgar>0&&kdAtbAcik())S.mspd=(S.mspd||0)+Math.round(kdAtbOran(KD_ATB[3].hiz,kdAtbLv()));return r}}

/* ---- şaha kalkış duruşu: hem beceri hem gösteri. Zamanın fonksiyonudur; at da kostümlü binek de kendi kemikleriyle oynar. ---- */
const KD_SAHA={kalk:.40,vur:.74,son:1.02,goster:1.95};
function kdSahaPay(tur,t){
 const T=tur==='goster'?KD_SAHA.goster:KD_SAHA.vur,in0=T-(tur==='goster'?.42:.22),kalk=kdCnYum(0,KD_SAHA.kalk,t),d=Math.max(0,Math.min(1,(t-in0)/(T-in0))),in_=d*d,s=Math.max(0,t-T),sek=s>0?Math.exp(-s*9)*Math.sin(s*20)*.05:0;
 return {w:kalk*(1-in_),cirp:kalk*(1-in_)*Math.sin(t*(tur==='goster'?11:15)),sek,agiz:tur==='goster'?kdCnYum(.25,.5,t)*(1-kdCnYum(T-.5,T-.1,t)):0,bitti:t>T+.35}}
const KD_SAHA_M=Array.from({length:3},()=>new THREE.Matrix4()),KD_SAHA_Q=new THREE.Quaternion(),KD_SAHA_V=new THREE.Vector3();
function kdSahaGeri(m){if(!m?.kdSahaOn)return;for(const v of m.kdOlumB||[])v.b.quaternion.copy(v.q);m.kdSahaOn=false}
function kdSahaPoz(m,dt){
 const s=m?.kdSaha;if(!s||m.kdOlum)return;s.t+=dt;const p=kdSahaPay(s.tur,s.t);if(p.bitti){m.kdSaha=null;return}m.kdSahaP=p;
 const h=m.obj,boc=!!m.kdBk?.d.bocek,B=kdAtKemikler(m),[A,C,D]=KD_SAHA_M,k=p.w,a=(boc?.40:.86)*k-p.sek;s.a=a;
 // arka ayakların üstünde döner: dönme noktası kalçadır, arka bacaklar ters yöne açılıp yerde kalır
 let py=.98,pz=-.60;const kal=m.kdBk?.B.hips;if(kal){h.updateMatrixWorld(true);kal.getWorldPosition(KD_SAHA_V);h.worldToLocal(KD_SAHA_V);py=boc?.1:KD_SAHA_V.y;pz=boc?-.9:KD_SAHA_V.z}
 h.updateMatrix();A.copy(h.matrix).multiply(C.makeTranslation(0,py,pz)).multiply(D.makeRotationX(-a)).multiply(C.makeTranslation(0,-py,-pz));h.rotation.order='YXZ';A.decompose(h.position,h.quaternion,h.scale);h.updateMatrixWorld(true);
 const rq=h.getWorldQuaternion(KD_SAHA_Q),aci={b1:-.26*k,b2:-.20*k,bas:.38*k-.26*p.agiz,oU:v=>-1.0*k-.32*p.cirp*v,oL:v=>1.40*k+.30*p.cirp*v,aU:()=>.80*a,aL:()=>-.12*k};
 for(const v of B){v.q.copy(v.b.quaternion);const q=aci[v.k];kdCnDon(null,v.b,rq,typeof q==='function'?q(v.s):q,0,0)}m.kdSahaOn=true;h.updateMatrixWorld(true)}
{const o=kdMountTick;kdMountTick=function(m,dt){if(m?.id!=='at')return o.apply(this,arguments);kdSahaGeri(m);if(m.kdDort>0){m.kdDort-=dt;m.speed=Math.max(m.speed,15);arguments[6]=Math.max(arguments[6]||0,15)}const r=o.apply(this,arguments);if(m.kdSaha)kdSahaPoz(m,Math.max(0,Math.min(.1,dt)));return r}}
{const o=KdAt.prototype.ciz;KdAt.prototype.ciz=function(dt){const m=this.m;kdSahaGeri(m);const r=o.apply(this,arguments);if(m?.kdSaha&&m.obj.visible)kdSahaPoz(m,Math.max(0,Math.min(.1,dt)));return r}}
{const o=KdAt.prototype.takipEt;KdAt.prototype.takipEt=function(dt){if(this.m?.kdSaha){this.hiz=Math.max(0,this.hiz-dt*12);this.don=0;return}return o.apply(this,arguments)}}
// Binici atla birlikte geriye yatar, belinden öne toplanır: eyerde oturan bir insan gibi.
{const o=kdMountApplyRider;kdMountApplyRider=function(a,m,dt){const r=o.apply(this,arguments),s=m?.kdSaha,g=a?.obj;if(!s||!g||m.kdOlum||!(Math.abs(s.a)>.004))return r;const hip=kdRigBone(g,'Hips');if(!hip)return r;
 const x0=hip.getWorldPosition(new THREE.Vector3());g.rotation.x-=s.a;g.updateMatrixWorld(true);g.position.add(x0.sub(hip.getWorldPosition(KD_SAHA_V)));g.updateMatrixWorld(true);
 const L=kdRigLayer(a,'kdSeatLayer'),rq=g.getWorldQuaternion(KD_CN.r);for(const [n,c] of [['Spine',.26],['Spine1',.24],['Spine2',.16],['Neck',.06]])kdCnDon(L,kdRigBone(g,n),rq,c*s.a,0,0);return r}}

/* ---- binek gösterisi: X ---- */
function kdBinekGoster(){
 if(!started||dead||PAUSED)return false;const m=AT?.m;if(!m||AT.durum==='gidiyor'){kdUyar('bgy','Önce atını çağır. Ctrl+G');return false}
 const bin=mount===m;if(kdAtbGosterCd>0||dash||m.kdSaha||kdHold>0||!bin&&(AT.durum!=='takip'||AT.hiz>.6||Math.hypot(AT.x-P.x,AT.z-P.z)>18))return false;
 if(bin){if(ATK.on)return false;cancelCmd()}kdAtbGosterCd=3.2;const x=bin?P.x:AT.x,z=bin?P.z:AT.z,f=bin?face:AT.yaw;kdAtbGor('goster',me,m,x,z,f,true);if(kdSharing())kdEmit(['atb','goster',kdR(x),kdR(z),kdR(f)]);return true}
addEventListener('keydown',e=>{if(e.code!=='KeyX'||e.ctrlKey||e.altKey||e.metaKey||e.repeat||typing(e)||!started||PAUSED||typeof kdSvAyar==='object'&&kdSvAyar.tus==='KeyX')return;e.preventDefault();kdBinekGoster()});
if(typeof KD_SV_DOLU==='object')KD_SV_DOLU.add('KeyX');

/* ---- görüntü: takım kostümü giyiliyse onun rengi, değilse altın ve toz ---- */
const KD_ATB_ALTIN={ton:0xffbe62,ton2:0xfff0cc,duman:[0xb08a55,0x5a4226,.6]},kdAtbRenk=m=>{const f=m?.kdBk?KD_KOS_FX[m.kdBk.t]:KD_ATB_ALTIN;return {f,base:new THREE.Color(f.ton),hi:new THREE.Color(f.ton2),koyu:new THREE.Color(f.duman[0])}};
const KD_ATB_FS={},KD_ATB_N='float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}float fb(vec2 p){return n2(p)*.55+n2(p*2.3+7.)*.30+n2(p*4.9-3.)*.15;}varying vec2 vUv;uniform float uAge,uSeed;uniform vec3 uBase,uHi;';
// Zemine yaslanan disk: köşeler arazinin yüksekliğini bir kez okur, yamaçta gömülmez.
function kdAtbDisk(x,z,r,ic=0){
 const H_=5,A=40,p=[],u=[],I=[],y0=gY(x,z);for(let i=0;i<=H_;i++)for(let j=0;j<=A;j++){const q=ic+(1-ic)*i/H_,a=j/A*6.28319,X=Math.sin(a)*q*r,Z=Math.cos(a)*q*r;p.push(X,Math.max(-1.6,Math.min(1.6,gY(x+X,z+Z)-y0))+.07,Z);u.push(j/A,q);if(i<H_&&j<A){const k=i*(A+1)+j;I.push(k,k+A+1,k+1,k+1,k+A+1,k+A+2)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(I);return [g,y0]}
function kdAtbMalz(R_,fs,ek={}){const m=kdFxMaterial({base:R_.base,hi:R_.hi},/vF/.test(fs)?KD_ATB_VS:KD_FX_VS,KD_ATB_N+fs,{uSeed:{value:Math.random()*40},...ek});m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;m.blendEquation=THREE.AddEquation;return m}
// Yer sarsıntısı: öndeki parlak cephe, arkasında kırık ışınlar ve toz
KD_ATB_FS.sok='void main(){float a=vUv.x*6.28319,r=vUv.y,k=uAge,F=1.-pow(1.-min(1.,k*1.25),2.8),d=fb(vec2(vUv.x*26.+uSeed,r*5.-k*3.)),q=(r-F*.93)/.055;float on=exp(-q*q)*(.55+.9*d),iz=smoothstep(F,F-.55,r)*0.+step(r,F*.93)*exp(-(F*.93-r)*4.2)*pow(d,1.6)*1.5,c=abs(fract(vUv.x*11.+.22*n2(vec2(r*7.,uSeed+floor(vUv.x*11.))))-.5),catlak=exp(-c*c*900.*(.35+r))*step(r,F)*(1.-smoothstep(.55,.95,r))*step(.35,h2(vec2(floor(vUv.x*11.),uSeed)));float s=(1.-smoothstep(.45,1.,k)),v=(on+iz*.8+catlak*1.3)*s*(1.-smoothstep(.93,1.,r));gl_FragColor=vec4(mix(uBase,uHi,clamp(on*.8+catlak*.7,0.,1.))*v,v*.30);}';
// Dönen silahın süpürdüğü halka: baş parlak, arkası söner
KD_ATB_FS.savur='uniform float uTur;void main(){float k=uAge,b=fract(vUv.x+uSeed),e=k*k*(3.-2.*k)*uTur,d=fract(e-b),g=step(b,e)+step(1.,e);float r=vUv.y,n=fb(vec2(b*30.-k*2.,r*9.)),w=exp(-d*3.0)*min(1.,g),cizgi=pow(n2(vec2(r*34.,floor(b*3.)*3.+uSeed)),2.2),kenar=exp(-pow((r-.88)/.045,2.));float v=w*(kenar*1.5+cizgi*.85*smoothstep(.25,.7,r)+.30*n*smoothstep(.2,.8,r))*(1.-smoothstep(.95,1.,r))*(1.-smoothstep(.72,1.,k));gl_FragColor=vec4(mix(uBase,uHi,clamp(kenar*w*1.3,0.,1.))*v,v*.18);}';
// Yükselen duvar: alev, ışık ya da duman dili
KD_ATB_FS.duvar='varying float vF;uniform float uKoyu;void main(){float y=vUv.y,k=uAge,x=vUv.x*20.,d=fb(vec2(x+uSeed,y*3.2-k*5.5)),dil=pow(n2(vec2(x*.9,uSeed+k*2.4)),1.3),h=.10+.95*dil,a=smoothstep(h,h*.15,y)*(.12+1.7*d*d)*smoothstep(0.,.10,k)*(1.-smoothstep(.40,1.,k))*smoothstep(0.,.16,y)*smoothstep(.10,.75,vF);gl_FragColor=vec4(mix(uHi,uBase,smoothstep(.05,.45,y+.15*d))*a,a*uKoyu);}';
// Hücumun önünde yarılan hava
KD_ATB_FS.burun='varying float vF;void main(){float y=vUv.y,k=uAge,c=n2(vec2(vUv.x*34.+uSeed,y*3.+k*16.)),a=(pow(c,2.4)*1.5+.16)*smoothstep(0.,.10,y)*(1.-smoothstep(.35,1.,y))*smoothstep(0.,.12,k)*(1.-smoothstep(.62,1.,k));float u=exp(-pow((y-.09)/.07,2.))*.5*(1.-smoothstep(.6,1.,k));a=(a*.9+u*.5)*smoothstep(.12,.85,vF);gl_FragColor=vec4(mix(uBase,uHi,clamp(c*a,0.,1.))*a,a*.12);}';
// Rüzgâr: at boyunca akan sarmal
KD_ATB_FS.sarmal='varying float vF;void main(){float y=vUv.y,k=uAge,b=vUv.x*3.+y*1.7-k*3.4,q=abs(fract(b)-.5)*2.,c=exp(-q*q*26.),d=n2(vec2(vUv.x*20.-k*9.,y*7.+uSeed)),a=c*(.35+1.1*d)*smoothstep(.05,.6,vF)*sin(3.1416*y)*smoothstep(0.,.12,k)*(1.-smoothstep(.6,1.,k));gl_FragColor=vec4(mix(uBase,uHi,c*d)*a,a*.10);}';
// Gökten inen yıldırım: kırık bir gövde ve ince kollar
KD_ATB_FS.yildirim='float yol(float y,float s){float i=floor(y*11.),f=fract(y*11.);return (mix(h2(vec2(i,s)),h2(vec2(i+1.,s)),f)-.5)*.62;}void main(){float k=uAge,s=uSeed+floor(k*5.),x=(vUv.x-.5)*2.,y=vUv.y,g=x-yol(y,s)*smoothstep(0.,.12,y),a=exp(-g*g*900.)+exp(-g*g*42.)*.34;float l=x-yol(y,s)-(.6-y)*.9*step(y,.6)*(h2(vec2(s,3.))-.5)*2.;a+=exp(-l*l*1400.)*.55*step(.18,y)*step(y,.6);a*=(1.-smoothstep(.55,1.,k))*(.65+.35*step(.4,h2(vec2(floor(k*24.),s))));gl_FragColor=vec4(mix(uBase,vec3(1.),clamp(exp(-g*g*900.)+.25,0.,1.))*a*1.5,0.);}';
// Dik yüzeyler kenara doğru saydamlaşır: silindir ya da kabuk olduğu belli olmaz.
const KD_ATB_VS='varying vec2 vUv;varying float vF;void main(){vUv=uv;vec4 m=modelViewMatrix*vec4(position,1.);vF=abs(dot(normalize(normalMatrix*normal),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}';
const KD_ATB_BURUN_GEO=new THREE.SphereGeometry(1,30,16,0,Math.PI*2,0,Math.PI*.56).rotateX(Math.PI/2);
const kdAtbKalite=()=>qk==='potato'?0:qk==='low'?.5:1;
function kdAtbCiz(geo,mat,x,y,z,omur,{own=false,sc=[1,1,1],ry=0,gun=null,pr=2,delay=0}={}){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(...sc);m.rotation.y=ry;m.renderOrder=6;m.frustumCulled=false;return kdFxAdd(m,omur,own,gun,{priority:pr,delay})}
const kdAtbYer=(R_,x,z,r,omur,fs=KD_ATB_FS.sok,ek,opt)=>{const [g,y]=kdAtbDisk(x,z,r);return kdAtbCiz(g,kdAtbMalz(R_,fs,ek),x,y,z,omur,{own:true,...opt})};
const kdAtbDuvar=(R_,x,z,r,h,omur,koyu=.25,opt)=>kdAtbCiz(KD_VEIL_GEO,kdAtbMalz(R_,KD_ATB_FS.duvar,{uKoyu:{value:koyu}}),x,gY(x,z)+h*.48,z,omur,{sc:[r*.55,h,r*.55],gun:(q,k)=>{const f=1-Math.pow(1-Math.min(1,(k||0)*1.3),2.4);q.scale.x=q.scale.z=r*(.55+.45*f)},...opt});
// Efektin sahibi atla birlikte gider; at sahneden kalkınca efekt olduğu yerde söner.
const kdAtbIzle=(m,dy)=>q=>{if(!m.kdBitti&&m.obj.parent){q.position.set(m.obj.position.x,m.obj.position.y+dy,m.obj.position.z);q.rotation.y=m.obj.rotation.y}};
function kdAtbYildirim(R_,x,z,delay=0){const y=gY(x,z);kdAtbCiz(KD_MAGIC_ORB_GEO,kdAtbMalz(R_,KD_ATB_FS.yildirim),x,y+4.4,z,.42,{sc:[3.2,8.8,1],delay,gun:q=>{q.rotation.y=Math.atan2(camera.position.x-q.position.x,camera.position.z-q.position.z)}});kdAtbYer(R_,x,z,1.5,.6,KD_ATB_FS.sok,undefined,{delay,pr:1})}
// Binek kostümünün kendi parçacıklarından ani bir patlama (tüy, yaprak, kıvılcım, yıldız)
{const o=kdBkFxTik;kdBkFxTik=function(m,dt){const r=o.apply(this,arguments),F=m?.kdBkD,n=m?.kdPatla|0;if(!n||!F)return r;const d=F.d,f=kdBkFx(m.kdBk.t),V=new THREE.Vector3(),k=Math.min(n,14);m.kdPatla=n-k;
 const T=[[1,f.yildiz],[2,f.kure],[3,f.yaprak],[5,f.kivilcim],[0,6]].filter(q=>q[1]>0),top=T.reduce((a,q)=>a+q[1],0);
 for(let i=0;i<k;i++){let u=Math.random()*top,t=0;for(const q of T){t=q[0];if((u-=q[1])<=0)break}kdKosDog(d,t,f,kdKosNokta(d,V),0);const p=d.P[d.no],a=Math.random()*6.283,h=1.4+Math.random()*2.6;p.vx=Math.sin(a)*h;p.vz=Math.cos(a)*h;p.vy=.9+Math.random()*2.2;p.g=-1.5;p.b*=1.5}return r}}

/* ---- sesler: her bineğin kendi sesi ---- */
const KD_BINEK_SES={kurt:['ay_alfa_vur',.9],seytan:['ay_tazi_vur',.72],sovalye:['ay_kaplan_vur',.95],hilal:['ay_kaplan_vur',1.06],tutulma:['ay_tilki_vur',.80],zincir:['ay_okuz_vur',.92],yarasa:['ay_gergedan_vur',1.02],geyik:['ay_geyik_vur',.94],bronz:['ay_golem_vur',1.05],yilan:['sv_orum',.82],abis:['sv_orum',.70],firtina:['ay_ayi_vur',.88],deniz:['ay_mamut_vur',.92],bosluk:['ay_leopar_vur',.74],kuzgun:['roar',1.32],bicici:['roar',1.12],gok:['roar',.94],anka:['roar',1.22],diken:['roar',.80],goksel:['roar',1.30]};
function kdBinekSesi(m,x,z,v=.5){const s=KD_BINEK_SES[m?.kdBk?.t],k=s&&SND.list[s[0]]?.length?s:['at_kisne',.98];playSnd(k[0],x,z,v,k[1]*R(.97,1.03))}

/* ---- sahneler: hem kendi ekranında hem karşı ekranda aynı işlev çizer ---- */
// Kendi ekranında çizilenler tek tek ağa gitmez; karşıya yalnız becerinin adı gider (kdAtbYay).
function kdAtbGor(tur,a,m,x,z,dir,ben){if(!ben)return kdAtbSahne(tur,a,m,x,z,dir,false);kdDepth++;try{kdAtbSahne(tur,a,m,x,z,dir,true)}finally{kdDepth--}}
function kdAtbSahne(tur,a,m,x,z,dir,ben){
 const R_=kdAtbRenk(m),y=gY(x,z),q=kdAtbKalite(),sn=Math.sin(dir),cs=Math.cos(dir),v=ben?1:.6,toz=(X,Z,n,r,o)=>kdTozFx(X,gY(X,Z)+.06,Z,Math.max(3,Math.round(n*(q||.4))),r,o);
 if(tur==='hucum'){
  kdAtbCiz(KD_ATB_BURUN_GEO,kdAtbMalz(R_,KD_ATB_FS.burun),x,y+1.15,z,.72,{sc:[1.35,1.45,2.5],ry:dir,gun:kdAtbIzle(m,1.15),pr:3});toz(x-sn*.8,z-cs*.8,12,1.3,.7);
  for(let i=1;i<5;i++)later(.11*i,()=>{const o=m.obj?.position;if(!o||m.kdBitti)return;toz(o.x-sn*.9,o.z-cs*.9,8,1.05,.65)});m.kdDort=.62;
  m.kdPatla=(m.kdPatla|0)+16;kdBinekSesi(m,x,z,.42*v);playSnd('sk_yel',x,z,.40*v,1.12)}
 else if(tur==='kasirga'){
  // binici iki kesişi arka arkaya savurur; asa ve yay kullananlarda dönen at yeterlidir
  if(a&&typeof kdBvBasla==='function'&&a.kdMounted&&kdBvTur(a)){const T=KD_ATB_KARE/2;kdBvBasla(a,0,T,T*.42,0,0);later(T*.98,()=>{if(m.kdBitti||mount!==m)return;kdBvBasla(a,1,T,T*.42,0,0)})}
  const r=KD_ATB[1].r;for(const [h,s,p] of [[1.25,1,3],[.62,.84,2]]){const [g]=kdAtbDisk(x,z,r*s);const me_=kdAtbCiz(g,kdAtbMalz(R_,KD_ATB_FS.savur,{uTur:{value:2}}),x,y+h,z,KD_ATB_KARE*1.12,{own:true,ry:dir,pr:p,gun:o=>{if(m.obj.parent&&!m.kdBitti){o.position.x=m.obj.position.x;o.position.z=m.obj.position.z}}});if(me_){me_.material.uniforms.uSeed.value=h<1?.5:0;}if(!q)break}
  kdAtbYer(R_,x,z,r,.9,KD_ATB_FS.sok,undefined,{delay:.22,pr:1});toz(x,z,14,2.1,.8);later(.5,()=>toz(x,z,10,2.4,.7));m.kdPatla=(m.kdPatla|0)+18;playSnd('ce_savur',x,z,.46*v,.90);later(KD_ATB_KARE*.46,()=>playSnd('ce_savur',x,z,.50*v,.82))}
 else if(tur==='saha'){
  m.kdSaha={tur,t:0,a:0};kdBinekSesi(m,x,z,.50*v);
  later(KD_SAHA.vur,()=>{if(m.kdBitti)return;const X=x+sn*1.15,Z=z+cs*1.15,r=KD_ATB[2].r;kdAtbYer(R_,X,Z,r,1.0,KD_ATB_FS.sok,undefined,{pr:3});kdAtbDuvar(R_,X,Z,r*.62,2.3,.75,.22);decal(X,Z,TX.crack,new THREE.Color(R_.f.ton).lerp(new THREE.Color(0xffc080),.4).getHex(),r*1.25,1.7,.72);toz(X,Z,18,2.6,.95);m.kdPatla=(m.kdPatla|0)+24;playSnd('ce_sarsinti',x,z,.60*v,.92);playSnd('hy_yer',x,z,.42*v,.86)})}
 else if(tur==='ruzgar'){
  kdAtbCiz(KD_VEIL_GEO,kdAtbMalz(R_,KD_ATB_FS.sarmal),x,y+1.2,z,1.5,{sc:[1.55,2.6,1.9],ry:dir,gun:kdAtbIzle(m,1.2),pr:3});kdAtbYer(R_,x,z,2.6,.8);toz(x,z,10,1.6,.7);m.kdPatla=(m.kdPatla|0)+20;playSnd('sk_yel',x,z,.55*v,.92);kdBinekSesi(m,x,z,.26*v);if(m.kdTam)kdTamAc(m,KD_ATB[3].dur)}
 else if(tur==='goster'){
  m.kdSaha={tur,t:0,a:0};later(.30,()=>{if(m.kdBitti)return;kdBinekSesi(m,x,z,.66*v);m.kdPatla=(m.kdPatla|0)+44;kdAtbYer(R_,x,z,3.6,1.2,KD_ATB_FS.sok,undefined,{pr:3});kdAtbDuvar(R_,x,z,2.5,2.9,1.2,.25);if(m.kdTam)kdTamAc(m,2.6)});
  later(KD_SAHA.goster,()=>{if(m.kdBitti)return;toz(x+sn,z+cs,12,1.7,.8);kdAtbYer(R_,x+sn,z+cs,2.4,.7);playSnd('hy_yer',x,z,.30*v,1.05);if(ben)kdImpactKick('castHeavy')})}
}

/* ---- tam takım gücü: silah, zırh ve binek kostümü aynı takımdansa. Yalnız görüntüdür, hiçbir değeri değiştirmez. ---- */
const KD_TAM_TUR={kor:'alev',gunes:'alev',bronz:'alev',anka:'alev',seytan:'alev',zincir:'alev',gok:'simsek',kurt:'simsek',firtina:'simsek',saat:'simsek',bosluk:'simsek',abis:'simsek',sovalye:'isik',geyik:'isik',ilahi:'isik',goksel:'isik',hilal:'isik',buz:'isik',melek:'golge',bicici:'golge',kuzgun:'golge',yarasa:'golge',tutulma:'golge',diken:'golge',yilan:'golge',deniz:'golge'};
const KD_TAM_SES={alev:['sk_alev',.62,.86],simsek:['ai_cagir',.60,.96],isik:['sk_ilahi',.56,1.02],golge:['sk_hayalet',.60,.88]};
// Kostümün pasif olduğu durumlarda (gerçek eşya yok, tür tutmuyor) takım tamam sayılmaz. Ağdaki oyuncuda da aynı kural çalışır.
function kdTamTakim(p=P){
 const D=p===P&&!kdCur?kdKosDeneme:null,b=kdBinekKos(p),z=kdKosTanim(D?.zirh||p?.kos?.zirh),s=kdKosTanim(D?.silah||p?.kos?.silah);
 return b&&z&&s&&z.takim===b.takim&&s.takim===b.takim&&!!p.eq?.zirh&&kdKosSinif(z,p.cls)&&s.cls===p.cls&&kdSilahUyar(s,p.eq.silah)?b.takim:''}
// Kanat: 28 tüy, her biri kendi kökünde döner; kapalıyken omza toplanır, açılınca yelpaze olur. Tek çizim.
const KD_KANAT_GEO=(()=>{
 const P_=[],U=[],B=[],A_=[],L=[],I=[],kol=[[0,0],[.42,.50],[.98,.80],[1.50,.84]],K=t=>{const u=Math.min(2.999,t*3),i=Math.floor(u),f=u-i;return [kol[i][0]+(kol[i+1][0]-kol[i][0])*f,kol[i][1]+(kol[i+1][1]-kol[i][1])*f]},T=[];
 for(let i=0;i<10;i++){const u=i/9;T.push([1-.36*u,66-88*u,1.72-.42*u*u,.21,i*.035,0])}// el tüyleri
 for(let i=0;i<9;i++){const u=i/8;T.push([.62-.54*u,-26-50*u,1.20-.50*u,.22,.30+i*.03,.012])}// kol tüyleri
 for(let i=0;i<9;i++){const u=i/8;T.push([.98-.86*u,38-104*u,.74-.24*u,.19,.10+i*.04,-.03])}// örtü tüyleri
 const N=7;T.forEach(([t,a,l,w,g,z],n)=>{const [bx,by]=K(t),v=P_.length/3;for(let j=0;j<=N;j++)for(const y of [0,.5,1]){P_.push(0,0,z);U.push(y,j/N);B.push(bx,by);A_.push(a*Math.PI/180,(-82-n%5*4)*Math.PI/180);L.push(l,w,g,n*1.71)}
  for(let j=0;j<N;j++)for(let q=0;q<2;q++){const k=v+j*3+q;I.push(k,k+3,k+1,k+1,k+3,k+4)}});
 const g=new THREE.BufferGeometry();for(const [ad,a,n] of [['position',P_,3],['uv',U,2],['aB',B,2],['aA',A_,2],['aL',L,4]])g.setAttribute(ad,new THREE.Float32BufferAttribute(a,n));g.setIndex(I);return g})();
KD_ATB_FS.kanatVs='attribute vec2 aB,aA;attribute vec4 aL;varying vec2 vUv;varying float vS;uniform float uT,uAc,uCirp;void main(){vUv=uv;vS=aL.w;float c=smoothstep(aL.z*.6,aL.z*.6+.55,uAc),a=mix(aA.y,aA.x,c),y=uv.y,e=uv.x*2.-1.;a+=.05*sin(uT*2.3+aL.w)*c+.10*uCirp*y;vec2 d=vec2(cos(a),sin(a)),n=vec2(-d.y,d.x),b=mix(aB*vec2(.30,.42),aB,c);float L=aL.x*mix(.62,1.,c);vec2 p=b+d*L*y+n*(e*aL.y*(.55+.65*sin(3.1416*min(1.,y*1.25+.08)))*.62+.05*sin(y*5.-uT*4.6+aL.w)*y);float z=position.z-.30*y*y*L-.16*p.x*p.x*.5,f=uCirp*.42*c;p=mat2(cos(f),sin(f),-sin(f),cos(f))*p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,z,1.);}';
KD_ATB_FS.kanat='varying vec2 vUv;varying float vS;uniform float uT,uAc,uSol,uKoyu;uniform vec3 uBase,uHi,uDip;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}void main(){float e=abs(vUv.x*2.-1.),y=vUv.y,d=n2(vec2(vUv.x*3.+vS,y*4.2-uT*1.9))*.6+n2(vec2(vUv.x*7.-vS,y*9.-uT*3.4))*.4,g=(1.-smoothstep(.45,1.,e+(d-.5)*.7*y))*smoothstep(0.,.05,y),dil=smoothstep(0.,.35,d*.9+(1.-y)*1.25-.30-uSol*2.1),ts=pow(abs(sin((y*11.+e*2.6)*3.1416)),6.)*.16,k=exp(-e*e*70.)*(1.-y*.8),a=g*dil*(.50+.80*d*(1.-y*.35)+k*.9+ts)*smoothstep(0.,.10,uAc);vec3 c=mix(mix(uHi,uBase,smoothstep(.0,.42,y-.12*d)),uDip,smoothstep(.55,1.05,y+(.5-d)*.5));\n#ifdef CEK\nif(a<.40)discard;gl_FragColor=vec4(c*min(1.08,a*.72+.16)*(1.-.50*smoothstep(.30,.95,e)*(1.-.4*y)),1.);\n#else\ngl_FragColor=vec4(c*a*.62,a*uKoyu);\n#endif\n}';
KD_ATB_FS.halka='uniform float uT;void main(){float a=vUv.x*6.28319,r=vUv.y,d=fb(vec2(vUv.x*16.+uT*.22,r*5.-uT*.35)),k1=exp(-pow((r-.90)/.018,2.)),k2=exp(-pow((r-.66)/.013,2.)),i1=step(.42,fract(vUv.x*9.+uT*.030)),i2=step(.30,fract(vUv.x*14.-uT*.045)),dis=pow(max(0.,1.-abs(r-.78)/.11),2.)*step(.5,fract(vUv.x*27.+uT*.030))*.35*step(.35,h2(vec2(floor(vUv.x*27.+uT*.030),3.)));float v=(k1*i1+k2*i2*.75+dis+exp(-pow((r-.80)/.22,2.))*.26*d)*uAge*(.80+.20*sin(uT*1.7));gl_FragColor=vec4(mix(uBase,uHi,(k1+k2)*.55)*v,v*.12);}';
function kdTamKur(m,t){
 kdTamSil(m);const R_=kdAtbRenk(m),tur=KD_TAM_TUR[t]||'alev',grup=new THREE.Group(),mat=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uAc:{value:0},uCirp:{value:0},uSol:{value:0},uKoyu:{value:{alev:.30,simsek:.22,isik:.26,golge:.62}[tur]},uBase:{value:tur==='golge'?R_.base.clone().lerp(new THREE.Color(R_.f.duman[1]),.42):R_.base},uHi:{value:tur==='golge'?R_.hi.clone().lerp(R_.base,.45):R_.hi},uDip:{value:new THREE.Color(R_.f.duman[0]).lerp(R_.base,tur==='golge'?.15:.45)}},vertexShader:KD_ATB_FS.kanatVs,fragmentShader:KD_ATB_FS.kanat,side:THREE.DoubleSide,...kdKosBirim});
 // çekirdek derinliğe yazar: gökyüzü son işlemde çizildiği için yalnız böyle göğün önünde de görünür; üstüne yumuşak ışık katmanı gelir
 const cek=new THREE.ShaderMaterial({uniforms:mat.uniforms,defines:{CEK:1},vertexShader:KD_ATB_FS.kanatVs,fragmentShader:KD_ATB_FS.kanat,side:THREE.DoubleSide,toneMapped:false});
 for(const s of [1,-1])for(const M of [cek,mat]){const w=new THREE.Mesh(KD_KANAT_GEO,M);w.scale.set(s,1,1);w.position.x=s*.16;w.rotation.y=s*.34;w.renderOrder=5;w.frustumCulled=false;grup.add(w)}
 grup.name='kd_tam_kanat';grup.visible=false;m.obj.add(grup);const [g]=kdAtbDisk(m.obj.position.x,m.obj.position.z,1),hm=kdAtbMalz(R_,KD_ATB_FS.halka,{uT:{value:0}}),h=new THREE.Mesh(g,hm);h.frustumCulled=false;h.renderOrder=3;h.name='kd_tam_halka';scene.add(h);
 return m.kdTam={t,tur,grup,mat,cek,h,R_,r:1.75*Math.max(1,(m.kdBk?.d.ara||1)*.9),ac:0,sure:0,yas:0,g:0}}
function kdTamSil(m){const q=m?.kdTam;if(!q)return;m.kdTam=null;q.grup.removeFromParent();q.mat.dispose();q.cek.dispose();q.h.removeFromParent();q.h.geometry.dispose();q.h.material.dispose()}
// Kanatları aç: açılır, birkaç çırpar, süre bitince uçlarından dağılır.
function kdTamAc(m,sure=3){const q=m.kdTam;if(!q)return;if(q.sure<=0){q.yas=0;q.mat.uniforms.uSol.value=0}q.sure=Math.max(q.sure,sure)}
function kdTamGiris(m,ben){
 const q=m.kdTam;if(!q)return;const x=m.obj.position.x,z=m.obj.position.z,R_=q.R_,k=kdAtbKalite();kdTamAc(m,3.4);m.kdPatla=(m.kdPatla|0)+60;
 const [s,v,h]=KD_TAM_SES[q.tur];if(SND.list[s]?.length)playSnd(s,x,z,v*(ben?1:.55),h);later(.16,()=>kdBinekSesi(m,x,z,ben?.42:.26));
 kdAtbYer(R_,x,z,4.4,1.3,KD_ATB_FS.sok,undefined,{pr:3});if(!k)return;
 if(q.tur==='simsek'){const a0=Math.random()*6.283,n=k<1?3:6;for(let i=0;i<n;i++){const a=a0+i/n*6.283,r=2.7+Math.random()*1.0;kdAtbYildirim(R_,x+Math.sin(a)*r,z+Math.cos(a)*r,i*.085)}later(.2,()=>playSnd('ay_aerkon_vur',x,z,(ben?.30:.18),1.25))}
 else kdAtbDuvar(R_,x,z,{alev:3.1,isik:2.8,golge:3.3}[q.tur],{alev:3.3,isik:4.6,golge:2.5}[q.tur],{alev:1.35,isik:1.7,golge:1.6}[q.tur],{alev:.28,isik:.08,golge:.72}[q.tur]);
 if(q.tur==='alev')later(.22,()=>{if(!m.kdBitti)kdAtbDuvar(R_,x,z,1.9,2.4,1.0,.3)});if(ben)kdImpactKick('invoke')}
/* Her kare: takım durumu yarım saniyede bir okunur; binme anı bir kez oynar. */
function kdTamTik(m,p,dt,binili,ben){
 if(!m?.obj)return;const uz=Math.hypot(camera.position.x-m.obj.position.x,camera.position.z-m.obj.position.z),yakin=m.obj.visible&&uz<(ben?70:34)&&kdAtbKalite()>0;m.kdTamT=(m.kdTamT||0)-dt;
 if(m.kdTamT<=0){m.kdTamT=.5;m.kdTamAd=m.kdBk?kdTamTakim(p):''}const t=yakin&&m.kdBk&&m.kdTamAd===m.kdBk.t?m.kdTamAd:'';
 if(!t){if(m.kdTam)kdTamSil(m);m.kdBinili=binili;return}
 const q=m.kdTam?.t===t?m.kdTam:kdTamKur(m,t);if(binili&&m.kdBinili===false&&now-(m.kdTamSon??-99)>6){m.kdTamSon=now;if(ben){kdDepth++;try{kdTamGiris(m,true)}finally{kdDepth--}}else kdTamGiris(m,false)}m.kdBinili=binili;
 const U=q.mat.uniforms;q.yas+=dt;q.sure-=dt;const acik=q.sure>0;q.ac+=((acik?1:0)-q.ac)*(1-Math.exp(-dt*(acik?5.2:1.6)));U.uSol.value=acik?Math.max(0,U.uSol.value-dt*3):Math.min(1,U.uSol.value+dt*.95);const gor=acik||U.uSol.value<.98&&q.ac>.02;q.grup.visible=gor;
 if(gor){U.uT.value=now%600;U.uAc.value=acik||q.ac>.5?Math.min(1.15,q.ac*1.18):q.ac*1.18;U.uCirp.value=Math.sin(q.yas*(m.kdBk.kos?5.4:3.4))*(.35+.65*Math.exp(-q.yas*.55))*q.ac;const s=m.rest?.p||m.seat?.p,k=1.02+.34*(m.kdBk.d.kal-.75);q.grup.position.set(0,(s?.y??1.45)+.30,(s?.z??-.05)-.30);q.grup.scale.setScalar(k*(.55+.45*q.ac))}
 // binili ve yanındayken ayak altında dönen takım halkası
 q.g+=((binili?1:.45)-q.g)*(1-Math.exp(-dt*2.2));const h=q.h,x=m.obj.position.x,z=m.obj.position.z,y=gY(x,z);h.position.set(x,y,z);h.scale.set(q.r,1,q.r);h.material.uniforms.uT.value=now%600;h.material.uniforms.uAge.value=q.g*(ben?1:.7)*(1-.35*Math.min(1,(m.kdBkD?.hiz||0)/9));
 if(uz<30&&(frameN&1)===0){const A=h.geometry.attributes.position;for(let i=0;i<A.count;i++)A.setY(i,Math.max(-1.2,Math.min(1.2,gY(x+A.getX(i)*q.r,z+A.getZ(i)*q.r)-y))+.07);A.needsUpdate=true}}
{const o=kdMountDispose;kdMountDispose=function(m){if(m){kdTamSil(m);m.kdSaha=null}return o.apply(this,arguments)}}
{const o=kdBkSoy;kdBkSoy=function(m){kdTamSil(m);return o.apply(this,arguments)}}

/* ---- yavru binek: sahip olunan binek kostümünün küçüğü. Yalnız yoldaştır; efsun, hasar ve tecrübe vermez, petin yanında ayrıca gezer. ---- */
const KD_YAVRU={boy:.40,bas:1.34};
const kdYavruAd=t=>'Yavru '+(KD_KOSTUM_ID.get(t+'_binek')?.ad||'');
class KdYavru{
 constructor(t,ben){this.t=t;this.ben=ben;this.x=this.z=0;this.yaw=0;this.hiz=0;this.y=0;this.cik=0;this.obj=null;this.zip=0;this.zT=4+Math.random()*6}
 async kur(x,z,yaw){const g=await kdBkYukle(this.t),d=KD_KOSTUM_ID.get(this.t+'_binek');if(this.bitti||!g)return false;const b=this.b=kdBkKur(g,d);this.olcek=KD_YAVRU.boy/Math.pow(Math.max(.75,d.kal),.55);
  b.obj.traverse(o=>{if(!o.isMesh)return;const L=typeof LODG!=='undefined'&&LODG.get(o.geometry);if(L?.[1])o.geometry=L[1];o.castShadow=this.ben&&Q.shadow!=='none'});this.obj=new THREE.Group();this.obj.add(b.obj);this.x=x;this.z=z;this.yaw=yaw;scene.add(this.obj);kdPetPuff(x,gY(x,z),z,KD_KOS_FX[this.t].ton,1,.8);return true}
 birak(fx){if(this.bitti)return;this.bitti=true;this.et?.remove();if(this.b){if(fx)kdPetPuff(this.x,gY(this.x,this.z),this.z,KD_KOS_FX[this.t].ton,-1,.8);kdBkYik(this.b);this.obj.removeFromParent();this.b=null}}
 tik(dt,s){
  const b=this.b;if(!b)return;// at yerdeyse sağ arkayı o tutar: yavru sola geçer, pet de varsa onun önünde yürür
  const yn=s.at?1:-1,g=s.at&&s.pet?2.3:1.35+(s.binili?.8:0),ge=s.at&&s.pet?.5:1.35,tx=s.x-Math.sin(s.face)*ge+Math.cos(s.face)*g*yn,tz=s.z-Math.cos(s.face)*ge-Math.sin(s.face)*g*yn,dx=tx-this.x,dz=tz-this.z,d=Math.hypot(dx,dz);let v=0,don=0;
  if(d>30){this.x=tx;this.z=tz;kdPetPuff(tx,gY(tx,tz),tz,KD_KOS_FX[this.t].ton,1,.8)}
  else if(d>(this.git?.35:1.5)){this.git=true;v=Math.min(d*2.7,d>5?17:Math.max(1.7,(s.hiz||6)*1.1));const w=Math.atan2(dx,dz),f=Math.atan2(Math.sin(w-this.yaw),Math.cos(w-this.yaw));this.yaw+=f*(1-Math.exp(-dt*9))}
  else{this.git=false;const w=Math.atan2(s.x-this.x,s.z-this.z)-this.yaw,f=Math.atan2(Math.sin(w),Math.cos(w));if(Math.abs(f)>.5){don=1;this.yaw+=Math.sign(f)*Math.min(Math.abs(f),2.4*dt)}}
  this.hiz+=(v-this.hiz)*(1-Math.exp(-dt*(v>this.hiz?7:11)));if(this.hiz>.05&&d>.01){const k=Math.min(d,this.hiz*dt);this.x+=dx/d*k;this.z+=dz/d*k}
  // durunca arada bir sevinçle zıplar
  if(!this.git&&this.hiz<.2){this.zT-=dt;if(this.zT<0){this.zT=7+Math.random()*9;this.zip=.62}}else this.zT=Math.max(this.zT,2.5);this.zip=Math.max(0,this.zip-dt);const zp=this.zip>0?Math.abs(Math.sin(Math.PI*2*(1-this.zip/.62)))*.17:0;
  this.cik=Math.min(1,this.cik+dt/.5);const c=this.cik,ol=this.olcek*(c*c*(3-2*c))*(1+.16*Math.sin(c*Math.PI)),uz=Math.hypot(camera.position.x-this.x,camera.position.z-this.z);this.obj.visible=uz<(this.ben?90:45);if(!this.obj.visible){if(this.et)this.et.style.display='none';return}
  const D=b.d,ad=this.hiz>2.3?'run':this.hiz>.16?'walk':don?'turn':'idle',hz=ad==='run'?Math.max(.8,Math.min(2.1,this.hiz/(D.hiz[1]*this.olcek))):ad==='walk'?Math.max(.8,Math.min(2.4,this.hiz/(D.hiz[0]*this.olcek))):ad==='turn'?1.4:1.15;b.an.loop(ad,hz);this.bir=(this.bir||0)+dt;if(uz<30||frameN%3===0){b.an.update(this.bir);this.bir=0}
  b.B.head?.scale.setScalar(KD_YAVRU.bas);for(const n of ['hd1','hd2'])b.B[n]?.scale.setScalar(KD_YAVRU.bas);const n=b.isi*(1.05+.25*Math.sin(now*2.7+this.obj.id));for(const q of b.mats)q.emissiveIntensity=n;
  this.obj.position.set(this.x,gY(this.x,this.z)+zp,this.z);this.obj.rotation.set(-zp*1.1,this.yaw,0);this.obj.scale.setScalar(Math.max(.01,ol));this.etiket(uz)}
 etiket(uz){
  const l=this.et??=(()=>{const e=document.createElement('div');e.className='kd-pet-tag';e.textContent=kdYavruAd(this.t);e.style.color='#'+new THREE.Color(KD_KOS_FX[this.t].ton2).getHexString();$('#hud').appendChild(e);return e})(),v=kdPetV.set(this.x,this.obj.position.y+2.15*this.olcek+.12,this.z).project(camera),on=!dead&&uz<26&&this.cik>.8&&v.z<1&&v.z>-1;
  l.style.display=on?'':'none';if(on)l.style.transform='translate(-50%,-100%) translate('+((v.x*.5+.5)*innerWidth).toFixed(1)+'px,'+((-v.y*.5+.5)*innerHeight).toFixed(1)+'px)'}}
let YAVRU=null,kdYavruT=0,kdYavruHata=0;
const kdYavruSahip=()=>Object.keys(KD_KOS_TAKIM).filter(t=>kdKosSahip(t+'_binek'));
function kdYavruKaldir(fx){const y=YAVRU;YAVRU=null;y?.birak(fx)}
function kdYavruSec(t){if(!started||dead)return false;if(!t||P.yavru===t){if(P.yavru)log(kdYavruAd(P.yavru)+' yuvasına döndü.','#c9b48a');P.yavru=''}else{if(!kdKosSahip(t+'_binek'))return false;P.yavru=t;log(kdYavruAd(t)+' peşine takıldı.','#ffd27a');if(typeof kdIslemSes==='function')kdIslemSes('chest',.24,1.3)}kdYavruKaldir(true);kdYavruHata=0;save();kdPetRender();return true}
function kdYavruYer(p,f){const x=p.x-Math.sin(f)*1.4-Math.cos(f)*1.3,z=p.z-Math.cos(f)*1.4+Math.sin(f)*1.3;return walkable(x,z)?[x,z]:[p.x,p.z]}
function kdYavruTik(dt){
 kdYavruT-=dt;if(kdYavruT<=0){kdYavruT=1.5;if(P.yavru&&!kdKosSahip(P.yavru+'_binek')){P.yavru='';kdYavruKaldir(true);save();kdPetRender()}}
 const t=P.yavru||'';if(YAVRU&&YAVRU.t!==t)kdYavruKaldir(true);if(!t)return;
 if(!YAVRU){if(now<kdYavruHata)return;const y=YAVRU=new KdYavru(t,true),[x,z]=kdYavruYer(P,face);y.kur(x,z,face).catch(e=>{console.warn('Yavru',e);if(YAVRU===y)YAVRU=null;kdYavruHata=now+20});return}
 YAVRU.tik(dt,{x:P.x,z:P.z,face,binili:!!mount,at:!mount&&!!AT?.m,pet:!!pet,hiz:CFG.player.walk*(1+(S?.mspd||0)/100)})}
function kdYavruPeer(a,dt){
 const p=a.p,t=p?.yavru||'',y=a.yv;if(y&&(y.t!==t||kdAtbKalite()<1&&qk==='potato')){y.birak(true);a.yv=null}if(!t||qk==='potato'||!a.ctx)return;const f=a.ctx[20]||0;
 if(!a.yv){if(now<(a.yvT||0)||Math.hypot(p.x-P.x,p.z-P.z)>40)return;const n=a.yv=new KdYavru(t,false),[x,z]=kdYavruYer(p,f);n.kur(x,z,f).catch(()=>{if(a.yv===n)a.yv=null;a.yvT=now+30});return}
 a.yv.tik(dt,{x:p.x,z:p.z,face:f,binili:!!a.ctx[7],at:!a.ctx[7]&&!!a.atY?.m,pet:!!a.ctx[23],hiz:7})}
{const o=kdLook;kdLook=function(){const r=o.apply(this,arguments);if(P.yavru)r.yv=P.yavru;return r}}
{const o=kdSetLook;kdSetLook=function(p,l){const r=o.apply(this,arguments);p.yavru=typeof l.yv==='string'&&Object.hasOwn(KD_KOS_TAKIM,l.yv)?l.yv:'';return r}}
{const o=migrateP;migrateP=function(){const r=o.apply(this,arguments);P.yavru=typeof P.yavru==='string'&&Object.hasOwn(KD_KOS_TAKIM,P.yavru)?P.yavru:'';return r}}
{const o=kdRemovePeer;kdRemovePeer=function(id){const a=kdPeers.get(id);if(a?.yv){a.yv.birak();a.yv=null}return o.apply(this,arguments)}}
{const o=backToSelect;backToSelect=function(){kdYavruKaldir(false);if(dash?.at)dash=null;kdAtbRuzgar=0;kdAtbCd.fill(0);kdAtbBar=null;return o.apply(this,arguments)}}
// Pet penceresi: sahip olunan yavrular
{const o=kdPetRender;kdPetRender=function(){const r=o.apply(this,arguments),w=$('#wPet');if(!w||w.hidden||!started||document.activeElement?.id==='petAd')return r;const L=kdYavruSahip();
 $('#petBd').insertAdjacentHTML('beforeend','<section class="kd-yavru-b"><h4 class="kd-pet-h">Yavru binekler</h4>'+(L.length?'<div class="kd-yavru">'+L.map(t=>'<button type="button" data-yavru="'+t+'" class="'+(P.yavru===t?'on':'')+'" aria-pressed="'+(P.yavru===t)+'" title="'+esc(kdYavruAd(t))+'"><img src="assets/ui/kos_'+t+'_binek.webp" alt="" draggable="false"></button>').join('')+'</div><p class="kd-pet-not">'+(P.yavru?'<b>'+esc(kdYavruAd(P.yavru))+'</b> yanında. Yeniden tıklarsan yuvasına döner.':'Bir yavruya tıkla, peşine takılsın.')+' Yavrular yalnız yoldaştır, efsun vermez.</p>':'<p class="kd-pet-not">Kostüm Ustası Lale’den bir binek kostümü al; yavrusu da senin olur.</p>')+'</section>');return r}}
$('#wPet').addEventListener('click',e=>{const b=e.target.closest('[data-yavru]');if(b)kdYavruSec(b.dataset.yavru)});

/* ---- Atım penceresi: beceriler ---- */
{const o=kdAtOzet;kdAtOzet=function(){const lv=kdAtbLv();return o.apply(this,arguments)+'<h4 class="kd-atb-h">At becerileri</h4><div class="kd-atb-liste">'+KD_ATB.map((b,i)=>'<div class="'+(lv<b.at?'kapali':'')+'">'+kdAtbIkon(i,46,lv)+'<span><b>'+b.n+'</b><small>'+(lv<b.at?'At seviyesi '+b.at+' olunca açılır':'Tuş '+(i+1)+' · '+kdAtbSayi(b,lv))+'</small><p>'+b.d+'</p></span></div>').join('')+'</div><p class="note">Ata bindiğinde 1, 2, 3 ve 4 tuşları at becerilerine geçer; inince kendi dizilimin geri gelir. At seviyesi arttıkça hasar artar. X: binek gösterisi.</p>'}}

/* ---- her kare ---- */
{const o=update;update=function(dt){
 if(dash?.at&&!kdAtbAcik())dash=null;const r=o.apply(this,arguments);if(!started||!me)return r;
 try{for(let i=0;i<4;i++)if(kdAtbCd[i]>0)kdAtbCd[i]=Math.max(0,kdAtbCd[i]-dt);if(kdAtbGosterCd>0)kdAtbGosterCd-=dt;if(kdAtbRuzgar>0){kdAtbRuzgar-=dt;if(kdAtbRuzgar<=0||!kdAtbAcik()){kdAtbRuzgar=0;calc()}}
  const bar=kdAtbAcik()?'at'+kdAtbLv():'';if(bar!==kdAtbBar){kdAtbBar=bar;renderHot()}
  // gösteri sürerken yürümek isteyen oyuncu beklemez: at ayaklarını hemen indirir
  const s=AT?.m?.kdSaha;if(s?.tur==='goster'&&mount===AT.m&&(moving||kdGirdiYon!=null)&&s.t<KD_SAHA.goster-.42)s.t=Math.max(s.t,KD_SAHA.goster-.42);
  if(AT?.m)kdTamTik(AT.m,P,dt,mount===AT.m,true);kdYavruTik(dt);for(const a of kdPeers.values())if(a.p){const m=a.ctx?.[7]?.id==='at'?a.ctx[7]:a.atY?.m;if(m)kdTamTik(m,a.p,dt,m===a.ctx?.[7],false);kdYavruPeer(a,dt)}}
 catch(e){if(throttle('atb',20))console.warn('At becerisi',e)}return r}}
window.__atb={FS:KD_ATB_FS,kullan:kdAtbKullan,cd:()=>kdAtbCd.slice(),sifir:()=>{kdAtbCd.fill(0);kdAtbGosterCd=0},goster:kdBinekGoster,dash:()=>dash&&{tip:dash.tip,t:dash.t,sol:dash.left},saha:()=>AT?.m?.kdSaha&&{...AT.m.kdSaha},tam:()=>kdTamTakim(),tamDur:()=>{const q=AT?.m?.kdTam;return q&&{t:q.t,ac:+q.ac.toFixed(2),sure:+q.sure.toFixed(2)}},giris:()=>kdTamGiris(AT.m,true),ac:s=>kdTamAc(AT.m,s),yavru:kdYavruSec,yv:()=>YAVRU,bar:()=>kdQuickSlots().map(a=>a&&a.kind+':'+a.id).join(' '),ruzgar:()=>kdAtbRuzgar,hiz:()=>S.mspd,anim:()=>AT?.m?.kdBk?.an.cur?.getClip().name||AT?.m?.an.cur?.getClip().name};
