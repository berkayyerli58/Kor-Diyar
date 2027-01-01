/* =================== OYUN DENGESİ: MERKEZÎ VERİ (266) ===================
   Savaş, demirci, ganimet, sandık, bilgi paneli ve yönetim paneli aynı tablodan okur: CFG.denge (demirci oranları CFG.upgrade, efsun havuzu CFG.efsun).
   Bu dosyadaki işlevler sahneye, DOM'a ve oyuncu kaydına dokunmaz; zar dışarıdan verilir. İleride sunucu aynı dosyayı çalıştırabilir.
   Yaratık canı oyun odasında da kullanılır: oyun/sohbet.js içindeki KD_CAN aynı sayılardır. */
const KD_DENGE_SURUM=6,KD_KADEME=[1,8,15,20,25,30,35,40,45,50,55,60,65,70];
// Aradaki artılar: +1 ve +2, +0 ile +3 arasını; +4 ve +5, +3 ile +6 arasını doldurur.
const kdSatirDoldur=([a,d,g,h,i,j])=>[a,a+(d-a)*.30,a+(d-a)*.63,d,d+(g-d)*.30,d+(g-d)*.63,g,h,i,j].map(Math.round);
const KD_SILAH_GUC=[[9,11,13,16,19,23,28,34,41,50],...[[34,43,57,66,77,90],[60,74,95,108,124,145],[92,112,142,160,183,210],[122,148,185,208,238,275],[152,185,235,267,305,350],[184,225,285,325,370,425],[216,268,340,390,450,515],[248,310,400,460,530,610],[280,355,460,530,615,710],[360,445,570,660,760,880],[445,550,700,810,940,1080],[535,660,845,980,1135,1310],[640,795,1020,1180,1370,1580]].map(kdSatirDoldur)];
// Zırhın +0 değerleri korunur; artışı silahın eğrisini dörtte üç oranında izler.
const kdZirhSatir=(ilk,t)=>KD_SILAH_GUC[t].map(v=>Math.round(ilk*(1+(v/KD_SILAH_GUC[t][0]-1)*.75)));
const KD_ZIRH_GUC=[[8,10,12,15,18,22,27,33,40,48],...[30,62,92,145,212,298,398,508,632,800,995,1205,1440].map((v,i)=>kdZirhSatir(v,i+1))];
const KD_ZIRH_CAN=[[30,40,50,65,80,100,130,160,200,250],...[220,370,520,700,900,1120,1360,1620,1900,2180,2460,2740,3050].map((v,i)=>kdZirhSatir(v,i+1))];

/* ---- malzemeler: kimlik → [ad, renk, simge biçimi, haritası] ---- */
const KD_MALZ={
 mz_tavsan:['Tavşan Postu','#d9bd94','post','yelkor'],mz_tavdis:['Yaban Tavşanı Dişi','#efe4c8','dis','yelkor'],mz_yun:['Karabaş Yünü','#e9e2d2','yun','yelkor'],mz_tilki:['Kızıl Tilki Kuyruğu','#e08243','kuyruk','yelkor'],
 mz_domuz:['Yaban Domuzu Dişi','#e6d3a6','azi','yelkor'],mz_geyik:['Geyik Boynuzu','#c79f6a','boynuz','yelkor'],mz_kurt:['Keskin Kurt Dişi','#dfe3e6','dis','yelkor'],mz_ayi:['Ayı Pençesi','#a97a50','pence','yelkor'],
 mz_kaplan:['Kaplan Postu','#e39a45','post','yelkor'],mz_orman:['Orman Özü','#7fc06a','oz','yelkor'],mz_hudut:['Hudut Parçası','#b9a4d8','parca','yelkor'],
 mz_kumas:['Yırtık Haydut Kumaşı','#b98a6a','kumas','gulcan'],mz_bicak:['Paslı Bıçak Parçası','#b7825c','bicak','gulcan'],mz_okucu:['Kırık Ok Ucu','#c3c8cc','okucu','gulcan'],mz_demir:['Kara Demir Parçası','#7d838f','cevher','gulcan'],
 mz_madalyon:['Haydut Madalyonu','#e0b45a','madalyon','gulcan'],mz_muhur:['Eski Savaşçı Mührü','#c9584a','muhur','gulcan'],mz_kizil:['Kızıl Kumaş','#d2433c','kumas','gulcan'],mz_deri:['Sertleştirilmiş Deri','#9d6b42','post','gulcan'],
 mz_silah:['Kadim Silah Parçası','#d6c08a','bicak','gulcan'],mz_gulcan:['Gülçan Cevheri','#ff8fa6','cevher','gulcan'],
 frost:['Buz Kristali','#9fd8ff','kristal','ayaz'],mz_dpence:['Donmuş Pençe','#a9cfe6','pence','ayaz'],mz_kpost:['Kar Kurdu Postu','#e6eef4','post','ayaz'],mz_bdis:['Buz Dişi','#c9ecff','azi','ayaz'],mz_dboynuz:['Donmuş Boynuz','#a6c4d8','boynuz','ayaz'],
 mz_ayaz:['Ayaz Özü','#7fd0ff','oz','ayaz'],mz_bzirh:['Kırık Buz Zırhı','#9db8c9','parca','ayaz'],mz_kadimb:['Kadim Buz Parçası','#8fb0ff','kristal','ayaz'],mz_kalp:['Donmuş Kalp','#6fa8ff','kalp','ayaz'],mz_kutup:['Kutup Cevheri','#b4e6ff','cevher','ayaz'],
 mz_ag:['Kara Ağ İpeği','#b9a0d8','yun','zindan']};
