/* Kor Kulesi verisi: dokuz katın yaratıkları, patronları, görevleri ve ödülleri.
   Sahneye dokunmaz; oyun odası (oyun/sohbet.js · KD_KULE) aynı seviye ve can katlarını kullanır (tests/kule-299). */
const KU_KAT_SAYI=9,KU_HAK=3; // kat sayısı, katta yeniden doğma hakkı
// kat: [görünen ad, seviye, patron seviyesi, patron can katı, yaratık can katı, giriş seviyesi]
const KU_KATLAR=[null,
 ['Unutulmuş Hücreler',40,42,10,1.1,35],['Tazı Yatağı',43,45,10,1,35],['Cellat Meydanı',46,48,12,1.4,50],['Heykeller Salonu',49,51,12,1.7,50],['Çan Kulesi',52,54,13,1.1,50],
 ['Kor Dökümhane',55,57,14,1.5,50],['Anahtarcının Deposu',58,60,15,1.2,50],['Karanlık Kat',61,63,16,1.3,50],['Kulenin Tacı',64,66,24,1.4,50]];
// tür: [ad, kat, patron mu, boy (m), ölçü, hız, vuruş gücü, hareketler]
const KU_TUR={
 mahkum:['Zincirli Mahkûm',1,0,2.15,.92,4.6,.80,['kanca']],gardiyan:['Zincirbaş, Kule Gardiyanı',1,1,3.7,1.55,4.4,1.1,['yer','zincir','firil']],
 tazi:['Kor Tazısı',2,0,1.55,.98,6.8,.75,['sicra']],anatazi:['Kızılyele, Ana Tazı',2,1,2.9,1.60,6.6,1.05,['ulu','sars','atil','atil']],
 cellat:['Yanık Cellat',3,0,2.45,1.02,4.7,1.0,['yar']],bascellat:['Dört Kollu Baş Cellat',3,1,4.0,1.65,4.7,1.15,['yer','firil','dalis']],
 muhafiz:['Taş Muhafız',4,0,2.75,1.22,3.9,1.15,['ez']],kordev:['Kor Yürekli Dev',4,1,4.0,1.95,4.6,1.2,['yer','ulu','atil']],
 gozcu:['Kanatlı Gözcü',5,0,2.5,1.0,6.0,.85,['tukur']],kankanat:['Kan Kanat',5,1,4.3,1.85,6.2,1.15,['ates','dalis','yagmur']],
 iblis:['Boynuzlu İblis',6,0,2.75,1.08,5.6,1.05,['tos']],orskiran:['Örs Kıran',6,1,4.3,1.85,4.6,1.2,['yer','ates','dalis']],
 surungen:['Kör Sürüngen',7,0,1.65,1.12,6.6,.95,['sicra']],binkol:['Bin Kollu',7,1,4.4,1.95,5.6,1.2,['yer','ates','savrul']],
 golge:['Gölge Avcısı',8,0,2.8,1.05,5.4,1.05,['isin']],fener:['Fener Taşıyan',8,1,5.0,1.85,4.6,1.2,['yagmur','savrul','yer']],
 efendi:['Azhar, Kulenin Efendisi',9,1,5.9,2.15,5.6,1.3,['yer','ates','dalis','zincir','yagmur']]};
// patron hareketi → GLB klibi
const KU_KLIP={gardiyan:{yer:'ozel1',zincir:'ozel2',firil:'ozel3'},anatazi:{ulu:'ozel1',sars:'ozel2',atil:'ozel3'},bascellat:{yer:'ozel1',firil:'ozel2',dalis:'ozel3'},kordev:{yer:'ozel1',ulu:'ozel2',atil:'ozel3'},kankanat:{ates:'ozel1',dalis:'ozel2',yagmur:'ozel3'},
 orskiran:{yer:'ozel1',ates:'ozel2',dalis:'ozel3'},binkol:{yer:'ozel1',ates:'ozel2',savrul:'ozel3'},fener:{yagmur:'ozel1',savrul:'ozel2',yer:'ozel3'},efendi:{yer:'ozel1',ates:'ozel2',dalis:'ozel3',zincir:'ozel4',yagmur:'ozel5',ulu:'roar'},
 mahkum:{kanca:'atk3'},tazi:{sicra:'atk3'},cellat:{yar:'atk2'},muhafiz:{ez:'atk3'},gozcu:{tukur:'atk3'},iblis:{tos:'atk3'},surungen:{sicra:'atk3'},golge:{isin:'atk3'}};
