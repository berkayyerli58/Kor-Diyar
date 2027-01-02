// Session-only chat. The local account, password and saved character never leave the game.
function kdChatInvite(value){
 const u=new URL(value.trim()),key=u.hash.slice(1);
 const local=/^(localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(u.hostname);
 if((u.protocol!=='https:'&&!(local&&u.protocol==='http:'))||u.username||u.password||u.pathname!=='/'||u.search||!/^[-a-zA-Z0-9_]{20,128}$/.test(key))throw Error('Geçerli bir sohbet daveti gir.');
 return {url:u.origin+'/chat',key};
}
function kdChatLink(invite){
 let worker=null;
 if(!invite&&typeof SharedWorker!=='undefined'){
  worker=new SharedWorker('sohbet.js?v='+GAME_BUILD,{name:'kor-'+GAME_BUILD});worker.port.start();
 }
 async function request(payload,closing=false){
  if(invite){
   const r=await fetch(invite.url,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',keepalive:closing,signal:AbortSignal.timeout(8000),
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+invite.key},body:JSON.stringify(payload.op==='join'&&invite.pass?{...payload,pass:invite.pass}:payload)});
   const data=await r.json();if(!r.ok)throw Error(data.error||'Bağlantı reddedildi.');return data;
  }
  if(!worker)throw Error('Yerel sohbet desteklenmiyor. Odaya katıl.');
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('Sohbet yanıt vermedi.')),5000);
   worker.port.onmessage=e=>{clearTimeout(timer);resolve(e.data)};
   worker.port.postMessage(payload);
  });
 }
 return {request,close(token){
  if(worker){worker.port.postMessage({op:'leave'});worker.port.close()}
  else if(token)request({op:'leave',token},true).catch(()=>{});
 }};
}
// Only the public pose and nearby hunt slots are replicated. Never serialize P.
const kdPeers=new Map(),kdStrikes=new Map(),kdFights=new Map();
let kdNearby=false,kdLastWorld=0,kdServerOffset=0;
// Birlikte oynama modülü akıcı konum ve gerçek görünümle değiştirir.
// Akışı taze olan oyuncu, oda yanıtı gecikse de sahnede kalır.
let kdKeepPeer=()=>false;
let kdPeerMove=()=>false,kdResume=()=>false;
function kdInField(){return started&&me&&!DGS.on&&!!navRegion(P.x,P.z)}
function kdCoopStrike(e,damage){
 const key=e.korKey||e.huntSlot?.id||e.kdKey;
 if(!key||!kdInField()||(!e.chief&&!kdNearby&&!kdFights.has(key))||performance.now()-kdLastWorld>2500)return false;
 const prev=kdStrikes.get(key);
 kdStrikes.set(key,{key,x:e.x,z:e.z,damage:damage+(prev?.damage||0),...(e.kdKey?{hp:e.maxhp}:{})});
 return true;
}
// Loncanın ve grubun odayla konuştuğu yer (game_lonca.js, game_social.js doldurur)
let kdLonIstek=()=>undefined,kdLonYanit=()=>{},kdDestekAt=-99;
const kdDestekler=()=>!P.fx?[]:Object.keys(KD_DESTEK()).filter(k=>P.fx?.[k]?.t>0).slice(0,6),kdKanal=v=>typeof v==='string'&&v[0]==='!',KD_SKANAL={'!grup':'Grup','!lonca':'Lonca'};
function kdPublicFrame(){
 if(!kdInField()){kdStrikes.clear();return {pose:null,lon:kdLonIstek()}}
 const hits=[...kdStrikes.values()].slice(0,12);for(const h of hits)kdStrikes.delete(h.key);
 const units=[];
 for(const e of ents)if(!e.dead&&e.huntSlot&&kdFights.get(e.huntSlot.id)?.lead&&units.length<10)units.push({key:e.huntSlot.id,x:e.x,z:e.z});
 return {round:kdDuel.key,duelHits:kdDuel.queue?.splice(0,24),lon:kdLonIstek(),pose:{mp:Math.round(100*P.mp/Math.max(1,S.mp))/100,bf:kdDestekler(),destek:now-kdDestekAt<4&&now>=kdDestekAt?1:0,forced:kdDuel.forced>now,atk:S.atk,interval:atkInterval()*1000,hp:Math.round(100*P.hp/Math.max(1,S.hp))/100,x:P.x,z:P.z,face,cls:P.cls,title:P.title,gear:P.eq?SLOTS.slice(0,5).map(k=>P.eq[k]?itemName(P.eq[k]):null):[],lvl:P.lvl,showGM:typeof MYNP!=='undefined'&&!!MYNP.querySelector('.kd-gm'),dead,clip:!dead&&P.fx?.gizli?.t>0?'kd_hide':typeof document!=='undefined'&&document.hidden?'idle':me.an.cur?.getClip()?.name||'idle'},hits,units};
}
function kdRemovePeer(id){
 const a=kdPeers.get(id);kdPeers.delete(id);
 if(!a?.ch)return;
 a.label?.remove();scene.remove(a.ch.obj);a.an.reset();a.ch.mixer.uncacheRoot(a.ch.mixer.getRoot());
 for(const m of a.ch.mats){const i=csmMats.indexOf(m);if(i>=0)csmMats.splice(i,1);m.dispose()}
 a.ch.obj.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()});
}
function kdStopWorld(){
 for(const id of [...kdPeers.keys()])if(!kdKeepPeer(id))kdRemovePeer(id);
 kdNearby=false;kdStrikes.clear();kdFights.clear();kdServerOffset=0;
}
function kdPeerName(label,v){
 const gm=v.gm===true;
 const level=Number.isInteger(v.lvl)&&v.lvl>0&&v.lvl<=100?'Lv '+v.lvl:'';
 const key=JSON.stringify([gm,level,v.name,v.party,v.guild,v.title]);
 if(label.dataset.tag===key)return;
 label.dataset.tag=key;
 label.className='k-np me kd-peer';
 label.innerHTML=(gm?'<div class="k-staff kd-gm"><i aria-hidden="true"></i><span>GM</span><i aria-hidden="true"></i></div>':'')+
  '<div class="k-nl"><span class="k-lv2"></span><b></b></div>';
 label.querySelector('.k-lv2').textContent=level;
 const name=label.querySelector('b');name.textContent=v.name;
 if(!gm)name.style.color=v.party?'#9ff797':'';
 if(v.guild||v.title){const g=document.createElement('small');g.className='k-title';g.textContent=[v.guild,v.title].filter(Boolean).join(' · ');label.prepend(g)}
}
async function kdAddPeer(v){
 const a={v};kdPeers.set(v.id,a);
 try{
  const g=await clsModel(v.cls);if(kdPeers.get(v.id)!==a)return;
  const ch=makeChar(g,CLASSES[v.cls].h,m=>playerModelMaterial(v.cls,g,m));
  a.ch=ch;a.an=playerModelAnim(ch,g);ch.obj.userData.kdGaitScale=KCH_S;
  ch.obj.position.set(v.x,gY(v.x,v.z),v.z);scene.add(ch.obj);
  a.label=document.createElement('div');kdPeerName(a.label,a.v);
  a.label.style.cssText='position:fixed;pointer-events:none;transform:translate(-50%,-100%);left:0;top:0;display:none';
  $('#hud').appendChild(a.label);
 }catch(err){if(kdPeers.get(v.id)===a)kdRemovePeer(v.id);console.warn('Oyuncu modeli',err)}
}
function kdWorldReply(w){
 if(!kdInField()||!Array.isArray(w?.peers)||!Array.isArray(w.state)){kdStopWorld();return}
 kdLastWorld=performance.now();
 if(Number.isFinite(w.time))kdServerOffset=w.time-Date.now();
 const peers=w.peers.slice(0,P.z< -1600?49:8).filter(v=>v&&typeof v.id==='string'&&typeof v.name==='string'&&kdClassAvailable(v.cls)&&[v.x,v.z,v.face].every(Number.isFinite)&&Math.hypot(P.x-v.x,P.z-v.z)<160);
 kdNearby=!!peers.length;
 for(const id of [...kdPeers.keys()])if(!peers.some(v=>v.id===id)&&!kdKeepPeer(id))kdRemovePeer(id);
 for(const v of peers){const a=kdPeers.get(v.id);if(a){a.v=v;a.polled=performance.now();if(a.label)kdPeerName(a.label,v)}else kdAddPeer(v)}
 const previous=new Set(kdFights.keys());kdFights.clear();
 for(const f of w.state)if(f&&[f.x,f.z,f.hp,f.remaining].every(Number.isFinite))kdFights.set(f.key,f);
 for(const e of ents.slice()){
  if(!e.huntSlot&&!e.korKey&&!e.kdKey)continue;
  const key=e.korKey||e.huntSlot?.id||e.kdKey,f=kdFights.get(key);
  if(!f&&previous.has(key)&&e.chief&&e.dead)e.rT=0;
  if(!f&&previous.has(key)&&!e.dead){e.hp=e.maxhp;if(e.korKey){e.waveDone=0;e.obj.userData.crack=0}}
  if(!f||!(e.korKey&&f.hp===0)&&Math.hypot(f.x-(e.hx??e.x),f.z-(e.hz??e.z))>34)continue;// kesilen metin uzaktaki oyuncuda da kesilmiş sayılır
  if(f.hp===0){
   if(!e.dead){
    kdElitBitir(e);
    e.hp=0;
    if(f.credit&&!dead&&d2(e)<45){e.kdShare=f.share;kill(e);if(f.share===undefined)log('Ortak av · '+cfgOf(e).name,'#95eddc')}
    else if(f.share!==undefined&&!dead){ // vurmadım ama grubum avladı: yalnız TP payı
     const c=cfgOf(e),ex=Math.max(1,Math.round(c.exp*(1+(S.expb||0)/100)*kdExpKat(c.lvl)*f.share));gainExp(kdXpLimit(ex,e.kind==='stone'?'stone':e.chief?'boss':'mob'));pop(P.x,P.y+3,P.z,'+'+fmt(ex)+' TP','xp');refreshWins();
     e.dead=true;e.an?.once('death',1,.15);if(e.an)e.an.lock=99;e.dyingT=2.6;if(e.korKey){e.obj.visible=false;if(d2(e)<70)sealShatter(e)}if(e.kdKey)e.removeAfter=true;if(target===e)setTarget(null)}
    else if(e.korKey){e.dead=true;e.obj.visible=false;if(d2(e)<70)sealShatter(e);if(target===e)setTarget(null)}
    else{e.dead=true;e.an.once('death',1,.15);e.an.lock=99;e.dyingT=2.6;if(e.kdKey)e.removeAfter=true;if(target===e)setTarget(null)}
   }
   e.rT=clamp(f.remaining/1000,.01,e.chief?7200:e.korKey?120:Math.max(20,cfgOf(e).respawn||0));
  }else if(!e.dead&&f.hp>0&&f.hp<=e.maxhp){
   if(e.hp>f.hp)e.flash=.085;e.hp=f.hp;
   if(e.korKey&&d2(e)<30){e.obj.userData.crack=1-e.hp/e.maxhp;kdKorWaves(e)}
   if(target===e)updTF();
  }
 }
}
function kdFollowHunt(e,dt){
 const f=e.huntSlot&&kdFights.get(e.huntSlot.id);
 if(!f||!f.hp||f.lead||Math.hypot(f.x-e.hx,f.z-e.hz)>34)return false;
 const dx=f.x-e.x,dz=f.z-e.z,k=1-Math.exp(-12*dt);
 e.moving=Math.hypot(dx,dz)>.12;
 if(e.moving)e.face=Math.atan2(dx,dz);
 e.x+=dx*k;e.z+=dz*k;return true;
}
{const tick=update,screen=new THREE.Vector3();update=function(dt){
 tick(dt);
 if(!kdInField()||performance.now()-kdLastWorld>3000){if(kdNearby||kdFights.size||!kdInField())kdStopWorld();if(!kdPeers.size)return}
 for(const a of kdPeers.values()){
  if(!a.ch)continue;
  const {v,ch,an,label}=a,k=1-Math.exp(-13*dt),p=ch.obj.position;
  if(!kdPeerMove(a,dt)){
  p.x+=(v.x-p.x)*k;p.z+=(v.z-p.z)*k;p.y=gY(p.x,p.z);
  const delta=v.face-ch.obj.rotation.y;ch.obj.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*k;
  if(v.dead&&!a.dead){an.once('death');an.lock=99}
  if(!v.dead){if(a.dead)an.reset();an.loop(Object.hasOwn(ch.acts,v.clip)&&v.clip!=='ride'?v.clip:'idle')}
  a.dead=v.dead;an.update(dt);
  }
  const hiddenNinja=(typeof kdGecitAcik!=='undefined'&&kdGecitAcik&&Math.hypot(p.x-P.x,p.z-P.z)>43)||v.cls==='nin'&&!v.dead&&((a.net?kdFast.get(v.id)?.hide:undefined)??(v.clip==='kd_hide'||a.p?.fx?.gizli?.t>0));
  if(hiddenNinja||a.kdHidden){
   ch.obj.visible=!hiddenNinja;
   const ride=a.ctx?.[7],companion=a.ctx?.[23];
   if(ride?.obj)ride.obj.visible=!hiddenNinja;
   if(companion?.obj)companion.obj.visible=!hiddenNinja;
   if(hiddenNinja)for(const trail of a.m?.kdNin?.iz||[]){trail.m.visible=false;trail.s.length=0}
  }
  a.kdHidden=hiddenNinja;
  if(hiddenNinja){label.style.display='none';continue}
  screen.copy(p);screen.y+=CLASSES[v.cls].h*KCH_S+.22;screen.project(camera);
  const hidden=v.dead||screen.z>1||screen.z< -1||Math.hypot(p.x-P.x,p.z-P.z)>50;
  label.style.display=hidden?'none':'';
  if(!hidden){label.style.left=(screen.x+1)*innerWidth/2+'px';label.style.top=(1-screen.y)*innerHeight/2+'px'}
 }
}}

