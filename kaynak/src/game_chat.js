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
function kdStartChat(name){
 const box=document.createElement('section');box.id='kd-chat';
 box.innerHTML=`<button class="kc-pill" type="button">Sohbet · Enter</button>
 <div class="kc-panel" hidden>
  <header><strong>Sohbet</strong><span class="kc-status"></span><button type="button" class="kc-room">Oda</button><button type="button" class="kc-close" aria-label="Küçült">−</button></header>
  <form class="kc-connect" hidden><small>Varsayılan sohbet aynı tarayıcıdaki oyun sekmelerini bağlar. Diğer cihazlar için güvendiğin sunucunun davetini gir. Yerel ağda HTTP şifrelenmez.</small><input type="password" maxlength="400" autocomplete="off" aria-label="Oda daveti" placeholder="Oda daveti"><button>Katıl</button><button type="button" class="kc-local">Yerel</button></form>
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
 function disconnect(){clearTimeout(timer);link?.close(token);link=null;token=''}
 async function run(action={op:'poll'}){
  if(!link||busy)return;
  clearTimeout(timer);busy=true;
  const current=link,destination=to;let delay=remote?1400:650;
  try{
   const r=await current.request(token?{...action,token,since:cursor}:{op:'join',name});
   if(link!==current)return;
   if(r.expired){token='';queued=null;input.value='';drafts.clear();messages=[];feed.replaceChildren();status.textContent='Yeniden bağlanıyor';if(action.op==='send')note.textContent='Oturum bitti. Tekrar gönder.';return}
   if(!r.token||!Array.isArray(r.players)||!Array.isArray(r.messages))throw Error(r.error||'Oda yanıtı geçersiz.');
   const joining=!token;if(joining||status.textContent==='Bağlantı yok')note.textContent='';
   if(joining){messages=[];unseen.clear();names.clear();to='';known='';drafts.clear()}
   token=r.token;selfId=r.id;players=r.players;cursor=r.cursor;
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
   status.textContent='Bağlantı yok';note.textContent=action.op==='send'?'Teslim doğrulanamadı.':err.message;delay=5000;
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
