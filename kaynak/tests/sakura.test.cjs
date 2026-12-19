const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),THREE=require('three');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const pre=read('base_pre.js'),s=read('src/game_sakura.js');
const run=new Function('THREE','assert',pre.slice(pre.indexOf('function hash('),pre.indexOf('/* YELKOR_TERRAIN */'))+
 read('src/yelkor_terrain.js')+'\n'+read('src/navigation.js')+'\n'+`
const COL=[],scene=new THREE.Scene(),sakuraSoil=new THREE.MeshStandardMaterial(),reg=m=>m,tex=()=>null,
 document={createElement:()=>({getContext:()=>({beginPath(){},arc(){},fill(){}})}),addEventListener(){}},
 P={x:-70,z:37},started=true,dead=false,DGS={on:false},PAUSED_LD=false,me={obj:new THREE.Object3D()},
 cancelCmd=()=>{},setTarget=()=>{},closeAll=()=>{},ringFx=()=>{},log=()=>{},gY=(x,z)=>H(x,z);
let buildNpcs,zoneName,drawMini,update,dash,NPC_OPEN,yaw,pitch,dist,distT,face;
function walkable(x,z){return navRegion(x,z)==='sakura'?sakuraWalk(x-1300,z):navRegion(x,z)==='yelkor'}
`+s+`
const assertFinite=m=>assert.ok(m.every(Number.isFinite));
const root=buildSakura();skRoot=root;
root.userData.wind(.02,1);root.updateMatrixWorld();
for(const o of root.children){
 assertFinite(o.geometry.attributes.position.array);
 if(o.isInstancedMesh)assertFinite(o.instanceMatrix.array)
}
assert.equal(navRegion(1300,24),'sakura');
assert.equal(navRegion(1000,24),'');
assert.equal(findPath(1300,24,0,0),null);
assert.ok(walkable(1300,24));assert.equal(skHeight(0,24),2);
for(const x of SK_BR){
 const z=skRiver(x);
 assert.ok(moveOk(1300+x,z-10,1300+x,z+10));
 assert.ok(!walkable(1300+x+2.5,z));
 for(let i=-9;i<=9;i+=.25)assert.ok(Math.abs(skHeight(x,z+i)-skDeck(i))<.001);
 for(const b of [-10,10])assert.ok(findPath(1300,24,1300+x,z+b))
}
assert.ok(!walkable(1300-12,skRiver(-12)));
for(const [x,z] of skHouses)assert.ok(!walkable(1300+x,z));
for(const [x,z] of [[-6,-44],[-65,66],[69,58],[-16,-83]]){
 const route=findPath(1300,24,1300+x,z);assert.ok(route,String([x,z]));
 let start=[1300,24];for(const p of route){assert.ok(moveOk(...start,...p));start=p}
}
assert.ok(sakuraTravel(1300,24,'Sakura'));assert.ok(skHere());assert.equal(P.y,2);assert.equal(yaw,0);
assert.ok(sakuraTravel(-70,37,'Yelkor'));assert.ok(!skHere());assert.ok(!root.visible);
`);
run(THREE,assert);
