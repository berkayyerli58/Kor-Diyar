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
assert.equal(run('walkable(-70,37)'),true);
assert.equal(run('walkable(3000,-40)'),false);
assert.equal(run('findPath(-70,37,3000,-40)'),null);
const report=run(`(()=>{
const validate=(x,z,p)=>!!p&&p.every(q=>{const ok=losOk(x,z,...q);[x,z]=q;return ok});
let a=findPath(-70,37,-70,345),front=validate(-70,37,a);
const b=YELKOR_BRIDGES[0],bridge=validate(b.cx-b.half,b.z,findPath(b.cx-b.half,b.z,b.cx+b.half,b.z));
const f=YELKOR_LANDMARKS.map(f=>({name:f.name,access:walkable(...f.approach)}));
const d=YELKOR_DOCK,dock=losOk(d.cx+d.outer,d.z,d.cx+d.inner+1,d.z),water=!walkable(d.cx+d.inner-3,d.z);
COL.push({x:-70,z:50,hw:10,hd:1.4,ry:0});const p=findPath(-70,37,-70,60),wall=validate(-70,37,p)&&p.length>1;
const q=findPath(-70,37,-70,50),blockedClick=validate(-70,37,q)&&walkable(...q.at(-1))&&q.at(-1)[1]!==50;
COL.push({x:-60,z:39,r:.8});const np=navNpcPath(-70,37,{x:-60,z:39}),npc=validate(-70,37,np)&&Math.hypot(np.at(-1)[0]+60,np.at(-1)[1]-39)<3.2;
return {front,bridge,dock,water,wall,blockedClick,npc,f}
})()`);
console.log(report);
for(const k of ['front','bridge','dock','water','wall','blockedClick','npc'])assert.ok(report[k],k);
assert.ok(report.f.every(f=>f.access),'all exploration approaches walkable');
console.log('PASS: safe destinations and path segments, region separation, bridge, pier, blocked target and NPC approach.');
assert.equal(run('navRegion(621,0)'),'');
assert.equal(run('navRegion(0,621)'),'');
assert.equal(run('navRegion(-621,0)'),'');
assert.equal(run('navRegion(0,-621)'),'');
assert.equal(run('walkable(650,650)'),false);
assert.equal(run('walkable(0,-660)'),false);
assert.equal(run('walkable(3000,-40)'),false);
const foothills=run(`[[-565,-210],[-565,180],[-330,560],[50,560],[550,200],[550,-250],[258,-560],[-260,-550]].map(([x,z])=>({x,z,walkable:walkable(x,z),approach:moveOk(x*.91,z*.91,x,z)}))`);
console.log('Foothill access:',foothills);assert.ok(foothills.every(p=>p.walkable&&p.approach));
assert.ok(run('navRegion(610,0)==="yelkor"&&navRegion(0,610)==="yelkor"'));
console.log('PASS: accessible woodland foothills, closed outer ridge and retired map inaccessible.');

const bridgeGuard=run(`YELKOR_BRIDGES.map(b=>{
 let checks=0;const failures=[];
 for(const end of [-1,1])for(const side of [-1,1])for(const off of [-b.half,-2,0,2,5.5]){
  const x=b.cx+end*(b.half+off),z=b.z+side*(b.w-.2);
  if(walkable(x,z)||moveOk(x,b.z,x,b.z+side*(b.w+1.6)))failures.push([x,z]);checks++;
 }
 const cross=losOk(b.cx-b.half-7,b.z,b.cx+b.half+7,b.z);
 const a=walkable(b.cx-b.half-5,b.z)&&walkable(b.cx+b.half+5,b.z);
 return {z:b.z,checks,failures,cross,approaches:a};
})`);
console.log(bridgeGuard);
assert.ok(bridgeGuard.every(b=>b.failures.length===0&&b.cross&&b.approaches),'all six approaches and bridge rail sides safe');
assert.equal(run('navRegion(500,0)'), 'yelkor');
assert.ok(run('YELKOR_WALK_LIMIT>YELKOR_WALL_START&&YELKOR_WALL_START>YELKOR_FOOTHILL_START'));
assert.equal(run('moveOk(619,0,623,0)'),false);
assert.equal(run('moveOk(0,-619,0,-623)'),false);
console.log('PASS: bridge rails and six approach margins block swept movement; outer crest cannot be crossed.');
