/* =================== KLASİK ARAYÜZ ===================
   Görünüş arayuz.css'te, parçalar assets/ui/klasik/ altındadır (tools/arayuz/uret.py üretir).
   Burada yalnız davranış vardır: ölçek, küçültme, konum saklama, ESC sırası, menü, ayarlar, harita yakınlığı, binek. */
const KD_SIMGE=['karakter','canta','beceri','pet','gorev','harita','ayar','arkadas','lonca','posta','kostum','kilic','binek','ara','gonder','para','ses','goz','tus','pencere','diger','soru','cikis','kapi','oynat','guc'];
function kdSimge(ad,b=24){const i=Math.max(0,KD_SIMGE.indexOf(ad));return '<i class="ks" aria-hidden="true" style="background-position:'+-(i%8)*b+'px '+-Math.floor(i/8)*b+'px"></i>'}

/* ---- ölçek: 1080 satırda 1; ekrana göre kendiliğinden, ayardan değiştirilebilir ---- */
const kdUiOku=()=>{try{const v=+localStorage.getItem('kut_ui');return v>=70&&v<=200?v:0}catch(_){return 0}};
let kdUiAyar=kdUiOku(),kdUi=1;
const kdUiOto=(w,h)=>Math.round(Math.max(.72,Math.min(2,.28+.72*h/1080,w/1420))*100)/100;
function kdUiUygula(){
 kdUi=kdUiAyar?kdUiAyar/100:kdUiOto(innerWidth,innerHeight);
 document.documentElement.style?.setProperty?.('--kui',kdUi);document.documentElement.classList?.toggle?.('kd-dar',innerWidth/kdUi<1915);tipW=0;for(const w of document.querySelectorAll?.(kdFitSel)||[])kdFitWindow(w)}
function kdUiYaz(v){kdUiAyar=v;try{v?localStorage.setItem('kut_ui',v):localStorage.removeItem('kut_ui')}catch(_){}kdUiUygula()}
kdFitWindow=function(w){
 if(w.hidden||!w.offsetWidth)return;
 const z=kdZoom(w),r=w.getBoundingClientRect(),h=r.height/z,wd=r.width/z;if(!h)return;
 const next=Math.max(.5,Math.min(kdUi,(innerHeight-(w.id==='wInv'?70*kdUi:30))/h,(innerWidth-30)/wd));
 if(Math.abs(next-z)>.008)w.style.zoom=Math.abs(next-1)<.005?'':next.toFixed(3);
 if(w.matches('.win,.kd-journal')){const q=w.getBoundingClientRect();if(q.bottom>innerHeight-9||q.top<9||q.left<9||q.right>innerWidth-9)kdPlaceWindow(w,q.left,q.top)}};
// Köşe süsleri pencerenin 14 piksel dışına taşar; kenarda kesilmesin.
kdPlaceWindow=function(w,x,y){
 const r=w.getBoundingClientRect(),z=kdZoom(w),pay=Math.min(13,11*z),sag=w.id==='wChar'?34*z+4:pay;
 const left=Math.max(pay,Math.min(x,innerWidth-r.width-sag)),top=Math.max(pay,Math.min(y,innerHeight-r.height-pay));
 w.dataset.kdMoved='1';
 for(const [k,v] of Object.entries({position:'fixed',transform:'none',right:'auto',bottom:'auto',left:left/z+'px',top:top/z+'px'}))w.style.setProperty(k,v,'important')};
tipMove=(o=>function(){const r=o.apply(this,arguments);if(kdUi!==1){tip.style.left=parseFloat(tip.style.left)/kdUi+'px';tip.style.top=parseFloat(tip.style.top)/kdUi+'px'}return r})(tipMove);
addEventListener('resize',()=>{if(!kdUiAyar)kdUiUygula()});

