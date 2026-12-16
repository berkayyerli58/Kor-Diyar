/* ===================== PERFORMANS ÇEKİRDEĞİ =====================
   - Yükseklik ızgarası: H() her çağrıda fbm hesaplamak yerine arazi örgüsünün kendi tepe noktalarından okunur.
   - InstLOD: hücre (chunk) bazlı sabit instancing; kamera dönünce hiçbir şey yeniden hesaplanmaz, GPU frustum culling hücre başına.
   - Çimen: küçük hücreler, zaman dilimli üretim, kısa ve seyrek.
   - Işık havuzu: sahnede sabit sayıda nokta ışık; meşaleler en yakın K ışığa kopyalanır (shader yeniden derlenmez).
   - Fare: hareket birikir, karede bir kez uygulanır.
   - Uzak yaratık yapay zekâsı seyrek güncellenir.
   - Ölçüm: kare süreleri, update/render ayrımı, draw call, üçgen, aktif nesne sayıları. */
let MDX=0,MDY=0;
let FPSCAP=(()=>{try{const v=+localStorage.getItem('kut_fps');return [30,60,120].includes(v)?v:60}catch(_){return 60}})();
// FPS deadline holds the requested cadence even on 75/90/144/165 Hz screens.
function makeFrameGate(){let next=null,cap=null;return function(t,fps){
 if(!Number.isFinite(fps)||fps<=0){next=null;cap=null;return true}
 const step=1000/fps;
 if(cap!==fps||next===null||t-next>250||t<next-step-250){cap=fps;next=t+step;return true}
 if(t+.5<next)return false;
 next+=Math.max(1,Math.floor((t-next)/step)+1)*step;return true
}}
const PF={fr:new Float32Array(2000),fi:0,fn:0,upd:0,rnd:0,ray:0,path:0,anim:0,animN:0,rayN:0,pathN:0,cam:0,t0:0,last:{}};

/* ---------- 1) Yükseklik ızgarası ---------- */
const H_RAW=H;let HG=null,HGN=0,HGS=0;
H=function(x,z){if(HG){const fx=(x+HALF)/HGS,fz=(z+HALF)/HGS;if(fx>=0&&fz>=0&&fx<HGN-1&&fz<HGN-1){const ix=fx|0,iz=fz|0,tx=fx-ix,tz=fz-iz,i=iz*HGN+ix;
  const a=HG[i],b=HG[i+1],c=HG[i+HGN],d=HG[i+HGN+1];return a+(b-a)*tx+(c-a)*tz+(a-b-c+d)*tx*tz}}return H_RAW(x,z)};
{const _bt=buildTerrain;buildTerrain=async function(){const r=await _bt.apply(this,arguments);
  let tm=null;scene.traverse(o=>{if(!tm&&o.isMesh&&o.geometry&&o.geometry.parameters&&o.geometry.parameters.width===SIZE&&o.geometry.parameters.widthSegments>100)tm=o});
  if(tm){const seg=tm.geometry.parameters.widthSegments;HGN=seg+1;HGS=SIZE/seg;HG=new Float32Array(HGN*HGN).fill(NaN);const p=tm.geometry.attributes.position;
   for(let i=0;i<p.count;i++){const ix=Math.round((p.getX(i)+HALF)/HGS),iz=Math.round((p.getZ(i)+HALF)/HGS);if(ix>=0&&iz>=0&&ix<HGN&&iz<HGN)HG[iz*HGN+ix]=p.getY(i)}
   for(let i=0;i<HG.length;i++)if(Number.isNaN(HG[i])){HG=null;console.warn('HG eksik');break}}
  return r}}

/* ---------- 2) Hücreli InstLOD ---------- */
const SGL=new Map();let MSR=false;
function staticLOD(g,L){if(!MSR||!g.index)return g;const key=g.uuid+L;if(SGL.has(key))return SGL.get(key);const t=g.index.count/3;let out=g;
 try{if(L===0&&t>5000)out=simplifyGeo(g,.45,.01)||g;else if(L>=1&&t>1500)out=simplifyGeo(g,.35,.04)||g}catch(e){}SGL.set(key,out);return out}
