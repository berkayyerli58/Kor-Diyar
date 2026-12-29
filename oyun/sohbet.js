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
const KD_CAN=[[1,200],[2,280],[3,380],[4,480],[5,600],[6,740],[7,890],[8,1050],[9,1240],[10,1450],[15,2500],[20,3900],[25,5600],[30,7800],[35,10500],[40,14000],[45,18000],[50,23500],[55,27500],[60,32500],[65,39000],[70,47000]];
function kdCanOf(l){if(l<=1)return KD_CAN[0][1];const n=KD_CAN.length;let i=1;while(i<n-1&&l>KD_CAN[i][0])i++;const [a,b]=KD_CAN[i-1],[c,d]=KD_CAN[i];return Math.round(b*Math.pow(d/b,(l-a)/(c-a)))}
const kdTasCan=l=>Math.round(kdCanOf(l)*(3.5+Math.min(2,l*.04)));
// Elit doğuşu oyundaki kdElitZar ile aynı hesaptır: ortak saat ve nokta kimliği aynı sonucu verir.
const KD_ELIT={oran:2,ara:120,can:2.5};
function kdElitMi(key,t){const s=key+':'+Math.floor(t/1000/KD_ELIT.ara);let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,1540483477);h^=h>>>15;return (h>>>0)%10000<KD_ELIT.oran*100}
function kdHerdLevel(band,camp,slot){
 const pack=KD_HERDS[band]?.[camp];if(!pack)return null;
 // Her küme en çok dört hayvandır; bir kamp dört ayrı kümeden oluşur.
 const rare=[3,4,6,10,16,18,25][band],g=slot>>2;
 if(slot%8===7&&pack.includes(rare))return -[3,5,8,10,15,19,24][band];
 return pack[Math.min(pack.length-1,Math.floor(g*pack.length/4))];
}
// Karanlık Ağ Zindanı: oda numarasına göre [seviye, adet] (game_zindan.js ZN_MOBS ile aynı)
const KD_ZN=[[30,34],[32,32],[34,30],[36,28],[38,26],[40,26],[42,24],[44,22],[47,20],[50,14]];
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
 const inWorld=(v,t)=>v.pose&&t-v.poseAt<4000;
 const near=(a,b,d)=>Math.hypot(a.x-b.x,a.z-b.z)<=d;
 // Gönderenin güncel konumu, isteği değerlendirilmeden önce işlenir.
 function konum(p,msg,t){
  const s=msg.pose;
  if(!s||!['war','mag','spi','nin','asn'].includes(s.cls)||![s.x,s.z,s.face].every(Number.isFinite)||Math.max(Math.abs(s.x),Math.abs(s.z))>4200){
   p.pose=null;return false;
  }
  p.pose={hp:Number.isFinite(s.hp)?Math.min(1,Math.max(0,s.hp)):1,x:s.x,z:s.z,face:s.face,cls:s.cls,title:clean(s.title,28),gear:Array.isArray(s.gear)?s.gear.slice(0,5).map(n=>clean(n,48)):[],gm:p.canShowGM&&s.showGM===true,lvl:Number.isInteger(s.lvl)&&s.lvl>=1&&s.lvl<=100?s.lvl:null,dead:!!s.dead,clip:typeof s.clip==='string'?s.clip.slice(0,60):'idle'};
  p.forced=!!s.forced;
  p.power=Math.max(1,Math.min(1e6,Number(s.atk)||1));
  p.interval=Math.max(120,Math.min(1200,Number(s.interval)||530));
  p.poseAt=t;return true;
 }
 function world(p,msg,t){
  const s=msg.pose;if(!konum(p,msg,t))return null;
  const peers=[...players.values()].filter(v=>v!==p&&!v.hidden&&inWorld(v,t)&&near(v.pose,s,145))
   .sort((a,b)=>Math.hypot(a.pose.x-s.x,a.pose.z-s.z)-Math.hypot(b.pose.x-s.x,b.pose.z-s.z)).slice(0,8)
   .map(v=>({id:v.id,name:v.name,...v.pose,party:!!p.party&&v.party===p.party,guild:v.guild?.name||''}));
  for(const [key,f] of fights)if(f.until<=t){if(f.boss&&!f.hp)news(f.boss+' yeniden doğdu!',t);fights.delete(key)}
  if(!s.dead&&Array.isArray(msg.hits)&&msg.hits.length){
   p.budget=Math.min(40,(p.budget??40)+(t-(p.budgetAt??t))*.025);p.budgetAt=t;
   for(const h of msg.hits.slice(0,12)){
    if(p.budget<1)break;p.budget--;
    if(!h||typeof h.key!=='string'||![h.x,h.z,h.damage].every(Number.isFinite)||!near(h,s,30)||!Number.isSafeInteger(h.damage)||h.damage<1)continue;
    const match=/^hunt_([0-6])_([0-9]{1,2})_([0-9]|1[0-5])$/.exec(h.key);
    const mt=/^(?:skm(2[5-9]|3[0-9]|4[0-5])_([0-9]|[1-4][0-9])|aym(45|50|55|60|65)_([0-9]|[12][0-9]|3[0-3]))$/.exec(h.key),ms=mt&&+(mt[1]||mt[3]),stone=mt?[kdTasCan(ms),ms===65?900:180]:/^kor([1-5][ab]?|[67]|(8|9|10|11)[ab]?|1[2-4])$/.test(h.key)?(q=>[kdTasCan(q[0]),q[1]])([[5,60],[10,90],[20,120],[15,105],[25,120],[25,150],[30,150],[3,45],[8,75],[13,95],[18,115],[32,150],[40,150],[42,150]][parseInt(h.key.slice(3),10)-1]):null;
    const bi=/^chief[0-4]$/.test(h.key)?Number(h.key[5]):-1,gb=/^skr_[0-3]$/.test(h.key)?+h.key[4]:-1,ap=/^ayr_[0-3]$/.test(h.key)?ayazP[+h.key[4]]:null,ay=/^ay(4[5-9]|5[0-9]|60)(b?)(h?)_[0-9]{1,4}$/.exec(h.key);
    const sakura=/^sk(2[5-9]|3[0-9]|4[0-5])(b?)(f?)_[0-9]{1,4}$/.exec(h.key);
    const zn=/^zr([1-9]|10)_([0-9]|[12][0-9]|3[0-3])$/.exec(h.key),zt=zn&&+zn[2]<KD_ZN[zn[1]-1][1]?KD_ZN[zn[1]-1][0]:/^zrk_[0-5]$/.test(h.key)?30:0,kral=h.key==='zrq';
    const kin=/^kg_kor([1-5][ab]?|[67]|(8|9|10|11)[ab]?|1[2-4])_[1-3]_[0-2]$|^kg_skm(2[5-9]|3[0-9]|4[0-5])_([0-9]|[1-4][0-9])_[1-3]_[0-2]$|^kg_aym(45|50|55|60|65)_([0-9]|[12][0-9]|3[0-3])_[1-3]_[0-2]$/.test(h.key)&&Number.isSafeInteger(h.hp)&&h.hp>0?Math.min(h.hp,60000):0;
    if(!match&&!stone&&!sakura&&!ay&&!ap&&!zt&&!kral&&!kin&&bi<0&&gb<0)continue;
    const herd=match&&kdHerdLevel(+match[1],+match[2],+match[3]);
    if(match&&herd==null)continue;
    const lvl=ap?ap[1]:ay?+ay[1]:gb>=0?30+gb*5:bi>=0?(bi+1)*5:stone||kin?0:sakura?+sakura[1]:zt?zt:kral?50:Math.abs(parseInt(herd,10));
    let f=fights.get(h.key);
    const pencere=Math.floor(t/1000/KD_ELIT.ara),elit=!f&&lvl>=3&&/^hunt_\d_\d+_\d+$|^sk(2[5-9]|3\d|4[0-5])b?_\d+$|^ay(4[5-9]|5\d|60)b?_\d+$/.test(h.key)&&elitBiten.get(h.key)!==pencere&&kdElitMi(h.key,t);
    if(!f){
     if(fights.size>=600)continue;
     f={key:h.key,elit,boss:ap?ap[0]:kral?'Altın Kraliçe Arkhelya':gb>=0?gulcan[gb]:chiefs[bi],damage:new Map(),hp:kin||Math.round(stone?.[0]??(ap?ap[2]:ay?(AY_ROL[ay[1]+ay[2]]||1)*(ay[3]?6:1):gb>=0?15:sakura?(SK_ROL[sakura[1]+sakura[2]]||1)*(sakura[3]?2:1):bi>=0?10:kral?10:zt===50?2.2:1)*kdCanOf(lvl)*(elit?KD_ELIT.can:1)),x:h.x,z:h.z,contributors:new Set(),owner:p.id};
     fights.set(h.key,f);
    }
    if(!f.hp||!near(f,h,32))continue;
    const tavan=Math.max(5000,Math.min(40000,p.power*14));// tek vuruşun üst sınırı oyuncunun saldırı gücüne bağlıdır
    if(f.boss)f.damage.set(p.id,{name:p.name,d:(f.damage.get(p.id)?.d||0)+Math.min(h.damage,tavan,f.hp)});
    f.hp=Math.max(0,f.hp-Math.min(h.damage,tavan));f.contributors.add(p.id);
    if(!f.hp){
     if(f.elit){elitBiten.set(h.key,pencere);if(elitBiten.size>400)elitBiten.delete(elitBiten.keys().next().value)}
     if(f.boss)news(f.boss+' yenildi · '+[...f.damage.values()].sort((a,b)=>b.d-a.d).slice(0,3).map((v,i)=>(i+1)+'. '+v.name+' '+v.d).join(' · '),t);
     f.bonus=new Set();f.shares=new Map();
     for(const g of new Set([...players.values()].map(v=>v.party).filter(Boolean))){
      if(![...g.members].some(id=>f.contributors.has(id)))continue;
      const list=[...g.members].map(find).filter(v=>v&&inWorld(v,t)&&!v.pose.dead&&near(v.pose,f,60));if(list.length<2)continue;
      // Kişi sayısı arttıkça toplam TP büyür; kişi başı pay hafifçe azalır.
      const pool=.35+.75*list.length,sum=list.reduce((a,v)=>a+(v.pose.lvl||1),0);
      for(const v of list)f.shares.set(v.id,{s:Math.round(1000*pool*(g.share==='eq'?1/list.length:(v.pose.lvl||1)/sum))/1000,own:f.contributors.has(v.id)});
     }
     for(const v of players.values())if(v.party&&f.contributors.has(v.id)&&[...v.party.members].some(id=>id!==v.id&&f.contributors.has(id)))f.bonus.add(v.id);
    }
    f.until=t+(f.hp?18000:(ap?.[3]??(ay?.[3]?600:null)??[900,1200,1500,1800][gb]??[900,1800,2700,3600,7200][bi]??stone?.[1]??(kin?20:kral?900:zt===50?30:12+lvl%5))*1000);
   }
  }
  const state=[];
  for(const f of fights.values()){
   if(!f.boss&&!near(s,f,125))continue;
   if(f.hp){
    const owner=[...players.values()].find(v=>v.id===f.owner);
    if(!owner||!inWorld(owner,t)||owner.pose.dead||!near(owner.pose,f,40))f.owner=p.id;
    const point=f.owner===p.id&&Array.isArray(msg.units)&&msg.units.find(u=>u?.key===f.key);
    if(point&&Number.isFinite(point.x)&&Number.isFinite(point.z)&&near(point,s,40)&&near(point,f,6)){f.x=point.x;f.z=point.z}
   }
   const credit=!f.hp&&f.contributors.delete(p.id),part=!f.hp&&f.shares?.get(p.id);if(part)f.shares.delete(p.id);
   state.push({...(part?{share:part.s,own:part.own}:{}),group:credit&&f.bonus?.has(p.id),key:f.key,hp:f.hp,x:f.x,z:f.z,lead:f.owner===p.id,remaining:f.until-t,credit});
  }
  return {time:t,peers,state};
 }
 const find=id=>[...players.values()].find(v=>v.id===id);
 let notice=null,eventUntil=0;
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
  if(!['invite','answer','quit','unfriend','guild','announce','event','silence','kick','strike','lose','pshare','pkick','hide','goto','summon','revive'].includes(m.op))return null;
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
   if(han)try{han.guild(p.hero,"create",name)}catch{return fail}
   p.guild={name,members:new Set([p.id])};return null;
  }
  if(m.op==='quit'){
   if(han&&k==='guild')try{han.guild(p.hero,'leave')}catch{return fail}
   if(k==='party'||k==='guild')detach(p,k);
   if(k==='duel'&&p.duel&&m.round===p.duel.key)finish(p.duel,p,t);
   return null;
  }
  if(m.op==='pshare'){if(!p.party||p.party.leader!==p.id)return 'Paylaşımı yalnızca lider değiştirir.';p.party.share=m.v==='eq'?'eq':'lvl';return null}
  if(m.op==='pkick'){if(!o||o===p||!p.party||o.party!==p.party||p.party.leader!==p.id)return 'Gruptan yalnızca lider çıkarır.';detach(o,'party');return null}
  if(m.op==='lose'){if(p.duel&&m.round===p.duel.key&&p.duel.start<=t&&plaza(p.pose)&&!p.forced)finish(p.duel,p,t);return null}
  if(!o||p===o||o.kicked)return fail;
  if(m.op==='unfriend'){p.friends.delete(o.id);o.friends.delete(p.id);return null}
  if(m.op==='strike')return fail;
  if((k==='summon'&&m.op!=='answer')||!['friend','party','guild','duel','summon'].includes(k)||o.muted.has(p.id)||p.muted.has(o.id))return fail;
  if(m.op==='invite'){
   if(k==='duel'){const reason=eligibility(p,o,t);if(reason)return reason}
   if(t<p.nextInvite||o.requests.size>=6||o.requests.has(p.id))return 'Davet bekliyor veya çok hızlısın.';
   if(k==='guild'&&!p.guild)return 'Önce lonca kur.';
   if(k==='party'&&p.party&&p.party.leader!==p.id)return 'Gruba yalnızca lider oyuncu alır.';
   if(k==='party'&&o.party||k==='guild'&&o.guild||k==='friend'&&p.friends.has(o.id))return fail;
   o.requests.set(p.id,{kind:k,mode:k==='duel'&&m.mode==='nohp'?'nohp':'normal',end:t+30000});p.nextInvite=t+2000;return null;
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
   if(han&&k==='guild')try{han.guild(p.hero,'join',o.guild.name)}catch{return fail}
   o[k]??={members:new Set([o.id]),leader:o.id,share:'lvl'};p[k]=o[k];p[k].members.add(p.id);
  }
  return null;
 }
 function details(p,t){
  const d=p.duel,travel=p.travel;p.travel=null;
  return {travel,duelNews:p.duelNews?.until>t?p.duelNews:null,hidden:!!p.hidden,report:report?.until>t?report:null,moderator:p.moderator,guild:p.guild?.name||'',party:p.party?{leader:p.party.leader,share:p.party.share,members:[...p.party.members].map(find).filter(Boolean).map(v=>({id:v.id,name:v.name,cls:v.pose?.cls||'war',lvl:v.pose?.lvl||0,hp:v.pose?.hp??0,dead:!!v.pose?.dead,near:!!(p.pose&&v.pose&&inWorld(v,t)&&near(p.pose,v.pose,60))}))}:null,
   notice:notice?.until>t?notice:null,event:eventUntil>t,
   invites:[...p.requests].map(([id,v])=>({id,kind:v.kind,...(v.kind==='duel'?{mode:v.mode}:{})})),
   duel:d?{id:d.ids.find(id=>id!==p.id),key:d.key,foeHp:find(d.ids.find(id=>id!==p.id))?.pose?.hp,mode:d.mode,hits:d.inbox[p.id].splice(0),map:d.map,draw:d.draw,winId:d.winId,winner:d.winner,elapsed:Math.max(0,t-d.start),wait:Math.ceil((d.start-t)/1000)}:null};
 }
 function sweep(){
  const t=clock();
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
  error=social(p,msg,other,t);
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
   else if(typeof msg.to!=='string'||msg.to&&(!other||other===p||other.muted.has(p.id)||p.muted.has(other.id)))error='Özel mesaj iletilemedi.';
   else if(p.last.length>=6||t-p.last.at(-1)<550)error='Biraz yavaşla. Mesaj gönderilmedi.';
   else{
    p.last.push(t);
    history.push({seq:++seq,time:t,id:p.id,name:p.name,to:msg.to,recipient:other?.name||'',body:text});
    sweep();
   }
  }
  const since=Number.isSafeInteger(msg.since)?msg.since:0;
  const messages=history.filter(m=>m.seq>since&&!p.muted.has(m.id)&&(!m.to||m.id===p.id||m.to===p.id)).slice(-100);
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
  return {...(han?{persistent:true,market,...(han.bazaarId?{bazaarId:han.bazaarId+'-'+p.hero}:{})}:{}),world:world(p,msg,t),social:details(p,t),id:p.id,token:p.token,cursor:seq,messages,error,players:[...players.values()].map(v=>({id:v.id,name:v.name,title:v.title,muted:p.muted.has(v.id),friend:p.friends.has(v.id),party:!!p.party&&v.party===p.party,guild:v.guild?.name||'',lvl:v.pose?.lvl||0}))};
 }
 return {handle,sweep};
}
if(typeof module!=='undefined'&&module.exports){
 module.exports={makeRoom};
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