/* ---- pencere: küçültme düğmesi, açılış sesi, konumun saklanması ---- */
const kdPenYer=(()=>{try{return JSON.parse(localStorage.getItem('kut_pencere')||'{}')||{}}catch(_){return {}}})();
const kdUiSes=(k,v=.5)=>{try{playSnd(k,undefined,undefined,v)}catch(_){}};
function kdPenHazir(w){
 const h=w.querySelector?.(':scope>h3');if(!h||w.dataset.kdHazir)return;w.dataset.kdHazir='1';
 // Oyun Ayarları küçültülmez: yalnız kapatma düğmesi vardır.
 if(w.id==='wAyar')w.classList.remove('kd-kucuk');else{
 const b=document.createElement('button');b.type='button';b.className='x kd-kucult';b.title='Küçült';b.setAttribute('aria-label','Küçült');b.onclick=e=>{e.stopPropagation();const k=w.classList.toggle('kd-kucuk');b.title=k?'Büyüt':'Küçült';b.setAttribute('aria-label',b.title);w.style.zoom='';kdFitWindow(w)};h.append(b);
 h.addEventListener('dblclick',e=>{if(!e.target.closest('button'))b.click()});}
 let acik=!w.hidden;new MutationObserver(()=>{
  if(!w.hidden===acik)return;acik=!w.hidden;if(!started)return;
  if(acik){kdUiSes('ui_ac',.42);w.classList.remove('kd-kucuk');const y=kdPenYer[w.id];if(!y&&w.id!=='kd-sor'){for(const k of ['position','transform','right','bottom','left','top'])w.style.removeProperty(k);delete w.dataset.kdMoved}if(y&&!w.dataset.kdMoved){kdFitWindow(w);kdPlaceWindow(w,y[0]*innerWidth,y[1]*innerHeight)}}else{kdUiSes('ui_kapat',.36);w.dispatchEvent(new CustomEvent('kdkapandi'))}
 }).observe(w,{attributes:true,attributeFilter:['hidden']})}
let kdPenTut=null;
document.addEventListener('pointerdown',e=>{const h=e.target.closest?.('.win>h3');kdPenTut=h&&!e.target.closest('button')?h.parentElement:null},true);
document.addEventListener('pointerup',()=>{const w=kdPenTut;kdPenTut=null;if(!w?.id||w.id==='kd-sor'||!w.dataset.kdMoved)return;setTimeout(()=>{const r=w.getBoundingClientRect();if(!r.width)return;kdPenYer[w.id]=[+(r.left/innerWidth).toFixed(4),+(r.top/innerHeight).toFixed(4)];try{localStorage.setItem('kut_pencere',JSON.stringify(kdPenYer))}catch(_){}},0)},true);
document.addEventListener('click',e=>{if(started&&e.target.closest?.('.mb,.k-btn,.k-mi,.kd-tab,.k-mic,.kd-mmd,#kdCharTabs button,#kdAySag button'))kdUiSes('ui',.34)},true);
document.addEventListener('drop',e=>{if(e.target.closest?.('#wInv,#kbar'))kdUiSes('ui_koy',.5)},true);

/* ---- ESC: yalnız en üstteki pencere kapanır ---- */
function kdUstPencere(){const L=[...document.querySelectorAll('.win')].filter(w=>!w.hidden);return L.find(w=>w.id==='kd-sor')||L.find(w=>w.dataset.kdFront!==undefined)||L[L.length-1]||null}
function kdUstKapat(){
 const w=kdUstPencere();if(!w)return false;
 if(w.id==='kd-sor'){kdSorKapat();return true}
 if([...document.querySelectorAll('.win')].filter(q=>!q.hidden).length<2){closeAll();w.hidden=true;NPC_OPEN=null;return true}
 w.hidden=true;if(w.id==='wChar')$('#wSk').hidden=true;if(w.id==='wSys')NPC_OPEN=null;$('#tip').hidden=true;
 const k=kdUstPencere();if(k)kdRaiseWindow(k);return true}

/* ---- ana menü ---- */
escItems=function(){const L=[['resume','play','Oyuna Devam Et'],['yardim','keys','Yardım'],['sistem','eye','Sistem Ayarları'],['oyun','gear','Oyun Ayarları']];
 if(DGS.on)L.push(['dgleave','cave','Zindandan Ayrıl']);
 L.push(['char','mask','Karakter Değiştir'],['main','gate','Ana Menüye Dön'],['logout','leave','Oturumu Kapat'],['quit','power','Oyundan Çık'],['resume','play','İptal']);return L};
const kdEscBas=t=>'<div class="k-esc-bas">'+t+'<button type="button" data-esc="resume" aria-label="Kapat"></button></div>';
renderEsc=(o=>function(){
 if(['game','gfx','snd','ctl'].includes(escView)){if(!$('#wAyar').hidden){kdAyCiz();return}}
 if(escView!=='main'){o.apply(this,arguments);const p=ESC.querySelector?.('.k-panel');if(p)p.insertAdjacentHTML('afterbegin',kdEscBas(escView==='confirm'?'Onay':'Ayarlar'));return}
 ESC.innerHTML='<div class="k-panel k-esc">'+kdEscBas('Ana Menü')+'<nav class="k-list">'+escItems().map(([k,i,t])=>'<button class="k-mi" data-esc="'+k+'"><span>'+t+'</span></button>').join('')+'</nav></div>'})(renderEsc);