InstLOD.prototype.finalize=function(){const n=this.items.length;this.pos=this.items.map(m=>new THREE.Vector3().setFromMatrixPosition(m));
 this.meshes.forEach(lv=>lv.forEach(m=>scene.remove(m)));
 const CS=clamp((this.dists[0]||60)*1.15,56,130);const map=new Map();
 this.items.forEach((m,i)=>{const p=this.pos[i];const k=Math.floor(p.x/CS)+','+Math.floor(p.z/CS);let c=map.get(k);if(!c){c={idx:[]};map.set(k,c)}c.idx.push(i)});
 const tmp=new THREE.Matrix4();this.cells=[];
 for(const c of map.values()){let sx=0,sz=0;for(const i of c.idx){sx+=this.pos[i].x;sz+=this.pos[i].z}c.cx=sx/c.idx.length;c.cz=sz/c.idx.length;c.r=0;for(const i of c.idx)c.r=Math.max(c.r,Math.hypot(this.pos[i].x-c.cx,this.pos[i].z-c.cz));
  c.lv=this.meshes.map((lv,L)=>lv.map(src=>{const im=new THREE.InstancedMesh(staticLOD(src.geometry,L),src.material,c.idx.length);c.idx.forEach((i,j)=>{tmp.multiplyMatrices(this.items[i],src.userData.local);im.setMatrixAt(j,tmp)});
   im.castShadow=src.castShadow&&L===0;im.receiveShadow=true;im.matrixAutoUpdate=false;im.computeBoundingSphere();im.frustumCulled=true;im.visible=false;im.userData.cell=1;scene.add(im);return im}));
  c.cur=-2;this.cells.push(c)}
 this.update(camera.position)};
InstLOD.prototype.update=function(cp){if(!this.cells)return;const m=Q.lod;
 for(const c of this.cells){const d=Math.max(0,Math.hypot(c.cx-cp.x,c.cz-cp.z)-c.r*.6);let lv=-1;
  for(let k=0;k<this.dists.length;k++){const lim=this.dists[k]*m+(c.cur===k?6:0);if(d<lim){lv=k;break}}
  if(lv!==c.cur){for(let k=0;k<c.lv.length;k++)for(const im of c.lv[k])im.visible=k===lv;c.cur=lv}}};

/* ---------- 3) Grafik ön ayarları (gerçek yük farkı) ---------- */
for(const k in PRESETS)delete PRESETS[k];
Object.assign(PRESETS,{
 potato:{name:'Patates',pr:.67,tex:1,shadow:'none',smap:0,smaa:false,msaa:0,bloom:false,grass:0,grassR:0,treeMul:.4,fog:.0085,lod:.5,sharpen:0,far:340,lights:0,direct:true,fx:.4,shEvery:0},
 low:   {name:'Düşük',  pr:.85,tex:1,shadow:'single',smap:1024,shR:45,smaa:false,msaa:0,bloom:false,grass:110,grassR:26,treeMul:.55,fog:.0068,lod:.65,sharpen:0,far:520,lights:1,direct:true,fx:.6,shEvery:3},
 medium:{name:'Orta',   pr:1,  tex:1,shadow:'single',smap:2048,shR:70,smaa:true,msaa:0,bloom:false,grass:180,grassR:36,treeMul:.8,fog:.0054,lod:.85,sharpen:.12,far:850,lights:3,direct:false,fx:.85,shEvery:1},
 high:  {name:'Yüksek', pr:1,  tex:1,shadow:'csm',smap:2048,smaa:true,msaa:0,bloom:true,grass:260,grassR:46,treeMul:1,fog:.0046,lod:1,sharpen:.2,far:1400,lights:4,direct:false,fx:1,shEvery:1}});
