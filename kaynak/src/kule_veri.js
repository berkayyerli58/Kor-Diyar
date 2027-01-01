/* Kor Kulesi verisi: dokuz katın yaratıkları, patronları, görevleri ve ödülleri.
   Sahneye dokunmaz; oyun odası (oyun/sohbet.js · KD_KULE) aynı seviye ve can katlarını kullanır (tests/kule-299). */
const KU_KAT_SAYI=9,KU_HAK=3; // kat sayısı, katta yeniden doğma hakkı
// kat: [görünen ad, seviye, patron seviyesi, patron can katı, yaratık can katı, giriş seviyesi]
const KU_KATLAR=[null,
 ['Unutulmuş Hücreler',40,42,10,1.1,35],['Tazı Yatağı',43,45,10,1,35],['Cellat Meydanı',46,48,12,1.4,50],['Heykeller Salonu',49,51,12,1.7,50],['Çan Kulesi',52,54,13,1.1,50],
 ['Kor Dökümhane',55,57,14,1.5,50],['Anahtarcının Deposu',58,60,15,1.2,50],['Karanlık Kat',61,63,16,1.3,50],['Kulenin Tacı',64,66,24,1.4,50]];
// tür: [ad, kat, patron mu, boy (m), ölçü, hız, vuruş gücü, hareketler]
// Her katta üç ayrı yaratık türü vardır (KU_KAT_TUR); ilki o katın asıl yaratığıdır.
const KU_TUR={
 mahkum:['Korlu Mahkûm',1,0,2.55,1.06,4.6,.80,['kanca']],gezgin:['Zindan Sürüngeni',1,0,2.05,1.12,6.2,.80,['sicra']],golge2:['Kızıl Zindancı',1,0,2.65,1.08,4.8,.90,['yar']],gardiyan:['Zincirbaş, Kule Gardiyanı',1,1,4.5,1.90,4.4,1.1,['yer','zincir','firil']],
 tazi:['Kor Tazısı',2,0,1.9,1.16,6.8,.75,['sicra']],cehennem:['Boynuzlu Cehennem Tazısı',2,0,2.7,1.32,6.4,.95,['tos']],demirdiken:['Demir Diken',2,0,2.05,1.28,5.8,.90,['sicra']],anatazi:['Kızılyele, Ana Tazı',2,1,3.5,1.90,6.6,1.05,['ulu','sars','atil','atil']],
 cellat:['Et Yaran',3,0,3.0,1.24,4.7,1.0,['yar']],ogre:['Kemik Kolyeli Dev',3,0,2.95,1.36,4.8,1.1,['ez']],saman:['Kemik Büyücüsü',3,0,3.1,1.18,4.8,.95,['tukur']],bascellat:['Baş Cellat, Kemik Kasap',3,1,4.8,2.0,4.7,1.15,['yer','firil','dalis']],
 muhafiz:['Taş Muhafız',4,0,3.05,1.36,4.8,1.1,['ez']],gargoyl:['Kanatlı Gargoyl',4,0,2.75,1.34,6.0,1.05,['sicra']],diken:['Dikenağız',4,0,2.65,1.36,5.0,1.1,['tos']],kordev:['Kor Yürekli Dev',4,1,5.0,2.30,4.6,1.2,['yer','ulu','atil']],
 gozcu:['Kanatlı Gözcü',5,0,2.9,1.14,6.0,.85,['tukur']],maymun:['Kanatlı Maymun',5,0,2.55,1.04,6.6,.80,['sicra']],ucurum:['Uçurum İblisi',5,0,3.35,1.18,5.2,1.0,['isin']],kankanat:['Kan Kanat',5,1,5.1,2.15,6.2,1.15,['ates','dalis','yagmur']],
 iblis:['Boynuzlu İblis',6,0,3.05,1.28,5.6,1.05,['tos']],korkanat:['Kor Kanatlı İblis',6,0,3.3,1.32,5.4,1.05,['tukur']],bocek:['Kızıl Kabuk',6,0,2.6,1.38,5.8,1.0,['sicra']],orskiran:['Örs Kıran',6,1,5.1,2.15,4.6,1.2,['yer','ates','dalis']],
 surungen:['Gulyabani',7,0,2.45,1.10,5.8,.95,['sicra']],akrep:['İnsan Yüzlü Akrep',7,0,2.55,1.36,6.2,1.0,['tukur']],kese:['Kan Kesesi',7,0,2.15,1.42,3.8,1.05,['tukur']],binkol:['Bin Diş',7,1,5.0,2.20,5.6,1.2,['yer','ates','savrul']],
 golge:['Gölge Avcısı',8,0,3.3,1.20,5.4,1.05,['isin']],karabasan:['Karabasan',8,0,3.25,1.16,6.0,1.0,['isin']],revenant:['Dört Kollu Hortlak',8,0,3.7,1.20,5.6,1.05,['kanca']],fener:['Fener Taşıyan',8,1,5.7,2.10,4.6,1.2,['yagmur','savrul','yer']],
 sovalye:['Kor Şövalyesi',9,0,3.3,1.30,5.0,1.15,['yar']],derin:['Derinlerin Habercisi',9,0,3.4,1.36,5.0,1.1,['kanca']],efendi:['Azhar, Kulenin Efendisi',9,1,6.7,2.45,5.6,1.3,['yer','ates','dalis','zincir','yagmur']]};
