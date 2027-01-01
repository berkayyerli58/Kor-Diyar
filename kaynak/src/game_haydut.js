/* =================== GÜLÇAN HAYDUTLARI: gerçekçi insan düşmanlar ===================
   Modeller tools/haydut ile üretilir (MakeHuman CC0 anatomi + kendi kıyafet, doku ve silahlarımız).
   Her tür kendi gövde diliyle hareket eder: duruş, yürüyüş, koşu, vuruş, nara, sarsılma ve ölüm burada kurulur.
   Poz alanları: r/l sağ-sol el (omuza göre, kol boyu birimi), b silah yönü, y sol el silahı yönü,
   eğ eğilme, dön dönme, yat yana yatma, çök çömelme, adım, zıp sıçrama, tur tam dönüş, kafa. */
const KD_HYD={
 satir:{no:26,ad:'Kızıl Satırcı',boy:2.25,hiz:4.9,yetenek:'Ağır Satır',carp:1.7,ses:'hy_satir',en:1.20},
 okcu:{no:27,ad:'Kızıl Haydut Okçusu',boy:2.15,hiz:5.2,yetenek:'Delici Ok',carp:1.6,ses:'hy_okcu',en:1.10,menzil:11,yay:1},
 pence:{no:28,ad:'Kızıl Pençe',boy:2.12,hiz:6.9,yetenek:'Pençe Sıçrayışı',carp:1.6,ses:'hy_pence',en:1.06},
 yagma:{no:30,ad:'Bambu Yağmacısı',boy:2.16,hiz:5.5,yetenek:'Yarım Ay Kesişi',carp:1.7,ses:'hy_yagma',en:1.15},
 maske:{no:31,ad:'Bambu Okçusu',boy:2.12,hiz:5.6,yetenek:'Çifte Ok',carp:1.6,ses:'hy_maske',en:1.06,menzil:13,yay:1},
 mizrak:{no:32,ad:'Bambu Mızrakçısı',boy:2.72,hiz:4.4,yetenek:'Kasırga Kesişi',carp:1.9,ses:'hy_mizrak',en:1.5,agir:1,iki:.62},
 gurz:{no:33,ad:'Bambu Gürzcüsü',boy:2.92,hiz:4.0,yetenek:'Yer Sarsan',carp:2.0,ses:'hy_gurz',en:1.6,agir:1},
 haydut:{no:25,ad:'Kızıl Haydut',boy:2.13,hiz:5.6,yetenek:'Balta Savuruşu',carp:1.6,ses:'hy_haydut',en:1.11,stil:'satir'},
 reis:{no:29,isik:1.08,ad:'Kızıl Çete Reisi',boy:2.37,hiz:5.4,yetenek:'Çifte Pala',carp:1.9,ses:'hy_reis',en:1.24,stil:'cift'},
 lider:{no:34,ad:'Bambu Çetesi Lideri',boy:2.17,hiz:5.6,yetenek:'Rüzgâr Kesiği',carp:1.9,ses:'hy_lider',en:1.14,stil:'katana',iki:-.17},
 sis:{no:35,ad:'Kara Sis Haydudu',boy:2.13,hiz:6.2,yetenek:'Orak Dansı',carp:1.7,ses:'hy_sis',en:1.05,stil:'cift'},
 nisan:{no:36,ad:'Kara Sis Nişancısı',boy:2.12,hiz:5.6,yetenek:'Gölge Oku',carp:1.7,ses:'hy_nisan',en:1.06,menzil:14,yay:1,stil:'okcu'},
 suikast:{no:37,ad:'Kara Sis Suikastçısı',boy:2.10,hiz:7.2,yetenek:'Gölge Sıçrayışı',carp:1.8,ses:'hy_suikast',en:1.01,stil:'cift',atilir:1},
 cellat:{no:38,ad:'Kara Sis Celladı',boy:2.86,hiz:4.0,yetenek:'İnfaz',carp:2.1,ses:'hy_cellat',en:1.6,stil:'mizrak',agir:1,iki:.52},
 komutan:{no:39,ad:'Kara Sis Komutanı',boy:2.33,hiz:5.8,yetenek:'Sis Yarığı',carp:2.0,ses:'hy_komutan',en:1.18,stil:'katana',iki:-.17},
 samuray:{no:40,ad:'Sürgün Samuray',boy:2.16,hiz:5.4,yetenek:'Tek Kesiş',carp:1.9,ses:'hy_samuray',en:1.15,stil:'katana',iki:-.17},
 hortlak:{no:41,ad:'Hortlak Okçu',boy:2.15,hiz:5.0,yetenek:'Lanetli Ok',carp:1.8,ses:'hy_hortlak',en:1.04,menzil:13,yay:1,stil:'okcu'},
 kmizrak:{no:42,isik:.95,ad:'Kızıl Mızrak Muhafızı',boy:2.25,hiz:5.3,yetenek:'Kargı Fırtınası',carp:1.9,ses:'hy_kmizrak',en:1.20,stil:'mizrak',iki:.60},
 oni:{no:43,isik:1.08,ad:'Kızıl Oni',boy:3.25,hiz:4.4,yetenek:'Dağ Yıkan',carp:2.2,ses:'hy_oni',en:1.85,stil:'gurz',agir:1},
 oni2:{no:44,ad:'Yıldırım Onisi',boy:3.35,hiz:4.8,yetenek:'Gök Yaran',carp:2.2,ses:'hy_oni2',en:1.75,stil:'mizrak',agir:1,iki:.52},
 general:{no:45,isik:.82,ad:'Sürgün Samuray Generali',boy:2.5,hiz:5.6,yetenek:'Son Emir',carp:2.3,ses:'hy_general',en:1.3,stil:'katana',iki:-.17},
 kurtpost:{no:'26b',ad:'Kurt Postlu Akıncı',boy:2.21,hiz:6.0,yetenek:'Kurt Hamlesi',carp:1.7,ses:'hy_kurtpost',en:1.17,stil:'cift'},
 tilki:{no:'28b',ad:'Tilki Maskeli Kılıççı',boy:2.11,hiz:6.6,yetenek:'Tilki Ateşi',carp:1.7,ses:'hy_tilki',en:1.07,stil:'katana',iki:-.17,atilir:1},
 kappa:{no:'31b',ad:'Kappa',boy:2.09,hiz:5.2,yetenek:'Nehir Zıpkını',carp:1.7,ses:'hy_kappa',en:1.26,stil:'mizrak',iki:.55},
 gures:{no:'33b',isik:1.0,ad:'Bambu Güreşçisi',boy:2.62,hiz:4.6,yetenek:'Dağ Tokadı',carp:2.0,ses:'hy_gures',en:1.75,stil:'pence',agir:1},
 tengu:{no:'36b',ad:'Kara Tengu',boy:2.29,hiz:6.2,yetenek:'Kanat Fırtınası',carp:1.8,ses:'hy_tengu',en:1.23,stil:'mizrak',iki:.58},
 kunoici:{no:'37b',ad:'Gölge Kunoiçi',boy:2.08,hiz:7.4,yetenek:'Mor Pençe',carp:1.8,ses:'hy_kunoici',en:1.03,stil:'pence',atilir:1},
 hsamuray:{no:'40b',isik:1.25,ad:'Hortlak Samuray',boy:2.27,hiz:4.8,yetenek:'Mezar Kesiği',carp:2.0,ses:'hy_hsamuray',en:1.14,stil:'katana',iki:-.17},
 gaki:{no:'41b',isik:1.15,ad:'Gulyabani',boy:2.05,hiz:7.0,yetenek:'Aç Pençe',carp:1.7,ses:'hy_gaki',en:1.11,stil:'pence',atilir:1},
 rahip:{no:'42b',ad:'Lanetli Rahip',boy:2.25,hiz:5.2,yetenek:'Kara Dua',carp:1.9,ses:'hy_rahip',en:1.20,stil:'mizrak',iki:.60},
 karaoni:{no:'44b',ad:'Kara Oni',boy:3.45,hiz:4.6,yetenek:'Çifte Gürz',carp:2.3,ses:'hy_karaoni',en:1.95,stil:'cift',agir:1},
 // bölge patronları
 gorak:{no:'gorak',isik:1.1,ad:'Kancalı Gorak',boy:3.30,hiz:5.6,yetenek:'Kanca Çekişi',carp:1.9,ses:'hy_gorak',en:1.8,stil:'satir',agir:1,patron:1},
 daigo:{no:'daigo',ad:'Dağ Gövdeli Daigo',boy:3.90,hiz:4.8,yetenek:'Üçlü Deprem',carp:2.0,ses:'hy_daigo',en:2.3,stil:'gurz',agir:1,patron:1},
 kuro:{no:'kuro',ad:'Sis Efendisi Kuro',boy:3.00,hiz:7.0,yetenek:'Gölge Adımı',carp:1.9,ses:'hy_kuro',en:1.6,stil:'cift',patron:1},
 ryuzen:{no:'ryuzen',ad:'Ejder General Ryuzen',boy:3.60,hiz:5.8,yetenek:'Ejder Nefesi',carp:2.1,ses:'hy_ryuzen',en:1.9,stil:'katana',iki:-.17,patron:1}
};
const kdStil=tip=>KD_HYD[tip]?.stil||tip; // aynı dövüş tarzını kullanan türler hareket tablolarını paylaşır
const KD_HYD_NO=Object.fromEntries(Object.entries(KD_HYD).map(([k,v])=>[v.no,k]));
const KD_HYD_OFKE=['satir','haydut','yagma','gurz','mizrak','sis','cellat','samuray','kmizrak','hsamuray','gures']; // yalnız bu türlerin Öfkeli hâli var
const kdOfkeli=t=>typeof t==='string'&&/^sk_\d+b?f$/.test(t);
const KD_HYD_TIP=new Map(); // canavar kimliği → tür
/* ---- poz yardımcısı ---- */
const HP=(o={})=>({r:[.12,-.80,.18],l:[.12,-.80,.16],b:[.15,-.30,.94],y:[.1,.95,.2],eg:.04,don:0,yat:0,cok:.03,adim:.10,zip:0,tur:0,kafa:0,sb:0,...o});
const KD_HYD_DURUS={ // bekleme, yürürken taşıma, koşarken taşıma
 satir:{d:HP({r:[.18,-.34,.30],b:[.10,.62,-.78],l:[.30,-.62,.22],eg:.06,don:.18,cok:.05,adim:.20}),w:{r:[.18,-.36,.28],b:[.10,.62,-.78]},k:{r:[.34,-.62,-.18],b:[.55,-.10,-.82],eg:.26}},
 okcu:{d:HP({l:[.20,-.62,.42],y:[.18,.90,.40],r:[.26,-.62,.10],don:-.22,cok:.05,adim:.18}),w:{l:[.22,-.74,.22],y:[.12,.72,.68]},k:{l:[.26,-.50,.40],y:[.30,.40,.86],eg:.24}},
 pence:{d:HP({r:[.34,-.42,.52],l:[.30,-.50,.46],b:[-.2,.1,.97],eg:.42,cok:.20,adim:.34,don:.10,kafa:-.30}),w:{r:[.34,-.58,.28],l:[.34,-.58,.28],eg:.36,cok:.16},k:{r:[.42,-.46,-.30],l:[.42,-.46,-.30],eg:.60,cok:.18}},
 yagma:{d:HP({r:[.26,-.70,.24],b:[.12,-.42,.90],l:[.22,-.60,.10],don:-.16,cok:.03,adim:.16}),w:{r:[.24,-.76,.12],b:[.14,-.62,.77]},k:{r:[.34,-.58,-.22],b:[.40,-.20,-.89],eg:.26}},
 maske:{d:HP({l:[.14,-.58,.46],y:[.10,.95,.28],r:[.24,-.66,.06],don:-.26,cok:.04,adim:.18}),w:{l:[.20,-.74,.20],y:[.10,.80,.58]},k:{l:[.24,-.52,.36],y:[.26,.46,.84],eg:.26}},
 mizrak:{d:HP({r:[.10,-.62,.06],b:[.42,.50,.76],eg:.06,don:-.30,cok:.08,adim:.26}),w:{r:[.10,-.62,.06],b:[.40,.62,.67]},k:{r:[.12,-.60,.02],b:[.40,.45,.80],eg:.24}},
 cift:{d:HP({r:[.24,-.50,.34],b:[-.10,.50,.86],l:[.26,-.56,.26],y:[.25,.42,.87],eg:.14,cok:.10,adim:.28,don:.10}),w:{r:[.26,-.68,.16],b:[-.12,-.18,.97],l:[.26,-.68,.16],y:[.12,-.18,.97]},k:{r:[.36,-.50,-.28],b:[-.34,.05,-.94],l:[.36,-.50,-.28],y:[.34,.05,-.94],eg:.36}},
 katana:{d:HP({r:[.04,-.52,.42],b:[.10,.70,.70],eg:.05,cok:.07,adim:.30,don:-.12}),w:{r:[.08,-.62,.30],b:[.14,.60,.78]},k:{r:[.12,-.52,.16],b:[.10,.90,-.42],eg:.26}},
 gurz:{d:HP({r:[.20,-.30,.26],b:[.08,.60,-.80],l:[.36,-.66,.16],eg:.05,don:.14,cok:.06,adim:.24}),w:{r:[.20,-.32,.26],b:[.08,.60,-.80]},k:{r:[.20,-.36,.30],b:[.06,.66,-.75],eg:.20}}
};
/* ---- vuruşlar: [zaman, {poz}] ; vur: isabet anı ---- */
const KD_HYD_VUR={
 satir:{
  atk1:{s:1.34,vur:.66,k:[[.40,{r:[.20,.52,-.30],b:[.10,.30,-.95],l:[.20,.05,.50],eg:-.16,don:-.42,cok:.02,adim:-.10}],[.56,{r:[.10,.55,-.05],b:[.05,.90,-.40],eg:-.05,don:-.30,adim:.10}],[.66,{r:[-.06,-.24,.76],b:[0,-.18,.98],l:[.34,-.40,-.10],eg:.44,don:.24,cok:.18,adim:.42}],[.84,{r:[-.10,-.62,.52],b:[-.10,-.72,.68],l:[.36,-.44,-.18],eg:.52,don:.30,cok:.20,adim:.44}]]},
  atk2:{s:1.28,vur:.60,k:[[.36,{r:[.50,-.06,-.42],b:[.72,.12,-.68],l:[.10,-.20,.50],eg:.06,don:-.78,cok:.08,adim:.0}],[.60,{r:[.02,-.10,.74],b:[-.20,-.02,.98],l:[.44,-.30,-.10],eg:.20,don:.16,cok:.13,adim:.36}],[.76,{r:[-.46,-.12,.40],b:[-.94,.04,.10],l:[.44,-.34,-.24],eg:.22,don:.74,cok:.13,adim:.38}]]},
  atk3:{s:1.80,vur:1.02,k:[[.46,{r:[.10,.62,-.24],b:[0,.30,-.95],l:[-.10,.52,-.02],eg:-.26,don:-.16,cok:.12,adim:-.10}],[.72,{r:[.04,.66,-.10],b:[0,.62,-.78],l:[-.10,.58,.04],eg:-.20,cok:-.02,adim:.10,zip:.26}],[1.02,{r:[-.08,-.42,.70],b:[0,-.62,.78],l:[.10,-.36,.66],eg:.62,cok:.32,adim:.46}],[1.30,{r:[-.08,-.50,.62],b:[0,-.74,.67],l:[.12,-.42,.58],eg:.66,cok:.34,adim:.46}]]}},
 pence:{
  atk1:{s:.98,vur:.40,vur2:.62,k:[[.22,{r:[.40,.30,-.10],b:[.30,.60,.74],l:[.30,-.42,.40],eg:.20,don:-.55,cok:.16,adim:.10}],[.40,{r:[-.20,-.24,.72],b:[-.50,-.50,.70],l:[.40,.24,.02],eg:.50,don:.38,cok:.24,adim:.44}],[.62,{r:[.24,-.52,.18],b:[-.40,-.60,.68],l:[-.18,-.24,.74],eg:.52,don:-.42,cok:.24,adim:-.40}]]},
  atk2:{s:.92,vur:.38,k:[[.20,{r:[.46,-.40,-.44],l:[.46,-.40,-.44],eg:.56,cok:.26,adim:.10}],[.38,{r:[.10,-.06,.84],l:[.10,-.06,.84],b:[-.1,.1,.98],eg:.40,cok:.12,adim:.50}],[.54,{r:[.30,.30,.56],l:[.30,.30,.56],b:[0,.6,.8],eg:.16,cok:.10,adim:.48}]]},
  atk3:{s:1.42,vur:.78,k:[[.34,{r:[.44,-.30,-.40],l:[.44,-.30,-.40],eg:.72,cok:.36,adim:.16}],[.56,{r:[.34,.62,.16],l:[.34,.62,.16],b:[0,.9,.4],eg:-.10,cok:-.02,adim:.30,zip:.62}],[.78,{r:[.02,-.30,.74],l:[.02,-.30,.74],b:[0,-.5,.86],eg:.72,cok:.34,adim:.52,zip:.02}],[1.02,{r:[.20,-.56,.40],l:[.20,-.56,.40],b:[0,-.6,.8],eg:.70,cok:.36,adim:.50}]]}},
 yagma:{
  atk1:{s:1.14,vur:.54,k:[[.32,{r:[.40,.34,-.32],b:[.50,.60,-.62],l:[.10,-.20,.52],eg:-.04,don:-.60,cok:.04,adim:.0}],[.54,{r:[-.02,-.16,.80],b:[-.16,-.06,.98],l:[.40,-.36,-.16],eg:.28,don:.22,cok:.12,adim:.42}],[.70,{r:[-.42,-.46,.34],b:[-.76,-.60,.16],l:[.44,-.30,-.24],eg:.30,don:.64,cok:.13,adim:.44}]]},
  atk2:{s:1.10,vur:.50,k:[[.28,{r:[-.36,-.10,.34],b:[-.90,.20,-.20],l:[.24,-.40,.20],eg:.10,don:.66,cok:.08,adim:.20}],[.50,{r:[.10,-.06,.80],b:[.10,.05,.98],l:[.34,-.40,.0],eg:.20,don:-.10,cok:.10,adim:.36}],[.66,{r:[.56,.06,.20],b:[.92,.22,-.20],l:[.30,-.44,.10],eg:.14,don:-.66,cok:.08,adim:.36}]]},
  atk4:{s:1.08,vur:.50,k:[[.30,{r:[.30,-.36,-.42],b:[-.04,.02,.99],l:[.06,-.14,.66],eg:.10,don:-.56,cok:.14,adim:-.16}],[.50,{r:[.0,-.06,.96],b:[0,.02,1],l:[.44,-.30,-.30],eg:.36,don:.36,cok:.18,adim:.62}],[.66,{r:[.02,-.08,.90],b:[0,.04,1],l:[.44,-.30,-.28],eg:.34,don:.32,cok:.17,adim:.60}]]},
  atk3:{s:1.66,vur:.90,k:[[.36,{r:[.50,-.10,-.40],b:[.80,.05,-.60],l:[.06,-.20,.50],eg:.10,don:-.80,cok:.12,adim:.10}],[.62,{r:[.62,-.10,.10],b:[.98,.0,.10],l:[.50,-.20,.0],eg:.12,don:-.30,cok:.14,adim:.26,tur:3.1}],[.90,{r:[.06,-.12,.78],b:[-.20,-.05,.98],l:[.46,-.26,-.20],eg:.26,don:.20,cok:.18,adim:.46,tur:6.2832}],[1.10,{r:[-.40,-.24,.36],b:[-.92,-.20,.10],l:[.46,-.30,-.24],eg:.24,don:.66,cok:.16,adim:.44,tur:6.2832}]]}},
 mizrak:{
  atk1:{s:1.62,vur:.86,k:[[.50,{r:[.10,.02,.10],b:[.10,.86,-.50],eg:-.16,don:-.34,cok:.04,adim:-.10}],[.68,{r:[.06,.08,.24],b:[.05,.98,-.05],eg:-.08,don:-.20,adim:.14}],[.86,{r:[-.02,-.44,.40],b:[0,-.30,.95],eg:.46,don:.10,cok:.24,adim:.46}],[1.10,{r:[-.02,-.50,.36],b:[0,-.42,.90],eg:.50,don:.12,cok:.26,adim:.46}]]},
  atk2:{s:1.56,vur:.78,k:[[.46,{r:[.24,-.40,-.10],b:[-.80,.16,.56],eg:.08,don:-.70,cok:.14,adim:.0}],[.78,{r:[.02,-.36,.40],b:[.10,.0,.99],eg:.22,don:.04,cok:.20,adim:.40}],[.98,{r:[-.10,-.34,.36],b:[.90,.10,.40],eg:.20,don:.66,cok:.18,adim:.42}]]},
  atk3:{s:2.0,vur:1.10,k:[[.44,{r:[.24,-.40,-.10],b:[-.80,.10,.58],eg:.10,don:-.70,cok:.16,adim:.10}],[.78,{r:[.10,-.30,.30],b:[-.30,.05,.95],eg:.12,don:-.20,cok:.18,adim:.28,tur:3.1}],[1.10,{r:[.02,-.36,.42],b:[.10,-.05,.99],eg:.28,don:.10,cok:.24,adim:.48,tur:6.2832}],[1.32,{r:[-.10,-.38,.36],b:[.88,-.05,.44],eg:.26,don:.62,cok:.22,adim:.46,tur:6.2832}]]}},
 cift:{
  atk1:{s:1.12,vur:.42,vur2:.68,k:[[.24,{r:[.44,.34,-.28],b:[-.40,.70,-.60],l:[.28,-.40,.34],y:[.30,.30,.90],eg:.02,don:-.52,adim:.10}],[.42,{r:[-.18,-.24,.74],b:[.40,-.30,.87],l:[.42,.30,-.10],y:[.40,.80,-.44],eg:.32,don:.34,cok:.14,adim:.44}],[.68,{r:[.32,-.50,.10],b:[-.30,-.50,.80],l:[-.18,-.24,.74],y:[-.40,-.30,.87],eg:.34,don:-.42,cok:.15,adim:.20}]]},
  atk2:{s:1.10,vur:.50,k:[[.30,{r:[.24,.52,-.10],b:[-.20,.80,-.56],l:[.24,.52,-.10],y:[.20,.80,-.56],eg:-.16,cok:.02,adim:.10}],[.50,{r:[-.04,-.30,.72],b:[.40,-.40,.82],l:[-.04,-.30,.72],y:[-.40,-.40,.82],eg:.44,don:0,cok:.20,adim:.46}],[.68,{r:[.30,-.56,.36],b:[-.60,-.50,.62],l:[.30,-.56,.36],y:[.60,-.50,.62],eg:.46,cok:.20,adim:.46}]]},
  atk3:{s:1.60,vur:.74,vur2:1.06,k:[[.30,{r:[.44,-.20,-.30],b:[-.90,.10,-.40],l:[.10,-.24,.44],y:[-.60,.20,.77],eg:.16,don:-.70,cok:.16}],[.74,{r:[.52,-.06,.24],b:[-.92,.0,.38],l:[.52,-.06,.24],y:[.92,.0,.38],eg:.16,don:0,cok:.12,adim:.34,tur:4.6}],[1.06,{r:[-.12,-.20,.76],b:[.46,-.20,.86],l:[-.12,-.20,.76],y:[-.46,-.20,.86],eg:.36,don:.10,cok:.20,adim:.50,tur:6.2832}],[1.22,{r:[.34,-.44,.34],b:[-.50,-.40,.76],l:[.34,-.44,.34],y:[.50,-.40,.76],eg:.34,cok:.20,adim:.50,tur:6.2832}]]}},
 katana:{
  atk1:{s:1.28,vur:.64,k:[[.38,{r:[.0,.28,.16],b:[.0,.56,-.83],eg:-.12,don:-.12,cok:.03,adim:.0}],[.52,{r:[.0,.28,.32],b:[0,.96,-.28],eg:-.04,adim:.20}],[.64,{r:[.0,-.24,.72],b:[0,-.10,.99],eg:.36,don:.06,cok:.16,adim:.52}],[.82,{r:[.0,-.52,.56],b:[0,-.56,.83],eg:.42,don:.08,cok:.18,adim:.54}]]},
  atk2:{s:1.20,vur:.54,k:[[.32,{r:[.22,-.16,.18],b:[-.80,.34,-.50],eg:.02,don:-.72,cok:.08,adim:.05}],[.54,{r:[.02,-.16,.70],b:[.10,.0,.99],eg:.20,don:.06,cok:.14,adim:.42}],[.70,{r:[-.22,-.20,.48],b:[.92,.06,-.30],eg:.20,don:.68,cok:.14,adim:.44}]]},
  atk4:{s:1.16,vur:.52,k:[[.30,{r:[.24,-.62,.10],b:[-.50,-.74,-.40],eg:.22,don:-.60,cok:.20,adim:.05}],[.52,{r:[.0,-.10,.72],b:[.10,.24,.96],eg:.12,don:.12,cok:.10,adim:.44}],[.68,{r:[-.14,.24,.44],b:[.50,.84,-.10],eg:-.02,don:.52,cok:.06,adim:.44}]]},
  atk3:{s:1.80,vur:.98,k:[[.52,{r:[.18,-.50,.06],b:[-.52,-.10,-.85],eg:.34,don:-.66,cok:.30,adim:.10}],[.80,{r:[.18,-.48,.08],b:[-.56,-.06,-.82],eg:.36,don:-.70,cok:.32,adim:.12}],[.98,{r:[.0,-.12,.74],b:[.20,.08,.97],eg:.28,don:.10,cok:.22,adim:.66}],[1.20,{r:[-.24,.06,.46],b:[.84,.44,-.30],eg:.20,don:.72,cok:.20,adim:.66}]]}},
 gurz:{
  atk1:{s:1.72,vur:.90,k:[[.54,{r:[.10,.58,-.22],b:[0,.10,-.99],l:[-.12,.48,-.02],eg:-.24,don:-.20,cok:.04,adim:-.12}],[.74,{r:[.06,.64,-.04],b:[0,.72,-.68],l:[-.10,.54,.04],eg:-.12,cok:.0,adim:.14}],[.90,{r:[-.06,-.40,.70],b:[0,-.50,.86],l:[.10,-.32,.64],eg:.58,cok:.28,adim:.46}],[1.16,{r:[-.06,-.46,.64],b:[0,-.62,.78],l:[.10,-.38,.58],eg:.62,cok:.30,adim:.46}]]},
  atk2:{s:1.66,vur:.84,k:[[.50,{r:[.54,-.16,-.40],b:[.80,-.05,-.60],l:[-.16,-.30,.40],eg:.12,don:-.86,cok:.14,adim:.0}],[.84,{r:[.04,-.18,.74],b:[-.14,-.05,.98],l:[.0,-.30,.58],eg:.22,don:.14,cok:.20,adim:.38}],[1.06,{r:[-.44,-.16,.36],b:[-.96,.10,.05],l:[.44,-.34,.0],eg:.22,don:.84,cok:.18,adim:.40}]]},
  atk3:{s:2.20,vur:1.26,k:[[.62,{r:[.08,.66,-.20],b:[0,.05,-1],l:[-.10,.58,0],eg:-.32,cok:.18,adim:-.10}],[.94,{r:[.04,.70,-.02],b:[0,.80,-.60],l:[-.08,.62,.06],eg:-.22,cok:-.02,adim:.20,zip:.34}],[1.26,{r:[-.06,-.52,.62],b:[0,-.70,.71],l:[.08,-.44,.56],eg:.72,cok:.42,adim:.50}],[1.60,{r:[-.06,-.54,.60],b:[0,-.74,.67],l:[.08,-.46,.54],eg:.72,cok:.42,adim:.50}]]}}
};
for(const [k,h] of [['okcu',1],['maske',.90]]){ // sadaktan alma, yerleştirme, germe, bırakma
 const at=(ek=0,çift=0)=>{const T=h,K=[
  [.26*T,{l:[.10,-.40,.60],y:[.30,.80,.50],r:[-.10,.42,-.34],eg:.02,don:-.30,cok:.05,adim:.24,sb:0}],
  [.40*T,{l:[.10,-.30,.70],y:[.28,.84,.46],r:[-.06,.46,-.30],eg:.0,don:-.40,cok:.05,adim:.26}],
  [.66*T,{l:[.02,-.04,.92],y:[.12,.98,.10],r:[-.44,-.06,.74],eg:.03,don:-.70,cok:.06,adim:.32}],
  [(1.02+ek)*T,{l:[.02,.02,.98],y:[.10,.99,.02],r:[.10,.10,.04],eg:.0,don:-1.02,cok:.08,adim:.36}],
  [(1.16+ek)*T,{l:[.02,.02,.99],y:[.10,.99,.02],r:[.12,.10,.0],eg:-.01,don:-1.04,cok:.08,adim:.36}],
  [(1.24+ek)*T,{l:[.03,.02,.98],y:[.12,.97,.20],r:[.34,.08,-.26],eg:-.03,don:-1.08,cok:.07,adim:.36}]];
  return {s:(1.72+ek)*T,vur:(1.17+ek)*T,cek:[.40*T,.68*T,(1.17+ek)*T],k:K}};
 KD_HYD_VUR[k]={atk1:at(),atk2:at(.10),atk3:at(.34,1)}}
