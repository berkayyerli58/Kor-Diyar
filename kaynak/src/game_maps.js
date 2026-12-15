/* ===================== BÖLGELER, IŞINLAYICI, YÜKLEME VE GERİ SAYIM EKRANLARI, KAYA ÇARPIŞMASI ===================== */
// ---- köprü uçlarında arazi rampası (köprü ile yol birleşsin, uçurum kalmasın) ----
const BR_RAMP=[31,-100];
function bridgeRamp(x,z,h){for(const bz of BR_RAMP){const cx=riverX(bz),half=22,dz=Math.abs(z-bz),dx=Math.abs(x-cx);if(dz>14||dx<half-4||dx>half+40)continue;
  const deck=5.1;const t=sm((dx-half+1)/38);const band=1-sm((dz-4.5)/9);const target=deck-.05+(h-deck)*t;h=h+(target-h)*band}return h}

// ---- yükleme ekranı ----
const KLD=document.createElement('div');KLD.id='kload';KLD.hidden=true;document.body.appendChild(KLD);
const TIPS=['Kadim Mühürler canı azaldıkça etrafına yaratık çağırır.','Ekipmanını yalnızca demircide geliştirebilirsin.','Sağ fareyle kamerayı döndür, tekerlekle yakınlaştır.','Bineğe R ile bin, binek üzerinde de saldırabilirsin.','Han\'da dinlenmek canını ve manayı doldurur.'];
function loadingScreen(title,sub,ms=2600){return new Promise(res=>{const tip=TIPS[Math.floor(Math.random()*TIPS.length)];
 KLD.innerHTML=`<div class="kl-in"><div class="kl-crest">KOR DİYAR</div><h2>${esc(title)}</h2><p>${esc(sub||'')}</p><div class="kl-bar"><i></i></div><small>${esc(tip)}</small></div>`;KLD.hidden=false;KLD.classList.remove('out');
 const bar=KLD.querySelector('.kl-bar i');const t0=performance.now();PAUSED_LD=true;
 const step=()=>{const k=Math.min(1,(performance.now()-t0)/ms);bar.style.width=(k*100).toFixed(1)+'%';if(k<1)requestAnimationFrame(step);else{KLD.classList.add('out');setTimeout(()=>{KLD.hidden=true;PAUSED_LD=false},380);res()}};requestAnimationFrame(step)})}
let PAUSED_LD=false;
{const _u=update;update=function(dt){if(PAUSED_LD){for(const k in keys)keys[k]=false;return}return _u(dt)}}

// ---- 5 saniyelik geri sayım (karakter değiştir, ana menü, çıkış, oyundan çık) ----
const KCD=document.createElement('div');KCD.id='kcount';KCD.hidden=true;document.body.appendChild(KCD);let cdTimer=null;
function kCountdown(sec,title,fn){clearInterval(cdTimer);let n=sec;const sx=P.x,sz=P.z;
 const draw=()=>{KCD.innerHTML=`<div class="k-panel kc-in"><h2 class="k-h">${esc(title)}</h2><div class="kc-num">${n}</div><p class="k-note k-center">Hareket edersen işlem iptal olur.</p><button class="k-btn" data-kc="x">İptal</button></div>`};
 draw();KCD.hidden=false;cdTimer=setInterval(()=>{if(Math.hypot(P.x-sx,P.z-sz)>.6){cancel();log(title+' iptal edildi.','#ffb080');return}n--;if(n<=0){clearInterval(cdTimer);KCD.hidden=true;fn()}else draw()},1000);
 const cancel=()=>{clearInterval(cdTimer);KCD.hidden=true};KCD.onclick=e=>{if(e.target.closest('[data-kc]'))cancel()}}
{const _ec=escConfirm;escConfirm=function(t,d,ok,fn){if(['Karakter Değiştir','Ana Menüye Dön','Hesaptan Çıkış','Oyundan Çık'].includes(t))return _ec(t,d,ok,()=>kCountdown(5,t,fn));return _ec(t,d,ok,fn)}}

