/* =================== GÖVDE ÇARPIŞMASI VE SEÇİM HALKASI ===================
   Gövde: oyuncu; yaratık, köylü ve diğer oyuncuların içinden geçemez, yanlarından kayar.
   Yalnız kendi karakterim itilir. Kalabalıkta sıkışırsa kısa süre aralarından sıyrılır; kimse yolu kapatamaz.
   Halka: seçili oyuncu, yaratık, patron ve taşın altında dönen, zemine oturan tek çizimlik işaret. */
/* İki gövde için yeni uzaklık. once: önceki karedeki uzaklık. İç içe kalmış gövde sıçramadan ayrılır, yeni giriş olmaz. */
const kdGovdeMesafe=(d,once,R,dt)=>d>=R?d:Math.min(R,Math.max(d,once)+1.6*dt);
const kdGovde={once:new Map(),yeni:new Map(),x:0,z:0,t:0,serbest:0};
const KD_GOVDE_BEN=()=>mount?.80:.42;
function kdGovdeIt(k,x,z,R,dt){
 let dx=P.x-x,dz=P.z-z,d=Math.hypot(dx,dz);if(d>R+3)return false;const once=kdGovde.once.get(k)??d;
 if(d>=R||kdGovde.serbest>0){kdGovde.yeni.set(k,d);return false}
 if(d<.02){dx=-Math.sin(face);dz=-Math.cos(face)}else{dx/=d;dz/=d}
 const y=kdGovdeMesafe(d,once,R,dt),kay=moving&&once>=d-1e-6?(Math.sin(face)*dz-Math.cos(face)*dx>=0?1:-1)*1.3*dt:0;
 // Tam karşıdan gelince de takılmaz: gövdenin çevresinden kayar.
 const nx=x+dx*y+dz*kay,nz=z+dz*y-dx*kay;if(moveOk(P.x,P.z,nx,nz)){P.x=nx;P.z=nz}
 kdGovde.yeni.set(k,Math.hypot(P.x-x,P.z-z));return true}
function kdGovdeTick(dt){
 const G=kdGovde,yol=Math.hypot(P.x-G.x,P.z-G.z);G.serbest=Math.max(0,G.serbest-dt);
 if(!started||dead||dash||!me||(me.an.lock>0&&!moving)){G.once.clear();G.x=P.x;G.z=P.z;return} // yetenek atılmaları kendi yolunu izler
 G.yeni.clear();let deg=false;
 for(const e of ents){
  if(e.dead||e.kdDuel||e.korKey||e.kind==='stone'||e.obj?.visible===false||Math.abs(e.x-P.x)>6||Math.abs(e.z-P.z)>6)continue;
  const R=KD_GOVDE_BEN()+kdBodyRadius(e);
  if(moving){if(kdGovdeIt(e,e.x,e.z,R,dt))deg=true;continue}
  // Ben dururken üstüme gelen yaratık durur; beni itmez.
  const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);if(d>=R||d<.02||e.chief||e.kind!=='mob'||kdTogether()&&!kdDrives(e))continue;
  const s=Math.min(R-d,2.2*dt),x=e.x+dx/d*s,z=e.z+dz/d*s;if(moveOk(e.x,e.z,x,z)){e.x=x;e.z=z}}
 for(const [id,a] of kdPeers){if(!a.ch||a.kdHidden||a.v.dead||kdFast.get(id)?.hide)continue;const p=a.ch.obj.position;
  if(moving||Math.hypot(p.x-P.x,p.z-P.z)<.6)if(kdGovdeIt(id,p.x,p.z,KD_GOVDE_BEN()+(a.ctx?.[7]?.80:.42),dt))deg=true}
 if(moving)for(const n of NPCS)if(n.an&&Math.abs(n.x-P.x)<4&&Math.abs(n.z-P.z)<4&&kdGovdeIt(n,n.x,n.z,KD_GOVDE_BEN()+.42,dt))deg=true;
 const ileri=Math.hypot(P.x-G.x,P.z-G.z);G.t=moving&&deg&&ileri<1.4*dt?G.t+dt:Math.max(0,G.t-dt*2);if(G.t>.45){G.t=0;G.serbest=.8}
 [G.once,G.yeni]=[G.yeni,G.once];G.x=P.x;G.z=P.z}
{const old=kdKorPush;let son=0;kdKorPush=function(){old();const dt=Math.min(.1,Math.max(0,now-son));son=now;kdGovdeTick(dt)}}

