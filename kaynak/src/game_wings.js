/* Cosmetic test equipment, no combat bonus. One back-mounted skinned mesh,
   anchored from the actor's shoulder/spine frame, not a floating world object. */
const KD_WING_TYPES=[
 {id:'wings_crimson',name:'Kızıl Tutulma Kanatları',width:2.42,col:'#d96b79',energy:0xff263d,core:0xffdfca},
 {id:'wings_lightning',name:'Şimşek Kanatları',width:2.40,col:'#79bfff',energy:0x387eff,core:0xd5f7ff},
 {id:'wings_feather',name:'Göksel Tüy Kanatları',width:1.62,col:'#f2db9f',energy:0xe9f4ff,core:0xffffff}
];
TYPES.kanat={n:'Kanat',stat:'def',sl:'Kozmetik',base:[0,0,0],tiers:KD_WING_TYPES.map(w=>w.name)};SLOTS.push('kanat');
const KD_WING_RIGS=new Map(),KD_WING_READY=new Map();
function kdWingRig(g,width){
 const {geo,mat,box}=kdMeshyGeometry(g),P=geo.attributes.position;
 const s=width/Math.max(.01,box.max.x-box.min.x);geo.scale(s,s,s);geo.computeBoundingBox();
 const b=geo.boundingBox,central=[];
 for(let i=0;i<P.count;i++)if(Math.abs(P.getX(i))<width*.095)central.push(P.getY(i));
 central.sort((a,b)=>a-b);const pivot=central.length?central[Math.floor(central.length*.62)]:(b.max.y-b.min.y)*.57;
 geo.translate(0,-pivot,-b.max.z+.018);geo.computeBoundingBox();
 const root=new THREE.Bone(),left=new THREE.Bone(),right=new THREE.Bone();root.name='KDBackRoot';left.name='KDWingLeft';right.name='KDWingRight';left.position.x=.08;right.position.x=-.08;root.add(left,right);
 const idx=new Uint16Array(P.count*4),weights=new Float32Array(P.count*4);
 for(let i=0;i<P.count;i++){const x=P.getX(i),w=THREE.MathUtils.smoothstep(Math.abs(x),.055,.29);idx.set([0,x>0?1:2,0,0],i*4);weights.set([1-w,w,0,0],i*4)}
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(idx,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
 const m=new THREE.SkinnedMesh(geo,mat);m.name='KDBackWings';m.add(root);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton([root,left,right]));m.frustumCulled=false;
 const scene=new THREE.Group();scene.add(m);
 // Conservative support vertices, sampled once on the actual rig. The back
 // guard can then work even during a 180-degree animated torso turn.
 const probes=new Set();for(const side of [-1,1])for(const x of [-1,0,1])for(const y of [-1,0,1])for(const z of [-1,0,1]){
  if(!x&&!y&&!z)continue;let score=-Infinity,best=-1;
  for(let i=0;i<P.count;i++){if(P.getX(i)*side<0)continue;const q=P.getX(i)*x+P.getY(i)*y+P.getZ(i)*z;if(q>score){score=q;best=i}}
  if(best>=0)probes.add(best);
 }scene.userData.kdBackProbes=[...probes];return scene;
}
async function kdWingPreload(){return Promise.allSettled(KD_WING_TYPES.map((_,i)=>kdWingAsset(i)))}
async function kdWingAsset(tier){const w=KD_WING_TYPES[tier];if(!w)return null;if(!KD_WING_RIGS.has(tier)){const p=kdLoadMeshy(w.id).then(g=>{const rig=kdWingRig(g,w.width);KD_WING_READY.set(tier,rig);return rig});KD_WING_RIGS.set(tier,p);p.catch(()=>KD_WING_RIGS.delete(tier))}return KD_WING_RIGS.get(tier)}
function kdWingDetach(actor){if(!actor?.kdWings)return;const w=actor.kdWings;kdWingFxDispose(w);w.obj?.removeFromParent();w.obj?.getObjectByName('KDBackWings')?.skeleton.dispose();actor.kdWings=null}
function kdWingFrame(actor){
 const o=actor.obj,bone=n=>o.getObjectByName('mixamorig'+n)||o.getObjectByName(n),s=bone('Spine2')||bone('Spine1')||bone('Spine'),n=bone('Neck'),l=bone('LeftArm'),r=bone('RightArm');
 o.updateWorldMatrix(true,false);o.updateMatrixWorld(true);const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=THREE.MathUtils.clamp;
 if(!s)return {position:V(0,1.28,-.19),rotation:new THREE.Quaternion()};
 const c=o.worldToLocal(s.getWorldPosition(V())),up=n?o.worldToLocal(n.getWorldPosition(V())).sub(c).normalize():V(0,1,0);
 // Character-forward (+Z) stays authoritative. Shoulder basis can twist
 // through 180 degrees in a combo; we never inherit that unbounded yaw.
 const rawSide=l&&r?o.worldToLocal(l.getWorldPosition(V())).sub(o.worldToLocal(r.getWorldPosition(V()))).normalize():V(1,0,0);
 const pitch=clamp(Math.atan2(up.z,Math.max(.25,up.y)),-.105,.105),roll=clamp(-Math.atan2(up.x,Math.max(.25,up.y)),-.12,.12);
 const yaw=clamp(-Math.atan2(rawSide.z,Math.max(.25,Math.abs(rawSide.x))),-.045,.045);
 const rot=new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch,yaw,roll,'YXZ'));
 if(!Number.isFinite(actor.kdWingClearance)){
  const depths=[],v=V(),wc=s.getWorldPosition(V()),rootQ=o.getWorldQuaternion(new THREE.Quaternion()),front=V(0,0,1).applyQuaternion(rootQ),u=V(0,1,0).applyQuaternion(rootQ),side=V(1,0,0).applyQuaternion(rootQ);
  o.traverse(m=>{if(!m.isSkinnedMesh||m.name==='KDBackWings'||m.name==='KDWingRim')return;const attr=m.geometry.attributes.position,step=Math.max(1,Math.floor(attr.count/7000));for(let i=0;i<attr.count;i+=step){m.getVertexPosition(i,v);m.localToWorld(v);v.sub(wc);if(Math.abs(v.dot(u)-.055)<.17&&Math.abs(v.dot(side))<.23)depths.push(-v.dot(front))}});
  depths.sort((a,b)=>a-b);actor.kdWingClearance=depths.length>16?clamp(depths[Math.floor(depths.length*.94)]+.035,.16,.31):.19;
 }
 return {position:V(clamp(c.x,-.10,.10),c.y+.055,Math.min(c.z+.018,.035)-actor.kdWingClearance),rotation:rot};
}
function kdWingPose(actor,dt,movement=0){
 const w=actor?.kdWings;if(!w?.obj)return;const step=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0)),frame=kdWingFrame(actor);
 w.obj.position.copy(frame.position);w.obj.quaternion.copy(frame.rotation);w.age+=step;
 w.motion+=(THREE.MathUtils.clamp(movement,0,1)-w.motion)*(1-Math.exp(-step*5));const t=w.age,roll=.028*Math.sin(t*2.25)+w.motion*.040*Math.sin(t*7.1),fold=.035*Math.sin(t*2.25+.6)+w.motion*.072*Math.sin(t*7.1+.4);
 w.left.rotation.set(.015,fold,roll);w.right.rotation.set(.015,-fold,-roll);
 // Keep the *deformed* wings behind the actor, not just the pivot. A
 // small backward correction covers flapping, running, and spinning attacks.
 const mesh=w.obj.getObjectByName('KDBackWings'),points=w.obj.userData.kdBackProbes;
 if(mesh&&points?.length){
  // SkinnedMesh refreshes its attached inverse bind matrix in updateMatrixWorld,
  // not updateWorldMatrix. Stale world coordinates incorrectly pushed wings metres away.
  w.obj.updateMatrixWorld(true);const toRoot=new THREE.Matrix4().copy(actor.obj.matrixWorld).invert().multiply(mesh.matrixWorld),v=new THREE.Vector3();let front=-Infinity;
  for(const i of points){mesh.getVertexPosition(i,v).applyMatrix4(toRoot);front=Math.max(front,v.z)}
  const correction=Math.max(0,front+.075);w.obj.position.z-=correction;w.obj.updateMatrixWorld(true);
 }
 if(w.fx)kdWingFxTick(actor,w,step);
}
// Wing VFX are equipment-owned, with a fixed draw/vertex budget. All
// source textures remain intact; glows are additive and never cast shadows.
const KD_WING_ADD={transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:THREE.DoubleSide};
const KD_WING_FX_VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const KD_WING_RIM_VS=`
#include <common>
#include <skinning_pars_vertex>
varying vec3 vN,vV,vLocal;
void main(){
 #include <beginnormal_vertex>
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <begin_vertex>
 #include <skinning_vertex>
 vLocal=position;vec4 mv=modelViewMatrix*vec4(transformed,1.);
 vN=normalize(normalMatrix*objectNormal);vV=normalize(-mv.xyz);
 gl_Position=projectionMatrix*mv;gl_Position.z-=.00012*gl_Position.w;
}`;
const KD_WING_RIM_FS=`
varying vec3 vN,vV,vLocal;uniform vec3 uColor,uCore;uniform float uTime,uFlash,uElectric;
void main(){float rim=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.2);
 float wave=pow(.5+.5*sin(vLocal.y*7.+vLocal.x*2.4-uTime*2.6),5.);
 float crack=pow(max(0.,sin(vLocal.x*21.+vLocal.y*9.+sin(vLocal.y*19.+uTime*4.)*2.5+sin(vLocal.x*13.-uTime*2.)*1.5)),16.)*pow(.5+.5*sin(vLocal.y*8.-uTime*3.),2.);
 float strength=.055+.34*rim+.095*wave+crack*.14*uElectric;
 vec3 c=mix(uColor,uCore,clamp(rim*.55+wave*.22,0.,1.));
 gl_FragColor=vec4(mix(c,vec3(1.,.65,.16),uFlash*.8),clamp(strength+uFlash*.52,0.,.88));}`;
