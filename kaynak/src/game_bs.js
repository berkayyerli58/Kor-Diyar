/* =================== BÜYÜLÜ SİLAH USTASI (250): Kara Büyücü'nün ikinci yolu ===================
   Tek el kılıç ve büyülü sol kolla yakın dövüş. Yol Doruk'ta seçilir; iki yolun kademeleri, kısayolları ve beklemeleri ayrı saklanır.
   Kara Büyü Ustası'nın becerileri, asası ve hareketleri bu dosyada değişmez. Hareket game_bs_hareket.js'te, görünüş game_bs_fx.js'te.
   Yetki: oyunda sunucu hakemi yoktur. Hasarı ve büyü çözmeyi alan istemci kendi üzerinde denetler; bu, hileye karşı sunucu güvenliği değildir. */
const KD_MAG_DAL=['mag_element','mag_silah'];
/* Bütün denge sayıları. Dörtlüler: 1, M1, G1 ve P kademesi; aradaki kademeler doğrusal artar. */
const KD_BS_AYAR=Object.freeze({
 sp:.6,                    // tarif edilen SP bedelleri Sv. 120 havuzuna göredir; oyunun havuzuna bu oranla iner
 k:[.05,.50,.82,1.25],     // Keskinlik ve Zırh'ın statü çarpanı
 keskinOlcek:.45,          // tarif edilen saldırı katkısı oyunun saldırı değerlerine bu oranla iner

 akis:1.5,                 // Keskinlik'in saniyelik SP bedeli: doğal yenilenmeyi (saniyede %2) aşsın diye
 emmeTavan:.06,            // can emme: saniyede en çok azami canın bu kadarı
 parmak:{en:4,yan:.7},cozme:{hiz:22,yan:.5},donus:{son:.78,adim:.04},
 korkuMenzil:26
});
SPECS.mag_silah={cls:'mag',n:'Büyülü Silah Ustası',silah:'tek el kılıç',d:'Kılıcını kara büyüyle bileyen yakın dövüşçü. Büyülü sol eliyle zırh deler, rakibinin büyülerini çözer, darbeleri geri çevirir.',col:'#b7a2e8',act:[
 {id:'parmakdarbe',n:'Parmak Darbesi',t:'bs',bs:'parmak',mult:3.0,cd:10,en:4,menzil:2.8,aci:70,sans:[1,5,8,12],sps:[37,100,144,205],st:[4,0],ic:'bsparmak',tur:'Fiziksel',d:'Karanlık gücü parmak uçlarında toplayıp tek noktaya saplarsın. Savunmayı delebilir, sıradan düşmanları yere serer.'},
 {id:'ejderdonus',n:'Ejderha Dönüşü',t:'bs',bs:'donus',mult:3.3,cd:15,en:12,radius:3.6,menzil:2.8,alan:1,isabet:[1,5,8,12],sps:[57,125,173,237],st:[4,0],ic:'bsdonus',tur:'Fiziksel',d:'Alçalır, yükselen tam bir dönüşle çevrendeki herkesi biçersin. Her düşmana bir kez vurur.'},
 {id:'buyucozme',n:'Büyü Çözme',t:'bs',bs:'cozme',mult:2.7,cd:12,en:5,menzil:14,radius:2.2,coz:[2,25,41,62],sure:[8,17,25,35],sps:[36,90,128,180],st:[4],ic:'bscozme',tur:'Büyü',d:'Avucundaki halkalardan karanlık bir küre salarsın. Rakip oyuncunun süreli güçlendirmelerini silebilir ve bir süre yenilemesini engeller.'},
 {id:'buyukeskin',n:'Büyülü Keskinlik',t:'bs',bs:'keskin',ac:1,buff:1,cd:0,emme:[0,5,8,12],sps:[32,140,216,320],akis:[3,13,20,30],st:[4],ic:'bskeskin',d:'Kılıcını kara büyüyle bilersin. Saldırın artar, verdiğin hasarın bir bölümü can olur. Yeniden basınca söner; sürdükçe SP harcar.'},
 {id:'dehset',n:'Dehşet',t:'bs',bs:'dehset',buff:1,cds:[35,58,74,95],sure:[65,100,100,100],v:[2,15,24,37],sps:[66,120,158,210],st:[4],ic:'bsdehset',d:'Karanlığı içine çekip ürkütücü bir aura salarsın. Düz vuruşlar sana daha az işler, uzaktan atışlar ıskalayabilir. Seviyeni aşmayan yaratıklar kışkırtılmadıkça saldırmaz.'},
 {id:'buyuzirh',n:'Büyülü Zırh',t:'bs',bs:'zirh',buff:1,cds:[35,58,74,95],sure:[36,90,128,180],sps:[78,155,209,282],st:[4],ic:'bszirh',d:'Zırhının çatlaklarına karanlık güç dolar. Savunman artar, yakın dövüş darbelerini geri çevirebilir.'}]};
for(const b of SPECS.mag_silah.act)b.col=0xb7a2e8;
refreshBooks();
const KD_BS_FX={keskin:'bsKeskin',dehset:'bsDehset',zirh:'bsZirh'},KD_BS_FXK=['bsKeskin','bsDehset','bsZirh'],KD_BS_AD_FX={bsKeskin:'keskin',bsDehset:'dehset',bsZirh:'zirh'};
Object.assign(FXN,{bsKeskin:'Büyülü Keskinlik',bsDehset:'Dehşet',bsZirh:'Büyülü Zırh',bsCozuk:'Büyü Çözme'});
const kdBsTanim=Object.fromEntries(SPECS.mag_silah.act.map(b=>[b.bs,b]));
function kdMagSilahMi(p=P){return p?.cls==='mag'&&p.spec==='mag_silah'}
const kdBsKilicMi=(it,c)=>!!it?.yay&&!it.rod&&it.type!=='zirh'&&(it.gearClass||c)==='mag';
// Yakın dövüş yalnız bu yol seçiliyken ve kılıç eldeyken açılır; asa her zamanki gibi uzaktan vurur.
function kdBsKilic(p=P){return kdMagSilahMi(p)&&kdBsKilicMi(p.eq?.silah,p.cls)}

