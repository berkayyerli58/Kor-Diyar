const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const THREE=require('three');
const file=f=>fs.readFileSync(path.join(__dirname,'../'+f),'utf8');
const pre=file('base_pre.js'),terrain=file('src/yelkor_terrain.js');
const math=pre.slice(pre.indexOf('function hash('),pre.indexOf('/* YELKOR_TERRAIN */'));
const water=pre.slice(pre.indexOf('const waterMats=[], WF={}'),pre.indexOf('/* ---------------- Asya'));
const ctx=vm.createContext({THREE,Math,console,window:{},scene:new THREE.Scene(),lazyTex(){},document:{createElement:()=>({getContext:()=>({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}})})}});
vm.runInContext(math+'\n'+terrain+'\n'+water+'\nbuildWater()',ctx);
const rivers=ctx.scene.children.filter(m=>m.userData.water);
assert.equal(rivers.length,2);
for(const m of rivers){
 const g=m.geometry,p=g.attributes.position,idx=g.index.array;
 assert.equal(p.count%5,0);assert.equal(idx.length,(p.count/5-1)*4*6);
 assert.ok(idx.every(i=>i<p.count));
 for(let r=0;r<p.count/5;r++){const k=r*5;for(let j=1;j<5;j++){assert.ok(p.getX(k+j)>p.getX(k+j-1));assert.equal(p.getZ(k+j),p.getZ(k));assert.equal(p.getY(k+j),p.getY(k))}if(r>0)assert.ok(p.getZ(k)>p.getZ(k-5))}
 assert.ok([...g.attributes.normal.array].every(Number.isFinite));assert.ok(g.attributes.normal.getY(0)>.98);
 assert.equal(m.material.transparent,false);assert.equal(m.material.depthWrite,true);assert.equal(m.material.isShaderMaterial,true);assert.equal(m.material.uniforms.uNormals.value.isDataTexture,true);assert.equal(m.material.uniforms.uTime.value,0);assert.equal(m.material.normalMap,undefined);
}
assert.equal(ctx.scene.children.length,3);
const fall=ctx.scene.children.find(m=>m.name==='Yelkor Selale');assert.ok(fall.geometry.attributes.position.count>1000);
const fp=fall.geometry.attributes.position,cols=17;
assert.ok(fp.getZ(fp.count-1)-fp.getZ(0)>50,'cascade spreads over terrain, not a wall');
for(let r=1;r<fp.count/cols;r++)assert.ok(fp.getZ(r*cols)>fp.getZ((r-1)*cols));
assert.ok(fp.getY(0)-fp.getY(fp.count-1)>17);
assert.ok(vm.runInContext('YELKOR_CASCADES.length===3 && waterY(FALL_START)===19.2 && Math.abs(waterY(FALL_END)-1.4)<1e-8',ctx));assert.ok([...fall.geometry.attributes.position.array].every(Number.isFinite));assert.equal(fall.material.depthWrite,true);assert.ok(!pre.includes('riverX(FALL_Z)-23')&&!pre.includes('riverX(FALL_Z)+23'));
assert.equal(ctx.window.__waterAudit().waterfall,true);
assert.ok(!file('src/game_city3.js').includes('const _bw=buildWater'));
console.log('PASS: production river geometry has monotonic 5-column rows, finite upward normals, valid triangles, one waterfall, opaque material and no duplicate conversion.');
