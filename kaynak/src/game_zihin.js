/* =================== ZİHİNSEL SAVAŞÇI (229): Savaşçının ikinci yolu ===================
   Çift el silahla çalışan altı beceri. Yol Doruk'ta seçilir; iki yolun kademeleri ve kısayolları ayrı saklanır,
   geçişte hiçbir puan, kitap ya da taş harcanmaz ve geri verilmez. Renkler ortak beceri kademesinden (kdSkillRank) gelir. */
SPECS.war_zihin={cls:'war',n:'Zihinsel Savaşçı',silah:'çift el silah',d:'Ağır çift el silahıyla savaşır. Bedenini sertleştirir, yeri yarar, enerjisini tek darbede toplar.',col:'#e8a860',act:[
 {id:'irade',n:'Demir İrade',t:'zihin',zh:'irade',buff:1,v:15,dur:60,mp:46,cd:66,ic:'zirade',d:'İç enerjini zırhına yayar. Savunman artar, biraz yavaşlarsın. Grand Master kademesinde yere düşmeye direnç kazanırsın.'},
 {id:'yersarsinti',n:'Yer Sarsıntısı',t:'zihin',zh:'sarsinti',mult:3.0,radius:4.8,sans:42,sersem:1.2,mp:34,cd:25,menzil:3.4,alan:1,ic:'zsarsinti',d:'Ayağını yere vurur, çevrendeki düşmanları savurursun. Hedefler sersemleyebilir.'},
 {id:'gokdarbesi',n:'Gök Darbesi',t:'zihin',zh:'gok',mult:3.6,sans:34,sersem:1.1,mp:30,cd:20,menzil:12.5,ic:'zgok',d:'Silahından kopan enerji ağzı uzaktaki hedefi vurur, yanındakilere de değer. Hedefler sersemleyebilir.'},
 {id:'dagyaran',n:'Dağ Yaran',t:'zihin',zh:'yaran',mult:3.3,len:11,w:2.7,en:7,mp:32,cd:15,menzil:9,ic:'zyaran',d:'Silahını yere gömer. Önünde ilerleyen yarık en çok yedi düşmana hasar verir.'},
 {id:'ruhparca',n:'Ruh Parçalayan',t:'zihin',zh:'ruh',mult:5.4,len:7.5,w:3.3,en:4,mp:42,cd:13,menzil:5.6,ic:'zruh',d:'Bütün gücünü tek savuruşta toplar. Önündeki en çok dört düşmana ağır hasar verir.'},
 {id:'kiyametmuhru',n:'Kıyamet Mührü',t:'zihin',zh:'muhur',mult:7.4,radius:6.4,mp:64,cd:60,menzil:4.4,alan:1,ic:'zmuhur',d:'Silahını yere gömerek geniş bir mühür kırar. Çevredeki sıradan düşmanlar yere düşer.'}]};
const KD_WAR_DAL=['war_yikim','war_zihin'];
FXN.irade='Demir İrade';refreshBooks();
const kdZihinMi=(p=P)=>p?.cls==='war'&&p.spec==='war_zihin';
/* ---- kademeli sayılar ---- */
function kdIradeStats(lv){const u=Math.min(1,Math.max(0,((lv||1)-1)/33)),dur=Math.round(60+60*u);return {v:Math.round(14+20*u),yavas:Math.round(9-4*u),direnc:lv>=34?70:lv>=25?35+Math.round(2.5*(lv-25)):0,dur,cd:dur+6,mp:Math.round(46+74*u)}}
{const o=skStat;skStat=function(i){const s=o(i),b=SKILLS()[i];if(b?.t!=='zihin')return s;const l=Math.max(1,skLv(i));if(b.zh==='irade')Object.assign(s,kdIradeStats(l),{mult:0});if(b.sans)s.sans=Math.round(Math.min(88,b.sans+1.35*(l-1)));return s}}
{const o=kdCastReach;kdCastReach=function(s,t){return s?.t==='zihin'?(s.menzil||2)+(t&&!s.alan?Math.min(1.2,kdBodyRadius(t)*.6):0):o(s,t)}}
{const o=calc;calc=function(){o();const f=P.fx?.irade;if(!S||P.cls!=='war'||!(f?.t>0))return;const k=kdIradeStats(f.lv||1);S.def=Math.round((S.def||0)*(1+k.v/100));S.mspd=(100+(S.mspd||0))*(1-k.yavas/100)-100}}
// Düşme direnci yalnız oyuncunun yere serilmesini etkiler; itilme, tutulma ve hasar aynen sürer.
{const o=kdMeDown;kdMeDown=function(dur){const f=P.fx?.irade;if(f?.t>0&&P.cls==='war'&&Math.random()*100<kdIradeStats(f.lv).direnc){pop(P.x,P.y+2.7,P.z,'Sarsılmadı','hl');return false}return o(dur)}}

/* ---- yol seçimi ve kayıt ---- */
const kdSavasta=()=>now-lastHurt<5||now-(kdZihinSonVurus||-99)<4;let kdZihinSonVurus=-99;
{const o=landImpact;landImpact=function(t){kdZihinSonVurus=now;return o.apply(this,arguments)}}
function kdWarDalNeden(){
 if(dead)return 'Ölüyken yol değiştiremezsin.';if(kdDuel.on||kdDuel.wait>=0)return 'Düello bitmeden yol değiştiremezsin.';
 if(ATK.on||me?.an.lock>.05||kdWarSequence||castT>0)return 'Önce hareketini tamamla.';if(kdSavasta())return 'Savaş sürerken yol değiştiremezsin.';return ''}
function kdWarDalSec(k,sessiz=false){
 if(P.cls!=='war'||!KD_WAR_DAL.includes(k)||P.lvl<SPEC_LV)return false;const eski=P.spec&&KD_WAR_DAL.includes(P.spec)?P.spec:null;if(eski===k)return false;
 if(!sessiz){const n=kdWarDalNeden();if(n){log(n,'#ff8a70');return false}}
 kdEnsureSpec(P,true);const Y=P.warQuick=P.warQuick&&typeof P.warQuick==='object'?P.warQuick:{},su=eski||kdDalOf(P);if(Array.isArray(P.quickSlots))Y[su]=P.quickSlots.map(a=>a?{...a}:null);
 P.warDal=k;P.specInit=1;P.spec=null;if(P.fx){delete P.fx.irade;delete P.fx.fury;if(P.fx.weaponAura)delete P.fx.weaponAura}
 kdEnsureSpec(P,true);P.quickSlots=Array.isArray(Y[k])?Y[k].map(a=>a?{...a}:null):null;kdPendingSkill=null;cds.fill(0);
 // Bekleme süreleri yolla birlikte saklanır: gidip gelmek beceriyi hazırlamaz.
 const B=P.warCd&&typeof P.warCd==='object'?P.warCd:(P.warCd={});if(eski)B[eski]={t:Date.now(),c:kdWarCdSon};const z=B[k];if(z&&Array.isArray(z.c))z.c.forEach((c,i)=>{if(i<cds.length)cds[i]=Math.max(0,(+c||0)-(Date.now()-z.t)/1000)});
 if(typeof auraWeapon!=='undefined'&&auraWeapon)kdClearWeaponAura();refreshBooks();calc();renderHot();qEvent('spec','*');refreshWins();save();banner(SPECS[k].n);
 log(SPECS[k].n+' · '+SPECS[k].act.map(a=>a.n).join(' · '),'#ffd78a');if(k==='war_zihin'&&!kdCiftEl())log('Bu yol çift el silah ister. Silahçı Kerem’de bulabilirsin.','#ffbd84');return true;
}
let kdWarCdSon=[];
{const o=update;update=function(dt){o(dt);if(P.cls!=='war')return;kdWarCdSon=Array.from(cds);if(dead&&P.fx?.irade){delete P.fx.irade;calc()}}}
// Kısayollar: Zihinsel Savaşçı'nın ilk açılışında altı beceri sırayla dizilir.
{const o=kdQuickSlots;kdQuickSlots=function(){if(kdZihinMi()&&!Array.isArray(P.quickSlots)){P.quickSlots=KD_KEYS.map((_,i)=>i<6?{kind:'skill',id:i}:i===8?{kind:'pot',id:'hp'}:null);P.kdAuraQuick=1}return o()}}
function kdWarDalHtml(){
 if(P.lvl<SPEC_LV&&!spec())return '<p>Henüz hazır değilsin. 5. seviyeye ulaştığında yanıma dön.</p>';const sec=spec()?P.spec:null;
 return '<p class="k-note">'+(sec?'Yolun: <b>'+esc(SPECS[sec].n)+'</b>. İki yolun kademeleri ayrı saklanır; geçiş ücretsizdir, hiçbir şey kaybetmezsin.':'Eğitime hazırsın, '+esc(P.name)+'. İki yoldan birini seç.')+'</p><div class="kd-nin-dal">'+KD_WAR_DAL.map(k=>{const s=SPECS[k],a=P.ss?.[k]?.a;
  return '<section class="'+(sec===k?'on':'')+'"><h4>'+esc(s.n)+'</h4><p>'+esc(k==='war_yikim'?'Tek el kılıçla hızlı ve sert savaşır. Rakibine atılır, dönerek keser, öfkesiyle hızlanır.':s.d)+'</p><ul>'+kdActSira(s).map(i=>{const b=s.act[i];return '<li>'+'<i style="'+icoPos(b.ic,38,a?.[i]||0)+'"></i>'+'<span><b>'+esc(b.n)+(a?.[i]?' · '+kdRankLabel(a[i]):'')+'</b><small>'+(b.d?esc(b.d)+' · ':'')+b.cd+' sn</small></span></li>'}).join('')+'</ul>'+(sec===k?'<button class="mb" data-kd-open-skills>Yeteneklerim</button>':'<button class="mb" data-war-dal="'+k+'">'+(sec?'Bu yola geç':'Bu yolu seç')+'</button>')+'</section>'}).join('')+'</div>';
}
{const o=renderSysBody;renderSysBody=function(){if(sysKind!=='master'||P.cls!=='war')return o();if($('#wSys').hidden)return;$('#sysT').textContent='Yetenek Ustası Doruk';$('#sysBd').innerHTML=kdWarDalHtml()}}
document.addEventListener('click',e=>{const k=e.target.closest('[data-war-dal]')?.dataset.warDal;if(k&&!dead&&sysKind==='master'&&nearNpc('ustasi')&&kdWarDalSec(k))openSys('master')});

