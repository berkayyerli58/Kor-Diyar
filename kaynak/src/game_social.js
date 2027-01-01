/* Oyuncu menüsü, grup paneli, toplu kutsama ve ticaret. */
const kdEl=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const kdPing=()=>{try{playSnd('ui',undefined,undefined,.4)}catch(_){}};
const KD_CLS_IC={nin:'moon',war:'sword',mag:'elements',spi:'ayhalesi',asn:'target'};
let kdParty=null;
/* ---- oyuncu menüsü ---- */
kdPlayerMenu=function(id){
 document.getElementById('kd-oyuncu')?.remove();if(!id)return;const u=kdRoomUI?.info(id),v=kdPeers.get(id)?.v;if(!u)return;
 const w=kdEl('div');w.id='kd-oyuncu';w.dataset.id=id;const h=kdEl('header'),b=kdEl('b','',u.name);h.append(kdEl('span','lv','Lv. '+(u.lvl||v?.lvl||1)),b,kdEl('small','',(v?CLASSES[v.cls]?.n||'':'')+(u.guild?' · '+u.guild:'')));
 const x=kdEl('button','kd-x','×');x.setAttribute('aria-label','Kapat');x.onclick=()=>w.remove();h.append(x);const row=kdEl('div','kd-row');
 const add=(cap,fn,off,why)=>{const q=kdEl('button','k-btn',cap);q.type='button';if(off){q.disabled=true;q.title=why||''}q.onclick=()=>{kdPing();if(fn()!==true)w.remove()};row.append(q)};
 const inv=kind=>kdRoomUI.act({op:'invite',kind,to:id}),lead=!kdParty||kdParty.leader===kdRoomUI.me();
 add('Sohbet et',()=>kdRoomUI.say(id));add('Ticaret',()=>kdTradeAsk(id));for(const [label,mode] of [['Normal düello','normal'],['Potsuz düello','nohp']])add(label,()=>kdRoomUI.act({op:'invite',kind:'duel',mode,to:id}),dead||!!kdDuel.id||kdSafeDuel(P.x,P.z),'Düello için hayatta ve meydan dışında olmalısın.');
 if(u.party){if(lead)add('Lider yap',()=>kdRoomUI.act({op:'plead',to:id}));if(lead)add('Gruptan çıkar',()=>kdRoomUI.act({op:'pkick',to:id}))}else add('Gruba davet',()=>inv('party'),!lead,'Gruba yalnızca lider oyuncu alır');
 if(typeof kdAyMenu==='function')for(const [n,f] of kdAyMenu(id))add(n,f);
 if(u.friend)add('Arkadaşlıktan çıkar',()=>kdRoomUI.act({op:'unfriend',to:id}));else add('Arkadaş ekle',()=>inv('friend'));
 if(kdRoomUI.state().guild&&!u.guild&&kdLonRut()<=2)add('Loncaya davet',()=>inv('guild'));
 add('Ekipmanına bak',()=>kdRoomUI.look(id,innerWidth/2-180,90));if(staffCan('players')&&kdNet.live)add('Yanına git',()=>{kdGoPeer(id)});
 w.append(h,row);document.body.append(w);kdPing()};
addEventListener('keydown',e=>{if(e.key!=='Escape')return;const m=document.getElementById('kd-oyuncu');if(m){m.remove();e.preventDefault();e.stopImmediatePropagation()}},true);

