/* Yelkor hunting progression: independent camps, persistent spawn slots, local model streaming. */
const HUNT_BANDS=[
 {name:'Hisar Etekleri',min:1,max:3,lo:136,hi:192},
 {name:'Vadi Çayırları',min:4,max:5,lo:192,hi:248},
 {name:'Yaban Patikaları',min:6,max:8,lo:248,hi:305},
 {name:'Çam Sırtları',min:9,max:11,lo:305,hi:365},
 {name:'Karanlık Orman',min:12,max:16,lo:365,hi:425},
 {name:'Gümüş Hududu',min:17,max:20,lo:425,hi:485},
 {name:'Kadim Hudut',min:21,max:25,lo:485,hi:1000}
];
// Keys are save and network identifiers. Only the presentation and behaviour change.
const HUNT_TYPES=[
 ['vadi_geyik','Çayır Tavşanı','kd_rabbit',1,0.213],
 ['vadi_manda','Yaban Tavşanı','kd_rabbit',2,0.25],
 ['vadi_tilki','Kızıl Tilki','kd_fox',3,0.34],
 ['vadi_ayi','Yaban Domuzu','kd_pig',4,0.38],
 ['iri_manda','Genç Geyik','mnt_deer',5,0.47],
 ['sirt_geyik','Sırt Geyiği','mnt_deer',6,0.57],
 ['boz_ayi','Çanlı Öküz','kd_forest_ox',7,0.67],
 ['kara_manda','Çatal Boynuzlu Geyik','mnt_deer',8,0.64],
 ['golge_tilki','Kara Orman Tilkisi','kd_fox',9,0.42],
 ['sirt_ayi','Sırt Ayısı','kd_forest_bear',10,0.62],
 ['cakil_manda','Çam Sırtı Domuzu','kd_pig',11,0.49],
 ['lanetli_gezgin','Boz Ayı','kd_forest_bear',12,0.66],
 ['kayip_nobetci','Kara Orman Ayısı','kd_forest_bear',13,0.65],
 ['cam_ayisi','Çam Ayısı','kd_forest_bear',14,0.68],
 ['orman_yaratik','Alageyik','mnt_deer',14,0.64],
 ['derin_ayi','Derin Orman Ayısı','kd_forest_bear',15,0.7],
 ['curumus_avci','Kara Yaban Domuzu','kd_pig',16,0.56],
 ['gumus_yaratik','Gümüş Sırtlı Ayı','kd_forest_bear',17,0.72],
 ['golge_nobetci','Gümüş Vadi Geyiği','mnt_deer',18,0.69],
 ['karanlik_avci','Orman Bizonu','kd_forest_bison',19,0.81],
 ['hudut_yaratik','İri Yaban Domuzu','kd_pig',20,0.63],
 ['kadim_nobetci','Hudut Ayısı','kd_forest_bear',21,0.79],
 ['kara_lanetli','Kızıl Geyik','mnt_deer',22,0.74],
 ['tas_yarikan','Uzun Dişli Domuz','kd_pig',23,0.65],
 ['kizil_nobetci','Tek Gözlü Kaplan','kd_forest_tiger',24,0.71],
 ['kadim_yarikan','Yelkor Bozayısı','kd_forest_bear',25,0.88]
];
const KD_WILD_KIN=[
 ['cig_tilkisi','İzci Tilki','kd_fox',3,0.36,0xada395],
 ['kehribar_dis','Kızıl Postlu Domuz','kd_pig',5,0.43,0xdc9e70],
 ['tas_yele','Ak Geyik','mnt_deer',8,0.61,0xfff6e8],
 ['gece_pencesi','Bal Rengi Ayı','kd_forest_bear',10,0.63,0xffcc86],
 ['orman_koru','Kırçıl Domuz','kd_pig',15,0.58,0xb2ada8],
 ['lav_boynuz','Kestane Geyiği','mnt_deer',19,0.71,0xcd8055],
 ['ayaz_dis','Koyu Bozayı','kd_forest_bear',24,0.84,0x85766b]
];
/* Türler: kimlik, seviye ve sürü yeri sabittir (kayıt ve oyun odası bunlara bağlıdır); burada yalnızca ad, model ve boy değişir.
   Her tür ayrı modeldir, renk değiştirilerek tür üretilmez. */
