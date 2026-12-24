/* Sakura İmparatorluğu — tek kaynak yerleşim planı. Arazi üreticisi (tools/sakura/terrain.mjs)
   ve oyun aynı veriyi okur. Yerel koordinat: doğu +x, güney +z, kuzey −z, birim metre. */
const SKW={half:800,cell:2,n:801,walk:738,ox:2000,hMin:-12,hSpan:300};
// Bölgeler: merkez, yarıçap, taban yüksekliği, seviye.
// Gülçan 25–45 arası kasılma bölgesidir; s: av noktası dizilişinin sabit tohumu
const SK_ZONES=[
 {id:'gulcan',name:'Tanyeli Şehri',x:0,z:240,r:215,h:21,lvl:'Güvenli',min:0,max:0},
 {id:'cayir',name:'Kiraz Çayırları',x:255,z:545,r:185,h:24,lvl:'25–29',min:25,max:29,s:25},
 {id:'bambu',name:'Bambu Ormanı',x:575,z:150,r:150,h:31,lvl:'30–34',min:30,max:34,s:28},
 {id:'kizil',name:'Kızıl Nehir',x:-430,z:395,r:165,h:11,lvl:'30–34',min:30,max:34,s:31},
 {id:'koy',name:'Terk Edilmiş Köy',x:-610,z:135,r:115,h:30,lvl:'35–38',min:35,max:38,s:34},
 {id:'sis',name:'Sisli Vadi',x:-560,z:-235,r:140,h:46,lvl:'35–39',min:35,max:39,s:36},
 {id:'tapinak',name:'Lanetli Tapınak',x:-270,z:-440,r:125,h:68,lvl:'40–43',min:40,max:43,s:38},
 {id:'mezar',name:'Samuray Mezarlığı',x:45,z:-575,r:135,h:80,lvl:'40–43',min:40,max:43,s:40},
 {id:'ejder',name:'Ejderha Geçidi',x:425,z:-350,r:145,h:84,lvl:'41–44',min:41,max:44,s:42},
 {id:'kale',name:'Kızıl Ay Kalesi',x:610,z:-610,r:115,h:118,lvl:'40–45',min:40,max:45,s:45}
];
// Ek taban noktaları: x,z,yarıçap,yükseklik
const SK_BASE=[[0,335,75,20],[-150,335,70,15],[0,190,60,35],[-62,95,56,50],[115,150,48,39],[-125,135,50,41],[150,-150,95,79],[-140,500,120,20],[-40,640,120,23],[340,265,85,42],[520,600,120,20],[-520,450,150,7],[-650,600,120,14],[560,-60,80,52],[-480,40,70,28],[-430,-420,60,60],[250,-500,70,84],[-60,-300,70,88],[690,420,90,26],[-300,215,70,17],[480,410,90,20]];
// Dağ sırtları: [genişlik, yükseklik, noktalar]
const SK_RIDGES=[
 [84,112,[[-372,92],[-300,42],[-205,-18],[-95,-58],[12,-52],[70,-66]]],
 [80,118,[[262,-62],[330,-30],[392,28],[432,82]]],
 [66,82,[[-320,-150],[-215,-225],[-150,-300]]],
 [70,92,[[-770,-20],[-690,-38],[-605,-52]]],
 [62,86,[[-398,-20],[-385,-110],[-392,-215],[-400,-318]]],
 [70,104,[[-770,-420],[-722,-300],[-716,-190],[-745,-90]]],
 [66,100,[[205,-330],[290,-262],[372,-182],[425,-92]]],
 [72,112,[[430,-520],[545,-432],[612,-330],[668,-210],[700,-90]]],
 [60,84,[[-120,-690],[-190,-620],[-175,-560]]],
 [60,96,[[215,-740],[250,-655],[330,-610],[420,-600]]],
 [54,52,[[90,-300],[150,-265],[215,-268]]],
 [56,44,[[452,-8],[440,70],[425,160]]],
 [50,34,[[30,735],[75,690],[150,690]]],
 [56,40,[[-330,640],[-270,600],[-245,560]]],
 [48,30,[[590,330],[640,300],[700,310]]]
];
// Kasılma bölgeleri ferah olsun: şehir arkasındaki iki sırt korunur, diğerleri alçak tepelere iner.
SK_RIDGES.forEach((r,i)=>{if(i===0||i===1)r[1]*=.82;else{r[0]*=.80;r[1]*=.34}});
// Akarsular: [x,z,su seviyesi,yarı genişlik]; sıra kaynaktan ağza. Dik düşüşler şelaledir.
const SK_RIVERS=[
 {id:'ana',name:'Gülçay',depth:2.7,pts:[[150,-150,76,16],[160,-92,76,9],[166,-62,75.6,12],[168,-52,74,14],[169,-43,42,15],[170,-30,39.6,15],[180,0,39,12],[212,48,33,8],[244,102,25,8],[242,158,18.5,8.5],[205,212,14.2,9.5],[140,250,12.6,11],[70,265,12,12],[0,266,11.6,12],[-78,264,11.1,12],[-158,280,10,12],[-232,302,8.6,12],[-296,312,7.2,12.5],[-372,340,5.6,13],[-442,388,5.1,15],[-505,428,5,22]]},
 {id:'lake_out',name:'Gölbaşı',depth:2,pts:[[-590,480,5,16],[-660,520,4.6,11],[-730,548,3.4,11],[-800,566,2,12]]},
 {id:'bambu',name:'Yeşim Deresi',depth:1.5,pts:[[612,-175,66,4],[604,-138,64,4.5],[600,-122,63,4.5],[598,-112,42,5.5],[592,-96,40.4,8],[572,-40,36,5],[588,30,31,5],[552,105,28,5.5],[530,180,25.6,5.5],[486,252,21,6],[430,322,17.4,6.5],[392,402,15.4,6.5],[416,486,13.6,7],[452,566,12.2,7],[440,660,10.4,7],[432,740,8,7],[430,800,6,7]]},
 {id:'sis',name:'Sisçay',depth:1.4,pts:[[-520,-372,56,3.5],[-478,-312,48,4],[-470,-302,42,4.5],[-476,-250,39,5],[-500,-160,36,5],[-478,-80,31,5],[-452,-10,25.4,5],[-420,70,20,5.5],[-408,150,15,6],[-380,232,10.6,6.5],[-352,300,6.9,8],[-340,326,6.3,9]]},
 {id:'yayla',name:'Turna Deresi',depth:1.2,pts:[[-10,-372,92,3],[45,-318,88,3.2],[60,-306,83,3.6],[98,-244,79.4,4],[132,-192,76.6,6],[145,-168,76,9]]}
];
const SK_LAKES=[{id:'golbasi',name:'Ay Gölü',x:-545,z:450,rx:92,rz:70,y:5,depth:5},{id:'turna',name:'Turna Gölü',x:150,z:-152,rx:58,rz:42,y:76,depth:5},{id:'nilufer',name:'Nilüfer Göleti',x:138,z:566,rx:30,rz:22,y:19.6,depth:2},{id:'saray',name:'Saray Göleti',x:84,z:116,rx:13,rz:9,y:41.6,depth:1}];
// Yollar: tür, yarı genişlik, noktalar. Yükseklik araziden yumuşatılıp eğim sınırıyla hesaplanır.
const SK_ROADS=[
 {id:'meydan',t:'tas',w:4.2,pts:[[0,336],[0,300],[0,266],[0,232],[0,205]]},
 {id:'saray',t:'tas',w:4.6,pts:[[0,205],[-14,186],[-34,164],[-50,142],[-61,120]]},
 {id:'carsi',t:'tas',w:3.6,pts:[[0,336],[-34,338],[-78,328],[-118,322],[-160,326],[-196,342]]},
 {id:'dogu_mah',t:'tas',w:3.2,pts:[[0,336],[40,332],[82,320],[120,306],[128,284],[126,254],[122,226],[112,196],[112,172]]},
 {id:'bati_mah',t:'tas',w:3.2,pts:[[-78,328],[-84,298],[-86,264],[-86,232],[-98,200],[-122,172],[-124,158]]},
 {id:'ust',t:'tas',w:3.2,pts:[[-124,158],[-82,186],[-40,200],[0,205],[46,198],[84,184],[112,172]]},
 {id:'selale',t:'patika',w:2.3,pts:[[112,172],[150,146],[172,112],[180,76],[150,40],[140,4]]},
 {id:'bati',t:'toprak',w:3,pts:[[-196,342],[-250,352],[-288,344],[-298,312],[-306,270],[-340,222],[-396,190],[-470,174],[-540,156],[-610,138]]},
 {id:'bati_ust',t:'patika',w:2.2,pts:[[-124,158],[-168,172],[-220,204],[-262,232],[-306,270]]},
 {id:'koy_sis',t:'toprak',w:2.8,pts:[[-610,138],[-590,72],[-540,22],[-510,-40],[-528,-110],[-556,-170],[-572,-235],[-566,-300],[-536,-352],[-480,-396],[-420,-420],[-340,-432],[-270,-428]]},
 {id:'tapinak_mezar',t:'toprak',w:2.8,pts:[[-270,-428],[-214,-478],[-140,-508],[-60,-540],[45,-560]]},
 {id:'mezar_ejder',t:'toprak',w:2.8,pts:[[45,-560],[130,-540],[215,-512],[290,-470],[352,-418],[405,-360]]},
 {id:'kale',t:'tas_yol',w:3.6,pts:[[405,-360],[452,-420],[500,-478],[548,-540],[586,-582],[612,-604]]},
 {id:'ejder_bambu',t:'kaya',w:2.8,pts:[[405,-360],[452,-300],[500,-232],[520,-160],[516,-90],[528,-20],[556,50],[590,110],[588,168]]},
 {id:'bambu_cayir',t:'orman',w:2.6,pts:[[588,168],[570,240],[520,292],[470,330],[420,352],[372,392],[330,452],[275,512]]},
 {id:'guney',t:'toprak',w:3.2,pts:[[40,332],[62,380],[110,428],[180,470],[275,512]]},
 {id:'cayir',t:'toprak',w:2.8,pts:[[275,512],[330,572],[400,606],[445,612],[520,600],[590,560],[620,480],[590,390],[560,320],[570,240]]},
 {id:'ciftlik',t:'toprak',w:2.6,pts:[[-34,338],[-62,392],[-92,446],[-120,520],[-90,590],[-20,634],[70,642],[140,622],[210,560],[275,512]]},
 {id:'gol',t:'orman',w:2.5,pts:[[-250,352],[-292,398],[-350,436],[-410,482],[-452,540],[-528,562],[-610,560],[-650,590]]},
 {id:'cay',t:'patika',w:2.2,pts:[[128,284],[166,294],[208,286],[252,280],[312,268],[352,300],[372,392]]},
 {id:'yayla',t:'patika',w:2.1,pts:[[140,4],[112,10],[86,-20],[104,-58],[96,-104],[84,-160],[70,-230],[22,-290],[-40,-330],[-46,-400],[-14,-470],[45,-560]]},
 {id:'sahil',t:'patika',w:2,pts:[[-288,344],[-318,356],[-326,376],[-292,398]]}
];
// Elle tasarlanmış düzlükler (teras/meydan): x,z,yarıçap,geçiş,yükseklik(boşsa arazi)
const SK_PADS=[[0,336,26,18,20.4],[-62,92,46,24,52],[112,148,20,20,38],[-130,134,21,20,41],[-610,138,24,30],[-270,-440,40,30,68],[45,-575,44,34,80],[610,-612,52,34,118],[425,-350,38,30],[-560,-235,34,30],[588,168,28,26],[-520,360,20,18,8.4],[140,4,8,10,41.5],[640,-430,18,16,122],[-640,-300,16,16],[330,-430,16,16]];
const SK_FARMS=[[-168,470,34,22,.18],[-205,528,34,20,.1],[-128,560,28,20,-.12],[20,566,34,24,.06],[-32,512,28,18,.2]]; // pirinç tarlaları x,z,hw,hd,dönüş
// Referans kompozisyonu: şelale solda, saray sağ yamaçta. Plan doğu-batı aynalanır.
for(const z of SK_ZONES)z.x=-z.x;for(const l of SK_LAKES)l.x=-l.x;for(const a of [SK_BASE,SK_PADS])for(const p of a)p[0]=-p[0];for(const f of SK_FARMS){f[0]=-f[0];f[4]=-f[4]}
for(const r of SK_RIDGES)for(const p of r[2])p[0]=-p[0];for(const a of [SK_RIVERS,SK_ROADS])for(const r of a)for(const p of r.pts)p[0]=-p[0];
const skS=t=>t<0?0:t>1?1:t*t*(3-2*t);
// Catmull-Rom örnekleme (tüm bileşenler)
function skSpline(pts,step){
 const out=[];
 for(let i=0;i<pts.length-1;i++){
  const a=pts[i-1]||pts[i],b=pts[i],c=pts[i+1],d=pts[i+2]||c,L=Math.hypot(c[0]-b[0],c[1]-b[1]),n=Math.max(1,Math.ceil(L/step));
  for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;out.push(b.map((v,j)=>j<2?.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3):b[j]+(c[j]-b[j])*t))}
 }
 out.push(pts[pts.length-1].slice());return out
}
const SK_RIVER_LINES=SK_RIVERS.map(r=>({...r,line:skSpline(r.pts,2)}));
const SK_ROAD_LINES=SK_ROADS.map(r=>({...r,line:skSpline(r.pts,2.5)}));
// En yakın akarsu noktası için 32 m'lik ızgara
function skIndex(lines,pad){
 const m=new Map();
 lines.forEach((r,ri)=>r.line.forEach((p,i)=>{
  const R=(p[3]||r.w||4)+pad;
  for(let a=Math.floor((p[0]-R)/32);a<=Math.floor((p[0]+R)/32);a++)for(let b=Math.floor((p[1]-R)/32);b<=Math.floor((p[1]+R)/32);b++){const k=a*512+b;let l=m.get(k);if(!l)m.set(k,l=[]);l.push(ri,i)}
 }));return m
}
const SK_RIX=skIndex(SK_RIVER_LINES,34),SK_ROX=skIndex(SK_ROAD_LINES,22);
function skNear(x,z,lines,idx){
 const l=idx.get(Math.floor(x/32)*512+Math.floor(z/32));if(!l)return null;
 let best=1e9,out=null;
 for(let k=0;k<l.length;k+=2){
  const r=lines[l[k]],i=l[k+1],a=r.line[i],b=r.line[i+1];if(!b)continue;
  const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
  const w=a[3]!==undefined?a[3]+(b[3]-a[3])*t:r.w,q=d-w;
  if(q<best){best=q;out={r,i,t,d,w,y:a[2]!==undefined?a[2]+(b[2]-a[2])*t:0}}
 }
 return out
}
const skRiverNear=(x,z)=>skNear(x,z,SK_RIVER_LINES,SK_RIX),skRoadNear=(x,z)=>skNear(x,z,SK_ROAD_LINES,SK_ROX);
function skLakeAt(x,z){for(const l of SK_LAKES){const q=Math.hypot((x-l.x)/l.rx,(z-l.z)/l.rz);if(q<1.35)return{l,q}}return null}
// Yol × akarsu kesişimleri köprüdür.
function skKopruler(yollar,sular,tur){
 const out=[];
 for(const r of yollar)for(let i=0;i<r.line.length-1;i++){
  const a=r.line[i],b=r.line[i+1];
  for(const w of sular)for(let j=0;j<w.line.length-1;j++){
   const c=w.line[j],d=w.line[j+1],ex=b[0]-a[0],ez=b[1]-a[1],fx=d[0]-c[0],fz=d[1]-c[1],den=ex*fz-ez*fx;if(Math.abs(den)<1e-9)continue;
   const t=((c[0]-a[0])*fz-(c[1]-a[1])*fx)/den,u=((c[0]-a[0])*ez-(c[1]-a[1])*ex)/den;
   if(t<0||t>=1||u<0||u>=1)continue;
   const x=a[0]+ex*t,z=a[1]+ez*t;if(out.some(q=>Math.hypot(q.x-x,q.z-z)<12))continue;
   const p=r.line[Math.max(0,i-3)],q=r.line[Math.min(r.line.length-1,i+4)],L=Math.hypot(q[0]-p[0],q[1]-p[1]),dx=(q[0]-p[0])/L,dz=(q[1]-p[1])/L,sin=Math.abs(dx*fz-dz*fx)/Math.hypot(fx,fz);
   const hw=c[3],half=hw/Math.max(.55,sin)+5.5,wl=c[2]+(d[2]-c[2])*u;
   out.push({x,z,dx,dz,half,w:Math.max(1.7,Math.min(3.1,r.w-.6)),y:wl+(hw>9?3:2.1),rise:hw>9?2.4:1,wl,road:r.id,river:w.id,kind:tur(r,hw)})
  }
 }
 return out
}
const SK_BRIDGES=skKopruler(SK_ROAD_LINES,SK_RIVER_LINES,r=>r.t==='tas'?'kirmizi':r.t==='toprak'||r.t==='kaya'||r.t==='tas_yol'?'tas':'ahsap');

