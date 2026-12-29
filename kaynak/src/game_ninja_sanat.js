/* =================== NİNJA SANATLARI: iki dal, beşer yetenek (dört vuruş, bir güçlendirme) ===================
   Gölge Sanatı hançerle, Gökyüzü Sanatı yayla çalışır. Dal Doruk'ta seçilir; her dalın kademeleri ayrı saklanır. */
SPECS.nin_golge={cls:'nin',n:'Gölge Sanatı',silah:'hançer',d:'Bıçakçı Ninja. Çift hançerle hedefe atılır, art arda keser, zehirler ve gölgeye karışır.',col:'#b48aff',act:[
 {id:'suikast',n:'Suikast',t:'nin',nin:'sicra',mult:3.8,mp:18,cd:8,menzil:13,ic:'ngolge',d:'Hedefe gölge gibi atılır, iki hançerle ağır bir darbe indirir.'},
 {id:'hayaletbicak',n:'Hızlı Saldırı',t:'nin',nin:'hayalet',mult:5.612,hits:1,mp:22,cd:12,menzil:10,ic:'nbicak',d:'Bir ışık izi bırakarak hedefin yanına geçer ve tek kesişle vurursun.'},
 {id:'bicakcevirme',n:'Bıçak Çevirme',t:'nin',nin:'kasirga',mult:1.25,hits:3,radius:4.6,mp:28,cd:15,menzil:0,alan:1,ic:'nkasirga',d:'Üç kez öne dön. İki düz vuruşun ardından rakibi sektirerek tekrar yakalayabilirsin.'},
 {id:'songolge',n:'Zehirli Bulut',t:'nin',nin:'songolge',mult:3.2,mp:36,cd:22,menzil:9,radius:3.1,dot:.52,dotT:6,sans:75,ic:'nzehirok',d:'Hedefe zehir püskürtür, çevresindekileri 6 saniyeliğine zehirleyebilirsin.'},
 {id:'kamuflaj',n:'Kamuflaj',t:'nin',nin:'gizlen',buff:1,v:12,dur:8,mp:20,cd:30,ic:'ngizlen',d:'Diğer oyunculardan gizlenirsin. Suikast hasarı seviyeye göre %12–18 artar. Saldırmak veya beceri kullanmak gizliliği bitirir.'}]};
SPECS.nin_gok={cls:'nin',n:'Gökyüzü Sanatı',silah:'yay',d:'Okçu Ninja. Uzaktan delici, patlayıcı ve zehirli oklar atar; gökten ok yağdırır.',col:'#7fe0ff',act:[
 {id:'ardisik',n:'Ardışık Atış',t:'nin',nin:'ardisik',yay:1,mult:1.02,hits:5,mp:22,cd:12,ic:'nardisik',d:'Hedefe art arda beş ok gönderir.'},
 {id:'okyagmuru',n:'Ok Yağmuru',t:'nin',nin:'yagmur',yay:1,mult:.56,hits:8,radius:5,mp:30,cd:18,alan:1,ic:'nyagmur',d:'Hedefin bulunduğu alana ok yağdırır.'},
 {id:'zehirok',n:'Zehirli Ok',t:'nin',nin:'zehirok',yay:1,mult:2.6,dot:.55,dotT:6,sans:75,mp:24,cd:20,ic:'nzehirok',d:'Hedefi zehirleyebilir. Zehir 6 saniye sürer.'},
 {id:'gokejder',n:'Gök Ejderi',t:'nin',nin:'ejder',yay:1,mult:7.6,radius:5.4,mp:50,cd:35,alan:1,ic:'nejder',d:'Ejder biçimli dev bir enerji oku atar.'},
 {id:'ruzgaradim',n:'Rüzgâr Adımı',t:'nin',nin:'ruzgar',yay:1,buff:1,v:15,dur:60,mp:24,cd:90,ic:'nruzgar',d:'Hareket hızın %5–8 artar, daha hızlı ok atarsın, saldırılardan daha kolay kaçınırsın.'}]};
const KD_NIN_DAL=['nin_golge','nin_gok'];
for(const k of KD_NIN_DAL)SPECS[k].act.forEach((a,i)=>MATDEF['book_'+k+'_'+i]={n:a.n+' Beceri Kitabı',c:'#a3caff',d:`Ninja · ${SPECS[k].n}. ${a.n} yeteneği Master kademesindeyken okunur ve bir kademe yükseltir.`,book:i,spec:k});
CLASSES.nin.skills=SPECS.nin_golge.act.map(s=>({...s,lvl:1}));
Object.assign(FXN,{gizli:'Kamuflaj',ruzgar:'Rüzgâr Adımı',golge:'Gölge'});
// Güçlendirmeler: [değer, seviye başına], süre seviyeyle biraz uzar, bekleme sabittir.
const kdNinOran=l=>Math.min(1,Math.max(0,((l||1)-1)/33));
const kdNinHiz=l=>5+Math.round(3*kdNinOran(l));
function kdNinBuff(b,l){const u=l-1;return {v:b.nin==='gizlen'?12+Math.round(6*kdNinOran(l)):b.v+.42*u,dur:b.dur+(b.dur>20?.75:.12)*u,cd:b.cd}}
const kdNinSans=(b,l)=>Math.round(Math.min(95,b.sans+.6*(l-1)));
{const o=skStat;skStat=function(i){const s=o(i),b=SKILLS()[i];if(b?.t!=='nin')return s;const l=Math.max(1,skLv(i));if(b.buff)Object.assign(s,kdNinBuff(b,l));if(b.sans)s.sans=kdNinSans(b,l);return s}}
{const o=kdCastReach;kdCastReach=function(s,t){if(s?.t!=='nin')return o(s,t);if(s.yay)return Math.max(6,atkRange(t)-.4);return s.menzil||atkRange(t)+.35}}
{const o=calc;calc=function(){o();if(!S||P.cls!=='nin'||!P.fx)return;const f=P.fx;
 if(f.ruzgar?.t>0){S.mspd+=kdNinHiz(f.ruzgar.lv);if(kdNinYay())S.aspd+=f.ruzgar.v*1.2;S.dodge=Math.min(40,(S.dodge||0)+f.ruzgar.v*.8)}
 if(f.golge?.t>0)S.dodge=100}}
// Gizlenen oyuncuyu yaratık ancak çok yakından görür.
const kdNinGizK=()=>P.fx?.gizli?.t>0?.30:1;
// Eski kimlikler kayıtlı kitapları ve kısayolları korur.
function kdNinAcigaCik(){
 const bonus=P.fx?.gizli?.t>0?Math.min(18,P.fx.gizli.v||0):0;
 if(P.fx?.gizli){delete P.fx.gizli;kdLookT=kdSendT=0;renderHot()}
 return bonus
}
let kdNinUyari=-Infinity;
function kdNinOkHazir(t){
 if(kdAttackable(t)&&['mob','boss','stone'].includes(t.kind))return true;
 if(now-kdNinUyari>1){log('Önce bir yaratık, Kor Taşı veya düello rakibi seç.','#ffd27a');kdNinUyari=now}
 return false
}