// ---- ölümden sonra 5 sn bekleme ----
die=(_d=>function(){_d();let n=6;const tick=()=>{const bs=[...DEAD.querySelectorAll('[data-rv]')];if(!bs.length&&n>5){setTimeout(tick,200);return}
  n--;let cd=DEAD.querySelector('.k-cd');if(!cd){cd=document.createElement('p');cd.className='k-cd k-note k-center';const l=DEAD.querySelector('.k-list');l&&l.before(cd)}
  bs.forEach(b=>{if(b.dataset.pre===undefined)b.dataset.pre=b.disabled?'1':'0';b.disabled=n>0||b.dataset.pre==='1'});cd.textContent=n>0?`Yeniden doğmak için ${n} saniye…`:'Hazır';if(n>0)setTimeout(tick,1000)};setTimeout(tick,1500)})(die);

// ---- oyuna giriş yükleme ekranı ----
{const _ew=enterWorld;enterWorld=async function(){const r=_ew.apply(this,arguments);if(started||window.__ready)loadingScreen(P.name?`${P.name}`:'Dünyaya giriliyor','Yelkor · Kut Diyarı',1800);return r}}

// ---- ışınlayıcılar: Yelkor ↔ Karataş (ayrı vadi bölgesi) ----
const PORTALS=[];
function portal3(x,z,ry,dest){const M=aMats();const g=base3(x,z,ry);mesh(uvBox(6,.5,3,2),M.stone,0,.1,0,0,g);
 for(const s of [-1,1]){mesh(uvBox(1,5.6,1,2),M.granite,s*2.4,2.9,0,0,g);mesh(uvBox(1.3,.4,1.3,1),M.stoneDark,s*2.4,5.8,0,0,g)}
 mesh(uvBox(6.2,.7,1.2,2),M.stoneDark,0,6,0,0,g);const r=new THREE.Group();r.position.y=6.4;g.add(r);roof3(r,5.6,1,0,1,.9,.7,M.tileD,true,true);
 const glow=canvasT(128,256,(c,w,h)=>{const gr=c.createRadialGradient(w/2,h/2,4,w/2,h/2,h/2);gr.addColorStop(0,'rgba(220,250,255,1)');gr.addColorStop(.4,'rgba(90,190,255,.8)');gr.addColorStop(1,'rgba(30,60,160,0)');c.fillStyle=gr;c.fillRect(0,0,w,h)});
 const pm=new THREE.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
 const p=new THREE.Mesh(new THREE.PlaneGeometry(3.8,5.2),pm);p.position.y=2.9;g.add(p);PORTALS.push({g,p,x,z,dest});COL.push({x:x+Math.cos(ry)*2.4,z:z-Math.sin(ry)*2.4,r:.8},{x:x-Math.cos(ry)*2.4,z:z+Math.sin(ry)*2.4,r:.8});return g}
const DEST={karatas:{n:'Karataş',sub:'Dağ vadisi · 2. köy',x:()=>V2.x,z:()=>V2.z+18},yelkor:{n:'Yelkor',sub:'Kut Diyarı · 1. köy',x:()=>VILLAGE.x+18,z:()=>VILLAGE.z-14}};
let tpBusy=false;async function teleportTo(k){if(tpBusy||dead)return;const d=DEST[k];tpBusy=true;cancelCmd();if(mount)rideMount(null);
 await loadingScreen(d.n,d.sub,2600);P.x=d.x();P.z=d.z();P.y=gY(P.x,P.z);if(me){me.obj.position.set(P.x,P.y,P.z)}tpBusy=false;log(`${d.n} bölgesine ışınlandın.`,'#9fd0ff')}
{const _u=update;let pt=0;update=function(dt){_u(dt);pt+=dt;for(const q of PORTALS){q.p.material.opacity=.75+Math.sin(pt*2.2)*.2;q.p.rotation.y=Math.sin(pt*.7)*.15}}}
NPCS.push({id:'isinlayici1',n:'Işınlayıcı Ece',r:'Karataş\'a ışınlan',x:VILLAGE.x+Math.sin(5.95)*24+1.8,z:VILLAGE.z+Math.cos(5.95)*24,f:5.95+Math.PI,open:()=>teleportTo('karatas')},
 {id:'isinlayici2',n:'Işınlayıcı Tarkan',r:'Yelkor\'a ışınlan',x:V2.x+3.5,z:V2.z+24,f:Math.PI,open:()=>teleportTo('yelkor')});
{const _bv=buildVillage;buildVillage=async function(){await _bv();const t=5.95;const [x,z]=ANG(24,t);portal3(x-1.6,z,t+Math.PI,'karatas')}}

