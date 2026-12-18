
/* =================== SAVAŞ ÇEKİRDEĞİ (yeniden yazıldı) ===================
   Normal saldırı: tek durum makinesi. Animasyon hızı saldırı aralığına göre ayarlanır,
   hasar isabet anında ve yalnızca bir kez uygulanır. Yakın/uzak, binekli/bineksiz aynı yol. */
const WPN_ARCH={// sınıf + silah türü → saldırı aralığı (sn), menzil, isabet anı (aralığa oran)
 war:{iv:.66,hit:.40,range:0},asn:{iv:.65,hit:.64,range:12},mag:{iv:.75,hit:.48,range:11},spi:{iv:.86,hit:.48,range:0}};
const ATK={on:false,t:null,hitAt:0,end:0,done:false,heavy:false,ranged:false,step:0,dir:0,weight:1,advance:0,advanceUsed:0,start:0,advanceEnd:0,chain:null};
let isRanged=()=>!!(WPN_ARCH[P.cls]||WPN_ARCH.war).range;
let atkRange=e=>{const A=WPN_ARCH[P.cls]||WPN_ARCH.war;const base=A.range?A.range:P.cls==='spi'?1.45+(e?sizeOf(e):1)*.75:1.9+(e?sizeOf(e):1)*.9;return base+(mount?.9:0)};
pReach=atkRange;
// Üst iki mevcut silah modeli (çekiç/gürz) daha ağır hissettirir; eski animasyon kütüphanesi korunur.
function kdWeaponWeight(){return P.cls==='war'&&Number(P.eq?.silah?.tier)>=3?1.12:1}
function atkInterval(){const A=WPN_ARCH[P.cls]||WPN_ARCH.war;return Math.max(P.cls==='spi'?.64:.32,A.iv*kdWeaponWeight()/Math.max(.5,1+(S.aspd||0)/100))}
function kdAttackable(e){return !!(e&&!e.dead&&e.obj?.visible!==false&&ents.includes(e))}
function kdFront(e,dir,arc){const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);return d<.12||(dx*Math.sin(dir)+dz*Math.cos(dir))/d>=Math.cos(arc/2)}
function kdReachable(e,dir,arc,ranged,margin=.6){
 return kdAttackable(e)&&d2(e)<=atkRange(e)+margin&&kdFront(e,dir,arc)&&(ranged||moveOk(P.x,P.z,e.x,e.z))}
function kdAutoFront(ranged){let t=null,d=Infinity;for(const e of ents){
 if(e.kind==='boss'||e.kind==='stone'||!kdReachable(e,face,Math.PI* .85,ranged))continue;
 const n=d2(e);if(n<d){t=e;d=n}
 }return t}
