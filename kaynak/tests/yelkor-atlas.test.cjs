const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const file=f=>fs.readFileSync(path.join(__dirname,'../'+f),'utf8');
const pre=file('base_pre.js'),src=file('src/game_yelkor_atlas.js'),terrain=file('src/yelkor_terrain.js');
const math=pre.slice(pre.indexOf('function hash('),pre.indexOf('/* YELKOR_TERRAIN */'));
const pure=src.slice(src.indexOf('const YELKOR_ATLAS='),src.indexOf('for(const q of YELKOR_EXPLORATION)'));
const ctx=vm.createContext({console,Math});vm.runInContext(math+'\n'+terrain+'\n'+pure,ctx);const run=s=>vm.runInContext(s,ctx);
const data=run(`(()=>{
 const p={x:-70,z:37,q:{done:[]}},f=atlasPoint('guney');const wrong=atlasRecord(p,f);p.x=f.x;p.z=f.z;const first=atlasRecord(p,f),again=atlasRecord(p,f);const before=atlasPrerequisite(p,'ye2');p.q.done.push('ye1');const after=atlasPrerequisite(p,'ye2');
 const map=YELKOR_ATLAS.map(f=>{const q=atlasCoord(f.x,f.z),r=atlasUnproject(...q);return {id:f.id,inside:q.every(x=>x>=0&&x<=1024),roundtrip:Math.hypot(r[0]-f.x,r[1]-f.z),height:H(f.x,f.z),wet:Math.abs(f.x-riverX(f.z))<30&&H(f.x,f.z)<waterY(f.z)+.25}});
 let banks=0,maxGap=0,minWidth=Infinity;
 for(let z=-660;z<=660;z+=7){if(yelkorCascadeFactor(z)>0)continue;const cx=riverX(z),h=waterY(z);for(const side of [-1,1]){const width=yelkorBankWidth(cx,z,h,side);banks++;minWidth=Math.min(minWidth,width);maxGap=Math.max(maxGap,h-H(cx+side*width,z))}}
 return {wrong,first,again,before,after,map,banks,minWidth,maxGap,ids:YELKOR_EXPLORATION.map(q=>q.id)}
})()`);
console.log(data);
assert.equal(data.wrong,false);assert.equal(data.first,true);assert.equal(data.again,false);
assert.equal(data.before,false);assert.equal(data.after,true);
assert.equal(new Set(data.ids).size,8);
assert.ok(data.map.every(f=>f.inside&&f.roundtrip<1e-8&&Number.isFinite(f.height)&&!f.wet));
assert.ok(data.minWidth>=13&&data.maxGap<.3);
console.log('PASS: atlas projection, safe marker positions, one-time visits, quest prerequisites, and river shoreline coverage.');
// Use the production quest accept/event/turn functions, not a mock reward system.
const questFns=pre.slice(pre.indexOf('const qDef=id=>'),pre.indexOf('function renderQT()'));
const atlasQuest=src.slice(src.indexOf('for(const q of YELKOR_EXPLORATION)'),src.indexOf('const ATLAS_IMAGE='));
const sc=vm.createContext({console,Math,near:true,sysKind:'quest',shown:0,saves:0,logs:[],P:{x:-70,z:37,lvl:1,gold:3000,exp:0,mats:{},q:{act:{},done:[]}},QUEST_DEF:[],
 nearNpc:()=>sc.near,log:m=>sc.logs.push(m),banner(){},sfx:{lvl(){},up(){}},fmt:String,renderQT(){},renderSysBody(){},renderTut(){},refreshWins(){},save(){sc.saves++},kdXpLimit:x=>x,gainExp:n=>sc.P.exp+=n,MATDEF:{},$:()=>({hidden:true}),YELKOR_EMPTY:true});
vm.runInContext(math+'\n'+terrain+'\n'+pure+'\n'+questFns+'\nlet atlasWay=null,atlasSelected="koy";\n'+atlasQuest,sc);
const qrun=s=>vm.runInContext(s,sc);
qrun("qAccept('ye2')");assert.equal(sc.P.q.act.ye2,undefined,'sequence requirement');
sc.near=false;qrun("qAccept('ye1')");assert.equal(sc.P.q.act.ye1,undefined,'must talk to muhtar');
sc.near=true;qrun("qAccept('ye1')");assert.equal(sc.P.q.act.ye1,0);
qrun("qTurn('ye1')");assert.equal(sc.P.gold,3000,'no reward before objective');
qrun("qEvent('visit','guney')");assert.equal(sc.P.q.act.ye1,1);
sc.near=false;qrun("qTurn('ye1')");assert.equal(sc.P.gold,3000,'return to muhtar');
sc.near=true;qrun("qTurn('ye1');qTurn('ye1')");assert.equal(sc.P.gold,3120);assert.equal(sc.P.exp,90);assert.deepEqual(sc.P.q.done,['ye1']);
qrun("qAccept('ye2')");assert.equal(sc.P.q.act.ye2,0,'next quest unlocked');
console.log('PASS: production quest acceptance, proximity, turn-in, single reward and next quest unlocking.');
