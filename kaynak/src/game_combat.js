
/* =================== SAVAŞ ÇEKİRDEĞİ (yeniden yazıldı) ===================
   Normal saldırı: tek durum makinesi. Animasyon hızı saldırı aralığına göre ayarlanır,
   hasar isabet anında ve yalnızca bir kez uygulanır. Yakın/uzak, binekli/bineksiz aynı yol. */
const WPN_ARCH={// sınıf + silah türü → saldırı aralığı (sn), menzil, isabet anı (aralığa oran)
 war:{iv:.53,hit:.40,range:0,dmg:.93},asn:{iv:.56,hit:.64,range:12,dmg:.86},mag:{iv:.59,hit:.48,range:11,dmg:.90},spi:{iv:.54,hit:.48,range:0,dmg:1.05}};// dmg: sınıfların saniyelik gücünü eşitler
// Shared 1-2-3 + finisher root-motion budget, independent of weapon/class.
const KD_NORMAL_STRIDE=Object.freeze([.44,.58,.50,.80]);
// Kombo: darbe başına süre payı (ortalaması 1, saniyelik hasar değişmez) ve temas duraklaması [normal, bitirici] sn.
// Binekte bitirici yok: iki kesiş eşit sürede, sonsuz dönüşümlü.
const KD_KOMBO_BINEK={pay:[1,1],dur:[.014,.014]};
const KD_KOMBO={war:{pay:[.88,.82,1.0,1.30],dur:[.042,.066]},mag:{pay:[.90,.90,1.02,1.18],dur:[.026,.034]},spi:{pay:[.92,.90,1.04,1.14],dur:[.032,.052]},asn:{pay:[1,1,1,1],dur:[.02,.036]},nin:{pay:[.86,.82,1.02,1.30],dur:[.024,.046]},ninyay:{pay:[1.04,.86,1.0,1.10],dur:[.012,.020]}};
const kdKombo=()=>KD_KOMBO[P.cls==='nin'&&isRanged()?'ninyay':P.cls==='war'&&typeof kdCiftEl==='function'&&kdCiftEl()?'warcift':P.cls]||KD_KOMBO.war,KD_KOMBO_SURE=1.0;
const ATK={on:false,t:null,hitAt:0,end:0,done:false,heavy:false,ranged:false,step:0,dir:0,weight:1,advance:0,advanceUsed:0,start:0,advanceEnd:0,chain:null};
let isRanged=()=>!!(WPN_ARCH[P.cls]||WPN_ARCH.war).range;
let atkRange=e=>{const A=WPN_ARCH[P.cls]||WPN_ARCH.war;const base=A.range?A.range:P.cls==='spi'?1.8+(e?sizeOf(e):1)*.9:1.9+(e?sizeOf(e):1)*.9;return base+(mount?.9:0)};
pReach=atkRange;
// Üst iki mevcut silah modeli (çekiç/gürz) daha ağır hissettirir; eski animasyon kütüphanesi korunur.
function kdWeaponWeight(){return P.cls==='war'&&Number(P.eq?.silah?.tier)>=3?1.03:1}
// Binekte bütün sınıflar aynı aralıkla vurur; hız efsunu, statü, iksir, öfke ve silah ağırlığı bu süreyi değiştirmez.
const kdBinekSure=()=>Math.max(P.cls==='mag'?.60:.3,kdDn().binek.sure);// büyücünün at üstü asa temposu değişmez
function atkInterval(){if(typeof mount!=='undefined'&&mount)return kdBinekSure();const A=WPN_ARCH[P.cls]||WPN_ARCH.war;if(P.cls==='nin'){
  const bonus=Math.max(-50,S.aspd||0),hiz=bonus<=25?bonus:25+(bonus-25)*.40;
  return Math.max(A.range?.46:.308,A.iv/(1+hiz/100))
 }
 return Math.max(.24,A.iv*kdWeaponWeight()/Math.max(.5,1+(S.aspd||0)/100))}
function kdAttackable(e){return !!(e&&!e.dead&&e.obj?.visible!==false&&ents.includes(e))}
function kdFront(e,dir,arc){const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);return d<.12||(dx*Math.sin(dir)+dz*Math.cos(dir))/d>=Math.cos(arc/2)}
function kdReachable(e,dir,arc,ranged,margin=.6){
 return kdAttackable(e)&&d2(e)<=atkRange(e)+margin&&kdFront(e,dir,e.korKey?Math.max(arc,Math.PI*1.2):arc)&&(ranged||e.korKey||moveOk(P.x,P.z,e.x,e.z))}
