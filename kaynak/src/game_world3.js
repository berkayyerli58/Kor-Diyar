
/* =================== CANAVAR GRUPLARI · BİNEK DÜZENİ · DEMİRCİ · ÖĞRETİCİ GÖREVLER =================== */
// ---- 147: sakin / saldırgan / elit / patron davranışı, sürü, yardım çağrısı, bölgeye dönüş ----
const AGGR_LV=14;// bu seviyenin altındaki türler sakindir (saldırılınca karşılık verir)
function tagMob(e){if(e.kind!=='mob')return;const c=cfgOf(e);e.passive=!e.elite&&!e.dg&&c.lvl<AGGR_LV;e.leash=e.elite?55:40}
{const _sm=spawnMob;spawnMob=function(...a){const e=_sm(...a);if(e)tagMob(e);return e}}
{const _me=makeElite;makeElite=function(e){_me(e);e.passive=false;e.leash=55}}
function formPacks(){const by={};for(const e of ents)if(e.kind==='mob'&&!e.guard&&!e.elite&&!e.dg)(by[e.type]=by[e.type]||[]).push(e);let g=0;
 for(const t in by){const L=by[t];for(let i=0;i<L.length;){const n=Math.min(L.length-i,[1,3,3,4,5][RI(0,4)]);if(n<2){i+=n;continue}const lead=L[i];g++;
  for(let k=0;k<n;k++){const e=L[i+k];e.grp='p'+g;if(k>0){const a=R(0,6.28),r=R(1.5,4);const x=lead.hx+Math.cos(a)*r,z=lead.hz+Math.sin(a)*r;if(walkable(x,z)&&!isWater(x,z,H(x,z))){e.hx=x;e.hz=z;e.x=x;e.z=z}}}i+=n}}}
{const _u=updMob;updMob=function(e,dt){const c=cfgOf(e);if(e.passive&&!e.provoked&&e.state==='idle'){const a=c.aggro;c.aggro=0;_u(e,dt);c.aggro=a}else _u(e,dt);
  // yaşam bölgesinden çok uzaklaşan geri döner
  if(e.state==='chase'&&!e.guard&&Math.hypot(e.x-e.hx,e.z-e.hz)>(e.leash||40)){e.state='return';e.provoked=false}
  if(e.state==='return'&&Math.hypot(e.x-e.hx,e.z-e.hz)<2)e.provoked=false}}
{const _h=hurtEnt;hurtEnt=function(e,m,k){const was=e.dead;_h(e,m,k);if(was||e.kind!=='mob')return;if(!e.dead){e.provoked=true;if(e.state==='idle')e.state='chase'}
  if(e.grp)for(const o of ents)if(o!==e&&!o.dead&&o.grp===e.grp&&o.state==='idle'&&Math.hypot(o.x-e.x,o.z-e.z)<16){o.provoked=true;o.state='chase'}}}

// ---- 133: ejderha bineği kaldırıldı; kayıtlar benzersiz kimlikle temizlenir ----
delete MOUNTS.dragon;
function fixMounts(){const own=P.mounts||[];if(own.includes('dragon')){P.gold+=400000;log('Kızıl Ejder bineği oyundan kaldırıldı; bedeli (400.000 akçe) iade edildi.','#f3d36a')}
 P.mounts=own.filter(id=>MOUNTS[id]);if(P.mnt&&!MOUNTS[P.mnt])P.mnt=P.mounts[0]||null;if(P.ride&&!MOUNTS[P.ride])P.ride=null}
{const _e=enterWorld;enterWorld=async function(){await _e();fixMounts();for(const e of ents)tagMob(e);calc()}}

// ---- 142: geliştirme yalnızca demircide; envanterden sürükle-bırak; kıvılcım ve çekiç sesi ----
{const _t=toggleWin;toggleWin=function(id){if(id==='wUp'&&$('#wUp').hidden&&!nearNpc('demirci')){log('Ekipman geliştirme yalnızca Demirci Ozan\'ın yanında yapılır.','#b9a98a');return}_t(id)}}

