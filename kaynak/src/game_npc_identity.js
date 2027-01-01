/* Original Yelkor character identities. Existing licensed, rigged models are
   combined with bespoke cloth colorways, fitted accessories and natural scale. */
const NPC_ROLES={
 muhtar:{model:'man',h:1.73,width:1.03,cloth:'#435747',trim:'#aa8750',hair:'#dbd6c8',cape:true,pouch:true},
 demirci:{model:'man',h:1.82,width:1.15,cloth:'#4a4b44',trim:'#4b301d',hair:'#554539',apron:true,hammer:true},
 tuccar:{model:'man',h:1.70,width:1.07,cloth:'#8c5638',trim:'#98733b',hair:'#453b30',cape:true,pouch:true},
 depocu:{model:'man',h:1.75,width:1.13,cloth:'#3f5364',trim:'#6b5137',hair:'#6b665b',pouch:true},
 simyaci:{model:'woman',h:1.68,width:.98,cloth:'#355d4b',trim:'#919356',pouch:true,bottle:true},
 silahci:{model:'knight',h:1.80,width:1.02,cloth:'#6b6050',sword:true},
 zirhci:{model:'armorer',h:1.72,width:1.04,cloth:'#625e4b',pouch:true},
 ustasi:{model:'master',h:1.78,width:.98,cloth:'#555a61'},
 seyis0:{model:'woman',h:1.70,width:1.04,cloth:'#766041',trim:'#584d37',apron:true,pouch:true},
 terbiye:{model:'woman',h:1.71,width:.99,cloth:'#65584d',trim:'#9d7546',pouch:true},
 bekci:{model:'knight',h:1.84,width:1.05,cloth:'#6f5a43',sword:true},
 kule_bekci:{model:'knight',h:1.84,width:1.05,cloth:'#6f5a43',sword:true},
 terzi:{model:'woman',h:1.71,width:.98,cloth:'#6b2430',trim:'#b08a48',cape:true,pouch:true},
 ocak_ciragi:{model:'man',h:1.59,width:.94,cloth:'#7a6850',trim:'#563d26',hair:'#40352c',apron:true},
 guard:{model:'knight',h:1.86,width:1.02,cloth:'#74443a'},
 fallback:{model:'man',h:1.70,width:1,cloth:'#74624d',trim:'#5e5546'}
};
const npcRole=n=>NPC_ROLES[n.id]||NPC_ROLES[n.guard?'guard':'fallback'];
const NPC_VARIANTS=new Map();
const NPC_FABRICS=new Map();
// Preserve skin, original UV details, cloth seams, and normal maps. Recolor
// only the clothing islands of the two existing peasant texture atlases.
function npcTintPixels(data,w,h,role){
 const col=new THREE.Color(role.cloth),trim=new THREE.Color(role.trim||role.cloth),hair=role.hair?new THREE.Color(role.hair):null;
 // Canvas pixels are sRGB. Color objects use linear color internally.
 const srgb=c=>c.clone().convertLinearToSRGB(),cl=srgb(col),tr=srgb(trim),hr=hair?srgb(hair):null;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,u=x/w,v=y/h,r=data[i],g=data[i+1],b=data[i+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b),lum=.30*r+.59*g+.11*b;
  if(data[i+3]<30||hi>246&&lo>237)continue;
  let target=null,str=.66;
  if(role.model==='man'){
   if(u<.355&&(v<.66||v>.68&&u<.45))target=v>.19&&v<.49?tr:cl;
   if(u<.46&&v>.69)target=cl;
   if(u>.33&&u<.60&&v<.37)target=tr;
   // The elder's white hair/beard becomes naturally darker for working residents.
   if(hr&&u>.32&&u<.78&&v>.38&&v<.72&&hi-lo<46&&lum>85){target=hr;str=.77}
  }else if(role.model==='woman'){
   if(u<.73&&v>.52)target=cl;
   if(u<.21&&v<.37)target=cl;
   if(u>.31&&u<.64&&v<.10)target=cl;
   if(u>.12&&u<.62&&v>.425&&v<.55&&b>r*.8)target=tr;
   if(u>.35&&u<.58&&v>.27&&v<.375&&lum<125)target=tr;
  }
  if(!target)continue;
  const shade=Math.min(1.35,.36+lum/150),detail=(lum-112)*.16;
  data[i]=Math.max(0,Math.min(255,r*(1-str)+(target.r*255*shade+detail)*str));
  data[i+1]=Math.max(0,Math.min(255,g*(1-str)+(target.g*255*shade+detail)*str));
  data[i+2]=Math.max(0,Math.min(255,b*(1-str)+(target.b*255*shade+detail)*str));
 }
}
function npcRoleTexture(map,role){
 if(!map?.image||!['man','woman'].includes(role.model))return map;
 const key=role.model+'|'+role.cloth+'|'+role.trim+'|'+role.hair;if(NPC_VARIANTS.has(key))return NPC_VARIANTS.get(key);
 const c=document.createElement('canvas'),w=Math.min(1024,map.image.width||768),h=Math.min(1024,map.image.height||768);c.width=w;c.height=h;const cx=c.getContext('2d',{willReadFrequently:true});
 try{cx.drawImage(map.image,0,0,w,h);const img=cx.getImageData(0,0,w,h);npcTintPixels(img.data,w,h,role);cx.putImageData(img,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=map.colorSpace;t.flipY=map.flipY;t.wrapS=map.wrapS;t.wrapT=map.wrapT;t.anisotropy=map.anisotropy;t.needsUpdate=true;NPC_VARIANTS.set(key,t);return t}catch(e){console.warn('NPC costume texture unavailable',e);return map}
}
function npcFabric(color,leather=false){
 const key=color+'|'+leather;if(NPC_FABRICS.has(key))return NPC_FABRICS.get(key);
 const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d'),img=ctx.createImageData(128,128);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){const i=(y*128+x)*4;const grain=hash(x,y)*24, weave=leather?Math.sin(x*.83+y*.62)*7:((x%3===0?9:-3)+(y%3===0?9:-3));const v=175+grain+weave;img.data.set([v,v,v,255],i)}
 ctx.putImageData(img,0,0);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
 const m=reg(new THREE.MeshStandardMaterial({color,map:tex,roughness:leather?.83:.96,metalness:0,side:THREE.DoubleSide}));NPC_FABRICS.set(key,m);return m
}
function npcBone(root,part){let out=null;root.traverse(o=>{if(!out&&o.isBone&&o.name.endsWith(part))out=o});return out}
function npcMount(ch,mesh,bone){ch.obj.add(mesh);ch.obj.updateMatrixWorld(true);if(bone)bone.attach(mesh);return mesh}
// Shaped, gently pleated wearable garments rather than flat floating rectangles.
function npcGarment(ch,h,role,apron){
 const hip=npcBone(ch.obj,'Hips'),spine=npcBone(ch.obj,'Spine2')||hip;
 const pivot=(hip||spine)?.getWorldPosition(new THREE.Vector3())||new THREE.Vector3(0,h*.5,0);
 const pts=[],uv=[],idx=[],rows=14,cols=18,dir=apron?1:-1;
 for(let i=0;i<=rows;i++){const t=i/rows,y=h*(apron?.66-.39*t:.79-.49*t);const half=h*(apron?.115+.055*t:.165+.04*t);
  for(let j=0;j<=cols;j++){const u=j/cols,s=u*2-1,x=s*half,z=pivot.z+dir*h*((apron?.115:.115)+.018*t+(.014+.012*t)*Math.cos(s*8)+.017*(1-s*s));pts.push(x,y,z);uv.push(u*1.8,t*1.8)}
 }
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j;idx.push(a,a+1,a+cols+1,a+1,a+cols+2,a+cols+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const m=new THREE.Mesh(g,npcFabric(apron?role.trim:role.cloth,apron));m.name=apron?'FittedLeatherApron':'PleatedTravellingCloak';m.castShadow=false;m.receiveShadow=true;npcMount(ch,m,spine);
 // The apron has two fitted shoulder ties so it reads as worn, not floating.
 if(apron){for(const side of [-1,1]){const g=new THREE.BoxGeometry(h*.025,h*.16,h*.014),tie=new THREE.Mesh(g,npcFabric(role.trim,true));tie.name='ApronShoulderTie';tie.position.set(side*h*.095,h*.735,pivot.z+h*.11);tie.rotation.z=-side*.18;npcMount(ch,tie,spine)}}
}
function npcPouch(ch,h,role){
 const hip=npcBone(ch.obj,'Hips'),p=hip?.getWorldPosition(new THREE.Vector3())||new THREE.Vector3(0,h*.48,0);
 const g=new THREE.LatheGeometry([[0,0],[.69,.04],[.93,.31],[.95,.57],[.73,.83],[.49,.93],[.48,1]].map(([r,y])=>new THREE.Vector2(r*h*.065,y*h*.12)),16);
 const bag=new THREE.Mesh(g,npcFabric('#654b32',true));bag.name='LeatherPouch';bag.position.set(h*.156,p.y-h*.1,p.z+h*.055);bag.scale.z=.67;npcMount(ch,bag,hip);
 if(role.bottle){const glass=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.67,.02],[.9,.16],[.96,.36],[.75,.63],[.3,.77],[.26,.98],[.38,1]].map(([r,y])=>new THREE.Vector2(r*h*.035,y*h*.125)),14),reg(new THREE.MeshStandardMaterial({color:0x337c64,roughness:.24,metalness:.15})));glass.name='AlchemistGreenVial';glass.position.set(-h*.16,p.y-h*.075,p.z+h*.08);npcMount(ch,glass,hip)}
}
function npcHeld(ch,weapon,len){
 if(!weapon)return;const b=npcBone(ch.obj,'RightHand');if(!b)return;
 const m=weapon.clone(true);m.name=len<.65?'ForgeHammer':'MerchantSword';m.position.copy(b.getWorldPosition(new THREE.Vector3()));
 const d=new THREE.Vector3(0,.9,.35).normalize();m.quaternion.setFromUnitVectors(weapon.userData.axis,d);m.scale.setScalar(len/Math.max(.01,weapon.userData.len));npcMount(ch,m,b);
}
function npcVisibleBounds(root){const b=new THREE.Box3();root.updateMatrixWorld(true);root.traverse(o=>{if(o.isMesh&&o.visible)b.expandByObject(o,true)});return b}
/* User-supplied Meshy villagers already have a finished pose and outfit.
   A minimal stand-in-place breathing rig keeps feet fixed, face rigid, and
   hands/accessories in their authored pose. No humanoid gait retargeting. */
