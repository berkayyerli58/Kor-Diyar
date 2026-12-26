/* =================== PET SİSTEMİ ===================
   Beş özgün yavru (tools/petler.py ile yontuldu). Her petin kendi seviyesi, tecrübesi ve sahibini
   güçlendiren üç efsunu vardır. Pet yanındayken kazandığın tecrübenin yarısı kadar öğrenir, senden
   yüksek seviyeye çıkamaz ve seviyesi arttıkça büyür. */
for(const k of Object.keys(PETS))delete PETS[k];
Object.assign(PETS,{
 kaplumbaga:{n:'Kristal Sırt',tag:.88,tur:'Kaplumbağa',price:8000,lvl:3,h:.62,col:0x5fe0d0,c:'#7fe9dc',b:[['hpp','Can',2,.13],['defp','Savunma',2,.11],['reduce','Hasar azaltma',.5,.035]]},
 tilki:{n:'Dokuz Kuyruk',tur:'Ruh tilkisi',price:12000,lvl:5,h:.72,col:0xff6a4a,c:'#ff9a80',autoGold:true,b:[['mpp','SP',2,.14],['crit','Kritik vuruş',.5,.055],['goldb','Akçe kazancı',4,.26]]},
 orumcek:{n:'Obsidyen Pençe',tag:.80,tur:'Örümcek',price:18000,lvl:8,h:.58,col:0xa24bff,c:'#c79bff',b:[['pierce','Delici vuruş',.5,.055],['aspd','Saldırı hızı',1,.09],['vsmon','Canavara karşı',1.5,.11]]},
 golem:{n:'Kor Yürek',tur:'Taş golem',price:26000,lvl:12,h:.86,col:0xff7a22,c:'#ffa866',b:[['vsstone','Kor Taşına karşı',2,.18],['defp','Savunma',2,.10],['hpp','Can',1.5,.10]]},
 ejder:{n:'Kızıl Yavru',tag:1.12,tur:'Ejder',price:40000,lvl:15,h:.95,col:0xff8a3a,c:'#ff9a5a',b:[['atkp','Saldırı',1.5,.11],['vsboss','Patrona karşı',2,.13],['leech','Can emme',.3,.022]]}
});
const KD_PET_MAX=100,KD_PET_EVRE=[[1,'Yavru'],[10,'Genç'],[25,'Yetişkin'],[50,'Kadim']];
const kdPetStage=l=>l>=50?3:l>=25?2:l>=10?1:0;
const kdPetNeed=l=>Math.round(need(l)*1.5);// tecrübenin yarısını aldığı için sahibinden üç kat yavaş büyür
const kdPetScale=l=>.62+.86*(1-Math.exp(-(l-1)/24));
const kdPetVal=(b,l)=>Math.round((b[2]+b[3]*(l-1))*100)/100;
function kdPetData(id,p=P){p.petb??={};const d=p.petb[id];return p.petb[id]=d&&Number.isFinite(d.lvl)?d:{lvl:1,exp:0,born:Date.now(),name:''}}
const kdPetOwn=id=>!!PETS[id]&&(P.mats?.['pet_'+id]||0)>0;
const kdPetName=id=>P.petb?.[id]?.name||PETS[id].n;
for(const [id,p] of Object.entries(PETS))MATDEF['pet_'+id]={n:'Pet: '+p.n,c:p.c,d:p.tur+'. Sağ tıkla: yanına çağır ya da geri gönder.',pet:id,img:'ic_pet_'+id+'.webp',act:'Çağır · Gönder',group:'beast'};
/* ---- model ---- */
const KD_PET_GEO=new Map(),kdPetClock={value:0};
function kdPetLoad(id){
 if(!KD_PET_GEO.has(id)){const p=(async()=>{const r=await fetch('assets/pets/'+id+'.pet');if(!r.ok)throw Error('Pet dosyası '+r.status);return kdPetRead(await r.arrayBuffer())})();KD_PET_GEO.set(id,p);p.catch(()=>KD_PET_GEO.delete(id))}
 return KD_PET_GEO.get(id)}
function kdPetRead(buf){
 const v=new DataView(buf),L=v.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,L)));let o=8+L;const n=h.n,take=(T,k)=>{const a=new T(buf.slice(o,o+n*k*T.BYTES_PER_ELEMENT));o+=n*k*T.BYTES_PER_ELEMENT;return a};
 const q=take(Uint16Array,3),N=take(Int8Array,3),C=take(Uint8Array,3),E=take(Uint8Array,2),I=take(Uint8Array,4),W=take(Uint8Array,4),F=new Uint16Array(buf.slice(o,o+h.f*6)),P3=new Float32Array(n*3),col=new Float32Array(n*3),c=new THREE.Color();
 for(let i=0;i<n;i++){for(let k=0;k<3;k++)P3[i*3+k]=h.lo[k]+q[i*3+k]/65535*(h.hi[k]-h.lo[k]);c.setRGB(C[i*3]/255,C[i*3+1]/255,C[i*3+2]/255,THREE.SRGBColorSpace);col.set([c.r,c.g,c.b],i*3)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P3,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3,true));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('kem',new THREE.BufferAttribute(E,2,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(I,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4,true));g.setIndex(new THREE.BufferAttribute(F,1));g.computeBoundingSphere();g.boundingSphere.radius*=1.3;
 return {g,h}}
