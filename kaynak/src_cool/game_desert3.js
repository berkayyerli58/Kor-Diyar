/* =================== KUMHİSAR 3 — bölgeler, atmosfer, rüzgâr, hava durumu, ayak efektleri, dekor, çevre hayvanları, ses ve müzik =================== */
// ---------- bölgeler ----------
const KREG=[{k:'cakal',n:'Çakal Ovaları',x:0,z:430,r:190},{k:'akrep',n:'Akrep Vadisi',x:470,z:110,r:180},{k:'yilan',n:'Yılan Kanyonu',x:-470,z:0,r:170},
 {k:'harabe',n:'Lanetli Harabeler',x:-320,z:-350,r:160},{k:'dev',n:'Kum Devleri Ovası',x:-400,z:430,r:170},{k:'tapinak',n:'Antik Tapınak',x:220,z:-300,r:170}];
const kRegAt=(lx,lz)=>{let b=null,bd=1e9;for(const r of KREG){const d=Math.hypot(lx-r.x,lz-r.z)/r.r;if(d<1&&d<bd){bd=d;b=r}}return b};
const kCanyonX=lz=>-470+Math.sin(lz*.011)*26;
const KRIVER=[[-150,230],[-230,300],[-300,380],[-330,520],[-280,620],[-180,700]];
function kRiverD(lx,lz){let best=1e9;for(let i=0;i<KRIVER.length-1;i++){const [ax,az]=KRIVER[i],[bx,bz]=KRIVER[i+1];const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((lx-ax)*dx+(lz-az)*dz)/(dx*dx+dz*dz)));best=Math.min(best,Math.hypot(lx-ax-dx*t,lz-az-dz*t))}return best}
PATHS.push([[KH.x-200,KH.z+120],[KH.x-330,KH.z+95],[KH.x-455,KH.z+85]],[[KH.x+120,KH.z+60],[KH.x+300,KH.z+100],[KH.x+420,KH.z+110]],[[KH.x-140,KH.z-120],[KH.x-250,KH.z-250],[KH.x-320,KH.z-330]],
 [[KH.x-60,KH.z+460],[KH.x-250,KH.z+440],[KH.x-400,KH.z+430]],[[KH.x+150,KH.z-120],[KH.x+150,KH.z-300],[KH.x+120,KH.z-360]]);
{const _hd=HDraw;HDraw=function(x,z){let h=_hd(x,z);const lx=x-KH.x,lz=z-KH.z,dc=Math.hypot(lx,lz);if(dc<200)return h;const sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
  const edge=1-sm((Math.max(Math.abs(lx),Math.abs(lz))-600)/60);
  // Yılan Kanyonu: kıvrımlı taban + aşınmış dik duvarlar
  {const cx=kCanyonX(lz),dx=Math.abs(lx-cx),ef=1-sm((Math.abs(lz)-230)/50),wid=32+(Math.abs(lz+90)<45?14*(1-Math.abs(lz+90)/45):0);if(ef>0&&dx<110){const rg=1-Math.abs(fbm(x*.03,z*.03,3)*2-1);const wallH=9+48+rg*22;
   const tgt=lerp(9+fbm(x*.05,z*.05)*1.5,wallH,sm((dx-wid)/20));h=lerp(h,tgt,ef*(1-sm((dx-75)/35))*edge)}}
  // Akrep Vadisi: alçak taban, kayalık kenar, batıya açık
  {const dx=lx-470,dz=lz-110,d=Math.hypot(dx,dz);if(d<230){const a=Math.atan2(dz,dx),gap=sm((Math.cos(a-Math.PI)-.78)/.15);const rg=1-Math.abs(fbm(x*.025,z*.025,3)*2-1);
   const tgt=d<135?6+fbm(x*.04,z*.04)*2:lerp(6,6+(40+rg*30)*(1-gap),sm((d-135)/40));h=lerp(h,tgt,(1-sm((d-185)/45))*edge)}}
  // düz av ovaları ve arenalar
  const flat=(cx,cz,r,f,y,n=2)=>{const d=Math.hypot(lx-cx,lz-cz);if(d<r+f)h=lerp(h,y+fbm(x*.03,z*.03)*n,1-sm((d-r)/f))};
  flat(-400,430,140,60,14,3);flat(0,430,150,60,12,4);flat(-320,-350,120,50,16,2);flat(120,-370,42,25,14,.5);flat(470,150,45,20,6,.3);
  // rüzgârla şekillenmiş hilal kum tepeleri (güneydoğu)
  {const m=sm((lx-120)/80)*sm((lz-260)/80)*edge;if(m>0){const u=(lx*.6+lz*.8)/58+fbm(x*.006,z*.006)*1.6;const f=u-Math.floor(u);const sh=f<.78?f/.78:(1-f)/.22;h+=Math.pow(sh,1.6)*11*m}}
  // kuru nehir yatağı
  {const rd=kRiverD(lx,lz);if(rd<22)h-=3.6*(1-sm((rd-5)/16))}
  // yolları yeniden aç
  const pd=pathDist(x,z);if(pd<30)h=lerp(h,Math.min(h,10+fbm(x*.01,z*.01)*3),1-sm((pd-5)/25));
  return h}}
// arazi kaplama işaretleri: x=kuru dere çamuru, y=çakıllı/kayalık zemin, z=toprak yol
function khKV(x,z){const lx=x-KH.x,lz=z-KH.z;const rd=kRiverD(lx,lz);const mud=rd<14?1-Math.max(0,(rd-6)/8):0;let gr=0;
 if(Math.abs(lx-kCanyonX(lz))<40&&Math.abs(lz)<240)gr=.85;if(Math.hypot(lx-470,lz-110)<140)gr=Math.max(gr,.7);if(Math.hypot(lx+320,lz+350)<120)gr=Math.max(gr,.5);if(Math.hypot(lx+400,lz-430)<150)gr=Math.max(gr,.35);
 const pd=pathDist(x,z);const soil=pd<6?1:pd<12?1-(pd-6)/6:0;return [mud,gr,soil]}
{const _zn=zoneName;zoneName=function(){if(inKH(P.x,P.z)&&Math.hypot(P.x-KH.x,P.z-KH.z)>185){const r=kRegAt(P.x-KH.x,P.z-KH.z);if(r)return r.n}return _zn()}}