/* ---- görünüş: ortak parçalar ---- */
// Rank envelopes are shared with the other warrior skills. Palettes stay local.
const KD_ZH_TINT={
 irade:[0xbdfaff,0xf055d9,0x68fa39,0xff7338],
 sarsinti:[0x94f7e3,0x405aff,0xff7923,0x25f4e7],
 gok:[0xb7eaff,0xffbc44,0x58dcff,0xb080ff],
 yaran:[0xffda57,0x498aff,0xd44bff,0x408cff],
 ruh:[0xb1eaff,0xffad22,0x48deff,0x922df4],
 muhur:[0xf8b975,0xff9b30,0xd76336,0xf54925]
};
function kdZhPalette(lv,ad){
 const r=kdSkillRank(lv||1),i=r.index,k=KD_SAVAS_KADEME[i];
 const base=KD_ZH_TINT[ad]?.[i]??r.base;
 const hi=({irade:[0xffffff,0xffad44,0xeaffab,0xffed65],sarsinti:[0xe5ffff,0x9cbfff,0x4bbfff,0xffe575],ruh:[0xffffff,0xffed72,0xffd561,0xff65ef],yaran:[0xe6ffff,0xffdc4c,0x64ddff,0xff5129]})[ad]?.[i]??r.hi;
 return {i,k,b:new THREE.Color(base),h:new THREE.Color(hi),c:new THREE.Color(r.core),r2:[base,hi]};
}
const kdCeMalz=(R_,fs,u={},vs=KD_FX_VS)=>{const m=kdDevMalz({base:R_.b.clone(),hi:R_.h.clone()},vs,fs,{uCore:{value:R_.c.clone()},...u});m.polygonOffset=true;m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-12;return m};
const KD_CE_GLSL=`${KD_DEV_GURULTU}
 float kir(float x,float s){float i=floor(x);return mix(h2(vec2(i,s)),h2(vec2(i+1.,s)),fract(x));}
 vec2 vor(vec2 p){vec2 n=floor(p),f=fract(p);float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),o=vec2(h2(n+g),h2(n+g+17.3));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b);}`;
/* Çatlak: gerçek kırık hatları. Önce kor gibi yanar, soğurken koyu yarık kalır. uTur 0 çember, 1 ileri giden hat. */
const KD_CE_CATLAK_FS=`varying vec2 vUv;uniform float uAge,uGuc,uTur,uSeed,uBoy;uniform vec3 uBase,uHi,uCore;${KD_CE_GLSL}
 void main(){float k=uAge,on,yer,kal;vec2 q;
  if(uTur<.5){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x);on=1.-pow(1.-min(1.,k*4.2),3.);yer=r;q=p*2.5+uSeed;
   // kollar düz parçalardan kırılarak gider; her kolun yarı yolda ayrılan bir dalı vardır
   float s=(a/6.28318+.5)*9.,id=floor(s),f=fract(s)-.5,o=(kir(r*8.5,id+uSeed)-.5)*.62,g=r*.698,w=.030*(1.-r)*(1.-r)+.006,boy=.52+.46*h2(vec2(id,uSeed)),r0=.22+.30*h2(vec2(id+5.,uSeed)),yan=h2(vec2(id+9.,uSeed))<.5?-1.:1.;
   float d1=abs(f-o)*g,o2=(kir(r0*8.5,id+uSeed)-.5)*.62+yan*(r-r0)*(.75/max(.25,r))+(kir(r*11.,id+uSeed+40.)-.5)*.22,d2=abs(f-o2)*g+step(r,r0);
   kal=max((1.-smoothstep(w*.45,w,d1))*(1.-smoothstep(boy-.06,boy,r)),(1.-smoothstep(w*.30,w*.72,d2))*(1.-smoothstep(boy*.80,boy*.88,r)))*step(.03,r);}
  else{float u=vUv.x,v=(vUv.y-.5)*2.;on=min(1.,k*3.0);yer=u;q=vec2(u*uBoy*.62,v*1.35)+uSeed;float c=(kir(u*uBoy*1.05,uSeed)-.5)*.66+(kir(u*uBoy*3.1,uSeed+4.)-.5)*.26,d=abs(v-c),g=.17*smoothstep(0.,.05,u)*(1.-smoothstep(.62,1.,u))+.02;
   kal=1.-smoothstep(g*.45,g,d);float e=smoothstep(1.,.25,abs(v))*(1.-smoothstep(.75,1.,u));vec2 w=vor(q*1.7);kal=max(kal,(1.-smoothstep(.02,.075,w.y-w.x))*e*step(d,.75)*.8);}
  vec2 w=vor(q+.35*vec2(n2(q*2.),n2(q*2.+9.)));float ince=(1.-smoothstep(.015,.07,w.y-w.x))*(uTur<.5?1.-smoothstep(.35,.85,yer):0.);
  float y=max(kal,ince*.72)*step(yer,on),cephe=exp(-pow((yer-on)/.07,2.))*(1.-smoothstep(.25,.4,k));
  float isi=exp(-max(0.,k-yer*.22)*4.4),son=1.-smoothstep(.62,1.,k);
  vec3 c=mix(uBase,uHi,smoothstep(.25,.8,isi*y));c=mix(c,uCore,smoothstep(.72,1.,isi*y));
  float g=(y*isi*1.35+cephe*.34*(.5+.5*n2(q*5.)))*uGuc*son;gl_FragColor=vec4(c*min(1.5,g),clamp(y*.66*son+g*.25,0.,.88));}`;
