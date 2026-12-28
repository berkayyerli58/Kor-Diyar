/* =================== AY IŞIĞI · İKİ YOL (245) ===================
   Ejderha Gücü ve İyileştirme. Yol Doruk'ta seçilir; kademeler, kısayollar ve beklemeler yol başına ayrı saklanır.
   Bu dosya: tanımlar, sayılar, kayıt taşıma, yol seçimi, hedefleme, hasar, güçlendirmeler, ağ. Görünüş game_ay_fx.js'te.
   Yetki: oyunda sunucu hakemi yoktur. Hasarı ve güçlendirmeyi alan istemci kendi üzerinde doğrular ve uygular; bu, hileye
   karşı sunucu güvenliği değildir. Yaratık hasarı oyunun ortak yaratık yolundan (hurtEnt) geçer. */
const KD_AY_DAL=['spi_ejderha','spi_sifa'];
/* Bütün denge sayıları. Dörtlüler: 1, M1, G1 ve P kademesindeki değerler; aradaki kademeler doğrusal artar. */
const KD_AY_AYAR=Object.freeze({
 sp:.6,            // tarif edilen SP bedelleri Sv. 120 havuzuna göredir; oyunun havuzuna bu oranla iner
 yanik:{tik:3,adet:4,guc:.30,pvpAdet:2},           // 12 sn, 3 saniyede bir; kritik vurmaz
 yavas:{sure:10,oran:[.40,.46,.50,.55]},sersem:{sure:3},
 direnc:{patron:.4,elit:.7},                       // durum etkisi şansı çarpanı
 yansitma:{oran:[20,30,40,50],pvp:.5,patron:.25,sef:.35,elit:.7,tavan:.25}, // geri dönen hasarın payı (%), şanstan ayrı
 kendi:{kutsama:1.1,yansitma:1.05,yardim:1.25,cabuk:1.1,saldiri:1},         // büyüyü yapanın kendi payı; bir kez uygulanır
 hareket:.5,       // tarif edilen hareket değeri oyunun yüzde birimine yarı oranla çevrilir
 sifa:{atk:1064,taban:.12,us:.75,tavan:1.35,pvp:.6},                        // büyü saldırısı → iyileştirme gücü
 menzil:20,kabul:22,ara:6                          // destek uzaklığı, alıcı denetimi, aynı kişiden en kısa aralık (sn)
});
SPECS.spi_ejderha={cls:'spi',n:'Ejderha Gücü',d:'Ejderhanın kadim gücünü kullanarak düşmanlarını alevlerle kuşatır. Müttefiklerine koruma, yansıtma ve kritik vuruş gücü kazandırır.',col:'#ffb070',act:[
 {id:'aytilsim',n:'Uçan Tılsım',t:'ay',ay:'tilsim',mult:3.3,cd:9,en:5,menzil:13,alan:2.4,yavas:[3.5,31.8,52,79.1],sps:[40,130,194,280],st:[4,0],ic:'aytilsim',d:'Mühürlü bir tılsım fırlatırsın. Hedefte patlar, çevresindekilere azalan hasar verir ve yavaşlatabilir.'},
 {id:'aydarbe',n:'Ejderha Darbesi',t:'ay',ay:'darbe',mult:3.4,cd:10,en:10,menzil:9,len:13,w:2.6,yak:[12,32,46,66],sps:[64,190,279,400],st:[4,5],ic:'aydarbe',d:'Çanından çıkan ejderha yerde kıvrılarak ilerler. Yolundaki her düşmana bir kez hasar verir, yakabilir.'},
 {id:'aykukreme',n:'Ejderha Kükremesi',t:'ay',ay:'kukreme',mult:4,cd:12,en:15,self:true,radius:7.5,yak:[12,32,46,66],sps:[89,260,381,545],st:[4,0],ic:'aykukreme',d:'Hedef seçmeden çevrende dört ejderha yükseltirsin. Alandaki sıradan düşmanlar yere düşer, yakabilir.'},
 {id:'aykutsama',n:'Kutsama',t:'ay',ay:'kutsama',buff:1,cd:10,v:[19.7,26.8,30.6,34.6],sure:[54,90,115,150],sps:[49,135,195,277],st:[4,5],ic:'aykutsama',d:'Seni ve yakındaki grubunu korur. Yakın dövüşteki normal vuruşların hasarı azalır.'},
 {id:'ayyansitma',n:'Yansıtma',t:'ay',ay:'yansitma',buff:1,cd:10,v:[6,14.8,21.1,29.5],sure:[70,160,224,310],sps:[72,180,256,360],st:[4,0],ic:'ayyansitma',d:'Seni ve yakındaki grubunu saran ayna parçaları, alınan yakın dövüş hasarının bir bölümünü geri çevirebilir.'},
 {id:'ayyardim',n:'Ejderha Yardımı',t:'ay',ay:'yardim',buff:1,cd:10,v:[1,9.1,13.7,18.8],sure:[65,112,145,185],sps:[59,140,197,275],st:[4],ic:'ayyardim',d:'Küçük bir ejderha çevrende döner ve silahına siner. Senin ve yakındaki grubunun kritik şansı artar.'}]};
SPECS.spi_sifa={cls:'spi',n:'İyileştirme',d:'Gökyüzünün yıldırım gücünü kontrol eder. Müttefiklerinin yaralarını iyileştirir, olumsuz etkileri temizler ve savaş hızlarını artırır.',col:'#9fd8ff',act:[
 {id:'simsekat',n:'Şimşek Atma',t:'ay',ay:'at',mult:3.2,cd:8,en:5,menzil:14,alan:2.0,sps:[40,130,194,280],st:[4,5],ic:'simsekat',d:'Çanından hızlı bir şimşek fırlar. Hedefe ve hemen yanındakilere hasar verir.'},
 {id:'simsekcagir',n:'Şimşek Çağırma',t:'ay',ay:'cagir',mult:3.7,cd:10,en:16,menzil:12,radius:5,sersem:[3,10,14,20],sps:[65,200,296,425],st:[4,0],ic:'simsekcagir',d:'Hedefin üstünde bulut toplanır, gökten kalın bir yıldırım iner. Alandaki düşmanları sersemletebilir.'},
 {id:'simsekpence',n:'Şimşek Pençesi',t:'ay',ay:'pence',mult:3,cd:9,en:5,menzil:11,sicra:7,yavas:[10.3,30.5,44.9,64.3],sps:[50,130,204,290],st:[4,0],ic:'simsekpence',d:'Üç şimşek pençesi hedefi yarar ve yakındaki düşmanlara sıçrar. Her düşmana bir kez vurur, yavaşlatabilir.'},
 {id:'aysifa',n:'Şifa',t:'ay',ay:'sifa',buff:1,cd:10,v:[1065,1775,2280,2959],arin:[24,60,85,100],sps:[52,165,204,290],st:[4],ic:'aysifa',d:'Seni ve yakındaki grubunu iyileştirir. Zehir ve yavaşlama etkisini temizleyebilir. Düşman gerekmez.'},
 {id:'aycabuk',n:'Çabukluk',t:'ay',ay:'cabuk',buff:1,cd:10,v:[19,35,46,61],v2:[4,19,30,44],sure:[65,110,142,185],sps:[66,120,158,210],st:[5],ic:'aycabuk',d:'Seni ve yakındaki grubunu hızlandırır. Büyü hızı Ay Işığı becerilerinde geçerlidir.'},
 {id:'aysaldiri',n:'Yıldırım Halkası',t:'ay',ay:'halka',sound:'pence',self:true,cd:10,mult:3.2,radius:4.8,en:9,sps:[67,135,183,247],st:[4,0],ic:'aysaldiri',d:'Çanından yayılan yıldırım halkası çevrendeki düşmanlara bir kez vurur. Hedef seçmen gerekmez.'}]};