ESC.addEventListener('click',e=>{const k=e.target.closest('[data-esc]')?.dataset.esc;if(k==='yardim'){escClose();kdAyAc('tus')}if(k==='sistem'){escClose();kdAyAc('goruntu')}if(k==='oyun'){escClose();kdAyAc('oyun')}});

/* ---- ayarlar: solda seçilen bölüm, sağda bölümler ---- */
const KD_AY=[['oyun','ayar','Oyun'],['goruntu','goz','Görüntü'],['grafik','harita','Grafik ve Dokular'],['ses','ses','Ses'],['arayuz','pencere','Arayüz'],['tus','tus','Kontroller'],['diger','diger','Diğer']];
const KD_SES=[['master','Ana ses'],['music','Müzik'],['sfx','Bütün efektler'],['skill','Beceri sesleri'],['vurus','Vuruş sesleri'],['karakter','Karakter ve canavar'],['ortam','Ortam ve adım'],['arayuz','Arayüz sesleri']];
for(const [k] of KD_SES)if(!Number.isFinite(VOL[k]))VOL[k]=1;
let kdAyBol='oyun',kdAyEski=null,kdAyTamam=false;
const kdAyPen=document.createElement('div');kdAyPen.id='wAyar';kdAyPen.className='win';kdAyPen.hidden=true;
kdAyPen.innerHTML='<h3><span>Oyun Ayarları</span><button class="x" aria-label="Kapat" data-close></button></h3><div class="bd"><div id="kdAySol"></div><nav id="kdAySag" aria-label="Ayar bölümleri">'+KD_AY.map(([k,i,t])=>'<button type="button" class="k-btn" data-ay="'+k+'">'+kdSimge(i,18)+'<span>'+t+'</span></button>').join('')+'</nav><div id="kdAyAlt"><span></span><button type="button" class="k-btn" data-ayb="uygula">Uygula</button><button type="button" class="k-btn" data-ayb="tamam">Tamam</button><button type="button" class="k-btn" data-ayb="iptal">İptal</button></div></div>';
document.body.appendChild(kdAyPen);
const kdAyKopya=()=>({ctl:JSON.parse(JSON.stringify(P.ctl)),opt:JSON.parse(JSON.stringify(P.opt||{})),vol:{...VOL},gfx:kdGfxRead(),ui:kdUiAyar,fps:FPSCAP});
function kdAyGeri(){const e=kdAyEski;if(!e)return;const f=JSON.stringify(e)!==JSON.stringify(kdAyKopya());if(!f)return;
 for(const [h,k] of [[P.ctl,e.ctl],[P.opt||(P.opt={}),e.opt]]){for(const q of Object.keys(h))if(!(q in k))delete h[q];Object.assign(h,k)}
 Object.assign(VOL,e.vol);saveVol();if(MUS.node)MUS.node.out.gain.value=.32*VOL.music*VOL.master;
 if(JSON.stringify(e.gfx)!==JSON.stringify(kdGfxRead()))kdGfxSet(e.gfx.preset,e.gfx.values);
 if(e.ui!==kdUiAyar)kdUiYaz(e.ui);if(e.fps!==FPSCAP){FPSCAP=e.fps;try{localStorage.setItem('kut_fps',FPSCAP)}catch(_){}}save()}
const kdAyYeniden=()=>{const {preset,values}=kdGfxRead();return preset!==qk||JSON.stringify(values)!==JSON.stringify(kdGfxLive)};
function kdAyAc(b){if(!started||dead)return;if(b)kdAyBol=b;if(kdAyPen.hidden){kdAyEski=kdAyKopya();kdAyTamam=false}kdAyPen.hidden=false;kdAyCiz();kdRaiseWindow(kdAyPen)}
// Grafik formu tek kaynaktan gelir; burada yalnız satırlar iki bölüme ayrılır.
function kdAyGrafik(ilk){const d=document.createElement('div');d.innerHTML=kdGfxForm();const g=['Ekran','Pencere boyu','Çözünürlük','Görüş mesafesi','Kare sınırı','Kasınca kaliteyi düşür'];
 for(const r of [...d.querySelectorAll('.kd-gx')])if(g.includes(r.firstChild.textContent)!==ilk)r.remove();
 d.querySelector('[data-gxapply]')?.closest('.k-row')?.remove();
 if(!ilk)for(const r of d.querySelectorAll('.k-note,.k-seg:not(:has([data-gq])),label'))r.remove();return d.innerHTML}