// Geniş yüzeylerde ızgara sıklaşır, yamaçta toprağa girmez.
function kdCeSerili(x,z,r){const n=Math.max(12,Math.min(VQ()<.6?26:40,Math.ceil(r*2/.42))),A=new Float32Array((n+1)*(n+1)*3),U=new Float32Array((n+1)*(n+1)*2),I=new Uint16Array(n*n*6);let k=0,q=0;for(let a=0;a<=n;a++)for(let b=0;b<=n;b++){const u=b/n,v=a/n,X=(u-.5)*2*r,Z=(v-.5)*2*r;A[k*3]=X;A[k*3+1]=gY(x+X,z+Z);A[k*3+2]=Z;U[k*2]=u;U[k*2+1]=1-v;if(a<n&&b<n){I[q++]=k;I[q++]=k+n+1;I[q++]=k+1;I[q++]=k+1;I[q++]=k+n+1;I[q++]=k+n+2}k++}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(A,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(I,1));return g}
function kdCeSerit(x,z,dir,L,w,yuk=.07){
 const n=VQ()<.6?18:30,m=5,P3=[],U=[],I=[],sx=Math.sin(dir),sz=Math.cos(dir);for(let a=0;a<=n;a++)for(let b=0;b<=m;b++){const u=a/n,v=b/m,o=(v-.5)*w,X=sx*u*L+sz*o,Z=sz*u*L-sx*o;P3.push(X,gY(x+X,z+Z)+yuk,Z);U.push(u,v);if(a<n&&b<m){const k=a*(m+1)+b;I.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P3,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g}
function kdCeCatlak(R_,x,z,r,om,gec=0,guc=1){const m=new THREE.Mesh(kdCeSerili(x,z,r),kdCeMalz(R_,KD_CE_CATLAK_FS,{uTur:{value:0},uSeed:{value:Math.random()*30},uGuc:{value:guc*R_.k.guc*1.15},uBoy:{value:1}}));m.position.set(x,.075,z);m.renderOrder=3;kdFxAdd(m,om,true,null,{priority:3,delay:gec})}
function kdCeYarik(R_,x,z,dir,L,w,om,gec=0){const m=new THREE.Mesh(kdCeSerit(x,z,dir,L,w),kdCeMalz(R_,KD_CE_CATLAK_FS,{uTur:{value:1},uSeed:{value:Math.random()*30},uGuc:{value:R_.k.guc*1.2},uBoy:{value:L}}));m.position.set(x,0,z);m.renderOrder=3;kdFxAdd(m,om,true,null,{priority:3,delay:gec})}
/* Yerden kopan taş: tek çizimde bütün parçalar; yolu ve yere düşüşü köşe gölgelendiricisi hesaplar. */
const KD_CE_TAS_GEO=(()=>{const g=new THREE.IcosahedronGeometry(1,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.78+.42*Math.abs(Math.sin(x*7.1+y*13.7+z*5.3));p.setXYZ(i,x*k,y*k*.8,z*k)}g.computeVertexNormals();return g})();
const KD_CE_TAS_VS='attribute vec4 aB,aV,aE;varying vec3 vN;varying float vI,vA;uniform float uAge,uOm;void main(){float t=max(0.,uAge*uOm-aE.w),y=aB.y+aV.y*t-5.6*t*t,tt=t;float dus=(aV.y+sqrt(max(0.,aV.y*aV.y+22.4*max(0.,aB.y-aE.z))))/11.2;if(t>dus){tt=dus;y=aE.z;}float a=aV.w*tt,c=cos(a),s=sin(a);vec3 q=position*aB.w;q=vec3(q.x*c-q.y*s,q.x*s+q.y*c,q.z);float d=a*.7;q=vec3(q.x*cos(d)-q.z*sin(d),q.y,q.x*sin(d)+q.z*cos(d));vec3 n=normal;n=vec3(n.x*c-n.y*s,n.x*s+n.y*c,n.z);n=vec3(n.x*cos(d)-n.z*sin(d),n.y,n.x*sin(d)+n.z*cos(d));vN=n;float son=1.-smoothstep(.78,1.,uAge);q*=step(.0001,t)*son;vI=exp(-t*3.2);vA=step(.0001,t);vec4 w=modelMatrix*vec4(aB.x+aV.x*tt+q.x,y+q.y,aB.z+aV.z*tt+q.z,1.);gl_Position=projectionMatrix*viewMatrix*w;}';
const KD_CE_TAS_FS='varying vec3 vN;varying float vI,vA;uniform vec3 uBase,uHi,uTas;uniform float uIsik;void main(){if(vA<.5)discard;vec3 n=normalize(vN);float d=max(0.,dot(n,normalize(vec3(.4,.8,.35))))*.75+.30;vec3 c=uTas*d*uIsik;c+=mix(uBase,uHi,vI)*pow(max(0.,-n.y*.5+.5),2.)*vI*.9;gl_FragColor=vec4(pow(c,vec3(.62)),1.);}';
function kdCeTas(R_,x,z,n,r,guc=1,gec=0,dir=null,L=0){
 n=Math.max(4,Math.round(n*(VQ()<.6?.55:1)));const g=new THREE.InstancedBufferGeometry(),s=KD_CE_TAS_GEO,B=[],V_=[],E_=[],y0=gY(x,z);g.setAttribute('position',s.attributes.position);g.setAttribute('normal',s.attributes.normal);
 for(let i=0;i<n;i++){let X,Z,ax,az,t0=0;if(dir===null){const a=i/n*6.283+Math.random()*.7,d=r*(.15+.65*Math.random());X=Math.sin(a)*d;Z=Math.cos(a)*d;ax=Math.sin(a);az=Math.cos(a)}else{const u=Math.random(),o=(Math.random()-.5)*r,q=o>=0?1:-1;X=Math.sin(dir)*u*L+Math.cos(dir)*o;Z=Math.cos(dir)*u*L-Math.sin(dir)*o;ax=Math.cos(dir)*q;az=-Math.sin(dir)*q;t0=u*L/26}
  const h=gY(x+X,z+Z)-y0,b=(.030+.085*Math.random()**2.4)*guc**.5,v=(.5+1.1*Math.random())*guc;B.push(X,h,Z,b);V_.push(ax*v,(2.3+2.4*Math.random())*guc**.6,az*v,(Math.random()-.5)*16);E_.push(0,0,h+b*.3,t0+Math.random()*.05)}
 g.setAttribute('aB',new THREE.InstancedBufferAttribute(new Float32Array(B),4));g.setAttribute('aV',new THREE.InstancedBufferAttribute(new Float32Array(V_),4));g.setAttribute('aE',new THREE.InstancedBufferAttribute(new Float32Array(E_),4));g.instanceCount=n;
 const om=1.5,ton=/ayaz/i.test(typeof kdMapOf==='function'?String(kdMapOf(x,z)):'')?0x8a97a2:0x7a6a56,m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uAge:{value:0},uOm:{value:om},uBase:{value:R_.b.clone()},uHi:{value:R_.h.clone()},uTas:{value:new THREE.Color(ton)},uIsik:{value:.35+.65*Math.max(0,Math.min(1,(typeof sun!=='undefined'&&sun?.intensity||2)/2.5))}},vertexShader:KD_CE_TAS_VS,fragmentShader:KD_CE_TAS_FS}));
 m.position.set(x,y0,z);m.frustumCulled=false;kdFxAdd(m,om,true,null,{priority:1,delay:gec})}
/* Basınç dalgası: yere serilen, düzensiz kenarlı ve hızla incelen tek cephe. */
const KD_CE_DALGA_FS=`varying vec2 vUv;uniform float uAge,uGuc,uSeed;uniform vec3 uBase,uHi,uCore;${KD_DEV_GURULTU}
 void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x),k=uAge,R=.10+.84*(1.-pow(1.-k,2.6)),dz=(n2(vec2(a*2.5+uSeed,uSeed))-.5)*.07+(n2(vec2(a*9.,uSeed+3.))-.5)*.035,d=r-R-dz;
  float ince=mix(.055,.018,k),on=exp(-pow(max(d,0.)/ince,2.))*step(0.,d)+step(d,0.)*exp(d/(.05+.10*(1.-k)));float tel=.35+.9*n2(vec2(a*26.+uSeed,r*7.-k*5.))*n2(vec2(a*61.,r*11.));
  float iz=step(d,0.)*exp(d*4.6)*tel*.38,g=(on*(.55+.6*tel)+iz)*pow(1.-k,1.25)*uGuc*smoothstep(0.,.05,k);vec3 c=mix(uBase,uHi,clamp(on*1.1,0.,1.));c=mix(c,uCore,clamp((on-.72)*2.2,0.,1.)*(1.-k));gl_FragColor=vec4(c*min(1.4,g),min(.80,g*.62));}`;
function kdCeDalga(R_,x,z,r,om,gec=0,guc=1){const m=new THREE.Mesh(kdCeSerili(x,z,r),kdCeMalz(R_,KD_CE_DALGA_FS,{uSeed:{value:Math.random()*20},uGuc:{value:guc*R_.k.guc}}));m.position.set(x,.12,z);m.renderOrder=4;kdFxAdd(m,om,true,null,{priority:2,delay:gec})}
/* Yarıktan yükselen enerji: dalgalı, tepesi parçalanan dikey akım. */
const KD_CE_FISKIN_FS=`varying vec2 vUv;uniform float uAge,uGuc,uSeed;uniform vec3 uBase,uHi,uCore;${KD_DEV_GURULTU}
 void main(){float k=uAge,y=vUv.y,x=(vUv.x-.5)*2.;float boy=smoothstep(0.,.22,k),u=y/max(.02,boy);if(u>1.)discard;float e=(.62-.42*u)*(1.-.55*k),s=(n2(vec2(y*3.4-k*7.+uSeed,uSeed))-.5)*.75*u,d=abs(x-s)/max(.03,e);float n=n2(vec2(x*3.+uSeed,y*4.-k*9.))*.6+n2(vec2(x*8.,y*9.-k*15.+uSeed))*.4;
  float a=(1.-smoothstep(.15,1.,d+(n-.5)*.9))*smoothstep(1.,.45,u+(n-.5)*.7)*(1.-smoothstep(.45,1.,k)),c=exp(-d*d*5.)*a;gl_FragColor=vec4(mix(mix(uBase,uHi,n),uCore,c*.8)*a*uGuc,a*.42);}`;
