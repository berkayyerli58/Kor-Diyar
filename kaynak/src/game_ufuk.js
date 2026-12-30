/* =================== UFUK: yumuşak görüş mesafesi (272) ===================
   Yelkor'da dünya oyuncunun çevresinde görünür, uzaklaştıkça ışıklı pusa karışır. Pusun arkasında tamamen kaybolan nesne çizilmez;
   yürüdükçe pusun içinden yavaşça belirir, birden ortaya çıkmaz. Mesafe grafik ayarındaki Görüş mesafesi seçeneğinden gelir.
   Şafak Sırtı'ndaki başlangıç meydanından ilk iki köprü (110 ve 123 m) açıkça, Sazlık Köprüsü (211 m) hafif puslu görünür. */
const KD_UFUK_R=KD_YN?{125:250,165:300,210:400,240:500}:{125:230,165:235,210:270,240:330},kdUfukR=()=>KD_UFUK_R[Q.vis]||250;
const kdUfukVar=()=>started&&!KD_LAB&&!DGS.on&&!kdKamSabit?.odak&&kdHdYel()&&navRegion(P.x,P.z)==='yelkor';
const kdUfukSinir=()=>kdUfukVar()?kdUfukR()+14:Infinity;
function kdUfukTik(){const O=kdHdOut.uniforms,r=kdUfukR();if(kdUfukVar())O.uUf.value.set(r*(KD_YN?.46:.56),r);else O.uUf.value.set(1e6,2e6)}
{const o=kdHdPost;kdHdPost=function(){kdUfukTik();return o.apply(this,arguments)}}
/* Bütün parçası pusun arkasında kalan sabit nesneler: katman maskesi kapatılır, görünürlük ayarlarına dokunulmaz. */
const KD_UFUK_L=[];let kdUfukT=0,kdUfukYeni=0,kdUfukAcik=false;const kdUfukK=new THREE.Sphere();
const kdUfukDisi=o=>{for(let p=o;p&&p!==scene;p=p.parent)if(p.userData?.ent||p===me?.obj||/^(Yelkor Arazi|Gok Kubbesi)$/.test(p.name)||p.userData?.kdPickBounds)return true;return false};
function kdUfukTopla(){KD_UFUK_L.length=0;scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||!o.geometry||o.frustumCulled===false&&!o.isInstancedMesh||kdUfukDisi(o))return;
  if(o.isInstancedMesh){if(!o.frustumCulled)return;if(!o.boundingSphere)o.computeBoundingSphere()}else if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
  const s=o.isInstancedMesh?o.boundingSphere:o.geometry.boundingSphere;if(!s||!(s.radius>0)||s.radius>400)return;KD_UFUK_L.push(o)})}
{const old=update;update=function(dt){const r=old.apply(this,arguments);if((kdUfukT-=dt)>0)return r;kdUfukT=.35;const v=kdUfukVar();
 if(!v){if(kdUfukAcik){for(const o of KD_UFUK_L)o.layers.mask=o.kdMaske??1;kdUfukAcik=false}return r}
 if(--kdUfukYeni<=0||!kdUfukAcik){kdUfukYeni=24;if(kdUfukAcik)for(const o of KD_UFUK_L)o.layers.mask=o.kdMaske??1;kdUfukTopla()}kdUfukAcik=true;
 const L=kdUfukSinir(),cx=camera.position.x,cz=camera.position.z;
 for(const o of KD_UFUK_L){kdUfukK.copy(o.isInstancedMesh?o.boundingSphere:o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);const c=kdUfukK.center,uz=Math.hypot(c.x-cx,c.z-cz)-kdUfukK.radius>L;if(uz!==(o.layers.mask===0)){if(uz){o.kdMaske=o.layers.mask;o.layers.mask=0}else o.layers.mask=o.kdMaske??1}}
 return r}}
window.__ufuk=()=>({r:kdUfukR(),var:kdUfukVar(),liste:KD_UFUK_L.length,gizli:KD_UFUK_L.filter(o=>o.layers.mask===0).length,cizim:renderer.info.render.calls,ucgen:renderer.info.render.triangles});
