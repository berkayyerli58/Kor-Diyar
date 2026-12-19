
/* =================== SAVAŞ VE ÇEVRE SESLERİ (CC0: Kenney, rubberduck 80 RPG SFX, OpenGameArt ortam sesleri) =================== */
const sndT={};const throttle=(k,s)=>{if((sndT[k]||0)>now)return false;sndT[k]=now+s;return true};
// isabet: silah türüne göre
{const _l=landImpact;landImpact=function(t,heavy,melee,opts={}){const hit=_l(t,heavy,melee,opts);if(!hit||!melee||opts.secondary)return hit;
 const fan=P.cls==='spi',pitch=heavy?.83:opts.step===1?.97:1.07;
 if(heavy||P.spec==='war_yikim')playSnd('stonehit',t.x,t.z,fan?.33:.55,pitch);
 playSnd('blade',t.x,t.z,fan?.38:.55,pitch*(fan?1.22:1));
 if(t.kdCritical)playSnd('shatter',t.x,t.z,.29,1.34);
 return hit}}
// ok ve büyü bırakma
{const _s=shoot;shoot=function(fx,fy,fz,tx,ty,tz,kind,...r){if(throttle('sh'+kind,.06))playSnd(kind==='arrow'?'swing':kind==='fire'?'fire':'spell',fx,fz,kind==='arrow'?.45:.55,kind==='arrow'?1.5:1);return _s(fx,fy,fz,tx,ty,tz,kind,...r)}}
// canavar hasarı ve ölümü, patron kükremesi
{const _h=hurtEnt;hurtEnt=function(e,m,k){const was=e.dead;_h(e,m,k);if(was)return;if(e.dead){if(e.kind==='boss'){playSnd('roar',e.x,e.z,1,.7);playSnd('shatter',e.x,e.z,.8)}else if(e.kind==='stone')playSnd('shatter',e.x,e.z,.9);else playSnd(Math.random()<.5?'mdie':'mhurt',e.x,e.z,.7,.8)}
 else if(e.kind!=='stone'&&throttle('mh'+(e.obj&&e.obj.uuid),.7))playSnd('mhurt',e.x,e.z,.45,e.kind==='boss'?.7:R(.9,1.2))}}
{const _b=updBoss;updBoss=function(e,dt){const l0=e.an&&e.an.cur&&e.an.cur.getClip().name;_b(e,dt);const l1=e.an&&e.an.cur&&e.an.cur.getClip().name;if(l1!==l0&&/atk|roar/.test(l1||'')&&throttle('ba'+(e.obj&&e.obj.uuid),1.5))playSnd(/roar/.test(l1)?'roar':'stonehit',e.x,e.z,.9,.75)}}
// oyuncu hasar alınca
{const _h=hurtMe;hurtMe=function(d,raw){const damage=_h.apply(this,arguments);if(damage>0&&throttle('me',.45))playSnd('hit',undefined,undefined,.35,.8);return damage}}
// toplama ve seviye
{const _p=pickDrop;pickDrop=function(o,...a){const g=o.d&&o.d.kind==='gold';const ok=_p(o,...a);if(ok)playSnd(g?'coin2':'pick',undefined,undefined,.6);return ok}}
{const _g=gainExp;gainExp=function(x){const l=P.lvl;_g(x);if(P.lvl>l){playSnd('gem',undefined,undefined,.9,.8);later(.15,()=>playSnd('chain',undefined,undefined,.6,1.2))}}}
// binek adımları
// binek adımı: sentezlenmiş yumuşak toynak sesi (taşta daha tok, çimde boğuk), ikili tırıs ritmi
let hoofN=0;function hoof(acc){if(!AC)return;try{const t=AC.currentTime,v=(acc?.16:.1)*VOL.sfx*VOL.master;const stone=inSafe();
 const len=Math.floor(AC.sampleRate*.07);const b=AC.createBuffer(1,len,AC.sampleRate);const d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);
 const n=AC.createBufferSource();n.buffer=b;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=stone?900:420;f.Q.value=1.2;const g=AC.createGain();g.gain.value=v;n.connect(f);f.connect(g);g.connect(AC.destination);n.start(t);
 const o=AC.createOscillator();o.type='sine';o.frequency.setValueAtTime(stone?150:105,t);o.frequency.exponentialRampToValueAtTime(55,t+.09);const og=AC.createGain();og.gain.setValueAtTime(v*.9,t);og.gain.exponentialRampToValueAtTime(.0001,t+.11);o.connect(og);og.connect(AC.destination);o.start(t);o.stop(t+.12)}catch(_){}}
{const _t=tickSteps;tickSteps=function(dt,mv){if(!mount)return _t(dt,mv);if(!mv||dead){stepT=0;return}stepT-=dt;if(stepT<=0){hoofN++;stepT=hoofN%2?.11:.27;hoof(hoofN%2===0)}}}