const KD_PET_NOISE=`float kh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float kn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(kh(i),kh(i+vec3(1,0,0)),f.x),mix(kh(i+vec3(0,1,0)),kh(i+vec3(1,1,0)),f.x),f.y),mix(mix(kh(i+vec3(0,0,1)),kh(i+vec3(1,0,1)),f.x),mix(kh(i+vec3(0,1,1)),kh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float kc(vec3 x){vec3 i=floor(x),f=fract(x);float a=9.,b=9.;for(int k=0;k<27;k++){vec3 o=vec3(float(k%3)-1.,float((k/3)%3)-1.,float(k/9)-1.);vec3 h=vec3(kh(i+o),kh(i+o+7.3),kh(i+o+13.7));float d=length(o+h*.8+.1-f);if(d<a){b=a;a=d;}else b=min(b,d);}return b-a;}`;
// Doku ayrıntısı modelin kendi uzayında üretilir: 0 kürk, 1 pul, 2 taş, 3 kabuk.
function kdPetMat(detail){
 const u={pT:kdPetClock,pGlow:{value:1}},m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:detail===3?.25:.02,envMapIntensity:1.05});
 const H=['kn(p*vec3(70.,26.,34.))*.6+kn(p*vec3(130.,44.,60.))*.4','smoothstep(.0,.34,kc(p*30.))*.9+kn(p*70.)*.12','kn(p*22.)*.55+kn(p*58.)*.45','kn(p*34.)*.5+smoothstep(0.,.22,kc(p*15.))*.4'][detail],A=[.0030,.0052,.0085,.0030][detail];
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 kem;varying vec2 vKem;varying vec3 vRest;').replace('#include <begin_vertex>','#include <begin_vertex>\nvKem=kem;vRest=position;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vKem;varying vec3 vRest;uniform float pT,pGlow;\n'+KD_PET_NOISE+'\nfloat ph(vec3 p){return '+H+';}')
  .replace('#include <roughnessmap_fragment>','float kH=ph(vRest);diffuseColor.rgb*=.80+.34*kH;float roughnessFactor=clamp(vKem.y+.16*(.5-kH),.08,1.);')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hx=dFdx(kH),hy=dFdy(kH);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(hx*r1+hy*r2);float fw=length(dx)+length(dy);normal=normalize(abs(dt)*normal-${A.toFixed(4)}*smoothstep(.030,.004,fw)*gr);}`)
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  {float e=vKem.x*pGlow*(.80+.20*sin(pT*2.1+vRest.y*7.));totalEmissiveRadiance+=vColor.rgb*vColor.rgb*e*2.1+vColor.rgb*e*.55;
   float f=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);totalEmissiveRadiance+=vColor.rgb*f*${detail===0?'.30':'.13'};}`)};
 m.customProgramCacheKey=()=>'kd-pet-'+detail;m.userData.pet=u;return reg(m)}