// ---------- rüzgâr/kumaş/palmiye gölgelendiricileri (hafif, tepe noktasında) ----------
function kWind(m,kind){if(!m||m.userData.kw)return;m.userData.kw=1;const prev=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{if(prev)prev(sh,r);sh.uniforms.kT=KD.time;sh.uniforms.kW={get value(){return KD.wind}};
  let d='';if(kind==='flag')d='transformed.z+=sin(kT*3.1+position.x*2.+position.y*1.3)*(1.-uv.y)*.22*kW;transformed.x+=sin(kT*2.3+position.y*2.)*(1.-uv.y)*.06*kW;';
  else if(kind==='cloth')d='transformed.y+=sin(kT*2.6+position.x*1.7+position.z*1.3)*.035*kW;';
  else d='float fr=smoothstep(.5,5.,length(position.xz-vec2(1.2,0.)));\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*.37+instanceMatrix[3].z*.21;\n#else\nfloat ph=0.;\n#endif\ntransformed.y+=sin(kT*1.9+ph+position.x*.4)*fr*.32*kW;transformed.x+=sin(kT*1.3+ph)*fr*.15*kW;';
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float kT;uniform float kW;').replace('#include <begin_vertex>','#include <begin_vertex>\n'+d)};
 const pk=m.customProgramCacheKey?m.customProgramCacheKey.bind(m):null;m.customProgramCacheKey=()=>(pk?pk():'')+'kw'+kind;m.needsUpdate=true}

// ---------- ışık profili ve hava durumu ----------
const KW={st:'normal',t:120,mix:0,amb:null,hemi:null,cur:{sun:1,fog:1,fc:new THREE.Color(),hs:new THREE.Color(),hg:new THREE.Color(),hi:.25},bg:null};
const KWS={normal:{fog:.55,sun:1.08,wind:1,dust:1,n:'Açık hava'},ruzgar:{fog:.8,sun:1,wind:1.9,dust:2.2,n:'Rüzgârlı hava'},firtina:{fog:3.2,sun:.62,wind:3.2,dust:4,n:'Hafif kum fırtınası'},sicak:{fog:.7,sun:1.18,wind:.6,dust:.6,n:'Sıcak çöl havası'}};
function kLights(){if(KW.hemi)return;scene.traverse(o=>{if(o.isHemisphereLight&&!KW.hemi)KW.hemi=o});KW.base={fc:scene.fog.color.clone(),fd:scene.fog.density,hs:KW.hemi.color.clone(),hg:KW.hemi.groundColor.clone(),hi:KW.hemi.intensity,exp:renderer.toneMappingExposure,bg:scene.background,bgi:scene.backgroundIntensity}}
function kSunLights(){return csm?csm.lights:sun?[sun]:[]}
function tickDesertAtmo(dt){if(!scene.fog)return;kLights();const inD=inKH(P.x,P.z),inT=inKT(P.x,P.z);KW.mix+=((inD||inT?1:0)-KW.mix)*Math.min(1,dt*1.2);
 if(inD){KW.t-=dt;if(KW.t<=0){const r=Math.random();const ns=r<.55?'normal':r<.78?'ruzgar':r<.9?'sicak':'firtina';if(ns!==KW.st){KW.st=ns;if(ns==='firtina'&&Q.name!=='potato')log('Ufukta bir kum fırtınası beliriyor…','#e8c890');}KW.t=ns==='firtina'?R(50,80):R(100,200)}}
 if(KD.storm>0)KD.storm-=dt;
 const ws=KWS[KD.storm>0&&inT?'firtina':KW.st]||KWS.normal,B=KW.base,m=KW.mix;const tw=inT?.3:ws.wind;KD.wind+=(tw-KD.wind)*Math.min(1,dt*.5);KW.dust=(KW.dust||1)+((inT?(KD.storm>0?3:.3):ws.dust)-(KW.dust||1))*Math.min(1,dt*.5);
 const fcD=inT?new THREE.Color(0x1e150d):new THREE.Color(ws===KWS.firtina?0xc8a070:0xe2d3b8),hsD=inT?new THREE.Color(0x8a6a48):new THREE.Color(0xcfe0f2),hgD=inT?new THREE.Color(0x3a2a1a):new THREE.Color(0xc49a62);
 const fd=inT?B.fd*(KD.storm>0?3.5:1.6):B.fd*ws.fog;scene.fog.color.copy(B.fc).lerp(fcD,m);scene.fog.density=B.fd+(fd-B.fd)*m;
 KW.hemi.color.copy(B.hs).lerp(hsD,m);KW.hemi.groundColor.copy(B.hg).lerp(hgD,m);KW.hemi.intensity=B.hi+((inT?.55:.62)-B.hi)*m;
 const si=inT?.35:ws.sun;for(const l of kSunLights()){if(l.userData.kb===undefined){l.userData.kb=l.intensity;l.userData.kc=l.color.clone()}l.intensity=l.userData.kb*(1+(si-1)*m);l.color.copy(l.userData.kc).lerp(new THREE.Color(inT?0xffb070:0xffe4c0),m)}
 renderer.toneMappingExposure=B.exp*(1+((inT?1.1:ws===KWS.sicak?1.06:1)-1)*m);
 if(inT&&scene.background!==KW.dark){KW.dark=KW.dark||new THREE.Color(0x140e09);scene.background=KW.dark}else if(!inT&&scene.background===KW.dark){scene.background=B.bg}}

// ---------- oyuncu çevresinde kum zerrecikleri (yalnızca yakında, kaliteye göre) ----------
let KPTS=null;
function kDustField(){if(KPTS)return KPTS;const N=Q.name==='potato'?0:Q.name==='low'?140:Q.name==='medium'?260:420;if(!N)return KPTS={none:1};const g=new THREE.BufferGeometry();const p=new Float32Array(N*3);
 for(let i=0;i<N;i++){p[i*3]=(Math.random()-.5)*60;p[i*3+1]=Math.random()*10;p[i*3+2]=(Math.random()-.5)*60}g.setAttribute('position',new THREE.BufferAttribute(p,3));
 const tx=kcv(32,32,(x,w,h)=>{const gr=x.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,240,210,1)');gr.addColorStop(1,'rgba(255,240,210,0)');x.fillStyle=gr;x.fillRect(0,0,w,h)});
 const m=new THREE.PointsMaterial({size:.16,map:tx,transparent:true,opacity:.5,depthWrite:false,color:0xe8d0a0,sizeAttenuation:true});const pts=new THREE.Points(g,m);pts.frustumCulled=false;scene.add(pts);
 const g2=new THREE.BufferGeometry();const N2=N>>2,p2=new Float32Array(N2*3);for(let i=0;i<N2;i++){p2[i*3]=(Math.random()-.5)*50;p2[i*3+1]=Math.random()*.8;p2[i*3+2]=(Math.random()-.5)*50}g2.setAttribute('position',new THREE.BufferAttribute(p2,3));
 const m2=new THREE.PointsMaterial({size:1.6,map:tx,transparent:true,opacity:.12,depthWrite:false,color:0xdcc090});const st=new THREE.Points(g2,m2);st.frustumCulled=false;scene.add(st);return KPTS={pts,st,N,N2}}
function tickDust(dt){const F=kDustField();if(F.none)return;const on=inKH(P.x,P.z);F.pts.visible=F.st.visible=on;if(!on)return;const w=KD.wind,dz=KW.dust||1;const wx=Math.cos(.6)*w,wz=Math.sin(.6)*w;
 const u=(pts,n,R0,yMax,sp)=>{const a=pts.geometry.attributes.position.array;const by=P.y;for(let i=0;i<n;i++){let x=a[i*3]+wx*sp*dt,z=a[i*3+2]+wz*sp*dt,y=a[i*3+1]+Math.sin(now*1.3+i)*.15*dt;
   const rx=x-P.x,rz=z-P.z;if(rx>R0)x-=R0*2;else if(rx<-R0)x+=R0*2;if(rz>R0)z-=R0*2;else if(rz<-R0)z+=R0*2;if(y<by-1||y>by+yMax)y=by+Math.random()*yMax;a[i*3]=x;a[i*3+1]=y;a[i*3+2]=z}pts.geometry.attributes.position.needsUpdate=true};
 u(F.pts,F.N,30,10,1.4);u(F.st,F.N2,25,.9,3.2);F.pts.material.opacity=Math.min(.85,.32*dz);F.st.material.opacity=Math.min(.5,.05*dz*dz);F.pts.material.size=.14+.04*dz}

// ---------- ayak efektleri: toz, iz ve zemine göre ses (nesne havuzu) ----------
const KFP=[];let kFpI=0;
function kFootInit(){if(KFP.length||Q.name==='potato')return;const tx=kcv(32,64,(x,w,h)=>{x.fillStyle='rgba(60,40,20,.55)';x.beginPath();x.ellipse(16,40,9,16,0,0,7);x.fill();x.beginPath();x.ellipse(16,12,7,9,0,0,7);x.fill()});
 const geo=new THREE.PlaneGeometry(.22,.4);geo.rotateX(-Math.PI/2);for(let i=0;i<40;i++){const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,opacity:0,polygonOffset:true,polygonOffsetFactor:-2}));m.visible=false;m.userData.t=0;scene.add(m);KFP.push(m)}}
function kFootprint(x,y,z,ry,side){kFootInit();if(!KFP.length)return;const m=KFP[kFpI++%KFP.length];m.visible=true;m.position.set(x+Math.cos(ry)*side*.14,y+.03,z-Math.sin(ry)*side*.14);m.rotation.y=ry;m.userData.t=9;m.material.opacity=.5}
function kSurface(x,z){if(inKT(x,z))return'stone';if(deckY(x,z)>-1e8)return'wood';const lx=x-KH.x,lz=z-KH.z,dc=Math.hypot(lx,lz);if(dc<36||(dc<128&&Math.hypot(lx,lz+78)<34))return'stone';
 const h=H(x,z);if(h<KH.wy+1.2&&Math.hypot(lx+75,lz-15)<52)return'water';return'sand'}