function kdAutoFront(ranged,stone=false){let t=null,d=Infinity;for(const e of ents){
 if(e.kind==='boss'||(stone?!e.korKey:e.kind==='stone')||!kdReachable(e,face,Math.PI* .85,ranged))continue;
 const n=d2(e);if(n<d){t=e;d=n}
 }return t||stone?t:kdAutoFront(ranged,true)}
let kdGirdiYon=null,kdVurTus=-Infinity;
// Vuruş serisi: SPACE basılıyken (ya da art arda basılırken) başlamış vuruşlar sürer. Seride yön tuşları karakteri yürütmez, vuruşu kesmez; yalnız yönlendirir.
function kdVurusSeri(){return !!me&&ATK.actor===me&&(!!keys.Space||now-kdVurTus<.45)&&(ATK.on||now>=ATK.end&&now-ATK.end<.16)}
const KD_YON_ACI=Math.PI*.85,KD_YON_HIZ=11;// seçili hedefi bırakmayan açı · dönüş (radyan/sn)
function kdVurusYonle(dt){
 const y=kdGirdiYon;if(y===null||!ATK.on||ATK.ranged||ATK.actor!==me||dead||dash)return;
 if(kdAttackable(ATK.t)&&d2(ATK.t)<=atkRange(ATK.t)+.6&&kdFront(ATK.t,y,KD_YON_ACI))return;
 const f=Math.atan2(Math.sin(y-face),Math.cos(y-face)),s=KD_YON_HIZ*dt;face+=Math.max(-s,Math.min(s,f));ATK.dir=face;
}
// One press requests exactly one strike. A held key (or a buffered tap)
// requests the next strike only after the preceding contact/recovery.
let kdFanQueuedUntil=-Infinity,kdQueuedActor=null;
function kdCombatIdle(actor){
 return actor?.kdGuardUntil>now&&actor.an.c.acts.kd_guard_idle&&P.eq?.silah?'kd_guard_idle':'idle';
}
// Only the attacking action pauses. Cooldowns, input, AI and other actors
// keep real time. The recovery repays that time before the next strike.
function kdContactTime(an,dt){
 const p=an.kdContactPause;
 if(!p)return dt;
 if(p.action!==an.cur||(!p.spin&&(!ATK.on||an.cur?.getClip()?.name!==ATK.clip))){an.kdContactPause=null;return dt}
 const hold=Math.min(dt,p.hold);p.hold-=hold;
 const extra=Math.min(p.debt,(dt-hold)*p.rate);p.debt-=extra;
 if(p.debt<1e-7)an.kdContactPause=null;
 return dt-hold+extra;
}
function kdMarkContact(actor,heavy,critical){
 if(actor?.kdNin&&isRanged()||!actor?.an?.cur||actor.an.cur.getClip()?.name!==ATK.clip||P.ctl?.impactShake===false)return;
 const room=Math.max(0,ATK.end-now),T=kdKombo().dur;
 // Only the pose pauses. Repay the held frames before recovery ends.
 const blade=actor.kdNin&&!mount&&/^kd_nin_d_atk[1-4]$/.test(ATK.clip);
 const cap=blade?(heavy?.25:.18):actor.kdNin?.12:.22;
 const beat=blade?(heavy?.052:.026):(heavy?T[1]:T[0])+(critical?.008:0);
 const hold=Math.min(room*cap,beat);
 if(hold>.005)actor.an.kdContactPause={action:actor.an.cur,hold,debt:hold,rate:hold/(room*.82-hold)};
}
function kdFanAttackRequested(){return keys.Space||(kdQueuedActor===me&&now<=kdFanQueuedUntil)}
function kdQueueFanAttack(){
 kdVurTus=now;
 kdQueuedActor=me;
 const recovery=ATK.on?Math.max(ATK.end-now,atkCd):Math.max(0,atkCd);
 kdFanQueuedUntil=now+Math.max(.20,Math.min(.95,recovery)+.12);
}
basicAttack=function(){if(P.cls==='nin'&&(kdNinKos||kdNinIlerle))return;if(dead||dash||ATK.on||atkCd>0||!me)return;if(typeof kdKomboKip==='function')kdKomboKip(me.an.c);
 if(me.an.lock>0&&!kdFlowFree()&&/^kd_(magic_|wsk_(?!k\d))/.test(kdFlowClip()))return;
 if((P.cls==='spi'||P.cls==='nin')&&!P.eq?.silah)return;
 const ranged=isRanged();
 // Seçilmiş hedefe dön; hedef yoksa sadece karakterin önündeki ulaşılabilir sıradan yaratığı seç.
 let t=kdAttackable(target)&&d2(target)<=atkRange(target)+.6&&(ranged||target.korKey||moveOk(P.x,P.z,target.x,target.z))?target:null;
 if(P.cls==='nin'&&ranged){
  if(!kdNinOkHazir(t))return;
 }
 if(P.cls==='nin')kdNinAcigaCik();
 // Basılı yön tuşu hedeften önce gelir: o yöndeki yaratığa geçilir, kimse yoksa o yöne savrulur. Menzilli sınıf boşa atmaz, hedefinde kalır.
 if(kdGirdiYon!==null&&!(t&&kdFront(t,kdGirdiYon,KD_YON_ACI))){const f=face;face=kdGirdiYon;const y=kdAutoFront(ranged);if(y){t=y;setTarget(y)}else if(ranged)face=f;else t=null}
 else if(!t){t=kdAutoFront(ranged);if(t)setTarget(t)}
 if(P.cls!=='war'&&P.cls!=='spi'&&P.cls!=='nin'&&!t)return;
 if(t)faceTo(t);else if(kdGirdiYon!==null)face=kdGirdiYon;const iki=!!mount&&!ranged&&P.cls!=='mag'&&typeof kdBvBasla==='function',KM=iki?KD_KOMBO_BINEK:kdKombo(),ns=KM.pay.length,iv0=atkInterval();// iki: binekte sağ/sol iki yönlü kesiş
 if(iki&&now-ATK.end>.20)combo=0;if(now-comboT>iv0*Math.max(...KM.pay)+KD_KOMBO_SURE)combo=0;
 const adim=combo%ns,heavy=!iki&&adim===ns-1,step=heavy?3:Math.min(2,adim%3),iv=iv0*(mount?1:KM.pay[adim]);atkCd=iv;const weight=kdWeaponWeight();
 const baseClip=ranged?(heavy?'atk3':'atk1'):(weight>1?['atk2','atk1','atk2','atk3']:P.cls==='spi'&&me.an.c.acts.kd_fan_atk4?['atk1','atk2','atk4','atk3']:['atk1','atk2','atk1','atk3'])[step];
 const bow=ranged&&!!me.kdBow&&kdBowEquipped()&&!!me.an.c.acts.kd_bow_atk;const fan=P.cls==='spi'&&me.an.c.acts['kd_fan_'+baseClip];const dagger=me.kdDualDagger&&me.an.c.acts['kd_dagger_'+baseClip];const volley=P.cls==='mag'&&P.eq?.silah?'kd_magic_volley'+(me.an.c.acts.kd_magic_volley4&&!me.an.c.kdEskiKip?[1,2,3,4]:[1,2,1,3])[step]:null;
 const cift=P.cls==='war'&&typeof kdCiftEl==='function'&&kdCiftEl();const blow=cift&&!mount&&me.kdCe?'kd_ce_atk'+(adim+1):P.cls==='war'&&!mount&&P.eq?.silah&&me.an.c.acts['kd_wsk_k'+(step+1)]?'kd_wsk_k'+(step+1):null;
 const nin=P.cls==='nin'&&typeof kdNinKombo==='function'?kdNinKombo(adim):null;
 const clip=nin||blow||(volley&&me.an.c.acts[volley]?volley:fan?'kd_fan_'+baseClip:bow?'kd_bow_atk':dagger?'kd_dagger_'+baseClip:me.an.c.acts['kd_'+baseClip]?'kd_'+baseClip:baseClip);
 combo++;comboT=now;kdFanQueuedUntil=-Infinity;kdQueuedActor=null;
 me.an.kdContactPause=null;me.kdGuardUntil=now+iv+7;
 const a=me.an.c.acts[clip];const dur=a?a.getClip().duration:.8;const ts=nin?dur/iv:Number.isInteger(a?.getClip()?.userData?.kdVurus)?dur/(iv*(fan?.954:.985)):fan?dur/(iv*(heavy?1.04:.92)):a?.getClip()?.userData?.kdContact?dur/(iv*(heavy?.91:.87)):Math.max(1,dur/(iv*.88));const activeDur=iki?iv*.96:fan?dur/ts:iv*.92;const vr=Number.isInteger(a?.getClip()?.userData?.kdVurus);
 if(fan&&!iki){atkCd=activeDur;combo=heavy?0:combo;comboT=now}
 if(bow)kdBowStart(iv*.98,iv*.64,kdBowAimPitch(t));else me.an.once(clip,ts,nin&&vr&&adim?Math.min(.048,iv*.16):vr?(adim?.07:.11):fan?.045:nin?.07:blow&&step?.06:clip.startsWith('kd_')?.085:.055);
 me.an.lock=iki?iv+.03:nin?iv+.012:blow||vr?iv+.05:fan?activeDur:iv*.98;// kilit bir sonraki vuruşa dek sürer: araya bekleme ya da koşu karesi giremez
 const A=WPN_ARCH[P.cls]||WPN_ARCH.war;
 // Az farklı temas anları, üçüncü darbede daha uzun hazırlık; darbe sadece bir kez gerçekleşir.
 const marker=a?.getClip()?.userData?.kdContact;const contact=iki?iv*KD_BV_TEMAS:Number.isFinite(marker)?marker/ts:iv*(ranged?A.hit:[.36,.41,.37,.50][step]);
 if(iki){
  // Binekte duruşu game_binek_savas.js kurar; ağa yalnız sıra, temas, süre ve yön gider.
  const [yon,egim]=kdBvNisan(t);kdBvBasla(me,adim,iv,contact,yon,egim);const packet=me.an.kdSaid;
  if(packet&&packet[1]===clip){packet[5]=adim;packet[6]=+contact.toFixed(3);packet[7]=+iv.toFixed(3);packet[8]=+yon.toFixed(2);packet[9]=+egim.toFixed(2)}
 }
 // Bütün normal saldırılar aynı ileri adımı kullanır. Hedef zorunluluğu
 // menzilli sınıflarda korunur; binekler ve yetenekler ayrı çalışır.
 const advance=mount||nin&&ranged?0:nin?[.50,.46,.72,.90][adim]:KD_NORMAL_STRIDE[step];
 // Keep a follow-through after contact, so a struck creature's recoil
 // can open space for the final part of the step instead of stopping cold.
 const advanceFor=nin&&!ranged?Math.min(activeDur*.86,contact+iv*.16):Math.min(activeDur*.96,Math.max(activeDur*.88,contact+iv*.22));
 Object.assign(ATK,{on:true,t,hitAt:now+contact,end:now+activeDur,done:false,heavy,ranged,step,dir:face,weight,clip,actor:me,start:now,advance:vr&&!nin?advance*.62:advance,advanceUsed:0,adim,vr,advanceEnd:now+advanceFor,chain:null,fan:!!fan});
 if(!bow)playSnd(cift&&SND.list.ce_savur?.length?'ce_savur':'swing',undefined,undefined,heavy?.46:weight>1?.42:nin&&!ranged?.38:.32,(fan?1.14:weight>1?.85:nin&&!ranged?1.08+.05*Math.random():cift?(SND.list.ce_savur?.length?1:.74+.06*Math.random()):1)*[1.04,.96,1.08,.82][step]);
 // Çift bıçakla inen bitiricide ikinci bıçağın sesi az sonra gelir.
 if(nin&&!ranged&&adim===3){const start=ATK.start;later(iv*.09,()=>{if(ATK.on&&ATK.start===start&&!dead)playSnd('swing',undefined,undefined,.22,1.42)})}};
