
/* Doruk teaches the five class skills once, starting at level five. */
// t: slam stun · fissure çizgi · rage öfke · execute infaz · cone yay · spin kanal · dashline atılma · flurry seri · step gölge adımı ·
//    poison zehir · massacre katliam · pierce delici · rain yağmur · blast patlayıcı · snipe uzun atış · zone alan · lance mızrak(yavaşlat) ·
//    chain zincir · meteor · drain emici · orb küre · implode çöküş · smite ilahi · holy kutsal · judge yargı · breath nefes
const SPECS={
 war_yikim:{cls:'war',n:'Yıkım Ustası',d:'Tek el kılıçla hızlı ve sert savaşır. Rakibine atılır, dönerek keser, öfkesiyle hızlanır.',col:'#d0743a',
  act:[{id:'kiyamet',n:'Hamle',t:'slam',mult:3.4,stun:1.6,mp:18,cd:7,anim:'jumpatk',col:0xffa040,ic:'hammer'},
   {id:'yeryuzu',n:'Yeryüzü Kırılması',t:'fissure',mult:2.6,len:16,w:3.2,mp:24,cd:9,anim:'atk3',col:0xff8a3a,ic:'crack'},
   {id:'ofke',n:'Üç Yönlü Kesme',t:'rage',mult:2.2,radius:7,mp:20,cd:12,anim:'power',col:0xff3a20,ic:'rage'},
   {id:'war_fury',n:'Öfke',t:'fury',mp:57,cd:67,dur:64,anim:'power',col:0xc72c23,ic:'warFury'}]},
 war_kilic:{cls:'war',n:'Kılıç Ustası',d:'Hızlı, akıcı kılıç sanatı. Yay kesikleri, dönen çelik fırtınası ve ölümcül seriler.',col:'#9fc8ff',
  act:[{id:'hilal',n:'Hilal Kesimi',t:'cone',mult:2.1,radius:7,arc:2.2,mp:14,cd:5,anim:'atk2',col:0xcfe6ff,ic:'crescent'},
   {id:'celik',n:'Kılıç Çevirme',t:'spin',mult:6,radius:3,dur:1.15,mp:26,cd:15,anim:'kick',col:0xb0d0ff,ic:'storm'},
   {id:'ruhkesen',n:'Ruh Kesen',t:'dashline',mult:2.6,dist:13,w:2.6,mp:20,cd:8,anim:'atk2',col:0x9fe0ff,ic:'soulcut'},
   {id:'olumdansi',n:'Ölüm Dansı',t:'flurry',mult:.9,hits:5,mp:28,cd:13,anim:'atk1',col:0xffffff,ic:'dance'}]},
 asn_golge:{cls:'asn',n:'Gölge Avcısı',d:'Yakın menzilde gölgelerden vurur. Zehir, kanama ve ani sıçramalar.',col:'#9a7aff',range:7,
  act:[{id:'golgehamle',n:'Gölge Hamlesi',t:'step',mult:2.4,mp:16,cd:6,anim:'dodge',col:0x8a6aff,ic:'shadowstep'},
   {id:'zehirli',n:'Zehirli Kesik',t:'poison',mult:1.2,dot:.55,dotT:6,mp:14,cd:5,anim:'kick',col:0x7aff5a,ic:'poison'},
   {id:'olumpence',n:'Ölüm Pençesi',t:'cone',mult:1.6,radius:5,arc:1.6,hits:3,bleed:.3,mp:22,cd:9,anim:'atk2',col:0xff4060,ic:'claw'},
   {id:'katliam',n:'Gece Katliamı',t:'massacre',mult:1.9,radius:12,n_:6,mp:40,cd:20,anim:'dodge',col:0x6a4aff,ic:'moon'}]},
 asn_nisanci:{cls:'asn',n:'Keskin Nişancı',d:'Uzak menzil ustası. Delici, patlayıcı ve gölge oklarıyla sahayı kontrol eder.',col:'#c8ff9a',range:17,
  act:[{id:'delici',n:'Delici Ok',t:'pierce',mult:2.4,len:26,mp:14,cd:5,anim:'atk3',col:0xe8ffb0,ic:'arrow'},
   {id:'okyagmur',n:'Ok Yağmuru',t:'rain',mult:.55,radius:8,dur:3,tick:.3,mp:30,cd:12,anim:'atk3',col:0xd0ffc0,ic:'arrows'},
   {id:'patlayici',n:'Patlayıcı Ok',t:'blast',mult:2.8,radius:5,burn:.35,mp:24,cd:9,anim:'atk1',col:0xff8a3a,ic:'bomb'},
   {id:'golgeatis',n:'Gölge Atışı',t:'snipe',mult:5,crit:40,mp:34,cd:15,anim:'atk3',col:0x8a6aff,ic:'eye'}]},
 mag_element:{cls:'mag',n:'Element Ustası',d:'Seçtiği hedefe karanlık küre, buz, gölge pençesi ve alevle vurur; Rün Halkası ile korunur.',col:'#ff8a40',
  act:[{id:'atesfirt',n:'Ateş Fırtınası',t:'zone',mult:.6,radius:7,dur:4,tick:.4,burn:.2,mp:28,cd:11,anim:'atk3',col:0xff6a20,ic:'flame'},
   {id:'buzmizrak',n:'Buz Mızrağı',t:'lance',mult:2.6,slow:.5,slowT:3,mp:16,cd:5,anim:'atk1',col:0xaee8ff,ic:'crystal'},
   {id:'yildirim',n:'Yıldırım Zinciri',t:'chain',mult:1.8,jumps:5,mp:22,cd:8,anim:'atk1',col:0xcfe8ff,ic:'bolt'},
   {id:'meteor',n:'Meteor Darbesi',t:'meteor',mult:4.6,radius:8,mp:45,cd:16,anim:'atk3',col:0xff5a10,ic:'meteor'}]},
 mag_karanlik:{cls:'mag',n:'Karanlık Ruh',d:'Ruh emer, zincirler ve boşluğu çökertir. Hasar verdikçe iyileşir.',col:'#a060ff',
  act:[{id:'ruhpatl',n:'Ruh Patlaması',t:'drain',mult:2,radius:6.5,leech:.25,mp:20,cd:8,anim:'atk3',col:0xb070ff,ic:'soulburst'},
   {id:'golgezincir',n:'Gölge Zinciri',t:'chain',mult:1.5,jumps:4,root:1.5,mp:20,cd:9,anim:'atk1',col:0x7a3aff,ic:'chainic'},
   {id:'karakure',n:'Karanlık Küre',t:'orb',mult:.7,len:24,radius:3,tick:.25,mp:26,cd:10,anim:'atk1',col:0x5a2aaa,ic:'darkorb'},
   {id:'bosluk',n:'Boşluk Çöküşü',t:'implode',mult:4.2,radius:9,mp:44,cd:17,anim:'atk3',col:0x8a40ff,ic:'void'}]},
 spi_ilahi:{cls:'spi',n:'İlahi Ruh',d:'Işıkla vurur, iyileştirir ve mavi Kutsama ile korunur. Ejderin Yankısı çevredeki düşmanları sarsar.',col:'#ffe9a0',
  act:[{id:'ilahidarbe',n:'İlahi Darbe',t:'smite',mult:2.6,heal:.06,mp:16,cd:5,anim:'atk1',col:0xfff0b0,ic:'sun'},
   {id:'ruhmizrak',n:'Ay Yeli',t:'pierce',mult:2.3,len:22,mp:18,cd:7,anim:'atk1',col:0xc0f0ff,ic:'holy'},
   {id:'aykutsama',n:'Kutsama',t:'blessing',v:25,dur:35,mp:28,cd:50,anim:'cast',col:0x83caff,ic:'kutsama'},
   {id:'ejderyankisi',n:'Ejderin Yankısı',t:'dragonRoar',mult:4,radius:7.3,stun:.85,mp:40,cd:16,anim:'atk3',col:0xe9b05a,ic:'dragonstorm'}]},
 spi_ejder:{cls:'spi',n:'Ejder Ruhu',d:'Kadim ejderin ruhunu çağırır: alev nefesi, pençe, Kutsama ve Ejderin Yankısı.',col:'#ff6a3a',
  act:[{id:'ejderalev',n:'Ejder Alevi',t:'breath',mult:.5,radius:9,arc:1.1,dur:1.8,tick:.2,burn:.3,mp:22,cd:8,anim:'atk3',col:0xff7a2a,ic:'dragonflame'},
   {id:'ruhpence',n:'Ruh Pençesi',t:'cone',mult:2.2,radius:5,arc:1.7,hits:2,bleed:.25,mp:16,cd:6,anim:'atk1',col:0xff9a5a,ic:'claw'},
   {id:'aykutsama',n:'Kutsama',t:'blessing',v:25,dur:35,mp:28,cd:50,anim:'cast',col:0x83caff,ic:'kutsama'},
   {id:'ejderyankisi',n:'Ejderin Yankısı',t:'dragonRoar',mult:4,radius:7.3,stun:.85,mp:40,cd:16,anim:'atk3',col:0xe9b05a,ic:'dragonstorm'}]}};
SPECS.war_yikim.act[1]={...SPECS.war_kilic.act[1]};
// Oynanan her becerinin kısa anlatımı (d) olmalıdır; yetenek penceresi, Yetenek Ustası ve kısayol ipucu buradan okur.
const KD_BEC_D={kiyamet:'Hedefine koşarak atılır, kılıcını bütün gücünle indirirsin. Hedef sersemler, sıradan düşmanlar geri savrulup yere düşer.',celik:'Kılıcını çevirerek ileri doğru dönersin. Yolundaki en çok 12 düşmana birer kez vurursun.',ofke:'Önüne art arda üç geniş kılıç dalgası savurursun. Dövüştükçe biriken öfken bu vuruşu iki katına kadar güçlendirir.',war_fury:'Kanın kaynar: daha hızlı vurur, daha hızlı koşarsın. Buna karşılık normal vuruşlardan daha çok hasar alırsın.',weapon_aura:'Kılıcını rüzgârın gücüyle sararsın. Etkisi sürdükçe saldırı değerin artar.',
 karakure:'Karanlıktan ağır bir taş yoğunlaştırıp hedefe fırlatırsın. Tek hedefe en ağır vuruşundur.',buzmizrak:'Hedefine bir hayalet salarsın. Hasar verir, bir süre yavaşlatabilir.',golgepence:'Karanlık enerjiyi avucunda toplayıp hızla fırlatırsın. Beklemesi kısadır, sık kullanabilirsin.',alevdarbe:'Çevrende alev patlatırsın. Yakındaki bütün düşmanlara vurur ve onları yakar. Hedef seçmen gerekmez.',runhalka:'Karanlık bir kalkan seni sarar. Savunman artar, aldığın hasarın üçte biri canından değil SP’nden gider. SP bitince dağılır.',ateshayalet:'Çevrende dönen bir ateş hayaleti çağırırsın. Yakındaki düşmana kendiliğinden ateş atar ve yakar; sürdükçe SP harcar.'};
