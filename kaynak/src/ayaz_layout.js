/* Ayaz Dağları — üçüncü haritanın tek kaynak yerleşim planı (Sv. 45–60). Doğu +x, güney +z, birim metre.
   Arazi üreticisi (node tools/sakura/terrain.mjs ayaz) ve oyun aynı veriyi okur. sakura_layout.js yardımcılarını kullanır. */
const AYW={half:800,cell:2,n:801,walk:738,ox:6000,hMin:-12,hSpan:345};
const AY_ZONES=[
 {id:'akhisar',name:'Akhisar',x:0,z:470,r:170,h:29,lvl:'Güvenli',min:0,max:0},
 {id:'cayir',name:'Karlı Çayırlar',x:340,z:530,r:160,h:26,lvl:'45–47',min:45,max:47},
 {id:'orman',name:'Beyaz Pençe Ormanı',x:545,z:185,r:155,h:42,lvl:'47–49',min:47,max:49},
 {id:'nehir',name:'Donmuş Nehir',x:150,z:135,r:145,h:24,lvl:'49–51',min:49,max:51},
 {id:'avci',name:'Terk Edilmiş Avcı Köyü',x:-450,z:430,r:135,h:35,lvl:'51–53',min:51,max:53},
 {id:'buzul',name:'Buzul Vadisi',x:-580,z:60,r:140,h:56,lvl:'53–55',min:53,max:55},
 {id:'mamut',name:'Mamut Ovası',x:-190,z:-140,r:175,h:48,lvl:'54–56',min:54,max:56},
 {id:'tapinak',name:'Kayıp Muhafızlar Tapınağı',x:-520,z:-390,r:130,h:86,lvl:'56–58',min:56,max:58},
 {id:'gecit',name:'Ölüm Geçidi',x:340,z:-300,r:140,h:96,lvl:'58–60',min:58,max:60},
 {id:'kale',name:'Buz Kralının Kalesi',x:0,z:-610,r:125,h:148,lvl:'60',min:60,max:60}];
const AY_BASE=[[-190,330,80,18],[0,350,60,26],[20,250,50,21],[640,450,90,40],[-280,620,120,20],[120,680,120,28],[-680,250,90,52],[430,-60,80,70],[620,-160,100,96],[-20,-380,90,92],[200,-120,80,60],[-330,170,70,30],[-680,-180,90,90],[620,-560,120,120],[-640,620,120,38]];
const AY_RIDGES=[ // [genişlik, yükseklik, noktalar]
 [78,96,[[250,350],[330,330],[420,260],[395,130],[360,60]]],[64,60,[[180,400],[230,340],[270,270]]],
 [80,104,[[-420,240],[-330,90],[-300,30]]],[70,80,[[-640,300],[-700,170],[-740,60]]],
 [84,120,[[30,-30],[140,-60],[270,-120],[400,-150]]],[76,104,[[640,60],[680,-80],[660,-220]]],
 [86,132,[[-380,-150],[-470,-200],[-540,-230]]],[90,128,[[-300,-330],[-200,-420],[-120,-470]]],
 [90,136,[[90,-400],[170,-420],[230,-370]]],[80,120,[[420,-430],[330,-540],[230,-640]]],[72,110,[[-240,-690],[-360,-620],[-470,-540]]],
 [58,56,[[-330,560],[-400,610],[-520,590]]],[54,50,[[190,640],[260,690],[370,700]]],[50,44,[[-60,40],[-140,60],[-200,110]]]];
// Donmuş akarsular: [x,z,buz seviyesi,yarı genişlik]. Dik düşüşler donmuş şelaledir.
const AY_RIVERS=[
 {id:'ana',name:'Donmuş Nehir',depth:1.2,pts:[[470,-90,78,7],[420,-30,74,8],[388,10,70,9],[372,28,52,10],[340,55,40,12],[280,95,30,14],[205,140,22.5,16],[120,190,20,16],[50,235,18.8,14],[-30,275,17.8,14],[-110,310,17.2,17]]},
 {id:'buzul',name:'Buzul Deresi',depth:1.1,pts:[[-690,-60,86,6],[-640,-30,76,7],[-600,0,62,9],[-560,30,54,10],[-500,80,44,9],[-440,140,34,9],[-370,205,26,10],[-300,262,19.4,11],[-250,300,17.2,14]]},
 {id:'cikis',name:'Göl Ayağı',depth:1.2,pts:[[-235,360,16.8,12],[-250,440,15.6,10],[-262,530,13.6,10],[-275,620,11,11],[-280,720,8,12],[-285,800,6,13]]}];
