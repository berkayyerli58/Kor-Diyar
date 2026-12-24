/* =================== 70. SEVİYE ÖZEL SİLAH: MERKEZÎ DENGE TABLOSU ===================
   Oranlar, sınırlar, düşme şansları ve üretim tarifleri yalnız burada durur. Sayılar yüzde; aralıklar [alt, üst, ağırlık].
   Yönetim panelindeki "Özel Silah" sekmesi CFG.ozel üzerinden aynı tabloyu değiştirir. */
const KD_OZ_TIER=13,KD_OZ_ORT=[-30,60],KD_OZ_BEC=[-30,30];
const KD_OZ_VARS={
 tip:{ort:55,bec:40,den:5},
 ort:[[0,10,35],[11,20,30],[21,30,20],[31,40,10],[41,45,3.5],[46,50,1],[51,55,.4],[56,59,.09],[60,60,.01]],
 bec:[[0,5,35],[6,10,30],[11,15,20],[16,20,10],[21,24,3.5],[25,27,1],[28,29,.49],[30,30,.01]],
 // kader parşömeni düşme şansları (yüzde)
 kader:{kralice:12,haydut:3,kor:1.5,sandik:1,ayaz:8,kral:22,elit:.6,hakim:4},kutsal:{kralice:.5,kral:1.2},
 // üretim malzemeleri (yüzde)
 mal:{kralice_parca:100,kralice_muhur:20,kor_cekirdek:22,kor_cevher:35,kor_kristal:4,haydut_cevher:30,hakim_cevher:45,hakim_malzeme:22,ayaz_cevher:70,ayaz_kristal:14,kral_kristal:75,thormak_dis:100,grumar_cekirdek:100,mamut_dis:2.2,golem_cekirdek:2,sovalye_kristal:.9}};
// ana değer yükseldikçe karşı değer ağırlaşır: [ana, karşı]
const KD_OZ_BAG_ORT=[[0,0],[15,-4],[26,-8],[35,-12],[42,-16],[50,-21],[60,-27]],KD_OZ_BAG_BEC=[[0,0],[8,-5],[16,-10],[22,-18],[28,-25],[30,-30]];
const kdOzAra=(L,v)=>{for(let i=1;i<L.length;i++)if(v<=L[i][0]){const a=L[i-1],b=L[i];return a[1]+(b[1]-a[1])*(v-a[0])/(b[0]-a[0])}return L.at(-1)[1]};
const kdOzSec=(W,r)=>{let q=r()*W.reduce((a,w)=>a+Math.max(0,+w[2]||0),0),s=W[0];for(const w of W){if(!(w[2]>0))continue;s=w;if((q-=w[2])<0)break}return s[0]+Math.min(s[1]-s[0],Math.floor(r()*(s[1]-s[0]+1)))};
const kdOzKis=(v,L)=>Math.max(L[0],Math.min(L[1],Math.round(v)||0));
function kdOzAt(r=Math.random,A=KD_OZ_VARS){
 const t=A.tip,q=r()*(t.ort+t.bec+t.den),kay=()=>.9+.2*r();
 if(q<t.ort){const o=kdOzSec(A.ort,r);return [kdOzKis(o,KD_OZ_ORT),kdOzKis(kdOzAra(KD_OZ_BAG_ORT,o)*kay(),KD_OZ_BEC)]}
 if(q<t.ort+t.bec){const b=kdOzSec(A.bec,r);return [kdOzKis(kdOzAra(KD_OZ_BAG_BEC,b)*kay(),KD_OZ_ORT),kdOzKis(b,KD_OZ_BEC)]}
 return [5+Math.floor(r()*21),1+Math.floor(r()*10)]}
const kdOzMu=it=>it?.type==='silah'&&it.tier===KD_OZ_TIER&&!it.rod;
const kdOzDuz=os=>[kdOzKis(+os[0],KD_OZ_ORT),kdOzKis(+os[1],KD_OZ_BEC)];
// değer rengi ve adı: [alt sınır, renk, ad]
const KD_OZ_RENK_ORT=[[60,'son','Kusursuz'],[55,'palt','Olağanüstü'],[50,'alt','Efsanevi'],[45,'tur','Nadir'],[40,'mor','Çok değerli'],[30,'mavi','Değerli'],[20,'yes','İyi'],[1,'bey','Sıradan'],[0,'bey',''],[-99,'kir','']];
const KD_OZ_RENK_BEC=[[30,'son','Kusursuz'],[28,'alt','Efsanevi'],[25,'tur','Nadir'],[20,'mor','Çok değerli'],[15,'mavi','Değerli'],[10,'yes','İyi'],[1,'bey','Sıradan'],[0,'bey',''],[-99,'kir','']];
const kdOzRenk=(L,v)=>L.find(q=>v>=q[0]);
const kdOzNadir=os=>os[0]>=50||os[1]>=28; // bütün oyunculara duyurulur
/* Üretim: kay = tüketilen önceki eşya {kademe, en az artı}. Başarı kesindir. */
const KD_URETIM=[
 {id:'silah65',type:'silah',tier:12,kay:{tier:11,plus:5},need:{buzul_cekirdek:4,saf_kor:6,mamut_dis:3},gold:1500000},
 {id:'zirh65',type:'zirh',tier:12,kay:{tier:11,plus:5},need:{buzul_cekirdek:4,saf_kor:4,mamut_dis:4},gold:1300000},
 {id:'silah70',type:'silah',tier:13,kay:{tier:12,plus:7},need:{buzul_cekirdek:10,buz_kristal:5,orumcek_parca:5,inci_siyah:3,kader_muhur:1},gold:5000000},
 {id:'zirh70',type:'zirh',tier:13,kay:{tier:12,plus:7},need:{buzul_cekirdek:8,buz_kristal:5,orumcek_parca:4,saf_kor:6,kader_muhur:1},gold:4000000}];