function kdAyIc(){
 const b=kdAyBol,bol=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
 if(b==='goruntu')return '<h4>Görüntü</h4>'+kdAyGrafik(true);
 if(b==='grafik')return '<h4>Grafik ve Dokular</h4>'+kdAyGrafik(false);
 if(b==='ses')return '<h4>Ses</h4>'+KD_SES.map(([k,l],i)=>(i===3?'<h4>Efekt grupları</h4>':'')+'<label class="k-rng"><span>'+l+'</span><input type="range" min="0" max="1" step=".05" value="'+VOL[k]+'" data-vol="'+k+'"><b>'+Math.round(VOL[k]*100)+'</b></label>').join('');
 if(b==='tus'){const v=escView;escView='ctl';const d=bol('');const e=ESC.innerHTML;kdAyHam();d.innerHTML=ESC.innerHTML;ESC.innerHTML=e;escView=v;return '<h4>Kısayollar</h4>'+(d.querySelector('.k-keys')?.outerHTML||'')}
 const d=bol(optsHTML()),par={};let ad='';d.querySelectorAll('.note').forEach(n=>n.remove());for(const n of [...d.childNodes]){if(n.nodeName==='H4'){ad=n.textContent;par[ad]='';continue}if(n.outerHTML)par[ad]=(par[ad]||'')+n.outerHTML}
 const al=re=>Object.entries(par).filter(([k])=>re.test(k)).map(([k,h])=>'<h4>'+esc(k)+'</h4>'+h).join('');
 const ekran=/data-opt="ctl\.(dmgNums|names)"/;
 if(b==='arayuz'){const s=bol(par['Savaş ve ekran']||'');return '<h4>Arayüz</h4><label class="k-rng"><span>Arayüz ölçeği</span><input type="range" min="70" max="200" step="5" value="'+Math.round(kdUi*100)+'" data-aui><b>%'+Math.round(kdUi*100)+'</b></label><label class="chk"><input type="checkbox" data-auio '+(kdUiAyar?'':'checked')+'> Ölçeği ekrana göre ayarla</label><h4>Ekran yazıları</h4>'+[...s.children].filter(q=>ekran.test(q.outerHTML)).map(q=>q.outerHTML).join('')+(staffCan('panel')?'<label class="chk"><input type="checkbox" data-opt="ctl.staffFx" '+(P.ctl.staffFx!==false?'checked':'')+'> Yönetici arması ve efekti</label>':'')+'<h4>Pencereler</h4><button type="button" class="k-btn" data-ayb="yerler">Pencere yerlerini sıfırla</button>'}
 if(b==='diger')return al(/toplama/)+'<h4>Hareket</h4><label class="chk"><input type="checkbox" data-opt="ctl.eskiKombo" '+(P.ctl.eskiKombo?'checked':'')+'> Eski kombo animasyonları (Savaşçı, Kara Büyücü, Ay Işığı)</label>';
 const s=bol(par['Savaş ve ekran']||'');return Object.entries(par).filter(([k])=>!/toplama|Savaş ve ekran/.test(k)).map(([k,h])=>(k?'<h4>'+esc(k)+'</h4>':'')+(k?h:'')).join('')+'<h4>Savaş</h4>'+[...s.children].filter(q=>!ekran.test(q.outerHTML)).map(q=>q.outerHTML).join('')}
let kdAyHam=()=>{};
function kdAyCiz(){const s=$('#kdAySol'),y=s.scrollTop,ayni=s.dataset.b===kdAyBol;s.innerHTML='<div class="k-form kd-gfx">'+kdAyIc()+'</div>';s.dataset.b=kdAyBol;s.scrollTop=ayni?y:0;
 for(const b of kdAyPen.querySelectorAll('[data-ay]')){const on=b.dataset.ay===kdAyBol;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
 $('#kdAyAlt span').textContent=kdAyYeniden()?'Uygulanınca oyun yeniden yüklenir.':''}
function kdAyKaydet(){kdAyEski=kdAyKopya();save();if(kdAyYeniden()){kdAyTamam=true;kdReloadHere()}}
kdAyPen.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.ay){kdAyBol=d.ay;kdAyCiz()}
 else if(d.gq)kdGfxSet(d.gq,{...KD_GFX_BASE[d.gq]}),kdAyCiz();
 else if(d.gx){const {preset,values}=kdGfxRead();values[d.gx]=+d.v;kdGfxSet(preset,values);kdAyCiz()}
 else if(d.win){const [w,h]=d.v.split('x').map(Number);kdWin('yaz',JSON.stringify(d.win==='mode'?{mode:d.v}:{w,h})).then(()=>kdAyCiz())}
 else if(d.cam){applyCameraPreset(d.cam);camSave();kdAyCiz()}
 else if(d.fps)setTimeout(kdAyCiz);
 else if(d.ayb==='uygula')kdAyKaydet();
 else if(d.ayb==='tamam'){kdAyTamam=true;kdAyKaydet();kdAyPen.hidden=true}
 else if(d.ayb==='iptal')kdAyPen.hidden=true;
 else if(d.ayb==='yerler'){for(const k in kdPenYer)delete kdPenYer[k];try{localStorage.removeItem('kut_pencere')}catch(_){}for(const w of document.querySelectorAll('.win')){for(const k of ['position','transform','right','bottom','left','top'])w.style.removeProperty(k);delete w.dataset.kdMoved}log('Pencere yerleri sıfırlandı.','#d1ae65')}});
