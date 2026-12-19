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
 if(!key||!kdInField()||(!kdNearby&&!kdFights.has(key))||performance.now()-kdLastWorld>2500)return false;
 const prev=kdStrikes.get(key);
 kdStrikes.set(key,{key,x:e.x,z:e.z,damage:damage+(prev?.damage||0)});
 return true;
}
function kdPublicFrame(){
 if(!kdInField()){kdStrikes.clear();return {pose:null}}
 const hits=[...kdStrikes.values()].slice(0,12);for(const h of hits)kdStrikes.delete(h.key);
 const units=[];
 for(const e of ents)if(!e.dead&&e.huntSlot&&kdFights.get(e.huntSlot.id)?.lead&&units.length<10)units.push({key:e.huntSlot.id,x:e.x,z:e.z});
 return {pose:{x:P.x,z:P.z,face,cls:P.cls,lvl:P.lvl,showGM:typeof MYNP!=='undefined'&&!!MYNP.querySelector('.kd-gm'),dead,clip:me.an.cur?.getClip()?.name||'idle'},hits,units};
}
function kdRemovePeer(id){
 const a=kdPeers.get(id);kdPeers.delete(id);
 if(!a?.ch)return;
 a.label?.remove();scene.remove(a.ch.obj);a.an.reset();a.ch.mixer.uncacheRoot(a.ch.mixer.getRoot());
 for(const m of a.ch.mats){const i=csmMats.indexOf(m);if(i>=0)csmMats.splice(i,1);m.dispose()}
 a.ch.obj.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()});
}
function kdStopWorld(){
 for(const id of kdPeers.keys())kdRemovePeer(id);
 kdNearby=false;kdStrikes.clear();kdFights.clear();kdServerOffset=0;
}
function kdPeerName(label,v){
 const gm=v.gm===true;
 const level=Number.isInteger(v.lvl)&&v.lvl>0&&v.lvl<=100?'Lv. '+v.lvl:'';
 const key=JSON.stringify([gm,level,v.name]);
 if(label.dataset.tag===key)return;
 label.dataset.tag=key;
 label.className='k-np me kd-peer';
 label.innerHTML=(gm?'<div class="k-staff kd-gm"><i aria-hidden="true"></i><span>GM</span><i aria-hidden="true"></i></div>':'')+
  '<div class="k-nl"><span class="k-lv2"></span><b></b></div>';
 label.querySelector('.k-lv2').textContent=level;
 const name=label.querySelector('b');name.textContent=v.name;
 if(!gm)name.style.color='#95eddc';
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
  if(!f&&previous.has(key)&&!e.dead){e.hp=e.maxhp;if(e.korKey){e.waveDone=0;e.obj.userData.crack=0}}
  if(!f||Math.hypot(f.x-(e.hx??e.x),f.z-(e.hz??e.z))>34)continue;
  if(f.hp===0){
   if(!e.dead){
    e.hp=0;
    if(f.credit&&!dead&&d2(e)<45){kill(e);log('Ortak av · '+cfgOf(e).name,'#95eddc')}
    else if(e.korKey){e.dead=true;e.obj.visible=false;if(target===e)setTarget(null)}
    else{e.dead=true;e.an.once('death',1,.15);e.an.lock=99;e.dyingT=2.6;if(target===e)setTarget(null)}
   }
   e.rT=clamp(f.remaining/1000,.01,e.korKey?120:20);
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
 if(!kdInField()||performance.now()-kdLastWorld>3000){if(kdNearby||kdFights.size)kdStopWorld();return}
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
 function disconnect(){kdStopWorld();clearTimeout(timer);link?.close(token);link=null;token=''}
 async function run(action={op:'poll'}){
  if(!link||busy)return;
  clearTimeout(timer);busy=true;
  const current=link,destination=to;let delay=remote?1400:650;
  try{
   const r=await current.request({...kdPublicFrame(),...(token?{...action,token,since:cursor}:{op:'join',name})});
   if(link!==current)return;
   if(r.expired){kdStopWorld();token='';queued=null;input.value='';drafts.clear();messages=[];feed.replaceChildren();status.textContent='Yeniden bağlanıyor';if(action.op==='send')note.textContent='Oturum bitti. Tekrar gönder.';return}
   if(!r.token||!Array.isArray(r.players)||!Array.isArray(r.messages))throw Error(r.error||'Oda yanıtı geçersiz.');
   const joining=!token;if(joining||status.textContent==='Bağlantı yok')note.textContent='';
   if(joining){messages=[];unseen.clear();names.clear();to='';known='';drafts.clear()}
   token=r.token;selfId=r.id;players=r.players;cursor=r.cursor;
   kdWorldReply(r.world);
   if(r.world)delay=document.hidden?1200:kdNearby||kdFights.size?120:850;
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
   kdStopWorld();status.textContent='Bağlantı yok';note.textContent=action.op==='send'?'Teslim doğrulanamadı.':err.message;delay=5000;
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
 pill.onclick=open;el('.kc-close').onclick=minimize;el('.kc-room').onclick=()=>{connect.hidden=!connect.hidden;if(!connect.hidden)inviteBox.focus()};
 el('.kc-local').onclick=()=>start(null);
 connect.onsubmit=e=>{e.preventDefault();try{start(kdChatInvite(inviteBox.value))}catch(err){note.textContent=err.message}};
 all.onclick=()=>choose('');select.onchange=()=>choose(select.value);
 mute.onclick=()=>{if(peer())submit({op:'mute',to,mute:!peer().muted})};
 write.onsubmit=e=>{e.preventDefault();if(input.value.trim()&&(!to||peer()&&!peer().muted))submit({op:'send',to,body:input.value});input.focus()};
 function key(e){
  if(!started||PAUSED||PAUSED_LD)return;
  if(e.isComposing&&box.contains(e.target)){e.stopImmediatePropagation();return}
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
 return ()=>{disconnect();removeEventListener('keydown',key,true);removeEventListener('pagehide',hide);removeEventListener('pageshow',resume);box.remove()};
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