/* ---- yetenek hareketleri (game_ninja.js'teki kare düzeniyle) ---- */
Object.assign(KD_NIN_MOVES,{
 d_sicra:{d:.84,hit:.445,skill:1,k:[
  [.12,.37,.09,-.18,.35,-.3,.85,.06,-.18,.38,.45,-.2,.85,.10,-.62,.19,-.12,0,.38,0,0],
  [.26,.20,.52,-.06,.15,.95,-.1,.02,-.14,.42,.35,.3,.88,-.14,-.79,.07,-.13,0,.44,0,0],
  [.33,.14,.55,.04,.1,.92,.05,.03,-.16,.42,.35,.25,.9,-.09,-.67,.06,-.10,0,.49,0,0],
  [.397,.06,.28,.46,0,.35,.93,.34,-.18,-.13,.55,-.2,.8,.27,.08,.13,.06,0,.73,0,0],
  [.445,.02,-.19,.55,0,-.45,.89,.43,-.15,-.31,.65,-.3,.6,.74,.62,.30,.14,0,.86,0,0],
  [.53,.03,-.23,.52,.05,-.6,.8,.42,-.16,-.30,.65,-.35,.65,.78,.65,.32,.14,0,.85,0,0],
  [.66,.25,-.10,.20,.3,-.45,.84,.32,-.27,-.06,.4,-.45,.8,.29,.12,.16,.04,0,.53,0,0]]},
 d_hayalet:{d:.48,hit:.14,skill:1,k:[
  [.07,-.16,-.15,.32,-.65,.1,.75,.35,-.16,-.23,.4,-.35,.85,.46,-.68,.23,.08,0,.44,0,0],
  [.14,.28,-.08,.44,.35,.08,.93,-.08,-.23,.48,-.45,-.1,.88,.49,.33,.23,-.12,0,.66,0,0],
  [.23,.50,.00,-.06,.85,.2,.45,.37,-.14,.17,.5,-.1,.86,.32,.84,.19,-.16,0,.59,0,0]]},
 d_kasirga:{d:1.38,hit:.30,skill:1,devir:3,k:[
  [.095,.18,-.31,-.16,.5,-.35,.75,.25,-.29,.15,.5,-.3,.8,.45,-.28,.21,0,0,.39,0,0],
  ...Array.from({length:13},(_,i)=>{
   const k=i%4,orta=k===2,h=i===0||i===12?.04:orta?.49:k===0?.21:.36;
   return [.12+i*.09,.46,-.11,.08,.90,.05,.42,.43,-.18,-.10,.88,-.10,.45,orta?.34:.16,.08,.09,.08,h,orta?.73:.37,0,0]
  }),
  [1.25,.38,-.29,.03,.55,-.40,.72,.20,-.38,.24,.55,-.40,.72,.56,-.26,.24,-.11,0,.58,0,0]]},
 d_son:{d:.90,hit:.37,skill:1,k:[
  [.19,.14,-.25,-.14,.4,-.55,.72,.12,-.19,.22,.4,-.55,.72,-.13,-.33,.06,0,0,.13,0,0],
  [.37,.25,-.31,-.08,.55,-.6,.55,.26,-.30,.03,.55,-.6,.55,.30,-.04,.14,0,0,.32,0,0],
  [.61,.22,-.32,-.10,.5,-.6,.6,.22,-.31,.06,.5,-.6,.6,.24,-.06,.13,0,0,.28,0,0]]},
 // El mührü: hançerler göğüs önünde çapraz, beden küçülür.
 d_gizlen:{d:1,hit:.46,skill:1,k:[
  [.16,.36,-.29,-.12,.5,-.4,.76,.38,-.27,-.12,.5,-.4,.76,.15,-.42,.12,.02,0,.4,0,0],
  [.35,-.22,.02,.29,-.55,.8,.15,-.20,-.11,.39,-.55,.8,.15,.11,-.1,.18,0,0,.43,0,0],
  [.46,-.23,.01,.30,-.55,.8,.2,-.21,-.11,.39,-.55,.8,.2,.22,.09,.24,.04,0,.49,0,0],
  [.62,.42,-.17,-.03,.8,-.35,.48,.48,-.1,.11,.75,-.3,.58,.6,.59,.38,.14,0,.67,0,0],
  [.78,.32,-.27,-.20,.6,-.45,.65,.30,-.29,.14,.6,-.45,.65,.50,.46,.32,.09,0,.55,0,0]]},
 b_guc:{d:1.04,hit:.62,skill:1,yay:1,ok:[[.20,.62]],cek:[[.24,0],[.32,.04],[.50,1.05],[.62,1.12],[.65,0]],k:[
  [.10,.12,.18,-.20,.3,.5,.4, .06,-.16,.42,-.20,-.94,.10,.02,-.52,.07,0,0,.22,0,0],
  [.21,-.12,.10,.20,.1,-.9,.1, .04,-.04,.49,-.10,-.99,.04,.02,-.76,.09,0,0,.30,0,0],
  [.32,-.24,.02,.38,0,-1,0, .04,.02,.51,-.04,-1,0,.02,-.86,.11,0,0,.38,0,0],
  [.50,.16,.07,.12,0,-1,0, .05,.04,.52,0,-1,0,-.02,-1.10,.13,0,0,.44,0,0],
  [.62,.18,.07,.09,0,-1,0, .05,.04,.52,0,-1,0,-.04,-1.14,.14,0,0,.46,0,0],
  [.70,.36,.04,-.10,.3,-.8,.0, .05,.03,.53,-.05,-.98,.12,.05,-1.10,.11,0,0,.44,0,0],
  [.86,.26,-.20,.0,.2,-.8,.3, .06,-.06,.47,-.25,-.90,.25,.03,-.70,.08,0,0,.32,0,0]]},
 b_seri:{d:1.44,hit:.36,hits:[.36,.56,.76,.96,1.16],skill:1,yay:1,ok:[[.18,.36],[.42,.56],[.62,.76],[.82,.96],[1.02,1.16]],
  cek:[[.20,0],[.32,.9],[.36,.92],[.38,0],[.42,.02],[.53,.86],[.56,.88],[.58,0],[.62,.02],[.73,.86],[.76,.88],[.78,0],[.82,.02],[.93,.86],[.96,.88],[.98,0],[1.02,.02],[1.13,1],[1.16,1],[1.18,0]],k:[
  [.10,.0,.12,-.05,.2,-.6,.3, .06,-.12,.44,-.16,-.95,.08,.03,-.60,.08,0,0,.26,0,0],
  [.20,-.20,.03,.36,0,-1,0, .05,.02,.51,-.04,-1,0,.03,-.92,.11,0,0,.34,0,0],
  [.34,.13,.07,.14,0,-1,0, .05,.03,.52,0,-1,0,.0,-1.08,.12,0,0,.36,0,0],
  [.42,-.18,.03,.34,0,-1,0, .05,.02,.515,0,-1,0,.02,-1.02,.12,0,0,.36,0,0],
  [.55,.12,.07,.15,0,-1,0, .05,.03,.52,0,-1,0,.0,-1.08,.12,0,0,.36,0,0],
  [.62,-.18,.03,.34,0,-1,0, .05,.02,.515,0,-1,0,.02,-1.02,.12,0,0,.36,0,0],
  [.75,.12,.07,.15,0,-1,0, .05,.03,.52,0,-1,0,.0,-1.08,.12,0,0,.36,0,0],
  [.82,-.18,.03,.34,0,-1,0, .05,.02,.515,0,-1,0,.02,-1.02,.12,0,0,.36,0,0],
  [.95,.12,.07,.15,0,-1,0, .05,.03,.52,0,-1,0,.0,-1.08,.12,0,0,.36,0,0],
  [1.02,-.18,.03,.34,0,-1,0, .05,.02,.515,0,-1,0,.02,-1.02,.12,0,0,.36,0,0],
  [1.15,.16,.07,.11,0,-1,0, .05,.03,.52,0,-1,0,-.02,-1.10,.13,0,0,.38,0,0],
  [1.24,.32,.04,-.04,.2,-.8,.1, .06,.0,.51,-.10,-.95,.12,.04,-1.0,.10,0,0,.34,0,0]]},
 b_yagmur:{d:1.34,hit:.72,skill:1,yay:1,ok:[[.24,.72]],cek:[[.30,0],[.38,.04],[.58,1],[.72,1.05],[.75,0]],k:[
  [.14,.12,.18,-.20,.3,.5,.4, .06,-.10,.42,-.20,-.94,.10,-.04,-.50,.07,0,0,.20,0,0],
  [.28,-.12,.18,.18,.1,-.5,.6, .06,.26,.42,-.05,-.72,.62,-.16,-.72,.08,0,0,.26,0,0],
  [.40,-.18,.24,.30,0,-.50,.85, .06,.40,.36,0,-.50,.85,-.24,-.80,.10,0,0,.30,0,0],
  [.60,.14,.04,.06,0,-.50,.85, .06,.44,.34,0,-.48,.87,-.34,-.98,.12,0,0,.34,0,0],
  [.72,.16,.02,.04,0,-.50,.85, .06,.45,.34,0,-.48,.87,-.36,-1.0,.12,0,0,.34,0,0],
  [.82,.36,.0,-.14,.3,-.7,.2, .06,.44,.35,0,-.52,.84,-.28,-.96,.10,0,0,.32,0,0],
  [1.06,.26,-.22,.02,.2,-.8,.3, .08,.02,.44,-.2,-.85,.40,-.06,-.6,.07,0,0,.24,0,0]]},
 b_ejder:{d:2.02,hit:1.30,skill:1,yay:1,ok:[[.26,1.30]],cek:[[.34,0],[.46,.04],[.80,1.05],[1.30,1.22],[1.33,0]],k:[
  [.14,.12,.18,-.20,.3,.5,.4, .06,-.16,.42,-.20,-.94,.10,.04,-.52,.12,0,0,.26,0,0],
  [.30,-.12,.10,.20,.1,-.9,.1, .04,-.04,.49,-.10,-.99,.04,.06,-.76,.17,0,0,.38,0,0],
  [.46,-.24,.02,.38,0,-1,0, .04,.02,.51,-.04,-1,0,.05,-.88,.21,0,0,.48,0,0],
  [.82,.16,.07,.12,0,-1,0, .05,.05,.52,0,-1,0,.0,-1.12,.24,0,0,.54,0,0],
  [1.30,.22,.07,.05,0,-1,0, .05,.06,.53,0,-1,0,-.05,-1.18,.27,0,0,.58,0,0],
  [1.42,.42,.02,-.18,.4,-.7,-.1, .05,.05,.54,-.05,-.98,.14,.10,-1.10,.22,0,0,.54,0,0],
  [1.72,.30,-.18,-.02,.2,-.8,.3, .06,-.04,.48,-.22,-.90,.25,.05,-.76,.14,0,0,.36,0,0]]},
 b_guclen:{d:1.12,hit:.54,skill:1,yay:1,ok:[],cek:[[0,0],[.1,0]],k:[
  [.22,-.12,-.08,.30,-.1,-.9,.3, .04,-.14,.40,.0,-.98,.10,.10,-.12,.12,0,0,.18,0,0],
  [.54,-.10,.02,.32,-.1,-.9,.3, .10,.40,.28,.0,-1,.05,-.18,-.10,.03,0,.03,.22,0,0],
  [.80,-.02,-.10,.30,-.1,-.9,.3, .10,.38,.28,.0,-1,.05,-.14,-.10,.04,0,0,.22,0,0]]}
});

