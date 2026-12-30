/* Non-destructive asset admission. Import only; animation adapters run on isolated
   instances after validation. No automatic humanoid retarget or vertex edits. */
const KD_ASSET_CACHE=new Map(),KD_ASSET_REPORTS=new Map();
const KD_PBR_MAPS=['map','normalMap','metalnessMap','roughnessMap','aoMap','emissiveMap','alphaMap','bumpMap'];
function kdCanIndexLOD(g){const i=g.index;if(!i||Object.values(g.morphAttributes||{}).some(a=>a.length)||g.groups.length>1)return false;
 if(g.drawRange.start!==0||g.drawRange.count<i.count)return false;
 return !g.groups.length||(g.groups[0].start===0&&g.groups[0].count===i.count)}
function kdLODLevel(d,m,old=0){const a=24*m+4,b=52*m+6,h=4;return d<(old===0?a+h:a-h)?0:d<(old<=1?b+h:b-h)?1:2}
function kdPbrMaterial(m){if(!m)return;for(const k of KD_PBR_MAPS){const t=m[k];if(!t?.isTexture)continue;const cs=k==='map'||k==='emissiveMap'?THREE.SRGBColorSpace:THREE.NoColorSpace,an=Math.min(ANISO,({low:2,medium:4,high:8,ultra:16})[qk]||8);if(t.userData.kdPbr&&t.colorSpace===cs&&t.anisotropy===an)continue;// aynı doku her kuşanmada ekran kartına yeniden yüklenmesin
 t.colorSpace=cs;t.anisotropy=an;t.userData.kdPbr=1;t.needsUpdate=true}}
function kdReadGLB(buffer){const dv=new DataView(buffer);if(dv.byteLength<20||dv.getUint32(0,true)!==0x46546c67||dv.getUint32(4,true)!==2||dv.getUint32(8,true)!==dv.byteLength)throw Error('Geçersiz GLB 2.0 başlığı');
 const len=dv.getUint32(12,true);if(dv.getUint32(16,true)!==0x4e4f534a||len>dv.byteLength-20)throw Error('GLB JSON bölümü geçersiz');
 const j=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,len)));if(j.asset?.version!=='2.0')throw Error('glTF sürümü desteklenmiyor');return j}