function atkLand(){const {t,heavy,ranged,dir,step,weight,actor}=ATK;
 if(ranged){
  const C=cls(),[x,y,z]=handPos(),r=atkRange(null);
  if(!kdAttackable(t)||d2(t)>atkRange(t)+3){
   if(P.cls==='war')shoot(x,y,z,x+Math.sin(dir)*r,y,z+Math.cos(dir)*r,C.proj,C.col,C.proj==='arrow'?46:30);return}
  shoot(x,y,z,t.x,H(t.x,t.z)+(t.kind==='stone'?2:1.2*sizeOf(t)),t.z,C.proj,C.col,C.proj==='arrow'?46:30,
   ()=>{if(!dead&&me===actor&&kdAttackable(t))landImpact(t,heavy,false,{dir,step,weight})},t);return
 }
 // Bir darbe: tek görsel yay, seçili hedef + en çok iki ön taraftaki normal yaratık.
 // Boşlukta da silah hareketi görünür; arkadaki, duvar arkasındaki, ölü hedefler hasar almaz.
 // Normal saldırıda beyaz yay ve kayma efekti yok; gerçek silah animasyonu kullanılır.
 const nin4=heavy&&P.cls==='nin',arc=nin4?Math.PI*1.35:heavy?(ATK.fan?Math.PI*1.45:Math.PI*1.05):Math.PI*.82,hit=[];
 if(kdReachable(t,dir,arc,false,.75))hit.push(t);
 const extra=ents.filter(e=>e.kind==='mob'&&!hit.includes(e)&&kdReachable(e,dir,arc,false,.2)).sort((a,b)=>d2(a)-d2(b));
 for(const e of extra){if(hit.length>=(nin4?6:3))break;hit.push(e)}
 if(ATK.fan&&typeof kdFanContactVfx==='function')kdFanContactVfx([0,1,0,2][step],dir,hit.length>0);
 // Kıvılcım, kesen elin yönünü izler: sağ, sol, sağ, sol.
 const sparkStep=ATK.clip?.startsWith('kd_nin_d_atk')?ATK.adim%2:step;
 for(let i=0;i<hit.length;i++)landImpact(hit[i],heavy,true,{dir,step:sparkStep,weight,secondary:i>0,sira:i});
}
// A short spray from the near surface, with a different cutting direction
// on the return stroke. Absolute time avoids frame-rate dependent travel.
function kdStrikeSparks(t,y,s,heavy,step,critical=t.kdCritical){
 if(typeof addFx!=='function'||typeof THREE==='undefined')return;
 const yaw=Math.atan2(t.x-P.x,t.z-P.z),dx=Math.sin(yaw),dz=Math.cos(yaw);
 const rad=Math.max(.20,Math.min(1.35,kdBodyRadius(t)*.76)),x=t.x-dx*rad,z=t.z-dz*rad,side=step%2===1?-1:1;
 const stone=t.kind==='stone',color=critical?0xffe294:stone?0xd9bf91:P.cls==='spi'?0xbceaff:0xffbc70;
 // Kor already has its own crack and dust effect. Limit duplicate particles,
 // especially when a high attack-speed combo hits several targets.
 const quality=typeof Q==='undefined'?1:Q.fxq;
 const count=stone?(heavy?3:2):quality===0?(heavy?3:2):heavy?6:3;
 for(let i=0;i<count;i++){
  const v=(i+1)/count,across=(critical&&i%2?-side:side)*(.16+.37*v)*(critical?1.2:1),out=.06+.06*(i%3);
  const vx=dz*across+dx*out,vz=-dx*across+dz*out,vy=(heavy?.48:.29)*Math.sin(2.4*i+.7)+.16;
  const m=new THREE.Mesh(G.b,fxMat(color,.9));
  m.position.set(x,y,z);m.lookAt(x+vx,y+vy,z+vz);
  addFx(m,(critical?.19:.13)+.06*v,(_,k)=>{
   const d=k*(2-k);m.position.set(x+vx*d,y+vy*d-.14*k*k,z+vz*d);
   m.scale.set(.018,.018,(critical?.21+.12*v:.09+.09*v)*(1-k));m.material.opacity=.9*(1-k);
  });
 }
}
// Kombonun son darbesi eskiden 1,6 katıydı; güç dört darbeye eşit dağıtıldı (3×1+1,6)/4.
const KD_DUZ_GUC=1.15;// yalnız oyuncuya karşı; yaratıklara karşı kdDuzBirim kullanılır
const kdSinifAd=p=>p.cls==='war'?(typeof kdCiftEl==='function'&&kdCiftEl(p.eq?.silah)?'warcift':'war'):p.cls==='nin'?(p.eq?.silah?.yay?'yay':'hancer'):p.cls;
// Yaratığa karşı bir düz vuruşun saldırı değerine oranı. Binekte sabit süreye göre dengelenir: hızlı silah ağırlaşır, ağır silah hafifler.
const kdDuzBirim=(p=P)=>kdDn().vurus.duz*(kdDn().sinif[kdSinifAd(p)]||1);
const kdBinekKat=()=>mount?kdDn().binek.guc/100*kdBinekSure()/(WPN_ARCH[P.cls]||WPN_ARCH.war).iv:1;
// Karakter ekranındaki sayı: hedefin savunması düşülmeden önceki sabit vuruş.
const kdDuzVurus=(p,s)=>Math.round((s.atk||0)*kdDuzBirim(p)*(1+(s.ort||0)/100));
// Finisher has a weighty flinch without throwing the enemy out of the
// following combo. These are peak velocities; knock integrates to zero.
const KD_FINISHER_RECOIL=Object.freeze({war:5.8,spi:4.0,mag:3.6,nin:3.3,asn:3.4});
function kdMeleeRecoil(c,heavy){return heavy?(KD_FINISHER_RECOIL[c]||4.0):1.4}
// Rakibin yanıtı gelene kadar temas işareti verme. Her sıra numarası yalnız bir kez tüketilir.
function kdWaitImpact(e,n,kind){
 const q=e.kdWaitingHits??=new Map();
 if(q.size>=64)q.delete(q.keys().next().value);
 q.set(n,{kind,time:performance.now(),actor:me,start:ATK.start,cut:e.kdPendingCut,mage:e.kdPendingMage});
}
function kdConfirmImpact(e,m){
 const q=e.kdWaitingHits;
 // Eski istemciler yanıtlarında sıra numarasını geri göndermiyordu.
 const n=m.n??q?.keys().next().value,h=q?.get(n);
 if(!h||!(m.d>0))return false;
 q.delete(n);
 if(h.actor!==me||dead||e.dead||performance.now()-h.time>3000)return false;
 const crit=!!m.c;
 if(h.mage)kdMageContact(h.mage,e);
 else kdImpactKick(crit?'critical':h.kind==='finisher'?'finisher':'hit');
 crit?sfx.crit():sfx.hit();
 if(h.kind!=='dot')sparkFx(e.x,gY(e.x,e.z)+1.2,e.z,crit?0xe5b15e:0xc4a17b,crit?5:3);
 if(h.cut&&h.start===ATK.start&&ATK.on){
  const {heavy,melee,opts}=h.cut;
  kdContactVisual(e,heavy,melee,opts,crit);
 }
 return true;
}
function kdContactVisual(t,heavy,melee,opts,critical){
 const s=sizeOf(t),y=H(t.x,t.z)+(t.kind==='stone'?2:1.2*s);
 if(!opts.secondary&&melee&&P.cls==='nin'&&!isRanged()){
  const prev=me.kdHancerTemas;
  if(me.kdNin&&!mount&&/^kd_nin_d_atk[1-4]$/.test(ATK.clip)&&typeof kdNinBladeContact==='function')
   kdNinBladeContact(me,t,y,heavy,critical,opts.step);
  me.kdHancerTemas={t,at:now,n:prev?.t===t&&now-prev.at<.85?prev.n+1:1}
 }
 if(!opts.secondary&&melee){kdMarkContact(me,heavy,critical);kdStrikeSparks(t,y,s,heavy,opts.step,critical)}
 const bell=melee&&!opts.secondary&&P.cls==='spi'&&!mount&&typeof kdAyBellContact==='function'?kdAyBellContact(t,y,heavy,critical):null;
 let staff;
 if(P.cls==='mag'&&!melee&&!opts.secondary&&!mount&&typeof kdHitFx==='function'&&typeof kdSkillRank==='function'){
  const f=P.fx?.atesHayalet,g=P.fx?.runHalka,w=P.fx?.weaponAura,lv=Math.max(1,f?.t>0?f.lv||1:1,g?.t>0?g.lv||1:1,w?.t>0?w.lv||1:1);
  staff=KD_ASA_RENK[kdSkillRank(lv).index][1];
  kdHitFx('mageStaff',lv,t.x,y,t.z,0,heavy?1.2:critical?.94:.72)
 }
 if(heavy&&!opts.secondary){const col=bell??staff??(P.cls==='spi'?0xadeaff:P.cls==='mag'?0xb787ff:0xe6ac6e);flash(t.x,y,t.z,col,.72,.11);lightBurst(t.x,y,t.z,col,4,.11)}
}
function landImpact(t,heavy,melee,opts={}){
 if(!kdAttackable(t))return false;
 const kind=opts.secondary?'secondary':heavy?'finisher':'normal',pvp=t.kdDuel||t.kdPvp,power=pvp?KD_DUZ_GUC*(kdDn().sinif[kdSinifAd(P)]||1):kdDuzBirim()*kdBinekKat()*(opts.secondary?kdDn().vurus[opts.sira>1?'ucuncu':'ikinci']/100:1);
 if(t.kdDuel||t.kdPvp){
  t.kdPendingCut={heavy,melee,opts};
  try{hurtEnt(t,power,kind)}finally{t.kdPendingCut=null}
  return false;
 }
 hurtEnt(t,power,kind);
 kdContactVisual(t,heavy,melee,opts,t.kdCritical);
 if(t.dead||!t.obj||t.kind==='stone')return true;
 // Var olan hit klibi yalnızca müsait yaratıkta oynatılır; saldırısı kesilmez, boss sersemletilmez.
 if(t.kind==='mob'&&!t.kdRush&&t.an?.lock<=0&&t.ch?.acts?.hit){
  t.an.once('hit',Math.max(1.4,(t.ch.acts.hit.getClip?.()?.duration||.4)/.32),.045);
  t.an.lock=Math.min(t.an.lock,heavy?.30:.20);
 }
 // Başlamış saldırı sıradan vuruşla bozulmaz; yalnız serinin son, ağır darbesi keser.
 if((melee||heavy)&&t.kind==='mob'&&(heavy||!t.kdSaberAtk&&!t.kdRush)){
  const d=Math.max(.1,d2(t)),dir=opts.dir??face,v=kdMeleeRecoil(P.cls,heavy)*(opts.weight||1)*(t.elite?.45:1)*(opts.secondary?.72:1)*(melee?1:.6);
  const dx=t.x-P.x,dz=t.z-P.z;
  t.kx=d2(t)<.1?Math.sin(dir)*v:dx/d*v;t.kz=d2(t)<.1?Math.cos(dir)*v:dz/d*v;t.kt=heavy?.30:.14;t.kdRecoilDuration=t.kt;
  // Only a confirmed dagger knockdown receives extra recoil.
  // Dördüncü, ağır darbe: hedef geriye savrulur ve yere düşer.
  if(heavy&&typeof kdKnockDown==='function'){
   const launch=melee&&!mount&&ATK.clip==='kd_nin_d_atk4';
   if(kdKnockDown(t,dir,launch)&&launch){
    // Keep collision substeps and use the same horizontal decay as other hits.
    t.kx*=1.38;t.kz*=1.38;t.kdRush=null;
   }
  }
 }
 return true
}
// Karakterin ayakları fiziksel olarak ilerler; aynı darbe ikinci kez hareket üretemez.
function kdBodyRadius(e){
 const b=e.obj?.userData?.kdPickBounds,scale=e.obj?.scale;
 if(b&&scale){const x=Math.max(Math.abs(b[0]),Math.abs(b[3]))*Math.abs(scale.x),z=Math.max(Math.abs(b[2]),Math.abs(b[5]))*Math.abs(scale.z);
  return Math.min(e.kind==='stone'?2.2:2.0,Math.max(.28,Math.hypot(x,z)*.76))}
 return e.kind==='stone'?1.8:Math.min(2,.38+sizeOf(e)*.44);
}
function kdAdvanceClear(ax,az,bx,bz){
 if(!moveOk(ax,az,bx,bz))return false;
 for(const e of ents){if(!e||e.dead||e.obj?.visible===false)continue;
  const r=.42+kdBodyRadius(e),old=Math.hypot(e.x-ax,e.z-az),next=Math.hypot(e.x-bx,e.z-bz);
  // İç içe doğmuşsa dışarı çıkabilsin, ama yeni bir gövdenin içinden geçmesin.
  if(next<r-1e-5&&next<old-1e-5)return false;
 }return true;
}
function tickAttackAdvance(){
 if(!ATK.on||!ATK.advance||dead||dash||mount||moving||ATK.actor!==me||!me||me.an.cur&&me.an.cur.getClip().name!==ATK.clip)return;
 const p=Math.max(0,Math.min(1,(now-ATK.start)/Math.max(.03,ATK.advanceEnd-ATK.start)));
 // Ease in/out, FPS bağımsız; engellenmiş mesafe sonraki kareye borç olarak taşınmaz.
 let desired=ATK.advance*p*p*(3-2*p);
 if((ATK.fan&&!P.eq?.silah)||(ATK.ranged&&!kdAttackable(ATK.t)))return;
 let left=Math.max(0,desired-ATK.advanceUsed);ATK.advanceUsed=desired;
 const dx=Math.sin(ATK.dir),dz=Math.cos(ATK.dir);
 while(left>1e-6){const s=Math.min(.10,left),nx=P.x+dx*s,nz=P.z+dz*s;if(!kdAdvanceClear(P.x,P.z,nx,nz))break;P.x=nx;P.z=nz;left-=s}
}
function tickAtk(dt){
 if(!ATK.on)return;
 if(dead||dash||ATK.actor!==me||!me||(me.an.cur&&me.an.cur.getClip().name!==ATK.clip)||(ATK.fan&&(P.cls!=='spi'||!P.eq?.silah))){ATK.on=false;kdFanQueuedUntil=-Infinity;ATK.chain=null;return}
 if(!ATK.done&&now>=ATK.hitAt){ATK.done=true;atkLand()}if(now>=ATK.end)ATK.on=false
}
function tickKnock(dt){
 for(const e of ents){
  if(!e.kt)continue;
  if(e.dead){e.kt=0;e.kdRecoilDuration=0;continue}
  const step=Math.min(dt,e.kt),duration=e.kdRecoilDuration;
  // Integral of linearly falling velocity, keeping the same total distance.
  const travel=duration?step*(2*e.kt-step)/duration:step;
  e.kt=Math.max(0,e.kt-step);
  // İri yaratık az savrulur; yuvasından uzağa itilen giderek daha az gider, yoksa seri vuruş onu alanından çıkarıp canını tazeletir.
  const T_=typeof KD_HYD_TIP!=='undefined'?KD_HYD[KD_HYD_TIP.get(e.type)]:null,ev=e.huntSlot||e.starter?Math.hypot(e.x-e.hx,e.z-e.hz):0,dir=ev>8&&(e.x-e.hx)*e.kx+(e.z-e.hz)*e.kz>0?Math.max(0,1-(ev-8)/5):1,kk=(e.chief?.12:T_?.agir?.45:1)*dir,kx=e.kx*kk,kz=e.kz*kk;
  const n=Math.max(1,Math.ceil(Math.hypot(e.kx,e.kz)*travel/.10));
  for(let i=0;i<n;i++){
   const nx=e.x+kx*travel/n,nz=e.z+kz*travel/n;
   if(!moveOk(e.x,e.z,nx,nz)){e.kt=0;break}
   e.x=nx;e.z=nz;
  }
  if(!e.kt)e.kdRecoilDuration=0;
 }
}
// hareket tuşuna basmak saldırıyı iptal eder (oyuncu her zaman hareket edebilir); vuruş serisinde iptal etmez, yönlendirir
const MOVE_KEYS=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
addEventListener('keydown',e=>{if(!started||typing(e)||MOVE_KEYS.has(e.code)&&(e.repeat||kdVurusSeri()))return;if(MOVE_KEYS.has(e.code))kdFanQueuedUntil=-Infinity;if(MOVE_KEYS.has(e.code)&&me&&me.an.cur&&/atk|^kd_magic_volley/.test(me.an.cur.getClip().name)){if(ATK.fan){atkCd=Math.min(atkCd,.15);kdFanQueuedUntil=-Infinity;combo=0}ATK.chain=null;ATK.on=false;me.an.lock=0}},true);

