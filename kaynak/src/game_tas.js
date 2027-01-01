/* =================== GEZGİN METİNLER (303) ===================
   Kesilen metin aynı yerde değil, kendi bölgesindeki başka bir noktada doğar. Her taşın bir ilk yeri ve en çok dört yedek yeri vardır;
   yerler harita kurulurken, bitkiden önce seçilir, böylece herkeste aynıdır. Sıradaki yeri kaç kez kesildiği belirler: KD_TAS_N.
   Sayılar yalnız büyür ve odada birleşir (sohbet.js "tas"); böylece iki oyuncu taşı aynı yerde görür. Oda el değiştirse de korunur. */
const KD_TAS_N=new Map(),KD_TAS_AD='kut_tas_v1';let kdTasGonder=false,kdTasT=0;
const kdTasV=()=>{let v=0;for(const n of KD_TAS_N.values())v+=n;return v};
try{for(const [k,n] of Object.entries(JSON.parse(localStorage.getItem(KD_TAS_AD)||'{}')))if(Number.isSafeInteger(n)&&n>0&&n<1e6)KD_TAS_N.set(k,n)}catch{}
const kdTasYaz=()=>{try{localStorage.setItem(KD_TAS_AD,JSON.stringify(Object.fromEntries(KD_TAS_N)))}catch{}};
// Taşın bütün yerleri, dünya konumuyla; ilki haritanın asıl yeridir.
const KD_TAS_YER=new Map();
function kdTasYerleri(key){
 let L=KD_TAS_YER.get(key);if(L)return L;
 const m=key.startsWith('skm')?SK_METIN.find(q=>q.key===key):key.startsWith('aym')?AY_METIN.find(q=>q.key===key):null,o=key.startsWith('skm')?SKO:AYO;
 L=m?[[m.x+o,m.z],...(m.ek||[]).map(([x,z])=>[x+o,z])]:KD_KOR_PLAN.has(key)?[KD_KOR_PLAN.get(key),...(KD_KOR_EK.get(key)||[])]:[];
 if(L.length)KD_TAS_YER.set(key,L);return L}
// Taşı sıradaki yerine koyar; harita işaretleri de onunla gider.
function kdTasKoy(e,c=cfgOf(e)){
 const key=e.korKey,L=kdTasYerleri(key);e.tasN=KD_TAS_N.get(key)||0;if(!L.length)return [c.zx,c.zz];
 const [x,z]=L[e.tasN%L.length];if(e.x===x&&e.z===z)return [x,z];
 c.zx=e.x=x;c.zz=e.z=z;e.obj.position.set(x,gY(x,z),z);
 const u=e.obj.userData;for(const k of ['korGround','korBeam'])if(u[k]){u[k].removeFromParent();u[k].geometry.dispose();u[k].material.dispose();u[k]=null}// yer izi araziye göre yeniden kurulur
 const m=key.startsWith('skm')?SK_METIN.find(q=>q.key===key):key.startsWith('aym')?AY_METIN.find(q=>q.key===key):null;
 if(m){m.x=x-(key.startsWith('skm')?SKO:AYO);m.z=z}else{const f=YELKOR_ATLAS.find(q=>q.id===key);if(f){f.x=x;f.z=z}}
 return [x,z]}
function kdTasBirles(w){// odanın sayılarıyla birleşir
 if(!Number.isFinite(w?.tasV))return;let d=0;
 if(w.tas&&typeof w.tas==='object')for(const [k,n] of Object.entries(w.tas).slice(0,300))if(Number.isSafeInteger(n)&&n>0&&n<1e6&&n>(KD_TAS_N.get(k)||0)){KD_TAS_N.set(k,n);d=1}
 if(d)kdTasYaz();kdTasGonder=kdTasV()>w.tasV}
{const o=kdPublicFrame;kdPublicFrame=function(){const f=o();if(f.pose){f.tasV=kdTasV();if(kdTasGonder){f.tas=Object.fromEntries(KD_TAS_N);kdTasGonder=false}}return f}}
{const o=kdWorldReply;kdWorldReply=function(w){const r=o(w);kdTasBirles(w);return r}}
// Odada paylaşılan savaşta sayıyı oda artırır; tek başına keserken burada artar.
{const o=kill;kill=function(e){const v=e.dead,r=o.apply(this,arguments);if(!v&&!kdReplay&&e.korKey&&e.dead&&!kdFights.has(e.korKey)){KD_TAS_N.set(e.korKey,(KD_TAS_N.get(e.korKey)||0)+1);kdTasYaz();kdTasGonder=true}return r}}
// İlk yerleşim ve başka oyuncunun uzakta kestiği taşlar: yalnız el değmemiş taş taşınır.
{const o=update;update=function(dt){o(dt);kdTasT-=dt;if(kdTasT>0)return;kdTasT=.5;
 for(const e of ents)if(e.korKey&&!e.dead&&e.hp>=e.maxhp&&!e.waveDone&&e.tasN!==(KD_TAS_N.get(e.korKey)||0)&&e!==target)kdTasKoy(e)}}