function kdInspectModel(g,profile='native'){
 const errors=[],warnings=[],geos=new Set(),materials=new Set(),textures=new Set(),maps=[],skeletons=new Set();
 const R={profile,meshes:0,vertices:0,triangles:0,bones:0,morphs:0,clips:[],maps,errors,warnings};
 const bad=(a)=>!a||!Array.from(a).every(Number.isFinite),issue=(a,m)=>{if(a.length<24&&!a.includes(m))a.push(m)};
 g.scene.updateMatrixWorld(true);
 g.scene.traverse(o=>{
  if(bad(o.matrixWorld.elements)||bad(o.scale.toArray())||bad(o.quaternion.toArray()))issue(errors,'Geçersiz düğüm dönüşümü: '+o.name);
  if(!o.isMesh)return;R.meshes++;const v=o.geometry,p=v?.attributes?.position;
  if(!p||!p.count){issue(errors,'Boş geometri: '+o.name);return}
  if(!geos.has(v)){geos.add(v);R.vertices+=p.count;R.triangles+=Math.floor((v.index?.count||p.count)/3);
   for(const [k,a] of Object.entries(v.attributes)){if(a.count!==p.count)issue(errors,'Köşe/öznitelik sayısı uyuşmuyor: '+k);if(k==='position'||k==='normal'||k==='tangent'){for(let i=0;i<a.count;i++){if(!Number.isFinite(a.getX(i)+a.getY(i)+a.getZ(i))||(k==='tangent'&&!Number.isFinite(a.getW(i)))){issue(errors,'NaN/Infinity: '+k);break}}}}
   if(v.index)for(let i=0;i<v.index.count;i++){const x=v.index.getX(i);if(x<0||x>=p.count||!Number.isInteger(x)){issue(errors,'Geometri indeks sınırı aşıldı');break}}
   for(const [k,list] of Object.entries(v.morphAttributes||{})){R.morphs+=list.length;for(const a of list)if(a.count!==p.count)issue(errors,'Morph hedefi sayısı uyuşmuyor: '+k)}
   if(!v.attributes.normal)issue(warnings,'Normal özniteliği eksik');}
  if(o.isSkinnedMesh){const sk=o.skeleton,idx=v.attributes.skinIndex,w=v.attributes.skinWeight;if(!skeletons.has(sk)){skeletons.add(sk);R.bones+=sk?.bones.length||0}
   if(!sk||!idx||!w||!sk.bones.length||sk.boneInverses.length!==sk.bones.length){issue(errors,'Eksik iskelet/ağırlık/bind matrisleri');return}
   if(bad(o.bindMatrix.elements)||Math.abs(o.bindMatrix.determinant())<1e-14||sk.boneInverses.some(m=>bad(m.elements)||Math.abs(m.determinant())<1e-18))issue(errors,'Geçersiz bind/inverse bind matrisi');
   for(let i=0;i<p.count;i++){const a=[idx.getX(i),idx.getY(i),idx.getZ(i),idx.getW(i)],b=[w.getX(i),w.getY(i),w.getZ(i),w.getW(i)];if(bad(b)||b.some(x=>x<0)||a.some((x,j)=>b[j]>0&&(!Number.isInteger(x)||x<0||x>=sk.bones.length))){issue(errors,'Geçersiz kemik indeksi veya ağırlığı');break}const sum=b.reduce((x,y)=>x+y,0);if(Math.abs(sum-1)>.025)issue(warnings,'Normalize edilmemiş vertex ağırlığı');}
  }
  for(const m of (Array.isArray(o.material)?o.material:[o.material])){if(!m||materials.has(m))continue;materials.add(m);for(const k of KD_PBR_MAPS){const t=m[k];if(!t?.isTexture)continue;const im=t.image||{};maps.push({channel:k,width:im.width||0,height:im.height||0,colorSpace:t.colorSpace});textures.add(t);if((im.width||0)<256)issue(warnings,k+' haritası düşük çözünürlüklü');}}
 });
 R.materials=materials.size;R.textures=textures.size;R.skeletons=skeletons.size;
 for(const clip of g.animations||[]){R.clips.push({name:clip.name,duration:clip.duration,tracks:clip.tracks.length});if(!Number.isFinite(clip.duration)||clip.duration<0)issue(errors,'Geçersiz animasyon süresi');for(const t of clip.tracks){if(bad(t.times)||bad(t.values))issue(errors,'Geçersiz animasyon anahtarı: '+t.name)}}
 if(profile==='humanoid'&&!R.bones)issue(errors,'İnsan profiline iskeletsiz model verildi');
 if(profile==='quadruped'&&R.bones)issue(warnings,'Model kendi iskeletine sahip; otomatik dört ayak rig işlemi uygulanmamalı');
 if(!R.meshes)issue(errors,'Modelde çizilebilir mesh yok');
 return R
}
async function kdParseAsset(buffer,profile='native',base='',{configure=true}={}){
 const meta=kdReadGLB(buffer);const g=await new Promise((ok,fail)=>gltfL.parse(buffer,base,ok,fail));const report=kdInspectModel(g,profile);
 g.userData={...g.userData,kdModelReport:report,kdSourceMeta:{generator:meta.asset.generator||'',extensions:meta.extensionsUsed||[],skinCount:meta.skins?.length||0}};
 if(configure)g.scene.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])kdPbrMaterial(m)});
 return g
}
/* Original uploaded maps recovered as separate packages. UVs and GLBs never rewritten.
   Low/medium retain compact existing maps; high/ultra use shared higher-res data. */