const SPEC_LV=5,ACT_MAX=34;
const KD_FIXED_SPEC=Object.freeze({war:'war_yikim',mag:'mag_element',spi:'spi_ilahi'});
const KD_GRAND_STONE='grandstone';
const KD_KITAP_DAL=['war_yikim','war_zihin','nin_golge','nin_gok','mag_element','mag_silah','spi_ejderha','spi_sifa'];// düşebilen kitaplar: oynanabilir bütün yollar
function kdRankLabel(l){return l<=0?'—':l<=15?String(l):l<=24?'M'+(l-15):l<=33?'G'+(l-24):'P'}
function kdRankUpgrade(l){return l<16?'point':l<25?'book':l<34?'stone':'max'}
function kdRankBadge(l){return l>=16?'<span class="kd-rank-mark kd-rank-'+(l<25?'m':l<34?'g':'p')+'">'+kdRankLabel(l)+'</span>':''}
function kdRankClass(l){return l>=16?' kd-rank-'+(l<25?'m':l<34?'g':'p'):''}
const kdLegacyRank=l=>{const n=Math.max(0,Math.floor(Number(l)||0));return n>=26?34:n>=10?n+6:n};
const KD_AURA={
 war:{n:'Çeliğin Ruhu',col:0x60c7ff,ic:'sword'},
 asn:{n:'Zümrüt Keskinliği',col:0x57e5a0,ic:'target'},
 mag:{n:'Gece Ateşi',col:0xa37aff,ic:'elements'},
 spi:{n:'Ay Halesi',col:0xffbc58,ic:'ayhalesi'}
};
for(const sp of Object.values(SPECS)){const a=KD_AURA[sp.cls];sp.act.push({id:'weapon_aura',n:sp.cls==='war'?'Hava Kılıcı':a.n,t:'weaponAura',mp:18,cd:42,dur:30,anim:'cast',col:a.col,ic:a.ic})}
for(const b of SPECS.war_yikim.act)b.d=KD_BEC_D[b.id];
// Kara Büyücü: dört saldırı ve iki süreli beceri. Yuvalar ve kimlikler eski kayıtlarla aynıdır; altıncı yuva Ateş Hayaleti (game_karabuyu.js).
SPECS.mag_element.d='Karanlık büyünün ustası: Karanlık Taş ile tek hedefi ezer, çevresini yakar; Ateş Hayaleti saldırırken Karanlık Koruma onu sarar.';SPECS.mag_element.n='Kara Büyü Ustası';
SPECS.mag_element.act=[{id:'karakure',n:'Karanlık Taş',t:'karatas',mult:8,mp:34,cd:24,anim:'atk1',col:0x2fe07a,ic:'karatas'},
 {id:'buzmizrak',n:'Hayalet Vuruşu',t:'hayalet',mult:4.6,slow:.5,slowT:4,mp:24,cd:12,anim:'atk1',col:0x8e8aff,ic:'hayaletvurus'},
 {id:'golgepence',n:'Karanlık Vuruş',t:'karavur',mult:4,mp:18,cd:7,anim:'atk2',col:0x9a4cff,ic:'karavurus'},
 {id:'alevdarbe',n:'Alev Vuruşu',t:'cevre',mult:4.6,burn:.4,radius:5,mp:28,cd:12,anim:'atk3',col:0xff7a24,ic:'alevvurus'},
 {id:'runhalka',n:'Karanlık Koruma',t:'guardRing',v:3,dur:66,mp:21,cd:69,anim:'cast',col:0x9a4cf0,ic:'koruma'},
 {id:'ateshayalet',n:'Ateş Hayaleti',t:'ates',mult:1.6,burn:.15,mp:21,cd:44,dur:41,anim:'cast',col:0xff8a30,ic:'ateshayalet'}];
for(const b of SPECS.mag_element.act)b.d=KD_BEC_D[b.id];
// Sekiz yetenekli eski düzen beşe iner: aynı yuvaya düşenlerin yükseği kalır, diğerine harcanan puan, kitap ve taş geri verilir.
const KD_MAG_MAP=[0,1,2,3,4,0,4,2];
function kdMageFive(p){
 if(p.cls!=='mag'||p.kdMageRev===5||!Array.isArray(p.ss?.mag_element?.a))return;p.kdMageRev=5;
 const a=p.ss.mag_element.a,b=[0,0,0,0,0];p.mats=p.mats||{};
 a.slice(0,8).forEach((v,i)=>{const l=Math.max(0,Math.min(34,Math.floor(Number(v)||0))),j=KD_MAG_MAP[i],low=Math.min(b[j],l);b[j]=Math.max(b[j],l);
  if(low>1){p.sp=(p.sp||0)+Math.min(low,16)-1;const k=Math.max(0,Math.min(9,low-16)),t=Math.max(0,Math.min(9,low-25));if(k)p.mats['book_mag_element_'+j]=(p.mats['book_mag_element_'+j]||0)+k;if(t)p.mats[KD_GRAND_STONE]=(p.mats[KD_GRAND_STONE]||0)+t}});
 p.ss.mag_element.a=b.map(v=>Math.max(1,v));
 for(const m of [p.mats,p.depotStacks?.mats])if(m)for(const i of [5,6,7]){const k='book_mag_element_'+i,to='book_mag_element_'+KD_MAG_MAP[i];if(m[k]>0)m[to]=(m[to]||0)+m[k];delete m[k]}
 if(Array.isArray(p.quickSlots)){const var_=new Set();p.quickSlots=p.quickSlots.map(q=>{if(q?.kind!=='skill')return q;const id=KD_MAG_MAP[q.id]??q.id;if(var_.has(id))return null;var_.add(id);return {kind:'skill',id}})}
 if(p.fx)delete p.fx.weaponAura}
