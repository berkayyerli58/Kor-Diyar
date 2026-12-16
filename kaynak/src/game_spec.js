
/* =================== UZMANLIK SİSTEMİ (Sv. 10) ===================
   Her sınıf iki uzmanlık; her uzmanlık 5 saldırı + 2 aktif güçlendirme, kendine özgü mekanik, animasyon, efekt ve beceri kitabı.
   1-9: yalnızca normal saldırı. 10'da seçim ekranı, 3 başlangıç puanı; sonraki her seviye 1 puan. */
// t: slam stun · fissure çizgi · rage öfke · execute infaz · cone yay · spin kanal · dashline atılma · flurry seri · step gölge adımı ·
//    poison zehir · massacre katliam · pierce delici · rain yağmur · blast patlayıcı · snipe uzun atış · zone alan · lance mızrak(yavaşlat) ·
//    chain zincir · meteor · drain emici · orb küre · implode çöküş · smite ilahi · holy kutsal · judge yargı · breath nefes
const SPECS={
 war_yikim:{cls:'war',n:'Yıkım Ustası',d:'Ağır, yavaş ve sarsıcı darbeler. Öfke biriktirir, sersemletir, zayıflamış düşmanları infaz eder.',col:'#d0743a',
  act:[{id:'kiyamet',n:'Kıyamet Darbesi',t:'slam',mult:3.4,stun:1.6,mp:18,cd:7,anim:'jumpatk',col:0xffa040,ic:'hammer'},
   {id:'yeryuzu',n:'Yeryüzü Kırılması',t:'fissure',mult:2.6,len:16,w:3.2,mp:24,cd:9,anim:'atk3',col:0xff8a3a,ic:'crack'},
   {id:'ofke',n:'Öfke Patlaması',t:'rage',mult:2.2,radius:7,mp:20,cd:12,anim:'power',col:0xff3a20,ic:'rage'},
   {id:'devkiran',n:'Dev Kıran',t:'execute',mult:3,exec:.3,mp:30,cd:14,anim:'kick',col:0xffd060,ic:'giant'}],
  pas:[{id:'ezici',n:'Ezici Güç',d:'Saldırı gücü +%6 (kademe başı)',st:'atkp',v:6,ic:'fist'},{id:'agir',n:'Ağır Darbe',d:'Üçüncü kombo vuruşu %12 ihtimalle 1 sn sersemletir (kademe başı +%3)',st:'heavyStun',v:3,b:9,ic:'anvil'},
   {id:'savasofke',n:'Savaş Öfkesi',d:'Vurdukça ve vuruldukça öfke kazan; tam öfkede hasar +%20 (kademe başı +%3)',st:'rageDmg',v:3,b:14,ic:'ragepas'}]},
 war_kilic:{cls:'war',n:'Kılıç Ustası',d:'Hızlı, akıcı kılıç sanatı. Yay kesikleri, dönen çelik fırtınası ve ölümcül seriler.',col:'#9fc8ff',
  act:[{id:'hilal',n:'Hilal Kesimi',t:'cone',mult:2.1,radius:7,arc:2.2,mp:14,cd:5,anim:'atk2',col:0xcfe6ff,ic:'crescent'},
   {id:'celik',n:'Çelik Fırtınası',t:'spin',mult:.75,radius:5,dur:2.6,tick:.33,mp:26,cd:11,anim:'kick',col:0xb0d0ff,ic:'storm'},
   {id:'ruhkesen',n:'Ruh Kesen',t:'dashline',mult:2.6,dist:13,w:2.6,mp:20,cd:8,anim:'atk2',col:0x9fe0ff,ic:'soulcut'},
   {id:'olumdansi',n:'Ölüm Dansı',t:'flurry',mult:.9,hits:5,mp:28,cd:13,anim:'atk1',col:0xffffff,ic:'dance'}],
  pas:[{id:'kilicust',n:'Kılıç Ustalığı',d:'Saldırı +%4, saldırı hızı +%2 (kademe başı)',st:'swordM',v:4,ic:'sword'},{id:'kritust',n:'Kritik Ustalığı',d:'Kritik +%2, kritik hasarı +%8 (kademe başı)',st:'critM',v:2,ic:'critsword'},
   {id:'hiz',n:'Saldırı Hızı',d:'Saldırı hızı +%4 (kademe başı)',st:'aspd',v:4,ic:'wings'}]},
 asn_golge:{cls:'asn',n:'Gölge Avcısı',d:'Yakın menzilde gölgelerden vurur. Zehir, kanama ve ani sıçramalar.',col:'#9a7aff',range:7,
  act:[{id:'golgehamle',n:'Gölge Hamlesi',t:'step',mult:2.4,mp:16,cd:6,anim:'dodge',col:0x8a6aff,ic:'shadowstep'},
   {id:'zehirli',n:'Zehirli Kesik',t:'poison',mult:1.2,dot:.55,dotT:6,mp:14,cd:5,anim:'kick',col:0x7aff5a,ic:'poison'},
   {id:'olumpence',n:'Ölüm Pençesi',t:'cone',mult:1.6,radius:5,arc:1.6,hits:3,bleed:.3,mp:22,cd:9,anim:'atk2',col:0xff4060,ic:'claw'},
   {id:'katliam',n:'Gece Katliamı',t:'massacre',mult:1.9,radius:12,n_:6,mp:40,cd:20,anim:'dodge',col:0x6a4aff,ic:'moon'}],
  pas:[{id:'zehirust',n:'Zehir Ustalığı',d:'Zehir hasarı +%10; normal saldırılar %10 zehirler (kademe başı)',st:'poisonM',v:10,ic:'drop'},{id:'refleks',n:'Hızlı Refleks',d:'Hareket +%3, kaçınma +%2 (kademe başı)',st:'reflex',v:2,ic:'feather'},
   {id:'olumkrit',n:'Ölümcül Kritik',d:'Kritik +%2, canı %50 altındaki hedefe hasar +%5 (kademe başı)',st:'lethal',v:2,ic:'critdrop'}]},
 asn_nisanci:{cls:'asn',n:'Keskin Nişancı',d:'Uzak menzil ustası. Delici, patlayıcı ve gölge oklarıyla sahayı kontrol eder.',col:'#c8ff9a',range:17,
  act:[{id:'delici',n:'Delici Ok',t:'pierce',mult:2.4,len:26,mp:14,cd:5,anim:'atk3',col:0xe8ffb0,ic:'arrow'},
   {id:'okyagmur',n:'Ok Yağmuru',t:'rain',mult:.55,radius:8,dur:3,tick:.3,mp:30,cd:12,anim:'atk3',col:0xd0ffc0,ic:'arrows'},
   {id:'patlayici',n:'Patlayıcı Ok',t:'blast',mult:2.8,radius:5,burn:.35,mp:24,cd:9,anim:'atk1',col:0xff8a3a,ic:'bomb'},
   {id:'golgeatis',n:'Gölge Atışı',t:'snipe',mult:5,crit:40,mp:34,cd:15,anim:'atk3',col:0x8a6aff,ic:'eye'}],
  pas:[{id:'nisan',n:'Keskin Nişan',d:'Kritik +%2, zırh delme +%2 (kademe başı)',st:'aim',v:2,ic:'target'},{id:'menzil',n:'Uzak Menzil',d:'Saldırı ve yetenek menzili +1 m (kademe başı)',st:'range',v:1,ic:'bowrange'},
   {id:'hizliatis',n:'Hızlı Atış',d:'Saldırı hızı +%4 (kademe başı)',st:'aspd',v:4,ic:'wings'}]},
 mag_element:{cls:'mag',n:'Element Ustası',d:'Ateş, buz ve yıldırımı birlikte yönetir. Alan hasarı ve yavaşlatma.',col:'#ff8a40',
  act:[{id:'atesfirt',n:'Ateş Fırtınası',t:'zone',mult:.6,radius:7,dur:4,tick:.4,burn:.2,mp:28,cd:11,anim:'atk3',col:0xff6a20,ic:'flame'},
   {id:'buzmizrak',n:'Buz Mızrağı',t:'lance',mult:2.6,slow:.5,slowT:3,mp:16,cd:5,anim:'atk1',col:0xaee8ff,ic:'crystal'},
   {id:'yildirim',n:'Yıldırım Zinciri',t:'chain',mult:1.8,jumps:5,mp:22,cd:8,anim:'atk1',col:0xcfe8ff,ic:'bolt'},
   {id:'meteor',n:'Meteor Darbesi',t:'meteor',mult:4.6,radius:8,mp:45,cd:16,anim:'atk3',col:0xff5a10,ic:'meteor'}],
  pas:[{id:'elguc',n:'Element Gücü',d:'Yetenek hasarı +%5 (kademe başı)',st:'skillp',v:5,ic:'elements'},{id:'manaust',n:'Mana Ustalığı',d:'Maks. MP +%6, mana yenileme +%15 (kademe başı)',st:'manaM',v:6,ic:'manadrop'},
   {id:'nufuz',n:'Büyü Nüfuzu',d:'Yetenekler düşman savunmasının %6\'sını yok sayar (kademe başı)',st:'pen',v:6,ic:'pierceorb'}]},
 mag_karanlik:{cls:'mag',n:'Karanlık Ruh',d:'Ruh emer, zincirler ve boşluğu çökertir. Hasar verdikçe iyileşir.',col:'#a060ff',
  act:[{id:'ruhpatl',n:'Ruh Patlaması',t:'drain',mult:2,radius:6.5,leech:.25,mp:20,cd:8,anim:'atk3',col:0xb070ff,ic:'soulburst'},
   {id:'golgezincir',n:'Gölge Zinciri',t:'chain',mult:1.5,jumps:4,root:1.5,mp:20,cd:9,anim:'atk1',col:0x7a3aff,ic:'chainic'},
   {id:'karakure',n:'Karanlık Küre',t:'orb',mult:.7,len:24,radius:3,tick:.25,mp:26,cd:10,anim:'atk1',col:0x5a2aaa,ic:'darkorb'},
   {id:'bosluk',n:'Boşluk Çöküşü',t:'implode',mult:4.2,radius:9,mp:44,cd:17,anim:'atk3',col:0x8a40ff,ic:'void'}],
  pas:[{id:'ruhemici',n:'Ruh Emici',d:'Verilen hasarın %1.5\'i kadar can (kademe başı)',st:'leech',v:1.5,ic:'fang'},{id:'karaguc',n:'Karanlık Güç',d:'Saldırı ve yetenek hasarı +%4 (kademe başı)',st:'darkP',v:4,ic:'skull'},
   {id:'buyukrit',n:'Büyü Kritik Ustalığı',d:'Yetenek kritik ihtimali +%3, kritik hasarı +%6 (kademe başı)',st:'spellCrit',v:3,ic:'critstar'}]},
 spi_ilahi:{cls:'spi',n:'İlahi Ruh',d:'Işıkla vurur ve iyileştirir. Gecikmeli yargı ışınları ve kutsal patlamalar.',col:'#ffe9a0',
  act:[{id:'ilahidarbe',n:'İlahi Darbe',t:'smite',mult:2.6,heal:.06,mp:16,cd:5,anim:'atk1',col:0xfff0b0,ic:'sun'},
   {id:'ruhmizrak',n:'Ruh Mızrağı',t:'pierce',mult:2.3,len:22,mp:18,cd:7,anim:'atk1',col:0xc0f0ff,ic:'spear'},
   {id:'kutsal',n:'Kutsal Patlama',t:'holy',mult:2,radius:7,heal:.18,mp:30,cd:12,anim:'atk3',col:0xffffff,ic:'holy'},
   {id:'yargi',n:'Yargı Işığı',t:'judge',mult:5,radius:5,delay:1.2,mp:40,cd:16,anim:'cast',col:0xfff4c0,ic:'judge'}],
  pas:[{id:'canyen',n:'Can Yenileme',d:'Savaşta saniyede maks. canın %0.3\'ü yenilenir (kademe başı)',st:'hpRegen',v:.3,ic:'heart'},{id:'ilahidir',n:'İlahi Dayanıklılık',d:'Savunma +%5, maks. can +%3 (kademe başı)',st:'holyDef',v:5,ic:'halo'},
   {id:'ruhguc',n:'Ruh Gücü',d:'İyileştirme +%8, yetenek hasarı +%3 (kademe başı)',st:'spiritP',v:3,ic:'wisp'}]},
 spi_ejder:{cls:'spi',n:'Ejder Ruhu',d:'Kadim ejderin ruhunu çağırır: alev nefesi, pençe ve ateş fırtınası.',col:'#ff6a3a',
  act:[{id:'ejderalev',n:'Ejder Alevi',t:'breath',mult:.5,radius:9,arc:1.1,dur:1.8,tick:.2,burn:.3,mp:22,cd:8,anim:'atk3',col:0xff7a2a,ic:'dragonflame'},
   {id:'ruhpence',n:'Ruh Pençesi',t:'cone',mult:2.2,radius:5,arc:1.7,hits:2,bleed:.25,mp:16,cd:6,anim:'atk1',col:0xff9a5a,ic:'claw'},
   {id:'kadimnefes',n:'Kadim Nefes',t:'pierce',mult:2.8,len:20,burn:.3,mp:26,cd:10,anim:'atk3',col:0xffb060,ic:'breath'},
   {id:'ejderfirt',n:'Ejder Fırtınası',t:'meteor',mult:.9,radius:10,n_:8,mp:46,cd:18,anim:'cast',col:0xff4a1a,ic:'dragonstorm'}],
  pas:[{id:'alevust',n:'Alev Ustalığı',d:'Yanma hasarı ve süresi +%10 (kademe başı)',st:'burnM',v:10,ic:'flamepas'},{id:'ejderkan',n:'Ejder Kanı',d:'Maks. can +%4, can emme +%0.6 (kademe başı)',st:'dragonBlood',v:4,ic:'blood'},
   {id:'kadimguc',n:'Kadim Güç',d:'Saldırı +%4, zırh delme +%2 (kademe başı)',st:'ancient',v:4,ic:'rune'}]}};