/* ---- ortam: kasaba (kuş + rüzgâr), dış dünya (orman), çeşme suyu, sakin kasaba müziği ---- */
const AMB={list:{town:'amb/birds_wind.ogg',forest:'amb/forest.mp3',water:'amb/waterflow.mp3',music:'amb/market_theme.mp3'},src:{},g:{},on:false};
async function ambStart(){if(AMB.on||!AC)return;AMB.on=true;for(const [k,f] of Object.entries(AMB.list)){try{const r=await cachedFetch('assets/sfx/'+f);if(!r.ok)continue;const b=await AC.decodeAudioData(await r.arrayBuffer());
  const s=AC.createBufferSource();s.buffer=b;s.loop=true;const g=AC.createGain();g.gain.value=0;s.connect(g);g.connect(AC.destination);s.start();AMB.src[k]=s;AMB.g[k]=g}catch(e){}}}
function tickAmb(dt){if(!AC||!AMB.on)return;const inTown=Math.hypot(P.x-VILLAGE.x,P.z-VILLAGE.z)<100||Math.hypot(P.x-V2.x,P.z-V2.z)<40;const V_=VOL.master;
 const tgt={town:inTown&&!DGS.on?.32:0,forest:!inTown&&!DGS.on?.28:0,water:DGS.on?0:Math.max(CITY.fx?clamp(1-Math.hypot(P.x-CITY.fx[0],P.z-CITY.fx[1])/16,0,1)*.45:0,navRegion(P.x,P.z)==='yelkor'?clamp(1-Math.abs(P.x-riverX(P.z))/42,0,1)*.36:0),music:inTown&&!DGS.on?.16*VOL.music/.7:0};
 for(const k in AMB.g){const g=AMB.g[k].gain;g.value+=(tgt[k]*V_*(k==='music'?1:VOL.sfx)-g.value)*Math.min(1,dt*.8)}}
// demirci çekici ve NPC bekleme davranışları
let hamT=2;function tickTown(dt){hamT-=dt;const n=NPCS.find(x=>x.id==='ocak_ciragi');if(n&&n.an&&hamT<=0){hamT=R(2.2,3.4);const d=Math.hypot(P.x-n.x,P.z-n.z);if(d<45){n.an.once('atk1',1.1);later(.35,()=>{playSnd('metal',n.x,n.z,.85,R(.9,1.05));const b=CITY.b.demirci;sparkFx(n.x+Math.sin(n.f)*1.2,gY(n.x,n.z)+1,n.z+Math.cos(n.f)*1.2,0xffb050,6)})}}
 for(const m of NPCS)if(m.an&&m.an.lock<=0&&!m.patrol)m.an.loop('idle')}
{const _u=update;update=function(dt){_u(dt);tickAmb(dt);tickTown(dt)}}
{const _e=enterWorld;enterWorld=async function(){await _e();ambStart()}}