// 234: Zihinsel Savaşçı'dan Gök Darbesi (2. yuva) kalktı. Puanı, kitabı ve taşı geri verilir; arkasındaki becerilerin
// kademeleri, kitapları, kısayolları ve beklemeleri bir yuva öne kayar. Kayıt başına bir kez çalışır.
const KD_ZIHIN_MAP=[0,1,-1,2,3,4];
function kdZihinBes(p){
 if(p.cls!=='war'||p.kdZihinRev===5)return;p.kdZihinRev=5;const st=p.ss?.war_zihin,K='book_war_zihin_';p.mats=p.mats||{};
 // Okunmamış Gök Darbesi kitapları ve kullanılan kitapların karşılığı, yerini alan Dağ Yaran'a yazılır.
 for(const m of [p.mats,p.depotStacks?.mats])if(m)for(let i=2;i<6;i++){const to=i===2?2:i-1,v=m[K+i];if(i===2)continue;delete m[K+i];if(v>0)m[K+to]=(m[K+to]||0)+v}
 if(Array.isArray(st?.a)&&st.a.length>5){const l=Math.max(0,Math.min(34,Math.floor(Number(st.a[2])||0))),kt=Math.max(0,Math.min(9,l-16)),t=Math.max(0,Math.min(9,l-25));
  if(l>1){p.sp=(Number(p.sp)||0)+Math.min(l,16)-1;if(kt)p.mats[K+2]=(p.mats[K+2]||0)+kt;if(t)p.mats[KD_GRAND_STONE]=(p.mats[KD_GRAND_STONE]||0)+t}st.a.splice(2,1)}
 const tus=L=>Array.isArray(L)?L.map(q=>{if(q?.kind!=='skill')return q;const id=KD_ZIHIN_MAP[q.id];return id===undefined?q:id<0?null:{...q,id}}):L;
 if(p.warDal==='war_zihin')p.quickSlots=tus(p.quickSlots);if(p.warQuick&&typeof p.warQuick==='object'&&p.warQuick.war_zihin)p.warQuick.war_zihin=tus(p.warQuick.war_zihin);
 const c=p.warCd?.war_zihin?.c;if(Array.isArray(c))c.splice(2,1);
}
// Ninja iki daldan seçtiğini, diğer sınıflar tek uzmanlığını kullanır.
const kdDalOf=p=>p?.cls==='spi'&&typeof kdAyDalOf==='function'?kdAyDalOf(p):p?.cls==='nin'?(SPECS[p.ninDal]?.cls==='nin'?p.ninDal:null):p?.cls==='war'&&p.warDal==='war_zihin'&&SPECS.war_zihin?'war_zihin':p?.cls==='mag'&&p.magDal==='mag_silah'&&SPECS.mag_silah?'mag_silah':KD_FIXED_SPEC[p?.cls]||null;
const kdBookSlot=()=>RI(0,(SPECS[P.spec]?.act.length||5)-1);
for(const [c,k] of Object.entries(KD_FIXED_SPEC))CLASSES[c].skills=SPECS[k].act.map(s=>({...s,lvl:1}));
const spec=()=>P.spec&&(P.spec===KD_FIXED_SPEC[P.cls]||(P.cls==='nin'||P.cls==='war'&&P.spec==='war_zihin'||P.spec==='mag_silah'||typeof KD_AY_DAL==='object'&&KD_AY_DAL.includes(P.spec))&&SPECS[P.spec]?.cls===P.cls)?SPECS[P.spec]:null;
const specsOf=c=>c==='spi'&&typeof KD_AY_DAL==='object'?KD_AY_DAL.map(k=>[k,SPECS[k]]):c==='nin'?Object.entries(SPECS).filter(([,s])=>s.cls==='nin'):kdClassAvailable(c)&&KD_FIXED_SPEC[c]?[[KD_FIXED_SPEC[c],SPECS[KD_FIXED_SPEC[c]]]]:[];
function kdMigratePassive(p){
 let refund=0;
 for(const [k,st] of Object.entries(p.ss||{})){if(!st||typeof st!=='object')continue;
  if(Array.isArray(st.p)){refund+=st.p.reduce((n,v)=>n+Math.max(0,Math.min(5,Math.floor(Number(v)||0))),0);delete st.p}
  if(SPECS[k]&&Array.isArray(st.a)&&!(st.a[4]>0))st.a[4]=1;
 }
 p.sp=(Number(p.sp)||0)+refund;return refund
}
// Preserve existing ranks, inventories and unspent points. A former
// book-ready level 10 maps to M1; prior maximum maps to P. Book reads are
// retained as the equivalent advanced ranks. Alternative branches migrate
// by slot (identical abilities retain their slot) and are archived once.
function kdEnsureSpec(p,lesson=false){
 kdZihinBes(p);if(typeof kdAyGoc==='function')kdAyGoc(p);
 const canonical=kdDalOf(p);if(!canonical){if(p.cls==='nin'||p.cls==='spi'){p.ss=p.ss||{};p.spec=null}return null}
 p.ss=p.ss||{};
 if(p.kdSkillRevision!==2){
  kdMigratePassive(p);
  const old=Object.entries(p.ss).filter(([k,st])=>SPECS[k]?.cls===p.cls&&Array.isArray(st?.a));
  if(old.length){p.kdLegacySkillBranches=Object.fromEntries(old.map(([k,st])=>[k,{a:st.a.slice()}]));
   const ranks=Array.from({length:5},(_,i)=>Math.max(0,...old.map(([,st])=>kdLegacyRank(st.a[i]))));
   ranks[0]=Math.max(1,ranks[0]);ranks[4]=Math.max(1,ranks[4]);p.ss[canonical]={a:ranks};p.specInit=1;
   for(const [k] of old)if(k!==canonical)delete p.ss[k];
  }else if(!p.specInit&&Array.isArray(p.sk)){p.sp=(p.sp||0)+p.sk.reduce((a,v)=>a+Math.max(0,Math.min(10,Number(v)||0)-1),0);p.sk=[]}
  const remap=mats=>{if(!mats)return;for(const [k,v] of Object.entries(mats)){const m=/^book_(.+)_(\d+)$/.exec(k);if(!m||SPECS[m[1]]?.cls!==p.cls||m[1]===canonical)continue;const to='book_'+canonical+'_'+m[2];mats[to]=(mats[to]||0)+v;delete mats[k]}};
  remap(p.mats);remap(p.depotStacks?.mats);p.kdSkillRevision=2;
 }
 if(!p.specInit&&(!lesson||p.lvl<SPEC_LV)){p.spec=null;return null}
 p.spec=canonical;
 if(!p.specInit){p.specInit=1;p.ss[canonical]={a:SPECS[canonical].act.map(()=>1)}}
 p.ss[canonical]??={a:p.cls==='nin'||canonical==='war_zihin'||canonical==='mag_silah'||typeof KD_AY_DAL==='object'&&KD_AY_DAL.includes(canonical)?SPECS[canonical].act.map(()=>1):[1,0,0,0,1]};
 kdMageFive(p);const kdA=p.ss[canonical].a;while(kdA.length<SPECS[canonical].act.length)kdA.push(1);
 return p.ss[canonical]
}
function specState(){return kdEnsureSpec(P)}
SKILLS=()=>spec()?spec().act:[];
skLv=i=>{const s=specState();return s?(s.a[i]||0):0};
skOpen=i=>skLv(i)>0;
function kdAuraStats(rank){const l=Math.min(ACT_MAX,Math.max(1,Math.floor(rank)||1))-1;return{dur:30+4*l,v:12+l*.8,cd:42+4*l}}
function kdBlessingStats(rank){const l=Math.min(ACT_MAX,Math.max(1,Math.floor(rank)||1))-1;return{dur:35+l,v:25+.6*l,cd:50+l}}
function kdFuryStats(level){
 const anchors=[[1,2,1,1,64,57],[16,25,10,12,105,120],[25,41,16,20,133,164],[34,62,25,31,172,225]];
 const l=Math.max(1,Math.min(34,level)),i=anchors.findIndex(a=>l<=a[0]),b=anchors[i],a=anchors[Math.max(0,i-1)],t=(l-a[0])/(b[0]-a[0]||1);
 const at=j=>Math.round(a[j]+t*(b[j]-a[j]));
 return {attack:at(1),speed:at(2),risk:at(3),dur:at(4),cd:at(4)+3,mp:at(5)};
}
function kdFuryInfo(f){
 return 'Saldırı hızı +%'+f.attack+' · Hareket hızı +%'+f.speed+' · Alınan normal hasar +%'+f.risk;
}
function kdFuryCast(i,s){
 if(P.fx?.fury?.t>0||!me)return;
 P.mp-=s.mp;cds[i]=s.cd;ATK.on=false;cancelCmd();
 P.fx??={};P.fx.fury={...kdFuryStats(s.lv),lv:s.lv,t:s.dur,cls:'war',col:0xe54520};
 calc();kdOfkeOyna(s); // hareket, ses ve patlama: game_savasci.js
 pop(P.x,P.y+2.5,P.z,s.n,'sk');updHud();
}
// Integrate the same distance curve at every frame rate. Never rotate the travel vector.
function kdSpinDistance(t){
 const u=Math.min(1,Math.max(0,(t-.15)/.94));return 2.5*u*u*(3-2*u)
}
function kdSpinStep(w,dt){
 const old=w.t;w.t=Math.min(1.15,old+dt);face=w.dir;me.obj.rotation.y=w.dir;
 const count=Math.max(1,Math.ceil((w.t-old)*90));
 for(let j=1;j<=count;j++){
  const t=old+(w.t-old)*j/count,d=kdSpinDistance(t)-kdSpinDistance(old+(w.t-old)*(j-1)/count);
  if(d>0&&!w.blocked){
   const x=P.x+d*w.dx,z=P.z+d*w.dz;
   if(moveOk(P.x,P.z,x,z)&&!kdDuelBlocks(P.x,P.z,x,z)){P.x=x;P.z=z;P.y=gY(x,z)}else w.blocked=true
  }
  if(t<.35||t>.89||w.hit.size>=12)continue;
  const f=kdWskMotion('spin',t),a=w.dir+f[15]+(f[8]===undefined?-1.35:Math.atan2(f[6],f[8])); // isabet, kılıcın o an baktığı yöndedir
 
  for(const e of ents){
   if(w.hit.size>=12)break;
   if(w.hit.has(e)||!kdAttackable(e))continue;
   const x=e.x-P.x,z=e.z-P.z,r=Math.hypot(x,z);
   if(r>3||x*Math.sin(a)+z*Math.cos(a)<r*.91||!moveOk(P.x,P.z,e.x,e.z))continue;
   w.hit.add(e);const hp=e.hp;
   skHit.call(w.s,e,w.total);
   if(e.hp<hp&&!e.kdDuel){
    kdHitFx(w.s.id,w.s.lv,e.x,gY(e.x,e.z)+1,e.z,a,1);if(w.hit.size<=4)kdDonusTemas(w.s.lv,e.x,gY(e.x,e.z)+1,e.z,a);
    if(!w.confirmed){w.confirmed=true;me.an.kdContactPause={action:me.an.cur,spin:true,hold:.025,debt:.025,rate:.16};kdImpactKick('rankNormal');playSnd('hit')}
    if(!e.dead&&e.kind==='mob'&&!e.chief&&!e.elite&&kdKnockDown(e,a)){
     const bx=e.x+x*.62/(r||1),bz=e.z+z*.62/(r||1);
     if(moveOk(e.x,e.z,bx,bz)){e.x=bx;e.z=bz}
    }
   }
  }
 }
 me.obj.position.set(P.x,P.y,P.z);
 if(old<.33&&w.t>=.33){playSnd('swing');sparkFx(P.x,P.y+.11,P.z,0x907258,5)}
 if(w.t>=1.15)kdWarSequence=null
}

skStat=function(i){const b=SKILLS()[i];if(!b)return{cd:1,mp:0,mult:0,radius:0,n:'',name:'',t:''};const l=Math.max(1,skLv(i))-1,rank=kdSkillRank(l+1),visual={col:(typeof kdCasterTone==='function'?kdCasterTone({id:b.id,lv:l+1}):null)?.hex??rank.hi,lv:l+1,rank:rank.index};
 if(b.t==='fury')return{...b,name:b.n,...visual,...kdFuryStats(l+1)};
 if(b.t==='spin')return{...b,name:b.n,...visual,mult:b.mult*(1+.042*l),mp:Math.round(b.mp*(1+.03*l))};
 if(b.t==='blessing')return{...b,...kdBlessingStats(l+1),mp:Math.round(b.mp*(1+.02*l)),name:b.n,...visual};
 if(b.t==='weaponAura')return{...b,...kdAuraStats(l+1),mp:Math.round(b.mp*(1+.02*l)),name:b.n,...visual};
 if(b.t==='guardRing')return{...b,name:b.n,...kdKorumaStats(l+1),...visual};
 if(b.t==='ates')return{...b,name:b.n,...kdAtesStats(l+1),mult:b.mult*(1+.042*l),...visual};
 if(['karatas','hayalet','karavur','cevre'].includes(b.t))return{...b,name:b.n,mult:b.mult*(1+.042*l),radius:b.radius?b.radius*(1+.008*l):0,mp:Math.round(b.mp*(1+.03*l)),...(b.t==='hayalet'?{sans:kdYavasSans(l+1)}:{}),...visual};
 return{...b,name:b.n,mult:(b.mult||0)*(1+.042*l),radius:b.radius?b.radius*(1+.012*l):0,cd:b.cd*Math.max(.62,1-.012*l),mp:Math.round(b.mp*(1+.03*l)),dur:b.dur?b.dur*(1+.01*l):0,...visual}};
for(const c in CLASSES)CLASSES[c].passives=[];
SKN=8;cds.length=SKN;cds.fill(0);
FXN.fury='Öfke';FXN.weaponAura='Silah Güçlendirme';FXN.ayBlessing='Kutsama';FXN.runHalka='Karanlık Koruma';FXN.atesHayalet='Ateş Hayaleti';
{const _c=calc;calc=function(){_c();if(!S||!P.cls)return;
 if(P.cls==='war'&&P.fx?.fury?.t>0){const f=kdFuryStats(P.fx.fury.lv||1);S.mspd=(100+(S.mspd||0))*(1+f.speed/100)-100;S.aspd=(100+(S.aspd||0))*(1+f.attack/100)-100}
 const a=P.fx?.weaponAura;if(a?.t>0&&a.cls===P.cls)S.atk=Math.round(S.atk*(1+Math.max(0,Math.min(kdAuraStats(ACT_MAX).v,a.v||0))/100));
 const g=P.fx?.runHalka;if(g?.t>0&&P.cls==='mag')S.def=(S.def||0)+kdKorumaStats(g.lv||1).def; // zarar düşüşü SP payında: kdKorumaPay
 const b=P.fx?.ayBlessing;if(b?.t>0&&b.cls==='spi'&&!b.ay)S.reduce=Math.min(75,(S.reduce||0)+Math.max(0,Math.min(kdBlessingStats(ACT_MAX).v,b.v||0)));
 P.hp=Math.min(P.hp,S.hp);P.mp=Math.min(P.mp,S.mp)}}
// menzil: uzmanlık ve pasif
{const _r=atkRange;atkRange=e=>{const sp=spec();if(sp&&sp.range!==undefined){const base=sp.range?sp.range+(S.xrange||0):1.9+(e?sizeOf(e):1)*.9;return base+(mount?.9:0)}return _r(e)};pReach=atkRange}
{const _ir=isRanged;isRanged=()=>{const sp=spec();if(sp&&sp.range!==undefined)return sp.range>8;return _ir()}}