/* ---- kılıç vuruşu: .48 / .46 / .51 / .68 sn ---- */
const KD_BS_ARCH={iv:.5325,hit:.46,range:0,dmg:.92};
{const asa=WPN_ARCH.mag;Object.defineProperty(WPN_ARCH,'mag',{enumerable:true,configurable:true,get:()=>kdBsKilic()?KD_BS_ARCH:asa})}
KD_KOMBO.magkilic={pay:KD_BS_VURUS.map(m=>m.d/KD_BS_ARCH.iv),dur:[.030,.048]};

/* ---- kademe sayıları ---- */
const kdBsInt=(p=P)=>typeof kdJournal==='function'?kdJournal(p).stats[4]||0:0;
function kdBsSayi(b,lv,p=P){
 const A=a=>kdAyAra(a,lv),Y=kdAyYuv,o={mp:Math.max(1,Math.round(A(b.sps)*KD_BS_AYAR.sp)),cd:b.cds?Math.round(A(b.cds)):b.cd},K=A(KD_BS_AYAR.k),I=kdBsInt(p);
 if(b.mult)o.mult=b.mult*(1+.042*(Math.max(1,lv)-1));for(const k of ['sans','isabet','coz','emme'])if(b[k])o[k]=Y(A(b[k]));if(b.sure)o.dur=Math.round(A(b.sure));
 if(b.bs==='keskin'){o.akis=Y(A(b.akis)*KD_BS_AYAR.akis);o.v=Math.max(1,Math.round((I*3+(p?.lvl||1)*2)*K*KD_BS_AYAR.keskinOlcek))}
 if(b.bs==='dehset')o.v=Y(A(b.v));
 if(b.bs==='zirh'){o.v=Math.max(1,Math.round((30+I)*K));o.yans=Y(Math.min(60,(I/4+10)*K));o.oran=Math.round(A(KD_AY_AYAR.yansitma.oran))}
 return o}
{const o=skStat;skStat=function(i){const b=SKILLS()[i];if(b?.t!=='bs')return o(i);const l=Math.max(1,skLv(i)),r=kdSkillRank(l);return {...b,name:b.n,...kdBsSayi(b,l),sps:undefined,col:r.hi,lv:l,rank:r.index}}}
{const o=kdCastReach;kdCastReach=function(s,t){return s?.t==='bs'?(s.menzil||2)+(t&&s.bs!=='cozme'?Math.min(1.2,kdBodyRadius(t)*.6):0):o(s,t)}}
{const o=kdMagicClipName;kdMagicClipName=function(s,c){return s?.t==='bs'?kdBsKlip(s.bs):o(s,c)}}
{const o=calc;calc=function(){o();if(!S||P?.cls!=='mag'||!P.fx)return;const k=P.fx.bsKeskin,z=P.fx.bsZirh;
 if(k?.bs&&k.t>0)S.atk=(S.atk||0)+kdBsSayi(kdBsTanim.keskin,k.lv).v;if(z?.bs&&z.t>0)S.def=(S.def||0)+kdBsSayi(kdBsTanim.zirh,z.lv).v}}

/* ---- kılıcı kuşanma ---- */
function kdBsModel(t){t=Math.max(0,Math.min(KD_GEAR_TIERS-1,t|0));if(t)return kdTierWeapon('war',t);if(KD_IRON_SWORD)return KD_IRON_SWORD;if(!kdBsModel.is)kdBsModel.is=loadIronSword().then(()=>{if(me)updWeapon()}).finally(()=>{kdBsModel.is=null});return null}
function kdBsBirak(a){const r=a?.kdBs;if(!r)return;kdWeaponRigRestore(a);if(typeof kdBsIsikBirak==='function')kdBsIsikBirak(a);if(typeof kdForgeGlowDrop==='function')kdForgeGlowDrop(r.holder);kdUnbindWeaponSocket(a,r.holder);r.holder.traverse(o=>{if(o.userData.kdBsOwn)o.material.dispose()});a.kdBs=null;if(a.an)a.an.kdBs=false}
function kdBsTak(a,it){
 kdBsBirak(a);const model=it&&kdBsModel(it.tier);if(!model||!a.an?.c?.acts?.kd_bs_idle)return null;const A=kdBsAvuc(a.obj);if(!A)return null;
 const h=new THREE.Group(),inner=model.clone(true);inner.userData={...model.userData};h.name='kd_bs_kilic';h.add(inner);inner.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.userData.kdBsOwn=true}});
 h.scale.setScalar(1/Math.max(1e-5,A.hand.getWorldScale(new THREE.Vector3()).x)*.94);h.position.copy(A.pos);h.quaternion.copy(A.rot);kdScaleHeldWeapon(inner,h);h.userData.kdCalibratedGrip=true;
 const u=h.userData;for(const [ad,y] of [['GripRight',0],['BladeBase',u.bladeStart],['BladeTip',u.bladeEnd]]){const n=new THREE.Object3D();n.name=ad;n.position.y=y;h.add(n)}
 kdBindWeaponSocket(a,h,'Right','sword');a.kdBs={kind:'mag',hand:A.hand,middle:A.mid,thumb:A.thumb,along:A.along,across:A.across,normal:A.normal,holder:h,inner,fingersSaved:new Map(),it};a.an.kdBs=true;return h}
{const o=updWeapon;updWeapon=function(){
 const it=P?.eq?.silah;if(!me?.meshy||!kdBsKilic()){if(me?.kdBs){kdBsBirak(me);wHold=null;wKey='';if(ATK.actor===me)ATK.on=false}return o()}
 const key='bs_'+(it.tier|0)+'_'+(it.plus|0)+(kdBsModel(it.tier)?'':'~');if(wKey===key)return;wKey=key;if(typeof auraWeapon!=='undefined'&&auraWeapon&&auraWeapon===wHold)kdClearWeaponAura();if(ATK.actor===me)ATK.on=false;
 if(me.kdOlta)kdOltaSok(me);if(me.kdMageStaff)kdMageDetach(me);if(wHold&&!me.kdBs)kdUnbindWeaponSocket(me,wHold);wHold=kdBsTak(me,it)}}
{const o=kdReleasePlayerWeapons;kdReleasePlayerWeapons=function(a){kdBsBirak(a);return o(a)}}
const KD_BS_CEVIR={idle:'kd_bs_idle',kd_guard_idle:'kd_bs_guard',kd_select_idle:'kd_bs_select',walk:'kd_bs_walk',run:'kd_bs_run'};
{const o=playerModelAnim;playerModelAnim=function(ch,g){const an=o(ch,g);if(!ch.acts.kd_bs_idle)return an;an.kdBs=false;const eski=an.kdResolveLoop;an.kdResolveLoop=n=>an.kdBs&&KD_BS_CEVIR[n]||eski?.(n)||n;return an}}
{const o=kdWeaponRigRestore;kdWeaponRigRestore=function(a){const r=a?.kdBs;if(r){for(const [b,q] of r.fingersSaved)b.quaternion.copy(q);r.fingersSaved.clear()}return o(a)}}
{const o=kdWeaponRigAfterPose;kdWeaponRigAfterPose=function(a,dt,m){o(a,dt,m);const r=a?.kdBs;if(!r?.holder.parent)return;kdMageCloseGrip(a.obj,r);r.holder.updateWorldMatrix(true,true)}}

