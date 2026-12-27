const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../../oyun/assets/'),src=fs.readFileSync(path.join(__dirname,'../src/game_items.js'),'utf8');
const gear=Function(src.slice(src.indexOf('const KD_GEAR_MODELS'),src.indexOf('function kdGearDefinition'))+'return KD_GEAR_MODELS')();
const glb=f=>{const b=fs.readFileSync(f);return JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))};
test('every class has nine armours and weapons with their own model, icon and rising price',()=>{
 for(const c of ['war','mag','spi'])for(const type of ['zirh','silah']){const l=gear.filter(g=>g.cls===c&&g.type===type&&g.tier>0&&!g.yay);assert.deepEqual(l.map(g=>g.tier),[1,2,3,4,5,6,7,8,9,10,11,12,13]);for(let i=1;i<13;i++)assert.ok(l[i-1].price<l[i].price);for(const g of l){assert.ok(fs.existsSync(path.join(root,'ui',g.icon)));assert.ok(fs.existsSync(path.join(root,'..',g.model)))}}
 assert.equal(new Set(gear.map(g=>g.name)).size,gear.length);
});
test('weapon grips sit at the origin and reach the expected length',()=>{
 const want={war:[1.05,1.32],mag:[1.7,1.9],spi:[.6,.75]};
 for(const c in want)for(const t of [1,2,3]){const j=glb(path.join(root,'silah',c+'_t'+t+'.glb'));let lo=9,hi=-9;for(const m of j.meshes)for(const p of m.primitives){const a=j.accessors[p.attributes.POSITION];lo=Math.min(lo,a.min[1]);hi=Math.max(hi,a.max[1])}assert.ok(lo<-.1&&hi>.3,c+t);assert.ok(hi-lo>=want[c][0]&&hi-lo<=want[c][1],c+t+' '+(hi-lo))}
});
