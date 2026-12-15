/* =================== KUMHİSAR 4 — ışık/malzeme düzeltmesi, su ve iskele sınırları, gerçek kaya modelleri =================== */
// ---------- yönlü güneş: çevre (IBL) ve gök ışığı düşürülür, güneş güçlenir → gölgeli cepheler belirginleşir ----------
{const _t=tickDesertAtmo;tickDesertAtmo=function(dt){_t(dt);const m=KW.mix,inT=inKT(P.x,P.z);if(KW.envB===undefined)KW.envB=scene.environmentIntensity;
  scene.environmentIntensity=KW.envB+((inT?.12:.2)-KW.envB)*m;KW.hemi.intensity=KW.base.hi+((inT?.4:.3)-KW.base.hi)*m;
  for(const l of kSunLights())l.intensity*=1+.3*m;renderer.toneMappingExposure*=1-.08*m;if(bloomPass){if(bloomPass.userData===undefined)bloomPass.userData={s:bloomPass.strength};bloomPass.strength=bloomPass.userData.s*(1-.7*m)}}}
// ---------- kum taşı eskitme: zemine yakın kir/temas gölgesi, renk lekeleri, metalik değer 0 ----------
function kWeather(m,ground,amt=1){if(!m||m.userData.kwe)return;m.userData.kwe=1;m.metalness=0;m.roughness=Math.max(m.roughness,.88);m.color.multiplyScalar(.86);
 const prev=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{if(prev)prev(sh,r);sh.uniforms.kG={value:ground};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 kWp;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nkWp=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 kWp;uniform float kG;\nfloat kh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\nfloat kn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kh(i),kh(i+vec2(1,0)),f.x),mix(kh(i+vec2(0,1)),kh(i+vec2(1,1)),f.x),f.y);}')
   .replace('#include <map_fragment>',`#include <map_fragment>
    float n1=kn(kWp.xz*.35+kWp.y*.2)*.6+kn(kWp.xz*1.7+kWp.y*1.3)*.4;float n2=kn(vec2(kWp.x+kWp.z,kWp.y)*.9);
    diffuseColor.rgb*=mix(.82,1.06,n1);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.78,.68,.56),smoothstep(.62,.9,n2)*.5*${amt.toFixed(2)});
    float hg=kWp.y-kG;diffuseColor.rgb*=mix(.5,1.,smoothstep(0.,2.2,hg+n1*.4))*mix(.92,1.,smoothstep(0.,7.,hg));`)};
 const pk=m.customProgramCacheKey?m.customProgramCacheKey.bind(m):null;m.customProgramCacheKey=()=>(pk?pk():'')+'kwe'+ground;m.needsUpdate=true}