// Character-owned journal. Use the same calendar for all Turkish players.
function kdJournal(p){
 const j=p.korJournal??={kills:0,stats:[0,0,0,0,0,0]};
 if(!Array.isArray(j.stats)||j.stats.length!==6||j.stats.some(n=>!Number.isSafeInteger(n)||n<0)){
  const old=j.stats;j.stats=[0,1,2,3,4,5].map(i=>{const n=Number(old?.[i]);return Number.isSafeInteger(n)&&n>=0?n:0});
 }
 return j;
}
// Kaldırılan kasadaki bakiye bir kez keseye döner; av sayısıyla alınan eski unvanlar silinir.
function kdRetireOld(p){
 const j=kdJournal(p),n=Number(j.bank);let back=0;
 if(Number.isSafeInteger(n)&&n>0&&Number.isSafeInteger((p.gold||0)+n)){p.gold=(p.gold||0)+n;back=n}
 delete j.bank;
 // Kaldırılan Kor Ruhu: harcanan Demirci Taşları geri verilir
 if(j.rank>1){const k=j.rank*(j.rank-1);p.mats=p.mats||{};p.mats.upstone=(p.mats.upstone||0)+k}delete j.rank;delete j.spirit;
 if(p.title&&p.title!==p.titleBy)p.title='';
 // Zekâ'ya geçiş: büyü sınıflarının Güç ve eski Ruh puanları bir kez geri verilir, yeniden dağıtılır.
 if(!j.zk){j.zk=1;if(kdCaster(p)&&(j.stats[0]||j.stats[4])){j.stats[0]=j.stats[4]=0;j.iade=1}}
 return back;
}
function kdRareSet(p){const a=p.eq?.silah,b=p.eq?.zirh;return a?.r>=3&&b?.r>=3&&a.tier===b.tier}
// Saldırıyı artıran statü sınıfa bağlıdır: Büyücü ve Ay Işığı'nda Zekâ, Ninja'da Çeviklik, diğerlerinde Güç. Efsundan gelen puan da aynı hesaba girer.
const kdCaster=p=>p?.cls==='mag'||p?.cls==='spi';
function kdStatAtk(p,guc,zeka,cevik=0){return kdCaster(p)?zeka+Math.round(guc*.3):p?.cls==='nin'?cevik+Math.round(guc*.3):guc}
/* 285 · Her statünün tek bir işi vardır ve hepsi 0'dan başlar:
   STR düz vuruş (saldırı, ortalama zarar) · DEX hız ve kaçınma (Ninja'da saldırı) · LUK kritik, delici ve eşya şansı
   VIT savunma ve hasar azaltma · HP can · INT SP ve beceri hasarı (Büyücü ve Ay Işığı'nda saldırı). Eşyadan gelen Güç ve Zekâ aynı hesaba girer. */