// Yapılar: tip, x, z, yön (ön cephe açısı: 0 güney, π kuzey, π/2 doğu), renk tonu
const skPI=Math.PI;
const SK_BLD=[
 // orta mahalle: ışınlanma meydanı
 ['han',27,370,skPI+.42],['machiyaB',-4,374,skPI],['machiyaA',84,366,-1.25],['demirci',-29,356,skPI-.62],
 // alt mahalle: çarşı sokağı
 ['machiyaA',-52,320,.12],['machiyaC',-63,350,skPI-.05,.94],['machiyaB',-60,303,1.45,1.05],['machiyaA',-104,308,.0,1.04],['machiyaB',-97,339,skPI+.12],['machiyaC',-117,337,skPI],['kura',-131,307,-.05],['machiyaA',-137,341,skPI-.12,.9],['han',-160,347,skPI-.25],['kura',-181,357,skPI-.3],['ahir',-172,307,-.22],['minkaA',-190,310,-.25],['minkaA',-223,362,skPI-.25],['minkaB',-216,334,-.5,.95],
 // doğu mahallesi
 ['minkaA',62,309,.35],['machiyaC',70,339,skPI+.2],['minkaB',93,334,skPI+.35,1.05],['cayevi',98,298,.5],['machiyaB',146,300,-skPI/2-.05],['minkaA',143,322,skPI+.7,.95],['kule',160,276,-.8],
 // kuzey yaka: yamaç evleri
 ['minkaA',-22,226,.05],['minkaB',24,227,-.05],['minkaB',-56,226,-.1,.95],['degirmen',45,245.5,0],['machiyaA',58,222,.1],['minkaA',-108,222,1.25],['minkaA',98,218,-1.2,1.05],['minkaA',28,182,-.05],['minkaB',-66,170,.7],['minkaA',62,174,-.35],['sazev',-160,192,.6],['minkaA',-196,214,.5,.92],['sazev',146,182,-.9],
 // üst mahalle
 ['saray',-62,82,0],['tapinak',-131,124,0],['pagoda',113,143,0],['can',-162,116,.5],['cayevi',58,122,-.4],['kule',-103,70,.6],['kule',-21,70,-.6],
 // çiftlikler ve çay bahçesi
 ['sazev',-86,478,1.35],['sazev',-52,548,-1.7],['sazev',52,612,.1],['minkaA',-150,584,2.4],['kura',-140,498,.2],['sazev',300,298,skPI],['cayevi',330,262,.4],['minkaA',226,584,-2.2],['cayevi',122,568,1.2],['sazev',508,574,.4],
 // göl kıyısı balıkçıları
 ['minkaA',-500,366,.4],['sazev',-478,350,.2],['minkaB',-440,512,-2.4],['kura',-468,372,.3],
 // Turna Gölü seyir köşkü, bambu ibadethanesi
 ['cayevi',213,-168,-1.2],['cayevi',552,196,.8],
 // terk edilmiş köy
 ['harabeA',-588,116,-.5],['harabeB',-634,112,.8],['harabeC',-640,146,1.4],['harabeA',-604,170,skPI+.2],['harabeC',-558,112,-1.7],['harabeB',-566,186,-2.6],['harabeA',-660,178,1.9],['harabeC',-612,84,.2],['kule',-655,90,.6,.7],
 // lanetli tapınak, mezarlık, kale
 ['lanetli',-272,-464,0],['can',-306,-466,.7,.7],
 ['kale',618,-634,-.25],['burc',566,-622,.5],['burc',660,-588,-.6],['burc',648,-664,-.9]
];
for(const b of SK_BLD){b[1]=-b[1];b[3]=-b[3]}
const SK_FP={machiyaA:[8.9,8.1],machiyaB:[10.3,8.5],machiyaC:[7.5,9.1],minkaA:[8.5,8],minkaB:[11,7.6],sazev:[11.4,8.6],demirci:[10.8,8.8],kura:[7.4,9],ahir:[14.4,7],han:[15.6,10.6],cayevi:[7.4,7.6],tapinak:[27,23],pagoda:[13,13],saray:[72,42],can:[6.6,7],degirmen:[8.6,7.2],kule:[5.4,5.4],harabeA:[8.5,8],harabeB:[11.4,8.6],harabeC:[8.9,8.1],lanetli:[27,23],kale:[25,22],burc:[13,13]};
function skFoot(x,z,m=0,list=SK_BLD){for(const b of list){const f=SK_FP[b[0]],dx=x-b[1],dz=z-b[2],R=f[0]+f[1];if(Math.abs(dx)>R||Math.abs(dz)>R)continue;const c=Math.cos(b[3]),s=Math.sin(b[3]),u=dx*c-dz*s,v=dx*s+dz*c;if(Math.abs(u)<f[0]/2+m&&Math.abs(v)<f[1]/2+m)return b}return null}