/* ---- grup paneli ---- */
// Karşı tarafta görünen destek etkileri: beceri adı ve simgesi beceri tablosundan gelir.
let kdDestekT=null;function KD_DESTEK(){if(kdDestekT)return kdDestekT;const o={};for(const s of Object.values(SPECS))for(const a of s.act||[]){const k=({fury:'fury',weaponAura:'weaponAura',blessing:'ayBlessing',guardRing:'runHalka',ates:'atesHayalet'})[a.t]||(a.zh==='irade'?'irade':({keskin:'bsKeskin',dehset:'bsDehset',zirh:'bsZirh'})[a.bs]);if(k)o[k]??={n:a.n,ic:a.ic}}return kdDestekT=o}
// İyileştirme ve güçlendirme de gruba katkı sayılır.
{const o=kdNet.send;kdNet.send=function(id,m){if(m&&(m.t==='kt'||m.t==='ky'||m.t==='bc'))kdDestekAt=now;return o.apply(this,arguments)}}
// Büyük haritalarda grup üyeleri
function kdGrupIz(c,w,cx,cz,span,bolge){if(!kdParty)return;const s=w/span;for(const m of kdParty.members){if(m.id===kdRoomUI?.me()||!m.yer||navRegion(...m.yer)!==bolge)continue;const x=w/2+(m.yer[0]-cx)*s,z=w/2+(m.yer[1]-cz)*s;if(x<0||z<0||x>w||z>w)continue;c.save();c.beginPath();c.arc(x,z,6,0,7);c.fillStyle='#86c9e6';c.fill();c.lineWidth=2;c.strokeStyle='#0b1218';c.stroke();c.font='600 13px KSans,sans-serif';c.textAlign='center';c.textBaseline='bottom';c.lineWidth=3;c.strokeText(m.name,x,z-8);c.fillStyle='#e4f4fb';c.fillText(m.name,x,z-8);c.restore()}}
const kdPartyBox=kdEl('section');kdPartyBox.id='kd-grup';kdPartyBox.hidden=true;$('#hud').append(kdPartyBox);let kdPartyKey='';
kdPartyState=function(p,me,state){
 const was=kdParty;kdParty=p||null;if(!p){if(was)log('Gruptan ayrıldın.','#ffd27a');kdPartyBox.hidden=true;kdPartyKey='';return}
 if(!was)log('Gruba katıldın. TP paylaşımı: '+(p.share==='eq'?'Eşit':'Seviyeye göre')+'.','#9ff797');
 else for(const m of p.members)if(!was.members.some(q=>q.id===m.id))log(m.name+' gruba katıldı.','#9ff797');
 if(was&&was.leader!==p.leader){const l=p.members.find(m=>m.id===p.leader);log(l?.id===me?'Grubun lideri artık sensin.':'Yeni grup lideri: '+(l?.name||''),'#ffd27a')}
 const key=JSON.stringify(p.members.map(m=>({...m,yer:0}))),lead=p.leader===me;kdPartyBox.hidden=false;if(key+p.leader+p.share===kdPartyKey)return;kdPartyKey=key+p.leader+p.share;kdPartyBox.replaceChildren();
 const D=KD_DESTEK();
 for(const m of [...p.members].sort((a,b)=>(b.id===p.leader)-(a.id===p.leader))){
  const mine=m.id===me,r=kdEl('div','kd-uye'+(m.near||mine?'':' uzak')+(m.dead?' olu':'')),ic=kdEl('i','kd-uic'),n=kdEl('div','kd-uad');ic.style.cssText=icoPos(KD_CLS_IC[m.cls]||'sword',30);
  n.append(kdEl('span','lv',String(m.lvl||'')),document.createTextNode(' '+m.name));if(m.id===p.leader)n.append(kdEl('em','','Lider'));else if(m.dead||m.afk||!m.yer)n.append(kdEl('em','',m.dead?'Öldü':!m.yer?'Uzakta':'Hareketsiz'));
  const cub=(c,v)=>{const b=kdEl('div',c),f=kdEl('b');f.style.width=Math.round((v||0)*100)+'%';b.append(f);return b};r.append(ic,n,cub('kd-ucan',m.hp),cub('kd-umana',m.mp));
  const L=(m.bf||[]).filter(k=>D[k]);if(L.length){const w=kdEl('div','kd-ubuf');for(const k of L){const i=kdEl('i');i.style.cssText=icoPos(D[k].ic,17);i.title=D[k].n;w.append(i)}r.append(w)}
  r.dataset.id=m.id;if(!mine){r.onclick=()=>{kdPicked.id=m.id;kdPicked.at=performance.now();kdPlayerMenu(m.id)};r.title=(CLASSES[m.cls]?.n||'')+' · Oyuncu menüsü'}kdPartyBox.append(r)}
 const f=kdEl('footer'),s=kdEl('button','',p.share==='eq'?'TP eşit':'TP seviyeye göre');s.type='button';s.disabled=!lead;{const n=p.members.filter(m=>m.near||m.id===me).length,B=[0,0,10,15,20,25,25,25,25][Math.min(8,n)];s.textContent+=B?' +%'+B:''}s.title=lead?'Paylaşımı değiştir':'Paylaşımı lider belirler';s.onclick=()=>kdRoomUI.act({op:'pshare',v:p.share==='eq'?'lvl':'eq'});
 const q=kdEl('button','','Ayrıl');q.type='button';q.onclick=()=>kdRoomUI.act({op:'quit',kind:'party'});f.append(s,q);kdPartyBox.append(f)};