const KD_AY_RENK=0xffce9a;for(const k of KD_AY_DAL)for(const b of SPECS[k].act)b.col=KD_AY_RENK;
CLASSES.spi.skills=SPECS.spi_ejderha.act.map(s=>({...s,lvl:1}));
// Destek becerileri: ağdaki numara → beceri, P.fx anahtarı.
const KD_AY_DESTEK=['kutsama','yansitma','yardim','sifa','cabuk','saldiri'];
const KD_AY_FX={kutsama:'ayBlessing',yansitma:'ayYansit',yardim:'ayYardim',cabuk:'ayCabuk',saldiri:'aySaldiri'},KD_AY_FXK=Object.fromEntries(Object.entries(KD_AY_FX).map(([a,b])=>[b,a]));
Object.assign(FXN,{ayBlessing:'Kutsama',ayYansit:'Yansıtma',ayYardim:'Ejderha Yardımı',ayCabuk:'Çabukluk',aySaldiri:'Saldırı+'});
const kdAyTanim=Object.fromEntries(KD_AY_DAL.flatMap(k=>SPECS[k].act.map(b=>[b.ay,b])));
// Read pre-249 effects until expiry. No longer a learnable or network-cast buff.
kdAyTanim.saldiri={id:'aysaldiri',n:'Saldırı+',t:'ay',ay:'saldiri',buff:1,cd:10,v:[4.9,22,34.2,50.5],sure:[65,110,142,185],sps:[67,135,183,247],st:[4,0],ic:'aysaldiri',d:'Senin ve yakındaki grubunun saldırı değerini artırır. Silah parlaklığını ve diğer güçlendirmeleri bozmaz.'};
/* İleride gelecek yelpaze için tek değişim noktası. Bugün tek silah çandır; iki yol da çanla çalışır. */
const KD_AY_SILAH=Object.freeze({can:{bak:a=>!!a?.kdFan?.holder?.parent,agiz:a=>a.kdFan.holder.localToWorld(new THREE.Vector3(0,.42,0))}});
const kdAySilah=a=>Object.values(KD_AY_SILAH).find(s=>s.bak(a))||null;

/* ---- kademe sayıları ---- */
function kdAyAra(A,lv){const l=Math.max(1,Math.min(34,Math.floor(lv)||1)),K=[1,16,25,34],i=l<16?0:l<25?1:2,u=(l-K[i])/(K[i+1]-K[i]);return A[i]+(A[i+1]-A[i])*Math.min(1,u)}
const kdAyYuv=(v,n=1)=>{const q=10**n;return Math.round(v*q)/q};
// Statü katkısı küçüktür ve tavanlıdır: becerinin gücünü asıl silah ve kademe belirler.
const kdAyStat=(L,p=P)=>{const s=typeof kdJournal==='function'?kdJournal(p).stats:[];return 1+Math.min(.12,(L||[]).reduce((n,i)=>n+(s[i]||0),0)/1800)};
function kdAySayi(b,lv){
 const o={sps:0,mp:Math.max(1,Math.round(kdAyAra(b.sps,lv)*KD_AY_AYAR.sp)),cd:b.cd};delete o.sps;
 if(b.mult)o.mult=b.mult*(1+.042*(Math.max(1,lv)-1));
 for(const k of ['yavas','yak','sersem','arin'])if(b[k])o[k]=kdAyYuv(Math.min(100,kdAyAra(b[k],lv)));
 if(b.buff){o.v=kdAyYuv(kdAyAra(b.v,lv));if(b.sure)o.dur=Math.round(kdAyAra(b.sure,lv));if(b.v2)o.v2=kdAyYuv(kdAyAra(b.v2,lv))}
 if(b.ay==='yansitma')o.oran=Math.round(kdAyAra(KD_AY_AYAR.yansitma.oran,lv));
 return o}
{const o=skStat;skStat=function(i){const b=SKILLS()[i];if(b?.t!=='ay')return o(i);const l=Math.max(1,skLv(i)),r=kdSkillRank(l);return {...b,name:b.n,...kdAySayi(b,l),col:r.hi,lv:l,rank:r.index}}}
{const o=kdCastReach;kdCastReach=function(s,t){return s?.t==='ay'?s.menzil||0:o(s,t)}}
{const o=kdMagicClipName;kdMagicClipName=function(s,c){return s?.t==='ay'?'kd_magic_'+s.id:o(s,c)}}

