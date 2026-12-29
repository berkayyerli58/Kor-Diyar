/* Yelkor'un özgün ana haritası. Tek bir topografya: plato, vadi,
   sırtlar, nehir yatağı, gerçek eğimli yollar. Başka oyun haritası kullanılmaz.
   Bu modül arazi ağı yapılmadan önce yüklenir; H_RAW bundan örnek alır. */
const SIZE=1400,HALF=SIZE/2,YELKOR_FOOTHILL_START=505,YELKOR_WALL_START=600,YELKOR_WALK_LIMIT=620;
// Playable woodland foothills rise gently before the high, closed outer ridge.
// The collision boundary is inside the steep skyline, not at the start of the forest.
function yelkorRim(x,z){
 const d=Math.max(Math.abs(x),Math.abs(z)),foot=sm((d-YELKOR_FOOTHILL_START)/(YELKOR_WALK_LIMIT-YELKOR_FOOTHILL_START)),wall=sm((d-YELKOR_WALL_START)/(HALF-YELKOR_WALL_START));
 const ridges=0.6+0.4*fbm(x*.017+17,z*.017-8,4);return 26*foot+wall*(34+64*ridges+20*Math.pow(Math.abs(Math.sin(x*.019+z*.015)),1.8))
}
const DG={x:40,z:262,r:30};
const VILLAGE={x:-70,z:30,r:118,h:39},BATTLE={x:310,z:-290,r:44},GATE={x:236,z:42};
const FALL_Z=-168,FALL_START=FALL_Z-32,FALL_END=FALL_Z+28;
const YELKOR_CASCADES=[[-197,-188,6.5],[-181,-172,6.0],[-163,-151,5.3]];
// The river is a continuous sequence of three rocky cascades, never a vertical dam.
function yelkorCascadeFactor(z){return sm((z-FALL_START+12)/12)*(1-sm((z-FALL_END)/12))}
function yelkorChannelScale(z){const f=yelkorCascadeFactor(z);return lerp(1,.62+.09*Math.sin(z*.27)+.035*Math.sin(z*.65),f)}

