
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
 L.push(['char','mask','Karakter Değiştir'],['main','gate','Ana Menüye Dön'],['logout','leave','Hesaptan Çıkış Yap'],['quit','power','Oyundan Çık']);return L}
function renderEsc(){let h='';const back=`<button class="k-btn k-back" data-esc="back">Geri</button>`;
 if(escView==='main')h=`<div class="k-crest"><span>KOR DİYAR</span><small>Oyun Menüsü</small></div><div class="k-div"></div><nav class="k-list">${escItems().map(([k,i,t],n)=>`<button class="k-mi${k==='quit'?' k-danger':''}" data-esc="${k}">${ico(i)}<span>${t}</span></button>${n===4?'<div class="k-sep"></div>':''}`).join('')}</nav>`;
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
 kdDogAn=performance.now()+KD_DOG_SN*1000;kdDogNeden=kdDuelDeath?'':ents.some(e=>e.kind==='boss'&&!e.dead&&d2(e)<40)?'Yakında patron varken burada başlayamazsın.':'';kdDogSor=false;
 DEAD.innerHTML='<div class="k-panel k-dpan"><h2 class="k-h k-red">Yenildin</h2><div class="k-div"></div><div class="k-list"><button class="k-mi" data-rv="here"><span>Burada Başla</span></button><button class="k-mi" data-rv="town"><span>Şehirde Başla</span></button></div><p class="k-dog" role="status" aria-live="polite"></p></div>';
 setTimeout(()=>{if(dead)DEAD.hidden=false},typeof kdAtSahne!=='undefined'&&kdAtSahne?2700:1400);save()})(die);
const KD_DOG_SN=10;let kdDogAn=0,kdDogNeden='',kdDogSor=false;
const kdDogKalan=()=>Math.max(0,Math.ceil((kdDogAn-performance.now())/1000));
// Erken basılırsa kalan süre canlı yazılır; süre dolunca oyuncu yeniden basar.
function kdDogYaz(){const y=DEAD.querySelector('.k-dog');if(!y||DEAD.hidden)return;const k=kdDogKalan(),t=!kdDogSor?'':kdDogNeden||(k?'Ruhun toparlanıyor… '+k+' saniye sonra burada başlayabilirsin.':'Hazırsın! Burada başlayabilirsin.');if(y.textContent!==t)y.textContent=t;y.classList.toggle('hazir',!!t&&!kdDogNeden&&!k)}
setInterval(()=>{if(dead&&kdDogSor)kdDogYaz()},200);
function revive(mode){
 if(mode==='here'){P.hp=Math.round(S.hp*.5);P.mp=Math.round(S.mp*.5)}
 else{P.x=SPAWN.x;P.z=SPAWN.z;P.hp=S.hp;P.mp=S.mp}
 kdDuelDeath=false;P.y=gY(P.x,P.z);dead=false;DEAD.hidden=true;protT=5;clearMoveState();if(me){me.an.reset();me.an.loop('idle')}for(const e of ents)if(e.state==='chase')e.state='return';
 ringFx(P.x,P.y+.3,P.z,3,0xfff0c0,.8);pillarFx&&pillarFx(P.x,P.z,0xfff0c0);log('Yeniden doğdun. 5 saniye korunuyorsun.','#9fe8b0');save()}
DEAD.addEventListener('click',e=>{const b=e.target.closest('[data-rv]');if(!b||b.disabled)return;const m=b.dataset.rv;if(!dead)return;if(m==='here'&&(kdDogNeden||kdDogKalan()>0)){kdDogSor=true;kdDogYaz();return}revive(m)});
hurtMe=(_h=>function(d,raw){if(protT>0)return 0;return _h.apply(this,arguments)})(hurtMe);
{const _u=update;update=function(dt){_u(dt);if(protT>0){protT-=dt;if(me)me.obj.traverse(o=>{if(o.isMesh&&o.material.emissive)o.material.emissiveIntensity=protT>0?1+Math.sin(now*10)*.5:1})}}}

window.__esc=()=>{escOpen();return ESC.hidden?'closed':'open'};window.__die=()=>{god=false;protT=0;hurtMe(1e9,true)};
// zindan patronu sandığı (boss tablosu 'chest_'+tür üretir)
MATDEF.chest_zindan={n:'Mağara Hükümdarı Sandığı',c:'#ff9a5a',d:'Kadim Mağara hükümdarından düşer. Açınca nadir ödüller verir.',chest:'alkarisi'};
