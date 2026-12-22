/* Grafik seçenekleri: oyun içi ayarlar ve başlatıcı aynı listeyi kullanır (oyun/grafik.js bu dosyanın kopyasıdır). */
const KD_GFX_PRESETS={low:['Düşük','Eski bilgisayarlar için. En akıcı.'],medium:['Orta','Akıcı ve temiz görüntü.'],high:['Yüksek','Önerilen. Uzak gölge, ışık parlaması.'],ultra:['Ultra','Güneş huzmeleri, sık çimen, en uzak görüş.']};
// [anahtar, ad, [[değer, etiket]…], yeniden yükleme gerekir mi]
const KD_GFX_OPTIONS=[
 ['res','Çözünürlük',[[.6,'%60'],[.75,'%75'],[.9,'%90'],[1,'%100'],[1.25,'%125']],0],
 ['shadow','Gölge',[[0,'Kapalı'],[1,'Düşük'],[2,'Orta'],[3,'Yüksek'],[4,'Çok yüksek']],1],
 ['view','Görüş mesafesi',[[0,'Yakın'],[1,'Orta'],[2,'Uzak'],[3,'Çok uzak']],1],
 ['grass','Çimen',[[0,'Kapalı'],[1,'Az'],[2,'Orta'],[3,'Sık']],1],
 ['tree','Ağaç yoğunluğu',[[0,'Az'],[1,'Orta'],[2,'Tam']],1],
 ['fxq','Işık efektleri',[[0,'Kapalı'],[1,'Parlama'],[2,'Parlama ve huzme']],0],
 ['aa','Kenar yumuşatma',[[0,'Kapalı'],[1,'Açık']],1],
 ['auto','Kasınca kaliteyi düşür',[[0,'Kapalı'],[1,'Açık']],0]
];
const KD_GFX_BASE={
 low:{res:.75,shadow:1,view:0,grass:1,tree:0,fxq:0,aa:0,auto:1},
 medium:{res:1,shadow:2,view:1,grass:2,tree:1,fxq:0,aa:1,auto:0},
 high:{res:1,shadow:3,view:2,grass:2,tree:2,fxq:1,aa:1,auto:0},
 ultra:{res:1,shadow:4,view:3,grass:3,tree:2,fxq:2,aa:1,auto:0}
};
const kdGfxRead=()=>{let q='medium',o={};try{q=localStorage.getItem('kut_gfx')||q;o=JSON.parse(localStorage.getItem('kut_gx')||'{}')||{}}catch(_){}
 if(!KD_GFX_BASE[q])q='medium';const v={...KD_GFX_BASE[q]};for(const [k,,list] of KD_GFX_OPTIONS)if(list.some(x=>x[0]===o[k]))v[k]=o[k];return {preset:q,values:v}};
const kdGfxWrite=(preset,values)=>{const b=KD_GFX_BASE[preset],o={};for(const [k] of KD_GFX_OPTIONS)if(values[k]!==b[k])o[k]=values[k];try{localStorage.setItem('kut_gfx',preset);localStorage.setItem('kut_gx',JSON.stringify(o))}catch(_){}};