/* ---- düşman durumları: sersemletme, yavaşlatma, kök, süreli hasar ---- */
function addDot(e,dps,t,col){(e.dots=e.dots||[]).push({dps,t,col,k:0})}
function tickStatus(dt){for(const e of ents){if(e.dead)continue;if(e.stun>0)e.stun-=dt;if(e.slowT>0){e.slowT-=dt;if(e.slowT<=0)e.slow=0}if(e.root>0)e.root-=dt;
  if(e.dots&&e.dots.length){for(const d of e.dots){d.t-=dt;d.k-=dt;if(d.k<=0){d.k=.5;hurtEnt(e,d.dps*.5,'dot');if(e.obj&&Math.random()<.5)flash(e.x+R(-.4,.4),H(e.x,e.z)+1+R(0,1),e.z+R(-.4,.4),d.col,.7,.25)}}e.dots=e.dots.filter(d=>d.t>0)}}}
{const _m=updMob;updMob=function(e,dt){if(e.stun>0||e.root>0){e.moving=false;if(e.stun>0)return}_m(e,(e.slow?dt*(1-e.slow):dt))}}
{const _b=updBoss;updBoss=function(e,dt){if(e.stun>0){e.moving=false;e.stun-=dt*.5;return}_b(e,e.slow?dt*(1-e.slow*.5):dt)}}
// yetenek hasarı: bonuslar, nüfuz, kritik, can emme
let SKHIT=false;const KD_SKILL_DMG=.66;// yalnız oyuncuya karşı
/* Yaratığa karşı beceri: bir kullanımın toplamı (bütün darbeler + zehir, yanma, kanama) kdDengeBeceri'nin verdiği düz vuruş sayısına eşitlenir.
   KD_BECERI_PAY: becerinin tek hedefe toplam kaç kez s.mult uyguladığı ve süreli hasarının beklenen toplamı. */
const KD_BECERI_PAY={ardisik:[5],okyagmuru:[8],bicakcevirme:[3,.32*5*.35],songolge:[1,.52*6*.75],zehirok:[1,.55*6*.75],alevdarbe:[1,.4*4]};
function kdBeceriDuz(s){ // tek kullanımın hedefteki toplamı, düz vuruş cinsinden
 const id=s.id||s.bs||'',b=SKILLS().find(q=>q.id===(s.id||'')||s.bs&&q.bs===s.bs)||s,B=kdDn().beceri,alan=s.alan||s.radius||s.en>3?B.alan/100:1;
 if(id==='ateshayalet_mermi')return kdDengeBeceri(kdDn(),s.lv)*.22*(B.ozel.ateshayalet??100)/100;
 return kdDengeBeceri(kdDn(),s.lv)*kdDengeBekleme(b.cd||s.cd||8)*alan*(B.ozel[id]??100)/100}
function kdBeceriKat(s,mult){const m=s?.mult>0?s.mult:mult;if(!(m>0))return KD_SKILL_DMG;const pay=KD_BECERI_PAY[s?.id]||[1];return kdBeceriDuz(s||{})*kdDuzBirim()/(m*pay[0]+(s?.id==='ateshayalet_mermi'?.6:pay[1]||0))}
function skHit(e,mult,o={}){if(!e||e.dead)return;const mage=P.cls==='mag'&&typeof KD_MAGE_MARK!=='undefined'&&Object.hasOwn(KD_MAGE_MARK,this?.id);if(!mage&&this?.id&&this.t!=='spin'&&typeof kdHitFx==='function')kdHitFx(this.id,this.lv||1,e.x,gY(e.x,e.z)+(e.kind==='stone'?1.7:1.05*sizeOf(e)),e.z,face,e.kind==='boss'?1.5:1);SKHIT=true;const kat=e.kdDuel||e.kdPvp?KD_SKILL_DMG:kdBeceriKat(this,mult);let m=mult*kat*(1+(S.skillp||0)/100);if(S.pen&&e.kind!=='stone')m*=1+S.pen/220;if(o.execute&&e.hp/e.maxhp<o.execute)m*=2.4;if(o.exec2&&e.kind==='boss')m*=1.5;
 if(S.spellCrit&&Math.random()*100<S.spellCrit)m*=1.6+(S.critDmg||0)/100;if(S.rageDmg&&RAGE.v>=100)m*=1+S.rageDmg/100;const h0=e.hp;
 if(mage&&(e.kdDuel||e.kdPvp)){
  e.kdPendingMage={id:this.id,t:this.t,lv:this.lv};
  try{hurtEnt(e,m,'skill')}finally{delete e.kdPendingMage;SKHIT=false}
 }else{hurtEnt(e,m,'skill');SKHIT=false}
 const dealt=Math.max(0,h0-e.hp);
 if(mage&&dealt>0&&!e.kdDuel&&!e.kdPvp)kdMageContact(this,e);
 if(dealt>0&&this?.t==='nin'&&!e.kdDuel&&!e.kdPvp)kdNinImpact(this,e);
 if(o.leech||S.leech){const h=dealt*((o.leech||0)+(S.leech||0)/100);if(h>=1){P.hp=Math.min(S.hp,P.hp+h)}}
 if(o.stun)e.stun=Math.max(e.stun||0,e.kind==='boss'?o.stun*.35:o.stun);if(o.slow){e.slow=o.slow;e.slowT=o.slowT||3}if(o.root)e.root=e.kind==='boss'?o.root*.3:o.root;
 if(o.burn)addDot(e,kat*o.burn*(1+(S.burnM||0)/100),4*(1+(S.burnM||0)/100),mage?kdSkillRank(this.lv||1).hi:0xff7a2a);if(o.poison)addDot(e,kat*o.poison*(1+(S.poisonM||0)/100),o.poisonT||6,0x7aff5a);if(o.bleed)addDot(e,kat*o.bleed,4,0xff3040)}
// Öfke yalnızca Yıkım Ustası'nın aktif Öfke Patlaması için bir kaynak.
{const _l=landImpact;landImpact=function(t,heavy,melee,opts={}){const hit=_l(t,heavy,melee,opts);if(hit&&!opts.secondary)RAGE.add(6);return hit}}
{const _h=hurtMe;hurtMe=function(d,raw){if(god||dead)return 0;if(S.dodge&&Math.random()*100<S.dodge){pop(P.x,P.y+2.6,P.z,'Kaçındı','hl');return 0}const damage=_h.apply(this,arguments);if(damage>0)RAGE.add(4);return damage}}
const RAGE={v:0,add(x){if(P.spec!=='war_yikim')return;this.v=Math.min(100,this.v+x)},tick(dt){this.v=Math.max(0,this.v-dt*(now-lastHurt>6?6:0))}};
{const _u=update;update=function(dt){_u(dt);tickStatus(dt);RAGE.tick(dt);tickChannels(dt);kdTickBlessing(dt);if(!dead){if(S.hpRegen&&now-lastHurt<8)P.hp=Math.min(S.hp,P.hp+S.hp*S.hpRegen/100*dt);if(S.mpRegen>1)P.mp=Math.min(S.mp,P.mp+S.mp*.02*(S.mpRegen-1)*dt)}}}

/* ---- kanal ve zaman içindeki etkiler (dönen fırtına, ok yağmuru, ateş alanı, nefes, küre) ---- */
const CH=[];
function tickChannels(dt){for(let i=CH.length-1;i>=0;i--){const c=CH[i];c.t-=dt;c.k-=dt;if(c.follow){c.x=P.x;c.z=P.z}if(c.move){c.x+=c.dx*c.v*dt;c.z+=c.dz*c.v*dt}
 if(c.k<=0){c.k=c.tick;c.fn(c)}if(c.t<=0){CH.splice(i,1);c.end&&c.end(c)}}}
const fwd=()=>[Math.sin(face),Math.cos(face)];
function inCone(x,z,r,arc){const [fx,fz]=fwd();return ents.filter(e=>{if(e.dead)return false;const dx=e.x-x,dz=e.z-z,d=Math.hypot(dx,dz);if(d>r+sizeOf(e)*.6)return false;return d<1.2||Math.acos(Math.max(-1,Math.min(1,(dx*fx+dz*fz)/d)))<arc/2})}
function inLine(x,z,dx,dz,len,w){return ents.filter(e=>{if(e.dead)return false;const ex=e.x-x,ez=e.z-z;const t=ex*dx+ez*dz;if(t<0||t>len)return false;return Math.abs(ex*dz-ez*dx)<w/2+sizeOf(e)*.5})}
const tgtOr=(r)=>{let t=target&&!target.dead&&d2(target)<r?target:null;if(!t){t=nearest(r);if(t)setTarget(t)}return t};
const gy=(x,z)=>gY(x,z);

