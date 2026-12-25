/* +7, +8, +9 silah: silahı saran ışık yoktur. Renk canlanması game_gear.js'tedir; burada ağzın üzerinde
   yerinde çakıp sönen silah tonunda seyrek yıldızlar çizilir. Renkli alev yalnız güçlendirme yeteneğiyle gelir (game_cls.js). */
const KD_FORGE_LOOK={7:{c:0xfff0cf,h:0xffffff,n:4,size:.078},8:{c:0xfff0cf,h:0xffffff,n:7,size:.095},9:{c:0xfff0cf,h:0xffffff,n:11,size:.115}};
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
const KD_BOW_STAR_VS=`attribute vec4 d;attribute vec3 bend;uniform float pull,t,size,px;varying float vA,vH;
void main(){
 vec3 p=position+bend*pull;float k=fract(t*(.64+.57*d.y)+d.x);
 float sweep=pow(.5+.5*cos(7.*p.y-t*4.),3.);
 vH=d.y;vA=(.24+.76*sin(3.14159*k))*(.32+.68*sweep);
 vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;
 gl_PointSize=clamp(size*length(modelMatrix[0].xyz)*px*(.56+.75*d.z)*(.58+.52*vA)/max(.6,-m.z),0.,72.);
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
  if(!o.isMesh||o.userData.kdWeaponFlame)return;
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
  if(!o.isMesh||o.userData.kdWeaponFlame||!o.visible)return;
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
 const c=new THREE.Color().setHSL(hsl.h,Math.min(.74,hsl.s),.65,THREE.SRGBColorSpace);
 return {...L,c,h:c.clone().lerp(new THREE.Color(0xffffff),.29)}
}
function kdForgeGlowMake(holder,plus,cls){
 const L=KD_FORGE_LOOK[plus],u=holder.userData,bell=!!u.kdFan;let ax=(u.bladeAxis||u.axis)?.clone(),s=u.bladeStart??0,e=u.bladeEnd,r=.034;
 if(bell){ax=new THREE.Vector3(0,1,0);s=.20;e=.53;r=.05}if(!ax||!Number.isFinite(e)||e<=s)return null;ax.normalize();if(cls==='mag'){s=Math.max(s,e-.36);r=.09}
 const sd=new THREE.Vector3(Math.abs(ax.y)<.9?0:1,Math.abs(ax.y)<.9?1:0,0).cross(ax).normalize(),nr=ax.clone().cross(sd),group=new THREE.Group();group.name='kd_forge_glow';
 const n=u.kdAuraBow?L.n*2:L.n,d=new Float32Array(n*4),q=i=>{const v=Math.sin(i*127.1+plus*31.7)*43758.5453;return v-Math.floor(v)};for(let i=0;i<n*4;i++)d[i]=q(i+1);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('d',new THREE.BufferAttribute(d,4));
 const yay=u.kdAuraBow&&kdYayYildiz(holder,g,n),surface=!u.kdAuraBow&&!bell&&(cls==='war'||cls==='asn'||cls==='nin')&&kdBladeYildiz(holder,g,n,ax,s,e);
 const stars=new THREE.Points(g,kdForgeMat((yay||surface)?KD_BOW_STAR_VS:KD_STAR_VS,KD_STAR_FS,kdWeaponGlintTone(holder,L),{pull:{value:0},size:{value:L.size*(bell?1.15:surface?.82:1)},px:{value:900},ax:{value:ax},sd:{value:sd},nr:{value:nr},span:{value:new THREE.Vector4(s,e,r,0)}}));stars.renderOrder=9;group.add(stars);
 for(const o of group.children){o.frustumCulled=false;o.userData.kdWeaponFlame=true}
 holder.add(group);kdForgeLive.add(holder);return holder.userData.kdForgeGlow={plus,cls,group,age:0}}
function kdForgeTickHolder(h,plus,dt){
 if(h?.userData){const g=h.userData.kdForgeGlow;if(g&&(g.plus!==plus||g.cls!==P.cls||dead))kdForgeGlowDrop(h);
  if(!dead&&plus>=7&&h.parent){const q=h.userData.kdForgeGlow||kdForgeGlowMake(h,plus,P.cls);if(q){q.age+=dt;const buff=P.fx?.weaponAura?.t>0?.7:1;for(const o of q.group.children){const u=o.material.uniforms;u.t.value=q.age;if(u.pull)u.pull.value=h.userData.kdBowPull||0;u.f.value=Math.min(1,q.age*2)*buff*.68;if(u.px)u.px.value=innerHeight*.95}}}}
}
{const old=tickWeaponAura;tickWeaponAura=function(dt){old(dt);
 const plus=Math.min(9,P.eq?.silah?.plus||0),left=kdSecondBlade();
 kdForgeTickHolder(wHold,plus,dt);
 if(left)kdForgeTickHolder(left,plus,dt);
 for(const x of kdForgeLive)if(x!==wHold&&x!==left&&!x.parent)kdForgeGlowDrop(x)}}
