/* Kor Diyar özel odası. Oyuncular birbirini şifreli bir buluşma kanalında bulur, sonra WebRTC ile
   doğrudan bağlanır. Doğrudan yol açılamazsa aynı şifreli kanal yedek aktarıcı olur.
   Oda anahtarı depoda durmaz; onu yerel başlatıcı (KorDiyar.exe) /__kor_oda__ adresinden verir. */
const KD_RELAYS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const KD_ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:'stun:stun.cloudflare.com:3478'}];
// MQTT 3.1.1, yalnız QoS 0: bağlan, abone ol, yayınla, canlı tut.
function kdMqtt(url,topic,onMsg,onState){
 let ws=null,ping=null,retry=null,closed=false,up=false,wait=1500;const te=new TextEncoder(),td=new TextDecoder();
 const str=s=>{const b=te.encode(s);return[b.length>>8,b.length&255,...b]},len=n=>{const o=[];do{let b=n%128;n=Math.floor(n/128);if(n>0)b|=128;o.push(b)}while(n>0);return o};
 const pkt=(h,body)=>{const l=len(body.length),u=new Uint8Array(1+l.length+body.length);u[0]=h;u.set(l,1);u.set(body,1+l.length);return u};
 function open(){
  if(closed)return;let buf=new Uint8Array(0);
  try{ws=new WebSocket(url,['mqtt'])}catch(_){return again()}
  ws.binaryType='arraybuffer';const guard=setTimeout(()=>{if(!up)ws.close()},9000);
  ws.onopen=()=>ws.send(pkt(0x10,[...str('MQTT'),4,2,0,50,...str('kd'+Math.random().toString(36).slice(2,14))]));
  ws.onmessage=e=>{const a=new Uint8Array(e.data),n=new Uint8Array(buf.length+a.length);n.set(buf);n.set(a,buf.length);buf=n;
   for(;;){if(buf.length<2)return;let i=1,l=0,m=1,b;do{if(i>=buf.length)return;b=buf[i++];l+=(b&127)*m;m*=128}while(b&128);if(buf.length<i+l)return;
    const h=buf[0]>>4,body=buf.slice(i,i+l);buf=buf.slice(i+l);
    if(h===2){if(body[1]!==0){ws.close();return}ws.send(pkt(0x82,[0,1,...str(topic),0]))}
    else if(h===9){up=true;wait=1500;clearTimeout(guard);clearInterval(ping);ping=setInterval(()=>{if(ws.readyState===1)ws.send(new Uint8Array([0xc0,0]))},25000);onState?.()}
    else if(h===3){const tl=body[0]*256+body[1];onMsg(body.slice(2+tl),api)}}};
  ws.onclose=ws.onerror=()=>{clearTimeout(guard);clearInterval(ping);if(up){up=false;onState?.()}ws.onclose=ws.onerror=null;again()}}
 function again(){if(closed)return;clearTimeout(retry);retry=setTimeout(open,wait);wait=Math.min(30000,wait*1.7)}
 const head=new Uint8Array(str(topic)),api={url,get up(){return up},send(u8){if(!up||ws.readyState!==1||ws.bufferedAmount>262144)return false;const l=len(head.length+u8.length),o=new Uint8Array(1+l.length+head.length+u8.length);o[0]=0x30;o.set(l,1);o.set(head,1+l.length);o.set(u8,1+l.length+head.length);ws.send(o);return true},close(){closed=true;clearTimeout(retry);clearInterval(ping);try{ws?.close()}catch(_){}}};
 open();return api}
