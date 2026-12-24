/* Telefon sürümü: aynı oyun, dokunmatik kontrol. Telefon odaya bilgisayardaki oyunun gösterdiği karekodla girer.
   Karekod oda anahtarını ve bu bilgisayara özel aktarım kodunu taşır; ikisi de depoda durmaz, adresin # kısmı sunucuya gitmez. */
const KD_TEL_ADRES='https://berkayyerli58.github.io/Kor-Diyar/';
const kdTelKod={
 yaz:(k,j)=>btoa(JSON.stringify({k,j})).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),
 oku(s){try{const m=/(?:#t=|^)([\w-]{40,})\s*$/.exec(String(s).trim()),o=JSON.parse(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')));return typeof o.k==='string'&&o.k.length>=16&&/^[0-9a-f]{32}$/.test(o.j)?{k:o.k,j:o.j}:null}catch(_){return null}}
};
/* ---- karakter aktarımı: yalnız eşleşen telefon ile bilgisayar arasında, ayrı şifreli kanal ---- */
async function kdTelKanal(jeton,yan,al){
 const te=new TextEncoder(),td=new TextDecoder(),dig=s=>crypto.subtle.digest('SHA-256',te.encode(s+jeton)),
  key=await crypto.subtle.importKey('raw',await dig('kd-tel|'),'AES-GCM',false,['encrypt','decrypt']),
  konu='kordiyar/tel/'+[...new Uint8Array(await dig('konu|'))].slice(0,14).map(b=>b.toString(16).padStart(2,'0')).join(''),bek=new Map(),bitti=new Set();
 const akis=async(b,T)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(T)).arrayBuffer());
 async function gelen(u){
  if(u.length<13)return;const id=[...u.slice(0,8)].join(),i=u[8]*256+u[9],n=u[10]*256+u[11];if(!n||n>200||i>=n||bitti.has(id))return;
  let p=bek.get(id);if(!p){if(bek.size>20)bek.clear();bek.set(id,p=[])}p[i]=u.slice(12);let var_=0;for(let k=0;k<n;k++)if(p[k])var_++;if(var_<n)return;bek.delete(id);bitti.add(id);
  try{const tam=new Uint8Array(await new Blob(p).arrayBuffer()),acik=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:tam.slice(0,12)},key,tam.slice(12))),
    o=JSON.parse(td.decode(acik[0]?await akis(acik.slice(1),new DecompressionStream('deflate')):acik.slice(1)));
   // Kanalı dinleyen biri eski paketi yeniden oynatamaz.
   if(o.yan===yan||Math.abs(Date.now()-o.ts)>600000)return;al(o)}catch(_){}}
 const R=KD_RELAYS.map(u=>kdMqtt(u,konu,gelen));
 return {get acik(){return R.some(r=>r.up)},kapat(){R.forEach(r=>r.close())},async yolla(o){
  const ham=te.encode(JSON.stringify({...o,yan,ts:Date.now()})),sik=typeof CompressionStream==='function',ic=sik?await akis(ham,new CompressionStream('deflate')):ham,a=new Uint8Array(ic.length+1);a[0]=sik?1:0;a.set(ic,1);
  const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,a)),tam=new Uint8Array(12+c.length);tam.set(iv);tam.set(c,12);
  const id=crypto.getRandomValues(new Uint8Array(8)),B=40000,n=Math.ceil(tam.length/B);let ok=false;
  for(let i=0;i<n;i++){const d=tam.slice(i*B,i*B+B),u=new Uint8Array(12+d.length);u.set(id);u[8]=i>>8;u[9]=i&255;u[10]=n>>8;u[11]=n&255;u.set(d,12);for(const r of R)ok=r.send(u)||ok;if(n>1)await new Promise(r=>setTimeout(r,60))}
  return ok}};
}
const kdTelOzet=u=>[0,1,2,3,4].map(s=>{const p=ls(charKey(u,s));return p?{s,ad:String(p.name),lvl:p.lvl|0,sure:Math.round(p.play||0)}:null}).filter(Boolean);
function kdTelPaket(u){const c={};for(let s=0;s<5;s++){const v=localStorage.getItem(charKey(u,s));if(v)c[s]=v}return {u,hesap:accDB().users[u],c}}
function kdTelUygula(p){
 if(!p||!/^[\wçğıöşüÇĞİÖŞÜ.\-]{3,20}$/.test(p.u)||!p.hesap?.salt||!p.hesap?.hash||typeof p.c!=='object')return false;
 const yeni=Object.entries(p.c).filter(([s,v])=>/^[0-4]$/.test(s)&&typeof v==='string');for(const [,v] of yeni){const q=JSON.parse(v);if(!q||typeof q!=='object'||!CLASSES[q.cls||'war']||!(q.lvl>=1&&q.lvl<=MAXLV))return false}
 if(!yeni.length)return false;const db=accDB();
 if(db.users[p.u])try{localStorage.setItem('kut_tel_yedek',JSON.stringify(kdTelPaket(p.u)))}catch(_){return false}
 // Karşıda olmayan yuva silinmez; yalnız gelen karakterler değişir.
 for(const [s,v] of yeni){localStorage.setItem(charKey(p.u,s),v);if(localStorage.getItem(charKey(p.u,s))!==v)return false}
 db.users[p.u]=p.hesap;db.last=p.u;accSave(db);return true;
}
const kdTelSatir=(ad,l)=>'<p><b>'+ad+'</b><br>'+(l.length?l.map(c=>esc(c.ad)+' · Sv. '+c.lvl+' · '+fmtTime(c.sure)).join('<br>'):'Karakter yok')+'</p>';
/* ---- bilgisayar tarafı ---- */
let kdTelPc=null;
async function kdTelDinle(){
 const j=ls('kd_tel_jeton');if(KD_TEL||kdTelPc||typeof j!=='string'||!await kdNet.config())return;
 kdTelPc=await kdTelKanal(j,'pc',o=>{const u=ACC.user||accDB().last,cev=x=>kdTelPc.yolla({...x,no:o.no});
  if(o.t==='bak')cev({t:'ozet',u,l:u?kdTelOzet(u):[],oyunda:started});
  else if(o.t==='al'){if(!u||!accDB().users[u])return cev({t:'hata',d:'Bilgisayarda açık hesap yok.'});if(started)save();cev({t:'hesap',p:kdTelPaket(u)})}
  else if(o.t==='ver'){if(started)return cev({t:'hata',d:'Bilgisayardaki oyun açık. Önce karakter seçimine dön.'});let ok=false;try{ok=kdTelUygula(o.p)}catch(_){}
   if(ok){if(ACC.user===o.p.u)showMenu('select');try{kdBackup()}catch(_){}}cev(ok?{t:'tamam'}:{t:'hata',d:'Karakterler bilgisayara yazılamadı.'})}});
}
async function kdTelPanel(){
 const cfg=await kdNet.config();if(!cfg?.key){kdBilgi('<p>Oda anahtarı bulunamadı. Oyunu KorDiyar.exe ile açman gerekiyor.</p>','Telefonu Bağla');return}
 let j=ls('kd_tel_jeton');if(typeof j!=='string'){j=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');ls('kd_tel_jeton',j)}
 kdTelDinle();const q=qrcode(0,'M');q.addData(KD_TEL_ADRES+'#t='+kdTelKod.yaz(cfg.key,j));q.make();
 const d=kdBilgi('<div class="kt-qr">'+q.createSvgTag({cellSize:4,margin:4,scalable:true})+'</div><p>iPhone kamerasını karekoda tut ve çıkan bağlantıya dokun.</p><p class="k-note">Bu kod odana ve karakterlerine erişim verir. Kimseyle paylaşma.</p><button type="button" class="k-btn" data-kt-kes>Eski telefonların bağını kes</button>','Telefonu Bağla','');
 d.querySelector('[data-kt-kes]').onclick=()=>{ls('kd_tel_jeton',[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join(''));kdTelPc?.kapat();kdTelPc=null;kdTelPanel()};
}
if(!KD_TEL&&typeof document!=='undefined'){
 const o=escItems;escItems=function(){const L=o();L.splice(5,0,['telefon','keys','Telefonu Bağla']);return L};
 ESC.addEventListener('click',e=>{if(e.target.closest('[data-esc="telefon"]')){e.stopImmediatePropagation();escClose();kdTelPanel()}},true);
 setTimeout(kdTelDinle,6000);
}
/* ---- telefon tarafı ---- */
if(KD_TEL&&typeof document!=='undefined'){
 document.documentElement.classList.add('kd-tel');
 const kurulu=navigator.standalone===true||matchMedia('(display-mode:standalone)').matches,ios=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel';
 const T=document.createElement('div');T.id='kt';T.hidden=true;T.innerHTML='<div id="ktJoy"><i id="ktTaban"><b id="ktTop"></b></i></div><div id="ktTus"><button data-kt="hedef">Hedef</button><button data-kt="topla">Topla</button><button data-kt="konus">Konuş</button><button data-kt="binek">Binek</button><button data-kt="vur" class="vur">Saldır</button></div><button id="ktSoh">Sohbet</button>';
 document.body.appendChild(T);const Y=document.createElement('div');Y.id='ktYan';Y.innerHTML='<b>Telefonu yan çevir</b><span>Kor Diyar yatay ekranda oynanır.</span>';document.body.appendChild(Y);
 T.querySelector('#ktSoh').addEventListener('click',()=>document.documentElement.classList.toggle('kt-sohbet'));
 // Hareket çubuğu: parmağın değdiği yer merkez olur, hafif itiş yürütür.
 const J=T.querySelector('#ktJoy'),B=T.querySelector('#ktTaban'),K=T.querySelector('#ktTop');let jp=null,jx=0,jy=0;
 const birak=()=>{jp=null;KD_YON=null;keys.ShiftLeft=false;B.style.transform='';K.style.transform='';B.classList.remove('on')};
 const cek=e=>{let x=e.clientX-jx,y=e.clientY-jy;const d=Math.hypot(x,y),m=Math.min(70,d);if(d>1){x*=m/d;y*=m/d}K.style.transform=`translate(${x}px,${y}px)`;if(d<12){KD_YON=null;return}if(!KD_YON)cancelCmd();KD_YON=[x/m,-y/m];keys.ShiftLeft=d<34};
 J.addEventListener('pointerdown',e=>{if(jp!==null)return;jp=e.pointerId;const r=B.getBoundingClientRect(),h=J.getBoundingClientRect();jx=clamp(e.clientX,h.left+80,h.right-80);jy=clamp(e.clientY,h.top+80,h.bottom-80);B.style.transform=`translate(${jx-r.left-r.width/2}px,${jy-r.top-r.height/2}px)`;B.classList.add('on');try{J.setPointerCapture(e.pointerId)}catch(_){}cek(e)});
 J.addEventListener('pointermove',e=>{if(e.pointerId===jp)cek(e)});for(const n of ['pointerup','pointercancel','lostpointercapture'])J.addEventListener(n,e=>{if(e.pointerId===jp)birak()});
 // Kamera: boş alanda tek parmak çevirir, iki parmak yakınlaştırır.
 const P2=new Map();let ara=0;
 cv.addEventListener('pointerdown',e=>{if(P2.size>1)P2.clear();P2.set(e.pointerId,[e.clientX,e.clientY]);ara=0});
 cv.addEventListener('pointermove',e=>{const o=P2.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];P2.set(e.pointerId,[e.clientX,e.clientY]);
  if(P2.size===1){if(drag&&drag.moved>5){MDX+=dx*.8;MDY+=dy*.8}return}
  const [a,b]=[...P2.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(drag)drag.moved=99;if(ara)distT=clamp(distT*ara/Math.max(20,d),3.5,32);ara=d});
 for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>{P2.delete(e.pointerId);ara=0;if(drag&&n==='pointercancel')drag=null});
 // Saldır: menzildeyse vurur, uzaktaysa hedefe yürüyüp vurur.
 let vur=null,sayac=null;const saldir=()=>{if(!started||dead||PAUSED)return;let t=target&&!target.dead&&d2(target)<30?target:null;t??=nearestAuto(isRanged()?atkRange(null)+1:12);
  if(t&&d2(t)>atkRange(t)&&!KD_YON){keys.Space=false;if(CMD?.k!=='attack'||CMD.e!==t)cmdAttack(t)}else{if(t&&!target)setTarget(t);if(!keys.Space)kdQueueFanAttack();keys.Space=true}};
 const vurBirak=()=>{vur=null;clearInterval(sayac);keys.Space=false;T.querySelector('.vur').classList.remove('on')};
 T.querySelector('#ktTus').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-kt]');if(!b||!started||dead)return;e.preventDefault();const k=b.dataset.kt;
  if(k==='vur'){if(vur!==null)return;if(kdBlkTus())return;vur=e.pointerId;b.classList.add('on');try{b.setPointerCapture(vur)}catch(_){}saldir();sayac=setInterval(saldir,140)}
  else if(k==='hedef')tabTarget();else if(k==='topla')pickNear();else if(k==='konus')talkNear();else if(k==='binek')mountSoon()});
 for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===vur)vurBirak()});
 // Yetenek yuvaları parmak değdiği anda çalışır.
 $('#kslots').addEventListener('pointerdown',e=>{const s=e.target.closest('[data-qslot]');if(!s)return;e.preventDefault();if(sec&&anyWinOpen()){kdQuickAssign(+s.dataset.qslot,sec);sec=null}else kdQuickUse(+s.dataset.qslot)});
 $('#kslots').addEventListener('click',e=>{e.stopImmediatePropagation()},true);
 // Çanta ve pencereler: bir dokunuş seçer, çift dokunuş kuşanır / kullanır (bilgisayardaki sağ tık).
 const OGE='#wInv [data-i],#wInv [data-eq],#wInv [data-kd-stack],#wPet [data-petsel],.kd-dk [data-kd-buy],.kd-dk [data-kd-sellask]';let son=null,sonT=0,sec=null;
 document.addEventListener('click',e=>{const el=e.target.closest?.(OGE);if(!el){son=null;return}const k=JSON.stringify(el.dataset),t=performance.now();
  if(k===son&&t-sonT<420){son=null;e.stopImmediatePropagation();$('#tip').hidden=true;el.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,button:2,clientX:e.clientX,clientY:e.clientY}))}else{son=k;sonT=t}},true);
 document.addEventListener('dblclick',e=>{if(e.isTrusted){e.preventDefault();e.stopImmediatePropagation()}},true);
 // Kısayol: önce yeteneğe ya da iksire dokun, sonra alttaki yuvaya.
 document.addEventListener('click',e=>{const el=e.target.closest?.('[data-kd-skill],#wInv [data-kd-stack]');if(!el)return;const d=el.dataset;sec=d.kdSkill!==undefined?(skOpen(+d.kdSkill)?{kind:'skill',id:+d.kdSkill}:null):kdHotDrink(d.kdStack)?{kind:'pot',id:d.kdStack}:null;if(sec)log('Şimdi alttaki kısayol yuvasına dokun.','#f0d9a8')});
 for(const n of ['gesturestart','contextmenu'])document.addEventListener(n,e=>e.preventDefault());
 document.addEventListener('visibilitychange',()=>{if(document.hidden){birak();vurBirak();if(started)save()}});
 {const u=update;update=function(dt){T.hidden=!started||dead||PAUSED||anyWinOpen();if(T.hidden&&(jp!==null||vur!==null)){birak();vurBirak()}u(dt)}}
 // Ekran kapanmasın.
 let kilit=null;const uyanik=async()=>{try{if(started&&!kilit&&navigator.wakeLock){kilit=await navigator.wakeLock.request('screen');kilit.addEventListener('release',()=>kilit=null)}}catch(_){}};addEventListener('pointerup',uyanik);

 /* eşleşme ve aktarım */
 const kod=kdTelKod.oku(location.hash);if(kod){ls('kd_tel',kod);if(kurulu)history.replaceState(null,'',location.pathname+location.search)}
 let kanal=null,no=0;const bek=new Map();
 const sor=async(o,ms=20000)=>{const t=ls('kd_tel');if(!t)throw Error('Önce telefonu bilgisayara bağla.');
  kanal??=await kdTelKanal(t.j,'tel',m=>{const f=bek.get(m.no);if(f){bek.delete(m.no);f(m)}});for(let i=0;i<40&&!kanal.acik;i++)await new Promise(r=>setTimeout(r,250));if(!kanal.acik)throw Error('Bağlantı kurulamadı. İnterneti kontrol et.');
  const n=Date.now()+'-'+(++no),c=await new Promise((ok,hata)=>{const z=setTimeout(()=>{bek.delete(n);hata(Error('Bilgisayar yanıt vermedi. Bilgisayarda oyun açık olmalı.'))},ms);bek.set(n,m=>{clearTimeout(z);ok(m)});kanal.yolla({...o,no:n})});
  if(c.t==='hata')throw Error(c.d);return c};
 const haber=(t,d)=>kdBilgi('<p>'+esc(d)+'</p>',t);
 async function al(b){b.disabled=true;b.textContent='Bağlanıyor…';try{const o=await sor({t:'bak'});if(!o.u||!o.l.length)throw Error('Bilgisayarda karakter bulunamadı.');const bu=accDB().users[o.u]?kdTelOzet(o.u):[];
   kdSor({baslik:'Bilgisayardan Al',evet:'Al',hayir:'Vazgeç',html:kdTelSatir('Bilgisayar',o.l)+kdTelSatir('Bu telefon',bu)+'<p class="k-note">Telefondaki aynı karakterlerin üstüne yazılır.</p>',ok:async()=>{try{const c=await sor({t:'al'},40000);if(!kdTelUygula(c.p))throw Error('Karakterler telefona yazılamadı.');const db=accDB();db.remember=c.p.u;accSave(db);ACC.user=c.p.u;selSlot=Math.max(0,slotsOf(c.p.u).findIndex(x=>x));showMenu('select')}catch(x){haber('Aktarım',x.message)}}})
  }catch(x){haber('Aktarım',x.message)}finally{renderMenu()}}
 async function ver(b){b.disabled=true;b.textContent='Bağlanıyor…';try{const u=ACC.user,o=await sor({t:'bak'}),bu=kdTelOzet(u);if(!bu.length)throw Error('Gönderilecek karakter yok.');if(o.oyunda)throw Error('Bilgisayardaki oyun açık. Önce karakter seçimine dön.');
   const geri=o.u===u&&o.l.some(p=>{const t=bu.find(q=>q.s===p.s);return t&&t.sure<p.sure});
   kdSor({baslik:'Bilgisayara Gönder',evet:'Gönder',hayir:'Vazgeç',html:kdTelSatir('Bu telefon',bu)+kdTelSatir('Bilgisayar',o.u===u?o.l:[])+(geri?'<p class="k-note k-red">Bilgisayardaki karakter daha uzun oynanmış. Gönderirsen o ilerleme gider.</p>':'<p class="k-note">Bilgisayardaki aynı karakterlerin üstüne yazılır.</p>'),ok:async()=>{try{await sor({t:'ver',p:kdTelPaket(u)},40000);haber('Aktarım','Karakterlerin bilgisayara gönderildi.')}catch(x){haber('Aktarım',x.message)}}})
  }catch(x){haber('Aktarım',x.message)}finally{renderMenu()}}
 {const r=renderMenu;renderMenu=function(){r();if(!['login','register','select'].includes(menuMode))return;const bag=ls('kd_tel'),d=document.createElement('div');d.className='kt-bag';
  d.innerHTML=(bag?'<button class="mb" data-kt-al>Bilgisayardaki karakterleri al</button>'+(menuMode==='select'?'<button class="mb" data-kt-ver>Bilgisayara gönder</button>':''):'<span>Bilgisayardaki oyunda <b>Esc › Telefonu Bağla</b> karekodunu okut.</span><button class="mb" data-kt-yapistir>Kodu yapıştır</button>')
   +(ios&&!kurulu&&bag?'<span>Uygulama gibi açmak için: <b>Paylaş › Ana Ekrana Ekle</b>.</span><button class="mb" data-kt-kopya>Kodu kopyala</button>':'');MENU.appendChild(d)}}
 MENU.addEventListener('click',async e=>{const b=e.target.closest('[data-kt-al],[data-kt-ver],[data-kt-yapistir],[data-kt-kopya]');if(!b)return;const d=b.dataset;
  if('ktAl' in d)al(b);else if('ktVer' in d)ver(b);
  else if('ktKopya' in d){const t=ls('kd_tel');try{await navigator.clipboard.writeText(kdTelKod.yaz(t.k,t.j));b.textContent='Kopyalandı'}catch(_){b.textContent='Kopyalanamadı'}}
  else{let s='';try{s=await navigator.clipboard.readText()}catch(_){}const k=kdTelKod.oku(s);if(k){ls('kd_tel',k);location.reload()}else haber('Telefonu Bağla','Panoda geçerli bir bağlantı kodu yok.')}});
 if(!MENU.hidden&&!started)renderMenu();
}
if(typeof window!=='undefined'&&/^(localhost|127\.)/.test(location.hostname))window.__telPanel=()=>kdTelPanel();