const KD_WING_BOLT_FS=`
varying vec2 vUv;uniform vec3 uColor,uCore;uniform float uAlpha,uTime,uSeed;
void main(){float d=abs(vUv.y-.5)*2.;float outer=exp(-d*d*5.5);
 float core=exp(-d*d*70.);float pulse=.73+.27*sin(vUv.x*20.-uTime*22.+uSeed);
 float endFade=smoothstep(0.,.065,vUv.x)*(1.-smoothstep(.92,1.,vUv.x));
 gl_FragColor=vec4(mix(uColor,uCore,core*.90),uAlpha*endFade*pulse*(outer*.47+core*.69));}`;
const KD_WING_RING_FS=`
varying vec2 vUv;uniform float uAge;
void main(){vec2 p=(vUv-.5)*2.;float r=length(p),a=atan(p.y,p.x);
 if(r>1.)discard;float t=uAge,fade=smoothstep(0.,.10,t)*(1.-smoothstep(.60,1.,t));
 float edge=exp(-pow((r-.84)/.035,2.));float inner=exp(-pow((r-.60)/.024,2.));
 float runes=exp(-pow((r-.72)/.045,2.))*pow(.5+.5*cos(a*12.-t*6.),10.);
 float wave=exp(-pow((r-(.18+.74*smoothstep(.05,.70,t)))/.07,2.));
 float glow=(edge*.7+inner*.5+runes*.65+wave*.9+max(0.,1.-r)*.12)*fade;
 gl_FragColor=vec4(mix(vec3(1.,.45,.09),vec3(1.,.92,.58),clamp(edge+wave+runes,0.,1.)),clamp(glow,0.,.95));}`;