function kdShowForge(d){
 if(dead||!nearNpc('demirci')||!d?.it)return;
 const i=P.inv.indexOf(d.it);
 if(d.slot?P.eq[d.slot]!==d.it:i<0)return;
 sel=d.slot?{src:'eq',slot:d.slot}:{src:'inv',i};kdSelected=null;
 $('#wUp').hidden=false;renderUp();renderInv();
}
function kdSmithTarget(e){
 if(!kdGearDrag||dead)return null;
 const n=NPCS.find(n=>n.id==='demirci');
 if(!n)return null;
 if(e.target.closest?.('#wUp')||n.el?.contains(e.target))return n;
 if(e.target!==renderer.domElement)return null;
 const hit=hoverAt(e.clientX,e.clientY);
 return hit?.kind==='npc'&&hit.o===n?n:null
}
document.addEventListener('dragover',e=>{if(kdSmithTarget(e)){e.preventDefault();e.dataTransfer.dropEffect='move'}});
document.addEventListener('drop',e=>{
 const n=kdSmithTarget(e);if(!n)return;
 e.preventDefault();const d=kdGearDrag;kdGearDrag=null;
 if(d.it.type==='kanat'){log('Kanatlar geliştirilemez.');return}
 if(nearNpc(n.id)){cancelCmd();NPC_OPEN=n;kdShowForge(d)}
 else{cmdNpc(n);if(CMD?.n===n)CMD.forgeGear=d}
});
new MutationObserver(()=>{for(const s of document.querySelectorAll('#wInv [data-i],#wInv [data-eq]'))if(!s.draggable)s.draggable=true}).observe(document.getElementById('wInv')||document.body,{subtree:true,childList:true});
{const _d=doUp;doUp=function(){if(dead||!nearNpc('demirci')){log('Demirci Ozan’a yaklaş.');return}const it=getSel(),p0=it?it.plus:0;if(!_d())return;const n=NPCS.find(x=>x.id==='demirci');if(!n)return;const ok=it&&it.plus>p0;
 if(n.obj&&n.an)n.an.once&&n.an.once('atk1',1.2);playSnd('metal',n.x,n.z,1);later(.25,()=>playSnd('metal',n.x,n.z,.8));
 const ax=n.x+Math.sin(n.f)*1.2,az=n.z+Math.cos(n.f)*1.2;sparkFx(ax,gY(ax,az)+1,az,ok?0xffd060:0xff6a3a,ok?18:8);flash(ax,gY(ax,az)+1,az,ok?0xffe0a0:0xff7040,2.4,.35);if(ok)lightBurst(ax,gY(ax,az)+1.5,az,0xffd060,25,.3)}}

// ---- 150: 1-10 öğretici görevler (sırayla, seviyeye uygun ödül) ----
const TUT=[{id:'t_eq',n:'İlk silahını kuşan',d:'Envanteri (I) aç ve bir silahı kuşan.',chk:()=>!!P.eq.silah,rw:{gold:150,exp:60}},
 {id:'t_kill',n:'İlk canavarını yen',d:'Köyün dışındaki bir yaratığa tıkla ve onu yen.',ev:'kill',rw:{gold:200,exp:120}},
 {id:'t_pick',n:'Yerdeki eşyayı topla',d:'Düşen bir eşyanın adına tıkla ya da Z ile topla.',ev:'pick',rw:{gold:150,exp:90,pot:5}},
 {id:'t_smith',n:'Demirciyi ziyaret et',d:'Kut Köyü\'ndeki Demirci Ozan\'a tıkla.',ev:'npc_demirci',rw:{gold:250,exp:150}},
 {id:'t_seal',n:'İlk Kadim Mührü yok et',d:'Haritadaki parlayan kristal kümelerden birini parçala.',ev:'seal',rw:{gold:600,exp:500}},
 {id:'t_lv10',n:'5. seviyeye ulaş',d:'Avlan, görevleri tamamla ve güçlen.',chk:()=>P.lvl>=SPEC_LV,rw:{gold:1500,exp:0}},
 {id:'t_spec',n:'Sınıf yeteneklerini aç',d:'Yetenek Ustası Doruk’tan eğitim al.',chk:()=>!!P.spec,rw:{gold:2000,exp:800,mats:{upstone:1}}}];
function tutCur(){P.tut=P.tut||0;return TUT[P.tut]||null}
function tutDone(){const t=tutCur();if(!t)return;P.tut++;const r=t.rw;P.gold+=r.gold||0;if(r.exp)gainExp(kdXpLimit(r.exp,'quest'));if(r.pot)P.pot+=r.pot;if(r.mats)for(const k in r.mats)P.mats[k]=(P.mats[k]||0)+r.mats[k];
 banner('Görev tamamlandı');log(`Görev tamamlandı: ${t.n} · +${fmt(r.gold||0)} akçe${r.exp?' · +'+fmt(r.exp)+' TP':''}`,'#f3d36a');playSnd('coin');renderTut();save()}
function tutEv(ev){const t=tutCur();if(t&&t.ev===ev)tutDone()}
const TUTEL=document.createElement('div');TUTEL.className='k-track k-tut';document.body.appendChild(TUTEL);
function renderTut(){const t=tutCur();TUTEL.hidden=!t||!started||DGS.on;if(!t)return;TUTEL.innerHTML=`<div class="k-tt">Başlangıç · ${P.tut+1}/${TUT.length}</div><div class="k-st cur"><b>${esc(t.n)}</b><span>${esc(t.d)}</span></div>`}
{const _k=kill;kill=function(e){const s=e.kind;_k(e);if(s==='mob'||s==='boss')tutEv('kill');if(s==='stone')tutEv('seal')}}
{const _p=pickDrop;pickDrop=function(o,...a){const ok=_p(o,...a);if(ok)tutEv('pick');return ok}}
{const _c=cmdNpc;cmdNpc=function(n){_c(n);const w=setInterval(()=>{if(NPC_OPEN===n){clearInterval(w);tutEv('npc_'+n.id)}if(!CMD||CMD.n!==n)clearInterval(w)},300)}}
{const _u=update;update=function(dt){_u(dt);if(frameN%30===0){const t=tutCur();if(t&&t.chk&&t.chk())tutDone();renderTut()}}}
window.__tut=()=>JSON.stringify({tut:P.tut,cur:tutCur()&&tutCur().id});
{const _e=enterWorld;enterWorld=async function(){await _e();formPacks();renderTut()}}
