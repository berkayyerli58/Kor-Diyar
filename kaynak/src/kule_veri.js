/* Kor Kulesi verisi: dokuz katın yaratıkları, patronları, görevleri ve ödülleri.
   Sahneye dokunmaz; oyun odası (oyun/sohbet.js · KD_KULE) aynı seviye ve can katlarını kullanır (tests/kule-299). */
const KU_KAT_SAYI=9,KU_GIRIS=35,KU_GUC=.8; // kat sayısı, giriş seviyesi, kuledeki bütün darbelerin payı
// kat: [görünen ad, seviye, patron seviyesi, patron can katı, yaratık can katı]
const KU_KATLAR=[null,
 ['Unutulmuş Hücreler',40,42,10,1],['Tazı Yatağı',43,45,10,1],['Cellat Meydanı',46,48,7,1.1],['Heykeller Salonu',49,51,12,1.2],['Çan Kulesi',52,54,13,1],
 ['Kor Dökümhane',55,57,8,1.2],['Anahtarcının Deposu',58,60,15,1.05],['Karanlık Kat',61,63,16,1.1],['Kulenin Tacı',64,66,14,1.15]];
// tür: [ad, kat, patron mu, boy (m), ölçü, hız, vuruş gücü, hareketler]
// Her katta üç ayrı yaratık türü vardır (KU_KAT_TUR); ilki o katın asıl yaratığıdır.
// Patronsuz katların patronları (gardiyan, anatazi, efendi, kankanat, binkol, fener) şimdilik sahneye çıkmaz; modelleri durur.
const KU_TUR={
 mahkum:['Korlu Mahkûm',1,0,2.55,1.06,4.6,.80,['kanca']],gezgin:['Zindan Sürüngeni',1,0,2.05,1.12,6.2,.80,['sicra']],golge2:['Kızıl Zindancı',1,0,2.65,1.08,4.8,.90,['yar']],gardiyan:['Zincirbaş, Kule Gardiyanı',1,1,4.5,1.90,4.4,1.1,['yer','zincir','firil']],
 tazi:['Kor Tazısı',2,0,1.9,1.16,6.8,.75,['sicra']],cehennem:['Boynuzlu Cehennem Tazısı',2,0,2.7,1.32,6.4,.95,['tos']],demirdiken:['Demir Diken',2,0,2.05,1.28,5.8,.90,['sicra']],anatazi:['Kızılyele, Ana Tazı',2,1,3.5,1.90,6.6,1.05,['ulu','sars','atil','atil']],
 cellat:['Et Yaran',3,0,3.0,1.24,4.7,1.0,['yar']],ogre:['Kemik Kolyeli Dev',3,0,2.95,1.36,4.8,1.1,['ez']],saman:['Kemik Büyücüsü',3,0,3.1,1.18,4.8,.95,['tukur']],bascellat:['Baş Cellat, Kemik Kasap',3,1,4.8,2.0,4.7,1.15,['yer','firil','dalis']],
 muhafiz:['Taş Muhafız',4,0,3.05,1.36,4.8,1.1,['ez']],gargoyl:['Kanatlı Gargoyl',4,0,2.75,1.34,6.0,1.05,['sicra']],diken:['Dikenağız',4,0,2.65,1.36,5.0,1.1,['tos']],efendi:['Azhar',4,1,6.7,2.45,5.6,1.3,['yer','ates','dalis','zincir','yagmur']],
 gozcu:['Kanatlı Gözcü',5,0,2.9,1.14,6.0,.85,['tukur']],maymun:['Kanatlı Maymun',5,0,2.55,1.04,6.6,.80,['sicra']],ucurum:['Uçurum İblisi',5,0,3.35,1.18,5.2,1.0,['isin']],kankanat:['Kan Kanat',5,1,5.1,2.15,6.2,1.15,['ates','dalis','yagmur']],
 iblis:['Boynuzlu İblis',6,0,3.05,1.28,5.6,1.05,['tos']],korkanat:['Kor Kanatlı İblis',6,0,3.3,1.32,5.4,1.05,['tukur']],bocek:['Kızıl Kabuk',6,0,2.6,1.38,5.8,1.0,['sicra']],orskiran:['Örs Kıran',6,1,5.1,2.15,4.6,1.2,['yer','ates','dalis']],
 surungen:['Gulyabani',7,0,2.45,1.10,5.8,.95,['sicra']],akrep:['İnsan Yüzlü Akrep',7,0,2.55,1.36,6.2,1.0,['tukur']],kese:['Kan Kesesi',7,0,2.15,1.42,3.8,1.05,['tukur']],binkol:['Bin Diş',7,1,5.0,2.20,5.6,1.2,['yer','ates','savrul']],
 golge:['Gölge Avcısı',8,0,3.3,1.20,5.4,1.05,['isin']],karabasan:['Karabasan',8,0,3.25,1.16,6.0,1.0,['isin']],revenant:['Dört Kollu Hortlak',8,0,3.7,1.20,5.6,1.05,['kanca']],fener:['Fener Taşıyan',8,1,5.7,2.10,4.6,1.2,['yagmur','savrul','yer']],
 sovalye:['Kor Şövalyesi',9,0,3.3,1.30,5.0,1.15,['yar']],derin:['Derinlerin Habercisi',9,0,3.4,1.36,5.0,1.1,['kanca']],kordev:['Kor Yürek, Kulenin Efendisi',9,1,6.3,2.60,5.0,1.3,['yer','atil','savrul','yagmur','ulu']]};