if(qk==='ultra')qk='high';if(!PRESETS[qk])qk='medium';Q=PRESETS[qk];
try{renderer.setPixelRatio(Math.min(devicePixelRatio,Q.pr));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=Q.shadow!=='none';renderer.shadowMap.type=qk==='high'?THREE.PCFSoftShadowMap:THREE.PCFShadowMap}catch(_){}
{const _bl=buildLighting;buildLighting=async function(){const r=await _bl.apply(this,arguments);
  if(sun&&sun.castShadow){sun.shadow.mapSize.set(Q.smap,Q.smap);Object.assign(sun.shadow.camera,{left:-Q.shR,right:Q.shR,top:Q.shR,bottom:-Q.shR});sun.shadow.camera.updateProjectionMatrix()}
  // Less ambient washout: preserve directional shadows and natural surface tones.
  renderer.toneMappingExposure=.80;scene.environmentIntensity=.43;scene.backgroundIntensity=.78;
  scene.traverse(o=>{if(o.isHemisphereLight)o.intensity=.18});
  if(sun){sun.intensity=2.25;sun.color.set(0xffecd0)}
  if(csm)csm.lights.forEach(l=>{l.intensity=2.25;l.color.set(0xffecd0)});
  camera.far=Q.far;camera.updateProjectionMatrix();return r}}
{const _bp=buildPost;buildPost=function(){_bp();
  const _r=composer.render.bind(composer);let fc=0;renderer.shadowMap.autoUpdate=false;
  composer.render=function(dt){fc++;if(renderer.shadowMap.enabled)renderer.shadowMap.needsUpdate=Q.shEvery<=1||fc%Q.shEvery===0;
   const t=performance.now();if(Q.direct)renderer.render(scene,camera);else _r(dt);PF.rnd=performance.now()-t}}}

/* ---------- 4) Çimen: hücreli, kısa, seyrek ---------- */
const GCELL=24,GC=new Map();let gQueue=[];
refillGrass=function(cp){if(grass){grass.count=0;grass.visible=false;grass.userData.at.copy(cp)}};
function grassCell(ix,iz){const k=ix+','+iz;let c=GC.get(k);if(c)return c;c={k,ix,iz,mesh:null,used:0};GC.set(k,c);gQueue.push(c);return c}
function buildGrassCell(c){const n0=Q.grass;const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),s=new THREE.Vector3();const M=[];
 let seed=(c.ix*73856093^c.iz*19349663)>>>0;const rr=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let t=0;t<n0*3&&M.length<n0;t++){const x=(c.ix+rr())*GCELL,z=(c.iz+rr())*GCELL;
  if(fbm(x*.045+3,z*.045-9,2)<.5)continue; // doğal öbekler, her yer çimen değil
  if(typeof inKH==='function'&&(inKH(x,z)||inKT(x,z)))continue;
  if(Math.abs(x-riverX(z))<9)continue;if(pathDist(x,z)<3)continue;if(dVil(x,z)<48)continue;if(Math.hypot(x-BATTLE.x,z-BATTLE.z)<BATTLE.r-6)continue;
  const y=H(x,z);if(Math.abs(H(x+1,z)-y)+Math.abs(H(x,z+1)-y)>.7||y>50)continue;
  e.set(0,rr()*6.28,0);q.setFromEuler(e);const sc=.65+rr()*.45;s.set(sc,sc*(.42+rr()*.25),sc);m.compose(v.set(x,y-.04,z),q,s);M.push(m.clone())}
 if(!M.length){c.mesh=false;return}
 const im=new THREE.InstancedMesh(grass.geometry,grass.material,M.length);M.forEach((mm,i)=>im.setMatrixAt(i,mm));im.receiveShadow=true;im.castShadow=false;im.matrixAutoUpdate=false;im.computeBoundingSphere();im.frustumCulled=true;scene.add(im);c.mesh=im}
