/* =================== EKİPMAN: silah, zırh, kanat ===================
   Başka eşya türü yoktur. Zırh ve silah +0'da soluk ve mattır; her artıda rengi
   canlanır, metali parlar. +7 mavi, +8 mor, +9 altın kenar ışığı ve gezen parıltı taşır. */
SLOTS.length=0;SLOTS.push('silah','zirh','kask','kalkan','kolye','bilezik','ayak','kanat');
// Üstte görünmeyen parçalar: her biri tek bir işi yapar, seviyeye göre giyilir.
const KD_TRINKETS=['kask','kalkan','kolye','bilezik','ayak'];
Object.assign(TYPES,{
 kask:{n:'Kask',stat:'def',sl:'Savunma',base:[3,8,16,24,36,53,75,100,128,158],tiers:['Bakır Miğfer','Çelik Miğfer','Kızıl Boynuzlu Miğfer','Ejder Tacı Miğferi','Kurt Dişi Miğferi','Kara Örümcek Miğferi','Sultan Miğferi','Buzul Tacı','Kan Şövalyesi Miğferi','Güneş Tacı Miğferi']},
 kalkan:{n:'Kalkan',stat:'reduce',sl:'Hasar azaltma',pct:1,base:[2,3,5,6,7,8,9,10,11,12],tiers:['Meşe Kalkan','Akıncı Kalkanı','Kızıl Alp Kalkanı','Ejder Kalkanı','Bozkurt Kalkanı','Örümcek Kalkanı','Yıldız Aynası Kalkanı','Buzul Kalkanı','Kan Şövalyesi Kalkanı','Güneş Kalkanı']},
 kolye:{n:'Kolye',stat:'crit',sl:'Kritik vuruş şansı',pct:1,base:[2,3,4,5,6,7,8,9,10,12],tiers:['Diş Kolye','Gök Taşı Kolye','Güneş Kolyesi','Mor Yıldız Kolye','Kurt Pençesi Kolye','Kara Dul Kolyesi','Çöl Yıldızı Kolye','Buz Kristali Kolye','Kan Ayı Kolyesi','Güneş Madalyonu']},
 bilezik:{n:'Bilezik',stat:'atk',sl:'Saldırı değeri',base:[3,8,15,24,31,38,45,52,59,66],tiers:['Tunç Bilezik','Gümüş Bilezik','Kızıl Alp Bileziği','Ejder Bileziği','Kurt Dişi Bileziği','Örümcek Bileziği','Sultan Bileziği','Buzul Bileziği','Dikenli Kan Bileziği','Güneş Bileziği']},
 ayak:{n:'Ayakkabı',stat:'aspd',sl:'Saldırı hızı',pct:1,base:[3,5,6,8,9,10,11,12,13,15],tiers:['Deri Çizme','Çelik Çizme','Kızıl Alp Çizmesi','Ejder Çizmesi','Kürklü Akıncı Çizmesi','Örümcek Çizmesi','Sultan Çarığı','Buzul Çizmesi','Kan Şövalyesi Çizmesi','Güneş Kanadı Çizmesi']}});
