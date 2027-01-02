import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const src=readFileSync(new URL('../src/game_gecit.js',import.meta.url),'utf8');
const zemin=src.slice(src.indexOf('const LS_Z='),src.indexOf('{const r=navRegion'));
test('50 ayrı doğuş konumu, simetrik yollar, açık merkez',()=>{
 const [yer,yol]=Function(zemin+'return [kdLsYer,kdLsYol]')();
 const set=new Set();
 for(let i=0;i<25;i++)for(const t of ['A','B']){
  const [x,z]=yer(t,i);assert.ok(yol(x,z+1800));set.add(x+','+z)
 }
 assert.equal(set.size,50);
 for(let z=-55;z<=55;z++){
  if(Math.abs(z)<16)assert.ok(yol(0,z)||yol(1.5,z));for(let x=-51;x<=51;x++)assert.equal(yol(x,z),yol(-x,-z))
 }
 assert.ok(yol(11,9)&&!yol(0,25)&&!yol(0,50))
});
test('Kül Geçidi gerçek sıkıştırılmış modellerle sahneye yerleşir',async()=>{
 globalThis.ProgressEvent??=class {};
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const load=async id=>{
  const j=JSON.parse(readFileSync(new URL('../../oyun/assets/models/'+id+'.json',import.meta.url)));
  delete j.textures;delete j.images;delete j.materials;
  for(const m of j.meshes)for(const p of m.primitives)delete p.material;
  return loader.parseAsync(JSON.stringify(j),'')
 };
 const root=new THREE.Group();
 const kur=Function('THREE','loadModel',zemin+src.slice(src.indexOf('async function kdLsRuins'))+'return kdLsRuins')(THREE,load);
 await kur(root);
 const say=root.children.map(o=>o.count);
 for(const n of [2,4,10,16])assert.ok(say.includes(n),say.join(','));
 const box=new THREE.Box3().setFromObject(root);
 assert.ok(box.min.z< -50&&box.max.z>50&&box.max.y>15)
});
test('Savaşta geri sayım, kendi takımın ve dışarıdaki oyuncu hasar alamaz',()=>{
 const kdLs={on:'test'},w={key:'test',taraf:'A',a:['ben','biz'],b:['rakip'],bekle:2};
 const uygun=Function('kdLs','kdLonDurum','kdRoomId',src.slice(src.indexOf('function kdLsRakip'),src.indexOf('function kdLsOlum'))+'return kdLsRakip')(kdLs,{sav:w},'ben');
 assert.ok(!uygun('rakip'));w.bekle=0;assert.ok(uygun('rakip'));assert.ok(!uygun('biz')&&!uygun('başka'));kdLs.down=1;assert.ok(!uygun('rakip'))
});
test('Her doğuş noktasından meydana ve geri A* rotası, uçurumdan kestirme yok',()=>{
 const nav=readFileSync(new URL('../src/navigation.js',import.meta.url),'utf8');
 const api=Function('SIZE','COL','lerp',zemin+nav.slice(0,nav.indexOf('function navNpcPath'))+`
 navRegion=()=> 'gecit';
 function walkable(x,z){return kdLsYol(x,z-LS_Z)}
 return {findPath,moveOk,kdLsYer,kdLsY,kdLsYol}`)(2000,[],(a,b,t)=>a+(b-a)*t);
 for(const t of ['A','B'])for(let i=0;i<25;i++){
  const [x,z]=api.kdLsYer(t,i);
  assert.ok(api.kdLsY(x,z+1800)-api.kdLsY(0,0)>10);
  assert.ok(!api.moveOk(x,z,0,-1800));
  for(const [a,b] of [[[x,z],[0,-1800]],[[0,-1800],[x,z]]]){
   const path=api.findPath(...a,...b);assert.ok(path?.length>=4);
   let p=a;for(const q of path){assert.ok(api.moveOk(...p,...q));p=q}
   assert.deepEqual(p,b)
  }
 }
 const width=Array.from({length:100},(_,i)=>i-50).filter(x=>x< -18&&api.kdLsYol(x,12)).length;
 assert.ok(width>=5&&width<=8);
 assert.ok(api.kdLsY(0,26)<0)
});
test('Gün batımı sadece geçitte etkin, çıkışta güneş ve dolgu geri yüklenir',()=>{
 const scene=new THREE.Scene(),sun=new THREE.DirectionalLight(0xffeeaa,1.82),hemi=new THREE.HemisphereLight(0xbbccff,0x777777,.71);
 scene.add(sun,hemi);const off=new THREE.Vector3(110,124,-112),base=off.clone();
 const api=Function('THREE','scene','sunOff','sun',`
 let kdGecitAcik=false;const kdLs={base:{}},csm=null;
 `+src.slice(src.indexOf('function kdLsIsik'),src.indexOf('function kdLsDag'))+'return {kdLsIsik,kdLsUfuk,on:()=>kdGecitAcik}')(THREE,scene,off,sun);
 const root=new THREE.Group();api.kdLsUfuk(root);assert.equal(root.children.length,2);
 api.kdLsIsik(true);assert.ok(api.on());assert.equal(sun.color.getHex(),0xff9857);
 api.kdLsIsik(false);assert.ok(!api.on());assert.deepEqual(off,base);assert.equal(sun.intensity,1.82);assert.equal(hemi.intensity,.71);assert.equal(hemi.color.getHex(),0xbbccff)
});
test('Yedi kontrol noktası, imzalı çağrı sınırları ve savaş koruması',()=>{
 const st={on:''},moves=[];
 const api=Function('kdLs','moves',zemin+`
 const kdNet={live:true},kdRoomId='oda',started=true,me={},dead=false,DGS={},kuOn=false,znHere=()=>false,kdDuel={},kdInField=()=>true,kdLonDurum={},kdMs=()=>2,banner=()=>{};
 function kdLsGir(w){kdLs.on=w.key;moves.push(w.testPos)}
 function kdLsKonum(...p){moves.push(p)}
 function kdLsTestHud(){}
 `+src.slice(src.indexOf('const kdLsNokta='),src.indexOf('function kdLsTestHud'))+src.slice(src.indexOf('function kdLsTestGir'),src.indexOf('TABPERM.gecit'))+'return {kdLsCek,kdLsNokta,kdLsYol}')(st,moves);
 const call=(x,z,key='gm12af',id='admin',age=0)=>api.kdLsCek({ts:Date.now()-age,v:{key,host:'admin',x,z}},{id});
 call(0,0,'123abc');call(0,0,'gm12af','fake');call(0,0,'gm12af','admin',20000);call(49,49);
 st.on='abcf12';call(0,0);assert.equal(moves.length,0);st.on='';
 for(const [,x,z] of api.kdLsNokta){assert.ok(api.kdLsYol(x,z));call(x,z)}
 assert.equal(moves.length,7);assert.ok(moves.every(([x,z])=>api.kdLsYol(x,z+1800)));
 call(0,0,'gmffff');assert.equal(moves.length,7)
})