// Yaratık → düşen özel malzemeler [kimlik, yüzde]. Her düşüşte tek adet verilir.
const KD_MALZ_YELKOR={vadi_geyik:[['mz_tavsan',12],['mz_tavdis',10]],vadi_manda:[['mz_yun',12]],vadi_tilki:[['mz_tilki',9]],cig_tilkisi:[['mz_geyik',5]],vadi_ayi:[['mz_domuz',8]],iri_manda:[['mz_geyik',7]],kehribar_dis:[['mz_yun',8]],
 sirt_geyik:[['mz_kurt',6]],boz_ayi:[['mz_kurt',6]],kara_manda:[['mz_geyik',7]],tas_yele:[['mz_orman',4]],golge_tilki:[['mz_kaplan',4]],sirt_ayi:[['mz_ayi',5]],gece_pencesi:[['mz_ayi',5]],cakil_manda:[['mz_orman',4]],
 lanetli_gezgin:[['mz_ayi',5]],kayip_nobetci:[['mz_kaplan',4]],cam_ayisi:[['mz_kurt',6]],orman_yaratik:[['mz_geyik',7]],derin_ayi:[['mz_ayi',5]],curumus_avci:[['mz_orman',4]],orman_koru:[['mz_domuz',8]],
 gumus_yaratik:[['mz_kaplan',4]],golge_nobetci:[['mz_geyik',7]],karanlik_avci:[['mz_hudut',3]],hudut_yaratik:[['mz_domuz',8]],lav_boynuz:[['mz_geyik',7]],kadim_nobetci:[['mz_hudut',3]],kara_lanetli:[['mz_hudut',3]],
 tas_yarikan:[['mz_kaplan',4]],kizil_nobetci:[['mz_kaplan',4]],ayaz_dis:[['mz_ayi',5]],kadim_yarikan:[['mz_ayi',5],['mz_hudut',3]]};
const KD_MALZ_GULCAN={25:['mz_kumas',10],26:['mz_bicak',9],27:['mz_okucu',8],28:['mz_bicak',9],29:['mz_madalyon',5],30:['mz_kumas',10],31:['mz_okucu',8],32:['mz_demir',6],33:['mz_demir',6],34:['mz_madalyon',6],35:['mz_kumas',10],36:['mz_okucu',8],37:['mz_bicak',9],
 38:['mz_demir',6],39:['mz_muhur',4],40:['mz_muhur',4],41:['mz_okucu',8],42:['mz_demir',6],43:['mz_gulcan',2.5],44:['mz_gulcan',3],45:['mz_silah',3],'26b':['mz_deri',7],'28b':['mz_kizil',6],'31b':['mz_deri',7],'33b':['mz_kumas',8],'36b':['mz_deri',6],'37b':['mz_kizil',6],
 '40b':['mz_silah',2],'41b':['mz_kizil',5],'42b':['mz_muhur',4],'44b':['mz_gulcan',3]};
const KD_MALZ_AYAZ={45:['mz_dpence',8],46:['mz_kpost',8],47:['mz_kpost',8],48:['mz_kpost',7],49:['mz_dpence',8],50:['mz_dpence',7],51:['mz_bzirh',5],52:['mz_bzirh',5],53:['frost',7],54:['mz_ayaz',4],55:['mz_bdis',6],56:['mz_bdis',8],57:['mz_kutup',2],58:['mz_bzirh',5],
 59:['mz_kadimb',2],60:['mz_kadimb',2],'46b':['mz_dboynuz',5],'47b':['mz_dboynuz',5],'48b':['frost',7],'50b':['mz_bdis',6],'52b':['mz_dboynuz',5],'53b':['mz_ayaz',4],'54b':['mz_ayaz',5],'56b':['mz_kalp',2],'60b':['mz_kalp',2]};
const KD_MALZ_KAT=.4;// 272: bölge malzemesi daha seyrek düşer
// Türün kimliğinden varsayılan malzemesi. Öfkeli ve hâkim hâller iki kat oranla düşürür.
const kdMalzAz=L=>L.map(([k,v])=>[k,Math.round(v*KD_MALZ_KAT*100)/100]);
function kdMalzVars(tip){
 if(KD_MALZ_YELKOR[tip])return kdMalzAz(KD_MALZ_YELKOR[tip]);const m=/^(sk|ay)_(\d+b?)([fh]?)$/.exec(tip);
 if(m){const q=(m[1]==='sk'?KD_MALZ_GULCAN:KD_MALZ_AYAZ)[m[2]];return q?kdMalzAz([[q[0],q[1]*(m[3]?2:1)]]):[]}
 if(/^ku_/.test(tip))return typeof KU_TUR!=='undefined'&&KU_TUR[tip.slice(3)]&&!KU_TUR[tip.slice(3)][2]?[['kule_ozu',.8]]:[];return /^zn_/.test(tip)&&tip!=='zn_kralice'?kdMalzAz([['mz_ag',5]]):[]}