const KD_PET_EYE=new Map();
function kdPetEye(hex){
 if(KD_PET_EYE.has(hex))return KD_PET_EYE.get(hex);const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),col=new THREE.Color(hex),css=k=>'#'+col.clone().multiplyScalar(k).getHexString();
 x.fillStyle='#0b0709';x.fillRect(0,0,128,128);const g=x.createRadialGradient(64,68,6,64,64,40);g.addColorStop(0,css(1.5));g.addColorStop(.55,css(.95));g.addColorStop(.9,css(.35));g.addColorStop(1,'#0b0709');x.fillStyle=g;x.beginPath();x.arc(64,64,41,0,7);x.fill();
 x.globalAlpha=.35;x.strokeStyle='#fff3d0';for(let i=0;i<34;i++){const a=i/34*6.283;x.beginPath();x.moveTo(64+Math.cos(a)*15,64+Math.sin(a)*15);x.lineTo(64+Math.cos(a)*(29+i%3*3),64+Math.sin(a)*(29+i%3*3));x.stroke()}x.globalAlpha=1;
 x.fillStyle='#050304';x.beginPath();x.ellipse(64,64,9,25,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.ellipse(50,46,9,11,-.5,0,7);x.fill();x.globalAlpha=.6;x.beginPath();x.arc(78,80,4.5,0,7);x.fill();
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=reg(new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.62,roughness:.08,envMapIntensity:1.4}));KD_PET_EYE.set(hex,m);return m}
let KD_EYE_GEO=null;
function kdEyeGeo(){if(KD_EYE_GEO)return KD_EYE_GEO;const g=new THREE.SphereGeometry(1,22,16),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getZ(i)>-.1?.5+p.getX(i)*.5:0,p.getZ(i)>-.1?.5+p.getY(i)*.5:0);return KD_EYE_GEO=g}
const KD_PET_HALO='varying vec2 vUv;uniform float uAge,uK;uniform vec3 uBase,uHi;void main(){vec2 p=vUv*2.-1.;float r=length(p),a=atan(p.y,p.x);float g=exp(-r*r*5.)*.30*uK;float q=exp(-pow((r-.72)/.018,2.))*(.35+.65*pow(abs(sin(a*2.+uAge*.7)),3.))+exp(-pow((r-.60)/.010,2.))*pow(abs(sin(a*3.-uAge*.9)),6.);gl_FragColor=vec4(mix(uBase,uHi,q),(g+q*.55*step(1.5,uK))*(1.-smoothstep(.85,1.,r)));}';
class KdPetAnim{
 constructor(r){this.r=r;this.t=Math.random()*9;this.w=0;this.run=0;this.lock=0;this.goal=0;this.blink=2;this.joy=0}
 loop(n,sp=1){this.goal=n==='run'?1:n==='walk'?.55:0;this.rate=n==='idle'?1:Math.max(.7,Math.min(1.5,sp))}once(n){if(n==='joy')this.joy=1}reset(){}
 update(dt){
  const {b,id}=this.r,S=Math.sin,C=Math.cos;this.w+=(this.goal-this.w)*Math.min(1,dt*7);const w=this.w,i=1-Math.min(1,w*1.8);this.t+=dt*(1.9+w*8.5*(this.rate||1));const t=this.t,s=performance.now()/1000+(this.r.seed||0);
  if(this.joy>0)this.joy=Math.max(0,this.joy-dt/1.1);const J=S(Math.PI*(1-this.joy))*(this.joy>0?1:0);
  const set=(n,x=0,y=0,z=0)=>{const q=b[n];if(q)q.rotation.set(x,y,z)},breath=S(s*1.9);
  const body=b.body,rest=body.userData.p;let lift=breath*.006*i+Math.abs(S(t))*.040*w+J*.34;
  set('head',.05*breath*i-.10*w+.05*S(t*2)*w,.28*S(s*.55)*i*Math.abs(S(s*.21)),.12*S(s*.43)*i);set('neck',-.04*breath*i,.10*S(s*.55)*i,0);set('jaw',.10*Math.max(0,S(s*.8))*i+.16*w);
  if(id==='orumcek'){lift=breath*.010*i+.014*S(t*2)*w+J*.25;set('ab',.05*S(s*1.6),.05*S(t)*w,0);set('fangL',0,0,.10*S(s*3.1));set('fangR',0,0,-.10*S(s*3.1));set('body',0,.03*S(t)*w,0);
   for(let k=0;k<4;k++)for(const [q,d] of [['L',1],['R',-1]]){const f=t*1.25+(k%2)*Math.PI+(d>0?0:Math.PI),u=Math.max(0,S(f))*w,sw=C(f)*w*.42+.03*S(s*1.3+k)*i;set(q+k,0,-sw*d,u*.34*d+.02*breath*d);set(q+k+'b',0,0,-u*.20*d)}}
  else if(id==='golem'){lift=breath*.008*i+Math.abs(S(t))*.030*w+J*.30;set('body',.10*w,.10*S(t)*w,.05*S(t)*w);set('FL',S(t)*.75*w);set('FR',-S(t)*.75*w);set('AL',-S(t)*.65*w-J*2.4,0,.05+.04*breath*i);set('AR',S(t)*.65*w-J*2.4,0,-.05-.04*breath*i);set('AL2',-.30*w-.08*i);set('AR2',-.30*w-.08*i)}
  else{
   const hop=this.goal===1&&id==='tilki',A=id==='kaplumbaga'?.42:.70;set('body',.05*S(t*2)*w-J*.35,.04*S(t)*w,.03*S(t)*w);
   for(const [n,p] of [['FL',0],['FR',hop?.5:Math.PI],['BL',hop?Math.PI:Math.PI],['BR',hop?Math.PI+.5:0]]){const f=t+p;set(n,S(f)*A*w-J*.7,0,0);set(n+'2',Math.max(0,C(f))*(n[0]==='F'?.75:-.75)*A*w*(n[0]==='F'?1:-1)+J*.6,0,0)}
   set('tail',.05*breath,.20*S(s*1.3)*i+.22*S(t)*w);set('tail2',0,.24*S(s*1.3-.7)*i+.26*S(t-.7)*w);set('tail3',-.10,.28*S(s*1.3-1.4)*i+.30*S(t-1.4)*w);
   for(let k=0;k<9;k++){set('t'+k,.10*S(s*1.25+k*.9)+.30*w,.09*S(s*.9+k*1.3),.06*S(s*1.1+k*.7));set('t'+k+'b',.14*S(s*1.25+k*.9-.8)+.16*w,.12*S(s*.9+k*1.3-.8),.10*S(s*1.1+k*.7-.8))}
   const e=Math.max(0,S(s*2.7))**14*.35;set('earL',0,0,-e);set('earR',0,0,e*.6);
   if(b.wingL){const fl=Math.max(w>.7?1:0,J>0?1:0);this.fl=(this.fl||0)+(fl-(this.fl||0))*Math.min(1,dt*5);const k=this.fl,g=S(s*15)*.70*k;lift+=.30*k+.03*S(s*15+1.2)*k;const z=(.30-.06*breath)*(1-k)-g;set('wingL',0,.35*(1-k),-z);set('wingR',0,-.35*(1-k),z);set('wingL2',0,0,-.30*(1-k)-S(s*15-.9)*.45*k);set('wingR2',0,0,.30*(1-k)+S(s*15-.9)*.45*k)}
  }
  body.position.y=rest+lift;
  if(id==='golem')for(const n of ['FL','FR'])b[n].position.y=b[n].userData.p+J*.30;
  this.blink-=dt;const bl=this.blink<.13?Math.max(.08,Math.abs(this.blink-.065)/.065):1;if(this.blink<0)this.blink=2+Math.random()*4;for(const e of this.r.eyes)e.scale.y=e.userData.r*bl;
 }}