/* ---- kayıt taşıma: eski İlahi Ruh → iki yol. Bir kez çalışır, eski hâli arşivlenir. ---- */
let KD_AY_ICI=false; // çok eski kayıtlar önce önceki düzene (spi_ilahi) çevrilir
const kdAyDalOf=p=>KD_AY_ICI?'spi_ilahi':KD_AY_DAL.includes(p?.ayDal)?p.ayDal:null;
// eski yuva → [yol, yeni yuva]; null: karşılığı yok, harcanan her şey geri verilir
const KD_AY_HARITA=[null,null,['spi_ejderha',3],['spi_ejderha',2],['spi_sifa',5]];
const KD_AY_KITAP=[['spi_ejderha',0],['spi_ejderha',1],...KD_AY_HARITA.slice(2)];
function kdAyKitap(p){for(const m of [p.mats,p.depotStacks?.mats])if(m)for(const e of ['spi_ilahi','spi_ejder'])for(let i=0;i<5;i++){const k='book_'+e+'_'+i,n=m[k];if(n===undefined)continue;delete m[k];if(n>0){const [d,j]=KD_AY_KITAP[i],to='book_'+d+'_'+j;m[to]=(m[to]||0)+n}}}
function kdAyGoc(p){
 if(p?.cls!=='spi'||KD_AY_ICI||p.kdAyRev===1)return;
 KD_AY_ICI=true;try{kdEnsureSpec(p)}finally{KD_AY_ICI=false}
 p.kdAyRev=1;p.mats=p.mats||{};const eski=p.ss?.spi_ilahi?.a;
 if(Array.isArray(eski)){
  p.kdAyArsiv={v:245,ss:JSON.parse(JSON.stringify(p.ss)),sp:Number(p.sp)||0,quick:Array.isArray(p.quickSlots)?p.quickSlots.map(q=>q?{...q}:null):null,tas:p.mats[KD_GRAND_STONE]||0};
  const yeni=Object.fromEntries(KD_AY_DAL.map(k=>[k,SPECS[k].act.map(()=>1)]));let sp=0;
  for(let i=0;i<5;i++){const l=Math.max(0,Math.min(ACT_MAX,Math.floor(Number(eski[i])||0)));if(l<1)continue;
   if(i>0&&i<4)sp++; // eskiden puanla açılan yuva artık derste bedava gelir
   const h=KD_AY_HARITA[i];if(h){yeni[h[0]][h[1]]=l;continue}
   sp+=Math.min(l,16)-1;const kt=Math.max(0,Math.min(9,l-16)),t=Math.max(0,Math.min(9,l-25)),[d,j]=KD_AY_KITAP[i],b='book_'+d+'_'+j;if(kt)p.mats[b]=(p.mats[b]||0)+kt;if(t)p.mats[KD_GRAND_STONE]=(p.mats[KD_GRAND_STONE]||0)+t}
  p.sp=(Number(p.sp)||0)+sp;for(const k of KD_AY_DAL)p.ss[k]={a:yeni[k]};p.ayQuick=Object.fromEntries(KD_AY_DAL.map(k=>[k,kdAyTus(p.quickSlots,k)]));p.kdAySor=1}
 if(p.ss)for(const k of ['spi_ilahi','spi_ejder'])delete p.ss[k];
 kdAyKitap(p);if(p.fx){delete p.fx.ayBlessing;delete p.fx.weaponAura}p.ayDal=null;p.spec=null;p.quickSlots=null}
// Eski kısayolda karşılığı olan beceri yerinde kalır; boşalan yerlere yolun diğer becerileri sırayla dizilir, iksirler oynamaz.
function kdAyTus(L,k){const n=KD_KEYS.length,o=Array.from({length:n},(_,i)=>{const q=L?.[i];if(!q)return null;if(q.kind!=='skill')return {...q};const h=KD_AY_HARITA[q.id];return h?.[0]===k?{kind:'skill',id:h[1]}:0}),var_=new Set(o.filter(q=>q?.kind==='skill').map(q=>q.id)),kalan=[0,1,2,3,4,5].filter(i=>!var_.has(i));
 for(const bos of [0,null])for(let i=0;i<8&&kalan.length;i++)if(o[i]===bos)o[i]={kind:'skill',id:kalan.shift()};
 if(!Array.isArray(L)&&!o[8])o[8]={kind:'pot',id:'hp'};return o.map(q=>q||null)}
refreshBooks();
{const o=useMat;useMat=function(id){if(P.cls==='spi'&&/^book_spi_(ilahi|ejder)_\d$/.test(id)){const i=+id.slice(-1),[d,j]=KD_AY_KITAP[i]||KD_AY_KITAP[0];kdAyKitap(P);return useMat('book_'+d+'_'+j)}return o.apply(this,arguments)}}

/* ---- yol seçimi ---- */
let kdAyCdSon=[];
function kdAyDalSec(k,sessiz=false){
 if(P.cls!=='spi'||!KD_AY_DAL.includes(k)||P.lvl<SPEC_LV)return false;kdEnsureSpec(P);const eski=KD_AY_DAL.includes(P.ayDal)?P.ayDal:null;if(eski===k)return false;
 if(!sessiz){const n=kdWarDalNeden();if(n){log(n,'#ff8a70');return false}}
 P.ss=P.ss||{};for(const d of KD_AY_DAL)P.ss[d]??={a:SPECS[d].act.map(()=>1)};
 const Y=P.ayQuick=P.ayQuick&&typeof P.ayQuick==='object'?P.ayQuick:{};if(eski&&Array.isArray(P.quickSlots))Y[eski]=P.quickSlots.map(a=>a?{...a}:null);
 P.ayDal=k;P.specInit=1;P.spec=null;P.kdAuraQuick=1;delete P.kdAySor;kdAyTemizle();kdEnsureSpec(P,true);P.quickSlots=Array.isArray(Y[k])?Y[k].map(a=>a?{...a}:null):kdAyTus(null,k);
 kdPendingSkill=null;cds.fill(0);const B=P.ayCd&&typeof P.ayCd==='object'?P.ayCd:(P.ayCd={});if(eski)B[eski]={t:Date.now(),c:kdAyCdSon};const z=B[k];if(z&&Array.isArray(z.c))z.c.forEach((c,i)=>{if(i<cds.length)cds[i]=Math.max(0,(+c||0)-(Date.now()-z.t)/1000)});
 refreshBooks();calc();renderHot();qEvent('spec','*');refreshWins();save();banner(SPECS[k].n);log(SPECS[k].n+' · '+SPECS[k].act.map(a=>a.n).join(' · '),'#ffd78a');return true}