const KD_HYD_NARA={
 satir:[[.30,{r:[.40,.40,.10],b:[.20,.95,.10],l:[.46,-.10,.20],eg:-.14,cok:.10,adim:.30,kafa:-.20}],[.80,{r:[.42,.44,.10],b:[.24,.96,.0],l:[.50,-.06,.20],eg:-.18,cok:.10,adim:.30,kafa:-.25}]],
 okcu:[[.30,{l:[.36,.06,.60],y:[.3,.9,.2],r:[.30,-.30,.30],don:-.40,eg:-.04,adim:.26}],[.80,{l:[.36,.08,.62],y:[.3,.9,.2],r:[.32,-.28,.30],don:-.44,eg:-.05,adim:.26}]],
 pence:[[.26,{r:[.60,-.20,.20],l:[.60,-.20,.20],b:[0,.3,.95],eg:.50,cok:.30,adim:.44,kafa:-.50}],[.80,{r:[.62,-.10,.10],l:[.62,-.10,.10],b:[0,.4,.9],eg:.30,cok:.26,adim:.44,kafa:-.50}]],
 yagma:[[.30,{r:[.30,.10,.52],b:[0,.20,.98],l:[.26,-.60,.0],don:.30,eg:.02,adim:.24}],[.80,{r:[.28,.12,.56],b:[0,.16,.99],l:[.26,-.60,-.04],don:.34,eg:.02,adim:.24}]],
 maske:[[.30,{l:[.30,.0,.70],y:[.2,.95,.1],r:[-.08,.40,-.30],don:-.50,eg:.02,adim:.28}],[.80,{l:[.30,.02,.70],y:[.2,.95,.1],r:[-.08,.42,-.30],don:-.52,eg:.02,adim:.28}]],
 mizrak:[[.40,{r:[.16,-.10,.30],b:[.20,.94,.20],eg:-.18,cok:.10,adim:.34,kafa:-.25}],[1.0,{r:[.16,-.06,.32],b:[.16,.97,.14],eg:-.22,cok:.12,adim:.34,kafa:-.30}]],
 cift:[[.28,{r:[.50,.10,.30],b:[-.50,.80,.30],l:[.50,.10,.30],y:[.50,.80,.30],eg:.0,cok:.14,adim:.40,kafa:-.25}],[.80,{r:[.52,.14,.28],b:[-.60,.76,.24],l:[.52,.14,.28],y:[.60,.76,.24],eg:-.04,cok:.14,adim:.40,kafa:-.30}]],
 katana:[[.34,{r:[.06,-.10,.40],b:[.0,.99,.10],eg:-.04,cok:.08,adim:.32}],[.86,{r:[.06,-.08,.42],b:[.0,.98,.20],eg:-.02,cok:.10,adim:.34}]],
 gurz:[[.40,{r:[.24,.56,.10],b:[.10,.98,.0],l:[.40,.46,.16],eg:-.20,cok:.10,adim:.34,kafa:-.25}],[1.0,{r:[.22,.58,.12],b:[.05,.98,.1],l:[.40,.50,.16],eg:-.24,cok:.12,adim:.34,kafa:-.30}]]};