const KD_BEAST_SLOTS={
 iri_manda:['Vadi Geyiği','kd_red_stag',.88],
 kara_manda:['Kaya Tekesi','kd_ibex',0.76],
 tas_yele:['Kızıl Boğa','kd_red_bull',.70],
 kayip_nobetci:['Dişi Aslan','kd_lioness',0.6],
 cam_ayisi:['Kara Mastif','kd_mastiff',0.58],
 orman_yaratik:['Yeleli Alageyik','kd_mane_stag',0.98],
 curumus_avci:['Kara Manda','kd_buffalo',.74],
 gumus_yaratik:['Benekli Pars','kd_spotted_leopard',0.54],
 golge_nobetci:['Ak Ulu Geyik','kd_white_stag',1.08],
 karanlik_avci:['Yaban Öküzü','kd_aurochs',0.92],
 kadim_nobetci:['Zırhlı Gergedan','kd_rhino',.68],
 tas_yarikan:['Kar Parsı','kd_snow_leopard',0.66],
 kizil_nobetci:['Hudut Kaplanı','kd_tiger',.65],
 sirt_geyik:['Boz Kurt','kd_grey_wolf',.54],
 vadi_manda:['Karabaş Koyun','kd_black_sheep',.46],
 cig_tilkisi:['Yayla Karacası','kd_fawn',.66],
 kehribar_dis:['Kıvrık Boynuzlu Koç','kd_curl_ram',0.56],
 boz_ayi:['Ak Av Köpeği','kd_white_hound',0.48],
 golge_tilki:['Kaya Vaşağı','kd_lynx',0.5],
 cakil_manda:['Kara Teke','kd_black_goat',0.86],
 kara_lanetli:['Uzun Boynuzlu Öküz','kd_longhorn',0.8]
};
for(const list of [HUNT_TYPES,KD_WILD_KIN])for(const t of list){const b=KD_BEAST_SLOTS[t[0]];if(b){t[1]=b[0];t[2]=b[1];t[4]=b[2];t.length=5}}
const KD_HORNED=['mnt_deer','kd_forest_bison','kd_forest_ox','kd_red_stag','kd_fawn','kd_black_sheep','kd_red_bull','kd_ibex','kd_curl_ram','kd_mane_stag','kd_longhorn','kd_buffalo','kd_white_stag','kd_aurochs','kd_black_goat','kd_rhino'];
// Kendiliğinden saldırmayan, vurulunca karşılık verenler.
const KD_CALM=['mnt_deer','kd_forest_ox','kd_red_stag','kd_fawn','kd_black_sheep','kd_red_bull','kd_ibex','kd_curl_ram','kd_mane_stag','kd_longhorn','kd_white_stag'];
const KD_WILDLIFE_SCALE=Object.freeze({kd_rabbit:1.12,kd_fox:1.15,kd_pig:1.16,mnt_deer:1.13,kd_forest_bear:1.15,kd_forest_ox:1.15,kd_forest_tiger:1.15,kd_forest_bison:1.15});
// Can ve savunma merkezî tablodan gelir (denge_veri.js). Aynı can tablosu oyun odasında da vardır (oyun/sohbet.js); ikisi birlikte değişir.
const kdMobHp=l=>kdDengeCan(kdDn(),l),kdMobDef=l=>kdDengeDef(kdDn(),l);
const kdMobAtk=l=>Math.round(16+7*l+.2*l*l);
const YELKOR_STARTERS=Object.fromEntries([...HUNT_TYPES,...KD_WILD_KIN].map(([id,name,model,lvl,baseSize,coat])=>{
 const size=Math.round(baseSize*(KD_WILDLIFE_SCALE[model]||1)*1000)/1000;
 const band=HUNT_BANDS.findIndex(b=>lvl>=b.min&&lvl<=b.max),quad=true,passive=lvl<=3||KD_CALM.includes(model),bear=model==='kd_forest_bear';
 const hp=kdMobHp(lvl),atk=kdMobAtk(lvl),def=kdMobDef(lvl),exp=Math.round(10+5*lvl+.55*lvl*lvl);
 return [id,{name,model,lvl,band,quad,coat,hp,atk,def,spd:Math.min(5.7,3.5+lvl*.085),exp:KD_WILD_KIN.some(k=>k[0]===id)?Math.round(exp*1.20):exp,gold:Math.round(3+lvl*3.1),size,aggro:passive?0:Math.min(11,6.8+lvl*.16),count:8,zx:0,zz:0,zr:20,skill:bear?'Pençe Savuruşu':KD_HORNED.includes(model)?'Boynuz Darbesi':model==='kd_pig'?'Diş Darbesi':'Atılma',sMult:1.35+Math.min(.25,lvl*.01),sCd:7+lvl%3,respawn:12+lvl%5,color:['#a9a39a','#a49a87','#888b7e','#7f8075','#99947a','#788582','#87716d'][band],shape:'q',passive}];
}));
const STARTER_MODELS=new Map();
// Retire the unique removed cat ID from both saved/admin and default spawn tables.
for(const id of ['kedi_sari','kedi_gri','kedi_kizil']){delete CFG.monsters[id];delete DEF.monsters[id];delete ZMAT[id]}
for(const [id,d] of Object.entries(YELKOR_STARTERS)){
 const c={...d,starterId:id};DEF.monsters[id]=c;CFG.monsters[id]={...CFG.monsters[id],...c,starterId:id,model:d.model,zx:d.zx,zz:d.zz,zr:d.zr};
 ZMAT[id]=id==='vadi_ayi'?'hide':['claw','hide','bone','shade','frost'][Math.floor((d.lvl-1)/5)];
}
MATDEF.claw.n='Yaban Pençesi';MATDEF.hide.n='Yaban Derisi';
async function loadStarterModels(){
 const models=new Map();
 await Promise.all(Object.entries(YELKOR_STARTERS).map(async([id,d])=>{
  try{if(!models.has(d.model))models.set(d.model,loadChar(d.model));const g=await models.get(d.model);if(!g||!['idle','walk','run'].every(n=>g.animations.some(a=>a.name===n)))throw Error('Eksik hareket animasyonu');STARTER_MODELS.set(id,g)}
  catch(e){console.warn('Yelkor: '+d.name+' modeli yüklenemedi; bölge boş bırakıldı.',e)}
 }));
}
function huntBandAt(x,z){const d=Math.hypot(x-VILLAGE.x,z-VILLAGE.z);return HUNT_BANDS.findIndex((b,i)=>d>=b.lo-(i||x<40?0:15)&&d<b.hi)}
function huntSafe(band,x,z){
 const b=HUNT_BANDS[band],d=Math.hypot(x-VILLAGE.x,z-VILLAGE.z);
 return d>=b.lo-(band||x<40?0:15)&&d<b.hi&&Math.hypot(x-YELKOR_SAFAK.x,z-YELKOR_SAFAK.z)>YELKOR_SAFAK.guven+4&&Math.max(Math.abs(x),Math.abs(z))<YELKOR_WALK_LIMIT-20&&Math.hypot(x-DG.x,z-DG.z)>DG.r+27&&Math.abs(x-riverX(z))>36&&yelkorRoadClearance(x,z,band?5:2.4)&&!yelkorReserved(x,z,8)&&walkable(x,z);
}
function starterSafe(c,x,z,ignore=null){
 return huntSafe(c.band,x,z)&&(!ignore||Math.hypot(x-ignore.hx,z-ignore.hz)<=12)&&!ents.some(e=>e!==ignore&&!e.dead&&e.starter&&Math.hypot(e.x-x,e.z-z)<3.4);
}
function starterPoint(c){return HUNT_SLOTS.find(v=>v.type===c.starterId&&!v.ent)?.pos||null}
// Root-space combat curves, combined with the model's original skeletal idle.
function starterCombatClips(ch,root,yaw,id){
 const base=root.position.clone(),q0=root.quaternion.clone(),dir=new THREE.Vector3(Math.sin(-yaw),0,Math.cos(-yaw)),right=new THREE.Vector3(dir.z,0,-dir.x),bear=YELKOR_STARTERS[id].model==='kd_forest_bear';
 const idle=ch.acts.idle.getClip(),bones=[];
 root.updateWorldMatrix(true,true);
 root.traverse(b=>{if(!b.isBone)return;const n=b.name;
  const role=/^(Rig)?Head_/.test(n)?'head':/^(Rig)?Neck1_/.test(n)?'neck':/^(RigLFLeg1|LegFL1)_/.test(n)?'left':/^(RigRFLeg1|LegFR1)_/.test(n)?'right':null;
  if(!role)return;const src=idle.tracks.find(t=>t.name===n+'.quaternion');
  bones.push({role,b,src,axis:new THREE.Vector3(1,0,0).applyQuaternion(b.getWorldQuaternion(new THREE.Quaternion()).invert()).normalize()});
 });
 const add=(name,times,forward,lift,pitch,roll=[],joints={})=>{
  const pos=[],rot=[];
  for(let i=0;i<times.length;i++){const p=base.clone().addScaledVector(dir,forward[i]);p.y+=lift[i];pos.push(...p.toArray());
   const q=new THREE.Quaternion().setFromAxisAngle(right,pitch[i]).multiply(new THREE.Quaternion().setFromAxisAngle(dir,roll[i]||0)).multiply(q0);rot.push(...q.toArray())}
  const active=bones.filter(b=>joints[b.role]),used=new Set(['.position','.quaternion',root.name+'.position',root.name+'.quaternion',...active.map(b=>b.b.name+'.quaternion')]);
  const tracks=[...idle.tracks.filter(t=>!used.has(t.name)).map(t=>t.clone()),new THREE.VectorKeyframeTrack('.position',times,pos),new THREE.QuaternionKeyframeTrack('.quaternion',times,rot)];
  for(const {role,b,src,axis} of active){const values=[],sample=src?.createInterpolant();
   for(let i=0;i<times.length;i++){const q=sample?new THREE.Quaternion().fromArray(sample.evaluate(times[i]%idle.duration)):b.quaternion.clone();q.multiply(new THREE.Quaternion().setFromAxisAngle(axis,joints[role][i]||0));values.push(...q.normalize().toArray())}
   tracks.push(new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,values));
  }
  const clip=new THREE.AnimationClip(name,times.at(-1),tracks);ch.acts[name]=ch.mixer.clipAction(clip);
 };
 // Ayı ön pençesini kaldırıp savurur; geyik başını indirip boynuzuyla atılır.
 add('atk1',[0,.18,.39,.64,.95],[0,-.15,bear?.48:.75,.18,0],[0,bear?.20:.03,.07,.02,0],[0,bear?-.20:.10,bear?.08:-.18,.02,0],[0,bear?.08:0,bear?-.16:0,0,0],bear?{left:[0,-.62,.42,.1,0],head:[0,-.08,.15,0,0]}:{head:[0,.27,-.30,.06,0],neck:[0,.14,-.16,0,0]});
 add('atk2',[0,.2,.4,.7,1],[0,-.12,.55,.17,0],[0,bear?.20:.02,.05,0,0],[0,-.09,.10,-.04,0],[0,bear?-.12:.06,bear?.18:-.09,.04,0],bear?{right:[0,-.65,.46,.08,0],head:[0,-.1,.12,0,0]}:{head:[0,.20,-.21,.08,0],neck:[0,.12,-.12,0,0]});
 add('atk3',[0,.28,.52,.83,1.2],[0,-.25,.90,.25,0],[0,bear?.35:.04,.12,.03,0],[0,bear?-.30:.16,.14,.03,0],[],bear?{left:[0,-.50,.36,.08,0],right:[0,-.50,.36,.08,0],head:[0,-.17,.22,.03,0]}:{head:[0,.35,-.42,.09,0],neck:[0,.18,-.21,0,0]});
 add('hit',[0,.10,.25,.38],[0,-.13,-.04,0],[0,.02,0,0],[0,-.1,.04,0],[0,.06,-.03,0],{head:[0,-.15,.08,0]});
 add('roar',[0,.25,.65,1],[0,0,0,0],[0,.08,.1,0],[0,-.14,-.18,0],[],{head:[0,-.18,-.20,0]});
 add('death',[0,.25,.75,1.35],[0,-.1,-.16,-.16],[0,.06,.16,.12],[0,0,.04,.04],[0,.16,1.2,1.4]);
}
// Measure actual skinned torso vertices once per rare breed, not a fixed
// root-space strip: imported deer and generated beasts have different bind poses.
const kdRidgeKits=new Map();
function kdRidgeSurface(obj,count){
 obj.updateMatrixWorld(true);
 const inv=obj.matrixWorld.clone().invert(),groups=new Map(),v=new THREE.Vector3();
 obj.traverse(o=>{
  if(!o.isSkinnedMesh)return;
  const {position:p,skinIndex:si,skinWeight:sw}=o.geometry.attributes;
  if(!p||!si||!sw)return;
  const m=inv.clone().multiply(o.matrixWorld),bones=o.skeleton.bones;
  for(let i=0;i<p.count;i++){
   let best=0,bi=-1;
   for(let k=0;k<4;k++){const w=sw.getComponent(i,k);if(w>best){best=w;bi=si.getComponent(i,k)}}
   const bone=bones[bi];
   if(best<.48||!bone||!/spine|chest|ribcage|back|KDAnimalBody|pelvis/i.test(bone.name))continue;
   o.getVertexPosition(i,v).applyMatrix4(m);
   if(!Number.isFinite(v.x+v.y+v.z))continue;
   if(!groups.has(bone))groups.set(bone,[]);
   groups.get(bone).push(v.clone());
  }
 });
 // A single rigid torso attachment preserves the original two draw calls.
 // Prefer the generated body bone; otherwise choose the broadest usable spine.
 let result=null;
 for(const [bone,points] of groups){
  if(points.length<8)continue;
  const box=new THREE.Box3().setFromPoints(points),size=box.getSize(new THREE.Vector3()),mid=box.getCenter(new THREE.Vector3());
  if(size.z<.12||size.y<.08||size.x<.04)continue;
  const top=points.filter(p=>Math.abs(p.x-mid.x)<=size.x*.28&&p.y>=box.min.y+size.y*.60);
  if(top.length<3)continue;
  let zMin=Infinity,zMax=-Infinity;for(const p of top){zMin=Math.min(zMin,p.z);zMax=Math.max(zMax,p.z)}const span=zMax-zMin;
  if(span<.12)continue;
  const n=Math.min(count,Math.max(2,Math.floor(span/.12)+1)),samples=[];
  for(let j=0;j<n;j++){
   const target=zMax-span*(j+.5)/n,window=span/n*.59;
   const bin=top.filter(p=>Math.abs(p.z-target)<=window);
   if(!bin.length)continue;
   bin.sort((a,b)=>(b.y-.35*Math.abs(b.x-mid.x)-.25*Math.abs(b.z-target))-(a.y-.35*Math.abs(a.x-mid.x)-.25*Math.abs(a.z-target)));
   if(!samples.some(p=>p.distanceTo(bin[0])<.085))samples.push(bin[0]);
  }
  if(samples.length<2)continue;
  const score=span*samples.length*(bone.name==='KDAnimalBody'?1.35:1);
  if(!result||score>result.score)result={bone,samples,score,span};
 }
 return result;
}
function kdLuminousRidge(obj,c){
 if(!c.coat)return;
 if(!kdRidgeKits.has(c.starterId)){
  const surface=kdRidgeSurface(obj,4+Math.floor(c.band/2));
  if(!surface){kdRidgeKits.set(c.starterId,null);return}
  const {bone,samples,span}=surface,pieces=[],tips=[],frame=bone.matrixWorld.clone().invert().multiply(obj.matrixWorld);
  const spacing=span/samples.length,hBase=Math.min(.30,Math.max(.13,spacing*1.55)),width=Math.min(.082,Math.max(.035,spacing*.44));
  for(let j=0;j<samples.length;j++){
   const p=samples[j],h=hBase*(.80+.20*Math.sin((j+.5)*Math.PI/samples.length));
   const spike=new THREE.OctahedronGeometry(1);spike.scale(width,h*.59,width*1.1);spike.translate(0,h*.43,0);spike.rotateX(-.30);spike.translate(p.x,p.y-h*.085,p.z);
   pieces.push(spike);tips.push(p.x,p.y-h*.085+h*1.02*Math.cos(.30),p.z-h*1.02*Math.sin(.30))
  }
  const col=[0x64ffcf,0xff9836,0x60cfff,0xf5c94e,0xa78aff,0xff5940,0x97efff][c.band];
  const tipGeo=new THREE.BufferGeometry();tipGeo.setAttribute('position',new THREE.Float32BufferAttribute(tips,3));
  const kit={bone:bone.name,frame,geo:mergeGeometries(pieces),tipGeo,
   mat:new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.85,roughness:.35,metalness:.18}),
   glow:new THREE.ShaderMaterial({uniforms:{colorTip:{value:new THREE.Color(col)},pulse:{value:1}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(340./max(1.,-p.z),3.,36.);}`,
    fragmentShader:`uniform vec3 colorTip;uniform float pulse;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);gl_FragColor=vec4(colorTip+vec3(.33)*exp(-25.*r),exp(-4.*r)*pulse);}`})};
  for(const g of pieces)g.dispose();
  kdRidgeKits.set(c.starterId,kit);
 }
 const kit=kdRidgeKits.get(c.starterId);if(!kit)return;
 const objBone=obj.getObjectByName(kit.bone);if(!objBone?.isBone)return;
 const ridge=new THREE.Mesh(kit.geo,kit.mat);ridge.name='Yelkor_Kristal';ridge.matrixAutoUpdate=false;ridge.matrix.copy(kit.frame);
 ridge.add(new THREE.Points(kit.tipGeo,kit.glow));objBone.add(ridge);
}
function kdPulseRidges(t){
 let i=0;for(const k of kdRidgeKits.values()){if(!k)continue;
  const pulse=.5+.5*Math.sin(t*2.9+i++*1.9);
  k.mat.emissiveIntensity=.46+.82*pulse;k.glow.uniforms.pulse.value=.46+.54*pulse
 }
}
{const old=charFor;charFor=function(kind,c,type){
 const g=kind==='mob'&&STARTER_MODELS.get(type);if(!g)return old(kind,c,type);
 const cached=HUNT_POOL.get(type)?.pop();if(cached){cached.obj.scale.setScalar(c.size);cached.obj.visible=true;return cached}
 const ch=makeChar(g,2.4,m=>{if(g.userData?.kdMeshyAnimal){const n=m.clone();n.userData.baseEm=n.emissive?.clone()||new THREE.Color(0);return reg(n)}const n=tintMat(m,c.color,0,.86);n.color.lerp(new THREE.Color(1,1,1),.7);return n});
 if(c.coat)kdLuminousRidge(ch.obj,c);
 if(c.coat&&c.model!=='kd_fox'){
  const tint=new THREE.Color(c.coat);
  for(const m of ch.mats){m.color.multiply(tint);if(c.coat===0xfff6e8)m.color.multiplyScalar(1.13)}
 }
 if(g.userData?.kdMeshyAnimal){ch.obj.scale.setScalar(c.size);return ch}
 if(!c.quad){ch.obj.scale.setScalar(c.size);return ch}
 const root=ch.obj.children[0],yaw=headYaw(ch.obj),pivot=new THREE.Group();ch.obj.remove(root);pivot.add(root);pivot.rotation.y=yaw;ch.obj.add(pivot);
 const b=ch.obj.userData.kdPickBounds;if(b){pivot.updateMatrix();const box=new THREE.Box3(new THREE.Vector3(...b.slice(0,3)),new THREE.Vector3(...b.slice(3))).applyMatrix4(pivot.matrix);ch.obj.userData.kdPickBounds=[...box.min.toArray(),...box.max.toArray()]}
 starterCombatClips(ch,root,yaw,type);ch.obj.scale.setScalar(c.size);return ch;
}}
{const old=makeElite;makeElite=function(e){if(YELKOR_STARTERS[e.type])return;return old(e)}}
{const old=tagMob;tagMob=function(e){if(e.starter){e.passive=!!YELKOR_STARTERS[e.type].passive;e.leash=25;return}return old(e)}}
{const old=spawnMob;spawnMob=function(type,guard,x,z){
 if(!YELKOR_STARTERS[type])return old(type,guard,x,z);
 if(!STARTER_MODELS.has(type))return null;const c=CFG.monsters[type];if(x===undefined){const p=starterPoint(c);if(!p)return null;[x,z]=p}
 const e=old(type,guard,x,z);if(!e)return null;e.starter=true;e.home=[x,z];e.passive=!!YELKOR_STARTERS[type].passive;e.obj.position.set(x,gY(x,z),z);return e;
}}
// The immutable plan is populated against the real world collision grid after loading.
// The slot owns location and respawn time even when its rendered model is streamed out.
const HUNT_POOL=new Map(),HUNT_CAMPS=[],HUNT_SLOTS=[],HUNT_PACKS=[];
{const old=yelkorLandName;yelkorLandName=function(x,z){const i=huntBandAt(x,z),field=yelkorFieldAt(x,z);if(i>=0&&field&&YELKOR_FIELDS.indexOf(field)<7)return field.name+' · Sv. '+HUNT_BANDS[i].min+'–'+HUNT_BANDS[i].max;if(i<0)return old(x,z);const b=HUNT_BANDS[i];return b.name+' · Sv. '+b.min+'–'+b.max}}
const HUNT_CENTERS=[[[60,69],[-47,164],[-145,170],[-193,115],[-202,-49],[-86,-111],[13,-132],[72,-23]],[[82,169],[-103,242],[-234,186],[-288,-45],[-214,-123],[-79,-187],[34,-152],[117,40]],[[216,6],[-12,312],[-210,264],[-342,108],[-294,-114],[-144,-246],[174,-126],[204,-66]],[[228,144],[96,318],[-102,360],[-402,-18],[-282,-216],[-60,-306],[42,-300],[234,-144]],[[330,90],[42,402],[-198,390],[-444,96],[-420,-120],[-210,-324],[234,-246],[318,-90]],[[300,270],[234,360],[-108,468],[-468,216],[-108,-408],[-6,-408],[324,-192],[372,192],[-526,30],[-518,-92]],[[396,300],[342,384],[-312,468],[-468,336],[-468,-276],[-210,-450],[324,-294],[432,96],[-568,-220],[-570,170],[-562,386],[-416,562],[-150,570],[58,562],[280,548],[500,430],[558,210],[560,-32],[555,-258],[440,-500],[230,-556],[-30,-568],[-290,-555],[-520,-480]]];
/* Köy kapılarından inen patikaların iki yanı: her dört küme bir kamptır. Seviyeler KD_HERDS[0] sekizinci sıradan başlar;
   oyun odası aynı listeyi okur (oyun/sohbet.js). */
const KD_PATIKA=[[-159.5,-86],[-79,-109],[-41.5,-106.5],[83.5,37],[55.5,48.5],[71.5,77],[66.5,89],[64,104],[58.5,118],[50,129.5],[-33.5,168.5],[-60,169],[-95,167.5],[-209.5,87],[-209.5,38.5],[-236.5,15],[-225,-24],[-192,-69],[-138.5,-120.5],[-49,-133],[-25.5,-118.5],[75.5,-38.5],[99,8.5],[95.5,30],[95,67.5],[84,76],[83,89],[30.5,154.5],[11,172],[-15,187],[-54,197.5],[-85,191.5],[-164.5,161],[-225.5,-76],[-180.5,-121.5],[0,-133],[86.5,-71],[92,-57],[102.5,-21.5],[100,-6.5],[112,12],[104,22],[107.5,64],[45,168],[-103.5,204],[-142.5,201.5],[-205.5,162],[-219,127.5]];
const KD_HERDS=[
 [[1,2],[1,2],[3],[3],[1,2],[1,2],[3],[1,2],
  [1,1,1,1],[1,1,1,1],[1,1,1,1],[1,1,1,2],[2,2,2,2],[2,2,2,2],[2,2,2,2],[2,2,2,2],[2,3,3,3],[3,3,3,3],[3,3,3,3],[3,3,3,3]],
 [[4],[5],[5],[4],[4],[5],[5],[4]],
 [[7],[6,8],[6,8],[7],[7],[6,8],[6,8],[7]],
 [[10],[11],[9],[10],[10],[9],[11],[10]],
 [[12,13,14,15],[16],['14g'],[12,13,14,15],[12,13,14,15],['14g'],[16],[12,13,14,15]],
 [[17],[20],[18],[17],[18],[19],[20],[17],[17],[19]],
 [[21],[23],[22],[21],[25],[22],[23],[21],[25],[21],[21],[22],[22],[23],[23],[24],[25],[25],[25],[24],[23],[22],[24],[25]]
];
// 272: yol boyu sürüleri bandın son kamplarıdır; oyun odası aynı eklemeyi yapar (oyun/sohbet.js).
const KD_YOL_KAMP=[11,9,9,9,4,6,4],KD_YOL_ILK=KD_HERDS.map(h=>h.length);
KD_YOL_KAMP.forEach((n,b)=>{for(let i=0;i<n;i++)KD_HERDS[b].push(b?KD_HERDS[b][i%KD_YOL_ILK[b]]:[[1,1,1,2],[1,1,2,2],[2,2,2,3],[2,3,3,3]][Math.min(3,i>>1)])});
function kdHerdLevel(band,camp,slot){
 const pack=KD_HERDS[band]?.[camp];if(!pack)return null;
 // Her küme en çok dört hayvandır; bir kamp dört ayrı kümeden oluşur.
 const rare=[3,4,6,10,16,18,25][band],g=slot>>2;
 if(slot%8===7&&pack.includes(rare))return -[3,5,8,10,15,19,24][band];
 return pack[Math.min(pack.length-1,Math.floor(g*pack.length/4))];
}
function buildHuntCamps(){
 const byLevel=new Map([...HUNT_TYPES,...KD_WILD_KIN].map(([id,,,lvl])=>[KD_WILD_KIN.some(k=>k[0]===id)?-lvl:id==='orman_yaratik'?'14g':lvl,id]));
 const pick=(b,c,i)=>byLevel.get(kdHerdLevel(b,c,i));
 HUNT_CAMPS.length=0;HUNT_SLOTS.length=0;HUNT_PACKS.length=0;
 HUNT_CENTERS.forEach((centers,band)=>centers.forEach((c0,ci)=>{
  const [x,z]=yelkorOut(...c0);
  const camp={id:'hunt_'+band+'_'+ci,band,x,z,slots:[]};
  camp.index=ci;
  // Küme merkezleri birbirinden en az 17 m uzakta; üyeler dar bir halkada durur.
  const spots=[];
  for(let i=0;i<420&&spots.length<4;i++){
   const a=i*2.399963+ci*.73+band*.9,r=i?3+Math.sqrt(i)*2.5:0,cx=x+Math.cos(a)*r,cz=z+Math.sin(a)*r;
   if(band<2&&pathDist(cx,cz)>(i<300?16:26))continue;
   if(HUNT_PACKS.some(q=>Math.hypot(q[0]-cx,q[1]-cz)<17))continue;
   const ring=[0,1,2,3].map(k=>{const t=a+k*Math.PI/2+(k%2)*.35,q=2.9+((i+k*5)%4)*.28;return [cx+Math.cos(t)*q,cz+Math.sin(t)*q]});
   if(!ring.every(p=>huntSafe(band,...p)&&yelkorRoadClearance(...p,5)))continue;
   spots.push(ring);HUNT_PACKS.push([cx,cz]);
  }
  // Köye yakın küme kampın düşük seviyelisidir.
  spots.sort((p,q)=>Math.hypot(p[0][0]-VILLAGE.x,p[0][1]-VILLAGE.z)-Math.hypot(q[0][0]-VILLAGE.x,q[0][1]-VILLAGE.z));
  spots.forEach((ring,g)=>ring.forEach((pos,k)=>{const n=g*4+k,slot={id:camp.id+'_'+n,type:pick(band,ci,n),band,pos,ent:null,readyAt:0};camp.slots.push(slot);HUNT_SLOTS.push(slot)}));
  HUNT_CAMPS.push(camp);
 }));
 // Patika kümeleri en son kurulur; büyük kampların, taşların ve patronların yeri değişmez.
 for(let k=0;k<KD_PATIKA.length;k+=4){
  const ci=8+k/4,camp={id:'hunt_0_'+ci,band:0,index:ci,patika:true,x:KD_PATIKA[k][0],z:KD_PATIKA[k][1],slots:[]};
  for(let g=0;g<4;g++){const [px,pz]=KD_PATIKA[k+g];
   for(let i=0;i<40;i++){
    const a=i*2.399963,r=Math.sqrt(i)*1.15,cx=px+Math.cos(a)*r,cz=pz+Math.sin(a)*r;
    if(HUNT_PACKS.some(q=>Math.hypot(q[0]-cx,q[1]-cz)<11))continue;
    const ring=[0,1,2,3].map(j=>{const t=g*.8+ci+j*Math.PI/2+(j%2)*.06,q=2.62+((g+j*5)%3)*.22;return [cx+Math.cos(t)*q,cz+Math.sin(t)*q]}).filter(p=>huntSafe(0,...p));
    if(ring.length<4)continue;
    HUNT_PACKS.push([cx,cz]);
    ring.forEach((pos,j)=>{if(j===3&&(k+g)%3===1)return;const n=g*4+j,slot={id:camp.id+'_'+n,type:pick(0,ci,n),band:0,pos,ent:null,readyAt:0};camp.slots.push(slot);HUNT_SLOTS.push(slot)});break;
   }}
  HUNT_CAMPS.push(camp);
 }
 kdYolSuruleri(pick);
 // Camps are individually selectable in the atlas, but their labels appear only on selection.
 for(const f of YELKOR_ATLAS)if(f.type==='field'&&!f.hunt&&!f.valley)f.level='Keşif noktası';
 const names={kd_rabbit:'Tavşan Çayırı',kd_fox:'Tilki İni',kd_pig:'Domuz Korusu',mnt_deer:'Geyik Ovası',kd_forest_bear:'Ayı Sırtı',kd_forest_ox:'Öküz Yaylası',kd_forest_bison:'Bizon Vadisi',kd_forest_tiger:'Kaplan Geçidi',kd_red_stag:'Geyik Ovası',kd_white_hound:'Köpek Tepesi',kd_fawn:'Karaca Otlağı',kd_black_sheep:'Koyun Yaylası',kd_red_bull:'Boğa Otlağı',kd_ibex:'Teke Kayalığı',kd_grey_wolf:'Kurt Sürüsü',kd_curl_ram:'Koç Yaylası',kd_lynx:'Vaşak Kayası',kd_lioness:'Aslan Otlağı',kd_mastiff:'Mastif Tepesi',kd_mane_stag:'Alageyik Korusu',kd_longhorn:'Uzunboynuz Otlağı',kd_buffalo:'Manda Yatağı',kd_spotted_leopard:'Pars Geçidi',kd_white_stag:'Ak Geyik Korusu',kd_aurochs:'Öküz Vadisi',kd_black_goat:'Kara Teke Sırtı',kd_rhino:'Gergedan Düzlüğü',kd_snow_leopard:'Kar Parsı Kayası',kd_tiger:'Kaplan Geçidi'};
 for(const camp of HUNT_CAMPS){
  if(!camp.slots.length||camp.patika)continue;
  const level=s=>YELKOR_STARTERS[s.type].lvl;
  const ordered=camp.slots.slice().sort((a,b)=>level(a)-level(b));
  const first=ordered[0],lo=level(first),hi=level(ordered.at(-1)),name=names[YELKOR_STARTERS[first.type].model];
  YELKOR_ATLAS.push({id:camp.id,name:name+' · '+HUNT_BANDS[camp.band].name,x:first.pos[0],z:first.pos[1],type:'field',hunt:true,band:camp.band,level:lo===hi?String(lo):lo+'–'+hi,visit:16});
 }
 for(const [id,c] of Object.entries(YELKOR_STARTERS)){const slots=HUNT_SLOTS.filter(q=>q.type===id),p=slots[0]?.pos;if(p){Object.assign(DEF.monsters[id],{count:slots.length,zx:p[0],zz:p[1]});Object.assign(CFG.monsters[id],{count:slots.length,zx:p[0],zz:p[1]})}}
}
// Yol boyunca, yolun hemen kenarında duran sürüler. Yer dünyadan hesaplanır, seviye kamp numarasındadır.
function kdYolSuruleri(pick){
 const yer=KD_YOL_KAMP.map(()=>[]);
 for(const r of YELKOR_ROADS){let kal=9,yan=1;const P3=r.points;
  for(let i=1;i<P3.length;i++){const [ax,az]=P3[i-1],[bx,bz]=P3[i],L=Math.hypot(bx-ax,bz-az);if(L<1)continue;
   for(;kal<L;kal+=13){const u=kal/L,dx=(bx-ax)/L,dz=(bz-az)/L;yan=-yan;
    for(const [s,w] of [[yan,r.width+3.6],[-yan,r.width+3.6],[yan,r.width+5.5],[-yan,r.width+5.5]]){
     const cx=ax+(bx-ax)*u-dz*w*s,cz=az+(bz-az)*u+dx*w*s,b=huntBandAt(cx,cz);if(b<0)continue;
     if(HUNT_PACKS.some(q=>Math.hypot(q[0]-cx,q[1]-cz)<13))continue;
     const ring=[0,1,2,3].map(j=>{const t=i+j*Math.PI/2+.4,q=2.5+(j%3)*.25;return [cx+Math.cos(t)*q,cz+Math.sin(t)*q]}).filter(p=>huntBandAt(...p)===b&&pathDist(...p)>2.2&&huntYol(b,...p));
     if(ring.length<3)continue;HUNT_PACKS.push([cx,cz]);yer[b].push([cx,cz,ring]);break}}
   kal-=L}}
 yer.forEach((L,band)=>{L.sort((p,q)=>Math.hypot(p[0]-VILLAGE.x,p[1]-VILLAGE.z)-Math.hypot(q[0]-VILLAGE.x,q[1]-VILLAGE.z));
  const n=KD_YOL_KAMP[band]*4,sec=L.length>n?Array.from({length:n},(_,i)=>L[Math.floor(i*L.length/n)]):L;
  for(let k=0;k<sec.length;k+=4){const ci=KD_YOL_ILK[band]+k/4,camp={id:'hunt_'+band+'_'+ci,band,index:ci,patika:true,x:sec[k][0],z:sec[k][1],slots:[]};
   sec.slice(k,k+4).forEach((q,g)=>q[2].forEach((pos,j)=>{const no=g*4+j,slot={id:camp.id+'_'+no,type:pick(band,ci,no),band,pos,ent:null,readyAt:0};camp.slots.push(slot);HUNT_SLOTS.push(slot)}));HUNT_CAMPS.push(camp)}})}
// Avlanma güvenliğinin yol için gevşetilmiş hâli: yolun kenarı serbest, köy, meydan, ırmak ve yapılar yasak.
function huntYol(band,x,z){const b=HUNT_BANDS[band],d=Math.hypot(x-VILLAGE.x,z-VILLAGE.z);
 return d>=b.lo-8&&Math.hypot(x-YELKOR_SAFAK.x,z-YELKOR_SAFAK.z)>YELKOR_SAFAK.guven+3&&Math.max(Math.abs(x),Math.abs(z))<YELKOR_WALK_LIMIT-20&&Math.hypot(x-DG.x,z-DG.z)>DG.r+22&&Math.abs(x-riverX(z))>34&&!yelkorReserved(x,z,5)&&walkable(x,z)}
function releaseHuntSlot(slot){
 const e=slot.ent;if(!e)return;slot.readyAt=e.dead?now+Math.max(0,e.rT):now;slot.ent=null;
 e.an.reset();resetEm(e);removeEnt(e);e.dead=true;let pool=HUNT_POOL.get(e.type);if(!pool)HUNT_POOL.set(e.type,pool=[]);if(pool.length<3)pool.push(e.ch);else{e.ch.mixer.uncacheRoot(e.ch.mixer.getRoot());for(const m of e.mats){const i=csmMats.indexOf(m);if(i>=0)csmMats.splice(i,1);m.dispose()}e.obj.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()})}
}
function spawnHuntSlot(slot){
 if(slot.ent||slot.readyAt>now||!STARTER_MODELS.has(slot.type))return false;
 const e=spawnMob(slot.type,false,...slot.pos);if(!e)return false;e.huntSlot=slot;slot.ent=e;kdElitYenile(e);return true;
}
let huntStreamT=0,HUNT_CANLI=76;// aynı anda çizilen en çok yaratık
function tickHuntStream(dt,initial=false){
 huntStreamT-=dt;if(!initial&&huntStreamT>0)return;huntStreamT=.22;
 const enabled=navRegion(P.x,P.z)==='yelkor'&&!DGS.on,near=[];
 for(const slot of HUNT_SLOTS){const d=enabled?Math.hypot(slot.pos[0]-P.x,slot.pos[1]-P.z):Infinity;
  if(slot.ent&&(d>145||!enabled)){if(!enabled||slot.ent.state!=='chase'||d2(slot.ent)>100)releaseHuntSlot(slot)}
  if(d<=110&&!slot.ent&&slot.readyAt<=now)near.push({slot,d});
 }
 near.sort((a,b)=>a.d-b.d);let active=ents.filter(e=>e.huntSlot&&!e.chief).length,budget=initial?12:3;
 // Reclaim distant idle models when entering a denser clearing.
 const spare=active>=HUNT_CANLI?HUNT_SLOTS.filter(v=>v.ent?.state==='idle'&&!v.ent.dead&&(typeof target==='undefined'||v.ent!==target)&&d2(v.ent)>85).sort((a,b)=>d2(a.ent)-d2(b.ent)):[];
 for(const {slot,d} of near){
  if(budget<=0)break;
  if(active>=HUNT_CANLI){if(d>60||!spare.length)break;releaseHuntSlot(spare.shift());active--}
  if(spawnHuntSlot(slot)){budget--;active++}
 }
}
syncCounts=function(){
 for(const e of ents.slice())if(!e.dg&&!e.huntSlot&&!e.korKey&&!e.korGuard)removeEnt(e);
 if(!HUNT_SLOTS.length)buildHuntCamps();
 kdPlaceKor();kdPlaceBosses();tickHuntStream(0,true);
};
{const old=update;update=function(dt){tickHuntStream(dt);kdPulseRidges(now);return old(dt)}}
// Reuse authored seal geometry and the validated hunting grid.
const kdBossSites=[
 ['Vadi Geyiği','iri_manda',5,900],
 ['Koca Bozayı','sirt_ayi',10,1800],
 ['Orman Bozayısı','derin_ayi',15,2700],
 ['Hudut Domuzu','hudut_yaratik',20,3600],
 ['Yelkor’un Koca Ayısı','kadim_yarikan',25,7200]
];
const KD_BOSS_POS=new Map();
function kdBossPos(id,slot,band){
 if(!KD_BOSS_POS.has(id)){
  let pos=null;
  for(let k=0;k<60&&!pos;k++){
   const a=k*2.4,r=14+k*.38,x=slot.pos[0]+Math.cos(a)*r,z=slot.pos[1]+Math.sin(a)*r;
   if(huntSafe(band,x,z)&&HUNT_SLOTS.every(s=>Math.hypot(s.pos[0]-x,s.pos[1]-z)>6))pos=[x,z];
  }
  KD_BOSS_POS.set(id,pos);
 }
 return KD_BOSS_POS.get(id);
}
// Av noktaları, taşlar ve patron yerleri ağaçlardan önce sabitlenir; ağaçlar bu yerlerden uzak durur.
let kdHuntKeep=null;
function kdHuntLayout(){
 if(kdHuntKeep)return kdHuntKeep;
 if(!HUNT_SLOTS.length)buildHuntCamps();
 const keep=[...kdPlanKor().values()].map(p=>[...p,8.5]);for(const L of KD_KOR_EK.values())for(const p of L)keep.push([...p,7]);
 for(const [i,[,type]] of kdBossSites.entries()){const slot=HUNT_SLOTS.filter(s=>s.type===type).at(-1),p=slot&&kdBossPos('chief'+i,slot,DEF.monsters[type].band);if(p)keep.push([...p,5])}
 for(const s of HUNT_SLOTS)keep.push([...s.pos,3.4]);
 const grid=new Map();for(const q of keep){const k=Math.floor(q[0]/16)+','+Math.floor(q[1]/16);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(q)}
 return kdHuntKeep=(x,z)=>{const i=Math.floor(x/16),j=Math.floor(z/16);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of grid.get((i+a)+','+(j+b))||[])if(Math.hypot(q[0]-x,q[1]-z)<q[2])return true;return false};
}
function kdPlaceBosses(){
 for(const [i,[name,type,lvl,respawn]] of kdBossSites.entries()){
  const id='chief'+i,c=CFG.monsters[type];
  if(ents.some(e=>e.huntSlot?.id===id))continue;
  const slot=HUNT_SLOTS.filter(s=>s.type===type).at(-1);if(!slot)continue;
  const pos=kdBossPos(id,slot,c.band);
  if(!pos)continue;
  const e=spawnMob(type,false,...pos);if(!e)continue;
  e.huntSlot={id,pos};e.elite=true;e.passive=false;e.slamAt=now+6;
  e.chief={...c,name,lvl,respawn,hp:c.hp*4,size:c.size*1.48,exp:c.exp*2,gold:c.gold*4};
  e.hp=e.maxhp=Math.round(e.chief.hp*2.5);e.obj.scale.setScalar(e.chief.size);
  if(!YELKOR_ATLAS.some(f=>f.id===id))YELKOR_ATLAS.push({id,name,x:e.x,z:e.z,type:'field',level:'Patron • Sv. '+lvl+' · '+respawn/60+' dk',visit:12});
 }
}
function kdBossSlam(e){
 if(!e.chief||dead||DGS.on||d2(e)>10||now<e.slamAt)return;
 e.slamAt=now+9;
 const x=e.x,z=e.z;
 ringFx(x,H(x,z)+.15,z,6,0xff6130,1.35);
 pop(x,H(x,z)+3,z,e.chief.model==='kd_forest_bear'?'Pençe Darbesi':'Yere Vuruş','sk');
 later(1.25,()=>{
  if(e.dead||dead||!ents.includes(e)||!canBeHit()||inSafe()||DGS.on||Math.hypot(P.x-x,P.z-z)>6)return;
  sparkFx(x,H(x,z)+.3,z,0xffad45,10);hurtMe(e.chief.atk*1.6,false,e,true);
 });
}

const kdKorSites=[
 ['kor1',1,5,'Kehribar Kor Taşı','s1','vadi_ayi',1950,60,'#ff963d'],
 ['kor2',3,10,'Gece Kor Taşı','s2','sirt_ayi',6900,90,'#9c82ff'],
 ['kor4',4,15,'Orman Kor Taşı','s3','derin_ayi',10800,105,'#69f792'],
 ['kor3',5,20,'Hudut Kor Taşı','s4','karanlik_avci',15500,120,'#fa4931'],
 ['kor5',6,25,'Ayaz Kor Taşı','s1','kadim_yarikan',23700,120,'#77ddff'],
 // Ara seviyeler: 1–20 kasılma yolunda her iki üç seviyede bir taş bulunur.
 ['kor8',0,3,'Yosun Kor Taşı','s1','vadi_tilki',1120,45,'#a6e35a'],
 ['kor9',2,8,'Tunç Kor Taşı','s2','kara_manda',4550,75,'#ffc94a'],
 ['kor10',4,13,'Gölge Kor Taşı','s3','kayip_nobetci',9100,95,'#c65cff'],
 ['kor11',5,18,'Kan Kor Taşı','s4','golge_nobetci',13600,115,'#ff3d63']
];
const kdKorOutposts=kdKorSites.flatMap(site=>[site,...['a','b'].map((suffix,i)=>{
 const row=site.slice();row[0]+=suffix;row[3]=['İkiz ','Taçlı '][i]+site[3];row[9]=i+1;return row;
})]).concat(kdKorSites.map(site=>{const row=site.slice();row[0]+='c';row[3]='Kadim '+site[3];row[9]=3;return row}));// dördüncü taş en sona eklenir: eskilerin yeri değişmez
// Yerler ağaçlardan önce hesaplanır: ağaç sayısı grafik ayarına bağlıdır, taşın yeri ise herkeste aynı olmalıdır.
const KD_KOR_PLAN=new Map(),KD_KOR_EK=new Map();// ek: kesildikten sonra sırayla kullanılan yedek yerler (game_tas.js)
const kdKorFlat=(x,z)=>{const h=[0,1,2,3,4,5].map(i=>gY(x+2.8*Math.cos(i*1.047),z+2.8*Math.sin(i*1.047)));return Math.max(...h)-Math.min(...h)<2.1};
function kdPlanKor(){
 if(KD_KOR_PLAN.size)return KD_KOR_PLAN;
 for(const [type,band,,,,,,,,route=0] of kdKorOutposts){
  const camps=HUNT_CAMPS.filter(c=>c.band===band&&!c.patika&&c.slots.length);let pos;
  for(let ix=0;ix<camps.length&&!pos;ix++){
   const camp=camps[(Math.floor(camps.length*(route===3?.5:route/3))+ix)%camps.length];
   const [sx,sz]=camp.slots[0].pos;
   for(let i=0;i<160;i++){
    const r=6+Math.floor(i/12)*1.6,tx=sx+Math.cos(i*2.4)*r,tz=sz+Math.sin(i*2.4)*r;
    if(huntSafe(band,tx,tz)&&kdKorFlat(tx,tz)&&HUNT_SLOTS.every(s=>Math.hypot(s.pos[0]-tx,s.pos[1]-tz)>4)&&
       ![...KD_KOR_PLAN.values()].some(p=>Math.hypot(p[0]-tx,p[1]-tz)<65)){pos=[tx,tz];break}
   }
  }
  if(pos)KD_KOR_PLAN.set(type,pos);
 }
 const dolu=[...KD_KOR_PLAN.values()];
 for(const [type,band] of kdKorOutposts){
  const ilk=KD_KOR_PLAN.get(type);if(!ilk)continue;
  const camps=HUNT_CAMPS.filter(c=>c.band===band&&c.slots.length),ek=[],no=dolu.length;
  for(let t=0;t<camps.length*3&&ek.length<4;t++){
   const camp=camps[(no*5+t*7)%camps.length],[sx,sz]=camp.slots[(t*5)%camp.slots.length].pos;
   if([ilk,...ek].some(p=>Math.hypot(p[0]-sx,p[1]-sz)<70))continue;
   for(let i=0;i<48;i++){
    const r=7+Math.floor(i/12)*2.4,tx=sx+Math.cos(i*2.4+t)*r,tz=sz+Math.sin(i*2.4+t)*r;
    if(dolu.some(p=>Math.hypot(p[0]-tx,p[1]-tz)<26)||!huntSafe(band,tx,tz)||!kdKorFlat(tx,tz)||!HUNT_SLOTS.every(s=>Math.hypot(s.pos[0]-tx,s.pos[1]-tz)>4))continue;
    ek.push([tx,tz]);dolu.push([tx,tz]);break;
   }
  }
  KD_KOR_EK.set(type,ek);
 }
 return KD_KOR_PLAN;
}
function kdPlaceKor(){
 const plan=kdPlanKor();
 for(const [type,band,lvl,name,shape,guard,hp,respawn,color,route=0] of kdKorOutposts){
  if(ents.some(e=>e.korKey===type))continue;
  if(!plan.has(type))continue;
  const [x,z]=plan.get(type);
  SEALDEF[type]={...SEALDEF[shape],name,lvl,shape:route?['','twin','crown','twin'][route]:SEALDEF[shape].shape};
  const c={...CFG.stones[shape],name,lvl,hp:kdDengeTas(kdDn(),lvl),guard,color,respawn,count:1,gCount:2,waves:lvl>=15?3:2,zx:x,zz:z,zr:0,skill:'Kor Dalgası',sDmg:lvl*3,def:kdMobDef(lvl),exp:lvl*48,gold:lvl*18};
  if(route){c.guard=['cig_tilkisi','kehribar_dis','tas_yele','gece_pencesi','orman_koru','lav_boynuz','ayaz_dis'][band];c.exp=Math.round(c.exp*1.15)}
  CFG.stones[type]=c;
  if(!YELKOR_ATLAS.some(f=>f.id===type))YELKOR_ATLAS.push({id:type,name,x,z,type:'field',kor:color,level:'Sv. '+lvl+' · '+name.replace(/^(İkiz|Taçlı|Kadim) /,'').replace(' Kor Taşı','')+' Sandığı',visit:12});
  const e=spawnStone(type);e.korKey=type;e.x=x;e.z=z;e.obj.position.set(x,gY(x,z),z);
 }
}
// Kor Taşı üç kademede koruyucu çağırır: her kademe daha kalabalık ve daha güçlüdür, son kademeyi bir elit yönetir.
function kdKorWaves(e){
 const c=cfgOf(e),T=kdDn().tas,yuzde=e.hp/e.maxhp*100,hedef=T.esik.filter(v=>yuzde<=v).length;
 while(e.waveDone<Math.min(3,hedef)){
  const k=e.waveDone++,n=Math.max(1,Math.min(8,T.dalga[k]|0)),guc=T.guc[k]/100;
  for(let i=0;i<n;i++){
   const a=i/n*6.2832+e.waveDone*.7,x=e.x+Math.cos(a)*5,z=e.z+Math.sin(a)*5;
   const m=spawnMob(c.guard,true,walkable(x,z)?x:e.x,walkable(x,z)?z:e.z);
   if(m){
    const bas=k===2&&i===0,q=guc*(bas?1.8:1);m.korGuard=e;m.kdGuc=1+(guc-1)*.6+(bas?.25:0);m.hp=m.maxhp=Math.round(m.maxhp*q);
    if(bas){m.elite=true;m.obj.scale.multiplyScalar(1.18)}else if(k)m.obj.scale.multiplyScalar(1+.05*k);
    m.state='chase';m.atkT=R(.1,.6);m.an.once('roar',1.6)}
  }
  log(c.name+' · '+e.waveDone+'. kademe koruyucular geldi'+(k===2?', başlarında bir elit var!':'.'),['#fbd18a','#ffb25a','#ff7a5a'][k]);
 }
}

// Bounded spatial lookup once per frame; it only influences locally simulated
// locomotion. Remote authoritative actors continue to use kdFollowHunt.
const KD_MOB_GRID=6;let kdMobGridFrame=-1,kdMobGrid=new Map();
function kdStarterNeighbors(e,x=e.x,z=e.z){
 if(kdMobGridFrame!==frameN){
  kdMobGridFrame=frameN;kdMobGrid=new Map();
  for(const o of ents){if(!o.starter||o.dead||o.kind!=='mob')continue;const k=Math.floor(o.x/KD_MOB_GRID)+','+Math.floor(o.z/KD_MOB_GRID);
   let cell=kdMobGrid.get(k);if(!cell)kdMobGrid.set(k,cell=[]);cell.push(o);}
 }
 const a=Math.floor(x/KD_MOB_GRID),b=Math.floor(z/KD_MOB_GRID),out=[];
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of kdMobGrid.get((a+i)+','+(b+j))||[])if(o!==e&&!o.dead)out.push(o);
 return out;
}
function kdMobSteer(e,dx,dz,near){
 let x=dx,z=dz;const radius=Math.max(1.2,sizeOf(e)*1.45);
 for(const o of near){let ax=e.x-o.x,az=e.z-o.z,d=Math.hypot(ax,az),r=Math.max(1.8,radius+sizeOf(o)*1.05);
  if(d>=r)continue;
  if(d<.025){const a=(e.hx*17.2+e.hz*11.7+e.x*.71)%6.283;ax=Math.cos(a);az=Math.sin(a);d=.2;}
  const k=Math.min(.68,(r-d)/r*.85);x+=ax/d*k;z+=az/d*k;
 }
 const l=Math.hypot(x,z);return l>.001?[x/l,z/l]:[dx,dz];
}
function starterMove(e,tx,tz,spd,dt){
 const dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz);if(d<.4)return true;
 const s=Math.min(d,spd*dt),near=kdStarterNeighbors(e),dir=e.state==='chase'?kdMobSteer(e,dx/d,dz/d,near):[dx/d,dz/d],nx=e.x+dir[0]*s,nz=e.z+dir[1]*s;let moved=false;
 if((e.state==='idle'||e.state==='flee')&&near.some(o=>o!==e&&o.starter&&!o.dead&&Math.hypot(o.x-nx,o.z-nz)<Math.max(2.1,(sizeOf(e)+sizeOf(o))*1.6))){e.blocked=(e.blocked||0)+dt;return false}
 if(moveOk(e.x,e.z,nx,nz)){e.x=nx;e.z=nz;moved=true}
 else if(Math.abs(dx)>.05&&moveOk(e.x,e.z,nx,e.z)){e.x=nx;moved=true}
 else if(Math.abs(dz)>.05&&moveOk(e.x,e.z,e.x,nz)){e.z=nz;moved=true}
 e.face=Math.atan2(dir[0],dir[1]);e.moving=moved;e.blocked=moved?0:(e.blocked||0)+dt;
 return d<=s+.4;
}
// Authored saber attacks do not use the generic attack timer. Strike only once
// at the pose's actual contact, in the direction established by its wind-up.
// Physical creature FX: claw-tip ribbons baked from the attack animation,
// soft airborne dust, falling dirt chips and impact sparks. No spell circles.
// The shared visual budget disposes of every geometry/material automatically.
const KD_SABER_TRAIL_FS=`
 varying vec2 vUv;uniform float uAge;uniform float uBite;
 void main(){
  float t=vUv.x,s=vUv.y;float head=min(1.25,uAge*1.75);
  float reveal=1.-smoothstep(head-.03,head+.12,t);
  float fade=(1.-smoothstep(.48,1.,uAge))*smoothstep(0.,.10,uAge);
  float ends=smoothstep(0.,.12,t)*(1.-smoothstep(.91,1.,t));
  float edge=pow(max(0.,1.-abs(s*2.-1.)),1.2);
  float core=exp(-pow((s-.55)/.17,2.0));
  vec3 col=mix(vec3(.65,.48,.31),vec3(1.,.96,.84),core*.84+edge*.16);
  gl_FragColor=vec4(col,reveal*fade*ends*(.64*edge+.34*core)*mix(1.,.62,uBite));
 }`;
const KD_SABER_PARTICLE_VS=`
 attribute vec3 aVel;attribute float aSeed,aSize;
 uniform float uAge,uLife,uPixels,uImpact;varying float vSeed,vFade,vChip;
 void main(){
  float t=uAge*uLife;float chip=step(.70,aSeed);
  vec3 p=position+aVel*t;
  p.y-=mix(.36,6.2,chip)*t*t*.5;
  if(uImpact<.5)p.y=max(p.y,.015);
  vec4 mv=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;
  float swell=mix(1.+uAge*1.6,1.-uAge*.28,chip);
  gl_PointSize=clamp(aSize*swell*uPixels/max(1.,-mv.z),1.,46.);
  vFade=smoothstep(0.,.09,uAge)*(1.-smoothstep(.42,1.,uAge));
  vSeed=aSeed;vChip=chip;
 }`;
const KD_SABER_PARTICLE_FS=`
 uniform float uImpact;varying float vSeed,vFade,vChip;
 void main(){
  vec2 p=gl_PointCoord*2.-1.;float d=length(p),a=atan(p.y,p.x);
  float noise=sin(a*5.+vSeed*37.)*.08+sin(a*9.-vSeed*20.)*.06;
  float cloud=pow(max(0.,1.-d+noise),1.65);
  float flake=1.-smoothstep(.48,.72,max(abs(p.x+p.y*.35),abs(p.y-p.x*.18)));
  float alpha=mix(cloud*.68,flake*.92,vChip)*vFade;
  vec3 dirt=mix(vec3(.36,.265,.15),vec3(.65,.53,.34),vSeed);
  vec3 spark=mix(vec3(.85,.56,.26),vec3(1.,.94,.78),vSeed);
  gl_FragColor=vec4(mix(dirt,spark,uImpact),alpha);
 }`;
function kdSaberSwipeFx(e,c,a){
 const trace=a.action?.getClip?.()?.userData?.strikeTrace;
 if(!trace?.length)return;
 const bite=a.clip==='atk2',heavy=a.clip==='atk3',positions=[],uv=[],ids=[];
 const n=bite?1:heavy?2:3,width=bite?.095:heavy?.074:.065;
 const scale=c.size*2.4,Y=new THREE.Vector3(0,1,0),eye=camera.position.clone().sub(new THREE.Vector3(e.x,H(e.x,e.z),e.z)).applyAxisAngle(Y,-a.face).divideScalar(scale);
 for(const path of trace){
  if(path.length<2)continue;
  for(let j=0;j<n;j++){
   const start=positions.length/3,off=j-(n-1)/2;
   for(let i=0;i<path.length;i++){
    const q=path[i].p,t=i/(path.length-1),w=width*(.28+.72*Math.sin(Math.PI*t));
    // Let only the thin feathered tip extend beyond the paw, not the hit area.
    const center=new THREE.Vector3(q[0],q[1],q[2]+.055+.15*Math.sin(Math.PI*t));
    const p0=path[Math.max(0,i-1)].p,p1=path[Math.min(path.length-1,i+1)].p;
    const along=new THREE.Vector3(p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]),cross=along.cross(eye.clone().sub(center));
    if(cross.lengthSq()<1e-7)cross.set(0,1,0);else cross.normalize();
    center.addScaledVector(cross,off*(heavy?.17:.155));
    positions.push(...center.clone().addScaledVector(cross,-w).toArray(),...center.clone().addScaledVector(cross,w).toArray());uv.push(t,0,t,1);
    if(i<path.length-1)ids.push(start+i*2,start+i*2+1,start+i*2+2,start+i*2+1,start+i*2+3,start+i*2+2);
   }
  }
 }
 if(!ids.length)return;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ids);
 const mat=new THREE.ShaderMaterial({vertexShader:KD_FX_VS,fragmentShader:KD_SABER_TRAIL_FS,uniforms:{uAge:{value:0},uBite:{value:bite?1:0}},transparent:true,side:THREE.DoubleSide,depthWrite:false,depthTest:true,blending:THREE.NormalBlending,toneMapped:false});
 const obj=new THREE.Mesh(g,mat);obj.position.set(e.x,H(e.x,e.z),e.z);obj.rotation.y=a.face;obj.scale.setScalar(c.size*2.4);obj.frustumCulled=false;obj.renderOrder=5;
 return kdFxAdd(obj,heavy?.37:bite?.24:.36,true,null,{priority:1});
}
function kdSaberDebris(x,y,z,dir,scale,impact=false,heavy=false){
 const q=VQ(),n=Math.max(7,Math.round((heavy?35:impact?19:17)*q)),p=[],vel=[],size=[],seed=[];
 const life=impact?(heavy?.34:.25):(heavy?.85:.57);
 for(let i=0;i<n;i++){
  const v=Math.random(),a=dir+(Math.random()-.5)*(impact?3.8:Math.PI*2),r=Math.random()*(impact?.17:.35)*scale;
  const speed=(impact?1.65+v*3.8:.48+v*1.6)*scale;
  p.push(Math.sin(a)*r,Math.random()*(impact?.30:.08)*scale,Math.cos(a)*r);
  vel.push(Math.sin(a)*speed,(impact?.4+Math.random()*2.4:.20+Math.random()*(v>.70?2.5:.60))*scale,Math.cos(a)*speed);
  size.push(scale*(v>.70?.055+v*.050:impact?.075+v*.07:.14+v*.19));seed.push(v);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aVel',new THREE.Float32BufferAttribute(vel,3));g.setAttribute('aSize',new THREE.Float32BufferAttribute(size,1));g.setAttribute('aSeed',new THREE.Float32BufferAttribute(seed,1));
 const mat=new THREE.ShaderMaterial({vertexShader:KD_SABER_PARTICLE_VS,fragmentShader:KD_SABER_PARTICLE_FS,uniforms:{uAge:{value:0},uLife:{value:life},uPixels:{value:innerHeight*.85*(renderer.getPixelRatio?.()||1)},uImpact:{value:impact?1:0}},transparent:true,depthWrite:false,depthTest:true,blending:THREE.NormalBlending,toneMapped:false});
 const obj=new THREE.Points(g,mat);obj.position.set(x,y,z);obj.frustumCulled=false;obj.renderOrder=4;
 return kdFxAdd(obj,life,true,null,{priority:1});
}
function kdSaberVisual(e,c,a,phase){
 if(Math.hypot(e.x-P.x,e.z-P.z)>38)return;
 const heavy=a.clip==='atk3',scale=c.size*2.4,dx=Math.sin(a.face),dz=Math.cos(a.face);
 if(phase==='prepare'){
  const x=e.x-dx*scale*.45,z=e.z-dz*scale*.45;
  kdSaberDebris(x,H(x,z)+.04,z,a.face+Math.PI,scale,false,false);
  playSnd('step_grass',e.x,e.z,.42,.78);
 }else if(phase==='release'){
  kdSaberSwipeFx(e,c,a);
  playSnd('swing',e.x,e.z,heavy?.34:.22,heavy?.70:.85);if(heavy)kdMobSes(e,.8,.42);
 }else if(phase==='land'){
  const x=e.x+dx*scale*.74,z=e.z+dz*scale*.74;
  kdSaberDebris(x,H(x,z)+.045,z,a.face,scale,false,true);
  playSnd('step_grass',x,z,.74,.62);
 }else if(phase==='impact'){
  const y=P.y+1.08;
  kdSaberDebris(P.x,y,P.z,a.face,Math.max(.75,scale*.72),true,heavy);
  flash(P.x,y,P.z,0xffe2bc,heavy?1.25:.85,heavy?.15:.11);
  kdImpactKick(heavy?'saberHeavy':'saber');
  // Keep the generic hit sound; reinforce a leap with a low, short thump.
  if(heavy)playSnd('stonehit',P.x,P.z,.34,.72);
 }
}

// Ayağın yere bastığı hız ile yürüme hızı eşitlenir; ayak kaymaz.
function kdBeastGaitRate(e,c,walk){const g=STARTER_MODELS.get(e.type)?.userData?.kdGait;return g?Math.max(.55,Math.min(walk?1.5:1.6,(e.kdMoveSpeed??c.spd*(walk?.34:1))/(g[walk?'walk':'run']*2.4*c.size))):0}
function kdSaberGaitRate(c,walk,pace=null){
 const native=(walk?.40/.92/.60:.49/.68/.32)*2.4*c.size;
 return Math.max(.65,Math.min(1.55,(pace??c.spd*(walk?.34:1))/native));
}
function kdSaberRange(c){return Math.max(1.2,2.4*c.size*1.04+.30)}
function kdSaberContact(a,c,x,z,px,pz){
 const dx=px-x,dz=pz-z,forward=dx*Math.sin(a.face)+dz*Math.cos(a.face),side=Math.abs(dx*Math.cos(a.face)-dz*Math.sin(a.face)),scale=2.4*c.size;
 return forward>=0&&forward<=a.reach*scale+.38&&side<=a.side*scale+.35;
}
function kdSaberStart(e,c,m){
 const clip=m>1?'atk3':(e.kdSaberCombo=(e.kdSaberCombo||0)+1)%2?'atk1':'atk2',p=KD_SABER_ATTACKS[clip];
 const duration=e.an.once(clip,1,.11);if(!duration)return false;
 e.an.lock=duration;e.kdSaberAtk={...p,clip,face:e.face,m,time:0,spent:false,action:e.an.cur};
 e.atkT=duration+.35;if(m>1){e.sT=c.sCd;pop(e.x,H(e.x,e.z)+c.size*2.6+1.05,e.z,c.skill,'sk')}
 return true;
}
function kdSaberTick(e,c,dt){
 const a=e.kdSaberAtk;if(!a)return false;
 if(e.dead||e.an.cur!==a.action||e.state!=='chase'){e.kdSaberAtk=null;return false}
 e.face=a.face;e.moving=false;a.time+=dt;
 if(a.clip==='atk3'&&!a.prepared&&a.time>=.30){a.prepared=true;kdSaberVisual(e,c,a,'prepare')}
 if(!a.released&&a.time>=a.release){a.released=true;kdSaberVisual(e,c,a,'release')}
 if(!a.spent&&a.time>=a.contact){a.spent=true;
  if(canBeHit()&&!inSafe()&&kdSaberContact(a,c,e.x,e.z,P.x,P.z)&&moveOk(e.x,e.z,P.x,P.z)){
   const damage=hurtMe(c.atk*a.m*kdMobKat(e,c)*1.15*(e.kdGuc||1)*R(.9,1.1),false,e,a.m>1);
   if(damage>0)kdSaberVisual(e,c,a,'impact');
  }
 }
 if(a.land&&!a.landed&&a.time>=a.land){a.landed=true;kdSaberVisual(e,c,a,'land')}
 if(a.time>=a.duration){e.kdSaberAtk=null;e.an.lock=0}
 return true;
}
// Short evasive steps let peaceful animals make space without leaving their camp.
function kdForestStep(e,c,d,dt){
 if(e.guard||e.chief||!e.huntSlot)return false;
 if(e.state==='flee'){
  e.fleeT-=dt;
  if(e.fleeT<=0||e.blocked>.3||starterMove(e,...e.wp,c.spd*.88,dt)){
   e.state='idle';e.wait=1.8;e.wp=null;e.blocked=0;
  }
  return true;
 }
 if(e.state!=='idle'||e.an.lock>0||dead||inSafe()||now<(e.fleeAfter||0))return false;
 const deer=['mnt_deer','kd_forest_bison','kd_forest_ox','kd_mountain_goat'].includes(c.model);
 if((!deer&&c.model!=='kd_rabbit')||d>(deer?5:3)||target===e)return false;
 const angle=Math.atan2(e.z-P.z,e.x-P.x),stride=deer?4.2:2;
 for(const turn of [0,.65,-.65,1.1,-1.1]){
  const x=e.x+stride*Math.cos(angle+turn),z=e.z+stride*Math.sin(angle+turn);
  if(!starterSafe(c,x,z,e)||!moveOk(e.x,e.z,x,z))continue;
  e.wp=[x,z];e.state='flee';e.fleeT=1.6;e.fleeAfter=now+9;e.blocked=0;return true;
 }
 e.fleeAfter=now+2;return false;
}
// Oyuncu kararı (303): birine vurunca kendi slotunun tamamı birlikte saldırır. Slot, kamptaki dörtlü kümedir; yandaki küme karışmaz.
const kdSlotAd=e=>{const m=/^(hunt_\d+_\d+)_(\d+)$/.exec(e.huntSlot?.id||'');return m?m[1]+'_'+(m[2]>>2):''};
function kdSlotKalk(e){
 const ad=e.guard||e.chief||dead||inSafe()?'':kdSlotAd(e);if(!ad)return;e.kdYan=0;
 for(const o of ents){
  if(o===e||o.dead||o.guard||o.chief||o.state!=='idle'&&o.state!=='flee'||kdSlotAd(o)!==ad||Math.hypot(o.x-e.x,o.z-e.z)>30)continue;
  o.state='chase';o.kdYan=1;o.wp=null;o.blocked=0;o.atkT=R(.2,.9);if(Math.random()<.5)o.an.once('roar',1.25);
 }
}
{const old=updMob;updMob=function(e,dt){
 if(!e.starter)return old(e,dt);
 if(e.korGuard&&(e.korGuard.waveDone===0||Math.hypot(P.x-e.hx,P.z-e.hz)>85)){removeEnt(e);e.dead=true;return}const c=cfgOf(e),d=d2(e),hd=Math.hypot(e.x-e.hx,e.z-e.hz),saber=c.model==='kd_saber';e.moving=false;
 if(kdForestStep(e,c,d,dt))return;
 if(saber&&kdSaberTick(e,c,dt))return;
 if(e.state==='idle'){
  if(!e.passive&&d<c.aggro*(typeof kdNinGizK==='function'?kdNinGizK():1)&&canBeHit()&&!inSafe()){e.state='chase';e.wp=null;e.an.once('roar',2);kdMobSes(e,.7,.42);return}
  e.wait-=dt;if(e.wait>0)return;
  if(!e.wp){const a=R(0,6.28),r=R(1.5,4.5),x=e.hx+Math.cos(a)*r,z=e.hz+Math.sin(a)*r;e.wp=starterSafe(c,x,z,e)?[x,z]:[e.hx,e.hz];e.blocked=0}
  if(starterMove(e,...e.wp,c.spd*.34,dt)||e.blocked>.8){e.wp=null;e.wait=R(2,6)}return;
 }
 if(e.state==='chase'){
  if(!canBeHit()||inSafe()||hd>25||d>34||e.blocked>1.5){e.state='return';e.blocked=0;return}
  // Bekleme süresi sarsılırken de işler: oyuncu vurdukça yaratık duraksamaz.
  if(d<reach(e)+2){e.atkT-=dt;e.sT-=dt}
  if(e.an.lock>0)return;
  if(d>(saber?kdSaberRange(c):kdHydMenzil(e)||reach(e)+.05)){starterMove(e,P.x,P.z,c.spd,dt);return}
  e.face=Math.atan2(P.x-e.x,P.z-e.z);
  if(e.atkT<=0){const m=e.sT<=0?c.sMult:1;
   if(saber){const turn=Math.atan2(Math.sin(e.face-e.obj.rotation.y),Math.cos(e.face-e.obj.rotation.y));if(Math.abs(turn)>.35)return;kdSaberStart(e,c,m)}
   else{if(m>1)e.sT=c.sCd;mobAttack(e,c,m);e.atkT=R(KD_MOB_TEMPO.min,KD_MOB_TEMPO.max);}
  }return;
 }
 if(e.state==='return'){
  if(starterMove(e,e.hx,e.hz,c.spd,dt)){e.state='idle';e.hp=e.maxhp;e.wait=R(1,4);e.blocked=0}
  else if(e.blocked>2){e.hp=Math.min(e.maxhp,e.hp+dt*8);e.wp=null;if(d>24&&walkable(e.hx,e.hz)){e.x=e.hx;e.z=e.hz;e.state='idle';e.hp=e.maxhp;e.blocked=0}}
 }
}}
// Light flinches are separate from committed leaps, and never replace the death clip.
{const old=hurtEnt;hurtEnt=function(e,m,kind){const was=e.dead,hp=e.hp,idle=e.state==='idle'||e.state==='flee';const r=old(e,m,kind);
 if(!was&&idle&&e.starter)kdSlotKalk(e);
 if(!was&&!e.dead&&e.starter&&cfgOf(e).model==='kd_saber'&&e.hp<hp&&kind!=='dot'&&kind!=='secondary'&&!e.kdSaberAtk&&e.an.lock<=0&&now-(e.kdSaberFlinch??-99)>.65){
  e.kdSaberFlinch=now;e.an.once('hit',1,.065);e.an.lock=.39;
 }return r}}
/* Av görevleri zinciri (280): [seviye, hedef, birlikte sayılanlar, adet, ad, anlatım, ödül]. Ödüller bilerek dönüşümlüdür:
   eşya, iksir ve para, yalnız TP… Eşyalar +0 gelir ve görevin seviyesine göredir (KD_GOREV_ESYA). TP, o seviyenin gerektirdiğinin yüzdesidir. */
const KD_AV_ZINCIR=[
 {id:'ys1',t:'vadi_manda',also:['vadi_geyik'],n:5,lvl:1,tp:24,name:'Vadiye İlk Av',d:'Hisarın eteklerinde tavşanlar ekinleri kemiriyor, koyunlar başıboş geziyor. Kılıcını ilk kez onlarla dene.',rw:{gold:100}},
 {id:'ys2',t:'vadi_manda',also:['vadi_geyik'],n:6,lvl:1,tp:24,name:'Başıboş Sürü',d:'Karabaş Koyunlar tarlalara indi. Sürüyü seyrelt, zırhçı sana ilk zırhını hazırlasın.',rw:{gold:150}},
 {id:'ys3',t:'vadi_manda',also:['vadi_geyik'],n:8,lvl:1,tp:24,name:'Tarladaki Karaltılar',d:'Çayırın öbür yakasında yeni bir sürü görüldü. Bu işi bitirince iksircinin sana bir hediyesi var.',rw:{gold:200,pot:15}},
 {id:'ys4',t:'vadi_tilki',also:['cig_tilkisi'],n:5,lvl:2,tp:24,name:'Kümes Hırsızları',d:'Kızıl Tilkiler her gece kümeslere giriyor. Hızlı ısırırlar; iksirini yanında tut.',rw:{gold:150}},
 {id:'ys5',t:'vadi_tilki',also:['cig_tilkisi','vadi_manda'],n:10,lvl:2,tp:30,name:'Eteklerin Avcısı',d:'Muhtar gözünü dört açan bir avcı arıyor. Tilki, karaca ya da koyun: on av yap, tecrübe kazan.',rw:{gold:0}},
 {id:'ys6',t:'vadi_ayi',also:['kehribar_dis'],n:8,lvl:3,tp:24,name:'Sert Kafalar',d:'Yaban Domuzları yolu kapattı, arabalar geçemiyor. Yolu aç, sana sağlam bir kalkan verelim.',rw:{gold:250}},
 {id:'ys7',t:'vadi_ayi',also:['vadi_tilki','cig_tilkisi'],n:12,lvl:3,tp:28,name:'Vadi Çayırları',d:'Çayırlar hâlâ güvenli değil. Domuz ya da tilki, önüne çıkanı temizle.',rw:{gold:300,pot:10,mats:{pot_mp_s:5}}},
 {id:'ys8',ev:'collect',t:'hide',n:4,lvl:4,tp:30,name:'Dericinin Siparişi',d:'Derici Yaban Derisi istiyor. Yaban Domuzlarından düşen derileri yerden topla.',rw:{gold:0}},
 {id:'ys9',t:'sirt_geyik',also:['iri_manda'],n:8,lvl:5,tp:20,name:'Gece Ulumaları',d:'Yaban patikalarında Boz Kurtlar geyik sürülerinin peşinde. Hızlı olman gerekecek.',rw:{gold:400}},
 {id:'ys10',t:'boz_ayi',also:['sirt_geyik'],n:10,lvl:6,tp:18,name:'Sahipsiz Köpekler',d:'Ak Av Köpekleri kurtlarla sürü kurdu. Patikayı ikisinden de temizle.',rw:{gold:700,mats:{pot_hp_m:5,pot_mp_s:5}}},
 {id:'ys11',t:'kara_manda',also:['tas_yele'],n:10,lvl:7,tp:18,name:'Boynuzlu Sürü',d:'Kaya Tekeleri geçidi tuttu. Başını koruyacak bir şey kazanmanın vakti geldi.',rw:{gold:500}},
 {id:'ys12',t:'golge_tilki',n:10,lvl:8,tp:30,name:'Kayalıktaki Gözler',d:'Çam sırtlarında Kaya Vaşakları pusuya yatıyor. Sessizce yaklaş, hızlı bitir.',rw:{gold:0}},
 {id:'ys13',t:'sirt_ayi',also:['gece_pencesi'],n:10,lvl:9,tp:18,name:'Sırtların Avcısı',d:'Sırt Ayıları arı kovanlarını dağıtıyor. Güçlüler; iksirini yanına al.',rw:{gold:900}},
 {id:'ys14',t:'cakil_manda',also:['sirt_ayi'],n:12,lvl:10,tp:18,name:'Çam Sırtları',d:'Kara Tekeler ve ayılar odun yolunu kesti. Yolu açana demirci de elini uzatacak.',rw:{gold:2000,mats:{upstone:3}}},
 {id:'ys15',t:'lanetli_gezgin',n:12,lvl:12,tp:30,name:'Bozayının İzi',d:'Karanlık Orman’ın girişinde Boz Ayılar var. İzleri takip et.',rw:{gold:0}},
 {id:'ys16',t:'cam_ayisi',also:['orman_yaratik'],n:12,lvl:14,tp:18,name:'Kara Mastifler',d:'Ormandaki Kara Mastifler kimseyi geçirmiyor. Kampı dağıt.',rw:{gold:3000,mats:{pot_hp_m:10,pot_mp_s:10}}},
 {id:'ys17',t:'derin_ayi',also:['orman_koru'],n:12,lvl:15,tp:18,name:'Ormanın Derinliği',d:'Derin Orman Ayılarını yen. Silahın artık eskidi; yenisini hak ettin.',rw:{gold:1500}},
 {id:'ys18',t:'curumus_avci',n:12,lvl:16,tp:25,name:'Çamurdaki Mandalar',d:'Kara Mandalar bataklığın kenarında toplandı. Sürüyü dağıt.',rw:{gold:0,mats:{upstone:3}}},
 {id:'ys19',t:'golge_nobetci',n:12,lvl:18,tp:18,name:'Gümüş Hudut',d:'Hudutta Ak Ulu Geyikler belirdi. Avcılar onların boynuzuna iyi para veriyor.',rw:{gold:6000,mats:{pot_hp_m:10}}},
 {id:'ys20',t:'hudut_yaratik',n:14,lvl:20,tp:18,name:'Domuz Sürüsü',d:'İri Yaban Domuzları hudut köylerini basıyor. Onları durdur.',rw:{gold:3000}},
 {id:'ys21',t:'tas_yarikan',n:14,lvl:23,tp:18,name:'Kadim Av',d:'Kadim hududun karlı yamaçlarında Kar Parsı avla.',rw:{gold:8000,mats:{upstone:5,pot_hp_m:10}}},
 {id:'ys22',t:'kadim_yarikan',n:15,lvl:25,tp:25,name:'Yelkor Ustası',d:'Yelkor Bozayıları vadinin en güçlüleridir. Onları yenen, vadinin ustası sayılır.',rw:{gold:10000}}
];
const STARTER_QUESTS=KD_AV_ZINCIR.map(({tp,...q})=>({ev:'kill',...q,yelkorStarter:true,rw:{mats:{},...q.rw,exp:typeof need==='function'?Math.round(need(q.lvl)*tp/100):10}}));
QUEST_DEF.push(...STARTER_QUESTS);QUEST_DEF.sort((a,b)=>a.lvl-b.lvl);
const starterPrereq=(p,id)=>{const i=STARTER_QUESTS.findIndex(q=>q.id===id);return i<=0||p.q.done.includes(STARTER_QUESTS[i-1].id)};
const starterMarker=(q,training=false)=>{
 let best=null,score=Infinity;
 for(const slot of HUNT_SLOTS){
  const type=slot.type,c=YELKOR_STARTERS[type];
  if(!c||!STARTER_MODELS.has(type))continue;
  if(training?c.lvl>P.lvl||c.lvl<P.lvl-2:q.ev==='kill'?!kdQuestMatch(q,type):ZMAT[type]!==q.t||c.lvl>P.lvl)continue;
  const e=slot.ent,alive=e&&!e.dead;
  const [x,z]=alive?[e.x,e.z]:slot.pos;
  const waiting=e?.dead||(!e&&slot.readyAt>now);
  const cost=Math.hypot(P.x-x,P.z-z)+(waiting?3000:alive?0:10)+(training?(P.lvl-c.lvl)*24:0);
  if(cost<score){score=cost;best={id:slot.id,name:c.name,x,z,waiting:!!waiting,type}}
 }
 return best;
};
function starterGuide(q){
 const active=P.q.act[q.id]!==undefined;
 const progress=active?(q.ev==='collect'?Math.min(q.n,P.mats[q.t]||0):P.q.act[q.id]):0;
 const ready=active&&progress>=q.n,training=!active&&P.lvl<q.lvl;
 const point=ready||(!active&&!training)?null:starterMarker(q,training);
 let hint=ready?'Hedef tamam. Ödülünü al.':training?'Sv. '+(P.lvl+1)+' için '+fmt(Math.max(0,need(P.lvl)-P.exp))+' TP kaldı.':
  !active?'Av bölgesi hazırlanıyor.':q.ev==='collect'?'Yaban Derisi topla. Düşen deriyi yerden al.':kdAvAdlari(q)+' avla.';
 if(training&&point)hint+=' '+point.name+' avlayabilirsin.';
 if(!point&&!ready&&(active||training))hint='Hedef şu an bulunamadı.';
 else if(point?.waiting)hint='Avın yeniden ortaya çıkmasını bekle.';
 return {q,progress,active,training,ready,point,hint};
}
const kdAvAdlari=q=>[q.t,...(q.also||[])].map(t=>YELKOR_STARTERS[t]?.name).filter(Boolean).join(' veya ');
// Sıradaki av görevi, seviyesi yetince kendiliğinden alınır.
function starterAl(){
 const q=starterNext();if(!q||P.q.act[q.id]!==undefined||P.lvl<q.lvl||!STARTER_MODELS.size||(q.ev==='kill'&&!STARTER_MODELS.has(q.t)))return false;
 P.q.act[q.id]=q.ev==='collect'?Math.min(q.n,P.mats[q.t]||0):0;log('Yeni görev: '+q.name,'#f3d36a');renderQT();save();return true}
function starterNext(){return STARTER_QUESTS.find(q=>!P.q.done.includes(q.id))}
function starterTarget(q,e){
 if(!q||!e.starter||e.dead||P.q.act[q.id]===undefined)return false;
 if(q.ev==='collect')return (P.mats[q.t]||0)<q.n&&ZMAT[e.type]===q.t;
 return P.q.act[q.id]<q.n&&kdQuestMatch(q,e.type);
}
function starterVisible(){return started&&!DGS.on&&navRegion(P.x,P.z)==='yelkor'}
let starterPin=null,starterSession=null,starterQuestId='';
function starterTrack(state){
 // Respect a custom atlas destination or a deliberately cleared pin.
 const id=state?.active?state.q.id:'';
 if(starterSession!==P){starterSession=P;starterQuestId='';starterPin=null}
 if(starterPin&&atlasWay!==starterPin)starterPin=null;
 if(starterPin||id&&id!==starterQuestId&&!atlasWay){
  const delivered=starterQuestId!==''&&!id;
  starterPin=delivered?null:state?.point||null;
  atlasWay=starterPin;
 }
 starterQuestId=id;
}
function starterWalk(){
 if(!starterVisible()||dead||PAUSED||PAUSED_LD||dash)return;
 const q=starterNext();if(!q)return;
 const s=starterGuide(q),p=s.point;if(s.ready){qTurn(q.id);return}if(!p)return;
 atlasWay=starterPin=p;starterQuestId=s.active?q.id:'';
 if(!$('#wSys').hidden&&sysKind==='quest')$('#wSys').hidden=true;
 setTarget(null);cancelCmd();
 // Walk to viewing distance, leaving the attack entirely to the player.
 const d=Math.hypot(p.x-P.x,p.z-P.z);if(d<=4){log(p.name+' yakınında.','#f1cf91');return}
 const path=findPath(P.x,P.z,p.x,p.z);
 if(!path){log('Yol bulunamadı. Hedef haritada işaretlendi.','#f1cf91');return}
 let left=3.5;
 while(path.length){
  const end=path.at(-1),prev=path.at(-2)||[P.x,P.z],dx=prev[0]-end[0],dz=prev[1]-end[1],len=Math.hypot(dx,dz);
  if(len>left){path[path.length-1]=[end[0]+dx*left/len,end[1]+dz*left/len];break}
  left-=len;path.pop();
 }
 if(path.length)CMD={k:'move',path,i:0};
}
TUTEL.addEventListener('click',e=>{if(e.target.closest('[data-hunt-walk]'))starterWalk()});
{const old=qAccept;qAccept=function(id){const q=qDef(id);if(!q?.yelkorStarter)return old(id);
 if(!starterPrereq(P,id)){log('Önceki av görevini tamamla.','#d4bb92');return}
 if(!STARTER_MODELS.size||(q.ev==='kill'&&!STARTER_MODELS.has(q.t))){log('Av bölgesi modeli yüklenemedi.','#d4bb92');return}
 old(id);renderTut();
}}
/* Görev ilerledikçe gelen ekipman: [tür, artı]. Eşya oyuncunun sınıfına ve görevin seviyesine göre verilir. */
const KD_GOREV_ESYA={ys2:['zirh',0],ys4:['bilezik',0],ys6:['kalkan',0],ys9:['ayak',0],ys11:['kask',0],ys13:['kolye',0],ys17:['silah',0],ys20:['zirh',0],ys22:['silah',0]};
// Kart ve kayıt satırı: yalnız gerçekten verilenler yazılır.
const kdOdulYazi=q=>[q.rw.gold?fmt(q.rw.gold)+' akçe':'',q.rw.exp?fmt(q.rw.exp)+' TP':'',q.rw.pot?'Can İksiri ×'+q.rw.pot:'',...Object.entries(q.rw.mats||{}).map(([k,n])=>esc(MATDEF[k]?.n||k)+' ×'+n),KD_GOREV_ESYA[q.id]?'<b>'+esc(kdGorevEsyaAd(q.id))+'</b>':''].filter(Boolean).join(' · ');
const kdGorevEsyaAd=id=>{const [t,a]=KD_GOREV_ESYA[id];return '+'+a+' '+KD_TUR_AD[t]};
function kdGorevEsyaVer(id){const q=KD_GOREV_ESYA[id];if(!q)return;const it=newItem(q[0],Math.min(qDef(id)?.lvl||1,KD_DUSME_LV),0);it.plus=q[1];it.r=0;if(q[0]==='silah'||q[0]==='zirh')it.gearClass=P.cls;if(q[0]==='silah'&&P.eq.silah?.yay)it.yay=1;else delete it.yay;P.inv.push(it);kdTagClassGear(P);log('Görev ödülü: '+itemName(it)+' çantanda.','#ffd27a');refreshWins();save()}
{const old=qTurn;qTurn=function(id){const y=KD_GOREV_ESYA[id]&&P.q.act[id]>=(qDef(id)?.n??1e9)&&!P.q.done.includes(id);if(y&&invFree()<1){log('Ödül eşyası için çantanda yer aç.','#ff8a70');return}old(id);if(y&&P.q.done.includes(id))kdGorevEsyaVer(id);if(qDef(id)?.yelkorStarter)renderTut()}}
{const old=renderSysBody;renderSysBody=function(){
 old();if(sysKind!=='quest'||$('#wSys').hidden)return;
 const list=$('#sysBd'),next=starterNext();
 for(const b of list.querySelectorAll('[data-qa]')){
  const q=qDef(b.dataset.qa);if(q?.yelkorStarter&&!starterPrereq(P,q.id)){b.disabled=true;b.textContent='Önceki görev gerekli'}
 }
 if(!next)return;
 const row=list.querySelector('[data-qa="'+next.id+'"],[data-qt="'+next.id+'"]')?.closest('.qr');
 if(row){row.classList.add('kd-hunt-next');list.prepend(row)}
}}
{const old=renderTut;let markup='';renderTut=function(){
 const q=starterVisible()&&starterNext();
 if(!q){if(starterVisible())starterTrack(null);TUTEL.classList.remove('kd-hunt');markup='';return old()}
 starterAl();const s=starterGuide(q),p=s.point;
 if(s.active&&q.ev==='collect'&&P.q.act[q.id]!==s.progress){
  P.q.act[q.id]=s.progress;renderQT();if(sysKind==='quest')renderSysBody();
 }
 starterTrack(s);
 const value=s.training?P.exp:s.progress,max=s.training?need(P.lvl):q.n;
 const pct=Math.min(100,Math.max(0,Math.round(value/max*100)));
 const button=s.ready?'Ödülü al':s.training?'Antrenman avına git':'Ava git';
 const title=esc(q.name),step=STARTER_QUESTS.indexOf(q)+1;
 const hint=esc(s.hint),help=s.ready?'':'Karta tıkla. Hedefe yaklaşınca avı sen başlat.';
 const h='<div class="k-tt"><span class="kd-step" title="Yelkor Avı">'+step+'. görev</span><b>'+title+'</b></div>'+
  '<div class="kd-objective">'+hint+'</div>'+
  (s.active||s.training?'<div class="kd-hunt-meter"><i style="width:'+pct+'%"></i></div>':'')+
  '<div class="kd-hunt-pay">'+(s.active?s.progress+'/'+q.n:'Sv. '+q.lvl)+' · '+kdOdulYazi(q)+'</div>'+
  (p||s.ready?(help?'<div class="kd-walk-help">'+help+'</div>':'')+'<button type="button" data-hunt-walk><i aria-hidden="true">➤</i>'+button+' <span></span></button>':'');
 TUTEL.hidden=false;TUTEL.classList.add('kd-hunt');
 if(h!==markup||(p||s.ready)&&!TUTEL.querySelector('[data-hunt-walk]')){TUTEL.innerHTML=h;markup=h}
 if(p)TUTEL.querySelector('button span').textContent='· '+Math.round(Math.hypot(p.x-P.x,p.z-P.z))+' m';
}}
window.__huntAudit=()=>({bands:HUNT_BANDS.map((b,i)=>({...b,camps:HUNT_CAMPS.filter(c=>c.band===i).length,slots:HUNT_SLOTS.filter(s=>s.band===i).length})),total:HUNT_SLOTS.length,active:HUNT_SLOTS.filter(s=>s.ent).length,camps:HUNT_CAMPS.map(c=>({id:c.id,x:c.x,z:c.z,count:c.slots.length,band:c.band})),models:[...new Set(Object.entries(YELKOR_STARTERS).filter(([id])=>STARTER_MODELS.has(id)).map(([,c])=>c.model))]});
window.__tur=t=>{const s=HUNT_SLOTS.find(s=>s.type===t);if(!s)return 'yok';P.x=s.pos[0]+4;P.z=s.pos[1]+3;P.y=gY(P.x,P.z);yaw=Math.atan2(-4,-3)+Math.PI;return t};
window.__vurus=()=>{const L=window.__vl=[],o=mobAttack;mobAttack=function(e,c,m){L.push([kdEntId(e),+now.toFixed(2),m]);return o(e,c,m)}};let kdEntN=0;const kdEntId=e=>e.kdN??=++kdEntN;
window.__ritim=()=>({on:ATK.on,s:+ATK.start.toFixed(3),h:+(ATK.hitAt-ATK.start).toFixed(3),e:+(ATK.end-ATK.start).toFixed(3),c:ATK.clip});
window.__turlar=()=>Object.entries(YELKOR_STARTERS).map(([id,c])=>[id,c.name,c.model,c.lvl,HUNT_SLOTS.filter(s=>s.type===id).length]);
window.__starterAudit=()=>({models:[...STARTER_MODELS.keys()],animals:ents.filter(e=>e.starter).map(e=>({type:e.type,x:e.x,z:e.z,hp:e.hp,passive:e.passive,clips:Object.keys(e.ch.acts)})),quests:STARTER_QUESTS.map(q=>q.id)});
