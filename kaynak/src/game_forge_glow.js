/* +7, +8, +9 silah parlaması: silahı saran ışık, dört kollu parlak yıldızlar ve (+8, +9) dönen ışık sarmalı.
   Silahın kendi eksenine bağlıdır; karşı oyuncuda da aynı görünür. */
const KD_FORGE_LOOK={
 7:{c:0x5fb8ff,h:0xe6f6ff,n:11,size:.105,glow:.50,w:.13,hel:0},
 8:{c:0x9a5cff,h:0xf0ddff,n:19,size:.125,glow:.66,w:.15,hel:1},
 9:{c:0xffa026,h:0xfff1bd,n:32,size:.150,glow:.82,w:.18,hel:2}};
const KD_STAR_VS=`attribute vec4 d;varying float vA;varying float vH;uniform float t,size,px;uniform vec3 ax,sd,nr;uniform vec4 span;
void main(){float sp=.32+.30*d.y;float k=fract(t*sp+d.x);float a=d.z*6.283+t*(.7+d.y);float out_=span.z*(.55+.75*d.w)+k*span.z*.8;
 vec3 p=ax*(span.x+(span.y-span.x)*fract(d.w*7.31+d.x*3.7+k*.16))+(sd*cos(a)+nr*sin(a))*out_;
 float tw=.55+.45*sin(t*(6.+5.*d.y)+d.x*40.);vA=sin(3.1416*k)*tw;vH=d.y;vec4 m=modelViewMatrix*vec4(p,1.);float s=length(modelMatrix[0].xyz);
 gl_Position=projectionMatrix*m;gl_PointSize=clamp(size*s*px*(.55+.9*d.y*d.y)*(.45+.55*vA)/max(.6,-m.z),0.,72.);}`;
const KD_STAR_FS=`varying float vA;varying float vH;uniform vec3 c,h;uniform float f;
void main(){vec2 q=abs(gl_PointCoord*2.-1.);float r=dot(q,q);float s=exp(-r*16.)*1.25+exp(-q.x*22.-q.y*2.7)+exp(-q.y*22.-q.x*2.7)+.16*exp(-r*3.2);s*=1.-smoothstep(.72,1.,max(q.x,q.y));
 gl_FragColor=vec4(mix(c,h,clamp(exp(-r*9.)*1.3+s*.25,0.,1.)),clamp(s,0.,1.)*vA*f);}`;
const KD_HALO_FS=`varying vec2 vUv;uniform vec3 c,h;uniform float t,f,g;
void main(){float x=abs(vUv.x*2.-1.),y=vUv.y;float e=smoothstep(0.,.10,y)*(1.-smoothstep(.80,1.,y));float b=exp(-x*x*6.)*(1.-smoothstep(.8,1.,x));
 float run=exp(-pow((y-fract(t*.62)*1.3+.12)/.085,2.));float fl=.78+.22*sin(t*5.+y*9.);
 gl_FragColor=vec4(mix(c,h,clamp(exp(-x*x*40.)*.55+run*.6,0.,1.)),(b*.46*fl+exp(-x*x*22.)*run*.75)*e*f*g);}`;
const KD_HELIX_FS=`varying vec2 vUv;uniform vec3 c,h;uniform float t,f;
void main(){float x=abs(vUv.x*2.-1.),y=vUv.y;float d=pow(.5+.5*sin(y*15.-t*7.),2.4);float e=smoothstep(0.,.08,y)*(1.-smoothstep(.86,1.,y));
 gl_FragColor=vec4(mix(c,h,d*(1.-x)),(1.-x)*(.22+.78*d)*e*f*.85);}`;