const riverX=z=>155+28*Math.sin(z*.008)+12*Math.sin(z*.021+.4);
function waterY(z){let y=19.2;for(const [a,b,drop] of YELKOR_CASCADES)y-=drop*sm((z-a)/(b-a));return y}
function riverBed(z){return waterY(z)-3.4}
const dVil=(x,z)=>Math.min(Math.hypot(x-VILLAGE.x,z-VILLAGE.z),Math.hypot(x-DG.x,z-DG.z)*1.6);
// Köy büyüyünce çevresi de dışarı kayar: eski sur çizgisi 94 m'den 111 m'ye çıkar,
// köyden 215 m sonrası (nehir, köprüler, uzak bölgeler) yerinde kalır.
const KD_TOWN_SCALE=1.18;
function yelkorOut(x,z){const dx=x-VILLAGE.x,dz=z-VILLAGE.z,d=Math.hypot(dx,dz);if(d<1||d>=215)return [x,z];const k=(d<=94?d*KD_TOWN_SCALE:lerp(94*KD_TOWN_SCALE,215,(d-94)/121))/d;return [VILLAGE.x+dx*k,VILLAGE.z+dz*k]}
const YELKOR_BRIDGES=[{z:31,half:25,w:4.2,y0:5.1,rise:2.8,ab:-4.5,ar:10.5},{z:-100,half:24,w:3.5,y0:5.1,rise:2.7,ab:-4.5,ar:10.5},{z:340,half:25,w:3.1,y0:5.1,rise:2.8,ab:-4.5,ar:10.5},{z:190,half:26,w:3.4,y0:5.1,rise:2.35,ab:-4.5,ar:10.5}].map(b=>({...b,cx:riverX(b.z)}));
// Shared physical rail dimensions: bridge and approach use one continuous collision band.
const YELKOR_RAIL_END=6,YELKOR_RAIL_IN=.68,YELKOR_RAIL_OUT=.9;
function yelkorBridgeRailBlocked(x,z){for(const b of YELKOR_BRIDGES){const a=Math.abs(x-b.cx),c=Math.abs(z-b.z);if(a<=b.half+YELKOR_RAIL_END&&c>=b.w-YELKOR_RAIL_IN&&c<=b.w+YELKOR_RAIL_OUT)return true}return false}
const YELKOR_DOCK={z:110,cx:riverX(110),inner:7,outer:33,w:2.6,y:5.1};
const YELKOR_LANDMARKS=[
 {id:'hisar',name:'Terk Edilmiş Hisar',x:-70,z:-363,h:30,r:26,approach:[-70,-340],lvl:'25–30'},
 {id:'tapinak',name:'Ay Işığı Tapınağı',x:396,z:140,h:23,r:25,approach:[368,134],lvl:'15–20'},
 {id:'magara',name:'Karanlık Geçit',x:-231,z:-246,h:39,r:20,approach:[-214,-228],lvl:'20–25'},
 {id:'iskele',name:'Gümüş Irmak İskelesi',x:YELKOR_DOCK.cx+33,z:110,h:5.1,r:0,approach:[YELKOR_DOCK.cx+33,110],lvl:'15–20'}
];
// Şafak Sırtı'ndan ırmağa bakış açık kalır: önündeki yamaca ağaç dikilmez.
const yelkorManzara=(x,z)=>x>71&&x<152&&Math.abs(z-8-(x-65)*.12)<7+(x-65)*.36;
const yelkorKaynakta=(x,z,m)=>{if(x<140||x>216||z>-40||z<-80)return false;const [s,q]=yelkorKaynakYer(x,z);return s>-6&&s<60&&q<6+m};
function yelkorReserved(x,z,m=0){return yelkorKaynakta(x,z,Math.min(m,3))||Math.hypot(x-YELKOR_SAFAK.x,z-YELKOR_SAFAK.z)<YELKOR_SAFAK.r+m+2||YELKOR_LANDMARKS.some(f=>Math.hypot(x-f.x,z-f.z)<f.r+m+8)||Math.abs(z-YELKOR_DOCK.z)<YELKOR_DOCK.w+m+5&&x>YELKOR_DOCK.cx-3&&x<YELKOR_DOCK.cx+YELKOR_DOCK.outer+m+6}
const yb=(i,s)=>[YELKOR_BRIDGES[i].cx+s*YELKOR_BRIDGES[i].half,YELKOR_BRIDGES[i].z,5.1];
const YELKOR_ROADS=[
 // front: slowly falling switchback from south gate, with an open meadow below
 {id:'front',width:4.8,blend:14,points:[[-70,30,42],[-70,124,42],[-70,139,40],[-83,164,32],[-112,188,24],[-137,219,16],[-144,250,11],[-135,288,8],[-104,321,7],[-80,345,7]]},
 // meadows: a broad loop, not a level road grid
 {id:'meadow',width:3.7,blend:10,points:[[-80,345,7],[-23,340,8],[32,355,7],[80,350,6],[103,340,5.8],yb(2,-1),yb(2,1),[220,340,7],[264,315,8],[320,290,10],[383,320,13]]},
 // eastern gate winding descent to the main stone bridge
 {id:'east',width:4.3,blend:13,points:[[-70,30,42],[22,30,42],[37,30,40],[58,43,31],[80,55,20],[106,43,11],yb(0,-1),yb(0,1),[226,31,7],[263,62,14],[300,106,21],[368,134,23]]},
 // northern gate ridge road, winding across the narrow second bridge
 {id:'north',width:3.6,blend:12,points:[[-70,30,42],[-70,-64,42],[-70,-82,41],[-48,-108,34],[-14,-137,25],[23,-149,17],[55,-139,12],[82,-114,8],yb(1,-1),yb(1,1),[206,-95,9],[245,-120,15],[286,-168,25]]},
 // western trail: narrow path between rocky slopes, opens into a high meadow
 {id:'west',width:2.7,blend:8,points:[[-70,30,42],[-162,30,42],[-183,29,40],[-215,12,34],[-234,-29,27],[-263,-62,20],[-296,-70,16],[-330,-49,15],[-370,-13,14],[-420,26,12]]},
 // path between the west highland and southern clearing
 {id:'westvalley',width:3.2,blend:9,points:[[-420,26,12],[-397,85,11],[-355,133,10],[-305,170,10],[-247,206,12],[-203,241,11],[-144,250,11]]},
 // north woodland trail: separate highland approach, not straight through a mountain
 {id:'forest',width:2.6,blend:9,points:[[-263,-62,20],[-270,-117,26],[-246,-167,33],[-208,-217,40],[-185,-273,36],[-123,-315,31],[-70,-340,30]]},
 {id:'eastvalley',width:3.5,blend:11,points:[[368,134,23],[355,183,17],[334,228,12],[320,290,10]]},
 {id:'mine',width:2.7,blend:10,points:[[-208,-217,40],[-214,-228,39]]},
 {id:'dock',width:2.6,blend:12,points:[[226,31,7],[231,67,8],[YELKOR_DOCK.cx+33,110,5.1]]},
 // Forks share the exact elevation of the junction on the trunk route.
 {id:'orchard',width:2.8,blend:12,points:[[-83,164,32],[-57,177,29],[-26,170,26],[8,149,24],[31,118,24],[44,81,28],[58,43,31]]},
 {id:'willow',width:3,blend:11,points:[[8,149,24],[38,175,18],[67,186,11],[101,190,6],yb(3,-1),yb(3,1),[223,190,7],[258,170,11],[280,137,16],[300,106,21]]},
 {id:'reed',width:2.7,blend:10,points:[[223,190,7],[242,222,9],[270,243,10],[307,244,11],[334,228,12]]},
 {id:'mill',width:2.8,blend:11,points:[[-112,188,24],[-153,183,23],[-186,154,24],[-206,111,26],[-216,74,31],[-215,12,34]]},
 {id:'pasture',width:2.7,blend:10,points:[[-186,154,24],[-207,182,19],[-247,206,12]]},
 {id:'hazel',width:2.8,blend:11,points:[[-234,-29,27],[-215,-63,30],[-174,-82,34],[-136,-99,35],[-89,-116,34],[-48,-108,34]]},
 {id:'pinefork',width:2.6,blend:10,points:[[-174,-82,34],[-163,-127,32],[-179,-171,35],[-208,-217,40]]},
 {id:'quarry',width:2.8,blend:11,points:[[-179,-171,35],[-142,-199,32],[-99,-202,29],[-51,-182,26],[-14,-137,25]]},
 {id:'birch',width:2.7,blend:12,points:[[58,43,31],[79,10,22],[84,-29,16],[70,-65,12],[82,-114,8]]},
 {id:'islet',width:2.6,blend:10,points:[[206,-95,9],[224,-59,10],[214,-16,8],[226,31,7]]},
 {id:'chestnut',width:2.7,blend:11,points:[[-270,-117,26],[-237,-131,30],[-209,-138,33],[-179,-171,35]]},
 {id:'southfold',width:2.8,blend:10,points:[[-137,219,16],[-101,247,13],[-63,261,11],[-40,292,9],[-23,340,8]]}
];
for(const r of YELKOR_ROADS)r.points=r.points.map(p=>{const [x,z]=yelkorOut(p[0],p[1]);return [x,z,p[2]>=42?VILLAGE.h:Math.min(p[2],Math.hypot(p[0]-VILLAGE.x,p[1]-VILLAGE.z)<135?VILLAGE.h-1:p[2])]});
// Karşı yamaçtaki kaynak: a başlangıç, b ırmak ağzı, bas basamak yerleri (m). Yatak arazide oyulur.
const YELKOR_KAYNAK={a:[205,-62],b:[151,-55],gen:3.4,bas:[7,18,29,40],L:Math.hypot(54,7),y0:18.2,y1:1.35};
const yelkorKaynakKay=s=>1.5*Math.sin(s*.13)+.6*Math.sin(s*.31+1);
function yelkorKaynakY(s){const K=YELKOR_KAYNAK,D=K.y0-K.y1-1.6;let y=K.y0;K.bas.forEach((b,i)=>y-=D*[.22,.28,.27,.23][i]*sm((s-b)/3.6));return y-1.6*sm(s/K.L)}
function yelkorKaynakYer(x,z){const K=YELKOR_KAYNAK,ux=(K.b[0]-K.a[0])/K.L,uz=(K.b[1]-K.a[1])/K.L,dx=x-K.a[0],dz=z-K.a[1],s=dx*ux+dz*uz;return [s,Math.abs(dz*ux-dx*uz-yelkorKaynakKay(clamp(s,0,K.L)))]}
// Şafak Sırtı: yeni karakterlerin başladığı taş meydan; kısa patikası doğu kapısının yoluna bağlanır.
const YELKOR_SAFAK={x:65,z:8,h:38,r:6.2,guven:15};
YELKOR_ROADS.push({id:'safak',width:1.7,blend:6,points:[[62.6,13,38],[59.4,19.5,38],YELKOR_ROADS.find(r=>r.id==='east').points[2].slice()]});
const PATHS=YELKOR_ROADS.map(r=>r.points.map(([x,z])=>[x,z]));
const YELKOR_SEGMENTS=YELKOR_ROADS.flatMap(r=>r.points.slice(1).map((b,i)=>{const a=r.points[i],dx=b[0]-a[0],dz=b[1]-a[1];return {a,b,dx,dz,l2:dx*dx+dz*dz,w:r.width,blend:r.blend,id:r.id,minX:Math.min(a[0],b[0])-r.blend-r.width,maxX:Math.max(a[0],b[0])+r.blend+r.width,minZ:Math.min(a[1],b[1])-r.blend-r.width,maxZ:Math.max(a[1],b[1])+r.blend+r.width}}));
// A bounded lookup for the many terrain and vegetation samples per frame.
const yelkorLanes=new Map();
for(const s of YELKOR_SEGMENTS){
 for(let i=Math.floor(s.minX/32);i<=Math.floor(s.maxX/32);i++)for(let j=Math.floor(s.minZ/32);j<=Math.floor(s.maxZ/32);j++){
  const k=i*128+j;if(!yelkorLanes.has(k))yelkorLanes.set(k,[]);yelkorLanes.get(k).push(s);
 }
}
const yelkorEmptyLanes=[];
function segDist(px,pz,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((px-a[0])*dx+(pz-a[1])*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(px-a[0]-dx*t,pz-a[1]-dz*t)}
// nearest segment, using squared distance to avoid a square root per segment.
function yelkorRoadAt(x,z,nearOnly=false){let best=Infinity,out=null,u=0;
 for(const s of (nearOnly?(yelkorLanes.get(Math.floor(x/32)*128+Math.floor(z/32))||yelkorEmptyLanes):YELKOR_SEGMENTS)){if(nearOnly&&(x<s.minX||x>s.maxX||z<s.minZ||z>s.maxZ))continue;const t=clamp(((x-s.a[0])*s.dx+(z-s.a[1])*s.dz)/s.l2,0,1),dx=x-s.a[0]-s.dx*t,dz=z-s.a[1]-s.dz*t,k=dx*dx+dz*dz;if(k<best){best=k;out=s;u=t}}
 return out?{d:Math.sqrt(best),w:out.w,blend:out.blend,h:lerp(out.a[2],out.b[2],u),id:out.id}:null}
function pathDist(x,z){return yelkorRoadAt(x,z)?.d??Infinity}
function yelkorRoadWeight(x,z){const r=yelkorRoadAt(x,z,true);if(!r)return 0;return 1-sm((r.d-r.w*.68)/(r.w*.58))}
function yelkorRoadClearance(x,z,margin=0){const r=yelkorRoadAt(x,z);return r?r.d>r.w+margin:true}
// Hand-authored macro elevation lattice: the low meadow basins are connected,
// mountain ridges have continuity and slopes before any small texture/noise.
// Irregular authored woodland silhouettes surrounding open play fields.
const YELKOR_GROVES=[
 {x:-112,z:212,rx:18,rz:35,n:15,pine:false},{x:-247,z:135,rx:25,rz:49,n:24,pine:false},
 {x:-107,z:-158,rx:40,rz:17,n:19,pine:true},{x:-205,z:-120,rx:18,rz:29,n:15,pine:true},
 {x:14,z:-60,rx:25,rz:42,n:23,pine:false},{x:70,z:134,rx:21,rz:31,n:15,pine:false},
 {x:298,z:185,rx:24,rz:28,n:19,pine:false},{x:-44,z:226,rx:40,rz:15,n:20,pine:false},
 {x:-178,z:171,rx:49,rz:64,n:25,pine:false},{x:-208,z:82,rx:31,rz:49,n:19,pine:false},
 {x:-324,z:-119,rx:56,rz:72,n:30,pine:true},{x:-166,z:-287,rx:60,rz:44,n:24,pine:true},
 {x:58,z:-225,rx:60,rz:65,n:30,pine:true},{x:271,z:-38,rx:53,rz:53,n:25,pine:false},
 {x:382,z:205,rx:40,rz:62,n:25,pine:false},{x:34,z:392,rx:78,rz:36,n:24,pine:false},
 // Open forest belts around the newly playable lower mountain flanks.
 {x:-555,z:-205,rx:35,rz:63,n:15,pine:true},{x:-546,z:185,rx:39,rz:70,n:15,pine:true},
 {x:-325,z:550,rx:72,rz:37,n:16,pine:true},{x:45,z:552,rx:56,rz:35,n:14,pine:true},
 {x:548,z:220,rx:36,rz:65,n:16,pine:true},{x:550,z:-230,rx:35,rz:62,n:15,pine:true},
 {x:258,z:-548,rx:65,rz:34,n:15,pine:true},{x:-263,z:-550,rx:66,rz:35,n:16,pine:true}
];
for(const g of YELKOR_GROVES)[g.x,g.z]=yelkorOut(g.x,g.z);
function yelkorBankWidth(cx,z,y,side){const f=yelkorCascadeFactor(z);for(let r=lerp(13,9.4,f);r<=34;r+=.35){if(H(cx+side*r,z)>=y+.10)return r+.5}return 34}
const YELKOR_LEVELS=[
 [106,100,77,66,57,82,106,126],
 [86,72,54,34,30,63,83,111],
 [77,48,38,31,22,51,67,98],
 [71,38,17,39,11,26,54,94],
 [68,37,13,25,8,13,35,94],
 [81,45,11,8,7,12,24,89],
 [96,62,31,14,10,28,63,111],
 [125,103,81,61,42,76,108,133]
];
function yelkorMacro(x,z){const fx=clamp((x+700)/200,0,6.99999),fz=clamp((z+700)/200,0,6.99999),ix=fx|0,iz=fz|0,tx=sm(fx-ix),tz=sm(fz-iz);return lerp(lerp(YELKOR_LEVELS[iz][ix],YELKOR_LEVELS[iz][ix+1],tx),lerp(YELKOR_LEVELS[iz+1][ix],YELKOR_LEVELS[iz+1][ix+1],tx),tz)}
// Connected, elongated ridge systems at the sides of valleys.
const YELKOR_RIDGES=[
 [[-560,-230],[-355,-268],84,35], [[-355,-268],[-310,-125],52,25],
 [[-290,35],[-245,110],43,25], [[-500,190],[-410,370],92,34],
 [[225,-370],[360,-240],80,39], [[430,-115],[510,200],96,48],
 [[370,420],[220,540],86,37], [[-280,470],[-120,520],76,29]
];
const YELKOR_FIELDS=[
 {name:'Elma Çayırı',lvl:'1–3',x:-43,z:162,rx:39,rz:27,h:29},
 {name:'Değirmen Düzü',lvl:'1–3',x:-194,z:119,rx:30,rz:37,h:28},
 {name:'Fındık Düzü',lvl:'1–3',x:-140,z:-88,rx:32,rz:25,h:35},
 {name:'Huş Çayırı',lvl:'1–3',x:61,z:-22,rx:30,rz:32,h:19},
 {name:'Sazlık Geçidi',lvl:'4–5',x:82,z:174,rx:42,rz:30,h:9},
 {name:'Kestane Oyuğu',lvl:'4–5',x:-213,z:-128,rx:36,rz:35,h:31},
 {name:'Taşçı Düzü',lvl:'4–5',x:-79,z:-187,rx:39,rz:27,h:27},
 {name:'Kızıl Vadi',lvl:'1–5',x:-145,z:320,rx:115,rz:100,h:9},
 {name:'Batı Çayırı',lvl:'5–10',x:-326,z:154,rx:90,rz:88,h:12},
 {name:'Söğüt Ovası',lvl:'15–20',x:300,z:270,rx:105,rz:89,h:12},
 {name:'Çam Geçidi',lvl:'10–15',x:-287,z:-142,rx:55,rz:78,h:29},
 {name:'Gümüş Kıyı',lvl:'15–20',x:230,z:100,rx:63,rz:80,h:10}
];
for(const f of YELKOR_FIELDS)[f.x,f.z]=yelkorOut(f.x,f.z);
function yelkorFieldAt(x,z){for(const f of YELKOR_FIELDS){if(((x-f.x)/f.rx)**2+((z-f.z)/f.rz)**2<1)return f}return null}
function H(x,z){
 // Preserve separately loaded second village and its highland area; no changes to its art.
 if(Math.abs(x)>HALF+10||Math.abs(z)>HALF+10)return 40;
 let h=yelkorMacro(x,z)+(fbm(x*.011+3,z*.011-7,4)-.46)*11+(fbm(x*.035,z*.035,3)-.44)*3.5;
 for(const [a,b,w,hi] of YELKOR_RIDGES){const t=1-sm(segDist(x,z,a,b)/w);if(t>0)h+=t*hi*(.78+.4*fbm(x*.024,z*.024,3))}
 // Broad, walkable basins rather than flat land with isolated hills.
 for(const f of YELKOR_FIELDS){const d=Math.sqrt(((x-f.x)/f.rx)**2+((z-f.z)/f.rz)**2);if(d<1.25)h=lerp(f.h+(fbm(x*.028,z*.028,3)-.3)*5,h,sm((d-.55)/.7))}
 for(const f of YELKOR_LANDMARKS){if(!f.r)continue;const d=Math.hypot(x-f.x,z-f.z);if(d<f.r+15)h=lerp(f.h,h,sm((d-f.r)/15))}
 const dv=Math.hypot(x-VILLAGE.x,z-VILLAGE.z);
 const edge=VILLAGE.r+3;
 if(dv<edge+100){
  const a=yelkorFieldAt(x,z);
  const pocket=a&&YELKOR_FIELDS.indexOf(a)<7?1-sm((Math.hypot((x-a.x)/a.rx,(z-a.z)/a.rz)-.48)/.52):0;
  h=lerp(VILLAGE.h,h,lerp(sm((dv-edge)/100),sm((dv-edge)/39),pocket));
 }
 const dDG=Math.hypot(x-DG.x,z-DG.z);if(dDG<DG.r+20)h=lerp(4,h,sm((dDG-DG.r-2)/18));
 // Low wooded spurs separate adjacent hunting pockets. The lane cut below
 // keeps saddles open and puts grass and feet on the same height surface.
 if(dv>edge+7&&dv<365){
  const lip=(a,b,c,d,w,n)=>n*(1-sm(segDist(x,z,yelkorOut(a,b),yelkorOut(c,d))/w));
  let relief=0;
  if(x<0&&z>0)relief=lip(-246,76,-262,151,31,9)+lip(-80,209,-22,229,29,10)+lip(-184,202,-150,226,22,7);
  if(x<0&&z<0)relief=lip(-143,-147,-72,-157,23,11)+lip(-210,-103,-208,-146,19,8);
  if(x>=0&&x<120)relief=lip(68,104,88,149,25,10)+lip(23,-67,49,-96,22,9);
  if(x>240)relief=lip(285,178,316,197,26,9);
  h+=relief*sm((dv-edge-7)/30);
 }
 // Wide valley around the river. Upstream water drops at the waterfall;
 // dry approaches flatten at the bridge decks without damming the channel.
 const rd=Math.abs(x-riverX(z));
 const level=waterY(z);
 if(rd<64)h=lerp(level+3.5,h,sm((rd-17)/47));
 const cascade=yelkorCascadeFactor(z),crd=rd/yelkorChannelScale(z);
 if(crd<28)h=lerp(riverBed(z),h,sm((crd-8)/20));
 // Natural uneven ledges are part of the terrain, not floating rock models.
 if(cascade>0&&rd<36){
  const dx=x-riverX(z),flank=sm((crd-11)/5)*(1-sm((rd-24)/12));
  const ledge=(1.1+1.6*fbm(x*.13,z*.13,3)+.75*Math.sin(z*.32+dx*.21))*flank*cascade;
  h+=Math.max(0,ledge);
 }

 const road=yelkorRoadAt(x,z,true);
 if(road&&rd>12&&road.d<road.w+road.blend){const riverBlend=sm((rd-12)/7),blend=(1-sm((road.d-road.w)/road.blend))*riverBlend;h=lerp(h,road.h,blend)}
 // River stays open under the arched decks; no road can become a ford.
 if(crd<13)h=Math.min(h,level-1.1);
 // Keep the channel clear of isolated pointy rock tops. Natural rock banks remain.
 // Broad dry stone-road aprons meet the deck at the same height on both banks.
 for(const b of YELKOR_BRIDGES){const a=Math.abs(x-b.cx),c=Math.abs(z-b.z);if(a<b.half-3||a>b.half+18||c>b.w+6)continue;
  const weight=sm((a-b.half+3)/3)*(1-sm((a-b.half-6)/12))*(1-sm((c-b.w-1)/5));h=lerp(h,b.y0-.035,weight);
 }
 // Close even the river outlets behind the mountain ridge at the map ends.
 if(x>142&&x<214&&z<-44&&z>-76){const [s,q]=yelkorKaynakYer(x,z),K=YELKOR_KAYNAK;if(s>-3&&q<11&&rd>13){const u=yelkorKaynakY(clamp(s,0,K.L)),t=(1-sm((q-3.4)/7))*sm((s+3)/3)*(1-sm((s-K.L+2)/6));h=lerp(h,u+.9*sm((q-3)/2.5)*(.7+.6*fbm(x*.21,z*.21,2)),t)}}
 {const d=Math.hypot(x-YELKOR_SAFAK.x,z-YELKOR_SAFAK.z);if(d<YELKOR_SAFAK.r+7)h=lerp(YELKOR_SAFAK.h,h,sm((d-YELKOR_SAFAK.r)/7))}
 const rim=yelkorRim(x,z);return Math.max(h+rim*.52,rim);
}
function yelkorLandName(x,z){if(Math.hypot(x-VILLAGE.x,z-VILLAGE.z)<=VILLAGE.r+1)return 'Yelkor · Kızıl Hisar';const l=YELKOR_LANDMARKS.find(f=>Math.hypot(x-f.x,z-f.z)<Math.max(12,f.r));if(l)return l.name;const f=yelkorFieldAt(x,z);if(f)return f.name;if(Math.abs(x-riverX(z))<38)return 'Gümüş Irmak';if(z>125&&z<255&&x<-60&&x>-220)return 'Hisar Yokuşu';if(x<-190&&z<25)return 'Çam Geçidi';return z<30?'Kuzey Sırtları':'Yelkor Vadisi'}