/* ---- yol seçimi ve kayıt ---- */
let kdMagCdSon=[];
const kdBsBul=yay=>{let b=-1,p=-1;P.inv.forEach((it,i)=>{if(it?.type!=='silah'||it.rod||!!it.yay!==yay||!kdGearAllowed(it))return;const q=(it.tier|0)*100+(it.plus|0)*4+(it.r|0);if(q>p){p=q;b=i}});return b};
// Yolun silahı ele gelir: kılıç yoluna geçince en iyi kılıç, büyü yoluna dönünce en iyi asa. Hiçbir eşya kaybolmaz.
function kdBsSilahDegis(k){
 const it=P.eq.silah,yay=k==='mag_silah';if(it&&!it.rod&&!!it.yay===yay)return;
 if(yay&&kdBsBul(true)<0&&!P.kdBsHediye&&P.inv.length+(it?1:0)<=INV_N-(it?0:1)){const y=makeItem('silah',KD_TIER_LV[0],0,0);y.tier=0;y.plus=0;y.gearClass='mag';y.yay=1;P.inv.push(y);P.kdBsHediye=1;log('Doruk sana bir '+kdGearName(y,'mag')+' verdi.','#ffd78a')}
 const i=kdBsBul(yay);if(i>=0){const y=P.inv[i];if(it)P.inv[i]=it;else P.inv.splice(i,1);P.eq.silah=y}
 else if(it&&!yay&&P.inv.length<INV_N){P.inv.push(it);delete P.eq.silah}
}
function kdMagDalSec(k,sessiz=false){
 if(P.cls!=='mag'||!KD_MAG_DAL.includes(k)||P.lvl<SPEC_LV)return false;const eski=P.spec&&KD_MAG_DAL.includes(P.spec)?P.spec:null;if(eski===k)return false;
 if(!sessiz){const n=kdWarDalNeden();if(n){log(n,'#ff8a70');return false}if(k==='mag_element'&&kdBsKilicMi(P.eq?.silah,'mag')&&kdBsBul(false)<0&&P.inv.length>=INV_N){log('Kılıcını koymak için çantanda bir yer aç.','#ff8a70');return false}}
 kdEnsureSpec(P,true);const Y=P.magQuick=P.magQuick&&typeof P.magQuick==='object'?P.magQuick:{},su=eski||kdDalOf(P);if(Array.isArray(P.quickSlots))Y[su]=P.quickSlots.map(a=>a?{...a}:null);
 P.magDal=k;P.specInit=1;P.spec=null;kdBsTemizle(false);if(P.fx)for(const q of ['runHalka','atesHayalet','weaponAura'])delete P.fx[q];
 kdEnsureSpec(P,true);P.quickSlots=Array.isArray(Y[k])?Y[k].map(a=>a?{...a}:null):null;kdPendingSkill=null;cds.fill(0);
 const B=P.magCd&&typeof P.magCd==='object'?P.magCd:(P.magCd={});if(eski)B[eski]={t:Date.now(),c:kdMagCdSon};const z=B[k];if(z&&Array.isArray(z.c))z.c.forEach((c,i)=>{if(i<cds.length)cds[i]=Math.max(0,(+c||0)-(Date.now()-z.t)/1000)});
 kdBsSilahDegis(k);if(typeof auraWeapon!=='undefined'&&auraWeapon)kdClearWeaponAura();wKey='';updWeapon();refreshBooks();calc();renderHot();qEvent('spec','*');refreshWins();save();banner(SPECS[k].n);
 log(SPECS[k].n+' · '+SPECS[k].act.map(a=>a.n).join(' · '),'#ffd78a');if(k==='mag_silah'&&!kdBsKilic())log('Bu yol tek el kılıç ister. Silahçı Kerem’de Kara Büyücü kılıçlarını bulabilirsin.','#ffbd84');return true}
{const o=kdQuickSlots;kdQuickSlots=function(){if(kdMagSilahMi()&&!Array.isArray(P.quickSlots)){P.quickSlots=KD_KEYS.map((_,i)=>i<6?{kind:'skill',id:i}:i===8?{kind:'pot',id:'hp'}:null);P.kdAuraQuick=1}return o()}}
function kdMagDalHtml(){
 if(P.lvl<SPEC_LV&&!spec())return '<p>Henüz hazır değilsin. 5. seviyeye ulaştığında yanıma dön.</p>';const sec=spec()?P.spec:null;
 return '<p class="k-note">'+(sec?'Yolun: <b>'+esc(SPECS[sec].n)+'</b>. İki yolun kademeleri ayrı saklanır; geçiş ücretsizdir, hiçbir şey kaybetmezsin.':'Eğitime hazırsın, '+esc(P.name)+'. İki yoldan birini seç.')+'</p><div class="kd-nin-dal">'+KD_MAG_DAL.map(k=>{const s=SPECS[k],a=P.ss?.[k]?.a;
  return '<section class="'+(sec===k?'on':'')+'"><h4>'+esc(s.n)+'</h4><p>'+esc(s.d)+'</p><ul>'+kdActSira(s).map(i=>{const b=s.act[i],cd=b.cds?b.cds[0]:b.cd;return '<li><i style="'+icoPos(b.ic,38,a?.[i]||0)+'"></i><span><b>'+esc(b.n)+(a?.[i]?' · '+kdRankLabel(a[i]):'')+'</b><small>'+(b.d?esc(b.d)+' · ':'')+(b.ac?'Aç / kapat':cd+' sn')+'</small></span></li>'}).join('')+'</ul>'+(sec===k?'<button class="mb" data-kd-open-skills>Yeteneklerim</button>':'<button class="mb" data-mag-dal="'+k+'">'+(sec?'Bu yola geç':'Bu yolu seç')+'</button>')+'</section>'}).join('')+'</div>'}
{const o=renderSysBody;renderSysBody=function(){if(sysKind!=='master'||P.cls!=='mag')return o();if($('#wSys').hidden)return;$('#sysT').textContent='Yetenek Ustası Doruk';$('#sysBd').innerHTML=kdMagDalHtml()}}
document.addEventListener('click',e=>{const k=e.target.closest('[data-mag-dal]')?.dataset.magDal;if(k&&!dead&&sysKind==='master'&&nearNpc('ustasi')&&kdMagDalSec(k))openSys('master')});
// Büyü yolunda kılıç kuşanılmaz: asa hareketleri kılıçla oynatılmaz.
{const o=equipSel;equipSel=function(){const it=getSel();if(sel?.src==='inv'&&it?.type==='silah'&&P.cls==='mag'&&kdBsKilicMi(it,'mag')&&!kdMagSilahMi()){log('Bu kılıcı yalnız Büyülü Silah Ustası kullanır. Yolunu Doruk’ta seçebilirsin.','#ffbd84');return}return o.apply(this,arguments)}}
{const o=enterWorld;enterWorld=async function(){const r=await o.apply(this,arguments);if(started&&P?.cls==='mag'){kdBsYukle();if(P.lvl>=SPEC_LV&&!P.kdBsHaber){P.kdBsHaber=1;if(!P.magDal)log('Doruk artık ikinci bir yol öğretiyor: Büyülü Silah Ustası. Geçiş ücretsiz, eski becerilerin olduğu gibi kalır.','#ffd78a')}}return r}}

