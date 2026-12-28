/* =================== ZİHİNSEL SAVAŞÇI (229): Savaşçının ikinci yolu ===================
   Çift el silahla çalışan altı beceri. Yol Doruk'ta seçilir; iki yolun kademeleri ve kısayolları ayrı saklanır,
   geçişte hiçbir puan, kitap ya da taş harcanmaz ve geri verilmez. Renkler ortak beceri kademesinden (kdSkillRank) gelir. */
SPECS.war_zihin={cls:'war',n:'Zihinsel Savaşçı',silah:'çift el silah',d:'Ağır çift el silahıyla savaşır. Bedenini sertleştirir, yeri yarar, enerjisini tek darbede toplar.',col:'#e8a860',act:[
 {id:'irade',n:'Demir İrade',t:'zihin',zh:'irade',buff:1,v:15,dur:60,mp:46,cd:66,ic:'zirade',d:'Bütün bedenini kasıp iç enerjini açığa çıkarırsın. Savunman artar, biraz yavaşlarsın. Grand Master kademesinde yere düşmeye direnç kazanırsın.'},
 {id:'yersarsinti',n:'Yer Sarsıntısı',t:'zihin',zh:'sarsinti',mult:3.0,radius:4.8,sans:42,sersem:1.2,mp:34,cd:25,menzil:3.4,alan:1,ic:'zsarsinti',d:'Ayağını yere vurur, çevrendeki düşmanları savurursun. Hedefler sersemleyebilir.'},
 {id:'dagyaran',n:'Dağ Yaran',t:'zihin',zh:'yaran',mult:3.3,len:11,w:2.7,en:7,mp:32,cd:15,menzil:9,ic:'zyaran',d:'Silahını toprağa indirirsin. Önünde art arda üç enerji patlar, en çok yedi düşmana hasar verir.'},
 {id:'ruhparca',n:'Ruh Parçalayan',t:'zihin',zh:'ruh',mult:5.4,len:7.5,w:3.3,en:4,mp:42,cd:13,menzil:5.6,ic:'zruh',d:'Bütün ruh gücünü tek savuruşta önüne salarsın. En çok dört düşmana ağır hasar verir, sıradan düşmanlar yere düşer.'},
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
{const o=kdMeDown;kdMeDown=function(dur,launch){const f=P.fx?.irade;if(f?.t>0&&P.cls==='war'&&Math.random()*100<kdIradeStats(f.lv).direnc){pop(P.x,P.y+2.7,P.z,'Sarsılmadı','hl');return false}return o(dur,launch)}}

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
{const o=kdQuickSlots;kdQuickSlots=function(){kdZihinBes(P);if(kdZihinMi()&&!Array.isArray(P.quickSlots)){P.quickSlots=KD_KEYS.map((_,i)=>i<5?{kind:'skill',id:i}:i===8?{kind:'pot',id:'hp'}:null);P.kdAuraQuick=1}return o()}}
function kdWarDalHtml(){
 if(P.lvl<SPEC_LV&&!spec())return '<p>Henüz hazır değilsin. 5. seviyeye ulaştığında yanıma dön.</p>';const sec=spec()?P.spec:null;
 return '<p class="k-note">'+(sec?'Yolun: <b>'+esc(SPECS[sec].n)+'</b>. İki yolun kademeleri ayrı saklanır; geçiş ücretsizdir, hiçbir şey kaybetmezsin.':'Eğitime hazırsın, '+esc(P.name)+'. İki yoldan birini seç.')+'</p><div class="kd-nin-dal">'+KD_WAR_DAL.map(k=>{const s=SPECS[k],a=P.ss?.[k]?.a;
  return '<section class="'+(sec===k?'on':'')+'"><h4>'+esc(s.n)+'</h4><p>'+esc(k==='war_yikim'?'Tek el kılıçla hızlı ve sert savaşır. Rakibine atılır, dönerek keser, öfkesiyle hızlanır.':s.d)+'</p><ul>'+kdActSira(s).map(i=>{const b=s.act[i];return '<li>'+'<i style="'+icoPos(b.ic,38,a?.[i]||0)+'"></i>'+'<span><b>'+esc(b.n)+(a?.[i]?' · '+kdRankLabel(a[i]):'')+'</b><small>'+(b.d?esc(b.d)+' · ':'')+b.cd+' sn</small></span></li>'}).join('')+'</ul>'+(sec===k?'<button class="mb" data-kd-open-skills>Yeteneklerim</button>':'<button class="mb" data-war-dal="'+k+'">'+(sec?'Bu yola geç':'Bu yolu seç')+'</button>')+'</section>'}).join('')+'</div>';
}
{const o=renderSysBody;renderSysBody=function(){if(sysKind!=='master'||P.cls!=='war')return o();if($('#wSys').hidden)return;$('#sysT').textContent='Yetenek Ustası Doruk';$('#sysBd').innerHTML=kdWarDalHtml()}}
document.addEventListener('click',e=>{const k=e.target.closest('[data-war-dal]')?.dataset.warDal;if(k&&!dead&&sysKind==='master'&&nearNpc('ustasi')&&kdWarDalSec(k))openSys('master')});

/* 236 · Üç Yönlü Kesme ile ortak ışık, beceriye özgü hareket.
   Cache only four profiles. Keep the existing combat geometry and particle budgets. */
const KD_ZH_SIRA=['irade','sarsinti','yaran','ruh','muhur'];
const KD_ZH_ART=[];
function kdZhRenk(lv){
 const art=kdSkillRank(lv||1),i=art.index;
 if(KD_ZH_ART[i])return KD_ZH_ART[i];
 const r=[art.core,art.base,art.hi,art.base];
 return KD_ZH_ART[i]={i,r,r2:[art.base,art.core],k:{...KD_SAVAS_KADEME[i],guc:art.power,boy:Math.min(1.45,art.size)},life:art.life};
}
const KD_ZH_BAS=`varying vec2 vUv;uniform float uAge,uGuc,uSeed,uKat;uniform vec3 uBase,uHi,uCore,uEk;${KD_DEV_GURULTU}
 float yak(){return smoothstep(1.4,4.6,1./gl_FragCoord.w);}// kameraya yapışan yüzey ekranı kapatmaz
 float cep(float x,float R,float on,float ar){return x>R?exp(-pow((x-R)/on,2.)):exp(-(R-x)/ar);}`;
const kdZhMalz=(C,fs,u={},vs=KD_FX_VS,yer=0)=>{const m=kdDevMalz({base:new THREE.Color(C.r[1]),hi:new THREE.Color(C.r[2])},vs,KD_ZH_BAS+fs,{uCore:{value:new THREE.Color(C.r[0])},uEk:{value:new THREE.Color(C.r[3])},uKat:{value:C.i},uSeed:{value:Math.random()*20},uGuc:{value:C.k.guc},...u});if(yer){m.polygonOffset=true;m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-12}return m};
// Oyuncuya uzak efektte ikinci katmanlar ve parçacıklar çizilmez; 70 metreden sonra hiçbir şey.
const kdZhUzak=(x,z)=>{const d=Math.hypot(camera.position.x-x,camera.position.z-z);return d>70?3:d>38?2:d>24||VQ()<.6?1:0};
// Araziye serilen ızgara. Yamaçta toprağa girmesin diye yarıçapla sıklaşır.
function kdCeSerili(x,z,r){const n=Math.max(12,Math.min(VQ()<.6?26:40,Math.ceil(r*2/.42))),A=new Float32Array((n+1)*(n+1)*3),U=new Float32Array((n+1)*(n+1)*2),I=new Uint16Array(n*n*6);let k=0,q=0;for(let a=0;a<=n;a++)for(let b=0;b<=n;b++){const u=b/n,v=a/n,X=(u-.5)*2*r,Z=(v-.5)*2*r;A[k*3]=X;A[k*3+1]=gY(x+X,z+Z);A[k*3+2]=Z;U[k*2]=u;U[k*2+1]=1-v;if(a<n&&b<n){I[q++]=k;I[q++]=k+n+1;I[q++]=k+1;I[q++]=k+1;I[q++]=k+n+1;I[q++]=k+n+2}k++}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(A,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(I,1));return g}
const kdZhYer=(C,fs,x,z,r,om,gec=0,u={},on=3)=>{const m=new THREE.Mesh(kdCeSerili(x,z,r),kdZhMalz(C,fs,u,KD_FX_VS,1));m.position.set(x,.08,z);m.renderOrder=4;return kdFxAdd(m,om,true,null,{priority:on,delay:gec})};
const kdZhKare=(C,fs,x,y,z,en,boy,om,gec=0,u={},iz=null,dik=true,on=2)=>{const m=new THREE.Mesh(dik?KD_SUTUN_GEO:KD_KARE_GEO,kdZhMalz(C,fs,u));m.position.set(x,y,z);m.scale.set(en,boy,1);m.frustumCulled=false;m.renderOrder=dik?6:8;
 return kdFxAdd(m,om,false,(o,k)=>{iz?.(o,k);if(dik)o.rotation.set(0,Math.atan2(camera.position.x-o.position.x,camera.position.z-o.position.z),0);else o.quaternion.copy(camera.quaternion)},{priority:on,delay:gec})};

/* Zemin: Demir İrade'nin ayak halkası. Önce ince toplanır, kollar açılırken güçlenir, sonra yumuşakça söner. */
const KD_ZH_HALKA_FS=`uniform float uVur;
 void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;vec2 d=p/max(r,.001);float k=uAge,t=n2(d*4.+uSeed+k*3.)*.6+n2(d*11.-k*6.)*.4,ac=smoothstep(0.,.22,k),pat=exp(-pow((k-uVur)/.09,2.)),son=1.-smoothstep(uVur+.14,1.,k);
  float R=mix(.52,.66,ac)+.12*pat,h=exp(-pow((r-R-(t-.5)*.05)/(.028+.030*pat),2.)),h2_=exp(-pow((r-R*.80)/.016,2.))*step(.5,uKat)*(.4+.8*t),dil=smoothstep(R,R+.03,r)*exp(-(r-R)*(12.-5.*pat))*smoothstep(.45,.85,t),ic=exp(-pow((R-r)/.20,2.))*step(r,R)*(.20+.45*t);
  float w=.5+.5*sin(atan(p.y,p.x)*2.+k*7.);vec3 c=mix(uBase,uHi,w*.75);c=mix(c,uCore,clamp(h*.55+pat*h*.5,0.,1.));
  float g=(h*1.15+h2_*.7+dil*.9+ic)*ac*son*(.62+.75*pat)*uGuc;gl_FragColor=vec4(c*min(1.6,g*1.25),min(.80,g*.62));}`;
/* Zemin: Yer Sarsıntısı. Merkezden dışa koşan ışınlar ve art arda cepheler; yere yapışık kalır. */
const KD_ZH_BASMA_FS=`
 void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;vec2 d=p/max(r,.001);float k=uAge,g=0.,b=0.,st=n2(d*7.+uSeed+p*2.)*.5+n2(d*19.+uSeed*2.+p*6.-k*2.)*.5,ince=n2(d*46.+uSeed+p*9.);
  float R=.95*(1.-pow(1.-min(1.,k*1.75),2.6)),boy=R*(.50+.62*st),dol=1.-smoothstep(.45,1.,k);
  float isin=smoothstep(.40,.72,st)*(.45+.75*ince)*smoothstep(.05,.22,r)*(1.-smoothstep(boy*.80,boy+.03,r))*(.55+.65*n2(vec2(r*10.-k*13.,st*9.)));
  float c1=cep(r,R+(st-.5)*.065,.016,.065)*(.45+.75*ince)*(1.-smoothstep(.55,.98,R)*.55),c2=0.,c3=0.;
  if(uKat>1.5){float q=max(0.,k-.15)/.85,R2=.86*(1.-pow(1.-min(1.,q*1.7),2.4));c2=cep(r,R2,.018,.07)*(.4+.8*st)*step(.001,q)*(1.-smoothstep(.4,1.,q));}
  if(uKat>2.5){float q=max(0.,k-.29)/.71,R3=.74*(1.-pow(1.-min(1.,q*1.7),2.2));c3=cep(r,R3,.016,.06)*(.5+.7*ince)*step(.001,q)*(1.-smoothstep(.35,1.,q));}
  float oz=exp(-r*r*(34.+60.*k))*(1.-smoothstep(.08,.50,k)),dol2=exp(-r*2.4)*.30*st*step(r,R);
  g=(isin*(.54+.05*uKat)+c1+c2*.58+c3*.38+dol2)*dol+oz*.95;vec3 c=mix(uBase,uHi,smoothstep(.16,.52,r+(st-.5)*.16));c=mix(c,uEk,clamp(c2*.7+c3*.5,0.,.85));c=mix(c,uCore,clamp(oz*.80+c1*(.35+.14*uKat)*ince*(1.-k),0.,1.));
  g*=uGuc;gl_FragColor=vec4(c*min(1.12,g*.92),min(.80,g*.62));}`;
/* Zemin: Kıyamet Mührü. uTur 0: silah başın üstündeyken toplanan ince çember. uTur 1: vuruşta yarılıp dışa koşan katmanlar. */
const KD_ZH_MUHUR_FS=`uniform float uTur;
 void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;vec2 d=p/max(r,.001);float k=uAge,a=n2(d*5.+uSeed+p*2.)*.5+n2(d*15.+uSeed+p*5.-k*2.)*.5,in_=n2(d*42.+uSeed+p*7.);
  if(uTur<.5){float R=.88-.10*k,ac=smoothstep(0.,.30,k),son=1.-smoothstep(.86,1.,k),h=exp(-pow((r-R)/.012,2.)),h2_=exp(-pow((r-R*.90)/.007,2.))*smoothstep(.35,.6,a),cek=smoothstep(.55,.85,n2(d*24.+uSeed))*exp(-pow((r-R*(1.-fract(k*1.6+a)*.75))/.09,2.));
   float g=(h*.95+h2_*.7+cek*.55*k+exp(-abs(r-R)*16.)*.22)*ac*son*uGuc*(.6+.7*k);gl_FragColor=vec4(mix(uBase,uCore,h*.6)*g*1.2,min(.6,g*.45));return;}
  float son=1.-smoothstep(.50,1.,k),oz=exp(-r*r*(40.+60.*k))*(1.-smoothstep(.10,.55,k)),top=0.,ek=0.;
  for(int j=0;j<4;j++){float f=float(j);if(f>uKat+.6)break;float q=max(0.,k-f*.115)/(1.-f*.115);if(q<=0.)continue;float Rj=(.97-.05*f)*(1.-pow(1.-min(1.,q*1.65),2.5)),w=cep(r,Rj+(a-.5)*.035,.017,.075+.02*f)*(.50+.70*in_)*(1.-smoothstep(.42,1.,q));top+=w/(1.+.42*f);if(j==1||j==3)ek+=w;}
  float R=.95*(1.-pow(1.-min(1.,k*1.6),2.3)),dal=smoothstep(.46,.78,a)*(.5+.7*in_)*smoothstep(.08,.26,r)*(1.-smoothstep(R*(.62+.45*a)-.12,R*(.62+.45*a),r)),kor=exp(-r*2.)*.42*a*step(r,R);
  float g=(top*.95+dal*(.46+.075*uKat)+kor)*son+oz*1.0;vec3 c=mix(uBase,uHi,smoothstep(.20,.70,r+(a-.5)*.25));c=mix(c,uEk,clamp(ek*.7,0.,.8));c=mix(c,uCore,clamp(oz*.85+top*(.24+.12*uKat)*a*(1.-k),0.,1.));g*=uGuc;gl_FragColor=vec4(c*min(1.12,g*.90),min(.82,g*.62));}`;
/* Göğüs çekirdeği: beyaz öz, sıcak iç enerji, düzensiz uzun ışınlar. Kollar açılırken bir kez patlar. */
const KD_ZH_GOGUS_FS=`
 void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;vec2 d=p/max(r,.001);float k=uAge,ac=1.-pow(1.-min(1.,k*4.),3.),son=1.-smoothstep(.30,1.,k),t=n2(d*4.3+uSeed)*.45+n2(d*12.+uSeed)*.35+n2(d*31.+uSeed)*.20,son2=pow(1.-k,1.6);
  float isin=pow(smoothstep(.40,.80,t),1.5)*exp(-r*(4.6-2.6*t)/max(.05,ac))*smoothstep(.02,.12,r),oz=exp(-r*r*(90.+260.*k)),ic=exp(-r*r*(15.+30.*k))*(.55+.7*n2(p*7.-k*3.)),R=.92*ac,hal=exp(-pow((r-R)/.09,2.))*.16*(1.-ac*.8)*t*t*2.,yil=exp(-abs(p.x)*46.)*exp(-abs(p.y)*3.6)+exp(-abs(p.y)*52.)*exp(-abs(p.x)*4.6);
  float g=(isin*(1.25+.25*uKat)+hal)*son+ic*.95*son+(oz*1.6+yil*.55)*son2;vec3 c=mix(uBase,uHi,smoothstep(.10,.34,r));c=mix(c,uCore,clamp(oz+yil*.8+ic*.25,0.,1.));g*=uGuc;gl_FragColor=vec4(c*min(1.8,g*1.2),min(.72,g*.46));}`;
/* Bedeni saran akım: yerden yükselen yarı saydam dalgalar. Kenarlarda yoğun, önde seyrektir; bedeni örtmez. */
const KD_ZH_AKIM_FS=`uniform float uVur;varying float vK;
 void main(){float x=abs(vUv.x*2.-1.),y=vUv.y,k=uAge,f=n2(vec2(x*5.+uSeed,y*2.-k*7.))*.58+n2(vec2(x*13.,y*4.6-k*12.+uSeed))*.42,tel=pow(1.-abs(2.*n2(vec2(x*8.+uSeed*2.,y*1.5-k*8.))-1.),5.),pat=exp(-pow((k-uVur)/.12,2.));
  float yuk=mix(.30,1.,smoothstep(0.,uVur,k)),al=(smoothstep(.44,.80,f)*.62+tel*.75)*smoothstep(0.,.07,y)*(1.-smoothstep(yuk*.45,yuk,y+(f-.5)*.35))*(.22+1.15*vK*(1.-smoothstep(.62,.97,vK)))*smoothstep(0.,.14,k)*(1.-smoothstep(uVur+.10,1.,k))*(.65+.8*pat)*uGuc;
  vec3 c=mix(uBase,uHi,clamp(y*.9+tel*.35,0.,1.));c=mix(c,uCore,tel*pat*.6);gl_FragColor=vec4(c*al*1.15,al*.36);}`;
const KD_ZH_AKIM_VS='varying vec2 vUv;varying float vK;void main(){vUv=uv;vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vK=1.-abs(dot(n,normalize(-m.xyz)));gl_Position=projectionMatrix*m;}';
const KD_CE_AKIM_GEO=(()=>{const g=new THREE.CylinderGeometry(.44,.80,2.25,28,1,true);g.translate(0,1.12,0);return g})();
/* Alçak taç: zemin cephesinin üstünde kısa süre yükselen kenar. Boyu düşüktür; karakteri ve düşmanı saklamaz. */
const KD_ZH_TAC_FS=`varying float vK;
 void main(){float x=abs(vUv.x*2.-1.),y=vUv.y,k=uAge,f=n2(vec2(x*16.+uSeed,y*1.6-k*3.))*.5+n2(vec2(x*44.,y*3.-k*5.+uSeed))*.5,u=y+(f-.5)*.8,al=smoothstep(.40,.74,f)*(1.-smoothstep(.12,.92,u))*(1.-smoothstep(.25,1.,k))*(.35+.8*vK)*uGuc*yak();vec3 c=mix(uHi,uEk,smoothstep(.1,.8,y));c=mix(c,uCore,(1.-smoothstep(0.,.22,y))*(1.-k)*.7);gl_FragColor=vec4(c*min(1.22,al*1.2),min(.62,al*.40));}`;
const KD_ZH_TAC_GEO=(()=>{const g=new THREE.CylinderGeometry(1.10,1,1,40,1,true);g.translate(0,.5,0);return g})();
/* Dağ Yaran'ın bir patlaması: ışık çekirdeği, enerji tabanı, yukarı koşan yarı saydam ışınlar. */
const KD_ZH_SUTUN_FS=`
 void main(){float k=uAge,y=vUv.y,x=(vUv.x-.5)*2.,yuk=1.-pow(1.-min(1.,k*3.6),3.),u=y/max(.03,yuk);if(u>1.)discard;float son=1.-smoothstep(.38,1.,k),en=mix(.80,.34,pow(u,.55))*(1.-.40*k);
  float t1=pow(1.-abs(2.*n2(vec2(x*5.5+uSeed,y*1.1-k*4.))-1.),4.),t2=pow(1.-abs(2.*n2(vec2(x*13.+uSeed*3.,y*2.-k*8.))-1.),4.),sar=n2(vec2(x*4.-uSeed,y*4.-k*8.)),d=abs(x+(n2(vec2(y*3.-k*5.,uSeed))-.5)*.22*u)/en;
  float gov=1.-smoothstep(.30,1.,d+(sar-.5)*.7),oz=exp(-d*d*11.)*(1.-smoothstep(.05,.85,u)),tab=exp(-y*9.)*exp(-x*x*3.4),tep=1.-smoothstep(.40,1.,u+(t1-.5)*.35);
  float g=((gov*(.24+.42*sar)+gov*(t1*.95+t2*(.45+.20*uKat)))*tep+oz*.95+tab*1.1)*son;vec3 c=mix(uBase,uHi,smoothstep(.06,.46,u));c=mix(c,uEk,t2*.55*smoothstep(.2,.7,u));c=mix(c,uCore,clamp(oz*.9+tab*.75*(1.-k)+t1*gov*tep*(.16+.10*uKat)*(1.-u),0.,1.));g*=uGuc*yak();gl_FragColor=vec4(c*min(1.44,g*1.12),min(.66,g*.42));}`;
/* Zemin: patlamanın tabanı ile patlamalar arasındaki ışıklı yol. */
const KD_ZH_TABAN_FS=`
 void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;vec2 d=p/max(r,.001);float k=uAge,t=n2(d*6.+uSeed)*.5+n2(d*20.+uSeed)*.5,R=.90*(1.-pow(1.-min(1.,k*2.4),2.6)),son=1.-smoothstep(.40,1.,k),isin=smoothstep(.42,.78,t)*smoothstep(.06,.22,r)*(1.-smoothstep(R*(.55+.55*t)-.10,R*(.55+.55*t),r)),on=cep(r,R,.030,.12)*(.4+.8*t),oz=exp(-r*r*9.)*(1.-smoothstep(.15,.75,k));
  float g=((isin*1.05+on*.85)*son+oz*1.15)*uGuc;vec3 c=mix(uBase,uEk,smoothstep(.35,.9,r)*.6);c=mix(c,uCore,clamp(oz*1.1,0.,1.));gl_FragColor=vec4(c*min(1.2,g*1.0),min(.75,g*.55));}`;
const KD_ZH_YOL_FS=`
 void main(){float u=vUv.x,v=(vUv.y-.5)*2.,k=uAge,on=min(1.,k*2.6),t=n2(vec2(u*9.+uSeed,v*2.))*.5+n2(vec2(u*26.-k*7.,v*6.+uSeed))*.5,d=abs(v+(n2(vec2(u*7.,uSeed))-.5)*.5);float hat=exp(-d*d*34.)*(.55+.7*t),sac=smoothstep(.48,.82,t)*exp(-d*3.2)*.55,cep_=exp(-pow((u-on)/.05,2.))*exp(-d*2.4);
  float g=((hat+sac)*step(u,on)*(1.-smoothstep(.30,1.,k-u*.12))+cep_*.7*(1.-smoothstep(.34,.45,k)))*smoothstep(0.,.05,u)*(1.-smoothstep(.90,1.,u))*uGuc;vec3 c=mix(uBase,uCore,clamp(hat*.6*(1.-k),0.,1.));gl_FragColor=vec4(c*g*1.2,min(.6,g*.42));}`;
/* Ruh Parçalayan: silahın yayından doğan, ilerledikçe açılan kavisli enerji yüzeyi.
   uYay yarı açı, uEg çapraz eğim, uYuk dalganın kabarması, uKuy kuyruk boyu, uBul dış bulut payı. */
const KD_ZH_DALGA_GEO=(()=>{const P3=[],U=[],I=[],n=44,m=9;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){P3.push(0,0,0);U.push(i/n,j/m);if(i<n&&j<m){const k=i*(m+1)+j;I.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P3,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g})();
const KD_ZH_DALGA_VS=`varying vec2 vUv;varying float vE;uniform float uAge,uL,uR0,uYay,uEg,uYuk,uKuy,uYol;void main(){vUv=uv;float e=1.-pow(1.-min(1.,uAge/uYol),1.8),w=(uv.x-.5)*2.,th=w*uYay,ku=pow(max(0.,cos(w*1.5708)),.55),R=mix(uR0,uL,e)*(1.-.07*w*w),r=max(.35,R-uv.y*uKuy*(.30+.70*e)*(.35+.65*ku));vE=e;
 float eg=sin(th)*r*uEg;eg=eg<0.?eg*.30:eg;float y=eg+uYuk*(1.-pow(1.-uv.y,1.7))*(.40+.60*e)*ku-.62*(1.-uv.y)*ku+.10*sin(w*7.+uAge*9.)*uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(sin(th)*r,max(-.95,y),cos(th)*r,1.);}`;
const KD_ZH_DALGA_FS=`varying float vE;uniform float uBul,uYol;
 void main(){float u=vUv.x,v=vUv.y,k=uAge,uc=pow(max(0.,sin(3.14159*u)),.60),ac=smoothstep(0.,.28,k*9.-(1.-u)),son=1.-smoothstep(uYol*.80,1.,k);
  float ip=pow(1.-abs(2.*n2(vec2(u*17.+uSeed,v*1.4-k*3.2))-1.),4.),ip2=pow(1.-abs(2.*n2(vec2(u*41.+uSeed,v*2.2-k*5.5))-1.),4.),bul=n2(vec2(u*6.+uSeed,v*2.6-k*2.4))*.6+n2(vec2(u*14.,v*5.-k*4.))*.4;
  float on=exp(-pow(v/.045,2.)),cek=exp(-pow(abs(v-.060)/.026,2.)),ar=pow(1.-v,1.25);float govde=ar*(.20+.55*smoothstep(.30,.80,bul)),tel=ar*(ip*.85+ip2*(.30+.14*uKat));
  float er=smoothstep(uYol*.85,1.,k),g=mix(on*.55+cek*.95+govde*1.08+tel*1.05,ar*smoothstep(.28,.85,bul)*.55,uBul)*uc*ac*son*(1.-smoothstep(0.,.6,er+(bul-.5)*.8))*uGuc*yak();
  vec3 c=mix(uBase,uHi,clamp(ip2*.55+smoothstep(.45,.85,bul)*.45,0.,1.));c=mix(c,uEk,clamp(ip*.45*(1.-v),0.,1.)*(1.-uBul));c=mix(c,uCore,clamp((cek*.85+on*(.22+.15*uKat)*(.5+.5*ip2))*(1.-uBul),0.,1.));gl_FragColor=vec4(c*min(1.25,g*1.02),min(.68,g*.42));}`;
function kdZhDalga(C,x,y,z,dir,L,om,o={}){const m=new THREE.Mesh(KD_ZH_DALGA_GEO,kdZhMalz(C,KD_ZH_DALGA_FS,{uL:{value:L},uR0:{value:1.5},uYay:{value:o.yay||.80},uEg:{value:o.eg||0},uYuk:{value:o.yuk??.55},uKuy:{value:o.kuy||2.6},uYol:{value:.52},uBul:{value:o.bul||0},uGuc:{value:C.k.guc*(o.guc||1)}},KD_ZH_DALGA_VS));
 const gx=x+Math.sin(dir)*L,gz=z+Math.cos(dir)*L,eg=Math.atan2(gY(gx,gz)-gY(x,z),L);// yokuşta toprağa girmez, inişte havada kalmaz
 m.position.set(x,y,z);m.rotation.set(-Math.max(-.6,Math.min(.6,eg)),dir,0,'YXZ');m.frustumCulled=false;m.renderOrder=o.bul?6:7;return kdFxAdd(m,om,false,null,{priority:o.on??4,delay:o.gec||0})}
/* Temas parlaması: kırık çizgili yıldız ve dışa açılan ince halka. */
const KD_ZH_TEMAS_FS=`
 void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;vec2 d=p/max(r,.001);float k=uAge,t=n2(d*6.+uSeed)*.5+n2(d*17.+uSeed)*.5,ac=1.-pow(1.-min(1.,k*3.),3.),son=pow(1.-k,1.5),isin=pow(smoothstep(.42,.78,t),1.3)*exp(-r*(5.2-3.*t)/max(.06,ac))*1.35,oz=exp(-r*r*(34.+90.*k)),h=exp(-pow((r-.80*ac)/.035,2.))*(.25+.9*t)*step(.5,uKat)*(1.-ac*.6);
  float g=(isin+oz*1.5+h*.8)*son*uGuc;vec3 c=mix(uBase,uHi,smoothstep(.15,.55,r));c=mix(c,uCore,clamp(oz*1.3+isin*.3,0.,1.));gl_FragColor=vec4(c*min(1.8,g*1.2),min(.7,g*.45));}`;
/* Parçacık: tek çizim. yön verilirse koni, verilmezse her yana; dus yer çekimi (eksi ise yükselir). */
const KD_ZH_ZERRE_VS='attribute vec3 aYon;attribute vec3 aBil;uniform float uAge,uPix,uDus;varying float vA,vS;void main(){float t=clamp((uAge-aBil.z)/(1.-aBil.z),0.,1.),e=1.-pow(1.-t,2.3);vec3 q=position+aYon*e;q.y-=uDus*t*t;vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(aBil.x*uPix/max(1.,-m.z)*(1.-.55*t),1.,42.);vS=aBil.y;vA=step(.0001,t)*smoothstep(0.,.08,t)*pow(1.-t,1.2)*(.62+.38*sin(t*34.+vS*30.));}';
const KD_ZH_ZERRE_FS='uniform vec3 uBase,uHi,uCore;uniform float uGuc;varying float vA,vS;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);if(r>1.)discard;float c=exp(-r*r*16.),h=exp(-r*r*4.2),y=exp(-abs(q.x)*11.)*exp(-abs(q.y)*2.4)+exp(-abs(q.y)*11.)*exp(-abs(q.x)*2.4);vec3 k=mix(uBase,uHi,step(.5,vS));gl_FragColor=vec4(mix(k,uCore,c),min(1.,(c*.9+h*.26+y*.45*step(.8,vS))*vA*uGuc));}';
function kdZhZerre(C,x,y,z,n,o={}){n=Math.max(6,Math.round(n*C.k.adet*(VQ()<.6?.55:1)));const A=[],B=[],D=[],r=o.r||.2,hiz=o.hiz||1.4,dir=o.yon;for(let i=0;i<n;i++){const a=dir===undefined?Math.random()*6.283:dir+(Math.random()-.5)*2*(o.yay||.7),w=Math.random(),h=hiz*(.35+.65*w),u=o.yukari?(.5+.5*Math.random())*o.yukari:(Math.random()-.35)*hiz*.5,b=r*(.3+.7*Math.random()),yy=o.boydan?Math.random()*o.boydan:(Math.random()-.5)*.2;A.push(Math.sin(a)*b,yy,Math.cos(a)*b);B.push(Math.sin(a)*h,u,Math.cos(a)*h);D.push((.05+.10*Math.random())*(o.iri||1),Math.random(),Math.random()*(o.dag||.12))}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));g.setAttribute('aYon',new THREE.Float32BufferAttribute(B,3));g.setAttribute('aBil',new THREE.Float32BufferAttribute(D,3));
 const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{uAge:{value:0},uDus:{value:o.dus??.6},uPix:{value:innerHeight*.9*(renderer.getPixelRatio?.()||1)},uGuc:{value:Math.min(1.1,.7+.3*C.k.guc)},uBase:{value:new THREE.Color(C.r[1])},uHi:{value:new THREE.Color(o.renk??C.r[2])},uCore:{value:new THREE.Color(C.r[0])}},vertexShader:KD_ZH_ZERRE_VS,fragmentShader:KD_ZH_ZERRE_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
 m.position.set(x,y,z);m.frustumCulled=false;m.renderOrder=7;return kdFxAdd(m,o.om||.7,true,null,{priority:1,delay:o.gec||0})}
const kdZhTemas=(C,x,y,z,boy,om=.30,gec=0)=>kdZhKare(C,KD_ZH_TEMAS_FS,x,y,z,boy,boy,om,gec,{},null,false,3);
const kdZhTac=(C,x,z,r0,r1,boy,om,gec=0)=>{const y0=gY(x,z);if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>Math.abs(gY(x+a*r1,z+b*r1)-y0)>.38))return;// yamaçta havada kalmasın
 const m=new THREE.Mesh(KD_ZH_TAC_GEO,kdZhMalz(C,KD_ZH_TAC_FS,{},KD_ZH_AKIM_VS));m.position.set(x,gY(x,z)-.12,z);m.renderOrder=5;kdFxAdd(m,om,false,(o,k)=>{const r=r0+(r1-r0)*(1-(1-k)**2.4);o.scale.set(r,boy*(.45+.55*Math.min(1,k*4)),r)},{priority:2,delay:gec})};