// Seçilmiş harita: sandıkta düşebilen bölge malzemeleri [kimlik, ağırlık].
const KD_BOLGE_MALZ={yelkor:[['mz_tavsan',12],['mz_tavdis',10],['mz_yun',12],['mz_tilki',10],['mz_domuz',9],['mz_geyik',8],['mz_kurt',7],['mz_ayi',6],['mz_kaplan',5],['mz_orman',5],['mz_hudut',4]],
 gulcan:[['mz_kumas',12],['mz_bicak',11],['mz_okucu',10],['mz_deri',9],['mz_demir',8],['mz_kizil',7],['mz_madalyon',5],['mz_muhur',4],['mz_gulcan',3],['mz_silah',3]],
 ayaz:[['mz_kpost',11],['mz_dpence',10],['frost',10],['mz_bdis',8],['mz_bzirh',7],['mz_dboynuz',7],['mz_ayaz',5],['mz_kadimb',3],['mz_kutup',3],['mz_kalp',2]]};

/* ---- demirci tarifleri: tür → bölge → [+7, +8, +9] ---- */
const KD_TARIF_KALIP={
 silah:{a:[{mz_tavsan:2,mz_tilki:1},{mz_domuz:2,mz_yun:2},{mz_geyik:2,mz_ayi:1}],b:[{mz_kurt:2,mz_domuz:2},{mz_ayi:2,mz_geyik:2},{mz_kaplan:2,mz_hudut:1}],gulcan:[{mz_bicak:3,mz_kumas:2},{mz_demir:3,mz_okucu:3},{mz_silah:2,mz_gulcan:2}],ayaz:[{mz_dpence:3,mz_bzirh:2},{mz_bdis:3,frost:3},{mz_kadimb:2,mz_kalp:2}],ust:[{mz_kadimb:3,mz_ag:4},{mz_kalp:3,saf_kor:2},{buzul_cekirdek:2,saf_kor:4,mz_kutup:3}]},
 zirh:{a:[{mz_yun:3,mz_tavsan:1},{mz_tilki:2,mz_domuz:2},{mz_ayi:2,mz_geyik:1}],b:[{mz_yun:4,mz_kurt:2},{mz_kaplan:2,mz_domuz:3},{mz_orman:2,mz_hudut:1}],gulcan:[{mz_deri:3,mz_kumas:3},{mz_demir:4,mz_kizil:2},{mz_muhur:2,mz_gulcan:2}],ayaz:[{mz_kpost:4,mz_bzirh:2},{mz_bzirh:4,mz_ayaz:2},{mz_kutup:2,mz_kalp:1}],ust:[{mz_kutup:3,mz_ag:4},{mz_kadimb:3,saf_kor:2},{buzul_cekirdek:2,saf_kor:3,mz_kalp:3}]},
 kask:{a:[{mz_tavsan:2,mz_yun:1},{mz_kurt:2,mz_tilki:1},{mz_geyik:1,mz_domuz:2}],b:[{mz_geyik:3,mz_yun:2},{mz_kaplan:2,mz_kurt:2},{mz_hudut:1,mz_ayi:2}],gulcan:[{mz_deri:2,mz_okucu:2},{mz_madalyon:2,mz_demir:2},{mz_muhur:2,mz_silah:1}],ayaz:[{mz_dboynuz:2,mz_kpost:2},{frost:3,mz_bzirh:2},{mz_kadimb:2,mz_ayaz:2}],ust:[{mz_kadimb:2,mz_ag:3},{mz_kutup:2,saf_kor:1},{buzul_cekirdek:1,saf_kor:2,mz_kalp:2}]},
 ayak:{a:[{mz_yun:2,mz_tavdis:1},{mz_tavsan:2,mz_tilki:2},{mz_kurt:2,mz_ayi:1}],b:[{mz_kurt:2,mz_tilki:2},{mz_orman:2,mz_yun:3},{mz_kaplan:2,mz_hudut:1}],gulcan:[{mz_deri:2,mz_bicak:2},{mz_kizil:3,mz_okucu:2},{mz_gulcan:2,mz_madalyon:1}],ayaz:[{mz_kpost:3,mz_dpence:2},{mz_bdis:2,mz_ayaz:2},{mz_kalp:1,mz_kutup:1}],ust:[{mz_kalp:2,mz_ag:3},{mz_kadimb:2,saf_kor:1},{buzul_cekirdek:1,saf_kor:2,mz_kutup:2}]},
 kalkan:{a:[{mz_domuz:2,mz_tavsan:1},{mz_geyik:2,mz_yun:2},{mz_ayi:2,mz_kurt:2}],b:[{mz_domuz:3,mz_geyik:2},{mz_ayi:2,mz_orman:1},{mz_hudut:2,mz_kaplan:1}],gulcan:[{mz_demir:2,mz_kumas:2},{mz_demir:3,mz_deri:3},{mz_silah:1,mz_muhur:2}],ayaz:[{mz_bzirh:3,frost:2},{mz_dboynuz:3,mz_bdis:2},{mz_kutup:2,mz_kadimb:1}],ust:[{mz_kutup:2,mz_ag:3},{mz_kalp:2,saf_kor:1},{buzul_cekirdek:1,saf_kor:2,mz_kadimb:2}]},
 kolye:{a:[{mz_tavdis:2,mz_tilki:1},{mz_kurt:1,mz_geyik:2},{mz_ayi:1,mz_kurt:2}],b:[{mz_tavdis:3,mz_kurt:2},{mz_kaplan:1,mz_geyik:3},{mz_orman:2,mz_ayi:2}],gulcan:[{mz_madalyon:1,mz_okucu:3},{mz_madalyon:2,mz_kizil:2},{mz_gulcan:2,mz_muhur:1}],ayaz:[{frost:3,mz_bdis:1},{mz_ayaz:2,frost:3},{mz_kalp:2,mz_kadimb:1}],ust:[{mz_kalp:2,mz_ag:2},{mz_kutup:2,saf_kor:1},{buzul_cekirdek:1,saf_kor:2,mz_kadimb:2}]},
 bilezik:{a:[{mz_tilki:1,mz_domuz:1},{mz_tavdis:2,mz_domuz:2},{mz_geyik:1,mz_kurt:2}],b:[{mz_domuz:2,mz_tavdis:2},{mz_ayi:2,mz_kurt:2},{mz_kaplan:1,mz_orman:2}],gulcan:[{mz_bicak:2,mz_madalyon:1},{mz_kizil:2,mz_demir:2},{mz_silah:1,mz_gulcan:1}],ayaz:[{mz_dpence:2,mz_dboynuz:1},{mz_bzirh:2,mz_ayaz:2},{mz_kadimb:1,mz_kutup:1}],ust:[{mz_kadimb:2,mz_ag:2},{mz_kalp:1,saf_kor:1},{buzul_cekirdek:1,saf_kor:2,mz_kutup:2}]}};