function kdCeFiskin(R_,x,z,en,boy,om,gec=0,guc=1){const m=new THREE.Mesh(KD_SUTUN_GEO,kdCeMalz(R_,KD_CE_FISKIN_FS,{uSeed:{value:Math.random()*40},uGuc:{value:guc*(.75+.3*R_.k.guc)}}));m.position.set(x,gY(x,z)-.06,z);m.scale.set(en,boy,1);m.frustumCulled=false;m.renderOrder=6;kdFxAdd(m,om,false,o=>o.rotation.set(0,Math.atan2(camera.position.x-x,camera.position.z-z),0),{priority:1,delay:gec})}
/* Kırık mühür: oyulmuş beş ayrı yay sırayla yanar, sonunda parçalanıp savrulur. Şekil dönmez. */
const KD_CE_MUHUR_FS=`varying vec2 vUv;uniform float uAge,uGuc,uSeed,uKir;uniform vec3 uBase,uHi,uCore;${KD_CE_GLSL}
 float yay(float r,float R,float w){return 1.-smoothstep(w*.55,w,abs(r-R));}
 void main(){vec2 p=(vUv-.5)*2.;float k=uAge,kr=smoothstep(uKir,1.,k);float a0=atan(p.y,p.x)+3.14159,s=a0/1.2566,no=floor(s),f=fract(s);vec2 yon=vec2(cos((no+.5)*1.2566-3.14159),sin((no+.5)*1.2566-3.14159));p-=yon*kr*(.10+.16*h2(vec2(no,uSeed)));float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x)+3.14159;s=a/1.2566;f=fract(s);
  float ac=smoothstep(no*.045,no*.045+.10,k),ara=smoothstep(.045,.07,f)*(1.-smoothstep(.93,.955,f)),dis=yay(r,.885,.013)+yay(r,.785,.007),ti=floor(a*14.),cent=step(abs(fract(a*14.)-.5),.10+.16*h2(vec2(ti,uSeed+2.)))*step(.30,h2(vec2(ti,uSeed)))*step(abs(r-.835),.012+.026*h2(vec2(ti,uSeed+5.)));
  float ic=yay(r,.52,.009)*step(.18,fract(s*1.5+.2)),kol=(1.-smoothstep(.004,.013,abs((f-.5)*r)))*step(.52,r)*step(r,.79),kos=1.-smoothstep(.004,.012,abs(abs(f-.5)*2.6*r+r-1.42));
  float L=(max(max(dis,cent),max(ic,kol))*ara+kos*.7*step(.50,r)*step(r,.88))*ac;vec2 w=vor(p*3.2+uSeed);float cat=(1.-smoothstep(.02,.08,w.y-w.x))*kr;L*=1.-smoothstep(.25,.95,kr+(n2(p*7.+uSeed)-.5)*.9);
  float yv=n2(p*9.+uSeed),ys=n2(p*31.);L*=.28+.95*smoothstep(.25,.8,yv)*(.55+.45*ys);float iz=exp(-abs(r-.835)*15.)*.30*ac*ara*(.4+.9*yv)+exp(-r*r*5.)*.16,son=1.-smoothstep(.86,1.,k),par=exp(-pow((k-(no*.045+.10))/.06,2.));float g=(L*(1.+par*.9)+iz+cat*.5*(1.-kr))*uGuc*son;vec3 c=mix(uBase,uHi,clamp(L,0.,1.));c=mix(c,uCore,clamp(L*par+L*.25,0.,1.));gl_FragColor=vec4(c*min(1.5,g),min(.74,g*.42+(.34*max(max(dis,cent),max(ic,kol))*ara+.08*(1.-smoothstep(.8,1.,r)))*ac*(1.-kr)*son));}`;
function kdCeMuhur(R_,x,z,r,om,gec=0,kir=.62){const m=new THREE.Mesh(kdCeSerili(x,z,r),kdCeMalz(R_,KD_CE_MUHUR_FS,{uSeed:{value:3.7},uGuc:{value:R_.k.guc*1.1},uKir:{value:kir}}));m.position.set(x,.10,z);m.renderOrder=4;kdFxAdd(m,om,true,null,{priority:4,delay:gec})}
/* Bekçi sureti: oyundaki zırhlı savaşçının ağır silahı başı üstünde duran görüntüsünden çıkarılmış ışık haritası
   (r biçim, g kenar, b hale). Ayaklar dumana karışır, sonunda lif lif dağılır. */
const KD_CE_BEKCI_FS=`varying vec2 vUv;uniform float uAge,uGuc;uniform sampler2D uT;uniform vec3 uBase,uHi,uCore;${KD_DEV_GURULTU}
 void main(){float k=uAge,n=n2(vec2(vUv.x*9.,vUv.y*7.-k*5.)),n3=n2(vec2(vUv.x*26.,vUv.y*19.-k*9.)),er=smoothstep(.42,1.,k);vec2 u=vUv+vec2((n-.5)*(.012+.07*er),-er*.03*n3);vec3 t=texture2D(uT,u).rgb;
  float alt=smoothstep(.04,.34,vUv.y+(n-.5)*.16),gir=smoothstep(0.,.13,k),yut=1.-smoothstep(.05,.75,er+(n*.6+n3*.4-.5)*.8);float g=(t.r*.95+t.g*.62+t.b*.10*(.6+n))*alt*gir*yut*uGuc;
  vec3 c=mix(uBase,uHi,clamp(t.r*1.35-.15+t.g*.5,0.,1.));c=mix(c,uCore,clamp(t.g*.45+t.r*t.r*t.r*.7,0.,1.));gl_FragColor=vec4(c*g,min(.55,(t.b*.34+t.r*.15)*alt*gir*yut));}`;
let kdBekciDoku=null;const kdBekciTex=()=>kdBekciDoku??=new THREE.TextureLoader().load('assets/ui/kd_bekci.webp');
function kdCeBekci(R_,x,y,z,boy,om,gec=0){const m=new THREE.Mesh(KD_SUTUN_GEO,kdCeMalz(R_,KD_CE_BEKCI_FS,{uGuc:{value:1.05},uT:{value:kdBekciTex()}}));m.position.set(x,y,z);m.scale.set(boy*.5,boy,1);m.frustumCulled=false;m.renderOrder=5;kdFxAdd(m,om,false,(o,k)=>{o.rotation.set(0,Math.atan2(camera.position.x-x,camera.position.z-z),0);o.position.y=y+.35*k},{priority:3,delay:gec})}
/* Ruh Parçalayan: kesen kenarı parlak, arkası lif lif kopan üç boyutlu hilal. */
const KD_CE_HILAL_GEO=(()=>{const P3=[],U=[],I=[],n=36,m=6;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const u=i/n,v=j/m,a=(u-.5)*2.5,kal=Math.cos((u-.5)*Math.PI)**.65,R_=1.75-v*1.15*kal;P3.push(Math.sin(a)*R_,.34*Math.sin(v*Math.PI)*kal-.10*v,Math.cos(a)*R_-1.1);U.push(u,v);if(i<n&&j<m){const k=i*(m+1)+j;I.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P3,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g})();
const KD_CE_HILAL_FS=`varying vec2 vUv;uniform float uAge,uGuc,uSeed;uniform vec3 uBase,uHi,uCore;${KD_DEV_GURULTU}
 void main(){float u=vUv.x,v=vUv.y,k=uAge,uc=sin(3.14159*u);float lif=n2(vec2(u*34.+uSeed,v*2.2-k*5.))*.6+n2(vec2(u*78.,v*4.-k*9.+uSeed))*.4;float on=exp(-pow(v/.15,2.)),cek=exp(-pow(abs(v-.12)/.07,2.)),kuy=pow(1.-v,1.3)*smoothstep(.30,.85,lif+.28*(1.-v));
  float er=smoothstep(.55,1.,k),g=(on*.95+cek*.9+kuy*.72)*pow(max(uc,0.),.55)*(1.-smoothstep(.0,.55,er+(lif-.5)*.8))*smoothstep(0.,.08,k)*uGuc;vec3 c=mix(uBase,uHi,clamp(kuy*.5+on,0.,1.));c=mix(c,uCore,clamp(on*.75+cek*.8,0.,1.));gl_FragColor=vec4(c*min(1.12,g*.86),min(.72,g*.45));}`;
function kdCeHilal(R_,x,y,z,dir,L,hiz,boy,yat=.34,guc=1,gec=0){const om=L/hiz+.20,m=new THREE.Mesh(KD_CE_HILAL_GEO,kdCeMalz(R_,KD_CE_HILAL_FS,{uSeed:{value:Math.random()*20},uGuc:{value:guc*(.72+.36*R_.k.guc)}})),sx=Math.sin(dir),sz=Math.cos(dir);m.rotation.set(0,dir,yat,'YXZ');m.frustumCulled=false;m.renderOrder=7;m.position.set(x,y,z);
 kdFxAdd(m,om,false,(o,k)=>{const d=Math.min(L,k*om*hiz),e=boy*(.62+.45*Math.min(1,k*2.2)),X=x+sx*d,Z=z+sz*d;o.position.set(X,Math.max(gY(X,Z)+.75,y+(gY(X,Z)-gY(x,z))),Z);o.scale.set(e,e,e)},{priority:4,delay:gec})}
/* Gök Darbesi: silah ağzı biçiminde uçan enerji; ucu dolu, kenarı parçalı, arkasında ince kuyruk. */
const KD_CE_MERMI_FS=`varying vec2 vUv;uniform float uAge,uT,uGuc;uniform vec3 uBase,uHi,uCore;${KD_DEV_GURULTU}
 void main(){float u=vUv.x,v=(vUv.y-.5)*2.,n=n2(vec2(u*10.+uT*17.,v*3.))*.6+n2(vec2(u*27.+uT*31.,v*8.))*.4;float b=(u-.56)/.44,w=b<0.?0.:(b<.18?mix(.30,.78,b/.18):mix(.78,0.,pow((b-.18)/.82,1.35)));w*=.93+.12*sin(b*19.);
  float d=abs(v)-w,ag=b>0.?1.-smoothstep(-.02,.05,d+(n-.5)*.16):0.,ken=b>0.?exp(-abs(d)*20.):0.,oz=exp(-v*v*140.)*smoothstep(.35,.7,u)*(1.-smoothstep(.97,1.,u));float q=min(1.,u/.66),kuy=(1.-smoothstep(.0,.08+.34*q,abs(v)+(n-.5)*.12))*q*(1.-smoothstep(.66,.74,u))*(.30+1.1*n);
  float g=(ag*.42+ken*.95+oz*1.1+kuy*.95)*(1.-uAge)*uGuc;vec3 c=mix(uBase,uHi,clamp(ken+ag*.35,0.,1.));c=mix(c,uCore,clamp(oz,0.,1.));gl_FragColor=vec4(c*min(1.6,g),min(.78,g*.48));}`;
function kdCeMermi(R_,x,y,z,tx,ty,tz,hiz,boy){
 const a=new THREE.Vector3(x,y,z),d=new THREE.Vector3(tx,ty,tz).sub(a),L=d.length();if(L<.1)return;d.divideScalar(L);const T=L/hiz,son=.14,g=new THREE.Group(),mt=kdCeMalz(R_,KD_CE_MERMI_FS,{uT:{value:0},uGuc:{value:.85+.3*R_.k.guc}}),A=[0,1].map(()=>{const m=new THREE.Mesh(GEO.plane,mt);m.renderOrder=7;m.frustumCulled=false;g.add(m);return m});g.material={uniforms:{uAge:{value:0}},dispose(){mt.dispose()}};
 kdFxAdd(g,T+son,false,(o,k)=>{const t=k*(T+son),yol=Math.min(L,t*hiz),e=Math.min(1,.35+t*5);o.position.copy(a).addScaledVector(d,yol);mt.uniforms.uT.value=t;mt.uniforms.uAge.value=THREE.MathUtils.smoothstep(t,T,T+son);const gz=camera.position.clone().sub(o.position).normalize(),yan=new THREE.Vector3().crossVectors(gz,d);if(yan.lengthSq()<1e-4)yan.set(0,1,0);yan.normalize();
  A.forEach((m,i)=>{const s=i?new THREE.Vector3().crossVectors(d,yan).normalize():yan;m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(d,s,new THREE.Vector3().crossVectors(d,s)));m.position.copy(d).multiplyScalar(-boy*.34);m.scale.set(boy*e,boy*(i?.26:.52),1)})},{priority:4})}