/* ---- klip üretimi ---- */
async function kdHydKlipler(g,tip){const nefesAl=()=>new Promise(r=>setTimeout(r,0));
 const D=KD_HYD_DURUS[kdStil(tip)],T=KD_HYD[tip],ex=g.parser?.json?.extras?.kavrama||g.userData?.kavrama,root=SkeletonUtils.clone(g.scene);root.position.set(0,0,0);root.rotation.set(0,0,0);root.scale.setScalar(1);root.updateMatrixWorld(true);
 const {V,q,p,rot,bone,set,pos,ik}=kdMageMath(root),B=Object.fromEntries(['Hips','Spine','Spine1','Spine2','Neck','Head'].map(n=>[n,bone(n)])),yan=['Left','Right'].map((s,i)=>({s,i,sg:i?-1:1,ul:bone(s+'UpLeg'),lg:bone(s+'Leg'),ft:bone(s+'Foot'),tb:bone(s+'ToeBase'),sh:bone(s+'Shoulder'),ar:bone(s+'Arm'),fa:bone(s+'ForeArm'),hd:bone(s+'Hand')}));
 const bones=[];root.traverse(b=>{if(b.isBone)bones.push(b)});const rest=bones.map(b=>({b,p:b.position.clone(),q:b.quaternion.clone()})),taban=p(B.Hips);
 for(const l of yan){l.fp=p(l.ft);l.al=p(l.ar).distanceTo(p(l.fa))+p(l.fa).distanceTo(p(l.hd));l.ll=p(l.ul).distanceTo(p(l.lg))+p(l.lg).distanceTo(p(l.ft));const k=ex[l.i?'r':'l'];l.eks=new THREE.Vector3(...k.g);l.ko=new THREE.Vector3(...k.c).sub(p(l.hd));l.yon=p(l.hd).sub(p(l.fa)).normalize();l.fq=q(l.fa);l.hq=q(l.hd)}
 const boy=p(bone('Head')).y+.22,U=boy/1.78,LL=yan[0].ll;
 // tek kare: P poz; ayak: her ayak için {z,y,a} ya da null
 function kare(P,ayak,bob=0){
  for(const r of rest){r.b.position.copy(r.p);r.b.quaternion.copy(r.q)}root.updateMatrixWorld(true);
  pos(B.Hips,taban.clone().add(V((P.kay||0)*U,(-P.cok*.46-.022+P.zip+bob)*U,(Math.max(0,P.eg)*.05+(P.ileri||0))*U)));
  const e=P.eg,d=P.don,y=P.yat;set(B.Hips,rot(e*.22,d*.42,y*.5));set(B.Spine,rot(e*.50,d*.60,y*.7));set(B.Spine1,rot(e*.78,d*.82,y*.9));set(B.Spine2,rot(e,d,y));set(B.Neck,rot(e*.42+P.kafa*.5,d*.42,y*.4));set(B.Head,rot(e*.10+P.kafa,d*.12,0));
  let ikiE=null;
  for(const l of T.iki?[yan[1],yan[0]]:yan){
   const f=ayak?.[l.i],z=f?f.z:(l.sg>0?1:-1)*P.adim*.5,hv=f?f.y:0,hedef=V(l.fp.x+l.sg*(.03+Math.abs(P.adim)*.05+P.cok*.10)*U,l.fp.y+(hv+P.zip*(l.sg>0?.85:1.15))*U,l.fp.z+z*U);
   ik(l.ul,l.lg,l.ft,hedef,V(l.sg*(.12+P.cok*.5),0,1));set(l.ft,rot(f?.a||0,l.sg*.16,0));
   const h=l.i?P.r:P.l,om=p(l.ar),dn=rot(0,d*.55,0),hd=!l.i&&ikiE?ikiE.clone():om.clone().add(V(l.sg*h[0],h[1],h[2]).multiplyScalar(l.al).applyQuaternion(dn)),dir=V(l.sg*.62,-.55,-.50).applyQuaternion(dn);
   const kalk=Math.max(0,h[1]);if(kalk>.05)set(l.sh,rot(0,0,l.sg*kalk*.34).multiply(q(l.sh)));
   ik(l.ar,l.fa,l.hd,hd,dir);
   // silah yönü: el, kabza eksenini istenen yöne çevirir; bilek doğal sınırda kalır
   const fark=q(l.fa).multiply(l.fq.clone().invert()),el=fark.clone().multiply(l.hq),b=T.yay?(l.i?null:P.y):!l.i&&T.stil==='cift'?P.y:l.i||T.iki&&!P.tek||kdStil(tip)==='pence'?P.b:null;
   if(b&&kdStil(tip)!=='pence'){const am=V(b[0],b[1],b[2]).normalize().applyQuaternion(dn),ek=l.eks.clone().applyQuaternion(fark);if(!l.i&&T.iki&&ek.dot(am)<0)ek.negate();const yn=l.yon.clone().applyQuaternion(fark);
    let w=new THREE.Quaternion().setFromUnitVectors(ek,am).multiply(el);const y2=yn.clone().applyQuaternion(new THREE.Quaternion().setFromUnitVectors(ek,am)),k0=y2.addScaledVector(am,-y2.dot(am)).normalize(),k1=yn.clone().addScaledVector(am,-yn.dot(am)).normalize();
    if(k1.lengthSq()>.5&&k0.lengthSq()>.5)w=new THREE.Quaternion().setFromAxisAngle(am,Math.atan2(am.dot(k0.clone().cross(k1)),k0.dot(k1))).multiply(w);
    const ac=el.angleTo(w),mx=T.yay||T.iki?1.9:1.45;set(l.hd,ac>mx?el.clone().slerp(w,mx/ac):w);
    // iki elli silah: sol el, sağ elin tuttuğu sapın üzerine oturur
    if(l.i&&T.iki&&!P.tek){const o=q(l.hd).multiply(l.hq.clone().invert()),ax=l.eks.clone().applyQuaternion(o),av=p(l.hd).add(l.ko.clone().applyQuaternion(o)),so=p(yan[0].ar),mk=yan[0].al*.97;let u=T.iki*l.al;ikiE=av.clone().addScaledVector(ax,u);for(let z=0;z<8&&ikiE.distanceTo(so)>mk;z++){u*=.86;ikiE=av.clone().addScaledVector(ax,u)}const yo=ikiE.clone().sub(so).normalize();ikiE.addScaledVector(yo,-l.ko.length()*.8)}}
   else if(b){const am=V(l.sg*b[0]*-1,b[1],b[2]).normalize().applyQuaternion(dn),yn=l.yon.clone().applyQuaternion(fark),w=new THREE.Quaternion().setFromUnitVectors(yn,am).multiply(el),ac=el.angleTo(w);set(l.hd,ac>.75?el.clone().slerp(w,.75/ac):w)}
   else set(l.hd,el);
  }
  if(P.tur)set(B.Hips,rot(0,P.tur,0).multiply(q(B.Hips)));
  if(P.dus)set(B.Hips,rot(P.dus[0],P.dus[1]||0,P.dus[2]||0).multiply(q(B.Hips)));
 }
 const ANA=['eg','don','yat','cok','adim','zip','tur','kafa','sb'],ara=(a,b,t)=>{const o={};for(const k of ANA)o[k]=(a[k]||0)+((b[k]||0)-(a[k]||0))*t;for(const k of ['r','l','b','y'])o[k]=a[k].map((v,i)=>v+(b[k][i]-v)*t);return o};
 function klip(ad,s,fn,ud={}){const n=Math.max(2,Math.ceil(s*24)),tm=[],Q=bones.map(()=>[]),H=[];
  for(let i=0;i<=n;i++){const t=s*i/n;tm.push(t);fn(t,t/s);H.push(...B.Hips.position.toArray());bones.forEach((b,j)=>{const x=b.quaternion.toArray(),v=Q[j],k=v.length;if(k&&x.reduce((m,y,c)=>m+y*v[k-4+c],0)<0)for(let c=0;c<4;c++)x[c]*=-1;v.push(...x)})}
  const tr=bones.map((b,j)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',tm,Q[j]));tr.push(new THREE.VectorKeyframeTrack(B.Hips.name+'.position',tm,H));const c=new THREE.AnimationClip(ad,s,tr);c.userData=ud;return c}
 const out=[],W=(o,x)=>({...o,...x}),nefes=(k,a=1)=>Math.sin(k*Math.PI*2)*a;
 // bekleme: nefes, ağırlık aktarımı, silahın hafif salınımı
 out.push(klip('idle',kdStil(tip)==='pence'?2.2:T.agir?3.4:2.8,(t,k)=>{const n=nefes(k),m=nefes(k+.21),P=W(D.d,{});P.eg=D.d.eg+.018*n;P.don=D.d.don+.035*m;P.cok=D.d.cok+(kdStil(tip)==='pence'?.05:.016)*(.5+.5*n);P.yat=.016*m;P.kay=.012*m;P.r=D.d.r.map((v,i)=>v+[.01,.022,.012][i]*n);P.l=D.d.l.map((v,i)=>v+[.012,.020,.016][i]*m);P.b=D.d.b.map((v,i)=>v+[.03,.02,.02][i]*n);P.kafa=D.d.kafa+.03*m;kare(P)}));
 const yuru=(ad,s,st,re,ka,run)=>{const C=W(D.d,run?{eg:.22,...D.k}:{eg:.07,don:0,...D.w});if(!run)C.cok=Math.max(C.cok,.03);const iki=T.yay?[1,.35]:kdStil(tip)==='pence'?[1,1]:[.35,1]; // silah eli az salınır
  out.push(klip(ad,s,(t,k)=>{const a=yan.map(l=>{const f=(k+(l.i?.5:0))%1;if(f<st){const u=f/st;return {z:re*(1-2*u),y:0,a:u<.16?-.30*(1-u/.16):u>.72?.55*(u-.72)/.28:0}}const u=(f-st)/(1-st),e=u*u*(3-2*u);return {z:re*(-1+2*e),y:ka*Math.sin(Math.PI*Math.min(1,u*1.05))**.9,a:u<.5?.55*(1-u*1.4)+.2:-.30*(u-.5)*2}});
   const w=Math.cos((k)*2*Math.PI),b2=Math.cos(k*4*Math.PI),P=W(D.d,C);P.don=(C.don||0)-w*(run?.24:.13);P.yat=Math.sin(k*2*Math.PI)*(run?.05:.04)*(T.agir?1.7:1);P.adim=0;P.cok=C.cok+(run?.07:.02);P.kafa=(C.kafa??D.d.kafa)-(run?.16:.02);
   const sal=(h,sg,m)=>[h[0],h[1]+(run?.10:.02)*Math.abs(w)*m,h[2]+sg*w*(run?.52:.30)*m];P.l=sal(C.l||(run?[.24,-.44,.12]:[.16,-.86,.04]),-1,iki[0]*(C.l?.45:1));P.r=sal(C.r||(run?[.24,-.44,.12]:[.16,-.86,.04]),1,iki[1]===1&&!C.r?1:.22);
   kare(P,a,(run?.035:.014)*(-b2)*(T.agir?1.3:1))},{kdHiz:2*re/(st*s)/(boy/U)}))};
 yuru('walk',T.agir?1.36:kdStil(tip)==='pence'?1.0:1.12,.62,T.agir?.36:.33,.10,false);yuru('run',T.agir?.86:kdStil(tip)==='pence'?.56:.66,T.agir?.46:.40,T.agir?.50:.52,.24,true);
 for(const [ad,m] of Object.entries(KD_HYD_VUR[kdStil(tip)])){await nefesAl();
  const F=[[0,D.d]];for(const [t,o] of m.k)F.push([t,W(F.at(-1)[1],o)]);const so=F.at(-1)[1];F.push([m.s,W(D.d,{tur:so.tur||0})]);
  out.push(klip(ad,m.s,t=>{let i=1;while(i<F.length-1&&F[i][0]<t)i++;const a=F[i-1],b=F[i],v=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))),hit=Math.abs(b[0]-m.vur)<.02||Math.abs(b[0]-(m.vur2||-1))<.02,u=hit&&!T.yay?v*v*(1.7-.7*v):v*v*(3-2*v);kare(ara(a[1],b[1],u))},{kdHit:m.vur,kdHit2:m.vur2||0,cek:m.cek||null}))}
 {const N=KD_HYD_NARA[kdStil(tip)],s=N.at(-1)[0]+.42,F=[[0,D.d]];for(const [t,o] of N)F.push([t,W(F.at(-1)[1],o)]);F.push([s,D.d]);out.push(klip('roar',s,t=>{let i=1;while(i<F.length-1&&F[i][0]<t)i++;const a=F[i-1],b=F[i],v=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));kare(ara(a[1],b[1],v*v*(3-2*v)))}))}
 out.push(klip('hit',.46,(t,k)=>{const u=Math.sin(Math.PI*Math.min(1,k*1.0))**1.2*(T.agir?.6:1),P=W(D.d,{});P.eg=D.d.eg-.34*u;P.don=D.d.don+.36*u;P.yat=.12*u;P.cok=D.d.cok+.08*u;P.kafa=.28*u;P.l=D.d.l.map((v,i)=>v+[.16,.20,-.04][i]*u);kare(P)}));
 // ölüm: diz çöker, öne ya da arkaya yığılır
 const one=['satir','yagma','gurz','mizrak','katana'].includes(kdStil(tip));out.push(klip('death',T.agir?1.9:1.5,(t,k)=>{const a=Math.min(1,k/.42),b=Math.max(0,Math.min(1,(k-.36)/.44)),e=a*a*(3-2*a),f=b*b*(1.6-.6*b),P=W(D.d,{});P.cok=D.d.cok+(.95-D.d.cok)*e*.9;P.eg=D.d.eg+(one?.5:-.25)*e;P.don=D.d.don*(1-e)+.2*e;P.kafa=(one?.35:-.3)*e;P.adim=D.d.adim*(1-e*.4);P.r=ara(D.d,W(D.d,{r:[.50,-.50,.30]}),e).r;P.l=ara(D.d,W(D.d,{l:[.52,-.46,.20]}),e).l;P.b=D.d.b.map((v,i)=>v+([.5,-.1,.8][i]-v)*e);
  kare(P);if(f>0){const hy=taban.y,yer=.14*U,H0=p(B.Hips);set(B.Hips,rot((one?1.32:-1.38)*f,.12*f,.10*f).multiply(q(B.Hips)));pos(B.Hips,V(H0.x,H0.y+(yer-H0.y)*f,H0.z+(one?.20:-.20)*f*U));
   // bacaklar gövdeyle uzanır
   for(const l of yan){const uz=rot((one?1.45:-1.45)*f+(one?0:.10*l.sg)*f,0,l.sg*.12*f);const A=q(l.ul),K=q(l.lg);set(l.ul,A.clone().slerp(uz,f));set(l.lg,K.clone().slerp(rot((one?1.50:-1.42)*f,0,l.sg*.10*f),f));set(l.ft,rot((one?2.1:-1.1)*f,0,0));}}}));
 return {klipler:out,boy}}