const KD_NPC_MODELS=Object.freeze({
 muhtar:'npc_chronicler',seyis0:'npc_peasant',ustasi:'npc_grey',
 depocu:'npc_wayfarer',demirci:'npc_wastelands',tuccar:'npc_slavic',
 silahci:'npc_darksteel',zirhci:'npc_ironclad',simyaci:'npc_winged',
 terbiye:'npc_desert',bekci:'npc_crimson',kule_bekci:'npc_crimson',ocak_ciragi:'npc_embersteel',
 muhafiz0:'npc_armour_knight',muhafiz1:'npc_nomadic',muhafiz2:'npc_armour_knight',muhafiz3:'npc_nomadic',
 sk_g1:'npc_dark_knight',sk_g2:'npc_dark_knight',sk_g3:'npc_armour_knight',sk_g4:'npc_armour_knight',
 zn_kael:'npc_crimson',zn_kael2:'npc_crimson',cayci:'npc_green'
});
const KD_NPC_READY=new Map();
function kdVillageNpcRig(g,id){
 const root=g.scene;root.updateMatrixWorld(true);
 const meshes=[];root.traverse(o=>{if(o.isMesh)meshes.push(o)});
 if(meshes.length!==1||meshes[0].isSkinnedMesh)throw Error('Unexpected villager geometry: '+id);
 const source=meshes[0],geo=source.geometry.clone();geo.applyMatrix4(source.matrixWorld);geo.computeBoundingBox();
 const b=geo.boundingBox,h=b.max.y-b.min.y;
 if(!Number.isFinite(h)||h<.01)throw Error('Invalid villager bounds: '+id);
 // Original +Z-facing stance and proportions. Normalize ground, not width.
 geo.translate(-(b.min.x+b.max.x)*.5,-b.min.y,-(b.min.z+b.max.z)*.5);
 geo.scale(1/h,1/h,1/h);geo.computeBoundingBox();geo.computeBoundingSphere();
 // Relax the arms on source A/T poses, leaving the face and clothing below the waist untouched.
 const pose={npc_wayfarer:[.117,.775,.80],npc_slavic:[.126,.78,.54],npc_embersteel:[.12,.80,1.38],npc_dark_knight:[.135,.79,.30],npc_armour_knight:[.135,.79,.20]}[id];
 if(pose){
  const p=geo.attributes.position,[sx,sy,tilt]=pose;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),dx=Math.abs(x)-sx,dy=p.getY(i)-sy;
   // Şövalyelerin sırtındaki kılıç kabzası omuzun üstündedir; kolla birlikte eğilmez.
   const a=tilt*THREE.MathUtils.smoothstep(dx,-.027,.039)*THREE.MathUtils.smoothstep(dy,-.38,-.26)*(id.endsWith('_knight')?1-THREE.MathUtils.smoothstep(dy,.01,.05):1);
   if(!a)continue;
   p.setXY(i,Math.sign(x)*(sx+dx*Math.cos(a)+dy*Math.sin(a)),sy+dy*Math.cos(a)-dx*Math.sin(a));
  }
  geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
 }
 const pos=geo.attributes.position,si=new Uint16Array(pos.count*4),sw=new Float32Array(pos.count*4);
 for(let i=0;i<pos.count;i++){
   let u=THREE.MathUtils.clamp((pos.getY(i)-.45)/.31,0,1);u=u*u*(3-2*u);
   // Baş boynun üstünden döner; omuz, asa ve kapüşon kenarı gövdede kalır.
   const b=THREE.MathUtils.smoothstep(pos.getY(i),.79,.855)*(1-THREE.MathUtils.smoothstep(Math.abs(pos.getX(i)),.085,.13));
   si[i*4]=0;si[i*4+1]=1;si[i*4+2]=2;sw[i*4]=1-u;sw[i*4+1]=u*(1-b);sw[i*4+2]=u*b;
 }
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));
 const base=new THREE.Bone();base.name='KD_NPC_Base';
 const chest=new THREE.Bone();chest.name='KD_NPC_Chest';chest.position.set(0,.54,0);base.add(chest);
 const bas=new THREE.Bone();bas.name='KD_NPC_Head';bas.position.set(0,.30,0);chest.add(bas);
 const bones=[base,chest,bas],walk=[];
 if(id==='npc_dark_knight'){
  const times=Array.from({length:33},(_,i)=>i*.8/32);
  for(const side of [-1,1]){
   const hip=new THREE.Bone(),knee=new THREE.Bone();
   hip.name='PatrolHip'+bones.length;knee.name='PatrolKnee'+bones.length;
   hip.position.set(.08*side,.49,0);knee.position.y=-.245;base.add(hip);hip.add(knee);
   const index=bones.length;bones.push(hip,knee);
   for(let i=0;i<pos.count;i++){
    const y=pos.getY(i),x=pos.getX(i);
    if(side*x<0||y>.54)continue;
    const w=(1-THREE.MathUtils.smoothstep(y,.35,.54))*(1-THREE.MathUtils.smoothstep(Math.abs(x),.15,.21));
    const bend=1-THREE.MathUtils.smoothstep(y,.19,.30);
    si.set([0,index,index+1,1],4*i);sw.set([1-w,w*(1-bend),w*bend,0],4*i)
   }
   for(const bone of [hip,knee]){
    const values=times.flatMap(t=>{
     const cycle=t/.8*Math.PI*2,flex=.49*Math.max(0,-side*Math.sin(cycle))**2;
     const angle=bone===hip?-.36*side*Math.cos(cycle)-flex*.56:flex;
     return new THREE.Quaternion().setFromEuler(new THREE.Euler(angle,0,0)).toArray()
    });
    walk.push(new THREE.QuaternionKeyframeTrack(bone.name+'.quaternion',times,values))
   }
  }
  geo.attributes.skinIndex.array.set(si);geo.attributes.skinWeight.array.set(sw);
  walk.push(new THREE.VectorKeyframeTrack('KD_NPC_Base.position',times,times.flatMap(t=>[0,-.030*Math.cos(t/.8*Math.PI*2)**2,0])))
 }
 const mesh=new THREE.SkinnedMesh(geo,source.material);mesh.name=id;mesh.add(base);mesh.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));mesh.frustumCulled=false;
 const scene=new THREE.Group();scene.add(mesh);
 // Bekleme: nefes, ağırlığın bir bacaktan ötekine geçmesi ve başın iki yana bakması. Ayaklar yerinde kalır.
 const glance=id.length%2?1:-1,D=12,times=Array.from({length:49},(_,i)=>D*i/48),TAU=Math.PI*2,sm=THREE.MathUtils.smoothstep,cp=[],cq=[],hq=[],eu=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z)).toArray();
 for(const t of times){const u=t/D,nefes=Math.sin(u*TAU*3),kay=Math.sin(u*TAU),l=sm(u,.10,.18)*(1-sm(u,.34,.44)),r=sm(u,.56,.66)*(1-sm(u,.80,.92));
  cp.push(.006*kay,.54+.0022*nefes,0);cq.push(...eu(-.006*nefes,.035*(l-r),-.012*kay));hq.push(...eu(.009*nefes+.03*(l+r)+.046*sm(u,.42,.47)*(1-sm(u,.47,.52)),glance*(.24*l-.28*r),.012*kay+.02*(l-r)))}
 const idle=new THREE.AnimationClip('idle',D,[
   new THREE.VectorKeyframeTrack('KD_NPC_Chest.position',times,cp),
   new THREE.QuaternionKeyframeTrack('KD_NPC_Chest.quaternion',times,cq),
   new THREE.QuaternionKeyframeTrack('KD_NPC_Head.quaternion',times,hq)
 ]);
 return {scene,animations:walk.length?[idle,new THREE.AnimationClip('walk',.8,walk)]:[idle]};
}
async function kdLoadVillageNpcs(){
 await Promise.all([...new Set(Object.values(KD_NPC_MODELS))].map(async id=>{
   try{const g=kdVillageNpcRig(await kdLoadMeshy(id),id);if(typeof buildCharLOD==='function')await buildCharLOD(g.scene);KD_NPC_READY.set(id,g)}
   catch(e){console.warn('Yelkor villager fallback',id,e)}
 }));
}
function kdNpcAuthenticAppearance(n,role){
 const id=KD_NPC_MODELS[n.id]||(n.guard?'npc_dark_knight':''),g=KD_NPC_READY.get(id);if(!g)return null;
 // Kaş çizgisi modelin normalize edilmiş yüzünden alınır. Miğferlerde uygulanmaz.
 const brow={muhtar:.944,depocu:.919,tuccar:.917}[n.id];
 const clock=n.face={value:0};
 const ch=makeChar(g,role.h,m=>{
  const k=m.clone();k.roughness=Math.max(.62,k.roughness||0);k.envMapIntensity=.52;
  if(k.map)k.map.anisotropy=Math.min(8,typeof ANISO==='number'?ANISO:4);
  if(brow&&k.map){
   k.customProgramCacheKey=()=> 'yelkor-expression-215';
   k.onBeforeCompile=sh=>{
    sh.uniforms.kdTime=clock;sh.uniforms.kdBrow={value:brow};
    sh.vertexShader='uniform float kdTime,kdBrow;varying float vKdNpcBrowMask;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     vec2 q=vec2(abs(position.x)-.016,position.y-kdBrow);
     vKdNpcBrowMask=(1.-smoothstep(.022,.053,length(q)))*smoothstep(-.01,.026,position.z);
     float arch=exp(-dot(q*vec2(62.,115.),q*vec2(62.,115.)));
     transformed.y+=.0026*vKdNpcBrowMask*arch*sin(kdTime*2.1)*(.5+.5*sin(kdTime*.87+position.x*36.));`);
    sh.fragmentShader='varying float vKdNpcBrowMask;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     #ifdef USE_MAP
      vec3 detail=diffuseColor.rgb-texture2D(map,vMapUv,1.25).rgb*diffuse;
      diffuseColor.rgb=max(vec3(0.),diffuseColor.rgb+vKdNpcBrowMask*(.31*detail+vec3(.015,.007,.004)));
     #endif`)
   }
  }
  return reg(k)
 });
 n.lookHeight=role.h*KCH_S+.18;n.identity=id;n.idleRate=.85+hash(n.id.length,n.id.charCodeAt(0))*.24;
 return ch;
}
function npcAppearance(n){
 const role=npcRole(n),authored=kdNpcAuthenticAppearance(n,role);if(authored)return authored;
 const actual=NPCM[role.model]?role.model:NPCM.man?'man':'warrior',g=NPCM[actual]||WAR;
 const ch=makeChar(g,role.h,m=>{const k=m.clone();k.metalness=Math.min(k.metalness||0,.18);k.roughness=Math.max(k.roughness||0,.63);if(k.map)k.map=npcRoleTexture(k.map,role);return reg(k)});
 // Only remove visible weapon pieces identified by meaningful names. Never
 // guess by geometry size (which used to accidentally hide clothing meshes).
 ch.obj.traverse(o=>{if(o.isMesh&&/bow|arrow|sword|shield|sheath/i.test(o.name))o.visible=false});
 // A hidden bow or sword must not shrink the visible person's body.
 const root=ch.obj.children[0],want=role.h*KCH_S,bounds=npcVisibleBounds(ch.obj),ratio=want/Math.max(.01,bounds.max.y-bounds.min.y);
 if(Number.isFinite(ratio)&&ratio>.4&&ratio<2.5){root.scale.multiplyScalar(ratio);root.position.y*=ratio;const corrected=npcVisibleBounds(ch.obj);root.position.y-=corrected.min.y;}
 const height=npcVisibleBounds(ch.obj).getSize(new THREE.Vector3()).y;
 if(role.cape)npcGarment(ch,height,role,false);if(role.apron)npcGarment(ch,height,role,true);if(role.pouch)npcPouch(ch,height,role);
 if(role.hammer)npcHeld(ch,WPN[2],.49);if(role.sword)npcHeld(ch,WPN[0],.72);
 ch.obj.scale.x=role.width;ch.obj.scale.z=Math.sqrt(role.width);n.lookHeight=height+.18;n.identity=actual;
 // Unique stationary idle speed and phase, while patrol animation stays intact.
 n.idleRate=.83+(hash(n.id.length,n.id.charCodeAt(0))*.30);
 return ch;
}
window.__npcIdentityAudit=()=>NPCS.filter(n=>n.an).map(n=>({id:n.id,name:n.n,model:n.identity,lookHeight:n.lookHeight,position:[n.x,n.z],role:npcRole(n),outfit:n.an.c.obj.children.length,accessories:(()=>{const a=[];n.an.c.obj.traverse(o=>{if(/FittedLeatherApron|PleatedTravellingCloak|LeatherPouch|AlchemistGreenVial|ForgeHammer|MerchantSword/.test(o.name))a.push(o.name)});return a})()}));