function kdAyDalHtml(){
 if(P.lvl<SPEC_LV&&!spec())return '<p>Henüz hazır değilsin. 5. seviyeye ulaştığında yanıma dön.</p>';const sec=spec()?P.spec:null;
 return '<p class="k-note">'+(sec?'Yolun: <b>'+esc(SPECS[sec].n)+'</b>. İki yolun kademeleri ayrı saklanır; geçiş ücretsizdir, hiçbir şey kaybetmezsin.':P.kdAySor?'Ay Işığı artık iki yola ayrılıyor, '+esc(P.name)+'. Eski kademelerin karşılık gelen becerilere taşındı, kalan puan ve kitapların geri verildi. Yolunu seç; sonra değiştirmek ücretsiz.':'Eğitime hazırsın, '+esc(P.name)+'. İki yoldan birini seç.')+'</p><div class="kd-nin-dal">'+KD_AY_DAL.map(k=>{const s=SPECS[k],a=P.ss?.[k]?.a;
  return '<section class="'+(sec===k?'on':'')+'"><h4>'+esc(s.n)+'</h4><p>'+esc(s.d)+'</p><ul>'+s.act.map((b,i)=>'<li><i style="'+icoPos(b.ic,38,a?.[i]||0)+'"></i><span><b>'+esc(b.n)+(a?.[i]?' · '+kdRankLabel(a[i]):'')+'</b><small>'+esc(b.d)+' · '+b.cd+' sn</small></span></li>').join('')+'</ul>'+(sec===k?'<button class="mb" data-kd-open-skills>Yeteneklerim</button>':'<button class="mb" data-ay-dal="'+k+'">'+(sec?'Bu yola geç':'Bu yolu seç')+'</button>')+'</section>'}).join('')+'</div>'}
{const o=renderSysBody;renderSysBody=function(){if(sysKind!=='master'||P.cls!=='spi')return o();if($('#wSys').hidden)return;$('#sysT').textContent='Yetenek Ustası Doruk';$('#sysBd').innerHTML=kdAyDalHtml()}}
document.addEventListener('click',e=>{const k=e.target.closest('[data-ay-dal]')?.dataset.ayDal;if(k&&!dead&&sysKind==='master'&&(P.kdAySor||nearNpc('ustasi'))&&kdAyDalSec(k))openSys('master')});
{const o=enterWorld;enterWorld=async function(){const r=await o.apply(this,arguments);if(started&&P?.cls==='spi'){kdAyYukle();if(P.kdAySor&&!P.ayDal){openSys('master');log('Ay Işığı iki yola ayrıldı. Yolunu seç; sonra Doruk’ta ücretsiz değiştirebilirsin.','#ffd78a')}}else if(started&&P)kdAyYukle();return r}}

/* ---- güçlendirmeler ---- */
let kdAySira=Date.now()%8e6|0;const KD_AY_GELEN=new Map();
const kdAyBen=()=>typeof kdMyId==='function'&&kdNet?.live?kdMyId():'ben';
// Alıcı değeri kendisi hesaplar; gönderen yalnız kademe ve tavanlı statü payı bildirir.
function kdAyDeger(ad,lv,kat=1,kendi=false){return kdAyYuv(kdAySayi(kdAyTanim[ad],lv).v*Math.max(1,Math.min(1.12,Number(kat)||1))*(kendi?KD_AY_AYAR.kendi[ad]||1:1))}
function kdAyVer(ad,{lv,kat=1,by,kimden='',n=0}){
 const k=KD_AY_FX[ad];if(!k||dead||!P)return false;const kendi=by===kdAyBen(),v=kdAyDeger(ad,lv,kat,kendi),s=kdAySayi(kdAyTanim[ad],lv),b=P.fx?.[k];
 if(b?.t>0&&b.ay){if(b.by===by&&b.n===n)return false;if(b.v>v+.05)return false} // yineleme yok, zayıf güçlüyü ezmez
 P.fx??={};const t=Date.now();P.fx[k]={ay:1,v,v2:s.v2?kdAyYuv(s.v2):0,oran:s.oran||0,t:s.dur,lv,cls:'spi',col:kdSkillRank(lv).hi,by,to:kdAyBen(),n,at:t,exp:t+s.dur*1000};
 calc();if(typeof kdLookT!=='undefined')kdLookT=0;if(typeof updHud==='function')updHud();
 if(!kendi&&kimden)log(kimden+' sana '+kdAyTanim[ad].n+' verdi: '+kdAyEtki(ad,P.fx[k])+' · '+kdAySure(s.dur),'#ffd8a8');return true}
function kdAyTemizle(){let n=0;for(const k in KD_AY_FXK)if(P?.fx?.[k]){delete P.fx[k];n++}if(n)calc();return n}
// Kayıttan dönen etki kendi bitiş saatine göre sürer; süresi oyun kapalıyken dolduysa silinir.
function kdAyYukle(){let d=0;for(const k in KD_AY_FXK){const b=P.fx?.[k];if(!b)continue;const ad=KD_AY_FXK[k],kl=(b.exp-Date.now())/1000,lv=Math.max(1,Math.min(34,b.lv|0));
 if(!b.ay||!(kl>0)||!(b.t>0)){delete P.fx[k];d=1;continue}const ust=kdAyDeger(ad,lv,1.12,true);b.lv=lv;b.v=Math.min(ust,+b.v||0);b.t=Math.min(b.t,kl,kdAySayi(kdAyTanim[ad],lv).dur)}if(d)calc()}
const kdAySure=t=>{t=Math.max(0,Math.ceil(t));return t>=60?Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):t+' sn'};
const kdTrSayi=v=>String(kdAyYuv(v)).replace('.',',');
const kdAyEtki=(ad,s)=>({kutsama:()=>'yakın dövüş hasarı -%'+kdTrSayi(s.v),yansitma:()=>'yansıtma şansı %'+kdTrSayi(s.v)+' (hasarın %'+s.oran+' kadarı)',yardim:()=>'kritik şansı +%'+kdTrSayi(s.v),cabuk:()=>'hareket +%'+kdTrSayi(s.v*KD_AY_AYAR.hareket)+', büyü hızı +%'+kdTrSayi(s.v2),saldiri:()=>'saldırı değeri +'+kdTrSayi(s.v),sifa:()=>'can +'+fmt(Math.round(s.v*kdAySifaGuc()))})[ad]();
{const o=calc;calc=function(){o();if(!S||!P?.fx)return;const f=k=>{const b=P.fx[k];return b?.ay&&b.t>0?b:null};let b;S.kdBuyu=0;
 if(b=f('ayYardim'))S.crit=Math.min(80,(S.crit||0)+b.v);
 if(b=f('ayCabuk')){S.mspd=(S.mspd||0)+b.v*KD_AY_AYAR.hareket;S.kdBuyu=b.v2||0}
 if(b=f('aySaldiri'))S.atk=(S.atk||0)+Math.round(b.v)}}
{const o=die;die=function(){const r=o.apply(this,arguments);if(!kdReplay&&dead)kdAyTemizle();return r}}
{const o=update;update=function(dt){o(dt);if(!started||!P||kdReplay)return;if(P.cls==='spi')kdAyCdSon=Array.from(cds);const t=Date.now();for(const k in KD_AY_FXK){const b=P.fx?.[k];if(b?.ay&&b.exp){const q=(b.exp-t)/1000;if(q<b.t)b.t=Math.max(.001,q)}}kdAyYanTik(dt)}}

/* ---- alınan yakın dövüş hasarı: Kutsama azaltır, Yansıtma geri çevirir ----
   hurtMe, PvP ve düello aynı kapıdan geçer. duz: yalnız normal vuruş. Yansıyan hasar 'yansima' türüyle gider ve bir daha yansımaz. */