/* ---- yükleme ---- */
const KD_HYD_G=new Map();
const nefesAl2=()=>new Promise(r=>setTimeout(r,12));
async function kdHydYukle(tip){
 const T=KD_HYD[tip],g=await kdLoadAsset('assets/haydut/haydut_'+tip+'.glb',{profile:'native',fresh:true});g.userData={...(g.userData||{}),kavrama:g.parser.json.extras.kavrama,kdHydTip:tip};
 g.scene.traverse(o=>{if(!o.isMesh)return;o.frustumCulled=false;const m=o.material;m.envMapIntensity=1.55;m.aoMapIntensity=.35;m.color.multiplyScalar(T.isik||1.45);if(m.map&&!/sac/.test(m.name))m.emissiveMap=m.map;if(/sac/.test(m.name)){m.alphaTest=.30;m.side=THREE.DoubleSide;m.transparent=false}for(const k of ['map','normalMap'])if(m[k])m[k].anisotropy=4});
 g.userData.dokular=[];g.scene.traverse(o=>{if(o.isMesh)for(const k of ['map','normalMap','roughnessMap'])if(o.material[k]&&!g.userData.dokular.includes(o.material[k]))g.userData.dokular.push(o.material[k])});const {klipler,boy}=await kdHydKlipler(g,tip);g.animations=klipler;g.userData.boy=boy;const K=n=>klipler.find(c=>c.name===n).userData.kdHiz;g.userData.kdGait={walk:K('walk'),run:K('run')};
 await nefesAl2();await buildCharLOD(g.scene);g.scene.traverse(o=>o.isSkinnedMesh&&kdKureHazir(o.geometry));for(const t of g.userData.dokular){await nefesAl2();try{renderer.initTexture(t)}catch(_){}}KD_HYD_G.set(tip,g);return g}