// Ay Işığı: a single animation/action owns all three contacts, even if
// Space is released. No cooldown, idle clip or action reset between strikes.
function kdBeginFanChain(t,iv){
 const clip='kd_fan_atk_chain',a=me.an.c.acts[clip],c=a?.getClip(),data=c?.userData;
 if(!data?.kdFanChain||data.kdContacts?.length!==3)return false;
 const duration=iv*2.52,ts=c.duration/duration,hits=data.kdContacts.map(x=>x/ts),swings=data.kdSwings.map(x=>x/ts);
 const chain={hits,swings,nextHit:0,nextSwing:1,steps:mount?[0,0,0]:[.34,.42,.56]};
 atkCd=duration+.025;combo=0;comboT=now;
 me.an.once(clip,ts,.065);me.an.lock=duration+.035;
 Object.assign(ATK,{on:true,t,hitAt:now+hits[0],end:now+duration,done:false,heavy:false,ranged:false,step:0,dir:face,weight:1,clip,actor:me,start:now,advance:chain.steps.reduce((a,b)=>a+b,0),advanceUsed:0,advanceEnd:now+duration,chain});
 playSnd('swing',undefined,undefined,.35,1);
 return true;
}
basicAttack=function(){if(dead||dash||ATK.on||atkCd>0||!me)return;
 if(P.cls!=='war'&&me.an.lock>0&&me.an.cur?.getClip()?.name.startsWith('kd_magic_'))return;
 if(P.cls==='spi'&&!P.eq?.silah)return;
 const ranged=isRanged();
 // Seçilmiş hedefe dön; hedef yoksa sadece karakterin önündeki ulaşılabilir sıradan yaratığı seç.
 let t=kdAttackable(target)&&d2(target)<=atkRange(target)+.6&&(ranged||moveOk(P.x,P.z,target.x,target.z))?target:null;
 if(!t){t=kdAutoFront(ranged);if(t)setTarget(t)}
 if(P.cls!=='war'&&P.cls!=='spi'&&!t)return;
 if(t)faceTo(t);const iv=atkInterval();if(P.cls==='spi'&&kdBeginFanChain(t,iv))return;atkCd=iv;if(now-comboT>iv*2.2)combo=0;
 const step=combo%3,heavy=step===2,weight=kdWeaponWeight();
 const baseClip=ranged?(heavy?'atk3':'atk1'):(weight>1?['atk2','atk1','atk3']:['atk1','atk2','atk3'])[step];
 const bow=ranged&&!!me.kdBow&&kdBowEquipped()&&!!me.an.c.acts.kd_bow_atk;const fan=P.cls==='spi'&&me.an.c.acts['kd_fan_'+baseClip];const clip=fan?'kd_fan_'+baseClip:bow?'kd_bow_atk':me.an.c.acts['kd_'+baseClip]?'kd_'+baseClip:baseClip;
 combo++;comboT=now;
 const a=me.an.c.acts[clip];const dur=a?a.getClip().duration:.8;const ts=fan?dur/(iv*.92):Math.max(1,dur/(iv*.88));if(bow)kdBowStart(iv*.98,iv*.64,kdBowAimPitch(t));else me.an.once(clip,ts,clip.startsWith('kd_')?.085:.055);
 me.an.lock=iv*.98;
 const A=WPN_ARCH[P.cls]||WPN_ARCH.war;
 // Az farklı temas anları, üçüncü darbede daha uzun hazırlık; darbe sadece bir kez gerçekleşir.
 const marker=a?.getClip()?.userData?.kdContact;const contact=Number.isFinite(marker)?marker/ts:iv*(ranged?A.hit:[.36,.41,.50][step]);
 // Yalnız yakın dövüşte, animasyonun temasına bağlı küçük ileri adım. Binekli/menzilli saldırı sabit kalır.
 const advance=ranged||mount?0:[.44,.58,.80][step]/Math.sqrt(weight);
 Object.assign(ATK,{on:true,t,hitAt:now+contact,end:now+iv*.92,done:false,heavy,ranged,step,dir:face,weight,clip,actor:me,start:now,advance,advanceUsed:0,advanceEnd:now+Math.min(iv*.83,contact+iv*.12),chain:null});
 if(!bow)playSnd('swing',undefined,undefined,weight>1?.47:.35,weight>1?.85:1)};
