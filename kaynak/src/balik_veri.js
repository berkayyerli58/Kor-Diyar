/* =================== BALIKÇILIK: MERKEZİ AYARLAR VE KURALLAR ===================
   Bütün oranlar, süreler, fiyatlar burada. Yönetici panelindeki Balıkçılık sekmesi KD_BLK_VARS'ın
   kopyası olan BLK üzerinde değişiklik yapar. Bu dosya çizim ve oyun durumu bilmez; testler doğrudan okur. */
const KD_BLK_VARS={
 acik:true,
 sure:{enAz:6,enCok:18,bosPay:12},                       // balığın gelme süresi (sn), hiç vurmama payı %
 zaman:{erken:.35,normal:.80,mukemmel:1.50,gec:2.50,bonus:10}, // simge çıktıktan sonra saniye
 sans:[35,39,43,48,53,59,65,72,80,90],                   // olta seviyesine göre tutma şansı %
 ceza:[0,2,5,10,15,22,30],                                // nadirliğe göre düşen yüzde puan
 sansEnAz:5,sansEnCok:95,
 nadir:[50,28,14,5,2,.9,.1],                              // sıradan … mitik, toplam 100
 nadirCarpan:[1,1.05,1.10,1.20,1.30,1.45,1.65,1.90,2.20,2.60], // nadir ve üstünün ağırlığı
 tp:[1,2,4,8,15,30,75],
 tpGerek:[100,250,500,1000,2000,4000,7500,12500,20000],
 gelSans:[100,100,95,90,85,75,65,55,40],
 gelUcret:[5000,15000,30000,60000,120000,250000,500000,1000000,2500000],
 tpKayip:20,                                              // başarısız geliştirmede gereken TP'nin yüzdesi
 fiyat:[[50,150],[150,350],[400,900],[1000,3000],[4000,10000],[15000,40000],[100000,250000]],
 satisCarpan:100,                                         // bütün balık satışlarının yüzdesi
 odul:{balik:84,cop:8,istiridye:4,malzeme:2.5,ozel:1.4,sandik:.1},
 inci:{bos:45,toz:25,beyaz:15,mavi:8,kirmizi:5,siyah:1.5,altin:.5},
 yem:{yem_hamur:{fiyat:25,sans:0,nadir:0},yem_solucan:{fiyat:75,sans:3,nadir:0},yem_karides:{fiyat:150,sans:5,nadir:10},yem_ozel:{fiyat:350,sans:7,nadir:20},yem_altin:{fiyat:1000,sans:10,nadir:40},yem_ejder:{fiyat:0,sans:12,nadir:75}},
 dukkan:{olta:3000,balik_ates:5000,balik_bicak:2500},
 etkinlik:{sans:0,nadir:0,tp:0},                          // balıkçılık etkinliği: + yüzde puan, + ağırlık %, + TP %
 yarisma:{gun:0,saat:20,dakika:0,sure:60,elle:0,odul:[[50000,30],[25000,15],[10000,5]]}, // pazar 20.00; ödül: akçe, Altın Yem
 sepet:500,
 kapali:[]                                                // panelden kapatılan türler
};
const BLK=JSON.parse(JSON.stringify(KD_BLK_VARS));
const BLK_NADIR=[['Sıradan','#ece7dc'],['Yaygın','#6fd46a'],['Değerli','#5aa9ff'],['Nadir','#b47aff'],['Çok Nadir','#ff9a3c'],['Efsanevi','#f3c240'],['Mitik','#ff4b3a']];
const BLK_BOLGE={yelkor:'Yelkor Nehri',sakura:'Tanyeli Suları',aygolu:'Ay Gölü',ayaz:'Ayaz Dağları'};
// kimlik, ad, nadirlik, en az kg, en çok kg, bölgeler, açıklama, gece çarpanı (varsa)
const BLK_BALIK=[
 ['hamsi','Hamsi',0,.02,.09,'aygolu','Sürü hâlinde gezen küçük tuzlu su balığı.'],
 ['istavrit','İstavrit',0,.08,.45,'aygolu','Sırtı yeşil parıltılı, hızlı yüzen kıyı balığı.'],
 ['dere','Dere Balığı',0,.05,.35,'yelkor,sakura','Taşlı, serin akıntılarda yaşar.'],
 ['kizilkanat','Kızılkanat',0,.10,.90,'yelkor,sakura','Kırmızı yüzgeçleriyle hemen tanınır.'],
 ['kucuk_sazan','Küçük Sazan',0,.20,1.20,'yelkor,sakura','Henüz büyümemiş genç sazan.'],
 ['gumus','Gümüş Balığı',0,.03,.18,'yelkor','İnce gövdesi suda gümüş bir çizgi gibi parlar.'],
 ['kaya','Kaya Balığı',0,.05,.40,'yelkor,aygolu','Taşların arasında saklanan iri başlı balık.'],
 ['kefal','Tatlısu Kefali',0,.25,2.10,'yelkor,sakura','Akıntıya karşı yüzmeyi seven güçlü balık.'],
 ['sazan','Sazan',1,.80,6.50,'yelkor','Irmağın dibinde dolaşan iri pullu balık.'],
 ['ot_sazani','Ot Sazanı',1,1.0,9.0,'yelkor,sakura','Su otlarıyla beslenen uzun gövdeli sazan.'],
 ['aynali','Aynalı Sazan',1,.90,8.20,'yelkor','Yanlarında ayna gibi parlayan iri pullar taşır.'],
 ['sudak','Sudak',1,.60,4.80,'yelkor','Dikenli sırtlı, keskin dişli avcı.'],
 ['tekir','Tekir',1,.10,.90,'aygolu','Çenesindeki iki bıyıkla dibi yoklar.'],
 ['palamut','Palamut',1,.60,4.20,'aygolu','Sırtında koyu çizgiler taşıyan göçmen balık.'],
 ['zargana','Zargana',1,.15,1.10,'aygolu','İğne gibi uzun gagalı, yeşilimsi balık.'],
 ['alabalik','Alabalık',1,.30,3.20,'yelkor,sakura','Soğuk suların benekli balığı.'],
 ['levrek','Levrek',2,.70,7.50,'aygolu','Beyaz eti çok sevilen gümüş renkli avcı.'],
 ['yayin','Yayın Balığı',2,3.0,38.0,'yelkor','Uzun bıyıklı, pulsuz ırmak devi.'],
 ['somon','Somon',2,1.8,14.0,'sakura','Doğduğu suya dönmek için şelale tırmanır.'],
 ['buyuk_sudak','Büyük Sudak',2,4.0,13.5,'yelkor','Sudakların yaşlısı ve en kurnazı.'],
 ['gokkusagi','Gökkuşağı Alabalığı',2,.50,5.60,'yelkor,sakura','Yanında pembe bir gökkuşağı şeridi taşır.'],
 ['turna','Turna Balığı',2,1.2,15.0,'yelkor','Ok gibi fırlayan sivri çeneli avcı.'],
 ['kadife','Kadife Balığı',2,.40,4.20,'yelkor','Kadife gibi yumuşak, zeytin yeşili derili.'],
 ['lufer','Lüfer',2,.50,6.80,'aygolu','Misina kesen dişleriyle ünlü savaşçı.'],
 ['altin_sudak','Altın Sudak',3,2.5,11.0,'yelkor','Pulları altın tozuna bulanmış gibi.'],
 ['gumus_sazan','Gümüş Sazan',3,3.0,18.0,'sakura','Parlak gümüş gövdeli, iri gözlü sazan.'],
 ['kizil_alabalik','Kızıl Alabalık',3,1.0,7.5,'yelkor,sakura','Sonbahar yaprağı gibi kızıl.'],
 ['gece_levregi','Gece Levreği',3,1.5,10.0,'aygolu','Yalnız karanlıkta kıyıya yaklaşır.',3],
 ['mavi_koi','Mavi Koi',3,1.0,8.0,'sakura','Buz mavisi sırtlı, zarif koi.'],
 ['sakura_koi','Sakura Koi',3,1.0,8.5,'sakura','Üzerinde kiraz çiçeği gibi pembe lekeler taşır.'],
 ['altin_koi','Altın Koi',4,2.0,12.0,'sakura','Uğur getirdiğine inanılan altın renkli koi.'],
 ['kristal_somon','Kristal Somon',4,3.0,16.0,'sakura','Gövdesi buz gibi saydam görünür.'],
 ['ay_isigi','Ay Işığı Balığı',4,1.0,6.5,'sakura,aygolu','Ay doğunca kendi ışığıyla parlar.',2.5],
 ['hayalet','Hayalet Sazan',4,3.5,20.0,'yelkor','Suda soluk bir gölge gibi görünür.',2.5],
 ['kor_yuzgeci','Kor Yüzgeci',4,1.5,9.0,'yelkor,aygolu','Yüzgeçleri köz gibi için için yanar.'],
 ['ejder_sazani','Ejderha Sazanı',5,12.0,48.0,'sakura','Şelaleyi aşınca ejderhaya dönüşeceği anlatılır.'],
 ['imparator_koi','İmparator Koi',5,8.0,30.0,'sakura','Saray göletlerinden kaçmış kutsal koi.'],
 ['goksel_fener','Göksel Fener Balığı',5,5.0,22.0,'aygolu','Alnındaki fener yıldız gibi parlar.',2],
 ['kadim_nehir','Kadim Nehir Balığı',5,20.0,80.0,'yelkor','Zırh gibi plakalı, ırmak kadar yaşlı.'],
 ['hukumdar','Denizlerin Hükümdarı',6,60.0,180.0,'yelkor,sakura,aygolu','Taçlı başı ve turkuaz pullarıyla suların efendisi.']
].map(([id,ad,n,a,b,yer,ac,gece])=>({id,ad,n,a,b,yer:yer.split(','),ac,gece:gece||1}));
// Harita açılınca BLK_BALIK'a taşınır; koleksiyon sayısına şimdilik girmez.
const BLK_ILERIDE=[['buz_alabaligi','Buz Alabalığı',2],['kar_somonu','Kar Somonu',3],['kristal_balik','Kristal Balık',4],['kuzey_isigi','Kuzey Işığı Balığı',5]].map(([id,ad,n])=>({id,ad,n,yer:['ayaz']}));
const BLK_ID=new Map(BLK_BALIK.map(b=>[b.id,b])),blkBalik=id=>BLK_ID.get(id)||null;
const BLK_OLTA=['Eski Bambu Olta','Sağlam Bambu Olta','Usta Çırak Oltası','Avcı Oltası','Gümüş Halka Oltası','Nehir Ustasının Oltası','Derin Su Oltası','Ay Işığı Oltası','Altın Ejder Oltası','Deniz Hükümdarının Oltası'];
const BLK_COP=['cop_cizme','cop_konserve','cop_olta','cop_odun','cop_kumas','cop_anahtar','cop_sise','cop_yosun'];
const BLK_MALZEME=[['kor_parca',30],['demir_cevher',28],['gumus_cevher',18],['altin_cevher',8],['kristal_parca',10],['upstone',6]];
const BLK_OZEL=[['istiridye',18],['balik_kese',20],['balik_tilsim',14],['balik_yuzuk',4],['su_kristali',14],['yem_nadir',14],['olta_tas',8],['batik_anahtar',4],['harita_parca',4]];
const BLK_DEGER={cop_cizme:12,cop_konserve:10,cop_olta:18,cop_odun:8,cop_kumas:8,cop_anahtar:15,cop_sise:10,cop_yosun:6,inci_toz:120,inci_beyaz:800,inci_mavi:1600,inci_kirmizi:2600,inci_siyah:9000,inci_altin:26000,kor_parca:350,demir_cevher:180,gumus_cevher:420,altin_cevher:1200,kristal_parca:700,su_kristali:900,balik_yuzuk:6000};
/* ---- kurallar ---- */
const blkTop=o=>Object.values(o).reduce((a,b)=>a+b,0);
function blkSec(list,r){const t=list.reduce((a,x)=>a+x[1],0);let q=r()*t;for(const [k,w] of list)if((q-=w)<0)return k;return list.at(-1)[0]}
const blkTurler=(bolge,kapali=BLK.kapali)=>BLK_BALIK.filter(b=>b.yer.includes(bolge)&&!kapali.includes(b.id));
// Nadirlik payları: olta, yem, tılsım ve etkinlik yalnız Nadir ve üstünü büyütür; sonra yeniden yüzde 100'e bölünür.
function blkPaylar(bolge,plus,ekNadir=0){const var_=new Set(blkTurler(bolge).map(b=>b.n)),k=BLK.nadirCarpan[plus]*(1+(ekNadir+BLK.etkinlik.nadir)/100),w=BLK.nadir.map((v,i)=>var_.has(i)?v*(i>=3?k:1):0),t=w.reduce((a,b)=>a+b,0)||1;return w.map(v=>100*v/t)}
function blkBalikSec(bolge,plus,ekNadir,gece,r=Math.random){const p=blkPaylar(bolge,plus,ekNadir);if(!p.some(v=>v>0))return null;const n=blkSec(p.map((v,i)=>[i,v]).filter(x=>x[1]>0),r);return blkBalik(blkSec(blkTurler(bolge).filter(b=>b.n===n).map(b=>[b.id,gece?b.gece:1]),r))}
const blkAgirlik=(b,r=Math.random)=>Math.max(1,Math.round(1000*(b.a+(b.b-b.a)*r()**2.2))); // gram; iri balık seyrek
function blkFiyat(b,gram){const [lo,hi]=BLK.fiyat[b.n],k=Math.max(0,Math.min(1,(gram/1000-b.a)/(b.b-b.a)));return Math.max(1,Math.round((lo+(hi-lo)*k)*BLK.satisCarpan/100))}
function blkZaman(t){const z=BLK.zaman;return t<z.erken?'erken':t<z.normal?'normal':t<=z.mukemmel?'mukemmel':t<=z.gec?'normal':'gec'}
function blkSans(plus,nadir,yem,zaman,ek=0){if(zaman==='erken'||zaman==='gec')return 0;const v=BLK.sans[plus]-BLK.ceza[nadir]+(BLK.yem[yem]?.sans||0)+(zaman==='mukemmel'?BLK.zaman.bonus:0)+ek+BLK.etkinlik.sans;return Math.max(BLK.sansEnAz,Math.min(BLK.sansEnCok,v))}
const blkOdulTuru=(r=Math.random)=>blkSec(Object.entries(BLK.odul),r);
const blkInci=(r=Math.random)=>blkSec(Object.entries(BLK.inci),r);
/* ---- olta ---- */
const blkOltaYeni=()=>({id:globalThis.crypto?.randomUUID?.()||String(Date.now()+Math.random()),tp:0,n:0,k:0,kg:0,kgB:'',nad:'',at:0});
function blkOltaTemiz(o){const s=v=>Number.isSafeInteger(v)&&v>0?Math.min(v,1e9):0,y=o&&typeof o==='object'?o:{};return {id:typeof y.id==='string'&&y.id.length<48?y.id:blkOltaYeni().id,tp:s(y.tp),n:s(y.n),k:s(y.k),kg:s(y.kg),kgB:blkBalik(y.kgB)?y.kgB:'',nad:blkBalik(y.nad)?y.nad:'',at:s(y.at)}}
const blkGerek=plus=>BLK.tpGerek[plus]??0;
const blkHazir=(plus,o)=>plus<9&&o.tp>=blkGerek(plus);
// TP yazar; bu yazımla geliştirmeye yeni hazır olduysa true döner. Fazla puan silinmez.
function blkTpVer(plus,o,tp){if(plus>=9||!(tp>0))return false;const h=blkHazir(plus,o);o.tp+=tp;return !h&&blkHazir(plus,o)}
function blkGelistir(it,ek=0,r=Math.random){const p=it.plus|0,o=it.o,g=blkGerek(p);if(p>=9||!blkHazir(p,o))return null;const ok=r()*100<Math.min(100,BLK.gelSans[p]+ek);if(ok){o.tp-=g;it.plus=p+1}else o.tp=Math.max(0,o.tp-Math.round(g*BLK.tpKayip/100));return ok}
/* ---- yemekler: aynı anda tek yemek etkisi ---- */
const BLK_YEMEK={
 ye_sazan:{n:'Izgara Sazan',k:['kucuk_sazan','sazan','ot_sazani','aynali','gumus_sazan','hayalet'],et:{hpp:3},t:600,d:'10 dakika maksimum HP +%3'},
 ye_levrek:{n:'Izgara Levrek',k:['levrek','gece_levregi'],et:{atkp:2},t:600,d:'10 dakika saldırı gücü +%2'},
 ye_somon:{n:'Izgara Somon',k:['somon','kristal_somon'],et:{mpp:5},t:600,d:'10 dakika maksimum SP +%5'},
 ye_sudak:{n:'Izgara Sudak',k:['sudak','buyuk_sudak','altin_sudak'],et:{defp:3},t:600,d:'10 dakika savunma +%3'},
 ye_alabalik:{n:'Izgara Alabalık',k:['alabalik','gokkusagi','kizil_alabalik'],et:{mspd:3},t:600,d:'10 dakika hareket hızı +%3'},
 ye_altinkoi:{n:'Izgara Altın Koi',k:['altin_koi'],et:{expb:5},t:900,d:'15 dakika deneyim kazanımı +%5'},
 ye_ejder:{n:'Izgara Ejderha Sazanı',k:['ejder_sazani'],et:{atkp:5,defp:5},t:1200,d:'20 dakika saldırı ve savunma +%5'}
};
const blkYemekOf=id=>Object.keys(BLK_YEMEK).find(k=>BLK_YEMEK[k].k.includes(id))||null;
/* ---- görevler ---- */
const BLK_GOREV=[
 {id:'blk1',name:'İlk Olta',d:'Balıkçı Ustası’ndan bir olta al ve 5 balık yakala.',h:{olta:1,balik:5},rw:{gold:2500,exp:0,mats:{yem_solucan:50}}},
 {id:'blk2',name:'Nehrin Bereketi',d:'25 Sazan yakala.',h:{sazan:25},rw:{gold:10000,exp:0,mats:{yem_ozel:100}}},
 {id:'blk3',name:'İnci Avcısı',d:'5 istiridye bul ve bir beyaz inci elde et.',h:{istiridye:5,inci_beyaz:1},rw:{gold:0,exp:0,mats:{balik_kese:1}}},
 {id:'blk4',name:'Usta Balıkçı',d:'Oltanı +5 yap ve 500 balık yakala.',h:{olta5:1,balik:500},rw:{gold:0,exp:0,mats:{},unvan:'Usta Balıkçı'}},
 {id:'blk5',name:'Efsanevi Avcı',d:'Bir efsanevi balık yakala.',h:{efsane:1},rw:{gold:0,exp:0,mats:{balik_sandik:1}}},
 {id:'blk6',name:'Denizlerin Efendisi',d:'Oltanı +9 yap ve bütün balık türlerini keşfet.',h:{olta9:1,tur:40},rw:{gold:0,exp:0,mats:{},unvan:'Denizlerin Efendisi',efekt:1}}
];
const BLK_KOL_ODUL=[[10,{gold:10000}],[20,{mats:{yem_altin:50}}],[30,{mats:{balik_sandik:1}}],[40,{unvan:'Denizlerin Kâşifi'}]];
/* ---- yarışma penceresi ---- */
// Verilen ana göre etkin ya da son yarışmanın başlangıcı ve bitişi (yerel saat). Elle başlatılmışsa o geçerlidir.
function blkYarisma(t=Date.now(),y=BLK.yarisma){if(y.elle>0&&t>=y.elle&&t<y.elle+y.sure*6e4)return {bas:y.elle,bit:y.elle+y.sure*6e4,acik:true};const d=new Date(t);d.setHours(y.saat,y.dakika,0,0);d.setDate(d.getDate()-((d.getDay()-y.gun+7)%7));if(d.getTime()>t)d.setDate(d.getDate()-7);let bas=d.getTime();if(y.elle>bas&&y.elle<t)bas=y.elle;const bit=bas+y.sure*6e4;return {bas,bit,acik:t>=bas&&t<bit}}
function blkSira(satirlar,tur){const f={agir:(a,b)=>b.kg-a.kg,cok:(a,b)=>b.n-a.n||b.kg-a.kg,nadir:(a,b)=>(blkBalik(b.nad)?.n??-1)-(blkBalik(a.nad)?.n??-1)||b.nadKg-a.nadKg}[tur];return satirlar.filter(s=>s.n>0).sort(f)}