// yakındaki kampların türleri sırayla, oyunu dondurmadan yüklenir; uzakta kalan dokular ekran kartından bırakılır
const KD_HYD_BEKLE=new Map();
function kdHydIste(tip){if(KD_HYD_G.has(tip))return Promise.resolve();let p=KD_HYD_BEKLE.get(tip);if(!p){p=kdHydYukle(tip).then(g=>{STARTER_MODELS.set(KD_HYD[tip].kimlik||'sk_'+KD_HYD[tip].no,g);if(KD_HYD[tip].kimlik)STARTER_MODELS.set(KD_HYD[tip].kimlik+'h',g);if(KD_HYD_OFKE.includes(tip))STARTER_MODELS.set('sk_'+KD_HYD[tip].no+'f',g)}).catch(e=>{console.warn('Gülçan canavarı',tip,e);setTimeout(()=>KD_HYD_BEKLE.delete(tip),15000)});KD_HYD_BEKLE.set(tip,p)}return p}
let kdHydT=0,kdHydIs=false;function kdHydAkis(dt){kdHydT-=dt;if(kdHydT>0)return;kdHydT=.6;const U=new Map();for(const c of [...SK_CAMPS,...SK_PATRON_YER]){const d=Math.hypot(c.x+SKO-P.x,c.z-P.z);for(const s of c.slots){const t=KD_HYD_TIP.get(s.type);if(t&&d<(U.get(t)??1e9))U.set(t,d)}}
 if(typeof AY_KAMP!=='undefined')for(const c of [...AY_KAMP,...AY_PATRON_YER]){const d=Math.hypot(c.x+AYO-P.x,c.z-P.z);for(const s of c.slots){const t=KD_HYD_TIP.get(s.type);if(t&&d<(U.get(t)??1e9))U.set(t,d)}}
 if(!kdHydIs){let b=null,m=290;for(const [t,d] of U)if(d<m&&!KD_HYD_G.has(t)&&!KD_HYD_BEKLE.has(t)){m=d;b=t}if(b){kdHydIs=true;kdHydIste(b).finally(()=>kdHydIs=false)}}
 for(const [t,g] of KD_HYD_G){const uzak=(U.get(t)??1e9)>430&&!ents.some(e=>KD_HYD_TIP.get(e.type)===t);if(uzak&&!g.userData.birakildi){g.userData.birakildi=1;for(const x of g.userData.dokular)x.dispose()}else if(!uzak)g.userData.birakildi=0}}
{const _c=charFor;charFor=function(kind,c,type){const tip=kind==='mob'&&KD_HYD_TIP.get(type);if(!tip)return _c(kind,c,type);
 const havuz=HUNT_POOL.get(type)?.pop();if(havuz){havuz.obj.visible=true;return havuz}
 const hazir=KD_HYD_G.has(tip)?tip:KD_HYD_G.keys().next().value;if(!hazir)return _c(kind,c,type);if(hazir!==tip)kdHydIste(tip);
 const g=KD_HYD_G.get(hazir),T=KD_HYD[hazir],root=SkeletonUtils.clone(g.scene),ofke=kdOfkeli(type),s=T.boy/g.userData.boy*(T.patron?1:R(.94,1.06))*(ofke?1.17:1),mats=[];root.scale.setScalar(s);
 root.traverse(m=>{if(m.isMesh){m.castShadow=Q.shadow!=='none';m.receiveShadow=true;m.frustumCulled=false;const n=m.material.clone();const dolgu=n.emissiveMap?.25:0;/* gölgede kalan yüz de okunur */n.userData.baseEm=new THREE.Color(dolgu,dolgu,dolgu);if(ofke){n.color.multiply(new THREE.Color(1.55,.50,.42));n.emissiveMap?n.userData.baseEm.setRGB(.62,.10,.06):n.userData.baseEm.setRGB(.05,.004,.002)}n.emissive=n.userData.baseEm.clone();m.material=reg(n);mats.push(n)}});
 const obj=new THREE.Group(),en=T.en*.42;obj.add(root);obj.userData.kdPickBounds=[-en,0,-en,en,T.boy*1.04,en];obj.userData.kdHydOlcek=s;const mixer=new THREE.AnimationMixer(root),acts={};for(const a of g.animations)acts[a.name]=mixer.clipAction(a);
 const ch={obj,mixer,acts,mats};if(T.yay)kdHydYayKur(ch,g);return ch}}