/* Seven active slots per specialization. The first four IDs remain stable for saved books/levels. */
const SPEC_EXTRA={
 war_yikim:[
 {id:'demiryankisi',n:'Demir Yankısı',t:'finisher',shape:'impact',mult:3.1,radius:7,mp:26,cd:10,anim:'jumpatk',col:0xffb064,ic:'fist'},
 {id:'ezicikuvvet',n:'Ezici Kuvvet',t:'buff',stat:'atkp',v:18,inc:.8,dur:20,mp:22,cd:34,anim:'power',col:0xff793b,ic:'anvil',d:'Saldırı gücü'},
 {id:'savasiradesi',n:'Savaş İradesi',t:'buff',stat:'defp',v:22,inc:.8,dur:18,mp:24,cd:36,anim:'block',col:0xf1ca86,ic:'ragepas',d:'Savunma'}],
 war_kilic:[
 {id:'ciftehilal',n:'Çifte Hilal',t:'finisher',shape:'cross',mult:2.7,radius:6,mp:23,cd:9,anim:'atk2',col:0xbfe7ff,ic:'sword'},
 {id:'celikritim',n:'Çelik Ritmi',t:'buff',stat:'aspd',v:24,inc:.8,dur:20,mp:20,cd:32,anim:'power',col:0xb6dfff,ic:'wings',d:'Saldırı hızı'},
 {id:'keskinodak',n:'Keskin Odak',t:'buff',stat:'crit',v:14,inc:.5,dur:16,mp:25,cd:34,anim:'draw',col:0xffe4a4,ic:'critsword',d:'Kritik ihtimali'}],
 asn_golge:[
 {id:'zehirigneleri',n:'Zehir İğneleri',t:'finisher',shape:'needles',mult:2.3,radius:9,mp:25,cd:10,anim:'atk3',col:0x9cdb63,ic:'drop'},
 {id:'golgeakisi',n:'Gölge Akışı',t:'buff',stat:'mspd',v:24,inc:.7,dur:18,mp:18,cd:30,anim:'dodge',col:0x9b7aff,ic:'feather',d:'Hareket hızı'},
 {id:'sessizrefleks',n:'Sessiz Refleks',t:'buff',stat:'dodge',v:16,inc:.5,dur:14,mp:22,cd:34,anim:'cast',col:0x716eaf,ic:'critdrop',d:'Kaçınma ihtimali'}],
 asn_nisanci:[
 {id:'ucluatis',n:'Üçlü Atış',t:'finisher',shape:'volley',mult:2.8,radius:15,mp:25,cd:10,anim:'atk3',col:0xe1efa6,ic:'bowrange'},
 {id:'avciodagi',n:'Avcı Odağı',t:'buff',stat:'crit',v:18,inc:.6,dur:18,mp:20,cd:32,anim:'draw',col:0xe7df84,ic:'target',d:'Kritik ihtimali'},
 {id:'ruzgarritmi',n:'Rüzgâr Ritmi',t:'buff',stat:'aspd',v:22,inc:.7,dur:20,mp:24,cd:36,anim:'cast',col:0xa0e1c4,ic:'wings',d:'Saldırı hızı'}],
 mag_element:[
 {id:'donmuscember',n:'Donmuş Çember',t:'finisher',shape:'frost',mult:2.8,radius:8,mp:27,cd:10,anim:'cast',col:0xa7e9ff,ic:'elements'},
 {id:'elementakisi',n:'Element Akışı',t:'buff',stat:'skillp',v:20,inc:.8,dur:18,mp:30,cd:36,anim:'power',col:0xff9d4b,ic:'pierceorb',d:'Yetenek hasarı'},
 {id:'berrakmana',n:'Berrak Mana',t:'buff',stat:'manaM',v:28,inc:1,dur:24,mp:18,cd:40,anim:'cast',col:0x75b9ff,ic:'manadrop',d:'Mana yenileme'}],
 mag_karanlik:[
 {id:'ruhmuhru',n:'Ruh Mührü',t:'finisher',shape:'void',mult:3.1,radius:7,mp:28,cd:12,anim:'power',col:0x9755df,ic:'skull'},
 {id:'geceruhu',n:'Gece Ruhu',t:'buff',stat:'leech',v:9,inc:.3,dur:18,mp:25,cd:35,anim:'cast',col:0xab67df,ic:'fang',d:'Can emme'},
 {id:'karanlikodak',n:'Karanlık Odak',t:'buff',stat:'spellCrit',v:18,inc:.6,dur:16,mp:30,cd:36,anim:'power',col:0xd0a2ff,ic:'critstar',d:'Yetenek kritik ihtimali'}],
 spi_ilahi:[
 {id:'isiksaganagi',n:'Işık Sağanağı',t:'finisher',shape:'sun',mult:3.0,radius:7,mp:26,cd:11,anim:'cast',col:0xffecc2,ic:'wisp'},
 {id:'ruhzirhi',n:'Ruh Zırhı',t:'buff',stat:'defp',v:20,inc:.8,dur:18,mp:26,cd:36,anim:'block',col:0xffdd90,ic:'halo',d:'Savunma'},
 {id:'yasamisigi',n:'Yaşam Işığı',t:'buff',stat:'hpRegen',v:1.2,inc:.05,dur:18,mp:23,cd:36,anim:'cast',col:0xcde8b1,ic:'heart',d:'Saniyelik can yenileme'}],
 spi_ejder:[
 {id:'korpence',n:'Kor Pençesi',t:'finisher',shape:'fire',mult:2.9,radius:8,mp:27,cd:11,anim:'atk2',col:0xff9251,ic:'rune'},
 {id:'ejderkanati',n:'Ejder Kanadı',t:'buff',stat:'atkp',v:20,inc:.7,dur:18,mp:24,cd:35,anim:'power',col:0xff7c45,ic:'flamepas',d:'Saldırı gücü'},
 {id:'kalkanat',n:'Kor Kanı',t:'buff',stat:'burnM',v:30,inc:1.1,dur:20,mp:26,cd:38,anim:'cast',col:0xe9ad64,ic:'blood',d:'Yanma gücü'}]
};
for(const [k,sp] of Object.entries(SPECS)){sp.act.push(...SPEC_EXTRA[k]);sp.pas=[];sp.act.forEach((a,i)=>{a.slot=i;a.specKey=k;if(a.t==='buff')FXN['sk_'+a.id]=a.n})}

