/* =================== KUMHİSAR 6 — lisanslı hazır mimari ve kaya taramaları (Sketchfab, CC-BY) ===================
   Petra hazine cephesi (mezar girişi), kerpiç mabet, minare, gözetleme kuleleri ve taranmış gerçek kaya dağları. */
KD.arch={};async function kLoadM(id){const g=await loadModel(id);return g}
function kPlaceM(g,lx,lz,ry,o={}){const root=g.scene.clone(true);root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(root);const sz=bb.getSize(new THREE.Vector3());
 const s=o.h?o.h/sz.y:o.w?o.w/Math.max(sz.x,sz.z):1;const [x,z]=KL(lx,lz);const g2=new THREE.Group();root.position.set(-(bb.min.x+sz.x/2),-bb.min.y,-(bb.min.z+sz.z/2));g2.add(root);g2.scale.setScalar(s);g2.rotation.y=ry;
 g2.position.set(x,(o.y!=null?o.y:H(x,z))-(o.sink||0)*sz.y*s,z);scene.add(g2);g2.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;const M=Array.isArray(m.material)?m.material:[m.material];for(const k of M){k.metalness=Math.min(k.metalness||0,.1);if(k.roughness<.75)k.roughness=.85;reg(k)}}});
 if(o.col!==false){const hw=sz.x*s/2*(o.cs||.9),hd=sz.z*s/2*(o.cs||.9);if(o.round)COL.push({x,z,r:Math.max(hw,hd)});else COL.push({x,z,hw,hd,ry})}return g2}
{const _bw=buildWorld2;buildWorld2=async function(){await _bw();try{
  const [petra,mosque,minaret,towers,djebel]=await Promise.all([null,'ar_mosque','ar_minaret','ar_fort_towers','ar_djebel'].map(id=>id&&kLoadM(id).catch(e=>{console.warn(id,e);return null})));
  // mezar girişi: kayaya oyulmuş hazine cephesi, şehre bakar
  
  // kerpiç çöl mabedi (kuzeybatı yolu üzerinde)
  if(mosque)KD.arch.mosque=kPlaceM(mosque,-215,-150,.7,{w:62,sink:.02});
  // saray yanında minareler
  if(minaret){KD.arch.min=kPlaceM(minaret,-34,-112,0,{h:38,round:true});kPlaceM(minaret,34,-112,0,{h:38,round:true})}
  // şehir girişi yolunda gözetleme kuleleri
  if(towers){KD.arch.tw=kPlaceM(towers,-46,205,Math.PI/2,{h:24,cs:.7});kPlaceM(towers,46,205,Math.PI/2,{h:24,cs:.7})}
  // taranmış gerçek kaya dağları (bölgeleri ve yolları kapatmayacak yerlerde)
  if(djebel)for(const [lx,lz,ry,w] of [[380,-520,.5,170],[-540,330,2.1,150],[250,640,1.2,160],[-260,-600,3.3,180],[600,-200,4.2,140],[-640,-330,.9,150]]){const [x,z]=KL(lx,lz);if(pathDist(x,z)<40)continue;kPlaceM(djebel,lx,lz,ry,{w,sink:.22,round:true,cs:.55})}
 }catch(e){console.warn('arch',e)}}}

window.__arch=()=>JSON.stringify(Object.fromEntries(Object.entries(KD.arch).map(([k,g])=>{const b=new THREE.Box3().setFromObject(g);return [k,[b.min.toArray().map(v=>v|0),b.max.toArray().map(v=>v|0)]]})));