const KD_STAT_ORT=.05;
function kdStatEtki(p,[guc=0,dayan=0,sans=0,can=0,ruh=0,cevik=0]){const c=kdCaster(p);return {
 atk:kdStatAtk(p,guc,ruh,cevik),ort:guc*KD_STAT_ORT,def:dayan,reduce:dayan*.05,crit:sans*.15,pierce:sans*.03,dropb:sans*.10,hp:can*14,mp:ruh*7,skillp:ruh*(c?.10:.20),aspd:cevik*(p?.cls==='nin'?.10:.20),dodge:cevik*.10}}
function kdProgressBonus(p,s){
 const j=p.korJournal;
 if(j){
  const e=kdStatEtki(p,kdJournal(p).stats);for(const k in e)s[k]=(s[k]||0)+e[k];
  s.pierce=Math.min(100,s.pierce);s.reduce=Math.min(60,s.reduce);s.dodge=Math.min(35,s.dodge);
 }
 {const g=s.guc||0,z=s.zeka||0;if(g||z){const e=kdStatEtki(p,[g,0,0,0,z,0]);for(const k in e)s[k]=(s[k]||0)+e[k]}}
 if(kdRareSet(p)){s.atk+=4;s.def+=4}
 s.crit=Math.min(s.crit,80);s.aspd=Math.min(s.aspd,100);
}
let kdRoomEvent=false,kdSocialPick=null;
{const prev=calc;calc=function(){prev();if(S&&P)kdProgressBonus(P,S)}}
{const prev=kill;kill=function(e){
 if(e.dead)return;
 const j=kdJournal(P);
 if(e.kind==='mob'&&!e.guard)j.kills++;
 const bonus=(kdRoomEvent?50:0);
 S.expb+=bonus;if(kdRoomEvent)S.dropb=(S.dropb||0)+25;
 try{return prev(e)}finally{if(bonus)calc()}
}}
// Oyun bildirimleri sohbetin Sistem sekmesinde de görünür.
let kdChatCard=null,kdChatSys=null,kdSpeech=null,kdBlessTarget=()=>null,kdBlessSend=null,kdBlessParty=null;const kdPicked={id:'',at:0};
const kdCanSay=()=>typeof kdStaffSay==='function'&&kdStaffSay();
if(typeof log==='function'){const old=log;log=function(t,c){old(t,c);kdChatSys?.(t,c)}}
function kdStartChat(name){
 const box=document.createElement('section');box.id='kd-chat';
 box.innerHTML=`<div class="kc-panel">
  <header class="kc-head"><nav class="kc-tabs"><button type="button" data-kc="all" class="active">Tümü</button><button type="button" data-kc="gen">Genel</button><button type="button" data-kc="ozel">Özel</button><button type="button" data-kc="grup">Grup</button><button type="button" data-kc="lonca">Lonca</button><button type="button" data-kc="sis">Sistem</button></nav><span class="kc-status"></span><button type="button" class="kc-ic kc-people" title="Oyuncular" aria-label="Oyuncular"><svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.4"/><path d="M2.5 20c.4-4 3-6 6.500-6s6.100 2 6.500 6M16 5.200a3.200 3.200 0 0 1 0 6M18 14.500c2.200.8 3.300 2.700 3.500 5.500"/></svg></button><button type="button" class="kc-ic kc-room" title="Oda" aria-label="Oda"><svg viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg></button><button type="button" class="kc-ic kc-close" title="Sohbeti kapat" aria-label="Sohbeti kapat"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button></header>
  <form class="kc-connect" hidden><small>Konum, sınıf ve av bilgisi odadakilerle paylaşılır. Başka bir odaya katılmak için güvendiğin kişinin davetini gir.</small><input type="password" maxlength="400" autocomplete="off" aria-label="Oda daveti" placeholder="Oda daveti veya kişisel Han daveti"><button>Katıl</button><button type="button" class="kc-local">Kendi odam</button></form>
  <div class="kc-feed" role="log" aria-live="polite"></div>
  <div class="kc-notice" role="status"></div>
  <form class="kc-write"><select aria-label="Kime"></select><input maxlength="240" autocomplete="off" aria-label="Mesaj" placeholder="Yazmak için Enter"><button type="button" class="kc-mute" hidden>Sustur</button><button class="kc-send" aria-label="Gönder" title="Gönder"><svg viewBox="0 0 24 24"><path d="M20 5v8H6M10 8.500 5.500 13l4.500 4.500"/></svg></button></form>
 </div>`;
 $('#hud').appendChild(box);
 const el=s=>box.querySelector(s),panel=el('.kc-panel'),status=el('.kc-status'),feed=el('.kc-feed'),note=el('.kc-notice'),write=el('.kc-write'),input=el('.kc-write input'),select=el('select'),mute=el('.kc-mute'),connect=el('.kc-connect'),inviteBox=el('.kc-connect input'),journalButton=el('.kc-people');
 let tabKey='all',active=false;const sys=[];
 let link=null,timer=null,token='',selfId='',cursor=0,players=[],messages=[],to='',busy=false,remote=false,known='',pending=false,queued=null;
 const unseen=new Map(),drafts=new Map(),names=new Map();
 const label=(id,n)=>n+' #'+id.slice(0,5),peer=()=>players.find(p=>p.id===to);
 const thread=m=>!m.to?'':kdKanal(m.to)?m.to:m.id===selfId?m.to:m.id;
 function refresh(){
  const n=[...unseen].reduce((a,[k,v])=>a+(k&&!kdKanal(k)?v:0),0);
  const priv=el('[data-kc=ozel]'),cap='Özel'+(n?' ('+n+')':'');if(priv.textContent!==cap)priv.textContent=cap;priv.classList.toggle('kc-new',n>0);
  for(const [k,v] of [['!grup','grup'],['!lonca','lonca']])el('[data-kc='+v+']').classList.toggle('kc-new',unseen.get(k)>0);if(to==='!grup'&&!state.party||to==='!lonca'&&!state.guild)to='';
  const signature=JSON.stringify([players,to,[...unseen],kdCanSay(),!!state.party,!!state.guild]);
  if(signature!==known){
   known=signature;select.replaceChildren(new Option('Normal',''));if(state.party)select.add(new Option('Grup','!grup'));if(state.guild)select.add(new Option('Lonca','!lonca'));if(kdCanSay())select.add(new Option('Duyuru','!duyuru'));
   for(const p of players)if(p.id!==selfId)names.set(p.id,p.name);
   const ids=new Set([...players.filter(p=>p.id!==selfId).map(p=>p.id),...messages.map(thread).filter(k=>k&&!kdKanal(k))]);
   if(to&&!kdKanal(to))ids.add(to);
   for(const id of ids){
    const p=players.find(p=>p.id===id);
    select.add(new Option(label(id,names.get(id)||'Oyuncu')+(p?.muted?' · sessiz':p?'':' · ayrıldı')+(unseen.get(id)?' ('+unseen.get(id)+')':''),id));
   }
   select.value=to;
  }
  mute.hidden=!peer();mute.textContent=peer()?.muted?'Sesi aç':'Sustur';
  input.placeholder=to==='!duyuru'?'Duyuru · herkesin ekranında görünür':KD_SKANAL[to]?KD_SKANAL[to]+' · yalnız üyeler görür':to?'Özel · '+(names.get(to)||'Oyuncu'):'Yazmak için Enter';
  write.querySelector('.kc-send').disabled=!token||pending||!!to&&!kdKanal(to)&&(!peer()||peer().muted);
 }
 const inTab=m=>tabKey==='all'||(m.sys?tabKey==='sis':m.to==='!grup'?tabKey==='grup':m.to==='!lonca'?tabKey==='lonca':m.to?tabKey==='ozel':tabKey==='gen');
 function line(m){
  const row=document.createElement('div');row.className='kc-line'+(m.sys?' kc-sys':m.to==='!grup'?' kc-grup':m.to==='!lonca'?' kc-lonca':m.to?' kc-pm':'');
  if(m.card){row.append(m.card());return row}if(m.sys){if(m.color)row.style.color=m.color;row.textContent=m.body;return row}
  const author=document.createElement('button');author.type='button';
  author.textContent=(KD_SKANAL[m.to]?'['+KD_SKANAL[m.to]+'] '+m.name:m.to?(m.id===selfId?'→ '+(m.recipient||names.get(m.to)||'Oyuncu'):m.name+' (özel)'):m.id===selfId?name:m.name);
  author.title=new Date(m.time).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})+' · Özel mesaj yaz';author.disabled=m.id===selfId&&(!m.to||kdKanal(m.to));
  author.onclick=()=>{open();choose(kdKanal(m.to)&&m.id!==selfId?m.id:thread(m)||m.id)};row.append(author,document.createTextNode(' : '+m.body));return row;
 }
 function draw(){
  const rows=[...messages,...sys].filter(inTab).sort((a,b)=>a.time-b.time).slice(-90).map(line);
  if(!rows.length){const e=document.createElement('div');e.className='kc-line kc-empty';e.textContent=tabKey==='ozel'?'Özel mesaj yok. Alttaki listeden oyuncu seç.':'Henüz mesaj yok.';rows.push(e)}
  feed.replaceChildren(...rows);feed.scrollTop=feed.scrollHeight;
 }
 function add(m){if(!inTab(m))return;feed.querySelector('.kc-empty')?.remove();const stick=feed.scrollHeight-feed.scrollTop-feed.clientHeight<40;feed.append(line(m));while(feed.childElementCount>110)feed.firstChild.remove();if(stick||!active)feed.scrollTop=feed.scrollHeight}
 kdChatCard=card=>{const m={sys:1,card,body:'',time:Date.now()};sys.push(m);add(m)};
 kdChatSys=(body,color)=>{const m={sys:1,body:String(body),color,time:Date.now()};sys.push(m);if(sys.length>140)sys.splice(0,40);add(m)};
 function choose(id){
  drafts.set(to,input.value);to=id;input.value=drafts.get(to)||'';unseen.delete(to);note.textContent='';known='';refresh();input.focus();
 }
 function open(){active=true;box.classList.add('kc-on');unseen.delete(to);refresh();feed.scrollTop=feed.scrollHeight;input.focus()}
 function minimize(){active=false;box.classList.remove('kc-on');connect.hidden=true;document.activeElement?.blur();refresh();feed.scrollTop=feed.scrollHeight}
 let persistent=false;
 kdBazLink=()=>remote&&link&&persistent&&kdBazRoom?{id:kdBazRoom,request:async command=>{
  if(!token||!kdBazRoom)throw Error('Bu oda akçe pazarına bağlı değil.');
  const r=await link.request({op:'bazaar',token,command});
  if(!r.board)throw Error(r.error||'Odaya yeniden bağlan.');
  return r.board;
 }}:null;

 function disconnect(){kdBazRoom='';persistent=false;document.getElementById("kdHan")?.remove();hideHub();state={};kdDuelState?.(null);kdPartyState?.(null);document.getElementById('kd-davet')?.remove();kdRoomEvent=false;kdStopWorld();clearTimeout(timer);link?.close(token);link=null;token=''}
 async function run(action={op:'poll'}){
  if(!link||busy)return;
  clearTimeout(timer);busy=true;
  const current=link,destination=to,frame=kdPublicFrame();let delay=remote?1400:650;
  try{
   const r=await current.request({...frame,...(token?{...action,token,since:cursor}:{op:'join',name})});
   if(link!==current)return;
   if(r.kicked){disconnect();status.textContent='Odadan çıkarıldın';log('Oda sahibi bağlantını sonlandırdı.');busy=pending=false;refresh();return}
   if(r.expired){hideHub();state={};kdRoomEvent=false;kdStopWorld();token='';queued=null;input.value='';drafts.clear();messages=[];draw();status.textContent='Yeniden bağlanıyor';if(action.op==='send')note.textContent='Oturum bitti. Tekrar gönder.';return}
   if(!r.token||!Array.isArray(r.players)||!Array.isArray(r.messages))throw Error(r.error||'Oda yanıtı geçersiz.');
   const joining=!token;if(joining||status.textContent==='Bağlantı yok')note.textContent='';
   if(joining){lastWinner='';messages=[];unseen.clear();names.clear();to='';known='';drafts.clear()}
   token=r.token;selfId=r.id;if(typeof kdRoomId!=='undefined')kdRoomId=current.net&&kdNet.live?r.id:'';players=r.players;cursor=r.cursor;
   persistent=remote&&r.persistent===true;
   kdBazRoom=persistent&&r.bazaarId||'';
   if(action.op==='han'){
    if(r.error){
     log(r.error);
     const section=document.querySelector('#kdHan section');
     if(!section)view='';
     else{
      section.querySelector('[role=alert]')?.remove();
      const notice=document.createElement('p');notice.setAttribute('role','alert');
      notice.textContent=r.error;notice.style.color='#ffad91';section.prepend(notice);section.scrollTop=0
     }
    }
    else if(r.market&&persistent&&view==='han')kdHanPanel(r.market,act,()=>{view='';});
   }
   kdWorldReply(r.world);syncHub(r,action);kdLonYanit(r.lonca,r,action);
   if(r.world)delay=document.hidden?1200:kdNearby||[...kdFights.values()].some(f=>f.hp>0)?(kdNearby?100:120):850;
   if(state.duel)delay=100;
   if(joining&&remote&&!r.world&&kdInField())note.textContent='Bu oda yalnızca sohbet destekliyor. Sunucuyu güncelle.';
   status.textContent=(remote?'Oda':typeof kdNetState==='function'?kdNetState():'Yerel')+' · '+players.length+' kişi';status.title='Oda kimliğin #'+selfId.slice(0,5);
   if(r.error)note.textContent=r.error;
   else if(action.op==='send'){
    if(to===destination&&input.value===action.body)input.value='';
    if(drafts.get(destination)===action.body)drafts.delete(destination);
    note.textContent='';
   }
   let redraw=joining;
   for(const m of r.messages){
    if(typeof m.body!=='string'||typeof m.id!=='string'||typeof m.to!=='string'||m.to&&!KD_SKANAL[m.to]&&m.id!==selfId&&m.to!==selfId)continue;
    names.set(m.id,m.name);if(m.to&&!kdKanal(m.to))names.set(m.to,m.recipient);
    messages.push(m);const id=thread(m);if(!joining){add(m);if(!m.to)kdSpeech?.(m.id===selfId?'ben':m.id,m.body)}
    if(!joining&&m.to&&m.id!==selfId&&!(active&&id===to))unseen.set(id,(unseen.get(id)||0)+1);
   }
   if(messages.length>250)messages=messages.slice(-250);
   if(redraw)draw();
  }catch(err){
   if(link!==current)return;
   kdRoomEvent=false;kdStopWorld();status.textContent='Bağlantı yok';note.textContent=action.op==='send'?'Teslim doğrulanamadı.':err.message;delay=current.net?700:5000;
   // Yanıtı gelmeyen vuruşlar kaybolmaz, sonraki istekle yeniden gider.
   if(current.net)for(const h of frame.hits||[]){const q=kdStrikes.get(h.key);kdStrikes.set(h.key,{...h,damage:h.damage+(q?.damage||0)})}
  }finally{
   if(link===current){
    busy=false;
    if(queued&&token){const next=queued;queued=null;run(next)}
    else{pending=false;refresh();timer=setTimeout(()=>run(),delay)}
   }
  }
 }
 function start(invite){
  disconnect();remote=!!invite;busy=pending=false;queued=null;cursor=0;to='';messages=[];players=[];known='';names.clear();unseen.clear();drafts.clear();input.value='';note.textContent='';
  status.textContent='Bağlanıyor';connect.hidden=true;inviteBox.value='';draw();refresh();
  try{link=kdChatLink(invite);run()}catch(err){status.textContent='Bağlantı yok';note.textContent=err.message}
 }
 function submit(a){
  if(!token||pending)return;
  pending=true;refresh();if(busy)queued=a;else run(a);
 }
 const hub=document.createElement('div');hub.className='kd-journal';hub.hidden=true;box.append(hub);
 const kinds={summon:'GM yanına ışınlan',friend:'Arkadaşlık',party:'Grup',guild:'Lonca',duel:'Düello'};
 let state={},view='',selected='',signature='',lastNotice='',lastReport='',lastInvite='',lastWinner='';
 const who=id=>players.find(x=>x.id===id);
 function hideHub(){document.getElementById("kdHan")?.remove();view='';hub.hidden=true;hub.replaceChildren()}
 function showHub(tab='room',id='',x=16,y=innerHeight-530){
  view=tab;selected=id;hub.hidden=false;hub.style.left=Math.max(6,Math.min(x,innerWidth-366))+'px';
  hub.style.top=Math.max(8,Math.min(y,innerHeight-480))+'px';renderHub();
 }
 function act(a){if(pending||!token){log('Oda bağlantısını bekle.');return}submit(a)}
 function renderHub(){
  if(!view)return;
  const scroll=hub.scrollTop;hub.replaceChildren();
  function row(txt,tag='div'){const d=document.createElement(tag);d.textContent=txt;hub.append(d);return d}
  function button(txt,fn,parent=hub,disabled=false){const b=document.createElement('button');b.type='button';b.textContent=txt;b.disabled=disabled;b.onclick=fn;parent.append(b);return b}
  const head=row('Oyuncular','header');button('×',hideHub,head);
  const commit=()=>{calc();save();refreshWins();updHud();renderHub()};
  if(view==='peer')button('‹ Oyuncular',()=>showHub());
  if(view==='peer'){
   const u=who(selected),v=kdPeers.get(selected)?.v;
   if(!u){row('Oyuncu ayrıldı.');return}
   row(label(u.id,u.name)+' · '+(v?CLASSES[v.cls].n+' · Lv. '+u.lvl:'Odada'),'h4');
   if(u.guild)row('Lonca · '+u.guild,'small');
   if(kdNet.live)button('Yanına ışınlan',()=>{hideHub();kdGoPeer(u.id)});
   if(typeof kdAyMenu==='function')for(const [n,f] of kdAyMenu(u.id))button(n,()=>{hideHub();f()});
   button('Özel mesaj',()=>{hideHub();open();choose(u.id)});
   if(typeof kdSvAra==='function')button('Sesli ara',()=>{hideHub();kdSvAra(u.id)},hub,!!u.muted);
   for(const [kind,title] of Object.entries(kinds)){
    if(kind==='summon')continue;
    if(kind==='guild'&&(!state.guild||kdLonRut()>2))continue;
    if(kind==='friend'&&u.friend)button('Arkadaştan çıkar',()=>act({op:'unfriend',to:u.id}));
    else button(title+' daveti',()=>act({op:'invite',kind,to:u.id}),hub,u.muted||kind==='party'&&u.party||kind==='guild'&&!!u.guild);
   }
   button(u.muted?'Engeli kaldır':'Sohbeti engelle',()=>act({op:'mute',to:u.id,mute:!u.muted}));
   if(state.moderator){
    button('Yanına git',()=>act({op:'goto',to:u.id}));
    button('Yanıma çağır',()=>act({op:'summon',to:u.id}));
    button('5 dk sustur',()=>act({op:'silence',to:u.id}));
    button('Odadan çıkar',()=>{if(confirm(u.name+' odadan çıkarılsın mı?'))act({op:'kick',to:u.id})});
   }
   row('Kuşanılan ekipman','h4');
   if(v?.gear?.length)SLOTS.forEach((s,i)=>row(TYPES[s].n+' · '+(v.gear[i]||'—')));
   else row('İncelemek için oyuncuya yaklaş.');
  }else{
   button('Oyuncu Pazarı',()=>{hideHub();kdBazOpen()});
   if(persistent)button('✦  Han Mühürleri  ·  Lonca ve Sıralama',()=>{if(pending||!token)return;hideHub();view='han';act({op:'han',mode:'view'})});
   if(state.event)row('Etkinlik · Av TP +%50 · Ganimet şansı +%25','h4');
   for(const req of state.invites||[]){
    const d=row((who(req.id)?.name||'Oyuncu')+' · '+kinds[req.kind]);
    for(const accept of [true,false])button(accept?'Kabul':'Ret',()=>act({op:'answer',kind:req.kind,to:req.id,accept}),d);
   }
   const d=state.duel;
   if(d){
    row('Düello · '+(who(d.id)?.name||'Rakip'),'h4');
     row(d.winner?'Kazanan · '+d.winner:d.wait>0?'Başlıyor · '+d.wait:'Dövüş sürüyor','small');
    button('Bitir',()=>act({op:'quit',kind:'duel',round:d.key}));
    row('Normal vuruş ve bütün yetenekler geçerli. Süre 3 dakika. Kaybeden yeniden doğar.','small');
   }
   row('Oda • '+players.length+' kişi','h4');
   if(state.party)button('Gruptan ayrıl',()=>act({op:'quit',kind:'party'}));
   if(state.guild)button('Lonca · '+state.guild,()=>{hideHub();openSys('lonca')});
   if(state.moderator){
    button('Duyuru',()=>{const body=prompt('Oda duyurusu');if(body)act({op:'announce',body})});
    button(state.hidden?'Görünür ol':'Karakteri gizle',()=>act({op:'hide'}));
    for(const e of ents)if(e.chief&&e.dead)button(e.chief.name+' • Canlandır',()=>act({op:'revive',key:e.huntSlot.id}));
    if(staffCan('test'))for(const k of ['silah','zirh'])button('Test • '+TYPES[k].n,()=>{
     if(!staffCan('test')||invFree()<=0){log('Envanteri ve yetkini kontrol et.');return}
     const it=makeItem(k,P.lvl,3,0);P.inv.push(it);kdTagClassGear(P);admLog('Test eşyası '+itemName(it));commit();
    });
   }
   row(persistent?'Han kayıtları ve lonca üyeliği kalıcıdır.':'Arkadaşlık, grup ve lonca bu oda oturumu boyunca geçerli. Grupça aynı ava vurursanız +%10 TP.','small');
   row('Seviye sıralaması','h4');
   [...players].sort((a,b)=>b.lvl-a.lvl).forEach((u,i)=>{
    const b=button((i+1)+'. '+(u.friend?'★ ':'')+label(u.id,u.name)+(u.title?'  ✦ '+u.title:'')+' · Lv. '+(u.lvl||'—')+(u.party?' · Grup':'')+(u.guild?' · '+u.guild:''),()=>showHub('peer',u.id),hub,u.id===selfId);
    b.style.width='98%';
   });
  }
  hub.scrollTop=scroll;
 }
 // Davet kartı: ekranda Kabul ve Ret düğmeleriyle durur.
 function inviteCards(list){
  document.getElementById('kd-davet')?.remove();if(!list.length)return;const w=document.createElement('div');w.id='kd-davet';
  for(const q of list.slice(0,3)){const c=document.createElement('div'),t=document.createElement('p'),n=document.createElement('b');n.textContent=who(q.id)?.name||'Oyuncu';t.append(n,document.createTextNode(({duel:' sana '+(q.mode==='nohp'?'potsuz':'normal')+' düello teklif ediyor.',party:' seni gruba çağırıyor',guild:' seni loncaya çağırıyor',friend:' arkadaş olmak istiyor',summon:' seni yanına çağırıyor'})[q.kind]||' davet gönderdi'));c.append(t);
   for(const [cap,accept] of [['Kabul',true],['Ret',false]]){const b=document.createElement('button');b.type='button';b.className='k-btn';b.textContent=cap;b.onclick=()=>{if(pending||!token)return;submit({op:'answer',kind:q.kind,to:q.id,accept});c.remove();if(!w.childElementCount)w.remove()};c.append(b)}w.append(c)}
  document.body.append(w);try{playSnd('ui',undefined,undefined,.4)}catch(_){}}
 function syncHub(r,action){
  state=r.social||{};
  if(state.duelNews&&state.duelNews.key!==kdDuel.news){kdDuel.news=state.duelNews.key;log(state.duelNews.body,'#ffca77')}
  kdRoomEvent=!!state.event;
  if(state.travel&&kdInField()&&!dead&&(action.op==='goto'&&state.moderator||action.op==='answer'&&action.kind==='summon'&&action.accept)){
   const {x,z}=state.travel;
   if(Number.isFinite(x)&&Number.isFinite(z)&&navRegion(x,z)){
    for(let i=0;i<16;i++){
     const tx=x+2*Math.cos(i*.4),tz=z+2*Math.sin(i*.4);
     if(!walkable(tx,tz))continue;
     clearMoveState();P.x=tx;P.z=tz;P.y=gY(tx,tz);me.obj.position.set(tx,P.y,tz);hideHub();break;
    }
   }
  }
  if(state.report&&state.report.id!==lastReport){lastReport=state.report.id;banner(state.report.body);log(state.report.body,'#ffdc80')}
  if(state.notice&&lastNotice!==state.notice.id){lastNotice=state.notice.id;banner('GM · '+state.notice.body);log('GM · '+state.notice.body,'#ffcc70')}
  kdPartyState?.(state.party,selfId,state);const invites=state.invites||[],sig=JSON.stringify(invites);
  if(sig!==lastInvite)inviteCards(invites);
  lastInvite=sig;
  const caption=invites.length?'Davet ('+invites.length+')':state.duel?'Düello':'Oyuncular';
  if(journalButton.title!==caption)journalButton.title=caption;journalButton.classList.toggle('kc-new',!!invites.length||!!state.duel);
  kdRoomAct=a=>{if(!pending&&token)submit(a)};kdDuelState?.(state.duel,state.duel&&who(state.duel.id)?.name);
  if(state.duel&&!lastWinner)hideHub();
  lastWinner=state.duel?'active':'';
  if(r.error&&action.op!=='send')log(r.error,'#ffaf88');
  else if(action.op==='invite'||action.op==='summon')log('Davet gönderildi.','#95eddc');
  const key=JSON.stringify([players,invites,state.guild,state.party,state.event,state.duel?.hp,state.duel?.wait,!!state.duel?.cool,!!state.duel,state.moderator,state.hidden,kdPeers.get(selected)?.v.gear]);
  if(key!==signature&&(view==='room'||view==='peer'))renderHub();
  signature=key;
 }
 const createGuild=()=>{
  if(nearNpc('muhtar'))openSys('lonca');
 };
 document.addEventListener('kd-create-guild',createGuild);
 journalButton.onclick=()=>view?hideHub():showHub();
 kdSocialPick=(x,y)=>{
  let score=Infinity,id='';
  for(const [key,a] of kdPeers){
   if(!a.ch||a.kdHidden||a.v.dead||Math.hypot(a.v.x-P.x,a.v.z-P.z)>50)continue;
   const n=kdPickScore(kdPickRect({obj:a.ch.obj}),x,y);if(n<score){id=key;score=n}
  }
  if(id){kdPicked.id=id;kdPicked.at=performance.now();hideHub();kdPlayerMenu?kdPlayerMenu(id):showHub('peer',id,x,y);return true}hideHub();kdPlayerMenu?.('');return false;
 };
 kdRoomUI={info:id=>who(id),me:()=>selfId,act,say:id=>{hideHub();open();choose(id)},look:(id,x,y)=>showHub('peer',id,x,y),state:()=>state};

 el('.kc-close').onclick=minimize;el('.kc-room').onclick=()=>{if(!active)open();connect.hidden=!connect.hidden;if(!connect.hidden)inviteBox.focus()};
 el('.kc-tabs').onclick=e=>{const b=e.target.closest('[data-kc]');if(!b)return;tabKey=b.dataset.kc;for(const q of el('.kc-tabs').children)q.classList.toggle('active',q===b);if(tabKey==='grup'||tabKey==='lonca'){const k='!'+tabKey;unseen.delete(k);if(state[tabKey==='grup'?'party':'guild']){open();choose(k)}else refresh()}if(tabKey==='ozel'){const k=[...unseen.keys()].find(k=>k&&!kdKanal(k));if(k){open();choose(k)}}draw()};
 input.addEventListener('focus',()=>{if(!active)open()});
 el('.kc-local').onclick=()=>start(null);
 connect.onsubmit=e=>{e.preventDefault();try{const [url,pass,...more]=inviteBox.value.trim().split('|'),a=kdChatInvite(url);
  if(more.length||pass!==undefined&&(!/^[0-9a-f]{64}$/.test(pass)||!/^https:|^http:\/\/(localhost|127\.0\.0\.1)(:|\/)/.test(a.url)))throw Error('Han için HTTPS veya yerel sunucu ve kişisel anahtar gerekli.');
  start({...a,pass})}catch(err){note.textContent=err.message}};
 select.onchange=()=>choose(select.value);
 mute.onclick=()=>{if(peer())submit({op:'mute',to,mute:!peer().muted})};
 write.onsubmit=e=>{e.preventDefault();if(!input.value.trim()){minimize();return}
  if(kdCanSay()&&(to==='!duyuru'||/^!\s*\S/.test(input.value))){const v=input.value.replace(/^!\s*/,'');kdDuyur(v).then(ok=>{if(ok){input.value='';minimize()}});return}
  const kn=/^\/([gl])\s+(\S[\s\S]*)$/i.exec(input.value);if(kn){choose(kn[1].toLowerCase()==='g'?'!grup':'!lonca');input.value=kn[2]}
  if(!to||kdKanal(to)||peer()&&!peer().muted)submit({op:'send',to,body:input.value});input.focus()};
 function key(e){
  if(!started||PAUSED||PAUSED_LD)return;
  if(e.isComposing&&box.contains(e.target)){e.stopImmediatePropagation();return}
  if(e.key==='Escape'&&view){e.preventDefault();e.stopImmediatePropagation();hideHub();return}
  if(e.key==='Escape'&&active){e.preventDefault();e.stopImmediatePropagation();minimize();return}
  if(box.contains(e.target)){if(typing(e)||e.key==='Enter'||e.key===' ')e.stopImmediatePropagation();return}
  if(e.key==='Enter'&&!e.repeat&&!typing(e)&&!e.target.closest?.('button,[contenteditable]')&&!anyWinOpen()){
   e.preventDefault();e.stopImmediatePropagation();open();
  }
 }
 addEventListener('keydown',key,true);
 const hide=()=>{if(link)disconnect();input.value='';inviteBox.value='';minimize()};
 const resume=()=>{if(!link)start(null)};
 addEventListener('pagehide',hide);addEventListener('pageshow',resume);
 start(null);
 return ()=>{document.removeEventListener('kd-create-guild',createGuild);kdSocialPick=null;kdChatSys=null;kdChatCard=null;disconnect();removeEventListener('keydown',key,true);removeEventListener('pagehide',hide);removeEventListener('pageshow',resume);box.remove()};
}
{
 let stop=null;
 const enter=enterWorld,exit=backToSelect;
 enterWorld=async function(...args){
  await enter.apply(this,args);
  if(started&&P?.name&&!stop){stop=kdStartChat(P.name);const back=kdRetireOld(P);if(kdJournal(P).iade){delete kdJournal(P).iade;calc();save();log('Saldırını artık INT artırıyor. STR ve SP puanların geri verildi, C ile yeniden dağıt.','#9fe08a')}if(back){log('Akçe kasası kaldırıldı. '+fmtTR(back)+' akçe kesene eklendi.','#ffd88b');refreshWins()}updHud();save()}
 };
 backToSelect=function(...args){stop?.();stop=null;return exit.apply(this,args)};
}