const SPEC_LV=10,PAS_MAX=5,ACT_MAX=26;
const spec=()=>P.spec&&SPECS[P.spec]?SPECS[P.spec]:null;
const specsOf=c=>Object.entries(SPECS).filter(([,s])=>s.cls===c);
function specState(){P.ss=P.ss||{};const k=P.spec;if(!k)return null;const st=P.ss[k]||(P.ss[k]={a:[1,1,1,1,1,1,1],p:[],v2:1});
 if(!st.v2){P.sp=(P.sp||0)+(st.p||[]).reduce((a,v)=>a+Math.max(0,Number(v)||0),0);P.sp+=(st.a||[]).slice(1,4).filter(v=>v>0).length;st.p=[];st.v2=1}
 if(!Array.isArray(st.a))st.a=[];while(st.a.length<7)st.a.push(1);st.a.length=7;st.a=st.a.map(v=>Math.max(1,Number(v)||1));return st}
// eski SKILLS/SKN yerine uzmanlık
SKILLS=()=>spec()?spec().act:[];
skLv=i=>{const s=specState();return s?(s.a[i]||0):0};
skOpen=i=>skLv(i)>0;
skStat=function(i){const b=SKILLS()[i];if(!b)return{cd:1,mp:0,mult:0,radius:0,n:'',name:'',t:''};const l=Math.max(1,skLv(i))-1;return{...b,name:b.n,mult:(b.mult||0)*(1+.07*l),radius:b.radius?b.radius*(1+.012*l):0,cd:b.cd*Math.max(.62,1-.012*l),mp:Math.round(b.mp*(1+.03*l)),dur:b.dur?b.dur*(1+.01*l):0,v:b.v==null?0:b.v+(b.inc||0)*l,lv:l+1}};
const pasLv=i=>{const s=specState();return s?(s.p[i]||0):0};
const pasVal=st=>{const S_=spec();if(!S_)return 0;let v=0;S_.pas.forEach((p,i)=>{if(p.st===st&&pasLv(i)>0)v+=(p.b||0)+p.v*pasLv(i)});return v};
for(const c in CLASSES)CLASSES[c].passives=[];// sınıf pasifleri yerine uzmanlık pasifleri
SKN=7;cds.length=SKN;cds.fill(0);// 1-5 saldırı, 6-7 güçlendirme
// --- pasifler gerçek istatistiği değiştirir ---
{const _c=calc;calc=function(){_c();if(!S||!P.cls)return;const V=pasVal;
 S.atk=Math.round(S.atk*(1+(V('atkp')+V('swordM')+V('darkP')+V('ancient'))/100));S.aspd+=V('aspd')+V('swordM')/2;S.crit+=V('critM')+V('lethal')+V('aim');S.critDmg=(S.critDmg||0)+V('critM')*4+V('spellCrit')*2;
 S.mspd+=V('reflex')*1.5;S.dodge=(S.dodge||0)+V('reflex');S.pierce=(S.pierce||0)+V('aim')+V('ancient')/2;S.skillp=(S.skillp||0)+V('skillp')+V('darkP')+V('spiritP');S.pen=V('pen');S.leech=V('leech')+V('dragonBlood')*.15;
 S.mp=Math.round(S.mp*(1+V('manaM')/100));S.mpRegen=1+V('manaM')*2.5/100;S.hpRegen=V('hpRegen');S.def=Math.round(S.def*(1+V('holyDef')/100));S.hp=Math.round(S.hp*(1+(V('holyDef')*.6+V('dragonBlood'))/100));
 S.healp=V('spiritP')*2.6;S.poisonM=V('poisonM');S.burnM=V('burnM');S.heavyStun=V('heavyStun');S.rageDmg=V('rageDmg');S.spellCrit=V('spellCrit');S.xrange=V('range');
 // Apply named active buffs, not permanently active passive stats.
 for(const b of spec()?.act||[]){if(b.t!=='buff')continue;const f=P.fx&&P.fx['sk_'+b.id];if(!f||f.t<=0)continue;const v=f.v;
  if(b.stat==='atkp')S.atk=Math.round(S.atk*(1+v/100));
  else if(b.stat==='defp')S.def=Math.round(S.def*(1+v/100));
  else if(b.stat==='manaM')S.mpRegen=(S.mpRegen||1)+v/100;
  else S[b.stat]=(S[b.stat]||0)+v;
 }
 S.crit=Math.min(S.crit,85);S.aspd=Math.min(S.aspd,100);S.mspd=Math.min(S.mspd||0,60);S.dodge=Math.min(S.dodge||0,50);P.hp=Math.min(P.hp,S.hp);P.mp=Math.min(P.mp,S.mp)}}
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
let SKHIT=false;
function skHit(e,mult,o={}){if(!e||e.dead)return;SKHIT=true;let m=mult*(1+(S.skillp||0)/100);if(S.pen&&e.kind!=='stone')m*=1+S.pen/220;if(o.execute&&e.hp/e.maxhp<o.execute)m*=2.4;if(o.exec2&&e.kind==='boss')m*=1.5;
 if(S.spellCrit&&Math.random()*100<S.spellCrit)m*=1.6+(S.critDmg||0)/100;if(S.rageDmg&&RAGE.v>=100)m*=1+S.rageDmg/100;const h0=e.hp;hurtEnt(e,m);SKHIT=false;
 const dealt=Math.max(0,h0-e.hp);if(o.leech||S.leech){const h=dealt*((o.leech||0)+(S.leech||0)/100);if(h>=1){P.hp=Math.min(S.hp,P.hp+h)}}
 if(o.stun)e.stun=Math.max(e.stun||0,e.kind==='boss'?o.stun*.35:o.stun);if(o.slow){e.slow=o.slow;e.slowT=o.slowT||3}if(o.root)e.root=e.kind==='boss'?o.root*.3:o.root;
 if(o.burn)addDot(e,o.burn*(1+(S.burnM||0)/100),4*(1+(S.burnM||0)/100),0xff7a2a);if(o.poison)addDot(e,o.poison*(1+(S.poisonM||0)/100),o.poisonT||6,0x7aff5a);if(o.bleed)addDot(e,o.bleed,4,0xff3040)}