/* Demir İrade: sırtın ardında kapanmayan zırh arması ve ayaktan göğse çıkan akım. */
const KD_CE_ARMA_FS=`varying vec2 vUv;uniform float uAge,uGuc,uKad;uniform vec3 uBase,uHi,uCore;${KD_DEV_GURULTU}
 void main(){vec2 p=(vUv-.5)*2.;float r=length(p),a=atan(p.x,p.y),k=uAge,n=n2(vec2(a*6.,r*8.-k*3.));if(r>1.)discard;float ac=smoothstep(.02,.30,k)*3.4,son=1.-smoothstep(.55,1.,k+(n-.5)*.25);float bos=smoothstep(.16,.24,abs(abs(a)-1.05))*(1.-smoothstep(2.35,2.55,abs(a)));
  float R1=1.-smoothstep(.012,.032,abs(r-.86)),R2=1.-smoothstep(.006,.018,abs(r-.74)),cent=step(.42,fract(a*5.73))*(1.-smoothstep(.022,.040,abs(r-.80)))*step(1.5,uKad);float hal=max(max(R1,R2*.8),cent*.7)*bos*step(abs(a),ac);
  float w=.44-.10*p.y-.52*pow(max(0.,-p.y+.05),1.6),d=max(abs(p.x)-w,p.y-.50+.10*cos(p.x*6.)),kal=(exp(-abs(d)*34.)*.95+exp(-abs(d+.09)*44.)*.40)*step(-.72,p.y),dik=exp(-abs(p.x)*46.)*smoothstep(-.68,-.30,p.y)*(1.-smoothstep(.30,.50,p.y))+exp(-abs(p.y-.12-.22*abs(p.x))*40.)*step(abs(p.x),w-.06)*.6;
  float parla=exp(-pow((k-.28)/.10,2.)),g=(hal+(kal+dik*.9)*smoothstep(.10,.30,k)+exp(-r*r*4.)*.10)*son*uGuc*(.75+.6*n*.6)*(1.+parla*.8);vec3 c=mix(uBase,uHi,clamp(hal+kal,0.,1.));c=mix(c,uCore,clamp(dik*.8+parla*.35*(hal+kal),0.,1.));gl_FragColor=vec4(c*min(1.5,g),min(.55,g*.34));}`;
const KD_CE_AKIM_FS=`varying vec2 vUv;uniform float uAge,uGuc;uniform vec3 uBase,uHi,uCore;${KD_DEV_GURULTU}
 void main(){float k=uAge,y=vUv.y,x=vUv.x*7.,id=floor(x),f=fract(x)-.5,h=h2(vec2(id,3.)),s=(n2(vec2(y*4.+h*9.,h*7.))-.5)*.5,on=k*1.9-h*.35,yol=smoothstep(on-.55,on-.05,y)*(1.-smoothstep(on-.02,on,y));float d=exp(-pow((f-s)/.075,2.)),b=exp(-pow((y-on+.03)/.03,2.))*exp(-pow((f-s)/.13,2.));float g=(d*yol+b*1.2)*(1.-smoothstep(.70,1.,k))*(1.-smoothstep(.75,1.,y))*uGuc;gl_FragColor=vec4(mix(mix(uBase,uHi,d),uCore,b)*g,g*.35);}`;
const KD_CE_AKIM_GEO=(()=>{const g=new THREE.CylinderGeometry(.42,.78,2.1,28,1,true);g.translate(0,1.05,0);return g})();
// Etkin süre: omuz ve göğüs çevresinde ağır ağır yükselen kıvılcım. Bir oyuncu = bir çizim.
const KD_IRADE_AURALAR=[],KD_IRADE_N=[10,16,24,34];
function kdIradeAura(dt,actor){
 let a=actor.kdIradeAura;const f=P.fx?.irade,ac=f?.t>0&&!dead&&P.cls==='war'&&actor.obj.visible&&camera.position.distanceTo(actor.obj.position)<34;
 if(!a){if(!ac)return;const K=['LeftArm','RightArm','LeftShoulder','RightShoulder','Spine2','Spine1'].map(n=>kdRigBone(actor.obj,n));if(K.some(b=>!b))return;const n=KD_IRADE_N[3],g=new THREE.BufferGeometry();for(const [k,c] of [['position',3],['aYas',1],['aBoy',1]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*c),c).setUsage(THREE.DynamicDrawUsage));
  const o=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{uPix:{value:1},uGuc:{value:0},uBase:{value:new THREE.Color()},uHi:{value:new THREE.Color()}},vertexShader:KD_OFKE_AURA_VS,fragmentShader:KD_OFKE_AURA_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));o.name='kd_irade_aura';o.frustumCulled=false;o.renderOrder=6;a=actor.kdIradeAura={o,K,guc:0,z:Array.from({length:n},(_,i)=>({t:1+i/n,om:1,v:0,h:0}))};KD_IRADE_AURALAR.push([a,actor])}
 a.son=now;a.guc=Math.max(0,Math.min(1,a.guc+(ac?dt*2.2:-dt*2)));if(a.guc<=0){a.o.removeFromParent();return}if(!a.o.parent)scene.add(a.o);if(f)a.lv=f.lv;const r=kdSkillRank(a.lv||1),n=Math.round(KD_IRADE_N[r.index]*(VQ()<.6?.6:1)),A=a.o.geometry.attributes,u=a.o.material.uniforms,v=kdOfkeV[0];
 for(let j=0;j<n;j++){const q=a.z[j];q.t+=dt/q.om;if(q.t>=1){if(!ac){A.aYas.setX(j,1);continue}q.t=q.t>1.9?Math.random():0;q.om=.9+.7*Math.random();a.K[j%6].getWorldPosition(v);const h=Math.random()*6.283,w=.09+.06*Math.random();A.position.setXYZ(j,v.x+Math.sin(h)*w,v.y+.02,v.z+Math.cos(h)*w);q.h=h;q.v=.22+.22*Math.random();A.aBoy.setX(j,.075+.06*Math.random()+.014*r.index)}
  A.position.setXYZ(j,A.position.getX(j)+Math.sin(q.h+q.t*3)*.05*dt,A.position.getY(j)+q.v*dt,A.position.getZ(j)+Math.cos(q.h+q.t*3)*.05*dt);A.aYas.setX(j,q.t)}
 a.o.geometry.setDrawRange(0,n);for(const k in A)A[k].needsUpdate=true;u.uPix.value=innerHeight*.9*(renderer.getPixelRatio?.()||1);u.uGuc.value=a.guc*(.62+.12*r.index);u.uBase.value.setHex(KD_ZH_TINT.irade[r.index]);u.uHi.value.setHex(r.index===3?0x77ecff:0xeeffff)}
{const o=update;let t=0;update=function(dt){o(dt);if((t+=dt)<1)return;t=0;for(let i=KD_IRADE_AURALAR.length-1;i>=0;i--){const [a,c]=KD_IRADE_AURALAR[i];if(now-a.son>1.5){a.o.removeFromParent();a.o.geometry.dispose();a.o.material.dispose();c.kdIradeAura=null;KD_IRADE_AURALAR.splice(i,1)}}}}

