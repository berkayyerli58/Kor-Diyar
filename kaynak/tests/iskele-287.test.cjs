const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const file=f=>fs.readFileSync(path.join(__dirname,'../'+f),'utf8');
const pre=file('base_pre.js'),maps=file('src/game_maps.js'),terrain=file('src/yelkor_terrain.js'),nav=file('src/navigation.js');
const math=pre.slice(pre.indexOf('function hash('),pre.indexOf('/* YELKOR_TERRAIN */'));
const collisions=maps.slice(maps.indexOf('let COLG=null'),maps.indexOf('// ---- Tepegöz ve arenası'));
const ctx=vm.createContext({console,Math});vm.runInContext(math+'\n'+terrain+'\n'+`
const COL=[];let walkable;
function deckY(x,z){let y=-1e9;for(const b of YELKOR_BRIDGES)if(Math.abs(x-b.cx)<=b.half&&Math.abs(z-b.z)<=b.w){const u=(x-b.cx)/b.half;y=Math.max(y,b.y0+b.rise*(1-u*u))}
const d=YELKOR_DOCK;if(Math.abs(z-d.z)<=d.w&&x>=d.cx+d.inner&&x<=d.cx+d.outer)y=Math.max(y,d.y);return y}
const isWater=(x,z,h)=>Math.abs(x-riverX(z))<30&&h<waterY(z)+.25;
`+nav+'\n'+collisions,ctx);
const run=s=>vm.runInContext(s,ctx);
const part=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert.ok(i>=0&&j>i);return s.slice(i,j)};
const npc=file('src/balik_npc.js'),f=file('src/game_balik.js'),m=file('src/game_menus.js');
run(`const P={},gY=(x,z)=>Math.max(H(x,z),deckY(x,z)),BLK_GUVEN=[],BLK_NPC=[{}],blkCevre=()=>{},blkUsta=()=>{};
`+part(f,'const BLK_YER','/* ---- atış')+part(npc,'function blkIskeleTemizle','async function blkSakuraKur')+`
const cx=riverX(62);
for(const x of [cx-12,cx-15,cx-16])COL.push({x,z:62,r:1});
COL.push({x:cx-15,z:68,r:1});
function cast(x,z,a){Object.assign(P,{x,z,y:gY(x,z)});return kdBlkHedef(a)}
`);
(async()=>{
 await run('blkYelkorKur()');
 assert.equal(run('COL.length'),4);
 assert.ok(run('walkable(cx-15,62)&&!walkable(cx-15,68)'));
 assert.ok(run('!walkable(cx-15,63.78)&&!walkable(cx-15,60.22)&&!walkable(cx-7.9,62)'));
 assert.ok(run('cast(cx-15,62,-Math.PI/2)'));
 assert.ok(run('cast(YELKOR_DOCK.cx+8,110,Math.PI/2)'));
 assert.ok(run('cast(riverX(79)-22,79,-Math.PI/2)'));
 assert.equal(run('kdBlkSu(cx-12,62)'),null);
 assert.equal(run('cast(0,0,0)'),null);
})().catch(e=>{console.error(e);process.exitCode=1});
const ui=vm.createContext({started:true,ESC:{hidden:true,querySelector:()=>null},PAUSED:false,clearMoveState(){},renderEsc(){},ticks:0,update(){ui.ticks++}});
vm.runInContext(part(m,"let escView=",'function escItems')+part(m,'{const _u=update;update=function(dt){if(PAUSED)return;','// Non-modal')+';let ESCC=null;escOpen();update(1);',ui);
assert.equal(ui.ESC.hidden,false);assert.equal(ui.ticks,1);assert.equal(ui.PAUSED,false);
vm.runInContext('escClose()',ui);assert.equal(ui.ESC.hidden,true);