// ---------- su sınırları: göl, kanal, kıyı eğimi; iskeleler yürünebilir güverte ----------
const KPIER=[];
{const _dy=deckY;deckY=function(x,z){let y=_dy(x,z);if(KPIER.length&&inKH(x,z))for(const p of KPIER){const dx=x-p.x,dz=z-p.z;const al=dx*p.ux+dz*p.uz,ac=-dx*p.uz+dz*p.ux;if(al>-2.5&&al<p.L&&Math.abs(ac)<1.35)y=Math.max(y,p.y)}return y}}
const kWet=(x,z)=>{const lx=x-KH.x,lz=z-KH.z;const dl=Math.hypot(lx+75,lz-15);if(dl<43)return true;if(Math.abs(lx)<236&&Math.abs(lz-160)<12.5)return true;if((dl<70||Math.abs(lz-160)<24)&&H(x,z)<KH.wy+.45)return true;return false};
{const _w=walkable;walkable=function(x,z){if(inKH(x,z)&&deckY(x,z)<-1e8&&kWet(x,z))return false;return _w(x,z)}}
function kPiers(){const [ox,oz]=KL(-75,15);for(const [a,L] of [[.6,14],[2.2,12],[4.4,16]]){const ry=a+Math.PI;const px=ox+Math.sin(a)*38,pz=oz+Math.cos(a)*38;KPIER.push({x:px,z:pz,ux:Math.sin(ry),uz:Math.cos(ry),L,y:KH.wy+.75})}
 // kıyı köpüğü ve sığ su halkası
 const ft=kcv(512,32,(x,w,h,r)=>{x.clearRect(0,0,w,h);for(let i=0;i<500;i++){x.fillStyle=`rgba(240,250,245,${r()*.5})`;x.beginPath();x.arc(r()*w,h*.3+r()*h*.5,1+r()*3,0,7);x.fill()}},true);
 const fm=new THREE.MeshBasicMaterial({map:ft,transparent:true,depthWrite:false,opacity:.55});ft.wrapS=THREE.RepeatWrapping;ft.repeat.set(6,1);const ring=new THREE.Mesh(new THREE.RingGeometry(38.5,41.5,96,1),fm);ring.rotation.x=-Math.PI/2;ring.position.set(ox,KH.wy+.04,oz);scene.add(ring);KD.foam=ft;
 const sh=new THREE.Mesh(new THREE.RingGeometry(30,39,96,1),new THREE.MeshBasicMaterial({color:0x7ad8c8,transparent:true,opacity:.18,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.set(ox,KH.wy+.02,oz);scene.add(sh);
 const W=khWaterMat();W.color.set(0x1f8a86);W.roughness=.12;W.metalness=0;W.opacity=.9}
{const _u=update;update=function(dt){_u(dt);if(KD.foam)KD.foam.offset.x+=dt*.01}}
// fareyle suya tıklanırsa: en yakın güvenli kıyıya yürü
{const _mt=goTo;{goTo=function(x,z,...a){if(inKH(x,z)&&deckY(x,z)<-1e8&&kWet(x,z)){const dx=x-P.x,dz=z-P.z,L=Math.hypot(dx,dz);let k=1;for(;k>0;k-=.04)if(walkable(P.x+dx*k,P.z+dz*k))break;if(k<=0){log('Suya giremezsin.','#ff9a70');return false}x=P.x+dx*k;z=P.z+dz*k}return _mt(x,z,...a)}}}
// ---------- gerçek kaya modelleri (Poly Haven, CC0): kum taşı kayalıklar, kaya yüzeyleri, iri kayalar ----------
async function kRealRocks(){const ids=['namaqualand_cliff_01','rock_face_01','boulder_01'];const L={};for(const id of ids){try{L[id]=await modelLOD(id,[70,260])}catch(e){console.warn('rock',id,e)}}
 let sd=777;const rr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};const tint=g=>{if(!g)return;for(const lv of g.levels||[])for(const p of lv)if(p.mat&&!p.mat.userData.kt){p.mat.userData.kt=1;p.mat.color&&p.mat.color.lerp(new THREE.Color(0xe0b080),.35)}};Object.values(L).forEach(tint);
 const put=(id,lx,lz,s,sink=.25)=>{const g=L[id];if(!g)return;const [x,z]=KL(lx,lz);if(Math.hypot(lx,lz)<190||pathDist(x,z)<8)return;g.add(M4(x,H(x,z)-s*g.size.y*sink,z,rr()*6.28,s));COL.push({x,z,r:Math.max(1,s*Math.max(g.size.x,g.size.z)*.38)})};
 // kanyon duvarı eteklerinde kayalıklar
 for(let i=0;i<26;i++){const lz=-230+i*18,cx=kCanyonX(lz);put('namaqualand_cliff_01',cx+(i%2?44:-44)+rr()*6,lz,2.2+rr()*1.4,.3)}
 // akrep vadisi kenarı
 for(let i=0;i<22;i++){const a=i/22*6.283;if(Math.cos(a-Math.PI)>.75)continue;put(i%3?'namaqualand_cliff_01':'rock_face_01',470+Math.cos(a)*150,110+Math.sin(a)*150,2+rr()*1.5,.35)}
 // dağ etekleri ve çöl genelinde küçük kaya grupları
 for(let i=0;i<70;i++){const a=rr()*6.283,d=230+rr()*380,lx=Math.cos(a)*d,lz=Math.sin(a)*d;const [x,z]=KL(lx,lz);if(!walkable(x,z))continue;const k=rr();
  if(k<.55){put('boulder_01',lx,lz,.8+rr()*1.6,.3);if(rr()<.6)put('boulder_01',lx+R(2,4),lz+R(-3,3),.4+rr()*.6,.3)}else put('rock_face_01',lx,lz,1+rr()*1.2,.4)}
 for(const g of Object.values(L))if(g)g.finalize()}
// ---------- kurulum ----------
{const _bw=buildWorld2;buildWorld2=async function(){await _bw();const D=dMats();const cg=KH.wy+4;// şehir platosu yüksekliği
  for(const k of ['sand','sandL','sandD'])kWeather(D[k],10,1);kWeather(D.rock,0,.6);if(D.plank){D.plank.metalness=0;D.plank.roughness=Math.max(D.plank.roughness,.85)}
  D.gold.metalness=.8;D.gold.roughness=.38;D.bronze.roughness=.5;
  try{kPiers()}catch(e){console.warn('piers',e)}try{await kRealRocks()}catch(e){console.warn('rocks',e)}}}
window.__kwet=(lx,lz)=>[kWet(KH.x+lx,KH.z+lz),walkable(KH.x+lx,KH.z+lz),deckY(KH.x+lx,KH.z+lz)];