// Slotla gelen yardımcılar düşük seviyede hafif vurur: yeni oyuncu dört hayvanla baş edebilir, 15. seviyede tam güçtür.
const kdYanGuc=lv=>Math.min(1,.25+.05*lv);
{const o=hurtMe;hurtMe=function(d,a,e,...r){return o(e?.kdYan&&e.starter?d*kdYanGuc(cfgOf(e).lvl):d,a,e,...r)}}
window.__tas={ayaz:async()=>{P.lvl=60;calc();await ayLoad();skArrive(AYO+17,522,'Akhisar')},say:()=>{const S={};for(const e of ents)if(e.korKey){const a=e.korKey.slice(0,3);(S[a]??=[]).push(kdTasYerleri(e.korKey).length)}return JSON.stringify(Object.fromEntries(Object.entries(S).map(([a,L])=>[a,L.length+' taş, yer '+Math.min(...L)+'-'+Math.max(...L)+' ort '+(L.reduce((x,y)=>x+y,0)/L.length).toFixed(1)])))},
 kes(key){const e=ents.find(q=>q.korKey===key);const a=[Math.round(e.x),Math.round(e.z)];e.hp=0;kill(e);e.rT=.05;__fast(4,33);return JSON.stringify([a,[Math.round(e.x),Math.round(e.z)],e.dead,KD_TAS_N.get(key),+(e.obj.position.y-gY(e.x,e.z)).toFixed(2),e.obj.visible])},
 L:()=>ents.filter(e=>e.korKey).map(e=>e.korKey),yer:k=>kdTasYerleri(k).map(p=>p.map(Math.round)),git(k,i=0){const [x,z]=kdTasYerleri(k)[i];P.x=x+4;P.z=z+4;P.y=gY(P.x,P.z);return [x,z]},N:()=>Object.fromEntries(KD_TAS_N),V:kdTasV,birles:kdTasBirles};
window.__slot=(sv=1,sn=10)=>{const g=god;god=false;P.lvl=sv;calc();try{return kdSlotOlc(sv,sn)}finally{god=g}};
function kdSlotOlc(sv,sn){// sınama: seviye sv iken en yakın uygun hayvana vurur, gelenleri ve alınan hasarı sayar
 const s=HUNT_SLOTS.filter(q=>YELKOR_STARTERS[q.type].lvl===sv)[0];P.x=s.pos[0]+2;P.z=s.pos[1]+2;P.y=gY(P.x,P.z);__fast(80,33);const e=ents.filter(q=>q.huntSlot&&!q.dead&&!q.chief&&cfgOf(q).lvl===sv).sort((a,b)=>d2(a)-d2(b))[0];if(!e)return 'yok';
 P.x=e.x+1.6;P.z=e.z;P.y=gY(P.x,P.z);P.hp=S.hp;const ad=kdSlotAd(e),uye=ents.filter(q=>!q.dead&&kdSlotAd(q)===ad).length,h0=P.hp;let hasar=0,son=h0;hurtEnt(e,.01,'normal');for(let i=0;i<sn*30;i++){__fast(1,33);if(P.hp<son)hasar+=son-P.hp;son=P.hp=S.hp}
 return JSON.stringify({tur:e.type,uye,durum:ents.filter(q=>kdSlotAd(q)===ad).map(q=>q.state+(q.dead?'x':'')+d2(q).toFixed(1)).join(' '),baska:ents.filter(q=>q.state==='chase'&&kdSlotAd(q)!==ad).length,can:Math.round(h0),hasar:Math.round(hasar),sn})}