/* ---- görünüş ---- */
// Use the same four profiles as Üç Yönlü Kesme. Do not scale damage radii.
const KD_NIN_ART=KD_SKILL_RANK_ART.map(a=>({
 ...a,edge:[a.base,a.hi,a.core],spark:[a.hi,a.core],width:Math.sqrt(a.size)
}));
const kdNinArt=lv=>KD_NIN_ART[kdSkillRank(lv||1).index],kdNinKad=lv=>kdNinArt(lv).index;
const KD_NIN_MOR=KD_NIN_ART[0].edge; // existing warm-up entry
const kdNinMalz=(renk,fs,extra={},vs=KD_FX_VS)=>kdDevMalz({base:new THREE.Color(renk[0]),hi:new THREE.Color(renk[1])},vs,fs,extra);
const KD_NIN_HALKA_FS=`varying vec2 vUv;uniform float uAge,uPower,uDon;uniform vec3 uBase,uHi;${KD_DEV_GURULTU}
 void main(){
  vec2 p=(vUv-.5)*2.; float r=length(p);if(r>1.)discard;
  float k=uAge,a=atan(p.y,p.x)-uDon*(k-.42*k*k)*.68;
  float run=smoothstep(0.,.34,k), arc=.5+.5*cos(2.*a+3.*r);
  float height=.45+.33*run+.055*sin(2.*a);
  float dust=n2(p*8.+vec2(k*1.7,-k*2.));
  float rim=exp(-abs(r-height)*47.)*smoothstep(.10,.52,arc);
  float sweep=exp(-abs(r-height+.085)*11.)*arc*arc*(.4+dust);
  float echo=exp(-abs(r-height+.19)*63.)*smoothstep(.5,.9,1.-arc);
  float g=(rim*1.6+sweep+echo*.69)*uPower*smoothstep(0.,.085,k)*(1.-smoothstep(.42,1.,k));
  gl_FragColor=vec4(mix(uBase,uHi,min(1.,rim+echo))*min(1.4,g),min(.72,g));
 }`;
