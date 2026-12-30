/* =================== TAKILMASIZ GİRİŞ ===================
   Ekran kartı programları yüklenirken derlenmeye başlıyor ama bitmeleri beklenmiyordu; yaratık, gölge ya da
   dokusu ilk göründüğü karede oyun 0,2–0,9 sn donuyordu. Yelkor'un bütün yaratıkları yükleme ekranı açıkken
   bir kez, gölgeleriyle birlikte çizilir ve derlemenin bitmesi beklenir. Görünüm değişmez. */
// Hata günlüğü sorgusu her programda işlemciyi ekran kartına bekletir; yalnız geliştirirken açılır.
try{renderer.debug.checkShaderErrors=localStorage.getItem('kut_shader_denetim')==='1'}catch(_){renderer.debug.checkShaderErrors=false}
const kdNefes=ms=>new Promise(r=>setTimeout(r,ms||0));
// Bütün programlar hazır olana dek bekler; sürücü yanıt vermezse süre dolunca oyun yine açılır.
async function kdProgramBekle(sure=12000,L=()=>renderer.info.programs||[],bekle=kdNefes,saat=()=>performance.now()){
 const son=saat()+sure;let kalan=0;
 for(;;){kalan=0;for(const p of L())if(p.isReady&&!p.isReady())kalan++;if(!kalan||saat()>=son)break;await bekle(25)}
 return kalan;
}
async function kdYaratikIsit(){
 const G=new THREE.Group(),ornek=[],gecici=[],atik=[],cp=camera.position.clone(),cq=camera.quaternion.clone(),yer=new THREE.Vector3(0,-1.2,-9);
 camera.updateMatrixWorld(true);yer.applyMatrix4(camera.matrixWorld);G.position.copy(yer);
 try{
  const tip=Object.keys(YELKOR_STARTERS).filter(t=>CFG.monsters[t]);
  for(const t of tip){try{const ch=charFor('mob',CFG.monsters[t],t);ch.obj.traverse(o=>{o.frustumCulled=false;if(o.isMesh)o.visible=true});G.add(ch.obj);ornek.push(ch)}catch(e){console.warn('Isınma',t,e.message)}if(ornek.length%4===0)await kdNefes()}
  // Bitki örtüsü (kart, taş, dal) ve silah izi ilk görünüşte derleniyordu; birer örnekleri burada çizilir.
  const ek=(g,m)=>{if(!g||!m)return;const o=new THREE.InstancedMesh(g,m,1);o.setMatrixAt(0,new THREE.Matrix4().makeScale(.2,.2,.2));o.receiveShadow=true;o.frustumCulled=false;G.add(o);gecici.push(o);return o};
  if(Q.grass&&typeof kdFloraHazir==='function'){kdFloraHazir();const o=ek(KD_FL.geo,KD_FL.mat);if(o)o.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array([.6,.3,0]),3);ek(KD_FL.tas,KD_FL.tasMat);ek(KD_FL.dal,KD_FL.dalMat)}
  if(typeof kdBladeTrailMake==='function'){const t=kdBladeTrailMake().mesh;t.visible=true;t.geometry.setDrawRange(0,6);G.add(t);atik.push(t)}
  if(typeof kdSavasIsit==='function')try{for(const m of kdSavasIsit()){G.add(m);if(!m.kdPaylas&&m.geometry!==KD_KARE_GEO&&m.geometry!==KD_SUTUN_GEO)atik.push(m)}}catch(e){console.warn('Beceri ısınması',e.message)}
  scene.add(G);G.updateMatrixWorld(true);
  try{renderer.compile(G,camera,scene)}catch(_){}
  await kdProgramBekle();
  // Dokular tek karede değil, sırayla yüklenir.
  const T=new Set();G.traverse(o=>{for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[])for(const k in m)if(m[k]?.isTexture)T.add(m[k])});
  let i=0;for(const t of T){try{renderer.initTexture(t)}catch(_){}if(++i%6===0)await kdNefes()}
  // İki çizim: gölge programları ilkinde derlenmeye başlar.
  for(let k=0;k<2;k++){renderer.shadowMap.needsUpdate=true;renderer.info.render.frame++;try{renderer.setRenderTarget(null);renderer.render(scene,camera)}catch(e){console.warn('Isınma çizimi',e.message)}await kdProgramBekle(6000)}
  if(typeof kdPinPrograms==='function')kdPinPrograms();
 }finally{
  scene.remove(G);camera.position.copy(cp);camera.quaternion.copy(cq);camera.updateMatrixWorld(true);
  for(const o of gecici)o.dispose();for(const t of atik){t.geometry.dispose();t.material.dispose()}
  for(const ch of ornek){ch.mixer?.stopAllAction?.();ch.mixer?.uncacheRoot?.(ch.mixer.getRoot())}
 }
}
// Sonradan gelen modeller (köy hayvanı, ahır bineği) programları hazır olunca sahneye girer.
async function kdHazirEkle(obj){
 try{renderer.compile(obj,camera,scene);const L=new Set();obj.traverse(o=>{for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[]){const p=renderer.properties.get(m).currentProgram;if(p)L.add(p);for(const k in m)if(m[k]?.isTexture)L.add(m[k])}});
  await kdProgramBekle(6000,()=>[...L].filter(p=>p.isReady));for(const t of L)if(t.isTexture){renderer.initTexture(t);await kdNefes(12)}}catch(e){console.warn('Hazırlık',e.message)}
 scene.add(obj);
}
/* Kuşanma: silah ve zırh dokuları giyildiği karede değil, model indikten sonra sırayla yüklenir. */
async function kdGiysiIsit(kok){
 const T=new Set(),bak=o=>{for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[])for(const k in m)if(m[k]?.isTexture&&m[k].image)T.add(m[k])};kok.traverse?kok.traverse(bak):bak(kok);
 for(const t of T){if(t.userData.kdIsindi===t.version)continue;try{renderer.initTexture(t)}catch(_){}t.userData.kdIsindi=t.version;await kdNefes(14)}}
{const o=kdLoadAsset;kdLoadAsset=async function(url,q){const g=await o(url,q);if(/assets\/(silah|armor)\//.test(url)&&!g.userData.kdIsindi){g.userData.kdIsindi=1;await kdGiysiIsit(g.scene)}return g}}
{const o=ensureWorld;let isindi=null;ensureWorld=async function(){await o.apply(this,arguments);return isindi??=(async()=>{const t=performance.now();try{await kdYaratikIsit()}catch(e){console.warn('Isınma',e)}window.__isinma=Math.round(performance.now()-t)})()}}