async function kdPetMake(id,lvl=1){
 const {g,h}=await kdPetLoad(id),root=new THREE.Group(),inner=new THREE.Group(),b={},bones=[],at={root:[0,0,0]};root.add(inner);
 for(const [n,p,c] of [['root',null,[0,0,0]],...h.bones.slice(1)]){const o=new THREE.Bone();o.name='pet_'+n;const q=p?at[p]:[0,0,0];o.position.set(c[0]-q[0],c[1]-q[1],c[2]-q[2]);o.userData.p=o.position.y;at[n]=c;b[n]=o;bones.push(o);if(p)b[p].add(o)}
 const mat=kdPetMat(h.detail),m=new THREE.SkinnedMesh(g,mat);m.add(b.root);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(bones));m.castShadow=true;m.receiveShadow=true;inner.add(m);
 const eyes=h.eyes.map(([bn,c,r,col])=>{const e=new THREE.Mesh(kdEyeGeo(),kdPetEye(col));const q=at[bn];e.position.set(c[0]-q[0],c[1]-q[1],c[2]-q[2]);e.rotation.set(-.06,Math.sign(c[0])*(id==='orumcek'?.45:.62),0,'YXZ');e.scale.setScalar(r);e.userData.r=r;b[bn].add(e);return e});
 const D=PETS[id],halo=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.7).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:{uAge:kdPetClock,uK:{value:0},uBase:{value:new THREE.Color(D.col)},uHi:{value:new THREE.Color(D.col).lerp(new THREE.Color(1,1,1),.5)}},vertexShader:KD_FX_VS,fragmentShader:KD_PET_HALO,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));halo.position.y=.05;halo.renderOrder=2;root.add(halo);
 const r={id,b,eyes,seed:Math.random()*9},out={id,obj:root,inner,mat,an:new KdPetAnim(r),ry:0,lvl:0,
  level(l){this.lvl=l;const s=kdPetStage(l);this.size=kdPetScale(l);mat.userData.pet.pGlow.value=.75+.35*s;halo.material.uniforms.uK.value=s;halo.visible=s>0;return this},
  free(){const i=csmMats.indexOf(mat);if(i>=0)csmMats.splice(i,1);mat.dispose();halo.geometry.dispose();halo.material.dispose();m.skeleton.dispose()}};
 return out.level(lvl)}
/* ---- geçiş: ışık burgusu ile belirir, aynı yolla kaybolur ---- */
const KD_PET_PUFF=`varying vec2 vUv;uniform float uAge,uDir;uniform vec3 uBase,uHi;float h(float n){return fract(sin(n*91.7)*43758.5);}
void main(){vec2 p=vUv*2.-1.;float t=mix(1.-uAge,uAge,step(0.,uDir)),v=0.,k=0.;float f=smoothstep(0.,.08,uAge)*(1.-smoothstep(.72,1.,uAge));
 for(int i=0;i<3;i++){float y=(p.y+.9)/1.7;float a=y*7.5+float(i)*2.094+uAge*9.;float w=(.50-.34*y)*(1.-.35*t);float x=sin(a)*w;float d=.55+.45*cos(a);v+=exp(-pow((p.x-x)/.045,2.))*d*smoothstep(0.,.08,y)*(1.-smoothstep(.55+.4*t,.7+.45*t,y));}
 for(int i=0;i<14;i++){float n=float(i);vec2 q=vec2((h(n)-.5)*1.1*(1.-.4*t),-.85+1.6*fract(h(n+3.)+uAge*(.5+.5*h(n+7.))));float d=length(p-q);k+=exp(-d*d*900.)*1.2+exp(-d*d*150.)*.16;}
 float b=exp(-pow(p.x/.34,2.))*exp(-pow((p.y+.35)/.55,2.))*(1.-abs(uAge*2.-1.))*.75;float r=exp(-pow((length(vec2(p.x,(p.y+.82)*3.2))-.65*t-.1)/.07,2.))*.7;
 vec3 c=mix(uBase,uHi,clamp(v*.5+k+b*.6,0.,1.));gl_FragColor=vec4(c,min(.92,(v*.55+k+b+r)*f));}`;
function kdPetPuff(x,y,z,col,dir,s=1){
 const c=new THREE.Color(col),m=new THREE.Mesh(KD_MAGIC_ORB_GEO,kdFxMaterial({base:c,hi:c.clone().lerp(new THREE.Color(1,1,1),.65)},KD_FX_VS,KD_PET_PUFF,{uDir:{value:dir}}));m.position.set(x,y+.85*s,z);m.scale.setScalar(2.1*s);m.renderOrder=8;
 kdFxAdd(m,.85,false,q=>{q.rotation.set(0,Math.atan2(camera.position.x-q.position.x,camera.position.z-q.position.z),0)},{priority:1});m.scale.setScalar(2.1*s)}
/* ---- çağırma, takip ---- */
// Petin üstünde seviyesi ve adı yazar; karşı oyuncunun petinde de görünür.
function kdPetTag(q){
 const far=dead||Math.hypot(q.x-camera.position.x,q.z-camera.position.z)>45,l=q.tag??=(()=>{const e=document.createElement('div');e.className='kd-pet-tag';$('#hud').appendChild(e);return e})();
 const name=P.petAd||kdPetName(q.id),key=q.lvl+name;if(q.tagKey!==key){q.tagKey=key;l.innerHTML='<b>Sv. '+q.lvl+'</b> ';l.append(name);l.style.color=PETS[q.id].c}
 const v=kdPetV.set(q.x,q.obj.position.y+(PETS[q.id].tag||1.05)*(q.vis||q.size)+.12,q.z).project(camera),on=!far&&v.z<1&&v.z>-1&&!(q.born<.6);
 l.style.display=on?'':'none';if(on)l.style.transform='translate(-50%,-100%) translate('+((v.x*.5+.5)*innerWidth).toFixed(1)+'px,'+((-v.y*.5+.5)*innerHeight).toFixed(1)+'px)'}
