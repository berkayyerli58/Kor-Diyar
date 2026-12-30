/* =================== BAŞLANGIÇ BECERİLERİ (272) ===================
   Yeni öğrenilen yolun becerileri kapalı gelir; oyuncu 5 puanı istediği beceriye verir ve becerisini çubuğa kendisi sürükler.
   Çubukta başlangıçta yalnız 1. yuvada küçük can iksiri vardır. Daha önce açılmış beceriler ve kurulmuş çubuklar değişmez. */
const KD_BEC_PUAN=5,kdBecBos=k=>({a:SPECS[k].act.map(()=>0)});
const kdBecTus=()=>KD_KEYS.map((_,i)=>i===0?{kind:'pot',id:'hp'}:null);
{const o=kdQuickSlots;kdQuickSlots=function(){if(!Array.isArray(P.quickSlots)){P.quickSlots=kdBecTus();P.kdAuraQuick=P.kdAtesQuick=1}return o()}}
{const o=kdAyTus;kdAyTus=function(L,k){return Array.isArray(L)?o(L,k):kdBecTus()}}
// Bir yol ilk kez açılırken çağrılır; is, yolu gerçekten açan işlevdir.
function kdBecIlk(p,k,is){
 const yeni=!p.ss?.[k]&&(!p.specInit||p.kdSerbest);if(!yeni)return is();
 const bos=!p.specInit,eskiTus=Array.isArray(p.quickSlots)?p.quickSlots.map(q=>q?.kind==='skill'?null:q):null;p.ss=p.ss||{};p.kdMageRev=5;p.kdZihinRev=5;p.kdSkillRevision=2;const once={...p.ss};p.ss[k]=kdBecBos(k);
 const r=is();if(!r){p.ss=once;return r}
 p.ss[k]=kdBecBos(k);p.kdSerbest=1;p.kdAuraQuick=p.kdAtesQuick=1;for(const d of Object.keys(p.ss))if(!(d in once)&&d!==k)delete p.ss[d];// öteki yol kendi seçiminde açılır
 p.sp=(p.sp||0)+KD_BEC_PUAN;p.quickSlots=eskiTus||kdBecTus();
 if(p===P){calc();renderHot();refreshWins();save();log((bos?'':'Yeni yolun için ')+KD_BEC_PUAN+' beceri puanı kazandın. L ile yeteneklerini aç, istediğine puan ver, sonra sürükleyip çubuğa bırak.','#ffd27a')}
 return r}
{const o=kdAyDalSec;kdAyDalSec=function(k,s){return kdBecIlk(P,k,()=>o(k,s))}}
{const o=kdWarDalSec;kdWarDalSec=function(k,s){return kdBecIlk(P,k,()=>o(k,s))}}
{const o=kdMagDalSec;kdMagDalSec=function(k,s){return kdBecIlk(P,k,()=>o(k,s))}}
{const o=kdNinDalSec;kdNinDalSec=function(k){// Ninja yol değiştirince harcadığı puan geri gelir; açılış puanı ikinci kez verilmez.
 const e=P.ninDal,a=P.kdSerbest&&e?P.ss?.[e]?.a:null;if(!a)return kdBecIlk(P,k,()=>o(k));
 const n=a.filter(v=>v>0).length;P.ss[k]=kdBecBos(k);const r=o(k);if(!r){delete P.ss[k];return r}P.ss[k]=kdBecBos(k);P.sp=(P.sp||0)+n;P.quickSlots=kdBecTus();calc();renderHot();refreshWins();save();return r}}
{const o=kdLesson;kdLesson=function(p,near){if(!near||p.lvl<SPEC_LV||p.specInit)return o(p,near);const k=kdDalOf(p);return k?kdBecIlk(p,k,()=>o(p,near)):o(p,near)}}
window.__bec=()=>({sp:P.sp,ss:P.ss,q:P.quickSlots,s:P.kdSerbest,spec:P.spec});
// Sınama: verilen seviye ve artıdaki oyuncu en yakın uygun sürüyle iksirsiz dövüşür; kaybedilen can, vuruş sayısı ve süre ölçülür.
window.__olc=(lv,plus=3,adet=5,tur=null,giy=['silah','zirh','kask','kolye','kupe','bilezik','ayak'])=>{god=false;protT=0;P.lvl=lv;P.exp=0;const kl=KD_KADEME.filter(k=>k<=lv).pop()||1;for(const s of SLOTS){if(!giy.includes(s)){if(giy.length<7)delete P.eq[s];continue}const it=makeItem(s,kl,0,0);it.gearClass=P.cls;it.plus=plus;it.b=[];P.eq[s]=it}
 calc();const ok=HUNT_SLOTS.filter(s=>CFG.monsters[s.type]&&!s.boss&&(tur?s.type===tur:CFG.monsters[s.type].lvl<=lv)).sort((a,b)=>CFG.monsters[b.type].lvl-CFG.monsters[a.type].lvl)[0];if(!ok)return 'yok';
 P.x=ok.pos[0]+2;P.z=ok.pos[1]+2;P.y=gY(P.x,P.z);cancelCmd();P.hp=S.hp;__fast(60,33);let kayip=0,vurus=0,enCok=0,t=0,ol=new Set(),son=P.hp=S.hp;const tip={};
 for(;t<60&&ol.size<adet;t+=.033){const L=ents.filter(e=>e.kind==='mob'&&!e.dead&&Math.hypot(e.x-P.x,e.z-P.z)<16).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z));for(const e of L)e.kdSay=1;if((!CMD||CMD.e?.dead)&&L[0])cmdAttack(L[0]);const canli=L.slice();__fast(1,33);for(const e of canli)if(e.dead&&!ol.has(e)){ol.add(e);tip[e.type]=(tip[e.type]||0)+1}
  if(P.hp<son-.5){const d=son-P.hp;kayip+=d;vurus++;enCok=Math.max(enCok,d)}P.hp=son=S.hp;P.mp=S.mp;dead=false}
 return [lv,'+'+plus,ok.type+' Sv.'+CFG.monsters[ok.type].lvl,'HP',Math.round(S.hp),'def',Math.round(S.def),'sure',t.toFixed(1),'olen',ol.size,'vurus',vurus,'ort%',(100*kayip/Math.max(1,vurus)/S.hp).toFixed(1),'enCok%',(100*enCok/S.hp).toFixed(1),'toplam%',(100*kayip/S.hp).toFixed(0)].join(' ')};
window.__red=()=>{const R={};if(!kdRushContact.kdSay){const o=kdRushContact;kdRushContact=function(e,a){const s=a!==e.kdRush?'rushYok'+(e.dead?'Olu':''):e.dead?'olu':e.state!=='chase'?'durum '+e.state:e.an.cur!==a.action?'klip '+(e.an.cur?.getClip?.().name):e.stun>0?'sersem':e.kt>0?'itme':!canBeHit()?'vurulamaz':inSafe()?'guvenli':'',r=o(e,a),k=r?'ISABET':s||'uzak '+((Math.hypot(P.x-e.x,P.z-e.z)-a.stop)*10|0)/10;kdRushContact.kdSay[k]=(kdRushContact.kdSay[k]||0)+1;return r}}kdRushContact.kdSay=R;const h=hurtMe;hurtMe=function(){const r=h.apply(this,arguments);const k='hasar '+(r>0)+(protT>0?' korunma':'')+(god?' god':'');R[k]=(R[k]||0)+1;return r};return R};
