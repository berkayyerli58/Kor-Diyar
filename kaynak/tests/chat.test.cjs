const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const file=path.resolve(__dirname,'../../oyun/sohbet.js');
const {makeRoom}=require(file);
const client=fs.readFileSync(path.resolve(__dirname,'../src/game_chat.js'),'utf8');
const invite=new Function(client.slice(0,client.indexOf('function kdChatLink'))+';return kdChatInvite')();
test('invites only allow HTTPS or trusted LAN and loopback HTTP, never credentials',()=>{
 const code='12345678901234567890123456789';
 assert.equal(invite('http://192.168.1.2:8766/#'+code).url,'http://192.168.1.2:8766/chat');
 assert.equal(invite('https://example.org/#'+code).key,code);
 for(const prefix of ['http://example.org/','https://x:y@example.org/','javascript:alert(1)','https://example.org/log'])assert.throws(()=>invite(prefix+'#'+code));
});
test('local worker binds identity to its port and delivers whispers only to participants',()=>{
 const self={};vm.runInNewContext(fs.readFileSync(file,'utf8'),{self,crypto,setInterval(){}});
 function open(name){
  let result;const port={start(){},postMessage(v){result=v}};self.onconnect({ports:[port]});
  const send=m=>{port.onmessage({data:m});return result};
  return {...send({op:'join',name}),send};
 }
 const a=open('Ay'),b=open('Ay'),c=open('Kor');assert.notEqual(a.id,b.id);
 a.send({op:'send',body:'Merhaba',to:b.id});
 assert.equal(b.send({op:'poll'}).messages.length,1);
 assert.equal(c.send({op:'poll',token:b.token}).messages.length,0);
 b.send({op:'leave'});assert.equal(c.send({op:'poll'}).players.length,2);
});
test('server validates inputs, rate limits, handles mute, disconnect and ID reuse safely',()=>{
 let t=0;const {handle}=makeRoom(()=>t),join=name=>handle({op:'join',name});
 const a=join('Ada'),b=join('Bora');
 const msg=(body,to='')=>handle({op:'send',body,to,token:a.token});
 assert.ok(msg(' '.repeat(50)).error);assert.ok(msg('x'.repeat(241)).error);
 assert.ok(msg('test',null).error);assert.ok(msg('test','missing').error);
 assert.equal(msg('Merhaba\nYelkor').messages[0].body,'Merhaba Yelkor');
 assert.ok(msg('spam').error);t+=1000;
 handle({op:'mute',token:b.token,to:a.id,mute:true});assert.ok(msg('özel',b.id).error);
 assert.equal(handle({op:'poll',token:b.token}).messages.length,0);
 handle({op:'leave',token:b.token});const replacement=join('Bora');assert.ok(msg('eski',b.id).error);
 assert.equal(replacement.messages.length,1);t+=61000;assert.ok(handle({op:'poll',token:a.token}).expired);
 t+=1800001;assert.equal(join('Ece').messages.length,0);
});
test('three independent clients on a real HTTP listener: room access, public and private routing',async t=>{
 const {spawn}=require('node:child_process'),key='local-integration-test-only';
 const proc=spawn(process.execPath,[file],{env:{...process.env,PORT:'0',HOST:'127.0.0.1',KD_CHAT_KEY:key}});
 t.after(()=>proc.kill());
 const url=await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error('Server timeout')),5000);
  proc.stdout.on('data',buf=>{const match=String(buf).match(/http:\/\/127\.0\.0\.1:\d+/);if(match){clearTimeout(timer);resolve(match[0]+'/chat')}});
  proc.once('error',reject);
 });
 async function request(m,k=key){return fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+k,Origin:'http://localhost:8000'},body:JSON.stringify(m)})}
 const call=async m=>(await request(m)).json();
 assert.equal((await request({op:'join',name:'fake'},'bad')).status,403);
 const [a,b,c]=await Promise.all(['Berkay','Ay','Kara'].map(name=>call({op:'join',name})));
 const poll=(player,since=0)=>call({op:'poll',token:player.token,since});
 await call({op:'send',token:a.token,to:'',body:'Meydanda buluşalım'});
 const state=await poll(c);assert.equal(state.messages.length,1);assert.equal(state.players.length,3);
 assert.ok(!JSON.stringify(state).includes(a.token));
 await call({op:'send',token:b.token,to:a.id,body:'Özel yanıt',name:'fake'});
 const inbox=await poll(a,state.cursor);assert.equal(inbox.messages[0].name,'Ay');
 assert.equal((await poll(b)).messages.length,2);assert.equal((await poll(c)).messages.length,1);
 assert.equal((await poll(a,inbox.cursor)).messages.length,0);
});