const kdPetV=new THREE.Vector3();
const kdPetGone=[];// kaybolurken küçülen petler
function kdPetDrop(fx=true){if(!pet)return;const q=pet;pet=null;q.tag?.remove();if(!fx||!q.free){scene.remove(q.obj);q.free?.();return}kdPetPuff(q.x,q.obj.position.y,q.z,PETS[q.id].col,-1,q.size);kdPetGone.push({q,t:.5});if(!kdReplay)playSnd('pick',q.x,q.z,.5)}
function kdPetPlace(q){const a=P.x-Math.sin(face)*1.7+Math.cos(face)*1.1,c=P.z-Math.cos(face)*1.7-Math.sin(face)*1.1,ok=moveOk(P.x,P.z,a,c);Object.assign(q,{x:ok?a:P.x,z:ok?c:P.z,face,born:0,gT:1});q.obj.position.set(q.x,gY(q.x,q.z),q.z);q.obj.rotation.y=face;q.obj.scale.setScalar(.01);scene.add(q.obj);pet=q;q.an.loop('idle');kdPetPuff(q.x,q.obj.position.y,q.z,PETS[q.id].col,1,q.size)}
summonPet=async function(id){
 const my=++pSeq;if(!id||!PETS[id]){kdPetDrop();P.pet=null;calc();kdPetRefresh();return}
 if(!kdPetOwn(id))return;kdPetDrop();let q;try{q=await kdPetMake(id,kdPetData(id).lvl)}catch(e){log('Pet modeli yüklenemedi.','#ff8a70');console.warn(e);return}
 if(my!==pSeq||!started){q.free();return}P.pet=id;kdPetPlace(q);playSnd('book',P.x,P.z,.5);calc();kdPetRefresh()};