// yürüyüş hızı ile ayak hızı eşitlenir
{const _g=kdBeastGaitRate;kdBeastGaitRate=function(e,c,walk){const t=KD_HYD_TIP.get(e.type);if(!t)return _g(e,c,walk);const g=KD_HYD_G.get(t)?.userData.kdGait;if(!g)return 1;return Math.max(.6,Math.min(1.7,c.spd*(walk?.34:1)/(g[walk?'walk':'run']*KD_HYD[t].boy)))}}
/* ---- yay kirişi ve elde ok ---- */
const KD_KIRIS_M=new THREE.LineBasicMaterial({color:0xcfc4aa});let kdOkGeo=null;
function kdHydOk(){if(kdOkGeo)return kdOkGeo;const g=[new THREE.CylinderGeometry(.0045,.0045,.72,5).translate(0,.36,0),new THREE.ConeGeometry(.013,.05,5).translate(0,.74,0)];for(let i=0;i<3;i++){const p=new THREE.PlaneGeometry(.045,.10).translate(.026,.06,0).rotateY(i*2.094);g.push(p)}return kdOkGeo=mergeGeometries(g.map(x=>x.index?x.toNonIndexed():x))}
const KD_OK_M=new THREE.MeshStandardMaterial({color:0x7a5a38,roughness:.75,side:THREE.DoubleSide});
function kdHydYayKur(ch,g){const k=g.userData.kavrama,root=ch.obj.children[0],L=kdRigBone(root,'LeftHand'),R_=kdRigBone(root,'RightHand');if(!k.kiris||!L)return;root.updateMatrixWorld(true);
 const s=ch.obj.userData.kdHydOlcek,yer=v=>L.worldToLocal(new THREE.Vector3(...v).multiplyScalar(s)),a=yer(k.kiris[0]),b=yer(k.kiris[1]),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3));const ln=new THREE.Line(geo,KD_KIRIS_M);ln.frustumCulled=false;L.add(ln);const ok=new THREE.Mesh(kdHydOk(),KD_OK_M);ok.visible=false;ok.frustumCulled=false;L.add(ok);
 ch.kdYay={a,b,ln,ok,R:R_,L,av:R_.worldToLocal(new THREE.Vector3(...k.r.c).multiplyScalar(s)),kb:yer(k.l.c),n:new THREE.Vector3(),o:a.clone().add(b).multiplyScalar(.5)}}
function kdHydYayTik(e){const y=e.ch.kdYay;if(!y)return;const c=e.an.cur,u=c?.getClip()?.userData?.cek,t=c?.time||0,v=y.n.copy(y.o);let ok=false;
 if(u&&t>=u[0]&&t<u[2]){const el=y.L.worldToLocal(y.R.localToWorld(y.av.clone()));if(t>=u[1])v.copy(el);ok=true;const h=y.kb.clone().sub(el),d=h.length();y.ok.position.copy(el);y.ok.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),t>=u[1]-.12&&d>1e-4?h.divideScalar(d):new THREE.Vector3(0,1,0));y.ok.scale.setScalar(1/(e.ch.obj.userData.kdHydOlcek||1)*1.1)}
 y.ok.visible=ok;const p=y.ln.geometry.attributes.position;p.setXYZ(0,y.a.x,y.a.y,y.a.z);p.setXYZ(1,v.x,v.y,v.z);p.setXYZ(2,y.b.x,y.b.y,y.b.z);p.needsUpdate=true}
/* ---- savaş ---- */
const kdHydMenzil=e=>KD_HYD[KD_HYD_TIP.get(e?.type)]?.menzil||0;
// Oyuncu kararı: birine vurunca kendi slotunun tamamı birlikte saldırır; yandaki slotlar karışmaz, kimse durup dururken saldırmaz.
function kdHydGrup(e){const s=e.huntSlot;if(!s)return;const Y=[];for(const o of ents)if(o!==e&&!o.dead&&o.state==='idle'&&o.huntSlot&&o.huntSlot.camp===s.camp){const d=Math.hypot(o.x-e.x,o.z-e.z);if(d<30)Y.push([d,o])}Y.sort((a,b)=>a[0]-b[0]);for(const [,o] of Y.slice(0,7)){o.state='chase';o.wp=null;o.blocked=0;o.atkT=R(.2,.9);if(Math.random()<.4)o.an.lock=o.an.once('roar',R(1.2,1.5),.16)*.92}}
// Kovalamaya bir anda tam hızla fırlamaz; çeyrek saniyede hızlanır.
{const _s=starterMove;starterMove=function(e,x,z,v,dt){if(e.state==='chase'&&KD_HYD_TIP.has(e.type)){if(now-(e.kosT||0)>.12)e.kosV=.3;e.kosT=now;e.kosV=Math.min(1,e.kosV+dt*3);v*=e.kosV}return _s(e,x,z,v,dt)}}
function kdHydOkAt(e,c,m,yan=0){const y=e.ch.kdYay;if(!y||e.dead)return;const a=y.L.localToWorld(y.kb.clone()),tx=P.x+R(-.15,.15)+yan,tz=P.z+R(-.15,.15),ty=P.y+1.15;playSnd('hy_yay',e.x,e.z,.5,R(.94,1.06));
 kdHydOkUcur(a,new THREE.Vector3(tx,ty,tz),()=>{if(canBeHit()&&!inSafe()&&Math.hypot(P.x-tx,P.z-tz)<1.15&&moveOk(e.x,e.z,P.x,P.z))hurtMe(c.atk*m*(m===1?kdFuryRisk():1)*kdMobKat(e,c)*(e.kdGuc||1)*1.05*R(.9,1.1),false,e,m>1)})}