/* ---- süreli etkiler ---- */
function kdBsVer(ad,lv,sure){P.fx??={};P.fx[KD_BS_FX[ad]]={bs:1,v:kdBsSayi(kdBsTanim[ad],lv).v,t:sure,lv,cls:'mag',col:kdSkillRank(lv).hi};calc();if(typeof kdLookT!=='undefined')kdLookT=0;updHud()}
function kdBsKapat(k,yazi){if(!P?.fx?.[k])return false;delete P.fx[k];calc();if(typeof kdLookT!=='undefined')kdLookT=0;if(yazi)log(yazi,'#b9a98a');updHud();return true}
function kdBsTemizle(hepsi=true){let n=0;for(const k of hepsi?[...KD_BS_FXK,'bsCozuk']:KD_BS_FXK)if(P?.fx?.[k]){delete P.fx[k];n++}if(n){calc();if(typeof kdLookT!=='undefined')kdLookT=0}return n}
// Kayıttan dönen etkiler: Keskinlik kapalı gelir, süreliler en çok kendi süresi kadar sürer.
function kdBsYukle(){let d=0;for(const k of KD_BS_FXK){const f=P.fx?.[k];if(!f)continue;if(k==='bsKeskin'||!kdMagSilahMi()||!(f.t>0)){delete P.fx[k];d=1;continue}f.bs=1;f.lv=clamp(f.lv|0,1,34);f.t=Math.min(f.t,kdBsSayi(kdBsTanim[KD_BS_AD_FX[k]],f.lv).dur)}const z=P.fx?.bsCozuk;if(z)z.t=Math.min(z.t||0,35);if(d)calc()}
{const o=die;die=function(){const r=o.apply(this,arguments);if(!kdReplay&&dead)kdBsTemizle();return r}}
function kdBsTick(dt){
 if(P.cls==='mag')kdMagCdSon=Array.from(cds);const F=P.fx;if(!F)return;
 const k=F.bsKeskin;if(k?.bs&&P.cls==='mag'){if(dead||!kdMagSilahMi())kdBsKapat('bsKeskin');else if(!kdBsKilic())kdBsKapat('bsKeskin','Kılıcın elinden çıktı, Büyülü Keskinlik söndü.');else{k.t=3600;if(!god)P.mp=Math.max(0,P.mp-kdBsSayi(kdBsTanim.keskin,k.lv).akis*dt);if(P.mp<=0)kdBsKapat('bsKeskin','SP bitti, Büyülü Keskinlik söndü.')}}
 // Çözülen büyüler süre bitene dek geri gelmez; yeni eklenen de silinir.
 if(F.bsCozuk?.t>0)kdBsSil();
 kdBsEm.ak=Math.max(0,kdBsEm.ak-S.hp*KD_BS_AYAR.emmeTavan*dt)}
{const o=update;update=function(dt){o(dt);if(started&&P&&!kdReplay&&!PAUSED)kdBsTick(dt)}}
{const o=kdLook;kdLook=function(){const l=o.apply(this,arguments);for(const k of [...KD_BS_FXK,'bsCozuk']){const b=P.fx?.[k];if(b?.t>0)l.fx[k]={v:b.v,t:Math.round(b.t),lv:b.lv,col:b.col}}return l}}
{const o=kdSetLook;kdSetLook=function(p,l){const r=o.apply(this,arguments);for(const k of [...KD_BS_FXK,'bsCozuk']){const b=l.fx?.[k];if(b&&b.t>0&&(k==='bsCozuk'||p.cls==='mag'))p.fx[k]={bs:1,v:+b.v||0,t:Math.min(3600,+b.t),cls:p.cls,lv:clamp(b.lv|0,1,34),col:b.col}}return r}}

/* ---- Büyü Çözme: silinebilen etkilerin tek listesi ----
   Yalnız becerilerin verdiği süreli olumlu etkiler. Yemek, iksir, tılsım, zehir, eşya, binek, görev ve yetki burada yer almaz. */