const KD_TARIF_TUR=Object.keys(KD_TARIF_KALIP),KD_TARIF_TAS=[1,1,2,2,3,3,4,4,5,5,6,6,8,10];
function kdTarifKur(){const o={};for(const [tur,K] of Object.entries(KD_TARIF_KALIP))o[tur]=KD_KADEME.map((_,t)=>{
  const [ad,kat]=t<2?['a',[1,1.5][t]]:t<4?['b',[1,1.5][t-2]]:t<8?['gulcan',1+(t-4)*.5]:t<12?['ayaz',1+(t-8)*.5]:['ust',1+(t-12)*.5];
  return K[ad].map((r,i)=>({...Object.fromEntries(Object.entries(r).map(([k,v])=>[k,Math.ceil(v*kat)])),...(i===2?{upstone:KD_TARIF_TAS[t]}:{})}))});return o}

/* ---- sandıklar: kimlik → [ad, bölge, seviye, renk, düşüren, patron mu] ---- */
const KD_SANDIK={
 ks_yosun:['Yosun Sandığı','yelkor',3,'#a6e35a','Yosun Kor Taşı'],ks_kehribar:['Kehribar Sandığı','yelkor',5,'#ff963d','Kehribar Kor Taşı'],ks_tunc:['Tunç Sandığı','yelkor',8,'#ffc94a','Tunç Kor Taşı'],ks_gece:['Gece Sandığı','yelkor',10,'#9c82ff','Gece Kor Taşı'],
 ks_golge:['Gölge Sandığı','yelkor',13,'#c65cff','Gölge Kor Taşı'],ks_orman:['Orman Sandığı','yelkor',15,'#69f792','Orman Kor Taşı'],ks_kan:['Kan Sandığı','yelkor',18,'#ff3d63','Kan Kor Taşı'],ks_hudut:['Hudut Sandığı','yelkor',20,'#fa4931','Hudut Kor Taşı'],ks_ayazkor:['Ayaz Kor Sandığı','yelkor',25,'#77ddff','Ayaz Kor Taşı'],
 kg_cayir:['Kiraz Sandığı','gulcan',27,'#ff6a4a','Kiraz Yazıtı'],kg_bambu:['Bambu Sandığı','gulcan',32,'#a8c84a','Bambu Yazıtı'],kg_kizil:['Nehir Sandığı','gulcan',32,'#3fb8c8','Nehir Yazıtı'],kg_koy:['Terk Edilmiş Sandık','gulcan',36,'#e0a04a','Terk Edilmiş Yazıt'],kg_sis:['Sis Sandığı','gulcan',37,'#8f9fd8','Sis Yazıtı'],
 kg_tapinak:['Lanet Sandığı','gulcan',41,'#b058d0','Lanet Yazıtı'],kg_mezar:['Mezar Sandığı','gulcan',41,'#6fc8a0','Mezar Yazıtı'],kg_ejder:['Ejder Sandığı','gulcan',43,'#ff8a30','Ejder Yazıtı'],kg_kale:['Kızıl Ay Sandığı','gulcan',45,'#ff3a2a','Kızıl Ay Yazıtı'],
 ka_45:['Kırağı Sandığı','ayaz',45,'#7fd0ff','Kırağı Kor Taşı'],ka_50:['Donmuş Sandık','ayaz',50,'#4fb4ff','Donmuş Kor Taşı'],ka_55:['Buzul Sandığı','ayaz',55,'#38e0e8','Buzul Kor Taşı'],ka_60:['Fırtına Sandığı','ayaz',60,'#8a9cff','Fırtına Kor Taşı'],ka_65:['Buz Kralı Sandığı','ayaz',65,'#c8f4ff','Buz Kralı Kor Taşı'],
 kp_chief0:['Vadi Geyiği Sandığı','yelkor',5,'#ffd27a','Vadi Geyiği',1],kp_chief1:['Koca Bozayı Sandığı','yelkor',10,'#ffb45b','Koca Bozayı',1],kp_chief2:['Orman Bozayısı Sandığı','yelkor',15,'#e8a04a','Orman Bozayısı',1],kp_chief3:['Hudut Domuzu Sandığı','yelkor',20,'#f08a4a','Hudut Domuzu',1],kp_chief4:['Koca Ayı Sandığı','yelkor',25,'#ff7a4a','Yelkor’un Koca Ayısı',1],
 kp_gorak:['Gorak Sandığı','gulcan',30,'#ff7a5a','Kancalı Gorak',1],kp_daigo:['Daigo Sandığı','gulcan',35,'#ff9a4a','Dağ Gövdeli Daigo',1],kp_kuro:['Kuro Sandığı','gulcan',40,'#9a8adf','Sis Efendisi Kuro',1],kp_ryuzen:['Ryuzen Sandığı','gulcan',45,'#ff5a3a','Ejder General Ryuzen',1],
 kp_kralice:['Arkhelya Sandığı','ayaz',50,'#ffce58','Altın Kraliçe Arkhelya',1],kp_fenrag:['Fenrag Sandığı','ayaz',50,'#9fd8ff','Fenrag',1],kp_grumar:['Grumar Sandığı','ayaz',55,'#7fc4ff','Grumar',1],kp_thormak:['Thormak Sandığı','ayaz',58,'#8fb8ff','Thormak',1],kp_aerkon:['Aerkon Sandığı','ayaz',65,'#d8f4ff','Aerkon, Buz Kralı',1],
 // Eski kayıtlarda duran sandıklar: içleri yeni kurallarla açılır, hiçbiri kaybolmaz.
 kor:['Kor Sandığı','yelkor',15,'#ffb45b','Eski Kor Taşları'],alkarisi:['Alkarısı Sandığı','yelkor',16,'#ff9a5a','Alkarısı',1],tepegoz:['Tepegöz Sandığı','yelkor',25,'#ff9a5a','Tepegöz',1],zindan:['Mağara Hükümdarı Sandığı','yelkor',25,'#ff9a5a','Kadim Mağara hükümdarı',1]};