/* ---- toplu kutsama: grup varken yakındaki bütün üyeler ---- */
kdBlessParty=function(s){
 if(P.cls!=='spi'||!kdParty)return;let n=0;for(const m of kdParty.members){if(m.id===kdRoomUI.me())continue;const f=kdFast.get(m.id),l=f?.last;if(!l||m.dead||Math.hypot(l.x-P.x,l.z-P.z)>20)continue;kdNet.send(f.netId,{t:'kt',lv:s.lv,col:s.col});n++}
 if(n)log('Grubun kutsandı: '+n+' kişi','#9fd0ff')};

/* ---- ticaret ----
   İki taraf da aynı teklifi onaylamadan eşya el değiştirmez. Değişim tek numarayla yapılır, iki kez uygulanamaz. */
const KD_TR_MAX=24;let kdTrade=null;const kdTrAsk=new Map();
const kdNetOf=id=>kdFast.get(id)?.netId,kdIdOf=p=>[...kdFast].find(([,f])=>f.netId===p.id)?.[0]||'';
const kdTrNear=id=>{const l=kdFast.get(id)?.last;return !!l&&Math.hypot(l.x-P.x,l.z-P.z)<=9};
const kdTrDone=()=>{try{return JSON.parse(localStorage.getItem('kd_ticaret')||'[]')}catch(_){return[]}};
function kdTradeAsk(id){
 if(kdTrade)return log('Önce açık ticareti bitir.','#ffbd84');if(dead||kdDuel.id)return log('Şu an ticaret yapılamaz.','#ffbd84');if(!kdNetOf(id)||!kdTrNear(id))return log('Ticaret için oyuncuya yaklaş.','#ffbd84');
 const n=crypto.randomUUID();kdTrAsk.set(id,{n,at:performance.now()});kdNet.send(kdNetOf(id),{t:'tq',n});log('Ticaret isteği gönderildi.','#95eddc')}
kdNet.on.tq=(m,p)=>{const id=kdIdOf(p);if(!started||!id||typeof m.n!=='string'||kdTrade||dead||!kdTrNear(id)||kdRoomUI?.info(id)?.muted)return;
 document.getElementById('kd-tcr')?.remove();const w=kdEl('div','kd-kart');w.id='kd-tcr';const c=kdEl('div'),t=kdEl('p'),b=kdEl('b','',p.name);t.append(b,document.createTextNode(' ticaret yapmak istiyor'));c.append(t);
 for(const [cap,ok] of [['Kabul',1],['Ret',0]]){const q=kdEl('button','k-btn',cap);q.type='button';q.onclick=()=>{w.remove();kdNet.send(p.id,{t:'ta',n:m.n,ok});if(ok)kdTradeOpen(id,m.n,p.name)};c.append(q)}w.append(c);document.body.append(w);setTimeout(()=>w.remove(),25000);kdPing()};
kdNet.on.ta=(m,p)=>{const id=kdIdOf(p),a=kdTrAsk.get(id);if(!a||a.n!==m.n||performance.now()-a.at>30000)return;kdTrAsk.delete(id);if(!m.ok){log(p.name+' ticareti kabul etmedi.','#ffbd84');return}if(!kdTrade)kdTradeOpen(id,m.n,p.name)};
function kdTradeOpen(id,n,name){
 clearMoveState();document.getElementById('kd-oyuncu')?.remove();const w=kdEl('section','k-panel');w.id='kd-ticaret';document.body.append(w);
 kdTrade={id,n,name,w,rev:1,my:{gold:0,it:[],mt:{}},his:{rev:0,gold:0,it:[],mt:{}},ok:0,hisOk:0,busy:false};kdTradeSend();kdTradeDraw()}