const KD_COZULUR=Object.freeze({fury:'Öfke',weaponAura:'Silah Güçlendirme',irade:'Demir İrade',runHalka:'Karanlık Koruma',atesHayalet:'Ateş Hayaleti',ayBlessing:'Kutsama',ayYansit:'Yansıtma',ayYardim:'Ejderha Yardımı',ayCabuk:'Çabukluk',aySaldiri:'Saldırı+',gizli:'Kamuflaj',golge:'Gölge',ruzgar:'Rüzgâr Adımı',bsKeskin:'Büyülü Keskinlik',bsDehset:'Dehşet',bsZirh:'Büyülü Zırh'});
function kdBsSil(){const L=[];for(const k in KD_COZULUR)if(P?.fx?.[k]){delete P.fx[k];L.push(KD_COZULUR[k])}if(L.length){calc();if(typeof auraWeapon!=='undefined'&&auraWeapon&&!P.fx.weaponAura)kdClearWeaponAura();if(typeof kdLookT!=='undefined')kdLookT=0;updHud()}return L}
// Beceri → verdiği etki. Çözülmüşken bu beceriler başlatılamaz; saldırılar açık kalır.
const kdCozEtki=s=>!s?null:s.t==='weaponAura'?'weaponAura':s.t==='fury'?'fury':s.t==='guardRing'?'runHalka':s.t==='ates'?'atesHayalet':s.t==='blessing'?'ayBlessing':s.zh==='irade'?'irade':s.t==='ay'&&s.buff&&s.ay!=='sifa'?'ayBlessing':s.t==='bs'&&s.buff?KD_BS_FX[s.bs]:s.t==='nin'&&s.buff?'gizli':null;
function kdBsCozul(lv,kimden=''){
 if(dead||!P)return false;const s=kdBsSayi(kdBsTanim.cozme,lv),z=P.fx?.bsCozuk;P.fx??={};const L=kdBsSil();P.fx.bsCozuk={v:0,t:Math.max(s.dur,z?.t||0),lv,cls:P.cls,col:kdSkillRank(lv).hi};
 pop(P.x,P.y+2.9,P.z,'Büyü Çözüldü','sk');log((kimden?kimden+': ':'')+'Büyü Çözüldü'+(L.length?' ('+L.join(', ')+')':'')+' · '+s.dur+' sn','#ff9a86');kdBsFx('cozuldu',lv,P.x,P.y,P.z,face);if(typeof kdLookT!=='undefined')kdLookT=0;updHud();return true}
{const o=skill;skill=function(i){const b=SKILLS()[i];if(P?.fx?.bsCozuk?.t>0&&kdCozEtki(b)&&!dead&&!(b.bs==='keskin'&&P.fx.bsKeskin)){if(throttle('bscz',.8))log('Büyü Çözme etkisi devam ediyor. '+Math.ceil(P.fx.bsCozuk.t)+' sn','#ff9a86');return}return o.apply(this,arguments)}}
{const o=kdAyVer;kdAyVer=function(){if(P?.fx?.bsCozuk?.t>0)return false;return o.apply(this,arguments)}}
// Aynı büyücüden aynı çözme iki kez işlemez; vuruşu az önce kabul edilmiş olmalıdır.
const KD_BS_GELEN=new Map();let kdBsSira=Date.now()%8e6|0;
kdNet.on.bc=(m,p)=>{
 if(!started||dead||god||!P||!kdNum(m.lv,m.n))return;const id=kdIdOf(p),l=kdFast.get(id)?.look,t=performance.now();if(!id||l?.cls!=='mag')return;
 const duel=typeof kdDuel!=='undefined'&&kdDuel.on&&kdFoe(p),w=kdPvp.gelen.get(id);if(!duel&&!(w?.length&&t-w.at(-1)<3000&&kdPvpAlan()&&!(protT>0)))return;
 const e=KD_BS_GELEN.get(id);if(e&&(m.n<=e.n||t-e.t<8000))return;KD_BS_GELEN.set(id,{n:m.n,t});if(KD_BS_GELEN.size>200)KD_BS_GELEN.delete(KD_BS_GELEN.keys().next().value);
 const lv=clamp(Math.floor(m.lv),1,ACT_MAX),ok=Math.random()*100<kdBsSayi(kdBsTanim.cozme,lv).coz;if(ok)kdBsCozul(lv,p.name);kdNet.send(p.id,{t:'bcr',n:m.n,ok:ok?1:0})};
kdNet.on.bcr=(m,p)=>{if(!kdNum(m.n,m.ok)||m.n>kdBsSira||m.n<kdBsSira-3||P?.cls!=='mag')return;const e=kdPvp.ent.get(kdIdOf(p))||kdDuel.ent;if(m.ok&&e)pop(e.x,gY(e.x,e.z)+3.1,e.z,'Büyü Çözüldü','sk')};

/* ---- alınan hasar ----
   Dehşet yalnız düz vuruşa işler: yakından gelen azalır, uzaktan gelen aynı şansla ıskalar; ikisi birden uygulanmaz.
   Zırh Ay Işığı'nın yansıtma yolunu kullanır: yansıyan hasar 'yansima' türündedir ve bir daha yansımaz. */
{const o=kdAyAlinan;kdAyAlinan=function(d,src,duz,pvp=null){
 if(duz&&src&&d>0&&!dead&&P.cls==='mag'){const u=Math.hypot(src.x-P.x,src.z-P.z),yakin=u<=(pvp?4.4:reach(src)+1.5),dir=Math.atan2(src.x-P.x,src.z-P.z),h=P.fx?.bsDehset,z=P.fx?.bsZirh;
  if(h?.bs&&h.t>0){const v=kdBsSayi(kdBsTanim.dehset,h.lv).v;if(yakin)d*=1-v/100;else if(Math.random()*100<v){pop(P.x,P.y+2.6,P.z,'Iskaladı','hl');return 0}}
  if(z?.bs&&z.t>0&&yakin){const s=kdBsSayi(kdBsTanim.zirh,z.lv);kdBsFx('korudu',z.lv,P.x,P.y,P.z,dir);
   if(d>=1&&src.kind!=='stone'&&Math.random()*100<s.yans){const Y=KD_AY_AYAR.yansitma,c=pvp?Y.pvp:src.kind==='boss'?Y.patron:src.chief?Y.sef:src.elite?Y.elit:1,m=Math.min(d*s.oran/100*c,S.hp*Y.tavan);
    if(m>=1){kdBsFx('yansidi',z.lv,P.x,P.y,P.z,dir,src.x,src.z);playSnd('bs_yansidi',undefined,undefined,.46,1);later(.10,()=>{if(dead)return;const e=pvp?(pvp.duel?kdDuel.ent:kdPvp.ent.get(pvp.id)):src;if(e&&!e.dead)kdAyDirekt(e,m,'yansima')})}}}}
 return o(d,src,duz,pvp)}}

