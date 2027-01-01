// Kor Diyar • one in-memory chat room. Runs as a SharedWorker or standalone Node 20+ relay.
'use strict';
const KD_HERDS=[
 [[1,2],[1,2],[3],[3],[1,2],[1,2],[3],[1,2],
  [1,1,1,1],[1,1,1,1],[1,1,1,1],[1,1,1,2],[2,2,2,2],[2,2,2,2],[2,2,2,2],[2,2,2,2],[2,3,3,3],[3,3,3,3],[3,3,3,3],[3,3,3,3]],
 [[4],[5],[5],[4],[4],[5],[5],[4]],
 [[7],[6,8],[6,8],[7],[7],[6,8],[6,8],[7]],
 [[10],[11],[9],[10],[10],[9],[11],[10]],
 [[12,13,14,15],[16],['14g'],[12,13,14,15],[12,13,14,15],['14g'],[16],[12,13,14,15]],
 [[17],[20],[18],[17],[18],[19],[20],[17],[17],[19]],
 [[21],[23],[22],[21],[25],[22],[23],[21],[25],[21],[21],[22],[22],[23],[23],[24],[25],[25],[25],[24],[23],[22],[24],[25]]
];
// Yaratık canı: kaynak/src/denge_veri.js içindeki "can" tablosuyla aynıdır; ikisi birlikte değişir (tests/denge-266).
const KD_CAN=[[1,130],[2,170],[3,220],[4,280],[5,340],[6,410],[7,480],[8,560],[9,650],[10,750],[15,1300],[20,1950],[25,2700],[30,3600],[35,4700],[40,6000],[45,7500],[50,9500],[55,11500],[60,14000],[65,17000],[70,20500]];
function kdCanOf(l){if(l<=1)return KD_CAN[0][1];const n=KD_CAN.length;let i=1;while(i<n-1&&l>KD_CAN[i][0])i++;const [a,b]=KD_CAN[i-1],[c,d]=KD_CAN[i];return Math.round(b*Math.pow(d/b,(l-a)/(c-a)))}
const kdTasCan=l=>Math.round(kdCanOf(l)*(8+Math.min(4,l*.1)));
// Elit doğuşu oyundaki kdElitZar ile aynı hesaptır: ortak saat ve nokta kimliği aynı sonucu verir.
const KD_ELIT={oran:2,ara:120,can:2.5};
function kdElitMi(key,t){const s=key+':'+Math.floor(t/1000/KD_ELIT.ara);let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,1540483477);h^=h>>>15;return (h>>>0)%10000<KD_ELIT.oran*100}
const KD_YOL_KAMP=[11,9,9,9,4,6,4],KD_YOL_ILK=KD_HERDS.map(h=>h.length);
KD_YOL_KAMP.forEach((n,b)=>{for(let i=0;i<n;i++)KD_HERDS[b].push(b?KD_HERDS[b][i%KD_YOL_ILK[b]]:[[1,1,1,2],[1,1,2,2],[2,2,2,3],[2,3,3,3]][Math.min(3,i>>1)])});
function kdHerdLevel(band,camp,slot){
 const pack=KD_HERDS[band]?.[camp];if(!pack)return null;
 // Her küme en çok dört hayvandır; bir kamp dört ayrı kümeden oluşur.
 const rare=[3,4,6,10,16,18,25][band],g=slot>>2;
 if(slot%8===7&&pack.includes(rare))return -[3,5,8,10,15,19,24][band];
 return pack[Math.min(pack.length-1,Math.floor(g*pack.length/4))];
}
// Karanlık Ağ Zindanı: oda numarasına göre [seviye, adet] (game_zindan.js ZN_MOBS ile aynı)
const KD_ZN=[[30,34],[32,32],[34,30],[36,28],[38,26],[40,26],[42,24],[44,22],[47,20],[50,14]];
// Kor Kulesi: kat → [yaratık seviyesi, patron seviyesi, patron can katı, yaratık can katı, adet] (src/kule_veri.js ile aynı)
const KD_KULE=[null,[40,42,10,1,20,1],[43,45,10,1,25,0],[46,48,7,1.1,15,0],[49,51,12,1.2,20,7],[52,54,13,1,25,0],[55,57,8,1.2,15,0],[58,60,15,1.05,20,3],[61,63,16,1.1,20,0],[64,66,14,1.15,15,0]];
// Her tırmanış ayrı bir kule kopyasıdır: kimliği anahtarın sonundadır (ku3_4@ab12cd) ve duruşla gelir (pose.ins)
const kdKuleIns=key=>/^ku/.test(key)?/@([a-z0-9]{6})$/.exec(key)?.[1]||'':null,kdAyniKule=(a,b)=>(a?.ins||'')===(b?.ins||'');
const KD_KULE_PAT=['','Zincirbaş','Kızılyele','Baş Cellat','Azhar','Kan Kanat','Örs Kıran','Bin Diş','Fener Taşıyan','Kor Yürek, Kulenin Efendisi'];
function kdKuleOf(key){key=String(key).replace(/^(ku[pt]?[1-9](?:_\d+)?)@[a-z0-9]{6}$/,'$1');let m=/^ku([1-9])_([0-9]|[12][0-9])$/.exec(key);if(m){const k=KD_KULE[m[1]];return +m[2]<k[4]?{can:Math.round(kdCanOf(k[0])*k[3]),sn:12,sur:18}:null}m=/^kup([1-9])$/.exec(key);if(m){const k=KD_KULE[m[1]];return {can:Math.round(kdCanOf(k[1])*k[2]),sn:150,sur:60,boss:m[1]==='9'?KD_KULE_PAT[9]:''}}m=/^kut([1-9])_([0-9])$/.exec(key);if(m){const k=KD_KULE[m[1]];return +m[2]<k[5]?{can:Math.round(kdCanOf(k[0])*7),sn:150,sur:60}:null}return null}
/* ---- Loncalar ----
   Sunucu yokken kalıcı kayıt üyelerin kendi karakter kaydında durur. Oda, gelen kopyaları birleştirir ve değişen hâlini üyelere yollar.
   Sayaçlar (katkı, yatırılan, çekilen) yalnız artar; depo eşyası kimliğiyle bir kez alınır. Bu yüzden kopyalar hangi sırayla gelirse gelsin sonuç aynıdır.
   Sunucuya geçince aynı kayıt sunucuda tutulacaktır. */
const KD_LON={lv:45,bedel:250000,enCok:20,rut:['Lider','Yardımcı','Subay','Üye'],gorev:[['av',300,'Yaratık avla'],['tas',10,'Kor Taşı kır'],['pat',3,'Patron yen'],['bal',20,'Balık yakala']],
 gerek:l=>l<=1?0:Math.round(800*Math.pow(l-1,1.8)),sv(x){let l=1;while(l<20&&x>=this.gerek(l+1))l++;return l},uye:l=>Math.min(30,10+2*(l-1)),goz:l=>Math.min(60,20+4*(l-1))};