function kStepSnd(s,vol=1){if(!AC)return;if(s==='stone'){playSnd('step_stone',undefined,undefined,.28*vol);return}try{const t=AC.currentTime,v=.12*VOL.sfx*VOL.master*vol;const L=Math.floor(AC.sampleRate*.14);const b=AC.createBuffer(1,L,AC.sampleRate);const q=b.getChannelData(0);
  for(let i=0;i<L;i++){const k=i/L;q[i]=(Math.random()*2-1)*Math.pow(1-k,s==='water'?1.2:2.2)*(s==='sand'?(Math.random()<.3?1:.45):1)}const n=AC.createBufferSource();n.buffer=b;const f=AC.createBiquadFilter();
  f.type=s==='wood'?'lowpass':'bandpass';f.frequency.value=s==='sand'?1500+Math.random()*500:s==='water'?700:420;f.Q.value=s==='wood'?1:.8;const g=AC.createGain();g.gain.value=v*(s==='wood'?2.2:1);n.connect(f);f.connect(g);g.connect(AC.destination);n.start(t);
  if(s==='wood'){const o=AC.createOscillator();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(70,t+.08);const og=AC.createGain();og.gain.setValueAtTime(v*1.2,t);og.gain.exponentialRampToValueAtTime(.0001,t+.1);o.connect(og);og.connect(AC.destination);o.start(t);o.stop(t+.12)}}catch(_){}}
let kSide=1;
{const _ts=tickSteps;tickSteps=function(dt,mv){if(!(inKH(P.x,P.z)||inKT(P.x,P.z))||mount)return _ts(dt,mv);if(!mv||dead){stepT=0;return}stepT-=dt;if(stepT<=0){const walk=keys.ShiftLeft||keys.ShiftRight;stepT=walk?.55:.34;const s=kSurface(P.x,P.z);kStepSnd(s);
  kSide=-kSide;if(s==='sand'&&Q.name!=='potato'){const f=me?me.obj.rotation.y:0;kFootprint(P.x,P.y,P.z,f,kSide);kPuff(P.x+R(-.3,.3),P.y+.15,P.z+R(-.3,.3),.5,.7,R(-.3,.3),.35,R(-.3,.3),.35)}}}}
{const _u=update;let mt=0;update=function(dt){_u(dt);KD.time.value+=dt;tickDesertAtmo(dt);tickDust(dt);
  for(const m of KFP){if(!m.visible)continue;m.userData.t-=dt;m.material.opacity=Math.min(.5,m.userData.t/9*.6);if(m.userData.t<=0)m.visible=false}
  if(mount&&moving&&inKH(P.x,P.z)&&Q.name!=='potato'){mt-=dt;if(mt<=0){mt=.16;if(kSurface(P.x,P.z)==='sand'){for(let i=0;i<2;i++)kPuff(P.x+R(-.8,.8),P.y+.2,P.z+R(-.8,.8),.9,1,R(-.5,.5),.5,R(-.5,.5),.45)}}}
  if(Q.name!=='potato'&&inKH(P.x,P.z)&&KW.st!=='normal'&&Math.random()<dt*(KW.dust||1)*.8){const a=Math.random()*6.28,r=R(6,22),x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;kPuff(x,H(x,z)+.3,z,2.2,2.5,Math.cos(.6)*KD.wind*1.5,.15,Math.sin(.6)*KD.wind*1.5,.22)}}}

// ---------- alev ve duman (meşaleler, mangallar) ----------
const KFL=[];
function kFlames(){const D=dMats();const tx=kcv(64,128,(x,w,h)=>{const g=x.createRadialGradient(w/2,h*.7,2,w/2,h*.6,h*.55);g.addColorStop(0,'rgba(255,240,190,1)');g.addColorStop(.35,'rgba(255,160,50,.85)');g.addColorStop(1,'rgba(200,60,10,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
 const mat=new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});const pos=[];
 scene.updateMatrixWorld(true);scene.traverse(o=>{if(o.isMesh&&o.material===D.fire){const v=new THREE.Vector3();o.getWorldPosition(v);if(inKH(v.x,v.z)||inKT(v.x,v.z))pos.push(v)}});
 for(const v of pos){const s=new THREE.Sprite(mat);s.position.copy(v).add(new THREE.Vector3(0,.55,0));s.scale.set(1.1,1.8,1);s.userData.p=Math.random()*6;scene.add(s);KFL.push(s)}}
{const _u=update;let st=0;update=function(dt){_u(dt);if(!KFL.length)return;const t=now;for(const s of KFL){if(Math.abs(s.position.x-P.x)>90||Math.abs(s.position.z-P.z)>90){s.visible=false;continue}s.visible=true;const k=1+Math.sin(t*11+s.userData.p)*.12+Math.sin(t*23+s.userData.p*2)*.07;s.scale.set(1.05*k,1.75*k*(1+Math.sin(t*7+s.userData.p)*.06),1)}
  st-=dt;if(st<=0&&Q.name!=='potato'){st=.35;const n=KFL.filter(s=>s.visible&&Math.hypot(s.position.x-P.x,s.position.z-P.z)<45);if(n.length){const s=n[Math.floor(Math.random()*n.length)];kPuff(s.position.x,s.position.y+.6,s.position.z,.6,2.2,KD.wind*.4,1.1,KD.wind*.25,.2)}}}}

// ---------- dekor yardımcıları ----------
const kIL=(parts,d=220)=>{const g=new InstLOD([parts.map(([geo,mat])=>({geo,mat,local:new THREE.Matrix4()}))],[d]);g.radius=3;return g};
function kLathe(prof,seg=12){return new THREE.LatheGeometry(prof.map(([r,y])=>new THREE.Vector2(r,y)),seg)}
function kDecorSets(){const D=dMats(),bone=KMATS.bone(),rock=KMATS.rock(0xd8b088),clay=kMat({color:0xa8643a,roughness:.85}),dry=kMat({color:0x6a5236,roughness:.95}),cact=kMat({color:0x5a7a3a,roughness:.8,map:ktex('fur')}),cloth=kMat({color:0xb89060,roughness:1,side:THREE.DoubleSide});
 [bone,rock,clay,dry,cact,cloth].forEach(reg);
 const jar=kLathe([[0,0],[.18,.02],[.32,.25],[.34,.45],[.22,.7],[.12,.78],[.15,.86],[.13,.9]]);
 const pot=kLathe([[0,0],[.3,.02],[.42,.2],[.38,.42],[.28,.5],[.3,.55]]);
 const cactus=(()=>{const L=[];const t=new THREE.CylinderGeometry(.28,.32,3.2,10);t.translate(0,1.6,0);L.push(t);for(const [s,y,h] of [[1,1.3,1.1],[-1,1.8,.9]]){const a=new THREE.CylinderGeometry(.18,.2,.6,8);a.rotateZ(s*Math.PI/2);a.translate(s*.5,y,0);L.push(a);const b=new THREE.CylinderGeometry(.17,.19,h,8);b.translate(s*.8,y+h/2-.1,0);L.push(b);const c=new THREE.SphereGeometry(.17,8,6);c.translate(s*.8,y+h-.1,0);L.push(c)}
  const tp=new THREE.SphereGeometry(.28,10,6);tp.translate(0,3.2,0);L.push(tp);return mergeGeometries(L.map(g=>g.toNonIndexed()))})();
 const shrub=(()=>{const L=[];for(let i=0;i<14;i++){const c=new THREE.ConeGeometry(.04,.9+((i*37)%10)/14,4);c.translate(0,.45,0);c.rotateZ(((i*53)%20-10)/14);c.rotateY(i*2.4);L.push(c)}return mergeGeometries(L.map(g=>g.toNonIndexed()))})();
 const deadTree=(()=>{const L=[];const br=(a,b,r0,r1)=>L.push(segG(a,b,r0,r1,6));br([0,0,0],[.3,2.2,0],.22,.15);br([.3,2.2,0],[1.3,3.4,.3],.13,.05);br([.3,2.2,0],[-.6,3.6,-.2],.12,.04);br([.25,1.6,0],[.9,2.3,-.8],.08,.03);br([-.6,3.6,-.2],[-.9,4.1,.3],.05,.02);return mergeGeometries(L.map(g=>g.toNonIndexed()))})();
 const ribs=(()=>{const L=[];for(let i=0;i<7;i++){const t=new THREE.TorusGeometry(.5-Math.abs(i-3)*.06,.035,5,12,Math.PI*1.1);t.rotateY(Math.PI/2);t.translate(0,0,(i-3)*.22);L.push(t)}L.push(segG([0,.45,-1],[0,.45,1.1],.05,.04));const sk=new THREE.SphereGeometry(.2,10,8);sk.scale(1,.8,1.4);sk.translate(0,.2,1.45);L.push(sk);return mergeGeometries(L.map(g=>g.toNonIndexed()))})();
 const column=(()=>{const g=new THREE.CylinderGeometry(.55,.62,3.6,14,4);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>1.2)p.setY(i,1.2+(y-1.2)*(.4+((i*13)%7)/10))}g.translate(0,1.8,0);return g})();
 const menhir=(()=>{const g=rockG(1,5);g.scale(.7,3,.5);g.translate(0,2.4,0);return g})();
 const boulder=rockG(1.4,9);boulder.translate(0,.9,0);
 const barrel=kLathe([[0,0],[.32,0],[.38,.4],[.32,.8],[0,.8]],12);const crate=new THREE.BoxGeometry(.8,.8,.8);crate.translate(0,.4,0);
 const roll=new THREE.CylinderGeometry(.18,.18,1.4,10);roll.rotateZ(Math.PI/2);roll.translate(0,.18,0);
 const S={jar:kIL([[jar,clay]]),pot:kIL([[pot,clay]]),cactus:kIL([[cactus,cact]],260),shrub:kIL([[shrub,dry]],160),tree:kIL([[deadTree,dry]],280),bones:kIL([[ribs,bone]],160),column:kIL([[column,D.sandL]],300),menhir:kIL([[menhir,rock]],400),boulder:kIL([[boulder,rock]],420),
  barrel:kIL([[barrel,D.wood||D.plank]]),crate:kIL([[crate,D.plank]]),roll:kIL([[roll,cloth]],120)};return S}