// Ferah şehir: meydandaki yapılar geriye, sokak evleri yoldan biraz içeri çekilir.
for(const b of SK_BLD){
 const x=b[1],z=b[2],f=SK_FP[b[0]],d=Math.hypot(x,z-336);if(z<205||z>385||Math.abs(x)>235||b[0]==='degirmen')continue;
 let nx,nz,k;if(d<48){nx=x/d;nz=(z-336)/d;k=8}else{const g=skRoadNear(x,z);if(!g||g.d>24)continue;const a=g.r.line[g.i],q=g.r.line[g.i+1],px=a[0]+(q[0]-a[0])*g.t,pz=a[1]+(q[1]-a[1])*g.t;nx=(x-px)/(g.d||1);nz=(z-pz)/(g.d||1);k=3.2}
 for(;k>1;k-=1){const X=x+nx*k,Z=z+nz*k,R=Math.hypot(f[0],f[1])/2,w=skRiverNear(X,Z);if(w&&w.d<w.w+R+3)continue;
  if(SK_BLD.some(o=>o!==b&&Math.hypot(o[1]-X,o[2]-Z)<(Math.hypot(...SK_FP[o[0]])+R*2)/2-1.5&&Math.hypot(o[1]-X,o[2]-Z)<Math.hypot(o[1]-x,o[2]-z)))continue;
  const g=skRoadNear(X,Z);if(g&&g.d<g.w+Math.min(f[0],f[1])/2+1)continue;b[1]=X;b[2]=Z;break}
}
// Şehir dolgusu: çarşı ve mahalle yolları boyunca sokağa bakan ek evler; çakışma, su ve manzara denetlenir.
{const T=['machiyaA','machiyaC','machiyaB','minkaA','machiyaA','kura'],want={dogu_mah:1,carsi:1,ust:1,bati_mah:1};let k=0,n=0;
 for(const r of SK_ROAD_LINES){if(!want[r.id])continue;for(let i=6;i<r.line.length-6&&n<8;i+=3)for(const s of [1,-1]){const a=r.line[i-1],b=r.line[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L*s,nz=(b[0]-a[0])/L*s,t=T[k%T.length],f=SK_FP[t],o=r.w+f[1]/2+5.2,x=r.line[i][0]+nx*o,z=r.line[i][1]+nz*o,ry=Math.atan2(-nx,-nz);
  if(Math.hypot(x,z-336)<46||Math.hypot(x+25,z-322)<18||(Math.abs(x)<18&&z<320)||Math.hypot(x-62,z-92)<62||Math.hypot(x-131,z-124)<34||Math.hypot(x+113,z-143)<26||n>=8)continue;let ok=true;const c=Math.cos(ry),q=Math.sin(ry);
  for(const u of [-.5,0,.5])for(const v of [-.5,0,.5]){const px=x+u*f[0]*c+v*f[1]*q,pz=z-u*f[0]*q+v*f[1]*c,g=skRoadNear(px,pz),w=skRiverNear(px,pz);if((g&&g.d<g.w+1.6)||(w&&w.d<w.w+7)||skFoot(px,pz,6)){ok=false}}
  if(!ok)continue;SK_BLD.push([t,x,z,ry,.92+.14*((k*7)%5)/5]);k++;n++}}
}