const KD_WING_POINTS_VS=`
attribute float aSeed;uniform float uTime,uPower;varying float vTwinkle;
void main(){vec3 p=position;float t=uTime+aSeed*10.;
 p.y+=.10*sin(t*1.3);p.z+=.075*cos(t*1.8);p.x+=.055*sin(t*2.1);
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
 vTwinkle=pow(.5+.5*sin(t*2.7),2.)*.75+.25;
 gl_PointSize=clamp((3.5+5.5*vTwinkle+5.*uPower)*34./max(1.,-mv.z),1.5,19.);}`;
const KD_WING_POINTS_FS=`
uniform vec3 uColor,uCore;uniform float uOpacity;varying float vTwinkle;
void main(){vec2 p=abs(gl_PointCoord-.5)*2.;float r=length(p);if(r>1.)discard;
 float star=exp(-min(p.x,p.y)*18.)*pow(max(0.,1.-max(p.x,p.y)),2.);
 float soft=exp(-r*r*5.),core=exp(-r*r*40.);
 gl_FragColor=vec4(mix(uColor,uCore,core+star*.4),(.36*soft+.47*star+.55*core)*vTwinkle*uOpacity);}`;
function kdWingFXMat(vs,fs,uniforms){return new THREE.ShaderMaterial({...KD_WING_ADD,vertexShader:vs,fragmentShader:fs,uniforms})}
const kdWingUniforms=w=>({uColor:{value:new THREE.Color(w.energy)},uCore:{value:new THREE.Color(w.core)},uTime:{value:0}});
const KD_WING_ICON_MAP=new Map();let kdWingGlowMap=null;
function kdWingIconMap(tier){
 if(typeof document==='undefined')return null;
 if(!KD_WING_ICON_MAP.has(tier)){const tex=new THREE.TextureLoader().load('assets/meshy/wing_icon_'+tier+'.png');tex.colorSpace=THREE.SRGBColorSpace;KD_WING_ICON_MAP.set(tier,tex)}
 return KD_WING_ICON_MAP.get(tier)
}
function kdWingGlowTexture(){
 if(kdWingGlowMap)return kdWingGlowMap;
 const n=64,buf=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=Math.hypot((x+.5)/n*2-1,(y+.5)/n*2-1),a=Math.max(0,Math.exp(-r*r*4.8)-.01)*Math.max(0,1-r*r);const i=(y*n+x)*4;buf.set([255,255,255,Math.round(a*255)],i)}
 kdWingGlowMap=new THREE.DataTexture(buf,n,n);kdWingGlowMap.needsUpdate=true;return kdWingGlowMap;
}
// Trace upper and lower rows on the actual GLB silhouette, then parent each
// electric ribbon and sparkle cluster to its respective wing bone.
function kdWingTrace(mesh,side,bone){
 const p=mesh.geometry.attributes.position,box=mesh.geometry.boundingBox,half=Math.max(Math.abs(box.min.x),Math.abs(box.max.x)),bins=11,paths=[[],[]];
 for(let k=0;k<bins;k++){
  const goal=half*(.22+.74*k/(bins-1)),rad=half*.09;let hi=null,low=null,nearest=null,best=Infinity;
  for(let i=0;i<p.count;i++){const x=side*p.getX(i);if(x<half*.12)continue;const d=Math.abs(x-goal);if(d<best){nearest=i;best=d}if(d>rad)continue;const y=p.getY(i);if(hi===null||y>p.getY(hi))hi=i;if(low===null||y<p.getY(low))low=i}
  for(let j=0;j<2;j++){const i=(j?low:hi)??nearest;if(i!==null){const v=new THREE.Vector3().fromBufferAttribute(p,i).sub(bone.position);v.z-=.025;paths[j].push(v)}}
 }return paths
}
function kdWingRibbon(path,palette,seed){
 const n=path.length,geo=new THREE.BufferGeometry(),pos=new Float32Array(n*6),uv=[],idx=[];
 for(let i=0;i<n;i++){uv.push(i/(n-1),0,i/(n-1),1);if(i<n-1){const j=i*2;idx.push(j,j+1,j+2,j+1,j+3,j+2)}}
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);
 const m=new THREE.Mesh(geo,kdWingFXMat(KD_WING_FX_VS,KD_WING_BOLT_FS,{...kdWingUniforms(palette),uAlpha:{value:.72},uSeed:{value:seed}}));m.frustumCulled=false;m.renderOrder=7;
 return {m,path,seed};
}
function kdWingRibbonTick(b,t,power){
 const {m,path,seed}=b,a=m.geometry.attributes.position;
 // A traveling, smoothly varying zigzag rather than rapid strobing.
 for(let i=0;i<path.length;i++){const v=path[i],u=i/(path.length-1),gate=Math.sin(u*Math.PI),y=v.y+Math.sin(i*8.31+seed+t*11)*.060*gate,z=v.z+Math.sin(i*5.7+t*4+seed)*.035;
  const width=.032+.014*Math.sin(i*2.9+t*5+seed)**2+.023*power;
  a.setXYZ(i*2,v.x,y-width,z);a.setXYZ(i*2+1,v.x,y+width,z);
 }a.needsUpdate=true;m.material.uniforms.uTime.value=t;m.material.uniforms.uAlpha.value=.62+.24*Math.sin(t*2.4+seed)**2+.12*power;
}
function kdWingEquipFx(actor,w,icon=kdWingIconMap(w.tier)){
 const g=new THREE.Group(),gold=0xffcc68,ringMat=kdWingFXMat(KD_WING_FX_VS,KD_WING_RING_FS,{uAge:{value:0}}),ring=new THREE.Mesh(new THREE.PlaneGeometry(3.9,3.9),ringMat);
 ring.rotation.x=-Math.PI/2;ring.position.y=.07;ring.renderOrder=5;g.add(ring);
 const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:kdWingGlowTexture(),color:gold,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
 const glyph=new THREE.Sprite(new THREE.SpriteMaterial({map:icon,color:0xffe2a0,transparent:true,depthWrite:false,toneMapped:false}));if(!icon)glyph.visible=false;
 halo.material.opacity=0;glyph.material.opacity=0;halo.scale.set(1.30,1.30,1);glyph.scale.set(.90,.90,1);halo.renderOrder=8;glyph.renderOrder=9;g.add(halo,glyph);
 const p=KD_WING_TYPES[w.tier],n=25,pts=[],seed=[];for(let i=0;i<n;i++){const a=i*2.39996,r=.48+(i%5)*.18;pts.push(Math.cos(a)*r,.14+(i%7)*.29,Math.sin(a)*r);seed.push(i/n)}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));geo.setAttribute('aSeed',new THREE.Float32BufferAttribute(seed,1));
 const sparks=new THREE.Points(geo,kdWingFXMat(KD_WING_POINTS_VS,KD_WING_POINTS_FS,{uColor:{value:new THREE.Color(gold)},uCore:{value:new THREE.Color(0xfff8cf)},uTime:{value:0},uPower:{value:1},uOpacity:{value:0}}));sparks.frustumCulled=false;g.add(sparks);actor.obj.add(g);
 const height=actor.obj.userData.kdPickBounds?.[4]||2.1;
 return {g,ring,halo,glyph,sparks,age:0,height,life:1.65};
}
function kdWingFreeEquip(e){if(!e)return;e.g.removeFromParent();e.g.traverse(o=>{if(!o.isSprite)o.geometry?.dispose();o.material?.dispose()})}
function kdWingFxAttach(actor,w,burst=false){
 const palette=KD_WING_TYPES[w.tier],mesh=w.obj.getObjectByName('KDBackWings');if(!mesh)return;
 // Clone the original PBR material for reversible emissive color, with
 // authored albedo, normals and metallic/roughness maps intact.
 const original=mesh.material,material=original.clone();mesh.material=material;
 if(material.emissive){material.emissive.set(palette.energy);material.emissiveMap=material.map||null;material.emissiveIntensity=.24}
 const rimMat=kdWingFXMat(KD_WING_RIM_VS,KD_WING_RIM_FS,{...kdWingUniforms(palette),uFlash:{value:0},uElectric:{value:w.tier===2?0:1}});
 const rim=new THREE.SkinnedMesh(mesh.geometry,rimMat);rim.name='KDWingRim';rim.bind(mesh.skeleton,mesh.bindMatrix);rim.frustumCulled=false;rim.renderOrder=6;mesh.add(rim);
 const fx=w.fx={mesh,material,original,rim,bolts:[],stars:[],equip:null};
 for(const [side,bone] of [[1,w.left],[-1,w.right]]){
  const paths=kdWingTrace(mesh,side,bone);
  // Outer straight electric ribbons retired. The mesh rim and inner glints keep the original light.
  const points=[],seeds=[];for(let i=0;i<paths.length;i++)for(let k=0;k<paths[i].length;k+=2){const p=paths[i][k];points.push(p.x,p.y,p.z-.04);seeds.push((k*.17+i*.41+side*.26)%1)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));geo.setAttribute('aSeed',new THREE.Float32BufferAttribute(seeds,1));
  const stars=new THREE.Points(geo,kdWingFXMat(KD_WING_POINTS_VS,KD_WING_POINTS_FS,{...kdWingUniforms(palette),uPower:{value:0},uOpacity:{value:1}}));stars.frustumCulled=false;stars.renderOrder=8;bone.add(stars);fx.stars.push(stars);
 }
 if(burst){fx.equip=kdWingEquipFx(actor,w);if(typeof kdImpactKick==='function')kdImpactKick('wingEquip');
  if(typeof lightBurst==='function'){const p=actor.obj.getWorldPosition(new THREE.Vector3());lightBurst(p.x,p.y+1.4,p.z,0xffcf71,9,.30)}
 }
 kdWingFxTick(actor,w,0);
}
function kdWingFxTick(actor,w,dt){
 const fx=w.fx;if(!fx)return;const t=w.age,p=KD_WING_TYPES[w.tier];let flash=0;
 if(fx.equip){const e=fx.equip;e.age+=dt;const k=Math.min(1,e.age/e.life),fade=THREE.MathUtils.smoothstep(k,0,.12)*(1-THREE.MathUtils.smoothstep(k,.55,1));flash=Math.sin(Math.PI*Math.min(1,k*1.24))**2;
  e.ring.material.uniforms.uAge.value=k;e.ring.scale.setScalar(.56+.56*THREE.MathUtils.smoothstep(k,0,.72));e.glyph.position.set(0,e.height+.64+.32*k,0);e.halo.position.copy(e.glyph.position);
  e.halo.material.opacity=fade*.88;e.glyph.material.opacity=fade;e.glyph.scale.set(.76+.24*fade,.76+.24*fade,1);e.halo.scale.set(1.1+.45*fade,1.1+.45*fade,1);e.sparks.material.uniforms.uTime.value=t;e.sparks.material.uniforms.uPower.value=fade;e.sparks.material.uniforms.uOpacity.value=fade;e.sparks.visible=k<1;
  if(k>=1){kdWingFreeEquip(e);fx.equip=null}
 }
 const c=new THREE.Color(p.energy).lerp(new THREE.Color(0xffc35a),flash*.86);
 if(fx.material.emissive){fx.material.emissive.copy(c);fx.material.emissiveIntensity=(w.tier===2?.29:.20)+.08*Math.sin(t*2.5)**2+flash*.95}
 fx.rim.material.uniforms.uTime.value=t;fx.rim.material.uniforms.uFlash.value=flash;
 for(const b of fx.bolts)kdWingRibbonTick(b,t,flash);
 for(const s of fx.stars){s.material.uniforms.uTime.value=t;s.material.uniforms.uPower.value=flash;s.material.uniforms.uColor.value.copy(c)}
}
function kdWingFxDispose(w){
 const f=w?.fx;if(!f)return;kdWingFreeEquip(f.equip);f.rim.removeFromParent();f.rim.material.dispose();f.mesh.material=f.original;f.material.dispose();
 for(const o of [...f.bolts.map(b=>b.m),...f.stars]){o.removeFromParent();o.geometry.dispose();o.material.dispose()}
 w.fx=null;
}
let kdWingSeq=0,kdWingWanted=null;
function kdWingMountNow(actor,key,g,burst){
 if(!g||!actor||P.eq?.kanat?.tier!==key||me!==actor)return false;
 const obj=SkeletonUtils.clone(g);actor.obj.add(obj);
 const w=actor.kdWings={tier:key,obj,left:obj.getObjectByName('KDWingLeft'),right:obj.getObjectByName('KDWingRight'),age:0,motion:0};
 kdWingPose(actor,0,0);kdWingFxAttach(actor,w,burst);return true;
}
function kdSyncWings(dt){
 const actor=me,tier=P.eq?.kanat?.tier,valid=actor&&Number.isInteger(tier)&&KD_WING_TYPES[tier],key=valid?tier:null;
 if(!actor){kdWingWanted=null;return}
 const seen=actor.kdWingSeen!==undefined,changed=seen&&actor.kdWingSeen!==key;actor.kdWingSeen=key;
 if(actor.kdWings?.tier!==key){
  if(actor.kdWings)kdWingDetach(actor);
  if(key!==null&&(kdWingWanted?.actor!==actor||kdWingWanted.tier!==key)){
   const seq=++kdWingSeq;kdWingWanted={actor,tier:key,burst:changed};const ready=KD_WING_READY.get(key);
   if(ready){kdWingMountNow(actor,key,ready,changed)}
   else kdWingAsset(key).then(g=>{if(seq!==kdWingSeq||me!==actor||P.eq?.kanat?.tier!==key)return;kdWingMountNow(actor,key,g,kdWingWanted?.burst)}).catch(e=>{if(seq===kdWingSeq){log('Kanat modeli yüklenemedi.','#ff8a70');console.warn(e)}})
  }else if(key===null&&kdWingWanted){kdWingWanted=null;++kdWingSeq}
 }
 if(actor.kdWings)kdWingPose(actor,dt,moving?1:0)
}
{const old=update;update=function(dt){old(dt);kdSyncWings(dt)}}
{const old=equipSel;equipSel=function(){const prev=P.eq?.kanat;const r=old();if(prev!==P.eq?.kanat&&me)kdSyncWings(0);return r}}
{const old=setPlayerClass;setPlayerClass=async function(c){++kdWingSeq;kdWingWanted=null;kdWingDetach(me);const result=await old(c);kdSyncWings(0);return result}}
{const old=backToSelect;backToSelect=function(){++kdWingSeq;kdWingWanted=null;kdWingDetach(me);return old()}}
