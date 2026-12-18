
/* =================== SINIFA ÖZEL SİLAHLAR (137) ===================
   Savaşçı: kılıç/estok/katana/çekiç/gürz (Poly Haven) · Suikastçı: hançer (Gölge Avcısı) / yay (Keskin Nişancı, modelin kendi yayı)
   Kara Büyücü: asa · Ay Işığı: özgün savaş yelpazesi. Silah çıkarılınca eldeki model kalkar; + seviyesine göre parlama. */
const CW={asn:{id:'wpn_dagger',len:.42,grip:.16,drop:/sheath|strap|^c1|^c2/i,names:['Av Hançeri','Gölge Hançeri','Çift Ağızlı Hançer','Kadim Hançer','Ölüm Hançeri']},
 mag:{id:'wpn_staff',len:1.75,grip:.42,names:['Çırak Asası','Büyülü Asa','Ruh Asası','Kadim Asa','Karanlık Asa']},
 spi:{names:['Ay Yelpazesi','İpek Yelpaze','Gümüş Yelpaze','Kadim Yelpaze','Ejder Yelpazesi']},
 war:{names:['Demir Kılıç','Uzun Estok','Kadim Katana','Süslü Savaş Çekici','Kadim Gürz']}};
const CWM={};
async function clsWeapon(c){const d=CW[c];if(!d||!d.id)return null;if(CWM[c])return CWM[c];const src=await loadModel(d.id);const m=src.scene.clone(true);
 if(d.drop){const rm=[];m.traverse(o=>{if(o.isMesh&&d.drop.test(o.name))rm.push(o)});rm.forEach(o=>o.parent.remove(o))}
 m.updateMatrixWorld(true);let bb=new THREE.Box3().setFromObject(m);let sz=bb.getSize(new THREE.Vector3());const ax=sz.x>sz.y&&sz.x>sz.z?'x':sz.y>sz.z?'y':'z';
 const k=d.len/sz[ax];m.scale.multiplyScalar(k);m.updateMatrixWorld(true);bb=new THREE.Box3().setFromObject(m);sz=bb.getSize(new THREE.Vector3());
 // tutma noktası: ince uçtan (sap) itibaren oran; uçların kesitine bakarak sap ucunu bul
 const v=new THREE.Vector3();const sl=lo=>{const b=new THREE.Box3();m.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);const t=(v[ax]-bb.min[ax])/sz[ax];if(lo?t<.15:t>.85)b.expandByPoint(v)}});const s=b.getSize(new THREE.Vector3());s[ax]=0;return s.length()};
 const butLo=c==='asn'?sl(true)>sl(false):sl(true)<sl(false);const axis=new THREE.Vector3();axis[ax]=butLo?1:-1;const grip=bb.getCenter(new THREE.Vector3());grip[ax]=butLo?bb.min[ax]+sz[ax]*d.grip:bb.max[ax]-sz[ax]*d.grip;
 if(c==='mag'||c==='spi'){
  const cross=new THREE.Box3();m.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(Math.abs(v[ax]-grip[ax])<.035)cross.expandByPoint(v)}});
  if(!cross.isEmpty()){const center=cross.getCenter(new THREE.Vector3());for(const a of ['x','y','z'])if(a!==ax)grip[a]=center[a]}
 }
 m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.material=o.material.clone();reg(o.material)}});const inner=new THREE.Group();inner.add(m);m.position.sub(grip);const end=sz[ax]*(1-d.grip),start=c==='asn'?end*.20:c==='mag'?end*.60:end*.68;inner.userData={axis,len:sz[ax],bladeStart:start,bladeEnd:end};CWM[c]=inner;return inner}