const kdLonOz=s=>{let a=2166136261,b=5381;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c}return (a>>>0).toString(36)+(b>>>0).toString(36)};
const kdLonUye=u=>!!u&&u.gi>(u.ay||0);
const kdLonXp=G=>Object.values(G.u).reduce((a,u)=>a+u.kat,0),kdLonAkce=G=>Math.max(0,Object.values(G.u).reduce((a,u)=>a+u.yat-u.cek,0));
const kdLonGun=t=>Math.floor((t+10800000)/86400000);
function kdLonTemiz(G){
 const N=(v,m=1e12)=>Number.isFinite(v)&&v>0?Math.min(m,Math.floor(v)):0,Y=(v,n)=>typeof v==='string'?v.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/gu,' ').trim().slice(0,n):'',K=k=>/^[a-z0-9-]{4,40}$/i.test(k);
 if(!G||typeof G!=='object'||!K(G.id||'')||!Y(G.ad,18)||!G.u||typeof G.u!=='object')return null;const b=G.b||{},o={id:G.id,ad:Y(G.ad,18),kur:N(G.kur,1e14),r:N(G.r,1e9),b:{sub:[0,1,2].map(i=>b.sub?.[i]===0?0:1),duy:Y(b.duy,200),amb:[0,1,2].map(i=>N(b.amb?.[i],31)),yet:[0,1,2].map(i=>[N(b.yet?.[i]?.[0],1e9),b.yet?.[i]?.[1]?1:0]),t:N(b.t,1e14)},u:{},e:{},g:[]};
 for(const [k,u] of Object.entries(G.u).slice(0,120))if(K(k)&&u&&typeof u==='object')o.u[k]={ad:Y(u.ad,16),cls:/^[a-z]{3}$/.test(u.cls)?u.cls:'war',lv:Math.min(100,N(u.lv)),son:N(u.son,1e14),rt:[Math.min(3,N(u.rt?.[0])),N(u.rt?.[1],1e14)],kat:N(u.kat,1e9),yat:N(u.yat),cek:N(u.cek),cg:[N(u.cg?.[0],1e6),N(u.cg?.[1])],gk:[0,1,2,3,4].map(i=>N(u.gk?.[i],1e6)),gi:N(u.gi,1e14),ay:N(u.ay,1e14)};
 for(const [k,e] of Object.entries(G.e||{}).slice(0,400))if(K(k)&&e&&typeof e==='object')o.e[k]={d:e.al&&Date.now()-e.al[2]>864e5?'':typeof e.d==='string'&&e.d.length<=1600?e.d:'',ad:Y(e.ad,60),k:Y(e.k,16),t:N(e.t,1e14),al:Array.isArray(e.al)&&K(e.al[0]||'')?[e.al[0],Y(e.al[1],16),N(e.al[2],1e14)]:null};
 for(const q of (Array.isArray(G.g)?G.g:[]).slice(-60))if(Array.isArray(q)&&K(q[0]||''))o.g.push([q[0],N(q[1],1e14),Y(q[2],140)]);
 return Object.keys(o.u).length?o:null}
function kdLonBirles(A,B){
 const o=JSON.parse(JSON.stringify(A));if(B.b.t>o.b.t)o.b=B.b;if(B.kur&&B.kur<o.kur){o.kur=B.kur;o.ad=B.ad}
 for(const [k,v] of Object.entries(B.u)){const u=o.u[k];if(!u){o.u[k]=v;continue}
  if(v.son>u.son){u.ad=v.ad;u.cls=v.cls;u.lv=v.lv;u.son=v.son}if(v.rt[1]>u.rt[1])u.rt=v.rt;for(const s of ['kat','yat','cek','gi','ay'])u[s]=Math.max(u[s],v[s]);
  for(const s of ['cg','gk'])u[s]=v[s][0]>u[s][0]?v[s]:v[s][0]<u[s][0]?u[s]:u[s].map((x,i)=>Math.max(x,v[s][i]))}
 for(const [k,v] of Object.entries(B.e)){const e=o.e[k];if(!e)o.e[k]=v;else if(v.al&&(!e.al||v.al[2]<e.al[2])){e.al=v.al;e.d=v.d||e.d}}
 const g=new Map([...o.g,...B.g].map(q=>[q[0],q]));o.g=[...g.values()].sort((a,b)=>a[1]-b[1]).slice(-60);o.r=Math.max(A.r,B.r)+1;
 // Eşitlemede iki lider kalırsa son atanan geçerlidir.
 const L=Object.values(o.u).filter(u=>kdLonUye(u)&&u.rt[0]===0).sort((a,b)=>b.rt[1]-a.rt[1]);for(const u of L.slice(1))u.rt=[1,u.rt[1]];return o}