let gT=0;function tickGrass(dt){if(!grass||!Q.grass)return;gUni.uR.value=Q.grassR;gT-=dt;
 if(gT<=0){gT=.35;const R=Q.grassR+GCELL,cx=Math.floor(P.x/GCELL),cz=Math.floor(P.z/GCELL),rc=Math.ceil(R/GCELL);const now=TIME;
  for(let ix=cx-rc;ix<=cx+rc;ix++)for(let iz=cz-rc;iz<=cz+rc;iz++){const dx=(ix+.5)*GCELL-P.x,dz=(iz+.5)*GCELL-P.z;if(dx*dx+dz*dz>R*R)continue;const c=grassCell(ix,iz);c.used=now}
  for(const c of GC.values()){const on=c.used===now;if(c.mesh)c.mesh.visible=on}
  if(GC.size>140){for(const c of [...GC.values()].sort((a,b)=>a.used-b.used).slice(0,GC.size-110)){if(c.mesh){scene.remove(c.mesh);c.mesh.dispose()}GC.delete(c.k);gQueue=gQueue.filter(x=>x!==c)}}}
 // kare başına en fazla bir hücre üret (donma yok)
 if(gQueue.length){gQueue.sort((a,b)=>Math.hypot((a.ix+.5)*GCELL-P.x,(a.iz+.5)*GCELL-P.z)-Math.hypot((b.ix+.5)*GCELL-P.x,(b.iz+.5)*GCELL-P.z));buildGrassCell(gQueue.shift())}}

/* ---------- 5) Işık havuzu ---------- */
const LPOOL=[],LSRC=[];let lpT=0;
function setupLightPool(){if(LPOOL.length)return;scene.traverse(o=>{if(o.isPointLight&&o!==vLight)LSRC.push(o)});
 for(const l of LSRC){if(l.parent)l.parent.remove(l)} // kaynaklar sahnede değil, sadece veri
 for(let i=0;i<Q.lights;i++){const l=new THREE.PointLight(0xff9a4a,0,10,2);scene.add(l);LPOOL.push(l)}
 if(!Q.lights)vLight.visible=false}
function tickLights(dt){if(!LPOOL.length)return;lpT-=dt;
 if(lpT<=0){lpT=.4;const s=LSRC.map(l=>[l,(l.position.x-P.x)**2+(l.position.z-P.z)**2]).sort((a,b)=>a[1]-b[1]);LPOOL.forEach((p,i)=>p.userData.src=s[i]?s[i][0]:null)}
 for(const p of LPOOL){const s=p.userData.src;if(!s){p.intensity=0;continue}p.position.copy(s.position);p.color.copy(s.color);p.intensity=s.intensity;p.distance=s.distance;p.decay=s.decay}}

/* ---------- 6) Isınma: shader derleme + doku yükleme yüklenme ekranında ---------- */
{const _wf=warmFx;warmFx=function(){_wf();setupLightPool();
  const hidden=[];scene.traverse(o=>{if(o.userData&&o.userData.cell&&!o.visible){o.visible=true;hidden.push(o)}});
  const texs=new Set();scene.traverse(o=>{if(!o.material)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{for(const k of ['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap','alphaMap'])if(m[k]&&m[k].isTexture)texs.add(m[k])})});
  try{renderer.compile(scene,camera)}catch(e){console.warn(e)}
  for(const t of texs){try{renderer.initTexture(t)}catch(_){}}
  hidden.forEach(o=>o.visible=false);
  // 8 yönde bir kez çiz: ilk dönüşte takılma olmasın
  const cp=camera.position.clone(),cq=camera.quaternion.clone();const tx=P.x||SPAWN.x,tz=P.z||SPAWN.z,ty=H(tx,tz)+1.7;
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;camera.position.set(tx+12*Math.sin(a),ty+5,tz+12*Math.cos(a));camera.lookAt(tx,ty,tz);camera.updateMatrixWorld();try{renderer.render(scene,camera)}catch(_){}}
  camera.position.copy(cp);camera.quaternion.copy(cq)}}

/* ---------- 7) Uzak yaratık yapay zekâsı seyrek ---------- */
{const _um=updMob;updMob=function(e,dt){if(e.state!=='idle'||e===target)return _um(e,(e._ua||0)+dt,(e._ua=0));
  const d=d2(e);const step=d<40?1:d<100?2:d<200?4:8;e._ua=(e._ua||0)+dt;e._uc=((e._uc||0)+1)%step;if(e._uc)return;const a=e._ua;e._ua=0;return _um(e,a)}}

/* ---------- 8) Ölçüm sayaçları ---------- */
{const _u=update;update=function(dt){const t=performance.now();
  if(MDX||MDY){yaw-=MDX*.006*P.ctl.sens;pitch=clamp(pitch+MDY*.005*P.ctl.sens,.05,1.3);MDX=MDY=0}
  _u(dt);tickGrass(dt);tickLights(dt);PF.upd=performance.now()-t}}