/* ---- yetenek yürütücü (her tür ayrı mekanik ve görsel) ---- */
function kdSkillPlay(name,speed=1.35,fade=.075){
 if(!me)return;const acts=me.an.c?.acts||{};
 if(!acts[name])name=({jumpatk:'atk3',kick:'atk2',dodge:'atk1',draw:'cast',power:'cast'})[name]||'cast';
 if(!acts[name])name=acts.atk3?'atk3':acts.atk1?'atk1':'idle';
 return me.an.once(name,speed,Math.max(.08,fade));
}
let kdPendingSkill=null;
function kdQueueSkill(i,t){cmdAttack(t);CMD.skillRange=Math.max(.8,kdCastReach(skStat(i),t)-.25);kdPendingSkill={i,t,age:0,cmd:CMD,actor:me}}
function kdCastReach(s,t){if(s.t==='karatas')return 15;if(s.t==='hayalet')return 14;if(s.t==='karavur')return 13;if(s.t==='cevre')return s.radius*.8;if(kdHasBow()){if(s.t==='blast'||s.t==='snipe')return Math.min(22,(spec()?.range||17)+(S.xrange||0));if(s.t==='pierce')return Math.min(s.len||26,22);if(s.t==='rain')return 20}if(P.cls==='spi')return Math.min(16,s.t==='smite'?12:s.radius?s.radius*.82:s.len?s.len*.75:12);if(s.t==='execute')return 20;if(s.t==='slam'&&P.cls==='war')return kdHamleMenzil();if(['slam','flurry','poison'].includes(s.t))return atkRange(t)+.3;if(s.t==='step')return 12;return Math.max(2,Math.min(s.radius? s.radius*.72:s.len?s.len*.8:s.dist?s.dist*.8:(spec().range||6),18));}
skill=function(i){if(dead||PAUSED)return;if(!kdFlowReady(i))return;const base=SKILLS()[i];if(!base){log('5. seviyede Yetenek Ustası Doruk ile konuş.','#b9a98a');return}
 if(!skOpen(i)){log(`${base.n} henüz öğrenilmedi. Yetenek penceresinden (L) puan ver.`,'#b9a98a');return}
 const s=skStat(i);if(P.cls==='spi'&&!P.eq?.silah){log('Önce çanını kuşan.','#b9a98a');return}if(kdIsBowClass()&&!P.eq?.silah&&['pierce','blast','snipe','rain'].includes(s.t)){log('Önce yayını kuşan.','#b9a98a');return}if(cds[i]>0)return;if(P.mp<s.mp){log('Yeterli MP yok','#9fd0ff');return}
 if(s.t==='blessing'){
  const mate=typeof kdBlessTarget==='function'?kdBlessTarget():null;if(P.fx?.ayBlessing?.t>0&&!mate)return;
  P.mp-=s.mp;cds[i]=s.cd;P.fx=P.fx||{};P.fx.ayBlessing={v:s.v,t:s.dur,cls:P.cls,lv:s.lv,col:s.col};calc();
  ATK.on=false;kdSkillCastVfx(s);if(me)castT=me.an.lock;kdCastVoice(s);kdYetenekSes(s);
  if(mate){faceTo(mate);kdBlessSend(mate,s);kdPicked.id=''}else if(typeof kdBlessParty==='function')kdBlessParty(s);
  log(s.n+': alınan hasar -%'+s.v.toFixed(1)+' · '+s.dur+' sn','#9fd0ff');renderHot();refreshWins();save();return
 }
 if(s.t==='weaponAura'){
  if(!P.eq?.silah||!wHold){log('Önce silahını kuşan.','#b9a98a');return}
  if(P.fx?.weaponAura?.t>0){log('Silah güçlendirmesi zaten etkin.','#b9a98a');return}
  P.mp-=s.mp;cds[i]=s.cd;P.fx=P.fx||{};P.fx.weaponAura={v:s.v,t:s.dur,cls:P.cls,lv:s.lv,col:s.col};calc();
  if(me){ATK.on=false;if(!kdMagicClass(P.cls)||!me.an.c?.acts?.[kdMagicClipName(s)])(me.an.c.acts.kd_wsk_aura?kdWarClip('wsk_aura',1.74):kdSkillPlay('cast',1.6,.1));castT=me.an.lock}
  kdSkillCastVfx(s);if(me)castT=me.an.lock;kdCastVoice(s);kdYetenekSes(s);
  log(s.n+': saldırı +%'+s.v.toFixed(1)+' · '+s.dur+' sn','#9fd0ff');renderHot();refreshWins();save();return
 }
 if(s.t==='guardRing'){kdRunHalka(s,i);return}
 if(s.t==='fury')return kdFuryCast(i,s);
 if(s.t==='ates'){kdAtesHayaleti(s,i);return}
 if(P.cls==='spi'&&s.t!=='dragonRoar'){const tt=kdAttackable(target)?target:nearestAuto(Math.max(12,kdCastReach(s,null)+3));if(!kdAttackable(tt)){log('Önce bir hedef seç.','#b9a98a');return}setTarget(tt);if(d2(tt)>kdCastReach(s,tt)){kdQueueSkill(i,tt);return}faceTo(tt)}
 const R_=(s.radius||0),rng=(spec().range||6)+(S.xrange||0)+4;const st=stageOf(skLv(i));const col=s.col;const q=VQ();
 if(s.t!=='spin'&&s.t!=='dragonRoar'&&target&&!target.dead&&kdAttackable(target)){const reach=kdCastReach(s,target);if(d2(target)>reach){kdQueueSkill(i,target);return}faceTo(target);}
 // hedef gerektirenler
 const needT=['slam','execute','flurry','step','poison','smite','snipe','lance','chain','blast','karatas','hayalet','karavur'].includes(s.t);let t=null;
 if(needT){t=(P.cls==='spi'||P.cls==='mag'||s.t==='slam')&&kdAttackable(target)?target:tgtOr(Math.max(rng,s.t==='step'?14:s.t==='execute'?22:s.t==='slam'?8:s.t==='flurry'||s.t==='poison'?5:rng));if(!t){log('Önce bir hedef seç.','#b9a98a');return}
  if(s.t==='slam'?d2(t)>kdCastReach(s,t):['flurry','poison'].includes(s.t)&&d2(t)>atkRange(t)+1.5){kdQueueSkill(i,t);return}faceTo(t)}
 if(s.t==='rain'||s.t==='zone'||s.t==='meteor'||s.t==='implode'||s.t==='judge'){if(P.cls==='spi'){const tt=kdAttackable(target)?target:nearestAuto(18);if(!tt||!kdAttackable(tt)){log('Önce bir hedef seç.','#b9a98a');return}if(d2(tt)>kdCastReach(s,tt)){kdQueueSkill(i,tt);return}setTarget(tt);faceTo(tt);castAim(i,tt.x,tt.z,false);return}
  const tt=target&&!target.dead?target:null;castAim(i,tt?tt.x:P.x+Math.sin(face)*7,tt?tt.z:P.z+Math.cos(face)*7,false);return}
 P.mp-=s.mp;cds[i]=s.cd;ATK.on=false;pop(P.x,P.y+3,P.z,s.n,'sk');const wk=typeof kdWskKlip==='function'?kdWskKlip(s):null;if(wk)kdWarClip('wsk_'+wk[0],wk[1]);else if(me&&s.anim&&!(me.an.c.acts.kd_wsk_slam&&['slam','spin','rage','execute'].includes(s.t))&&(!kdMagicClass(P.cls)||!me.an.c?.acts?.[kdMagicClipName(s)])){if(!(kdBowEquipped()&&['pierce','blast','snipe'].includes(s.t)&&kdBowStart(s.t==='snipe'?1.02:.64,s.t==='snipe'?.75:.35,kdBowAimPitch(t||target))))kdSkillPlay(s.anim,1.35);}castT=me?me.an.lock:0;if(P.cls!=='war')kdSkillCastVfx(s);else if(!['spin','slam'].includes(s.t)&&typeof kdRankCastAccent==='function')kdRankCastAccent(s);kdCastVoice(s);kdYetenekSes(s);
 const [fx,fz]=fwd();const L=(x)=>Math.round(x*q);
 switch(s.t){
 case'dragonRoar':{
  // A self-centred area skill, never auto-walk to a distant target or
  // wait for the pose contact marker. Apply once at the accepted press.
  kdPendingSkill=null;cancelCmd();const x=P.x,z=P.z;
  kdDragonRoarVfx(s,x,z,s.radius);
  for(const e of inR(x,z,s.radius))if(kdAttackable(e)&&moveOk(x,z,e.x,e.z))skHit.call(s,e,s.mult,{stun:s.stun});
  break}
 case'slam':kdHamle(s,t);break;
 case'fissure':later(kdMagicRelease(s,.4),()=>{const n=L(8);for(let k=0;k<n;k++)later(k*.03,()=>{const d=2+k*(s.len/n),x=P.x+fx*d,z=P.z+fz*d;decal(x,z,TX.crack,col,s.w*1.4,1.8,.75,R(0,6));kdSkillVeil(s,x,z,.86,3.05+k*.27,.95,1.03);kdSkillParticles(s,x,gy(x,z)+.16,z,25,.8,.95,'rise')});inLine(P.x,P.z,fx,fz,s.len,s.w).forEach(e=>skHit.call(s,e,s.mult,{stun:.6}));lightBurst(P.x+fx*6,P.y+1,P.z+fz*6,col,30,.3)});break;
 case'rage':{const r=RAGE.v;RAGE.v=0;kdWarStart(s,false,s.mult*(1+r/100));break}

 case'cone':{const hits=s.hits||1;for(let h=0;h<hits;h++)later(kdMagicRelease(s,.25)+h*.16*(kdMagicClass(P.cls)?kdMagicTempo(P.cls):P.cls==='war'?KD_WAR_SKILL_TEMPO:1),()=>{kdSkillArc(P.x,P.y+1,P.z,face+(h%2?.6:-.6),s.radius*.8,h%2?0xf3b977:col,.3,h%2?.4:-.4,s.arc*1.3);inCone(P.x,P.z,s.radius,s.arc).forEach(e=>skHit.call(s,e,s.mult/(hits>1?1.4:1),{bleed:s.bleed}))});later(kdMagicRelease(s,.25),()=>{kdSkillParticles(s,P.x+fx*2,P.y+.7,P.z+fz*2,34,1.18,.85,'forward',face);if(kdMagicClass(P.cls)){kdMagicCrown(s,new THREE.Vector3(P.x+fx*2.2,P.y+1,P.z+fz*2.2),2.4,.76,null,{priority:1});kdMagicColumns(s,P.x+fx*2.7,P.z+fz*2.7,2.4,.76,3,.92,{priority:1})}});break}
 case'spin':{const [str,vit,,, ,dex]=kdJournal(P).stats;kdWarStart(s,true,s.mult*(1+Math.min(.08,(str+vit+dex)/3600)));break}
 case'dashline':{const sx=P.x,sz=P.z;cancelCmd();dash={dx:fx,dz:fz,left:s.dist,hit:new Set(),s:{radius:1.5,mult:0},st};later(.35,()=>{inLine(sx,sz,fx,fz,s.dist+1,s.w).forEach(e=>skHit.call(s,e,s.mult));for(let k=0;k<L(6);k++){const d=k/6*s.dist;kdSkillArc(sx+fx*d,P.y+1,sz+fz*d,face+Math.PI/2,1.6,col,.3,0,3)}});break}
 case'flurry':for(let h=0;h<s.hits;h++)later(.12+h*.17,()=>{if(t.dead)return;if(me&&!wk)me.an.once(h%2?'atk1':'atk2',2.4);kdSkillArc(t.x,gy(t.x,t.z)+1.2,t.z,face+R(-1,1),1.6,h===s.hits-1?0xffd060:col,.2,R(-.8,.8));const last=h===s.hits-1;if(last)kdSkillImpactVfx(s,t.x,t.z,2.4,1.25);else kdSkillParticles(s,t.x,gy(t.x,t.z)+.8,t.z,22,.75,.62);const c0=S.crit;if(last)S.crit=100;skHit.call(s,t,s.mult*(last?1.8:1));S.crit=c0});break;
 case'step':{const bx=t.x-Math.sin(Math.atan2(P.x-t.x,P.z-t.z))*-1.6,bz=t.z-Math.cos(Math.atan2(P.x-t.x,P.z-t.z))*-1.6;kdSkillVeil(s,P.x,P.z,1.25,3.1,.82);kdSkillParticles(s,P.x,P.y+.4,P.z,36,.9,.86,'inward');if(walkable(bx,bz)){P.x=bx;P.z=bz;P.y=gY(bx,bz)}faceTo(t);later(.15,()=>{kdSkillImpactVfx(s,t.x,t.z,1.9);const c0=S.crit;S.crit+=40;skHit.call(s,t,s.mult);S.crit=c0;kdSkillArc(t.x,gy(t.x,t.z)+1.2,t.z,face+Math.PI/2,1.6,col,.25,.3)});break}
 case'poison':later(.3,()=>{if(t.dead)return;kdSkillArc(t.x,gy(t.x,t.z)+1.2,t.z,face+Math.PI/2,1.5,col,.3,-.4);kdSkillImpactVfx(s,t.x,t.z,2);kdSkillField(s,t.x,t.z,2.2,2.4,true);skHit.call(s,t,s.mult,{poison:s.dot,poisonT:s.dotT})});break;
 case'massacre':{const L_=ents.filter(e=>!e.dead&&d2(e)<s.radius).sort((a,b)=>d2(a)-d2(b)).slice(0,s.n_);const ox=P.x,oz=P.z;L_.forEach((e,k)=>later(.1+k*.2,()=>{if(e.dead)return;flash(P.x,P.y+1,P.z,col,2,.3);P.x=e.x+R(-1,1);P.z=e.z+R(-1,1);P.y=gY(P.x,P.z);faceTo(e);if(me)kdSkillPlay(k%2?'atk2':'kick',2.2);kdSkillArc(e.x,gy(e.x,e.z)+1.2,e.z,face+R(-1,1),1.8,col,.25,R(-.6,.6));skHit.call(s,e,s.mult)}));later(.2+L_.length*.2,()=>{if(walkable(ox,oz)){flash(P.x,P.y+1,P.z,col,2,.3);P.x=ox;P.z=oz;P.y=gY(ox,oz)}});break}
 case'pierce':later(kdMagicRelease(s,.35),()=>{const [x,y,z]=handPos();const ex=x+fx*s.len,ez=z+fz*s.len;kdMagicShoot(s,x,y,z,ex,y,ez,s.ic==='breath'?'fire':P.cls==='spi'||s.ic==='spear'?'orb':'arrow',col,48);inLine(P.x,P.z,fx,fz,s.len,2.2).forEach((e,k)=>later(Math.hypot(e.x-P.x,e.z-P.z)/48,()=>{if(!e.dead&&kdMagicClass(P.cls)&&k<3)kdMagicImpact(s,e.x,e.z,1.8,1);skHit.call(s,e,s.mult,{burn:s.burn})}))});break;
 case'blast':later(.35,()=>{const [x,y,z]=handPos();shoot(x,y,z,t.x,gy(t.x,t.z)+1,t.z,'arrow',col,44,()=>{kdSkillImpactVfx(s,t.x,t.z,s.radius,1.4);decal(t.x,t.z,TX.crack,0x402010,s.radius*1.8,2,.6);inR(t.x,t.z,s.radius).forEach(e=>skHit.call(s,e,s.mult,{burn:s.burn}))},t)});break;
 case'snipe':if(me&&!kdBowEquipped())kdSkillPlay('draw',1);later(.75,()=>{if(t.dead)return;if(me&&!kdBowEquipped())me.an.once('atk3',1.6);const [x,y,z]=handPos();shoot(x,y,z,t.x,gy(t.x,t.z)+1.2,t.z,'arrow',col,70,()=>{kdSkillImpactVfx(s,t.x,t.z,2.6,1.35);const c0=S.crit;S.crit+=s.crit;skHit.call(s,t,s.mult);S.crit=c0;t.kx=(t.x-P.x)/Math.max(1,d2(t))*1.2;t.kz=(t.z-P.z)/Math.max(1,d2(t))*1.2;t.kt=.2},t)});break;
 case'lance':later(kdMagicRelease(s,.3),()=>{const [x,y,z]=handPos();kdMagicShoot(s,x,y,z,t.x,gy(t.x,t.z)+1.2,t.z,'orb',col,40,()=>{kdSkillImpactVfx(s,t.x,t.z,2.6,1.2);kdSkillField(s,t.x,t.z,2.2,1.65,true);skHit.call(s,t,s.mult,{slow:s.slow,slowT:s.slowT})},t)});break;
 case'chain':later(kdMagicRelease(s,.3),()=>{let cur=t,[px,py,pz]=handPos();const hit=new Set();for(let j=0;j<s.jumps&&cur;j++){const c=cur,from=[px,py,pz];later(j*.12,()=>{if(c.dead)return;const to=[c.x,gy(c.x,c.z)+1.1,c.z];kdSkillLink(s,from,to,.38,.075);kdSkillParticles(s,...to,30,.85,.78);if(j===0)kdSkillImpactVfx(s,c.x,c.z,2.4);skHit.call(s,c,s.mult*(1-j*.1),{root:s.root})});px=c.x;py=gy(c.x,c.z)+1.1;pz=c.z;hit.add(cur);cur=ents.filter(e=>!e.dead&&!hit.has(e)&&Math.hypot(e.x-c.x,e.z-c.z)<9).sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z))[0]}});break;
 case'drain':later(kdMagicRelease(s,.35),()=>{kdSkillImpactVfx(s,P.x,P.z,s.radius,1.3);inR(P.x,P.z,s.radius).forEach(e=>{skHit.call(s,e,s.mult,{leech:s.leech});shoot(e.x,gy(e.x,e.z)+1.2,e.z,P.x,P.y+1.2,P.z,'orb',col,18)});lightBurst(P.x,P.y+1.5,P.z,col,24,.3)});break;
 case'karatas':kdKaranlikTas(s,t);break;
 case'hayalet':kdHayaletVurus(s,t);break;
 case'karavur':kdKaraVurus(s,t);break;
 case'cevre':kdAlevVurus(s);break;
 case'orb':later(kdMagicRelease(s,.3),()=>{const [x,y,z]=handPos();const g=new THREE.Mesh(new THREE.SphereGeometry(.65,20,16),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.65}));g.position.set(x,y,z);scene.add(g);const sp=8;const follow=()=>g.parent?g.position.clone():null;kdMagicOrb(s,g.position.clone(),2.8,s.len/sp,follow,{priority:1});kdMagicCrown(s,g.position.clone(),1.48,s.len/sp,follow,{priority:1});
  CH.push({t:s.len/sp,k:0,tick:s.tick,x,z,dx:fx,dz:fz,v:sp,move:1,fn:c=>{g.position.set(c.x,gY(c.x,c.z)+1.3,c.z);g.scale.setScalar(1+Math.sin(now*8)*.12);kdSkillParticles(s,c.x,gY(c.x,c.z)+.8,c.z,20,.85,.68,'inward');inR(c.x,c.z,s.radius).forEach(e=>skHit.call(s,e,s.mult,{slow:.3,slowT:1}))},end:()=>{scene.remove(g);g.geometry.dispose();g.material.dispose();kdSkillImpactVfx(s,g.position.x,g.position.z,3)}});CH[CH.length-1].tick=s.tick;});break;
 case'smite':later(kdMagicRelease(s,.35),()=>{if(t.dead)return;kdSkillLink(s,[t.x,gy(t.x,t.z)+11,t.z],[t.x,gy(t.x,t.z)+.6,t.z],.5,.12);kdSkillImpactVfx(s,t.x,t.z,2.6,1.3);skHit.call(s,t,s.mult);const h=Math.round(S.hp*s.heal*(1+(S.healp||0)/100));P.hp=Math.min(S.hp,P.hp+h);pop(P.x,P.y+2.6,P.z,'+'+fmt(h),'hl')});break;
 case'holy':later(kdMagicRelease(s,.35),()=>{kdSkillImpactVfx(s,P.x,P.z,s.radius,1.45);inR(P.x,P.z,s.radius).forEach(e=>skHit.call(s,e,s.mult));const h=Math.round(S.hp*s.heal*(1+(S.healp||0)/100));P.hp=Math.min(S.hp,P.hp+h);pop(P.x,P.y+2.6,P.z,'+'+fmt(h),'hl')});break;
 case'breath':{const release=kdMagicRelease(s,.25);CH.push({t:s.dur+release,k:release,tick:s.tick,follow:1,fn:c=>{const [ax,az]=fwd();kdSkillParticles(s,P.x+ax*1.6,P.y+1,P.z+az*1.6,38,1.2,.88,'forward',face);if(kdMagicClass(P.cls)&&Math.random()<.65)kdMagicCrown(s,new THREE.Vector3(P.x+ax*2.5,P.y+1.15,P.z+az*2.5),1.32,.68,null,{priority:0});inCone(P.x,P.z,s.radius,s.arc).forEach(e=>skHit.call(s,e,s.mult,{burn:s.burn*.3}))}});break}}
 castT=me?me.an.lock:0};
