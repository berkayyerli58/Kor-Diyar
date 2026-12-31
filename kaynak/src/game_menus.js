
/* =================== ESC MENÜSÜ · ÖLÜM EKRANI · ZİNDAN (giriş/çıkış/aşamalar) =================== */
let PAUSED=false;
const VOL={master:1,music:.7,sfx:1};try{Object.assign(VOL,JSON.parse(localStorage.getItem('kut_vol')||'{}'))}catch(e){}
const saveVol=()=>{try{localStorage.setItem('kut_vol',JSON.stringify(VOL))}catch(e){}};
const IC={// menü çizgi ikonları (özgün, satır içi SVG)
 play:'<path d="M8 5l11 7-11 7z"/>',gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
 eye:'<path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
 horn:'<path d="M4 10h3l5-4v12l-5-4H4z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/>',
 keys:'<rect x="3" y="7" width="18" height="10" rx="1"/><path d="M6.5 10.5h1M10 10.5h1M13.5 10.5h1M17 10.5h1M7.5 13.8h9"/>',
 mask:'<circle cx="9" cy="9" r="3"/><circle cx="16.5" cy="10.5" r="2.4"/><path d="M3.5 19c.8-3.4 3-5 5.5-5s4.7 1.6 5.5 5M13.6 18.5c.5-2.6 1.6-3.8 3-3.8s2.8 1.2 3.4 3.8"/>',
 gate:'<path d="M4 21V9a8 8 0 0116 0v12M4 21h16M9 21v-7a3 3 0 016 0v7"/>',
 leave:'<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',
 power:'<path d="M12 3v8M6.3 6.8a8 8 0 1011.4 0"/>',
 cave:'<path d="M2 20c2-6 4-11 10-11s8 5 10 11z"/><path d="M8.5 20c.6-3 1.8-5 3.5-5s2.9 2 3.5 5"/>'};