// ---- büyük kayalar: çarpışma (içinden geçilmesin) ----
{const _ml=modelLOD;modelLOD=async function(id,d,c){const g=await _ml(id,d,c);g.kid=id;return g}}
{const _fin=InstLOD.prototype.finalize;InstLOD.prototype.finalize=function(){_fin.call(this);if(!this.kid||!/rock|cliff|boulder/.test(this.kid)||!this.size)return;
  const s0=new THREE.Vector3();for(let i=0;i<this.items.length;i++){s0.setFromMatrixScale(this.items[i]);const r=Math.max(this.size.x,this.size.z)*s0.x*.42;if(r<1.4)continue;COL.push({x:this.pos[i].x,z:this.pos[i].z,r:Math.min(r,14)})}COLG=null}}
// çarpışma için uzamsal ızgara (COL büyüdükçe yürünebilirlik sorgusu yavaşlamasın)
let COLG=null,COLN=0;function colGrid(){if(COLG&&COLN===COL.length)return COLG;COLG=new Map();COLN=COL.length;for(const c of COL){const r=c.hw!=null?Math.hypot(c.hw,c.hd):c.r;const x0=Math.floor((c.x-r)/16),x1=Math.floor((c.x+r)/16),z0=Math.floor((c.z-r)/16),z1=Math.floor((c.z+r)/16);
  for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){const k=i*4096+j;let a=COLG.get(k);if(!a)COLG.set(k,a=[]);a.push(c)}}return COLG}
walkable=function(x,z){if(Math.abs(x)>HALF-28||Math.abs(z)>HALF-28)return false;
 if(deckY(x,z)<-1e8){const h=H(x,z);if(isWater(x,z,h))return false;if(Math.abs(H(x+1,z)-H(x-1,z))+Math.abs(H(x,z+1)-H(x,z-1))>3.4)return false}
 const L=colGrid().get(Math.floor(x/16)*4096+Math.floor(z/16));if(!L)return true;
 for(const c of L){const dx=x-c.x,dz=z-c.z;if(c.hw!=null){const co=Math.cos(c.ry||0),si=Math.sin(c.ry||0);const lx=co*dx-si*dz,lz=si*dx+co*dz;if(Math.abs(lx)<c.hw&&Math.abs(lz)<c.hd)return false;continue}if(dx*dx+dz*dz<c.r*c.r)return false}return true};
window.__tele=k=>{teleportTo(k||'karatas');return 'ok'};

// ---- Tepegöz ve arenası kaldırıldı (ileride başka bölgeye eklenecek) ----
try{delete DEF.bosses.tepegoz}catch(_){}try{delete CFG.bosses.tepegoz}catch(_){}
{const _sb=spawnBoss;spawnBoss=function(t){if(t==='tepegoz'){try{delete CFG.bosses.tepegoz}catch(_){}return}return _sb.apply(this,arguments)}}


// ---- saldırı mesafeleri: canavar yalnızca menzilindeyken vurabilir; uzaktan vuruş yok ----
let CUR_ATT=null,ATT_LATE=null;
{const _um=updMob;updMob=function(e,dt){CUR_ATT=e;try{return _um.apply(this,arguments)}finally{CUR_ATT=null}}}
{const _ub=updBoss;updBoss=function(e,dt){CUR_ATT=e;try{return _ub.apply(this,arguments)}finally{CUR_ATT=null}}}
{const _l=later;later=function(t,fn){const a=CUR_ATT;if(!a)return _l(t,fn);return _l(t,()=>{ATT_LATE=a;try{fn()}finally{ATT_LATE=null}})}}
{const _hm=hurtMe;hurtMe=function(d,raw){const a=CUR_ATT||ATT_LATE;if(a&&!a.dead&&a.kind!=='stone'&&!raw&&d2(a)>reach(a)+2.2)return;return _hm.apply(this,arguments)}}
{const _u=update;update=function(dt){_u(dt);if(target&&!target.dead&&d2(target)>40){setTarget(null);if(CMD&&CMD.k==='attack')cancelCmd()}}}