const KU_KAT_TUR=k=>Object.keys(KU_TUR).filter(t=>KU_TUR[t][1]===k&&!KU_TUR[t][2]).concat(k===9?['korkanat']:[]);
// Slot: birbirine yakın duran beşli karışık grup. Birine vurunca bütün slot saldırır.
const KU_SLOT_BOY=5,KU_SLOT_DIZI=[0,1,0,2,0],kuSlotTur=(k,i)=>{const T=KU_KAT_TUR(k);return T[(KU_SLOT_DIZI[i%KU_SLOT_BOY]+Math.floor(i/KU_SLOT_BOY))%T.length]};
// patron hareketi → GLB klibi
const KU_KLIP={gardiyan:{yer:'ozel1',zincir:'ozel2',firil:'ozel3'},anatazi:{ulu:'ozel1',sars:'ozel2',atil:'ozel3'},bascellat:{yer:'ozel1',firil:'ozel2',dalis:'ozel3'},kordev:{yer:'ozel1',ulu:'ozel2',atil:'ozel3',yagmur:'ozel2',savrul:'atk1'},kankanat:{ates:'ozel1',dalis:'ozel2',yagmur:'ozel3'},
 orskiran:{yer:'ozel1',ates:'ozel2',dalis:'ozel3'},binkol:{yer:'ozel1',ates:'ozel2',savrul:'ozel3'},fener:{yagmur:'ozel1',savrul:'ozel2',yer:'ozel3'},efendi:{yer:'ozel1',ates:'ozel2',dalis:'ozel3',zincir:'ozel4',yagmur:'ozel5',ulu:'roar'},
 mahkum:{kanca:'atk3'},gezgin:{sicra:'atk3'},golge2:{yar:'atk3'},tazi:{sicra:'atk3'},cehennem:{tos:'atk3'},demirdiken:{sicra:'atk3'},cellat:{yar:'atk2'},ogre:{ez:'atk3'},saman:{tukur:'atk2'},muhafiz:{ez:'atk3'},gargoyl:{sicra:'atk3'},diken:{tos:'atk3'},gozcu:{tukur:'atk3'},maymun:{sicra:'atk3'},ucurum:{isin:'atk3'},
 iblis:{tos:'atk3'},korkanat:{tukur:'atk3'},bocek:{sicra:'atk2'},surungen:{sicra:'atk3'},akrep:{tukur:'atk3'},kese:{tukur:'atk1'},golge:{isin:'atk3'},karabasan:{isin:'atk3'},revenant:{kanca:'atk3'},sovalye:{yar:'atk2'},derin:{kanca:'atk3'}};