/* ---- her becerinin görünüşü: tek olay, bütün istemcilerde aynı çizilir ---- */
const kdCeBas=(a,k=.7)=>{const h=a?.kdCe?.h;return h?h.localToWorld(new THREE.Vector3(0,h.userData.bladeStart+(h.userData.bladeEnd-h.userData.bladeStart)*k,0)):new THREE.Vector3(P.x,P.y+1.2,P.z)};
const KD_GOK_HIZ=23;
const KD_ZH_RING_FS=`varying vec2 vUv;uniform float uAge,uGuc;uniform vec3 uBase,uHi;
 void main(){vec2 p=(vUv-.5)*2.;float d=length(p),a=atan(p.y,p.x);
 float v=exp(-abs(d-.74)*24.)+.42*exp(-abs(d-.65)*52.);
 float f=smoothstep(0.,.06,uAge)*(1.-smoothstep(.58,1.,uAge));
 gl_FragColor=vec4(mix(uBase,uHi,.5+.45*sin(a*6.-uAge*12.)),min(.91,v*f*uGuc));}`;
const KD_ZH_RAYS_FS=`varying vec2 vUv;uniform float uAge,uGuc;uniform vec3 uBase,uHi;
 void main(){vec2 p=(vUv-.5)*2.;float d=length(p),a=atan(p.y,p.x);
 float r=.18+.8*(1.-pow(1.-uAge,3.));
 float fan=pow(.5+.5*cos(12.*a),3.)*smoothstep(.1,.52,d)*(1.-smoothstep(r-.26,r,d));
 gl_FragColor=vec4(mix(uBase,uHi,smoothstep(.3,.84,d)),fan*(1.-uAge)*uGuc);}`;
function kdCeFx(ad,lv,x,y,z,dir=0,a=0,b=0){
 if(![lv,x,y,z,dir,a,b].every(Number.isFinite))return;const R_=kdZhPalette(lv,ad),i=R_.i,k=R_.k,ben=me,sx=Math.sin(dir),sz=Math.cos(dir);if(ben)ben.kdCeLv=lv;
 if(ad==='topla'){ // enerji silahın ağzında birikir; silahla birlikte hareket eder
  const n=Math.round((14+10*i)*k.adet),iz=o=>{if(ben?.kdCe)o.position.copy(kdCeBas(ben))};kdCekFx(R_.r2,x,y,z,n,.75+.18*i,a||.34,0,iz);if(i>1)kdCekFx([R_.r2[0],kdSkillRank(lv).core],x,y,z,Math.round(n*.6),1.3+.2*i,(a||.34)*.9,.06,iz);return}
 if(ad==='irade'){
  const cool=kdZhPalette(lv,'irade');cool.b.setHex(0x432aff);cool.h.setHex(0x7bcaff);
  const ring=new THREE.Mesh(kdCeSerili(x,z,1.36),kdCeMalz(cool,KD_ZH_RING_FS,{uGuc:{value:k.guc}}));
  ring.position.set(x,.075,z);ring.renderOrder=4;kdFxAdd(ring,1.35,true,null,{priority:4});
  const heart=y+1.31;
  kdCeFiskin(R_,x,z,1.02+.11*i,2.08,.78,0,.82);
  kdYildizFx(R_.r2[1],x,heart,z,1.45*k.boy,.35);
  for(let j=0;j<2+i;j++){
   const h=dir+j*6.283185/(2+i)+.65;
   kdYildizFx(i===3?0x69ddff:0xedffff,x+Math.cos(h)*.77,y+.58+(j%3)*.35,z+Math.sin(h)*.77,.38+.10*i,.52,.035*j);
  }
  if(i>0)kdFisFx(R_.r2,x,heart,z,Math.round(18*k.adet),1.1,.63);
  if(i===3)kdYildizFx(0x8cffff,x,heart+.08,z,2.6,.26,.07);
  lightBurst(x,heart,z,R_.r2[1],4+2*i,.22);return}
 if(ad==='sarsinti'){
  const r=a;kdCeDalga(R_,x,z,r,.56,0,1.15);kdTozFx(x,y,z,5+i,r*.38,.65);
  kdCeFiskin(R_,x,z,1.2,1.05+.32*i,.44,0,.84);
  if(i>0)kdFisFx(R_.r2,x,y+.18,z,Math.round(24*k.adet),r*.42,.48);
  if(i>1){
   kdCeDalga(R_,x,z,r,.63,.09,.72);
   const rays=new THREE.Mesh(kdCeSerili(x,z,r),kdCeMalz(R_,KD_ZH_RAYS_FS,{uGuc:{value:k.guc}}));
   rays.position.set(x,.08,z);rays.renderOrder=4;kdFxAdd(rays,.66,true,null,{priority:3});
  }
  if(i===3)kdYildizFx(0x95ffff,x,y+.29,z,2.8,.32);
  lightBurst(x,y+.8,z,R_.r2[0],6+2*i,.24);return}
 if(ad==='gok'){ // a,b: hedef; dir burada hedef yüksekliği taşır
  kdCeMermi(R_,x,y,z,a,dir,b,KD_GOK_HIZ,2.35*k.boy+.35);const yon=Math.atan2(a-x,b-z);kdFisFx(R_.r2,x,y,z,Math.round(16*k.adet),.9+.25*i,.32,yon);kdYildizFx(kdSkillRank(lv).hi,x,y,z,.9+.3*i,.18);if(i>1)kdYildizFx(kdSkillRank(lv).core,x,y,z,1.5+.3*i,.14,.03);return}
 if(ad==='gokvur'){
  kdYildizFx(kdSkillRank(lv).core,x,y,z,1.35+.45*i,.26);kdFisFx(R_.r2,x,y,z,Math.round((22+6*i)*k.adet),1.2+.35*i,.5);kdCeDalga(R_,x,z,1.5+.42*i,.42,0,.8);kdTozFx(x,gY(x,z),z,4+i,.7,.6);if(i>1)kdCeCatlak(R_,x,z,1.5+.3*i,1.1,0,.8);if(i===3){kdCeTas(R_,x,z,12,1.1,1,.02);kdYildizFx(0xabecff,x,y+.1,z,3.1,.34,.05);kdCeDalga(R_,x,z,3.3,.6,.08,.7)}lightBurst(x,y,z,kdSkillRank(lv).hi,6+3*i,.2);return}
 if(ad==='yaran'){
  kdCeYarik(R_,x,z,dir,a,b*.78,.87);
  for(let j=0;j<3;j++){
   const d=a*(.09+.40*j),X=x+sx*d,Z=z+sz*d,delay=d/22;
   kdCeDalga(R_,X,Z,b*.51,.46,delay,.9);
   kdCeFiskin(R_,X,Z,b*.56,1.4+.44*i+.29*j,.56,delay,1);
   kdSutun(R_.r2[1],X,Z,.6+.10*i,2+.37*i+.34*j,.49,delay+.03);
   if(i>1)kdYildizFx(R_.r2[0],X,gY(X,Z)+.38,Z,1.35*k.boy,.28,delay);
  }
  kdTozFx(x,y,z,5+i,1,.65);lightBurst(x,y+.8,z,R_.r2[0],6+2*i,.22);return}
 if(ad==='ruh'){ // a: uzunluk
  const Y=y+1.18;kdCeHilal(R_,x+sx*.7,Y,z+sz*.7,dir,a,22,1.68*k.boy+.16,.16,1.12);kdFisFx(R_.r2,x+sx*1.3,Y,z+sz*1.3,Math.round((20+8*i)*k.adet),1.6+.3*i,.45,dir);if(i>0)kdCeHilal(R_,x+sx*.4,Y-.1,z+sz*.4,dir,a*.9,19,1.25*k.boy,.58,.81,.03);
  if(i>1){kdCeHilal(R_,x+sx*.3,Y+.15,z+sz*.3,dir,a*1.05,25,1.59*k.boy,-.35,.82,.05);kdCeYarik(R_,x+sx*.8,z+sz*.8,dir,a*.85,1.3,1.1,.03);kdCeTas(R_,x+sx*.8,z+sz*.8,10+4*i,1.1,.8,.02,dir,a*.8)}
  if(i===3){kdCeHilal(R_,x+sx*.6,Y,z+sz*.6,dir,a,25,1.65,-.65,.72,.02);kdYildizFx(0x90ecff,x+sx*1.5,Y,z+sz*1.5,2.6,.26);kdCeDalga(R_,x+sx*1.4,z+sz*1.4,3.6,.5,.02,.6)}
  kdTozFx(x+sx,y,z+sz,5+i,1,.7);lightBurst(x+sx*1.6,Y,z+sz*1.6,kdSkillRank(lv).hi,9+4*i,.22);return}
 if(ad==='muhurkur'){kdCeMuhur(R_,x,z,a*(.86+.05*i),1.75,0,.40);return}
 if(ad==='muhur'){
  const r=a;kdCeCatlak(R_,x,z,r*(.86+.05*i),1.7+.25*i,0,1.1);kdCeDalga(R_,x,z,r*1.12,.62,0,1.1);kdTozFx(x,y,z,9+2*i,r*.36,1);kdCeTas(R_,x,z,16+10*i,r*.6,1+.12*i);kdYildizFx(kdSkillRank(lv).core,x,y+.5,z,1.7+.5*i,.26);
  const n=3+2*i;for(let q=0;q<n;q++){const h=q*2.399+dir,d=r*(.26+.12*(q%5));kdCeFiskin(R_,x+Math.sin(h)*d,z+Math.cos(h)*d,.62+.16*(q%3)+.06*i,1.5+.5*i*.7+.55*(q%3),.62+.05*i,.05+.055*q)}
  if(i>0)kdFisFx(R_.r2,x,y+.4,z,Math.round(34*k.adet),r*.42,.7);if(i>1)kdCeDalga(R_,x,z,r*1.32,.85,.20,.75);if(i===3){kdCeBekci(R_,x-sx*2.4,y-.2,z-sz*2.4,7.6,1.15,.02);kdCeTas(R_,x,z,16,r*.9,1.45,.22);kdCeDalga(R_,x,z,r*1.5,1.0,.40,.8);for(let q=0;q<6;q++){const h=q*1.047+.3;kdSutun(q%2?0xffeb8c:0xff5522,x+Math.sin(h)*r*.62,z+Math.cos(h)*r*.62,1.1,3.2+.5*(q%2),.6,.10+.04*q)}}
  lightBurst(x,y+1.1,z,kdSkillRank(lv).hi,10+5*i,.3);return}
 if(ad==='temas'){kdFisFx(R_.r2,x,y,z,Math.round((12+4*i)*k.adet),.9+.2*i,.36,dir);kdYildizFx(kdSkillRank(lv).hi,x,y,z,.95+.28*i,.18)}
}
kdCeFx=kdWrap('cefx',kdCeFx);

