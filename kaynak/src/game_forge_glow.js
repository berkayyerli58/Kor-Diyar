/* +7, +8, +9 silah: silahı saran ışık yoktur. Renk canlanması game_gear.js'tedir; burada ağzın üzerinde
   yerinde çakıp sönen silah tonunda seyrek yıldızlar çizilir. Asa başlığı kısa ark ve kor kullanır. Güçlendirme alevi ayrıdır. */
// 263: yıldız sayısı, boyu ve gücü 177. sürümdeki beğenilen değerlere döndü (197'de seyreltilmişti).
const KD_FORGE_LOOK={7:{c:0xfff0cf,h:0xffffff,n:9,size:.105},8:{c:0xfff0cf,h:0xffffff,n:15,size:.125},9:{c:0xfff0cf,h:0xffffff,n:24,size:.150}};
const KD_STAR_VS=`attribute vec4 d;varying float vA;varying float vH;uniform float t,size,px;uniform vec3 ax,sd,nr;uniform vec4 span;
void main(){float sp=.32+.30*d.y;float k=fract(t*sp+d.x);float a=d.z*6.283;float out_=span.z*(.25+.75*d.w);
 vec3 p=ax*(span.x+(span.y-span.x)*fract(d.w*7.31+d.x*3.7))+(sd*cos(a)+nr*sin(a))*out_;
 float tw=.55+.45*sin(t*(6.+5.*d.y)+d.x*40.);vA=sin(3.1416*k)*tw;vH=d.y;vec4 m=modelViewMatrix*vec4(p,1.);float s=length(modelMatrix[0].xyz);
 gl_Position=projectionMatrix*m;gl_PointSize=clamp(size*s*px*(.55+.9*d.y*d.y)*(.45+.55*vA)/max(.6,-m.z),0.,72.);}`;
const KD_STAR_FS=`varying float vA;varying float vH;uniform vec3 c,h;uniform float f;
void main(){vec2 q=abs(gl_PointCoord*2.-1.);float r=dot(q,q);float s=exp(-r*16.)*1.25+exp(-q.x*22.-q.y*2.7)+exp(-q.y*22.-q.x*2.7)+.16*exp(-r*3.2);s*=1.-smoothstep(.72,1.,max(q.x,q.y));
 gl_FragColor=vec4(mix(c,h,clamp(exp(-r*9.)*1.3+s*.25,0.,1.)),clamp(s,0.,1.)*vA*f);}`;
const kdForgeLive=new Set();
function kdForgeMat(vs,fs,L,extra={}){return new THREE.ShaderMaterial({uniforms:{t:{value:0},f:{value:0},c:{value:new THREE.Color(L.c)},h:{value:new THREE.Color(L.h)},...extra},vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false})}
function kdForgeGlowDrop(holder){const g=holder?.userData?.kdForgeGlow;if(!g)return;holder.userData.kdForgeGlow=null;kdForgeLive.delete(holder);g.group.removeFromParent();for(const o of g.group.children){o.geometry.dispose();o.material.dispose()}}
// Yayı düz bir kılıç eksenine indirgemeden iki kanattan da yüzey noktaları al.