function kdZhSerit(C,x,z,dir,L,w,om){const m=new THREE.Mesh(kdCeSerit(x,z,dir,L,w),kdZhMalz(C,KD_ZH_YOL_FS,{},KD_FX_VS,1));m.position.set(x,0,z);m.renderOrder=4;kdFxAdd(m,om,true,null,{priority:2})}
// Kırık hatlar (Kıyamet Mührü) ve yerden kopan taş.
const KD_CE_GLSL=`${KD_DEV_GURULTU}
 float kir(float x,float s){float i=floor(x);return mix(h2(vec2(i,s)),h2(vec2(i+1.,s)),fract(x));}
 vec2 vor(vec2 p){vec2 n=floor(p),f=fract(p);float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),o=vec2(h2(n+g),h2(n+g+17.3));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b);}`;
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
const kdCatlakMalz=(C,u)=>{const m=kdDevMalz({base:new THREE.Color(C.r[1]),hi:new THREE.Color(C.r[2])},KD_FX_VS,KD_CE_CATLAK_FS,{uCore:{value:new THREE.Color(C.r[0])},...u});m.polygonOffset=true;m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-12;return m};
function kdCeSerit(x,z,dir,L,w,yuk=.07){
 const n=VQ()<.6?18:30,m=5,P3=[],U=[],I=[],sx=Math.sin(dir),sz=Math.cos(dir);for(let a=0;a<=n;a++)for(let b=0;b<=m;b++){const u=a/n,v=b/m,o=(v-.5)*w,X=sx*u*L+sz*o,Z=sz*u*L-sx*o;P3.push(X,gY(x+X,z+Z)+yuk,Z);U.push(u,v);if(a<n&&b<m){const k=a*(m+1)+b;I.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P3,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g}
function kdCeCatlak(C,x,z,r,om,gec=0,guc=1){const m=new THREE.Mesh(kdCeSerili(x,z,r),kdCatlakMalz(C,{uTur:{value:0},uSeed:{value:Math.random()*30},uGuc:{value:guc*C.k.guc*1.15},uBoy:{value:1}}));m.position.set(x,.075,z);m.renderOrder=3;kdFxAdd(m,om,true,null,{priority:3,delay:gec})}
const KD_CE_TAS_GEO=(()=>{const g=new THREE.IcosahedronGeometry(1,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.78+.42*Math.abs(Math.sin(x*7.1+y*13.7+z*5.3));p.setXYZ(i,x*k,y*k*.8,z*k)}g.computeVertexNormals();return g})();
const KD_CE_TAS_VS='attribute vec4 aB,aV,aE;varying vec3 vN;varying float vI,vA;uniform float uAge,uOm;void main(){float t=max(0.,uAge*uOm-aE.w),y=aB.y+aV.y*t-5.6*t*t,tt=t;float dus=(aV.y+sqrt(max(0.,aV.y*aV.y+22.4*max(0.,aB.y-aE.z))))/11.2;if(t>dus){tt=dus;y=aE.z;}float a=aV.w*tt,c=cos(a),s=sin(a);vec3 q=position*aB.w;q=vec3(q.x*c-q.y*s,q.x*s+q.y*c,q.z);float d=a*.7;q=vec3(q.x*cos(d)-q.z*sin(d),q.y,q.x*sin(d)+q.z*cos(d));vec3 n=normal;n=vec3(n.x*c-n.y*s,n.x*s+n.y*c,n.z);n=vec3(n.x*cos(d)-n.z*sin(d),n.y,n.x*sin(d)+n.z*cos(d));vN=n;float son=1.-smoothstep(.78,1.,uAge);q*=step(.0001,t)*son;vI=exp(-t*3.2);vA=step(.0001,t);vec4 w=modelMatrix*vec4(aB.x+aV.x*tt+q.x,y+q.y,aB.z+aV.z*tt+q.z,1.);gl_Position=projectionMatrix*viewMatrix*w;}';
const KD_CE_TAS_FS='varying vec3 vN;varying float vI,vA;uniform vec3 uBase,uHi,uTas;uniform float uIsik;void main(){if(vA<.5)discard;vec3 n=normalize(vN);float d=max(0.,dot(n,normalize(vec3(.4,.8,.35))))*.75+.30;vec3 c=uTas*d*uIsik;c+=mix(uBase,uHi,vI)*pow(max(0.,-n.y*.5+.5),2.)*vI*.9;gl_FragColor=vec4(pow(c,vec3(.62)),1.);}';
function kdCeTas(C,x,z,n,r,guc=1,gec=0,dir=null,L=0){
 n=Math.max(4,Math.round(n*(VQ()<.6?.55:1)));const g=new THREE.InstancedBufferGeometry(),s=KD_CE_TAS_GEO,B=[],V_=[],E_=[],y0=gY(x,z);g.setAttribute('position',s.attributes.position);g.setAttribute('normal',s.attributes.normal);
 for(let i=0;i<n;i++){let X,Z,ax,az,t0=0;if(dir===null){const a=i/n*6.283+Math.random()*.7,d=r*(.15+.65*Math.random());X=Math.sin(a)*d;Z=Math.cos(a)*d;ax=Math.sin(a);az=Math.cos(a)}else{const u=Math.random(),o=(Math.random()-.5)*r,q=o>=0?1:-1;X=Math.sin(dir)*u*L+Math.cos(dir)*o;Z=Math.cos(dir)*u*L-Math.sin(dir)*o;ax=Math.cos(dir)*q;az=-Math.sin(dir)*q;t0=u*L/26}
  const h=gY(x+X,z+Z)-y0,b=(.030+.085*Math.random()**2.4)*guc**.5,v=(.5+1.1*Math.random())*guc;B.push(X,h,Z,b);V_.push(ax*v,(2.3+2.4*Math.random())*guc**.6,az*v,(Math.random()-.5)*16);E_.push(0,0,h+b*.3,t0+Math.random()*.05)}
 g.setAttribute('aB',new THREE.InstancedBufferAttribute(new Float32Array(B),4));g.setAttribute('aV',new THREE.InstancedBufferAttribute(new Float32Array(V_),4));g.setAttribute('aE',new THREE.InstancedBufferAttribute(new Float32Array(E_),4));g.instanceCount=n;
 const om=1.5,ton=/ayaz/i.test(typeof kdMapOf==='function'?String(kdMapOf(x,z)):'')?0x8a97a2:0x7a6a56,m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uAge:{value:0},uOm:{value:om},uBase:{value:new THREE.Color(C.r[1])},uHi:{value:new THREE.Color(C.r[2])},uTas:{value:new THREE.Color(ton)},uIsik:{value:.35+.65*Math.max(0,Math.min(1,(typeof sun!=='undefined'&&sun?.intensity||2)/2.5))}},vertexShader:KD_CE_TAS_VS,fragmentShader:KD_CE_TAS_FS}));
 m.position.set(x,y0,z);m.frustumCulled=false;kdFxAdd(m,om,true,null,{priority:1,delay:gec})}
