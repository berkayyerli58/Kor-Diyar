/* =================== KULE TIRMANIŞI (304): tek ya da grup, kayıt, Kule Bekçisi ===================
   Her tırmanış ayrı bir kule kopyasıdır ve altı harflik bir kimliği vardır (P.kule.run.ins). Yaratık anahtarları bu kimliği taşır,
   böylece tek giren ile grup, ya da iki ayrı grup, aynı katta olsa bile birbirini görmez ve yaratığını bölüşmez.
   run: {ins, tip 'tek'|'grup', k: kat, s: [aşama, ölen, bitler, durum, çağrı], at: son kayıt, bas: başlangıç, dem: demirci kullanıldı, bitti}
   Grup üyeleri katın durumunu doğrudan birbirine bildirir (ki); biri üst kata çıkınca geride kalan da kısa süre sonra çıkar. */
const KU_HARF='abcdefghijkmnpqrstuvwxyz23456789',KU_ILAN=new Map(),KU_BEKCI=[6.5,KU_R-7.5],KU_TASIMA=5;
// Kat bitince üst kata çıkış süresi (sn): patron ganimeti ve 6. kattaki demirci için daha uzundur
const KU_BEKLE=k=>k===6?60:k===3?12:5;
let kuIlanT=0,kuSakT=0,kuSakK='',kuTasi=null,kuEmin='',kuBekci=null;
function kuRun(){return P?.kule?.run||null}
function kuEk(){const r=kuRun();return r?'@'+r.ins:''}
// Gerçek taş ve doğru sandık tırmanışın kimliğinden çıkar: gruptaki herkeste ve kayıttan dönünce aynıdır
function kuTurOf(k){let h=2166136261;for(const c of (kuRun()?.ins||'')+k){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>15;return (h>>>0)%1e9+1}
const kuInsOk=v=>typeof v==='string'&&/^[a-z0-9]{6}$/.test(v);
function kuRunYeni(tip,ins,k=1){const a=crypto.getRandomValues(new Uint8Array(6));return kuP().run={ins:ins||[...a].map(v=>KU_HARF[v%KU_HARF.length]).join(''),tip,k,s:null,at:Date.now(),bas:Date.now()}}
const kuHalNe=()=>KUG?[KUG.ev,KUG.n,KUG.b,KUG.as,KUG.cag]:null;
// Katın durumu kayda yazılır. yaz: diske de yaz · ara: yalnız değiştiyse ve en çok üç saniyede bir
function kuSakla(yaz,ara){const r=kuRun();if(!r||!kuOn||!KUG||KUG.k!==kuKat)return;if(ara){kuSakT-=.25;if(kuSakT>0)return;const k=kuKat+JSON.stringify(kuHalNe());if(k===kuSakK&&Date.now()-r.at<6e4)return;kuSakK=k;kuSakT=3;yaz=1}r.k=kuKat;r.s=kuHalNe();r.at=Date.now();if(yaz)save()}
function kuKayittan(k){const r=kuRun(),g=KUG;if(!r)return;if(r.k!==k){r.k=k;r.s=null}r.at=Date.now();const s=r.s;if(!Array.isArray(s)||s.length!==5||!s.every(Number.isInteger)||!KU_GOREV[k].asama[s[0]])return;
 // Patron yarım kaldıysa baştan uyanır; bitmiş katta üst kata sayım başlar
 Object.assign(g,{ev:s[0],n:s[1],b:s[2],cag:0,as:s[3]===3?3:0});if(g.as===3&&k===6)later(1.5,kuDemirciGel)}
/* ---------------- Kule Bekçisi: her katın girişinde durur, aşağı yalnız onunla inilir ---------------- */
function kuBekciKoy(){const x=kuX(kuKat)+KU_BEKCI[0],z=KU_BEKCI[1];if(!kuBekci)kuBekci=znNpcEkle({id:'kule_bekci',ku:1,guard:1,n:'Kule Bekçisi',r:'Seni aşağı indirir',x,z,f:-Math.PI/2-.35,open:()=>{NPC_OPEN=null;openSys('kuleic')}});if(!kuBekci)return;const p=walkable(x,z)?[x,z]:navNearest(x,z,8)||[x,z];[kuBekci.x,kuBekci.z]=p;kuBekci.o3.position.set(p[0],0,p[1]);kuBekci.an.c.obj.visible=true}
/* ---------------- grup ---------------- */
const kuGrupta=()=>{const me_=kdRoomUI?.me?.();return kdParty&&me_?kdParty.members.filter(m=>m.id!==me_):[]};
// Aynı tırmanıştaki arkadaşların son bildirimleri (altı saniyeden eskisi sayılmaz)
function kuEs_(ins){const L=[];for(const [id,q] of KU_ILAN){if(kdMs()-q.at>6000)KU_ILAN.delete(id);else if(q.ins===ins)L.push(q)}return L}
// Grubun şu an süren tırmanışı: en yüksek kattaki arkadaş
function kuCanli(){const U=new Set(kuGrupta().map(m=>m.id));let b=null;for(const [id,q] of KU_ILAN)if(U.has(id)&&kdMs()-q.at<=6000&&(!b||q.k>b.k))b=q;return b}
function kuEkip(){const r=kuRun();if(r?.tip!=='grup')return '';const L=kuEs_(r.ins);return (L.length?'Grup: '+L.map(q=>esc(q.ad)+(q.k!==kuKat?' ('+q.k+'. kat)':'')).join(', '):'Arkadaşın şu an kulede değil')+'<br>'}
function kuIlanEt(k,s=null){const r=kuRun();if(r?.tip==='grup'&&kdTogether()&&kdRoomId)kdNet.send(null,{t:'ki',i:r.ins,k,s,r:kdRoomId})}
kdNet.on.ki=(m,p)=>{if(!kuInsOk(m.i)||!Number.isInteger(m.k)||m.k<1||m.k>KU_KAT_SAYI||typeof m.r!=='string')return;KU_ILAN.set(m.r,{ins:m.i,k:m.k,ad:p.name,at:kdMs()});if(KU_ILAN.size>60)KU_ILAN.delete(KU_ILAN.keys().next().value);
 const r=kuRun();if(r?.tip!=='grup'||r.ins!==m.i||!kuOn||kuYukleniyor||!KUG)return;if(m.k===kuKat&&Array.isArray(m.s)&&m.s.length===5)kuBirles(m.s)};
function kuGrupTick(dt){const r=kuRun();if(r?.tip!=='grup'){kuTasi=null;return}kuIlanT-=dt;if(kuIlanT<=0){kuIlanT=1.2;kuIlanEt(kuKat,kuHalNe())}
 const q=kuEs_(r.ins).sort((a,b)=>b.k-a.k)[0];if(!q||q.k<=kuKat){kuTasi=null;return}
 if(!kuTasi||kuTasi.k!==q.k){kuTasi={k:q.k,t:KU_TASIMA};kuYaz(q.ad+' '+q.k+'. kata çıktı. '+KU_TASIMA+' saniye sonra sen de çıkacaksın.')}
 if(dead||PAUSED)return;kuTasi.t-=dt;if(kuTasi.t<=0){const k=kuTasi.k;kuTasi=null;kuGit(k)}}
// Lider başlatınca gruptakilere çağrı gider; kabul eden aynı kuleye girer
function kuCagir(){const r=kuRun();let n=0;for(const m of kuGrupta()){const a=kdNetOf(m.id);if(a){kdNet.send(a,{t:'kg',i:r.ins});n++}}log(n?'Grup arkadaşın kuleye çağrıldı.':'Grup arkadaşına ulaşılamadı. Kaya’dan sonradan katılabilir.','#95eddc')}
kdNet.on.kg=(m,p)=>{const id=kdIdOf(p);if(!started||!id||!kuInsOk(m.i)||!kuGrupta().some(q=>q.id===id))return;const r=kuRun();if(kuOn&&r?.ins===m.i)return;
 document.getElementById('kd-kule')?.remove();const w=kdEl('div','kd-kart');w.id='kd-kule';const c=kdEl('div'),t=kdEl('p'),b=kdEl('b','',p.name);t.append(b,document.createTextNode(' seni Kor Kulesi’ne çağırıyor.'+(r&&!r.bitti&&r.ins!==m.i?' Kayıtlı '+r.k+'. kat tırmanışın silinir.':'')));c.append(t);
 for(const [cap,ok] of [['Kuleye Gir',1],['Şimdi Değil',0]]){const q=kdEl('button','k-btn',cap);q.type='button';q.onclick=()=>{if(ok&&!kuKatil(m.i,1))return;w.remove()};c.append(q)}w.append(c);document.body.append(w);setTimeout(()=>w.remove(),45000);kdPing()};
function kuKatil(ins,k){if(dead||PAUSED_LD||kuYukleniyor){log('Şu an kuleye girilemez. Birazdan yeniden dene.','#ffbd84');return false}if(P.lvl<KU_GIRIS&&!kuYetki()){log('Kor Kulesi için en az Sv. '+KU_GIRIS+' gerekir.','#ffbd84');return false}
 if(kuOn)kuCik();const r=kuRun(),q=kuEs_(ins).sort((a,b)=>b.k-a.k)[0];if(r?.ins!==ins)kuRunYeni('grup',ins,q?.k||k);closeAll();return kuGit(Math.max(q?.k||k,kuRun().k))}
// Işınlanma kapısı yoktur: kat bitince sayım biter bitmez üst kata çıkılır. Yerde kalan ganimet önce çantaya alınır.
function kuYuksel(dt){const g=KUG;if(g.as!==3||kuKat>=KU_KAT_SAYI)return;g.cik=(g.cik??KU_BEKLE(kuKat))-(dead||PAUSED?0:dt);if(g.cik<=0&&!dead)kuCikUst()}
function kuCikUst(){if(!KUG||KUG.as!==3||kuKat>=KU_KAT_SAYI||dead||kuYukleniyor)return;for(const o of DROPS.slice())if(o.d&&o.x>5500){o.x=P.x;o.z=P.z;pickDrop(o)}if(!kuGit(kuKat+1))KUG.cik=1}
/* ---------------- ayrı kopyalar: başka tırmanıştaki oyuncu görünmez, olayları oynamaz ---------------- */
const kuYabanci=m=>!!(kuOn&&m?.i&&m.i!==kuRun()?.ins);
{const o=kdPublicFrame;kdPublicFrame=function(){const f=o();if(f.pose&&kuOn&&kuRun())f.pose.ins=kuRun().ins;return f}}
{const o=kdNet.send;kdNet.send=function(to,m,fast){if(kuOn&&(m?.t==='f'||m?.t==='e')&&kuRun())m.i=kuRun().ins;return o.call(kdNet,to,m,fast)}}
{const o=kdNet.on.f;kdNet.on.f=(m,p)=>{if(kuYabanci(m)){if(kdFast.has(m.r)){kdFast.delete(m.r);kdRemovePeer(m.r)}return}o(m,p);const f=kdFast.get(m.r);if(f)f.ins=m.i||''}}
{const o=kdNet.on.e;kdNet.on.e=(m,p)=>{if(!kuYabanci(m))o(m,p)}}
{const o=kdGoPeer;kdGoPeer=async function(id){const s=kdPeerSpot(id);if(!(s?.x>5500))return o(id);const k=kuOf(s.x),ins=kdFast.get(id)?.ins;if(kuHere()&&k===kuKat&&ins===kuRun()?.ins){const p=navNearest(s.x+1.6,s.z+1,6);if(p){P.x=p[0];P.z=p[1]}return}if(!kuYetki()&&ins!==kuRun()?.ins){log('Kuleye Zindan Bekçisi Kaya ile girilir.','#ffbd84');return}if(kuInsOk(ins))kuKatil(ins,k)}}
/* ---------------- pencereler ---------------- */
{const s=document.createElement('style');s.textContent='.ku-sec{display:grid;grid-template-columns:1fr auto;gap:4px 14px;align-items:center;padding:11px 10px;border:1px solid #6d4a2a;background:#140e0a99;margin:0 0 8px}.ku-sec b{display:block;font:600 16px KCinzel,Georgia,serif;color:#ffc585}.ku-sec small{display:block;color:#bda98a;margin-top:2px}.ku-sec .mb{min-width:118px}.ku-sec.one{border-color:#c07a35;background:#2a170b99}#kd-kule p{max-width:330px}';document.head.appendChild(s)}
const kuSat=(ad,alt,veri,yazi,one)=>'<div class="ku-sec'+(one?' one':'')+'"><span><b>'+ad+'</b><small>'+alt+'</small></span>'+(veri?'<button class="mb" data-ku="'+veri+'">'+(kuEmin===veri?'Evet, baştan':yazi)+'</button>':'<span></span>')+'</div>';
function kuPencere(){const q=kuP(),r=kuRun(),var_=r&&!r.bitti,C=kuCanli(),U=kuGrupta(),sil=var_?' <br>Kayıtlı '+r.k+'. kat tırmanışın silinir.':'',sv=P.lvl<KU_GIRIS&&!kuYetki();
 let h='<p class="note">“Dokuz kat var. Yukarı her kat kendi sınavını verir; aşağı yalnız bekçiler indirir.”</p>'+(q.fetih?'<p>Kuleyi '+q.fetih+' kez fethettin.</p>':'');
 if(sv)h+='<p>Kuleye girmek için Sv. '+KU_GIRIS+' gerekir.</p>';
 else{if(var_){const a=r.tip==='grup'?kuEs_(r.ins)[0]:null;h+=kuSat('Kaldığın Yerden Devam Et',(r.tip==='grup'?'Grup tırmanışı':'Tek tırmanış')+' · '+r.k+'. kat · '+esc(KU_KATLAR[r.k][0])+(a?'<br>'+esc(a.ad)+' şu an '+a.k+'. katta, yanına çıkarsın.':''),'devam:1','Devam Et',1)}
  const L=kdParty&&kdParty.leader===kdRoomUI?.me?.(),lid=kdParty?.members.find(m=>m.id===kdParty.leader)?.name||'lider';
  if(C&&C.ins!==r?.ins)h+=kuSat('Kuleye Grup ile Giriş Yap',esc(C.ad)+' şu an '+C.k+'. katta. Yanına çıkarsın.'+sil,'katil:'+C.ins,'Gruba Katıl',1);
  else if(!U.length)h+=kuSat('Kuleye Grup ile Giriş Yap','Önce bir oyuncuyu grubuna al: oyuncuya tıkla, “Grup” de.');
  else if(!kdTogether())h+=kuSat('Kuleye Grup ile Giriş Yap','Grup arkadaşına bağlantı kurulamadı.');
  else if(!(C&&C.ins===r?.ins))h+=L?kuSat('Kuleye Grup ile Giriş Yap',U.map(m=>esc(m.name)).join(', ')+' ile girersin. Arkadaşına çağrı gider.'+sil,'grup:1','Grup ile Gir'):kuSat('Kuleye Grup ile Giriş Yap','Kuleyi grubun lideri başlatır: '+esc(lid)+'. O girince sana çağrı gelir.');
  h+=kuSat('Kuleye Tek Giriş Yap','Kule yalnız sana açılır, içeride başka oyuncu olmaz.'+sil,'tek:1','Tek Gir')}
 if(kuYetki())h+='<p class="note">Yetkili: kat seç</p><p>'+KU_KATLAR.slice(1).map((_,i)=>'<button class="mb sm" data-ku="kat:'+(i+1)+'">'+(i+1)+'</button> ').join('')+'</p>';
 h+='<p class="note">Sv. 40–66 · 3, 6 ve 9. katta patron bekler. Kapanma ya da kopma olursa bulunduğun kat kayıtlı kalır.</p><h4>Kule Özü takası · elinde '+kuOz()+'</h4>'+KU_TAKAS.map(([id,f,n],i)=>'<div class="ku-tk"><span>'+kuSimge(id)+esc(MATDEF[id]?.n||id)+(n>1?' ×'+n:'')+'</span><button class="mb sm" data-ku="tak:'+i+'" '+(kuOz()>=f?'':'disabled')+'>'+f+' Kule Özü</button></div>').join('');return h}
function kuIcPencere(){const r=kuRun();return '<p class="note">'+(r?.bitti?'“Kor Yürek söndü… Bunu görecek kadar yaşayacağımı sanmazdım. Gel, seni indireyim.”':'“Bu katın işini bitir, kule seni kendi yukarı alır. Aşağı inmek istersen yolu ben bilirim.”')+'</p>'+kuSat('Kuleden İn',r?.bitti?'Yelkor’a, Kaya’nın yanına dönersin.':'Yelkor’a dönersin. '+kuKat+'. kat kayıtlı kalır, Kaya’dan kaldığın yerden devam edersin.'+(r?.tip==='grup'?' Arkadaşın tırmanmaya devam edebilir.':''),'in:1','Aşağı İn',1)}
function kuSecenek(k,v){if(k==='ust'){closeAll();kuCikUst();return}if(k==='in'){if(!kuBekci||d2(kuBekci)>9)return;closeAll();kuCik();return}
 if(kuOn)return;if(!inSafe()&&!kuYetki())return log('Kuleye girmek için köyün güvenli alanına dön.','#ffbd84');const r=kuRun(),var_=r&&!r.bitti,anahtar=k+':'+v;
 if(var_&&['tek','grup','katil'].includes(k)&&kuEmin!==anahtar){kuEmin=anahtar;renderSysBody();later(6,()=>{if(kuEmin===anahtar){kuEmin='';if(!$('#wSys').hidden&&sysKind==='kule')renderSysBody()}});return}kuEmin='';
 if(k==='devam'){if(!var_)return;closeAll();const q=r.tip==='grup'?kuEs_(r.ins).sort((a,b)=>b.k-a.k)[0]:null;kuGit(Math.max(r.k,q?.k||1))}
 else if(k==='tek'){kuRunYeni('tek');closeAll();kuGit(1)}
 else if(k==='grup'){if(!kuGrupta().length||kdParty.leader!==kdRoomUI.me()||!kdTogether())return renderSysBody();kuRunYeni('grup');closeAll();if(kuGit(1))kuCagir()}
 else if(k==='katil'){if(kuInsOk(v))kuKatil(v,1)}
 else if(k==='kat'&&kuYetki()){kuRunYeni('tek','',clamp(+v|0,1,9));closeAll();kuGit(+v)}}
window.__kos304={yenile:()=>kdReloadHere(),run:kuRun,yeni:kuRunYeni,ilan:()=>[...KU_ILAN],mesaj:(t,m,p)=>kdNet.on[t](m,p),hal:kuHalNe,pencere:kuPencere,sec:kuSecenek,cik:kuCik,ic:kuIcPencere,sakla:kuSakla,bekci:()=>kuBekci&&[kuBekci.x-kuX(kuKat),kuBekci.z]};