// Two drifting layers, a short forked arc and a hot spark share one sprite.
const KD_STORM_GLSL=`
vec4 kdStorm(vec2 p,float seed,float age,float power){
 float y=p.y;
 float phase=seed*41.+t*3.1;
 float x=p.x-.084*sin(y*10.-phase)-.036*sin(y*18.-phase*1.75);
 float veil=exp(-19.*x*x-10.*y*y);
 float curl=x+.095*sin(y*12.+phase*.69);
 float glow=veil*.35+.34*exp(-81.*curl*curl-14.*y*y);
 float blink=smoothstep(.25,.32,age)*(1.-smoothstep(.36,.50,age));
 float arc=0.;
 if(blink>.001){
  float u=(y+.5)*11.,j=floor(u),r=floor(t*16.)+seed*67.;
  float z=mix(fract(sin(j*13.+r)*521.),fract(sin((j+1.)*13.+r)*521.),fract(u))-.5;
  float a=x+.155*z;
  float branch=abs(a-.58*max(y+.06,0.))+.8*max(-y-.06,0.);
  float dist=min(abs(a),branch);
  arc=blink*(1.-smoothstep(.005,.026,dist)+.48*exp(-dist*25.))*(1.-smoothstep(.21,.41,abs(y)));
 }
 vec2 q=p-vec2(.15*sin(seed*87.+age*4.),.54*age-.23);
 float spark=exp(-2300.*q.x*q.x-540.*q.y*q.y);
 float edge=1.-smoothstep(.34,.5,length(p));
 return vec4(mix(c,h,clamp(.19*veil+arc+spark,0.,1.)),min(1.,glow+arc+spark)*edge*power*f);
}`;
const KD_SURFACE_FS=`
uniform vec3 c,h;
uniform float f,t;
varying float vA,vH,vMist,vAge;
${KD_STORM_GLSL}
void main(){
 vec2 p=vec2(gl_PointCoord.x-.5,.5-gl_PointCoord.y);
 if(vMist>.5){gl_FragColor=kdStorm(p,vH,vAge,vA);return;}
 vec2 q=abs(p*2.);
 float r=dot(q,q);
 float star=1.25*exp(-r*16.)+exp(-q.x*22.-q.y*2.7)+exp(-q.y*22.-q.x*2.7)+.19*exp(-r*3.2);
 gl_FragColor=vec4(mix(c,h,clamp(star,0.,1.)),min(star,1.)*vA*f*(1.-smoothstep(.72,1.,max(q.x,q.y))));
}`;
const KD_BOW_STAR_VS=`attribute vec4 d;attribute vec3 bend;uniform float pull,t,size,px,mistSize;varying float vA,vH,vMist,vAge;
void main(){
 vec3 p=position+bend*pull;float k=fract(t*(.64+.57*d.y)+d.x);
 float sweep=pow(.5+.5*cos(7.*p.y-t*4.),3.);
 vH=d.y;vA=(.24+.76*sin(3.14159*k))*(.32+.68*sweep);
 vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;
 vMist=mod(float(gl_VertexID),5.)==1.0&&gl_VertexID<15 ? 1.0 : 0.0;
 vAge=fract(t*(.49+.18*d.y)+d.x);
 float width=size*(.56+.75*d.z)*(.58+.52*vA)*1.26;
 if(vMist>.5){
  m.xy+=vec2(.052*sin(vAge*6.+d.y*12.),.16*vAge);
  gl_Position=projectionMatrix*m;
  width=mistSize*(.68+.32*vAge);
  vA=.78*smoothstep(0.,.19,vAge)*(1.-smoothstep(.53,1.,vAge));
 }
 gl_PointSize=clamp(width*length(modelMatrix[0].xyz)*px/max(.6,-m.z),0.,88.);
}`;
function kdYayYildiz(h,g,n){
 const model=h.children[0];if(!model)return false;
 model.updateWorldMatrix(true,true);
 const inv=h.matrixWorld.clone().invert(),pts=[];
 model.traverse(o=>{
  if(!o.isMesh)return;
  const geo=o.geometry,p=geo.attributes.position,d=geo.morphAttributes.position?.[0];
  const M=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld),B=new THREE.Matrix3().setFromMatrix4(M);
  for(let i=0;i<p.count;i+=Math.max(1,Math.floor(p.count/1400))){
   const v=new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(M);
   if(Math.abs(v.y)<.055)continue;
   pts.push({v,b:d?new THREE.Vector3().fromBufferAttribute(d,i).applyMatrix3(B):new THREE.Vector3()})
  }
 });
 if(!pts.length)return false;
 pts.sort((a,b)=>a.v.y-b.v.y);
 const pos=new Float32Array(n*3),bend=new Float32Array(n*3);
 for(let j=0;j<n;j++){
  const y=pts[0].v.y+(pts[pts.length-1].v.y-pts[0].v.y)*j/(n-1);
  let lo=0,hi=pts.length-1;
  while(lo<hi){const mid=(lo+hi)>>1;if(pts[mid].v.y<y)lo=mid+1;else hi=mid}
  const a=pts[lo];a.v.toArray(pos,j*3);a.b.toArray(bend,j*3)
 }
 g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('bend',new THREE.BufferAttribute(bend,3));return true
}
// Sample the real weapon surface once on equip. No mesh scan per frame.
// Work in the socket's local coordinates to respect the original grip and scale.
function kdBladeYildiz(holder,g,n,axis,start,end){
 const model=holder.children[0];if(!model||n<1)return false;
 holder.updateWorldMatrix(true,true);
 const inv=holder.matrixWorld.clone().invert(),pts=[];
 model.traverse(o=>{
  if(!o.isMesh||o.userData.kdFanAuraEffect||o.userData.kdWeaponFlame)return;
  const p=o.geometry?.attributes?.position,norm=o.geometry?.attributes?.normal;if(!p?.count)return;
  const M=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld),N=new THREE.Matrix3().getNormalMatrix(M);
  const step=Math.max(1,Math.ceil(p.count/1400)),v=new THREE.Vector3(),normal=new THREE.Vector3();
  for(let i=0;i<p.count;i+=step){
   v.fromBufferAttribute(p,i).applyMatrix4(M);
   const y=v.dot(axis);if(!Number.isFinite(y)||y<start||y>end)continue;
   if(norm){normal.fromBufferAttribute(norm,i).applyMatrix3(N).normalize();v.addScaledVector(normal,.0025)}
   pts.push({v:v.clone(),y});
  }
 });
 if(!pts.length)return false;
 pts.sort((a,b)=>a.y-b.y);
 const pos=new Float32Array(n*3);
 // Stratification spreads sparks over the entire populated blade surface;
 // select a deterministic sample per band so the two sides are not a line.
 for(let j=0;j<n;j++){
  const lo=Math.floor(j*pts.length/n),hi=Math.max(lo+1,Math.floor((j+1)*pts.length/n));
  const r=(Math.sin((j+1)*91.31)*43758.5453)%1,i=Math.min(pts.length-1,lo+Math.floor(Math.abs(r)*(hi-lo)));
  pts[i].v.toArray(pos,j*3);
 }
 g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 // Reuse the existing surface-particle shader; rigid blades have zero bend.
 g.setAttribute('bend',new THREE.BufferAttribute(new Float32Array(n*3),3));return true
}
// Sample a tiny palette once per local texture. Unreadable maps keep the material tint.
const kdGlintMaps=new WeakMap();
function kdGlintPixels(map){
 const image=map?.image;
 if(!image||typeof document==='undefined'||!image.width||!image.height)return null;
 if(kdGlintMaps.has(image))return kdGlintMaps.get(image);
 let pixels=null;
 try{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=24;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0,24,24);pixels=ctx.getImageData(0,0,24,24).data;
 }catch{/* Compressed or inaccessible texture. */}
 kdGlintMaps.set(image,pixels);return pixels
}
function kdWeaponGlintTone(holder,L){return kdGearGlintTone(holder.children[0],L)}
function kdGearGlintTone(root,L){
 const bins=Array.from({length:12},()=>({weight:0,color:new THREE.Color(0)}));
 const sample=new THREE.Color(),hsl={};
 function vote(c,w){
  c.getHSL(hsl,THREE.SRGBColorSpace);
  if(hsl.s<.23||hsl.l<.13||hsl.l>.91)return;
  const b=bins[Math.round(hsl.h*12)%12],weight=w*hsl.s*hsl.s*(1-Math.abs(hsl.l-.52));
  b.weight+=weight;b.color.r+=weight*c.r;b.color.g+=weight*c.g;b.color.b+=weight*c.b
 }
 const seen=new Set();
 root?.traverse(o=>{
  if(!o.isMesh||o.userData.kdFanAuraEffect||o.userData.kdWeaponFlame||!o.visible)return;
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(!m?.color||seen.has(m)||m.blending===THREE.AdditiveBlending)continue;
   seen.add(m);
   const data=kdGlintPixels(m.map);
   if(data){
    for(let i=0;i<data.length;i+=4)if(data[i+3]>128){
     sample.setRGB(data[i]/255,data[i+1]/255,data[i+2]/255,THREE.SRGBColorSpace).multiply(m.color);
     vote(sample,1/576)
    }
   }else vote(m.color,.25);
  }
 });
 const best=bins.reduce((a,b)=>a.weight>=b.weight?a:b);
 if(best.weight<.003)return {...L,c:0xc8cdd4,h:0xf2f3f5};
 best.color.multiplyScalar(1/best.weight).getHSL(hsl,THREE.SRGBColorSpace);
 // eşyanın kendi tonu, eski parlaklığa yakın açıklıkta; yıldızın ortası beyaza yakındır
 const c=new THREE.Color().setHSL(hsl.h,Math.min(.74,hsl.s),.76,THREE.SRGBColorSpace);
 return {...L,c,h:new THREE.Color().setHSL(hsl.h,Math.min(.9,hsl.s),.93,THREE.SRGBColorSpace)}
}
// Staff ornaments share one Points batch. The tip direction follows the hand
// even when the caster swings sideways. No scene lights or per-frame mesh scans.
const KD_STAFF_SPARK_VS=`
attribute vec4 d;
attribute float kind;
uniform float bellScale,mistSize;
uniform float t,px;
uniform vec3 ax,sd,nr;
varying vec2 vDir;
varying float vKind,vPulse,vSeed,vAge;
void main(){
 vec3 side=sd*cos(d.z*6.28318)+nr*sin(d.z*6.28318);
 float k=fract(t*(.85+.52*d.y)+d.x);
 vec3 p=position;
 vec3 direction=ax+side*(d.w-.5)*1.25;
 float diameter=.079+.048*d.z;
 float pulse=smoothstep(.0,.09,k)*(1.-smoothstep(.22,.66,k));
 if(kind<.5){
  p+=direction*(.045+.17*d.y)*k+side*.028*k*k;
 }else if(kind<1.5){
  diameter=.31+.068*d.y;
  direction=ax*.55+side*.92;
  pulse=smoothstep(.02,.065,k)*(1.-smoothstep(.095,.20,k));
  p+=direction*.048;
 }else{
  diameter=.29+.045*d.y;
  pulse=.58+.16*sin(t*6.7+d.z*19.)+.12*sin(t*11.3+d.x);
  p+=direction*.067;
 }
 if(bellScale>0.){
  diameter*=bellScale;
  if(kind<.5)p+=direction*.19*k+side*.095*k;
 }
 vAge=fract(t*(.46+.21*d.y)+d.x);
 if(kind>2.5){
  direction=ax+side*.32;
  p=position+ax*(.04+.42*vAge)+side*(.065+.105*vAge+.049*sin(vAge*7.+d.x*12.));
  diameter=mistSize*(.68+.32*vAge);
  pulse=.79*smoothstep(0.,.2,vAge)*(1.-smoothstep(.5,1.,vAge));
 }
 vec4 mv=modelViewMatrix*vec4(p,1.);
 vec3 viewDir=mat3(modelViewMatrix)*direction;
 vec2 projected=viewDir.xy*max(.01,-mv.z)+mv.xy*viewDir.z;
 vDir=length(projected)>.0001?normalize(projected):vec2(0.,1.);
 vPulse=pulse;vSeed=d.x;vKind=kind;
 gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp(diameter*length(modelMatrix[0].xyz)*px/max(.6,-mv.z),1.,104.);
}`;
const KD_STAFF_SPARK_FS=`
uniform vec3 c,h;
uniform float t,f;
varying vec2 vDir;
varying float vKind,vPulse,vSeed,vAge;
${KD_STORM_GLSL}
void main(){
 vec2 p=vec2(gl_PointCoord.x-.5,.5-gl_PointCoord.y);
 float x=dot(p,vec2(vDir.y,-vDir.x)),y=dot(p,vDir);
 float core,halo;
 if(vKind<.5){
  core=exp(-125.*x*x-22.*y*y);
  halo=.29*exp(-22.*dot(p,p));
 }else if(vKind<1.5){
  float phase=floor(t*14.)+vSeed*49.;
  float u=(y+.5)*9.,j=floor(u);
  float zig=mix(fract(sin(j*17.+phase)*713.),fract(sin((j+1.)*17.+phase)*713.),fract(u))-.5;
  float dist=abs(x-.18*zig-.042*sin(8.*y+phase));
  float endFade=1.-smoothstep(.23,.44,abs(y));
  core=(1.-smoothstep(.009,.039,dist))*endFade;
  halo=.32*exp(-dist*19.)*endFade;
 }else if(vKind>2.5){
  gl_FragColor=kdStorm(vec2(x,y),vSeed,vAge,vPulse);return;
 }else{
  float u=clamp((y+.32)/.74,0.,1.);
  float bend=u*(.09*sin(10.*u-t*8.+vSeed*23.)+.04*sin(16.*u-t*12.));
  float width=.014+.132*(1.-u);
  float a=(x-bend)/width;
  float fade=smoothstep(-.36,-.18,y)*(1.-smoothstep(.21,.43,y));
  core=exp(-a*a*2.4)*fade;
  halo=.46*exp(-a*a*.48)*fade;
 }
 float edge=1.-smoothstep(.4,.5,length(p));
 gl_FragColor=vec4(mix(c,h,core*.85),min(1.,core+halo)*edge*vPulse*f);
}`;
function kdStaffSparkSurface(holder,g,n,ax,start,end,plus){
 if(!kdBladeYildiz(holder,g,n,ax,start,end))return false;
 const kinds=new Float32Array(n);
 kinds[1]=3;
 if(plus>=8){kinds[3]=3;kinds[n-2]=1}
 if(plus===9)kinds[5]=3;
 if(plus===9){kinds[n-5]=1;kinds[n-1]=2;kinds[n-3]=2}
 g.setAttribute('kind',new THREE.BufferAttribute(kinds,1));
 return true
}
function kdForgeGlowMake(holder,plus,cls){
 const L=KD_FORGE_LOOK[plus],u=holder.userData,bell=!!u.kdFan;let ax=(u.bladeAxis||u.axis)?.clone(),s=u.bladeStart??0,e=u.bladeEnd,r=.034;
 if(bell){ax=new THREE.Vector3(0,1,0);s=u.bladeStart??.35;e=u.bladeEnd??.735;r=.08}if(!ax||!Number.isFinite(e)||e<=s)return null;ax.normalize();if(cls==='mag'){s=Math.max(s,e-.36);r=.09}
 const sd=new THREE.Vector3(Math.abs(ax.y)<.9?0:1,Math.abs(ax.y)<.9?1:0,0).cross(ax).normalize(),nr=ax.clone().cross(sd),group=new THREE.Group();group.name='kd_forge_glow';
 const chime=bell&&u.kdBell;
 const n=chime?L.n+4:u.kdAuraBow?L.n*2:L.n,d=new Float32Array(n*4),q=i=>{const v=Math.sin(i*127.1+plus*31.7)*43758.5453;return v-Math.floor(v)};for(let i=0;i<n*4;i++)d[i]=q(i+1);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('d',new THREE.BufferAttribute(d,4));
 const yay=u.kdAuraBow&&kdYayYildiz(holder,g,n),surface=!u.kdAuraBow&&(bell||cls==='war'||cls==='asn'||cls==='nin')&&kdBladeYildiz(holder,g,n,ax,s,e);
 // Distribute wisps, flame tongues and brief discharges across the bell.
 const plume=chime&&surface;
 if(plume){
  const kinds=new Float32Array(n);
  for(let i=0;i<plus-5;i++)kinds[1+i*5]=3;
  kinds[n-2]=2;
  if(plus>=8){kinds[4]=1;kinds[9]=2}
  if(plus===9){kinds[13]=1;kinds[18]=2;kinds[22]=1}
  g.setAttribute('kind',new THREE.BufferAttribute(kinds,1));
 }
 const staff=plume||cls==='mag'&&!bell&&!u.kdAuraBow&&kdStaffSparkSurface(holder,g,n,ax,s,e,plus);
 const stars=new THREE.Points(g,kdForgeMat(staff?KD_STAFF_SPARK_VS:(yay||surface)?KD_BOW_STAR_VS:KD_STAR_VS,staff?KD_STAFF_SPARK_FS:(yay||surface)?KD_SURFACE_FS:KD_STAR_FS,plume&&holder.children[0]?.kdFanTipMesh?kdGearGlintTone(holder.children[0].kdFanTipMesh,L):kdWeaponGlintTone(holder,L),{mistSize:{value:(staff ? .76 : (cls==='asn'||cls==='nin') ? .44 : .55)*(.84+.08*(plus-7))},bellScale:{value:plume?1.32+.11*(plus-7):0},pull:{value:0},size:{value:L.size*(bell?1.15:surface?.82:1)},px:{value:900},ax:{value:ax},sd:{value:sd},nr:{value:nr},span:{value:new THREE.Vector4(s,e,r,0)}}));stars.renderOrder=9;group.add(stars);
 for(const o of group.children){o.frustumCulled=false;o.userData.kdWeaponFlame=true}
 holder.add(group);kdForgeLive.add(holder);return holder.userData.kdForgeGlow={plus,cls,group,age:0}}