const KU_KAT_TUR=k=>Object.keys(KU_TUR).filter(t=>KU_TUR[t][1]===k&&!KU_TUR[t][2]).concat(k===9?['korkanat']:[]);
// Slot: birbirine yakın duran beşli karışık grup. Birine vurunca bütün slot saldırır.
const KU_SLOT_BOY=5,KU_SLOT_DIZI=[0,1,0,2,0],kuSlotTur=(k,i)=>{const T=KU_KAT_TUR(k);return T[(KU_SLOT_DIZI[i%KU_SLOT_BOY]+Math.floor(i/KU_SLOT_BOY))%T.length]};
// patron hareketi → GLB klibi
const KU_KLIP={gardiyan:{yer:'ozel1',zincir:'ozel2',firil:'ozel3'},anatazi:{ulu:'ozel1',sars:'ozel2',atil:'ozel3'},bascellat:{yer:'ozel1',firil:'ozel2',dalis:'ozel3'},kordev:{yer:'ozel1',ulu:'ozel2',atil:'ozel3'},kankanat:{ates:'ozel1',dalis:'ozel2',yagmur:'ozel3'},
 orskiran:{yer:'ozel1',ates:'ozel2',dalis:'ozel3'},binkol:{yer:'ozel1',ates:'ozel2',savrul:'ozel3'},fener:{yagmur:'ozel1',savrul:'ozel2',yer:'ozel3'},efendi:{yer:'ozel1',ates:'ozel2',dalis:'ozel3',zincir:'ozel4',yagmur:'ozel5',ulu:'roar'},
 mahkum:{kanca:'atk3'},gezgin:{sicra:'atk3'},golge2:{yar:'atk3'},tazi:{sicra:'atk3'},cehennem:{tos:'atk3'},demirdiken:{sicra:'atk3'},cellat:{yar:'atk2'},ogre:{ez:'atk3'},saman:{tukur:'atk2'},muhafiz:{ez:'atk3'},gargoyl:{sicra:'atk3'},diken:{tos:'atk3'},gozcu:{tukur:'atk3'},maymun:{sicra:'atk3'},ucurum:{isin:'atk3'},
 iblis:{tos:'atk3'},korkanat:{tukur:'atk3'},bocek:{sicra:'atk2'},surungen:{sicra:'atk3'},akrep:{tukur:'atk3'},kese:{tukur:'atk1'},golge:{isin:'atk3'},karabasan:{isin:'atk3'},revenant:{kanca:'atk3'},sovalye:{yar:'atk2'},derin:{kanca:'atk3'}};