// normal saldırı pasifleri: zehir, sersemletme, öfke, ölümcül
{const _l=atkLand;atkLand=function(){const t=ATK.t,heavy=ATK.heavy;_l();if(!t||t.dead)return;RAGE.add(6);
 if(S.poisonM&&Math.random()*100<S.poisonM)addDot(t,.25*(1+S.poisonM/100),5,0x7aff5a);if(heavy&&S.heavyStun&&Math.random()*100<S.heavyStun)t.stun=Math.max(t.stun||0,t.kind==='boss'?.4:1)}}
{const _h=hurtMe;hurtMe=function(d,raw){if(S.dodge&&Math.random()*100<S.dodge){pop(P.x,P.y+2.6,P.z,'Kaçındı','hl');return}RAGE.add(4);return _h(d,raw)}}
const RAGE={v:0,add(x){if(P.spec!=='war_yikim')return;this.v=Math.min(100,this.v+x)},tick(dt){this.v=Math.max(0,this.v-dt*(now-lastHurt>6?6:0))}};
{const _u=update;update=function(dt){_u(dt);tickStatus(dt);RAGE.tick(dt);tickChannels(dt);tickSkillAuras();if(!dead){if(S.hpRegen)P.hp=Math.min(S.hp,P.hp+S.hp*S.hpRegen/100*dt);if(S.mpRegen>1)P.mp=Math.min(S.mp,P.mp+S.mp*.02*(S.mpRegen-1)*dt)}}}

/* ---- kanal ve zaman içindeki etkiler (dönen fırtına, ok yağmuru, ateş alanı, nefes, küre) ---- */
const CH=[];
function tickChannels(dt){for(let i=CH.length-1;i>=0;i--){const c=CH[i];c.t-=dt;c.k-=dt;if(c.follow){c.x=P.x;c.z=P.z}if(c.move){c.x+=c.dx*c.v*dt;c.z+=c.dz*c.v*dt}
 if(c.k<=0){c.k=c.tick;c.fn(c)}if(c.t<=0){CH.splice(i,1);c.end&&c.end(c)}}}
const fwd=()=>[Math.sin(face),Math.cos(face)];
function inCone(x,z,r,arc){const [fx,fz]=fwd();return ents.filter(e=>{if(e.dead)return false;const dx=e.x-x,dz=e.z-z,d=Math.hypot(dx,dz);if(d>r+sizeOf(e)*.6)return false;return d<1.2||Math.acos(Math.max(-1,Math.min(1,(dx*fx+dz*fz)/d)))<arc/2})}
function inLine(x,z,dx,dz,len,w){return ents.filter(e=>{if(e.dead)return false;const ex=e.x-x,ez=e.z-z;const t=ex*dx+ez*dz;if(t<0||t>len)return false;return Math.abs(ex*dz-ez*dx)<w/2+sizeOf(e)*.5})}
const tgtOr=(r)=>{let t=target&&!target.dead&&d2(target)<r?target:null;if(!t){t=nearest(r);if(t)setTarget(t)}return t};
const gy=(x,z)=>gY(x,z);


/* Per-skill authored motion variants: use the real class animation clips, then
   add distinct spine/arm follow-through curves. Prepared before combat. */