// A lost pointer or focus must never leave the camera dragging after release.
function clearCameraDrag(){if(drag){const id=drag.id;drag=null;try{cv.releasePointerCapture(id)}catch(_){}}MDX=MDY=0;lastMove=null}
cv.addEventListener('pointercancel',e=>{if(drag&&drag.id===e.pointerId)clearCameraDrag()});
cv.addEventListener('lostpointercapture',e=>{if(drag&&drag.id===e.pointerId)clearCameraDrag()});
addEventListener('blur',clearCameraDrag);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearCameraDrag()});
{const _h=hoverAt;hoverAt=function(){PF.rayN++;return _h.apply(this,arguments)};const _g=groundAt;groundAt=function(){PF.rayN++;return _g.apply(this,arguments)};
 const _f=findPath;findPath=function(){PF.pathN++;return _f.apply(this,arguments)};
 const _au=Anim.prototype.update;Anim.prototype.update=function(){PF.animN++;return _au.apply(this,arguments)}}
{const _fr=frame;let lastF=null;const allowFrame=makeFrameGate();frame=function(t){
  if(!allowFrame(t,FPSCAP)){requestAnimationFrame(frame);return}
  const elapsed=lastF===null?16.7:t-lastF;const ft=elapsed>250?1000/FPSCAP:elapsed;lastF=t;const t0=performance.now();_fr(t);
  PF.fr[PF.fi]=ft;PF.fi=(PF.fi+1)%PF.fr.length;PF.fn=Math.min(PF.fn+1,PF.fr.length);PF.cpu=performance.now()-t0;
  PF.anim=PF.animN;PF.animN=0;PF.acc=(PF.acc||0)+ft;if(PF.acc>1000){PF.ray=PF.rayN;PF.path=PF.pathN;PF.rayN=PF.pathN=0;PF.acc=0}
  if(PERFUI&&!PERFUI.hidden&&(PF.uiT=(PF.uiT||0)+ft)>500){PF.uiT=0;renderPerf()}}}
function perfStats(){const n=PF.fn;if(!n)return{};const a=[];for(let i=0;i<n;i++)a.push(PF.fr[(PF.fi-1-i+PF.fr.length)%PF.fr.length]);
 const last=a.slice(0,30),avgL=last.reduce((s,x)=>s+x,0)/last.length;const avg=a.reduce((s,x)=>s+x,0)/n;const so=[...a].sort((x,y)=>y-x);const p1=so.slice(0,Math.max(1,Math.floor(n*.01)));const low1=p1.reduce((s,x)=>s+x,0)/p1.length;
 let mobs=0,mobsNear=0;for(const e of ents){if(e.dead)continue;mobs++;if(d2(e)<100)mobsNear++}
 return{fps:Math.round(1000/avgL),avg:Math.round(1000/avg),low1:Math.round(1000/low1),ft:+avgL.toFixed(2),worst:+so[0].toFixed(1),upd:+PF.upd.toFixed(2),rnd:+(PF.rnd||0).toFixed(2),cpu:+(PF.cpu||0).toFixed(2),
  calls:renderer.info.render.calls,tris:renderer.info.render.triangles,geos:renderer.info.memory.geometries,texs:renderer.info.memory.textures,progs:(renderer.info.programs||[]).length,
  npc:NPCS.length,mobs,mobsNear,anim:PF.anim,fx:fx.length,ray:PF.ray,path:PF.path,mem:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null,
  grass:[...GC.values()].filter(c=>c.mesh&&c.mesh.visible).length,lights:LPOOL.length,q:qk,cap:FPSCAP,n}}