function kdForgeTickHolder(h,plus,dt){
 if(h?.userData){const g=h.userData.kdForgeGlow;if(g&&(g.plus!==plus||g.cls!==P.cls||dead))kdForgeGlowDrop(h);
  if(!dead&&plus>=7&&h.parent){const q=h.userData.kdForgeGlow||kdForgeGlowMake(h,plus,P.cls);if(q){q.age+=dt;const buff=(P.fx?.weaponAura?.t>0?.7:1)*(h.userData.kdKosNo?KD_KOS_SILAH:1);for(const o of q.group.children){const u=o.material.uniforms;u.t.value=q.age;if(u.pull)u.pull.value=h.userData.kdBowPull||0;u.f.value=Math.min(1,q.age*2)*buff;if(u.px)u.px.value=innerHeight*.95}}}}
}
{const old=tickWeaponAura;tickWeaponAura=function(dt){old(dt);
 const plus=Math.min(9,P.eq?.silah?.plus||0),left=kdSecondBlade();
 // Bir silahın parlaması kurulamazsa yalnız o parlama susar; oyunun kare döngüsü (vuruş, beceri, pet, isimler) sürer.
 for(const h of [wHold,left])if(h&&!h.userData.kdForgeHata)try{kdForgeTickHolder(h,plus,dt)}catch(e){h.userData.kdForgeHata=1;console.warn('Silah parlaması',e)}
 for(const x of kdForgeLive)if(x!==wHold&&x!==left&&!x.parent)kdForgeGlowDrop(x)}}