/* ---- hasar alırken: yetenek kesilme ihtimali %3 (elit %8, patron ağır vuruşu %15) ---- */
let castT=0,lastFlinch=-Infinity;// yetenek animasyonu süresi, geri tepme aralığı
{const _s=skill;skill=function(i){const before=cds[i];_s(i);if(cds[i]>before&&me)castT=me.an.lock}}
function hitReact(src){if(!me||dead||(ATK.on&&ATK.fan))return;const p=src==='boss'?.15:src==='elite'?.08:.03;
 if(castT>0&&me.an.lock>0){if(Math.random()<p){me.an.once('hit',1.4);me.an.lock=.3;castT=0;log('Yeteneğin kesildi!','#ff9a70')}return}
 if(ATK.on||moving||mount||me.an.lock>0||now-lastFlinch<.55)return;const a=me.an.c?.acts?.hit;if(!a)return;lastFlinch=now;const dur=src==='mob'?.18:.22;me.an.once('hit',Math.max(1.5,a.getClip().duration/dur),.045);me.an.lock=Math.min(me.an.lock,dur);}

/* ---- sürekli yürüme bekçisi ---- */
const STK={x:0,z:0,t:0};
function clearMoveState(){kdFanQueuedUntil=-Infinity;for(const k in keys)keys[k]=false;cancelCmd();ATK.on=false;if(me){me.kdGuardUntil=0;me.an.kdContactPause=null;me.an.lock=0;me.an.loop('idle')}moving=false}
function tickStuck(dt){if(!me||dead)return;const mv=Math.hypot(P.x-STK.x,P.z-STK.z);STK.x=P.x;STK.z=P.z;
 if(moving&&mv<1e-3){STK.t+=dt;if(STK.t>.6){if(CMD&&CMD.k!=='attack')cancelCmd();STK.t=0;me.an.lock=0;me.an.loop('idle')}}else STK.t=0;
 if(!moving&&!ATK.on&&me.an.lock<=0&&me.an.cur&&/^(walk|run)$/.test(me.an.cur.getClip().name))me.an.loop('idle')}
addEventListener('visibilitychange',()=>{if(document.hidden){for(const k in keys)keys[k]=false;kdFanQueuedUntil=-Infinity}});
// Right-clicking a shortcut or rotating the camera must not cancel held movement.
// Native focus loss remains covered by blur/visibilitychange.

{const _u=update;update=function(dt){_u(dt);tickProj(dt);tickAtk(dt);tickKnock(dt);tickStuck(dt);if(castT>0)castT-=dt}}
window.__atkState=()=>JSON.stringify({on:ATK.on,cd:atkCd.toFixed(2),lock:me.an.lock.toFixed(2),cur:me.an.cur&&me.an.cur.getClip().name});

// otomatik hedef: patron ve mühür kendiliğinden seçilmez, yalnızca yakındaki normal yaratıklar
function nearestAuto(r){let b=null,bd=r;for(const e of ents){if(!kdAttackable(e)||e.kind==='boss'||e.kind==='stone')continue;const d=d2(e);if(d<bd){bd=d;b=e}}return b}