/* ---- yürütücü ---- */
const KD_ZIHIN_SES={irade:'ce_irade',sarsinti:'ce_sarsinti',gok:'ce_gok',yaran:'ce_yaran',ruh:'ce_ruh',muhur:'ce_muhur'};
const kdZihinIt=(e,x,z,v,t=.26)=>{if(e.dead||e.kdDuel||e.kdPvp||e.kind!=='mob'||e.chief)return;const dx=e.x-x,dz=e.z-z,d=Math.hypot(dx,dz)||1;v*=e.elite?.45:1;e.kx=dx/d*v;e.kz=dz/d*v;e.kt=e.kdRecoilDuration=t};
function kdZihinVur(s,e,mult,sersem,dir){
 const h=e.hp,b=e.kind==='boss'||e.kind==='stone';skHit.call(s,e,mult,sersem&&e.kind!=='stone'&&Math.random()*100<s.sans*(b?.5:1)?{stun:s.sersem+.02*s.lv}:{});kdZihinSonVurus=now;
 if(e.hp<h||e.kdDuel||e.kdPvp){kdCeFx('temas',s.lv,e.x,gY(e.x,e.z)+(e.kind==='stone'?1.7:1.1*sizeOf(e)),e.z,dir);return e.hp<h}return false}
function kdZihinTok(a,n){if(!n)return;a.an.kdContactPause={action:a.an.cur,spin:true,hold:.042,debt:.042,rate:.30};kdImpactKick('finisher');playSnd('ce_vur',undefined,undefined,.55,1)||playSnd('hit')}
const kdZihinYol=(x,z,sx,sz,L)=>{let d=0;while(d<L&&moveOk(x+sx*d,z+sz*d,x+sx*(d+.5),z+sz*(d+.5)))d+=.5;return d};
const kdZihinHat=(x,z,sx,sz,L,w,n)=>inLine(x,z,sx,sz,L,w).filter(e=>kdAttackable(e)&&losOk(x,z,e.x,e.z)).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)).slice(0,n);
const KD_ZIHIN={
 irade(s){P.fx??={};P.fx.irade={v:s.v,t:s.dur,lv:s.lv,cls:'war',col:s.col};calc();kdCeFx('irade',s.lv,P.x,P.y,P.z,face);kdImpactKick(kdSkillRank(s.lv).shake);kdLookT=0;log(s.n+': savunma +%'+s.v+' · hareket -%'+s.yavas+(s.direnc?' · düşme direnci %'+s.direnc:'')+' · '+s.dur+' sn','#ffd78a');renderHot()},
 sarsinti(s,t,a){const x=P.x+Math.sin(face)*.45,z=P.z+Math.cos(face)*.45;kdCeFx('sarsinti',s.lv,x,gY(x,z),z,face,s.radius);kdImpactKick('saberHeavy');let n=0;for(const e of inR(x,z,s.radius))if(kdAttackable(e)&&(e.korKey||losOk(P.x,P.z,e.x,e.z))&&n<12){if(kdZihinVur(s,e,s.mult,true,Math.atan2(e.x-x,e.z-z)))n++;kdZihinIt(e,x,z,6.2)}kdZihinTok(a,n)},
 gok(s,t,a){if(!kdAttackable(t))return;faceTo(t);const p=kdCeBas(a,.85),ty=gY(t.x,t.z)+(t.kind==='stone'?1.8:1.15*sizeOf(t)),hiz=KD_GOK_HIZ;kdCeFx('gok',s.lv,p.x,p.y,p.z,ty,t.x,t.z);kdImpactKick('skill');
  later(Math.hypot(t.x-p.x,t.z-p.z)/hiz,()=>{if(dead||me!==a||!kdAttackable(t))return;kdCeFx('gokvur',s.lv,t.x,ty,t.z);playSnd('ce_vur',t.x,t.z,.6,.9);const L=[t,...inR(t.x,t.z,3).filter(e=>e!==t&&kdAttackable(e)&&losOk(t.x,t.z,e.x,e.z)).slice(0,3)];L.forEach((e,j)=>kdZihinVur(s,e,s.mult*(j?.55:1),true,face));kdImpactKick('finisher')})},
 yaran(s,t,a){const dir=face,sx=Math.sin(dir),sz=Math.cos(dir),x=P.x+sx*1.7,z=P.z+sz*1.7,L=Math.max(1.5,kdZihinYol(x,z,sx,sz,s.len));kdCeFx('yaran',s.lv,x,gY(x,z),z,dir,L,s.w);kdImpactKick('saberHeavy');const H_=kdZihinHat(P.x,P.z,sx,sz,L+1.7,s.w,s.en);
  for(const e of H_)later(Math.max(0,Math.hypot(e.x-x,e.z-z)-.6)/22,()=>{if(dead||me!==a||!kdAttackable(e))return;kdZihinVur(s,e,s.mult,false,dir);kdZihinIt(e,P.x,P.z,2.6,.2)});if(H_.length)kdZihinTok(a,1)},
 ruh(s,t,a){const dir=face,sx=Math.sin(dir),sz=Math.cos(dir),L=Math.max(1.5,kdZihinYol(P.x,P.z,sx,sz,s.len));kdCeFx('ruh',s.lv,P.x,P.y,P.z,dir,L);kdImpactKick(s.rank>1?'castHeavy':'cast');const H_=kdZihinHat(P.x,P.z,sx,sz,L,s.w,s.en);
  for(const e of H_)later(Math.max(0,d2(e)-1.4)/25,()=>{if(dead||me!==a||!kdAttackable(e))return;kdZihinVur(s,e,s.mult*(e===t||e===H_[0]?1:.8),false,dir);kdZihinIt(e,P.x,P.z,4.4,.24)});if(H_.length)kdZihinTok(a,1)},
 muhur(s,t,a){const x=P.x+Math.sin(face)*1.7,z=P.z+Math.cos(face)*1.7;kdCeFx('muhur',s.lv,x,gY(x,z),z,face,s.radius);kdImpactKick('hava');let n=0;for(const e of inR(x,z,s.radius))if(kdAttackable(e)&&(e.korKey||losOk(P.x,P.z,e.x,e.z))&&n<14){const d=Math.atan2(e.x-x,e.z-z);if(kdZihinVur(s,e,s.mult,false,d))n++;if(!e.dead&&!(typeof kdKnockDown==='function'&&kdKnockDown(e,d)))kdZihinIt(e,x,z,3.2);}kdZihinTok(a,n)}
};
function kdZihinSkill(i){
 const s=skStat(i),a=me,m=KD_CE_M[s.zh],klip='kd_wsk_ce_'+s.zh;if(!a||!m)return;if(!kdCiftEl()||!a.kdCe){log(kdCiftEl()?'Silahın hazırlanıyor.':'Bu beceri için çift el silahını kuşan.','#ffbd84');return}
 if(cds[i]>0)return;if(P.mp<s.mp){log('Yeterli MP yok','#9fd0ff');return}
 let t=null;if(s.zh==='irade'){if(P.fx?.irade?.t>0){log('Demir İrade zaten etkin.','#b9a98a');return}}
 else{t=kdAttackable(target)?target:nearestAuto(Math.max(5,s.menzil));if(t&&t!==target)setTarget(t);if(!t&&s.zh==='gok'){log('Önce bir hedef seç.','#b9a98a');return}
  if(t){const r=kdCastReach(s,t);if(d2(t)>(s.alan?s.radius*.8:r)){kdQueueSkill(i,t);return}if(s.zh==='gok'&&!t.korKey&&!losOk(P.x,P.z,t.x,t.z)){log('Hedefin önü kapalı.','#ffbd84');return}faceTo(t)}}
 if(s.lv>=34)kdBekciTex();P.mp-=s.mp;cds[i]=s.cd;ATK.on=false;kdPendingSkill=null;cancelCmd();pop(P.x,P.y+3,P.z,s.n,'sk');a.obj.rotation.y=face;a.an.once(klip,1,.10);a.an.lock=m.d+.02;castT=a.an.lock;
 const h=m.d*m.hit,ok=()=>!dead&&me===a&&a.an.cur?.getClip()?.name===klip;playSnd(KD_ZIHIN_SES[s.zh],undefined,undefined,.66,1);
 later(.10,()=>{if(!ok())return;kdNida(false,.17,'sessiz');const p=kdCeBas(a);if(s.zh==='irade')kdCekFx(kdZhPalette(s.lv,'irade').r2,P.x,P.y+1.24,P.z,18,.94,h-.13,0);else if(s.zh!=='sarsinti')kdCeFx('topla',s.lv,p.x,p.y,p.z,0,Math.max(.25,h-.14))});
 if(s.zh==='muhur')later(.22,()=>{if(!ok())return;const x=P.x+Math.sin(face)*1.7,z=P.z+Math.cos(face)*1.7;kdCeFx('muhurkur',s.lv,x,gY(x,z),z,face,s.radius)});
 later(Math.max(.05,h-.16),()=>{if(ok()){kdNida(true,.30+.03*s.rank);playSnd('ce_savur',undefined,undefined,.40,s.zh==='muhur'?.86:.95)}});
 later(h,()=>{if(ok())KD_ZIHIN[s.zh](s,t,a)});renderHot();refreshWins();
}
{const o=skill;skill=function(i){
 if(P.cls!=='war')return o.apply(this,arguments);const b=SKILLS()[i];if(!b||b.t!=='zihin'){if(b&&kdCiftEl()&&!dead&&!PAUSED){log('Bu beceri için tek el kılıcını kuşan.','#ffbd84');return}return o.apply(this,arguments)}
 if(dead||PAUSED||kdHold>0)return;if(typeof blkOltaVar==='function'&&blkOltaVar())return blkUyar('Elinde olta varken yetenek kullanamazsın. Silahını kuşan.');if(mount){kdUyar('by','Binek üzerinde yetenek kullanılamaz. Ctrl+G ile in.');return}
 if(!skOpen(i)){log(`${b.n} henüz öğrenilmedi. Yetenek penceresinden (L) puan ver.`,'#b9a98a');return}if(!kdFlowReady(i))return;kdZihinSkill(i)}}