// Her yeteneğin kendi sesi (tools/ses_yetenek.py): hazırlık ve darbe aynı kayıtta, darbe anına oturur.
const KD_YETENEK_SES=Object.freeze({kiyamet:'sk_kiyamet',celik:'sk_celik',ofke:'sk_ofke',war_fury:'sk_dev',karakure:'sk_tas',buzmizrak:'sk_hayalet',golgepence:'sk_vurus',alevdarbe:'sk_alev_t',runhalka:'sk_koruma',ateshayalet:'sk_ates_c',ilahidarbe:'sk_ilahi',ruhmizrak:'sk_yel',aykutsama:'sk_kutsa',ejderyankisi:'sk_ejder'});
function kdYetenekSes(s){const k=s.t==='weaponAura'?(P.cls==='spi'?'sk_hale':'sk_hava'):KD_YETENEK_SES[s.id];return !!k&&playSnd(k,undefined,undefined,.62,1)||playSnd(skSnd(s),undefined,undefined,kdMagicClass(P.cls)?.54:.68)}
const skSnd=s=>({flame:'magic',crystal:'magic',bolt:'magic',meteor:'shatter',arrow:'swing',arrows:'swing',bomb:'shatter',hammer:'shatter',crack:'shatter'})[s.ic]||(/mag|spi/.test(P.cls)?'magic':'swing');
castAim=function(i,x,z,direct){const s=skStat(i);if(!direct){if(cds[i]>0||P.mp<s.mp){AIM=null;aoe.visible=false;return}const d=Math.hypot(x-P.x,z-P.z),AR=22+(S.xrange||0);
  if(d>AR){const tx=x,tz=z;goTo(x-(x-P.x)/d*(AR-2),z-(z-P.z)/d*(AR-2),()=>castAim(i,tx,tz));AIM=null;aoe.visible=false;return}AIM=null;aoe.visible=false;P.mp-=s.mp;cds[i]=s.cd}
 const col=s.col,q=VQ();ATK.on=false;face=Math.atan2(x-P.x,z-P.z);if(me&&(!kdMagicClass(P.cls)||!me.an.c?.acts?.[kdMagicClipName(s)])&&!(s.t==='rain'&&kdBowEquipped()&&kdBowStart(.78,.48,.65)))kdSkillPlay(s.anim||'cast',1.25);castT=me?me.an.lock:0;kdSkillCastVfx(s);if(me)castT=me.an.lock;kdCastVoice(s);pop(P.x,P.y+3,P.z,s.n,'sk');kdYetenekSes(s);
 kdSkillField(s,x,z,s.radius||5,Math.max(1.1,s.t==='zone'||s.t==='rain'?s.dur:1.3),true);
 if(s.t==='rain')CH.push({t:s.dur,k:.5,tick:s.tick,fn:()=>{for(let k=0;k<Math.round(5*q);k++){const a=R(0,6.28),r=Math.sqrt(Math.random())*s.radius,tx=x+Math.cos(a)*r,tz=z+Math.sin(a)*r;shoot(tx+2,gY(tx,tz)+16,tz-2,tx,gY(tx,tz),tz,'arrow',col,55)}inR(x,z,s.radius).forEach(e=>skHit.call(s,e,s.mult))}});
 if(s.t==='zone'){const release=kdMagicRelease(s,.3);CH.push({t:s.dur+release-.3,k:release,tick:s.tick,fn:()=>{for(let k=0;k<Math.round(2*q);k++){const a=R(0,6.28),r=Math.sqrt(Math.random())*s.radius,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;kdMagicColumns(s,px,pz,1,.85,2,.9,{priority:0});kdSkillParticles(s,px,gY(px,pz)+.15,pz,24,.9,.86,'rise')}inR(x,z,s.radius).forEach(e=>skHit.call(s,e,s.mult,{burn:s.burn*.25}))}})}
 if(s.t==='meteor'){const n=s.n_||1;for(let k=0;k<n;k++){const ox=n>1?R(-s.radius*.7,s.radius*.7):0,oz=n>1?R(-s.radius*.7,s.radius*.7):0,tx=x+ox,tz=z+oz;later(kdMagicRelease(s,.4)+k*.22,()=>kdMagicShoot(s,tx+5,gY(tx,tz)+17,tz-5,tx,gY(tx,tz),tz,'fire',col,54,()=>{const r=n>1?3.2:s.radius;kdSkillImpactVfx(s,tx,tz,r,n>1?1.05:1.6);decal(tx,tz,TX.crack,0x502410,r*1.9,2.4,.6);inR(tx,tz,r).forEach(e=>skHit.call(s,e,s.mult,{burn:.3}))}))}}
 if(s.t==='implode'){const L_=inR(x,z,s.radius+3);CH.push({t:kdMagicRelease(s,1.05)-.05,k:Math.max(0,kdMagicRelease(s,1.05)-1.05),tick:.05,fn:()=>{for(const e of L_){if(e.dead||e.kind==='stone'||e.kind==='boss')continue;e.x+=(x-e.x)*.08;e.z+=(z-e.z)*.08}}});kdSkillVeil(s,x,z,s.radius*.7,4.5,kdMagicRelease(s,1.05),.8);kdSkillParticles(s,x,gY(x,z)+.5,z,60,s.radius*.65,kdMagicRelease(s,1.05),'inward');
  later(kdMagicRelease(s,1.05),()=>{kdSkillImpactVfx(s,x,z,s.radius,1.6);decal(x,z,TX.crack,0x442465,s.radius*2,2.2,.65);inR(x,z,s.radius).forEach(e=>skHit.call(s,e,s.mult,{root:1.2}))})}
 if(s.t==='judge'){kdSkillVeil(s,x,z,s.radius*.65,5,kdMagicRelease(s,s.delay),.75);later(kdMagicRelease(s,s.delay),()=>{kdSkillLink(s,[x,gY(x,z)+18,z],[x,gY(x,z)+.45,z],.65,.18);kdSkillImpactVfx(s,x,z,s.radius,1.6);inR(x,z,s.radius).forEach(e=>skHit.call(s,e,s.mult,{stun:.8}))})}};