// Kalkan, miğfer, takı gibi parçaların gücü zırha taşındı; karakterler zayıf kalmaz.
TYPES.silah.base=[9,34,60,92,122,152,184,216,248,280,360,445,535,640];TYPES.zirh.base=[10,30,62,92,145,212,298,398,508,632,800,995,1205,1440];
const KD_ARMOR_HP=[100,220,370,520,700,900,1120,1360,1620,1900,2180,2460,2740,3050];
function kdArmorHp(it){return it?.type==='zirh'?Math.round((KD_ARMOR_HP[it.tier]||0)*(1+(it.plus||0)*CFG.upgrade.statPer/100)):0}
// STR ve INT efsunu: C ekranındaki statü puanıyla aynı işi görür.
for(const c of [CFG,DEF])if(c?.efsun?.pool)for(const [k,n] of [['guc','STR'],['zeka','INT']])if(!c.efsun.pool.some(p=>p.k===k))c.efsun.pool.push({k,n,min:2,max:12,p:0,t:'silah zirh bilezik kolye'});
{const add={hp:'zirh kask kalkan kolye',mp:'zirh kask kolye ayak',atkv:'silah bilezik',defv:'zirh kask kalkan ayak',crit:'silah kolye bilezik',pierce:'silah bilezik',vsmon:'silah kolye bilezik',vsstone:'silah zirh bilezik kalkan',vsboss:'silah kolye',aspd:'silah ayak bilezik',mspd:'zirh ayak',leech:'silah zirh bilezik',expb:'zirh kask kolye',reduce:'zirh kask kalkan ayak'};
 for(const c of [CFG,DEF])for(const p of c?.efsun?.pool||[])if(add[p.k])p.t=add[p.k]}
{const old=applyWeaponNames;applyWeaponNames=function(){old();for(const k of ['silah','zirh'])TYPES[k].tiers=KD_TIER_LV.map((_,t)=>(KD_GEAR_MODELS.find(d=>d.cls===P.cls&&d.type===k&&d.tier===t)||KD_GEAR_MODELS.find(d=>d.type===k&&d.tier===t)).name)}}
for(const k of ['silah','zirh'])TYPES[k].tiers=KD_GEAR_MODELS.filter(d=>d.cls==='war'&&d.type===k).sort((a,b)=>a.tier-b.tier).map(d=>d.name);
// Kaldırılan türler kayıttan silinir, satış bedeli bir kez akçe olarak döner.
function kdPruneGear(p){
 if(!p)return 0;let gold=0;
 const keep=it=>{if(!it)return false;if(SLOTS.includes(it.type)){if(it.type!=='kanat'){const n=Math.min(KD_GEAR_TIERS,TYPES[it.type].base.length);if(it.tier>=n)it.tier=n-1}return true}
  gold+=(Math.max(0,Math.min(4,Number(it.tier)||0))+1)*60*(1+Math.max(0,Math.min(10,Number(it.plus)||0)));return false};
 if(p.eq)for(const k of Object.keys(p.eq))if(!SLOTS.includes(k)||!keep(p.eq[k])){if(!SLOTS.includes(k))keep(p.eq[k]);delete p.eq[k]}
 for(const k of ['inv','depot'])if(Array.isArray(p[k]))p[k]=p[k].filter(keep);
 if(gold)p.gold=(Number(p.gold)||0)+gold;return gold;
}
{const old=kdTagClassGear;kdTagClassGear=function(p){const g=kdPruneGear(p);old(p);if(g&&p===P&&typeof log==='function')log('Kaldırılan eşyaların bedeli ödendi: '+fmt(g)+' akçe','#f3d36a')}}
kdPruneGear(P);