// Araziyi izleyen yüzey: yatay halkalar yamaçta toprağa girip kesilmez.
function kdNinSerili(x,z,r){const n=VQ()<.6?12:20,P3=[],U=[],I=[];for(let a=0;a<=n;a++)for(let b=0;b<=n;b++){const u=b/n,v=a/n,px=(u*2-1)*r,pz=(v*2-1)*r;P3.push(px,gY(x+px,z+pz),pz);U.push(u,v);if(a<n&&b<n){const k=a*(n+1)+b;I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P3,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g}
// Dikey ışık halkası: dönen hançerin savurduğu ışık, savaşçıyı çevreler.
function kdNinHalka(lv,x,y,z,yon,r,sure,yatay=0){
 if(![x,y,z,yon,r,sure].every(Number.isFinite))return;const art=kdNinArt(lv),i=art.index;
 const ek=(renk,b,g,don,gec)=>{const m=new THREE.Mesh(yatay?kdNinSerili(x,z,r*b):GEO.plane,kdNinMalz(renk,KD_NIN_HALKA_FS,{uPower:{value:g},uDon:{value:don}}));if(yatay)m.position.set(x,y-gY(x,z),z);else{m.position.set(x,y,z);m.rotation.set(0,yon+Math.PI/2,0);m.scale.setScalar(r*2*b)}m.renderOrder=6;kdFxAdd(m,yatay?sure:sure*1.45,!!yatay,null,{priority:2,delay:gec})};
 if(!yatay){r*=1.24;sure*=1.17}
 ek(art.edge,1,art.power*(yatay?1:1.42),9,0);
 if(i>=2&&VQ()>=.6)ek(art.spark,i===3?1.10:.80,(yatay?.32:.54)*art.power,-7,.04);
}
const KD_NIN_ISIN_FS=`varying vec2 vUv;uniform float uAge,uPower;uniform vec3 uBase,uHi,uCore;${KD_DEV_GURULTU}
 void main(){
  vec2 p=(vUv-.5)*2.;float k=uAge,r=length(p);if(r>1.)discard;
  float reach=.23+.62*smoothstep(0.,.45,k);
  // Birbirini izleyen iki eğik kesik, ardından yukarı süzülen kıvılcımlar.
  vec2 q=vec2(p.x*.76+p.y*.65,p.y*.76-p.x*.65);
  float a=exp(-abs(q.y+.15*q.x*q.x)*43.)*(1.-smoothstep(.05,reach,abs(q.x)));
  float b=exp(-abs(q.x-.11*q.y*q.y)*68.)*(1.-smoothstep(.03,reach*.76,abs(q.y)))*smoothstep(.04,.21,k);
  vec2 uv=(p-vec2(.12*k,.48*k))*vec2(17.,9.);
  float dust=step(.81,n2(floor(uv)*2.7))*exp(-length(fract(uv)-.5)*8.)*(1.-smoothstep(.13,.78,r));
  float glow=exp(-r*7.)*(1.-smoothstep(.06,.44,k));
  float g=(a+b+glow+2.5*dust)*uPower*(1.-smoothstep(.2,1.,k));
  gl_FragColor=vec4(mix(mix(uBase,uHi,min(1.,a+b+glow)),uCore,smoothstep(.58,1.1,a+b+glow)*(1.-smoothstep(.05,.32,k)))*min(1.5,g),min(.78,g));
 }`;
function kdNinIsin(lv,x,y,z,r,sure=.42,ton=-1){
 if(![x,y,z,r,sure].every(Number.isFinite))return;const art=kdNinArt(lv);
 const m=new THREE.Mesh(GEO.plane,kdNinMalz(art.edge,KD_NIN_ISIN_FS,{uPower:{value:art.power},uCore:{value:new THREE.Color(art.core)}}));m.position.set(x,y,z);m.scale.setScalar(r*2*art.width);m.renderOrder=8;m.rotation.order='YXZ';kdFxAdd(m,sure*1.25*art.life,false,o=>{o.quaternion.copy(camera.quaternion)},{priority:2});lightBurst(x,y,z,art.hi,12*art.power,.22);
}
const KD_NIN_BUHAR_FS=`varying vec2 vUv;uniform float uAge,uPower,uSeed;uniform vec3 uBase,uHi;${KD_DEV_GURULTU}
 void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float k=uAge,n=n2(p*2.1+uSeed+vec2(0.,-k*1.4))*.6+n2(p*5.3-uSeed+vec2(k,0.))*.4,g=(1.-smoothstep(.10,1.,r+(n-.5)*.66))*smoothstep(.28,.74,n)*(.62+.62*exp(-abs(n-.56)*18.))*smoothstep(0.,.14,k)*(1.-smoothstep(.42,1.,k));g=clamp(g*uPower,0.,1.);gl_FragColor=vec4(mix(uBase,uHi,smoothstep(.45,.95,n)*(1.-r*.6))*g,g*.80);}`;
function kdNinPuf(renk,x,y,z,r0,r1,sure,vx,vy,vz,guc,gec=0){const m=new THREE.Mesh(GEO.plane,kdNinMalz(renk,KD_NIN_BUHAR_FS,{uPower:{value:guc},uSeed:{value:Math.random()*40}}));m.renderOrder=7;const don=Math.random()*6.28;m.position.set(x,y,z);kdFxAdd(m,sure*1.24,false,(o,k)=>{const e=1-(1-k)**2;o.position.set(x+vx*e,y+vy*e,z+vz*e);o.quaternion.copy(camera.quaternion);o.rotateZ(don+k*.6);o.scale.setScalar(2*(r0+(r1-r0)*e))},{priority:1,delay:gec})}

function kdNinBuhar(x,y,z,r,lv=1){if(![x,y,z,r].every(Number.isFinite))return;for(let i=0;i<3;i++)kdNinPuf(kdNinArt(lv).edge,x+R(-.2,.2),y+R(-.2,.2),z+R(-.2,.2),r*.3,r,.7,0,.5,0,.8,i*.05)}
const KD_NIN_CATLAK_FS=`varying vec2 vUv;uniform float uAge,uPower;uniform vec3 uBase,uHi;${KD_DEV_GURULTU}
 void main(){vec2 p=(vUv-.5)*2.;float r=length(p),a=atan(p.y,p.x);if(r>1.)discard;float k=uAge,ac=1.-pow(1.-min(1.,k*4.),3.);float s=a*1.75+(n2(p*5.)-.5)*1.6,d=abs(fract(s)-.5),kal=.055*(1.-r)+.012;
 float yar=smoothstep(kal,kal*.25,abs(d-.0)*(.35+r))*step(r,ac*(.62+.38*n2(vec2(floor(s)*7.,2.))));float dal=smoothstep(.035,.0,abs(n2(p*4.+7.)-.5))*smoothstep(.9,.2,r)*step(r,ac*.8);
 float halka=exp(-pow((r-ac*.86)/.07,2.))*(1.-smoothstep(.1,.45,k)),g=(max(yar,dal*.75)*(1.-smoothstep(.45,1.,k))+halka*.9+exp(-r*r*9.)*(1.-smoothstep(.0,.35,k)));g=clamp(g*uPower,0.,1.);gl_FragColor=vec4(mix(uBase,uHi,clamp(max(yar,dal)*.8+halka*.3,0.,1.))*g,g*.85);}`;
function kdNinCatlak(lv,x,z,r,ton=0){
 if(![x,z,r].every(Number.isFinite))return;const n=VQ()<.6?12:18,P3=[],U=[],I=[];for(let a=0;a<=n;a++)for(let b=0;b<=n;b++){const u=b/n,v=a/n,px=(u*2-1)*r,pz=(v*2-1)*r;P3.push(px,gY(x+px,z+pz)+.08,pz);U.push(u,v);if(a<n&&b<n){const k=a*(n+1)+b;I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P3,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
 const m=new THREE.Mesh(g,kdNinMalz(kdNinArt(lv).edge,KD_NIN_CATLAK_FS,{uPower:{value:kdNinArt(lv).power}}));m.position.set(x,0,z);m.renderOrder=4;kdFxAdd(m,1.5,true,null,{priority:2});
}
/* Gölge sureti: karakterin o anki pozunun koyu, saydam kopyası. Aynı köşe verisini kullanır, üç suret havuzda tutulur. */
const KD_NIN_SURET_VS=`varying vec3 vN,vV;
#include <common>
#include <skinning_pars_vertex>
void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
#include <project_vertex>
vN=normalize(transformedNormal);vV=normalize(-mvPosition.xyz);}`;
const KD_NIN_SURET_FS=`varying vec3 vN,vV;uniform vec3 uBase,uHi;uniform float uAge;void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.6),k=1.-uAge;gl_FragColor=vec4(mix(uBase*.32,uHi,f)*k,k*(.42+.40*f));}`;
// Havuz temizlenirken yalnız klona ait shader ve iskeletin GPU dokusu silinir.
// Mesh geometrileri kaynak karakterle ortaktır; onları burada silme.
function kdNinSuretTemizle(a){
 const pool=a?.kdSuret;if(!pool)return;
 for(const s of pool.L){
  if(!s)continue;
  s.son=(s.son||0)+1;s.obj.visible=false;s.obj.removeFromParent();
  const skeletons=new Set();s.obj.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton)skeletons.add(o.skeleton)});
  for(const sk of skeletons)sk.dispose();
  s.mat.dispose();
 }
 pool.L.length=0;pool.i=0;
}
function kdNinSuret(sure=.6,lv=1){
 if(!me?.obj||!Number.isFinite(sure))return;
 const H_=me.kdSuret||(me.kdSuret={L:[],i:0});let s=H_.L[H_.i];
 if(s&&(s.zirh!==me.kdArmor||s.root!==me.obj||s.a.length!==s.b.length)){kdNinSuretTemizle(me);s=null}
 if(!s){const obj=SkeletonUtils.clone(me.obj);const mat=new THREE.ShaderMaterial({vertexShader:KD_NIN_SURET_VS,fragmentShader:KD_NIN_SURET_FS,uniforms:{uBase:{value:new THREE.Color()},uHi:{value:new THREE.Color()},uAge:{value:0}},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}),sil=[];
  obj.traverse(o=>{if(o.isSkinnedMesh){o.material=mat;o.castShadow=o.receiveShadow=false;o.frustumCulled=false;o.renderOrder=5}else if(o.isMesh||o.isPoints||o.isSprite)sil.push(o)});for(const o of sil)o.removeFromParent();
  const b=[],a=[];obj.traverse(o=>o.isBone&&b.push(o));me.obj.traverse(o=>o.isBone&&a.push(o));s=H_.L[H_.i]={obj,mat,b,a,zirh:me.kdArmor,root:me.obj};
  // Beklenmeyen rig farkı yeniden klonlamayı tetikleyip sonsuz özyineleme oluşturmasın.
  if(a.length!==b.length){kdNinSuretTemizle(me);return}
 }
 const art=kdNinArt(lv);s.mat.uniforms.uBase.value.setHex(art.base);s.mat.uniforms.uHi.value.setHex(art.hi);
 H_.i=(H_.i+1)%3;for(let i=0;i<s.b.length;i++){s.b[i].position.copy(s.a[i].position);s.b[i].quaternion.copy(s.a[i].quaternion)}s.obj.position.copy(me.obj.position);s.obj.quaternion.copy(me.obj.quaternion);s.obj.scale.copy(me.obj.scale);s.obj.visible=true;s.son=(s.son||0)+1;const id=s.son;s.mat.uniforms.uAge.value=0;
 if(!s.obj.parent)scene.add(s.obj);addFx(new THREE.Group(),sure,(f,k)=>{if(s.son!==id)return;s.mat.uniforms.uAge.value=Math.min(1,k);if(k>=.97)s.obj.visible=false});
}
/* Enerji oku: parlak uç, dönen kuyruk ve ışık bulutu. tur: 0 delici, 1 alev, 2 zehir, 3 seri */
const KD_NIN_OK_FS=`varying vec2 vUv;uniform float uAge,uT,uPower;uniform vec3 uBase,uHi,uUc;${KD_DEV_GURULTU}
 void main(){float u=vUv.x,v=(vUv.y-.5)*2.,n=n2(vec2(u*9.+uT*16.,v*2.2))*.6+n2(vec2(u*23.+uT*30.,v*5.))*.4,en=mix(.10,.92,pow(u,1.6))*(.70+.6*n);float bul=(1.-smoothstep(en*.1,en,abs(v)))*(.30+.70*n)*smoothstep(0.,.55,u);
 float oz=exp(-v*v*170.)*smoothstep(0.,.45,u),bas=exp(-pow(abs(u-.90)/.055,2.)-v*v*8.5)*1.6;float fin=exp(-abs(abs(v)-(.4-.27*u+.065*sin(13.*u-uT*12.)))*22.)*sin(u*3.14159);float g=(bul*.52+fin*.85+oz+bas)*(1.-smoothstep(.97,1.,u))*(1.-uAge);g=clamp(g*uPower,0.,1.);gl_FragColor=vec4(mix(mix(uUc,uBase,smoothstep(.25,.7,u)),uHi,clamp(oz*.8+bas,0.,1.))*g,g*.45);}`;
function kdNinOk(tur,lv,x,y,z,tx,ty,tz,hiz){
 if(![tur,x,y,z,tx,ty,tz,hiz].every(Number.isFinite))return;const i=kdNinKad(lv),r=kdNinArt(lv).edge,a=new THREE.Vector3(x,y,z),d=new THREE.Vector3(tx,ty,tz).sub(a),L=d.length();if(L<.05)return;d.divideScalar(L);
 const boy=(tur===3?2.0:3.4)+.3*i,en=(tur===3?.34:tur?.72:.52)*(1+.10*i),T=L/hiz,g=new THREE.Group(),mt=kdNinMalz([r[0],r[1]],KD_NIN_OK_FS,{uT:{value:0},uPower:{value:kdNinArt(lv).power},uUc:{value:new THREE.Color(r[2])}}),m=new THREE.Mesh(GEO.plane,mt);m.renderOrder=7;g.add(m);const ok=kdMakeArrow();g.add(ok);
 ok.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),d);g.material={uniforms:{uAge:{value:0}},dispose(){mt.dispose()}};
 const tail=.235;kdFxAdd(g,T+tail,false,(o,k)=>{const elapsed=k*(T+tail),t=Math.min(1,elapsed/T),yol=L*t,b=Math.min(boy,yol+.35);o.position.copy(a).addScaledVector(d,yol);ok.visible=t<1;ok.position.copy(d).multiplyScalar(-KD_ARROW_LENGTH);mt.uniforms.uT.value=elapsed;mt.uniforms.uAge.value=THREE.MathUtils.smoothstep(elapsed,T,T+tail);
  m.position.copy(d).multiplyScalar(-b*.40);const gz=camera.position.clone().sub(o.position).normalize(),yan=new THREE.Vector3().crossVectors(gz,d);if(yan.lengthSq()<1e-4)yan.set(0,1,0);yan.normalize();m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(d,yan,d.clone().cross(yan)));m.scale.set(b,en*2,1)},{priority:2});
}
/* Gökten yağan oklar: tek örneklenmiş örgü, her ok kendi zamanında düşer. */
const KD_NIN_YAG_VS=`attribute vec4 d;varying vec2 vUv;varying float vA;uniform float uAge;void main(){vUv=uv;float t=clamp((uAge*1.12-d.w)/.13,0.,1.);float h=mix(15.,0.,t*t*.35+t*.65);vec3 c=vec3(d.x+h*.13,d.y+h,d.z-h*.10);vA=step(.001,t)*(t<1.?1.:max(0.,1.-(uAge*1.12-d.w-.13)*6.));vec3 up=normalize(vec3(.13,1.,-.10));vec4 w=modelMatrix*vec4(c,1.);vec3 g=normalize(cameraPosition-w.xyz),s=normalize(cross(up,g));w.xyz+=up*(position.y+.5)*(t<1.?2.5:1.05)+s*position.x*.17;gl_Position=projectionMatrix*viewMatrix*w;}`;
const KD_NIN_YAG_FS=`varying vec2 vUv;varying float vA;uniform vec3 uBase,uHi;void main(){float v=(vUv.x-.5)*2.,o=exp(-v*v*30.),b=exp(-v*v*4.)*.45,u=1.-vUv.y;float g=(o+b+.43*exp(-abs(abs(v)-.48*u)*16.))*pow(u,1.1)*vA;gl_FragColor=vec4(mix(uBase,uHi,o*u)*g,g*.35);}`;
function kdNinYagmur(lv,x,z,r,sure){
 if(![x,z,r,sure].every(Number.isFinite))return;const i=kdNinKad(lv),n=Math.round((46+16*i)*Math.max(.55,VQ())),g=new THREE.InstancedBufferGeometry(),p=GEO.plane;g.index=p.index;g.setAttribute('position',p.attributes.position);g.setAttribute('uv',p.attributes.uv);const d=new Float32Array(n*4);
 for(let k=0;k<n;k++){const a=Math.random()*6.283,q=Math.sqrt(Math.random())*r,dx=Math.cos(a)*q,dz=Math.sin(a)*q;d.set([dx,gY(x+dx,z+dz)-gY(x,z),dz,Math.random()*.86],k*4)}g.setAttribute('d',new THREE.InstancedBufferAttribute(d,4));g.instanceCount=n;
 const m=new THREE.Mesh(g,kdNinMalz(kdNinArt(lv).edge,KD_NIN_YAG_FS,{},KD_NIN_YAG_VS));m.position.set(x,gY(x,z),z);m.frustumCulled=false;m.renderOrder=7;kdFxAdd(m,sure,true,null,{priority:2});
 kdNinHalka(lv,x,gY(x,z)+.14,z,0,r*1.12,sure*.8,1);
}
/* Gök Ejderi: okun çevresinde kıvrılan pullu ışık gövdesi, boynuzlu baş ve yele. */
const KD_NIN_EJ_VS=`varying vec2 vUv;varying vec3 vN,vV;uniform float uT,uBoy,uYol;void main(){vUv=uv;float s=position.y,geri=s*uBoy;float cık=clamp(uYol/uBoy,0.,1.);float al=geri*cık;float ph=al*1.55-uT*9.,amp=.62*smoothstep(0.,1.8,al)*(1.-.25*s);vec3 c=vec3(cos(ph)*amp,sin(ph)*amp,-al);vec3 tn=normalize(vec3(-sin(ph)*amp*1.55,cos(ph)*amp*1.55,-1.));vec3 b1=normalize(cross(tn,vec3(0.,1.,.01))),b2=cross(b1,tn);float r=.40*(1.-.82*s)*(.55+.45*smoothstep(0.,.10,s));float a=uv.x*6.28318;float sirt=1.+.55*pow(max(0.,sin(a)),14.)*step(.5,fract(s*26.));vec3 n=b1*cos(a)+b2*sin(a);vec4 mv=modelViewMatrix*vec4(c+n*r*sirt,1.);vN=normalize(normalMatrix*n);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`.replace(/cık/g,'cik');
const KD_NIN_EJ_FS=`varying vec2 vUv;varying vec3 vN,vV;uniform float uAge,uT;uniform vec3 uBase,uHi;void main(){float s=vUv.y,f=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.4);vec2 q=vec2(vUv.x*14.,s*64.);q.x+=.5*mod(floor(q.y),2.);vec2 h=fract(q)-.5;float pul=smoothstep(.50,.30,length(h*vec2(1.,.8)+vec2(0.,.12)))*.55;float g=(.22+f*1.0+pul*.5)*smoothstep(1.,.55,s)*(1.-smoothstep(.72,1.,uAge));gl_FragColor=vec4(mix(uBase,uHi,clamp(f*.8+pul*.45-.15*s,0.,1.))*g,g*.55);}`;
let KD_NIN_EJ_GEO=null;
function kdNinEjderBas(mat){ // çene, boynuz, bıyık ve yele: +Z yönüne bakar
 const g=new THREE.Group(),ek=(geo,p,r,s=[1,1,1])=>{const m=new THREE.Mesh(geo,mat);m.position.set(...p);m.rotation.set(...r);m.scale.set(...s);m.renderOrder=8;g.add(m)},K=(r,h,n=7)=>new THREE.ConeGeometry(r,h,n,3);
 ek(new THREE.SphereGeometry(.44,16,12),[0,.04,-.05],[0,0,0],[.92,.82,1.15]);ek(K(.32,.95,10),[0,.10,.62],[Math.PI/2,0,0],[1,1,.62]);ek(K(.25,.80,9),[0,-.24,.48],[Math.PI/2+.34,0,0],[1,1,.45]);
 for(const s of [-1,1]){ek(K(.085,.95),[s*.26,.44,-.42],[-1.05,0,-s*.22]);ek(K(.05,.42),[s*.36,.26,-.34],[-1.25,0,-s*.55]);ek(K(.030,1.25,5),[s*.34,-.02,.18],[-1.25,0,-s*1.05]);ek(K(.045,.20,5),[s*.13,-.10,.88],[Math.PI,0,0]);for(let i=0;i<4;i++)ek(K(.10,.60-.06*i,5),[s*(.30-.05*i),.18-.17*i,-.36],[-1.35-.05*i,0,-s*(.75+.16*i)])}
 return g;
}
function kdNinEjder(lv,x,y,z,tx,ty,tz,hiz){
 if(![x,y,z,tx,ty,tz,hiz].every(Number.isFinite))return;const a=new THREE.Vector3(x,y,z),d=new THREE.Vector3(tx,ty,tz).sub(a),L=d.length();if(L<.3)return;d.divideScalar(L);
 if(!KD_NIN_EJ_GEO){const n=90,q=14,P3=[],U=[],I=[];for(let i=0;i<=n;i++)for(let j=0;j<=q;j++){P3.push(0,i/n,0);U.push(j/q,i/n);if(i<n&&j<q){const k=i*(q+1)+j;I.push(k,k+1,k+q+1,k+1,k+q+2,k+q+1)}}KD_NIN_EJ_GEO=new THREE.BufferGeometry();KD_NIN_EJ_GEO.setAttribute('position',new THREE.Float32BufferAttribute(P3,3));KD_NIN_EJ_GEO.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));KD_NIN_EJ_GEO.setIndex(I)}
 const r=kdNinArt(lv).edge,T=L/hiz,son=.42,g=new THREE.Group(),gm=kdNinMalz(r,KD_NIN_EJ_FS,{uT:{value:0},uBoy:{value:8.5},uYol:{value:0}},KD_NIN_EJ_VS),bm=new THREE.ShaderMaterial({uniforms:{uAge:{value:0},uBase:{value:new THREE.Color(r[0])},uHi:{value:new THREE.Color(r[1])}},vertexShader:'varying vec3 vN,vV;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 vN,vV;uniform float uAge;uniform vec3 uBase,uHi;void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.3),g=(.34+f)*(1.-smoothstep(.72,1.,uAge));gl_FragColor=vec4(mix(uBase,uHi,clamp(f*.95+.12,0.,1.))*g,g*.62);}',transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
 const b=new THREE.Mesh(KD_NIN_EJ_GEO,gm);b.frustumCulled=false;b.renderOrder=7;const h=kdNinEjderBas(bm);g.add(b,h);g.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),d);g.material={uniforms:{uAge:{value:0}},dispose(){gm.dispose();bm.dispose();for(const m of h.children)m.geometry.dispose()}};const olc=1+.10*kdNinKad(lv);g.scale.setScalar(olc);
 kdFxAdd(g,T+son,false,(o,k)=>{const t=k*(T+son),yol=Math.min(L,t*hiz);o.position.copy(a).addScaledVector(d,yol);gm.uniforms.uT.value=t;gm.uniforms.uYol.value=yol/olc;const yas=t<T?0:.72+.28*(t-T)/son;gm.uniforms.uAge.value=bm.uniforms.uAge.value=yas;h.rotation.z=Math.sin(t*9)*.16;h.visible=t<T+.12},{priority:3});
}
// Güçlendirme anı: ayak altından yükselen ışık; tur 0 rüzgâr, 3 gölge
function kdNinGuclen(tur,lv,x,y,z){if(![tur,x,y,z].every(Number.isFinite))return;const r=kdNinArt(lv).edge;
 const m=new THREE.Mesh(GEO.plane,kdNinMalz(r,KD_NIN_HALKA_FS,{uPower:{value:kdNinArt(lv).power},uDon:{value:7}}));m.rotation.x=-Math.PI/2;m.position.set(x,y+.12,z);m.renderOrder=5;kdFxAdd(m,1.36,false,(o,k)=>{o.scale.setScalar(3.4*(.5+.6*k));o.position.y=y+.12+k*1.5},{priority:2});
 for(let i=0;i<9;i++){const a=i*.698;kdNinPuf(r,x+Math.sin(a)*.55,y+.25,z+Math.cos(a)*.55,.18,.62,.95,Math.cos(a)*.4,1.5,-Math.sin(a)*.4,tur===3?.95:.6,i*.045)}
}