function kdTradeClose(msg,tell=true){const t=kdTrade;if(!t)return;kdTrade=null;clearInterval(t.iv);t.w.remove();if(tell)kdNet.send(kdNetOf(t.id),{t:'tx',n:t.n});if(msg)log(msg,'#ffd27a')}
const kdTrPack=o=>({gold:o.gold,it:o.it.map(i=>JSON.parse(JSON.stringify(i))),mt:o.mt});
function kdTradeSend(){const t=kdTrade;t.ok=0;t.hisOk=0;kdNet.send(kdNetOf(t.id),{t:'to',n:t.n,r:t.rev,o:kdTrPack(t.my)})}
function kdTradeEdit(fn){const t=kdTrade;if(!t||t.busy)return;fn(t.my);t.rev++;kdTradeSend();kdTradeDraw()}
// Gelen eşya yalnız oyunun tanıdığı alanlarla kabul edilir.
function kdTrItem(i){if(!i||typeof i!=='object'||!TYPES[i.type]?.tiers?.[i.tier]||!Number.isInteger(i.tier))return null;const o={u:uid++,type:i.type,tier:i.tier,plus:kdInt(i.plus,0,10),r:kdInt(i.r,0,6),b:[]};if(Array.isArray(i.s)){const s=i.s.filter(x=>kdGemOf(x)?.t===i.type).slice(0,KD_SOCKETS);if(s.length)o.s=s}if(kdOsVar(i))o.os=kdOs(i);if(i.rod){if(i.type!=='silah')return null;o.rod=1;o.tier=0;o.plus=Math.min(9,o.plus);o.r=0;o.o=blkOltaTemiz(i.o);return o}
 for(const b of (Array.isArray(i.b)?i.b:[]).slice(0,7))if(b&&typeof b.k==='string'&&b.k.length<16&&Number.isFinite(b.v))o.b.push({...Object.fromEntries(Object.entries(b).filter(([,v])=>['string','number','boolean'].includes(typeof v)).slice(0,6)),v:clamp(b.v,0,999)});
 for(const [k,v] of Object.entries(i).slice(0,20))if(!(k in o)&&['string','number','boolean'].includes(typeof v)&&String(v).length<40)o[k]=v;return o}
const kdTrMats=m=>{const o={};if(m&&typeof m==='object')for(const [k,v] of Object.entries(m).slice(0,30))if((k==='hp'||Object.hasOwn(MATDEF,k))&&Number.isSafeInteger(v)&&v>0)o[k]=Math.min(v,99999);return o};
const kdTrFor=(m,p)=>kdTrade&&kdTrade.n===m.n&&kdNetOf(kdTrade.id)===p.id?kdTrade:null;
kdNet.on.to=(m,p)=>{const t=kdTrFor(m,p);if(!t||t.busy||!m.o||!Number.isInteger(m.r)||m.r<=t.his.rev)return;t.his={rev:m.r,gold:kdInt(m.o.gold||0,0,1e10),it:(Array.isArray(m.o.it)?m.o.it:[]).slice(0,KD_TR_MAX).map(kdTrItem).filter(Boolean),mt:kdTrMats(m.o.mt)};t.ok=0;t.hisOk=0;kdTradeDraw()};
kdNet.on.tr=(m,p)=>{const t=kdTrFor(m,p);if(!t||t.busy)return;t.hisOk=m.a===t.his.rev&&m.b===t.rev?1:0;kdTradeDraw();kdTradeTry()};
kdNet.on.tx=(m,p)=>{const t=kdTrFor(m,p);if(t&&!t.busy)kdTradeClose(p.name+' ticareti kapattı.',false)};
const kdTrHave=o=>P.gold>=o.gold&&o.it.every(i=>P.inv.includes(i))&&Object.entries(o.mt).every(([k,v])=>(k==='hp'?P.pot:P.mats[k]||0)>=v);
const kdTrFit=t=>P.inv.length-t.my.it.length+t.his.it.length<=INV_N;
function kdTradeReady(){const t=kdTrade;if(!t||t.busy)return;if(!kdTrHave(t.my)){log('Teklifindeki eşya artık sende yok.','#ff8a70');return}if(!kdTrFit(t)){log('Çantanda gelecek eşyalar için yer yok.','#ff8a70');return}
 t.ok=t.ok?0:1;kdNet.send(kdNetOf(t.id),{t:'tr',n:t.n,a:t.ok?t.rev:-1,b:t.his.rev});kdTradeDraw();kdTradeTry()}
function kdTradeApply(t){
 const done=kdTrDone();if(done.includes(t.n))return true;if(!kdTrHave(t.my)||!kdTrFit(t))return false;P.mats??={};
 P.gold+=t.his.gold-t.my.gold;P.inv=P.inv.filter(i=>!t.my.it.includes(i));P.inv.push(...t.his.it);
 for(const [o,s] of [[t.my.mt,-1],[t.his.mt,1]])for(const [k,v] of Object.entries(o)){if(k==='hp')P.pot=(P.pot||0)+s*v;else P.mats[k]=(P.mats[k]||0)+s*v}
 try{localStorage.setItem('kd_ticaret',JSON.stringify([t.n,...done].slice(0,80)))}catch(_){}
 if(typeof sel!=='undefined')sel=null;kdSelected=null;kdTagClassGear(P);calc();refreshWins();renderHot();updHud();save();return true}