function prepareSkillClips(anim,clsKey){if(!anim||!anim.c||!anim.c.acts)return;
 const acts=anim.c.acts;const all=Object.values(SPECS).filter(x=>x.cls===clsKey).flatMap(x=>x.act);
 for(const a of all){const key='sk_'+a.id;if(acts[key])continue;
  const base=acts[a.anim]||acts[a.t==='buff'?'cast':'atk2']||acts.atk1||acts.idle;if(!base)continue;
  const clip=base.getClip().clone();clip.name=key;const seed=[...a.id].reduce((v,c)=>(v*31+c.charCodeAt(0))>>>0,0);
  const amp=.055+(seed%11)*.008;const sign=seed%2?1:-1;const q=new THREE.Quaternion(),off=new THREE.Quaternion(),axis=new THREE.Vector3();
  for(const tr of clip.tracks){if(!/quaternion$/i.test(tr.name)||!/Spine[12]?|Shoulder|ForeArm|\bArm|RightArm|LeftArm/i.test(tr.name)||tr.getValueSize()!==4)continue;
   const side=/Left/i.test(tr.name)?-1:1;const torso=/Spine/i.test(tr.name);axis.set(torso?.75:.9,torso?.6:.25,torso?.25:.45).normalize();
   for(let k=0;k<tr.times.length;k++){const u=tr.times[k]/Math.max(.01,clip.duration);const wave=Math.sin(Math.PI*Math.min(1,u))*Math.sin((u+.12)*Math.PI*(a.slot===4?2:1));
    const tilt=amp*wave*sign*(torso?.65:side);q.fromArray(tr.values,k*4);off.setFromAxisAngle(axis,tilt);q.multiply(off).normalize().toArray(tr.values,k*4)}
  }
  acts[key]=anim.c.mixer.clipAction(clip)
 }
}
function playSkillPose(s){if(!me)return;const a=me.an;const key='sk_'+s.id;
 // Existing cast animation remains a fallback if the current rig lacks a clip.
 const speed=s.t==='buff'?.95:1.12+(s.slot%5)*.09;
 a.once(a.c.acts[key]?key:s.anim||'cast',speed,.13)
}
const SOUND_FAMILY={
 slam:['swing','stonehit'],fissure:['stonehit','shatter'],rage:['roar','hit'],execute:['blade','metal'],cone:['blade','swing'],spin:['swing','metal'],dashline:['swing','spell'],flurry:['blade','metal'],
 step:['spell','blade'],poison:['blade','magic'],massacre:['spell','shatter'],pierce:['swing','wood'],rain:['swing','wood'],blast:['fire','shatter'],snipe:['swing','metal'],zone:['fire','magic'],lance:['gem','shatter'],chain:['chain','magic'],meteor:['fire','stonehit'],drain:['spell','gem'],orb:['magic','fire'],implode:['spell','shatter'],smite:['gem','magic'],holy:['gem','spell'],judge:['magic','stonehit'],breath:['fire','roar'],
 impact:['swing','stonehit'],cross:['blade','metal'],needles:['swing','magic'],volley:['swing','wood'],frost:['gem','shatter'],void:['spell','chain'],sun:['gem','magic'],fire:['fire','roar']
};
function playSkillAudio(s){const h=[...s.id].reduce((v,c)=>(v*33+c.charCodeAt(0))>>>0,0);
 const profile=s.t==='buff'?(s.slot===5?['magic','gem']:['spell','chain']):(SOUND_FAMILY[s.shape||s.t]||['swing','magic']);
 const rate=.84+(h%29)/100;playSnd(profile[0],undefined,undefined,.65,rate);
 // Limit to two layers per cast; the existing sound engine handles voice limit and volume.
 const owner=P;later(.18+(h%13)*.013,()=>{if(P!==owner||dead)return;playSnd(profile[1],undefined,undefined,.48,1.23-rate*.28)})
}
const AURA_GEO=new THREE.TorusGeometry(1,.025,5,36);const SK_AURAS=new Map();
function applyActiveBuff(s){P.fx=P.fx||{};P.fx['sk_'+s.id]={v:s.v,t:s.dur};calc();
 const y=P.y;decal(P.x,P.z,TX.glyph,s.col,4.8,1.2,.72,s.slot===5?2:-2);
 ringFx(P.x,y+.25,P.z,3.2,s.col,.65);ringFx(P.x,y+1.2,P.z,1.65,s.col,.65);
 flash(P.x,y+1.35,P.z,s.col,2.4,.45);if(s.slot===6)pillarFx(P.x,P.z,s.col);
 log(s.n+' etkin · '+Math.round(s.dur)+' sn','#e7d9a9');save()
}
function tickSkillAuras(){const active=new Map();
 if(!dead&&spec())for(const b of spec().act){const id='sk_'+b.id;if(b.t==='buff'&&P.fx?.[id]?.t>0)active.set(id,b)}
 for(const [id,g] of SK_AURAS)if(!active.has(id)){scene.remove(g);g.traverse(o=>{if(o.isMesh)o.material.dispose()});SK_AURAS.delete(id)}
 for(const [id,b] of active){let g=SK_AURAS.get(id);
  if(!g){g=new THREE.Group();for(let k=0;k<2;k++){const m=new THREE.Mesh(AURA_GEO,new THREE.MeshBasicMaterial({color:b.col,transparent:true,opacity:.32,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));m.rotation.x=-Math.PI/2;g.add(m)}g.userData.slot=b.slot;scene.add(g);SK_AURAS.set(id,g)}
  g.position.set(P.x,P.y,P.z);g.children.forEach((m,k)=>{const z=g.userData.slot===5?1.15:1.45;m.scale.setScalar(z+k*.24+.06*Math.sin(now*3+k));m.position.y=.12+k*(g.userData.slot===5?.95:.16);m.material.opacity=.28+.13*Math.sin(now*2.3+k)})
 }
}
function signatureAttack(s){const owner=P,fx=Math.sin(face),fz=Math.cos(face),x=P.x,z=P.z,y=P.y,col=s.col;
 const hit=(e,m=s.mult,o={})=>{if(P===owner&&!dead&&!e.dead)skHit(e,m,o)};
 later(.34,()=>{if(P!==owner||dead)return;
  if(s.shape==='impact'){decal(x,z,TX.crack,col,10,1.8,.8);ringFx(x,y+.3,z,s.radius,col,.55);ringFx(x,y+.8,z,s.radius*.7,0xffe0a0,.4);sparkFx(x,y+.5,z,col,Math.round(10*VQ()));inR(x,z,s.radius).forEach(e=>hit(e,s.mult,{stun:.9}))}
  else if(s.shape==='cross'){slashArc(x,y+.9,z,face-.6,s.radius,col,.38,-.4,4);slashArc(x,y+1.2,z,face+.6,s.radius,0xffffff,.4,.45,4);inCone(x,z,s.radius,2.6).forEach(e=>hit(e,s.mult))}
  else if(s.shape==='needles'){for(let j=-2;j<=2;j++){const a=face+j*.17;shoot(x,y+1,z,x+Math.sin(a)*s.radius,y+1,z+Math.cos(a)*s.radius,'orb',col,35)}inCone(x,z,s.radius,1.75).forEach(e=>hit(e,s.mult,{poison:.34,poisonT:5}));decal(x+fx*4,z+fz*4,TX.soft,col,5,1.2,.5)}
  else if(s.shape==='volley'){const targets=ents.filter(e=>!e.dead&&d2(e)<s.radius&&((e.x-x)*fx+(e.z-z)*fz)>0).sort((a,b)=>d2(a)-d2(b)).slice(0,3);for(const e of targets)shoot(x,y+1.4,z,e.x,gy(e.x,e.z)+1.2,e.z,'arrow',col,46,()=>hit(e,s.mult),e);slashArc(x,y+1,z,face,2.2,col,.25,0,2)}
  else if(s.shape==='frost'){decal(x,z,TX.glyph,col,s.radius*2,2,.75,1);ringFx(x,y+.2,z,s.radius,col,.7);for(let k=0;k<Math.round(8*VQ());k++){const a=k*Math.PI/4;flash(x+Math.sin(a)*s.radius*.65,y+.6,z+Math.cos(a)*s.radius*.65,col,1.4,.6)}inR(x,z,s.radius).forEach(e=>hit(e,s.mult,{slow:.55,slowT:3}))}
  else if(s.shape==='void'){decal(x,z,TX.glyph,col,s.radius*2,1.6,.8,-2);ringFx(x,y+.6,z,s.radius,col,.55);inR(x,z,s.radius).forEach(e=>{shoot(e.x,gy(e.x,e.z)+1,e.z,x,y+1,z,'orb',col,22);hit(e,s.mult,{leech:.18,root:1.1})})}
  else if(s.shape==='sun'){pillarFx(x,z,col);ringFx(x,y+.3,z,s.radius,col,.6);for(const e of inR(x,z,s.radius)){bolt(e.x,e.z,9,col);hit(e,s.mult)}}
  else if(s.shape==='fire'){slashArc(x,y+1,z,face,s.radius*.8,col,.45,.2,2.7);for(let k=0;k<Math.round(5*VQ());k++){const a=face+(k-2)*.22;flash(x+Math.sin(a)*s.radius*.65,y+1,z+Math.cos(a)*s.radius*.65,col,2.2,.4)}inCone(x,z,s.radius,2.2).forEach(e=>hit(e,s.mult,{burn:.35}))}
  lightBurst(x,y+1,z,col,16,.24)
 })
}

/* ---- yetenek yürütücü (her tür ayrı mekanik ve görsel) ---- */
skill=function(i){if(dead||PAUSED||!Number.isInteger(i)||i<0||i>=SKN)return;const base=SKILLS()[i];if(!base){if(P.lvl<SPEC_LV)log(`Sınıf yetenekleri Sv. ${SPEC_LV}'da uzmanlıkla açılır.`,'#b9a98a');return}
 if(!skOpen(i)){log(`${base.n} henüz öğrenilmedi. Yetenek penceresinden (L) puan ver.`,'#b9a98a');return}
 const s=skStat(i);if(cds[i]>0)return;if(P.mp<s.mp){log('Yeterli MP yok','#9fd0ff');return}
 const R_=(s.radius||0),rng=(spec().range||6)+(S.xrange||0)+4;const st=stageOf(skLv(i));const col=s.col;const q=VQ();
 // hedef gerektirenler
 const needT=['slam','execute','flurry','step','poison','smite','snipe','lance','chain','blast'].includes(s.t);let t=null;
 if(needT){t=tgtOr(Math.max(rng,s.t==='step'?14:s.t==='slam'||s.t==='execute'||s.t==='flurry'||s.t==='poison'?5:rng));if(!t){log('Önce bir hedef seç.','#b9a98a');return}
  if(['slam','execute','flurry','poison'].includes(s.t)&&d2(t)>atkRange(t)+1.5){cmdAttack(t);log('Hedefe yaklaşılıyor…','#b9a98a');return}faceTo(t)}
 if(s.t==='rain'||s.t==='zone'||s.t==='meteor'||s.t==='implode'||s.t==='judge'){if(P.ctl.aoeAim&&(!AIM||AIM.i!==i)){AIM={i,x:P.x,z:P.z};aoe.visible=true;aoe.scale.setScalar(R_||5);log('Alanı seç: sol tık uygula, sağ tık veya Esc iptal.','#9fd0ff');return}
  const tt=target&&!target.dead?target:null;castAim(i,tt?tt.x:P.x+Math.sin(face)*7,tt?tt.z:P.z+Math.cos(face)*7,false);return}
 P.mp-=s.mp;cds[i]=s.cd;pop(P.x,P.y+3,P.z,s.n,'sk');playSkillPose(s);castT=me?me.an.lock:0;playSkillAudio(s);
 const [fx,fz]=fwd();const L=(x)=>Math.round(x*q);
 switch(s.t){
 case'buff':applyActiveBuff(s);break;
 case'finisher':signatureAttack(s);break;
 case'slam':later(.45,()=>{if(t.dead)return;decal(t.x,t.z,TX.crack,col,5,1.6,.8);ringFx(t.x,gy(t.x,t.z)+.3,t.z,3.2,col,.4);sparkFx(t.x,gy(t.x,t.z)+.5,t.z,col,L(14));lightBurst(t.x,gy(t.x,t.z)+2,t.z,col,30,.25);skHit(t,s.mult,{stun:s.stun});RAGE.add(10)});break;
 case'fissure':later(.4,()=>{const n=L(8);for(let k=0;k<n;k++)later(k*.05,()=>{const d=2+k*(s.len/n),x=P.x+fx*d,z=P.z+fz*d;decal(x,z,TX.crack,col,s.w*1.4,1.8,.75,R(0,6));flash(x,gy(x,z)+.4,z,col,1.8,.35);sparkFx(x,gy(x,z)+.3,z,0xffc080,4)});inLine(P.x,P.z,fx,fz,s.len,s.w).forEach(e=>skHit(e,s.mult,{stun:.6}));lightBurst(P.x+fx*6,P.y+1,P.z+fz*6,col,30,.3)});break;
 case'rage':{const r=RAGE.v;RAGE.v=0;later(.35,()=>{const m=s.mult*(1+r/100);ringFx(P.x,P.y+.4,P.z,s.radius,col,.5);ringFx(P.x,P.y+1.2,P.z,s.radius*.7,0xffd0a0,.4);for(let k=0;k<L(10);k++){const a=k/10*6.28;flash(P.x+Math.cos(a)*s.radius*.6,P.y+.8,P.z+Math.sin(a)*s.radius*.6,col,2.2,.4)}lightBurst(P.x,P.y+1.5,P.z,col,40,.35);inR(P.x,P.z,s.radius).forEach(e=>skHit(e,m));if(r>=50)log(`Öfke boşaldı: hasar +%${r|0}`,'#ff7a50')});break}
 case'execute':later(.4,()=>{if(t.dead)return;slashArc(t.x,gy(t.x,t.z)+1.5,t.z,face+Math.PI/2,2.4,col,.35,Math.PI/2,5);flash(t.x,gy(t.x,t.z)+1.4,t.z,0xffffff,3,.3);skHit(t,s.mult,{execute:s.exec,exec2:1})});break;
 case'cone':{const hits=s.hits||1;for(let h=0;h<hits;h++)later(.25+h*.16,()=>{slashArc(P.x,P.y+1,P.z,face+(h%2?.6:-.6),s.radius*.8,h%2?0xffffff:col,.3,h%2?.4:-.4,s.arc*1.3);inCone(P.x,P.z,s.radius,s.arc).forEach(e=>skHit(e,s.mult/(hits>1?1.4:1),{bleed:s.bleed}))});later(.3,()=>lightBurst(P.x+fx*2,P.y+1.2,P.z+fz*2,col,16,.2));break}
 case'spin':CH.push({t:s.dur,k:0,tick:s.tick,follow:1,fn:c=>{if(me)me.an.once(s.anim,2);slashArc(P.x,P.y+.9,P.z,R(0,6.28),s.radius*.8,col,.25,R(-.3,.3),6);inR(P.x,P.z,s.radius).forEach(e=>skHit(e,s.mult))}});break;
 case'dashline':{const sx=P.x,sz=P.z;cancelCmd();dash={dx:fx,dz:fz,left:s.dist,hit:new Set(),s:{radius:1.5,mult:0},st};later(.35,()=>{inLine(sx,sz,fx,fz,s.dist+1,s.w).forEach(e=>skHit(e,s.mult));for(let k=0;k<L(6);k++){const d=k/6*s.dist;slashArc(sx+fx*d,P.y+1,sz+fz*d,face+Math.PI/2,1.6,col,.3,0,3)}});break}
 case'flurry':for(let h=0;h<s.hits;h++)later(.12+h*.17,()=>{if(t.dead)return;if(me)me.an.once(h%2?'atk1':'atk2',2.4);slashArc(t.x,gy(t.x,t.z)+1.2,t.z,face+R(-1,1),1.6,h===s.hits-1?0xffd060:col,.2,R(-.8,.8));const last=h===s.hits-1;const c0=S.crit;if(last)S.crit=100;skHit(t,s.mult*(last?1.8:1));S.crit=c0});break;
 case'step':{const bx=t.x-Math.sin(Math.atan2(P.x-t.x,P.z-t.z))*-1.6,bz=t.z-Math.cos(Math.atan2(P.x-t.x,P.z-t.z))*-1.6;flash(P.x,P.y+1,P.z,col,2.5,.4);ringFx(P.x,P.y+.2,P.z,1.6,col,.3);if(walkable(bx,bz)){P.x=bx;P.z=bz;P.y=gY(bx,bz)}faceTo(t);later(.15,()=>{flash(P.x,P.y+1,P.z,col,2.5,.4);const c0=S.crit;S.crit+=40;skHit(t,s.mult);S.crit=c0;slashArc(t.x,gy(t.x,t.z)+1.2,t.z,face+Math.PI/2,1.6,col,.25,.3)});break}
 case'poison':later(.3,()=>{if(t.dead)return;slashArc(t.x,gy(t.x,t.z)+1.2,t.z,face+Math.PI/2,1.5,col,.3,-.4);decal(t.x,t.z,TX.soft,col,3.5,3,.6);skHit(t,s.mult,{poison:s.dot,poisonT:s.dotT})});break;
 case'massacre':{const L_=ents.filter(e=>!e.dead&&d2(e)<s.radius).sort((a,b)=>d2(a)-d2(b)).slice(0,s.n_);const ox=P.x,oz=P.z;L_.forEach((e,k)=>later(.1+k*.2,()=>{if(e.dead)return;flash(P.x,P.y+1,P.z,col,2,.3);P.x=e.x+R(-1,1);P.z=e.z+R(-1,1);P.y=gY(P.x,P.z);faceTo(e);if(me)me.an.once(k%2?'atk2':'kick',2.2);slashArc(e.x,gy(e.x,e.z)+1.2,e.z,face+R(-1,1),1.8,col,.25,R(-.6,.6));skHit(e,s.mult)}));later(.2+L_.length*.2,()=>{if(walkable(ox,oz)){flash(P.x,P.y+1,P.z,col,2,.3);P.x=ox;P.z=oz;P.y=gY(ox,oz)}});break}
 case'pierce':later(.35,()=>{const [x,y,z]=handPos();const ex=x+fx*s.len,ez=z+fz*s.len;shoot(x,y,z,ex,y,ez,s.ic==='spear'?'orb':s.ic==='breath'?'fire':'arrow',col,48);inLine(P.x,P.z,fx,fz,s.len,2.2).forEach(e=>later(Math.hypot(e.x-P.x,e.z-P.z)/48,()=>skHit(e,s.mult,{burn:s.burn})))});break;
 case'blast':later(.35,()=>{const [x,y,z]=handPos();shoot(x,y,z,t.x,gy(t.x,t.z)+1,t.z,'arrow',col,44,()=>{ringFx(t.x,gy(t.x,t.z)+.4,t.z,s.radius,col,.5);for(let k=0;k<L(8);k++)flash(t.x+R(-2,2),gy(t.x,t.z)+R(.4,2),t.z+R(-2,2),k%2?0xffd080:col,2.4,.45);decal(t.x,t.z,TX.crack,0x402010,s.radius*1.8,3,.8);lightBurst(t.x,gy(t.x,t.z)+2,t.z,col,40,.35);inR(t.x,t.z,s.radius).forEach(e=>skHit(e,s.mult,{burn:s.burn}))},t)});break;
 case'snipe':if(me)me.an.once('draw',1);later(.75,()=>{if(t.dead)return;if(me)me.an.once('atk3',1.6);const [x,y,z]=handPos();shoot(x,y,z,t.x,gy(t.x,t.z)+1.2,t.z,'orb',col,70,()=>{flash(t.x,gy(t.x,t.z)+1.2,t.z,0xffffff,3.5,.3);const c0=S.crit;S.crit+=s.crit;skHit(t,s.mult);S.crit=c0;t.kx=(t.x-P.x)/Math.max(1,d2(t))*1.2;t.kz=(t.z-P.z)/Math.max(1,d2(t))*1.2;t.kt=.2},t)});break;
 case'lance':later(.3,()=>{const [x,y,z]=handPos();shoot(x,y,z,t.x,gy(t.x,t.z)+1.2,t.z,'orb',col,40,()=>{for(let k=0;k<L(6);k++)flash(t.x+R(-1,1),gy(t.x,t.z)+R(.3,2),t.z+R(-1,1),0xe0f8ff,1.6,.6);decal(t.x,t.z,TX.glyph,col,3,2,.6);skHit(t,s.mult,{slow:s.slow,slowT:s.slowT})},t)});break;
 case'chain':later(.3,()=>{let cur=t,px=P.x,pz=P.z,py=P.y+1.5;const hit=new Set();for(let j=0;j<s.jumps&&cur;j++){const c=cur;later(j*.12,()=>{bolt(c.x,c.z,6,col);flash(c.x,gy(c.x,c.z)+1.3,c.z,col,2,.3);skHit(c,s.mult*(1-j*.1),{root:s.root})});hit.add(cur);cur=ents.filter(e=>!e.dead&&!hit.has(e)&&Math.hypot(e.x-c.x,e.z-c.z)<9).sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z))[0]}});break;
 case'drain':later(.35,()=>{ringFx(P.x,P.y+.5,P.z,s.radius,col,.5);decal(P.x,P.z,TX.glyph,col,s.radius*2,1.2,.7,-3);inR(P.x,P.z,s.radius).forEach(e=>{skHit(e,s.mult,{leech:s.leech});shoot(e.x,gy(e.x,e.z)+1.2,e.z,P.x,P.y+1.2,P.z,'orb',0xd090ff,18)});lightBurst(P.x,P.y+1.5,P.z,col,24,.3)});break;
 case'orb':later(.3,()=>{const [x,y,z]=handPos();const g=new THREE.Mesh(new THREE.SphereGeometry(.7,16,12),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.85}));g.position.set(x,y,z);scene.add(g);const sp=8;
  CH.push({t:s.len/sp,k:0,tick:s.tick,x,z,dx:fx,dz:fz,v:sp,move:1,fn:c=>{g.position.set(c.x,gY(c.x,c.z)+1.3,c.z);g.scale.setScalar(1+Math.sin(now*8)*.12);flash(c.x,gY(c.x,c.z)+1.3,c.z,col,1.5,.3);inR(c.x,c.z,s.radius).forEach(e=>skHit(e,s.mult,{slow:.3,slowT:1}))},end:()=>{scene.remove(g);ringFx(g.position.x,g.position.y-1,g.position.z,3,col,.4)}});CH[CH.length-1].tick=s.tick;});break;
 case'smite':later(.35,()=>{if(t.dead)return;bolt(t.x,t.z,14,col);decal(t.x,t.z,TX.glyph,col,3.5,1.4,.8,2);skHit(t,s.mult);const h=Math.round(S.hp*s.heal*(1+(S.healp||0)/100));P.hp=Math.min(S.hp,P.hp+h);pop(P.x,P.y+2.6,P.z,'+'+fmt(h),'hl')});break;
 case'holy':later(.35,()=>{ringFx(P.x,P.y+.4,P.z,s.radius,0xfff4c0,.55);decal(P.x,P.z,TX.glyph,0xfff0b0,s.radius*2,1.4,.8,2);pillarFx(P.x,P.z,0xfff0c0);lightBurst(P.x,P.y+2,P.z,0xfff0c0,40,.35);inR(P.x,P.z,s.radius).forEach(e=>skHit(e,s.mult));const h=Math.round(S.hp*s.heal*(1+(S.healp||0)/100));P.hp=Math.min(S.hp,P.hp+h);pop(P.x,P.y+2.6,P.z,'+'+fmt(h),'hl')});break;
 case'breath':CH.push({t:s.dur,k:0,tick:s.tick,follow:1,fn:c=>{if(me&&!me.an.lock)me.an.once('atk3',1);const [ax,az]=fwd();for(let k=0;k<L(3);k++){const d=R(1.5,s.radius),a=face+R(-s.arc/2,s.arc/2);flash(P.x+Math.sin(a)*d,P.y+R(.6,1.6),P.z+Math.cos(a)*d,k%2?0xffd060:col,R(1.6,2.6),.35)}inCone(P.x,P.z,s.radius,s.arc).forEach(e=>skHit(e,s.mult,{burn:s.burn*.3}))}});break}
 castT=me?me.an.lock:0};