window.__perf=()=>JSON.stringify(perfStats());
let PERFUI=null;
function renderPerf(){if(!PERFUI)return;const s=perfStats();const row=(k,v,w)=>`<tr${w?' class="warn"':''}><td>${k}</td><td>${v}</td></tr>`;
 const neck=s.rnd>s.upd*1.5?'Çizim (GPU/çizim çağrısı)':s.upd>6?'Oyun mantığı (update)':'—';
 PERFUI.querySelector('tbody').innerHTML=row('Anlık FPS',s.fps)+row('Ortalama FPS',s.avg)+row('%1 Low FPS',s.low1,s.low1<45)+row('Kare süresi',s.ft+' ms',s.ft>16.8)+row('En kötü kare',s.worst+' ms',s.worst>40)
  +row('Oyun mantığı',s.upd+' ms',s.upd>6)+row('Çizim gönderimi (CPU)',s.rnd+' ms',s.rnd>8)+row('Draw call',s.calls,s.calls>600)+row('Üçgen',(s.tris/1000).toFixed(0)+' bin')+row('Geometri / doku',s.geos+' / '+s.texs)+row('Shader programı',s.progs)
  +row('NPC',s.npc)+row('Canavar (canlı / 100 m)',s.mobs+' / '+s.mobsNear)+row('Animasyon güncellemesi',s.anim)+row('Efekt',s.fx)+row('Işın/tıklama sorgusu /sn',s.ray)+row('Yol bulma /sn',s.path)
  +row('JS bellek',s.mem==null?'ölçülemiyor':s.mem+' MB')+row('GPU süresi','tarayıcı izin vermiyor')+row('Çimen hücresi',s.grass)+row('Işık havuzu',s.lights)+row('Grafik / FPS sınırı',PRESETS[s.q].name+' / '+s.cap)+row('Darboğaz tahmini',neck)}
function openPerf(){if(!staffCan('perf')){log('Bu panel yalnızca yetkili hesaplara açıktır.','#ff8a70');return}
 if(!PERFUI){PERFUI=document.createElement('div');PERFUI.id='kperf';PERFUI.className='k-panel k-perf';PERFUI.innerHTML='<div class="k-perf-h">Performans <button class="k-btn sm" data-pb="cam">Kamera testi 30 sn</button><button class="k-btn sm" data-pb="x">✕</button></div><table><tbody></tbody></table><div class="k-perf-r"></div>';PERFUI.hidden=true;document.body.appendChild(PERFUI);
  PERFUI.addEventListener('click',async e=>{const b=e.target.closest('[data-pb]');if(!b)return;if(b.dataset.pb==='x'){PERFUI.hidden=true;return}
   PERFUI.querySelector('.k-perf-r').textContent='Test sürüyor…';const r=await benchCam(30);PERFUI.querySelector('.k-perf-r').textContent=`Kamera 360° testi: ort ${r.avg} FPS · %1 low ${r.low1} FPS · en kötü ${r.worst} ms · ${r.n} kare`})}
 PERFUI.hidden=!PERFUI.hidden;if(!PERFUI.hidden)renderPerf()}
// sağ fare basılı 360° döndürmeyi gerçek olay yoluyla taklit eder (aynı pointer işleyicileri çalışır)
function benchCam(sec=30,dxPerFrame=14){return new Promise(res=>{const r=cv.getBoundingClientRect();let x=r.left+r.width/2,y=r.top+r.height/2;const opt=(t)=>({pointerId:77,button:2,buttons:2,clientX:x,clientY:y,bubbles:true,pointerType:'mouse'});
 cv.dispatchEvent(new PointerEvent('pointerdown',opt()));const fr=[];let last=performance.now(),fi=PF.fi;const end=last+sec*1000;
 const step=()=>{const now=performance.now();while(fi!==PF.fi){fr.push(PF.fr[fi]);fi=(fi+1)%PF.fr.length}last=now;x+=dxPerFrame;if(x>r.right-5)x=r.left+5,cv.dispatchEvent(new PointerEvent('pointermove',{...opt(),movementX:0}));
  for(let k=0;k<4;k++)cv.dispatchEvent(new PointerEvent('pointermove',opt()));
  if(now<end)requestAnimationFrame(step);else{cv.dispatchEvent(new PointerEvent('pointerup',opt()));const a=fr.slice(3);if(!a.length){res({avg:0,low1:0,worst:0,n:0,ms:0});return}const avg=a.reduce((s,v)=>s+v,0)/a.length;const so=[...a].sort((p,q)=>q-p);const lo=so.slice(0,Math.max(1,Math.floor(a.length*.01)));
   res({avg:Math.round(1000/avg),low1:Math.round(1000/(lo.reduce((s,v)=>s+v,0)/lo.length)),worst:+so[0].toFixed(1),n:a.length,ms:+avg.toFixed(2)})}};requestAnimationFrame(step)})}