const kPlace=(S,k,lx,lz,ry=0,s=1,dy=0)=>{const [x,z]=KL(lx,lz);S[k].add(M4(x,H(x,z)+dy,z,ry,s));return [x,z]};
function kRugTex(seed){return kcv(128,256,(x,w,h,r)=>{const cs=[['#7a1a18','#d8a848','#1e3a6a'],['#1e3a6a','#e0c890','#8a2a1a'],['#5a2a5a','#d8b060','#2a5a4a']][seed%3];x.fillStyle=cs[0];x.fillRect(0,0,w,h);x.strokeStyle=cs[1];x.lineWidth=6;x.strokeRect(8,8,w-16,h-16);x.lineWidth=3;x.strokeRect(18,18,w-36,h-36);
  for(let i=0;i<6;i++){const cy=40+i*36;x.fillStyle=i%2?cs[2]:cs[1];x.beginPath();x.moveTo(w/2,cy-14);x.lineTo(w/2+22,cy);x.lineTo(w/2,cy+14);x.lineTo(w/2-22,cy);x.fill()}for(let i=0;i<w;i+=6){x.fillStyle=cs[1];x.fillRect(i,0,3,6);x.fillRect(i,h-6,3,6)}})}
function kRug(lx,lz,ry,seed,w=1.6,l=2.6){const [x,z]=KL(lx,lz);const m=reg(kMat({map:kRugTex(seed),roughness:1}));const g=new THREE.PlaneGeometry(w,l);g.rotateX(-Math.PI/2);const r=mesh(g,m,x,H(x,z)+.04,z,ry,null);r.receiveShadow=true;return r}
function kTentRuin(lx,lz,ry,M){const D=dMats();const [x,z]=KL(lx,lz);const g=base3(x,z,ry);for(const [px,pz,h] of [[-2,-1.5,2.6],[2,-1.5,1.8],[-2,1.5,2.4]])mesh(new THREE.CylinderGeometry(.07,.08,h,6),D.wood,px,h/2,pz,0,g);
 const c=new THREE.PlaneGeometry(4.4,3.4,8,6);const p=c.attributes.position;for(let i=0;i<p.count;i++){p.setZ(i,Math.sin(p.getX(i)*1.3)*.25+Math.cos(p.getY(i)*2)*.15)}c.computeVertexNormals();const cl=mesh(c,M,0,2.1,0,0,g);cl.rotation.x=-Math.PI/2+.25;cl.rotation.z=.15;kWind(M,'cloth');COL.push({x,z,r:2.2})}
function kCart(lx,lz,ry,broken){const D=dMats();const [x,z]=KL(lx,lz);const g=base3(x,z,ry);dBox(g,1.8,.5,3,D.plank,0,.9,0,1);for(const s of [-1,1]){const wg=new THREE.CylinderGeometry(.6,.6,.12,14);wg.rotateZ(Math.PI/2);const w=mesh(wg,D.wood,s*1.05,.6,-.4,0,g);if(broken&&s>0){w.position.y=.12;w.rotation.x=1.3;w.position.x=1.8}}
 mesh(new THREE.CylinderGeometry(.05,.05,2.4,5),D.wood,0,.7,2.4,0,g).rotation.x=Math.PI/2-.15;if(broken)g.rotation.z=.2;COL.push({x,z,hw:1.1,hd:1.7,ry})}
function kWell(lx,lz){const D=dMats();const [x,z]=KL(lx,lz);const g=base3(x,z,0);const ring=new THREE.CylinderGeometry(1.3,1.4,1,16,1,true);mesh(ring,D.sandD,0,.5,0,0,g).material.side=THREE.DoubleSide;mesh(new THREE.TorusGeometry(1.35,.18,6,18),D.sandL,0,1,0,0,g).rotation.x=Math.PI/2;
 mesh(new THREE.CircleGeometry(1.2,16),KMATS.dark(0x0a0806),0,.2,0,0,g).rotation.x=-Math.PI/2;for(const s of [-1,1])mesh(new THREE.CylinderGeometry(.09,.1,2.6,6),D.wood,s*1.2,1.3,0,0,g);mesh(new THREE.CylinderGeometry(.07,.07,2.6,6),D.wood,0,2.5,0,0,g).rotation.z=Math.PI/2;COL.push({x,z,r:1.6})}
function kChariot(lx,lz,ry){const D=dMats();const [x,z]=KL(lx,lz);const g=base3(x,z,ry);g.rotation.z=.35;const body=new THREE.CylinderGeometry(.9,.9,1,12,1,true,-Math.PI/2,Math.PI);mesh(body,D.bronze,0,.9,0,0,g).material=reg(KMATS.bronze());
 for(const s of [-1,1]){const w=new THREE.TorusGeometry(.65,.06,6,16);w.rotateY(Math.PI/2);mesh(w,D.wood,s*.95,.65,0,0,g)}COL.push({x,z,r:1.4})}
function kMastaba(lx,lz,ry,s=1){const D=dMats();const [x,z]=KL(lx,lz);const g=base3(x,z,ry);const b=new THREE.CylinderGeometry(3.2*s,4*s,2.6*s,4,1);b.rotateY(Math.PI/4);b.translate(0,1.1*s,0);mesh(b,D.sandD,0,0,0,0,g);dBox(g,1.4*s,1.8*s,.4,KMATS.dark(0x120c08),0,.9*s,2.85*s,1);COL.push({x,z,hw:2.9*s,hd:2.9*s,ry})}
function kSarc(lx,lz,ry){const D=dMats();const [x,z]=KL(lx,lz);const g=base3(x,z,ry);dBox(g,1.3,.8,2.8,D.sandD,0,.4,0,1);const lid=new THREE.BoxGeometry(1.4,.3,2.9);const l=mesh(lid,D.sandL,.3,.95,.2,0,g);l.rotation.y=.25;l.rotation.z=.1;COL.push({x,z,hw:.8,hd:1.5,ry})}
function kGiantBones(lx,lz,ry,s){const [x,z]=KL(lx,lz);const g=base3(x,z,ry);g.position.y-=1.2*s;const bm=reg(KMATS.bone());for(let i=0;i<8;i++){const t=new THREE.TorusGeometry((3.4-Math.abs(i-3.5)*.3)*s,.22*s,6,16,Math.PI*1.05);t.rotateY(Math.PI/2);t.rotateX(.15);mesh(t,bm,0,0,(i-3.5)*1.5*s,0,g)}
 const sp=segG([0,3.4*s,-6.5*s],[0,3.2*s,6*s],.35*s,.3*s,8);mesh(sp,bm,0,0,0,0,g);const sk=rockG(1,3);sk.scale(1.6*s,1.2*s,2.6*s);mesh(sk,bm,0,1.6*s,9*s,0,g);for(const sd of [-1,1]){const h=new THREE.ConeGeometry(.35*s,3*s,8);h.rotateX(-.8);mesh(h,bm,sd*1.2*s,3.2*s,9.8*s,0,g)}COL.push({x,z,r:6*s})}