const kdGearClock={value:0};
const KD_GEAR_RIM=[0,0,0,.03,.05,.08,.10,.12,.14,.16],KD_GEAR_COL=new Array(10).fill(0xf4f6ff); // silahta renkli kenar ışığı yoktur
function kdGearTone(plus){const p=Math.max(0,Math.min(9,plus|0)),u=p/9;return {sat:.52+.88*Math.pow(u,.9),gain:.86+.44*u,rough:1.36-.69*u,env:.55+1.25*u*u,rim:KD_GEAR_RIM[p],flow:p>=7?[.22,.32,.45][p-7]:0,col:KD_GEAR_COL[p]}}
function kdGearMaterial(m){
 // Kopyalanan malzemede userData düz veri olarak gelir; o zaman yeniden kurulur.
 if(m.userData.kdGear?.kdRimC?.value?.isColor)return m.userData.kdGear;
 const u=m.userData.kdGear={kdSat:{value:1},kdGain:{value:1},kdRough:{value:1},kdRim:{value:0},kdFlow:{value:0},kdRimC:{value:new THREE.Color(1,1,1)},kdMetal:{value:0},kdVein:{value:0},kdT:kdGearClock},prev=m.onBeforeCompile,key=m.customProgramCacheKey?.call(m)||'';
 m.userData.kdEnv??=m.envMapIntensity??1;
 m.onBeforeCompile=function(sh,r){prev?.call(this,sh,r);Object.assign(sh.uniforms,u);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float kdVein,kdMetal,kdSat,kdGain,kdRough,kdRim,kdFlow,kdT;uniform vec3 kdRimC;')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*kdRough,.10,1.);')
   .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
 float kdPlate=kdMetal*smoothstep(.035,.20,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));
 metalnessFactor=mix(metalnessFactor,max(metalnessFactor,.88),kdPlate);roughnessFactor=mix(roughnessFactor,clamp(roughnessFactor*.62,.16,.42),kdPlate);`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {float kdL=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));diffuseColor.rgb=max(vec3(0.),mix(vec3(kdL),diffuseColor.rgb,kdSat))*kdGain;
 // Zırh: ışık rengi eklenmez; levhanın kendi rengi derinleşir, kenarı ve üzerinden geçen yansıma metal gibi parlar.
 float kdC=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));diffuseColor.rgb*=mix(1.,clamp(.62+kdC*2.1,.55,1.55),kdMetal);
 float kdF=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),2.8);
 float kdS=fract(vViewPosition.y*.42+vViewPosition.x*.10+kdT*.34);kdS=exp(-pow((kdS-.5)/.055,2.));
 totalEmissiveRadiance*=.35+.65*kdGain;
 // Silah: metal rengi ya da dış hâle yok. Artı yükseldikçe silahın kendi rengi içten canlanır ve üstünden aynı renkte parıltı geçer.
 totalEmissiveRadiance+=kdRimC*kdF*kdRim+diffuseColor.rgb*kdFlow*(.42+kdS*1.5+kdF*.8);
 // 55. seviye ve üstü silah: taş ve rün damarları kendi rengiyle nabız gibi atar; gövde ve ağız etkilenmez.
 {float mx=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),mn=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));totalEmissiveRadiance+=diffuseColor.rgb*kdVein*smoothstep(.45,.80,(mx-mn)/max(mx,.02))*smoothstep(.12,.35,mx)*(.75+.25*sin(kdT*2.6+vViewPosition.y*5.));}
 totalEmissiveRadiance+=mix(diffuseColor.rgb,vec3(kdC),.18)*kdPlate*(.10+kdF*.75+kdS*(.55+kdF*.9));}`)};
 m.customProgramCacheKey=()=>key+'|kd-gear-4';m.needsUpdate=true;return u;
}
function kdGearLook(root,plus,armor=false){
 if(!root)return;const t=kdGearTone(plus);let ust=false;if(!armor)root.traverse(o=>{if(/^kd_silah_[a-z]+1\d$/.test(o.name))ust=true});
 root.traverse(o=>{
  if(!o.isMesh||o.userData.kdWeaponFlame||o.name==='KDFanTips')return;
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(!m?.isMeshStandardMaterial||m.transparent&&m.blending===THREE.AdditiveBlending)continue;
   const u=kdGearMaterial(m);u.kdSat.value=armor?t.sat:.55+1.35*Math.pow(plus/9,.85);u.kdGain.value=armor?t.gain:.74+.046*plus;u.kdRough.value=t.rough;u.kdRim.value=armor?0:t.rim*.7;u.kdFlow.value=armor?0:t.flow*.58;u.kdVein.value=ust?[0,0,0,0,.12,.22,.5,.52,.67,.86][Math.min(9,plus|0)]:0;u.kdMetal.value=armor?[0,0,0,.08,.16,.26,.38,.62,.82,1][Math.min(9,plus|0)]:0;u.kdRimC.value.setHex(t.col);m.envMapIntensity=m.userData.kdEnv*t.env;
   // Düz renkli eski parlama yerine yalnızca rün ve taş dokusu ışır.
   if(m.emissive&&!m.emissiveMap&&/^(ff7a2a|ffc840|6ab8ff)$/.test(m.emissive.getHexString()))m.emissive.setHex(0);
   else if(m.emissiveMap){m.emissive.setHex(0xffffff);m.emissiveIntensity=.35}
  }});
}
// Silahın malzemesi başka karakterle paylaşılıyorsa önce kendi kopyası alınır.
function kdGearOwn(holder){holder.traverse(o=>{if(o.isMesh&&o.material?.isMeshStandardMaterial&&!o.userData.kdOwnGear){o.material=o.material.clone();delete o.material.userData.kdGear;o.userData.kdOwnGear=1;reg(o.material)}})}
// Çift hançer tek eşya, iki bağımsız malzeme ve yıldız grubu.
function kdSecondBlade(){
 const pair=me?.kdNin;
 return pair&&!pair.yay&&pair.holders[0]===wHold?pair.holders[1]:null
}
function kdGearWeaponLook(w,p){
 if(w?.userData&&w.userData.kdLook!==p){w.userData.kdLook=p;kdGearOwn(w);kdGearLook(w,p)}
}
{const old=tickWeaponAura;tickWeaponAura=function(dt){old(dt);
 const p=Math.min(9,P.eq?.silah?.plus||0);
 kdGearWeaponLook(wHold,p);
 const left=kdSecondBlade();if(left)kdGearWeaponLook(left,p);
 const a=me?.kdArmor,q=Math.min(9,P.eq?.zirh?.plus||0);if(a&&a.look!==q){a.look=q;kdGearLook(a.skin,q,true)}}}
{const old=kdSyncPreviewArmor;kdSyncPreviewArmor=function(actor,cls){const r=old(actor,cls),it=menuMode==='create'?null:slotsOf(ACC.user)[selSlot]?.eq?.zirh,q=Math.min(9,it?.plus||0),a=actor?.kdArmor;if(a&&a.look!==q){a.look=q;kdGearLook(a.skin,q,true);previewDirty=true}return r}}
{const old=update;update=function(dt){kdGearClock.value+=dt;old(dt)}}
// Çanta simgesi de aynı dili konuşur: solukten parlağa.
{const old=kdItemIcon;kdItemIcon=function(it){const h=old(it);if(!it||!['silah','zirh'].includes(it.type))return h;const p=Math.min(9,it.plus||0),t=kdGearTone(p);
 return h.replace('style="','style="filter:saturate('+t.sat.toFixed(2)+') brightness('+(.86+.36*p/9).toFixed(2)+')'+';')}}