/* Demir İrade sürerken omuz ve göğüs çevresinde ağır ağır yükselen kıvılcım. Bir oyuncu = bir çizim. */
// Persistent protection mark. One reusable draw, independent of the weapon rig.
let kdWard=null;
function kdWardTick(){
 const f=P.fx?.irade;
 if(!f||!(f.t>0)||dead||P.cls!=='war'||!me?.obj?.visible){
  kdWard?.removeFromParent();return
 }
 if(!kdWard){
  const geometry=new THREE.PlaneGeometry(2,2,8,8);
  geometry.rotateX(-Math.PI/2);
  const material=new THREE.ShaderMaterial({
   uniforms:{wardBase:{value:new THREE.Color()},wardEdge:{value:new THREE.Color()},wardTime:{value:0},wardRank:{value:0},wardAlpha:{value:0}},
   transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
   vertexShader:`varying vec2 wardUv;
    void main(){wardUv=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 wardUv;
    uniform vec3 wardBase,wardEdge;uniform float wardTime,wardRank,wardAlpha;
    float band(float d,float w,float aa){return 1.-smoothstep(w,w+aa,abs(d));}
    void main(){
     float r=length(wardUv),aa=max(.006,fwidth(r));
     float a=atan(wardUv.y,wardUv.x+.00001)-wardTime*.38;
     float seam=1.-smoothstep(.018,.075,abs(sin(a*.5)));
     float rim=band(r-.845,.013,aa);
     float inner=band(r-.736,.006,aa)*( .4+.6*smoothstep(-.7,.4,cos(6.*a)));
     float glow=exp(-abs(r-.84)*18.)*(.78+.16*sin(3.*a+wardTime*2.));
     float flecks=band(r-.79,.025,aa)*smoothstep(.94,1.,cos(16.*a))*.18*wardRank;
     float light=(rim*.75+inner*.55+glow*.58+flecks)*(1.-seam*.85);
     vec3 col=mix(wardBase,wardEdge,.32*rim+.22*inner+.36*flecks);
     gl_FragColor=vec4(col,clamp(light,0.,1.)*wardAlpha);
     #include <colorspace_fragment>
    }`
  });
  kdWard=new THREE.Mesh(geometry,material);kdWard.name='kd_irade_guard';kdWard.renderOrder=1;
 }
 if(!kdWard.parent)scene.add(kdWard);
 const rank=kdSkillRank(f.lv||1),u=kdWard.material.uniforms,pos=me.obj.position;
 u.wardBase.value.setHex(rank.base);u.wardEdge.value.setHex(rank.hi);
 u.wardRank.value=rank.index;u.wardTime.value=now;
 u.wardAlpha.value=(.65+.10*rank.index)*Math.min(1,f.t*4);
 const radius=1.04+.075*rank.index;
 kdWard.scale.set(radius,1,radius);
 const last=kdWard.position;
 if(last.x!==pos.x||last.z!==pos.z||last.y===0||kdWard.userData.rank!==rank.index){
  const h=gY(pos.x,pos.z),p=kdWard.geometry.attributes.position;
  last.set(pos.x,h+.045,pos.z);kdWard.userData.rank=rank.index;
  for(let i=0;i<p.count;i++)p.setY(i,clamp(gY(pos.x+p.getX(i)*radius,pos.z+p.getZ(i)*radius)-h,-.5,.5));
  p.needsUpdate=true
 }
}
const KD_IRADE_AURALAR=[],KD_IRADE_N=[10,16,24,34];
function kdIradeAura(dt,actor){
 let a=actor.kdIradeAura;const f=P.fx?.irade,ac=f?.t>0&&!dead&&P.cls==='war'&&actor.obj.visible&&camera.position.distanceTo(actor.obj.position)<34;
 if(!a){if(!ac)return;const K=['LeftArm','RightArm','LeftShoulder','RightShoulder','Spine2','Spine1'].map(n=>kdRigBone(actor.obj,n));if(K.some(b=>!b))return;const n=KD_IRADE_N[3],g=new THREE.BufferGeometry();for(const [k,c] of [['position',3],['aYas',1],['aBoy',1]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*c),c).setUsage(THREE.DynamicDrawUsage));
  const o=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{uPix:{value:1},uGuc:{value:0},uBase:{value:new THREE.Color()},uHi:{value:new THREE.Color()}},vertexShader:KD_OFKE_AURA_VS,fragmentShader:KD_OFKE_AURA_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));o.name='kd_irade_aura';o.frustumCulled=false;o.renderOrder=6;a=actor.kdIradeAura={o,K,guc:0,z:Array.from({length:n},(_,i)=>({t:1+i/n,om:1,v:0,h:0}))};KD_IRADE_AURALAR.push([a,actor])}
 a.son=now;a.guc=Math.max(0,Math.min(1,a.guc+(ac?dt*2.2:-dt*2)));if(a.guc<=0){a.o.removeFromParent();return}if(!a.o.parent)scene.add(a.o);if(f)a.lv=f.lv;const r=kdSkillRank(a.lv||1),n=Math.round(KD_IRADE_N[r.index]*(VQ()<.6?.6:1)),A=a.o.geometry.attributes,u=a.o.material.uniforms,v=kdOfkeV[0];
 for(let j=0;j<n;j++){const q=a.z[j];q.t+=dt/q.om;if(q.t>=1){if(!ac){A.aYas.setX(j,1);continue}q.t=q.t>1.9?Math.random():0;q.om=.9+.7*Math.random();a.K[j%6].getWorldPosition(v);const h=Math.random()*6.283,w=.09+.06*Math.random();A.position.setXYZ(j,v.x+Math.sin(h)*w,v.y+.02,v.z+Math.cos(h)*w);q.h=h;q.v=.22+.22*Math.random();A.aBoy.setX(j,.075+.06*Math.random()+.014*r.index)}
  A.position.setXYZ(j,A.position.getX(j)+Math.sin(q.h+q.t*3)*.05*dt,A.position.getY(j)+q.v*dt,A.position.getZ(j)+Math.cos(q.h+q.t*3)*.05*dt);A.aYas.setX(j,q.t)}
 a.o.geometry.setDrawRange(0,n);for(const k in A)A[k].needsUpdate=true;u.uPix.value=innerHeight*.9*(renderer.getPixelRatio?.()||1);u.uGuc.value=a.guc*(.62+.12*r.index);u.uBase.value.setHex(r.base);u.uHi.value.setHex(r.hi)}
{const o=update;let t=0;update=function(dt){o(dt);kdWardTick();if((t+=dt)<1)return;t=0;for(let i=KD_IRADE_AURALAR.length-1;i>=0;i--){const [a,c]=KD_IRADE_AURALAR[i];if(now-a.son>1.5){a.o.removeFromParent();a.o.geometry.dispose();a.o.material.dispose();c.kdIradeAura=null;KD_IRADE_AURALAR.splice(i,1)}}}}