function kColossus(lx,lz,ry,s,broken){const D=dMats();const [x,z]=KL(lx,lz);const g=base3(x,z,ry);dBox(g,5*s,2*s,7*s,D.sandD,0,1*s,0,2);dBox(g,4*s,4.5*s,3*s,D.sandL,0,4.25*s,-2*s,2);
 for(const sd of [-1,1]){dBox(g,1.4*s,3.4*s,1.5*s,D.sandL,sd*1.2*s,3.7*s,1.4*s,1);dBox(g,1.5*s,1.2*s,3.2*s,D.sandL,sd*1.2*s,2.6*s,.2*s,1);dBox(g,1*s,3.2*s,1.1*s,D.sandL,sd*2.4*s,4.6*s,-1.4*s,1)}
 dBox(g,3.6*s,5*s,2.4*s,D.sandL,0,9*s,-2.2*s,2);if(!broken){const hd=new THREE.Group();hd.position.set(0,12.4*s,-2*s);g.add(hd);dBox(hd,2.2*s,2.4*s,2.2*s,D.sandL,0,0,0,1);const nm=new THREE.CylinderGeometry(1.7*s,2.4*s,3*s,4,1);nm.rotateY(Math.PI/4);mesh(nm,D.sandD,0,.1*s,-.4*s,0,hd);dBox(hd,.5*s,1*s,.4*s,D.gold,0,-1.6*s,1*s,1)}
 COL.push({x,z,hw:2.6*s,hd:3.6*s,ry})}
// pozlanmış taş heykel (yaratık iskeletinden, tek SkinnedMesh)
function kStatue(key,lx,lz,ry,sc,mat,pose='roar',t=.5){const [x,z]=KL(lx,lz);const tpl=kTpl(key);const ch=makeChar(tpl,tpl.h,()=>mat);ch.obj.scale.setScalar(sc);ch.obj.position.set(x,H(x,z)+.9*sc*.0,z);ch.obj.rotation.y=ry;const a=ch.mixer.clipAction(tpl.animations.find(c=>c.name===pose));a.play();ch.mixer.update(a.getClip().duration*t);
 const D=dMats();const ped=base3(x,z,ry);dBox(ped,2.4*sc,1*sc*.5,3*sc,D.sandD,0,.25*sc,0,2);ch.obj.position.y+=.5*sc;scene.add(ch.obj);COL.push({x,z,r:1.4*sc});return ch}

// ---------- bölgelere göre yerleşim ----------
function buildDesertDecor(){const S=kDecorSets(),D=dMats();let sd=4242;const rr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};const sc=(cx,cz,r,n,fn)=>{for(let i=0;i<n;i++){const a=rr()*6.283,d=Math.sqrt(rr())*r;fn(cx+Math.cos(a)*d,cz+Math.sin(a)*d,i)}};
 const okAt=(lx,lz)=>{const [x,z]=KL(lx,lz);return walkable(x,z)&&pathDist(x,z)>7&&Math.hypot(lx,lz)>190};
 // genel çöl bitki örtüsü ve kayalar
 sc(0,0,620,260,(lx,lz)=>{if(!okAt(lx,lz))return;const r=rr();if(r<.42)kPlace(S,'shrub',lx,lz,rr()*6,.7+rr()*.8);else if(r<.6)kPlace(S,'cactus',lx,lz,rr()*6,.7+rr()*.6);else if(r<.72)kPlace(S,'tree',lx,lz,rr()*6,.8+rr()*.6);else if(r<.86){kPlace(S,'boulder',lx,lz,rr()*6,.5+rr()*1.2,-.3)}else kPlace(S,'bones',lx,lz,rr()*6,.8+rr()*.5)});
 // Çakal Ovaları: terk edilmiş kervan kampı
 const camp=[130,520];kTentRuin(camp[0],camp[1],.4,dMats().tentR);kTentRuin(camp[0]+9,camp[1]+4,1.6,dMats().tentB);kCart(camp[0]-6,camp[1]+8,.9,true);kCart(camp[0]+4,camp[1]-8,2.2,false);kRug(camp[0]+3,camp[1]+2,.3,1);
 sc(camp[0],camp[1],9,10,(lx,lz,i)=>kPlace(S,i%3?'jar':'crate',lx,lz,rr()*6,.8+rr()*.4));sc(camp[0],camp[1],7,4,(lx,lz)=>kPlace(S,'roll',lx,lz,rr()*6,1));kWell(camp[0]-14,camp[1]-6);
 // haydut kampı
 const hc=[230,330];for(let i=0;i<4;i++){const a=i/4*6.28;kTentRuin(hc[0]+Math.cos(a)*14,hc[1]+Math.sin(a)*14,a+1.57,i%2?D.tentR:D.tentG)}kChariot(hc[0]+4,hc[1]-3,.8);kRug(hc[0]-3,hc[1]+3,1.1,0);
 sc(hc[0],hc[1],10,12,(lx,lz,i)=>kPlace(S,['barrel','crate','jar'][i%3],lx,lz,rr()*6,.9));
 // Akrep Vadisi: yuvalar, kayalar, kemikler
 for(let i=0;i<10;i++){const a=i/10*6.28,d=30+rr()*20;const [x,z]=KL(480+Math.cos(a)*d,150+Math.sin(a)*d);const mg=new THREE.SphereGeometry(2.2,12,8,0,6.283,0,Math.PI/2);mg.scale(1,.45,1);mesh(mg,D.rock,x,H(x,z)-.2,z,0,null);mesh(new THREE.CircleGeometry(.7,10),KMATS.dark(0x0a0705),x,H(x,z)+.82,z,0,null).rotation.x=-Math.PI/2}
 sc(470,110,120,40,(lx,lz)=>{if(okAt(lx,lz))kPlace(S,rr()<.6?'boulder':'bones',lx,lz,rr()*6,.6+rr()*1.6,-.3)});
 // Yılan Kanyonu: kırık sütunlar
 for(let i=0;i<10;i++){const lz=-200+i*42,lx=kCanyonX(lz)+(i%2?18:-18);kPlace(S,'column',lx,lz,rr()*6,.9+rr()*.5)}
 // Lanetli Harabeler
 sc(-320,-350,100,26,(lx,lz,i)=>{if(!okAt(lx,lz))return;if(i%3===0)kPlace(S,'column',lx,lz,rr()*6,1+rr()*.6);else if(i%3===1)kSarc(lx,lz,rr()*6);else kPlace(S,'menhir',lx,lz,rr()*6,.8+rr()*.4)});
 kMastaba(-280,-300,.4,1.2);kMastaba(-370,-410,1.1,1);kColossus(-330,-330,.6,1.1,true);
 // Kum Devleri Ovası: dev kaya anıtları ve gömülü kapı
 for(let i=0;i<14;i++){const a=i/14*6.28;const [x,z]=KL(-420+Math.cos(a)*62,440+Math.sin(a)*62);const g=rockG(3,i+30);g.scale(1,2+((i*7)%5)*.4,1);g.translate(0,2.5,0);mesh(g,KMATS.rock(0xc8a070),x,H(x,z)-1,z,i,null);COL.push({x,z,r:3})}
 {const [x,z]=KL(-300,520);const g=base3(x,z,.8);g.position.y-=4;dBox(g,14,12,3,D.sandD,0,6,0,3);const ar=new THREE.TorusGeometry(3.4,.7,8,16,Math.PI);mesh(ar,D.sandL,0,7.5,1.6,0,g);dBox(g,6,7.5,.4,KMATS.dark(0x0c0806),0,3.75,1.4,1);COL.push({x,z,hw:7,hd:2,ry:.8})}
 // Dev yaratık mezarlığı
 kGiantBones(-80,-560,.4,1.3);kGiantBones(-30,-520,2.1,1);kGiantBones(-130,-500,4,.9);
 // Antik Tapınak arenası (Anubhar)
 kColossus(95,-400,Math.atan2(25,30)+Math.PI,1,false);kColossus(150,-405,Math.atan2(-30,35)+Math.PI,1,false);for(let i=0;i<8;i++){const a=i/8*6.28;kPlace(S,'column',120+Math.cos(a)*36,-370+Math.sin(a)*36,a,1.3)}
 // keşif noktaları
 {const [x,z]=KL(545,525);const w=new THREE.Mesh(new THREE.CircleGeometry(12,32),khWaterMat());w.rotation.x=-Math.PI/2;w.position.set(x,H(x,z)+.15,z);scene.add(w);const P2=palmGroup();for(let i=0;i<9;i++){const a=i/9*6.28;const px=x+Math.cos(a)*15,pz=z+Math.sin(a)*15;P2.add(M4(px,H(px,pz),pz,a,.8+rr()*.4))}}
 {const [x,z]=KL(190,580);const g=base3(x,z,0);const tw=new THREE.CylinderGeometry(4,4.6,14,16,1,true);mesh(tw,D.sandD,0,7,0,0,g).material.side=THREE.DoubleSide;for(let i=0;i<8;i++)if(i%3)dBox(g,1.6,1.4,1,D.sandD,Math.cos(i/8*6.28)*4,14.4,Math.sin(i/8*6.28)*4,1);COL.push({x,z,r:4.6})}
 {const lz=180,lx=kCanyonX(lz)-36;const [x,z]=KL(lx,lz);const g=base3(x,z,Math.PI/2);const ar=new THREE.TorusGeometry(4,1.6,8,16,Math.PI);mesh(ar,D.rock,0,0,0,0,g);dBox(g,7,5,.5,KMATS.dark(0x080604),0,2.4,-.6,1)}
 for(const k in S)S[k].finalize()}