window.__benchCam=(s,d)=>benchCam(s||10,d||14).then(r=>JSON.stringify(r));
addEventListener('keydown',e=>{if(e.code==='F9'&&started){e.preventDefault();openPerf()}});
// FPS sınırı seçimi (ESC > Grafik)
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fps]');if(!b)return;FPSCAP=+b.dataset.fps;try{localStorage.setItem('kut_fps',FPSCAP)}catch(_){}if(typeof renderEsc==='function')renderEsc()});
// yetki denetimi (rol sistemi game_admin.js içinde genişletilir)
let staffCan=(perm)=>false;
window.__tris=()=>{const fr=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));const out={};const sp=new THREE.Sphere();
 scene.traverseVisible(o=>{if(!o.isMesh&&!o.isPoints)return;const g=o.geometry;if(!g)return;const t=(g.index?g.index.count:g.attributes.position.count)/3;const n=o.isInstancedMesh?o.count:1;
  if(o.frustumCulled){if(!g.boundingSphere)g.computeBoundingSphere();if(o.isInstancedMesh&&o.boundingSphere)sp.copy(o.boundingSphere).applyMatrix4(o.matrixWorld);else sp.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);if(!fr.intersectsSphere(sp))return}
  let k=(o.name||'')+'|'+(o.material&&o.material.name||o.material&&o.material.type||'')+(o.isSkinnedMesh?'|skin':'')+(o.isInstancedMesh?'|inst':'');let p=o;let d=0;while(p.parent&&p.parent!==scene&&d<6){p=p.parent;d++}k=(p.name||p.type)+':'+k;
  out[k]=out[k]||[0,0];out[k][0]+=t*n;out[k][1]++});
 return JSON.stringify(Object.entries(out).sort((a,b)=>b[1][0]-a[1][0]).slice(0,30).map(([k,v])=>[k.slice(0,60),Math.round(v[0]/1000)+'k',v[1]]))};
/* ---------- 9) Karakter LOD (aynı köşe verisi, sadeleştirilmiş indeks) + frustum culling ---------- */
import {MeshoptSimplifier} from 'meshoptimizer';
const LODG=new WeakMap();MeshoptSimplifier.ready.then(()=>MSR=true);let VISD=200;
function simplifyGeo(geo,ratio,err){const pos=geo.attributes.position;if(!geo.index||!pos)return null;
 const n=pos.count;const P3=new Float32Array(n*3);for(let i=0;i<n;i++){P3[i*3]=pos.getX(i);P3[i*3+1]=pos.getY(i);P3[i*3+2]=pos.getZ(i)}
 const idx=geo.index.array instanceof Uint32Array?geo.index.array:new Uint32Array(geo.index.array);
 const target=Math.max(300,Math.floor(idx.length*ratio/3)*3);const [out]=MeshoptSimplifier.simplify(idx,P3,3,target,err,['LockBorder']);
 if(!out||out.length>=idx.length*.9)return null;const g=new THREE.BufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);
 g.setIndex(new THREE.BufferAttribute(n>65535?out:new Uint16Array(out),1));g.groups=[];g.addGroup(0,out.length,0);g.boundingBox=geo.boundingBox;g.boundingSphere=geo.boundingSphere;return g}