/* Satır: {k, ch, min, max}. k: iksir · buyuk · malz (bölge malzemesi) · kitap · cry · esya (r: nadirlik; bütün esya satırları tek çekiliştir) · mat (id).
   Efsun Ekleme ve Efsun Değiştirme hiçbir kaynaktan düşmez: kdGanimetCek bu iki kimliği tablodan gelse de yok sayar. */
const KD_YASAK=['change','add'];
const kdS=(k,ch,x)=>({k,ch,...x}),kdSM=(id,ch,x)=>({k:'mat',id,ch,...x});
const KD_SANDIK_TABLO={
 yelkor:[kdS('iksir',65,{min:2,max:4}),kdS('esya',20,{r:0}),kdS('esya',6,{r:1}),kdS('malz',22,{min:1,max:1}),kdSM('upstone',8),kdS('cry',12),kdS('kitap',2),kdSM('protect',.5)],
 gulcan:[kdS('buyuk',50,{min:2,max:4}),kdS('esya',20,{r:0}),kdS('esya',9,{r:1}),kdS('malz',26,{min:1,max:2}),kdSM('upstone',15),kdS('cry',20),kdS('kitap',8),kdSM('protect',2)],
 ayaz:[kdS('esya',20,{r:0}),kdS('esya',12,{r:1}),kdS('malz',26,{min:1,max:2}),kdSM('upstone',20),kdS('cry',20),kdS('kitap',15),kdSM('protect',4),kdSM('grandstone',5)],
 p_yelkor:[kdS('iksir',80,{min:3,max:6}),kdS('esya',35,{r:0}),kdS('esya',25,{r:1}),kdS('esya',5,{r:2}),kdS('malz',80,{min:2,max:3}),kdSM('upstone',40),kdSM('luck',4),kdS('kitap',8),kdSM('protect',3)],
 p_gulcan:[kdS('buyuk',80,{min:3,max:6}),kdS('esya',30,{r:0}),kdS('esya',30,{r:1}),kdS('esya',8,{r:2}),kdS('malz',90,{min:2,max:4}),kdSM('upstone',55),kdSM('luck',6),kdS('kitap',15),kdSM('protect',6)],
 p_ayaz:[kdS('buyuk',80,{min:4,max:8}),kdS('esya',25,{r:0}),kdS('esya',35,{r:1}),kdS('esya',12,{r:2}),kdS('malz',100,{min:3,max:5}),kdSM('upstone',70,{min:1,max:2}),kdSM('luck',8),kdS('kitap',25),kdSM('protect',10),kdSM('grandstone',10)]};