function kdAyAlinan(d,src,duz,pvp=null){
 if(!duz||!src||!(d>0)||dead)return d;const u=Math.hypot(src.x-P.x,src.z-P.z);if(!(u<=(pvp?4.4:reach(src)+1.5)))return d;
 const b=P.fx?.ayBlessing,y=P.fx?.ayYansit,dir=Math.atan2(src.x-P.x,src.z-P.z);
 if(b?.ay&&b.t>0){d*=1-Math.min(60,b.v)/100;if(throttle('ayk',.18))kdAyFx('korudu',b.lv,P.x,P.y,P.z,dir)}
 if(y?.ay&&y.t>0&&d>=1&&Math.random()*100<y.v){const Y=KD_AY_AYAR.yansitma,c=pvp?Y.pvp:src.kind==='boss'?Y.patron:src.chief?Y.sef:src.elite?Y.elit:1,m=Math.min(d*(y.oran||20)/100*c,S.hp*Y.tavan);
  if(m>=1&&src.kind!=='stone'){kdAyFx('yansidi',y.lv,P.x,P.y,P.z,dir,src.x,src.z);playSnd('ai_yansidi',undefined,undefined,.5,1);later(.10,()=>{if(dead)return;const e=pvp?(pvp.duel?kdDuel.ent:kdPvp.ent.get(pvp.id)):src;if(e&&!e.dead)kdAyDirekt(e,m,'yansima')})}}
 return d}
// Sabit hasar: kritik, delme ve tür bonusu katılmaz.
function kdAyDirekt(e,d,tur){if(!e||e.dead||!(d>0)||!(S.atk>0))return;const K=['crit','pierce','vsmon','vsboss','vsstone'],q=K.map(k=>S[k]);S.crit=0;S.pierce=100;S.vsmon=S.vsboss=S.vsstone=0;try{hurtEnt(e,d/S.atk,tur)}finally{K.forEach((k,i)=>S[k]=q[i])}}
{const o=landImpact;landImpact=function(t,heavy,melee,opts){const r=o.apply(this,arguments),b=P.fx?.ayYardim;if(r&&t?.kdCritical&&b?.ay&&b.t>0&&throttle('aykr',.35))kdAyFx('krit',b.lv,t.x,gY(t.x,t.z)+1.15*sizeOf(t),t.z,face);return r}}

/* ---- durum etkileri ---- */
const KD_AY_YAN=new Set();
const kdAySans=(e,p)=>Math.random()*100<p*(e.kind==='boss'||e.chief?KD_AY_AYAR.direnc.patron:e.elite?KD_AY_AYAR.direnc.elit:1);
function kdAyYak(e,s){if(e.dead||e.kind==='stone'||!kdAySans(e,s.yak))return;const Y=KD_AY_AYAR.yanik,pv=e.kdPvp||e.kdDuel;e.kdAyYan={k:Y.tik,n:pv?Y.pvpAdet:Y.adet,d:S.atk*KD_SKILL_DMG*Y.guc*(1+.03*s.lv)*kdAyStat(s.st)*(pv?.6:1),lv:s.lv,by:P};KD_AY_YAN.add(e);kdAyFx('yandi',s.lv,e.x,gY(e.x,e.z),e.z,0,sizeOf(e))}
function kdAyYanTik(dt){for(const e of KD_AY_YAN){const y=e.kdAyYan;if(!y||e.dead||y.by!==P||!ents.includes(e)){delete e.kdAyYan;KD_AY_YAN.delete(e);continue}y.k-=dt;if(y.k>0)continue;y.k+=KD_AY_AYAR.yanik.tik;y.n--;kdAyDirekt(e,y.d,'dot');if(!e.dead)kdAyFx('yandi',y.lv,e.x,gY(e.x,e.z),e.z,0,sizeOf(e));if(y.n<=0){delete e.kdAyYan;KD_AY_YAN.delete(e)}}}
function kdAyVur(s,e,oran,dir,yer){
 if(!kdAttackable(e))return false;const h=e.hp,o={};if(s.yavas&&e.kind!=='stone'&&kdAySans(e,s.yavas)){o.slow=KD_AY_AYAR.yavas.oran[s.rank];o.slowT=KD_AY_AYAR.yavas.sure}if(s.sersem&&e.kind!=='stone'&&kdAySans(e,s.sersem))o.stun=KD_AY_AYAR.sersem.sure;
 skHit.call(s,e,s.mult*oran*kdAyStat(s.st),o);kdZihinSonVurus=now;const vurdu=e.hp<h||e.kdDuel||e.kdPvp;if(!vurdu)return false;
 if(e.hp<h&&!e.kdDuel&&!e.kdPvp)kdAyTok(s,e);
 if(s.yak)kdAyYak(e,s);if(o.stun)kdAyFx('sersem',s.lv,e.x,gY(e.x,e.z)+2*sizeOf(e),e.z);if(yer&&e.kind==='mob'&&!e.dead&&typeof kdKnockDown==='function')kdKnockDown(e,dir);return true}
const kdAyYakin=(x,z,r,t,n)=>{const L=inR(x,z,r).filter(e=>kdAttackable(e)&&(e===t||e.korKey||losOk(x,z,e.x,e.z))).sort((a,b)=>(b===t)-(a===t)||Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));return L.slice(0,n)};
// One confirmed pulse per short cluster, including chained lightning and dragon sweeps.
function kdAyTok(s,e){
 if(kdReplay||!throttle('ayEcho',.18))return;
 kdAyFx('echo',s.lv,e.x,gY(e.x,e.z)+(e.kind==='stone'?2:1.05*sizeOf(e)),e.z,0,1.16);
 if(!kdAySakin())kdImpactKick(kdSkillRank(s.lv).shake)
}
function kdAyBellContact(t,y,heavy,critical){
 const f=P.fx?.aySaldiri,b=P.fx?.ayYardim;
 const lv=Math.max(f?.t>0?f.lv:1,b?.t>0?b.lv:1)||1;
 kdAyFx('echo',lv,t.x,y,t.z,0,heavy?1:critical?.86:.68);
 return kdSkillRank(lv).hi
}

/* ---- hedef: dost ---- */
const kdAyDusman=id=>typeof kdPvp!=='undefined'&&kdPvp.ent.has(id)||typeof kdDuel!=='undefined'&&kdDuel.id===id;
function kdAyDost(){const t=kdBlessTarget();return t&&!kdAyDusman(t.id)&&Math.hypot(t.x-P.x,t.z-P.z)<=KD_AY_AYAR.menzil?t:null}
function kdAyAlicilar(){const m=new Map(),t=kdAyDost();if(t)m.set(t.id,t);
 if(kdParty&&kdNet.live)for(const q of kdParty.members){if(q.id===kdRoomUI.me()||q.dead||m.has(q.id)||kdAyDusman(q.id))continue;const f=kdFast.get(q.id),l=f?.last;if(l&&Math.hypot(l.x-P.x,l.z-P.z)<=KD_AY_AYAR.menzil)m.set(q.id,{id:q.id,name:q.name,x:l.x,z:l.z,net:f.netId})}
 return {secili:t,hepsi:[...m.values()]}}