const KU_YETAD={yer:'Yer Yaran',zincir:'Zincir Kapanı',firil:'Ölüm Çarkı',ulu:'Sürü Çağrısı',sars:'Toprak Sarsıntısı',atil:'Kor Hücumu',dalis:'Göçük',ates:'Kor Nefesi',yagmur:'Kor Yağmuru',savrul:'Geniş Savuruş'};
// görev: tur av|tas|gercek|muhur|dalga|anahtar|ates|efendi
const KU_GOREV=[null,
 {tur:'av',n:12,ad:'Zincirli Mahkûmları yen',alt:'Zincirler kırıldıkça gardiyan uyanır.'},
 {tur:'av',n:14,ad:'Kor Tazılarını yen',alt:'Sürü azaldıkça anaları kokuyu alır.'},
 {tur:'tas',ad:'Mühür Taşını kır',alt:'Taş çatladıkça cellatlar koşar.'},
 {tur:'gercek',ad:'Gerçek Mühür Taşını bul',alt:'Altı taştan yalnız birinden kıvılcım yükselir. Yanlış taş pusu kurar.'},
 {tur:'muhur',n:5,ad:'Mühürleri beş kaideye yerleştir',alt:'Kanatlı Gözcüler mühür düşürür. Kaidenin yanında bekle.'},
 {tur:'dalga',n:15,ad:'Üç iblis dalgasını durdur',alt:'Ocaklar her dalgada yeniden harlanır.'},
 {tur:'anahtar',ad:'Doğru sandığı bul',alt:'Kör Sürüngenlerden anahtar düşür, beş sandıktan birini aç.'},
 {tur:'ates',n:6,ad:'Altı mangalı yak',alt:'Karanlıkta avlanırlar. Mangalın yanında bekle.'},
 {tur:'efendi',ad:'Kulenin Efendisini yen',alt:'Canı azaldıkça zırhı çatlar, kor dışarı taşar.'}];
const KU_ADET={1:14,2:14,3:8,4:9,5:12,6:15,7:12,8:10,9:6};
// Mühür ve anahtar sayısı yalnız ölen yaratık sayısından çıkar: herkesin ekranında aynıdır.
const kuMuhurVar=n=>[2,4,7,10,13].filter(v=>n>=v).length,kuAnahtarVar=n=>n<6?0:1+Math.floor((n-6)/3);
const kuSecim=(k,tur,n)=>{let h=(k*2654435761^tur*40503)>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;h^=h>>>13;return (h>>>0)%n};
const kuBit=b=>{let n=0;for(;b;b&=b-1)n++;return n};
// Kaldığın yer: kovulunca üçlü bölümün başına dönülür (1, 4, 7).
const kuKontrol=k=>k>=7?7:k>=4?4:1;
const KU_TAKAS=[['upstone',3,1],['protect',6,1],['grandstone',9,1],['kader',18,1]]; // Kule Özü karşılığı
/* ---- ganimet: sandıklar ve Kule Özü ---- */
KD_SANDIK.kp_kule1=['Zincirli Kule Sandığı','ayaz',45,'#ff9a5a','Kor Kulesi alt kat patronları',1];KD_SANDIK.kp_kule2=['Kor Kule Sandığı','ayaz',54,'#ff7a3a','Kor Kulesi orta kat patronları',1];
KD_SANDIK.kp_kule3=['Karanlık Kule Sandığı','ayaz',62,'#c8643a','Kor Kulesi üst kat patronları',1];KD_SANDIK.kp_efendi=['Azhar Sandığı','ayaz',66,'#ffb04a','Azhar, Kulenin Efendisi',1];
const KU_SANDIK_OZ={kp_kule1:[1,2],kp_kule2:[2,3],kp_kule3:[3,4],kp_efendi:[8,12]};
const kuSandikOf=tip=>{const q=KU_TUR[tip];return !q?.[2]?'':q[1]===9?'kp_efendi':q[1]<=3?'kp_kule1':q[1]<=6?'kp_kule2':'kp_kule3'};
// Kule Özü her kule sandığında kesin çıkar; ortak tablo değişmez.
function kuOzSatir(id,L){const q=KU_SANDIK_OZ[id];return q&&!L.some(r=>r.id==='kule_ozu')?[{k:'mat',id:'kule_ozu',ch:100,min:q[0],max:q[1]},...L]:L}