const kdSandikTablo=id=>{const s=KD_SANDIK[id];return s?(s[5]?'p_':'')+s[1]:''};

// 284 · Beceri süresi düz vuruştan çalar: kısa vuruşlu hançerde ve ağır çift elde beceriler bu yüzden az kazandırıyordu (ölçüm: DEVELOPMENT_STATUS 284).
const KD_BECERI_DUZELT={kiyamet:88,yeryuzu:88,ofke:88,yersarsinti:135,dagyaran:135,ruhparca:135,kiyametmuhru:135,suikast:145,hayaletbicak:145,bicakcevirme:145,songolge:145,parmakdarbe:135,ejderdonus:135,buyucozme:135,aytilsim:140,aydarbe:140,aykukreme:140,simsekat:120,simsekcagir:120,simsekpence:120,aycabuk:120};
const KD_DENGE_VARS=()=>({surum:KD_DENGE_SURUM,
 baslangic:{akce:500,can:15,mana:10},
 silah:KD_SILAH_GUC.map(r=>r.slice()),zirh:KD_ZIRH_GUC.map(r=>r.slice()),zirhCan:KD_ZIRH_CAN.map(r=>r.slice()),
 // diğer ekipmanlar: +0 değerinin artıya göre katı (yüzdesi)
 egri:{kask:[100,110,120,132,146,162,184,210,240,275],kalkan:[100,105,110,116,122,129,137,146,156,168],kolye:[100,106,112,119,126,134,143,154,166,180],bilezik:[100,112,125,140,156,175,200,228,260,300],ayak:[100,105,110,116,122,129,137,146,156,168]},
 vurus:{duz:1.2,ikinci:80,ucuncu:65,enAz:12},
 sinif:{war:.93,warcift:1.06,hancer:.84,yay:1.30,mag:.90,spi:1.05,asn:.86},
 binek:{sure:.42,guc:100},
 // tek kullanımın toplam hasarı, düz vuruş sayısı olarak
 beceri:{n1:1.75,n10:2.25,n15:2.75,m1:2.8,m9:3.4,g1:3.6,g9:4.4,p:5.2,alan:82,ozel:{...KD_BECERI_DUZELT}},
 savunma:{etki:60,enAz:15},
 exp:{av:[[1,42],[5,120],[10,235],[15,430],[20,700],[25,1000],[30,1250],[40,1750],[50,2500],[60,3500],[70,4300]],fark:[[-99,5],[-12,25],[-8,55],[-5,85],[-3,100],[1,105],[4,115],[7,120],[11,60]],koruyucu:30},
 seri:{sure:20,her:5,oran:5,tavan:15},
 can:[[1,130],[2,170],[3,220],[4,280],[5,340],[6,410],[7,480],[8,560],[9,650],[10,750],[15,1300],[20,1950],[25,2700],[30,3600],[35,4700],[40,6000],[45,7500],[50,9500],[55,11500],[60,14000],[65,17000],[70,20500]],
 def:[[1,2],[2,3],[3,5],[4,7],[5,9],[6,11],[7,13],[8,15],[9,17],[10,20],[15,30],[20,42],[25,55],[30,70],[35,88],[40,110],[45,135],[50,165],[55,195],[60,230],[65,270],[70,320]],
 tas:{taban:8,seviye:.10,enCok:4,savunma:135,dalga:[3,4,5],esik:[75,50,25],guc:[100,125,160]},
 mobVurus:{guc:100,enAz:1.0,enCok:1.3},
 mob:{},malz:{},
 ganimet:[kdS('iksir',7),kdS('buyuk',1.5),kdS('esya',1.6,{r:0}),kdS('esya',.3,{r:1}),kdS('esya',.04,{r:2})],
 arti:[85,10,4,1],
 elit:{oran:2,can:250,atk:130,exp:250,akce:200,malz:200,ara:120},
 sandik:Object.fromEntries(Object.entries(KD_SANDIK_TABLO).map(([k,v])=>[k,v.map(r=>({...r}))])),sandikOzel:{},sandikAkce:{en:30,cok:60,patron:6},
 tarif:kdTarifKur(),
 efsun:{atkv:[[1,5],[2,10],[3,20],[5,30],[5,40],[8,50],[10,60]],defv:[[1,5],[2,10],[3,20],[5,30],[5,40],[8,50],[10,60]],hp:[[25,100],[50,250],[100,500],[150,800],[200,1200],[300,1600],[400,2000]],mp:[[10,40],[20,80],[30,160],[50,250],[60,360],[90,480],[120,600]],
  vsmon:[[1,5],[1,8],[2,10],[2,12],[2,15],[2,18],[2,20]],vsstone:[[1,5],[1,8],[2,10],[2,12],[2,15],[2,18],[2,20]],vsboss:[[1,4],[1,6],[1,8],[2,9],[2,11],[2,13],[2,15]],expb:[[1,5],[1,8],[2,10],[2,12],[2,15],[2,18],[2,20]],
  crit:[[1,3],[1,4],[1,5],[1,6],[1,7],[1,8],[1,10]],pierce:[[1,3],[1,4],[1,5],[1,6],[1,7],[1,8],[1,10]],aspd:[[1,3],[1,5],[1,7],[2,9],[2,11],[2,13],[2,15]],mspd:[[1,3],[1,5],[1,7],[2,9],[2,11],[2,13],[2,15]],
  leech:[[1,2],[1,3],[1,4],[1,5],[1,6],[1,7],[1,8]],reduce:[[1,2],[1,3],[1,4],[1,5],[1,6],[1,8],[1,10]],guc:[[1,3],[1,4],[1,5],[2,7],[2,8],[2,10],[2,12]],zeka:[[1,3],[1,4],[1,5],[2,7],[2,8],[2,10],[2,12]]},
 efsunPay:[45,30,17,6,2],
 ekonomi:{pazarVergi:3,satisKat:60,ticaretLv:5}
});

