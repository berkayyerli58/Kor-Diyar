// Kor Diyar • one in-memory chat room. Runs as a SharedWorker or standalone Node 20+ relay.
'use strict';
function makeRoom(clock=Date.now){
 const players=new Map(),history=[];
 let seq=0;
 const clean=(v,n)=>typeof v==='string'?v.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/gu,' ').replace(/\s+/gu,' ').trim().slice(0,n):'';
 // Cooperative rooms share a short-lived encounter, never local account data.
 const fights=new Map(),levels=[1,4,6,9,13,17,21];
 const inWorld=(v,t)=>v.pose&&t-v.poseAt<4000;
 const near=(a,b,d)=>Math.hypot(a.x-b.x,a.z-b.z)<=d;
 function world(p,msg,t){
  const s=msg.pose;
  if(!s||!['war','mag','spi','asn'].includes(s.cls)||![s.x,s.z,s.face].every(Number.isFinite)||Math.max(Math.abs(s.x),Math.abs(s.z))>1800){
   p.pose=null;return null;
  }
  p.pose={x:s.x,z:s.z,face:s.face,cls:s.cls,gm:p.canShowGM&&s.showGM===true,lvl:Number.isInteger(s.lvl)&&s.lvl>=1&&s.lvl<=100?s.lvl:null,dead:!!s.dead,clip:typeof s.clip==='string'?s.clip.slice(0,60):'idle'};
  p.poseAt=t;
  const peers=[...players.values()].filter(v=>v!==p&&inWorld(v,t)&&near(v.pose,s,145))
   .sort((a,b)=>Math.hypot(a.pose.x-s.x,a.pose.z-s.z)-Math.hypot(b.pose.x-s.x,b.pose.z-s.z)).slice(0,8)
   .map(v=>({id:v.id,name:v.name,...v.pose}));
  for(const [key,f] of fights)if(f.until<=t)fights.delete(key);
  if(!s.dead&&Array.isArray(msg.hits)&&msg.hits.length){
   p.budget=Math.min(40,(p.budget??40)+(t-(p.budgetAt??t))*.025);p.budgetAt=t;
   for(const h of msg.hits.slice(0,12)){
    if(p.budget<1)break;p.budget--;
    if(!h||typeof h.key!=='string'||![h.x,h.z,h.damage].every(Number.isFinite)||!near(h,s,30)||!Number.isSafeInteger(h.damage)||h.damage<1)continue;
    const match=/^hunt_([0-6])_([0-9]{1,2})_([0-7])$/.exec(h.key);
    const stone=/^kor[123]$/.test(h.key)?[[900,60],[3200,90],[7200,120]][Number(h.key[3])-1]:null;
    if(!match&&!stone)continue;
    const band=+match?.[1],lo=levels[band],lvl=stone?0:lo+(Number(match[2])+Number(match[3]))%((levels[band+1]||26)-lo);
    let f=fights.get(h.key);
    if(!f){
     if(fights.size>=600)continue;
     f={key:h.key,hp:stone?.[0]??Math.round(40+18*lvl+3.6*lvl*lvl),x:h.x,z:h.z,contributors:new Set(),owner:p.id};
     fights.set(h.key,f);
    }
    if(!f.hp||!near(f,h,32))continue;
    f.hp=Math.max(0,f.hp-Math.min(h.damage,5000));f.contributors.add(p.id);
    f.until=t+(f.hp?18000:(stone?.[1]??(12+lvl%5))*1000);
   }
  }
  const state=[];
  for(const f of fights.values()){
   if(!near(s,f,125))continue;
   if(f.hp){
    const owner=[...players.values()].find(v=>v.id===f.owner);
    if(!owner||!inWorld(owner,t)||owner.pose.dead||!near(owner.pose,f,40))f.owner=p.id;
    const point=f.owner===p.id&&Array.isArray(msg.units)&&msg.units.find(u=>u?.key===f.key);
    if(point&&Number.isFinite(point.x)&&Number.isFinite(point.z)&&near(point,s,40)&&near(point,f,6)){f.x=point.x;f.z=point.z}
   }
   const credit=!f.hp&&f.contributors.delete(p.id);
   state.push({key:f.key,hp:f.hp,x:f.x,z:f.z,lead:f.owner===p.id,remaining:f.until-t,credit});
  }
  return {time:t,peers,state};
 }
 function sweep(){
  const t=clock();
  for(const [token,p] of players)if(t-p.seen>60000)players.delete(token);
  while(history.length&&(history.length>350||history[0].time<t-1800000))history.shift();
 }
 function handle(msg,canShowGM=false){
  sweep();
  if(!msg||typeof msg!=='object')return {error:'Geçersiz istek.'};
  const t=clock();
  let p=players.get(msg.token);
  if(msg.op==='join'){
   const name=clean(msg.name,16);
   if(!name)return {error:'Karakter adı gerekli.'};
   if(players.size>=100)return {error:'Sohbet odası dolu.'};
   const token=crypto.randomUUID();
   p={canShowGM:canShowGM===true,id:crypto.randomUUID(),name,seen:t,token,last:[],muted:new Set()};
   players.set(token,p);
  }
  if(!p)return {expired:true};
  if(msg.op==='leave'){players.delete(p.token);return {left:true}}
  p.seen=t;
  let error=null;
  const other=msg.to?[...players.values()].find(x=>x.id===msg.to):null;
  if(msg.op==='mute'&&other){
   if(msg.mute)p.muted.add(other.id);else p.muted.delete(other.id);
  }
  if(msg.op==='send'){
   const text=clean(msg.body,241);
   p.last=p.last.filter(v=>t-v<10000);
   if(!text||text.length>240)error='Mesaj 1–240 karakter olmalı.';
   else if(typeof msg.to!=='string'||msg.to&&(!other||other===p||other.muted.has(p.id)||p.muted.has(other.id)))error='Özel mesaj iletilemedi.';
   else if(p.last.length>=6||t-p.last.at(-1)<550)error='Biraz yavaşla. Mesaj gönderilmedi.';
   else{
    p.last.push(t);
    history.push({seq:++seq,time:t,id:p.id,name:p.name,to:msg.to,recipient:other?.name||'',body:text});
    sweep();
   }
  }
  const since=Number.isSafeInteger(msg.since)?msg.since:0;
  const messages=history.filter(m=>m.seq>since&&!p.muted.has(m.id)&&(!m.to||m.id===p.id||m.to===p.id)).slice(-100);
  return {world:world(p,msg,t),id:p.id,token:p.token,cursor:seq,messages,error,players:[...players.values()].map(v=>({id:v.id,name:v.name,muted:p.muted.has(v.id)}))};
 }
 return {handle,sweep};
}
if(typeof module!=='undefined'&&module.exports){
 module.exports={makeRoom};
 if(require.main===module){
  const http=require('node:http'),{randomBytes}=require('node:crypto'),os=require('node:os');
  const gmKey=randomBytes(24).toString('hex');
  const key=process.env.KD_CHAT_KEY||randomBytes(20).toString('hex');
  const room=makeRoom(),port=Number(process.env.PORT||8766);
  const attempts=new Map();
  setInterval(()=>{room.sweep();attempts.clear()},60000).unref();
  const server=http.createServer((req,res)=>{
   const origin=req.headers.origin||'';
   if(/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(origin)||origin===process.env.KD_CHAT_ORIGIN){
    res.setHeader('Access-Control-Allow-Origin',origin);
    res.setHeader('Access-Control-Allow-Headers','Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Methods','POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Private-Network','true');
   }
   res.setHeader('Cache-Control','no-store');
   res.setHeader('Content-Type','application/json; charset=utf-8');
   const reply=(status,obj)=>{res.writeHead(status);res.end(JSON.stringify(obj))};
   if(req.method==='OPTIONS')return reply(204,{});
   if(req.method!=='POST'||req.url!=='/chat')return reply(404,{});
   // Never grant a badge from a claimed role, name, forwarded address or ordinary invitation.
   const gmHost=req.socket.remoteAddress==='127.0.0.1'&&req.headers.authorization==='Bearer '+gmKey;
   if(!gmHost&&req.headers.authorization!=='Bearer '+key)return reply(403,{error:'Oda kodu geçersiz.'});
   let raw='';req.setEncoding('utf8');
   req.on('data',s=>{if(raw.length<=4096)raw+=s});
   req.on('end',()=>{
    if(raw.length>4096)return reply(413,{});
    try{
     const m=JSON.parse(raw);
     if(m.op==='join'){
      const ip=req.socket.remoteAddress,count=(attempts.get(ip)||0)+1;
      attempts.set(ip,count);if(count>30)return reply(429,{error:'Giriş sınırı aşıldı.'});
     }
     reply(200,room.handle(m,gmHost));
    }catch{reply(400,{error:'İstek okunamadı.'})}
   });
  });
  server.listen(port,process.env.HOST||'0.0.0.0',()=>{
   console.log('Kor Diyar sohbeti açık. Daveti yalnızca güvendiğin oyuncularla paylaş.');
   console.log('GM · Yalnızca bu bilgisayarda kullan, paylaşma: http://127.0.0.1:'+server.address().port+'/#'+gmKey);
   console.log('Oyuncu davetleri:');
   const addresses=new Set(['127.0.0.1']);
   if(process.env.HOST!=='127.0.0.1')try{
    for(const list of Object.values(os.networkInterfaces()))for(const v of list)if(v.family==='IPv4'&&!v.internal)addresses.add(v.address);
   }catch{console.log('Ağ adresi okunamadı. Yerel IP adresini kullanabilirsin.')}
   for(const address of addresses)console.log('http://'+address+':'+server.address().port+'/#'+key);
  });
 }
}else{
 const room=makeRoom();
 setInterval(room.sweep,30000);
 self.onconnect=e=>{
  const port=e.ports[0];let token='';
  port.onmessage=ev=>{
   const res=room.handle({...ev.data,token},true);if(res.token)token=res.token;
   port.postMessage(res);
  };port.start();
 };
}