const KD_HQ_IDS=new Set(['cat_real','rabbit','pig','fox','ram_curly','saber','npc_chronicler','npc_darksteel','npc_green','npc_peasant','npc_wanderer']);
function kdReadMapPack(buffer){const dv=new DataView(buffer);if(dv.byteLength<8||dv.getUint32(0,false)!==0x4b444d31)throw Error('Geçersiz KDM1 doku paketi');const length=dv.getUint32(4,true);if(length<1||length>dv.byteLength-8)throw Error('Geçersiz KDM başlığı');const base=8+length,meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,8,length)));if(meta.version!==1||!Array.isArray(meta.maps))throw Error('KDM sürümü');for(const m of meta.maps){if(!KD_PBR_MAPS.includes(m.key)||!Number.isInteger(m.offset)||!Number.isInteger(m.length)||m.offset<0||m.length<12||base+m.offset+m.length>buffer.byteLength)throw Error('KDM harita sınırı');}return {meta,base}}
async function kdUpgradeModelMaps(g,id){const rr=await cachedFetch('assets/meshy/hq/'+id+'.kdm');if(!rr.ok)throw Error('Doku paketi '+rr.status);const buf=await rr.arrayBuffer(),{meta,base}=kdReadMapPack(buf),maps=new Map();
 try{for(const m of meta.maps){const u=URL.createObjectURL(new Blob([buf.slice(base+m.offset,base+m.offset+m.length)],{type:'image/webp'}));try{const t=await texL.loadAsync(u);t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.colorSpace=m.key==='map'||m.key==='emissiveMap'?THREE.SRGBColorSpace:THREE.NoColorSpace;maps.set(m.key,t)}finally{URL.revokeObjectURL(u)}}}
 catch(e){for(const t of maps.values())t.dispose();throw e}
 const seen=new Set(),old=new Set();g.scene.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(seen.has(m))continue;seen.add(m);for(const [key,t] of maps){if(key==='emissiveMap'&&!m.emissiveMap)continue;if(m[key])old.add(m[key]);m[key]=t;if(key==='metalnessMap'){if(m.roughnessMap)old.add(m.roughnessMap);m.roughnessMap=t}}if(m.normalMap)m.normalScale.setScalar(meta.normalScale??1);if(m.aoMap)m.aoMapIntensity=meta.occlusionStrength??1;if(Number.isFinite(meta.metallicFactor))m.metalness=meta.metallicFactor;if(Number.isFinite(meta.roughnessFactor))m.roughness=meta.roughnessFactor;if(meta.baseColorFactor?.length===4){m.color.fromArray(meta.baseColorFactor);m.opacity=meta.baseColorFactor[3]}kdPbrMaterial(m);m.needsUpdate=true}});
 const active=new Set();for(const m of seen)for(const k of KD_PBR_MAPS)if(m[k])active.add(m[k]);for(const t of old)if(!active.has(t))t.dispose();for(const t of maps.values())if(!active.has(t))t.dispose();g.userData.kdModelReport=kdInspectModel(g,g.userData.kdModelReport.profile)
}
async function kdLoadAsset(url,{profile='native',fresh=false}={}){
 const key=profile+':'+url;if(!fresh&&KD_ASSET_CACHE.has(key))return KD_ASSET_CACHE.get(key);
 const task=(async()=>{const r=await cachedFetch(url);if(!r.ok)throw Error('Model indirme: '+url+' ('+r.status+')');
 const b=url.endsWith('.json')?toGLB(await r.text()):await r.arrayBuffer(),g=await kdParseAsset(b,profile,url.slice(0,url.lastIndexOf('/')+1));let report=g.userData.kdModelReport;g.userData.kdAssetPath=url;
 if(report.errors.length){KD_ASSET_REPORTS.set(url,report);if(url.endsWith('.glb'))throw Error(url+': '+report.errors.join('; '));console.warn('Eski varlık uyumluluk raporu:',url,report.errors)}
 const id=url.match(/^assets\/meshy\/([a-z_]+)\.glb$/)?.[1];if(KD_HQ_IDS.has(id)&&(qk==='high'||qk==='ultra'))try{await kdUpgradeModelMaps(g,id)}catch(e){report.warnings.push('Yüksek çözünürlük paketi yüklenemedi: '+e.message);console.warn(id,e)}report=g.userData.kdModelReport;KD_ASSET_REPORTS.set(url,report);return g})();
 if(!fresh){KD_ASSET_CACHE.set(key,task);task.catch(()=>KD_ASSET_CACHE.delete(key))}return task
}
/* Equipment authors must provide explicitly fitted rig data; never bind mismatched
   clothing to the first bone or silently replace the actor's skin weights. */
function kdEquipmentCompatibility(actor,gear){const target=new Map(),errors=[];actor.updateMatrixWorld(true);actor.traverse(o=>{if(o.isSkinnedMesh)for(let i=0;i<o.skeleton.bones.length;i++)target.set(o.skeleton.bones[i].name,{bone:o.skeleton.bones[i],inverse:o.skeleton.boneInverses[i]})});
 gear.traverse(o=>{if(!o.isSkinnedMesh)return;for(let i=0;i<o.skeleton.bones.length;i++){const src=o.skeleton.bones[i],dst=target.get(src.name);if(!dst){errors.push('Eksik kemik: '+src.name);continue}const a=o.skeleton.boneInverses[i].elements,b=dst.inverse.elements;if(a.some((v,j)=>Math.abs(v-b[j])>1e-3))errors.push('Bind pose uyuşmuyor: '+src.name)}});
 return {ok:errors.length===0,errors,target}
}
function kdAttachCompatibleEquipment(actor,gear,{socket=null}={}){const a=SkeletonUtils.clone(gear),v=kdEquipmentCompatibility(actor,a);if(!v.ok)throw Error(v.errors.join('; '));let skins=0;
 a.traverse(o=>{if(o.isSkinnedMesh){skins++;const bones=o.skeleton.bones.map(b=>v.target.get(b.name).bone);o.bind(new THREE.Skeleton(bones,o.skeleton.boneInverses.map(m=>m.clone())),o.bindMatrix.clone())}});
 if(skins)actor.add(a);else{const b=actor.getObjectByName(socket||'');if(!socket||!b?.isBone)throw Error('Ekipman için açık kemik bağlantısı gerekli');b.add(a)}return a}
