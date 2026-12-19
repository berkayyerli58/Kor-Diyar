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
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+invite.key},body:JSON.stringify(payload)});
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
function kdInField(){return started&&me&&!DGS.on&&navRegion(P.x,P.z)==='yelkor'}
function kdCoopStrike(e,damage){
 const key=e.korKey||e.huntSlot?.id;
 if(e.raid&&performance.now()-kdLastWorld>2500)return true;
 if(!key||!kdInField()||(!e.chief&&!kdNearby&&!kdFights.has(key))||performance.now()-kdLastWorld>2500)return false;
 const prev=kdStrikes.get(key);
 kdStrikes.set(key,{key,x:e.x,z:e.z,damage:damage+(prev?.damage||0)});
 return true;
}
function kdPublicFrame(){
 if(!kdInField()){kdStrikes.clear();return {pose:null}}
 const hits=[...kdStrikes.values()].slice(0,12);for(const h of hits)kdStrikes.delete(h.key);
 const units=[];
 for(const e of ents)if(!e.dead&&e.huntSlot&&kdFights.get(e.huntSlot.id)?.lead&&units.length<10)units.push({key:e.huntSlot.id,x:e.x,z:e.z});
 return {pose:{x:P.x,z:P.z,face,cls:P.cls,title:P.title,gear:P.eq?SLOTS.slice(0,5).map(k=>P.eq[k]?itemName(P.eq[k]):null):[],lvl:P.lvl,showGM:typeof MYNP!=='undefined'&&!!MYNP.querySelector('.kd-gm'),dead,clip:me.an.cur?.getClip()?.name||'idle'},hits,units};
}
function kdRemovePeer(id){
 const a=kdPeers.get(id);kdPeers.delete(id);
 if(!a?.ch)return;
 a.label?.remove();scene.remove(a.ch.obj);a.an.reset();a.ch.mixer.uncacheRoot(a.ch.mixer.getRoot());
 for(const m of a.ch.mats){const i=csmMats.indexOf(m);if(i>=0)csmMats.splice(i,1);m.dispose()}
 a.ch.obj.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()});
}
let kdSiege=null;
const kdRaidPack=[];
function kdEndSiege(){
 for(const e of kdRaidPack){releaseHuntSlot(e.huntSlot);kdStrikes.delete(e.huntSlot.id)}
 kdRaidPack.length=0;kdSiege=null;
}
function kdRaidFrame(r){
 if(!r||!Number.isSafeInteger(r.hour)||!Number.isInteger(r.wave)||r.wave< -1||r.wave>3||!Array.isArray(r.down)){kdEndSiege();return}
 if(!kdSiege||kdSiege.hour!==r.hour||kdSiege.wave!==r.wave){
  kdEndSiege();
  const msg=['Kor İstilası yaklaşıyor · Kuzey Kapısı','Kuzey Kapısı · İlk dalga','Kuzey Kapısı · İkinci dalga','Kor Muhafızı geldi!','Kuzey kapısı savunuldu!'][r.wave+1];
  banner(msg);log(msg,'#ffb165');
 }
 kdSiege=r;
 if(r.wave===3&&r.reward){
  const j=kdJournal(P);
  if(j.lastRaid!==r.hour){j.lastRaid=r.hour;P.mats.chest_kor=(P.mats.chest_kor||0)+1;
   if(r.hero){j.hero=true;P.title='Yelkor Kahramanı'}
   log('Kor Sandığı envantere eklendi.'+(r.hero?' Yelkor Kahramanı unvanı açıldı!':''),'#ffdb83');save();refreshWins()}
 }
 if(r.wave<0||r.wave>2||kdRaidPack.length||Math.hypot(P.x+86,P.z+111)>110)return;
 const type=['vadi_tilki','vadi_ayi','sirt_ayi'][r.wave],c=CFG.monsters[type];
 const anchor=HUNT_CAMPS.find(v=>v.id==='hunt_0_5');
 if(!anchor||!STARTER_MODELS.has(type))return;
 for(let i=0;i<[3,4,1][r.wave];i++){
  const id='raid_'+r.hour+'_'+r.wave+'_'+i;
  if(r.down.includes(id))continue;
  const home=anchor.slots[i]?.pos||anchor.slots[0]?.pos;if(!home)continue;
  let pos=home;
  for(let j=0;j<12;j++){
   const a=i*2.4+j*Math.PI/6,x=home[0]+3*Math.cos(a),z=home[1]+3*Math.sin(a);
   if(walkable(x,z)&&HUNT_SLOTS.every(s=>Math.hypot(x-s.pos[0],z-s.pos[1])>2.3)&&kdRaidPack.every(e=>Math.hypot(x-e.huntSlot.pos[0],z-e.huntSlot.pos[1])>2.3)){pos=[x,z];break}
  }
  const e=spawnMob(type,false,...pos);if(!e)continue;
  e.huntSlot={id,pos,ent:e};e.raid=true;e.passive=false;e.elite=true;e.slamAt=now+5;
  e.chief={...c,name:['Kor Tilkisi','Kor Domuzu','Kor Muhafızı'][r.wave],aggro:10,respawn:1000,size:c.size*(r.wave===2?1.8:1.22)};
  e.hp=e.maxhp=[250,450,3800][r.wave];e.obj.scale.setScalar(e.chief.size);kdRaidPack.push(e);
 }
}
function kdStopWorld(){
 kdEndSiege();
 for(const id of kdPeers.keys())kdRemovePeer(id);
 kdNearby=false;kdStrikes.clear();kdFights.clear();kdServerOffset=0;
}
function kdPeerName(label,v){
 const gm=v.gm===true;
 const level=Number.isInteger(v.lvl)&&v.lvl>0&&v.lvl<=100?'Lv. '+v.lvl:'';
 const key=JSON.stringify([gm,level,v.name,v.party,v.guild,v.title]);
 if(label.dataset.tag===key)return;
 label.dataset.tag=key;
 label.className='k-np me kd-peer';
 label.innerHTML=(gm?'<div class="k-staff kd-gm"><i aria-hidden="true"></i><span>GM</span><i aria-hidden="true"></i></div>':'')+
  '<div class="k-nl"><span class="k-lv2"></span><b></b></div>';
 label.querySelector('.k-lv2').textContent=level;
 const name=label.querySelector('b');name.textContent=v.name;
 if(!gm)name.style.color=v.party?'#9ff797':'#95eddc';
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
 const peers=w.peers.slice(0,8).filter(v=>v&&typeof v.id==='string'&&typeof v.name==='string'&&kdClassAvailable(v.cls)&&[v.x,v.z,v.face].every(Number.isFinite)&&Math.hypot(P.x-v.x,P.z-v.z)<160);
 kdNearby=!!peers.length;
 for(const id of kdPeers.keys())if(!peers.some(v=>v.id===id))kdRemovePeer(id);
 for(const v of peers){const a=kdPeers.get(v.id);if(a){a.v=v;if(a.label)kdPeerName(a.label,v)}else kdAddPeer(v)}
 const previous=new Set(kdFights.keys());kdFights.clear();
 for(const f of w.state)if(f&&[f.x,f.z,f.hp,f.remaining].every(Number.isFinite))kdFights.set(f.key,f);
 for(const e of ents.slice()){
  if(!e.huntSlot&&!e.korKey)continue;
  const key=e.korKey||e.huntSlot.id,f=kdFights.get(key);
  if(!f&&previous.has(key)&&e.chief&&e.dead)e.rT=0;
  if(!f&&previous.has(key)&&!e.dead){e.hp=e.maxhp;if(e.korKey){e.waveDone=0;e.obj.userData.crack=0}}
  if(!f||Math.hypot(f.x-(e.hx??e.x),f.z-(e.hz??e.z))>34)continue;
  if(f.hp===0){
   if(!e.dead){
    e.hp=0;
    if(f.credit&&!e.raid&&!dead&&d2(e)<45){e.kdPartyBonus=!!f.group;kill(e);log('Ortak av · '+cfgOf(e).name,'#95eddc')}
    else if(e.korKey){e.dead=true;e.obj.visible=false;if(target===e)setTarget(null)}
    else{e.dead=true;e.an.once('death',1,.15);e.an.lock=99;e.dyingT=2.6;if(target===e)setTarget(null)}
   }
   e.rT=clamp(f.remaining/1000,.01,e.chief?7200:e.korKey?120:20);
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
 if(!kdInField()||performance.now()-kdLastWorld>3000){if(kdNearby||kdFights.size||kdSiege)kdStopWorld();return}
 for(const a of kdPeers.values()){
  if(!a.ch)continue;
  const {v,ch,an,label}=a,k=1-Math.exp(-13*dt),p=ch.obj.position;
  p.x+=(v.x-p.x)*k;p.z+=(v.z-p.z)*k;p.y=gY(p.x,p.z);
  const delta=v.face-ch.obj.rotation.y;ch.obj.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*k;
  if(v.dead&&!a.dead){an.once('death');an.lock=99}
  if(!v.dead){if(a.dead)an.reset();an.loop(Object.hasOwn(ch.acts,v.clip)&&v.clip!=='ride'?v.clip:'idle')}
  a.dead=v.dead;an.update(dt);
  screen.copy(p);screen.y+=CLASSES[v.cls].h*KCH_S+.22;screen.project(camera);
  const hidden=v.dead||screen.z>1||screen.z< -1||Math.hypot(p.x-P.x,p.z-P.z)>50;
  label.style.display=hidden?'none':'';
  if(!hidden){label.style.left=(screen.x+1)*innerWidth/2+'px';label.style.top=(1-screen.y)*innerHeight/2+'px'}
 }
}}

// Character-owned journal. Use the same calendar for all Turkish players.
const kdSpirits=[
 ['Ateş','atk',2,'Saldırı',0xff7639],['Buz','def',2,'Savunma',0x6ad6ff],
 ['Yıldırım','aspd',1,'Saldırı hızı %',0xffdf62],['Ay','crit',1,'Kritik %',0xc19fff],['Kan','leech',.5,'Can çalma %',0xff355a]
];
const kdTitles=['Acemi','Savaşçı','Kahraman','Efsane','İmparator'],kdGoals=[0,25,100,500,1500];
function kdJournal(p,time=Date.now()){
 const j=p.korJournal??={kills:0,days:0,claimed:[],stats:[0,0,0],spirit:-1,rank:1};
 const day=Math.floor((time+10800000)/86400000),week=Math.floor((day+3)/7);
 if(j.day==null||j.day<day){j.day=day;j.today=0;j.seconds=0;j.login=false;j.hunt=false;j.time=false}
 if(j.week==null||j.week<week){j.week=week;j.stones=0;j.weekly=false}
 return j;
}
function kdRewards(p,j){
 const day=(j.days-(j.login?1:0))%30+1;
 return [
  ['login','Giriş • '+day+'/30',true,day*15,day%5===0?3:0],
  ['hunt','Günlük av • '+Math.min(10,j.today)+'/10',j.today>=10,180,1],
  ['time','Aktif süre • '+Math.min(20,Math.floor(j.seconds/60))+'/20 dk',j.seconds>=1200,150,1],
  ['weekly','Haftalık Kor Taşı • '+Math.min(j.stones,5)+'/5',j.stones>=5,750,5],
  ...[1,5,10,15,20,25].map(l=>['lv'+l,l===1?'Başlangıç sandığı':'Sv. '+l+' sandığı',p.lvl>=l,100+l*25,l===1?1:l/5]),
  ...kdGoals.slice(1).map((n,i)=>['medal'+i,kdTitles[i+1]+' • '+n+' av',j.kills>=n,n*2,2+i])
 ];
}
function kdClaim(p,key,time){
 const j=kdJournal(p,time),r=kdRewards(p,j).find(v=>v[0]===key);
 if(!r||!r[2]||j.claimed.includes(key)||j[key])return false;
 if(['login','hunt','time','weekly'].includes(key))j[key]=true;else j.claimed.push(key);
 if(key==='login')j.days++;
 p.gold+=r[3];p.mats.upstone=(p.mats.upstone||0)+r[4];return true;
}
function kdBank(p,n,put){
 const j=kdJournal(p),balance=j.bank||0;
 if(!Number.isSafeInteger(n)||n<=0||n>(put?p.gold:balance))return false;
 const delta=put?n:-n;
 if(!Number.isSafeInteger(balance+delta)||!Number.isSafeInteger(p.gold-delta))return false;
 j.bank=balance+delta;p.gold-=delta;return true;
}
function kdRareSet(p){const a=p.eq?.silah,b=p.eq?.zirh;return a?.r>=3&&b?.r>=3&&a.tier===b.tier}
function kdProgressBonus(p,s){
 const j=p.korJournal;
 if(j){
  s.atk+=j.stats[0];s.def+=j.stats[1];s.crit+=j.stats[2]*.25;
  const spirit=kdSpirits[j.spirit];if(spirit)s[spirit[1]]+=spirit[2]*j.rank;
 }
 if(kdRareSet(p)){s.atk+=4;s.def+=4}
 s.crit=Math.min(s.crit,80);s.aspd=Math.min(s.aspd,100);
}
let kdRoomEvent=false,kdSocialPick=null;
{const prev=calc;calc=function(){prev();if(S&&P)kdProgressBonus(P,S)}}
{const prev=kill;kill=function(e){
 if(e.dead)return;
 const j=kdJournal(P);
 if(e.kind==='mob'&&!e.guard){j.kills++;j.today++;const n=kdGoals.indexOf(j.kills);if(n>0)log('Unvan açıldı · '+kdTitles[n],'#ffd88b')}
 if(e.korKey)j.stones++;
 const bonus=(kdRoomEvent?50:0)+(e.kdPartyBonus?10:0);
 S.expb+=bonus;if(kdRoomEvent)S.dropb=(S.dropb||0)+25;
 try{return prev(e)}finally{if(bonus)calc();e.kdPartyBonus=false}
}}
{let orb=null,elapsed=0;const prev=update;update=function(dt){
 prev(dt);
 if(orb)orb.visible=false;
 if(!started||!me||dead||PAUSED||document.hidden)return;
 elapsed+=Math.min(dt,.25);
 if(elapsed>=1){kdJournal(P).seconds+=Math.floor(elapsed);elapsed%=1}
 const j=P.korJournal,r=kdSpirits[j?.spirit];if(!r)return;
 if(!orb){orb=new THREE.Mesh(new THREE.IcosahedronGeometry(.064,1),new THREE.MeshBasicMaterial({transparent:true,opacity:.88,depthWrite:false}));scene.add(orb)}
 orb.visible=true;orb.material.color.setHex(r[4]);orb.scale.setScalar(.85+j.rank*.1);
 orb.position.set(P.x+Math.cos(now*1.8)*.82,me.obj.position.y+1.38+Math.sin(now*3)*.18,P.z+Math.sin(now*1.8)*.82);
}}

function kdStartChat(name){
 const box=document.createElement('section');box.id='kd-chat';
 box.innerHTML=`<button class="kc-pill" type="button">Sohbet · Enter</button>
 <div class="kc-panel" hidden>
  <header><strong>Sohbet</strong><span class="kc-status"></span><button type="button" class="kc-room">Oda</button><button type="button" class="kc-close" aria-label="Küçült">−</button></header>
  <form class="kc-connect" hidden><small>Yelkor’da konum, sınıf ve av bilgisi paylaşılır. Yerel oda aynı tarayıcıdaki sekmeleri bağlar. Diğer cihazlar için güvendiğin sunucunun davetini gir. Yerel ağda HTTP şifrelenmez.</small><input type="password" maxlength="400" autocomplete="off" aria-label="Oda daveti" placeholder="Oda daveti"><button>Katıl</button><button type="button" class="kc-local">Yerel</button></form>
  <div class="kc-tabs"><button type="button" class="kc-all">Genel</button><select aria-label="Özel mesaj alıcısı"></select><button type="button" class="kc-mute" hidden>Sustur</button></div>
  <div class="kc-feed" role="log" aria-live="polite"></div>
  <div class="kc-notice" role="status"></div>
  <form class="kc-write"><input maxlength="240" autocomplete="off" aria-label="Mesaj" placeholder="Genel sohbete yaz…"><button>Gönder</button></form>
 </div>`;
 $('#hud').appendChild(box);
 const el=s=>box.querySelector(s),pill=el('.kc-pill'),panel=el('.kc-panel'),status=el('.kc-status'),feed=el('.kc-feed'),note=el('.kc-notice'),write=el('.kc-write'),input=el('.kc-write input'),select=el('select'),mute=el('.kc-mute'),all=el('.kc-all'),connect=el('.kc-connect'),inviteBox=el('.kc-connect input');
 let link=null,timer=null,token='',selfId='',cursor=0,players=[],messages=[],to='',busy=false,remote=false,known='',pending=false,queued=null;
 const unseen=new Map(),drafts=new Map(),names=new Map();
 const label=(id,n)=>n+' #'+id.slice(0,5),peer=()=>players.find(p=>p.id===to);
 const thread=m=>!m.to?'':m.id===selfId?m.to:m.id;
 function refresh(){
  const n=[...unseen.values()].reduce((a,b)=>a+b,0);
  pill.textContent=n?'Sohbet · '+n+' yeni':'Sohbet · Enter';
  all.textContent='Genel'+(unseen.get('')?' ('+unseen.get('')+')':'');
  all.classList.toggle('active',!to);
  const signature=JSON.stringify([players,to,[...unseen]]);
  if(signature!==known){
   known=signature;select.replaceChildren(new Option('Özel mesaj',''));
   for(const p of players)if(p.id!==selfId)names.set(p.id,p.name);
   const ids=new Set([...players.filter(p=>p.id!==selfId).map(p=>p.id),...messages.map(thread).filter(Boolean)]);
   if(to)ids.add(to);
   for(const id of ids){
    const p=players.find(p=>p.id===id);
    select.add(new Option(label(id,names.get(id)||'Oyuncu')+(p?.muted?' · sessiz':p?'':' · ayrıldı')+(unseen.get(id)?' ('+unseen.get(id)+')':''),id));
   }
   select.value=to;
  }
  mute.hidden=!peer();mute.textContent=peer()?.muted?'Sesi aç':'Sustur';
  input.placeholder=to?'Özel · '+(names.get(to)||'Oyuncu'):'Genel sohbete yaz…';
  write.querySelector('button').disabled=!token||pending||!!to&&(!peer()||peer().muted);
 }
 function draw(){
  feed.replaceChildren();
  for(const m of messages.filter(m=>thread(m)===to).slice(-70)){
   const row=document.createElement('div'),author=document.createElement('button'),time=document.createElement('time');
   time.textContent=new Date(m.time).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})+' ';
   author.type='button';author.textContent=m.id===selfId?'Sen':label(m.id,m.name);author.disabled=m.id===selfId;
   author.onclick=()=>choose(m.id);row.append(time,author,document.createTextNode('  '+m.body));feed.append(row);
  }
  if(!feed.childElementCount)feed.textContent=to?'Bu konuşmayı yalnızca ikiniz görürsünüz.':'Henüz mesaj yok. Özel mesaj için oyuncu seç.';
  feed.scrollTop=feed.scrollHeight;
 }
 function choose(id){
  drafts.set(to,input.value);to=id;input.value=drafts.get(to)||'';unseen.delete(to);note.textContent='';refresh();draw();input.focus();
 }
 function open(){
  panel.hidden=false;pill.hidden=true;
  if(unseen.size&&!unseen.has(to)&&!input.value)choose(unseen.keys().next().value);
  unseen.delete(to);refresh();draw();input.focus();
 }
 function minimize(){panel.hidden=true;connect.hidden=true;pill.hidden=false;document.activeElement?.blur();refresh()}
 function disconnect(){hideHub();state={};kdRoomEvent=false;kdStopWorld();clearTimeout(timer);link?.close(token);link=null;token=''}
 async function run(action={op:'poll'}){
  if(!link||busy)return;
  clearTimeout(timer);busy=true;
  const current=link,destination=to;let delay=remote?1400:650;
  try{
   const r=await current.request({...kdPublicFrame(),...(token?{...action,token,since:cursor}:{op:'join',name})});
   if(link!==current)return;
   if(r.kicked){disconnect();status.textContent='Odadan çıkarıldın';log('Oda sahibi bağlantını sonlandırdı.');busy=pending=false;refresh();return}
   if(r.expired){hideHub();state={};kdRoomEvent=false;kdStopWorld();token='';queued=null;input.value='';drafts.clear();messages=[];feed.replaceChildren();status.textContent='Yeniden bağlanıyor';if(action.op==='send')note.textContent='Oturum bitti. Tekrar gönder.';return}
   if(!r.token||!Array.isArray(r.players)||!Array.isArray(r.messages))throw Error(r.error||'Oda yanıtı geçersiz.');
   const joining=!token;if(joining||status.textContent==='Bağlantı yok')note.textContent='';
   if(joining){lastWinner='';messages=[];unseen.clear();names.clear();to='';known='';drafts.clear()}
   token=r.token;selfId=r.id;players=r.players;cursor=r.cursor;
   if(kdInField())kdRaidFrame(r.world?.raid);kdWorldReply(r.world);syncHub(r,action);
   if(r.world)delay=document.hidden?1200:kdNearby||[...kdFights.values()].some(f=>f.hp>0)?120:850;
   if(joining&&remote&&!r.world&&kdInField())note.textContent='Bu oda yalnızca sohbet destekliyor. Sunucuyu güncelle.';
   status.textContent=(remote?'Oda':'Yerel')+' · '+players.length+' kişi · #'+selfId.slice(0,5);
   if(r.error)note.textContent=r.error;
   else if(action.op==='send'){
    if(to===destination&&input.value===action.body)input.value='';
    if(drafts.get(destination)===action.body)drafts.delete(destination);
    note.textContent='';
   }
   let redraw=joining;
   for(const m of r.messages){
    if(typeof m.body!=='string'||typeof m.id!=='string'||typeof m.to!=='string'||m.to&&m.id!==selfId&&m.to!==selfId)continue;
    names.set(m.id,m.name);if(m.to)names.set(m.to,m.recipient);
    messages.push(m);const id=thread(m);if(id===to)redraw=true;
    if(!joining&&m.id!==selfId&&(panel.hidden||id!==to))unseen.set(id,(unseen.get(id)||0)+1);
   }
   if(messages.length>250)messages=messages.slice(-250);
   if(redraw&&!panel.hidden)draw();
  }catch(err){
   if(link!==current)return;
   kdRoomEvent=false;kdStopWorld();status.textContent='Bağlantı yok';note.textContent=action.op==='send'?'Teslim doğrulanamadı.':err.message;delay=5000;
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
 const journalButton=document.createElement('button');journalButton.type='button';journalButton.textContent='Kor Günlüğü';journalButton.className='kc-pill';pill.after(journalButton);
 const kinds={summon:'GM yanına ışınlan',friend:'Arkadaşlık',party:'Grup',guild:'Lonca',duel:'Düello'};
 let state={},view='',selected='',signature='',lastNotice='',lastReport='',lastInvite='',lastWinner='';
 const who=id=>players.find(x=>x.id===id);
 function hideHub(){view='';hub.hidden=true;hub.replaceChildren()}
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
  const head=row('Kor Günlüğü','header');button('×',hideHub,head);
  for(const [key,n] of [['room','Oyuncular'],['rewards','Ödüller'],['spirit','Gelişim']]){
   const b=button(n,()=>{hub.scrollTop=0;showHub(key)});b.classList.toggle('active',view===key);
  }
  const j=kdJournal(P);
  const commit=()=>{calc();save();refreshWins();updHud();renderHub()};
  if(view==='rewards'){
   row('Akçe kasası • '+(j.bank||0)+' akçe','h4');
   for(const put of [true,false])button(put?'Yatır':'Çek',()=>{
    const n=Number(prompt('Akçe miktarı'));
    if(!kdBank(P,n,put)){log('Geçersiz tutar veya yetersiz bakiye.');return}
    commit();
   });
   row('Yelkor • '+j.kills+' av  ·  '+j.days+' giriş günü','h4');
   for(const [k,n,ready,g,u] of kdRewards(P,j)){
    const claimed=j.claimed.includes(k)||j[k],d=row(n);
    button(claimed?'Alındı':ready?'Aç':'Kilitli',()=>{if(kdClaim(P,k)){log('+'+g+' akçe · +'+u+' geliştirme taşı','#ffdc80');commit()}},d,!!claimed||!ready);
    row(g+' akçe'+(u?' · '+u+' geliştirme taşı':''),'small');
   }
  }else if(view==='spirit'){
   const left=P.lvl-1-j.stats.reduce((a,b)=>a+b,0);
   row('Statü • '+left+' puan','h4');
   ['Saldırı +1','Savunma +1','Kritik +%0,25'].forEach((n,i)=>button(n+' ('+j.stats[i]+')',()=>{if(left>0){j.stats[i]++;commit()}},hub,left<=0));
   row('Aynı kademeden iki nadir parça (silah ve zırh) • +4 saldırı ve savunma '+(kdRareSet(P)?'✓':''),'small');
   row('Kor Ruhu • Kademe '+j.rank+'/5','h4');
   for(const [i,r] of kdSpirits.entries())button((j.spirit===i?'◆ ':'')+r[0]+' · '+r[3]+' +'+r[2]*j.rank,()=>{j.spirit=i;commit()});
   const cost=2*j.rank;button(j.rank===5?'En yüksek kademe':'Geliştir · '+cost+' taş',()=>{if(P.mats.upstone>=cost&&j.rank<5){P.mats.upstone-=cost;j.rank++;commit()}},hub,j.spirit<0||j.rank===5||!(P.mats.upstone>=cost));
   row('Ruh değiştirmek ücretsizdir. Kademe korunur.','small');
   row('Unvan • '+j.kills+' av','h4');
   if(j.hero)button('Yelkor Kahramanı',()=>{P.title='Yelkor Kahramanı';commit()});
   kdTitles.forEach((n,i)=>button(n+' · '+kdGoals[i],()=>{P.title=P.title===n?'':n;commit()},hub,j.kills<kdGoals[i]).classList.toggle('active',P.title===n));
  }else if(view==='peer'){
   const u=who(selected),v=kdPeers.get(selected)?.v;
   if(!u){row('Oyuncu ayrıldı.');return}
   row(label(u.id,u.name)+' · '+(v?CLASSES[v.cls].n+' · Lv. '+u.lvl:'Odada'),'h4');
   if(u.guild)row('Lonca · '+u.guild,'small');
   button('Özel mesaj',()=>{hideHub();open();choose(u.id)});
   for(const [kind,title] of Object.entries(kinds)){
    if(kind==='summon')continue;
    if(kind==='guild'&&!state.guild)continue;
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
   row('Kor İstilası • Kuzey Kapısı','h4');
   row('Her saat başında iki dalga ve Kor Muhafızı. Savunma süresi 15 dakika.','small');
   if(state.event)row('Etkinlik · Av TP +%50 · Ganimet şansı +%25','h4');
   for(const req of state.invites||[]){
    const d=row((who(req.id)?.name||'Oyuncu')+' · '+kinds[req.kind]);
    for(const accept of [true,false])button(accept?'Kabul':'Ret',()=>act({op:'answer',kind:req.kind,to:req.id,accept}),d);
   }
   const d=state.duel;
   if(d){
    row('Düello · '+(who(d.id)?.name||'Rakip'),'h4');
    row('Sen '+d.hp[selfId]+'  /  Rakip '+d.hp[d.id]);
    button(d.winner?'Kazandı · '+d.winner:d.wait>0?'Başlıyor · '+d.wait:d.cool?'Hazırlanıyor':'Vur',()=>act({op:'strike',to:d.id}),hub,!!d.winner||d.wait>0||!!d.cool);
    button('Bitir',()=>act({op:'quit',kind:'duel'}));
    row('6 adım içinde kal. Düello canı ayrıdır.','small');
   }
   row('Oda • '+players.length+' kişi','h4');
   if(state.party)button('Gruptan ayrıl',()=>act({op:'quit',kind:'party'}));
   if(state.guild)button(state.guild+' · Ayrıl',()=>act({op:'quit',kind:'guild'}));
   else button('Lonca kur',()=>{const name=prompt('Oda loncasının adı');if(name)act({op:'guild',name})});
   if(state.moderator){
    button('Duyuru',()=>{const body=prompt('Oda duyurusu');if(body)act({op:'announce',body})});
    button('10 dk av etkinliği',()=>act({op:'event'}));
    button(state.hidden?'Görünür ol':'Karakteri gizle',()=>act({op:'hide'}));
    for(const e of ents)if(e.chief&&!e.raid&&e.dead)button(e.chief.name+' • Canlandır',()=>act({op:'revive',key:e.huntSlot.id}));
    if(staffCan('test'))for(const k of ['silah','zirh'])button('Test • '+TYPES[k].n,()=>{
     if(!staffCan('test')||invFree()<=0){log('Envanteri ve yetkini kontrol et.');return}
     const it=makeItem(k,P.lvl,3,0);P.inv.push(it);kdTagClassGear(P);admLog('Test eşyası '+itemName(it));commit();
    });
   }
   row('Arkadaşlık, grup ve lonca bu oda oturumu boyunca geçerli. Grupça aynı ava vurursanız +%10 TP.','small');
   row('Seviye sıralaması','h4');
   [...players].sort((a,b)=>b.lvl-a.lvl).forEach((u,i)=>{
    const b=button((i+1)+'. '+(u.friend?'★ ':'')+label(u.id,u.name)+' · Lv. '+(u.lvl||'—')+(u.party?' · Grup':'')+(u.guild?' · '+u.guild:''),()=>showHub('peer',u.id),hub,u.id===selfId);
    b.style.width='98%';
   });
  }
  hub.scrollTop=scroll;
 }
 function syncHub(r,action){
  state=r.social||{};kdRoomEvent=!!state.event;
  if(state.travel&&kdInField()&&!dead&&(action.op==='goto'&&state.moderator||action.op==='answer'&&action.kind==='summon'&&action.accept)){
   const {x,z}=state.travel;
   if(Number.isFinite(x)&&Number.isFinite(z)&&navRegion(x,z)==='yelkor'){
    for(let i=0;i<16;i++){
     const tx=x+2*Math.cos(i*.4),tz=z+2*Math.sin(i*.4);
     if(!walkable(tx,tz))continue;
     clearMoveState();P.x=tx;P.z=tz;P.y=gY(tx,tz);me.obj.position.set(tx,P.y,tz);hideHub();break;
    }
   }
  }
  if(state.report&&state.report.id!==lastReport){lastReport=state.report.id;banner(state.report.body);log(state.report.body,'#ffdc80')}
  if(state.notice&&lastNotice!==state.notice.id){lastNotice=state.notice.id;banner('GM · '+state.notice.body);log('GM · '+state.notice.body,'#ffcc70')}
  const invites=state.invites||[],sig=JSON.stringify(invites);
  if(invites.length&&sig!==lastInvite)log('Yeni davet · Kor Günlüğü → Oyuncular','#92edd0');
  lastInvite=sig;const raidText=kdSiege&&kdSiege.wave<3?'Kor İstilası · '+Math.floor(kdSiege.left/60)+':'+String(kdSiege.left%60).padStart(2,'0'):'Kor Günlüğü';
  const caption=invites.length?'Davet ('+invites.length+')':state.duel?'Düello':raidText;
  if(journalButton.textContent!==caption)journalButton.textContent=caption;
  if(state.duel&&!lastWinner)showHub('room');
  lastWinner=state.duel?'active':'';
  if(r.error&&action.op!=='send')log(r.error,'#ffaf88');
  else if(action.op==='invite'||action.op==='summon')log('Davet gönderildi.','#95eddc');
  const key=JSON.stringify([players,invites,state.guild,state.party,state.event,state.duel?.hp,state.duel?.wait,!!state.duel?.cool,!!state.duel,state.moderator,state.hidden,kdPeers.get(selected)?.v.gear]);
  if(key!==signature&&(view==='room'||view==='peer'))renderHub();
  signature=key;
 }
 journalButton.onclick=()=>view?hideHub():showHub();
 kdSocialPick=(x,y)=>{
  let score=Infinity,id='';
  for(const [key,a] of kdPeers){
   if(!a.ch||a.v.dead||Math.hypot(a.v.x-P.x,a.v.z-P.z)>50)continue;
   const n=kdPickScore(kdPickRect({obj:a.ch.obj}),x,y);if(n<score){id=key;score=n}
  }
  if(id)showHub('peer',id,x,y);else hideHub();
 };

 pill.onclick=open;el('.kc-close').onclick=minimize;el('.kc-room').onclick=()=>{connect.hidden=!connect.hidden;if(!connect.hidden)inviteBox.focus()};
 el('.kc-local').onclick=()=>start(null);
 connect.onsubmit=e=>{e.preventDefault();try{start(kdChatInvite(inviteBox.value))}catch(err){note.textContent=err.message}};
 all.onclick=()=>choose('');select.onchange=()=>choose(select.value);
 mute.onclick=()=>{if(peer())submit({op:'mute',to,mute:!peer().muted})};
 write.onsubmit=e=>{e.preventDefault();if(input.value.trim()&&(!to||peer()&&!peer().muted))submit({op:'send',to,body:input.value});input.focus()};
 function key(e){
  if(!started||PAUSED||PAUSED_LD)return;
  if(e.isComposing&&box.contains(e.target)){e.stopImmediatePropagation();return}
  if(e.key==='Escape'&&view){e.preventDefault();e.stopImmediatePropagation();hideHub();return}
  if(e.key==='Escape'&&!panel.hidden){e.preventDefault();e.stopImmediatePropagation();minimize();return}
  if(box.contains(e.target)){if(typing(e)||e.key==='Enter'||e.key===' ')e.stopImmediatePropagation();return}
  if(e.key==='Enter'&&!e.repeat&&!typing(e)&&!e.target.closest?.('button,[contenteditable]')&&!anyWinOpen()){
   e.preventDefault();e.stopImmediatePropagation();open();
  }
 }
 addEventListener('keydown',key,true);
 const hide=()=>{if(link)disconnect();feed.replaceChildren();input.value='';inviteBox.value='';minimize()};
 const resume=()=>{if(!link)start(null)};
 addEventListener('pagehide',hide);addEventListener('pageshow',resume);
 start(null);
 return ()=>{kdSocialPick=null;disconnect();removeEventListener('keydown',key,true);removeEventListener('pagehide',hide);removeEventListener('pageshow',resume);box.remove()};
}
{
 let stop=null;
 const enter=enterWorld,exit=backToSelect;
 enterWorld=async function(...args){
  await enter.apply(this,args);
  if(started&&P?.name&&!stop)stop=kdStartChat(P.name);
 };
 backToSelect=function(...args){stop?.();stop=null;return exit.apply(this,args)};
}