const KDISC=[{k:'gizlivaha',n:'Gizli Vaha',x:545,z:525,r:20,chest:1},{k:'kervan',n:'Terk Edilmiş Kervan Kampı',x:130,z:520,r:18,chest:1},{k:'mezarlik',n:'Dev Yaratık Mezarlığı',x:-80,z:-540,r:30},{k:'harabe',n:'Yıkılmış Tapınak',x:-330,z:-330,r:25},
 {k:'kapi',n:'Kumların Altındaki Antik Kapı',x:-300,z:520,r:18},{k:'hazine',n:'Gizli Hazine Odası',x:-542,z:180,r:12,chest:1},{k:'kule',n:'Eski Gözetleme Kulesi',x:190,z:580,r:14},{k:'magara',n:'Kayalık Mağara Girişi',x:470,z:-20,r:20}];
{const _u=update;let dt0=0;update=function(dt){_u(dt);dt0-=dt;if(dt0>0||!inKH(P.x,P.z))return;dt0=.5;P.disc=P.disc||{};for(const d of KDISC){if(P.disc[d.k])continue;const [x,z]=KL(d.x,d.z);if(Math.hypot(P.x-x,P.z-z)<d.r){P.disc[d.k]=1;const ex=Math.round(60*P.lvl*lvlMult(22));gainExp(ex);banner('Keşfedildi: '+d.n);log(`Yeni keşif: ${d.n} (+${ex} TP)`,'#f3d36a');
   if(d.chest){spawnDrop({kind:'gold',q:400+P.lvl*40},x+1,z);spawnDrop({kind:'mat',id:'upstone',q:2},x-1,z+1);if(Math.random()<.5)spawnDrop({kind:'mat',id:'change',q:1},x,z-1)}save()}}}}

// ---------- şehir zenginleştirme ----------
function buildCityDressing(){const S=kDecorSets(),D=dMats();
 // baharat tezgâhları: renkli baharat yığınları
 const spice=[0xc8501a,0xe0a020,0x8a2a10,0x6a7a20,0xd87a2a];for(let k=0;k<4;k++){const [x,z]=KL(46+k*7,56);const g=base3(x,z,0);dBox(g,2.6,.9,1.2,D.plank,0,.45,0,1);for(let i=0;i<5;i++){const b=new THREE.ConeGeometry(.22,.3,10);mesh(b,reg(kMat({color:spice[(i+k)%5],roughness:1})),-1+i*.5,1.05,0,0,g)}COL.push({x,z,hw:1.4,hd:.7,ry:0})}
 for(let k=0;k<6;k++){const [x,z]=KL(30+k*9,70);kRug(30+k*9,70,0,k,1.4,2.2)}
 for(const [lx,lz] of [[60,-40],[-60,-40],[70,20],[-70,40],[94,-56],[-40,80]]){for(let i=0;i<4;i++)kPlace(S,i%2?'jar':'pot',lx+i*.9,lz+(i%2)*.8,i,1)}
 for(const [lx,lz] of [[96,-48],[90,-60],[-44,70]]){kPlace(S,'barrel',lx,lz,0,1);kPlace(S,'crate',lx+1.2,lz+.5,.4,1);kPlace(S,'crate',lx+1.1,lz+.3,.2,.8,.8)}
 // taş oturma bankları
 for(let i=0;i<8;i++){const a=i/8*6.28+.2;const [x,z]=KL(Math.cos(a)*29,Math.sin(a)*29);const g=base3(x,z,-a+Math.PI/2);dBox(g,2.6,.5,.8,D.sandL,0,.45,0,1);for(const s of [-1,1])dBox(g,.4,.45,.7,D.sandD,s*1.1,.22,0,1);COL.push({x,z,hw:1.3,hd:.5,ry:-a+Math.PI/2})}
 // deve bağlama direkleri
 for(let i=0;i<3;i++){const [x,z]=KL(-50+i*4,80);mesh(new THREE.CylinderGeometry(.1,.12,1.6,6),D.wood,x,H(x,z)+.8,z,0,null)}
 // demirci: örs ve ocak
 if(KH.doors&&KH.doors.demirci2){const [x,z,ry]=KH.doors.demirci2;const fx=x+Math.sin(ry)*3+Math.cos(ry)*3,fz=z+Math.cos(ry)*3-Math.sin(ry)*3;const g=base3(fx,fz,ry);dBox(g,1.8,1,1.4,D.sandD,0,.5,0,1);mesh(new THREE.SphereGeometry(.45,10,8),D.fire,0,1.15,0,0,g);
  const an=base3(fx-Math.cos(ry)*2.4,fz+Math.sin(ry)*2.4,ry);dBox(an,.4,.7,.4,KMATS.dark(0x2a2420),0,.35,0,1);dBox(an,.5,.25,1,reg(kMat({color:0x3a3a3a,metalness:.8,roughness:.4})),0,.82,0,1);COL.push({x:fx,z:fz,r:1})}
 if(KH.doors&&KH.doors.iksirci2){const [x,z,ry]=KH.doors.iksirci2;const g=base3(x+Math.cos(ry)*3.2,z-Math.sin(ry)*3.2,ry);for(let r=0;r<3;r++){dBox(g,2.2,.08,.5,D.plank,0,.6+r*.6,0,1);for(let i=0;i<6;i++){const c=[0xe02a2a,0x2a60e0,0x30c050,0xd0a020][(i+r)%4];mesh(new THREE.CylinderGeometry(.07,.09,.28,8),reg(kMat({color:c,emissive:c,emissiveIntensity:.25,roughness:.15,transparent:true,opacity:.85})),-.9+i*.36,.78+r*.6,0,0,g)}}
  for(const s of [-1,1])dBox(g,.08,2,.5,D.plank,s*1.1,1,0,1)}
 for(const k in S)S[k].finalize()}