const AY_LAKES=[{id:'gol',name:'Ayna Gölü',x:-180,z:325,rx:98,rz:66,y:17,depth:2},{id:'kaynak',name:'Mamut Gölü',x:-120,z:-215,rx:46,rz:32,y:45,depth:1.4},{id:'tac',name:'Taç Gölü',x:90,z:-520,rx:30,rz:22,y:126,depth:1.2}];
const AY_ROADS=[
 {id:'meydan',t:'tas',w:4.4,pts:[[0,590],[0,540],[0,470],[0,410],[4,370]]},
 {id:'saray',t:'tas',w:3.6,pts:[[0,470],[50,462],[96,446],[118,430]]},
 {id:'carsi',t:'tas',w:3.4,pts:[[0,470],[-46,478],[-92,470],[-120,440],[-122,404]]},
 {id:'kuzey',t:'toprak',w:3,pts:[[4,370],[18,310],[40,240],[72,180],[110,130]]},
 {id:'dogu',t:'toprak',w:3,pts:[[0,540],[90,545],[200,540],[340,530]]},
 {id:'cayir_orman',t:'toprak',w:2.8,pts:[[340,530],[440,455],[510,340],[545,185]]},
 {id:'orman_gecit',t:'kaya',w:2.8,pts:[[545,185],[565,60],[530,-70],[440,-190],[340,-300]]},
 {id:'nehir_mamut',t:'toprak',w:2.8,pts:[[110,130],[50,60],[-50,-20],[-190,-140]]},
 {id:'nehir_orman',t:'orman',w:2.5,pts:[[110,130],[200,200],[300,215],[420,190],[545,185]]},
 {id:'bati',t:'toprak',w:3,pts:[[0,540],[-90,545],[-200,520],[-320,470],[-450,430]]},
 {id:'avci_buzul',t:'toprak',w:2.8,pts:[[-450,430],[-520,320],[-560,190],[-600,75]]},
 {id:'buzul_mamut',t:'kaya',w:2.8,pts:[[-600,75],[-500,20],[-400,-50],[-300,-110],[-190,-140]]},
 {id:'buzul_tapinak',t:'kaya',w:2.6,pts:[[-600,75],[-660,20],[-665,-90],[-630,-240],[-520,-390]]},
 {id:'tapinak_kale',t:'tas_yol',w:3,pts:[[-520,-390],[-400,-460],[-270,-560],[-130,-615],[0,-610]]},
 {id:'gecit_kale',t:'tas_yol',w:3.2,pts:[[340,-300],[330,-400],[240,-500],[130,-580],[0,-610]]},
 {id:'mamut_gecit',t:'toprak',w:2.8,pts:[[-190,-140],[-40,-200],[130,-250],[340,-300]]},
 {id:'mamut_tapinak',t:'patika',w:2.2,pts:[[-190,-140],[-290,-240],[-400,-310],[-520,-390]]},
 {id:'gizli',t:'patika',w:2,pts:[[545,185],[655,290],[675,430],[560,560],[430,590],[340,530]]},
 {id:'gol_yolu',t:'patika',w:2.2,pts:[[-122,404],[-190,405],[-250,400],[-340,370],[-450,430]]}];
const AY_PADS=[[0,480,40,22,29],[118,424,34,20,37],[-110,446,26,18,28],[-450,430,28,30],[-520,-390,42,30,86],[0,-615,58,32,148],[-190,-140,40,40],[340,-300,40,30],[545,185,26,30],[545,20,20,20]];
// [bölge, ad, seviye, x, z, yarıçap]
const AY_ARENAS=[['orman','Fenrag',50,610,90,22],['buzul','Grumar',55,-690,130,22],['mamut','Thormak',58,-250,-40,26],['kale','Aerkon, Buz Kralı',65,0,-650,30]];
const AY_RIVER_LINES=AY_RIVERS.map(r=>({...r,line:skSpline(r.pts,2)})),AY_ROAD_LINES=AY_ROADS.map(r=>({...r,line:skSpline(r.pts,2.5)}));
const AY_RIX=skIndex(AY_RIVER_LINES,34),AY_ROX=skIndex(AY_ROAD_LINES,22);
const ayRiverNear=(x,z)=>skNear(x,z,AY_RIVER_LINES,AY_RIX),ayRoadNear=(x,z)=>skNear(x,z,AY_ROAD_LINES,AY_ROX);
function ayLakeAt(x,z){for(const l of AY_LAKES){const q=Math.hypot((x-l.x)/l.rx,(z-l.z)/l.rz);if(q<1.35)return{l,q}}return null}
const AY_BRIDGES=skKopruler(AY_ROAD_LINES,AY_RIVER_LINES,(r,hw)=>r.t==='patika'||r.t==='orman'?'halat':r.t==='toprak'&&hw>13?'ahsap':'tas');