function kdHanPanel(data,send,done){
 const prev=document.getElementById('kdHan'),page=prev?.dataset.page,query=prev?.querySelector('input[type=search]')?.value||'';
 prev?.remove();
 const d=document.createElement('dialog');d.id='kdHan';document.body.append(d);
 const make=(root,tag,text)=>{const e=document.createElement(tag);e.textContent=text??'';root.append(e);return e};
 function button(parent,label,cb){const b=make(parent,'button',label);b.onclick=cb;return b}
 const head=make(d,'header','✦  Yelkor Hanı');
 make(head,'span',data.hero.coins.toLocaleString('tr-TR')+' han akçesi');
 button(head,'×',()=>d.close()).ariaLabel='Kapat';
 const nav=make(d,'nav'),body=make(d,'section');
 const menu=['Pazar','Tezgâhım','Hesap','Lonca','Sıralama','Nesne Market'];
 const action=(mode,item,price,more={})=>send({op:'han',mode,item,price,...more,nonce:crypto.randomUUID()});
 function confirmHan(name,price,verb,fn){
  const old=body.querySelector('.hanConfirm');old?.remove();
  const box=make(body,'article');box.className='hanConfirm';
  const info=make(box,'div',name);make(info,'small',price.toLocaleString('tr-TR')+' han akçesi');
  button(box,verb,()=>{box.remove();fn()});button(box,'Vazgeç',()=>box.remove());body.prepend(box);body.scrollTop=0
 }
 function left(s){
  const minutes=Math.ceil((s.expires-data.now)/60000);
  return !s.expires?'':Math.floor(minutes/60)+' sa '+minutes%60+' dk'
 }
 function line(parent,name,detail,kind){
  const r=make(parent,'article');
  if(kind!=null){
   const i=make(r,'i',['✹','☽','❖','♞'][kind]);
   i.style.color=['#ff8661','#71e9df','#c7a4fa','#ffd687'][kind]
  }
  const cell=make(r,'div',name);make(cell,'small',detail);return r
 }
 function draw(tab){
  d.dataset.page=tab;body.replaceChildren();
  for(const b of nav.children)b.classList.toggle('chosen',b.textContent===tab);
  if(tab===menu[0]){
   const q=make(body,'input');q.type='search';q.placeholder='Mühür, tezgâh veya satıcı ara';q.value=query;
   const controls=make(body,'nav');
   const min=make(controls,'input'),max=make(controls,'input'),order=make(controls,'select');
   for(const [el,label] of [[min,'En az'],[max,'En çok']]){el.type='number';el.placeholder=label;el.min=0;el.ariaLabel=label+' han akçesi';el.oninput=()=>q.oninput()}
   for(const name of ['Ucuzdan pahalıya','Pahalıdan ucuza','Yeni ilanlar'])make(order,'option',name);
   order.onchange=()=>q.oninput();order.ariaLabel='Sıralama';
   const list=make(body,'div');
   q.oninput=()=>{
    list.replaceChildren();
    body.querySelector('.hanConfirm')?.remove();
    const filtered=data.shop.filter(s=>s.price>=(min.valueAsNumber||0)&&s.price<=(max.valueAsNumber>=0?max.valueAsNumber:Infinity));
    filtered.sort((a,b)=>order.selectedIndex===2?b.id-a.id:order.selectedIndex===1?b.price-a.price:a.price-b.price);
    for(const s of filtered){
     const title=data.catalog[s.kind];
     if(!(title+' '+s.name+' '+(s.stall||'')).toLocaleLowerCase('tr').includes(q.value.trim().toLocaleLowerCase('tr')))continue;
     const r=line(list,title,[s.name,s.stall,left(s)].filter(Boolean).join(' · '),s.kind);
     make(r,'b',s.price.toLocaleString('tr-TR')).style.color=s.price>data.hero.coins&&!s.mine?'#ff8271':'#ffda86';
     button(r,s.mine?'Geri çek':'Satın al',()=>{
      confirmHan(title+' · '+s.name,s.price,s.mine?'İlanı kaldır':'Alımı onayla',()=>action(s.mine?'cancel':'buy',s.id,s.price))
     }).disabled=!s.mine&&s.price>data.hero.coins;
    }
    if(!list.childElementCount)make(list,'p','Uygun ilan yok. Tezgâhım bölümünden satışa çıkabilirsin.')
   };q.oninput()
  }else if(tab===menu[1]){
   make(body,'p','Mührün oyuncu listesinde görünür. Satışa çıkardığında ilanda kalır, oyun kapalıyken de satılabilir.');
   const options=make(body,'nav'),stall=make(options,'input'),duration=make(options,'select');
   stall.maxLength=24;stall.placeholder='Tezgâh adı';stall.ariaLabel=stall.placeholder;
   stall.value=data.shop.find(v=>v.mine)?.stall||'';
   for(const h of data.hours||[24])make(duration,'option',h+' saat').value=h;
   duration.value='24';duration.ariaLabel='Satış süresi';
   for(const s of data.shop.filter(v=>v.mine)){
    const r=line(body,data.catalog[s.kind],[s.stall,left(s),s.price+' han akçesi'].filter(Boolean).join(' · '),s.kind);
    button(r,'Geri çek',()=>action('cancel',s.id,s.price))
   }
   make(body,'h3','Mühürlerim · '+data.bag.length);
   for(const s of data.bag){
    const name=data.catalog[s.kind],r=line(body,name,'Unvan mührü',s.kind);
    button(r,data.hero.active===s.id?'Takılı':'Tak',()=>action('wear',s.id)).disabled=data.hero.active===s.id;
    const q=make(r,'input');q.type='number';q.min=1;q.max=1000000;q.required=true;q.placeholder='Fiyat';q.ariaLabel=name+' satış fiyatı';
    button(r,'Sat',()=>{if(!q.reportValidity())return;
     const price=q.valueAsNumber,more={stall:stall.value.trim(),duration:+duration.value};
     confirmHan(name+' · '+more.duration+' saat',price,'İlanı aç',()=>action('sell',s.id,price,more))})
   }
  }else if(tab===menu[2]){
   make(body,'p','Son 12 işlem · Han akçesi çantadaki akçeden ayrıdır.');
   for(const s of data.history)line(body,data.catalog[s.kind],(s.sold?'Satıldı  +':'Alındı  −')+s.price,s.kind);
   if(data.expired?.length){make(body,'h3','Süresi dolan son ilanlar');for(const s of data.expired)line(body,data.catalog[s.kind],'Satış olmadı · '+s.price,s.kind)}
   if(!data.history.length)make(body,'p','Henüz alışveriş yapmadın.')
  }else if(tab===menu[3]){
   make(body,'h3',data.hero.guild||'Lonca kurmak için Muhtar Tolun’a git.');
   for(const h of data.roster)line(body,h.name,h.lead?'Lonca başkanı':'Üye')
  }else if(tab===menu[5]){
   make(body,'h3','Han koleksiyonu');
   make(body,'p','Unvan mühürleri · Han akçesiyle alınır. Savaş gücünü değiştirmez.');
   const grid=make(body,'div');grid.className='hanStore';
   (data.stock||[]).forEach((price,k)=>{
    const name=data.catalog[k],r=line(grid,name,'Kalıcı unvan',k);
    button(r,price+' han akçesi',()=>confirmHan(name,price,'Satın al',()=>action('store',k+1,price))).disabled=price>data.hero.coins
   })
  }else{
   for(const [label,rows,unit] of [['Düellolar',data.ranks,'zafer'],['Loncalar',data.guilds,'üye']]){
    make(body,'h3',label);
    if(!rows.length)make(body,'p','Henüz kayıt yok.');
    rows.forEach((r,i)=>line(body,(i+1)+'.  '+r.name,r.score+' '+unit))
   }
   make(body,'p','Aynı rakibe karşı günde bir zafer sayılır. Gün UTC ile yenilenir.')
  }
 }
 for(const t of menu)button(nav,t,()=>draw(t));
 button(nav,'↻',()=>action('view')).ariaLabel='Yenile';
 d.onclose=()=>{if(d.isConnected){d.remove();done()}};
 for(const type of ['keydown','pointerdown','wheel','click'])d.addEventListener(type,e=>e.stopPropagation());
 draw(menu.includes(page)?page:menu[0]);d.showModal()
}