const KD_OKLAR=[];function kdHydOkUcur(a,b,vur){const m=new THREE.Mesh(kdHydOk(),KD_OK_M);m.scale.setScalar(1.25);m.castShadow=false;scene.add(m);KD_OKLAR.push({m,a:a.clone(),b,t:0,s:Math.max(.08,a.distanceTo(b)/27),vur})}
function kdHydVur(e,c,m){const tip=KD_HYD_TIP.get(e.type),T=KD_HYD[tip],clip=m>1?'atk3':kdPickAttack(e),u=e.an.c.acts[clip].getClip().userData,hz=T.agir?1.12:kdStil(tip)==='pence'||T.atilir?1.28:1.2,d=e.an.once(clip,hz,.14);e.an.lock=d*.96;
 if(m>1){pop(e.x,H(e.x,e.z)+T.boy+.9,e.z,c.skill,'sk')}
 const stride=T.yay||e.chief?null:kdRushStart(e,c,u.kdHit/hz,d,m>1,T,(u.kdHit2||u.kdHit)/hz);
 const yakin=(oran=1)=>{
  if(e.dead||e.an.cur?.getClip()?.name!==clip)return;
  if(T.agir)kdHydSars(e,m);
  if(stride){if(!kdRushContact(e,stride))return}
  else if(!(Math.cos(Math.atan2(P.x-e.x,P.z-e.z)-e.face)>.2&&canBeHit()&&!inSafe()&&d2(e)<reach(e)+(T.agir?.9:.45)+(m>1?.5:0)&&moveOk(e.x,e.z,P.x,P.z)))return;
  const damage=hurtMe(c.atk*m*(m===1?kdFuryRisk():1)*oran*kdMobKat(e,c)*(e.kdGuc||1)*(T.agir?1.25:1)*(e.chief?1.1:1)*R(.9,1.1),false,e,m>1);
  if(stride&&damage>0)kdRushImpact(e,stride)
 };
 kdHydSes(e,'vur',.75);if(T.yay){later(u.kdHit/hz,()=>{if(e.dead||e.an.cur?.getClip()?.name!==clip)return;kdHydOkAt(e,c,m);if(m>1&&tip==='maske')later(.12,()=>kdHydOkAt(e,c,m*.6,.25))});return}
 later(Math.max(.02,u.kdHit/hz-.14),()=>!e.dead&&playSnd(kdStil(tip)==='pence'?'hy_pencev':T.agir?'hy_agir':'hy_savur',e.x,e.z,.42,R(.92,1.08)));
 if(u.kdHit2){later(u.kdHit/hz,()=>yakin(.55));later(u.kdHit2/hz,()=>yakin(.55))}else later(u.kdHit/hz,()=>yakin())}
function kdHydSars(e,m){const f=e.face,x=e.x+Math.sin(f)*2.1,z=e.z+Math.cos(f)*2.1;if(Math.hypot(e.x-P.x,e.z-P.z)>32)return;const cl=e.an.cur?.getClip()?.name;if(cl==='atk2')return;kdSaberDebris(x,H(x,z)+.05,z,f,m>1?1.5:1.0,false,true);if(m>1)decal(x,z,TX.crack,0x3a3128,3.0,1.6,.6);playSnd('hy_yer',x,z,m>1?.7:.45,R(.9,1.05));if(d2(e)<9)kdImpactKick('saberHeavy')}
{const _m=mobAttack;mobAttack=function(e,c,m){return KD_HYD_TIP.has(e.type)?kdHydVur(e,c,m):_m(e,c,m)}}
/* ---- bölge patronları: çağrılınca değil, yerinde bekler; her birinin kendi saldırısı var ---- */
const SK_PATRON=[['gorak',30,900],['daigo',35,1200],['kuro',40,1500],['ryuzen',45,1800]],SK_PATRON_YER=[]; // tür, seviye, yeniden doğma (sn)
function kdPatronYer(){SK_PATRON_YER.length=0;SK_PATRON.forEach(([tip],i)=>{const a=SK_ARENAS.find(q=>q[6]===tip);if(a)SK_PATRON_YER.push({x:a[3],z:a[4],tip,i,slots:[{type:'sk_'+tip,pos:[a[3]+SKO,a[4]]}]})})}
function kdPatronKoy(){for(const y of SK_PATRON_YER){const [tip,lvl,sn]=SK_PATRON[y.i],id='skr_'+y.i,d=Math.hypot(y.x+SKO-P.x,y.z-P.z),e=ents.find(q=>q.huntSlot?.id===id);
  if(e){if(!skHere()&&!e.dead){removeEnt(e)}continue}
  if(d>200||!STARTER_MODELS.has('sk_'+tip))continue;const c=CFG.monsters['sk_'+tip],m=spawnMob('sk_'+tip,false,y.x+SKO,y.z);if(!m)continue;m.huntSlot={id,pos:[y.x+SKO,y.z]};m.elite=true;m.passive=false;m.slamAt=now+8;m.ozelAt=now+5;
  m.chief={...c,respawn:sn};m.hp=m.maxhp=Math.round(c.hp*2.5);m.face=0}}
function kdTehlike(x,z,r,sn,renk,vur){ringFx(x,gY(x,z)+.15,z,r,renk,sn);later(sn,()=>{if(vur&&!dead&&canBeHit()&&!inSafe()&&Math.hypot(P.x-x,P.z-z)<r)vur()})}
function kdPatronOzel(e){if(dead||e.dead||now<(e.ozelAt||0)||e.state!=='chase'||!canBeHit()||inSafe()||e.kdUzak)return;const tip=KD_HYD_TIP.get(e.type),d=d2(e),c=cfgOf(e),kiz=e.hp<e.maxhp*.5;if(d>18)return;
 e.ozelAt=now+(kiz?8:12);const dmg=c.atk*KD_MOB_TEMPO.dmg,can=()=>!e.dead&&ents.includes(e),ad=()=>pop(e.x,gY(e.x,e.z)+KD_HYD[tip].boy+.9,e.z,c.skill,'sk');ad();kdHydSes(e,'vur',1);
 if(tip==='gorak'){const x=P.x,z=P.z;e.an.once('atk1',.9,.14);kdTehlike(x,z,2.3,.85,0xffa040,()=>{if(!can())return;hurtMe(dmg*1.1,false,e,true);playSnd('chain',P.x,P.z,.7,.8);const a=Math.atan2(e.x-P.x,e.z-P.z),L=Math.max(0,Math.hypot(e.x-P.x,e.z-P.z)-3);let n=0;const cek=()=>{if(dead||!can()||++n>9)return;const nx=P.x+Math.sin(a)*L/9,nz=P.z+Math.cos(a)*L/9;if(moveOk(P.x,P.z,nx,nz)){P.x=nx;P.z=nz}later(.03,cek)};cek()})}
 else if(tip==='daigo'){e.an.once('atk3',1,.14);const x=e.x,z=e.z;[[4,1.2],[8,1.75],[12,2.3]].forEach(([r,t],i)=>later(t-.7,()=>{if(!can())return;ringFx(x,gY(x,z)+.15,z,r,0xd08a40,.7);later(.7,()=>{if(!can())return;kdSaberDebris(x+Math.sin(e.face)*r*.7,gY(x,z)+.05,z+Math.cos(e.face)*r*.7,e.face,1.6,false,true);playSnd('hy_yer',x,z,.7,.8);const q=Math.hypot(P.x-x,P.z-z);if(q<r&&q>r-4&&!dead&&canBeHit()&&!inSafe())hurtMe(dmg*1.15,false,e,true)})}))}
 else if(tip==='kuro'){kdSisPat(e.x,e.z);const a=face+Math.PI,x=P.x+Math.sin(a)*2.6,z=P.z+Math.cos(a)*2.6;later(.35,()=>{if(!can()||dead)return;if(moveOk(P.x,P.z,x,z)){e.x=x;e.z=z}kdSisPat(e.x,e.z);e.face=Math.atan2(P.x-e.x,P.z-e.z);e.obj.rotation.y=e.face;e.an.lock=0;kdHydVur(e,c,c.sMult)})}
 else{e.an.once('atk1',.8,.14);const a=Math.atan2(P.x-e.x,P.z-e.z);for(let i=0;i<(kiz?9:7);i++){const x=e.x+Math.sin(a)*(2.6+i*2),z=e.z+Math.cos(a)*(2.6+i*2);later(.45+i*.10,()=>{if(!can())return;kdTehlike(x,z,2.1,.55,0x40e0b0,()=>hurtMe(dmg*1.2,false,e,true));later(.55,()=>{if(!can())return;pillarFx?.(x,gY(x,z),z,0x50ffc0);sparkFx(x,gY(x,z)+.4,z,0x60ffc8,8)})})}}}
