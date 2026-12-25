/* Hesabı başka bilgisayara taşıma.
   Hesaplar sunucuda değil, bilgisayarda durur. Aynı kullanıcı adı ve şifreyle başka bilgisayarda giriş yapılınca hesap,
   oyunu açık olan öteki bilgisayardan şifreli kanalla gelir. Kanalın anahtarı oda anahtarı + ad + şifreden türetilir;
   şifre hiçbir yere yazılmaz ve gönderilmez. Öteki bilgisayar kapalıysa aynı paket dosyayla taşınır. */
async function kdHesKanal(jeton,yan,al){
 const te=new TextEncoder(),td=new TextDecoder(),dig=s=>crypto.subtle.digest('SHA-256',te.encode(s+jeton)),
  key=await crypto.subtle.importKey('raw',await dig('kd-hesap|'),'AES-GCM',false,['encrypt','decrypt']),
  konu='kordiyar/hesap/'+[...new Uint8Array(await dig('konu|'))].slice(0,14).map(b=>b.toString(16).padStart(2,'0')).join(''),bek=new Map(),bitti=new Set();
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
const kdHesOzet=u=>[0,1,2,3,4].map(s=>{const p=ls(charKey(u,s));return p?{s,ad:String(p.name),lvl:p.lvl|0,sure:Math.round(p.play||0)}:null}).filter(Boolean);
function kdHesPaket(u){const c={};for(let s=0;s<5;s++){const v=localStorage.getItem(charKey(u,s));if(v)c[s]=v}return {u,hesap:accDB().users[u],c}}
function kdHesUygula(p){
 if(!p||!/^[\wçğıöşüÇĞİÖŞÜ.\-]{3,20}$/.test(p.u)||!p.hesap?.salt||!p.hesap?.hash||typeof p.c!=='object')return false;
 const yeni=Object.entries(p.c).filter(([s,v])=>/^[0-4]$/.test(s)&&typeof v==='string');for(const [,v] of yeni){const q=JSON.parse(v);if(!q||typeof q!=='object'||!CLASSES[q.cls||'war']||!(q.lvl>=1&&q.lvl<=MAXLV))return false}
 if(!yeni.length)return false;const db=accDB();
 if(db.users[p.u])try{localStorage.setItem('kut_hesap_yedek',JSON.stringify(kdHesPaket(p.u)))}catch(_){return false}
 // Karşıda olmayan yuva silinmez; yalnız gelen karakterler değişir.
 for(const [s,v] of yeni){localStorage.setItem(charKey(p.u,s),v);if(localStorage.getItem(charKey(p.u,s))!==v)return false}
 db.users[p.u]=p.hesap;db.last=p.u;accSave(db);return true;
}
const kdHesSatir=(ad,l)=>'<p><b>'+ad+'</b><br>'+(l.length?l.map(c=>esc(c.ad)+' · Sv. '+c.lvl+' · '+fmtTime(c.sure)).join('<br>'):'Karakter yok')+'</p>';

async function kdHesJeton(u,pw){const c=await kdNet.config();return c?.key?(await pwHash(pw,'kd-hesap|'+u+'|'+c.key,600000)).slice(0,32):null}
const KD_HES_YAN=b2h(crypto.getRandomValues(new Uint8Array(6)));let kdHesAcik=null,kdHesNo=0;const kdHesBek=new Map();
// Bu bilgisayarda açık olan hesap, aynı şifreyi bilen öteki bilgisayara cevap verir.
async function kdHesDinle(u,j){
 if(kdHesAcik?.u===u&&kdHesAcik.j===j)return kdHesAcik.k;kdHesAcik?.k.kapat();kdHesAcik=null;
 const k=await kdHesKanal(j,KD_HES_YAN,o=>{
  if(o.t==='bak'||o.t==='al'){if(ACC.user!==u||!accDB().users[u])return;if(started)save();const l=kdHesOzet(u);if(!l.length)return;k.yolla(o.t==='bak'?{t:'ozet',no:o.no,l,oyunda:started}:{t:'hesap',no:o.no,p:kdHesPaket(u)})}
  else{const f=kdHesBek.get(o.no);if(f){kdHesBek.delete(o.no);f(o)}}});
 kdHesAcik={u,j,k};return k;
}
async function kdHesSor(k,t,ms){for(let i=0;i<32&&!k.acik;i++)await new Promise(r=>setTimeout(r,250));if(!k.acik)throw Error('Bağlantı kurulamadı. İnterneti kontrol et.');
 const no=KD_HES_YAN+(++kdHesNo);return new Promise((ok,red)=>{const g=setInterval(()=>k.yolla({t,no}),t==='bak'?3000:15000),z=setTimeout(()=>{clearInterval(g);kdHesBek.delete(no);red(Error('Öteki bilgisayardan yanıt gelmedi. Orada oyun açık olmalı ve bu hesaba giriş yapılmış olmalı.'))},ms);
  kdHesBek.set(no,m=>{clearInterval(g);clearTimeout(z);ok(m)});k.yolla({t,no})})}
function kdHesGir(u){const db=accDB();db.last=u;accSave(db);ACC.user=u;selSlot=Math.max(0,slotsOf(u).findIndex(x=>x));showMenu('select');try{kdBackup()}catch(_){}}
async function kdHesAl(u,k,sonra){
 const o=await kdHesSor(k,'bak',15000),bu=accDB().users[u]?kdHesOzet(u):[],geri=bu.some(p=>{const q=o.l.find(x=>x.s===p.s);return q&&q.sure<p.sure});
 kdSor({baslik:'Hesabı Buraya Al',evet:'Al',hayir:'Vazgeç',html:kdHesSatir('Öteki bilgisayar',o.l)+kdHesSatir('Bu bilgisayar',bu)+(geri?'<p class="kd-sor-hata">Bu bilgisayardaki karakter daha uzun oynanmış. Alırsan o ilerleme gider.</p>':'')+(o.oyunda?'<p class="kd-kucuk">Öteki bilgisayarda karakter şu an oyunda. Aynı karakteri iki yerde birden oynama, ilerlemeler birleşmez.</p>':''),
  ok:async()=>{try{const c=await kdHesSor(k,'al',45000);if(c.p?.u!==u||!kdHesUygula(c.p))throw Error('Karakterler bu bilgisayara yazılamadı.');sonra()}catch(x){kdBilgi('<p>'+esc(x.message)+'</p>','Hesap Taşıma')}}});
}
// Giriş: şifre doğruysa kanal açılır; hesap burada yoksa öteki bilgisayarda aranır.
{const o=accSubmit;accSubmit=async function(){
 const kayit=menuMode==='register',u=($('#aU')?.value||'').trim(),pw=$('#aP')?.value||'',hatirla=!!$('#aR')?.checked,var_=!!accDB().users[u];
 if(!kayit&&!var_&&pw.length>=4&&/^[\wçğıöşüÇĞİÖŞÜ.\-]{3,20}$/.test(u)){const m=$('#aMsg');m.textContent='Bu hesap burada yok. Öteki bilgisayarda aranıyor…';
  try{const j=await kdHesJeton(u,pw);if(!j)throw Error('Kullanıcı bulunamadı.');const k=await kdHesDinle(u,j);await kdHesAl(u,k,()=>{const t=ls('kd_hesap_tasi')||{};t[u]=j;ls('kd_hesap_tasi',t);const db=accDB();db.remember=hatirla?u:null;accSave(db);kdHesGir(u)});m.textContent=''}
  catch(x){m.textContent=x.message}return}
 await o();
 if(ACC.user===u&&accDB().users[u])try{const j=await kdHesJeton(u,pw);if(j){const t=ls('kd_hesap_tasi')||{};t[u]=j;ls('kd_hesap_tasi',t);await kdHesDinle(u,j);if(menuMode==='select'&&!started)renderMenu()}}catch(_){}
}}
function kdHesDosyaYaz(){const u=ACC.user,b=new Blob([JSON.stringify({kd:'hesap',v:1,p:kdHesPaket(u)})],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='KorDiyar-'+u+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000)}
function kdHesDosyaOku(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{const f=i.files?.[0];if(!f)return;try{
  if(f.size>8<<20)throw 0;const o=JSON.parse(await f.text()),p=o?.kd==='hesap'?o.p:null;if(!p?.u||typeof p.c!=='object')throw 0;
  const gelen=Object.entries(p.c).map(([s,v])=>{const q=JSON.parse(v);return {s:+s,ad:String(q.name),lvl:q.lvl|0,sure:Math.round(q.play||0)}});
  kdSor({baslik:'Dosyadan Yükle',evet:'Yükle',hayir:'Vazgeç',html:kdHesSatir('Dosya: '+esc(String(p.u)),gelen)+kdHesSatir('Bu bilgisayar',accDB().users[p.u]?kdHesOzet(p.u):[])+'<p class="kd-kucuk">Buradaki aynı karakterlerin üstüne yazılır.</p>',ok:()=>{let ok=false;try{ok=kdHesUygula(p)}catch(_){}if(ok){ACC.user=null;showMenu('login')}kdBilgi(ok?'<p>Hesap yüklendi. Kendi şifrenle giriş yap.</p>':'<p>Dosyadaki hesap yüklenemedi.</p>','Dosyadan Yükle')}})
 }catch(_){kdBilgi('<p>Bu dosya bir Kor Diyar hesabı değil.</p>','Dosyadan Yükle')}};i.click()}
function kdHesTasi(){const u=ACC.user,d=kdSor({baslik:'Hesabımı Taşı',evet:'Aç',hayir:'Kapat',html:'<p>Şifreni yaz. Sonra öteki bilgisayarda aynı ad ve şifreyle giriş yap.</p><p><input type="password" id="kdHesP" maxlength="64" autocomplete="current-password" aria-label="Şifre"></p><p class="kd-kucuk">Hesap gelene kadar bu bilgisayarda oyun açık kalmalı.</p>',ok:async()=>{
  const pw=d.querySelector('#kdHesP').value,a=accDB().users[u];try{if(!a||await pwHash(pw,a.salt,a.iter)!==a.hash)throw Error('Şifre hatalı.');const j=await kdHesJeton(u,pw);if(!j)throw Error('Oyunu KorDiyar.exe ile açman gerekiyor.');const t=ls('kd_hesap_tasi')||{};t[u]=j;ls('kd_hesap_tasi',t);await kdHesDinle(u,j);if(!started)renderMenu();kdBilgi('<p>Hesabın taşımaya açık. Öteki bilgisayarda aynı ad ve şifreyle giriş yapabilirsin.</p>','Hesabımı Taşı')}catch(x){kdBilgi('<p>'+esc(x.message)+'</p>','Hesabımı Taşı')}}});d.querySelector('#kdHesP').focus()}
if(typeof document!=='undefined'){
 const r=renderMenu;renderMenu=function(){r();
  if(menuMode==='login'){const b=document.createElement('button');b.type='button';b.className='mb';b.dataset.hes='oku';b.textContent='Hesabı dosyadan yükle';MENU.querySelector('.local-note')?.before(b)}
  if(menuMode==='select'){const j=ls('kd_hesap_tasi')?.[ACC.user],d=document.createElement('div');if(j)kdHesDinle(ACC.user,j).catch(()=>{});d.className='mrow';d.innerHTML=(j?'<button class="mb" data-hes="al">Hesabı getir</button>':'<button class="mb" data-hes="tasi">Hesabımı taşı</button>')+'<button class="mb" data-hes="yaz">Dosyaya kaydet</button>';MENU.querySelector('.mlist')?.appendChild(d)}};
 MENU.addEventListener('click',async e=>{const b=e.target.closest('[data-hes]');if(!b)return;const k=b.dataset.hes;
  if(k==='oku')kdHesDosyaOku();else if(k==='yaz')kdHesDosyaYaz();else if(k==='tasi')kdHesTasi();
  else{const u=ACC.user,j=ls('kd_hesap_tasi')?.[u];b.disabled=true;b.textContent='Aranıyor…';try{await kdHesAl(u,await kdHesDinle(u,j),()=>kdHesGir(u))}catch(x){kdBilgi('<p>'+esc(x.message)+'</p>','Hesap Taşıma')}if(ACC.user===u&&menuMode==='select'){b.disabled=false;b.textContent='Hesabı getir'}}});
}
