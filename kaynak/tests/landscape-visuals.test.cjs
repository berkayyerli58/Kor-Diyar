require('./denge-ortak.cjs');const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'../'+f),'utf8');
const pre=read('base_pre.js'),terrain=read('src/yelkor_terrain.js'),starter=read('src/game_yelkor_starter.js');
const math=pre.slice(pre.indexOf('function hash('),pre.indexOf('/* YELKOR_TERRAIN */'));
const funcs=pre.slice(pre.indexOf('function kdMeadowCover('),pre.indexOf('async function buildTerrain('));
const defs=starter.slice(starter.indexOf('const HUNT_BANDS='),starter.indexOf('const STARTER_MODELS='));
const ctx=vm.createContext({...KD_ORTAK,Math,console});
vm.runInContext(math+terrain+funcs+defs,ctx);
const result=vm.runInContext(`(()=>{
 let normError=0,minWeight=1,maxDensity=0,green=0,valid=0,partial=0,dry=0;
 for(let x=-590;x<=590;x+=17)for(let z=-590;z<=590;z+=17){
  const y=H(x,z),s=Math.hypot(H(x+1,z)-y,H(x,z+1)-y);
  const w=kdTerrainWeights(x,z,y,1-1/Math.sqrt(1+s*s)),d=kdGrassDensity(x,z,y,s);
  normError=Math.max(normError,Math.abs(w.reduce((a,b)=>a+b,0)-1));minWeight=Math.min(minWeight,...w);
  if(!Number.isFinite(d)||d<0||d>1)throw Error('invalid density');maxDensity=Math.max(maxDensity,d);
  if(d>0){valid++;if(d>.3)green++;else partial++}else dry++;
 }
 const road=YELKOR_ROADS.every(r=>r.points.every(([x,z])=>kdGrassDensity(x,z,H(x,z),0)===0));
 const bank=[-350,-100,0,100,350].every(z=>kdGrassDensity(riverX(z),z,H(riverX(z),z),0)===0);
 return {normError,minWeight,maxDensity,green,valid,partial,dry,road,bank,village:kdGrassDensity(VILLAGE.x,VILLAGE.z,VILLAGE.h,0),steep:kdGrassDensity(-200,250,30,.9),
 sizes:HUNT_TYPES.map(([id,name,model,lvl,old])=>[id,old,YELKOR_STARTERS[id].size,YELKOR_STARTERS[id].hp,YELKOR_STARTERS[id].lvl,lvl])}
})()`,ctx);
assert.ok(result.normError<1e-9&&result.minWeight>=0);
assert.ok(result.green>350&&result.partial>300&&result.dry>100&&result.maxDensity<=.87);
assert.ok(result.road&&result.bank&&result.village===0&&result.steep===0);
for(const [id,b,a,hp,lvl,oldLvl] of result.sizes){assert.ok(a>.2&&a<1.2&&(a===b||a/b>=1.117&&a/b<=1.183),id);assert.equal(lvl,oldLvl);assert.equal(hp,kdDengeCan(kdDn(),lvl))}
assert.match(pre,/const B=4,SEG=3/);assert.match(pre,/uR\*\.72,uR\*1\.05/);
assert.match(read('base_post.js'),/gUni\.uC\.value\.copy\(GP\)/);
assert.match(read('src/game_perf.js'),/if\(rr\(\)>=density\)continue/);
console.log('PASS: finite terrain blend, stable natural density, no grass in roads/rivers/village/steep cliffs, 25 proportional creature sizes, central monster HP/levels',JSON.stringify({...result,sizes:result.sizes.length}));