const KU_YETAD={yer:'Yer Yaran',zincir:'Zincir Kapanı',firil:'Ölüm Çarkı',ulu:'Sürü Çağrısı',sars:'Toprak Sarsıntısı',atil:'Kor Hücumu',dalis:'Göçük',ates:'Kor Nefesi',yagmur:'Kor Yağmuru',savrul:'Geniş Savuruş'};
// Görev aşamaları sırayla biter; son aşamadan sonra patron uyanır. tur: av|tas|gercek|muhur|dalga|anahtar|ates
// yaz: ekranın üstünde açılan yönlendirme. bas: aşamanın ilk taşı (bir kattaki taş numaraları ayrıdır)
const KU_TAS_CAN=7,KU_GERCEK=6;
const KU_GOREV=[null,
 {ad:'Zindanı boşalt, Mühür Taşlarını kır',asama:[{tur:'av',n:40,ad:'Zindan yaratıklarını yen',yaz:'40 yaratık yen! Zincirler kırıldıkça Mühür Taşları uyanır.',alt:'Hücrelerden durmadan yenisi çıkar.'},{tur:'tas',bas:0,n:4,ad:'Mühür Taşlarını kes',yaz:'4 Mühür Taşını kes! Taşlar kırılınca gardiyan gelir.',alt:'Haritadaki sarı noktalar taşların yeridir.'}]},
 {ad:'Sürüyü dağıt, Mühür Taşlarını kes',asama:[{tur:'av',n:45,ad:'Sürüyü dağıt',yaz:'45 yaratık yen! Sürü dağılmadan Mühür Taşları görünmez.',alt:'Sürü hâlinde saldırırlar, sırtını duvara ver.'},{tur:'tas',bas:0,n:4,ad:'Mühür Taşlarını kes',yaz:'4 Mühür Taşını kes! Ana Tazı kokunu alıyor.',alt:'Haritadaki sarı noktalar taşların yeridir.'}]},
 {ad:'Meydanı ve Mühür Taşlarını kır',asama:[{tur:'tas',bas:0,n:3,ad:'Mühür Taşlarını kes',yaz:'3 Mühür Taşını kes! Taş çatladıkça cellatlar koşar.',alt:'Haritadaki sarı noktalar taşların yeridir.'},{tur:'av',n:30,ad:'Meydandaki yaratıkları yen',yaz:'30 yaratık yen! Meydanı boşalt.',alt:'Yerde parlayan çizgiden uzak dur.'},{tur:'tas',bas:3,n:3,ad:'Son Mühür Taşlarını kes',yaz:'3 Mühür Taşı daha yükseldi. Hepsini kes!',alt:'Son taş kırılınca Baş Cellat iner.'}]},
 {ad:'Gerçek Mühür Taşını bul',asama:[{tur:'av',n:25,ad:'Uyanan heykelleri yen',yaz:'25 yaratık yen! Heykeller uyandı.',alt:'Ağır vururlar, yavaş dönerler.'},{tur:'gercek',ad:'Gerçek Mühür Taşını bul',yaz:'Altı taştan yalnız biri gerçek! Kıvılcım saçan taşı bul ve kes.',alt:'Yanlış taşı kırarsan muhafızlar pusu kurar.'},{tur:'tas',bas:6,n:4,ad:'Mühür Taşlarını kes',yaz:'Gerçek mühür kırıldı. Ortada yükselen 4 Mühür Taşını kes!',alt:'Son taş kırılınca dev uyanır.'}]},
 {ad:'Mühürleri yerleştir, taşları kes',asama:[{tur:'muhur',n:5,ad:'Mühürleri beş kaideye yerleştir',yaz:'Kanatlılardan 5 mühür düşür ve kaidelere yerleştir!',alt:'Her altı yaratıkta bir mühür düşer. Kaidenin yanında bekle.'},{tur:'tas',bas:0,n:5,ad:'Mühür Taşlarını kes',yaz:'Çan uyandı. 5 Mühür Taşını kes!',alt:'Haritadaki sarı noktalar taşların yeridir.'}]},
 {ad:'İblis dalgalarını durdur',asama:[{tur:'dalga',n:50,ad:'Beş iblis dalgasını durdur',yaz:'5 iblis dalgasını durdur! Ocaklar her dalgada yeniden harlanır.',alt:'Dalga bitmeden yenisi gelmez.'},{tur:'tas',bas:0,n:4,ad:'Mühür Taşlarını kes',yaz:'4 Mühür Taşını kes! Örs Kıran ocağın başında bekliyor.',alt:'Haritadaki sarı noktalar taşların yeridir.'}]},
 {ad:'Doğru sandığı bul, taşları kes',asama:[{tur:'anahtar',ad:'Doğru sandığı bul',yaz:'Yaratıklardan anahtar düşür, beş sandıktan doğrusunu aç!',alt:'İlk anahtar sekiz yaratıkta, sonrakiler beşer beşer düşer.'},{tur:'tas',bas:0,n:5,ad:'Mühür Taşlarını kes',yaz:'Doğru sandık açıldı. 5 Mühür Taşını kes!',alt:'Son taş kırılınca deponun sahibi uyanır.'}]},
 {ad:'Mangalları yak, taşları kes',asama:[{tur:'ates',n:6,ad:'Altı mangalı yak',yaz:'6 mangalı yak! Karanlıkta avlanırlar.',alt:'Mangalın yanında bekle.'},{tur:'av',n:25,ad:'Karanlığın yaratıklarını yen',yaz:'Işık geldi. Ortaya çıkan 25 yaratığı yen!',alt:'Arkanda belirirler.'},{tur:'tas',bas:0,n:4,ad:'Mühür Taşlarını kes',yaz:'4 Mühür Taşını kes! Fener Taşıyan yaklaşıyor.',alt:'Haritadaki sarı noktalar taşların yeridir.'}]},
 {ad:'Kulenin Efendisini yen',asama:[{tur:'av',n:30,ad:'Efendinin muhafızlarını yen',yaz:'30 muhafız yen! Azhar tahtından seni izliyor.',alt:'Efendinin muhafızlarıdır.'},{tur:'tas',bas:0,n:5,ad:'Azhar’ın mühürlerini kes',yaz:'Azhar’ı koruyan 5 Mühür Taşını kes!',alt:'Son mühür kırılınca efendi tahtından kalkar.'}]}];
// Aynı anda ayakta olabilen yaratık ve kattaki taş sayısı (oda da bu sayıları bilir)
const KU_ADET={1:30,2:30,3:25,4:25,5:25,6:30,7:25,8:25,9:25},KU_TASN={1:4,2:4,3:6,4:10,5:5,6:4,7:5,8:4,9:5};
const KU_DALGA=[8,9,10,11,12]; // toplamı dalga görevinin sayısıdır
const kuDalga=n=>{let a=0;for(let w=0;w<KU_DALGA.length;w++){if(n<a+KU_DALGA[w])return [w,a,a+KU_DALGA[w]];a+=KU_DALGA[w]}return [KU_DALGA.length-1,a-KU_DALGA.at(-1),a]};
// Tek vuruş taşın ve patronun canından en çok bu payı alır: çok güçlü oyuncu da katı birkaç saniyede geçemez.
const KU_TAVAN={tas:1/26,patron:1/110};
// Mühür ve anahtar sayısı yalnız ölen yaratık sayısından çıkar: herkesin ekranında aynıdır.
const kuMuhurVar=n=>Math.min(5,Math.floor(n/6)),kuAnahtarVar=n=>n<8?0:Math.min(5,1+Math.floor((n-8)/5));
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
