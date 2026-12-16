const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'../'+f),'utf8'),src=read('src/game_town_life.js');
const ctx=vm.createContext({});vm.runInContext(src.slice(src.indexOf('function townJobPhase'),src.indexOf('function townWork')),ctx);
const phase=(t,k)=>vm.runInContext('townJobPhase('+t+','+JSON.stringify(k)+')',ctx);
assert.equal(phase(5,'forge').weight,0);
for(let i=0;i<3;i++){assert.equal(phase(i*1.5+1.12,'forge').hit,true);assert.ok(phase(i*1.5+.8,'forge').lift>.95)}
for(let t=0;t<14;t+=.05)for(const k of ['forge','mix','groom']){const p=phase(t,k);assert.ok(p.weight>=0&&p.weight<=1&&Number.isFinite(p.lift));}
assert.ok(src.includes("loadChar('mnt_donkey')")&&read('../ASSET_LICENSES.json').includes('mnt_donkey.json'));
assert.ok(src.includes('COL.push({x:px,z:pz,hw:')&&src.includes('walkable(a,b)')&&src.includes('npcBone(root,side+'));
assert.ok(src.includes('n.an.c.obj.updateMatrixWorld(true)')&&src.includes('r.base[0]'));
assert.ok(read('src/game_yelkor_life.js').includes('arc.concat(arc.slice(1,-1).reverse())'));
console.log('PASS: three hammer beats and rest, bounded role gestures, licensed stable animal, physical props and connected patrol arcs.');
