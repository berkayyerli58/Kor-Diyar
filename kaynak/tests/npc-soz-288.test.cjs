const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
function setup(){
 const node=()=>({children:[],setAttribute(){},appendChild(b){this.children.push(b);b.isConnected=true},replaceChildren(){for(const b of this.children)b.isConnected=false;this.children.length=0}});
 const els={},$=s=>els[s]??=node(),calls=[],timers=new Map();let id=0;
 const ctx=vm.createContext({$,window:{},document:{createElement:node,body:node()},setTimeout(f){timers.set(++id,f);return id},clearTimeout(i){timers.delete(i)},
 started:true,dead:false,NPCS:[],NPC_OPEN:null,P:{x:0,z:0},npcWatch(){},closeAll(){},QUEST_DEF:[],kdGorevler:()=>ctx.QUEST_DEF,qDef:i=>ctx.QUEST_DEF.find(g=>g.id===i),KD_GV_SIRA:{yeni:1,hazir:0},qAccept:i=>calls.push(i),qTurn:i=>calls.push(i)});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/game_npc_soz.js'),'utf8'),ctx);
 const start=(id,svc)=>{const n={id,svc,n:id,x:0,z:1,open:()=>calls.push(id)};ctx.NPCS.push(n);ctx.kdNpcKonus(n)};
 return {ctx,start,calls,timers,text:$('#kdNpcMetin'),rows:$('#kdNpcSec').children,box:ctx.document.body.children[0]}
}
test('demircide konuşma, yazıyı tamamlama, NPC değişimi ve uzaklaşma',()=>{
 const {ctx,start,calls,timers,text,box,rows}=setup();
 start('demirci');assert.equal(text.textContent,'O');assert.equal(timers.size,1);
 text.onclick();assert.match(text.textContent,/üzerime bırak/);assert.equal(timers.size,0);
 assert.equal(rows.length,1);rows[0].onclick();assert.deepEqual(calls,[]);
 start('depocu');assert.equal(timers.size,1);assert.equal(rows[0].textContent,'Depoyu Aç');assert.deepEqual(calls,[]);
 rows[0].onclick();assert.deepEqual(calls,['depocu']);assert.ok(box.hidden);assert.equal(timers.size,0);
 start('bekci');ctx.P.x=9;ctx.npcWatch();assert.ok(box.hidden);assert.equal(timers.size,0)
});
test('üç satıcıda görev yoksa doğrudan dükkân, görev varsa önce dükkân sonra görev',()=>{
 for(const role of ['zirhci','silahci','tuccar']){
  const {ctx,start,calls,rows,box}=setup();
  const npc='sk_'+role;ctx.QUEST_DEF.push({id:'q',ad:'Sipariş',npc:role,durum:'kilit'});
  start(npc,role);assert.ok(box.hidden);assert.deepEqual(calls,[npc]);
  ctx.QUEST_DEF[0].durum='yeni';start(npc,role);assert.equal(rows.length,2);assert.match(rows[0].textContent,/Aç$/);assert.match(rows[1].textContent,/Sipariş/);
  rows[1].onclick();const b=rows[0];b.onclick();b.onclick();assert.deepEqual(calls,[npc,'q']);
  rows[0].onclick();assert.deepEqual(calls,[npc,'q',npc]);
  ctx.QUEST_DEF[0].durum='bitti';start(npc,role);assert.ok(box.hidden);
 }
});
test('muhtar, zindan ve diğer haritaların demircileri kendi seçeneklerini açar',()=>{
 const {ctx,start,rows,box,calls}=setup();
 start('muhtar');assert.ok(rows.some(b=>b.textContent==='Lonca'));ctx.closeAll();assert.ok(box.hidden);
 start('zn_kael');rows[0].onclick();assert.deepEqual(calls,['zn_kael']);
 start('ay_demirci','demirci');assert.equal(rows.length,1);ctx.dead=true;ctx.npcWatch();assert.ok(box.hidden)
});
