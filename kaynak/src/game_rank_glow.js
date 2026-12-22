/* Yetenek aşamasının ışığı: karakteri saran yumuşak sütun, yerde halka ve birkaç yıldız.
   Renk aşamaya göre: gümüş, ametist (Master), zümrüt (Grand), kızıl-altın (Perfect). */
const KD_RANK_GLOW=[
 {c:0xdfeaff,r:0x9fc0ff,s:0xffffff,p:.62,n:5,h:2.3},{c:0xb565ff,r:0x6f6bff,s:0xffd27a,p:.80,n:7,h:2.6},
 {c:0x4fe07a,r:0x3f8dff,s:0xf4ffd0,p:.86,n:9,h:2.9},{c:0xff5a3a,r:0xffb347,s:0x8fe6ff,p:.95,n:13,h:3.2}];
const KD_RANK_GLOW_SPI=[{c:0xfff0d4,r:0xffdf9e,s:0xffffff},{c:0xffd588,r:0x86efcb,s:0xffc4dc},{c:0xffbf62,r:0xffa3c8,s:0xbfffe4},{c:0xffe39a,r:0xffffff,s:0xff9fc6}],KD_RANK_GLOW_MAG=[{c:0x8fa4ff,r:0x6f86ff,s:0xffffff},{c:0x9a5cff,r:0x6f5bff,s:0xffb35a},{c:0x7a4bff,r:0xff7a2e,s:0x8fe6ff},{c:0xff5a2a,r:0xa06bff,s:0x9fe8ff}];
const KD_GLOW_COL_FS='varying vec2 vUv;uniform float k,p,t;uniform vec3 c;void main(){float x=abs(vUv.x*2.-1.),y=vUv.y;float b=exp(-x*x*3.4)*(1.-smoothstep(.82,1.,x));float st=.72+.28*sin(vUv.x*34.+sin(y*4.-t*3.)*1.4);float up=smoothstep(0.,.05,y)*pow(1.-y,1.15);float a=b*st*up*sin(3.14159*min(1.,k*1.02))*p;gl_FragColor=vec4(mix(c,vec3(1.),b*(1.-y)*.45),a*.72);}';
const KD_GLOW_RING_FS=KD_SIGIL+'varying vec2 vUv;uniform float k,p,t;uniform vec3 c;void main(){vec2 q=vUv*2.-1.;float r=length(q);if(r>1.)discard;float a=atan(q.y,q.x);float R=.56+.26*smoothstep(0.,.35,k);float n=.65+.35*sin(a*13.+t*2.)*sin(a*7.-t*3.1);float w=exp(-pow((r-R)/.035,2.))+.45*exp(-pow((r-R+.09)/.075,2.))*n;float g=exp(-r*r*5.)*.35;if(uForm>.5){float z=.55+.45*smoothstep(0.,.35,k);w=kdSigil(q/z,t*(uForm<1.5?.9:.45))*.85;}float f=smoothstep(0.,.12,k)*(1.-smoothstep(.62,1.,k));gl_FragColor=vec4(mix(c,vec3(1.),exp(-pow((r-R)/.018,2.))*.6),(w*.8+g)*f*p);}';
const KD_GLOW_STAR_VS='attribute vec4 d;varying float vA;uniform float k;void main(){float q=clamp((k-d.w*.25)/.72,0.,1.);float r=.55+d.y*.55+q*.22;vec3 o=vec3(cos(d.x)*r,.35+d.z*1.5+q*.55,sin(d.x)*r);vA=sin(3.14159*q);vec4 m=modelViewMatrix*vec4(o,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp((62.+46.*d.y)*vA*2.2/max(1.,-m.z),0.,44.);}';
const KD_GLOW_STAR_FS='varying float vA;uniform float p;uniform vec3 c;void main(){vec2 q=abs(gl_PointCoord*2.-1.);float s=exp(-dot(q,q)*9.)+.9*exp(-q.x*16.-q.y*2.6)+.9*exp(-q.y*16.-q.x*2.6);s*=1.-smoothstep(.75,1.,max(q.x,q.y));gl_FragColor=vec4(mix(c,vec3(1.),exp(-dot(q,q)*14.)),s*vA*p);}';
const kdGlows=[];
// Yer halkaları eğimli arazide toprağa gömülmesin diye zeminin eğimine yatırılır.
const KD_TILT_N=new THREE.Vector3(),KD_TILT_Z=new THREE.Vector3(0,0,1);
function kdGroundTilt(o,x,z,r=1.4){KD_TILT_N.set(gY(x-r,z)-gY(x+r,z),2*r,gY(x,z-r)-gY(x,z+r)).normalize();if(KD_TILT_N.y>.6)o.quaternion.setFromUnitVectors(KD_TILT_Z,KD_TILT_N)}
function kdRankGlow(s){
 if(!me?.obj||!Number.isFinite(s?.lv))return;const i=s.lv>=34?3:s.lv>=25?2:s.lv>=16?1:0,g={...KD_RANK_GLOW[i],...(P.cls==='spi'?KD_RANK_GLOW_SPI[i]:P.cls==='mag'?KD_RANK_GLOW_MAG[i]:{})},G=new THREE.Group(),C=h=>new THREE.Color(h);G.name='kd_rank_glow';
 const mat=(c,vs,fs)=>new THREE.ShaderMaterial({uniforms:{k:{value:0},t:{value:0},p:{value:g.p*(s.t==='blessing'&&i===0?.28:1)},c:{value:C(c)},uForm:{value:kdCasterForm()}},vertexShader:vs,fragmentShader:fs,side:THREE.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending});
 const col=new THREE.Mesh(new THREE.PlaneGeometry(1.75,g.h),mat(g.c,KD_FX_VS,KD_GLOW_COL_FS));col.position.y=g.h/2;col.renderOrder=5;
 const ring=new THREE.Mesh(new THREE.PlaneGeometry(3.4+.3*i,3.4+.3*i),mat(g.r,KD_FX_VS,KD_GLOW_RING_FS));ring.rotation.x=-Math.PI/2;ring.position.y=.12;ring.renderOrder=4;
 const b=new THREE.BufferGeometry(),d=new Float32Array(g.n*4);for(let q=0;q<g.n;q++){d[q*4]=q*2.399+Math.random();d[q*4+1]=Math.random();d[q*4+2]=Math.random();d[q*4+3]=Math.random()}
 b.setAttribute('position',new THREE.BufferAttribute(new Float32Array(g.n*3),3));b.setAttribute('d',new THREE.BufferAttribute(d,4));const st=new THREE.Points(b,mat(g.s,KD_GLOW_STAR_VS,KD_GLOW_STAR_FS));st.renderOrder=6;
 for(const o of [col,ring,st]){o.frustumCulled=false;G.add(o)}
 if(kdGlows.length>7)kdGlowEnd(kdGlows.shift());G.position.copy(me.obj.position);scene.add(G);kdGlows.push({G,col,ring,obj:me.obj,t:0,life:1.05+.16*i})}
function kdGlowEnd(f){scene.remove(f.G);for(const o of f.G.children){o.geometry.dispose();o.material.dispose()}}
function kdGlowTick(dt){for(let i=kdGlows.length-1;i>=0;i--){const f=kdGlows[i];f.t+=dt;const k=f.t/f.life;if(k>=1||!f.obj.parent){kdGlowEnd(f);kdGlows.splice(i,1);continue}
 f.G.position.copy(f.obj.position);kdGroundTilt(f.ring,f.G.position.x,f.G.position.z);f.col.rotation.y=Math.atan2(camera.position.x-f.G.position.x,camera.position.z-f.G.position.z);for(const o of f.G.children){const u=o.material.uniforms;u.k.value=k;u.t.value=f.t}}}
{const old=kdRankCastAccent;kdRankCastAccent=function(s,...a){kdRankGlow(s);return old(s,...a)}}
{const old=update;update=function(dt){old(dt);if(!PAUSED)kdGlowTick(dt)}}