// Kimliği küçük olan taraf değişimi başlatır; diğeri uygulayıp yanıtlar, sonra ilki uygular.
function kdTradeTry(){const t=kdTrade;if(!t||t.busy||!t.ok||!t.hisOk||kdNet.id>kdNetOf(t.id))return;t.busy=true;kdTradeDraw();let n=0;
 const go=()=>{if(kdTrade!==t)return;if(++n>25){clearInterval(t.iv);kdTradeClose('Karşı taraf yanıt vermedi. Senin eşyaların sende kaldı.',true);return}kdNet.send(kdNetOf(t.id),{t:'tc',n:t.n,a:t.rev,b:t.his.rev})};go();t.iv=setInterval(go,800)}
kdNet.on.tc=(m,p)=>{if(kdTrDone().includes(m.n)){kdNet.send(p.id,{t:'td',n:m.n,ok:1});return}const t=kdTrFor(m,p);if(!t)return;
 const ok=t.ok&&m.a===t.his.rev&&m.b===t.rev&&kdTradeApply(t);kdNet.send(p.id,{t:'td',n:m.n,ok:ok?1:0});if(ok)kdTradeClose('Ticaret tamamlandı.',false);else{t.ok=0;t.hisOk=0;kdTradeDraw()}};
kdNet.on.td=(m,p)=>{const t=kdTrFor(m,p);if(!t||!t.busy)return;clearInterval(t.iv);if(m.ok){t.busy=false;const ok=kdTradeApply(t);kdTradeClose(ok?'Ticaret tamamlandı.':'Ticaret tamamlanamadı.',false)}else{t.busy=false;t.ok=0;t.hisOk=0;log('Ticaret onaylanmadı, teklifi yeniden kontrol edin.','#ffbd84');kdTradeDraw()}};
function kdTrCell(icon,name,count,fn){const c=kdEl(fn?'button':'div','kd-tcell');if(fn){c.type='button';c.onclick=fn}c.title=name;c.innerHTML=icon;if(count)c.append(kdEl('span','kd-count',String(count)));return c}
// Akçe miktarı ayrı pencerede sorulur: karşı taraf teklifini değiştirince yazılan sayı silinmez, Onayla ilk tıklamada çalışır.
function kdAkceSor(){const T=kdTrade;if(!T||T.busy)return false;if(!(P.gold>0)){log('Üzerinde akçe yok.','#ffbd84');return false}
 const top=Math.floor(P.gold),K=[1000,10000,100000,1000000].filter(v=>v<top),oku=()=>clamp(Math.floor(+(d.querySelector('input').value.replace(/\D/g,'')))||0,0,top);let v=T.my.gold;
 const d=kdSor({baslik:'Akçe Ver',sinif:'dar kd-akce',evet:'Teklife koy',hayir:'Vazgeç',html:'<label class="kd-adet"><span>Miktar</span><input type="text" inputmode="numeric" autocomplete="off" maxlength="16" value="'+(v?fmt(v):'')+'" placeholder="0"></label><div class="kd-akce-hiz">'+K.map(k=>'<button type="button" class="k-btn" data-a="'+k+'">+'+fmt(k)+'</button>').join('')+'<button type="button" class="k-btn" data-a="hep">Hepsi</button><button type="button" class="k-btn" data-a="0">Sıfırla</button></div><p class="kd-kucuk">Üzerinde '+fmt(top)+' akçe var.</p>',ok:()=>{if(kdTrade===T)kdTradeEdit(o=>o.gold=Math.min(v,Math.floor(P.gold)))}});
 const i=d.querySelector('input'),yaz=n=>{v=clamp(n,0,top);i.value=v?fmt(v):''};i.addEventListener('input',()=>yaz(oku()));i.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')d.querySelector('[data-sor=e]').click();if(e.key==='Escape')kdSorKapat()});
 d.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;yaz(a==='hep'?top:a==='0'?0:v+ +a);i.focus()});i.focus();i.select();return true}