// ---------- çevre hayvanları (zararsız, mesafeye göre güncellenir) ----------
const DCRIT={
 deve:{kind:'quad',o:{type:'camel',L:1.7,legH:1.25,bw:.32,bh:.36,neck:.62,head:.36,tail:.3,thick:1.3},mats:()=>[KMATS.fur(0xc8a070),KMATS.dark(0x5a4028),KMATS.dark(0x0a0806)]},
 tilki:{kind:'quad',o:{type:'dog',L:.55,legH:.3,bw:.11,bh:.12,ears:1.3,earTip:1,bushy:1,tail:.17,head:.18},mats:()=>[KMATS.fur(0xf0d8a8),KMATS.dark(0x4a3018),KMATS.dark(0x0a0806)]},
 kert:{kind:'quad',o:{type:'lizard',L:.45,bw:.08,bh:.05,neck:.08,head:.12,tail:.14,tailN:4},mats:()=>[KMATS.scale(0xb89a60),KMATS.dark(0x5a4a2a),KMATS.dark(0x0a0806)]},
 kakrep:{kind:'scorp',o:{slender:1},mats:()=>[KMATS.chitin(0x8a6a30),KMATS.dark(0x3a2a14),KMATS.dark(0x2a1a0a)]},
 kyilan:{kind:'snake',o:{len:1.2,r:.05,n:10},mats:()=>[KMATS.scale(0xc8a870),KMATS.dark(0xe8d8b0),KMATS.dark(0x100808)]},
 tavsan:{kind:'quad',o:{type:'rabbit',L:.38,legH:.18,bw:.1,bh:.11,ears:1.6,tail:.05,tailN:1,head:.16},mats:()=>[KMATS.fur(0xb8a080),KMATS.dark(0x6a5440),KMATS.dark(0x0a0806)]},
 akbaba:{kind:'bird',o:{s:2.6,bald:1},mats:()=>[KMATS.fur(0x3a2e26),KMATS.dark(0x1a1410),KMATS.dark(0xd8a898)]},
 kus:{kind:'bird',o:{s:.9},mats:()=>[KMATS.fur(0x7a8a9a),KMATS.dark(0x2a3a4a),KMATS.dark(0xe0d0b0)]}};
const KCR=[];
function buildCritters(){const add=(k,lx,lz,o={})=>{try{const ch=kMake(k,true);const [x,z]=KL(lx,lz);ch.obj.scale.setScalar(o.s||1);ch.obj.position.set(x,H(x,z),z);scene.add(ch.obj);const c={k,ch,x,z,hx:x,hz:z,f:Math.random()*6,wp:null,w:R(1,5),fly:o.fly,alt:o.alt||0,rad:o.rad||14,spd:o.spd||1,ph:Math.random()*6,ac:0};
  ch.an=new Anim(ch);ch.an.loop(o.fly?'walk':'idle');KCR.push(c)}catch(e){console.warn('critter',k,e)}};
 // develer kervan yolu boyunca ve şehir ahırında
 for(let i=0;i<4;i++)add('deve',-20+i*12,250+i*30,{rad:30,spd:1.2});add('deve',-48,84,{rad:3,spd:.6});add('deve',-56,86,{rad:3,spd:.6});add('deve',140,512,{rad:8});
 for(let i=0;i<5;i++)add('tilki',-120+i*60,380+((i*37)%60),{rad:20,spd:3});for(let i=0;i<10;i++){add('kert',430+((i*41)%90),60+((i*29)%120),{rad:12,spd:2.5});}
 for(let i=0;i<6;i++)add('kert',kCanyonX(-150+i*60)+((i%2)?20:-20),-150+i*60,{rad:10,spd:2.5});for(let i=0;i<6;i++)add('kakrep',440+((i*31)%60),130+((i*17)%60),{rad:8,spd:1});
 for(let i=0;i<5;i++)add('kyilan',-80+((i*53)%120),520+((i*23)%60),{rad:10,spd:1});for(let i=0;i<6;i++)add('tavsan',-40+((i*47)%140),440+((i*31)%80),{rad:16,spd:3});
 for(let i=0;i<5;i++)add('akbaba',-80+((i*70)%160),-540+((i*40)%80),{fly:1,alt:42+i*4,rad:40+i*6,spd:.25});for(let i=0;i<3;i++)add('akbaba',480,140,{fly:1,alt:50+i*6,rad:50,spd:.22});
 for(let i=0;i<8;i++)add('kus',-75,15,{fly:1,alt:18+i*2,rad:22+i*3,spd:.8})}
{const _u=update;let fN=0;update=function(dt){_u(dt);if(!KCR.length)return;fN++;const inD=inKH(P.x,P.z);for(const c of KCR){const d=Math.hypot(c.x-P.x,c.z-P.z);const vis=inD&&d<(c.fly?300:150);c.ch.obj.visible=vis;if(!vis)continue;
  const step=d<60?1:d<120?3:6;c.ac+=dt;if(fN%step)continue;const t=c.ac;c.ac=0;
  if(c.fly){c.ph+=t*c.spd;const x=c.hx+Math.cos(c.ph)*c.rad,z=c.hz+Math.sin(c.ph)*c.rad;c.ch.obj.position.set(x,H(c.hx,c.hz)+c.alt+Math.sin(c.ph*3)*2,z);c.ch.obj.rotation.set(0,-c.ph,(c.spd>.5?.15:.35));c.x=x;c.z=z;c.ch.an.loop(c.spd>.5||Math.sin(c.ph*2)>.6?'walk':'run');c.ch.an.update(t);continue}
  if(c.w>0){c.w-=t;c.ch.an.loop('idle')}else{if(!c.wp){const a=Math.random()*6.28,r=Math.random()*c.rad;c.wp=[c.hx+Math.cos(a)*r,c.hz+Math.sin(a)*r]}const dx=c.wp[0]-c.x,dz=c.wp[1]-c.z,L=Math.hypot(dx,dz);
   if(L<.4){c.wp=null;c.w=R(2,7)}else{const s=Math.min(L,c.spd*t);const nx=c.x+dx/L*s,nz=c.z+dz/L*s;if(walkable(nx,nz)){c.x=nx;c.z=nz}else{c.wp=null;c.w=1}c.f=Math.atan2(dx,dz);c.ch.an.loop(c.spd>2?'run':'walk')}}
  c.ch.obj.position.set(c.x,H(c.x,c.z),c.z);c.ch.obj.rotation.y=c.f;c.ch.an.update(t)}}}