/* ---- Dehşet: seviyeni aşmayan sıradan yaratık kışkırtılmadıkça saldırmaz ---- */
let kdBsBakan=null;
const kdBsKorkar=e=>P?.cls==='mag'&&P.fx?.bsDehset?.t>0&&e&&e.kind==='mob'&&!e.chief&&!e.guard&&!e.provoked&&!e.kdQuest&&e.hp>=e.maxhp&&(cfgOf(e).lvl||1)<=P.lvl;
{const o=updMob;updMob=function(e,dt){
 // Bütün yaratık türleri kendiliğinden saldırıyı 'idle' durumunda uzaklığa bakarak başlatır; ürken yaratık bu karede oyuncuyu görmez.
 if(e.state!=='idle'||!kdBsKorkar(e))return o.apply(this,arguments);const c=cfgOf(e),a=c.aggro;c.aggro=0;try{return o.apply(this,arguments)}finally{c.aggro=a}}}

/* ---- Büyülü Keskinlik: can emme, yalnız kabul edilen hasardan ---- */
let kdBsKoop=0;{const o=kdCoopStrike;kdCoopStrike=function(e,d){const r=o.apply(this,arguments);if(r)kdBsKoop=Math.min(d,Math.max(0,e.hp));return r}}
const KD_BS_EMER=new Set(['normal','finisher','secondary','skill']);
function kdBsEm(hasar){const f=P?.fx?.bsKeskin;if(!f?.bs||!(f.t>0)||dead||!(hasar>0)||P.cls!=='mag')return 0;const m=S.hp*KD_BS_AYAR.emmeTavan-kdBsEm.ak,h=Math.min(hasar*kdBsSayi(kdBsTanim.keskin,f.lv).emme/100,Math.max(0,m),S.hp-P.hp);if(!(h>=1))return 0;kdBsEm.ak+=h;P.hp=Math.min(S.hp,P.hp+h);if(throttle('bsem',.35))kdBsFx('emdi',f.lv,P.x,P.y,P.z,face);return h}
kdBsEm.ak=0;
{const o=hurtEnt;hurtEnt=function(e,mult,kind){const izle=P?.fx?.bsKeskin&&!e?.kdDuel&&!e?.kdPvp&&KD_BS_EMER.has(kind)&&!e?.dead&&!kdReplay,h=izle?e.hp:0;kdBsKoop=0;const r=o.apply(this,arguments);if(izle)kdBsEm(Math.max(kdBsKoop,h-Math.max(0,e.hp)));return r}}
// Oyuncuya vuruşta emme, karşı tarafın bildirdiği gerçek hasardan gelir.
{const o=kdConfirmImpact;kdConfirmImpact=function(e,m){const kalan=e.hp,k=e.kdWaitingHits?.get(m.n??e.kdWaitingHits.keys().next().value)?.kind,r=o.apply(this,arguments);if(r&&KD_BS_EMER.has(k)&&!kdReplay)kdBsEm(Math.min(m.d,Math.max(0,kalan)));return r}}
{const o=kdMageContact;kdMageContact=function(s,e){return s?.bs?kdBsTemas(s,e):o.apply(this,arguments)}}

/* ---- altı beceri ---- */
const kdBsEl=(a,yan='Left')=>{const b=a?.obj&&kdRigBone(a.obj,yan+'HandMiddle3')||a?.obj&&kdRigBone(a.obj,yan+'Hand'),p=b?.getWorldPosition(new THREE.Vector3());return p&&Math.hypot(p.x-P.x,p.z-P.z)<3?p:new THREE.Vector3(P.x,P.y+1.25,P.z)};
function kdBsTemas(s,e){kdBsFx('temas',s.lv,e.x,gY(e.x,e.z)+(e.kind==='stone'?1.7:1.08*sizeOf(e)),e.z,s.dir??face,KD_BS_AD.indexOf(s.bs))}
function kdBsTok(a,n,t=.040){if(!n||kdReplay)return;if(a.an.cur)a.an.kdContactPause={action:a.an.cur,spin:true,hold:t,debt:t,rate:.30};if(!kdAySakin()&&P.ctl?.impactShake!==false)kdImpactKick('skill')}
// Tek hasar kapısı. delme: başarılıysa savunma atlanır; yoksa olağan delici şansı geçerlidir.
function kdBsVur(s,e,oran,dir,delme=false){
 if(!kdAttackable(e))return false;const h=e.hp,p=S.pierce,uzak=e.kdDuel||e.kdPvp;kdBsKoop=0;e.kdPendingMage={bs:s.bs,lv:s.lv,dir};if(delme)S.pierce=100;
 try{skHit.call({...s,id:undefined},e,s.mult*oran*kdAyStat(s.st),{})}finally{S.pierce=p;delete e.kdPendingMage}
 kdZihinSonVurus=now;if(uzak)return true;if(!(e.hp<h||kdBsKoop>0))return false;kdBsTemas({bs:s.bs,lv:s.lv,dir},e);return true}
