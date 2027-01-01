require('./denge-ortak.cjs');const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict');
const src=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),{makeRoom}=require('../../oyun/sohbet.js');
const poz=(x,z)=>({x,z,cls:'war',face:0,atk:9e5});
function oda(){let t=1e6;const r=makeRoom(()=>t),gir=(name,p)=>r.handle({op:'join',name,pose:p,tasV:0}).token;return {r,gir,ilerle:ms=>t+=ms,poll:(token,p,o={})=>r.handle({op:'poll',token,pose:p,tasV:0,...o}).world}}
test('kesilen metnin sayısı odada artar; uzaktaki oyuncu da kesildiğini ve yeni sırasını öğrenir',()=>{const o=oda(),p=poz(80,168),uzak=poz(700,-600),a=o.gir('Ada',p),b=o.gir('Bora',uzak);
 let w;for(let i=0;i<400;i++){o.ilerle(400);o.poll(b,uzak);w=o.poll(a,p,{hits:[{key:'kor1c',x:80,z:168,damage:40000}]});if(w.state.find(f=>f.key==='kor1c')?.hp===0)break}
 assert.equal(w.state.find(f=>f.key==='kor1c').hp,0);assert.equal(w.tasV,1);assert.deepEqual(w.tas,{kor1c:1});
 const u=o.poll(b,uzak);assert.equal(u.state.find(f=>f.key==='kor1c').hp,0);assert.deepEqual(u.tas,{kor1c:1});assert.equal(o.poll(b,uzak,{tasV:1}).tas,undefined,'aynı sayı tekrar gönderilmez')});
test('tek başına kesilen ve eski odadan taşınan sayılar birleşir, küçülmez; geçersiz anahtar girmez',()=>{const o=oda(),p=poz(80,168),a=o.gir('Ada',p),b=o.gir('Bora',p);
 o.poll(a,p,{tas:{kor1:3,skm25_60:2,aym65_3:1,kotu:5,kor2:-1,kor3:1.5}});assert.deepEqual(o.poll(b,p).tas,{kor1:3,skm25_60:2,aym65_3:1});
 o.poll(b,p,{tas:{kor1:1,kor5b:4}});const w=o.poll(a,p);assert.deepEqual(w.tas,{kor1:3,skm25_60:2,aym65_3:1,kor5b:4});assert.equal(w.tasV,10)});
test('her kesilişte yer değişir, harita işareti taşla gider, sayı iki kez artmaz',()=>{
 const depo={};const c=vm.createContext({localStorage:{getItem:k=>depo[k]??null,setItem:(k,v)=>depo[k]=v},SK_METIN:[{key:'skm25_0',x:10,z:20,ek:[[100,20],[10,120]]}],AY_METIN:[],SKO:3000,AYO:6000,KD_KOR_PLAN:new Map([['kor1',[5,5]]]),KD_KOR_EK:new Map([['kor1',[[90,5]]]]),YELKOR_ATLAS:[{id:'kor1',x:5,z:5}],gY:()=>0,kdFights:new Map(),kdReplay:0,target:null,ents:[],cf:{},window:{},hits:0});
 vm.runInContext('let cfgOf=e=>cf,kdPublicFrame=()=>({pose:{}}),kdWorldReply=w=>{},kill=e=>{e.dead=true},update=()=>{},hurtMe=d=>d;'+src('src/game_tas.js')+';Object.assign(globalThis,{koy:kdTasKoy,N:KD_TAS_N,kes:e=>kill(e),tik:()=>update(1),cer:()=>kdPublicFrame(),yan:w=>kdWorldReply(w),can:(d,e)=>hurtMe(d,false,e)})',c);
 const e=k=>({korKey:k,hp:10,maxhp:10,waveDone:0,dead:false,x:0,z:0,obj:{position:{set(...a){this.p=a}},userData:{}}}),t=e('skm25_0');c.ents.push(t);c.tik();assert.deepEqual([t.x,t.z],[3010,20]);
 const yer=new Set();for(let i=0;i<3;i++){const once=[t.x,t.z].join();c.kes(t);t.dead=false;c.koy(t);assert.notEqual([t.x,t.z].join(),once);yer.add([t.x,t.z].join());assert.equal(c.SK_METIN[0].x+3000,t.x)}assert.equal(yer.size,3);
 const f=c.cer();assert.equal(f.tasV,3);assert.equal(f.tas.skm25_0,3);assert.equal(c.cer().tas,undefined);
 c.kdFights.set('skm25_0',{});c.kes(t);assert.equal(c.N.get('skm25_0'),3,'paylaşılan savaşta oda sayar');t.dead=false;c.yan({tasV:5,tas:{skm25_0:4,kor1:1}});c.tik();assert.equal(t.x,3100);assert.match(depo.kut_tas_v1,/"kor1":1/);
 const k=e('kor1');c.koy(k);assert.deepEqual([k.x,c.YELKOR_ATLAS[0].x],[90,90]);
 c.cf.lvl=1;assert.ok(Math.abs(c.can(10,{kdYan:1,starter:1})-3)<1e-9);assert.equal(c.can(10,{kdYan:0,starter:1}),10);c.cf.lvl=15;assert.equal(c.can(10,{kdYan:1,starter:1}),10);
 t.hp=4;c.yan({tasV:6,tas:{skm25_0:5}});c.tik();assert.equal(t.x,3100,'vurulan taş oyuncunun elinden kaçmaz')});
test('ağaçlar yedek yerlerden de uzak durur; üç harita da yedek yer seçer',()=>{assert.match(src('src/game_yelkor_starter.js'),/KD_KOR_EK\.values\(\)\)for\(const p of L\)keep\.push/);assert.match(src('src/sakura_town.js'),/for\(const p of m\.ek\)SK_CLEAR/);assert.match(src('src/ayaz_mob.js'),/for\(const p of m\.ek\)AY_CLEAR/)});
