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
 for(let z=-75;z<=75;z++){
  if(Math.abs(z)<16)assert.ok(yol(0,z)||yol(1.5,z));for(let x=-67;x<=67;x++)assert.equal(yol(x,z),yol(-x,-z))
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
 assert.ok(say.includes(4)&&say.some(n=>n>8));
 assert.doesNotMatch(src,/modular_fort_01|namaqualand_cliff_01|boulder_01|kdLs.flags|RingGeometry/);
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
  assert.equal(api.kdLsY(x,z+1800)-api.kdLsY(10,0),4);
  assert.ok(!api.moveOk(x,z,0,-1800));
  for(const [a,b] of [[[x,z],[0,-1800]],[[0,-1800],[x,z]]]){
   const path=api.findPath(...a,...b);assert.ok(path?.length>=4);
   let p=a,len=0;for(const q of path){assert.ok(api.moveOk(...p,...q));len+=Math.hypot(q[0]-p[0],q[1]-p[1]);p=q}
   assert.ok(len>100,String(len));
   assert.deepEqual(p,b)
  }
 }
 const width=Array.from({length:100},(_,i)=>i-50).filter(x=>x< -26&&api.kdLsYol(x,12)).length;
 assert.ok(width>=8&&width<=9);
 assert.ok(api.kdLsY(-10,34)>25&&api.kdLsY(10,-34)>25);assert.ok(api.kdLsY(-45,12)<0)
});
test('Gün batımı sadece geçitte etkin, çıkışta güneş ve dolgu geri yüklenir',()=>{
 const scene=new THREE.Scene(),sun=new THREE.DirectionalLight(0xffeeaa,1.82),hemi=new THREE.HemisphereLight(0xbbccff,0x777777,.71);
 scene.add(sun,hemi);const off=new THREE.Vector3(110,124,-112),base=off.clone();
 const api=Function('THREE','scene','sunOff','sun',`
 let kdGecitAcik=false;const kdLs={base:{}},csm=null;
 `+src.slice(src.indexOf('function kdLsIsik'),src.indexOf('function kdLsDag'))+'return {kdLsIsik,kdLsUfuk,on:()=>kdGecitAcik}')(THREE,scene,off,sun);
 const root=new THREE.Group();api.kdLsUfuk(root);assert.equal(root.children.length,1);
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
test('Geçit kademeli kurulur, su altında kalan yüzleri çizmez',async()=>{
 const {mergeGeometries}=await import('three/addons/utils/BufferGeometryUtils.js');
 const base=readFileSync(new URL('../base_pre.js',import.meta.url),'utf8');
 const api=Function('THREE','mergeGeometries',zemin+`
 const kdLs={},scene=new THREE.Scene(),kdMsTanim=()=>({}),KD_MS_ALEV_FS='',FALL_END=0,lazyTex=()=>{};
 const pbr=()=>new THREE.MeshStandardMaterial(),tex=()=>null,kdLsRuins=async()=>{};
 const document={createElement:()=>({getContext:()=>({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}})})};
 `+base.slice(base.indexOf('function stableWaterMaterial'),base.indexOf('return m;',base.indexOf('function stableWaterMaterial'))+9)+'}'+src.slice(src.indexOf('function kdLsUfuk'),src.indexOf('async function kdLsRuins'))+'return {kdLs,kdLsKur,kdLsY,kdLsYol,kdLsOcak}')(THREE,mergeGeometries);
 assert.ok([...api.kdLsKur()].length>25);
 const {root,water}=api.kdLs;
 assert.ok(!root.visible&&water.uniforms.uKanal.value.isDataTexture);
 root.updateMatrixWorld(true);
 const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
 function ayak(x,z){
  assert.ok(api.kdLsYol(x,z),[x,z].join());
  ray.ray.origin.set(x,55,z-1800);
  const hit=ray.intersectObjects(root.children.filter(o=>!o.isSky&&!o.material.transparent&&o.frustumCulled),false)[0];
  assert.ok(hit&&Math.abs(hit.point.y-api.kdLsY(x,z))<.025,[x,z,hit?.point.y,api.kdLsY(x,z)].join())
 }
 for(const [x,z] of [[43,-55],[47,-54],[57,-47],[60,-39],[-43,55],[-57,47],[-60,39]])ayak(x,z);
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8;
  for(const r of [2,5.4,5.96,6.42,8.55])ayak(r*Math.cos(a),r*Math.sin(a))
 }
 assert.equal(api.kdLsOcak.length,8);
 for(const [x,z] of api.kdLsOcak){
  for(let d=-1;d<=1;d+=.1)assert.ok(api.kdLsYol(x+d,z));
  assert.equal(api.kdLsY(x,z),12)
 }
 for(const x of [-5.6,0,5.6])for(const z of [-17.6,17.6])ayak(x,z);
 assert.equal(api.kdLsY(6.31,0),12);assert.ok(api.kdLsY(6.29,0)>12);
 const geo=root.children.find(c=>c.geometry?.attributes.kdStone).geometry;
 const idx=geo.index.array,pos=geo.attributes.position;
 assert.ok(idx.length/3<40000);
 for(let i=0;i<idx.length;i+=3)assert.ok(Math.max(pos.getY(idx[i]),pos.getY(idx[i+1]),pos.getY(idx[i+2]))>=0)
})
test('İki üs girişindeki ateşler yürünebilir, son viraj ve kapı açık',()=>{
 const [fires,walk,edge]=Function(zemin+'return [kdLsUsAtes,kdLsYol,kdLsKenar]')();
 assert.equal(fires.length,2);
 for(const d of [-1,1]){
  for(const [x,z] of fires){
   assert.ok(Math.abs(z-60-(x+18)/8)>5);
   for(let k=0;k<16;k++)assert.ok(walk(d*(x+.85*Math.cos(k)),d*(z+.85*Math.sin(k))))
  }
  for(const x of [-27,-9])assert.ok(walk(d*x,d*64));
  assert.ok(edge(-28*d,14*d)>.4);
  for(const v of [-3.28,3.28])assert.ok(walk(d*(-23+.2425356*v),d*(7+.9701425*v)))
 }
});