/* ---- Tek uzmanlık; kademe ilerlemesi ---- */
{const _g=gainExp;gainExp=function(x){const l0=P.lvl,old=P.spec;_g(x);if(P.lvl!==l0){kdEnsureSpec(P);if(l0<SPEC_LV&&P.lvl>=SPEC_LV&&!P.spec)banner('Yetenek Ustası Doruk seni bekliyor');if(!old&&P.spec){if(me){wKey='';updWeapon();applyWeaponNames()}banner(SPECS[P.spec].n);qEvent('spec','*');log(SPECS[P.spec].n+' yetenekleri açıldı.','#f3d36a')}renderHot();refreshWins();save()}}}
skillUp=function(i,source){const st=specState();if(!st||!SKILLS()[i])return false;const l=st.a[i]||0,mode=kdRankUpgrade(l);
 if(mode==='max'){log('Bu yetenek Perfect Master kademesinde.','#b9a98a');return false}
 if(source===true)source='book';if(source&&source!==mode){log('Bu kademede '+(mode==='point'?'beceri puanı':mode==='book'?'beceri kitabı':'Yüce Ruh Taşı')+' gerekir.','#ff8a70');return false}
 if(mode==='point'){if(P.sp<=0){log('Beceri puanın yok. Seviye atlayınca kazanırsın.','#ff8a70');return false}P.sp--}
 else{const k=mode==='book'?bookId(i):KD_GRAND_STONE;if(!(P.mats[k]>0)){log((MATDEF[k]?.n||k)+' gerekiyor.','#ff8a70');return false}P.mats[k]--;if(me&&!me.an.lock)me.an.once('cast',1.1);playSnd('book');if(mode==='book')qEvent('book','*')}
 st.a[i]=l+1;const rank=kdSkillRank(l+1);log(SKILLS()[i].n+' · '+kdRankLabel(l+1),rank.css);if(l===0)banner(SKILLS()[i].n);kdRankCrest(l,l+1);renderHot();refreshWins();save();return true};
function kdRankCrest(before,after){
 const r=kdSkillRank(after);
 if(r.index<=kdSkillRank(before).index||typeof MYNP==='undefined')return;
 const el=document.createElement('div');
 el.className='kd-rank-crest';
 el.textContent=['','MASTER','GRAND MASTER','PERFECT MASTER'][r.index];
 el.style.cssText='position:absolute;bottom:100%;left:50%;white-space:nowrap;pointer-events:none;font:900 23px/1.6 KCinzel,Georgia,serif;letter-spacing:1.5px;color:'+r.css+';text-shadow:0 2px 2px #160803,0 0 4px #000,0 0 11px '+r.css+';background:linear-gradient(90deg,transparent,#1b0c09bc 28% 72%,transparent)';
 for(const side of [-1,1]){
  const wing=document.createElement('i');
  wing.style.cssText='display:inline-block;vertical-align:middle;margin:0 7px;width:32px;height:15px;background:linear-gradient(#a46629,#fff5bf,#bd792f);clip-path:polygon(0 0,78% 25%,88% 0,100% 50%,88% 100%,78% 75%,30% 94%,62% 58%);transform:scaleX('+side+')';
  if(side===1)el.prepend(wing);else el.append(wing)
 }
 MYNP.querySelector('.kd-rank-crest')?.remove();MYNP.append(el);
 const key=(opacity,y,k)=>({opacity,transform:'translate(-50%,'+y+'px) scale('+k+')'});
 el.animate([key(0,5,.75),{...key(1,-6,1.05),offset:.14},{...key(1,-10,1),offset:.72},key(0,-27,.98)],2200).onfinish=()=>el.remove()
}
const bookId=i=>'book_'+P.spec+'_'+i;
MATDEF[KD_GRAND_STONE]={n:'Yüce Ruh Taşı',c:'#ffce58',d:'Ayaz Dağları Kor Taşı ve üst seviye patron sandıklarından çok seyrek çıkar. Grand Master yeteneğini bir kademe yükseltir; G9 sonrasında Perfect Master olur.',grand:true};
refreshBooks=function(){for(const [k,s] of Object.entries(SPECS))s.act.forEach((a,i)=>{MATDEF['book_'+k+'_'+i]={n:a.n+' Beceri Kitabı',c:'#a3caff',d:`${CLASSES[s.cls]?.n||''} · ${s.n}. ${a.n} yeteneği Master kademesindeyken okunur ve bir kademe yükseltir.`,book:i,spec:k}})};refreshBooks();
function kdUseGrandStone(){
 if(!(P.mats[KD_GRAND_STONE]>0))return false;
 const eligible=SKILLS().map((_,i)=>i).filter(i=>kdRankUpgrade(skLv(i))==='stone');
 if(!eligible.length){log('Önce bir yeteneği Grand Master kademesine çıkar.','#ff8a70');return false}
 if(eligible.length===1)return skillUp(eligible[0],'stone');
 // There may be several G skills: open the skill window and let the
 // player choose the intended one. Never spend a stone on an arbitrary skill.
 kdCharSwitch('skills');log('Yüce Ruh Taşı: geliştirmek istediğin G yeteneğini seç.','#ffce58');return false
}
{const _um=useMat;useMat=function(id){const m=MATDEF[id];if(m?.grand)return kdUseGrandStone();if(m&&m.spec){if(!(P.mats[id]>0))return false;if(kdDalOf(P)!==P.spec||SPECS[m.spec]?.cls!==P.cls){log('Bu kitap senin sınıfına ait değil.','#ff8a70');return}if(kdRankUpgrade(skLv(m.book))!=='book'){log('Bu kitap yalnızca Master kademesinde okunur.','#ff8a70');return}const k=bookId(m.book);if(id!==k&&P.mats[id]>0){P.mats[id]--;P.mats[k]=(P.mats[k]||0)+1}return skillUp(m.book,'book')}_um(id)}}
NPCS.push({id:'ustasi',n:'Yetenek Ustası Doruk',r:'Beceri Eğitimi',x:SPAWN.x+14,z:SPAWN.z-6,f:-Math.PI/2,open:()=>openSys('master')});