kdAyPen.addEventListener('input',e=>{const t=e.target;if(t.dataset.vol){VOL[t.dataset.vol]=+t.value;t.parentNode.querySelector('b').textContent=Math.round(VOL[t.dataset.vol]*100);saveVol();if(MUS.node)MUS.node.out.gain.value=.32*VOL.music*VOL.master}
 if(t.dataset.aui!==undefined)t.parentNode.querySelector('b').textContent='%'+t.value;
 if(t.dataset.camzoom!==undefined)return});
kdAyPen.addEventListener('change',e=>{const t=e.target;if(t.dataset.aui!==undefined){kdUiYaz(+t.value);kdAyCiz()}if(t.dataset.auio!==undefined){kdUiYaz(t.checked?0:Math.round(kdUi*20)*5);kdAyCiz()}});
// Kapatma ve ESC, İptal ile aynıdır: uygulanmayan değişiklik geri alınır.
kdAyPen.addEventListener('kdkapandi',()=>{if(!kdAyTamam)kdAyGeri();kdAyEski=null;kdAyTamam=false});
{const _o=openSys;openSys=function(k,...a){if(k==='opts'){if(!kdAyPen.hidden){kdAyPen.hidden=true;return}kdAyAc();return}return _o(k,...a)}}
{const _r=renderEsc;kdAyHam=()=>{const h=kdAyPen.hidden;kdAyPen.hidden=true;_r();kdAyPen.hidden=h}}
{const _c=closeAll;closeAll=function(){const r=_c.apply(this,arguments);kdAyPen.hidden=true;kdBnPen.hidden=true;return r}}

/* ---- ses grupları: playSnd kazancı bu payla çarpılır (base_pre.js) ---- */
const kdSesTur=c=>/^(ui|coin|book|chest|pick|gem|chain|loot)/.test(c)?'arayuz':/^(sk_|ce_|ai_|bs_|fire$|spell$|magic$|shatter$)/.test(c)?'skill':/^(step_|nal_|pati|wood$|olta_)/.test(c)?'ortam':/^(swing|hit|metal|blade|stonehit|woodhit)/.test(c)?'vurus':'karakter';
kdSesPay=c=>VOL[kdSesTur(c)]??1;
for(const ad of ['tickAmb','kdRainSound'])try{const o=ad==='tickAmb'?tickAmb:kdRainSound,f=function(){const s=VOL.sfx;VOL.sfx=s*(VOL.ortam??1);try{return o.apply(this,arguments)}finally{VOL.sfx=s}};if(ad==='tickAmb')tickAmb=f;else kdRainSound=f}catch(_){}

/* ---- ekran üstü: çubuk, mini harita ---- */
const KD_MENU=[['wChar','karakter','Karakter (C)'],['wInv','canta','Envanter (I)'],['wSk','beceri','Yetenekler (L)'],['quest','gorev','Görevler (J)'],['wPet','pet','Pet (P)'],['binek','binek','Binekler (B)'],['sosyal','arkadas','Arkadaşlar ve lonca'],['guide','harita','Rehber (G)'],['esc','ayar','Menü (Esc)']];
{const n=$('#kmicro');n.innerHTML=KD_MENU.map(([w,i,t])=>'<button type="button" class="k-mic" data-mw="'+w+'" title="'+t+'" aria-label="'+t+'">'+kdSimge(i)+'</button>').join('');
 n.addEventListener('click',e=>{const w=e.target.closest('[data-mw]')?.dataset.mw;if(w!=='binek'&&w!=='sosyal')return;e.stopImmediatePropagation();if(w==='binek')kdBnAc();else document.querySelector('#kd-chat .kc-people')?.click()},true);
 $('#kbar').append(n)}