const KD_BS_IS={
 parmak(s,t,a){const dir=face,x=P.x,z=P.z,p=kdBsEl(a),L=inCone(x,z,s.menzil+.5,s.aci*Math.PI/180).filter(e=>kdAttackable(e)&&(e.korKey||losOk(x,z,e.x,e.z))).sort((q,w)=>(w===t)-(q===t)||d2(q)-d2(w)).slice(0,s.en);kdBsFx('parmak',s.lv,p.x,p.y,p.z,dir);playSnd('bs_parmakvur',undefined,undefined,.5,1);
  let n=0;for(const e of L){const y=Math.atan2(e.x-x,e.z-z);if(!kdBsVur(s,e,e===L[0]?1:KD_BS_AYAR.parmak.yan,y,Math.random()*100<s.sans))continue;n++;if(!e.dead&&!(kdKnockDown(e,y)))kdZihinIt(e,x,z,4.2,.22);else if(!e.dead)kdZihinIt(e,x,z,3.4,.26)}kdBsTok(a,n,.046)},
 donus(s,t,a){const vur=new Set(),D=KD_BS_AYAR.donus,bas=kdBsHit('donus')-.11;let g=0,tok=0;
  const adim=()=>{if(dead||me!==a)return;for(const e of inR(P.x,P.z,s.radius)){if(vur.size>=s.en)break;if(vur.has(e)||!kdAttackable(e)||!(e.korKey||losOk(P.x,P.z,e.x,e.z)))continue;vur.add(e);const y=Math.atan2(e.x-P.x,e.z-P.z);
    if(e.kdDuel||e.kdPvp)e.kdBsEk={kc:Math.random()*100<s.isabet?0:1};try{if(kdBsVur(s,e,1,y)){if(!tok){tok=1;kdBsTok(a,1,.034)}kdZihinIt(e,P.x,P.z,2.8,.20)}}finally{delete e.kdBsEk}}
   g+=D.adim;if(bas+g<=D.son)later(D.adim,adim)};adim()},
 cozme(s,t,a){const c=kdBsEl(a),x0=P.x,z0=P.z,D=Math.max(.6,Math.hypot(t.x-x0,t.z-z0)),sx=(t.x-x0)/D,sz=(t.z-z0)/D,acik=t.korKey||losOk(x0,z0,t.x,t.z),L=acik?D:Math.max(.5,Math.min(D,kdZihinYol(x0,z0,sx,sz,D))),x=x0+sx*L,z=z0+sz*L,T=Math.max(.06,L/KD_BS_AYAR.cozme.hiz),n=++kdBsSira;
  kdBsFx('kure',s.lv,c.x,c.y,c.z,T,x,z);
  later(T,()=>{if(dead||me!==a)return;kdBsFx('kurevur',s.lv,x,gY(x,z)+1.05,z,Math.atan2(sx,sz),s.radius);if(!acik)return;let k=0;
   for(const e of kdAyYakin(x,z,s.radius+(t.dead?0:Math.min(1.2,Math.hypot(t.x-x,t.z-z))),t,s.en)){if(kdBsVur(s,e,e===t?1:KD_BS_AYAR.cozme.yan,Math.atan2(sx,sz)))k++;
    if(e.kdPvp||e.kdDuel){const net=e.kdPvp?kdFast.get(e.kdPvp)?.netId:kdDuelNet();if(net)kdNet.send(net,{t:'bc',lv:s.lv,n})}}kdBsTok(a,k,.030)})},
 keskin(s){if(!kdBsKilic()||P.fx?.bsCozuk?.t>0)return;kdBsVer('keskin',s.lv,3600);log(s.n+': saldırı +'+fmt(s.v)+(s.emme?' · can emme %'+kdTrSayi(s.emme):'')+' · saniyede '+kdTrSayi(s.akis)+' SP','#d8c8ff')},
 dehset(s){if(P.fx?.bsCozuk?.t>0)return;kdBsVer('dehset',s.lv,s.dur);kdBsFx('dehset',s.lv,P.x,P.y,P.z,face);log(s.n+': düz vuruş hasarı -%'+kdTrSayi(s.v)+', uzaktan ıskalatma %'+kdTrSayi(s.v)+' · '+kdAySure(s.dur),'#d8c8ff')},
 zirh(s){if(P.fx?.bsCozuk?.t>0)return;kdBsVer('zirh',s.lv,s.dur);kdBsFx('zirh',s.lv,P.x,P.y,P.z,face);log(s.n+': savunma +'+fmt(s.v)+' · yansıtma şansı %'+kdTrSayi(s.yans)+' · '+kdAySure(s.dur),'#d8c8ff')}
};
function kdBsSkill(i){
 const s=skStat(i),a=me,m=KD_BS_BECERI[s.bs],klip=kdBsKlip(s.bs);if(!a||!m||!a.an.c.acts[klip])return;
 if(s.ac&&P.fx?.bsKeskin?.bs){if(!throttle('bskap',.4))return;kdBsKapat('bsKeskin',s.n+' kapandı.');playSnd('bs_keskin',undefined,undefined,.22,1.5);renderHot();return}
 if(!kdBsKilic()||!a.kdBs){log(kdBsKilic()?'Kılıcın hazırlanıyor.':'Bu beceri için tek el kılıcını kuşan.','#ffbd84');return}
 if(cds[i]>0)return;if(P.mp<s.mp){log('Yeterli SP yok','#9fd0ff');return}let t=null;
 if(!s.buff){t=kdAttackable(target)?target:nearestAuto(s.bs==='cozme'?s.menzil+3:7);if(s.bs!=='donus'&&!kdAttackable(t)){log('Önce bir hedef seç.','#b9a98a');return}
  if(kdAttackable(t)){if(t!==target)setTarget(t);if(d2(t)>(s.alan?s.radius*.82:kdCastReach(s,t))){kdQueueSkill(i,t);return}faceTo(t)}}
 const h=kdBsHit(s.bs),n=++kdBsSira;P.mp-=s.mp;cds[i]=s.cd;ATK.on=false;kdPendingSkill=null;cancelCmd();pop(P.x,P.y+3,P.z,s.n,'sk');
 a.obj.rotation.y=face;a.an.once(klip,1,.10);a.an.lock=m.d-.02;castT=a.an.lock;a.kdBsDokum=n;playSnd('bs_'+s.bs,undefined,undefined,.58,1);
 const ok=()=>!dead&&me===a&&a.kdBsDokum===n&&a.an.cur?.getClip()?.name===klip;
 kdBsFx('hazir',s.lv,P.x,P.y,P.z,face,KD_BS_AD.indexOf(s.bs),h);later(.10,()=>{if(ok())kdNida(false,.15,'sessiz')});
 later(Math.max(.05,h-.12),()=>{if(ok()&&s.bs!=='keskin'&&s.bs!=='cozme')kdNida(true,.20+.025*s.rank)});
 if(s.bs==='donus')later(.92,()=>{if(ok())kdBsFx('inis',s.lv,P.x,P.y,P.z,face,s.radius)});
 later(s.bs==='donus'?h-.11:h,()=>{if(!ok())return;if(!s.buff&&s.bs!=='donus'&&!kdAttackable(t))return;KD_BS_IS[s.bs](s,t,a)});renderHot();refreshWins()}
{const o=skill;skill=function(i){const b=SKILLS()[i];if(P?.cls!=='mag'||b?.t!=='bs')return o.apply(this,arguments);if(P.fx?.bsCozuk?.t>0&&b.buff&&!(b.ac&&P.fx.bsKeskin))return o.apply(this,arguments);if(dead||PAUSED||kdHold>0)return;
 if(typeof blkOltaVar==='function'&&blkOltaVar())return blkUyar('Elinde olta varken yetenek kullanamazsın. Silahını kuşan.');if(mount){kdUyar('by','Binek üzerinde yetenek kullanılamaz. Ctrl+G ile in.');return}
 if(!skOpen(i)){log(`${b.n} henüz öğrenilmedi. Yetenek penceresinden (L) puan ver.`,'#b9a98a');return}if(!kdFlowReady(i))return;kdBsSkill(i)}}