// Teklif 6 × 4 kutudur; eşya çantadaki gerçek boyuyla yerleşir. Eşya yalnız çantadan sürüklenerek konur, tıklanınca geri alınır.
const KD_TR_SUT=6,kdTrYer=o=>kdPackCells([...o.it.map(it=>({it})),...Object.entries(o.mt).map(([id,q])=>({st:{id,q}}))],KD_TR_SUT,KD_TR_MAX*8),kdTrSigar=(o,it)=>kdTrYer(it?{it:[...o.it,it],mt:o.mt}:{it:o.it,mt:{...o.mt,' ':1}}).length<=KD_TR_MAX;
function kdTradeDraw(){
 const t=kdTrade;if(!t)return;const w=t.w;w.replaceChildren();const h=kdEl('header');h.append(kdEl('b','','Ticaret · '+t.name));const x=kdEl('button','kd-x','×');x.setAttribute('aria-label','Ticareti kapat');x.onclick=()=>{if(!t.busy)kdTradeClose('Ticaret iptal edildi.')};h.append(x);w.append(h);
 const cols=kdEl('div','kd-tcols');
 for(const [me,o,ok,cap] of [[1,t.my,t.ok,'Senin teklifin'],[0,t.his,t.hisOk,t.name]]){
  const s=kdEl('div','kd-tyan'+(ok?' onay':''));s.append(kdEl('h4','',cap+(ok?' · Onayladı':'')));const g=kdEl('div','kd-tgrid'),Y=kdTrYer(o);
  for(let k=0;k<Math.max(KD_TR_MAX,Math.ceil(Y.length/KD_TR_SUT)*KD_TR_SUT);k++){const e=Y[k];if(e===true)continue;let c;
   if(!e)c=kdEl('div','kd-tcell bos');
   else if(e.it){const i=e.it;c=kdTrCell(kdItemIcon(i),itemName(i),kdArtisiz(i)?'':'+'+(i.plus||0),me?()=>kdTradeEdit(q=>q.it=q.it.filter(z=>z!==i)):null);c.kdItem=i}
   else{const id=e.st.id;c=kdTrCell(id==='hp'?kdSprite(0):kdMatIcon(id),id==='hp'?kdHp.name:MATDEF[id].n,e.st.q,me?()=>kdTradeEdit(q=>{delete q.mt[id]}):null)}
   c.style.gridArea=(1+Math.floor(k/KD_TR_SUT))+'/'+(1+k%KD_TR_SUT)+'/span '+(e?.span||1);g.append(c)}
  s.append(g);const l=kdEl('div','kd-tgold');l.append(kdEl('span','','Akçe'));
  if(me){const q=kdEl('button','kd-takce');q.type='button';q.disabled=!!t.busy;q.title='Tıkla ya da çantadaki akçeyi buraya sürükle';q.append(kdEl('b','',o.gold?fmt(o.gold):'Akçe ekle'));q.onclick=()=>kdAkceSor();l.append(q)}else l.append(kdEl('b','',fmt(o.gold)));s.append(l);cols.append(s)}
 w.append(cols);
 const f=kdEl('footer'),r=kdEl('button','k-btn kd-onay',t.busy?'Tamamlanıyor':t.ok?'Onayı geri al':'Onayla');r.type='button';r.disabled=t.busy;r.onclick=kdTradeReady;f.append(kdEl('small','','Eşyayı çantandan sürükleyip teklifine bırak, geri almak için tıkla. İki taraf da onaylayınca değişim olur.'),r);w.append(f)}
document.addEventListener('pointerover',e=>{const c=e.target.closest?.('#kd-ticaret .kd-tcell');if(c?.kdItem)tipOn(c.kdItem,e)});
{const old=update;update=function(dt){old(dt);const t=kdTrade;if(t&&!t.busy&&(dead||kdDuel.id||!kdNetOf(t.id)||!kdTrNear(t.id)&&(t.far=(t.far||0)+dt)>2))kdTradeClose('Ticaret kapandı: oyuncu uzaklaştı.');else if(t&&kdTrNear(t.id))t.far=0}}
{const old=backToSelect;backToSelect=function(...a){kdTradeClose('');document.getElementById('kd-oyuncu')?.remove();return old.apply(this,a)}}
window.__soc={party:()=>kdParty,menu:kdPlayerMenu,ask:kdTradeAsk,trade:()=>kdTrade,edit:kdTradeEdit,ready:kdTradeReady,ui:()=>kdRoomUI};