const skSnd=s=>({flame:'magic',crystal:'magic',bolt:'magic',meteor:'shatter',arrow:'swing',arrows:'swing',bomb:'shatter',hammer:'shatter',crack:'shatter'})[s.ic]||(/mag|spi/.test(P.cls)?'magic':'swing');
castAim=function(i,x,z,direct){const s=skStat(i);if(!direct){if(cds[i]>0||P.mp<s.mp){AIM=null;aoe.visible=false;return}const d=Math.hypot(x-P.x,z-P.z),AR=22+(S.xrange||0);
  if(d>AR){const tx=x,tz=z;goTo(x-(x-P.x)/d*(AR-2),z-(z-P.z)/d*(AR-2),()=>castAim(i,tx,tz));AIM=null;aoe.visible=false;return}AIM=null;aoe.visible=false;P.mp-=s.mp;cds[i]=s.cd}
 const col=s.col,q=VQ();face=Math.atan2(x-P.x,z-P.z);playSkillPose(s);castT=me?me.an.lock:0;pop(P.x,P.y+3,P.z,s.n,'sk');playSkillAudio(s);
 decal(x,z,TX.glyph,col,(s.radius||5)*2.1,1.3,.8,-1.5);ringFx(x,gY(x,z)+.3,z,s.radius||5,col,.9);
 if(s.t==='rain')CH.push({t:s.dur,k:.5,tick:s.tick,fn:()=>{for(let k=0;k<Math.round(5*q);k++){const a=R(0,6.28),r=Math.sqrt(Math.random())*s.radius,tx=x+Math.cos(a)*r,tz=z+Math.sin(a)*r;shoot(tx+2,gY(tx,tz)+16,tz-2,tx,gY(tx,tz),tz,'arrow',col,55)}inR(x,z,s.radius).forEach(e=>skHit(e,s.mult))}});
 if(s.t==='zone'){const d0=decal(x,z,TX.soft,col,s.radius*2,s.dur,.7);CH.push({t:s.dur,k:.3,tick:s.tick,fn:()=>{for(let k=0;k<Math.round(4*q);k++){const a=R(0,6.28),r=Math.sqrt(Math.random())*s.radius;flash(x+Math.cos(a)*r,gY(x,z)+R(.3,1.8),z+Math.sin(a)*r,k%2?0xffc040:col,R(1.6,2.8),.4)}inR(x,z,s.radius).forEach(e=>skHit(e,s.mult,{burn:s.burn*.25}))}})}
 if(s.t==='meteor'){const n=s.n_||1;for(let k=0;k<n;k++){const ox=n>1?R(-s.radius*.7,s.radius*.7):0,oz=n>1?R(-s.radius*.7,s.radius*.7):0,tx=x+ox,tz=z+oz;later(.4+k*.22,()=>shoot(tx+8,gY(tx,tz)+26,tz-8,tx,gY(tx,tz),tz,'fire',col,46,()=>{const r=n>1?3.2:s.radius;ringFx(tx,gY(tx,tz)+.4,tz,r,col,.5);decal(tx,tz,TX.crack,0x301008,r*1.9,3,.85);for(let j=0;j<Math.round(6*q);j++)flash(tx+R(-r/2,r/2),gY(tx,tz)+R(.4,2.2),tz+R(-r/2,r/2),j%2?0xffd080:col,2.8,.5);lightBurst(tx,gY(tx,tz)+3,tz,col,50,.4);inR(tx,tz,r).forEach(e=>skHit(e,s.mult,{burn:.3}))}))}}
 if(s.t==='implode'){const L_=inR(x,z,s.radius+3);CH.push({t:1,k:0,tick:.05,fn:()=>{for(const e of L_){if(e.dead||e.kind==='stone'||e.kind==='boss')continue;e.x+=(x-e.x)*.08;e.z+=(z-e.z)*.08}}});for(let k=0;k<Math.round(10*q);k++){const a=k/10*6.28;flash(x+Math.cos(a)*s.radius,gY(x,z)+1,z+Math.sin(a)*s.radius,col,2,.8)}
  later(1.05,()=>{ringFx(x,gY(x,z)+.5,z,s.radius,0xffffff,.5);decal(x,z,TX.crack,0x200830,s.radius*2,3,.9);lightBurst(x,gY(x,z)+2,z,col,60,.45);inR(x,z,s.radius).forEach(e=>skHit(e,s.mult,{root:1.2}))})}
 if(s.t==='judge'){pillarFx(x,z,col);later(s.delay,()=>{bolt(x,z,22,0xffffff);bolt(x+.5,z-.4,22,col);ringFx(x,gY(x,z)+.5,z,s.radius,col,.6);decal(x,z,TX.glyph,col,s.radius*2.2,2,.9,3);lightBurst(x,gY(x,z)+4,z,0xfff4c0,70,.45);inR(x,z,s.radius).forEach(e=>skHit(e,s.mult,{stun:.8}))})}};