let kdMenuKey='';const kdMenuPen={wSk:()=>!$('#wChar').hidden&&kdCharTab==='skills',wChar:()=>!$('#wChar').hidden&&kdCharTab==='status',quest:()=>!$('#wChar').hidden&&kdCharTab==='quest',wInv:()=>!$('#wInv').hidden,wPet:()=>!$('#wPet').hidden,binek:()=>!kdBnPen.hidden,guide:()=>!$('#wSys').hidden&&sysKind==='guide'};
function kdMenuBoya(){const k=KD_MENU.map(([w])=>kdMenuPen[w]?.()?1:0).join('');if(k===kdMenuKey)return;kdMenuKey=k;[...$('#kmicro').children].forEach((b,i)=>b.classList.toggle('on',k[i]==='1'))}
{const mmb=(c,t,f)=>{const b=document.createElement('button');b.type='button';b.className='kd-mmd '+c;b.title=t;b.setAttribute('aria-label',t);b.onclick=e=>{e.stopPropagation();f()};$('#mm').append(b)},z=d=>{const L=[.45,.65,1,1.5,2.2],i=L.indexOf(KDMZ);KDMZ=L[Math.max(0,Math.min(L.length-1,(i<0?2:i)+d))];try{localStorage.setItem('kut_mmz',KDMZ)}catch(_){}drawMini()};
 mmb('arti','Yakınlaştır',()=>z(-1));mmb('eksi','Uzaklaştır',()=>z(1));mmb('har','Büyük harita (M)',()=>atlasOpen())}
// Grup üyeleri mini haritada açık mavi nokta; menzil dışındakiler kenarda durur.
{const o=drawMini;drawMini=function(){o.apply(this,arguments);if(!kdParty||typeof kdFast==='undefined')return;const span=(navRegion(P.x,P.z)==='yelkor'?220:230)*KDMZ;
 for(const m of kdParty.members){if(m.id===kdRoomUI.me())continue;const l=kdFast.get(m.id)?.last;if(!l)continue;const x=(l.x-P.x)*180/span,z=(l.z-P.z)*180/span,d=Math.hypot(x,z);if(d>600)continue;const k=d>80?80/d:1;mm.fillStyle='#0b1218';mm.beginPath();mm.arc(90+x*k,90+z*k,4,0,7);mm.fill();mm.fillStyle='#86c9e6';mm.beginPath();mm.arc(90+x*k,90+z*k,2.7,0,7);mm.fill()}}}

/* ---- beceri yuvası: hazır olunca kısa parlama, süren etkide ince çerçeve ---- */
const KD_SURER={fury:'fury',weaponAura:'weaponAura',blessing:'ayBlessing',guardRing:'runHalka',ates:'atesHayalet'},kdBekler=[];
const kdSurer=(i,b)=>{const f=P.fx||{};return !!(f[KD_SURER[b.t]]||b.zh==='irade'&&f.irade||b.bs==='keskin'&&f.bsKeskin||b.bs==='dehset'&&f.bsDehset||b.bs==='zirh'&&f.bsZirh)};
{const o=kdTickQuick;kdTickQuick=function(){o.apply(this,arguments);const E=$('#kslots').children;kdQuickSlots().forEach((a,i)=>{const el=E[i+1];if(!el)return;const s=a?.kind==='skill'?SKILLS()[a.id]:null,cd=s?cds[a.id]||0:0;
  if(kdBekler[i]>0&&!(cd>0)&&s){el.classList.add('kd-hazir');setTimeout(()=>el.classList.remove('kd-hazir'),420)}kdBekler[i]=cd;const on=!!s&&kdSurer(a.id,s);if(el.classList.contains('kd-surer')!==on)el.classList.toggle('kd-surer',on)});kdMenuBoya()}}

/* ---- yetenek penceresinde iki satıra sığmayan açıklama üzerine gelince tam görünür ---- */
$('#skBd').addEventListener('mousemove',e=>{const s=e.target.closest('.k-skr');if(!s||e.target.closest('button')){if(tip.classList.contains('kd-beceri'))tip.hidden=true;return}
 const h='<div class="tn">'+(s.querySelector('b')?.innerHTML||'')+'</div><p>'+(s.querySelector('p')?.innerHTML||'')+'</p>';if(tip.hidden||tipMarkup!==h){tip.innerHTML=tipMarkup=h;tip.classList.add('kd-beceri');tip.hidden=false}
 const w=$('#wChar').getBoundingClientRect(),r=tip.getBoundingClientRect(),x=w.right+40+r.width<innerWidth?w.right+40:w.left-r.width-14;tip.style.left=x/kdUi+'px';tip.style.top=Math.max(8,Math.min(innerHeight-r.height-8,e.clientY-30))/kdUi+'px'});