const KU_YETAD={yer:'Yer Yaran',zincir:'Zincir Kapanı',firil:'Ölüm Çarkı',ulu:'Sürü Çağrısı',sars:'Toprak Sarsıntısı',atil:'Kor Hücumu',dalis:'Göçük',ates:'Kor Nefesi',yagmur:'Kor Yağmuru',savrul:'Geniş Savuruş'};
/* Kat düzeni (304) klasik iblis kulesi düzenindedir: patron yalnız 3, 6 ve 9. katta, Mühür Taşı yalnız 1, 4 ve 7. kattadır; her katın işi ayrıdır.
   tur: av (kattaki herkesi yen, yenisi gelmez) | tas | gercek | muhur | anahtar | ates | patron. Son aşama bitince kısa bir sayımla üst kata çıkılır.
   yaz: ekranın üstünde açılan yönlendirme. bas: aşamanın ilk taşı */
const KU_TAS_CAN=7,KU_GERCEK=7;
const KU_GOREV=[null,
 {ad:'Mühür Taşını kır',asama:[{tur:'tas',bas:0,n:1,ad:'Mühür Taşını kes',yaz:'Karşıdaki Mühür Taşını kes! Taş kırılınca üst kata çıkarsın.',alt:'Taş girişin tam karşısındadır.'}]},
 {ad:'Katı temizle',asama:[{tur:'av',n:25,ad:'Kattaki bütün yaratıkları yen',yaz:'Kattaki 25 yaratığın hepsini yen! Yenisi gelmez.',alt:'Haritadaki noktalar kalan yaratıklardır.'}]},
 {ad:'Baş Cellat’ı yen',asama:[{tur:'av',n:15,ad:'Cellatları yen',yaz:'Meydandaki 15 yaratığı yen! Baş Cellat seni izliyor.',alt:'Yerde parlayan çizgiden uzak dur.'},{tur:'patron',ad:'Baş Cellat’ı yen',yaz:'Baş Cellat iniyor! Onu yen.',alt:'Kızıl halkaların dışına çık.'}]},
 {ad:'Gerçek Mühür Taşını bul',asama:[{tur:'gercek',ad:'Gerçek Mühür Taşını bul',yaz:'Yedi taştan yalnız biri gerçek! Kıvılcım saçan taşı bul ve kes.',alt:'Yanlış taşı kırarsan muhafızlar pusu kurar.'}]},
 {ad:'Beş mührü yerleştir',asama:[{tur:'muhur',n:5,ad:'Mühürleri beş kaideye yerleştir',yaz:'Kanatlılardan düşen 5 mührü topla. Çantandan boş kaidelere sürükle!',alt:'Her dalgada 1–2 mühür düşer. Sonraki dalga için tüm yaratıkları yen.'}]},
 {ad:'Örs Kıran’ı yen',asama:[{tur:'patron',ad:'Örs Kıran’ı yen',yaz:'Örs Kıran ocağın başında! Onu yen.',alt:'Yenilince Kule Demircisi gelir.'}]},
 {ad:'Taşları kır, doğru sandığı aç',asama:[{tur:'tas',bas:0,n:3,ad:'Mühür Taşlarını kes',yaz:'3 Mühür Taşını kes! Kırılınca sandıkların kilidi çözülür.',alt:'Haritadaki sarı noktalar taşların yeridir.'},{tur:'anahtar',ad:'Doğru sandığı bul',yaz:'Kilitler çözüldü. Beş sandıktan doğrusunu aç!',alt:'Sandığın yanında bekle. Yanlış sandık pusu kurar.'}]},
 {ad:'Mangalları yak',asama:[{tur:'ates',n:6,ad:'Altı mangalı yak',yaz:'6 mangalı yak! Karanlıkta avlanırlar.',alt:'Mangalın yanında bekle.'}]},
 {ad:'Kulenin Efendisini yen',asama:[{tur:'av',n:15,ad:'Efendinin muhafızlarını yen',yaz:'Efendinin 15 muhafızını yen!',alt:'Son muhafız düşünce efendi kalkar.'},{tur:'patron',ad:'Kor Yürek’i yen',yaz:'Kor Yürek uyandı! Onu yen ve kuleyi fethet.',alt:'Kızıl halkaların dışına çık.'}]}];