/* ---- saf hesaplar ---- */
const kdTavanli=(v,a,b)=>Math.max(a,Math.min(b,v));
// [seviye, değer] tablosunda ara değer. ussel: aradaki seviyeler oranla büyür.
function kdTabloAra(L,l,ussel=false){
 if(l<=L[0][0])return L[0][1];const n=L.length;let i=1;while(i<n-1&&l>L[i][0])i++;const [x0,y0]=L[i-1],[x1,y1]=L[i],u=(l-x0)/(x1-x0);
 return ussel&&y0>0&&y1>0?y0*Math.pow(y1/y0,u):y0+(y1-y0)*u}
const kdDengeCan=(D,l)=>Math.round(kdTabloAra(D.can,l,true)),kdDengeDef=(D,l)=>Math.round(kdTabloAra(D.def,l));
const kdDengeTas=(D,l)=>Math.round(kdDengeCan(D,l)*(D.tas.taban+Math.min(D.tas.enCok,l*D.tas.seviye)));
// +10 eski eşya: tablo +9'da biter, son artış bir kez daha eklenir.
const kdArtiOku=(r,p)=>{const n=kdTavanli(p|0,0,10);return n<r.length?r[n]:r.at(-1)+(r.at(-1)-r.at(-2))};
function kdDengeGuc(D,tur,tier,plus,taban){
 if(tur==='silah'||tur==='zirh')return kdArtiOku(D[tur][kdTavanli(tier|0,0,D[tur].length-1)],plus);
 return D.egri[tur]?(taban||0)*kdArtiOku(D.egri[tur],plus)/100:taban||0}
// Alınan hasar: savunma yarıya kadar doğrudan, sonrasında azalan etkiyle düşürür; hiçbir zırh hasarı sıfırlamaz.
/* Sıradan yaratığın bir vuruşu, kendi seviyesindeki +3 takımlı oyuncunun canından bu yüzdeyi götürür. Daha iyi zırh azaltır, kötü zırh artırır. */
const KD_VURUS_REF=[[1,438,31,5],[5,818,42,6],[10,1293,93,5],[15,1768,170,4.2],[20,2243,244,3.5],[25,2718,362,3.6],[30,3193,512,3.8],[35,3480,701,4],[40,3768,923,4.1],[45,4055,1166,4.2],[50,4343,1445,4.3],[60,4918,2028,4.4],[70,5493,2772,4.5]];
const kdVurusHam=new Map();
function kdVurusRef(l,k){const T=KD_VURUS_REF,i=T.findIndex(r=>r[0]>=l);if(i<0)return T.at(-1)[k];if(i===0)return T[0][k];const a=T[i-1],b=T[i];return a[k]+(b[k]-a[k])*(l-a[0])/(b[0]-a[0])}
function kdVurusHamOf(D,l){const key=l+'/'+D.savunma.etki+'/'+D.savunma.enAz;let v=kdVurusHam.get(key);if(v)return v;const h=kdVurusRef(l,1)*kdVurusRef(l,3)/100,def=kdVurusRef(l,2);let a=1,b=5e4;for(let i=0;i<40;i++){v=(a+b)/2;if(kdDengeAlinan(D,v,def)<h)a=v;else b=v}kdVurusHam.set(key,v);return v}
function kdDengeAlinan(D,d,def){const x=def*D.savunma.etki/100/Math.max(1,d);return Math.max(1,d*Math.max(D.savunma.enAz/100,x<=.5?1-x:.5*Math.exp(-1.3*(x-.5))))}
/* 284 · Oyuncunun oyuncuya vuruşu. q: vuruşun saldırı değerine oranı (en çok 1). Savunma, hızlı ve küçük vuruşu ağır vuruştan fazla ezmez; hiçbir zırh hasarı sıfırlamaz. */
function kdDengeOyuncu(D,d,def,q=1){const k=kdTavanli(Number.isFinite(q)?q:1,.1,1);return Math.max(1,kdDengeAlinan(D,d/k,Math.max(0,def))*k)}
const kdDengeVerilen=(D,atk,def)=>Math.max(1,atk*D.vurus.enAz/100,atk-def);
function kdDengeBeceri(D,lv){const B=D.beceri;return kdTabloAra([[1,B.n1],[10,B.n10],[15,B.n15],[16,B.m1],[24,B.m9],[25,B.g1],[33,B.g9],[34,B.p]],kdTavanli(lv||1,1,34))}
// Bekleme süresi uzun beceri daha çok, alan becerisi hedef başına daha az vurur.
const kdDengeBekleme=cd=>cd<=8?.95:cd<=12?1.05:cd<=16?1.15:cd<=25?1.25:cd<=40?1.4:1.6;
// Oyuncu ile kaynağın seviye farkına göre tecrübe yüzdesi (fark = kaynak - oyuncu).
function kdDengeFark(D,fark){let v=D.exp.fark[0][1];for(const [a,y] of D.exp.fark)if(fark>=a)v=y;return v}
const kdEfBant=tier=>kdTavanli((tier|0)>>1,0,6);
function kdEfSinir(D,k,tier,p){const s=D.efsun[k]?.[kdEfBant(tier)];return s||(p?[p.min,p.max]:[0,1e9])}
// Eşyada yazan eski değer silinmez; oyunda geçerli olan, eşyanın seviyesine göre sınırlanmış hâlidir.
const kdEfGecerli=(D,b,tier,p)=>Math.min(b.v,kdEfSinir(D,b.k,tier,p)[1]);
function kdEfZar(D,k,tier,p,r){
 const [a,b]=kdEfSinir(D,k,tier,p),W=D.efsunPay,top=W.reduce((x,y)=>x+y,0);let q=r()*top,i=0;while(i<W.length-1&&(q-=W[i])>=0)i++;
 if(i===W.length-1||b<=a)return b;const S=[0,.34,.6,.82,1],u=S[i]+(S[i+1]-S[i])*r();return Math.min(b-1,Math.floor(a+(b-a)*u))}