$('#skBd').addEventListener('mouseleave',()=>{if(tip.classList.contains('kd-beceri'))tip.hidden=true});
tipOn=(o=>function(){tip.classList.remove('kd-beceri');return o.apply(this,arguments)})(tipOn);

/* ---- eşya taşırken uygun yuva yeşil, uygunsuz yuva kırmızı ---- */
const kdTemizle=()=>{for(const e of document.querySelectorAll('.kd-iyi,.kd-kotu'))e.classList.remove('kd-iyi','kd-kotu')};
document.addEventListener('dragstart',()=>{const d=kdGearDrag;if(!d||d.slot)return;const ok=kdGearAllowed(d.it);setTimeout(()=>{for(const e of document.querySelectorAll('#wInv [data-eq]'))if(e.dataset.eq===d.it.type)e.classList.add(ok?'kd-iyi':'kd-kotu')})});
document.addEventListener('dragover',e=>{const d=kdGearDrag;if(!d)return;const el=e.target.closest?.('#wInv [data-eq]');for(const q of document.querySelectorAll('.kd-kotu'))if(q!==el&&q.dataset.eq!==d.it.type)q.classList.remove('kd-kotu');if(el&&!d.slot&&el.dataset.eq!==d.it.type)el.classList.add('kd-kotu')});
document.addEventListener('dragend',kdTemizle);document.addEventListener('drop',()=>setTimeout(kdTemizle));

/* ---- ticarette iki yanda küçük portre ---- */
{const o=kdTradeDraw;kdTradeDraw=function(){o.apply(this,arguments);const t=kdTrade;if(!t)return;[...t.w.querySelectorAll('.kd-tyan')].forEach((s,i)=>{const h=s.querySelector('h4');if(!h)return;let p;
 const c=i?kdPeers.get(t.id)?.v?.cls:P.cls,d=i?kdHudFaces.get(c):null;
 if(!i||d){p=document.createElement('canvas');p.width=p.height=d?d.width:96;const x=p.getContext('2d');d?x.putImageData(d,0,0):x.drawImage($('#kpor'),0,0,96,96)}else{p=document.createElement('i');p.style.cssText=icoPos(KD_CLS_IC[c]||'sword',34)}
 p.className='kd-tpor';const k=document.createElement('div');k.className='kd-tbas';h.before(k);k.append(p,h)})}}

/* ---- binek penceresi: gerçek model, ayrı küçük çizici; pencere kapanınca çizici de kapanır ---- */
const kdBnPen=document.createElement('div');kdBnPen.id='wBinek';kdBnPen.className='win';kdBnPen.hidden=true;
kdBnPen.innerHTML='<h3><span>Binekler</span><button class="x" aria-label="Kapat" data-close></button></h3><div class="bd"><div class="kd-bn"><div id="kdBnSol"></div><div class="kd-bn-orta"><canvas width="400" height="432"></canvas><span></span></div><div id="kdBnSag"></div></div><div class="kd-bn-raf"></div></div>';
document.body.appendChild(kdBnPen);
let kdBnId=null,kdBn=null,kdBnSira=0;
function kdBnAc(){if(!started||dead)return;if(!kdBnPen.hidden){kdBnPen.hidden=true;return}kdBnId=mount?.id||(P.mnt&&MOUNTS[P.mnt]?P.mnt:null)||Object.keys(MOUNTS).find(kdMountOwn)||Object.keys(MOUNTS)[0];kdBnPen.hidden=false;kdBnCiz();kdRaiseWindow(kdBnPen);kdBnModel()}
function kdBnCiz(){const m=MOUNTS[kdBnId];if(!m)return;const var_=kdMountOwn(kdBnId),bin=mount?.id===kdBnId,s=(t,v)=>'<h4>'+t+'</h4><p title="'+esc(String(v))+'">'+esc(String(v))+'</p>';
 $('#kdBnSol').innerHTML=s('Ad',m.n)+s('Seviye',m.lvl+'+')+s('Hareket hızı','+%'+m.spd)+s('Durum',bin?'Üzerindesin':var_?'Sende var':'Sende yok');
 $('#kdBnSag').innerHTML=s('Fiyat',fmt(m.price)+' akçe')+s('Akçen',fmt(P.gold))+'<div class="kd-bn-dug">'+(var_?'<button type="button" class="k-btn" data-bn="bin" '+(P.lvl<m.lvl?'disabled title="Seviye '+m.lvl+' gerekir"':'')+'>'+(bin?'İn':'Bin')+'</button>':'<button type="button" class="k-btn" disabled title="Ahır Ustası Gül ya da Tüccar Ayaz satar">Ahırda satılır</button>')+'<button type="button" class="k-btn" data-bn="kapat">Kapat</button></div>';
 kdBnPen.querySelector('.kd-bn-raf').innerHTML=Object.entries(MOUNTS).map(([id,q])=>'<button type="button" class="'+(id===kdBnId?'sel ':'')+(kdMountOwn(id)?'':'yok')+'" data-bnid="'+id+'" title="'+esc(q.n)+'"><img src="assets/ui/ic_mnt_'+(q.rig||id)+'.webp" alt="'+esc(q.n)+'"></button>').join('')}