async function buildCharLOD(scene){try{await MeshoptSimplifier.ready}catch(_){return}
 const geos=new Set();scene.traverse(o=>{if(o.isSkinnedMesh&&o.geometry&&o.geometry.index&&o.geometry.index.count>3000)geos.add(o.geometry)});
 for(const g of geos){if(LODG.has(g))continue;try{const l1=simplifyGeo(g,.3,.02),l2=simplifyGeo(g,.1,.08);LODG.set(g,[g,l1||g,l2||l1||g])}catch(e){console.warn('lod',e)}}}
{const _lc=loadChar;loadChar=async function(id){const r=await _lc(id);await buildCharLOD(r.scene);return r}}
const SKL=[];let sklT=0,lodT=0,bsN=0;const _wp=new THREE.Vector3();
function tickCharLOD(dt){sklT-=dt;lodT-=dt;
 if(sklT<=0){sklT=1.5;SKL.length=0;scene.traverse(o=>{if(o.isSkinnedMesh){if(!o.userData.g0&&LODG.has(o.geometry))o.userData.g0=o.geometry;SKL.push(o)}})}
 bsN=0;
 for(const m of SKL){if(!m.frustumCulled&&!m.userData.bsDone&&bsN<4&&m.visible){bsN++;try{m.computeBoundingSphere();m.boundingSphere.radius*=1.6;m.frustumCulled=true}catch(_){}m.userData.bsDone=1}}
 if(lodT>0)return;lodT=.2;const cp=camera.position;
 for(const m of SKL){const L=m.userData.g0&&LODG.get(m.userData.g0);m.getWorldPosition(_wp);const d=_wp.distanceTo(cp);
  if(L){const k=d<20*Q.lod+4?0:d<48*Q.lod+6?1:2;if(m.geometry!==L[k])m.geometry=L[k]}
  const cs=Q.shadow!=='none'&&d<(qk==='high'?45:28);if(m.castShadow!==cs)m.castShadow=cs}}
{const _u2=update;update=function(dt){_u2(dt);try{tickCharLOD(dt)}catch(e){console.warn(e)}}}
VISD=({potato:95,low:125,medium:165,high:210})[qk]||165;
/* ---------- kamera–bina çarpışması: kamera bina kutularının içine girmez ---------- */
let CAMB=[],cambT=0,camK=1;
function camFit(tx,ty,tz,cx,cy,cz){cambT-=1/60;if(cambT<=0){cambT=.5;CAMB=COL.filter(c=>c.hw!=null&&Math.hypot(c.x-tx,c.z-tz)<45)}
 let k=1;for(let i=1;i<=14;i++){const u=i/14;const x=tx+(cx-tx)*u,y=ty+(cy-ty)*u,z=tz+(cz-tz)*u;let hit=false;
  for(const c of CAMB){const dx=x-c.x,dz=z-c.z,co=Math.cos(c.ry||0),si=Math.sin(c.ry||0);const lx=co*dx-si*dz,lz=si*dx+co*dz;if(Math.abs(lx)<c.hw+.3&&Math.abs(lz)<c.hd+.3&&y<H(c.x,c.z)+(c.ch||9)){hit=true;break}}
  if(hit){k=Math.max(.12,(i-1)/14);break}}
 camK+=(k-camK)*(k<camK?.5:.08);return camK}
// statik birleştirme: malzeme + 64 m hücre başına (frustum culling çalışsın, tüm şehir her karede çizilmesin)
mergeStatic=function(){scene.updateMatrixWorld(true);const by=new Map();const rm=[];
 scene.traverse(o=>{if(!(o.isMesh&&o.userData.st))return;let g=o.geometry.clone().applyMatrix4(o.matrixWorld);if(g.attributes.uv1)g.deleteAttribute('uv1');if(g.index)g=g.toNonIndexed();
  if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));if(!g.attributes.normal)g.computeVertexNormals();
  for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
  const e=o.matrixWorld.elements;const key=o.material.uuid+'|'+Math.floor(e[12]/110)+','+Math.floor(e[14]/110);let b=by.get(key);if(!b){b={m:o.material,gs:[],cs:o.castShadow};by.set(key,b)}b.gs.push(g);rm.push(o)});
 rm.forEach(o=>o.parent&&o.parent.remove(o));let n=0;for(const b of by.values()){const g=mergeGeometries(b.gs);if(!g)continue;g.computeBoundingSphere();const me=new THREE.Mesh(g,b.m);me.castShadow=true;me.receiveShadow=true;me.matrixAutoUpdate=false;scene.add(me);n++}return n};