function atkLand(){const {t,heavy,ranged,dir,step,weight,actor}=ATK;
 if(ranged){
  const C=cls(),[x,y,z]=handPos(),r=atkRange(null);if(me?.kdBow&&kdBowEquipped())playSnd('swing',undefined,undefined,.35,1.3);
  if(!kdAttackable(t)||d2(t)>atkRange(t)+3){
   if(P.cls==='war')shoot(x,y,z,x+Math.sin(dir)*r,y,z+Math.cos(dir)*r,C.proj,C.col,C.proj==='arrow'?46:30);return}
  shoot(x,y,z,t.x,H(t.x,t.z)+(t.kind==='stone'?2:1.2*sizeOf(t)),t.z,C.proj,C.col,C.proj==='arrow'?46:30,
   ()=>{if(!dead&&me===actor&&kdAttackable(t))landImpact(t,heavy,false,{dir,step,weight})},t);return
 }
 // Bir darbe: tek görsel yay, seçili hedef + en çok iki ön taraftaki normal yaratık.
 // Boşlukta da silah hareketi görünür; arkadaki, duvar arkasındaki, ölü hedefler hasar almaz.
 // Normal saldırıda beyaz yay ve kayma efekti yok; gerçek silah animasyonu kullanılır.
 const arc=heavy?Math.PI*1.05:Math.PI*.82,hit=[];
 if(kdReachable(t,dir,arc,false,.75))hit.push(t);
 const extra=ents.filter(e=>e.kind==='mob'&&!hit.includes(e)&&kdReachable(e,dir,arc,false,.2)).sort((a,b)=>d2(a)-d2(b));
 for(const e of extra){if(hit.length>=3)break;hit.push(e)}
 for(let i=0;i<hit.length;i++)landImpact(hit[i],heavy,true,{dir,step,weight,secondary:i>0});
}
function landImpact(t,heavy,melee,opts={}){
 if(!kdAttackable(t))return false;
 const scale=opts.secondary?.55:1;
 hurtEnt(t,(heavy?1.3:1)*scale,opts.secondary?'secondary':heavy?'finisher':'normal');const s=sizeOf(t),hy=t.kind==='stone'?2:1.2*s,y=H(t.x,t.z)+hy;
 if(heavy&&!opts.secondary){flash(t.x,y,t.z,0xcfa16c,.72,.11);lightBurst(t.x,y,t.z,0xd3a16b,4,.11)}
 if(t.dead||!t.obj||t.kind==='stone')return true;
 // Var olan hit klibi yalnızca müsait yaratıkta oynatılır; saldırısı kesilmez, boss sersemletilmez.
 if(t.kind==='mob'&&t.an?.lock<=0&&t.ch?.acts?.hit){
  t.an.once('hit',Math.max(1.4,(t.ch.acts.hit.getClip?.()?.duration||.4)/.32),.045);
  t.an.lock=Math.min(t.an.lock,heavy?.30:.20);
 }
 if(melee&&t.kind==='mob'){
  const d=Math.max(.1,d2(t)),dir=opts.dir??face,v=(heavy?4.7:1.4)*(opts.weight||1)*(t.elite?.45:1)*(opts.secondary?.72:1);
  const dx=t.x-P.x,dz=t.z-P.z;
  t.kx=d2(t)<.1?Math.sin(dir)*v:dx/d*v;t.kz=d2(t)<.1?Math.cos(dir)*v:dz/d*v;t.kt=heavy?.22:.14;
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
 if(ATK.chain){if(!P.eq?.silah)return;const elapsed=now-ATK.start,ch=ATK.chain;
  desired=ch.steps.reduce((sum,step,i)=>{const begin=ch.swings[i],end=ch.hits[i]+.10,u=Math.max(0,Math.min(1,(elapsed-begin)/Math.max(.04,end-begin)));return sum+step*u*u*(3-2*u)},0);
 }
 let left=Math.max(0,desired-ATK.advanceUsed);ATK.advanceUsed=desired;
 const dx=Math.sin(ATK.dir),dz=Math.cos(ATK.dir);
 while(left>1e-6){const s=Math.min(.10,left),nx=P.x+dx*s,nz=P.z+dz*s;if(!kdAdvanceClear(P.x,P.z,nx,nz))break;P.x=nx;P.z=nz;left-=s}
}
function tickAtk(dt){
 if(!ATK.on)return;
 if(dead||dash||ATK.actor!==me||!me||(me.an.cur&&me.an.cur.getClip().name!==ATK.clip)||(ATK.chain&&(P.cls!=='spi'||!P.eq?.silah))){ATK.on=false;ATK.chain=null;return}
 if(ATK.chain){
  const ch=ATK.chain,elapsed=now-ATK.start;
  while(ch.nextSwing<3&&elapsed+1e-8>=ch.swings[ch.nextSwing]){playSnd('swing',undefined,undefined,.35,1);ch.nextSwing++}
  while(ch.nextHit<3&&elapsed+1e-8>=ch.hits[ch.nextHit]){
   ATK.step=ch.nextHit;ATK.heavy=ch.nextHit===2;ch.nextHit++;atkLand();
   if(!ATK.on||dead||ATK.actor!==me){ATK.chain=null;return}
  }
  ATK.done=ch.nextHit===3;ATK.hitAt=ATK.done?ATK.end:ATK.start+ch.hits[ch.nextHit];
  if(now>=ATK.end){ATK.on=false;ATK.chain=null}return
 }
 if(!ATK.done&&now>=ATK.hitAt){ATK.done=true;atkLand()}if(now>=ATK.end)ATK.on=false
}
function tickKnock(dt){for(const e of ents){if(!e.kt)continue;if(e.dead){e.kt=0;continue}const step=Math.min(dt,e.kt),nx=e.x+e.kx*step,nz=e.z+e.kz*step;e.kt=Math.max(0,e.kt-step);if(moveOk(e.x,e.z,nx,nz)){e.x=nx;e.z=nz}else e.kt=0}}
// hareket tuşuna basmak saldırıyı iptal eder (oyuncu her zaman hareket edebilir)
const MOVE_KEYS=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
addEventListener('keydown',e=>{if(!started||typing(e))return;if(MOVE_KEYS.has(e.code)&&me&&me.an.cur&&/atk/.test(me.an.cur.getClip().name)){if(ATK.chain)atkCd=Math.min(atkCd,.15);ATK.chain=null;ATK.on=false;me.an.lock=0}},true);

/* ---- hasar alırken: yetenek kesilme ihtimali %3 (elit %8, patron ağır vuruşu %15) ---- */
let castT=0,lastFlinch=-Infinity;// yetenek animasyonu süresi, geri tepme aralığı
{const _s=skill;skill=function(i){const before=cds[i];_s(i);if(cds[i]>before&&me)castT=me.an.lock}}
function hitReact(src){if(!me||dead||(ATK.on&&ATK.chain))return;const p=src==='boss'?.15:src==='elite'?.08:.03;
 if(castT>0&&me.an.lock>0){if(Math.random()<p){me.an.once('hit',1.4);me.an.lock=.3;castT=0;log('Yeteneğin kesildi!','#ff9a70')}return}
 if(ATK.on||moving||mount||me.an.lock>0||now-lastFlinch<.55)return;const a=me.an.c?.acts?.hit;if(!a)return;lastFlinch=now;const dur=src==='mob'?.18:.22;me.an.once('hit',Math.max(1.5,a.getClip().duration/dur),.045);me.an.lock=Math.min(me.an.lock,dur);}

/* ---- sürekli yürüme bekçisi ---- */
const STK={x:0,z:0,t:0};
function clearMoveState(){for(const k in keys)keys[k]=false;cancelCmd();ATK.on=false;if(me){me.an.lock=0;me.an.loop('idle')}moving=false}
function tickStuck(dt){if(!me||dead)return;const mv=Math.hypot(P.x-STK.x,P.z-STK.z);STK.x=P.x;STK.z=P.z;
 if(moving&&mv<1e-3){STK.t+=dt;if(STK.t>.6){if(CMD&&CMD.k!=='attack')cancelCmd();STK.t=0;me.an.lock=0;me.an.loop('idle')}}else STK.t=0;
 if(!moving&&!ATK.on&&me.an.lock<=0&&me.an.cur&&/^(walk|run)$/.test(me.an.cur.getClip().name))me.an.loop('idle')}
addEventListener('visibilitychange',()=>{if(document.hidden)for(const k in keys)keys[k]=false});
// Right-clicking a shortcut or rotating the camera must not cancel held movement.
// Native focus loss remains covered by blur/visibilitychange.

{const _u=update;update=function(dt){_u(dt);tickProj(dt);tickAtk(dt);tickKnock(dt);tickStuck(dt);if(castT>0)castT-=dt}}
window.__atkState=()=>JSON.stringify({on:ATK.on,cd:atkCd.toFixed(2),lock:me.an.lock.toFixed(2),cur:me.an.cur&&me.an.cur.getClip().name});

// otomatik hedef: patron ve mühür kendiliğinden seçilmez, yalnızca yakındaki normal yaratıklar
function nearestAuto(r){let b=null,bd=r;for(const e of ents){if(!kdAttackable(e)||e.kind==='boss'||e.kind==='stone')continue;const d=d2(e);if(d<bd){bd=d;b=e}}return b}