const kdAySifaGuc=()=>{const A=KD_AY_AYAR.sifa;return Math.min(A.tavan,(A.taban+(1-A.taban)*Math.max(0,S.atk/A.atk)**A.us)*kdAyStat([4]))};
function kdAySifa(lv,guc,kimden=''){
 if(dead||!P)return 0;const s=kdAySayi(kdAyTanim.sifa,lv),dovus=typeof kdPvpDovus==='function'&&kdPvpDovus()||kdDuel?.on,m=Math.round(s.v*Math.max(0,Math.min(KD_AY_AYAR.sifa.tavan,guc))*(dovus?KD_AY_AYAR.sifa.pvp:1)),g=Math.max(0,Math.min(m,Math.floor(S.hp-P.hp)));
 P.hp=Math.min(S.hp,P.hp+g);pop(P.x,P.y+2.6,P.z,g>0?'+'+fmt(g):'Can tam','hl');
 // Yalnız zehir ve yavaşlama temizlenir; tutulma, düşme ve oyunun kendi cezaları kalır.
 if((P.fx?.zehir||typeof kdSlowT!=='undefined'&&kdSlowT>0)&&Math.random()*100<s.arin){if(P.fx?.zehir)delete P.fx.zehir;kdSlowT=0;kdSlowK=1;calc();log('Olumsuz etkilerden arındın.','#a8f0cf')}
 if(kimden&&g>0)log(kimden+' seni iyileştirdi: +'+fmt(g),'#a8f0cf');updHud();return g}
function kdAyDestekYap(s){
 const k=KD_AY_DESTEK.indexOf(s.ay),{secili,hepsi}=kdAyAlicilar(),n=++kdAySira,kat=kdAyYuv(kdAyStat(s.st),3),guc=kdAyYuv(kdAySifaGuc(),3);
 if(s.ay==='sifa'){const g=kdAySifa(s.lv,guc);if(g>0)log(s.n+': +'+fmt(g)+' can','#a8f0cf')}else if(kdAyVer(s.ay,{lv:s.lv,kat,by:kdAyBen(),n}))log(s.n+': '+kdAyEtki(s.ay,P.fx[KD_AY_FX[s.ay]])+' · '+kdAySure(s.dur),'#ffd8a8');
 kdAyFx(s.ay,s.lv,P.x,P.y,P.z,face,1);
 for(const t of hepsi)kdNet.send(t.net,{t:'ky',k,lv:s.lv,g:s.ay==='sifa'?guc:kat,n});if(secili)kdPicked.id='';if(hepsi.length)log(s.n+' · '+hepsi.map(t=>t.name).join(', '),'#ffd8a8');save()}
function kdAyAl(m,p){ // başka oyuncudan gelen destek
 if(!started||dead||!P||!Number.isInteger(m.k)||m.k<0||m.k>4||!kdNum(m.lv,m.g,m.n))return;const id=kdIdOf(p),f=kdFast.get(id),l=f?.look,ad=KD_AY_DESTEK[m.k],dal=m.k<3?'spi_ejderha':'spi_sifa';
 if(!id||l?.cls!=='spi'||m.v2!==1&&l.spec!==dal||!f.last||Math.hypot(f.last.x-P.x,f.last.z-P.z)>KD_AY_AYAR.kabul||kdAyDusman(id))return;
 const an=id+':'+m.k,t=performance.now(),e=KD_AY_GELEN.get(an);if(e&&(t-e.t<KD_AY_AYAR.ara*1000||e.n===m.n))return;KD_AY_GELEN.set(an,{t,n:m.n});if(KD_AY_GELEN.size>200)KD_AY_GELEN.delete(KD_AY_GELEN.keys().next().value);
 const lv=clamp(Math.floor(m.lv),1,ACT_MAX),h=ad==='sifa'?kdAySifa(lv,m.g,p.name):kdAyVer(ad,{lv,kat:m.g,by:id,kimden:p.name,n:m.n})?1:-1;
 if(h>=0){kdAyFx(ad,lv,P.x,P.y,P.z,face,0);playSnd('ai_'+ad,undefined,undefined,.34,1)}kdNet.send(p.id,{t:'kyr',k:m.k,n:m.n,h})}
kdNet.on.ky=kdAyAl;
kdNet.on.kyr=(m,p)=>{if(!kdNum(m.k,m.n,m.h)||m.n>kdAySira||m.n<kdAySira-3||P?.cls!=='spi')return;const ad=KD_AY_DESTEK[m.k];if(ad==='sifa')log(p.name+': '+(m.h>0?'+'+fmt(Math.min(1e5,m.h))+' can':'canı zaten tam'),'#a8f0cf');else if(m.h<0&&ad)log(p.name+' üzerinde daha güçlü '+kdAyTanim[ad].n+' sürüyor.','#b9a98a')};
kdNet.on.kt=(m,p)=>kdAyAl({k:0,lv:+m.lv||1,g:1,n:performance.now()|0,v2:1},p); // eski sürümün Kutsama iletisi
// Oyuncu menüleri: yolun bütün destek becerileri.
function kdAyMenu(id){return P?.cls==='spi'?SKILLS().map((b,i)=>[b,i]).filter(([b,i])=>b.t==='ay'&&b.buff&&skOpen(i)).map(([b,i])=>[b.n,()=>{kdPicked.id=id;kdPicked.at=performance.now();if(!kdAyDost()){log('Oyuncuya yaklaş.','#ffbd84');return}skill(i)}]):[]}
// Karşı oyuncunun süren etkileri ve yolu görünümle birlikte gider.
{const o=kdLook;kdLook=function(){const l=o.apply(this,arguments);for(const k in KD_AY_FXK){const b=P.fx?.[k];if(b?.ay&&b.t>0)l.fx[k]={v:b.v,t:Math.round(b.t),lv:b.lv,col:b.col}}return l}}
{const o=kdSetLook;kdSetLook=function(p,l){const r=o.apply(this,arguments);for(const k in KD_AY_FXK){const b=l.fx?.[k];if(b&&b.t>0)p.fx[k]={ay:1,v:+b.v||0,t:Math.min(400,+b.t),cls:'spi',lv:clamp(b.lv|0,1,34),col:b.col}}return r}}