/* ---- her becerinin görünüşü: tek olay, bütün istemcilerde aynı çizilir ---- */
const kdCeBas=(a,k=.7)=>{const h=a?.kdCe?.h;return h?h.localToWorld(new THREE.Vector3(0,h.userData.bladeStart+(h.userData.bladeEnd-h.userData.bladeStart)*k,0)):new THREE.Vector3(P.x,P.y+1.2,P.z)};
const KD_ZH_PATLA=[[.05,0],[.47,.13],[.89,.26]];// Dağ Yaran: uzunluk payı, gecikme
const kdZhGogus=(a,x,y,z)=>{const b=a?.obj&&kdRigBone(a.obj,'Spine2');return b?b.getWorldPosition(new THREE.Vector3()):new THREE.Vector3(x,y+1.35,z)};
function kdCeFx(ad,lv,x,y,z,dir=0,a=0,b=0){
 if(![lv,x,y,z,dir,a,b].every(Number.isFinite))return;const kimin=ad==='temas'?KD_ZH_SIRA[a|0]:ad==='topla'?KD_ZH_SIRA[dir|0]:ad==='halka'?'irade':ad==='cember'?'muhur':ad,ben=me;if(!KD_ZH_SIRA.includes(kimin))return;
 const C=kdZhRenk(lv),i=C.i,k=C.k,uz=kdZhUzak(x,z),sx=Math.sin(dir),sz=Math.cos(dir);if(ben&&ad!=='temas'){ben.kdCeLv=lv;ben.kdCeAd=kimin}if(uz>2)return;
 if(ad==='topla'){if(uz>1)return;const iz=o=>{if(ben?.kdCe)o.position.copy(kdCeBas(ben,.78))};kdCekFx(C.r2,x,y,z,Math.round((16+10*i)*k.adet),.85+.2*i,a||.34,0,iz);if(i>1&&!uz)kdCekFx([C.r[2],C.r[0]],x,y,z,Math.round(18*k.adet),1.35+.2*i,(a||.34)*.9,.06,iz);return}
 if(ad==='halka'){ // a: patlamaya kalan süre
  const om=a+1.0+.12*i,v=a/om;kdZhYer(C,KD_ZH_HALKA_FS,x,z,1.55*(.9+.12*i),om,0,{uVur:{value:v},uGuc:{value:.55+.45*k.guc}});if(uz>1)return;
  const m=new THREE.Mesh(KD_CE_AKIM_GEO,kdZhMalz(C,KD_ZH_AKIM_FS,{uVur:{value:v}},KD_ZH_AKIM_VS));m.position.set(x,y,z);m.scale.setScalar(.92+.07*i);m.renderOrder=6;kdFxAdd(m,om,false,o=>{const p=ben?.obj?.position;if(p)o.position.copy(p)},{priority:3});
  if(!uz){const iz=o=>{o.position.copy(kdZhGogus(ben,x,y,z))};kdCekFx(C.r2,x,y+1.3,z,Math.round(26*k.adet)+8,1.15+.15*i,Math.max(.2,a-.06),.04,iz)}return}
 if(ad==='irade'){
  const g=kdZhGogus(ben,x,y,z),yan=new THREE.Vector3(Math.cos(dir),0,-Math.sin(dir)),on=.24;
  kdZhKare(C,KD_ZH_GOGUS_FS,g.x,g.y,g.z,3.3*k.boy,3.3*k.boy,.62+.08*i,0,{},o=>{const p=kdZhGogus(ben,x,y,z),v=camera.position.clone().sub(p).normalize();o.position.copy(p).addScaledVector(v,on)},false,5);
  if(uz>1)return;const parilti=KD_RANK_GLOW[i].s;for(const q of [-1,1]){kdYildizFx(parilti,g.x+yan.x*q*.86,g.y+.02,g.z+yan.z*q*.86,(.62+.24*i),.46,.02);if(i>1)kdYildizFx(parilti,g.x+yan.x*q*.62,g.y-.72,g.z+yan.z*q*.62,.42+.12*i,.42,.12)}
  if(!uz){kdZhZerre(C,g.x,g.y,g.z,22,{hiz:1.5+.35*i,om:.72,dus:-.15,r:.18,renk:C.r[2]});for(let q=0;q<1+i;q++){const h=q*2.4+dir;kdYildizFx(C.r[0],x+Math.sin(h)*.95,y+.55+.42*(q%4),z+Math.cos(h)*.95,.26+.05*i,.40,.10+.07*q)}}
  kdTozFx(x,y,z,4+i,.9,.6);lightBurst(g.x,g.y,g.z,C.r[1],5+3*i,.24);return}
 if(ad==='sarsinti'){
  const r=a*(.94+.05*i);kdZhYer(C,KD_ZH_BASMA_FS,x,z,r,.74+.09*i,0,{},5);if(uz>1)return;kdZhTemas(C,x,y+.22,z,1.7*k.boy,.26);kdZhTac(C,x,z,r*.16,r*.66,.42+.13*i,.42);kdTozFx(x,y,z,6+2*i,r*.40,.85);
  if(i>1)kdZhTac(C,x,z,r*.12,r*.46,.62+.12*i,.50,.10);if(!uz){kdCeTas(C,x,z,8+6*i,r*.42,.55+.09*i);if(i>0)kdZhZerre(C,x,y+.12,z,24,{hiz:r*.62,yukari:.55,dus:.75,r:.35,om:.62})}
  lightBurst(x,y+.7,z,C.r[1],6+3*i,.22);return}
 if(ad==='yaran'){ // a: uzunluk, b: genişlik
  kdZhSerit(C,x,z,dir,a,b*.72,.62+.05*i);
  KD_ZH_PATLA.forEach(([u,gec],j)=>{const X=x+sx*a*u,Z=z+sz*a*u,Y=gY(X,Z),e=b*(.60+.05*j);kdZhYer(C,KD_ZH_TABAN_FS,X,Z,e*1.15*(.9+.08*i),.56+.05*i,gec,{},4);kdZhKare(C,KD_ZH_SUTUN_FS,X,Y-.08,Z,e*2.05*(.88+.11*i),(2.65+.36*i)*(1+.10*j),.54+.05*i,gec,{},null,true,5);
   if(uz>1)return;kdZhTemas(C,X,Y+.35,Z,1.35*k.boy,.24,gec);if(!uz){kdZhZerre(C,X,Y+.15,Z,14,{hiz:1.0,yukari:2.1+.3*i,dus:.5,r:e*.35,om:.66,gec});if(i>0)later(gec,()=>kdTozFx(X,Y,Z,3,.9,.6))}});
  if(!uz)kdCeTas(C,x,z,8+6*i,b*.36,.6+.08*i,0,dir,a*.9);kdTozFx(x,y,z,5+i,1,.75);lightBurst(x,y+.8,z,C.r[1],6+3*i,.24);return}
 if(ad==='ruh'){ // a: uzunluk. Köken silahın gerçek ağzıdır, yükseklik oradan okunur.
  const b_=kdCeBas(ben,.6),Y=Math.max(y+.85,Math.min(y+1.2,Number.isFinite(b_.y)?b_.y:y+1.1)),om=.80+.07*i,W=.80+.05*i,A2={...C,r:[C.r[0],C.r[2],C.r[1],C.r[3]]};
  kdZhDalga(C,x,Y,z,dir,a,om,{yay:W,eg:.16,yuk:2.0+.26*i,kuy:2.0+.25*i,guc:1.18,on:6});
  if(i>0)kdZhDalga(A2,x,Y+.05,z,dir,a*.97,om*.96,{yay:W*.94,eg:-.48,yuk:1.6+.18*i,kuy:1.7+.2*i,guc:1.08,gec:.035,on:5});
  if(i>1&&!uz)kdZhDalga(i===3?A2:C,x,Y+.1,z,dir,a*1.02,om,{yay:W*.82,eg:.74,yuk:1.0,kuy:1.4,guc:.85,gec:.06,on:4});
  if(i>2&&!uz){kdZhDalga(C,x,Y,z,dir,a*.80,om*1.1,{yay:W*.9,eg:-.12,yuk:1.7,kuy:1.8,guc:.85,gec:.13,on:4});kdZhDalga(C,x,Y+.1,z,dir,a*1.04,om*1.25,{yay:W*1.12,eg:.05,yuk:2.5,kuy:3.4,guc:.70,bul:1,gec:.02,on:3})}
  if(uz>1)return;kdZhSerit(C,x+sx*1.1,z+sz*1.1,dir,Math.max(1.5,a-1.1),1.6+.35*i,.60+.05*i);kdZhTemas(C,x+sx*1.6,Y,z+sz*1.6,1.7*k.boy,.24);
  if(!uz){kdZhZerre(C,x+sx*1.5,Y,z+sz*1.5,26,{yon:dir,yay:W,hiz:a*.80,dus:.35,r:.5,om:.80+.08*i,dag:.25,iri:1.15});if(i>1)kdZhZerre(A2,x+sx*2.4,Y,z+sz*2.4,16,{yon:dir,yay:W*1.2,hiz:a*.55,dus:-.25,r:1.1,om:1.05,gec:.10,dag:.4})}
  kdTozFx(x+sx*1.2,y,z+sz*1.2,4+i,1,.7);lightBurst(x+sx*2,Y,z+sz*2,C.r[1],8+4*i,.26);return}
 if(ad==='cember'){kdZhYer(C,KD_ZH_MUHUR_FS,x,z,a*.62,b,0,{uTur:{value:0}});return}
 if(ad==='muhur'){
  const r=a*(.98+.04*i);kdZhYer(C,KD_ZH_MUHUR_FS,x,z,r,.92+.12*i,0,{uTur:{value:1}},6);if(uz>1)return;kdCeCatlak(C,x,z,r*.44,1.35+.15*i,0,.8);kdZhTemas(C,x,y+.45,z,2.5*k.boy,.32);
  kdZhTac(C,x,z,r*.14,r*.58,.85+.20*i,.55);if(i>0)kdZhTac({...C,r:[C.r[0],C.r[2],C.r[3],C.r[1]]},x,z,r*.18,r*.80,.70+.14*i,.62,.12);if(i>2)kdZhTac(C,x,z,r*.2,r*.95,.60,.66,.26);
  kdTozFx(x,y,z,8+2*i,r*.34,.95);if(!uz){kdCeTas(C,x,z,12+8*i,r*.44,.85+.10*i);kdZhZerre(C,x,y+.1,z,34,{hiz:r*.42,yukari:2.2+.35*i,dus:.35,r:r*.22,om:1.0+.08*i,dag:.3,iri:1.15})}
  lightBurst(x,y+1,z,C.r[1],9+4*i,.30);return}
 if(ad==='temas'){if(uz>1)return;const agir=kimin==='ruh';kdZhTemas(C,x,y,z,(agir?1.75:1.05)*k.boy,agir?.36:.26);if(!uz)kdZhZerre(C,x,y,z,agir?16:9,{yon:dir,yay:1.1,hiz:1.0+.25*i,dus:.5,r:.1,om:.42})}
}
kdCeFx=kdWrap('cefx',kdCeFx);
// Yükleme ekranında bir kez derlenir; örnekler bırakılmaz, böylece ilk beceride program yeniden derlenmez.
if(typeof kdSavasIsit==='function'){const o=kdSavasIsit;let N=null;kdSavasIsit=function(){const L=o();if(P?.cls!=='war')return L;if(!N){N=[];const C=kdZhRenk(1),ek=(g,m)=>{const q=new THREE.Mesh(g,m);q.kdPaylas=true;q.frustumCulled=false;q.scale.setScalar(.05);N.push(q)};
  for(const [fs,u] of [[KD_ZH_HALKA_FS,{uVur:{value:.4}}],[KD_ZH_BASMA_FS],[KD_ZH_MUHUR_FS,{uTur:{value:1}}],[KD_ZH_TABAN_FS],[KD_ZH_YOL_FS]])ek(KD_KARE_GEO,kdZhMalz(C,fs,u||{},KD_FX_VS,1));for(const fs of [KD_ZH_GOGUS_FS,KD_ZH_SUTUN_FS,KD_ZH_TEMAS_FS])ek(KD_KARE_GEO,kdZhMalz(C,fs));
  ek(KD_CE_AKIM_GEO,kdZhMalz(C,KD_ZH_AKIM_FS,{uVur:{value:.4}},KD_ZH_AKIM_VS));ek(KD_ZH_TAC_GEO,kdZhMalz(C,KD_ZH_TAC_FS,{},KD_ZH_AKIM_VS));ek(KD_ZH_DALGA_GEO,kdZhMalz(C,KD_ZH_DALGA_FS,{uL:{value:1},uR0:{value:.5},uYay:{value:.7},uEg:{value:0},uYuk:{value:.1},uKuy:{value:.4},uYol:{value:.5},uBul:{value:0}},KD_ZH_DALGA_VS));
  const say=KD_SPELL_FX.length,c=camera.position,x=P.x??c.x,z=P.z??c.z;kdCeCatlak(C,x,z,.5,.1);kdCeTas(C,x,z,4,.2);kdZhZerre(C,x,gY(x,z),z,6);for(const f of KD_SPELL_FX.splice(say)){scene.remove(f.obj);f.obj.visible=true;f.obj.frustumCulled=false;f.obj.kdPaylas=true;N.push(f.obj)}}
 return L.concat(N)}}