/* ---- Sv. 10: uzmanlık seçimi ---- */
const SPEC_EL=document.createElement('div');SPEC_EL.id='spec';SPEC_EL.className='k-overlay';SPEC_EL.hidden=true;document.body.appendChild(SPEC_EL);
function openSpecPick(){const L=specsOf(P.cls);PAUSED=true;clearMoveState();
 SPEC_EL.innerHTML=`<div class="k-panel k-specp"><div class="k-crest"><span>Uzmanlığını Seç</span><small>${esc(cls().n)} · Seviye ${P.lvl}</small></div><div class="k-div"></div>
 <p class="k-note k-center">Bu seçim savaş tarzını belirler. Daha sonra Yetenek Ustası'ndan akçe karşılığı değiştirebilirsin; harcanan puanlar iade edilir.</p>
 <div class="k-specs">${L.map(([k,s])=>`<div class="k-spec" style="--sc:${s.col}"><h3>${esc(s.n)}</h3><p>${esc(s.d)}</p><div class="k-sicons">${s.act.map(a=>`<i class="sk-ic" style="${icoPos(a.ic)}" title="${esc(a.n)}"></i>`).join('')}${s.pas.map(p=>`<i class="sk-ic pas" style="${icoPos(p.ic)}" title="${esc(p.n)}"></i>`).join('')}</div>
  <ul>${s.act.map(a=>`<li><b>${esc(a.n)}</b></li>`).join('')}${s.pas.map(p=>`<li class="p">${esc(p.n)}</li>`).join('')}</ul><button class="k-btn k-gold" data-spec="${k}">${esc(s.n)} ol</button></div>`).join('')}</div></div>`;
 SPEC_EL.hidden=false}