const KD_GRUP_BONUS=[0,0,10,15,20,25,25,25,25];
function makeRoom(clock=Date.now,han=null){
 const players=new Map(),history=[];
 let seq=0;
 const clean=(v,n)=>typeof v==='string'?v.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/gu,' ').replace(/\s+/gu,' ').trim().slice(0,n):'';
 // Cooperative rooms share a short-lived encounter, never local account data.
 const chiefs=['Vadi Geyiği','Koca Bozayı','Orman Bozayısı','Hudut Domuzu','Yelkor’un Koca Ayısı'];
 const SK_ROL={27:.8,28:.85,'28b':.85,29:1.8,31:.8,32:1.4,33:1.5,'33b':1.6,34:1.8,36:.8,37:.85,'37b':.85,38:1.5,39:1.8,'40b':1.2,41:.8,'41b':.8,43:1.6,44:1.6,'44b':1.7,45:1.9};
 const gulcan=['Kancalı Gorak','Dağ Gövdeli Daigo','Sis Efendisi Kuro','Ejder General Ryuzen'];
 // Ayaz Dağları: src/ayaz_mob.js AY_MOB ve AY_PATRON ile aynı değerler
 const AY_ROL={45:.8,46:1,47:1,48:1.8,49:.95,50:1.6,51:1,52:1.4,53:.85,54:1.6,55:1.4,56:2.2,57:1.9,58:1,59:1.2,60:1.8,'46b':1.3,'47b':1.5,'48b':1.6,'50b':1.7,'52b':2,'53b':2.1,'54b':2.4,'56b':2.8,'60b':3};
 const ayazP=[['Fenrag',50,12,1200],['Grumar',55,14,1500],['Thormak',58,17,1800],['Aerkon, Buz Kralı',65,22,3600]];
 let report=null;
 function news(body,t){report={id:crypto.randomUUID(),body,until:t+30000}}
 const fights=new Map(),elitBiten=new Map();
 const tas=new Map();let tasV=0;// kesilme sayıları: metnin sıradaki yeri (game_tas.js)
 const tasArt=(k,n)=>{const e=tas.get(k)||0;if(n>e&&(e||tas.size<300)){tas.set(k,n);tasV+=n-e}};
 const inWorld=(v,t)=>v.pose&&t-v.poseAt<4000;
 const near=(a,b,d)=>Math.hypot(a.x-b.x,a.z-b.z)<=d;
 // Gönderenin güncel konumu, isteği değerlendirilmeden önce işlenir.
 function konum(p,msg,t){
  const s=msg.pose;
  if(!s||!['war','mag','spi','nin','asn'].includes(s.cls)||![s.x,s.z,s.face].every(Number.isFinite)||Math.max(Math.abs(s.x),Math.abs(s.z))>8200){
   p.pose=null;return false;
  }
  if(!p.pose||Math.hypot(p.pose.x-s.x,p.pose.z-s.z)>.5||s.destek)p.kipir=t;if(s.destek&&p.party)p.katki=t;
  p.pose={ins:typeof s.ins==='string'&&/^[a-z0-9]{6}$/.test(s.ins)?s.ins:'',mp:Number.isFinite(s.mp)?Math.min(1,Math.max(0,s.mp)):1,bf:Array.isArray(s.bf)?s.bf.slice(0,6).filter(k=>typeof k==='string'&&/^[a-z]{2,12}$/i.test(k)):[],hp:Number.isFinite(s.hp)?Math.min(1,Math.max(0,s.hp)):1,x:s.x,z:s.z,face:s.face,cls:s.cls,title:clean(s.title,28),gear:Array.isArray(s.gear)?s.gear.slice(0,5).map(n=>clean(n,48)):[],gm:p.canShowGM&&s.showGM===true,lvl:Number.isInteger(s.lvl)&&s.lvl>=1&&s.lvl<=100?s.lvl:null,dead:!!s.dead,clip:typeof s.clip==='string'?s.clip.slice(0,60):'idle'};
  p.forced=!!s.forced;
  p.power=Math.max(1,Math.min(1e6,Number(s.atk)||1));
  p.interval=Math.max(120,Math.min(1200,Number(s.interval)||530));
  p.poseAt=t;return true;
 }
 function world(p,msg,t){
  const s=msg.pose;if(!konum(p,msg,t))return null;
  const peers=[...players.values()].filter(v=>v!==p&&!v.hidden&&inWorld(v,t)&&near(v.pose,s,145)&&kdAyniKule(v.pose,p.pose))
   .sort((a,b)=>Math.hypot(a.pose.x-s.x,a.pose.z-s.z)-Math.hypot(b.pose.x-s.x,b.pose.z-s.z)).slice(0,s.z< -1600?49:8)
   .map(v=>({id:v.id,name:v.name,...v.pose,party:!!p.party&&v.party===p.party,guild:v.guild?.name||''}));
  if(msg.tas&&typeof msg.tas==='object')for(const [k,n] of Object.entries(msg.tas).slice(0,300))if(/^(kor\d{1,2}[abc]?|skm\d\d_\d{1,2}|aym\d\d_\d{1,2})$/.test(k)&&Number.isSafeInteger(n)&&n>0&&n<1e6)tasArt(k,n);
  for(const [key,f] of fights)if(f.until<=t){if(f.boss&&!f.hp)news(f.boss+' yeniden doğdu!',t);fights.delete(key)}
  if(!s.dead&&Array.isArray(msg.hits)&&msg.hits.length){
   p.budget=Math.min(40,(p.budget??40)+(t-(p.budgetAt??t))*.025);p.budgetAt=t;
   for(const h of msg.hits.slice(0,12)){
    if(p.budget<1)break;p.budget--;
    if(!h||typeof h.key!=='string'||![h.x,h.z,h.damage].every(Number.isFinite)||!near(h,s,30)||!Number.isSafeInteger(h.damage)||h.damage<1)continue;
    const match=/^hunt_([0-6])_([0-9]{1,2})_([0-9]|1[0-5])$/.exec(h.key);
    const mt=/^(?:skm(2[5-9]|3[0-9]|4[0-5])_([0-9]|[1-6][0-9])|aym(45|50|55|60|65)_([0-9]|[12][0-9]|3[0-3]))$/.exec(h.key),ms=mt&&+(mt[1]||mt[3]),stone=mt?[kdTasCan(ms),ms===65?900:180]:/^kor([1-5][abc]?|[67]|(8|9|10|11)[abc]?|1[2-4])$/.test(h.key)?(q=>[kdTasCan(q[0]),q[1]])([[5,60],[10,90],[20,120],[15,105],[25,120],[25,150],[30,150],[3,45],[8,75],[13,95],[18,115],[32,150],[40,150],[42,150]][parseInt(h.key.slice(3),10)-1]):null;
    const bi=/^chief[0-4]$/.test(h.key)?Number(h.key[5]):-1,gb=/^skr_[0-3]$/.test(h.key)?+h.key[4]:-1,ap=/^ayr_[0-3]$/.test(h.key)?ayazP[+h.key[4]]:null,ay=/^ay(4[5-9]|5[0-9]|60)(b?)(h?)_[0-9]{1,4}$/.exec(h.key);
    const sakura=/^sk(2[5-9]|3[0-9]|4[0-5])(b?)(f?)_[0-9]{1,4}$/.exec(h.key);
    const zn=/^zr([1-9]|10)_([0-9]|[12][0-9]|3[0-3])$/.exec(h.key),zt=zn&&+zn[2]<KD_ZN[zn[1]-1][1]?KD_ZN[zn[1]-1][0]:/^zrk_[0-5]$/.test(h.key)?30:0,kral=h.key==='zrq',ku=kdKuleOf(h.key);
    const kin=/^kg_kor([1-5][abc]?|[67]|(8|9|10|11)[abc]?|1[2-4])_[1-3]_[0-7]$|^kg_skm(2[5-9]|3[0-9]|4[0-5])_([0-9]|[1-6][0-9])_[1-3]_[0-7]$|^kg_aym(45|50|55|60|65)_([0-9]|[12][0-9]|3[0-3])_[1-3]_[0-7]$/.test(h.key)&&Number.isSafeInteger(h.hp)&&h.hp>0?Math.min(h.hp,60000):0;
    if(!match&&!stone&&!sakura&&!ay&&!ap&&!zt&&!kral&&!kin&&!ku&&bi<0&&gb<0||ku&&kdKuleIns(h.key)!==p.pose.ins)continue;
    const herd=match&&kdHerdLevel(+match[1],+match[2],+match[3]);
    if(match&&herd==null)continue;
    const lvl=ap?ap[1]:ay?+ay[1]:gb>=0?30+gb*5:bi>=0?(bi+1)*5:stone||kin||ku?0:sakura?+sakura[1]:zt?zt:kral?50:Math.abs(parseInt(herd,10));
    let f=fights.get(h.key);
    const pencere=Math.floor(t/1000/KD_ELIT.ara),elit=!f&&lvl>=3&&/^hunt_\d_\d+_\d+$|^sk(2[5-9]|3\d|4[0-5])b?_\d+$|^ay(4[5-9]|5\d|60)b?_\d+$/.test(h.key)&&elitBiten.get(h.key)!==pencere&&kdElitMi(h.key,t);
    if(!f){
     if(fights.size>=600)continue;
     f={key:h.key,elit,boss:ku?ku.boss:ap?ap[0]:kral?'Altın Kraliçe Arkhelya':gb>=0?gulcan[gb]:chiefs[bi],damage:new Map(),hp:kin||ku?.can||Math.round(stone?.[0]??(ap?ap[2]:ay?(AY_ROL[ay[1]+ay[2]]||1)*(ay[3]?6:1):gb>=0?15:sakura?(SK_ROL[sakura[1]+sakura[2]]||1)*(sakura[3]?2:1):bi>=0?10:kral?10:zt===50?2.2:1)*kdCanOf(lvl)*(elit?KD_ELIT.can:1)),x:h.x,z:h.z,contributors:new Set(),owner:p.id};
     fights.set(h.key,f);
    }
    if(!f.hp||!near(f,h,32))continue;
    const tavan=Math.max(5000,Math.min(40000,p.power*14));// tek vuruşun üst sınırı oyuncunun saldırı gücüne bağlıdır
    if(f.boss)f.damage.set(p.id,{name:p.name,d:(f.damage.get(p.id)?.d||0)+Math.min(h.damage,tavan,f.hp)});
    f.hp=Math.max(0,f.hp-Math.min(h.damage,tavan));f.contributors.add(p.id);p.katki=t;
    if(!f.hp){
     if(stone){f.tas=1;tasArt(h.key,(tas.get(h.key)||0)+1)}
     if(f.elit){elitBiten.set(h.key,pencere);if(elitBiten.size>400)elitBiten.delete(elitBiten.keys().next().value)}
     if(f.boss)news(f.boss+' yenildi · '+[...f.damage.values()].sort((a,b)=>b.d-a.d).slice(0,3).map((v,i)=>(i+1)+'. '+v.name+' '+v.d).join(' · '),t);
     f.shares=new Map();
     for(const g of new Set([...players.values()].map(v=>v.party).filter(Boolean))){
      if(![...g.members].some(id=>f.contributors.has(id)))continue;
      const list=[...g.members].map(find).filter(v=>v&&inWorld(v,t)&&!v.pose.dead&&near(v.pose,f,35)&&kdAyniKule(v.pose,p.pose)&&(f.contributors.has(v.id)||t-(v.katki||0)<30000&&t-(v.kipir||0)<90000));if(list.length<2)continue;
      // Bonus toplam havuza bir kez eklenir; havuz üyeler arasında bölünür, kimseye ayrıca tam TP verilmez.
      const pool=1+KD_GRUP_BONUS[Math.min(8,list.length)]/100,sum=list.reduce((a,v)=>a+(v.pose.lvl||1),0);
      for(const v of list)f.shares.set(v.id,{s:Math.round(1000*pool*(g.share==='eq'?1/list.length:(v.pose.lvl||1)/sum))/1000,own:f.contributors.has(v.id)});
     }
    }
    f.until=t+(f.hp?ku?ku.sur*1000:18000:(ku?.sn??ap?.[3]??(ay?.[3]?600:null)??[900,1200,1500,1800][gb]??[900,1800,2700,3600,7200][bi]??stone?.[1]??(kin?20:kral?900:zt===50?30:12+lvl%5))*1000);
   }
  }
  const state=[];
  for(const f of fights.values()){
   const ki=kdKuleIns(f.key);if(ki!==null&&ki!==p.pose.ins)continue;
   if(!f.boss&&!(f.tas&&!f.hp)&&!near(s,f,125))continue;
   if(f.hp){
    const owner=[...players.values()].find(v=>v.id===f.owner);
    if(!owner||!inWorld(owner,t)||owner.pose.dead||!near(owner.pose,f,40))f.owner=p.id;
    const point=f.owner===p.id&&Array.isArray(msg.units)&&msg.units.find(u=>u?.key===f.key);
    if(point&&Number.isFinite(point.x)&&Number.isFinite(point.z)&&near(point,s,40)&&near(point,f,6)){f.x=point.x;f.z=point.z}
   }
   const credit=!f.hp&&f.contributors.delete(p.id),part=!f.hp&&f.shares?.get(p.id);if(part)f.shares.delete(p.id);
   state.push({...(part?{share:part.s,own:part.own}:{}),key:f.key,hp:f.hp,x:f.x,z:f.z,lead:f.owner===p.id,remaining:f.until-t,credit});
  }
  return {time:t,peers,state,tasV,...(msg.tasV!==tasV&&Number.isFinite(msg.tasV)?{tas:Object.fromEntries(tas)}:{})};
 }
 const find=id=>[...players.values()].find(v=>v.id===id);
 let notice=null,eventUntil=0;
 const loncalar=new Map(),savas=new Map(),lonU=p=>loncalar.get(p.guild?.id)?.u[p.lh],lonSay=G=>Object.values(G.u).filter(kdLonUye).length;
 const lonDeg=(G,t,not)=>{G.r++;G.bt=t;if(not){G.g.push([crypto.randomUUID().slice(0,13),t,not]);if(G.g.length>60)G.g.splice(0,G.g.length-60)}};
 const lonAc=(p,id,ad)=>{if(p.guild?.id===id)return;if(p.guild)detach(p,'guild');p.guild=[...players.values()].find(v=>v.guild?.id===id)?.guild||{id,name:ad,members:new Set()};p.guild.members.add(p.id)};
 const lonYeni=(p,t,r)=>({ad:p.name,cls:p.pose?.cls||'war',lv:p.pose?.lvl||0,son:t,rt:[r,t],kat:0,yat:0,cek:0,cg:[0,0],gk:[0,0,0,0,0],gi:t,ay:0});
 function lonGir(p,o,t){const G=loncalar.get(o.guild.id);if(!G||!p.lh)return 'Lonca kaydı bulunamadı.';const u=G.u[p.lh];if(u&&!kdLonUye(u)){u.gi=t;u.rt=[3,t]}else if(!u)G.u[p.lh]=lonYeni(p,t,3);lonAc(p,G.id,G.ad);p.lonV=G.id;p.lonTam=1;lonDeg(G,t,p.name+' loncaya katıldı.');return null}
 function lonCik(p,t){const G=loncalar.get(p.guild?.id),u=G?.u[p.lh];if(!u)return;u.ay=t;const K=Object.values(G.u).filter(kdLonUye);if(u.rt[0]===0&&K.length){const y=K.sort((a,b)=>[0,2,1,3][a.rt[0]]-[0,2,1,3][b.rt[0]]||b.kat-a.kat)[0];y.rt=[0,t];lonDeg(G,t,p.name+' ayrıldı. Yeni lider: '+y.ad)}else lonDeg(G,t,p.name+' loncadan ayrıldı.')}
 const lonSavas=id=>[...savas.values()].find(w=>(w.a===id||w.b===id)&&w.son>clock());
 // Üyenin her isteğinde: sayaçlar işlenir, kopya eskiyse yenisi yollanır.
 function lonEsle(p,q,t){
  if(!q||typeof q!=='object'||!p.lh)return undefined;let G=q.id?loncalar.get(q.id):p.guild?.id?loncalar.get(p.guild.id):null;
  if(q.kop){const k=kdLonTemiz(q.kop);if(k&&k.id===q.id&&k.u[p.lh]){G=G?kdLonBirles(G,k):k;loncalar.set(G.id,G);p.lonV=G.id}}
  if(!G)return q.id?{iste:1}:{yok:1};if(q.id&&p.lonV!==G.id)return {iste:1};
  const u=G.u[p.lh];if(!kdLonUye(u)){if(p.guild?.id===G.id)detach(p,'guild');return {atildi:1,ad:G.ad}}
  lonAc(p,G.id,G.ad);const b=q.ben;let kir=false;
  if(b&&typeof b==='object'){const n=(v,m)=>Number.isFinite(v)&&v>0?Math.min(m,Math.floor(v)):0;for(const k of ['kat','yat']){const v=n(b[k],k==='kat'?1e9:1e12);if(v>u[k]){if(k==='yat')lonDeg(G,t,p.name+' '+(v-u.yat).toLocaleString('tr-TR')+' akçe yatırdı.');u[k]=v;kir=true}}
   const g=(Array.isArray(b.gk)?b.gk:[]).slice(0,5).map(v=>n(v,1e6));if(g.length===5&&g[0]===kdLonGun(t)&&g.some((v,i)=>v>(u.gk[0]===g[0]?u.gk[i]:0))){u.gk=u.gk[0]===g[0]?g.map((v,i)=>Math.max(v,u.gk[i])):g;kir=true}}
  if(p.pose?.lvl&&(u.lv!==p.pose.lvl||u.cls!==p.pose.cls||u.ad!==p.name)){u.lv=p.pose.lvl;u.cls=p.pose.cls;u.ad=p.name;kir=true}if(t-u.son>60000){u.son=t;kir=true}
  if(kir)G.kir=1;if(G.kir&&t-(G.bt||0)>8000){G.r++;G.bt=t;G.kir=0}
  const w=lonSavas(G.id),ev=w?.a===G.id,r=w&&loncalar.get(ev?w.b:w.a),{kir:_k,bt:_b,...tam}=G;
  return {ben:p.lh,acik:[...p.guild.members].map(find).filter(Boolean).map(v=>v.lh),...(q.r!==G.r||p.lonTam?{G:tam}:{}),...(p.lonTam=0,{}),
   sav:w&&r?{...savOzet(w,p,t),rakip:r.ad,amb:r.b.amb,acik:w.acik?1:0,gelen:!w.acik&&!ev?1:0,benim:ev?w.pa:w.pb,onun:ev?w.pb:w.pa,kalan:Math.max(0,w.son-t)}:null,savSon:p.savSon?.t>t-20000?p.savSon:null,
   sira:[...loncalar.values()].map(x=>({ad:x.ad,amb:x.b.amb,xp:kdLonXp(x),n:lonSay(x)})).sort((a,b)=>b.xp-a.xp).slice(0,20)}}
 function lonIs(p,m,t){
  const G=loncalar.get(p.guild?.id),u=G?.u[p.lh],hak='Bu işlem için rütben yetmiyor.';if(!kdLonUye(u))return 'Bir loncada değilsin.';const rt=u.rt[0],h=typeof m.h==='string'?G.u[m.h]:null;
  if(m.a==='duy'){if(rt!==0&&rt!==2)return hak;G.b.duy=clean(m.v,200);G.b.t=t;lonDeg(G,t,p.name+' duyuruyu değiştirdi.');return null}
  if(m.a==='amb'){if(rt)return hak;G.b.amb=[0,1,2].map(i=>Math.max(0,Math.min(31,m.v?.[i]|0)));G.b.t=t;lonDeg(G,t);return null}
  if(m.a==='yet'){if(rt)return hak;const i=m.i|0;if(i<0||i>2)return hak;G.b.yet[i]=[Math.max(0,Math.min(1e9,Math.floor(+m.v?.[0]||0))),m.v?.[1]?1:0];G.b.t=t;lonDeg(G,t,KD_LON.rut[i+1]+' depo yetkisi değişti.');return null}
  if(m.a==='rut'){const r=m.v|0;if(rt||!kdLonUye(h)||h===u||r<0||r>3)return hak;h.rt=[r,t];if(r===0)u.rt=[1,t];lonDeg(G,t,h.ad+': '+KD_LON.rut[r]);return null}
  if(m.a==='at'){if(!kdLonUye(h)||h===u||rt!==0&&(rt!==2||h.rt[0]!==3))return hak;h.ay=t;lonDeg(G,t,h.ad+' loncadan çıkarıldı.');return null}
  if(m.a==='esy'){if(typeof m.id!=='string'||!/^[a-z0-9-]{8,40}$/i.test(m.id)||typeof m.d!=='string'||m.d.length>1600)return 'Eşya depoya konamadı.';if(G.e[m.id])return null;if(Object.values(G.e).filter(e=>!e.al).length>=KD_LON.goz(KD_LON.sv(kdLonXp(G))))return 'Lonca deposu dolu.';G.e[m.id]={d:m.d,ad:clean(m.ad,60),k:p.name,t,al:null};lonDeg(G,t,p.name+' depoya koydu: '+clean(m.ad,60));return null}
  if(m.a==='al'){const e=G.e[m.id];if(rt&&!G.b.yet[rt-1][1])return hak;if(!e||e.al)return 'Bu eşya artık depoda değil.';e.al=[p.lh,p.name,t];lonDeg(G,t,p.name+' depodan aldı: '+e.ad);return null}
  if(m.a==='cek'){const n=Math.floor(+m.v||0),g=kdLonGun(t),bu=u.cg[0]===g?u.cg[1]:0;if(!(n>0)||n>kdLonAkce(G))return 'Lonca kasasında bu kadar akçe yok.';if(rt&&bu+n>G.b.yet[rt-1][0])return 'Bugünkü çekme sınırın: '+G.b.yet[rt-1][0].toLocaleString('tr-TR')+' akçe.';u.cek+=n;u.cg=[g,bu+n];lonDeg(G,t,p.name+' '+n.toLocaleString('tr-TR')+' akçe çekti.');return null}
  if(['savYet','sav','savY','savGir','savCik','savBit','dus'].includes(m.a))return savIs(G,rt,p,m,t,hak);
  return 'Bilinmeyen lonca işlemi.'}
 // Kül Geçidi. Rütbe numaraları eski kayıtlarla aynıdır. Savaşlar sadece odada yaşar.
 const savYet=(G,rt,i)=>rt===0||rt===2&&(G.b.sub?.[i]??1)===1;
 const savYer=(w,p)=>p?.pose?.ins===w.key&&Math.abs(p.pose.x)<=38&&Math.abs(p.pose.z+1800)<=56;
 function savDuy(body,t){
  history.push({seq:++seq,time:t,id:'lonca-arena',name:'Savaş Meydanı',to:'',body});
  for(const p of players.values())p.savHaber={t,body};
 }
 function savKapat(w,t,son){
  if(!savas.delete(w.a))return;
  const not=w.A+' '+w.pa+' – '+w.pb+' '+w.B+' · '+son;
  for(const id of [w.a,w.b]){const G=loncalar.get(id);if(G)lonDeg(G,t,not)}
  for(const p of players.values())if([w.a,w.b].includes(p.guild?.id))p.savSon={t,not};
  savDuy(not,t)
 }
 function savSay(w,t){
  const a=[],b=[];
  for(const [id,u] of w.kadro){
   const p=find(id);
   if(!p||p.guild?.id!==u.g||p.lh!==u.h||!kdLonUye(lonU(p))||t-p.seen>12000||!savYer(w,p)&&t-u.gir>10000){w.kadro.delete(id);continue}
   if(savYer(w,p)&&t-p.poseAt<10000)(u.g===w.a?a:b).push(id)
  }
  return [a,b]
 }
 function savYok(w,t,A,B){
  if(A.length&&B.length)return '';
  const k=A.length?w.b:B.length?w.a:'';
  return k&&t-w.bos>=60000?k:''
 }
 function savOzet(w,p,t){
  const [a,b]=savSay(w,t),ilk=p.guild.id===w.a,u=w.kadro.get(p.id);
  return {key:w.key,limit:w.limit,taraf:ilk?'A':'B',a,b,katildi:!!u,sira:u?.i??0,
   bekle:w.bas?Math.max(0,w.bas-t):-1,gelmedi:savYok(w,t,a,b)===(ilk?w.b:w.a),bosMs:Math.max(0,60000-(t-w.bos))}
 }
 function savIs(G,rt,p,m,t,hak){
  if(m.a==='savYet'){
   if(rt||!Array.isArray(m.v)||m.v.length!==3||!m.v.every(x=>x===0||x===1))return hak;
   G.b.sub=m.v.slice();G.b.t=t;lonDeg(G,t,'Subay savaş yetkileri güncellendi.');return null
  }
  if(m.a==='sav'){
   if(!savYet(G,rt,0))return hak;
   if(!Number.isInteger(m.n)||m.n<1||m.n>25)return 'Takım başına 1–25 kişi seç.';
   const ad=clean(m.v,18),liste=[...loncalar.values()],r=liste.find(x=>x.ad===ad)||liste.find(x=>x.ad.toLocaleLowerCase('tr')===ad.toLocaleLowerCase('tr'));
   if(!r||r===G)return 'Başka bir loncanın adını yaz.';
   if(lonSavas(G.id)||lonSavas(r.id))return 'Loncalardan biri savaşta veya yanıt bekliyor.';
   if(![...players.values()].some(v=>v.guild?.id===r.id&&t-v.seen<12000&&kdLonUye(lonU(v))&&savYet(r,lonU(v).rt[0],1)))return 'Karşı loncanın lideri veya yetkili subayı çevrimiçi değil.';
   let key;do{key=crypto.randomUUID().slice(0,6)}while([...savas.values()].some(w=>w.key===key));
   savas.set(G.id,{key,a:G.id,b:r.id,A:G.ad,B:r.ad,limit:m.n,son:t+60000,acik:false,pa:0,pb:0,bas:0,bos:t,kadro:new Map()});
   return null
  }
  const w=lonSavas(G.id);
  if(!w||m.key!==w.key)return 'Bu savaş artık geçerli değil.';
  if(m.a==='savY'){
   if(w.acik||G.id!==w.b||!savYet(G,rt,1))return hak;
   if(m.v!==1){savas.delete(w.a);lonDeg(loncalar.get(w.a),t,w.B+' savaş davetini reddetti.');return null}
   w.acik=true;w.bos=t;w.son=t+180000;
   savDuy(w.A+' ile '+w.B+' lonca savaşı başlıyor! Kül Geçidi · '+w.limit+'v'+w.limit+' · Hedef 100',t);return null
  }
  if(!w.acik)return 'Henüz savaş başlamadı.';
  const [a,b]=savSay(w,t),u=w.kadro.get(p.id);
  if(m.a==='savGir'){
   if(u)return null;
   if(!inWorld(p,t)||p.pose.dead||p.duel||p.pose.ins||!region(p.pose)||p.hidden)return 'Önce normal haritaya dön ve görünür ol.';
   const L=[...w.kadro.values()].filter(x=>x.g===G.id);
   if(L.length>=w.limit||L.some(x=>x.h===p.lh))return 'Loncanın savaş kadrosu dolu veya zaten katıldın.';
   let i=0;while(L.some(x=>x.i===i))i++;
   w.kadro.set(p.id,{g:G.id,h:p.lh,i,gir:t,olum:0,koru:t+3000});return null
  }
  if(m.a==='savCik'){w.kadro.delete(p.id);return null}
  if(m.a==='savBit'){
   if(!savYet(G,rt,2))return hak;
   const yok=savYok(w,t,a,b);
   if(!yok||yok===G.id)return 'Rakip bekleme süresi dolmadı veya rakip alanda.';
   const ad=yok===w.a?w.A:w.B;
   savKapat(w,t,ad+' savaştan kaçtı! Meydana sadece sancakları geldi. '+G.ad+' hükmen kazandı.');return null
  }
  if(m.a==='dus'){
   const v=find(m.to),o=w.kadro.get(m.to);
   if(!w.bas||t<w.bas||!u||!o||o.g===u.g||!(u.g===w.a?a:b).includes(p.id)||!(o.g===w.a?a:b).includes(m.to)||!savYer(w,p)||!savYer(w,v)||!near(p.pose,v.pose,40)||t<u.koru||p.pose.hp!==0||u.olum>=m.no||!Number.isSafeInteger(m.no))return null;
   u.olum=m.no;u.koru=t+5500;
   if(o.g===w.a)w.pa++;else w.pb++;
   if(w.pa>=100||w.pb>=100)savKapat(w,t,(w.pa>=100?w.A:w.B)+' 100 puana ulaştı, savaşı kazandı!');
   return null
  }
  return hak
 }
 function lonSavasBit(t){
  for(const w of savas.values()){
   if(!w.acik){if(t>=w.son){savas.delete(w.a);const G=loncalar.get(w.a);if(G)lonDeg(G,t,w.B+' davete yanıt vermedi.')}continue}
   const [a,b]=savSay(w,t);
   if((a.length||b.length)&&!w.geldi){w.geldi=true;w.bos=t;w.son=t+180000}
   if(a.length&&b.length){
    if(!w.bas)w.bas=t+5000;
    w.bos=t;w.son=t+180000
   }else if(t>=w.son){
    if(!a.length&&!b.length)savKapat(w,t,'Katılım olmadığı için savaş kapandı.');
    else savKapat(w,t,(a.length?w.B:w.A)+' savaştan kaçtı! Meydanda rüzgârla dövüşmek de bir yere kadar. '+(a.length?w.A:w.B)+' hükmen kazandı.')
   }
  }
 }
 function detach(p,k){
  const group=p[k];if(!group)return;
  p[k]=null;group.members.delete(p.id);
  if(k==='party'&&group.leader===p.id)group.leader=[...group.members][0];
  if(group.members.size===1&&k==='party'){
   const last=find([...group.members][0]);if(last)last[k]=null;
  }
 }
 function remove(p){
  for(const k of ['party','guild'])detach(p,k);
  for(const v of players.values()){
   v.friends.delete(p.id);v.requests.delete(p.id);v.muted.delete(p.id);
   if(v.duel?.ids.includes(p.id))v.duel=null;
  }
  players.delete(p.token);
 }
 // Geometry shared with yelkor_terrain, navigation and the outer slab radius.
 function region(q){
  if(!q)return '';
  if(Math.max(Math.abs(q.x),Math.abs(q.z))<=620)return 'yelkor';
  if(Math.max(Math.abs(q.x-2000),Math.abs(q.z))<=738)return 'sakura';
  if(Math.max(Math.abs(q.x+2200),Math.abs(q.z))<=738)return 'ayaz';
  return ''
 }
 const plaza=q=>q&&Math.hypot(q.x+70,q.z-30)<=15.15;
 function eligibility(a,b,t){
  if(a.duel||b.duel)return 'Biriniz zaten düelloda.';
  if(!inWorld(a,t)||!inWorld(b,t)||!region(a.pose)||region(a.pose)!==region(b.pose))return 'Aynı haritada olmalısınız.';
  if(a.pose.dead||b.pose.dead)return 'Yenilmiş oyuncuyla düello yapılmaz.';
  if(plaza(a.pose)||plaza(b.pose))return 'NPC meydanının dışına çıkın.';
 }
 function finish(d,loser,t){
  if(!d||d.winner||d.draw)return;
  const a=find(d.ids[0]),b=find(d.ids[1]);if(!a||!b)return;
  const victor=a===loser?b:a;
  d.draw=!loser;d.winner=loser?victor.name:'';d.winId=loser?victor.id:'';d.end=t+4000;
  if(han&&loser&&d.fell===loser.id&&t>=d.start&&d.seq[victor.id])han.win(d.key,victor.hero,loser.hero);
  if(loser)for(const v of players.values())if(v!==a&&v!==b&&inWorld(v,t)&&near(v.pose,loser.pose,45))
   v.duelNews={key:d.key,body:'⚔ '+victor.name+', '+loser.name+' adlı oyuncuyu düelloda mağlup etti.',until:t+4500};
 }
 function arbitrate(p,msg,t){
  const d=p.duel;if(!d||d.winner||d.draw||!d.key)return;
  const o=find(d.ids.find(id=>id!==p.id));
  if(!o||o.duel!==d||!inWorld(o,t)||!inWorld(p,t)||region(p.pose)!==d.map||region(o.pose)!==d.map){
   if(o?.duel===d)o.duel=null;p.duel=null;return
  }
  if(p.pose.dead){
   if(t<d.start){o.duel=p.duel=null;return}
   if(!d.fell){d.fell=p.id;d.at=t}
   if(o.pose.dead)finish(d,null,t)
  }
  if(d.fell){if(t-d.at>=320)finish(d,find(d.fell),t);return}
  if(plaza(p.pose)||plaza(o.pose)){
   if(t<d.start){p.duel=o.duel=null;return}
   if(plaza(p.pose)&&!p.forced)finish(d,p,t);
   return
  }
  if(t<d.start||msg.round!==d.key||!Array.isArray(msg.duelHits))return;
  // Admit each sequence once and only from the two live participants.
  for(const h of msg.duelHits.slice(0,24)){
   if(!h||!Number.isSafeInteger(h.n)||h.n<=(d.seq[p.id]||0)||!Number.isFinite(h.d)||h.d<=0)continue;
   d.seq[p.id]=h.n;
   const max=h.basic?(p.pose.cls==='war'?4:23):h.spin?3.5:34;
   if(!Number.isFinite(h.range)||!near(p.pose,o.pose,Math.min(max,h.range+.55)))continue;
   if(h.basic&&t<(d.next[p.id]||0)||h.spin&&(p.pose.cls!=='war'||t<(d.spin[p.id]||0)))continue;
   if(h.basic)d.next[p.id]=t+Math.max(85,Math.min(650,p.interval*.55));
   if(h.spin)d.spin[p.id]=t+14700;
   if(d.inbox[o.id].length>=24)break;
   d.inbox[o.id].push({round:d.key,n:h.n,d:Math.min(h.d,1e6,p.power*(h.basic?8:50)),c:h.c?1:0,p:h.p?1:0,k:[0,1,2,3].includes(h.k)?h.k:1,basic:!!h.basic,spin:!!h.spin,x:p.pose.x,z:p.pose.z});
  }
 }
 function social(p,m,o,t){
  if(!['invite','answer','quit','unfriend','guild','announce','event','silence','kick','strike','lose','pshare','pkick','plead','lon','hide','goto','summon','revive'].includes(m.op))return null;
  if(t<p.busyUntil)return 'Biraz bekle.';
  p.busyUntil=t+300;
  const fail='Bu işlem artık mümkün değil.';
  if(['announce','event','silence','kick','hide','goto','summon','revive'].includes(m.op)){
   if(!p.moderator)return 'Oda sahibine özel.';
   if(m.op==='hide'){p.hidden=!p.hidden;return null}
   if(m.op==='revive'){
    const f=fights.get(m.key);
    if(!f?.boss||f.hp)return 'Bu patron zaten hayatta.';
    fights.delete(m.key);news(f.boss+' yeniden doğdu!',t);return null;
   }
   if(m.op==='goto'||m.op==='summon'){
    if(!o||o===p||!inWorld(o,t)||!inWorld(p,t)||p.pose.dead||o.pose.dead||o.muted.has(p.id))return fail;
    if(m.op==='goto')p.travel={x:o.pose.x,z:o.pose.z};
    else o.requests.set(p.id,{kind:'summon',end:t+30000});
    return null;
   }
   if(m.op==='event')eventUntil=t+600000;
   else if(m.op==='announce'){
    const body=clean(m.body,140);if(!body)return fail;
    notice={id:crypto.randomUUID(),body,until:t+30000};
   }else{
    if(!o||o===p||o.moderator)return fail;
    if(m.op==='kick'){o.kicked=true;o.pose=null}
    else o.silent=t+300000;
   }
   return null;
  }
  const k=m.kind;
  if(m.op==='guild'){
   // Match the seventh service at Yelkor's central square.
   const angle=.36+7*Math.PI*2/9,headman={x:-70+14*Math.sin(angle),z:30+14*Math.cos(angle)};
   if(!m.pose||![m.pose.x,m.pose.z].every(Number.isFinite)||!near(m.pose,headman,6))return 'Lonca kurmak için Muhtar Tolun’a yaklaş.';
   const name=clean(m.name,18);
   if(!name||p.guild||[...players.values()].some(v=>v.guild?.name===name))return fail;
   if([...loncalar.values()].some(G=>G.ad===name))return 'Bu adda bir lonca var.';if(p.lh&&(p.pose?.lvl||0)<KD_LON.lv)return 'Lonca kurmak için '+KD_LON.lv+'. seviye gerekir.';
   if(han)try{han.guild(p.hero,"create",name)}catch{return fail}
   if(!p.lh){p.guild={name,members:new Set([p.id])};return null}
   const id=crypto.randomUUID(),G={id,ad:name,kur:t,r:1,b:{duy:'',amb:[0,1,2].map(i=>Math.max(0,Math.min(31,m.amb?.[i]|0))),sub:[1,1,1],yet:[[0,0],[100000,1],[0,0]],t},u:{[p.lh]:lonYeni(p,t,0)},e:{},g:[]};loncalar.set(id,G);lonAc(p,id,name);p.lonV=id;p.lonTam=1;lonDeg(G,t,p.name+' loncayı kurdu.');return null;
  }
  if(m.op==='quit'){
   if(han&&k==='guild')try{han.guild(p.hero,'leave')}catch{return fail}
   if(k==='guild')lonCik(p,t);if(k==='party'||k==='guild')detach(p,k);
   if(k==='duel'&&p.duel&&m.round===p.duel.key)finish(p.duel,p,t);
   return null;
  }
  if(m.op==='lon')return lonIs(p,m,t);
  if(m.op==='pshare'){if(!p.party||p.party.leader!==p.id)return 'Paylaşımı yalnızca lider değiştirir.';p.party.share=m.v==='eq'?'eq':'lvl';return null}
  if(m.op==='plead'){if(!o||o===p||!p.party||o.party!==p.party||p.party.leader!==p.id)return 'Liderliği yalnızca lider devreder.';p.party.leader=o.id;return null}
  if(m.op==='pkick'){if(!o||o===p||!p.party||o.party!==p.party||p.party.leader!==p.id)return 'Gruptan yalnızca lider çıkarır.';detach(o,'party');return null}
  if(m.op==='lose'){if(p.duel&&m.round===p.duel.key&&p.duel.start<=t&&plaza(p.pose)&&!p.forced)finish(p.duel,p,t);return null}
  if(!o||p===o||o.kicked)return fail;
  if(m.op==='unfriend'){p.friends.delete(o.id);o.friends.delete(p.id);return null}
  if(m.op==='strike')return fail;
  if((k==='summon'&&m.op!=='answer')||!['friend','party','guild','duel','summon'].includes(k)||o.muted.has(p.id)||p.muted.has(o.id))return fail;
  if(m.op==='invite'){
   if(k==='duel'){const reason=eligibility(p,o,t);if(reason)return reason}
   if(t<p.nextInvite||o.requests.size>=6||o.requests.has(p.id))return 'Davet bekliyor veya çok hızlısın.';
   if(k==='guild'&&!p.guild)return 'Önce lonca kur.';if(k==='guild'&&p.guild.id){if(!kdLonUye(lonU(p))||!(lonU(p)?.rt[0]<=2))return 'Loncaya lider, subay veya yardımcı oyuncu alır.';if(!o.lh)return 'Bu oyuncunun oyunu güncel değil.';const G=loncalar.get(p.guild.id);if(lonSay(G)>=KD_LON.uye(KD_LON.sv(kdLonXp(G))))return 'Lonca dolu. Lonca seviyesi arttıkça yer açılır.'}
   if(k==='party'&&p.party&&p.party.leader!==p.id)return 'Gruba yalnızca lider oyuncu alır.';
   if(k==='party'&&o.party||k==='guild'&&o.guild||k==='friend'&&p.friends.has(o.id))return fail;
   o.requests.set(p.id,{kind:k,gid:k==='guild'?p.guild?.id:null,mode:k==='duel'&&m.mode==='nohp'?'nohp':'normal',end:t+30000});p.nextInvite=t+2000;return null;
  }
  const req=p.requests.get(o.id);
  if(!req||req.end<=t||req.kind!==k)return 'Davetin süresi doldu.';
  p.requests.delete(o.id);if(m.accept!==true)return null;
  if(k==='summon'){
   if(!o.moderator||!inWorld(o,t)||o.pose.dead)return fail;
   p.travel={x:o.pose.x,z:o.pose.z};return null;
  }
  if(k==='friend'){p.friends.add(o.id);o.friends.add(p.id)}
  else if(k==='duel'){
   const reason=eligibility(p,o,t);if(reason)return reason;
   p.duel=o.duel={key:crypto.randomUUID(),map:region(p.pose),mode:req.mode,ids:[p.id,o.id],seq:{},next:{},spin:{},inbox:{[p.id]:[],[o.id]:[]},start:t+3000,end:t+183000};
  }else{
   if(p[k]||k==='guild'&&!o.guild||o[k]?.members.size>=(k==='party'?8:30))return fail;
   if(k==='party'&&o.party&&o.party.leader!==o.id)return fail;
   if(k==='guild'&&(req.gid!==o.guild.id||o.guild.id&&(!kdLonUye(lonU(o))||lonU(o).rt[0]>2)))return fail;
   if(han&&k==='guild')try{han.guild(p.hero,'join',o.guild.name)}catch{return fail}
   if(k==='guild'&&o.guild.id){const G=loncalar.get(o.guild.id);if(!G||lonSay(G)>=KD_LON.uye(KD_LON.sv(kdLonXp(G))))return 'Lonca dolu.';return lonGir(p,o,t)}
   o[k]??={members:new Set([o.id]),leader:o.id,share:'lvl'};p[k]=o[k];p[k].members.add(p.id);
  }
  return null;
 }
 function details(p,t){
  const d=p.duel,travel=p.travel;p.travel=null;
  return {travel,duelNews:p.duelNews?.until>t?p.duelNews:null,hidden:!!p.hidden,report:report?.until>t?report:null,moderator:p.moderator,guild:p.guild?.name||'',party:p.party?{leader:p.party.leader,share:p.party.share,members:[...p.party.members].map(find).filter(Boolean).map(v=>({id:v.id,name:v.name,cls:v.pose?.cls||'war',lvl:v.pose?.lvl||0,hp:v.pose?.hp??0,mp:v.pose?.mp??0,bf:v.pose?.bf||[],yer:v.pose&&inWorld(v,t)?[Math.round(v.pose.x),Math.round(v.pose.z)]:null,afk:t-(v.kipir||t)>90000,dead:!!v.pose?.dead,near:!!(p.pose&&v.pose&&inWorld(v,t)&&near(p.pose,v.pose,35))}))}:null,
   notice:notice?.until>t?notice:null,event:eventUntil>t,
   invites:[...p.requests].map(([id,v])=>({id,kind:v.kind,...(v.kind==='duel'?{mode:v.mode}:{})})),
   duel:d?{id:d.ids.find(id=>id!==p.id),key:d.key,foeHp:find(d.ids.find(id=>id!==p.id))?.pose?.hp,mode:d.mode,hits:d.inbox[p.id].splice(0),map:d.map,draw:d.draw,winId:d.winId,winner:d.winner,elapsed:Math.max(0,t-d.start),wait:Math.ceil((d.start-t)/1000)}:null};
 }
 function sweep(){
  const t=clock();lonSavasBit(t);
  for(const p of players.values()){
   if(t-p.seen>60000){remove(p);continue}
   for(const [id,r] of p.requests)if(t>=r.end)p.requests.delete(id);
   if(p.duel?.end<=t)p.duel=null;
  }
  while(history.length&&(history.length>350||history[0].time<t-1800000))history.shift();
 }
 function handle(msg,canShowGM=false,moderator=false){
  sweep();
  if(!msg||typeof msg!=='object')return {error:'Geçersiz istek.'};
  const t=clock();
  let p=players.get(msg.token);
  if(msg.op==='join'){
   const name=clean(msg.name,16);
   if(!name)return {error:'Karakter adı gerekli.'};
   if(players.size>=100)return {error:'Sohbet odası dolu.'};
   const token=crypto.randomUUID();
   p={moderator:moderator===true,requests:new Map(),friends:new Set(),canShowGM:canShowGM===true,id:crypto.randomUUID(),name,seen:t,token,last:[],muted:new Set()};
   if(han){
    const h=han.login(name,msg.pass);
    if(!h||[...players.values()].some(q=>q.hero===h.id))return {error:'Han anahtarı geçersiz veya karakter zaten bağlı.'};
    p.hero=h.id;p.title=han.title(h.id);
    if(h.guild){
     p.guild=[...players.values()].find(q=>q.guild?.name===h.guild)?.guild||{name:h.guild,members:new Set()};
     p.guild.members.add(p.id);
    }
   }
   players.set(token,p);
  }
  if(!p)return {expired:true};
  if(p.kicked){remove(p);return {kicked:true}}
  if(msg.op==='bazaar'&&han?.bazaarId){
   if(t<p.bazAt)return {error:'Kısa bir süre bekle.'};
   p.bazAt=t+120;
   try{return {board:han.bazaar(p.hero,msg.command)}}catch{return {error:'Pazar işlemi doğrulanamadı.'}}
  }
  if(msg.op==='leave'){remove(p);return {left:true}}
  p.seen=t;
  let error=null;
  const other=msg.to?[...players.values()].find(x=>x.id===msg.to):null;
  if(msg.pose)konum(p,msg,t);
  if(typeof msg.lon?.uid==='string'&&/^[a-z0-9-]{16,64}$/i.test(msg.lon.uid)){const h=kdLonOz(msg.lon.uid);if(p.lh&&p.lh!==h&&p.guild?.id){detach(p,'guild');p.lonV=null}p.lh=h}
  const lonca0=lonEsle(p,msg.lon,t);error=social(p,msg,other,t);const lonca=msg.op==='lon'||['guild','quit','answer'].includes(msg.op)?lonEsle(p,p.guild?.id?{id:p.guild.id,r:-1}:msg.lon,t):lonca0;
  arbitrate(p,msg,t);
  if(msg.op==='mute'&&other){
   if(msg.mute){p.requests.delete(other.id);other.requests.delete(p.id)}
   if(msg.mute)p.muted.add(other.id);else p.muted.delete(other.id);
  }
  if(msg.op==='send'){
   const text=clean(msg.body,241);
   p.last=p.last.filter(v=>t-v<10000);
   if(t<p.silent)error='Oda sahibi sohbetini geçici olarak kapattı.';
   else if(!text||text.length>240)error='Mesaj 1–240 karakter olmalı.';
   else if(msg.to==='!lonca'&&!p.guild)error='Bir loncada değilsin.';
   else if(msg.to==='!grup'&&!p.party)error='Bir grupta değilsin.';
   else if(typeof msg.to!=='string'||msg.to&&msg.to!=='!grup'&&msg.to!=='!lonca'&&(!other||other===p||other.muted.has(p.id)||p.muted.has(other.id)))error='Özel mesaj iletilemedi.';
   else if(p.last.length>=6||t-p.last.at(-1)<550)error='Biraz yavaşla. Mesaj gönderilmedi.';
   else{
    p.last.push(t);
    history.push({...(msg.to==='!grup'||msg.to==='!lonca'?{alan:new Set((msg.to==='!grup'?p.party:p.guild).members)}:{}),seq:++seq,time:t,id:p.id,name:p.name,to:msg.to,recipient:other?.name||'',body:text});
    sweep();
   }
  }
  const since=Number.isSafeInteger(msg.since)?msg.since:0;
  const messages=history.filter(m=>m.seq>since&&!p.muted.has(m.id)&&(!m.to||m.id===p.id||m.to===p.id||m.alan?.has(p.id))).slice(-100).map(({alan,...m})=>m);
  let market;
  if(han&&msg.op==='han'){
   if(t<p.marketAt)error='Biraz bekle.';
   else{
    p.marketAt=t+250;
    try{
     if(msg.mode!=='view')han.trade(p.hero,msg);
     p.title=han.title(p.hero);market=han.snapshot(p.hero);
    }catch{error='İşlem gerçekleşmedi. İlanı, fiyatı ve bakiyeyi kontrol et.'}
   }
  }
  return {...(han?{persistent:true,market,...(han.bazaarId?{bazaarId:han.bazaarId+'-'+p.hero}:{})}:{}),savHaber:p.savHaber?.t>t-12000?p.savHaber:null,world:world(p,msg,t),social:details(p,t),id:p.id,token:p.token,cursor:seq,...(lonca?{lonca}:{}),messages,error,players:[...players.values()].map(v=>({id:v.id,name:v.name,title:v.title,muted:p.muted.has(v.id),friend:p.friends.has(v.id),party:!!p.party&&v.party===p.party,guild:v.guild?.name||'',lvl:v.pose?.lvl||0}))};
 }
 return {handle,sweep};
}
if(typeof module!=='undefined'&&module.exports){
 module.exports={makeRoom,KD_LON,kdLonTemiz,kdLonBirles,kdLonXp,kdLonAkce};
 if(require.main===module){
  const http=require('node:http'),{randomBytes}=require('node:crypto'),os=require('node:os');
  const gmKey=randomBytes(24).toString('hex');
  const key=process.env.KD_CHAT_KEY||randomBytes(20).toString('hex');
  const han=process.env.KD_LEDGER?require('../kaynak/server/han.cjs').openHan(process.env.KD_LEDGER):null;
  const room=makeRoom(Date.now,han),port=Number(process.env.PORT||8766);
  const attempts=new Map();
  setInterval(()=>{room.sweep();attempts.clear()},60000).unref();
  const server=http.createServer((req,res)=>{
   const origin=req.headers.origin||'';
   if(/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(origin)||origin===process.env.KD_CHAT_ORIGIN){
    res.setHeader('Access-Control-Allow-Origin',origin);
    res.setHeader('Access-Control-Allow-Headers','Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Methods','POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Private-Network','true');
   }
   res.setHeader('Cache-Control','no-store');
   res.setHeader('Content-Type','application/json; charset=utf-8');
   const reply=(status,obj)=>{res.writeHead(status);res.end(JSON.stringify(obj))};
   if(req.method==='OPTIONS')return reply(204,{});
   if(req.method!=='POST'||req.url!=='/chat')return reply(404,{});
   // Never grant a badge from a claimed role, name, forwarded address or ordinary invitation.
   const gmHost=req.socket.remoteAddress==='127.0.0.1'&&req.headers.authorization==='Bearer '+gmKey;
   if(!gmHost&&req.headers.authorization!=='Bearer '+key)return reply(403,{error:'Oda kodu geçersiz.'});
   let raw='';req.setEncoding('utf8');
   req.on('data',s=>{if(raw.length<=4096)raw+=s});
   req.on('end',()=>{
    if(raw.length>4096)return reply(413,{});
    try{
     const m=JSON.parse(raw);
     if(m.op==='join'){
      const ip=req.socket.remoteAddress,count=(attempts.get(ip)||0)+1;
      attempts.set(ip,count);if(count>30)return reply(429,{error:'Giriş sınırı aşıldı.'});
     }
     reply(200,room.handle(m,gmHost,gmHost));
    }catch{reply(400,{error:'İstek okunamadı.'})}
   });
  });
  server.listen(port,process.env.HOST||'0.0.0.0',()=>{
   console.log('Kor Diyar sohbeti açık. Daveti yalnızca güvendiğin oyuncularla paylaş.');
   console.log('GM · Yalnızca bu bilgisayarda kullan, paylaşma: http://127.0.0.1:'+server.address().port+'/#'+gmKey);
   console.log('Oyuncu davetleri:');
   const addresses=new Set(['127.0.0.1']);
   if(process.env.HOST!=='127.0.0.1')try{
    for(const list of Object.values(os.networkInterfaces()))for(const v of list)if(v.family==='IPv4'&&!v.internal)addresses.add(v.address);
   }catch{console.log('Ağ adresi okunamadı. Yerel IP adresini kullanabilirsin.')}
   for(const address of addresses)console.log('http://'+address+':'+server.address().port+'/#'+key);
  });
 }
}else{
 const room=makeRoom();
 setInterval(room.sweep,30000);
 self.onconnect=e=>{
  const port=e.ports[0];let token='';
  port.onmessage=ev=>{
   const res=room.handle({...ev.data,token},true);if(res.token)token=res.token;
   port.postMessage(res);
  };port.start();
 };
}