/* ---- on iki beceri ---- */
const KD_AY_HIZ={tilsim:17,at:36,darbe:13};
const kdAyEl=a=>{const p=kdMagicFocus(a,null);return p&&Math.hypot(p.x-P.x,p.z-P.z)<3?p:new THREE.Vector3(P.x,P.y+1.25,P.z)};
const kdAyAgiz=a=>kdAySilah(a)?.agiz(a)||kdAyEl(a);
// Atış: duvara çarparsa orada söner, hasar geçmez. Tek mermi, tek isabet anı.
function kdAyAtis(s,t,a,cik,ad){
 const x0=P.x,z0=P.z,D=Math.max(.6,Math.hypot(t.x-x0,t.z-z0)),sx=(t.x-x0)/D,sz=(t.z-z0)/D,acik=t.korKey||losOk(x0,z0,t.x,t.z),L=acik?D:Math.max(.5,Math.min(D,kdZihinYol(x0,z0,sx,sz,D))),x=x0+sx*L,z=z0+sz*L,T=Math.max(.06,L/KD_AY_HIZ[ad]);
 kdAyFx(ad,s.lv,cik.x,cik.y,cik.z,T,x,z);
 later(T,()=>{if(dead||me!==a)return;kdAyFx(ad+'vur',s.lv,x,gY(x,z)+1.05,z,face,s.alan);if(!acik)return;for(const e of kdAyYakin(x,z,s.alan+(t.dead?0:Math.min(1.2,Math.hypot(t.x-x,t.z-z))),t,s.en))kdAyVur(s,e,e===t?1:.55,face)})}
const KD_AY_IS={
 tilsim(s,t,a){kdAyAtis(s,t,a,kdAyEl(a),'tilsim')},
 at(s,t,a){kdAyAtis(s,t,a,kdAyAgiz(a),'at')},
 darbe(s,t,a){const dir=face,sx=Math.sin(dir),sz=Math.cos(dir),x=P.x,z=P.z,L=Math.max(2,kdZihinYol(x,z,sx,sz,s.len)),T=L/KD_AY_HIZ.darbe,c=kdAyAgiz(a),vur=new Set();kdAyFx('darbe',s.lv,c.x,c.y,c.z,dir,L,T);kdImpactKick('castHeavy');let g=0;
  const adim=()=>{if(dead||me!==a)return;g=Math.min(L,g+KD_AY_HIZ.darbe*.05);for(const e of ents){if(vur.size>=s.en)break;if(vur.has(e)||!kdAttackable(e))continue;const X=e.x-x,Z=e.z-z,u=X*sx+Z*sz,r=sizeOf(e)*.5;if(u<-.4||u>g+r||u<g-3.2||Math.abs(X*sz-Z*sx)>s.w/2+r||!(e.korKey||losOk(x,z,e.x,e.z)))continue;vur.add(e);if(kdAyVur(s,e,1,dir)){kdAyFx('isirdi',s.lv,e.x,gY(e.x,e.z)+.95*sizeOf(e),e.z,dir);kdZihinIt(e,P.x,P.z,2.2,.18)}}if(g<L)later(.05,adim)};later(.05,adim)},
 kukreme(s,t,a){kdAyPulse(s,a,true)},
 halka(s,t,a){kdAyPulse(s,a,false)},
 cagir(s,t,a){const x=a.kdAyNokta?.[0]??t.x,z=a.kdAyNokta?.[1]??t.z;a.kdAyNokta=null;kdAyFx('cagir',s.lv,x,gY(x,z),z,face,s.radius);for(const e of kdAyYakin(x,z,s.radius,t,s.en))kdAyVur(s,e,1,Math.atan2(e.x-x,e.z-z))},
 // Zincir: sırası uzaklığa göre bellidir, her düşman bir kez; halkalar .09 sn arayla ilerler.
 pence(s,t,a){const L=[t],c=kdAyEl(a);while(L.length<s.en){const q=L.at(-1),e=ents.filter(e=>!L.includes(e)&&kdAttackable(e)&&Math.hypot(e.x-q.x,e.z-q.z)<=s.sicra&&losOk(q.x,q.z,e.x,e.z)).sort((a,b)=>Math.hypot(a.x-q.x,a.z-q.z)-Math.hypot(b.x-q.x,b.z-q.z)||a.x-b.x)[0];if(!e)break;L.push(e)}
  if(!(t.korKey||losOk(P.x,P.z,t.x,t.z)))return;L.forEach((e,j)=>{const q=L[j-1];later(j*.09,()=>{if(dead||me!==a||e.dead)return;const p=q?new THREE.Vector3(q.x,gY(q.x,q.z)+1.05,q.z):c;kdAyFx('pence',s.lv,p.x,p.y,p.z,j,e.x,e.z);kdAyVur(s,e,1-.08*j,Math.atan2(e.x-p.x,e.z-p.z))})})}
};
for(const k of KD_AY_DESTEK)KD_AY_IS[k]=s=>kdAyDestekYap(s);
// Lock the ground origin at release. Four visible dragons share one hit.
function kdAyPulse(s,a,roar){
 const {x,z}=P,cast=a.kdAyDokum;
 kdAyFx(s.ay,s.lv,x,gY(x,z),z,face,s.radius);
 const hit=()=>{
  if(dead||me!==a||cast!==a.kdAyDokum)return;
  for(const e of kdAyYakin(x,z,s.radius,null,s.en))kdAyVur(s,e,1,Math.atan2(e.x-x,e.z-z),roar)
 };
 if(roar)later(.16,hit);else hit()
}
function kdAySkill(i){
 const s=skStat(i),a=me,m=KD_AY_MOVES[s.id],klip='kd_magic_'+s.id;if(!a||!m)return;if(!P.eq?.silah||P.eq.silah.rod||!kdAySilah(a)){log('Önce çanını kuşan.','#b9a98a');return}
 if(cds[i]>0)return;if(P.mp<s.mp){log('Yeterli SP yok','#9fd0ff');return}let t=null;
 if(!s.buff&&!s.self){t=kdAttackable(target)?target:nearestAuto(s.menzil+3);if(!kdAttackable(t)){log('Önce bir hedef seç.','#b9a98a');return}if(t!==target)setTarget(t);if(d2(t)>s.menzil+Math.min(1.2,kdBodyRadius(t)*.6)){kdQueueSkill(i,t);return}faceTo(t)}
 else if(s.buff){const {secili,hepsi}=kdAyAlicilar(),b=P.fx?.[KD_AY_FX[s.ay]];if(!hepsi.length&&b?.ay&&b.t>0&&b.v>kdAyDeger(s.ay,s.lv,kdAyStat(s.st),true)+.05){log('Üzerinde daha güçlü '+s.n+' sürüyor.','#b9a98a');return}if(secili)faceTo(secili)}
 const hiz=1+Math.min(50,S.kdBuyu||0)/100,h=m.hit/hiz,n=++kdAySira;P.mp-=s.mp;cds[i]=s.cd;ATK.on=false;kdPendingSkill=null;cancelCmd();pop(P.x,P.y+3,P.z,s.n,'sk');
 a.obj.rotation.y=face;a.an.once(klip,hiz,.10);a.an.lock=m.d/hiz-.02;castT=a.an.lock;a.kdAyDokum=n;kdCastVoice(s);playSnd('ai_'+(s.sound||s.ay),undefined,undefined,.60,hiz);
 const ok=()=>!dead&&me===a&&a.kdAyDokum===n&&a.an.cur?.getClip()?.name===klip;
 kdAyFx('hazir',s.lv,P.x,P.y,P.z,face,KD_AY_SIRA.indexOf(s.ay),h);
 if(s.ay==='cagir')later(.22/hiz,()=>{if(!ok()||!kdAttackable(t))return;a.kdAyNokta=[t.x,t.z];kdAyFx('bulut',s.lv,t.x,gY(t.x,t.z),t.z,face,s.radius,h-.22/hiz)});
 later(h,()=>{if(!ok())return;if(!s.buff&&!s.self&&!kdAttackable(t)&&s.ay!=='darbe'){a.kdAyNokta=null;return}KD_AY_IS[s.ay](s,t,a)});renderHot();refreshWins()}