function kdPetToggle(id){if(!started||dead)return;const on=pet?.id===id;log(on?kdPetName(id)+' dinlenmeye çekildi.':kdPetName(id)+' yanında.',PETS[id].c);summonPet(on?null:id).then(save)}
tickPet=function(dt){
 if(!pet)return;const q=pet,D=PETS[q.id];if(!D||!q.inner)return;
 q.born=Math.min(1,(q.born||0)+dt/.55);const k=q.born,pop1=k<1?k*k*(3-2*k)*(1+.18*Math.sin(k*Math.PI)):1;q.vis=(q.vis??q.size)+(q.size-(q.vis??q.size))*Math.min(1,dt*2.5);q.obj.scale.setScalar(q.vis*pop1);
 const side=1.15+(mount?.9:0),tx=P.x-Math.sin(face)*1.7+Math.cos(face)*side,tz=P.z-Math.cos(face)*1.7-Math.sin(face)*side,dx=tx-q.x,dz=tz-q.z,d=Math.hypot(dx,dz);
 if(d>32){q.x=tx;q.z=tz;kdPetPuff(q.x,gY(tx,tz),q.z,D.col,1,q.size)}
 else if(d>(q.go?.28:1.0)){q.go=true;const sp=Math.min(d*2.6,d>5?15:Math.max(2.2,CFG.player.walk*(1+(S.mspd||0)/100)*1.08));q.x+=dx/d*sp*dt;q.z+=dz/d*sp*dt;q.face=Math.atan2(dx,dz);q.an.loop(sp>4.2?'run':'walk',sp/(sp>4.2?7:3))}
 else{q.go=false;q.an.loop('idle');if(!moving){const f=Math.atan2(P.x-q.x,P.z-q.z);q.face+=Math.atan2(Math.sin(f-q.face),Math.cos(f-q.face))*Math.min(1,dt*1.5)}}
 q.obj.position.set(q.x,gY(q.x,q.z),q.z);const df=q.face-q.obj.rotation.y;q.obj.rotation.y+=Math.atan2(Math.sin(df),Math.cos(df))*Math.min(1,dt*9);q.an.update(dt);kdPetTag(q);
 if(D.autoGold&&!kdReplay){q.gT=(q.gT||0)-dt;if(q.gT<=0){q.gT=.5;for(const o of DROPS)if(o.d&&o.d.kind==='gold'&&Math.hypot(o.x-P.x,o.z-P.z)<9){pickDrop(o);break}}}};
{const old=update;update=function(dt){kdPetClock.value+=dt;old(dt);for(let i=kdPetGone.length-1;i>=0;i--){const g=kdPetGone[i];g.t-=dt;if(g.t<=0){scene.remove(g.q.obj);g.q.free();kdPetGone.splice(i,1)}else{g.q.obj.scale.setScalar(Math.max(.01,g.q.size*(g.t/.5)));g.q.obj.rotation.y+=dt*9;g.q.an.update(dt)}}}}
/* ---- gelişim ---- */
function kdPetGain(x){
 const id=P.pet;if(!pet||!id||!(x>0)||dead)return;const d=kdPetData(id);if(d.lvl>=KD_PET_MAX)return;
 if(d.lvl>=P.lvl){d.exp=Math.min(kdPetNeed(d.lvl)-1,d.exp+x);return}
 d.exp+=x;let up=0;while(d.lvl<Math.min(P.lvl,KD_PET_MAX)&&d.exp>=kdPetNeed(d.lvl)){d.exp-=kdPetNeed(d.lvl);d.lvl++;up++}
 if(d.lvl>=KD_PET_MAX)d.exp=0;else d.exp=Math.min(d.exp,kdPetNeed(d.lvl)-1);
 if(up){const was=kdPetStage(d.lvl-up),st=kdPetStage(d.lvl);pet.level(d.lvl);pet.an.once('joy');ringFx(pet.x,gY(pet.x,pet.z)+.2,pet.z,2.6,PETS[id].col,.8);pillarFx(pet.x,pet.z,PETS[id].col);playSnd('book',pet.x,pet.z,.7);
  log(kdPetName(id)+' seviye '+d.lvl+' oldu.',PETS[id].c);if(st>was)banner(kdPetName(id)+' büyüdü: '+KD_PET_EVRE[st][1]);calc();save()}
 kdPetRefresh()}
{const old=gainExp;gainExp=function(x){old(x);if(!kdReplay)kdPetGain(Math.round(x*.5))}}
// Yüzdeli efsunlar karakterin son değerine eklenir.
function kdPetBonus(s,p=P){const id=p.pet;if(!id||!PETS[id]||!pet||pet.id!==id)return;const l=kdPetData(id,p).lvl;
 for(const b of PETS[id].b){const v=kdPetVal(b,l),q={hpp:'hp',mpp:'mp',atkp:'atk',defp:'def'}[b[0]];if(q)s[q]=Math.round(s[q]*(1+v/100));else s[b[0]]=(s[b[0]]||0)+v}}
{const old=calc;calc=function(){old();if(S&&P&&!kdReplay)kdPetBonus(S)}}
/* ---- eski kayıt: tilki sahibi yeni tilkiye, Beç Tavuğu bedeline kavuşur ---- */
{const old=migrateP;migrateP=function(){old();if(Array.isArray(P.pets)){if(P.pets.includes('fox'))P.mats.pet_tilki=1;if(P.pets.includes('fowl'))P.gold=(P.gold||0)+3000;delete P.pets;P.pet=P.pet==='fox'?'tilki':null}if(P.pet&&!kdPetOwn(P.pet))P.pet=null}}
{const old=backToSelect;backToSelect=function(){pSeq++;kdPetDrop(false);old()}}
/* ---- pencere (P) ---- */
let kdPetSel=null,kdPetBye=0;
const kdPetIcon=id=>'<img src="assets/ui/ic_pet_'+id+'.webp" alt="" draggable="false">';
function kdPetBonusRows(id,l){return PETS[id].b.map(b=>{const v=kdPetVal(b,l),n=kdPetVal(b,Math.min(KD_PET_MAX,l+10));return '<div><dt>'+b[1]+'</dt><dd>+%'+v.toLocaleString('tr-TR')+'</dd><small>+10 Sv: %'+n.toLocaleString('tr-TR')+'</small></div>'}).join('')}
function kdPetRender(){
 const w=$('#wPet');if(!w||w.hidden||!started)return;const own=Object.keys(PETS).filter(kdPetOwn),B=$('#petBd');if(document.activeElement?.id==='petAd')return;
 if(!own.length){B.innerHTML='<p class="kd-pet-bos">Henüz petin yok. Köydeki <b>Hayvan Terbiyecisi İlay</b> beş farklı yavru satıyor.</p><div class="kd-pet-vitrin">'+Object.entries(PETS).map(([id,p])=>'<figure>'+kdPetIcon(id)+'<figcaption>'+esc(p.n)+'</figcaption></figure>').join('')+'</div>';return}
 if(!own.includes(kdPetSel))kdPetSel=P.pet&&own.includes(P.pet)?P.pet:own[0];
 const id=kdPetSel,D=PETS[id],d=kdPetData(id),st=kdPetStage(d.lvl),n=kdPetNeed(d.lvl),r=d.lvl>=KD_PET_MAX?1:d.exp/n,on=pet?.id===id,full=d.lvl>=P.lvl&&d.lvl<KD_PET_MAX,days=Math.floor((Date.now()-d.born)/864e5);
 B.innerHTML='<div class="kd-pet-top"><div class="kd-pet-por" style="--pc:'+D.c+'">'+kdPetIcon(id)+'</div><div class="kd-pet-ad"><b style="color:'+D.c+'">'+KD_PET_EVRE[st][1]+'</b><input id="petAd" maxlength="16" value="'+esc(kdPetName(id))+'" aria-label="Pet adı" title="Adını değiştir"><small>'+esc(D.tur)+'</small></div></div>'+
 '<div class="kd-pet-uc"><div><h4>Seviye</h4><b>'+d.lvl+'</b></div><div class="kd-pet-tp"><h4>Tecrübe</h4><span title="%'+(r*100).toFixed(1)+'">'+[0,1,2,3,4].map(i=>'<i style="--f:'+Math.max(0,Math.min(1,r*5-i))*100+'%"></i>').join('')+'</span><small>'+(d.lvl>=KD_PET_MAX?'En yüksek seviye':full?'Önce sen seviye atla':'%'+(r*100).toFixed(1)+' · '+fmt(Math.floor(d.exp))+' / '+fmt(n))+'</small></div><div><h4>Yaş</h4><b>'+(days?days+' gün':'Yeni')+'</b></div></div>'+
 '<h4 class="kd-pet-h">Sana verdiği efsunlar</h4><dl class="kd-pet-b'+(on?' on':'')+'">'+kdPetBonusRows(id,d.lvl)+'</dl><p class="kd-pet-not">'+(on?'Efsunlar etkin.':'Efsunlar pet yanındayken işler.')+(D.autoGold?' Yerdeki akçeyi kendisi toplar.':'')+(st<3?' Sonraki evre: Sv. '+KD_PET_EVRE[st+1][0]+'.':'')+'</p>'+
 '<button class="mb kd-pet-go" data-petgo="'+id+'">'+(on?'Geri gönder':'Yanına çağır')+'</button><div class="kd-pet-raf">'+Object.keys(PETS).map(k=>kdPetOwn(k)?'<button type="button" data-petsel="'+k+'" class="'+(k===id?'sel':'')+(pet?.id===k?' on':'')+'" title="'+esc(kdPetName(k))+' · Sv. '+kdPetData(k).lvl+' · Sağ tık: çağır ya da gönder" style="--pc:'+PETS[k].c+'">'+kdPetIcon(k)+'<span>'+kdPetData(k).lvl+'</span></button>':'<div class="bos" title="İlay’da satılır">'+kdPetIcon(k)+'</div>').join('')+'</div>';
}
function kdPetRefresh(){if(!kdReplay){kdPetRender();if(!$('#wInv').hidden)renderInv();if(!$('#wChar').hidden)kdRenderCharacter();updHud()}}
{const old=renderWin;renderWin=function(id){if(id==='wPet')kdPetRender();else old(id)}}
{const old=closeAll;closeAll=function(){old();$('#wPet').hidden=true}}
{const old=refreshWins;refreshWins=function(){old();kdPetRender()}}
$('#wPet').addEventListener('click',e=>{const b=e.target.closest('[data-petgo],[data-petsel]');if(!b)return;if(b.dataset.petgo)kdPetToggle(b.dataset.petgo);else{kdPetSel=b.dataset.petsel;kdPetRender()}});
$('#wPet').addEventListener('contextmenu',e=>{e.preventDefault();const b=e.target.closest('[data-petsel],[data-petgo]');if(b){kdPetSel=b.dataset.petsel||b.dataset.petgo;kdPetToggle(kdPetSel)}});
$('#wPet').addEventListener('change',e=>{if(e.target.id!=='petAd'||!kdPetSel)return;kdPetData(kdPetSel).name=e.target.value.replace(/[<>]/g,'').trim().slice(0,16);e.target.blur();save();kdPetRender()});
$('#wPet').addEventListener('keydown',e=>{if(e.target.id==='petAd'){e.stopPropagation();if(e.key==='Enter')e.target.blur()}});
// Dünyadaki pete sağ tıklamak onu geri gönderir.
function kdPetPick(x,y){if(!pet||pet.born<1)return false;const s=pet.size,p=pet.obj.position,a=new THREE.Vector3(p.x,p.y+.45*s,p.z).project(camera);if(a.z>1||a.z<-1)return false;const b=new THREE.Vector3(p.x,p.y+1.0*s,p.z).project(camera),r=Math.max(16,Math.abs(b.y-a.y)*innerHeight*.55);if(Math.hypot((a.x*.5+.5)*innerWidth-x,(-a.y*.5+.5)*innerHeight-y)>r)return false;kdPetToggle(pet.id);return true}
/* ---- İlay'ın tezgâhı ---- */
{const old=renderSysBody;renderSysBody=function(){if(sysKind!=='pets')return old();if($('#wSys').hidden)return;$('#sysT').textContent='Hayvan Terbiyecisi İlay';
 $('#sysBd').innerHTML='<div class="kd-market-head"><b>'+fmt(P.gold)+' akçe</b><span>Pet penceresi: P</span></div><div class="kd-pet-pazar">'+Object.entries(PETS).map(([id,p])=>{const own=kdPetOwn(id);return '<article style="--pc:'+p.c+'">'+kdPetIcon(id)+'<div><b>'+esc(p.n)+'</b><small>'+esc(p.tur)+' · Sv. '+p.lvl+'+</small><p>'+p.b.map(b=>esc(b[1])).join(' · ')+(p.autoGold?' · akçeyi toplar':'')+'</p></div>'+(own?'<button class="mb" data-petgo2="'+id+'">'+(pet?.id===id?'Gönder':'Çağır')+'</button>':'<button class="mb" data-petal="'+id+'" '+(P.lvl<p.lvl||P.gold<p.price?'disabled':'')+'>'+fmt(p.price)+' akçe</button>')+'</article>'}).join('')+'</div><p class="note">Petin seninle avlanır, seviye atladıkça büyür ve efsunları güçlenir.</p>'}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-petal],[data-petgo2]');if(!b||sysKind!=='pets'||$('#wSys').hidden)return;
 if(b.dataset.petgo2){kdPetToggle(b.dataset.petgo2);setTimeout(renderSysBody,700);return}
 const id=b.dataset.petal,p=PETS[id];if(!p||kdPetOwn(id)||P.gold<p.price||P.lvl<p.lvl)return;P.gold-=p.price;P.mats['pet_'+id]=1;P.petb&&delete P.petb[id];kdPetData(id);log(p.n+' artık senin.',p.c);save();kdPetSel=id;summonPet(id).then(()=>{save();renderSysBody()});refreshWins()});