kdBnPen.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.bnid){kdBnId=d.bnid;kdBnCiz();kdBnModel()}if(d.bn==='kapat')kdBnPen.hidden=true;if(d.bn==='bin'){kdMountCall(kdBnId);setTimeout(kdBnCiz,60);setTimeout(kdBnCiz,900)}});
function kdBnBirak(){kdBnSira++;const b=kdBn;kdBn=null;if(!b)return;cancelAnimationFrame(b.raf);b.obj?.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))m.dispose()});b.r.dispose();b.r.forceContextLoss();const c=b.r.domElement,y=c.cloneNode();c.replaceWith(y)}
kdBnPen.addEventListener('kdkapandi',kdBnBirak);
async function kdBnModel(){
 const yazi=kdBnPen.querySelector('.kd-bn-orta span'),D=MOUNTS[kdBnId];yazi.textContent='Yükleniyor…';
 if(!kdBn){let r;try{r=new THREE.WebGLRenderer({canvas:kdBnPen.querySelector('canvas'),alpha:true,antialias:true,powerPreference:'low-power'})}catch(_){yazi.textContent='Ön izleme açılamadı.';return}
  r.setSize(400,432,false);r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,400/432,.1,60),k=new THREE.DirectionalLight(0xffe6c4,3.6),f=new THREE.DirectionalLight(0x9db4ff,1.6);k.position.set(2.5,3.5,3);f.position.set(-3,2,-2.5);sc.add(k,f,new THREE.HemisphereLight(0xcfc6ba,0x33241b,1.5));
  const g=new THREE.Group();sc.add(g);kdBn={r,sc,cam,g,obj:null,an:null,aci:.62,raf:0,t:0};
  const c=r.domElement;let tut=null;c.addEventListener('pointerdown',e=>{tut=e.clientX;c.setPointerCapture(e.pointerId);e.stopPropagation()});c.addEventListener('pointermove',e=>{if(tut===null||!kdBn)return;kdBn.aci+=(e.clientX-tut)*.012;tut=e.clientX});c.addEventListener('pointerup',()=>{tut=null});
  const kare=t=>{const b=kdBn;if(!b)return;b.raf=requestAnimationFrame(kare);if(kdBnPen.hidden||kdBnPen.classList.contains('kd-kucuk')||t-b.t<32)return;const dt=Math.min(.1,(t-b.t)/1000);b.t=t;if(b.an)b.an.update(dt);b.g.rotation.y=b.aci;b.r.render(b.sc,b.cam)};kdBn.raf=requestAnimationFrame(kare)}
 const my=++kdBnSira,b=kdBn;let gl;try{gl=await loadChar(D.model)}catch(_){yazi.textContent='Model yüklenemedi.';return}
 if(my!==kdBnSira||kdBn!==b)return;if(b.obj){b.g.remove(b.obj);b.obj.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))m.dispose()})}
 const m=kdMountBuild(makeChar(gl,D.h,q=>q.clone()),kdBnId,D);b.obj=m.obj;b.an=m.an;m.an.lock=0;m.an.loop('idle');b.g.rotation.y=0;b.g.add(m.obj);m.obj.position.set(0,0,0);m.obj.updateMatrixWorld(true);
 const x=new THREE.Box3().setFromObject(m.obj,true),c=x.getCenter(new THREE.Vector3()),z=x.getSize(new THREE.Vector3());m.obj.position.set(-c.x,-x.min.y,-c.z);const R=Math.max(z.y*.60,Math.hypot(z.x,z.z)*.50);b.cam.position.set(0,z.y*.5+R*.42,R/Math.tan(.2269)+Math.hypot(z.x,z.z)*.35);b.cam.lookAt(0,z.y*.48,0);yazi.textContent=D.n}
addEventListener('keydown',e=>{if(e.code!=='KeyB'||e.ctrlKey||e.metaKey||e.altKey||e.repeat||!started||typing(e))return;e.preventDefault();kdBnAc()});

/* ---- bütün pencereler hazırlanır ---- */
for(const w of document.querySelectorAll?.('.win')||[])kdPenHazir(w);
kdUiUygula();