SPEC_EL.addEventListener('click',e=>{const b=e.target.closest('[data-spec]');if(!b)return;const k=b.dataset.spec;P.spec=k;const st=specState();if(!P.specInit){P.specInit=1;P.sp=(P.sp||0)+3}
 st.a[0]=Math.max(1,st.a[0]);SPEC_EL.hidden=true;PAUSED=false;calc();renderHot();refreshWins();banner(SPECS[k].n);pillarFx(P.x,P.z,0xffd24a);sfx.lvl();qEvent&&qEvent('spec','*');log(`${SPECS[k].n} oldun. 7 yeteneğin açıldı; 3 geliştirme puanını Yetenekler (L) penceresinde kullan.`,'#f3d36a');save()});
// seviye atlama: 10'a ulaşınca seçim ekranı; her seviyede 1 puan (mevcut gainExp verir)
{const _g=gainExp;gainExp=function(x){const l0=P.lvl;_g(x);if(P.lvl!==l0){renderHot();if(P.lvl>=SPEC_LV&&!P.spec)later(1.2,openSpecPick)}}}
// beceri geliştirme: puanla 1-10 (Çırak); sonrası uzmanlığa özgü beceri kitabıyla
skillUp=function(i,useBook){const st=specState();if(!st||!Number.isInteger(i)||!SKILLS()[i])return;const l=st.a[i]||0;if(l>=ACT_MAX){log('Bu yetenek zaten Aşkın kademesinde.','#b9a98a');return}
 if(l<STAGES[0].to){if(P.sp<=0){log('Beceri puanın yok. Seviye atlayınca kazanırsın.','#ff8a70');return}P.sp--}
 else{const k=bookId(i);if(!(P.mats[k]>0)){log(`Bu kademe için ${MATDEF[k].n} gerekir.`,'#ff8a70');return}P.mats[k]--;if(me)me.an.once('cast',1.1);playSnd('book')}
 st.a[i]=l+1;const s=STAGES[stageOf(l+1)];log(l===0?`${SKILLS()[i].n} öğrenildi!`:`${SKILLS()[i].n} seviye ${l+1} (${s.n})`,s.c);if(l===0)banner(SKILLS()[i].n);pillarFx(P.x,P.z,0xffd24a);renderHot();refreshWins();save()};
function pasUp(i){const st=specState();if(!st||!spec()?.pas[i])return;if((st.p[i]||0)>=PAS_MAX)return;if(P.sp<=0){log('Beceri puanın yok.','#ff8a70');return}P.sp--;st.p[i]=(st.p[i]||0)+1;calc();log(`${spec().pas[i].n} ${st.p[i]}. kademe`,'#9fe8b0');refreshWins();renderHot();save()}
const bookId=i=>'book_'+P.spec+'_'+i;
refreshBooks=function(){for(const [k,s] of Object.entries(SPECS))s.act.forEach((a,i)=>{MATDEF['book_'+k+'_'+i]={n:'Kitap: '+a.n,c:'#f3c240',d:`${s.n} beceri kitabı. ${a.n} yeteneğini Uzman ve üstü kademelerde 1 kademe geliştirir.`,book:i,spec:k}})};refreshBooks();
{const _um=useMat;useMat=function(id){const m=MATDEF[id];if(m&&m.spec){if(m.spec!==P.spec){log('Bu kitap senin uzmanlığına ait değil.','#ff8a70');return}skillUp(m.book,true);return}_um(id)}}
// düşen kitaplar: eski 'book0..' yerine uzmanlığa özgü
{const _rt=rollTable;rollTable=function(...a){const out=_rt(...a);if(!out)return out;for(const o of out)if(o.kind==='mat'&&/^book\d$/.test(o.id)){if(!P.spec){o.id='mat_odun';o.kind='gold';o.q=Math.max(5,(o.q||1)*25)}else o.id=bookId(RI(0,SKN-1))}return out}}
// uzmanlık değiştirme: puanlar iade
function respec(){const st=specState();if(!st)return;const cost=Math.max(5000,P.lvl*800);if(P.gold<cost){log(`Uzmanlık değişimi ${fmt(cost)} akçe ister.`,'#ff8a70');return}P.gold-=cost;for(const a of spec().act)if(a.t==='buff')delete P.fx['sk_'+a.id];
 let back=0;st.a.forEach((l,i)=>{back+=Math.max(0,Math.min(l,STAGES[0].to)-1)});(st.p||[]).forEach(l=>back+=l);P.sp+=Math.max(0,back);delete P.ss[P.spec];P.spec=null;calc();renderHot();closeAll();openSpecPick();log(`Uzmanlık sıfırlandı, ${back} puan iade edildi.`,'#f3d36a');save()}
NPCS.push({id:'ustasi',n:'Yetenek Ustası Doruk',r:'Uzmanlık',x:SPAWN.x+14,z:SPAWN.z-6,f:-Math.PI/2,open:()=>openSys('master')});
{const _r=renderSysBody;renderSysBody=function(){if(sysKind!=='master')return _r();if($('#wSys').hidden)return;const sp=spec();const cost=Math.max(5000,P.lvl*800);
 $('#sysT').textContent='Yetenek Ustası';$('#sysBd').innerHTML=sp?`<p class="k-note">Şu anki uzmanlığın: <b>${esc(sp.n)}</b>. Değiştirirsen öğrendiğin yeteneklerin puanları iade edilir; kitapla geliştirilen kademeler kaybolur.</p><button class="k-btn" data-respec="1">Uzmanlığı değiştir (${fmt(cost)} akçe)</button>`:
  P.lvl>=SPEC_LV?`<p class="k-note">Henüz uzmanlık seçmedin.</p><button class="k-btn k-gold" data-pick="1">Uzmanlık seç</button>`:`<p class="k-note">Uzmanlık Sv. ${SPEC_LV}'da seçilir. Şimdilik normal saldırıyla savaş, ekipman topla ve görevleri tamamla.</p>`}}
document.addEventListener('click',e=>{if(e.target.closest('[data-respec]'))respec();if(e.target.closest('[data-pick]')){closeAll();openSpecPick()}const u=e.target.closest('[data-pas]');if(u)pasUp(+u.dataset.pas)});
// eski kayıtlar: Sv.10+ ve uzmanlıksız → seçim; eski P.sk puanları iade
{const _e=enterWorld;enterWorld=async function(){await _e();if(P.spec){specState();calc();save()}if(P.sk&&P.sk.some(v=>v>1)&&!P.specInit){const back=P.sk.reduce((a,v)=>a+Math.min(v,10)-1,0);P.sp=(P.sp||0)+back;P.sk=[]}cds.fill(0);renderHot();if(P.lvl>=SPEC_LV&&!P.spec)later(1.5,openSpecPick)}}
{const _spc=setPlayerClass;setPlayerClass=async function(c){await _spc(c);if(me)prepareSkillClips(me.an,c)}}
window.__spec=k=>{P.lvl=Math.max(P.lvl,10);calc();if(k){P.spec=k;const st=specState();st.a=Array(SKN).fill(1);st.p=[];st.v2=1;P.specInit=1;calc();renderHot();return 'ok'}openSpecPick();return 'open'};
window.__sk=i=>{cds[i]=0;P.mp=S.mp;try{skill(i)}catch(e){return "ERR "+e.message};return JSON.stringify({cd:cds[i],t:SKILLS()[i]&&SKILLS()[i].t})};
window.__prep=sp=>{P.ctl.aoeAim=false;window.__spec(sp);window.__fightSetup(false);window.__tgt.hp=window.__tgt.maxhp=1e6;setTarget(window.__tgt);return 'x'};
window.__res=sp=>JSON.stringify({sp,dmg:Math.round(1e6-window.__tgt.hp),hits:window.__hits,mp:Math.round(P.mp)});
// eski/genel kitap kimlikleri: "Beceri Parşömeni" (1 beceri puanı) olarak güvenle tanımlı
for(let i=0;i<8;i++)MATDEF['book'+i]={n:'Beceri Parşömeni',c:'#e8c070',d:'Okununca 1 beceri puanı verir.',scroll:1};
{const _um=useMat;useMat=function(id){const m=MATDEF[id];if(m&&m.scroll&&/^book\d$/.test(id)){if(!(P.mats[id]>0))return;P.mats[id]--;P.sp=(P.sp||0)+1;log('Beceri Parşömeni okundu: +1 beceri puanı.','#f3d36a');playSnd('book');refreshWins();save();return}_um(id)}}