/* ---- yürütücü ---- */
const KD_ZIHIN_SES={irade:'ce_irade',sarsinti:'ce_sarsinti',yaran:'ce_yaran',ruh:'ce_ruh',muhur:'ce_muhur'};
const kdZihinIt=(e,x,z,v,t=.26)=>{if(e.dead||e.kdDuel||e.kdPvp||e.kind!=='mob'||e.chief)return;const dx=e.x-x,dz=e.z-z,d=Math.hypot(dx,dz)||1;v*=e.elite?.45:1;e.kx=dx/d*v;e.kz=dz/d*v;e.kt=e.kdRecoilDuration=t};
function kdZihinVur(s,e,mult,sersem,dir){
 const h=e.hp,b=e.kind==='boss'||e.kind==='stone';skHit.call(s,e,mult,sersem&&e.kind!=='stone'&&Math.random()*100<s.sans*(b?.5:1)?{stun:s.sersem+.02*s.lv}:{});kdZihinSonVurus=now;
 if(e.hp<h||e.kdDuel||e.kdPvp){kdCeFx('temas',s.lv,e.x,gY(e.x,e.z)+(e.kind==='stone'?1.7:1.1*sizeOf(e)),e.z,dir,KD_ZH_SIRA.indexOf(s.zh));return e.hp<h}return false}