/* ---- seçim halkası ---- */
const KD_SEC_N=56,kdSec={id:'',e:null,t:0,m:null,oyuncu:''};
const KD_SEC_RENK={yaratik:0xff4632,elit:0xff9a2c,patron:0xc060ff,tas:0x58d4ff,dost:0x7dff8a,dusman:0xff3626};
function kdSecKur(){
 const g=new THREE.BufferGeometry(),n=KD_SEC_N+1,uv=new Float32Array(n*4),ix=[];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3).setUsage(THREE.DynamicDrawUsage));
 for(let i=0;i<n;i++){uv.set([i/KD_SEC_N,0,i/KD_SEC_N,1],i*4);if(i<KD_SEC_N){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3)}}
 g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(ix);
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{t:{value:0},f:{value:0},c:{value:new THREE.Color()}},vertexShader:KD_FX_VS,
  fragmentShader:`varying vec2 vUv;uniform float t,f;uniform vec3 c;
  float yay(float a,float n,float d){float x=fract(a*n);return smoothstep(0.,.06,x)*smoothstep(d,d-.10,x);}
  void main(){float v=vUv.y,cizgi=smoothstep(.80,.86,v)*smoothstep(1.,.94,v);
   float a=fract(vUv.x+t*.16),kol=yay(a,3.,.62)*smoothstep(.30,.38,v)*smoothstep(.72,.64,v);
   float b=fract(vUv.x-t*.10),dis=yay(b,12.,.34)*smoothstep(.02,.10,v)*smoothstep(.24,.16,v);
   float ic=max(max(cizgi*.85,kol),dis*.8),golge=smoothstep(0.,.35,v)*smoothstep(1.,.9,v)*.30,alfa=max(ic,golge*(1.-ic));
   gl_FragColor=vec4(mix(vec3(.02),c*(1.+.25*kol),clamp(ic*1.3,0.,1.)),alfa*f);
   #include <colorspace_fragment>
  }`,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
 m.frustumCulled=false;m.renderOrder=4;m.name='kd_secim_halkasi';m.visible=false;scene.add(m);return m}
// Uzun gövdeli hayvanda halka burundan sağrıya kadar çevreler.
function kdSecBoy(e){const b=e.obj.userData?.kdPickBounds,s=e.obj.scale;return b?Math.min(3.2,Math.max(.5,Math.hypot(Math.max(-b[0],b[3])*s.x,Math.max(-b[2],b[5])*s.z)*.88)):kdBodyRadius(e)+.2}
function kdSecHedef(){
 if(target&&!target.dead&&target.obj?.visible!==false){const e=target,oy=!!(e.kdPvp||e.kdDuel);if(!oy||kdSec.oyuncu)kdSec.oyuncu='';
  return{k:e,x:e.x,z:e.z,r:oy?.78:e.kind==='stone'?(e.obj.userData.r||1.6)*1.12+1.05:e.kind==='boss'?Math.max(1.3*sizeOf(e),kdSecBoy(e)+.3):kdSecBoy(e)+.15,c:oy?'dusman':e.kind==='boss'||e.chief?'patron':e.kind==='stone'?'tas':e.elite?'elit':'yaratik'}}
 const a=kdSec.oyuncu&&kdPeers.get(kdSec.oyuncu);if(!a?.ch||a.kdHidden)return null;const p=a.ch.obj.position;if(Math.hypot(p.x-P.x,p.z-P.z)>50){kdSec.oyuncu='';return null}
 return{k:a,x:p.x,z:p.z,r:a.ctx?.[7]?1.35:.78,c:'dost'}}
function kdSecCiz(dt){
 tRing.visible=false;const h=started&&!dead?kdSecHedef():null;if(!h){if(kdSec.m)kdSec.m.visible=false;kdSec.e=null;return}
 const m=kdSec.m??=kdSecKur(),u=m.material.uniforms,p=m.geometry.attributes.position,b=p.array;if(kdSec.e!==h.k){kdSec.e=h.k;kdSec.t=0}
 kdSec.t=Math.min(1,kdSec.t+dt*5);u.t.value=(u.t.value+dt)%1000;u.f.value=kdSec.t;u.c.value.set(KD_SEC_RENK[h.c]);
 const y0=gY(h.x,h.z),k=1+.35*(1-kdSec.t)**2,r1=h.r*k,r0=Math.max(.2,r1-Math.min(.42,.16+h.r*.16));
 for(let i=0;i<=KD_SEC_N;i++){const a=i/KD_SEC_N*Math.PI*2,c=Math.cos(a),s=Math.sin(a),y=clamp(gY(h.x+c*r1,h.z+s*r1)-y0,-h.r,h.r)+.05,o=i*6;b[o]=c*r1;b[o+1]=y;b[o+2]=s*r1;b[o+3]=c*r0;b[o+4]=y;b[o+5]=s*r0}
 p.needsUpdate=true;m.position.set(h.x,y0,h.z);m.visible=true}
{const old=tickMarks;tickMarks=function(dt){old(dt);kdSecCiz(dt)}}
{const old=kdPlayerMenu;kdPlayerMenu=function(id){const r=old.apply(this,arguments);if(id){kdSec.oyuncu=id;if(target&&!target.kdPvp&&!target.kdDuel)setTarget(null)}else kdSec.oyuncu='';return r}}
window.__secim={ents:()=>ents.filter(e=>!e.dead&&e.kind==='mob').sort((a,b)=>d2(a)-d2(b)),R:e=>kdR(KD_GOVDE_BEN()+kdBodyRadius(e)),sec:k=>setTarget(ents.filter(e=>!e.dead&&e.kind===k).sort((a,b)=>d2(a)-d2(b))[0]),s:kdSec,g:kdGovde,yaricap:()=>ents.filter(e=>!e.dead&&d2(e)<30).map(e=>[cfgOf(e).name,kdR(kdBodyRadius(e)),kdR(d2(e))])};