const kdForgeLive=new Set();
function kdForgeMat(vs,fs,L,extra={}){return new THREE.ShaderMaterial({uniforms:{t:{value:0},f:{value:0},c:{value:new THREE.Color(L.c)},h:{value:new THREE.Color(L.h)},...extra},vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false})}
function kdForgeGlowDrop(holder){const g=holder?.userData?.kdForgeGlow;if(!g)return;holder.userData.kdForgeGlow=null;kdForgeLive.delete(holder);g.group.removeFromParent();for(const o of g.group.children){o.geometry.dispose();o.material.dispose()}}
function kdForgeGlowMake(holder,plus,cls){
 const L=KD_FORGE_LOOK[plus],u=holder.userData,bell=!!u.kdFan;let ax=(u.bladeAxis||u.axis)?.clone(),s=u.bladeStart??0,e=u.bladeEnd,r=L.w*.42;
 if(bell){ax=new THREE.Vector3(0,1,0);s=.20;e=.53;r=.17}if(!ax||!Number.isFinite(e)||e<=s)return null;ax.normalize();if(cls==='mag'){s=Math.max(s,e-.36);r=.15}
 const sd=new THREE.Vector3(Math.abs(ax.y)<.9?0:1,Math.abs(ax.y)<.9?1:0,0).cross(ax).normalize(),nr=ax.clone().cross(sd),group=new THREE.Group();group.name='kd_forge_glow';
 const n=L.n,d=new Float32Array(n*4),q=i=>{const v=Math.sin(i*127.1+plus*31.7)*43758.5453;return v-Math.floor(v)};for(let i=0;i<n*4;i++)d[i]=q(i+1);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('d',new THREE.BufferAttribute(d,4));
 const stars=new THREE.Points(g,kdForgeMat(KD_STAR_VS,KD_STAR_FS,L,{size:{value:L.size*(bell?1.15:1)},px:{value:900},ax:{value:ax},sd:{value:sd},nr:{value:nr},span:{value:new THREE.Vector4(s,e,r,0)}}));stars.renderOrder=9;group.add(stars);
 const pos=[],uv=[],idx=[],w=bell?.27:cls==='mag'?.24:L.w,a0=s-.05*(e-s),a1=e+.13*(e-s)+.04;
 for(let p=0;p<3;p++){const a=p*Math.PI/3,v=sd.clone().multiplyScalar(Math.cos(a)).addScaledVector(nr,Math.sin(a)),b=pos.length/3;for(let j=0;j<=12;j++){const y=j/12;for(const z of [-1,1]){pos.push(...ax.clone().multiplyScalar(a0+(a1-a0)*y).addScaledVector(v,z*w).toArray());uv.push((z+1)/2,y)}if(j<12){const k=b+j*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}}
 const strip=(P,U,I)=>{const x=new THREE.BufferGeometry();x.setAttribute('position',new THREE.Float32BufferAttribute(P,3));x.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));x.setIndex(I);return x};
 const halo=new THREE.Mesh(strip(pos,uv,idx),kdForgeMat(KD_FX_VS,KD_HALO_FS,L,{g:{value:L.glow*(bell?.5:1)}}));halo.renderOrder=7;group.add(halo);
 if(L.hel){const P=[],U=[],I=[],m=54;for(let z=0;z<L.hel;z++){const b=P.length/3;for(let j=0;j<=m;j++){const y=j/m,a=y*Math.PI*(bell||cls==='mag'?4:6.5)+z*Math.PI,rr=r*(bell?1.2:cls==='mag'?1.0:1.35)*(1-.35*y);for(const k of [-1,1])P.push(...ax.clone().multiplyScalar(s+(e-s)*(y*1.04)+k*.011).addScaledVector(sd,Math.cos(a)*rr).addScaledVector(nr,Math.sin(a)*rr).toArray());U.push(0,y,1,y);if(j<m){const k=b+j*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}}}
  const h=new THREE.Mesh(strip(P,U,I),kdForgeMat(KD_FX_VS,KD_HELIX_FS,L));h.renderOrder=8;group.add(h)}
 for(const o of group.children){o.frustumCulled=false;o.userData.kdWeaponFlame=true}
 holder.add(group);kdForgeLive.add(holder);return holder.userData.kdForgeGlow={plus,cls,group,age:0}}
{const old=tickWeaponAura;tickWeaponAura=function(dt){old(dt);
 const plus=Math.min(9,P.eq?.silah?.plus||0),h=wHold;if(h?.userData){const g=h.userData.kdForgeGlow;if(g&&(g.plus!==plus||g.cls!==P.cls||dead))kdForgeGlowDrop(h);
  if(!dead&&plus>=7&&h.parent){const q=h.userData.kdForgeGlow||kdForgeGlowMake(h,plus,P.cls);if(q){q.age+=dt;const buff=P.fx?.weaponAura?.t>0?.7:1;for(const o of q.group.children){const u=o.material.uniforms;u.t.value=q.age;u.f.value=Math.min(1,q.age*2)*buff;if(u.px)u.px.value=innerHeight*.95}}}}
 for(const x of kdForgeLive)if(x!==h&&!x.parent)kdForgeGlowDrop(x)}}