/* ---- süren görünüşler: saydamlık ve rüzgâr ---- */
// İki kesik rüzgâr yayı ve arkada uzayan iki ince iz. Tek düzlem, karakter başına bir çizim.
const KD_RUZ_FS=`varying vec2 vUv;uniform float t,run;uniform vec3 uBase,uHi;
 void main(){
  vec2 p=(vUv-.5)*2.;float r=length(p),a=atan(p.y,p.x);
  float w=t*(3.7+run*1.7),s=.46+.037*sin(a*3.-w*1.3);
  float arc=pow(.5+.5*cos(2.*a-w),2.)*exp(-abs(r-s)*53.);
  float b=pow(.5+.5*sin(3.*a+w*.84),3.)*exp(-abs(r-.59-.03*cos(a*2.+w))*69.);
  float trail=run*exp(-abs(abs(p.x)-.33-.043*sin(p.y*10.-w))*56.)*smoothstep(.0,.22,p.y)*(1.-smoothstep(.24,.96,p.y));
  float k=arc+.68*b+trail;gl_FragColor=vec4(mix(uBase,uHi,min(1.,k)),min(1.,k)*.84);
 }`;
function kdNinRuzgar(a,acik){
 let m=a.kdRuzgar;
 if(!acik){if(m)m.visible=false;return}
 if(!m){
  const mat=new THREE.ShaderMaterial({uniforms:{uBase:{value:new THREE.Color()},uHi:{value:new THREE.Color()},t:{value:0},run:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:KD_RUZ_FS,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  m=a.kdRuzgar=new THREE.Mesh(GEO.plane,mat);m.userData.kdWeaponFlame=true;
  m.name='kd_ruzgar_adimi';m.rotation.x=-Math.PI/2;m.renderOrder=5;a.obj.add(m)
 }
 const k=1/Math.max(.001,a.obj.scale.x);
 m.visible=true;m.position.set(0,.085*k,0);m.scale.setScalar(2.55*k);
 const u=m.material.uniforms,art=kdNinArt(P.fx.ruzgar.lv);u.uBase.value.setHex(art.base);u.uHi.value.setHex(art.hi);u.t.value=now;u.run.value+=((moving?1:0)-u.run.value)*.18
}
function kdNinSaydam(a,giz,o){
 if(!a?.obj)return;
 if(!giz){
  for(const [t,eski] of a.kdGizMat||[]){
   t.opacity=eski.op;if(t.transparent!==eski.tr){t.transparent=eski.tr;t.needsUpdate=true}
  }
  a.kdGizMat=null;return
 }
 const mats=a.kdGizMat??=new Map();
 a.obj.traverse(m=>{
  if(!m.isMesh||m.userData.kdWeaponFlame)return;
  for(const t of Array.isArray(m.material)?m.material:[m.material]){
   if(!t?.isMeshStandardMaterial)continue;
   if(!mats.has(t))mats.set(t,{tr:t.transparent,op:t.opacity});
   if(!t.transparent){t.transparent=true;t.needsUpdate=true}
   t.opacity=mats.get(t).op*o
  }
 })
}
function kdNinSuren(a){
 const giz=P.fx?.gizli?.t>0||P.fx?.golge?.t>0,o=a===me&&!kdReplay?(P.fx?.golge?.t>0?.25:.38):.16;
 // Asenkron kuşanma aynı modelle bile yeni malzemeler oluşturabilir.
 const zirh=a.kdArmor||null;
 if(!!a.kdGizli!==!!giz||giz&&(o!==a.kdGizOp||zirh!==a.kdGizZirh)){
  if(giz&&a.kdGizMat&&zirh!==a.kdGizZirh)kdNinSaydam(a,false);
  kdNinSaydam(a,giz,o);a.kdGizli=giz;a.kdGizOp=o;a.kdGizZirh=giz?zirh:null
 }
 kdNinRuzgar(a,P.fx?.ruzgar?.t>0&&!dead&&!mount&&!giz)
}
{const o=kdDualDaggerPose;kdDualDaggerPose=function(a){o(a);if(a?.kdNin||a?.kdGizli||a?.kdRuzgar||a?.obj&&P.cls==='nin'&&P.fx?.ruzgar?.t>0)kdNinSuren(a)}}

/* ---- yürütücü ---- */
let kdNinKos=null,kdNinIlerle=null;
function kdNinKlip(ad,sure){const a=me?.an?.c?.acts?.['kd_wsk_nin_'+ad];if(!a)return 0;const m=KD_NIN_MOVES[ad],h=m.d/sure;me.an.once('kd_wsk_nin_'+ad,h,.06);me.an.lock=sure+.04;castT=me.an.lock;return m.hit/h}
const kdNinBoy=t=>gY(t.x,t.z)+(t.kind==='stone'?1.8:1.1*sizeOf(t)),kdNinCan=(t,a)=>!dead&&me===a&&kdAttackable(t);
// Only accent damage that landed. Throttle multi-target and rapid impacts.
let kdNinLastImpact=-Infinity;
function kdNinImpact(s,e){
 if(kdReplay||now>=kdNinLastImpact&&now-kdNinLastImpact<.18)return;
 kdNinLastImpact=now;
 if(s.nin==='yagmur'||s.nin==='zehirok'||s.nin==='songolge')
  kdNinIsin(s.lv,e.x,kdNinBoy(e),e.z,1.12,.21);
 if(s.nin==='sicra'||s.nin==='hayalet'||s.nin==='kasirga')kdImpactKick(kdSkillRank(s.lv).shake)
}
function kdNinSkill(i){
 const s=skStat(i),a=me;if(!a)return;if(mount&&!s.buff){log('Bu yetenek binekte kullanılamaz.','#b9a98a');return}
 if(!P.eq?.silah||P.eq.silah.rod||kdNinYay()!==!!s.yay){log(s.yay?'Bu yetenek için yayını kuşan.':'Bu yetenek için hançerini kuşan.','#ffbd84');return}
 if(cds[i]>0)return;if(P.mp<s.mp){log('Yeterli MP yok','#9fd0ff');return}
 if(s.yay&&!s.buff&&!kdNinOkHazir(target))return;
 let t=null;if(!s.buff){t=kdAttackable(target)?target:null;if(!t&&!s.yay){t=nearestAuto(Math.max(8,s.menzil||0));if(t)setTarget(t)}
  const bos=!s.yay&&s.nin==='kasirga';if(!t&&!bos){log('Önce bir hedef seç.','#b9a98a');return}
  if(t){const r=s.nin==='kasirga'?Math.max(kdCastReach(s,t),s.radius*.55):kdCastReach(s,t);if(d2(t)>r){kdQueueSkill(i,t);return}faceTo(t)}}
 if(s.nin==='hayalet'&&!kdNinSicraYol(t)){log('Hedefe giden yol kapalı.','#ffbd84');return}
 const bonus=kdNinAcigaCik();
 P.mp-=s.mp;cds[i]=s.cd;ATK.on=false;kdPendingSkill=null;if(!s.buff)cancelCmd();pop(P.x,P.y+3,P.z,s.n,'sk');kdCastVoice(s);a.kdNinSkillLv=s.lv;
 KD_NIN_SANAT[s.nin](s.nin==='sicra'?{...s,mult:s.mult*(1+bonus/100)}:s,t,a);renderHot();refreshWins();
}
// Hızlı Saldırı: hedefin önüne kadar yürünebilir bir çizgi bul.
function kdNinSicraYol(t){
 const d=d2(t),u=Math.max(0,d-(t.korKey?kdNinTasMenzil(t)-.44:1.18)),dx=(t.x-P.x)/(d||1),dz=(t.z-P.z)/(d||1);
 let x=P.x,z=P.z;
 for(let j=0;j<u;j+=.12){
  const k=Math.min(j+.12,u),X=P.x+k*dx,Z=P.z+k*dz;
  if(!moveOk(x,z,X,Z))return null;x=X;z=Z
 }
 return losOk(x,z,t.x,t.z)?{x,z}:null
}
// Birbirine paralel, merkezleri beyaz ve uçları incelen izler.
const KD_NIN_CIZGI_FS=`varying vec2 vUv;uniform float uAge;uniform vec3 uBase,uHi;
 void main(){
  vec2 p=vUv*2.-1.;float k=uAge;
  float y=p.y+.52*(p.x*p.x-.42)+.25*k;
  float edge=exp(-abs(y)*8.),veil=exp(-abs(y+.2)*3.);
  float g=(edge*.87+.22*veil)*(1.-smoothstep(.2,1.,abs(p.x)))*(1.-smoothstep(.12,1.,k));
  gl_FragColor=vec4(mix(uBase,uHi,edge*.85)*g,min(.82,g));
 }`;
function kdNinCizgi(lv,x,y,z,X,Y,Z,dik=0){
 if(![x,y,z,X,Y,Z].every(Number.isFinite))return;
 const d=new THREE.Vector3(X-x,Y-y,Z-z),L=d.length();if(L<.01||L>24)return;
 d.normalize();const side=new THREE.Vector3(d.z,0,-d.x).normalize(),i=kdNinKad(lv);
 const art=kdNinArt(lv),renk=art.edge;
 const n=VQ()<.6?4:7;
 for(let j=0;j<n;j++){
  const h=j/n-.5,w=Math.sin(j*4.1),v=d.clone();
  const m=new THREE.Mesh(GEO.plane,kdNinMalz(j%4===0?art.spark:renk,KD_NIN_CIZGI_FS));
  m.position.set(x,y,z);
  if(dik){v.x+=w*.48;v.z+=Math.cos(j*4.1)*.48;v.normalize()}
  else{m.position.y+=h*1.36;m.position.addScaledVector(side,.44*w)}
  m.position.addScaledVector(v,L*(.42+.12*w));m.renderOrder=7;
  kdFxAdd(m,(dik?.65:.49)*art.life,false,(o,k)=>{
   const z0=camera.position.clone().sub(o.position),b=z0.cross(v).normalize();
   o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(v,b,v.clone().cross(b)));
   o.scale.set(L*(1+.38*k+.26*w),(.165+.072*w)*art.width*(dik?3:1)*(1-.6*k),1)
  },{priority:2,delay:.009*(j%5)})
 }
}
function kdNinDevir(g,n){
 const {s,dx,dz,yon}=g;
 kdNinSes('swing',.52,1+.09*n);
 kdNinHalka(s.lv,P.x,P.y+1.26,P.z,yon,1.85,.35);
 kdNinHalka(s.lv,P.x,P.y+1.26,P.z,yon+.66,1.66,.32);
 kdNinIsin(s.lv,P.x,P.y+.18,P.z,1.58,.30,0);
 for(const e of inR(P.x,P.z,Math.min(s.radius,2.65))){
  if(!kdAttackable(e)||!losOk(P.x,P.z,e.x,e.z))continue;
  const sek=g.sek===e&&n<2;
  // Düellodaki darbe iletisi tek sefer gider. Hedefi yalnız kendi istemcisi taşır.
  e.kdSektir=sek&&!!e.kdDuel;
  try{skHit.call(s,e,s.mult,n===2&&e.kind!=='stone'&&Math.random()<.35?{poison:.32,poisonT:5}:{})}
  finally{delete e.kdSektir}
  if(sek&&!e.dead&&!e.kdDuel){
   e.kt=e.kdRecoilDuration=.22;e.kx=dx*1.82/.22;e.kz=dz*1.82/.22;
   e.stun=Math.max(e.stun||0,.32)
  }
  kdNinIsin(s.lv,e.x,kdNinBoy(e),e.z,n===2?2.2:1.25,.25)
 }
}
const kdNinSes=(k,v=.5,r=1)=>playSnd(k,undefined,undefined,v,r);
const KD_NIN_SANAT={
 sicra(s,t,a){
  kdNinSes('sk_yel',.45,1.25);kdNinSuret(.56,s.lv);
  kdNinKos={s,t,a,age:0,sik:0,iz:0,son:1e9,bit(){
   const h=kdNinKlip('d_sicra',.84);
   later(.31,()=>{if(me===a&&!dead&&a.an.cur?.getClip()?.name==='kd_wsk_nin_d_sicra'){kdNida(true,.24);kdNinSes('swing',.34,.88)}});

   later(h,()=>{
    if(!kdNinCan(t,a)||a.an.cur?.getClip()?.name!=='kd_wsk_nin_d_sicra'||d2(t)>atkRange(t)+1.2||!losOk(P.x,P.z,t.x,t.z))return;
    const y=kdNinBoy(t);
    kdNinIsin(s.lv,t.x,y,t.z,3.25,.46,kdNinKad(s.lv));
    kdNinHalka(s.lv,t.x,y,t.z,face+.78,1.56,.34);
    kdNinCizgi(s.lv,t.x,y-.27,t.z,t.x,y+2.6,t.z,1);
    kdNinSes('sk_pence',.55,1.08);skHit.call(s,t,s.mult)
   })
  }};
  me.an.lock=0;me.an.loop('run',2.4)
 },
 hayalet(s,t,a){
  const q=kdNinSicraYol(t);if(!q)return;
  kdNinSuret(.34,s.lv);kdNinSes('sk_yel',.48,1.38);
  kdNinCizgi(s.lv,P.x-Math.sin(face)*.72,P.y+1.12,P.z-Math.cos(face)*.72,t.x,kdNinBoy(t),t.z);
  P.x=q.x;P.z=q.z;P.y=gY(q.x,q.z);a.obj.position.set(P.x,P.y,P.z);faceTo(t);a.obj.rotation.y=face;
  const h=kdNinKlip('d_hayalet',.48);
  later(h,()=>{
   if(!kdNinCan(t,a)||d2(t)>atkRange(t)+.65||!losOk(P.x,P.z,t.x,t.z))return;
   kdNinHalka(s.lv,t.x,kdNinBoy(t),t.z,face-.84,1.63,.36);
   kdNinIsin(s.lv,t.x,kdNinBoy(t),t.z,2.34,.34);
   kdNinSes('sk_pence',.46,1.26);skHit.call(s,t,s.mult)
  })
 },
 kasirga(s,t,a){
  const c=a.kdHancerTemas;a.kdHancerTemas=null;
  const sek=t&&t.kind==='mob'&&!t.chief&&c?.t===t&&c.n>=2&&now-c.at<1.05?t:null;
  kdNinKlip('d_kasirga',1.38);
  kdNinIlerle={a,s,sek,dx:Math.sin(face),dz:Math.cos(face),yon:face,age:0,n:0,yol:0}
 },
 songolge(s,t,a){
  const hit=kdNinKlip('d_son',.90);
  later(hit,()=>{
   if(!kdNinCan(t,a)||d2(t)>s.menzil+1)return;
   const head=kdRigBone(a.obj,'Head'),v=head?kdRigPoint(head):new THREE.Vector3(P.x,P.y+1.8,P.z);
   const x=t.x,z=t.z,y=kdNinBoy(t),dx=x-v.x,dz=z-v.z,dy=y-v.y;
   for(let j=0;j<10;j++){
    const u=j/10;
    kdNinPuf(kdNinArt(s.lv).edge,v.x+dx*u,v.y+dy*u,v.z+dz*u,.10+.27*u,.45+.89*u,.53,dx*.1,.11+dy*.1,dz*.1,.94,.024*j)
   }
   later(.24,()=>{
    if(dead||me!==a)return;
    kdNinBuhar(x,y,z,s.radius,s.lv);
    kdNinHalka(s.lv,x,gY(x,z)+.10,z,0,s.radius*1.15,.84,1);
    for(const e of inR(x,z,s.radius))if(kdAttackable(e)){
     const poison=e.kind!=='stone'&&Math.random()*100<s.sans;
     skHit.call(s,e,s.mult,poison?{poison:s.dot,poisonT:s.dotT}:{})
    }
   })
  })
 },
 gizlen(s,t,a){
  if(CMD?.k==='attack')cancelCmd();kdNinKlip('d_gizlen',.68);castT=0;kdNinSes('sk_yel',.19,.91);
  later(.28,()=>{if(dead||me!==a||!P.fx?.gizli||kdReplay)return;
   // Kamuflajın dumanı yalnız sahibine görünür.
   kdReplay++;try{for(let i=0;i<8;i++){
    const r=i*Math.PI/4,x=Math.cos(r),z=Math.sin(r);
    kdNinPuf(kdNinArt(s.lv).edge,P.x+x*.16,P.y+.38,P.z+z*.16,.19,.86,.68,x*.81,.88,z*.81,.85,.018*i)
   }}finally{kdReplay--}
  });
  P.fx.gizli={v:s.v,t:s.dur,lv:s.lv};kdLookT=kdSendT=0;
  for(const e of ents)if(e.kind==='mob'&&!e.chief&&e.state==='chase'&&d2(e)>5){e.state='idle';e.wp=null}
  log('Kamuflaj · '+s.dur.toFixed(0)+' sn · Suikast +%'+s.v.toFixed(0),'#c9a8ff')
 },
 atis(s,t,a,sure,tur,ad,fn){const h=kdNinKlip(ad,sure);later(h,()=>{if(dead||me!==a)return;const [x,y,z]=handPos();kdNinSes('swing',.42,1.25);fn(x,y,z)})},
 ardisik(s,t,a){const T=1.28,k=T/1.44;kdNinKlip('b_seri',T);[.36,.56,.76,.96,1.16].forEach((q,n)=>later(q*k,()=>{if(!kdNinCan(t,a))return;faceTo(t);const [x,y,z]=handPos(),ty=kdNinBoy(t)+R(-.25,.25);kdNinSes('swing',.38,1.2+.05*n);kdNinOk(3,s.lv,x,y,z,t.x,ty,t.z,40);later(Math.hypot(t.x-x,t.z-z)/40,()=>{if(!kdAttackable(t))return;kdNinIsin(s.lv,t.x,ty,t.z,.8+.15*kdNinKad(s.lv)+(n===4?.5:0),.26);skHit.call(s,t,s.mult)})}))},
 yagmur(s,t,a){const x=t.x,z=t.z;this.atis(s,t,a,1.18,0,'b_yagmur',(px,py,pz)=>{kdNinOk(0,s.lv,px,py,pz,px+Math.sin(face)*5,py+13,pz+Math.cos(face)*5,30);kdNinSes('sk_yel',.5,.9);const cx=kdAttackable(t)?t.x:x,cz=kdAttackable(t)?t.z:z,D=2;later(.32,()=>{if(dead||me!==a)return;kdNinYagmur(s.lv,cx,cz,s.radius,D);CH.push({t:D*.9,k:.14,tick:D*.9/s.hits,x:cx,z:cz,fn:c=>{for(const e of inR(c.x,c.z,s.radius))if(kdAttackable(e))skHit.call(s,e,s.mult);if(Math.random()<.6)playSnd('swing',cx,cz,.25,.8)}})})})},
 zehirok(s,t,a){this.atis(s,t,a,.92,2,'b_guc',(x,y,z)=>{const ty=kdNinBoy(t);kdNinOk(2,s.lv,x,y,z,t.x,ty,t.z,38);later(Math.hypot(t.x-x,t.z-z)/38,()=>{if(!kdAttackable(t))return;for(let i=0;i<7;i++){const q=i*.9;kdNinPuf(kdNinArt(s.lv).edge,t.x,ty-.2,t.z,.3,1.1,1,Math.sin(q),.7,Math.cos(q),.9)}const tut=t.kind!=='stone'&&Math.random()*100<s.sans;skHit.call(s,t,s.mult,tut?{poison:s.dot,poisonT:s.dotT}:{});if(tut&&!t.dead)pop(t.x,ty+1,t.z,'Zehirlendi','sk')})})},
 ejder(s,t,a){const T=1.72,k=T/2.02;kdNinSes('sk_ejder',.35,1.25);for(let i=0;i<14;i++)later(.45+i*.045,()=>{if(dead||me!==a||!me.kdNin?.cikis)return;const [x,y,z]=me.kdNin.cikis,q=Math.random()*6.28,w=Math.random()*6.28;kdNinPuf(i%2?kdNinArt(s.lv).edge:kdNinArt(s.lv).spark,x+Math.sin(q)*.9,y+Math.sin(w)*.7,z+Math.cos(q)*.9,.34,.10,.34,-Math.sin(q)*.9,-Math.sin(w)*.7,-Math.cos(q)*.9,1)});
  this.atis(s,t,a,T,3,'b_ejder',(x,y,z)=>{const ty=kdNinBoy(t);kdNinEjder(s.lv,x,y,z,t.x,ty,t.z,26);kdNinOk(1,s.lv,x,y,z,t.x,ty,t.z,26);kdNinSes('sk_ejder',.6,1);kdImpactKick(kdSkillRank(s.lv).shake);later(Math.hypot(t.x-x,t.z-z)/26,()=>{const tx=t.x,tz=t.z;kdNinCatlak(s.lv,tx,tz,s.radius,2);kdNinIsin(s.lv,tx,ty,tz,s.radius*.75,.7,3);kdNinHalka(s.lv,tx,gY(tx,tz)+.14,tz,0,s.radius*1.1,.9,1);kdImpactKick(kdSkillRank(s.lv).shake*1.6);playSnd('hy_yer',tx,tz,.7,.95);for(const e of inR(tx,tz,s.radius))if(kdAttackable(e))skHit.call(s,e,s.mult*(e===t?1:.62))})})},
 ruzgar(s,t,a){kdNinKlip('b_guclen',1);kdNinSes('sk_yel',.45,1);later(.45,()=>{if(dead||me!==a)return;P.fx.ruzgar={v:s.v,t:s.dur,lv:s.lv};kdLookT=0;calc();kdNinGuclen(0,s.lv,P.x,P.y,P.z);log(s.n+': hareket +%'+kdNinHiz(s.lv)+' · atış hızı +%'+(s.v*1.2).toFixed(0)+' · kaçınma +%'+(s.v*.8).toFixed(0)+' · '+s.dur.toFixed(0)+' sn','#9ff0f0')})}
};
{const o=skill;skill=function(i){if(P.cls!=='nin')return o(i);if(dead||PAUSED)return;if(kdNinKos||kdNinIlerle)return;if(!kdFlowReady(i))return;const b=SKILLS()[i];if(!b){log(P.lvl<SPEC_LV?'5. seviyede Yetenek Ustası Doruk ile konuş.':'Yetenek Ustası Doruk’tan bir sanat seç.','#b9a98a');return}if(!skOpen(i)){log(`${b.n} henüz öğrenilmedi. Yetenek penceresinden (L) puan ver.`,'#b9a98a');return}return kdNinSkill(i)}}
// Atılma ve ilerleyen dönüş: yalnız arazi durdurur, kalabalık iki yana açılır.
{const o=update;update=function(dt){
 const c=kdNinKos,ox=P.x,oz=P.z;o(dt);
 if(kdNinIlerle){
  const g=kdNinIlerle,clip=me?.an?.cur;
  if(dead||me!==g.a||clip?.getClip()?.name!=='kd_wsk_nin_d_kasirga')kdNinIlerle=null;
  else{
   g.age=Math.max(g.age,clip.time);face=g.yon;me.obj.rotation.y=face;
   const ilerle=t=>{
    const yol=Math.max(0,Math.min(1,(t-.12)/1.08))*5.46;
    while(!g.duvar&&g.yol<yol-1e-6){
     const d=Math.min(.12,yol-g.yol),x=P.x+g.dx*d,z=P.z+g.dz*d;
     if(!moveOk(P.x,P.z,x,z)||typeof kdDuelBlocks==="function"&&kdDuelBlocks(P.x,P.z,x,z)){g.duvar=true;break}
     P.x=x;P.z=z;g.yol+=d
    }
    P.y=gY(P.x,P.z);me.obj.position.set(P.x,P.y,P.z)
   };
   while(g.n<3&&g.age>=.30+.36*g.n){ilerle(.30+.36*g.n);kdNinDevir(g,g.n++)}
   ilerle(g.age);if(g.age>=1.2)kdNinIlerle=null
  }
 }
 if(!c||kdNinKos!==c)return;if(dead||me!==c.a){kdNinKos=null;return}
 const iade=y=>{kdNinKos=null;P.mp=Math.min(S.mp,P.mp+c.s.mp);const i=SKILLS().findIndex(k=>k.id===c.s.id);if(i>=0)cds[i]=Math.min(cds[i],.6);if(y)log(y,'#ffbd84')};
 if(!kdAttackable(c.t))return iade();P.x=ox;P.z=oz;c.age+=dt;const R_=c.t.korKey?kdNinTasMenzil(c.t)-.44:Math.min(kdDevMenzil(c.t),Math.max(1.12,kdBodyRadius(c.t)+.42));if(!c.arandi&&!losOk(P.x,P.z,c.t.x,c.t.z))kdDevYol(c);
 let d=d2(c.t),left=Math.min(30*dt,d-R_),ok=true;while(left>0&&(d=d2(c.t))>R_){while(c.yol&&Math.hypot(c.yol[0][0]-P.x,c.yol[0][1]-P.z)<.3){c.yol.shift();if(!c.yol.length)c.yol=null}const h=c.yol?c.yol[0]:[c.t.x,c.t.z],s=Math.min(.12,left,d-R_+.001);if(!kdDevAdim(Math.atan2(h[0]-P.x,h[1]-P.z),s)){ok=false;break}left-=s}
 for(const e of ents){if(e===c.t||e.kind!=='mob'||e.dead||e.chief)continue;const q=d2(e),r=.5+kdBodyRadius(e)*.8;if(q<r){const a=q>.05?Math.atan2(e.x-P.x,e.z-P.z):face+1.57,x=P.x+Math.sin(a)*r,z=P.z+Math.cos(a)*r;if(moveOk(e.x,e.z,x,z)){e.x=x;e.z=z}}}
 d=d2(c.t);c.sik=ok?0:c.sik+dt;if(c.sik>.08&&!c.arandi)kdDevYol(c);P.y=gY(P.x,P.z);faceTo(c.t);me.obj.position.set(P.x,P.y,P.z);me.obj.rotation.y=face;me.an.loop('run',2.4);if((c.iz-=dt)<=0){c.iz=.085;kdNinSuret(.56,c.s.lv);kdNinPuf(kdNinArt(c.s.lv).edge,P.x,P.y+.8,P.z,.3,.95,.5,0,.3,0,.8)}
 if(d<=R_+.06||c.sik>.3&&d<=atkRange(c.t)+1.2){kdNinKos=null;c.bit();return}if(c.sik>.45||c.age>2.4)iade('Hedefe giden yol kapalı.')}}

/* ---- dal seçimi: Yetenek Ustası Doruk ---- */
const kdNinDalPara=()=>P.lvl*1500;
function kdNinDalSec(k){
 if(P.cls!=='nin'||!KD_NIN_DAL.includes(k)||P.lvl<SPEC_LV||P.ninDal===k)return false;const eski=P.ninDal;
 if(eski){const bedel=kdNinDalPara();if(P.gold<bedel){log('Dal değiştirmek için '+fmt(bedel)+' akçe gerekiyor.','#ff8a70');return false}P.gold-=bedel;
  // Harcanan puan, kitap ve taş geri verilir.
  const a=P.ss?.[eski]?.a||[];a.forEach((l,i)=>{if(l>1)P.sp=(P.sp||0)+Math.min(l,16)-1;const kt=Math.max(0,Math.min(9,l-16)),ts=Math.max(0,Math.min(9,l-25));if(kt)P.mats['book_'+eski+'_'+i]=(P.mats['book_'+eski+'_'+i]||0)+kt;if(ts)P.mats[KD_GRAND_STONE]=(P.mats[KD_GRAND_STONE]||0)+ts});
  for(let i=0;i<SPECS[k].act.length;i++){const o='book_'+eski+'_'+i,y='book_'+k+'_'+i;if(P.mats[o]>0){P.mats[y]=(P.mats[y]||0)+P.mats[o];delete P.mats[o]}}delete P.ss[eski]}
 P.ninDal=k;P.specInit=1;P.spec=null;for(const f of ['ruzgar','gizli'])delete P.fx?.[f];kdEnsureSpec(P,true);P.quickSlots=null;cds.fill(0);refreshBooks();calc();renderHot();qEvent('spec','*');refreshWins();save();banner(SPECS[k].n);log(SPECS[k].n+' · '+SPECS[k].act.map(a=>a.n).join(' · '),'#ffd78a');return true;
}
function kdNinDalHtml(){
 if(P.lvl<SPEC_LV)return '<p>Henüz hazır değilsin. 5. seviyeye ulaştığında yanıma dön.</p>';const sec=P.ninDal;
 return '<p class="k-note">'+(sec?'Yolun: <b>'+esc(SPECS[sec].n)+'</b>. Değiştirirsen puanların, kitapların ve taşların geri verilir. Bedeli '+fmt(kdNinDalPara())+' akçe.':'Eğitime hazırsın, '+esc(P.name)+'. İki sanattan birini seç.')+'</p><div class="kd-nin-dal">'+KD_NIN_DAL.map(k=>{const s=SPECS[k];return '<section class="'+(sec===k?'on':'')+'"><h4>'+esc(s.n)+'</h4><p>'+esc(s.d)+'</p><ul>'+s.act.map(a=>'<li>'+kdNinIko(a.ic)+'<span><b>'+esc(a.n)+'</b><small>'+esc(a.d)+' · '+a.cd+' sn</small></span></li>').join('')+'</ul>'+(sec===k?'<button class="mb" data-kd-open-skills>Yeteneklerim</button>':'<button class="mb" data-nin-dal="'+k+'">'+(sec?'Bu sanata geç':'Bu sanatı seç')+'</button>')+'</section>'}).join('')+'</div>';
}
const kdNinIko=ic=>'<i style="'+icoPos(ic,38)+'"></i>';
{const o=renderSysBody;renderSysBody=function(){if(sysKind!=='master'||P.cls!=='nin')return o();if($('#wSys').hidden)return;$('#sysT').textContent='Yetenek Ustası Doruk';$('#sysBd').innerHTML=kdNinDalHtml()}}
document.addEventListener('click',e=>{const k=e.target.closest('[data-nin-dal]')?.dataset.ninDal;if(!k||dead||sysKind!=='master'||!nearNpc('ustasi'))return;const s=SPECS[k];
 if(P.ninDal)kdSor({baslik:s.n,html:'<p><b>'+esc(s.n)+'</b> yoluna geçiyorsun. Bedeli '+fmt(kdNinDalPara())+' akçe. Harcadığın puan, kitap ve taşlar geri verilir.</p>',evet:'Geç',hayir:'Vazgeç',ok(){if(nearNpc('ustasi')&&kdNinDalSec(k))openSys('master')}});else if(kdNinDalSec(k))openSys('master')});