function kdZihinTok(a,n,t=.042){if(!n)return;a.an.kdContactPause={action:a.an.cur,spin:true,hold:t,debt:t,rate:.30};kdImpactKick('finisher');playSnd('ce_vur',undefined,undefined,.55,1)||playSnd('hit')}
const kdZihinYol=(x,z,sx,sz,L)=>{let d=0;while(d<L&&moveOk(x+sx*d,z+sz*d,x+sx*(d+.5),z+sz*(d+.5)))d+=.5;return d};
const kdZihinHat=(x,z,sx,sz,L,w,n)=>inLine(x,z,sx,sz,L,w).filter(e=>kdAttackable(e)&&losOk(x,z,e.x,e.z)).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)).slice(0,n);
const KD_ZIHIN={
 irade(s){P.fx??={};P.fx.irade={v:s.v,t:s.dur,lv:s.lv,cls:'war',col:s.col};calc();kdCeFx('irade',s.lv,P.x,P.y,P.z,face);kdImpactKick(kdSkillRank(s.lv).shake);kdLookT=0;log(s.n+': savunma +%'+s.v+' · hareket -%'+s.yavas+(s.direnc?' · düşme direnci %'+s.direnc:'')+' · '+s.dur+' sn','#ffd78a');renderHot()},
 sarsinti(s,t,a){const x=P.x+Math.sin(face)*.55+Math.cos(face)*.22,z=P.z+Math.cos(face)*.55-Math.sin(face)*.22;kdCeFx('sarsinti',s.lv,x,gY(x,z),z,face,s.radius);kdImpactKick('saberHeavy');let n=0;for(const e of inR(x,z,s.radius))if(kdAttackable(e)&&(e.korKey||losOk(P.x,P.z,e.x,e.z))&&n<12){if(kdZihinVur(s,e,s.mult,true,Math.atan2(e.x-x,e.z-z)))n++;kdZihinIt(e,x,z,6.2)}kdZihinTok(a,n)},
 yaran(s,t,a){const dir=face,sx=Math.sin(dir),sz=Math.cos(dir),x=P.x+sx*1.7,z=P.z+sz*1.7,L=Math.max(1.5,kdZihinYol(x,z,sx,sz,s.len));kdCeFx('yaran',s.lv,x,gY(x,z),z,dir,L,s.w);kdImpactKick('saberHeavy');const H_=kdZihinHat(P.x,P.z,sx,sz,L+1.7,s.w,s.en);
  // Üç patlama sırayla ilerler; her düşman yalnız kendisine en yakın patlamada, bir kez hasar alır.
  for(const e of H_){const u=((e.x-x)*sx+(e.z-z)*sz)/L,gec=KD_ZH_PATLA.reduce((q,w)=>Math.abs(w[0]-u)<Math.abs(q[0]-u)?w:q)[1];later(gec,()=>{if(dead||me!==a||!kdAttackable(e))return;kdZihinVur(s,e,s.mult,false,dir);kdZihinIt(e,P.x,P.z,2.6,.2)})}if(H_.length)kdZihinTok(a,1,.048)},
 ruh(s,t,a){const dir=face,sx=Math.sin(dir),sz=Math.cos(dir),L=Math.max(1.5,kdZihinYol(P.x,P.z,sx,sz,s.len));kdCeFx('ruh',s.lv,P.x,P.y,P.z,dir,L);kdImpactKick(s.rank>1?kdSkillRank(s.lv).shake:'castHeavy');const H_=kdZihinHat(P.x,P.z,sx,sz,L,s.w,s.en);
  for(const e of H_)later(Math.max(0,d2(e)-1.4)/22,()=>{if(dead||me!==a||!kdAttackable(e))return;kdZihinVur(s,e,s.mult*(e===t||e===H_[0]?1:.8),false,dir);if(!e.dead&&!(typeof kdKnockDown==='function'&&kdKnockDown(e,dir)))kdZihinIt(e,P.x,P.z,4.4,.24)});if(H_.length)kdZihinTok(a,1,.055)},
 muhur(s,t,a){const x=P.x+Math.sin(face)*1.7,z=P.z+Math.cos(face)*1.7;kdCeFx('muhur',s.lv,x,gY(x,z),z,face,s.radius);kdImpactKick('hava');let n=0;for(const e of inR(x,z,s.radius))if(kdAttackable(e)&&(e.korKey||losOk(P.x,P.z,e.x,e.z))&&n<14){const d=Math.atan2(e.x-x,e.z-z);if(kdZihinVur(s,e,s.mult,false,d))n++;if(!e.dead&&!(typeof kdKnockDown==='function'&&kdKnockDown(e,d)))kdZihinIt(e,x,z,3.2);}kdZihinTok(a,n)}
};
function kdZihinSkill(i){
 const s=skStat(i),a=me,m=KD_CE_M[s.zh],klip='kd_wsk_ce_'+s.zh;if(!a||!m)return;if(!kdCiftEl()||!a.kdCe){log(kdCiftEl()?'Silahın hazırlanıyor.':'Bu beceri için çift el silahını kuşan.','#ffbd84');return}
 if(cds[i]>0)return;if(P.mp<s.mp){log('Yeterli MP yok','#9fd0ff');return}
 let t=null;if(s.zh==='irade'){if(P.fx?.irade?.t>0){log('Demir İrade zaten etkin.','#b9a98a');return}}
 else{t=kdAttackable(target)?target:nearestAuto(Math.max(5,s.menzil));if(t&&t!==target)setTarget(t);
  if(t){const r=kdCastReach(s,t);if(d2(t)>(s.alan?s.radius*.8:r)){kdQueueSkill(i,t);return}faceTo(t)}}
 P.mp-=s.mp;cds[i]=s.cd;ATK.on=false;kdPendingSkill=null;cancelCmd();pop(P.x,P.y+3,P.z,s.n,'sk');a.obj.rotation.y=face;a.an.once(klip,1,.10);a.an.lock=m.d+.02;castT=a.an.lock;
 const h=m.d*m.hit,ok=()=>!dead&&me===a&&a.an.cur?.getClip()?.name===klip;playSnd(KD_ZIHIN_SES[s.zh],undefined,undefined,.66,1);
 // Demir İrade already has its own body and floor pass. Avoid stacking a second ring.
 if(s.zh!=='irade'&&VQ()>=.6&&kdZhUzak(P.x,P.z)===0)kdRankGlow(s);
 if(s.zh==='irade')later(.05,()=>{if(ok())kdCeFx('halka',s.lv,P.x,P.y,P.z,face,h-.05)});
 later(.10,()=>{if(!ok())return;if(s.zh!=='irade')kdNida(false,.17,'sessiz');if(s.zh==='yaran'||s.zh==='ruh'||s.zh==='muhur'){const p=kdCeBas(a);kdCeFx('topla',s.lv,p.x,p.y,p.z,KD_ZH_SIRA.indexOf(s.zh),Math.max(.25,h-.16))}});
 if(s.zh==='muhur')later(.40,()=>{if(!ok())return;const x=P.x+Math.sin(face)*1.7,z=P.z+Math.cos(face)*1.7;kdCeFx('cember',s.lv,x,gY(x,z),z,face,s.radius,h-.38)});
 // Nida: Demir İrade'de kolların açıldığı anda kükreme, vuruşlarda savuruşun hemen önünde.
 later(Math.max(.05,h-(s.zh==='irade'?.07:.16)),()=>{if(!ok())return;kdNida(true,(s.zh==='irade'?.44:.30)+.03*s.rank);if(s.zh!=='irade'&&s.zh!=='sarsinti')playSnd('ce_savur',undefined,undefined,.40,s.zh==='muhur'?.86:.95)});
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
 const c=a.an.cur,cl=c?.getClip(),n=cl?.name||'',q=cl?c.time/cl.duration:0,H_=cl?.userData?.hit||.5,iz=q>H_-.24&&q<H_+.20,vur=iz&&/^kd_ce_atk/.test(n),bec=/^kd_wsk_ce_(yaran|ruh|muhur)$/.test(n)&&q>H_-.10&&q<H_+(n.endsWith('ruh')?.16:.05),C=kdZhRenk(a.kdCeLv||1),ruh=n.endsWith('ruh'),h=a.kdCe.h,u=h.userData;kdBladeTrailCiz(dt,a,h,'kdBladeTrail',vur||bec,{a:(u.bladeStart+.25*(u.bladeEnd-u.bladeStart))/u.bladeEnd,col:bec?C.r[1]:0x8fa2b6,hi:bec?C.r[0]:0xffffff,pow:bec?C.k.guc:.78,life:bec?(ruh?.34:.26)*C.life:.19});kdOfkeAura(dt,a);kdIradeAura(dt,a)}}