const kuPatronlu=k=>KU_GOREV[k].asama.some(a=>a.tur==='patron');
// Kattaki yaratık ve taş sayısı (oda da bu sayıları bilir)
const KU_ADET={1:20,2:25,3:15,4:20,5:25,6:15,7:20,8:20,9:15},KU_TASN={1:1,2:0,3:0,4:7,5:0,6:0,7:3,8:0,9:0};
// Tek vuruş taşın ve patronun canından en çok bu payı alır: çok güçlü oyuncu da katı birkaç saniyede geçemez.
const KU_TAVAN={tas:1/26,patron:1/70};
// Her tırmanışta 3 veya 4 dalga. Yalnız iki kanatlı türündeki yuvalar seçilir.
function kuMuhurPlan(tur){
 const adet=kuSecim(53,tur,2)?[2,2,1]:[1,1,1,2];
 const i=kuSecim(55,tur,adet.length);adet.push(...adet.splice(0,i));
 const plan=[];
 adet.forEach((n,w)=>{
  const slots=Array.from({length:KU_ADET[5]},(_,i)=>i).filter(i=>['gozcu','maymun'].includes(kuSlotTur(5,i)));
  for(let j=0;j<n;j++)plan.push([w,slots.splice(kuSecim(61+w*2+j,tur,slots.length),1)[0]])
 });
 return plan
}
const kuSecim=(k,tur,n)=>{let h=(k*2654435761^tur*40503)>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;h^=h>>>13;return (h>>>0)%n};
const kuBit=b=>{let n=0;for(;b;b&=b-1)n++;return n};
const KU_TAKAS=[['upstone',3,1],['protect',6,1],['grandstone',9,1],['kader',18,1]]; // Kule Özü karşılığı
/* ---- ganimet: sandıklar ve Kule Özü ---- */
KD_SANDIK.kp_kule1=['Zincirli Kule Sandığı','ayaz',45,'#ff9a5a','Kor Kulesi alt kat patronları',1];KD_SANDIK.kp_kule2=['Kor Kule Sandığı','ayaz',54,'#ff7a3a','Kor Kulesi orta kat patronları',1];
KD_SANDIK.kp_kule3=['Karanlık Kule Sandığı','ayaz',62,'#c8643a','Kor Kulesi üst kat patronları',1];KD_SANDIK.kp_efendi=['Kor Yürek Sandığı','ayaz',66,'#ffb04a','Kor Yürek, Kulenin Efendisi',1];
const KU_SANDIK_OZ={kp_kule1:[3,5],kp_kule2:[5,8],kp_kule3:[3,4],kp_efendi:[12,18]};
const kuSandikOf=tip=>{const q=KU_TUR[tip];return !q?.[2]?'':q[1]===9?'kp_efendi':q[1]<=3?'kp_kule1':q[1]<=6?'kp_kule2':'kp_kule3'};
// Kule Özü her kule sandığında kesin çıkar; ortak tablo değişmez.
function kuOzSatir(id,L){const q=KU_SANDIK_OZ[id];return q&&!L.some(r=>r.id==='kule_ozu')?[{k:'mat',id:'kule_ozu',ch:100,min:q[0],max:q[1]},...L]:L}