const kdNet=(()=>{
 const me_=crypto.randomUUID().replace(/-/g,'').slice(0,12),peers=new Map(),on={},calls=new Map(),seen=new Map();
 let cfg=null,key=null,relays=[],joined=0,name='',timer=null,seq=0,rpc=0,live=false,lastFast=0,serve=null,looked=0;
 const te=new TextEncoder(),td=new TextDecoder(),emit=(k,...a)=>{try{on[k]?.(...a)}catch(e){console.warn('Oda olayı',k,e)}};
 async function seal(o){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,te.encode(JSON.stringify(o)))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);return u}
 async function unseal(u){return JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},key,u.slice(12))))}
 async function relay(to,m,fast){if(!live||!key)return;const n=++seq,u=await seal({f:me_,o:to||0,s:n,j:joined,m});
  if(fast){const p=to&&peers.get(to),r=p?.via?.up?p.via:relays.find(q=>q.up);r?.send(u);return}for(const r of relays)r.send(u)}
 async function onRelay(u,from){let e;try{e=await unseal(u)}catch(_){return}if(!live||e.f===me_||(e.o&&e.o!==me_))return;
  const id=e.f+':'+e.j;let s=seen.get(id);if(!s)seen.set(id,s=new Set());if(s.has(e.s))return;s.add(e.s);if(s.size>4000)s.delete(s.values().next().value);
  const p=peers.get(e.f);if(p)p.via=from;take(e.f,e.m)}
 const card=()=>({t:'h',j:joined,n:name,b:GAME_BUILD});
 function take(id,m){
  if(!m||typeof m.t!=='string')return;let p=peers.get(id);
  if(m.t==='bye'){if(p)drop(id);return}
  if(m.t==='h'){const fresh=!p||p.joined!==m.j;if(p&&fresh)drop(id,true);if(fresh){p={id,joined:Number(m.j)||0,name:String(m.n||'Oyuncu').slice(0,16),build:String(m.b||''),pc:null,f:null,r:null,tries:0};peers.set(id,p);relay(id,card());if(me_<id)dial(p);emit('join',p)}p.seen=Date.now();p.build=String(m.b||'');return}
  if(!p)return;p.seen=Date.now();
  if(m.t==='sig')return signal(p,m.d);
  if(m.t==='q'){Promise.resolve().then(()=>serve?serve(m.d,id):{error:'Oda hazır değil.'}).then(d=>send(id,{t:'a',n:m.n,d})).catch(()=>send(id,{t:'a',n:m.n,d:{error:'Oda yanıt veremedi.'}}));return}
  if(m.t==='a'){const c=calls.get(m.n);if(c){calls.delete(m.n);clearTimeout(c.t);c.ok(m.d)}return}
  emit(m.t,m,p)}
 function wire(p,ch){const rel=ch.label==='r';p[rel?'r':'f']=ch;ch.onopen=()=>{if(p.r?.readyState==='open'&&p.f?.readyState==='open'&&!p.direct){p.direct=true;p.tries=0;emit('path',p)}};
  ch.onclose=()=>{if(p.direct){p.direct=false;p.seen=Math.min(p.seen,Date.now()-9000);emit('path',p)}};ch.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}take(p.id,m)}}
 function make(p){hang(p);if(typeof RTCPeerConnection==='undefined')return null;const pc=p.pc=new RTCPeerConnection({iceServers:cfg.ice||KD_ICE});p.ice=[];
  pc.onicecandidate=e=>{if(e.candidate&&p.pc===pc)relay(p.id,{t:'sig',d:{c:e.candidate.toJSON()}})};
  pc.onconnectionstatechange=()=>{if(p.pc!==pc)return;if(['failed','closed'].includes(pc.connectionState)){const was=p.direct;hang(p);if(was)emit('path',p);if(me_<p.id&&peers.get(p.id)===p&&p.tries<8)setTimeout(()=>{if(peers.get(p.id)===p&&!p.direct)dial(p)},4000*(1+p.tries))}};
  pc.ondatachannel=e=>wire(p,e.channel);return pc}
 function hang(p){p.direct=false;for(const k of ['f','r']){if(p[k]){p[k].onclose=null;try{p[k].close()}catch(_){}p[k]=null}}if(p.pc){const c=p.pc;p.pc=null;try{c.close()}catch(_){}}}
 async function dial(p){p.tries++;const pc=make(p);if(!pc)return;wire(p,pc.createDataChannel('f',{ordered:false,maxRetransmits:0}));wire(p,pc.createDataChannel('r'));try{await pc.setLocalDescription(await pc.createOffer());relay(p.id,{t:'sig',d:{s:pc.localDescription.toJSON()}})}catch(e){console.warn('Doğrudan bağlantı',e)}}
 async function signal(p,d){try{
  if(d?.s?.type==='offer'){const pc=make(p);if(!pc)return;await pc.setRemoteDescription(d.s);await pc.setLocalDescription(await pc.createAnswer());relay(p.id,{t:'sig',d:{s:pc.localDescription.toJSON()}})}
  else if(d?.s?.type==='answer'&&p.pc)await p.pc.setRemoteDescription(d.s);
  else if(d?.c){if(p.pc?.remoteDescription)await p.pc.addIceCandidate(d.c);else p.ice?.push(d.c);return}
  if(p.pc?.remoteDescription){for(const c of p.ice||[])await p.pc.addIceCandidate(c).catch(()=>{});p.ice=[]}}catch(e){console.warn('Bağlantı kurulumu',e.message)}}
 function drop(id,quiet){const p=peers.get(id);if(!p)return;hang(p);peers.delete(id);for(const [n,c] of calls)if(c.id===id){calls.delete(n);clearTimeout(c.t);c.no(Error('Oyuncu ayrıldı.'))}if(!quiet)emit('leave',p)}
 function post(p,m,s,fast){const ch=fast?p.f:p.r;if(p.direct&&ch?.readyState==='open'){if(fast&&ch.bufferedAmount>65536)return true;ch.send(s);return true}return false}
 function send(to,m,fast=false){if(!live)return;const s=JSON.stringify(m);if(to){const p=peers.get(to);if(p&&!post(p,m,s,fast))relay(to,m,fast);return}
  const rest=[];for(const p of peers.values())if(!post(p,m,s,fast))rest.push(p);if(!rest.length)return;if(fast){const t=performance.now();if(t-lastFast<95)return;lastFast=t}relay(rest.length===1?rest[0].id:0,m,fast)}
 function sweep(){const t=Date.now();for(const p of [...peers.values()])if(t-p.seen>(p.direct?20000:14000))drop(p.id);relay(0,card())}
 return{id:me_,peers,on,send,get live(){return live},get joined(){return joined},get relays(){return relays.filter(r=>r.up).length},
  async config(){if(cfg)return cfg;if(looked)return null;looked=1;try{const r=await fetch('/__kor_oda__',{cache:'no-store'});const c=r.ok&&await r.json();if(c&&typeof c.key==='string'&&c.key.length>=16)cfg=c}catch(_){}
   if(!cfg&&typeof KD_TEL!=='undefined'&&KD_TEL){const t=ls('kd_tel');if(typeof t?.k==='string'&&t.k.length>=16)cfg={key:t.k}}return cfg},
  async start(n){if(live)return true;if(!await this.config())return false;name=n;joined=Date.now();const raw=te.encode('kor-diyar|'+cfg.key),dig=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',te.encode(s+cfg.key)));
   key=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',raw),'AES-GCM',false,['encrypt','decrypt']);const topic='kordiyar/'+[...(await dig('oda|')).slice(0,14)].map(b=>b.toString(16).padStart(2,'0')).join('');
   live=true;relays=(cfg.relays||KD_RELAYS).map(u=>kdMqtt(u,topic,onRelay,()=>{relay(0,card());emit('path')}));timer=setInterval(sweep,4000);return true},
  stop(){if(!live)return;for(const p of peers.values())post(p,{t:'bye'},'{"t":"bye"}',false);relay(0,{t:'bye'});const old=relays;live=false;clearInterval(timer);const left=[...peers.values()];peers.clear();for(const c of calls.values()){clearTimeout(c.t);c.no(Error('Bağlantı kapandı.'))}calls.clear();relays=[];setTimeout(()=>{old.forEach(r=>r.close());left.forEach(hang)},300);for(const p of left)emit('leave',p)},
  // En eski katılan oyuncu odayı barındırır; ayrılınca sıradaki devralır.
  host(){let b={id:me_,joined};for(const p of peers.values())if(p.joined<b.joined||(p.joined===b.joined&&p.id<b.id))b=p;return b.id},
  serve(fn){serve=fn},call(id,d){return new Promise((ok,no)=>{const n=++rpc,t=setTimeout(()=>{calls.delete(n);no(Error('Oda yanıt vermedi.'))},6000);calls.set(n,{ok,no,t,id});send(id,{t:'q',n,d})})}}
})();
// Sohbet, av, grup ve lonca kuralları aynı oda kodundan (sohbet.js) çalışır.
let kdRoomSource=null;
async function kdOwnRoom(){kdRoomSource??=fetch('sohbet.js?v='+GAME_BUILD).then(r=>r.text());const m={exports:{}};new Function('module','require',await kdRoomSource)(m,Object.assign(()=>{throw Error('yok')},{main:null}));return m.exports.makeRoom()}
{const local=kdChatLink;kdChatLink=function(invite){
 if(invite)return local(invite);
 let inner=null,room=null,closed=false,sweep=null;
 const ready=kdNet.config().then(async c=>{if(closed)return;if(!c){inner=local(null);return}
  kdNet.serve(async d=>{if(kdNet.host()!==kdNet.id)return{expired:true};room??=await kdOwnRoom();return room.handle(d,true)});
  await kdNet.start(P?.name||'Oyuncu');sweep=setInterval(()=>room?.sweep(),30000);
  // Odada biri varsa önce onu bul; yoksa kendi odanı aç.
  for(let i=0;i<30&&!closed&&!kdNet.peers.size;i++){await new Promise(r=>setTimeout(r,100));if(kdNet.relays&&i<18)i=Math.max(i,12)}});
 return{net:true,async request(d){await ready;if(inner)return inner.request(d);if(closed)throw Error('Kapandı.');const h=kdNet.host();if(h!==kdNet.id){room=null;return kdNet.call(h,d)}room??=await kdOwnRoom();return room.handle(d,true)},
  close(token){closed=true;clearInterval(sweep);if(inner)return inner.close(token);if(token){const h=kdNet.host();if(h!==kdNet.id)kdNet.send(h,{t:'q',n:0,d:{op:'leave',token}})}kdNet.serve(null);kdNet.stop()}}}}
