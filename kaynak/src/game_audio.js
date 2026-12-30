
/* =================== SAVAŞ VE ÇEVRE SESLERİ (CC0: Kenney, rubberduck 80 RPG SFX, OpenGameArt ortam sesleri) =================== */
const sndT={};const throttle=(k,s)=>{if((sndT[k]||0)>now)return false;sndT[k]=now+s;return true};
// Contact sound follows the target material, not only weapon weight.
function kdImpactSurface(t){
 if(t.kind==='stone')return 'stone';
 const c=cfgOf(t)||{},name=[c.model,c.name,t.type].filter(Boolean).join(' ');
 if(/ice|buz|donmuş|donmus/i.test(name))return 'ice';
 if(/skeleton|iskelet|kemik/i.test(name))return 'bone';
 if(/shell|kabuk|akrep|scorpion|kaplumbağa/i.test(name))return 'shell';
 return /wood|ahşap|odun|ağaç|treant/i.test(name)?'wood':/armor|armour|zırh|zirh|warrok|mutant|muhafız|guard/i.test(name)?'metal':'flesh';
}
// Original, short resonant wood impacts, generated once per audio context.
let kdWoodContext=null;
function kdWoodSample(arr,sr,seed){
 let n=seed,state=0;
 const rnd=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296*2-1};
 const rate=1+seed*.017;
 for(let i=0;i<arr.length;i++){
  const t=i/sr;state=state*.74+rnd()*.26;
  const hit=state*Math.exp(-t*68)*.54,body=Math.sin(t*2*Math.PI*196*rate)*Math.exp(-t*33)*.40+Math.sin(t*2*Math.PI*371*rate)*Math.exp(-t*48)*.20+Math.sin(t*2*Math.PI*827*rate)*Math.exp(-t*89)*.09;
  arr[i]=(hit+body)*Math.min(1,t*1900)*.86;
 }
 return arr;
}
function kdWoodImpact(x,z,vol,pitch){return playSnd('woodhit',x,z,vol,pitch)}
// Lazily prepare the same local sample for direct hits and replayed remote
// sound events; no asset or playback buffer travels over the wire.
function kdPrepareWoodImpact(){
 if(!AC)return false;
 if(kdWoodContext!==AC){
  kdWoodContext=AC;SND.list.woodhit=[null,null,null];
  for(let i=0;i<3;i++){const b=AC.createBuffer(1,Math.ceil(AC.sampleRate*.16),AC.sampleRate);kdWoodSample(b.getChannelData(0),AC.sampleRate,17+i*3);SND.buf['woodhit'+i]=b;}
 }
 return true;
}
{const old=playSnd;playSnd=function(cat){if(cat==='woodhit'&&!kdPrepareWoodImpact())return false;return old.apply(this,arguments)}}
// isabet: silah türüne göre
function kdTemasSes(t,kind,crit,pierce){
 if(kind==='dot'||kind==='secondary'||(kind==='skill'&&!throttle('skillImpact',.085)))return;
 const heavy=kind==='finisher',surface=kdImpactSurface(t);
 const hard={stone:'stonehit',wood:'woodhit',metal:'metal',ice:'kirik',bone:'kemik',shell:'kabuk'}[surface];
 const dual=P.cls==='war'&&typeof kdCiftEl==='function'&&kdCiftEl();
 const bow=P.cls==='nin'&&typeof kdBowEquipped==='function'&&kdBowEquipped();
 const weapon=kind==='skill'?'sv_darbe':dual?'ce_vur':bow?'woodhit':({war:'blade',nin:'blade',spi:'canvur',mag:'spell'}[P.cls]||'blade');
 const rate=(heavy?.84:1)*(hard?1:bow?1.24:P.cls==='nin'?1.19:P.cls==='mag'?.83:1);
 playSnd(hard||weapon,t.x,t.z,kind==='skill'?.21:heavy?.54:.36,rate);
 if(crit||pierce)playSnd(crit?'metal':'swing',t.x,t.z,.19,crit?1.32:1.55)
}
// ok ve büyü bırakma
{const _s=shoot;shoot=function(fx,fy,fz,tx,ty,tz,kind,...r){if(throttle('sh'+kind,.06))playSnd(kind==='arrow'?'yaytel':kind==='fire'?'fire':'spell',fx,fz,kind==='arrow'?.45:.55,1);return _s(fx,fy,fz,tx,ty,tz,kind,...r)}}
// canavar hasarı ve ölümü, patron kükremesi
{const _h=hurtEnt;hurtEnt=function(e,m,k){const was=e.dead,hp=e.hp;_h(e,m,k);if(was)return;
 if(e.kind==='stone'&&e.hp>0&&[.75,.5,.25].some(q=>hp>e.maxhp*q&&e.hp<=e.maxhp*q))playSnd('kirik',e.x,e.z,.48,.78+e.hp/e.maxhp*.4);
 if(e.dead){if(e.kind==='boss'){playSnd('roar',e.x,e.z,1,.7);playSnd('shatter',e.x,e.z,.8)}else if(e.kind==='stone')playSnd('shatter',e.x,e.z,.9);else if(!playSnd(kdSesTuru(e),e.x,e.z,.5,.78))playSnd('mdie',e.x,e.z,.5,.8)}
 else if(e.kind!=='stone')kdMobSes(e,.16,.30)}}
{const _b=updBoss;updBoss=function(e,dt){const l0=e.an&&e.an.cur&&e.an.cur.getClip().name;_b(e,dt);const l1=e.an&&e.an.cur&&e.an.cur.getClip().name;if(l1!==l0&&/atk|roar/.test(l1||'')&&throttle('ba'+(e.obj&&e.obj.uuid),1.5))playSnd(/roar/.test(l1)?'roar':'stonehit',e.x,e.z,.9,.75)}}
// toplama ve seviye
function kdIslemSes(cat,vol=.38,rate=1){return playSnd('ui_is_'+cat,undefined,undefined,vol,rate)}
let kdAkceSepet=null;
function kdToplamaSes(d){
 if(d.kind==='gold'){
  if(kdAkceSepet?.owner===P){kdAkceSepet.q+=d.q;return}
  const batch=kdAkceSepet={owner:P,q:d.q};
  setTimeout(()=>{
   if(kdAkceSepet!==batch)return;
   kdAkceSepet=null;if(batch.owner!==P||!(batch.q>0))return;
   const tier=[100,1000,10000,100000].filter(n=>batch.q>=n).length;
   playSnd('akce'+tier,undefined,undefined,(.38+.045*tier)*.75)||playSnd('coin2',undefined,undefined,.45*.75)
  },150);return
 }
 const id=d.id||'',slot=d.it?.type;
 const cat=d.kind==='pot'?'gem':d.kind==='cry'?'stonehit':slot==='silah'?'blade':slot==='zirh'?'chain':
  /chest|sandik/.test(id)?'chest':/madalyon/.test(id)?'coin':typeof MATDEF!=='undefined'&&MATDEF[id]?.book!==undefined?'book':'pick';
 playSnd('ui_al_'+cat,undefined,undefined,.39,d.kind==='pot'?1.34:d.kind==='cry'?.84:1)
}
{const _p=pickDrop;pickDrop=function(o,...a){const d=o.d,ok=_p(o,...a);if(ok&&d)kdToplamaSes(d);return ok}}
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
function tickAmb(dt){if(!AC||!AMB.on)return;const inTown=Math.hypot(P.x-VILLAGE.x,P.z-VILLAGE.z)<VILLAGE.r;const V_=VOL.master;
 const tgt={town:inTown&&!DGS.on?.32:0,forest:!inTown&&!DGS.on?.28:0,water:DGS.on?0:Math.max(CITY.fx?clamp(1-Math.hypot(P.x-CITY.fx[0],P.z-CITY.fx[1])/16,0,1)*.45:0,navRegion(P.x,P.z)==='yelkor'?clamp(1-Math.abs(P.x-riverX(P.z))/42,0,1)*.36:0),music:inTown&&!DGS.on?.16*VOL.music/.7:0};
 for(const k in AMB.g){const g=AMB.g[k].gain;g.value+=(tgt[k]*V_*(k==='music'?1:VOL.sfx)-g.value)*Math.min(1,dt*.8)}}
// demirci çekici ve NPC bekleme davranışları
let hamT=2;function tickTown(dt){hamT-=dt;const n=NPCS.find(x=>x.id==='ocak_ciragi');if(n&&n.an&&hamT<=0){hamT=R(2.2,3.4);const d=Math.hypot(P.x-n.x,P.z-n.z);if(d<45){n.an.once('atk1',1.1);later(.35,()=>{playSnd('metal',n.x,n.z,.85,R(.9,1.05));const b=CITY.b.demirci;sparkFx(n.x+Math.sin(n.f)*1.2,gY(n.x,n.z)+1,n.z+Math.cos(n.f)*1.2,0xffb050,6)})}}
 for(const m of NPCS)if(m.an&&m.an.lock<=0&&!m.patrol)m.an.loop('idle')}
{const _u=update;update=function(dt){_u(dt);tickAmb(dt);tickTown(dt)}}
{const _e=enterWorld;enterWorld=async function(){await _e();ambStart()}}
