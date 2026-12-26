const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {makeRoom}=require('../../oyun/sohbet.js');
const part=(file,a,b)=>fs.readFileSync(__dirname+'/../src/game_'+file+'.js','utf8').split(a)[1].split(b)[0];
const code='function kdSpinDistance'+part('spec','function kdSpinDistance','skStat=function');
test('Fury progression and sweep',()=>{
 const f=vm.runInNewContext('function kdFuryStats'+part('spec','function kdFuryStats','function kdFuryInfo')+';kdFuryStats');
 for(const [l,...a] of [[1,2,1,1,64,67,57],[16,25,10,12,105,108,120],[25,41,16,20,133,136,164],[34,62,25,31,172,175,225]])assert.deepEqual(Object.values(f(l)),a);
 const sweep=vm.runInNewContext('function kdSweep'+part('duel','function kdSweep','function kdDuelLimit')+';kdSweep');
 assert.ok(Math.abs(-10+20*sweep(-10,0,10,0,0,0)+.89)<1e-6);
 assert.equal(sweep(-10,1,10,1,0,0),1);
});
for(const fps of [30,60,120])test('Spin '+fps+' FPS',()=>{
 for(const wall of [1,10]){
 const P={x:0,z:0},ents=Array.from({length:16},()=>({x:0,z:2,hp:10}));
 const step=vm.runInNewContext(code+';kdSpinStep',{P,ents,me:{obj:{rotation:{},position:{set(){}}}},moveOk:(a,b,x,z)=>z<wall,kdDuelBlocks:()=>false,gY:()=>0,kdWskMotion:()=>({15:1.35}),playSnd(){},sparkFx(){},kdAttackable:()=>true,skHit(e){e.count=(e.count||0)+1}});
 const w={t:0,dir:0,dx:0,dz:1,hit:new Set()};
 for(let i=0;i<fps*1.16;i++)step(w,1/fps);
 assert.ok(Math.abs(P.z-Math.min(wall,2.5))<.05&&P.z<wall);
 if(wall===10){assert.equal(w.hit.size,12);for(const e of w.hit)assert.equal(e.count,1)}
 }
});
function room(){
 let t=5000;const {handle}=makeRoom(()=>t);
 function add(name,x){
  const pose={x,z:30,face:0,cls:'war',hp:1,atk:100};
  const {id,token}=handle({op:'join',pose,name});
  return {id,pose,send:(m={})=>handle({token,op:'poll',pose,...m})}
 }
 const a=add('Mavi',-54.84),b=add('Kara',70),c=add('Beyaz',-53);
 const tick=n=>t+=n;
 const invite=()=>a.send({op:'invite',mode:'nohp',kind:'duel',to:b.id});
 const begin=()=>{assert.equal(invite().error,null);return b.send({op:'answer',accept:true,kind:'duel',to:a.id}).social.duel};
 return {a,b,c,tick,invite,begin}
}
test('plaza and voluntary withdrawal',()=>{
 const {a,b,tick,invite,begin}=room();
 a.pose.x=-54.86;assert.ok(invite().error);tick(2600);a.pose.x=-54.84;
 const d=begin();assert.equal(d.mode,'nohp');tick(3100);
 a.pose.x=-55;a.pose.forced=true;assert.ok(!a.send().social.duel.winner);
 a.pose.forced=false;assert.equal(a.send().social.duel.winId,b.id);
});
test('distance, sequence, third party, death and nearby message',()=>{
 const {a,b,c,tick,begin}=room(),{key}=begin();
 const hit=(p,n,round=key)=>p.send({round,duelHits:[{n,d:80,basic:true,range:3}]});
 const hits=()=>b.send().social.duel.hits.length;
 tick(3100);hit(a,1);assert.equal(hits(),0);
 b.pose.x=-53;b.send();hit(c,1);hit(a,2,'old');assert.equal(hits(),0);
 hit(a,3);assert.equal(hits(),1);tick(600);hit(a,3);assert.equal(hits(),0);
 b.pose.dead=true;b.send();tick(350);assert.equal(a.send().social.duel.winId,a.id);
 assert.equal(c.send().social.duelNews.key,key)
});
test('simultaneous deaths',()=>{
 const {a,b,tick,begin}=room();begin();tick(3100);a.pose.dead=true;a.send();b.pose.dead=true;assert.ok(b.send().social.duel.draw)
});