// Dönüşün isabeti: rakibin kaçınması atlatılamadıysa kaçınma zarı karşı tarafta atılır.
const kdBsKacti=m=>m?.kc===1&&S?.dodge>0&&!dead&&Math.random()*100<S.dodge&&(pop(P.x,P.y+2.6,P.z,'Kaçındı','hl'),true);
{const o=kdNet.on.ph;kdNet.on.ph=function(m){if(!kdBsKacti(m))return o.apply(this,arguments)}}
{const o=kdDuelReceive;kdDuelReceive=function(m){if(!kdBsKacti(m))return o.apply(this,arguments)}}
// Bitiricinin yere işleyen ağırlığı ve bilenmiş kılıcın teması
{const o=kdContactVisual;kdContactVisual=function(t,heavy,melee,opts,crit){const r=o.apply(this,arguments);if(melee&&!opts.secondary&&kdBsKilic()){const f=P.fx?.bsKeskin;if(f?.t>0)kdBsFx('kesti',f.lv,t.x,gY(t.x,t.z)+1.08*sizeOf(t),t.z,opts.dir??face,heavy?1.25:crit?1.05:.8)}return r}}

/* ---- arayüz metinleri ---- */
function kdBsSatir(b,s){return [b.tur?b.tur+' saldırı':'',s.mult?'Hasar ×'+s.mult.toFixed(2).replace('.',','):'',s.sans?'Savunma delme şansı %'+kdTrSayi(s.sans):'',s.isabet?'Kaçınmayı aşma şansı %'+kdTrSayi(s.isabet):'',s.coz?'Çözme şansı %'+kdTrSayi(s.coz)+' · Etkisi '+s.dur+' sn':'',
 b.bs==='keskin'?'Saldırı +'+fmt(s.v)+' · Can emme %'+kdTrSayi(s.emme)+' · Saniyede '+kdTrSayi(s.akis)+' SP':'',b.bs==='dehset'?'Alınan düz vuruş hasarı -%'+kdTrSayi(s.v)+' · Uzaktan ıskalatma %'+kdTrSayi(s.v):'',b.bs==='zirh'?'Savunma +'+fmt(s.v)+' · Yansıtma şansı %'+kdTrSayi(s.yans)+' (hasarın %'+s.oran+' kadarı)':'',b.buff&&s.dur?'Süre '+kdAySure(s.dur):''].filter(Boolean)}
function kdBsBilgi(i,duz=false){
 const b=SKILLS()[i],l=Math.max(1,skLv(i)),s=skStat(i),A=kdBsSatir(b,s),L=[...A,b.en?'En çok '+b.en+' hedef':'',b.radius?'Alan '+String(b.radius).replace('.',',')+' m':b.menzil?'Menzil '+String(b.menzil).replace('.',',')+' m':'','SP '+s.mp,b.ac?'Aç / kapat':'Bekleme '+s.cd+' sn'].filter(Boolean),x=l<ACT_MAX&&skLv(i)>0?kdBsSayi(b,l+1):null,N=x?kdBsSatir(b,x).filter((q,j)=>q!==A[j]):[];
 if(duz)return b.n+' · '+kdRankLabel(l)+'\n'+b.d+'\n'+L.join(' · ')+(N.length?'\nSonraki kademe ('+kdRankLabel(l+1)+'): '+N.join(' · '):'');
 return esc(b.d)+'<br>'+esc(L.join(' · '))+(N.length?'<br><span class="kd-ay-sonra">Sonraki kademe ('+kdRankLabel(l+1)+'): '+esc(N.join(' · '))+' · SP '+x.mp+'</span>':'')}
{const o=kdAyBuffHtml;kdAyBuffHtml=function(k,f){
 if(k==='bsCozuk')return `<i class="k-buff" style="${icoPos('bscozme',26,f.lv)}" title="Büyü Çözme etkisi devam ediyor. Süreli güçlendirmeler açılamaz."><span>${Math.ceil(f.t)}</span></i>`;
 const ad=KD_BS_AD_FX[k];if(!ad)return o(k,f);const b=kdBsTanim[ad];return `<i class="k-buff" style="${icoPos(b.ic,26,f.lv)}" title="${esc(b.n+' ('+kdRankLabel(f.lv)+'): '+kdBsSatir(b,{...kdBsSayi(b,f.lv),dur:0}).join(' · '))}"><span>${ad==='keskin'?'Açık':f.t>=60?kdAySure(f.t):Math.ceil(f.t)}</span></i>`}}

/* ---- geliştirme ---- */
window.__bs=(lv=1,tier=0,plus=0)=>{if(P.cls!=='mag')return 'mag değil';P.lvl=Math.max(P.lvl,30,KD_TIER_LV[tier]);kdEnsureSpec(P,true);if(P.spec!=='mag_silah')kdMagDalSec('mag_silah',true);const it=makeItem('silah',KD_TIER_LV[tier],0,0);Object.assign(it,{tier,plus,gearClass:'mag',yay:1});P.eq.silah=it;P.ss.mag_silah.a=SPECS.mag_silah.act.map(()=>lv);P.fx={};calc();updWeapon();P.hp=S.hp;P.mp=S.mp;cds.fill(0);if(me)me.an.lock=0;castT=0;kdPendingSkill=null;return P.spec+' '+!!me?.kdBs};
window.__bsTest={dal:k=>kdMagDalSec(k,true),sec:k=>kdMagDalSec(k),S:()=>S,cds:()=>Array.from(cds),sayi:(ad,lv)=>kdBsSayi(kdBsTanim[ad],lv),coz:kdBsCozul,ver:(ad,lv,t=60)=>kdBsVer(ad,lv,t),alinan:(d,e)=>kdAyAlinan(d,e,true),korkar:kdBsKorkar,em:kdBsEm,bilgi:i=>kdBsBilgi(i,true),ciz:(...a)=>kdBsFx(...a),goc:p=>{kdEnsureSpec(p);return p},atk:()=>({...ATK,t:undefined,actor:undefined}),vur:()=>basicAttack(),npc:()=>{const n=NPCS.find(n=>n.id==='ustasi');return [n.x+1.5,n.z+1.5]},ac:k=>openSys(k),kapat:()=>closeAll(),beceri:()=>toggleWin('wSk'),spell:()=>KD_SPELL_FX.length,klip:()=>kdFlowClip(),me:()=>me,sil:kdBsSil,god:v=>{god=v},neden:()=>kdWarDalNeden(),equip:i=>{sel={src:'inv',i};equipSel();return !!P.eq.silah?.yay}};
