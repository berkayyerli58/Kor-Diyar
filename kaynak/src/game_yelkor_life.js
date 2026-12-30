/* Original discovery locations, physical obstacles and a restrained dynamic atmosphere. */
const YELKOR_FLAGS=[],YELKOR_CACHES=[{id:'hisar',x:-70,z:-363,name:'Hisar Sandığı'},{id:'magara',x:-212,z:-228,name:'Geçit Sandığı'},{id:'iskele',x:YELKOR_DOCK.cx+20,z:110,name:'İskele Sandığı'}];
/* Performance module replaces the former finalize wrapper; restore physical rock footprints. */
{const old=InstLOD.prototype.finalize;InstLOD.prototype.finalize=function(){old.call(this);if(!this.kid||!/rock|cliff|boulder/.test(this.kid)||!this.size||this._yelkorCollision)return;this._yelkorCollision=true;const v=new THREE.Vector3();for(let i=0;i<this.items.length;i++){v.setFromMatrixScale(this.items[i]);const p=this.pos[i],r=Math.min(10,Math.min(this.size.x,this.size.z)*v.x*.36);if(r>.65&&yelkorRoadClearance(p.x,p.z,r+1)&&!yelkorReserved(p.x,p.z,r))COL.push({x:p.x,z:p.z,r})}}}
const dock=YELKOR_DOCK;
{const old=deckY;deckY=function(x,z){const a=old(x,z);return Math.abs(z-dock.z)<=dock.w&&x>=dock.cx+dock.inner&&x<=dock.cx+dock.outer?Math.max(a,dock.y):a}}
function yelkorWall(x,z,w,d,h,ry=0){const M=aMats(),y=H(x,z);mesh(uvBox(w,h,d,2.3),M.stoneDark,x,y+h/2-.25,z,ry);mesh(uvBox(w+.15,.22,d+.17,1),M.stone,x,y+h-.15,z,ry);COL.push({x,z,hw:w/2+.12,hd:d/2+.12,ry})}
function yelkorFlag(x,z,ry,scale=1){const M=aMats(),y=H(x,z);
 mesh(uvBox(.23,6.5*scale,.23,1),M.dark,x,y+3.1*scale,z,ry);mesh(new THREE.CylinderGeometry(.48,.65,.45,10),M.stoneDark,x,y+.18,z,ry);COL.push({x,z,r:.62});
 const group=new THREE.Group();group.position.set(x,y+5.8*scale,z);group.rotation.y=ry;scene.add(group);mesh(uvBox(2.2*scale,.14,.14,1),M.wood,.98*scale,.05,0,0,group);
 const t=canvasT(256,448,(c,w,h)=>{const bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#75231d');bg.addColorStop(.45,'#a43b31');bg.addColorStop(1,'#4e1415');c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle='#c89f62';c.lineWidth=5;c.strokeRect(12,12,w-24,h-24);c.fillStyle='#c4a36a';c.beginPath();c.arc(128,155,39,0,Math.PI*2);c.fill();c.strokeStyle='#e2c38b';c.lineWidth=8;for(let j=0;j<3;j++){c.beginPath();c.moveTo(48,286+j*22);c.lineTo(128,220+j*22);c.lineTo(208,286+j*22);c.stroke()}for(let i=0;i<800;i++){c.fillStyle=i%2?'rgba(255,245,200,.07)':'rgba(0,0,0,.07)';const x=(i*83)%w,y=(i*97)%h;c.fillRect(x,y,1,4)}});
 const g=new THREE.PlaneGeometry(1.9*scale,3.1*scale,10,14);g.translate(1.06*scale,-1.55*scale,0);const b=g.attributes.position;const m=new THREE.Mesh(g,reg(new THREE.MeshStandardMaterial({map:t,roughness:.95,side:THREE.DoubleSide})));m.receiveShadow=true;group.add(m);YELKOR_FLAGS.push({b,scale,phase:x*.11+z*.08});
}
function yelkorSigns(x,z,text,ry){const M=aMats(),y=H(x,z),g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;scene.add(g);for(const s of [-1,1])mesh(uvBox(.2,2,.25,1),M.wood,s*.95,.9,0,0,g);mesh(uvBox(2.6,.9,.2,1),M.dark,0,1.7,0,0,g);const t=canvasT(512,160,(c,w,h)=>{c.fillStyle='#30231b';c.fillRect(0,0,w,h);c.strokeStyle='#b08b58';c.lineWidth=5;c.strokeRect(7,7,w-14,h-14);c.font='bold 38px Georgia, serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#e7cfa0';c.fillText(text,w/2,h/2,w-28)});mesh(new THREE.PlaneGeometry(2.5,.82),new THREE.MeshStandardMaterial({map:t,roughness:1,side:THREE.DoubleSide}),0,1.7,.115,0,g);COL.push({x,z,hw:1.3,hd:.25,ry})}
function yelkorLandmarks(){
 const M=aMats(),[f,t,c]=YELKOR_LANDMARKS;
 // Fortress courtyard: two broken side walls, accessible through a wide gate.
 for(const s of [-1,1]){yelkorWall(f.x+s*12,f.z,2,24,4.1);yelkorWall(f.x+s*8,f.z+12,8,2,3.8);yelkorWall(f.x+s*10,f.z-11,5,2,5.2);for(let i=0;i<3;i++)yelkorWall(f.x+s*13,f.z-12+i*4,2.5,2.5,5+i*.65)}
 yelkorWall(f.x,f.z-12,17,2,4.7);yelkorSigns(f.x+8,f.z+17,'TERK EDİLMİŞ HİSAR',0);
 groundDisc(f.x,f.z,10,gmat('cobblestone_floor_08','#a4a39a'),2.3,.08,48,6);
 // Shrine is a distant, fully modeled destination, not an invisible walk-through.
 const ang=Math.atan2(t.approach[0]-t.x,t.approach[1]-t.z);temple3(t.x,t.z,ang);yelkorSigns(375,145,'AY IŞIĞI TAPINAĞI',-.9);
 // A closed mine gate marks the future dungeon; visible bars and exact collider.
 const a=Math.atan2(c.approach[0]-c.x,c.approach[1]-c.z),g=new THREE.Group(),y=H(c.x,c.z);g.position.set(c.x,y,c.z);g.rotation.y=a;scene.add(g);
 mesh(uvBox(10,6,2.2,2.5),M.granite,0,2.7,-1,0,g);mesh(uvBox(5,4.2,.3,2),M.dark,0,1.9,.22,0,g);for(let i=-3;i<=3;i++)mesh(uvBox(.16,4,.16,1),M.iron,i*.64,2,.48,0,g);
 for(const s of [-1,1]){mesh(uvBox(.55,4.7,.65,1),M.wood,s*2.8,2.3,.8,0,g);mesh(new THREE.DodecahedronGeometry(2.9,1),M.granite,s*4.5,1.5,-.5,s*.6,g)}mesh(uvBox(6.5,.65,1.1,1),M.wood,0,4.45,.8,0,g);COL.push({x:c.x,z:c.z,hw:5.6,hd:2.6,ry:a});yelkorSigns(-221,-226,'KARANLIK GEÇİT',a);
 // Physical timber pier, open on shore, raised above water.
 const start=dock.cx+dock.inner,end=dock.cx+dock.outer,L=end-start;
 for(let x=start+.35;x<end;x+=.7)mesh(uvBox(.72,.26,dock.w*2,1),M.plank,x,dock.y-.13,dock.z,0);
 for(let x=start+.35;x<end;x+=3.3)for(const z of [dock.z-dock.w+.25,dock.z+dock.w-.25]){const yb=H(x,z)-.5;mesh(uvBox(.3,dock.y-yb,.3,1),M.dark,x,(dock.y+yb)/2,z,0);mesh(uvBox(.18,1.15,.18,1),M.wood,x,dock.y+.6,z,0)}
 for(const s of [-1,1]){const z=dock.z+s*(dock.w-.14);mesh(uvBox(L,.16,.16,1),M.wood,(start+end)/2,dock.y+.95,z,0);COL.push({x:(start+end)/2,z,hw:L/2,hd:.2,ry:0})}
 mesh(uvBox(.2,.15,dock.w*2,1),M.wood,start+.12,dock.y+.95,dock.z,0);COL.push({x:start+.12,z:dock.z,hw:.24,hd:dock.w,ry:0});yelkorSigns(end+3,dock.z+3.4,'GÜMÜŞ IRMAK',0);
 // Landmark color accents, road-side original coat of arms. Gate center remains free.
 for(const [r,a] of GATES){const center=ANG(r-8,a);for(const s of [-1,1]){const x=center[0]+Math.cos(a)*9*s,z=center[1]-Math.sin(a)*9*s;yelkorFlag(x,z,a+Math.PI/2,s>0?1:.9)}}
 yelkorFlag(f.x+10,f.z+17,0,.75);
}
{const old=buildVillage;buildVillage=async function(){await old();yelkorLandmarks();const model=await modelLOD('treasure_chest',[45,120]);for(const c of YELKOR_CACHES)model.add(M4(c.x,gY(c.x,c.z),c.z,0,.75));model.finalize()}}
/* Patrol waypoints are validated against all static geometry after world assembly. */
{const old=buildNpcs;buildNpcs=function(){for(const n of NPCS.filter(n=>n.patrol)){const points=Array.from({length:16},(_,i)=>ANG(22.5,i*Math.PI/8)),start=n.id==='devriye0'?0:8;let chosen=null;
 for(let j=0;j<16;j++){const p=points[(start+j)%16],q=points[(start+j+1)%16],r=points[(start+j+2)%16];if(walkable(...p)&&losOk(...p,...q)&&losOk(...q,...r)&&losOk(...r,...p)){chosen=[p,q,r];break}}
 if(chosen){[n.x,n.z]=chosen[0];n.patrol=chosen;n.pi=1}else{const p=points.find(p=>walkable(...p));if(p)[n.x,n.z]=p;n.patrol=null}}
 const b=CITY.b.demirci;if(b){const pts=[-2,2,-4,4].map(off=>[b.door[0]+Math.cos(b.ry)*off,b.door[1]-Math.sin(b.ry)*off]);const p=pts.find(p=>walkable(...p));if(p)NPCS.push({id:'ocak_ciragi',n:'Demirci Çırağı',r:'Atölye',x:p[0],z:p[1],f:b.ry,open:()=>log('Çırak: Demirci meydanda, ustam orada hizmet veriyor.','#c8b48a')})}old();navReset()}}
/* Gökyüzü: doğal döngü ya da yöneticinin seçtiği hava ve saat. */
const KD_WEATHER={acik:['Güneşli',{c:0,f:0,r:0,s:0}],bulut:['Bulutlu',{c:.75,f:.1,r:0,s:0}],yagmur:['Yağmurlu',{c:.85,f:.16,r:.9,s:0}],firtina:['Fırtınalı',{c:1,f:.24,r:1.5,s:1}],sis:['Sisli',{c:.5,f:1,r:0,s:0}]};
const KD_HOURS={sabah:['Sabah',.034],ogle:['Öğle',.25],aksam:['Akşam',.485],mavi:['Mavi saat',.541],gece:['Gece',.75]};
const kdSky={w:'',h:'',now:{c:0,f:0,r:0,s:0},grey:new THREE.Color(),bolt:0,flash:0,reduceFlash:typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches,next:9};
// Doğal döngü üç saattir: 130 dakikası sabah ve gündüz, kalanı akşam ve gece. [döngü payı, gökyüzü anı]
const KD_GUN=[[0,.075],[.72,.40],[.80,.485],[.86,.56],[.93,.80],[1,1.075]],KD_GUN_SURE=10800,KD_YAGMUR_ARA=7200;
function kdGunAni(u){let i=1;while(i<KD_GUN.length-1&&u>KD_GUN[i][0])i++;const [a,b]=KD_GUN[i-1],[c,d]=KD_GUN[i];return (b+(d-b)*(u-a)/(c-a))%1}
function kdDayPhase(){return KD_HOURS[kdSky.h]?.[1]??kdGunAni(((Date.now()+kdServerOffset)/1000/KD_GUN_SURE)%1)}
function kdSetSky(w,h){kdSky.w=KD_WEATHER[w]?w:'';kdSky.h=KD_HOURS[h]?h:''}
// Shared, bounded sun/sky state. All light colours are converted to linear by THREE.Color.
const kdAir={day:1,dusk:0,blue:0,night:0,az:0,elevation:1,cloud:0,fog:0,rain:0,wind:0,
 sun:new THREE.Color(),fill:new THREE.Color(),haze:new THREE.Color(),tmp:new THREE.Color()};
function kdAirStep(a,b,x){const v=Math.max(0,Math.min(1,(x-a)/(b-a)));return v*v*(3-2*v)}
function kdAtmosphere(phase,W){
 const a=kdAir,k=kdAirStep,theta=phase*Math.PI*2,s=Math.sin(theta),evening=Math.cos(theta)<0;
 const day=k(.015,.59,s),night=1-k(-.60,-.28,s);
 const dusk=(1-day)*k(-.28,.018,s),blue=Math.max(0,1-day-night-dusk);
 a.day=day;a.dusk=dusk;a.blue=blue;a.night=night;
 a.az=theta-Math.PI*.25;a.elevation=.17+.64*Math.max(0,s)+.32*night;
 a.cloud=Math.min(1,W.c);a.rain=W.r;a.fog=W.f;a.wind=.18+.3*W.c+.49*W.s;
 a.sun.setHex(0xc4cfde).lerp(a.tmp.setHex(0xe2dedd),blue)
  .lerp(a.tmp.setHex(evening?0xffca8e:0xffdfb5),dusk).lerp(a.tmp.setHex(0xfff3df),day)
  .lerp(a.tmp.setHex(0xdce2e8),a.cloud*.66);
 a.fill.setHex(0x9da9bd).lerp(a.tmp.setHex(0xaab9cc),blue).lerp(a.tmp.setHex(0xc5c7cc),dusk).lerp(a.tmp.setHex(0xcad4dc),day);
 a.haze.setHex(0x253452).lerp(a.tmp.setHex(0x51658a),blue).lerp(a.tmp.setHex(evening?0xc9a08c:0xd9bd9c),dusk).lerp(a.tmp.setHex(0xa6c4de),day);
 a.haze.lerp(a.tmp.setRGB(.47,.50,.53).multiplyScalar(.14+.86*day+.62*dusk+.29*blue),Math.min(.85,a.cloud*.55+W.f*.72));
 return a;
}
function kdTickSky(dt){
 const to=KD_WEATHER[kdSky.w]?.[1],k=1-Math.exp(-Math.max(0,dt)*.55);
 const t=to?0:((Date.now()+(typeof kdServerOffset==='number'?kdServerOffset:0))/1000)%KD_YAGMUR_ARA;
 // İki saatte bir, beş dakikalık hafif yağmur; bulutlar yavaşça toplanıp dağılır.
 const auto=to?0:.38*kdAirStep(6600,6720,t)*(1-kdAirStep(7020,7180,t));
 const W=kdSky.now;
 for(const q in W)W[q]+=((to?.[q]??(q==='r'?auto:q==='c'?.82*auto:q==='f'?.14*auto:0))-W[q])*k;
 const target=kdDayPhase();
 if(kdSky.phase==null)kdSky.phase=target;
 kdSky.phase+=((target-kdSky.phase+1.5)%1-.5)*(1-Math.exp(-dt*1.55));
 kdSky.phase=(kdSky.phase+1)%1;
 kdAtmosphere(kdSky.phase,W);
 if(kdSky.now.s>.5&&(kdSky.next-=dt)<=0){kdSky.next=R(7,19);kdSky.bolt=.34;later(R(.7,2.2),()=>kdThunder())}
 // A single soft pulse, relative to the current weather. Restore on the final frame.
 if(kdSky.bolt>0){
  kdSky.bolt=Math.max(0,kdSky.bolt-dt);
  const gain=kdSky.bolt/.34;
  kdSky.flash=kdSky.reduceFlash?0:gain*gain;
  if(kdSky.baseEnv!=null&&(typeof kdHdYel!=='function'||kdHdYel())){
   scene.environmentIntensity=kdSky.baseEnv+.19*kdSky.flash;
   scene.backgroundIntensity=kdSky.baseBg+.28*kdSky.flash;
  }
 }
}
/* A slow ambient daylight cycle, no extra lights or shader recompiles. */
const kdPusMavi=new THREE.Color(0xa9c4d8);let yelkorLightT=0,yelkorLightBases=null;
{const old=update;update=function(dt){old(dt);if(!started||!window.__ready)return;yelkorLightT+=dt;if(yelkorLightT>=.3){yelkorLightT=0;
 for(const f of YELKOR_FLAGS){for(let i=0;i<f.b.count;i++){const x=f.b.getX(i),y=f.b.getY(i);f.b.setZ(i,(1+kdSky.now.s*.48)*Math.sin(now*1.45+f.phase+x*2.5+y*.8)*.13*f.scale*Math.min(1,Math.abs(y)/2)*Math.min(1,x))}f.b.needsUpdate=true}
 }
 if(!kdHdYel())return;
 if(!yelkorLightBases){yelkorLightBases=[];scene.traverse(o=>{if(o.isDirectionalLight||o.isHemisphereLight)yelkorLightBases.push([o,o.intensity,o.color.clone()])})}
 const a=kdAir,{day,dusk,blue,night,cloud}=a,W=kdSky.now;
 const horiz=Math.sqrt(1-a.elevation*a.elevation);
 sunOff.set(Math.cos(a.az)*horiz,a.elevation,-Math.sin(a.az)*horiz).multiplyScalar(200);
 if(csm)csm.lightDirection.copy(sunOff).normalize().negate();
 else if(sun&&!sun.castShadow)sun.position.copy(sun.target.position).add(sunOff);
 for(const [o,intensity] of yelkorLightBases){
  if(o.isHemisphereLight){
   o.intensity=intensity*(.85+.35*day+.44*cloud+.21*dusk);
   o.color.copy(a.fill);
  }else{
   o.intensity=intensity*((1.14*day+.80*dusk+.28*blue+.24*night)*(1-.82*cloud)+.39*kdSky.flash);
   o.color.copy(a.sun);
   if(o.shadow)o.shadow.intensity=1-.47*cloud-.12*dusk;
  }
 }
 kdSky.baseBg=(.21+.70*day+.44*dusk+.19*blue)*(1-.32*cloud);
 kdSky.baseEnv=(.37+.25*day+.15*dusk+.06*blue)*(1-.09*cloud);
 scene.backgroundIntensity=kdSky.baseBg+.28*kdSky.flash;
 scene.environmentIntensity=kdSky.baseEnv+.19*kdSky.flash;
 if(scene.fog){
  scene.fog.color.copy(a.haze);
  scene.fog.density=Q.fog*(.20+.13*(1-day)+.38*Math.min(1,W.r))+.0098*W.f+.0015*cloud;if(!kdHdOn()&&kdUfukVar()){scene.fog.density=Math.max(scene.fog.density,1.6/kdUfukR());scene.fog.color.lerp(kdPusMavi,.6*day*(1-W.r)*(1-.6*cloud))}
 }
 renderer.toneMappingExposure=.88+.08*dusk+.15*blue+.19*night+.035*cloud;
}}
{const old=renderSysBody;renderSysBody=function(){old();if(sysKind!=='guide'||$('#wSys').hidden)return;const el=$('#sysBd');el.insertAdjacentHTML('beforeend','<h4>Keşif rotaları</h4>'+YELKOR_LANDMARKS.map(f=>'<div class="gr"><b>'+esc(f.name)+'</b><small> · Planlanan seviye '+f.lvl+(f.id==='magara'?' · şimdilik kapalı giriş':'')+'</small></div>').join('')+'<h4>Planlanan avlanma seviyeleri</h4>'+YELKOR_FIELDS.map(f=>'<div class="gr"><b>'+esc(f.name)+'</b><small> · '+f.lvl+'</small></div>').join(''))}}
MATDEF.chest_explore={n:'Keşif Sandığı',c:'#d9b77b',d:'Yelkor keşif ödülü; 150 akçe ve iki MP iksiri.',chest:'explore'};
{const old=openChest;openChest=function(id){if(id!=='explore')return old(id);if(!(P.mats.chest_explore>0))return;P.mats.chest_explore--;P.gold+=150;P.mats.pot_mp_s=(P.mats.pot_mp_s||0)+2;log('Keşif Sandığı: 150 akçe ve 2 MP iksiri.','#e2c78e');playSnd('chest');refreshWins();save()}}
{const old=renderSysBody;renderSysBody=function(){old();if(sysKind!=='guide'||$('#wSys').hidden)return;$('#sysBd').insertAdjacentHTML('beforeend','<h4>Gizli sandıklar</h4>'+YELKOR_CACHES.map(c=>'<div class="gr"><b>'+esc(c.name)+'</b> <button class="mb" data-ycache="'+c.id+'" '+(P.yelkorClaimed?.[c.id]?'disabled':'')+'>'+ (P.yelkorClaimed?.[c.id]?'Alındı':'Yakındayken al')+'</button></div>').join(''))}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ycache]');if(!b||!started||dead||DGS.on)return;const c=YELKOR_CACHES.find(c=>c.id===b.dataset.ycache);if(!c)return;if(Math.hypot(P.x-c.x,P.z-c.z)>4.2){log('Sandığın yanına yaklaş.','#b9a98a');return}P.yelkorClaimed=P.yelkorClaimed||{};if(P.yelkorClaimed[c.id])return;P.yelkorClaimed[c.id]=true;P.mats.chest_explore=(P.mats.chest_explore||0)+1;log('Keşif Sandığı envanterine eklendi.','#e2c78e');refreshWins();save();renderSysBody()});
window.__yelkorAudit=()=>{if(!window.__ready)return {ready:false};return {ready:true,spawn:walkable(SPAWN.x,SPAWN.z),gates:GATES.map(([r,a])=>({a,clear:losOk(...ANG(r-12,a),...ANG(r+12,a))})),bridges:BRS.map(b=>({z:b.z,clear:losOk(b.cx-b.half,b.z,b.cx+b.half,b.z)})),landmarks:YELKOR_LANDMARKS.map(f=>({name:f.name,accessible:walkable(...f.approach),route:!!findPath(SPAWN.x,SPAWN.z,...f.approach)})),services:NPCS.filter(n=>YELKOR_SERVICES.includes(n.id)||n.id==='seyis0').map(n=>({id:n.id,route:!!navNpcPath(SPAWN.x,SPAWN.z,n)})),openWorld:ents.filter(e=>!e.dg).length}};

// Non-combat village neighbours. Their paths never add colliders or hunt slots.
const kdVillageAnimals=[];
let kdVillageLoaded=false,kdRainLines,kdAutumn,kdForgeAt=0;
async function kdVillageBegin(){
 if(kdVillageLoaded)return;kdVillageLoaded=true;
 const animals=[['cat',-86,17,6,.31],['cat',-49,49,7,.32],['pet_fowl',-95,46,5,.37],['pet_fowl',-91,49,5,.32]];
 const loaded=new Map();
 for(const [id,x,z,r,h] of animals){
  try{
   if(!loaded.has(id))loaded.set(id,await loadChar(id==='cat'?'kd_cat_real':id));
   const g=loaded.get(id);if(!g)continue;
   let home=null;
   for(let i=0;i<32;i++){const a=i*2.4,d=i*.15,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(walkable(px,pz)){home=[px,pz];break}}
   if(!home)continue;
   const ch=makeChar(g,h,m=>reg(m.clone())),an=new Anim(ch);
   const yaw=id==='cat'?0:headYaw(ch.obj);
   ch.obj.position.set(home[0],gY(...home),home[1]);await kdHazirEkle(ch.obj);an.loop('idle');
   kdVillageAnimals.push({ch,an,home,r,yaw,speed:h>1?1.25:.85,wait:R(0,3)});
  }catch(err){console.warn('Köy hayvanı',id,err)}
 }
}
// Ahırda bütün binekler dolaşır. Yön, binişte kullanılan ölçümle bulunur; hayvan her zaman başının baktığı yere yürür.
const KD_STABLE_SPOTS={sedef:[-7,-10],sancak:[-8,7],donkey:[8,-10],deer:[1,-10],phoenix:[-6,-1],bear:[8,1],buffalo:[1,-1],dragon:[0,8]};
let kdStableLoaded=false;
async function kdStableBegin(){
 if(kdStableLoaded)return;kdStableLoaded=true;
 for(const [id,D] of Object.entries(MOUNTS).filter(([k])=>['at','donkey','deer'].includes(k))){// satışı kapanan binekler ahırda gezmez
  try{
   const g=await loadChar(D.model),[u,v]=KD_STABLE_SPOTS[id]||[R(-6,6),R(-8,6)],home=yelkorStablePoint(u,v);
   const ch=makeChar(g,D.h,m=>reg(m.clone())),mount=D.rig?kdMountBuild(ch,id,D):null,an=mount?.an||new Anim(ch),obj=mount?.obj||new THREE.Group();if(!mount){an.kdBlend=true;an.loop(ch.acts.idle?'idle':Object.keys(ch.acts)[0]);an.update(0);
   obj.add(ch.obj);ch.obj.rotation.y=headYaw(ch.obj);obj.updateMatrixWorld(true);ch.obj.position.y-=new THREE.Box3().setFromObject(ch.obj,true).min.y}
   obj.name='kd_ahir_'+id;obj.position.set(home[0],gY(...home),home[1]);obj.rotation.y=R(0,6.28);await kdHazirEkle(obj);
   kdVillageAnimals.push({ch:{obj,acts:ch.acts},an,home,r:4.2,yaw:0,speed:id==='dragon'?1.0:1.35,wait:R(0,2),stable:id,lift:D.fly?.35:0});
  }catch(err){console.warn('Ahır bineği',id,err)}
 }
}
// Muhtarın bakışı sınırda ileri geri dönmesin. Baş hareketi selamı takip eder.
function kdTolunGaze(n,distance,angle,dt,time){
 const front=Math.cos(angle);
 if(distance<6&&front>.32)n.kdLookUntil=time+.35;
 else if(n.kdLookUntil&&distance<6.6&&front>.18&&time<n.kdLookUntil)n.kdLookUntil=time+.35;
 const turn=time<(n.kdLookUntil||0)&&front>0?.068*Math.sin(angle)*Math.min(1,front*3):0;
 const greeting=time-(n.nodStart??-10)<1.3;
 const target=turn*(greeting?.5:1);
 return (n.gaze||0)+(target-(n.gaze||0))*(1-Math.exp(-dt*(turn?4:2.8)));
}
function kdVillageMotion(dt){
 {const [sx,sz]=YELKOR_STABLE.center;if(!kdStableLoaded&&Math.hypot(P.x-sx,P.z-sz)<85)kdStableBegin()}
 for(const a of kdVillageAnimals){
  const obj=a.ch.obj,p=obj.position;
  obj.visible=Math.hypot(P.x-p.x,P.z-p.z)<65;if(!obj.visible)continue;
  a.wait-=dt;
  if(!a.goal&&a.wait<=0){
   a.wait=1;
   const theta=R(0,6.283),r=R(1,a.r),x=a.home[0]+Math.cos(theta)*r,z=a.home[1]+Math.sin(theta)*r;
   if(Math.hypot(x-p.x,z-p.z)>1.2&&losOk(p.x,p.z,x,z)&&(!a.stable||kdVillageAnimals.every(b=>b===a||!b.stable||Math.hypot((b.goal||[b.ch.obj.position.x])[0]-x,(b.goal?b.goal[1]:b.ch.obj.position.z)-z)>3.4)))a.goal=[x,z];
  }
  if(a.goal){
   const dx=a.goal[0]-p.x,dz=a.goal[1]-p.z,d=Math.hypot(dx,dz),step=Math.min(a.speed*dt,d);
   if(d<.1){a.goal=null;a.wait=R(1.5,5);a.an.loop('idle')}
   else{
    const angle=Math.atan2(dx,dz)+a.yaw-obj.rotation.y;
    obj.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*8);
    p.x+=dx/d*step;p.z+=dz/d*step;p.y=gY(p.x,p.z)+(a.lift||0);a.an.loop(a.an.c.acts.walk?'walk':a.an.c.acts.run?'run':'idle',a.stable?.75:.82);
   }
  }
  a.an.update(dt);
 }
 for(const n of NPCS){
  if(!n.an||n.patrol||n.guard)continue;
  const distance=Math.hypot(P.x-n.x,P.z-n.z),close=distance<4;
  if(n.face)n.face.value=distance<10?now:0;
  if(distance<7||n.gaze){
   const root=n.an.c.obj,head=n.headBone??=root.getObjectByName('KD_NPC_Head');
   if(head&&dt>0){
    const angle=Math.atan2(P.x-n.x,P.z-n.z)-root.rotation.y;
    const target=distance<6&&Math.cos(angle)>.25?.38*Math.sin(angle):0;
    n.gaze=(n.id==='muhtar'||n.id==='demirci')?kdTolunGaze(n,distance,angle,dt,now):(n.gaze||0)+(target-(n.gaze||0))*(1-Math.exp(-dt*4));
    if(Math.abs(n.gaze)<.0001)n.gaze=0;
    if(n.gaze)head.rotateY(n.gaze)
   }
  }
  if(close&&!n.kdNear&&now>(n.nextGreeting||0)){
   n.nextGreeting=now+12;n.nodStart=now;
   n.nodBone=n.an.c.obj.getObjectByName('KD_NPC_Chest');
  }
  n.kdNear=close;
  if(dt>0&&n.nodBone&&now-n.nodStart<1.3)n.nodBone.rotation.x+=.13*Math.sin((now-n.nodStart)*Math.PI/1.3);
 }
 const b=CITY.b.demirci;
 if(b&&now>kdForgeAt&&Math.hypot(P.x-b.x,P.z-b.z)<36){
  kdForgeAt=now+R(1.5,3.7);
  const x=b.x-3.9*Math.cos(b.ry)+3.87*Math.sin(b.ry),z=b.z+3.9*Math.sin(b.ry)+3.87*Math.cos(b.ry);
  sparkFx(x,gY(x,z)+1.32,z,0xffad42,5);
 }
}
// Ground contacts are refreshed only when a world tile wraps around the camera.
function kdRainCovered(x,z,roofs){
 for(const b of roofs){
  const dx=x-b.x,dz=z-b.z;
  if(Math.abs(dx)>b.w+b.d||Math.abs(dz)>b.w+b.d)continue;
  const cs=Math.cos(b.ry||0),sn=Math.sin(b.ry||0);
  if(Math.abs(dx*cs-dz*sn)<b.w*.5+.35&&Math.abs(dx*sn+dz*cs)<b.d*.5+.35)return true;
 }
 return false;
}
function kdRainBatch(n){
 const geo=new THREE.InstancedBufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,1,0,0,-1,1,0,-.45,1,0,.45,1,0,1,1,0],3));
 geo.setAttribute('seed',new THREE.InstancedBufferAttribute(new Float32Array(4*n),4).setUsage(THREE.DynamicDrawUsage));
 geo.setDrawRange(0,qk==='low'?2:6);geo.instanceCount=n;
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{clock:{value:0},wind:{value:new THREE.Vector2()},alpha:{value:0}},
 vertexShader:`attribute vec4 seed;uniform float clock,alpha;uniform vec2 wind;varying float fade;
 void main(){
  float age=fract(clock*(.92+.14*seed.w)+seed.w*91.);
  vec3 p=seed.xyz;
  if(position.y<.5){
   float y=16.*(1.-age)+position.x*.49;
   p.y+=y;p.xz-=wind*y;fade=alpha*smoothstep(0.,.07,age);
  }else{
   float q=age*7.;
   p.xz+=vec2(cos(seed.w*81.),sin(seed.w*81.))*position.x*(.035+.18*q);
   p.y+=.03+q*max(0.,1.-q)*.42*abs(position.x);
   fade=alpha*max(0.,1.-q);
  }
  if(seed.w<0.||fade<.001){gl_Position=vec4(2.,2.,2.,1.);return;}
  fade*=1.-smoothstep(12.,17.,length(p.xz-cameraPosition.xz));
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,fragmentShader:`varying float fade;void main(){gl_FragColor=vec4(.55,.70,.83,fade);
 #include <colorspace_fragment>
 }`});
 const lines=new THREE.LineSegments(geo,mat);lines.frustumCulled=false;return lines;
}
function kdRainMove(lines,rain){
 const g=lines.geometry,b=g.attributes.seed,u=lines.material.uniforms;
 lines.material.opacity=u.alpha.value=.35*Math.min(1,rain);
 g.instanceCount=Math.floor(b.count*Math.min(1,.27+.73*rain));
 u.clock.value=now;u.wind.value.set(.07+.20*kdAir.wind,.035+.13*kdAir.wind*Math.sin(now*.37));
 const cx=Math.floor(camera.position.x/2)*2,cz=Math.floor(camera.position.z/2)*2;
 if(lines.userData.cx===cx&&lines.userData.cz===cz)return;
 Object.assign(lines.userData,{cx,cz});
 const roofs=Object.values(CITY.b).filter(b=>b?.w>0&&b.d>0);
 for(let i=0;i<b.count;i++){
  const x=Math.floor((cx+18-i*13.731)/36)*36+i*13.731,z=Math.floor((cz+18-i*8.943)/36)*36+i*8.943;
  if(b.getW(i)!==0&&Math.abs(b.getX(i)-x)<.001&&Math.abs(b.getZ(i)-z)<.001)continue;
  b.setXYZW(i,x,gY(x,z)+.015,z,kdRainCovered(x,z,roofs)?-1:.01+(i*.618034)%.98);
 }
 b.needsUpdate=true;
}
function kdValleyWeather(dt){
 const local=navRegion(P.x,P.z)==='yelkor'&&!DGS.on;
 const rain=local?kdAir.rain*(1-.09*kdSky.now.s*(1+Math.sin(now*.95))):0;
 if(!kdRainLines){
  kdRainLines=kdRainBatch(qk==='low'?160:qk==='medium'?420:760);scene.add(kdRainLines);
  kdAutumn=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.08),new THREE.MeshBasicMaterial({color:0xd09b41}),qk==='low'?10:28);
  kdAutumn.frustumCulled=false;kdAutumn.userData.dummy=new THREE.Object3D();scene.add(kdAutumn);
 }
 kdRainLines.visible=rain>.003;
 if(kdRainLines.visible){
  kdRainMove(kdRainLines,rain);
 }
 kdAutumn.visible=local&&rain<.2&&dVil(P.x,P.z)<360;
 if(kdAutumn.visible){
  const o=kdAutumn.userData.dummy;
  for(let i=0;i<kdAutumn.count;i++){
   const a=now+i*3.41,x=Math.floor((P.x+17-i*13.93)/34)*34+i*13.93,z=Math.floor((P.z+17-i*8.33)/34)*34+i*8.33;
   o.position.set(x+Math.sin(a)*1.1,P.y+8-(a*.95%10),z+Math.sin(a*.6)*1.2);
   o.rotation.set(a*1.4,a,a*.72);{const u=Math.min(1,o.position.distanceTo(camera.position)/9);o.scale.set(.40*u,.08*u,.86*u)}o.updateMatrix();kdAutumn.setMatrixAt(i,o.matrix);
  }
  kdAutumn.instanceMatrix.needsUpdate=true;
 }
}
{const tick=update;update=function(dt){
 tick(dt);if(!started||!window.__ready)return;
 if(!kdVillageLoaded)kdVillageBegin();
 kdVillageMotion(dt);kdValleyWeather(dt);
}}