const kdSecAgirlik=(L,r)=>{let q=r()*L.reduce((a,x)=>a+Math.max(0,x[1]),0);for(const x of L)if((q-=Math.max(0,x[1]))<0)return x[0];return L.at(-1)?.[0]};
const kdAralik=(a,b,r)=>a+Math.floor(r()*(b-a+1));
/* Ganimet çekilişi: {tur, ...} listesi döner; eşya üretmek ve teslim etmek çağıranın işidir.
   o: {bonus: eşya düşürme yüzdesi, kat: seviye farkı katı, r}. sabit: sandık içi oranlar bonusla değişmez. */
function kdGanimetCek(D,satirlar,{bolge,bonus=0,kat=1,sabit=false,r=Math.random}={}){
 const out=[],art=sabit?1:kat*(1+Math.max(0,bonus)/100),adet=s=>kdAralik(s.min||1,Math.max(s.min||1,s.max||1),r),E=[];
 for(const s of satirlar||[]){
  if(!(s.ch>0)||s.k==='mat'&&KD_YASAK.includes(s.id))continue;
  if(s.k==='esya'){E.push(s);continue}
  if(r()*100>=Math.min(100,s.ch*art))continue;
  if(s.k==='malz'){const id=kdSecAgirlik(KD_BOLGE_MALZ[bolge]||KD_BOLGE_MALZ.yelkor,r);out.push({tur:'mat',id,q:adet(s)})}
  else if(s.k==='mat')out.push({tur:'mat',id:s.id,q:s.id==='grandstone'?1:adet(s)});
  else if(s.k==='kitap')out.push({tur:'kitap',q:1});else out.push({tur:s.k,q:adet(s)})}
 let q=r()*100;for(const s of E){const c=s.ch*art;if(q<c){out.push({tur:'esya',r:s.r|0,plus:sabit?0:kdSecAgirlik(D.arti.map((v,i)=>[i,v]),r)});break}q-=c}
 return out}
// Elit doğuşu ortak saatten hesaplanır: aynı noktayı gören herkes aynı elit yaratığı görür.
function kdElitZar(D,anahtar,t){const s=anahtar+':'+Math.floor(t/1000/Math.max(20,D.elit.ara));let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,1540483477);h^=h>>>15;return (h>>>0)%10000<D.elit.oran*100}
const kdElitOlur=k=>/^hunt_\d_\d+_\d+$|^sk(2[5-9]|3\d|4[0-5])b?_\d+$|^ay(4[5-9]|5\d|60)b?_\d+$/.test(k);
/* ---- demirci ---- */
const kdDengeUcret=(U,tier,p)=>Math.round((U.cost[p]||0)*(U.carpan?.[tier]??1)),kdDengeSans=(U,p,sansli)=>kdTavanli((U.chance[p]||0)+(sansli?10:0),0,100);
const kdDengeTarif=(D,tur,tier,p)=>p<6?{}:{...(D.tarif[tur]?.[kdTavanli(tier|0,0,13)]?.[Math.min(p,8)-6]||{})};