// The new archer has no baked bow. Recover the existing licensed bow as a
// standalone asset, in its original left-hand frame, not as part of the old body.
let KD_BOW=null,KD_BOW_PROMISE=null;
function kdLoadBow(){
 if(KD_BOW)return Promise.resolve(KD_BOW);
 if(KD_BOW_PROMISE)return KD_BOW_PROMISE;
 return KD_BOW_PROMISE=loadChar('cls_assassin').then(g=>{
  const ch=makeChar(g,CLASSES.asn.h,m=>m);ch.obj.updateMatrixWorld(true);
  let bow=null,hand=null;ch.obj.traverse(o=>{if(o.isSkinnedMesh&&/bow_mesh/i.test(o.name))bow=o;if(o.isBone&&/LeftHand$/.test(o.name))hand=o});
  if(!bow||!hand)throw new Error('Yay geometrisi bulunamadı');
  const geo=bow.geometry.clone(),p=geo.attributes.position,v=new THREE.Vector3(),q=new THREE.Quaternion();
  hand.getWorldQuaternion(q).invert();const origin=hand.getWorldPosition(new THREE.Vector3());
  for(let i=0;i<p.count;i++){bow.getVertexPosition(i,v);bow.localToWorld(v);v.sub(origin).applyQuaternion(q);p.setXYZ(i,v.x,v.y,v.z)}
  geo.deleteAttribute('skinIndex');geo.deleteAttribute('skinWeight');geo.computeVertexNormals();geo.computeBoundingBox();
  const m=new THREE.Mesh(geo,reg(bow.material.clone()));m.castShadow=true;KD_BOW=m;return m;
 }).catch(e=>{console.warn('Yay yüklenemedi',e);return null}).finally(()=>KD_BOW_PROMISE=null);
}
{const _u=updWeapon;updWeapon=function(){if(!me)return;if(P.cls==='war')return _u();if(!HAND||!FIT)return;const it=P.eq.silah;
 if(P.cls==='asn'&&me.meshy&&P.spec!=='asn_golge'){
  const key=it?'meshy_bow_'+it.tier+'_'+it.plus:'meshy_bow_empty';
  if(key===wKey)return;wKey=key;if(wHold){wHold.removeFromParent();wHold=null}
  if(!it||!me.leftHand)return;
  const h=me.leftHand,player=me;
  if(!KD_BOW){kdLoadBow().then(b=>{if(b&&me===player&&wKey===key){wKey='';updWeapon()}});return}
  const item=new THREE.Group(),bow=KD_BOW.clone(),ws=h.getWorldScale(new THREE.Vector3());bow.userData={...bow.userData,len:1};bow.scale.multiplyScalar(KD_BOW_SCALE);item.add(bow);item.scale.setScalar(1/Math.max(ws.x,.00001));const bb=bow.geometry.boundingBox||new THREE.Box3().setFromBufferAttribute(bow.geometry.attributes.position),sz=bb.getSize(new THREE.Vector3()),major=sz.x>sz.y&&sz.x>sz.z?'x':sz.y>sz.z?'y':'z',axis=new THREE.Vector3();axis[major]=1;item.userData.kdAuraBow={axis,neg:Math.max(0,-bb.min[major])*KD_BOW_SCALE,pos:Math.max(0,bb.max[major])*KD_BOW_SCALE};item.userData.kdWeaponScale=KD_BOW_SCALE;h.add(item);wHold=item;return;
 }
 const show=it&&!(P.cls==='asn'&&P.spec==='asn_nisanci');
 const key=P.cls+(show?it.tier+'_'+it.plus+'_'+P.spec:'none');if(key===wKey)return;wKey=key;if(me.kdDualDagger)kdDualDaggerDetach(me);if(me.kdMageStaff)kdMageDetach(me);if(me.kdFan){if(auraWeapon===wHold)kdClearWeaponAura();kdFanDetach(me);}if(wHold){kdUnbindWeaponSocket(me,wHold);wHold=null}if(!show)return;
 if(P.cls==='spi'){wHold=kdFanMount(me,it);if(wHold)kdFanPose(me);return}
 const W_=CWM[P.cls];if(!W_){const actor=me;clsWeapon(P.cls).then(w=>{if(w&&me===actor&&wKey===key){wKey='';updWeapon()}});return}
 if(P.cls==='asn'&&me.meshy&&P.spec==='asn_golge'){wHold=kdDualDaggerMount(me,W_,it);if(wHold){kdDualDaggerPose(me);return}}
 if(P.cls==='mag'&&me.meshy){wHold=kdMageMount(me,W_,it,P.cls);if(wHold){kdMageStaffPose(me);return}}
 const ws=new THREE.Vector3();HAND.getWorldScale(ws);const h=new THREE.Group();const inner=W_.clone(true);inner.userData=W_.userData;h.add(inner);h.position.copy(FIT.grip);h.scale.setScalar((1/ws.x)*(1+it.tier*.04));h.quaternion.setFromUnitVectors(inner.userData.axis,FIT.dir);kdScaleHeldWeapon(inner,h);kdBindWeaponSocket(me,h,'Right',P.cls==='mag'?'staff':'dagger');wHold=h;
 const p=it.plus;const col=p>=9?0xff7a2a:p>=7?0xffc840:p>=4?0x6ab8ff:0;const kk=p>=9?1.2:p>=7?.7:p>=4?.35:0;h.traverse(o=>{if(o.isMesh&&o.material.emissive){o.material=o.material.clone();o.material.emissive.setHex(kk?col:0);o.material.emissiveIntensity=kk||1}})}}
for(const c of ['asn','mag','spi'])CLASSES[c].weapon=true;
// silah adları sınıfa göre
function applyWeaponNames(){const d=CW[P.cls]||CW.war;TYPES.silah.tiers=d.names.slice();TYPES.silah.n={war:'Kılıç / Balta',asn:'Hançer',mag:'Asa',spi:'Yelpaze'}[P.cls]||'Silah'}
{const _e=enterWorld;enterWorld=async function(){await _e();applyWeaponNames();await clsWeapon(P.cls);wKey='';updWeapon();refreshWins()}}
{const _s=SPEC_EL;_s.addEventListener('click',()=>later(.1,()=>{wKey='';updWeapon()}))}
window.__view=(yaw,p,d)=>{window.__cam(yaw,p,d);return 'v'};