const ico=k=>`<svg class="ki" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;

const ESC=document.createElement('div');ESC.id='escm';ESC.className='k-overlay';ESC.hidden=true;document.body.appendChild(ESC);
let escView='main';
function escOpen(){if(!started)return;escView='main';clearMoveState();drag=null;ESC.hidden=false;renderEsc();
 ESC.querySelector('button')?.focus({preventScroll:true})}
function escClose(){ESC.hidden=true;ESCC=null}
function escItems(){const L=[['resume','play','Oyuna Devam Et'],['game','gear','Oyun Ayarları'],['gfx','eye','Grafik Ayarları'],['snd','horn','Ses Ayarları'],['ctl','keys','Kontrol Ayarları']];
 if(DGS.on)L.push(['dgleave','cave','Zindandan Ayrıl']);
 L.push(['char','mask','Karakter Değiştir'],['main','gate','Ana Menüye Dön'],['logout','leave','Hesaptan Çıkış Yap'],['quit','power','Oyundan Çık']);return L}
function renderEsc(){let h='';const back=`<button class="k-btn k-back" data-esc="back">Geri</button>`;
 if(escView==='main')h=`<div class="k-crest"><span>KOR DİYAR</span><small>Oyun Menüsü</small></div><div class="k-div"></div><nav class="k-list">${escItems().map(([k,i,t],n)=>`<button class="k-mi${k==='quit'?' k-danger':''}" data-esc="${k}">${ico(i)}<span>${t}</span></button>${n===4||k==='dgleave'?'<div class="k-sep"></div>':''}`).join('')}</nav>`;
 if(escView==='game')h=`<h2 class="k-h">Oyun Ayarları</h2><div class="k-div"></div><div class="k-form">${optsHTML().replace(/<p class="note">Kısayollar[\s\S]*<\/p>/,'')}</div>${back}`;
 if(escView==='gfx')h=`<h2 class="k-h">Grafik Ayarları</h2><div class="k-div"></div><div class="k-form kd-gfx">${kdGfxForm()}</div>${back}`;
 if(escView==='snd')h=`<h2 class="k-h">Ses Ayarları</h2><div class="k-div"></div><div class="k-form">${[['master','Ana ses'],['music','Müzik'],['sfx','Efektler']].map(([k,l])=>`<label class="k-rng"><span>${l}</span><input type="range" min="0" max="1" step=".05" value="${VOL[k]}" data-vol="${k}"><b>${Math.round(VOL[k]*100)}</b></label>`).join('')}</div>${back}`;
 if(escView==='ctl')h=`<h2 class="k-h">Kontrol Ayarları</h2><div class="k-div"></div><div class="k-form"><table class="k-keys">${[['W A S D','Hareket'],['Sol tık','Yürü · saldır · konuş · topla'],['Sağ tık + sürükle','Kamerayı döndür'],['Tekerlek','Yakınlaştır'],['Boşluk','Normal saldırı'],['1 – 8','Yetenekler (at üstünde 1 – 4: at becerileri)'],['Q','İksir'],['P','Pet ve yavru binek penceresi'],['Ctrl + G','Atını çağır, bin, in'],['H','Atım penceresi'],['X','Binek gösterisi'],['Sağ tık (çanta)','Kuşan · kullan · bineği ya da peti çağır'],['Z','Yerdekini topla'],['E','Konuş'],['V','Sesli sohbette bas konuş (Ayarlar’dan değişir)'],['Tab','Hedef değiştir'],['I · L · J · G','Envanter · Yetenekler · Görevler · Rehber'],['Esc','Pencereyi kapat / menü']].map(([a,b])=>`<tr><td><kbd>${a}</kbd></td><td>${b}</td></tr>`).join('')}</table>
  <label class="chk"><input type="checkbox" data-opt="ctl.clickMove" ${P.ctl.clickMove?'checked':''}> Tıklayarak hareket</label><label class="chk"><input type="checkbox" data-opt="ctl.autoAtk" ${P.ctl.autoAtk?'checked':''}> Hedefe tıklayınca otomatik saldırı</label><label class="chk"><input type="checkbox" data-opt="ctl.eskiKombo" ${P.ctl.eskiKombo?'checked':''}> Eski kombo animasyonları (Savaşçı, Kara Büyücü, Ay Işığı)</label>${staffCan('panel')?`<label class="chk"><input type="checkbox" data-opt="ctl.staffFx" ${P.ctl.staffFx!==false?'checked':''}> Yönetici arması ve efekti</label>`:''}<label class="chk">Fare hassasiyeti <input type="range" min=".3" max="2.5" step=".1" value="${P.ctl.sens}" data-opt="ctl.sens"> <b>${P.ctl.sens}</b></label></div>${back}`;
 if(escView==='confirm')h=`<h2 class="k-h">${esc(ESCC.t)}</h2><div class="k-div"></div><p class="k-note k-center">${ESCC.d}</p><div class="k-row"><button class="k-btn" data-esc="back">Vazgeç</button><button class="k-btn k-danger" data-esc="ok">${esc(ESCC.ok)}</button></div>`;
 ESC.innerHTML=`<div class="k-panel k-esc">${h}</div>`}
let ESCC=null;function escConfirm(t,d,ok,fn){ESCC={t,d,ok,fn};escView='confirm';renderEsc()}
ESC.addEventListener('click',e=>{const b=e.target.closest('[data-esc],[data-gq]');if(!b)return;
 if(b.dataset.gq){kdGfxPreset(b.dataset.gq);return}const k=b.dataset.esc;
 if(k==='resume')return escClose();if(['game','gfx','snd','ctl'].includes(k)){escView=k;return renderEsc()}if(k==='back'){escView='main';return renderEsc()}
 if(k==='ok'){const f=ESCC.fn;ESCC=null;escClose();f();return}
 if(k==='dgleave')return escConfirm('Zindandan Ayrıl',DGS.done?'Zindan tamamlandı. Köye dönülecek.':'Zindan tamamlanmadı. Ayrılırsan bu girişteki ilerleme silinir; anahtar tüketilmez, hemen yeniden girebilirsin.','Ayrıl',()=>dgLeave(!!DGS.done));
 if(k==='char')return escConfirm('Karakter Değiştir','İlerlemen kaydedilecek ve karakter seçimine döneceksin.','Devam',()=>backToSelect());
 if(k==='main')return escConfirm('Ana Menüye Dön','İlerlemen kaydedilecek. Hesabın açık kalır.','Devam',()=>{backToSelect();showMenu('select')});
 if(k==='logout')return escConfirm('Hesaptan Çıkış','İlerlemen kaydedilecek ve giriş ekranına döneceksin.','Çıkış yap',()=>{backToSelect();const db=accDB();db.remember=null;accSave(db);ACC.user=null;hidePreview();showMenu('login')});
 if(k==='quit')return escConfirm('Oyundan Çık','İlerlemen kaydedilecek.','Çık',()=>{backToSelect();if(window.korPencere)kdBackup().finally(()=>kdWin('kapat'));else showMenu('quit')})});
ESC.addEventListener('input',e=>{const k=e.target.dataset.vol;if(!k)return;VOL[k]=+e.target.value;e.target.parentNode.querySelector('b').textContent=Math.round(VOL[k]*100);saveVol();if(MUS.node)MUS.node.out.gain.value=.32*VOL.music*VOL.master});
// ESC önceliği: hedef seçimi > açık pencere > menü
function anyWinOpen(){return [...document.querySelectorAll('.win')].some(w=>!w.hidden)}
addEventListener('keydown',e=>{if(e.code!=='Escape'||!started)return;e.stopImmediatePropagation();e.preventDefault();
 if(e.repeat)return;if(!ESC.hidden){if(escView!=='main'){escView='main';renderEsc()}else escClose();return}
 if(typeof kdNpcKapat==='function'&&kdNpcKapat())return;
 if(AIM){AIM=null;aoe.visible=false;return}{const sp=$('#spec');if(sp&&!sp.hidden)return}if(anyWinOpen()){kdUstKapat();return}if(dead)return;if(typeof kdBlkIptal==='function'&&kdBlkIptal('Balık tutmayı bıraktın.'))return;escOpen()},true);
{const _u=update;update=function(dt){if(PAUSED)return;_u(dt)}}
// Non-modal windows never clear held movement keys. Only actual pause, focus loss and text editing do.
// Tooltips, HUD flags and NPC labels mutate hidden constantly while running.

/* =================== ÖLÜM EKRANI =================== */
const DEAD=document.createElement('div');DEAD.id='deathm';DEAD.className='k-overlay k-death';DEAD.hidden=true;document.body.appendChild(DEAD);
let protT=0;
die=(_d=>function(){
 if(dead)return;
 if(!ESC.hidden)escClose();
 kdDuelDeath=!!kdDuel.on;ATK.on=false;ATK.chain=null;kdWarSequence=null;kdDevRush=null;dash=null;castT=0;kdPush.t=0;KD_FLOW.i=-1;
 if(P.fx?.fury){delete P.fx.fury;calc()}
 _d();deadT=1e9;$('#dead').hidden=true;cancelCmd();setTarget(null);AIM=null;aoe.visible=false;if(mount)rideMount(null);
 // Burada başlamak 10 saniye bekletir, şehirde başlamak beklemez; ikisi de ücretsizdir.
 kdDogAn=performance.now()+KD_DOG_SN*1000;kdDogNeden=kdDuelDeath?'':DGS.on?'Zindanda öldüğün yerde başlayamazsın.':ents.some(e=>e.kind==='boss'&&!e.dead&&d2(e)<40)?'Yakında patron varken burada başlayamazsın.':'';kdDogSor=false;
 DEAD.innerHTML='<div class="k-panel k-dpan"><h2 class="k-h k-red">Yenildin</h2><div class="k-div"></div><div class="k-list"><button class="k-mi" data-rv="here"><span>Burada Başla</span></button><button class="k-mi" data-rv="town"><span>'+(DGS.on?'Zindan Girişinde Başla':'Şehirde Başla')+'</span></button></div><p class="k-dog" role="status" aria-live="polite"></p></div>';
 setTimeout(()=>{if(dead)DEAD.hidden=false},typeof kdAtSahne!=='undefined'&&kdAtSahne?2700:1400);save()})(die);
const KD_DOG_SN=10;let kdDogAn=0,kdDogNeden='',kdDogSor=false;
const kdDogKalan=()=>Math.max(0,Math.ceil((kdDogAn-performance.now())/1000));
// Erken basılırsa kalan süre canlı yazılır; süre dolunca oyuncu yeniden basar.
function kdDogYaz(){const y=DEAD.querySelector('.k-dog');if(!y||DEAD.hidden)return;const k=kdDogKalan(),t=!kdDogSor?'':kdDogNeden||(k?'Ruhun toparlanıyor… '+k+' saniye sonra burada başlayabilirsin.':'Hazırsın! Burada başlayabilirsin.');if(y.textContent!==t)y.textContent=t;y.classList.toggle('hazir',!!t&&!kdDogNeden&&!k)}
setInterval(()=>{if(dead&&kdDogSor)kdDogYaz()},200);
function revive(mode){
 if(mode==='here'){P.hp=Math.round(S.hp*.5);P.mp=Math.round(S.mp*.5)}
 else{if(DGS.on){P.x=DG.x;P.z=DG.z+DG.r-6}else{P.x=SPAWN.x;P.z=SPAWN.z}P.hp=S.hp;P.mp=S.mp}
 kdDuelDeath=false;P.y=gY(P.x,P.z);dead=false;DEAD.hidden=true;protT=5;clearMoveState();if(me){me.an.reset();me.an.loop('idle')}for(const e of ents)if(e.state==='chase')e.state='return';
 ringFx(P.x,P.y+.3,P.z,3,0xfff0c0,.8);pillarFx&&pillarFx(P.x,P.z,0xfff0c0);log('Yeniden doğdun. 5 saniye korunuyorsun.','#9fe8b0');save()}
DEAD.addEventListener('click',e=>{const b=e.target.closest('[data-rv]');if(!b||b.disabled)return;const m=b.dataset.rv;if(!dead)return;if(m==='here'&&(kdDogNeden||kdDogKalan()>0)){kdDogSor=true;kdDogYaz();return}revive(m)});
hurtMe=(_h=>function(d,raw){if(protT>0)return 0;return _h.apply(this,arguments)})(hurtMe);
{const _u=update;update=function(dt){_u(dt);if(protT>0){protT-=dt;if(me)me.obj.traverse(o=>{if(o.isMesh&&o.material.emissive)o.material.emissiveIntensity=protT>0?1+Math.sin(now*10)*.5:1})}}}

/* =================== ZİNDAN: aşamalar, portallar, ilerleme paneli =================== */
const DGQ=document.createElement('div');DGQ.id='dgq';DGQ.className='k-track';DGQ.hidden=true;document.body.appendChild(DGQ);
const STAGES_DG=[{k:'guard',t:'Muhafızları Yen',n:8},{k:'seal',t:'Kadim Mührü Yok Et',n:1},{k:'mini',t:'Mağara Bekçisini Yen',n:1},{k:'boss',t:'Mağara Hükümdarını Yen',n:1}];
function portal(x,z,col){const g=new THREE.Group();const ring=new THREE.Mesh(new THREE.TorusGeometry(1.5,.12,8,40),new THREE.MeshBasicMaterial({color:col}));ring.rotation.x=0;ring.position.y=1.7;
 const disc=new THREE.Mesh(new THREE.CircleGeometry(1.45,40),new THREE.MeshBasicMaterial({map:TX.glyph,color:col,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));disc.position.y=1.7;
 const base=new THREE.Mesh(new THREE.CircleGeometry(1.8,32),new THREE.MeshBasicMaterial({map:TX.soft,color:col,transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending}));base.rotation.x=-Math.PI/2;base.position.y=.06;
 g.add(ring,disc,base);g.position.set(x,gY(x,z),z);g.userData.disc=disc;scene.add(g);return g}
let pIn=null,pOut=null;
dgEnter=function(){if(P.lvl<8){log('Kadim Mağara için en az Sv. 8 olmalısın.','#ff8a70');return}if(DGS.cd>0){log(`Mağara ${Math.ceil(DGS.cd)} sn sonra yeniden açılır.`,'#b9a98a');return}
 if(mount)rideMount(null);closeAll();clearMoveState();DGS.ret=[SPAWN.x,SPAWN.z];P.x=DG.x;P.z=DG.z+DG.r-6;P.y=gY(P.x,P.z);face=Math.PI;
 Object.assign(DGS,{on:true,stage:0,cnt:0,list:[],t:2.5,boss:null,done:false,won:false,mini:null,seal:null});
 if(!pIn){pIn=portal(DG.x,DG.z+DG.r-2.5,0x7fc0ff)}pIn.visible=true;if(pOut)pOut.visible=false;banner('Kadim Mağara');renderDGQ();DGQ.hidden=false;
 log('Giriş portalına girerek ya da Esc menüsünden istediğin an ayrılabilirsin.','#f3d36a')};
dgLeave=function(win){DGS.list.forEach(e=>{if(!e.dead)removeEnt(e)});DGS.list=[];for(const k of ['boss','mini','seal'])if(DGS[k]&&!DGS[k].dead)removeEnt(DGS[k]);if(DGS.boss)delete CFG.bosses.zindan;DGS.boss=DGS.mini=DGS.seal=null;
 DGS.on=false;DGS.cd=win?60:0;clearMoveState();const [x,z]=DGS.ret||[SPAWN.x,SPAWN.z];P.x=x;P.z=z;P.y=gY(x,z);DGQ.hidden=true;if(pIn)pIn.visible=false;if(pOut)pOut.visible=false;
 log(win?'Mağaradan zaferle döndün.':'Mağaradan ayrıldın. İlerleme sıfırlandı.','#b9a98a');save()};
function dgSpawnStage(){const t=dgType(),c=CFG.monsters[t];const st=STAGES_DG[DGS.stage];DGS.cnt=0;
 if(st.k==='guard'){for(let i=0;i<st.n;i++){const a=i/st.n*6.28,r=R(8,DG.r-7);const e=spawnMob(t,true,DG.x+Math.cos(a)*r,DG.z+Math.sin(a)*r-3);e.dg=1;e.grp='dg';DGS.list.push(e)}}
 if(st.k==='seal'){const sk=Object.keys(CFG.stones)[0];const e=spawnStone(sk);e.x=DG.x;e.z=DG.z-4;e.obj.position.set(e.x,gY(e.x,e.z),e.z);e.dg=1;e.rT=1e9;DGS.seal=e}
 if(st.k==='mini'){const e=spawnMob(t,true,DG.x,DG.z-8);makeElite(e);e.hp=e.maxhp=Math.round(e.maxhp*2.2);e.obj.scale.multiplyScalar(1.35);e.dg=1;e.mini=1;e.rT=1e9;DGS.mini=e}
 if(st.k==='boss')dgWave(3);banner(st.t,st.k==='boss');renderDGQ()}
const _dgWave=dgWave;dgWave=function(w){if(w===3){DGS.wave=3;const t=dgType(),c=CFG.monsters[t];const lv=Math.max(c.lvl+4,P.lvl+2);
 CFG.bosses.zindan={name:'Mağara Hükümdarı Gürzek',model:'Warrok',lvl:lv,hp:Math.round(c.hp*22),atk:Math.round(c.atk*2.2),def:c.def+6,spd:5.5,exp:c.exp*40,gold:c.gold*60,size:2.4,x:DG.x,z:DG.z-6,respawn:1e9,slamDmg:Math.round(c.atk*3.2),slamR:9,slamCd:7,chargeDmg:Math.round(c.atk*2.6),chargeCd:10,summon:t,sumCount:3,enrage:30,color:'#5a3a2a'};
 BOSSMODEL.zindan='wrok';DGS.boss=spawnBoss('zindan');DGS.boss.dg=1}else _dgWave(w)};
function renderDGQ(){if(!DGS.on)return;DGQ.innerHTML=`<div class="k-tt">Kadim Mağara</div>`+STAGES_DG.map((s,i)=>{const cur=i===DGS.stage&&!DGS.done,ok=i<DGS.stage||DGS.done;return`<div class="k-st ${ok?'ok':cur?'cur':''}"><b>${['Birinci','İkinci','Üçüncü','Son'][i]} Aşama</b><span>${s.t}${cur&&s.n>1?` — ${DGS.cnt}/${s.n}`:''}</span></div>`}).join('')+
 (DGS.done?`<div class="k-st ok"><span>Zindan tamamlandı. Ödül: Alkarısı Sandığı, tecrübe ve akçe. Çıkış portalı açıldı.</span></div>`:'')}
tickDungeon=function(dt){if(DGS.cd>0)DGS.cd-=dt;if(!DGS.on)return;
 const dx=P.x-DG.x,dz=P.z-DG.z,d=Math.hypot(dx,dz);if(d>DG.r){P.x=DG.x+dx/d*DG.r;P.z=DG.z+dz/d*DG.r}
 for(const p of [pIn,pOut])if(p&&p.visible){p.userData.disc.rotation.z+=dt*.8}
 if(dead)return;
 // portala girince: girişte doğrulama, çıkışta doğrudan
 if(pIn&&pIn.visible&&Math.hypot(P.x-pIn.position.x,P.z-pIn.position.z)<1.6&&!DGS.pinAsk){DGS.pinAsk=true;escOpen();escConfirm('Zindandan Ayrıl',DGS.done?'Zindan tamamlandı.':'Zindan tamamlanmadı. Ayrılırsan ilerleme silinir; anahtar tüketilmez.','Ayrıl',()=>dgLeave(!!DGS.done))}
 if(pIn&&Math.hypot(P.x-pIn.position.x,P.z-pIn.position.z)>3)DGS.pinAsk=false;
 if(pOut&&pOut.visible&&Math.hypot(P.x-pOut.position.x,P.z-pOut.position.z)<1.6){dgLeave(true);return}
 if(DGS.t>0){DGS.t-=dt;if(DGS.t<=0&&!DGS.done)dgSpawnStage();return}if(DGS.done)return;
 const st=STAGES_DG[DGS.stage];let clear=false;
 if(st.k==='guard'){const c=DGS.list.filter(e=>e.dead).length;if(c!==DGS.cnt){DGS.cnt=c;renderDGQ()}clear=c>=st.n}
 if(st.k==='seal')clear=DGS.seal&&DGS.seal.dead;if(st.k==='mini')clear=DGS.mini&&DGS.mini.dead;if(st.k==='boss')clear=DGS.boss&&DGS.boss.dead;
 if(clear){if(st.k==='boss'){DGS.done=true;banner('Kadim Mağara fethedildi!');P.mats.chest_alkarisi=(P.mats.chest_alkarisi||0)+1;gainExp&&gainExp(kdXpLimit(Math.round((CFG.monsters[dgType()].exp||50)*30),'quest'));
   if(!pOut)pOut=portal(DG.x,DG.z-14,0xffc860);pOut.visible=true;renderDGQ();log('Çıkış portalı açıldı (mağaranın kuzeyinde). Ödül: Alkarısı Sandığı.','#f3d36a');save()}
  else{DGS.stage++;DGS.t=3;renderDGQ();log(`${st.t} tamamlandı.`,'#9fe8b0')}}};
window.__dgStage=()=>JSON.stringify({on:DGS.on,stage:DGS.stage,cnt:DGS.cnt,done:DGS.done,pOut:!!(pOut&&pOut.visible)});
window.__dgClear=()=>{const st=STAGES_DG[DGS.stage];if(st.k==='guard')DGS.list.forEach(e=>{if(!e.dead)hurtEnt(e,1e6)});for(const k of ['seal','mini','boss'])if(DGS[k]&&!DGS[k].dead)hurtEnt(DGS[k],1e7)};
window.__esc=()=>{escOpen();return ESC.hidden?'closed':'open'};window.__die=()=>{god=false;protT=0;hurtMe(1e9,true)};
window.__dgStep=()=>{if(DGS.t>0){DGS.t=0;if(!DGS.done)dgSpawnStage()}window.__dgClear();return window.__dgStage()};
window.__dgSeal=()=>{if(DGS.t>0){DGS.t=0;dgSpawnStage()}return JSON.stringify({seal:!!DGS.seal,hp:DGS.seal&&DGS.seal.hp,x:DGS.seal&&DGS.seal.x|0})};
window.__dgHitSeal=()=>{hurtEnt(DGS.seal,3);return DGS.seal.hp};
window.__dgKillSeal=()=>{try{hurtEnt(DGS.seal,1e4);return 'k '+DGS.seal.dead+' '+ents.length}catch(e){return 'ERR '+e.message+' '+e.stack.slice(0,300)}};
// zindan patronu sandığı (boss tablosu 'chest_'+tür üretir)
MATDEF.chest_zindan={n:'Mağara Hükümdarı Sandığı',c:'#ff9a5a',d:'Kadim Mağara hükümdarından düşer. Açınca nadir ödüller verir.',chest:'alkarisi'};