// ---------- ortam sesleri ve çöl müziği (kodla üretilir) ----------
const KA={on:false};
function kAmbStart(){if(KA.on||!AC)return;KA.on=true;const sr=AC.sampleRate,L=sr*4;const b=AC.createBuffer(1,L,sr),q=b.getChannelData(0);let br=0;for(let i=0;i<L;i++){br=br*.985+(Math.random()*2-1)*.15;q[i]=br}
 const mk=(type,f,Qv)=>{const s=AC.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=.7+Math.random()*.6;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=Qv;const g=AC.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(AC.destination);s.start();return{fl,g}};
 KA.wind=mk('bandpass',520,.6);KA.gust=mk('bandpass',1800,1.4);KA.market=mk('bandpass',700,1.8);KA.fire=mk('highpass',2500,.5);
 // müzik: Hicaz makamı esintili, kodla üretilir
 const out=AC.createGain();out.gain.value=0;out.connect(AC.destination);KA.mus=out;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=380;const dg=AC.createGain();dg.gain.value=.07;lp.connect(dg);dg.connect(out);
 for(const [f,d] of [[73.4,0],[73.8,6],[110,-4]]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=d;o.connect(lp);o.start()}
 const sc=[293.7,311.1,370,392,440,466.2,523.3,587.3];let step=0,last=0;
 const pluck=(f,t,v)=>{const o=AC.createOscillator(),g=AC.createGain(),bp=AC.createBiquadFilter();o.type='triangle';o.frequency.value=f;bp.type='lowpass';bp.frequency.setValueAtTime(f*7,t);bp.frequency.exponentialRampToValueAtTime(f*1.3,t+.9);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0005,t+1.6);o.connect(bp);bp.connect(g);g.connect(out);o.start(t);o.stop(t+1.7)};
 const drum=(t,v,low)=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(low?90:220,t);o.frequency.exponentialRampToValueAtTime(low?45:120,t+.15);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+.25);o.connect(g);g.connect(out);o.start(t);o.stop(t+.3)};
 KA.tick=setInterval(()=>{if(!AC||KA.mode==='off')return;const t=AC.currentTime+.05,boss=KA.mode==='boss',city=KA.mode==='city';const p=boss?.9:city?.6:.28;
  if(Math.random()<p){last=Math.max(0,Math.min(sc.length-1,last+[-2,-1,-1,0,1,1,2][Math.floor(Math.random()*7)]));pluck(sc[last]*(boss?.5:1),t,.11);if(boss&&step%2===0)pluck(sc[last]*.25,t,.09)}
  if((city||boss)&&step%4===0)drum(t,boss?.22:.12,true);if((city||boss)&&step%4===2)drum(t,boss?.12:.06,false);if(boss&&step%8===6)drum(t+.12,.1,false);step++},260)}
{const _ta=tickAmb;tickAmb=function(dt){const inD=inKH(P.x,P.z),inT=inKT(P.x,P.z);if(!inD&&!inT){_ta(dt);if(KA.on){for(const k of ['wind','gust','market','fire'])KA[k].g.gain.value*=.95;KA.mus.gain.value*=.95;KA.mode='off'}return}
  if(!AMB.on||!AC)return;kAmbStart();const V=VOL.master*VOL.sfx,k=Math.min(1,dt*.8);const dc=Math.hypot(P.x-KH.x,P.z-KH.z);
  let wd=Infinity;if(inD){for(const [wx,wz] of [[-75,15],[0,0],[-112,15]]){wd=Math.min(wd,Math.hypot(P.x-KH.x-wx,P.z-KH.z-wz)-(wx===-75?40:wx===0?6:4))}if(Math.abs(P.z-KH.z-160)<20)wd=Math.min(wd,Math.abs(P.z-KH.z-160)-8)}
  const tgt={town:0,forest:0,music:0,water:Math.max(0,1-Math.max(0,wd)/30)*.5};for(const q in AMB.g){const g=AMB.g[q].gain;g.value+=(tgt[q]*V-g.value)*k}
  const wind=inT?.05:.1+.09*KD.wind;KA.wind.g.gain.value+=(wind*V-KA.wind.g.gain.value)*k;KA.wind.fl.frequency.value=380+Math.sin(now*.23)*140+KD.wind*80;
  KA.gust.g.gain.value+=((inT?0:Math.max(0,Math.sin(now*.31)*Math.sin(now*.17))*.05*KD.wind)*V-KA.gust.g.gain.value)*k;
  KA.market.g.gain.value+=((inD&&dc<90?(1-dc/90)*.07*(.7+.3*Math.sin(now*1.7)):0)*V-KA.market.g.gain.value)*k;
  let fd=1e9;for(const s of KFL)if(s.visible)fd=Math.min(fd,Math.hypot(s.position.x-P.x,s.position.z-P.z));KA.fire.g.gain.value+=((fd<12?(1-fd/12)*.05:0)*V*(Math.random()<.3?1.6:1)-KA.fire.g.gain.value)*Math.min(1,dt*6);
  const boss=ents.some(e=>e.kind==='boss'&&DBOSS[e.type]&&!e.dead&&e.state==='chase'&&Math.hypot(e.x-P.x,e.z-P.z)<60);KA.mode=boss?'boss':inT?'wild':dc<130?'city':'wild';
  KA.mus.gain.value+=((MUS.on?(boss?.4:.28):0)*VOL.music*VOL.master-KA.mus.gain.value)*Math.min(1,dt*.5);
  if(inD&&Math.random()<dt*.05){const c=KCR.find(c=>!c.fly&&c.k==='deve'&&Math.hypot(c.x-P.x,c.z-P.z)<30);if(c)kVoice({type:'_deve',x:c.x,z:c.z,kind:'mob'},'atk')}
  if(inD&&dc<90&&Math.random()<dt*.25)kChirp();
  if(inD&&Math.random()<dt*.04){const v=KCR.find(c=>c.k==='akbaba'&&Math.hypot(c.x-P.x,c.z-P.z)<120);if(v)kScreech()}
  if(inD&&Math.abs(P.x-KH.x-kCanyonX(P.z-KH.z))<45&&Math.random()<dt*.06)kVoice({vf:'snake',sz:1,x:P.x+R(-10,10),z:P.z+R(-10,10),kind:'mob'},'hurt');
  const sm=KH.doors&&KH.doors.demirci2;if(inD&&sm&&Math.hypot(P.x-sm[0],P.z-sm[1])<35&&Math.random()<dt*.6)playSnd('metal',sm[0],sm[1],.35,R(.9,1.1))}}
{const _kv=kVoice;kVoice=function(e,w){if(e.type==='_deve'){if(!AC)return;try{const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain(),lp=AC.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(110,t);o.frequency.linearRampToValueAtTime(85,t+.6);lp.type='lowpass';lp.frequency.value=500;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.06*VOL.sfx*VOL.master,t+.1);g.gain.exponentialRampToValueAtTime(.0001,t+.8);o.connect(lp);lp.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.85)}catch(_){}return}
  return _kv(e,w)}}
function kChirp(){if(!AC)return;try{const t=AC.currentTime,v=.03*VOL.sfx*VOL.master;for(let i=0;i<3;i++){const o=AC.createOscillator(),g=AC.createGain();const f=2400+Math.random()*1600;o.frequency.setValueAtTime(f,t+i*.09);o.frequency.exponentialRampToValueAtTime(f*1.4,t+i*.09+.06);g.gain.setValueAtTime(v,t+i*.09);g.gain.exponentialRampToValueAtTime(.0001,t+i*.09+.08);o.connect(g);g.connect(AC.destination);o.start(t+i*.09);o.stop(t+i*.09+.1)}}catch(_){}}
function kScreech(){if(!AC)return;try{const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain(),bp=AC.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(1400,t);o.frequency.exponentialRampToValueAtTime(700,t+.7);bp.type='bandpass';bp.frequency.value=1500;bp.Q.value=3;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.025*VOL.sfx*VOL.master,t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+.75);o.connect(bp);bp.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.8)}catch(_){}}

// ---------- kurulum ----------
{const _bw=buildWorld2;buildWorld2=async function(){await _bw();const D=dMats();kWind(D.banner,'flag');for(const k of ['tentR','tentB','tentG'])kWind(D[k],'cloth');kWind(D.frond,'frond');
  try{buildDesertDecor()}catch(e){console.warn('decor',e)}try{buildCityDressing()}catch(e){console.warn('city dress',e)}}}
{const _bn=buildNpcs;buildNpcs=function(){const r=_bn.apply(this,arguments);try{kFlames()}catch(e){console.warn(e)}try{buildCritters()}catch(e){console.warn('crit',e)}
  try{const stone=reg(kMat({map:tex('cliff_side','diff',1,true),normalMap:tex('cliff_side','nor',1),color:0xe0c498,roughness:.95}));
   kStatue('zirhliakrep',395,95,Math.PI/2,2.2,stone,'roar',.45);kStatue('zirhliakrep',400,135,Math.PI/2,2.2,stone,'roar',.45);
   for(let i=0;i<6;i++){const a=i/6*6.28;kStatue('kobra',kCanyonX(-90)+Math.cos(a)*30,-90+Math.sin(a)*30,-a-Math.PI/2,2.4,stone,'roar',.4)}
   if(KHUM.war)for(let i=0;i<4;i++){const a=Math.PI*.15+i*Math.PI*.23;const [x,z]=KL(120+Math.cos(a)*30,-370+Math.sin(a)*30);const ch=makeChar(KHUM.war,4.4,()=>stone);kPose(ch,KHUM.war,'idle');ch.obj.position.set(x,H(x,z)+1,z);ch.obj.rotation.y=Math.atan2(KL(120,-370)[0]-x,KL(120,-370)[1]-z);scene.add(ch.obj);attachTo(ch,/Head$/,jackalHead(false),[0,.06,.02],[0,0,0],1.15);attachTo(ch,/RightHand$/,spearM(false),[0,.05,0]);
    ch.obj.traverse(m=>{if(m.isMesh)m.material=stone});const pd=base3(x,z,0);dBox(pd,2.2,1,2.2,dMats().sandD,0,.5,0,1);COL.push({x,z,r:1.4})}}catch(e){console.warn('statue',e)}return r}}
window.__kw=s=>{if(s)KW.st=s,KW.t=60;return KW.st};
