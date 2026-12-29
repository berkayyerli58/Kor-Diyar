const fs=require('node:fs'),assert=require('node:assert/strict'),test=require('node:test'),THREE=require('three');
const read=name=>fs.readFileSync(__dirname+'/../src/'+name+'.js','utf8');
test('Vertical items never straddle inventory pages or hide other gear',()=>{
 const src=read('game_items');
 const pack=Function(src.slice(src.indexOf('function kdCellSpan'),src.indexOf('function kdBagEntries'))+';return kdPackCells')();
 for(const [cols,page] of [[5,50],[10,100]]){
  const items=Array.from({length:180},(_,i)=>({it:{type:['silah','zirh','kask','silah'][i%4],gearClass:'mag'},i}));
  const cells=pack(items,cols,page);
  const seen=new Set();
  for(const [j,v] of cells.entries()){
   if(!v||v===true)continue;
   const h=[3,2,1,3][v.i%4];
   assert.equal(v.span,h);
   for(let r=0;r<h;r++){
    const k=j+r*cols;
    assert.equal(Math.floor(k/page),Math.floor(j/page));
    if(r)assert.equal(cells[k],true);
    assert.ok(!seen.has(k));seen.add(k)
   }
  }
  assert.equal(seen.size,405);
  assert.equal(cells.filter(v=>v?.it).length,180)
 }
});
test('Guard uses the four shared ranks, follows the floor, clears on expiry and death',()=>{
 const z=read('game_zihin'),fx=read('game_skill_vfx');
 const scene=new THREE.Scene(),P={cls:'war',fx:{}},me={obj:new THREE.Group()};
 const tick=Function('THREE','P','me','scene','gY','clamp',fx.slice(fx.indexOf('const KD_SKILL_RANK_ART='),fx.indexOf('\n',fx.indexOf('function kdSkillRank(')))+';let dead=false,now=1;'+z.slice(z.indexOf('let kdWard='),z.indexOf('const KD_IRADE_AURALAR='))+';return d=>{dead=d;kdWardTick();return kdWard}')(THREE,P,me,scene,(x,z)=>x*.1,THREE.MathUtils.clamp);
 let obj;
 for(const [lv,col] of [[1,0xb0a7bf],[16,0x586ddb],[25,0xc48422],[34,0xdb4824]]){
  P.fx.irade={lv,t:18};me.obj.position.x=lv;
  const o=tick(false);obj??=o;assert.equal(o,obj);
  assert.equal(o.material.uniforms.wardBase.value.getHex(),col);
  assert.equal(o.position.x,lv);assert.equal(o.position.y,lv*.1+.045);
  assert.equal(scene.children.length,1)
 }
 tick(true);assert.equal(scene.children.length,0);
 tick(false);P.fx.irade.t=0;tick(false);assert.equal(scene.children.length,0);
});
