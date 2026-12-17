
/* =================== SAVAŞ ÇEKİRDEĞİ (yeniden yazıldı) ===================
   Normal saldırı: tek durum makinesi. Animasyon hızı saldırı aralığına göre ayarlanır,
   hasar isabet anında ve yalnızca bir kez uygulanır. Yakın/uzak, binekli/bineksiz aynı yol. */
const WPN_ARCH={// sınıf + silah türü → saldırı aralığı (sn), menzil, isabet anı (aralığa oran)
 war:{iv:.66,hit:.40,range:0},asn:{iv:.60,hit:.48,range:12},mag:{iv:.75,hit:.48,range:11},spi:{iv:.72,hit:.48,range:10}};
const ATK={on:false,t:null,hitAt:0,end:0,done:false,heavy:false,ranged:false};
let isRanged=()=>!!(WPN_ARCH[P.cls]||WPN_ARCH.war).range;
let atkRange=e=>{const A=WPN_ARCH[P.cls]||WPN_ARCH.war;const base=A.range?A.range:1.9+(e?sizeOf(e):1)*.9;return base+(mount?.9:0)};
pReach=atkRange;
function atkInterval(){const A=WPN_ARCH[P.cls]||WPN_ARCH.war;return Math.max(.32,A.iv/Math.max(.5,1+(S.aspd||0)/100))}
basicAttack=function(){if(dead||dash||ATK.on||atkCd>0||!me)return;
 // SPACE hedef yokken de saldırır; yalnızca gerçek ve menzil içindeki hedefe hasar uygulanır.
 let t=target&&!target.dead&&d2(target)<=atkRange(target)+.6?target:null;
 if(!t){const n=nearestAuto(isRanged()?atkRange(null)+1:4.5);if(n&&d2(n)<=atkRange(n)+.6){t=n;setTarget(n)}}
 if(t)faceTo(t);const iv=atkInterval();atkCd=iv;if(now-comboT>iv*2.2)combo=0;const ranged=isRanged();
 const clip=ranged?(combo%3===2?'atk3':'atk1'):['atk1','atk2','atk3'][combo%3];const heavy=combo%3===2;combo++;comboT=now;
 const a=me.an.c.acts[clip];const dur=a?a.getClip().duration:.8;const ts=Math.max(1,dur/(iv*.88));me.an.once(clip,ts,.055);
 // Kombo sırasında araya idle animasyonu karışmasın; yeni vuruş veya hareket kilidi kaldırır.
 me.an.lock=iv*.98;
 const A=WPN_ARCH[P.cls]||WPN_ARCH.war;Object.assign(ATK,{on:true,t,hitAt:now+iv*A.hit,end:now+iv*.92,done:false,heavy,ranged});
 playSnd('swing',undefined,undefined,.35)};
function atkLand(){const t=ATK.t;
 if(!t){if(ATK.ranged){const C=cls(),[x,y,z]=handPos(),r=atkRange(null);shoot(x,y,z,x+Math.sin(face)*r,y,z+Math.cos(face)*r,C.proj,C.col,C.proj==='arrow'?46:30)}return}
 if(t.dead)return;const heavy=ATK.heavy;
 if(ATK.ranged){if(d2(t)>atkRange(t)+3)return;const C=cls();const [x,y,z]=handPos();
  shoot(x,y,z,t.x,H(t.x,t.z)+(t.kind==='stone'?2:1.2*sizeOf(t)),t.z,C.proj,C.col,C.proj==='arrow'?46:30,()=>{if(!t.dead)landImpact(t,heavy,false)},t);playSnd(C.proj==='arrow'?'swing':'magic',undefined,undefined,.5);return}
 if(d2(t)>atkRange(t)+.75||!moveOk(P.x,P.z,t.x,t.z))return;landImpact(t,heavy,true)}
function landImpact(t,heavy,melee){
 hurtEnt(t,heavy?1.3:1);const s=sizeOf(t),hy=t.kind==='stone'?2:1.2*s,y=H(t.x,t.z)+hy;
 if(melee)slashArc(t.x,y,t.z,face+Math.PI/2,1.1+s*.3,heavy?0xffe0b0:0xffffff,.23,heavy?0:(combo%2?-.4:.5));
 if(heavy){flash(t.x,y,t.z,0xffe0b0,1.25);lightBurst(t.x,y,t.z,0xffd0a0,8,.16)}
 if(t.dead||!t.obj||t.kind==='stone')return;
 if(t.starter&&t.an.lock<=0&&t.ch.acts.hit)t.an.once('hit',1.4,.06);
 // Küçük, çarpışma kontrollü darbe geri tepmesi; saldıran yaratığın animasyonunu kesmez.
 if(melee){const d=Math.max(.1,d2(t)),v=heavy?2.9:1.2;t.kx=(t.x-P.x)/d*v;t.kz=(t.z-P.z)/d*v;t.kt=.18}
}
function tickAtk(dt){if(!ATK.on)return;if(dead){ATK.on=false;return}if(!ATK.done&&now>=ATK.hitAt){ATK.done=true;atkLand()}if(now>=ATK.end)ATK.on=false}
function tickKnock(dt){for(const e of ents){if(!e.kt)continue;if(e.dead){e.kt=0;continue}const step=Math.min(dt,e.kt),nx=e.x+e.kx*step,nz=e.z+e.kz*step;e.kt=Math.max(0,e.kt-step);if(moveOk(e.x,e.z,nx,nz)){e.x=nx;e.z=nz}else e.kt=0}}
// hareket tuşuna basmak saldırıyı iptal eder (oyuncu her zaman hareket edebilir)
const MOVE_KEYS=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
addEventListener('keydown',e=>{if(!started||typing(e))return;if(MOVE_KEYS.has(e.code)&&me&&me.an.cur&&/atk/.test(me.an.cur.getClip().name)){ATK.on=false;me.an.lock=0}},true);

/* ---- hasar alırken: yetenek kesilme ihtimali %3 (elit %8, patron ağır vuruşu %15) ---- */
let castT=0;// yetenek animasyonu süresi
{const _s=skill;skill=function(i){const before=cds[i];_s(i);if(cds[i]>before&&me)castT=me.an.lock}}
function hitReact(src){if(!me||dead)return;const p=src==='boss'?.15:src==='elite'?.08:.03;
 if(castT>0&&me.an.lock>0){if(Math.random()<p){me.an.once('hit',1.4);me.an.lock=.3;castT=0;log('Yeteneğin kesildi!','#ff9a70')}return}
 if(ATK.on||moving||mount)return;if(Math.random()<.18){me.an.once('hit',1.5);me.an.lock=Math.min(me.an.lock,.25)}}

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
function nearestAuto(r){let b=null,bd=r;for(const e of ents){if(e.dead||e.kind==='boss'||e.kind==='stone'||!e.obj.visible)continue;const d=d2(e);if(d<bd){bd=d;b=e}}return b}