const KD_AY_SIRA=['tilsim','darbe','kukreme','kutsama','yansitma','yardim','at','cagir','pence','sifa','cabuk','saldiri','halka'];
{const o=skill;skill=function(i){const b=SKILLS()[i];if(P?.cls!=='spi'||b?.t!=='ay')return o.apply(this,arguments);if(dead||PAUSED||kdHold>0)return;
 if(typeof blkOltaVar==='function'&&blkOltaVar())return blkUyar('Elinde olta varken yetenek kullanamazsın. Silahını kuşan.');if(mount){kdUyar('by','Binek üzerinde yetenek kullanılamaz. Ctrl+G ile in.');return}
 if(!skOpen(i)){log(`${b.n} henüz öğrenilmedi. Yetenek penceresinden (L) puan ver.`,'#b9a98a');return}if(!kdFlowReady(i))return;kdAySkill(i)}}

/* ---- arayüz metinleri ---- */
function kdAySatir(s){return [s.mult?'Hasar ×'+s.mult.toFixed(2).replace('.',','):'',s.ay==='sifa'?'Can +'+fmt(Math.round(s.v*kdAySifaGuc()))+' · Arındırma şansı %'+kdTrSayi(s.arin):s.buff?kdAyEtki(s.ay,s).replace(/^./,c=>c.toLocaleUpperCase('tr')):'',s.dur?'Süre '+kdAySure(s.dur):'',s.yak?'Yakma şansı %'+kdTrSayi(s.yak):'',s.yavas?'Yavaşlatma şansı %'+kdTrSayi(s.yavas):'',s.sersem?'Sersemletme şansı %'+kdTrSayi(s.sersem):''].filter(Boolean)}
function kdAyBilgi(i,duz=false){
 const b=SKILLS()[i],l=Math.max(1,skLv(i)),s=skStat(i),L=[...kdAySatir(s),s.en?'En çok '+s.en+' hedef':'',s.radius?'Alan '+String(s.radius).replace('.',',')+' m':'',s.self?'Kendi çevrende':s.buff?'Kendin, seçili dost ve '+KD_AY_AYAR.menzil+' m içindeki grubun':'Menzil '+s.menzil+' m','SP '+s.mp,'Bekleme '+s.cd+' sn'].filter(Boolean),
 x=l<ACT_MAX&&skLv(i)>0?{...b,...kdAySayi(b,l+1)}:null,A=x?kdAySatir(s):[],N=x?kdAySatir(x).filter((q,j)=>q!==A[j]):[];
 if(duz)return b.n+' · '+kdRankLabel(l)+'\n'+b.d+'\n'+L.join(' · ')+(N.length?'\nSonraki kademe ('+kdRankLabel(l+1)+'): '+N.join(' · '):'');
 return esc(b.d)+'<br>'+esc(L.join(' · '))+(N.length?'<br><span class="kd-ay-sonra">Sonraki kademe ('+kdRankLabel(l+1)+'): '+esc(N.join(' · '))+' · SP '+x.mp+'</span>':'')}
function kdAyBuffHtml(k,f){const ad=KD_AY_FXK[k];if(!ad||!f.ay)return '';return `<i class="k-buff" style="${icoPos(kdAyTanim[ad].ic,26,f.lv)}" title="${esc(FXN[k]+' ('+kdRankLabel(f.lv)+'): '+kdAyEtki(ad,f))}"><span>${f.t>=60?kdAySure(f.t):Math.ceil(f.t)}</span></i>`}

/* ---- geliştirme ---- */
window.__ay=(k='spi_ejderha',lv=1)=>{if(P.cls!=='spi')return 'spi değil';P.lvl=Math.max(P.lvl,30);kdEnsureSpec(P);if(P.ayDal!==k)kdAyDalSec(k,true);P.ss[k].a=SPECS[k].act.map(()=>lv);P.fx={};calc();P.hp=S.hp;P.mp=S.mp;cds.fill(0);if(me)me.an.lock=0;castT=0;kdPendingSkill=null;return P.spec};
window.__yuz=()=>face;window.__ayBas=(i,lv)=>{const k=i<6?'spi_ejderha':'spi_sifa';__ay(k,lv);skill(i%6);return SKILLS()[i%6].n};
window.__ayTest={isit:()=>{const G=new THREE.Group();for(const o of kdAyOrnekler())G.add(o);scene.add(G);G.updateMatrixWorld(true);renderer.compile(G,camera,scene);scene.remove(G);return G.children.length},ciz:(...a)=>kdAyFx(...a),npc:()=>{const n=NPCS.find(n=>n.id==='ustasi');return [n.x+1.5,n.z+1.5]},ac:k=>openSys(k),kapat:()=>closeAll(),beceri:()=>toggleWin('wSk'),neden:()=>kdWarDalNeden(),fx:()=>P.fx,S:()=>S,goc:p=>{kdEnsureSpec(p);return p},sec:kdAyDalSec,al:kdAyAl,ver:kdAyVer,sayi:(i,l)=>kdAySayi([...SPECS.spi_ejderha.act,...SPECS.spi_sifa.act][i],l),alinan:(d,e)=>kdAyAlinan(d,e,true),hurt:(d,r,e,h)=>hurtMe(d,r,e,h),bilgi:i=>kdAyBilgi(i,true),cds:()=>Array.from(cds),yan:()=>KD_AY_YAN.size,spell:()=>KD_SPELL_FX.length,pick:id=>{kdPicked.id=id;kdPicked.at=performance.now()},tani:god_=>{god=god_},cik:()=>backToSelect()};