/* ---- düz vuruşun sesi ve ağız izi ---- */
if(typeof atkLand==='function'){const o=atkLand;atkLand=function(){const c=P.cls==='war'&&kdCiftEl()&&me?.kdCe&&!mount,r=o();
 if(c&&ATK.heavy){const x=P.x+Math.sin(ATK.dir)*2.0,z=P.z+Math.cos(ATK.dir)*2.0,y=gY(x,z);kdTozFx(x,y,z,6,.95,.75);playSnd('ce_yer',undefined,undefined,.34,1)}return r}}
if(typeof kdContactVisual==='function'){const o=kdContactVisual;kdContactVisual=function(t,heavy,melee,opts,crit){const r=o(t,heavy,melee,opts,crit);if(melee&&!opts.secondary&&P.cls==='war'&&kdCiftEl()&&me?.kdCe)playSnd('ce_vur',undefined,undefined,heavy?.52:.36,heavy?.88:1);return r}}
{const o=kdBladeTrail;kdBladeTrail=function(dt,a){if(!a?.kdCe||P.cls!=='war'){if(a?.kdIradeAura)kdIradeAura(dt,a);return o(dt,a)}
 const c=a.an.cur,cl=c?.getClip(),n=cl?.name||'',q=cl?c.time/cl.duration:0,H_=cl?.userData?.hit||.5,iz=q>H_-.24&&q<H_+.20,vur=iz&&/^kd_ce_atk/.test(n),bec=iz&&/^kd_wsk_ce_/.test(n),r=kdSkillRank(a.kdCeLv||1),h=a.kdCe.h,u=h.userData;kdBladeTrailCiz(dt,a,h,'kdBladeTrail',vur||bec,{a:(u.bladeStart+.25*(u.bladeEnd-u.bladeStart))/u.bladeEnd,col:bec?r.base:0x8fa2b6,hi:bec?r.core:0xffffff,pow:bec?.95+.12*r.index:.78,life:bec?.24:.19});kdOfkeAura(dt,a);kdIradeAura(dt,a)}}
// Geliştirme
window.__zihin=(lv=1)=>{P.cls==='war'&&(P.lvl=Math.max(P.lvl,30));kdWarDalSec('war_zihin',true);P.ss.war_zihin.a=SPECS.war_zihin.act.map(()=>lv);P.fx={};calc();P.hp=S.hp;P.mp=S.mp;cds.fill(0);renderHot();return P.spec};
window.__zihinBak=(i,lv,t,yw=.6,p=.22,d=8,u=2.4)=>{__zihin(lv);const e=__ninHedef(u,window.__na??null);KD_SPELL_FX.splice(0).forEach(kdFxRemove);kdSkillRank(lv);skill(i);for(let q=0;q<Math.round(t/.033)-1;q++)window.__fast(1,33);window.__cam(face+yw,p,d);window.__step(1,33);return SKILLS()[i].n+' '+t+' '+kdFlowClip()+' '+e?.hp};
window.__zihinTest={hesap:()=>calc(),npc:id=>{const n=NPCS.find(n=>n.id===id);return [n.x+1.4,n.z+1.4]},silahci:()=>'silahci',ac:k=>openSys(k),kapat:()=>closeAll(),dukkan(){openSys('shop');SHOPF='w';kdRenderShop();return kdShopTab},hedef(e){setTarget(e||null);return e?"pvp":"yok"},neden:()=>[kdWarDalNeden(),castT,lastHurt,now].join("|"),sec:k=>kdWarDalSec(k),S:()=>S,savas(){kdZihinSonVurus=now},sakin(){kdZihinSonVurus=-99;lastHurt=-99},cd(){cds.fill(0);castT=0;if(me){me.an.lock=0}ATK.on=false;kdPendingSkill=null},cds:i=>cds[i],fx:()=>KD_SPELL_FX.length,dus(){kdHold=0;kdUpSafe=0;kdMeDown(.01);const r=kdHold>0;kdHold=0;kdUpSafe=0;return r}};
