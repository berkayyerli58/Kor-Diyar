const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),THREE=require('three');
const source=fs.readFileSync(path.join(__dirname,'../src/game_savasci.js'),'utf8');
const block=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b));
const vfx=fs.readFileSync(path.join(__dirname,'../src/game_skill_vfx.js'),'utf8');
const art=Function(vfx.slice(vfx.indexOf('const KD_SKILL_RANK_ART'),vfx.indexOf('const KD_UNRANKED_ART'))+';return kdSkillRank')();
function sample(rank,fps=60,dist=5,quality=1){
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),actor={obj:new THREE.Group()};
 const blade=new THREE.Group();actor.obj.add(blade);camera.position.z=dist;
 blade.userData={bladeAxis:new THREE.Vector3(0,0,1),bladeEnd:1.5};
 const cur={getClip:()=>({name:'kd_wsk_spin'})};actor.an={cur,lock:1};
 let flashes=0,sparks=0,glow=0;const bursts=[],lv=[1,16,25,34][rank];
 const tick=Function('THREE','scene','camera','kdSkillRank','VQ','kdYildizFx','kdFisFx','kdTozFx','gY','kdRankGlow','kdFX',
  'const dead=false,now=0;'+block('const KD_SAVAS_KADEME','const KD_SAVAS_AYAR')+
  block('const KD_DON_SIRA','function kdDonusTemas')+';return kdDonus'
 )(THREE,scene,camera,art,()=>quality,()=>flashes++,()=>sparks++,()=>{},()=>0,()=>glow++,{parts:(s,x,y,z,n)=>bursts.push(n)});
 for(let n=1;n<=fps;n++){
  cur.time=n/fps;actor.obj.rotation.y=Math.PI*2*Math.min(1,Math.max(0,(cur.time-.35)/.5));
  tick(1/fps,actor,blade,lv);
 }
 const d=actor.kdDon,active=scene.children.length;
 if(dist<=26){
  assert.equal(glow,rank?1:0);
  assert.deepEqual(bursts,rank===3?[22,72,22,22]:rank===2?[22,22,22]:[]);
 }else assert.equal(glow+bursts.length,0);
 if(rank)for(const m of scene.children){
  const u=m.material.uniforms;
  assert.equal(u.uAcik.value.getHex(),art(lv).hi);
  assert.equal(u.uKoyu.value.getHex(),art(lv).base);
  assert.equal(u.uUc.value.getHex(),art(lv).core);
 }
 assert.ok(d.n>50&&d.n<d.g.attributes.position.count/2);
 assert.ok(d.g.attributes.position.array.every(Number.isFinite));
 tick(1.2,actor,blade,lv);assert.equal(scene.children.length,0);
 return {ground:d.M[rank+1].userData.ac,active,flashes,sparks,strength:d.M[1].material.uniforms.uGuc.value}
}
test('spin tiers gain light and one tip glint without changing the basic cut',()=>{
 let prev=0;
 for(let i=0;i<4;i++){
  const r=sample(i);assert.equal(r.active,i+2);assert.equal(r.flashes,i?1:0);
  assert.equal(r.sparks>0,i>0);assert.ok(r.strength>prev);prev=r.strength;
 }
});
test('trail survives fast sampling and trims distant particles',()=>{
 for(const fps of [30,60,120,240])assert.equal(sample(3,fps).active,5);
 const d=sample(3,60,30);assert.equal(d.sparks+d.flashes,0);assert.equal(d.active,4);
 assert.ok(sample(2,60,5,.45).ground);assert.ok(sample(2,60,5,.45).sparks<sample(2).sparks);
});