// Geliştirme
window.__zihin=(lv=1)=>{P.cls==='war'&&(P.lvl=Math.max(P.lvl,30));kdWarDalSec('war_zihin',true);P.ss.war_zihin.a=SPECS.war_zihin.act.map(()=>lv);P.fx={};calc();P.hp=S.hp;P.mp=S.mp;cds.fill(0);renderHot();return P.spec};
window.__zihinBak=(i,lv,t,yw=.6,p=.22,d=8,u=2.4)=>{__zihin(lv);const e=__ninHedef(u,window.__na??null);KD_SPELL_FX.splice(0).forEach(kdFxRemove);kdSkillRank(lv);skill(i);for(let q=0;q<Math.round(t/.033)-1;q++)window.__fast(1,33);window.__cam(face+yw,p,d);window.__step(1,33);return SKILLS()[i].n+' '+t+' '+kdFlowClip()+' '+e?.hp};
window.__zihinTest={hesap:()=>calc(),npc:id=>{const n=NPCS.find(n=>n.id===id);return [n.x+1.4,n.z+1.4]},silahci:()=>'silahci',ac:k=>openSys(k),kapat:()=>closeAll(),dukkan(){openSys('shop');SHOPF='w';kdRenderShop();return kdShopTab},hedef(e){setTarget(e||null);return e?"pvp":"yok"},neden:()=>[kdWarDalNeden(),castT,lastHurt,now].join("|"),sec:k=>kdWarDalSec(k),S:()=>S,savas(){kdZihinSonVurus=now},sakin(){kdZihinSonVurus=-99;lastHurt=-99},cd(){cds.fill(0);castT=0;if(me){me.an.lock=0}ATK.on=false;kdPendingSkill=null},cds:i=>cds[i],fx:()=>KD_SPELL_FX.length,dus(){kdHold=0;kdUpSafe=0;kdMeDown(.01);const r=kdHold>0;kdHold=0;kdUpSafe=0;return r}};
