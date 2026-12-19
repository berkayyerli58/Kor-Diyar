// Kor Diyar • one in-memory chat room. Runs as a SharedWorker or standalone Node 20+ relay.
'use strict';
function makeRoom(clock=Date.now){
 const players=new Map(),history=[];
 let seq=0;
 const clean=(v,n)=>typeof v==='string'?v.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/gu,' ').replace(/\s+/gu,' ').trim().slice(0,n):'';
 function sweep(){
  const t=clock();
  for(const [token,p] of players)if(t-p.seen>60000)players.delete(token);
  while(history.length&&(history.length>350||history[0].time<t-1800000))history.shift();
 }
 function handle(msg){
  sweep();
  if(!msg||typeof msg!=='object')return {error:'Geçersiz istek.'};
  const t=clock();
  let p=players.get(msg.token);
  if(msg.op==='join'){
   const name=clean(msg.name,16);
   if(!name)return {error:'Karakter adı gerekli.'};
   if(players.size>=100)return {error:'Sohbet odası dolu.'};
   const token=crypto.randomUUID();
   p={id:crypto.randomUUID(),name,seen:t,token,last:[],muted:new Set()};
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
  return {id:p.id,token:p.token,cursor:seq,messages,error,players:[...players.values()].map(v=>({id:v.id,name:v.name,muted:p.muted.has(v.id)}))};
 }
 return {handle,sweep};
}
if(typeof module!=='undefined'&&module.exports){
 module.exports={makeRoom};
 if(require.main===module){
  const http=require('node:http'),{randomBytes}=require('node:crypto'),os=require('node:os');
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
   if(req.headers.authorization!=='Bearer '+key)return reply(403,{error:'Oda kodu geçersiz.'});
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
     reply(200,room.handle(m));
    }catch{reply(400,{error:'İstek okunamadı.'})}
   });
  });
  server.listen(port,process.env.HOST||'0.0.0.0',()=>{
   console.log('Kor Diyar sohbeti açık. Daveti yalnızca güvendiğin oyuncularla paylaş.');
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
   const res=room.handle({...ev.data,token});if(res.token)token=res.token;
   port.postMessage(res);
  };port.start();
 };
}
