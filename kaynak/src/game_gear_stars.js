/* +7, +8, +9 zırh: yıldız tonu giyilen zırhtan örneklenir. Metal canlanması game_gear.js'tedir; burada levhaların üzerinde
   yerinde çakıp sönen ince parıltı yıldızları çizilir. İskelete bağlıdır, karşı oyuncuda da görünür. Tek çizim çağrısı. */
const KD_ARMOR_STAR={7:{n:12,size:.089},8:{n:20,size:.106},9:{n:30,size:.129}};
const KD_ASTAR_VS=`attribute vec2 c2;attribute vec4 d;uniform float t,size;varying vec2 vC;varying float vA,vH;
#include <common>
#include <skinning_pars_vertex>
void main(){float k=fract(t*(.30+.34*d.y)+d.x);
#include <skinbase_vertex>
vec3 transformed=position;vec3 objectNormal=normal;
#include <skinnormal_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vec3 n=normalize(mat3(modelMatrix)*objectNormal);w.xyz+=n*.018;
float on=smoothstep(0.,.16,k)*(1.-smoothstep(.18,.52,k));vec4 m=viewMatrix*w;m.z+=.06;
float a=.25*(d.w-.5)+k*.7;vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*c2;vA=on*smoothstep(-.15,.25,dot(n,normalize(cameraPosition-w.xyz)));vH=d.z;vC=c2;m.xy+=q*size*(.55+.90*d.z*d.z)*(.25+.75*on);gl_Position=projectionMatrix*m;}`;
const KD_ASTAR_FS=`uniform vec3 c,h;uniform float f;varying vec2 vC;varying float vA,vH;
void main(){vec2 q=abs(vC),e=abs(vec2(vC.x+vC.y,vC.x-vC.y))*.7071;float r=length(vC);
float s=exp(-q.x*34.-q.y*3.4)+exp(-q.y*34.-q.x*3.4)+.42*(exp(-e.x*42.-e.y*7.)+exp(-e.y*42.-e.x*7.))+1.5*exp(-r*r*70.)+.10*exp(-r*r*9.);s*=1.-smoothstep(.72,1.,r);
gl_FragColor=vec4(mix(c,h,clamp(.12+s*.42,0.,1.)),clamp(s,0.,1.)*vA*f);}`;
const kdAStarLive=new Set();
function kdArmorStarDrop(a){const s=a?.stars;if(!s)return;a.stars=null;kdAStarLive.delete(s);s.pts.removeFromParent();s.pts.material.dispose();s.pts.geometry.dispose()}
function kdArmorStarMake(a,plus){
 const L=KD_ARMOR_STAR[plus],g=a.skin.geometry,P=g.attributes.position,N=g.attributes.normal,I=g.attributes.skinIndex,W=g.attributes.skinWeight;if(!P||!N||!I||!W)return null;
 // Yüzeye eşit dağılım: birbirine en uzak noktalar seçilir.
 const pick=[],v=new THREE.Vector3(),box=g.boundingBox||(g.computeBoundingBox(),g.boundingBox),far=box.getSize(new THREE.Vector3()).length();let sd=plus*977+P.count;const r=()=>(sd=sd*16807%2147483647)/2147483647;
 for(let i=0;i<L.n;i++){let best=0,bd=-1;for(let k=0;k<14;k++){const j=Math.floor(r()*P.count);v.fromBufferAttribute(P,j);let m=far;for(const q of pick)m=Math.min(m,q.p.distanceTo(v));if(m>bd){bd=m;best=j}}pick.push({j:best,p:new THREE.Vector3().fromBufferAttribute(P,best)})}
 const n=L.n*4,A=k=>new Float32Array(n*k),pos=A(3),nor=A(3),c2=A(2),d=A(4),si=new Uint16Array(n*4),sw=A(4),ix=[];
 pick.forEach(({j},i)=>{const e=[r(),r(),r(),r()];for(let k=0;k<4;k++){const o=i*4+k;pos.set([P.getX(j),P.getY(j),P.getZ(j)],o*3);nor.set([N.getX(j),N.getY(j),N.getZ(j)],o*3);c2.set([k&1?1:-1,k&2?1:-1],o*2);d.set(e,o*4);for(let q=0;q<4;q++){si[o*4+q]=I.getComponent(j,q);sw[o*4+q]=W.getComponent(j,q)}}const o=i*4;ix.push(o,o+1,o+2,o+1,o+3,o+2)});
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('c2',new THREE.BufferAttribute(c2,2));G.setAttribute('d',new THREE.BufferAttribute(d,4));G.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));G.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));G.setIndex(ix);
 const make=(geo,m,o)=>{const s=new THREE.SkinnedMesh(geo,m);s.position.copy(a.skin.position);s.quaternion.copy(a.skin.quaternion);s.scale.copy(a.skin.scale);s.frustumCulled=false;s.castShadow=s.receiveShadow=false;s.renderOrder=o;s.userData.kdEquipment=s.userData.kdWeaponFlame=true;a.skin.parent.add(s);s.bind(a.skin.skeleton,a.skin.bindMatrix.clone());s.bindMode=a.skin.bindMode;return s};
 const pts=make(G,kdForgeMat(KD_ASTAR_VS,KD_ASTAR_FS,kdGearGlintTone(a.skin,L),{size:{value:L.size}}),9);pts.name='kd_zirh_yildiz';
 const s={plus,pts,age:0,skin:a.skin};kdAStarLive.add(s);return a.stars=s}
{const old=tickWeaponAura;tickWeaponAura=function(dt){old(dt);
 const a=me?.kdArmor,plus=Math.min(9,P.eq?.zirh?.plus||0);if(!a)return;if(a.stars&&(a.stars.plus!==plus||a.stars.skin!==a.skin))kdArmorStarDrop(a);if(plus<7)return;
 const s=a.stars||kdArmorStarMake(a,plus);if(!s)return;s.age+=dt;{const m=s.pts;m.visible=!dead&&a.skin.visible;m.material.uniforms.t.value=s.age;m.material.uniforms.f.value=Math.min(1,s.age*1.6)*.57}}}
{const old=kdArmorDetach;kdArmorDetach=function(actor){kdArmorStarDrop(actor?.kdArmor);return old(actor)}}
// Çanta ve kuşanılanlarda +7 ve üstü eşyanın simgesinde de yıldızlar parlar.
{const old=kdItemIcon;kdItemIcon=function(it){const h=old(it),p=Math.min(9,it?.plus||0);if(p<7||!it||it.type==='kanat')return h;const c=it.type==='silah'?'#'+new THREE.Color(KD_FORGE_LOOK[p].c).getHexString():'#ffe9b8';
 return h+'<span class="kd-yildiz" style="--yc:'+c+'">'+[[20,24],[72,16],[48,52],[80,62],[24,76],[60,84]].slice(0,p-3).map(([x,y],i)=>'<i style="left:'+x+'%;top:'+y+'%;animation-delay:'+(-i*.47).toFixed(2)+'s"></i>').join('')+'</span>'}}