// ---- sesler: tok "hit" katmanı kaldırıldı; her canavar türünün kendine özgü saldırı sesi ----
function hashStr(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
const MVOICE={};function voiceOf(e){const k=(e.type||'x')+(e.kind==='boss'?'B':'');if(MVOICE[k])return MVOICE[k];const h=hashStr(k);const r=i=>((h>>>(i*4))&15)/15;
 const nm=(cfgOf(e)||{}).name||'';const fam=/kurt|köpek|tilki/i.test(nm)?'wolf':/domuz|ayı/i.test(nm)?'beast':/örümcek|akrep/i.test(nm)?'bug':/iskelet|kemik|lanet|ölü|zombi/i.test(nm)?'undead':/taş|golem/i.test(nm)?'stone':e.kind==='boss'?'boss':'brute';
 return MVOICE[k]={fam,f:({wolf:420,beast:150,bug:900,undead:220,stone:90,boss:70,brute:180})[fam]*(.8+r(0)*.45),q:.8+r(1)*3,dur:({wolf:.16,beast:.22,bug:.09,undead:.25,stone:.2,boss:.4,brute:.18})[fam]*(.85+r(2)*.4),growl:fam!=='bug'&&fam!=='stone',grit:r(3)}}
function monsterHitSnd(e){if(!AC)return;try{const v=voiceOf(e);const t=AC.currentTime,vol=.22*VOL.sfx*VOL.master*(e.kind==='boss'?1.4:1);
 const len=Math.floor(AC.sampleRate*.06);const b=AC.createBuffer(1,len,AC.sampleRate);const dd=b.getChannelData(0);for(let i=0;i<len;i++)dd[i]=(Math.random()*2-1)*Math.pow(1-i/len,5);
 const n=AC.createBufferSource();n.buffer=b;const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=1400;const g=AC.createGain();g.gain.value=vol*.8;n.connect(hp);hp.connect(g);g.connect(AC.destination);n.start(t);
 const L=Math.floor(AC.sampleRate*v.dur);const b2=AC.createBuffer(1,L,AC.sampleRate);const q=b2.getChannelData(0);for(let i=0;i<L;i++){const k=i/L;q[i]=(Math.random()*2-1)*Math.sin(Math.PI*Math.min(1,k*6))*Math.pow(1-k,1.5)}
 const n2=AC.createBufferSource();n2.buffer=b2;const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.setValueAtTime(v.f*3,t);bp.frequency.exponentialRampToValueAtTime(v.f*1.4,t+v.dur);bp.Q.value=v.q;const g2=AC.createGain();g2.gain.value=vol*1.6;n2.connect(bp);bp.connect(g2);g2.connect(AC.destination);n2.start(t+.01);
 if(v.growl){const o=AC.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(v.f,t);o.frequency.exponentialRampToValueAtTime(v.f*.6,t+v.dur);const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=v.f*4;const og=AC.createGain();og.gain.setValueAtTime(0,t);og.gain.linearRampToValueAtTime(vol*.5*(1+v.grit),t+.02);og.gain.exponentialRampToValueAtTime(.0001,t+v.dur);o.connect(lp);lp.connect(og);og.connect(AC.destination);o.start(t);o.stop(t+v.dur+.05)}}catch(_){}}
{const _hm2=hurtMe;hurtMe=function(d,raw){const h0=P.hp;const a=CUR_ATT||ATT_LATE;_hm2.apply(this,arguments);if(P.hp<h0&&a&&throttle('mv'+(a.obj&&a.obj.uuid),.35))monsterHitSnd(a)}}
playSnd=(_p=>function(cat){if(cat==='hit')return false;return _p.apply(this,arguments)})(playSnd);
hoof=function(acc){if(!AC)return;try{const t=AC.currentTime,v=(acc?.035:.022)*VOL.sfx*VOL.master;const o=AC.createOscillator();o.type='sine';o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(48,t+.08);
 const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=300;const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.1);o.connect(lp);lp.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.12)}catch(_){}};
// kaya yerleşimi: kayanın taban izindeki en alçak noktaya göre gömülür (havada duran kaya kalmaz)
function rockY(g,x,z,sc){const r=Math.max(.8,((g&&g.size?Math.max(g.size.x,g.size.z):2)*sc)*.45);let m=H(x,z);for(let k=0;k<8;k++){const a=k/8*Math.PI*2;m=Math.min(m,H(x+Math.cos(a)*r,z+Math.sin(a)*r))}return m-.3*sc-(g&&g.minY?g.minY*sc:0)}