function kdSisPat(x,z){for(let i=0;i<3;i++)ringFx(x,gY(x,z)+.3+i*.7,z,2.2-.4*i,0x7a50c0,.45);sparkFx(x,gY(x,z)+1.2,z,0xa070ff,14)}
{const _u=updMob;updMob=function(e,dt){if(e.chief&&KD_HYD_TIP.has(e.type)&&!e.kdVitrin&&!window.__hyd.dur)kdPatronOzel(e);const tip=KD_HYD_TIP.get(e.type);if(!tip)return _u(e,dt);if(e.kdVitrin||window.__hyd.dur)return;const T=KD_HYD[tip],onc=e.state;
 if(e.ch.kdYay)kdHydYayTik(e);
 // okçu: yaklaşan oyuncudan birkaç adım uzaklaşır, sonra döner ve atar
 if(T.yay&&e.state==='chase'&&canBeHit()&&!inSafe()){const d=d2(e);if(e.kacT>0){e.kacT-=dt;const a=Math.atan2(e.x-P.x,e.z-P.z)+(e.kacY||0);e.moving=false;if(Math.hypot(e.x-e.hx,e.z-e.hz)<20&&d<T.menzil*.8&&!starterMove(e,e.x+Math.sin(a)*4,e.z+Math.cos(a)*4,c_(e).spd*.92,dt)&&e.blocked<.2)return;e.kacT=0;e.blocked=0}
  else if(d<4.2&&e.an.lock<=0&&now>(e.kacN||0)&&Math.random()<.5){e.kacT=R(.7,1.1);e.kacY=R(-.7,.7);e.kacN=now+R(4,6.5);return}}
 // pençeli: menzile girerken sıçrar
 if((kdStil(tip)==='pence'||T.atilir)&&e.state==='chase'&&e.an.lock<=0&&e.sT<=0){const d=d2(e),c=c_(e);if(d>4&&d<7.5&&canBeHit()&&!inSafe()&&moveOk(e.x,e.z,P.x,P.z)){e.sT=c.sCd;e.face=Math.atan2(P.x-e.x,P.z-e.z);e.atla={t:0,s:.62,x:e.x,z:e.z,tx:P.x-Math.sin(e.face)*1.5,tz:P.z-Math.cos(e.face)*1.5};kdHydVur(e,c,c.sMult);return}}
 if(e.atla){const a=e.atla;a.t+=dt;const k=Math.max(0,Math.min(1,(a.t-.26)/(a.s-.26)));const nx=a.x+(a.tx-a.x)*k,nz=a.z+(a.tz-a.z)*k;if(!e.dead&&moveOk(e.x,e.z,nx,nz)){e.x=nx;e.z=nz}if(k>=1||e.dead)e.atla=null;e.moving=false;return}
 // engele takılırsa yanından dolaşır
 if(e.state==='chase'){if(e.yanT>0){e.yanT-=dt;e.moving=false;const a=Math.atan2(P.x-e.x,P.z-e.z)+e.yanY;starterMove(e,e.x+Math.sin(a)*3,e.z+Math.cos(a)*3,c_(e).spd,dt);if(e.blocked<.25)return;e.yanT=0;e.yanY*=-1;e.blocked=0}
  else if(e.blocked>.3&&e.an.lock<=0){e.yanT=R(.6,1);e.yanY=(Math.random()<.5?-1:1)*1.35;e.blocked=0}}
 if(e.state==='idle'&&!e.chief&&(e.passive||d2(e)>c_(e).aggro*(typeof kdNinGizK==='function'?kdNinGizK():1)||!canBeHit()||inSafe())){if(e.an.lock<=0)kdHydGez(e,c_(e),dt);return}
 // Vuruş mesafesine giren yerinde kalır; sınırda ileri geri titremez.
 if(e.state==='chase'){const m=(T.menzil||reach(e)+.05),d=d2(e);if(d<=m)e.kdYer=1;else if(d>m+.40)e.kdYer=0;if(e.kdYer&&d>m&&e.an.lock<=0&&canBeHit()&&!inSafe()){const x=e.x,z=e.z,k=(m-.02)/d;e.x=P.x+(x-P.x)*k;e.z=P.z+(z-P.z)*k;_u(e,dt);e.x=x;e.z=z;return}}else e.kdYer=0;
 _u(e,dt);if(onc==='idle'&&e.state==='chase')kdHydGrup(e);
 // iç içe girmez: yakındaki arkadaşından yana kayar, oyuncunun çevresine dağılır
 if(e.state==='chase')for(const o of ents){if(o===e||o.dead||!KD_HYD_TIP.has(o.type))continue;const dx=e.x-o.x,dz=e.z-o.z,q=dx*dx+dz*dz,r=(T.en+KD_HYD[KD_HYD_TIP.get(o.type)].en)*(e.kdYer?.44:.62);if(q>=r*r)continue;const d=Math.sqrt(q)||.01,g=Math.min(r-d,(e.moving?1.5:.35)*dt),a=q<1e-4?e.yanS??=R(0,6.28):Math.atan2(dx,dz),nx=e.x+Math.sin(a)*g,nz=e.z+Math.cos(a)*g;if(moveOk(e.x,e.z,nx,nz)){e.x=nx;e.z=nz}}}}
const c_=e=>cfgOf(e);
{const _h=hurtEnt;hurtEnt=function(e,m,k){const o=e.state,oldu=e.dead,r=_h.apply(this,arguments);if(KD_HYD_TIP.has(e.type)){if(!oldu&&o==='idle')kdHydGrup(e);if(!oldu&&!e.dead){if(k!=='dot')kdHydSes(e,'aci',.4)}else if(!oldu&&e.dead)kdHydSes(e,'ol',1)}return r}}
// Gezinirken birbirinin önünü kesip dur kalk yapmasınlar: hedef seçerken komşu sayılır, önü kapanan yolunu bırakıp bekler.
function kdHydGez(e,c,dt){e.moving=false;e.wait-=dt;if(e.wait>0)return;
 if(!e.wp){for(let i=0;i<6&&!e.wp;i++){const a=R(0,6.28),r=R(2,5.5),x=e.hx+Math.cos(a)*r,z=e.hz+Math.sin(a)*r;if(Math.hypot(x-e.x,z-e.z)<1.6||!starterSafe(c,x,z,e)||ents.some(o=>o!==e&&o.starter&&!o.dead&&Math.hypot(o.x-x,o.z-z)<2.6))continue;e.wp=[x,z]}if(!e.wp){e.wait=R(2,5);return}e.blocked=0;e.gezT=0}
 const dx=e.wp[0]-e.x,dz=e.wp[1]-e.z,d=Math.hypot(dx,dz),s=c.spd*.34*dt,ux=dx/(d||1),uz=dz/(d||1);e.gezT+=dt;let kes=d<.25||e.gezT>9;
 if(!kes)for(const o of ents){if(o===e||!o.starter||o.dead)continue;const ax=o.x-e.x,az=o.z-e.z,q=Math.hypot(ax,az);if(q<2.4&&(ax*ux+az*uz)/(q||1)>.35){kes=true;break}}
 const nx=e.x+ux*Math.min(d,s),nz=e.z+uz*Math.min(d,s);if(!kes&&!moveOk(e.x,e.z,nx,nz))kes=true;if(kes){e.wp=null;e.wait=R(2.5,7);return}e.x=nx;e.z=nz;e.face=Math.atan2(dx,dz);e.moving=true}
{const _u=update;update=function(dt){_u(dt);if(PAUSED)return;for(let i=KD_OKLAR.length-1;i>=0;i--){const o=KD_OKLAR[i];o.t+=dt;const k=Math.min(1,o.t/o.s),q=o.a.clone().lerp(o.b,k);q.y+=Math.sin(Math.PI*k)*.022*o.a.distanceTo(o.b);const d=q.clone().sub(o.m.position);if(o.t>dt*1.5&&d.lengthSq()>1e-8)o.m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());else o.m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),o.b.clone().sub(o.a).normalize());o.m.position.copy(q);if(k>=1){scene.remove(o.m);KD_OKLAR.splice(i,1);o.vur()}}
 for(const e of ents)if(e.ch?.kdYay&&!e.dead&&KD_HYD_TIP.has(e.type))kdHydYayTik(e)}}
/* ---- ses: her türün kendi nidası, acısı ve ölümü ---- */
function kdHydSes(e,ne,oran){const T=KD_HYD[KD_HYD_TIP.get(e.type)];if(Math.random()>oran||!throttle('hy'+ne+(e.obj?.uuid||''),ne==='ol'?.1:.7))return;playSnd(T.ses+'_'+ne,e.x,e.z,ne==='ol'?.62:.46,R(.95,1.05))}
{const _s=kdMobSes;kdMobSes=function(e,oran,vol){return e&&KD_HYD_TIP.has(e.type)?false:_s(e,oran,vol)}}
/* sınama */
window.__hyd={
 patron(i){const e=ents.find(q=>q.huntSlot?.id==='skr_'+i);if(!e)return 'yok';e.state='chase';e.ozelAt=0;return [e.chief.name,e.hp,+d2(e).toFixed(1),e.an.cur?.getClip()?.name,e.dead].join()},
 can:()=>ents.filter(e=>e.hydT).map(e=>e.type+' '+e.hp+' '+cfgOf(e).exp+' '+cfgOf(e).atk).join(' | '),
 iste:t=>Promise.all(t.map(kdHydIste)),
 // seçilen türleri doğrudan oyuncunun önünde doğurur
 dogur(t,f=''){for(const x of t){const e=spawnMob('sk_'+KD_HYD[x].no+f,false,P.x,P.z);if(e){e.kdVitrin=1;e.hydT=1}}},temizle(){for(const e of ents.slice())if(e.hydT)removeEnt(e)},
 yer:tip=>JSON.stringify(SK_CAMPS.filter(c=>c.slots.some(q=>q.type==='sk_'+KD_HYD[tip]?.no)).map(c=>[Math.round(c.x),Math.round(c.z),c.slots.map(q=>+q.type.slice(3)).join()])),
 // seçilen türleri oyuncunun önüne dizer ve verilen klibin verilen anında dondurur
 vitrin(tipler,klip,t,ara=1.6,yon=0,uzak=0){const o=[];me.obj.scale.setScalar(.001);P.hp=1e6;for(const e of ents)if(KD_HYD_TIP.has(e.type))e.kdVitrin=1;for(const e of ents)if(d2(e)<14&&!tipler.includes(KD_HYD_TIP.get(e.type)))e.obj.visible=false;tipler.forEach((tip,i)=>{const e=ents.find(x=>!x.dead&&!x.kdVitrin2&&d2(x)<70&&KD_HYD_TIP.get(x.type)===tip);if(!e)return o.push(tip+' yok');e.kdVitrin=1;e.kdVitrin2=1;const u=(i-(tipler.length-1)/2)*ara;e.x=P.x+u;e.z=P.z+uzak;e.face=yon;e.obj.visible=true;e.obj.position.set(e.x,gY(e.x,e.z),e.z);e.obj.rotation.y=yon;const a=e.an.c.acts[klip];e.an.c.mixer.stopAllAction();a.reset().play();a.setEffectiveWeight(1);a.paused=false;a.time=t;e.an.cur=a;e.an.c.mixer.update(0);a.paused=true;if(e.ch.kdYay)kdHydYayTik(e);if(e.bar)e.bar.visible=false});for(const e of ents)delete e.kdVitrin2;return o.join()},
 bitir(){for(const e of ents)e.kdVitrin=0},
 liste:()=>JSON.stringify(ents.filter(e=>KD_HYD_TIP.has(e.type)).map(e=>[KD_HYD_TIP.get(e.type),e.state,+d2(e).toFixed(1),e.dead?1:0,e.an.cur?.getClip()?.name]))};