window.__pet=(id='ejder',l=1)=>{P.mats['pet_'+id]=1;const d=kdPetData(id);d.lvl=l;P.lvl=Math.max(P.lvl,l);return summonPet(id).then(()=>pet&&[pet.id,pet.lvl,pet.size])};
window.__petExp=x=>{kdPetGain(x);return P.pet&&kdPetData(P.pet)};
window.__petCam=(a=.6,d=3.2,p=.18)=>{if(!pet)return;P.x=pet.x;P.z=pet.z-.01;P.y=gY(P.x,P.z);if(me)me.obj.visible=false;yaw=a;pitch=p;distT=dist=d;pet.face=0;pet.obj.rotation.y=0;pet.go=false};
// Simge çekimi: model ayrı sahnede, saydam zeminde çizilir (yalnızca geliştirme aracı).
window.__simge=async(id,N=384,ang=.62,kind='pet')=>{
 const sc=new THREE.Scene();sc.environment=scene.environment;sc.environmentIntensity=.75;const k=new THREE.DirectionalLight(0xfff0d8,3.2),r=new THREE.DirectionalLight(0x86a8ff,2.2);k.position.set(2,3,3);r.position.set(-3,2,-2.5);sc.add(k,r);let o,an;
 if(kind==='pet'){const q=await kdPetMake(id,60);q.an.lock=0;q.an.t=1;q.an.update(.01);o=q.inner;o.traverse(m=>{if(m.isMesh&&m.material.isMeshStandardMaterial&&!m.material.map){m.material=kdPetMat({ejder:1,kaplumbaga:1,tilki:0,orumcek:3,golem:2}[id]);m.material.onBeforeCompile=(f=>s=>f(s))(m.material.onBeforeCompile)}})}
 else if(kind==='cls'){const g=await clsModel(id),c=makeChar(g,CLASSES[id].h,m=>m.clone());an=playerModelAnim(c,g);an.loop('idle');an.update(.4);o=c.obj;
  const sm=new THREE.ShaderMaterial({side:THREE.FrontSide,vertexShader:'#include <common>\n#include <skinning_pars_vertex>\nvarying vec3 n,v;void main(){#include <beginnormal_vertex>\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\nvec4 m=modelViewMatrix*vec4(transformed,1.);n=normalMatrix*objectNormal;v=-m.xyz;gl_Position=projectionMatrix*m;}'.replaceAll('{#','{\n#'),fragmentShader:'varying vec3 n,v;void main(){float f=1.-clamp(abs(dot(normalize(n),normalize(v))),0.,1.);float l=max(0.,dot(normalize(n),normalize(vec3(-.4,.7,.6))));vec3 c=vec3(.030,.026,.022)+vec3(.075,.062,.048)*l*l+vec3(1.,.84,.58)*pow(f,2.6)*.95;gl_FragColor=vec4(c,1.);}'});o.traverse(m=>{if(m.isMesh)m.material=sm})}
 else{const D=MOUNTS[id],g=await loadChar(D.model),c=makeChar(g,D.h,m=>m.clone());if(D.rig){const mount=kdMountBuild(c,id,D);o=mount.obj;an=mount.an}else{an=new Anim(c);an.loop('idle');an.update(.1);o=c.obj;o.rotation.y=headYaw(o)}}
 sc.add(o);o.updateMatrixWorld(true);const w=new THREE.Group();sc.remove(o);w.add(o);w.rotation.y=ang;sc.add(w);w.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(w,true),c=b.getCenter(new THREE.Vector3()),z=b.getSize(new THREE.Vector3()),cam=new THREE.PerspectiveCamera(24,1,.1,60),R=Math.max(z.x,z.y)*.56;cam.position.set(c.x,c.y+R*.75,c.z+R/Math.tan(.2094)+z.z*.3);cam.lookAt(c);
 const S=N*2,rt=new THREE.WebGLRenderTarget(S,S,{type:THREE.HalfFloatType,samples:4}),old=renderer.getRenderTarget(),cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha(),nd=window.__nodraw,sh=renderer.shadowMap.autoUpdate;window.__nodraw=false;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(sc,cam);
 const F=new Uint16Array(S*S*4);renderer.readRenderTargetPixels(rt,0,0,S,S,F);renderer.setRenderTarget(old);renderer.setClearColor(cc,ca);window.__nodraw=nd;renderer.shadowMap.autoUpdate=sh;rt.dispose();const cv2=document.createElement('canvas');cv2.width=cv2.height=S;const x=cv2.getContext('2d'),I=x.createImageData(S,S),h=THREE.DataUtils.fromHalfFloat,t=v=>{v=Math.max(0,v);v=v*(1+v/6)/(1+v*.85);return Math.pow(Math.min(1,v*1.25),1/2.2)*255};
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){const q=((S-1-j)*S+i)*4,p=(j*S+i)*4,a=Math.min(1,h(F[q+3]));for(let c=0;c<3;c++)I.data[p+c]=t(a>0?h(F[q+c])/Math.max(a,.02):0);I.data[p+3]=a*255}
 x.putImageData(I,0,0);const d=document.createElement('canvas');d.width=d.height=N;const y=d.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(cv2,0,0,N,N);return d.toDataURL('image/png')};