function kdLesson(p,near){
 if(!near||p.lvl<SPEC_LV||kdEnsureSpec(p))return false;
 return !!kdEnsureSpec(p,true);
}
{const prev=renderSysBody;renderSysBody=function(){
 if(!['master','headman'].includes(sysKind))return prev();
 if($('#wSys').hidden)return;
 const body=$('#sysBd'),head=sysKind==='headman';
 $('#sysT').textContent=head?'Köy Muhtarı Tolun':'Yetenek Ustası Doruk';
 if(head){
  body.innerHTML='<div class="kd-choices"><button class="mb" data-kd-village="guild">1. Lonca</button><button class="mb" data-kd-village="quest">2. Görevler</button><button class="mb" data-sakura-menu>3. Sakura’ya veya zindana git (T)</button></div>';return
 }
 const tree=SPECS[KD_FIXED_SPEC[P.cls]],learned=spec();
 const skills=tree.act.map(a=>'<li>'+esc(a.n)+'</li>').join('');
 const words={war:'Kılıcını savur, rakibine yaklaş ve kombonu güçlü bir darbeyle bitir.',mag:'Ateş Hayaletini çağır, Karanlık Koruma ile sarın; düşmanı uzaktan ez.',spi:'Çanının sesiyle ışığı yönlendir. Kutsama ile savunmanı güçlendir.'};
 body.innerHTML=P.lvl<SPEC_LV&&!learned?'<p>Henüz hazır değilsin. 5. seviyeye ulaştığında yanıma dön.</p>':
 '<p class="k-note">'+(learned?'Bu yetenekleri kazandın, '+esc(P.name)+'!':'Eğitime hazırsın. Sana şu yetenekleri öğreteceğim.')+'</p><ul>'+skills+'</ul><p>'+words[P.cls]+'</p>'+(learned?'<p>L ile yeteneklerini aç ve beceri çubuğuna sürükle. M1’den sonra beceri kitabı, G1’den sonra Yüce Ruh Taşı kullan.</p><button class="mb" data-kd-open-skills>Yeteneklerim</button>':'<button class="mb" data-kd-village="learn">Yeteneklerimi öğren</button>');
}}
document.addEventListener('click',e=>{
 const op=e.target.closest('[data-kd-village]')?.dataset.kdVillage;
 if(!op||dead||$('#wSys').hidden)return;
 if(sysKind==='headman'&&nearNpc('muhtar')){
  if(op==='quest')openSys('quest');
  if(op==='guild')document.dispatchEvent(new CustomEvent('kd-create-guild'));
 }else if(op==='learn'&&sysKind==='master'&&kdLesson(P,nearNpc('ustasi'))){
  refreshBooks();calc();renderHot();qEvent('spec','*');refreshWins();save();
  banner('Yolun açıldı');log('Yolunun becerileri · '+spec().act.map(a=>a.n).join(' · '),'#ffd78a');
 }
});
document.addEventListener('click',e=>{if(e.target.closest('[data-kd-open-skills]')){closeAll();toggleWin('wSk')}});
{const _e=enterWorld;enterWorld=async function(){await _e();kdEnsureSpec(P);cds.fill(0);renderHot();save()}}
window.__spec=k=>{P.lvl=Math.max(P.lvl,10);kdEnsureSpec(P);const st=specState();if(!st)return 'unavailable';if(k&&k!==P.spec)return 'fixed';st.a=SKILLS().map(()=>1);calc();renderHot();return 'ok'};
window.__sk=i=>{cds[i]=0;P.mp=S.mp;try{skill(i)}catch(e){return "ERR "+e.message};return JSON.stringify({cd:cds[i],t:SKILLS()[i]&&SKILLS()[i].t})};
window.__prep=sp=>{P.ctl.aoeAim=false;window.__spec(sp);window.__fightSetup(false);window.__tgt.hp=window.__tgt.maxhp=1e6;setTarget(window.__tgt);return 'x'};
window.__res=sp=>JSON.stringify({sp,dmg:Math.round(1e6-window.__tgt.hp),hits:window.__hits,mp:Math.round(P.mp)});
// eski/genel kitap kimlikleri: "Beceri Parşömeni" (1 beceri puanı) olarak güvenle tanımlı
for(let i=0;i<8;i++)MATDEF['book'+i]={n:'Beceri Parşömeni',c:'#e8c070',d:'Okununca 1 beceri puanı verir.',scroll:1};
{const _um=useMat;useMat=function(id){const m=MATDEF[id];if(m&&m.scroll&&/^book\d$/.test(id)){if(!(P.mats[id]>0))return;P.mats[id]--;P.sp=(P.sp||0)+1;qEvent('book','*');log('Beceri Parşömeni okundu: +1 beceri puanı.','#f3d36a');playSnd('book');refreshWins();save();return}_um(id)}}

const KD_WAR_SKILL_TEMPO=.86;
// Yetenek türü → savaşçının o yeteneğe özel gövde hareketi ve süresi.
const KD_WSK_KLIP={fissure:['ground',.98],cone:['crescent',.80],dashline:['dash',.80],flurry:['dance',1.24]};
function kdWskKlip(s){const k=P.cls==='war'&&KD_WSK_KLIP[s.t];return k&&me?.an.c.acts['kd_wsk_'+k[0]]?k:null}
let kdWarSequence=null;
function kdWarClip(name,dur){
 dur*=KD_WAR_SKILL_TEMPO;const acts=me.an.c.acts,clip=acts['kd_'+name]?'kd_'+name:name,a=acts[clip];
 if(a)me.an.once(clip,a.getClip().duration/dur,.045);
 me.an.lock=dur+.1;castT=me.an.lock;
}
function kdWarStart(s,spin,total){
 if(!me)return;
 kdWarSequence={actor:me,dir:face,s,spin,total,t:0,next:0,marks:[.19,.56,.95],end:1.06};
 if(spin){
  me.kdTurnLevel=s.lv;Object.assign(kdWarSequence,{hit:new Set(),end:1.15,dx:Math.sin(face),dz:Math.cos(face)});
  ATK.on=false;cancelCmd();kdWarClip(me.an.c.acts.kd_wsk_spin?'wsk_spin':'atk2',1.15/KD_WAR_SKILL_TEMPO);
  return
 }
 const w3=!spin&&!!me.an.c.acts.kd_wsk_triple;if(w3)kdWarSequence.second=kdWarSequence.third=true;
 ATK.on=false;cancelCmd();kdSkillParticles(s,P.x,P.y+.6,P.z,30,1.1,.5,'inward',face,{priority:2,size:1.8});kdWarClip(w3?'wsk_triple':'atk1',w3?1.30:.37);
}
{const prev=basicAttack;basicAttack=function(){if(!kdWarSequence&&!kdDevRush)prev()}}
{const prev=update;update=function(dt){
 prev(dt);const w=kdWarSequence;if(!w)return;
 if(dead||me!==w.actor||(!w.spin&&moving)||dash||me.an.kdDown){kdWarSequence=null;return}
 if(w.spin)return kdSpinStep(w,dt);
 w.t+=dt/KD_WAR_SKILL_TEMPO;
 if(!w.spin&&w.t>=.36&&!w.second){w.second=true;kdWarClip('atk2',.39)}
 if(!w.spin&&w.t>=.75&&!w.third){w.third=true;kdWarClip('atk3',.48)}
 while(w.next<w.marks.length&&w.t>=w.marks[w.next]){
 const j=w.next++,d=w.dir;
 kdImpactKick(kdSkillRank(w.s.lv||1).shake);
 const tilt=[-.55,.45,-.25][j];
 kdWarWave(d,6.8,tilt,3.3,.58,false,w.s);
 if(!w.spin)kdSkillParticles(w.s,P.x+Math.sin(d)*2.8,P.y+1,P.z+Math.cos(d)*2.8,32,1,.42,'forward',d);

 playSnd('swing',undefined,undefined,.75);
 for(const e of (inCone(P.x,P.z,Math.min(w.s.radius,7.2),2.3))){
 if(!kdAttackable(e)||!moveOk(P.x,P.z,e.x,e.z))continue;
 skHit.call(w.s,e,w.total/3);kdSkillParticles(w.s,e.x,gY(e.x,e.z)+1,e.z,18,.45,.3,'forward',d);
 }
 }
 if(w.t>=w.end){me.obj.rotation.y=w.dir;kdWarSequence=null}
}}

let kdDevRush=null;
// Dev Kıran'ın koşusu ve darbesi: game_devkiran.js

/* Layered organic sword-energy ribbons, independent of the generic spell circles. */
function kdWarWave(dir,r,tilt,sweep,life,spin,skill){
 const rank=kdSkillRank(skill?.lv||1),p={base:new THREE.Color(rank.base),hi:new THREE.Color(rank.hi)};r*=Math.min(1.45,rank.size);life*=rank.life;
 const fs=`
 varying vec2 vUv;uniform float uAge,uPower;uniform vec3 uBase,uHi;
 void main(){
 float x=vUv.x,y=vUv.y,k=uAge;
 float wave=.48+.12*sin(x*21.-k*12.)+.055*sin(x*57.+k*8.);
 float d=abs(y-wave);float core=exp(-d*d*170.);
 float mist=exp(-d*d*15.)*(.55+.45*sin(x*38.+y*17.-k*11.));
 float strands=exp(-pow((y-wave-.18*sin(x*13.+k*7.))*12.,2.));
 float taper=pow(max(0.,sin(x*3.14159)),.55);
 float fade=smoothstep(0.,.055,k)*(1.-smoothstep(.38,1.,k));
 vec3 c=mix(uBase,uHi,smoothstep(.1,.9,y)*.48);
 c=mix(c,uHi,core);
 gl_FragColor=vec4(c,clamp((core*.95+mist*.45+strands*.4)*taper*fade*uPower,0.,1.));
 }`;
 for(let layer=0;layer<(rank.index===3?3:2);layer++){
 const ps=[],uv=[],idx=[],n=32;
 for(let i=0;i<=n;i++){const t=i/n,a=dir-sweep/2+t*sweep-layer*.19;
 const radius=r*(1-layer*.12)*(.83+.17*Math.sin(t*Math.PI));
 const width=r*(.18+.25*Math.sin(t*Math.PI));
 for(let j=0;j<2;j++){const rad=radius-(1-j)*width;
 ps.push(Math.sin(a)*rad,Math.sin(a-dir)*tilt*rad+layer*.28+Math.sin(t*6.28)*.23,Math.cos(a)*rad);uv.push(t,j)}
 if(i<n)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const m=new THREE.Mesh(g,kdFxMaterial(p,KD_FX_VS,fs,{uPower:{value:rank.index===0?.66:1}}));m.position.set(P.x,P.y+1.1,P.z);m.renderOrder=6;
 kdFxAdd(m,life,true,(o,k)=>{o.scale.setScalar(.72+.45*Math.sqrt(k));o.rotation.y=(spin?.85:.22)*k;},{priority:2});
 }
 kdSkillParticles({t:'cone',col:rank.hi,lv:skill?.lv},P.x,P.y+1,P.z,22,1.8,.55,spin?'rise':'forward',dir,{priority:1,size:1.25});
}

{const prev=update;update=function(dt){
 prev(dt);const q=kdPendingSkill;if(!q||PAUSED)return;
 q.age+=dt;if(dead||q.t.dead||target!==q.t||q.age>15||!kdAttackable(q.t)||q.cmd!==CMD||q.actor!==me||[...MOVE_KEYS].some(k=>keys[k])){if(CMD===q.cmd)cancelCmd();kdPendingSkill=null;return}
 const s=skStat(q.i);if(!s||cds[q.i]>0||P.mp<s.mp){if(CMD===q.cmd)cancelCmd();kdPendingSkill=null;return}
 if(d2(q.t)<=kdCastReach(s,q.t)){kdPendingSkill=null;cancelCmd();ATK.on=false;faceTo(q.t);skill(q.i)}
}}
