/* Karanlık Ağ Zindanı (Sv. 30–50) — oyuna bağlama: yükleme, geçiş, yürüme, kamera, ışık, örümcekler, harita, NPC.
   I. Kat: on oda, on örümcek türü. Aynı odadaki herkes aynı zindandadır; kişiye özel kopya yoktur. */
const ZN_MIN_LEVEL=0; // yayında 30 yapılabilir; test sürecinde herkese açık
const ZN_BAS=[0,37];
let znRoot=null,znLoading=null,znOn=false,znOdaNo=-1,znHuntT=0,znSaveT=0;
const znHere=()=>navRegion(P.x,P.z)==='zindan',znL=()=>[P.x-ZNO,P.z];
{const _H=H;H=function(x,z){return x>3000?znYer(x-ZNO,z):_H(x,z)}}
{const _w=walkable;walkable=function(x,z){return x>3000?!!znRoot&&navRegion(x,z)==='zindan'&&znWalk(x-ZNO,z):_w(x,z)}}
{const _h=huntSafe;huntSafe=function(b,x,z){return x>3000?walkable(x,z)&&z<27:_h(b,x,z)}}
{const _s=inSafe;inSafe=function(){return znHere()?P.z>29.2:_s()}}
const znOdaAt=(x,z)=>znIc(x,z)||znKorda(x,z,.1)||(z>27?ZN_ODA[0]:null);
{const _z=zoneName;zoneName=function(){if(!znHere())return _z();const o=znOdaAt(...znL());return 'Karanlık Ağ Zindanı'+(o?' · '+o.ad:'')}}
/* ---- örümcekler ---- */
// Oda sırasıyla, küçükten büyüğe: [kimlik, ad, seviye, boyut, hareketler, ağırlık, hız, adet]
const ZN_MOBS=[
 ['yavru','Yavru Örümcek',30,0.95,['isir','sicra','pence','sicra'],0,5.8,34],
 ['magara','Genç Mağara Örümceği',32,0.8,['isir','mizrak','pence','sicra'],0,5.6,32],
 ['dokuyan','Ağ Dokuyucu',34,0.88,['mizrak','isir','puskur','sicra'],0,5.4,30],
 ['kizil','Kızıl Bacaklı Örümcek',36,0.92,['pence','isir','mizrak','sicra'],.1,5.4,28],
 ['zehir','Zehirli Örümcek',38,1.14,['isir','pence','puskur','sicra'],.2,4.8,26],
 ['zirhli','Zırhlı Örümcek',40,1.18,['pence','isir','ez'],.6,4.5,26],
 ['karadul','Dev Kara Dul',42,1.24,['mizrak','isir','puskur','sicra'],.3,5.2,24],
 ['tarantula','Kadim Tarantula',44,1.36,['isir','pence','mizrak','ez'],.6,4.9,22],
 ['kemik','Kemik Zırhlı Örümcek',47,1.36,['pence','mizrak','isir','ez'],.8,4.8,20],
 ['kraliyet','Kraliçe Muhafızı',50,1.42,['mizrak','pence','puskur','ez'],.9,5.1,14]];
ZN_ODA.slice(1).forEach((o,i)=>o.alt=ZN_MOBS[i][1]+' · Sv. '+ZN_MOBS[i][2]);
// Yuvalar: dörderli öbekler oda içine eşit yayılır; her ekranda aynı sonucu verir
function znYuvalar(){const L=[];ZN_ODA.slice(1).forEach((o,ri)=>{const [id,,,boy,,,,n]=ZN_MOBS[ri],ara=Math.max(2.5,boy*2.3),P=[];let ob=0;
 for(let k=0;k<400&&P.length<n;k++){const a=k*2.39996+ri*1.3,q=7.6+15.6*Math.sqrt((k%23+.5)/23),cx=Math.cos(a)*q*1.04,cz=Math.sin(a)*q*1.04;let m=0;const C=[];
  for(let j=0;j<18&&m<4&&P.length+m<n;j++){const b=j*2.4+k,r=j?ara*(.55+.22*j):0,x=Math.round((o.cx+cx+Math.cos(b)*r)*10)/10,z=Math.round((o.cz+cz+Math.sin(b)*r)*10)/10,dx=Math.abs(x-o.cx),dz=Math.abs(z-o.cz);if(Math.max(dx,dz)>25||Math.min(dx,dz)<4.4&&Math.max(dx,dz)>20||!znWalk(x,z)||!znWalk(x+1,z)||!znWalk(x-1,z)||!znWalk(x,z+1)||!znWalk(x,z-1))continue;if(o.no===1&&z>16&&dx<9)continue;if([...P,...C].some(p=>Math.hypot(p[0]-x,p[1]-z)<ara))continue;C.push([x,z]);m++}
  if(m>=(k>120?1:3)){for(const c of C)P.push([...c,ob]);ob++}}
 P.forEach(([x,z,b],i)=>L.push({id:'zr'+o.no+'_'+i,mob:id,oda:o.no,x,z,pack:'zr'+o.no+'p'+b}))});return L}
const ZN_SLOTS=[];
const ZN_KRALICE=['kralice','Arkhelya, Altın Kraliçe',50,3.1,['isir','pence','firtina','atla','sars','yagmur','haykir'],.5,6.2];
async function znMobs(){
 for(const [id,name,lvl,size,moves,heavy,spd] of [...ZN_MOBS,ZN_KRALICE]){const kr=id==='kralice';const model=id,t='zn_'+id,elit=id==='kraliyet',d={name,model:'zn_'+model,lvl,band:6,quad:true,hp:Math.round(kdMobHp(lvl)*(kr?14:elit?2.2:1)),atk:Math.round((10+5*lvl+.2*lvl*lvl)*(kr?1.7:elit?1.25:1)),def:Math.round(lvl*.85),spd,exp:Math.round((10+5*lvl+.55*lvl*lvl)*(kr?20:elit?2.2:1)),gold:Math.round((3+lvl*3.1)*(kr?25:elit?2:1)),size,aggro:kr?15:elit?10:8.5,...(kr?{menzil:8}:{}),count:0,zx:ZNO,zz:20,zr:20,skill:'Zehirli Isırık',sMult:1.6,sCd:8,respawn:kr?900:elit?30:12+lvl%5,color:'#8c7a6a',passive:false};
  try{const g=kdRigSpider(await kdLoadAsset('assets/zindan/orumcek_'+model+'.glb',{profile:'native',fresh:true}),{moves,heavy});g.scene.traverse(o=>{if(o.isMesh)for(const k of ['map','normalMap','roughnessMap','aoMap'])znBoy(o.material[k])});g.userData.kdGait.walk/=2.4;g.userData.kdGait.run/=2.4;await buildCharLOD(g.scene);YELKOR_STARTERS[t]=d;DEF.monsters[t]={...d,starterId:t};CFG.monsters[t]={...d,...(CFG.monsters[t]||{}),starterId:t};ZMAT[t]='shade';STARTER_MODELS.set(t,g)}catch(e){console.warn('Zindan yaratığı',name,e)}}
 if(!ZN_SLOTS.length)for(const y of znYuvalar())ZN_SLOTS.push({id:y.id,type:'zn_'+y.mob,pos:[y.x+ZNO,y.z],ent:null,readyAt:0,pack:y.pack,oda:y.oda});if(!ZN_SLOTS.some(q=>q.id==='zrq')){const o=ZN_ODA[10];ZN_SLOTS.push({id:'zrq',type:'zn_kralice',pos:[o.cx+ZNO,o.cz],ent:null,readyAt:0,pack:'zrq',oda:10});for(let i=0;i<6;i++){const a=i*1.047+.5;ZN_SLOTS.push({id:'zrk_'+i,type:'zn_yavru',pos:[o.cx+Math.cos(a)*6.4+ZNO,o.cz+Math.sin(a)*6.4],ent:null,readyAt:0,pack:'zrq',oda:10,cag:i,kapali:true})}}}
{const _c=charFor;charFor=function(kind,c,type){const g=kind==='mob'&&STARTER_MODELS.get(type);if(!g?.userData?.kdSpider)return _c(kind,c,type);
 const cached=HUNT_POOL.get(type)?.pop();if(cached){cached.obj.scale.setScalar(c.size);cached.obj.visible=true;return cached}
 const root=SkeletonUtils.clone(g.scene),mats=[],acts={},obj=new THREE.Group(),s=g.userData.kdSpan,h=g.userData.kdH;root.traverse(m=>{if(!m.isMesh)return;const n=m.material.clone();n.userData.baseEm=new THREE.Color(n.emissiveMap?0xffffff:0);n.envMapIntensity=.5;m.material=znLit(reg(n),{canli:1});m.castShadow=Q.shadow!=='none';m.receiveShadow=true;m.frustumCulled=false;mats.push(m.material)});
 obj.add(root);obj.userData.kdPickBounds=[-s*.7,0,-s*.8,s*.7,h,s*.8];const mixer=new THREE.AnimationMixer(root);for(const a of g.animations)acts[a.name]=mixer.clipAction(a);root.traverse(o=>{if(!o.isSkinnedMesh)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();o.boundingSphere=g.boundingSphere.clone();o.boundingSphere.radius*=2.2;o.userData.bsDone=1});for(const k in acts)acts[k].play();mixer.update(0);mixer.stopAllAction();/* ilk vuruşta kemik bağlama gecikmesi olmasın */obj.scale.setScalar(c.size);return {obj,mixer,acts,mats}}}
const znEnt=e=>e.huntSlot?.pack&&e.type.startsWith('zn_');
{const _u=updMob;updMob=function(e,dt){if(!znEnt(e))return _u(e,dt);CUR_ATT=e;try{znDavran(e,dt)}finally{CUR_ATT=null}if(kdTogether()){if(e.state==='chase')e.kdClaim=true;else if(e.state==='idle')e.kdClaim=false}}}
// Yalnız bulunulan oda ve kapısına yaklaşılan oda canlıdır; diğerlerinin yuvaları bellekte bekler
const znUzak=(o,x,z)=>Math.hypot(Math.max(0,o.r[0]-x,x-o.r[1]),Math.max(0,o.r[2]-z,z-o.r[3]));
let znSira=null;function znHunt(dt){znHuntT-=dt;if(znHuntT>0)return;znHuntT=.08;const [x,z]=znL(),D=ZN_ODA.map(o=>znUzak(o,x,z));let n=0;for(const s of (znSira||=[...ZN_SLOTS].sort((a,b)=>(b.id==='zrq')-(a.id==='zrq')))){const d=D[s.oda];if(s.ent&&d>30&&s.ent.state!=='chase')releaseHuntSlot(s);else if(!s.ent&&d<(s.oda===1?30:15)&&n<2&&STARTER_MODELS.has(s.type)&&s.readyAt<=now&&!s.kapali&&spawnHuntSlot(s))n++}}
// Oda değişince modeller atılmaz, aynı türden 34 gövde saklanır; yeniden girişte takılma olmaz
{const _r=releaseHuntSlot;releaseHuntSlot=function(s){const e=s.ent,p=e&&s.oda&&HUNT_POOL.get(e.type);if(!p||p.length<3||p.length>=34)return _r(s);const sak=p.splice(0);_r(s);p.push(...sak)}}
/* ---- yükleme ve geçiş ---- */
async function znLoad(){if(znRoot)return znRoot;if(znLoading)return znLoading;
 return znLoading=(async()=>{PAUSED_LD=true;KLD.hidden=false;KLD.classList.remove('out');KLD.innerHTML='<div class="kl-in"><div class="kl-crest">KOR DİYAR</div><h2>Karanlık Ağ Zindanı</h2><p class="skl-t"></p><div class="kl-bar"><i></i></div><small>Sv. 30–50 · Çıkış: giriş salonunda T</small></div>';const bar=KLD.querySelector('.kl-bar i'),tx=KLD.querySelector('.skl-t'),step=(v,t)=>{bar.style.width=v*100+'%';if(t)tx.textContent=t};
  try{const root=new THREE.Group();root.name='zindan';step(.05,'Taşlar yontuluyor');await znKur(root,step);step(.88,'Örümcekler uyanıyor');await znMobs();znNpc();
   for(let i=0;i<200&&Object.values(zndT).some(t=>!t.userData.ok);i++)await new Promise(r=>setTimeout(r,50));
   for(const l of ZN_ISIK){if(l.f<.3&&l.c[2]>.5)continue;const p=new THREE.PointLight(new THREE.Color(...l.c),l.i*6.5,Math.min(16,l.R),1.7);p.position.set(l.x+ZNO,l.y,l.z);LSRC.push(p)}
   scene.add(root);root.updateMatrixWorld(true);root.visible=false;navReset();step(1);znRoot=root;znIsindir();return root}
  catch(e){console.error(e);znLoading=null;throw e}finally{PAUSED_LD=false;setTimeout(()=>{KLD.classList.add('out');setTimeout(()=>KLD.hidden=true,420)},300)}})()}
const znBase={};
function znEnter(){if(znOn||!znRoot)return;if(skBase.on)skLeave();znOn=true;znRoot.visible=true;znOdaNo=-1;Object.assign(znBase,{bg:scene.background,off:sunOff.clone(),dir:csm?csm.lightDirection.clone():null,far:camera.far,exp:renderer.toneMappingExposure,bgi:scene.backgroundIntensity});
 scene.background=new THREE.Color(0x030303);sunOff.set(26,120,34);if(csm){csm.lightDirection.copy(sunOff).normalize().negate()}camera.far=130;camera.updateProjectionMatrix();if(csm)csm.updateFrustums();
 const B=new THREE.Box3(),s=new THREE.Vector3();znBase.gizli=[];for(const o of scene.children){if(o===znRoot||o.isLight||!o.visible||o===me?.obj||o.userData.ent||NPCS.some(n=>n.an?.c.obj===o))continue;if(o.isMesh||o.isGroup||o.isPoints||o.isLineSegments){B.setFromObject(o);if(B.isEmpty())continue;B.getSize(s);if(Math.max(s.x,s.z)>9&&B.max.x<3500){o.visible=false;znBase.gizli.push(o)}}}}
function znLeave(){if(!znOn)return;znOn=false;znRoot.visible=false;scene.background=znBase.bg;scene.backgroundIntensity=znBase.bgi;sunOff.copy(znBase.off);if(csm)csm.lightDirection.copy(znBase.dir);camera.far=znBase.far;camera.updateProjectionMatrix();if(csm)csm.updateFrustums();renderer.toneMappingExposure=znBase.exp;for(const o of znBase.gizli)o.visible=true;znBase.gizli=null;yelkorLightT=9;skBase.fresh=true;for(const s of ZN_SLOTS)if(s.ent)releaseHuntSlot(s);for(const n of NPCS)if(n.zn)n.an.c.obj.visible=false}
function znArrive(x,z){cancelCmd();setTarget(null);dash=null;NPC_OPEN=null;closeAll();if(mount&&typeof dismount==='function')dismount();P.x=x+ZNO;P.z=z;P.y=gY(P.x,z);me.obj.position.set(P.x,P.y,z);SAFEP.ok=false;cambT=0;znEnter();yaw=0;face=Math.PI;me.obj.rotation.y=face;pitch=.34;camPT=null}
function znGir(){if(!started||dead||DGS.on||PAUSED_LD)return false;if(P.lvl<ZN_MIN_LEVEL&&!staffCan('teleport')){log('Zindana girmek için en az Sv. '+ZN_MIN_LEVEL+' gerekir.','#ffbd84');return false}
 znBase.don=[P.x,P.z];cancelCmd();znLoad().then(()=>{znArrive(...ZN_BAS);save()}).catch(()=>log('Zindan yüklenemedi. Bağlantını kontrol edip tekrar dene.','#ff8a70'));return true}
function znCik(){if(!znHere())return;znLeave();delete P.znLast;const d=znBase.don;closeAll();if(d&&navRegion(...d)==='sakura'&&skRoot)skArrive(d[0],d[1],'Sakura');else sakuraTravel(SPAWN.x,SPAWN.z,'Yelkor · Kızıl Hisar');save()}
{const _a=skArrive;skArrive=function(x,z,n){if(znOn&&!(x>3000))znLeave();return _a(x,z,n)}}
{const _r=revive;revive=function(mode){const z=znHere(),o=_r.apply(this,arguments);if(z&&mode==='town')znArrive(...ZN_BAS);return o}}
{const _e=enterWorld;enterWorld=async function(...a){const z=P?.znLast;const r=await _e.apply(this,a);if(started&&P.znLast){try{await znLoad();znBase.don=null;znArrive(...ZN_BAS)}catch(e){delete P.znLast}}return r}}
/* ---- ışık, sis, oda görünürlüğü ---- */
// Karakteri aydınlatan havuz: sıradaki ışığa yer verirken gücü sıfıra iner, bu yüzden ışık atlamaz
function znHavuzIsik(){if(!LPOOL.length)return;const L=[];for(const l of LSRC)if(l.position.x>3500){const d=Math.hypot(l.position.x-P.x,l.position.z-P.z);if(d<34)L.push([d,l])}L.sort((a,b)=>a[0]-b[0]);const son=L[LPOOL.length]?.[0]??34;LPOOL.forEach((p,i)=>{const q=L[i];p.userData.src=null;if(!q){p.intensity=0;return}const s=q[1];p.position.copy(s.position);p.color.copy(s.color);p.distance=s.distance;p.decay=s.decay;p.intensity=s.intensity*sm((1-q[0]/son)*2.2)})}
const znFog=[[.028,.029,.030,.0145],[.018,.025,.015,.0150],[.030,.029,.034,.0150],[.026,.011,.010,.0145]].map(a=>({c:new THREE.Color(a[0],a[1],a[2]),d:a[3]})),znCol=new THREE.Color(.03,.03,.034);let znDen=.018;
const znGun=[[.86,.90,1],[.76,.95,.74],[.90,.90,1],[1,.68,.62]];
function znAtmos(dt){const o=znOdaAt(...znL()),i=o?ZN_HEPSI.indexOf(o):1,f=znFog[o?.renk||0],k=1-Math.exp(-dt*2.2);znCol.lerp(f.c,k);znDen+=(f.d-znDen)*k;scene.fog.color.copy(znCol);scene.fog.density=znDen;scene.background.copy(znCol).multiplyScalar(.35);ZNF.fog.fC.value.copy(znCol);ZNF.fog.fD.value=znDen;scene.environmentIntensity=.26;scene.backgroundIntensity=1;renderer.toneMappingExposure=1.05;ZNF.toz.uniforms.uPx.value=innerHeight*renderer.getPixelRatio()*.9;
 const I=.95;for(const L of csm?csm.lights:[sun]){L.intensity=I;L.color.setRGB(...znGun[o?.renk||0])}if(kdRainLines)kdRainLines.visible=false;
 if(o&&i!==znOdaNo){znOdaNo=i;if(!o.kor)znBaslik(o);const od=new Set(o.kor?[o.a,o.b]:[o.no,...(o.komsu||[])]),ac=new Set([...od]);ZN_KOR.forEach((k,q)=>{if(od.has(k.a)||od.has(k.b))ac.add(ZN_ODA.length+q)});znAnim.oda.forEach((g,q)=>g.visible=ac.has(q))}}
function znBaslik(o){let e=$('#znBas');if(!e){e=document.createElement('div');e.id='znBas';document.body.appendChild(e)}e.innerHTML='<b>KARANLIK AĞ ZİNDANI</b><span>I. Kat · '+esc(o.ad)+'</span><small>'+esc(o.alt)+'</small>';e.className='';void e.offsetWidth;e.className=o.kizil?'on kz':'on'}
/* ---- kamera: odanın içinde kalır, geçitte duvar arkası çizilmediği için oyuncu hep görünür ---- */
{const _c=camFit;camFit=function(tx,ty,tz,cx,cy,cz){if(!(tx>3000))return _c(tx,ty,tz,cx,cy,cz);const x=tx-ZNO,o=znOdaAt(x,tz)||ZN_ODA[1],r=o.r,dar=!!o.kor,m=dar?-.6:2.5,d=Math.hypot(cx-tx,cy-ty,cz-tz)||1;let k=1;
  const lim=(p,q,a,b)=>{const v=q-p;if(v<-1e-4)k=Math.min(k,(a-p)/v);else if(v>1e-4)k=Math.min(k,(b-p)/v)};
  // kapı hizasında kamera komşu geçide uzanabilir
  let x0=r[0]+m,x1=r[1]-m,z0=r[2]+m,z1=r[3]-m;const ox=o.cx??0,oz=o.cz??40,vx=cx-ZNO;if(dar){if(o.dik){z0-=12;z1+=12}else{x0-=12;x1+=12}}else{if(Math.abs(x-ox)<2.6&&Math.abs(vx-ox)<3.4){z0-=11;z1+=11}if(o.no&&Math.abs(tz-oz)<2.6&&Math.abs(cz-oz)<3.4){x0-=11;x1+=11}}lim(tx,cx,x0+ZNO,x1+ZNO);lim(tz,cz,z0,z1);lim(ty,cy,.4,o.h-(dar?1.0:1.3));k=clamp(k,Math.min(1,3.1/d),1);camK+=(k-camK)*(k<camK?.35:.07);return camK}}
/* ---- mini harita ---- */
function znMap(c,w,cx,cz,span,big){const s=w/span,pr=(x,z)=>[w/2+(x-cx)*s,w/2+(z-cz)*s];c.fillStyle='#0b0a0a';c.fillRect(0,0,w,w);const kutu=(r,f,st)=>{const [a,b]=pr(r[0],r[2]);c.fillStyle=f;c.fillRect(a,b,(r[1]-r[0])*s,(r[3]-r[2])*s);if(st){c.strokeStyle=st;c.lineWidth=big?2:1.2;c.strokeRect(a,b,(r[1]-r[0])*s,(r[3]-r[2])*s)}};
 for(const k of ZN_KOR){kutu(k.r,k.zehir?'#27331c':'#3d3a35',null);if(k.zehir)for(const q of[-1,1])kutu(k.dik?[k.cx+q*3.6-.9,k.cx+q*3.6+.9,k.r[2],k.r[3]]:[k.r[0],k.r[1],k.cz+q*3.6-.9,k.cz+q*3.6+.9],'#3f8f22')}for(const o of ZN_ODA)kutu(o.r,o.kizil?'#5a1513':o.guv?'#3d4247':o.renk===1?'#3a4630':o.renk===2?'#454250':'#4b4842',o.kizil?'#c0392b':'#8d8371');kutu(ZN_GECIT,'#4b4842');for(const o of ZN_ODA)if(o.no)kutu([o.cx-4.8,o.cx+4.8,o.cz-4.8,o.cz+4.8],'rgba(0,0,0,.28)','rgba(220,200,160,.35)');
 const dot=(x,z,r,f)=>{const [a,b]=pr(x,z);c.beginPath();c.arc(a,b,r,0,7);c.fillStyle=f;c.fill()};for(const e of ents)if(znEnt(e)&&!e.dead)dot(e.x-ZNO,e.z,e.type==='zn_kralice'?5:2,e.type==='zn_kralice'?'#ffd24a':'#e0b070');for(const n of NPCS)if(n.zn)dot(n.x-ZNO,n.z,3,'#8fd3ff');if(typeof kdPeers!=='undefined')for(const a of kdPeers.values())if(a.v?.x>3000)dot(a.v.x-ZNO,a.v.z,3.2,'#7fe0ff');
 if(big){c.textAlign='center';c.fillStyle='#f2e3c4';for(const o of ZN_ODA){const [a,b]=pr((o.r[0]+o.r[1])/2,(o.r[2]+o.r[3])/2);c.font='bold '+(o.no?26:16)+'px Georgia';c.fillText(o.no||'Giriş',a,b+(o.no?-26:5));if(o.no){const m=ZN_MOBS[o.no-1];c.font='13px Georgia';c.fillText(m[1],a,b+44);c.fillText('Sv. '+m[2],a,b+61)}}}
 const [a,b]=pr(...znL());atlasArrow(c,a,b,face,big?1.3:1)}
{const _m=drawMini;drawMini=function(){if(!znHere()||!znRoot)return _m();const c=mm;c.clearRect(0,0,180,180);c.save();c.beginPath();c.arc(90,90,90,0,7);c.clip();znMap(c,180,...znL(),92,false);c.restore()}}
{const _a=atlasOpen;atlasOpen=function(){if(!started||dead||!znHere())return _a();if(!$('#wSys').hidden&&sysKind==='zindanh'){$('#wSys').hidden=true;return}NPC_OPEN=null;openSys('zindanh');const c=$('#sysBd canvas[data-zn-map]');if(c)znMap(c.getContext('2d'),c.width,0,-100,312,true)}}
/* ---- pencere ve muhafız ---- */
function zindanPanel(){if(sysKind==='zindanh')return '<canvas width="760" height="760" data-zn-map style="width:min(100%,72vh);display:block;margin:auto"></canvas><p class="note">Odalar 1’den 10’a doğru güçlenir. Kızıl odalar en tehlikelileri, yeşil çizgiler zehir oluklarıdır.</p>';
 if(znHere())return '<h4>Ağ Muhafızı Kael</h4><p>“Ağ seni bırakıyorsa git. Bıraktığın yerde yeniden dokunur.”</p><button class="mb" data-zn="cik">Zindandan çık</button> <button class="mb sm" data-zn="kapat">Kal</button>';
 return '<h4>Karanlık Ağ Zindanı · Sv. 30–50</h4><p>“Dağın altındaki mahzenlerde ışık yanıyor ama yakan kimse yok. Kapıdan girersen yalnız yürüme; ağa dokunan her şeyi duyarlar.”</p><button class="mb" data-zn="gir">Zindana gir</button> <button class="mb sm" data-zn="bilgi">Zindan hakkında</button> <button class="mb sm" data-zn="kapat">Vazgeç</button><p class="note" data-zn-b hidden>Kalıcı av bölgesi: süre ve günlük sınır yok, yaratıklar yeniden doğar, birlikte girebilirsiniz. On odanın her birinde tek tür örümcek yaşar; 1. odada yavrular, 10. odada Altın Kraliçe Arkhelya ve muhafızları var. Zindana özel ganimet ve görevler hazırlanıyor.</p>'}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-zn]');if(!b)return;const k=b.dataset.zn;if((k==='gir'||k==='cik')&&!inSafe()&&!staffCan('teleport'))log(k==='gir'?'Işınlanmak için köyün güvenli alanına dön.':'Çıkmak için giriş salonuna dön.','#ffbd84');else if(k==='gir'){closeAll();znGir()}else if(k==='cik')znCik();else if(k==='bilgi')$('#sysBd [data-zn-b]').hidden=false;else $('#wSys').hidden=true});
function znNpcEkle(n){if(NPCS.some(q=>q.id===n.id))return;if(!walkable(n.x,n.z)){const p=navNearest(n.x,n.z,8);if(!p)return;[n.x,n.z]=p}NPC_ROLES[n.id]={...(NPC_ROLES.guard||NPC_ROLES.fallback)};const ch=npcAppearance({...n,id:n.id});ch.obj.position.set(n.x,gY(n.x,n.z),n.z);ch.obj.rotation.y=n.f;scene.add(ch.obj);n.an=new Anim(ch);n.an.loop('idle',1);n.o3=ch.obj;n.identity=ch.identity;const el=document.createElement('div');el.className='lt npc';el.innerHTML='<b>'+esc(n.n)+'</b><small>'+esc(n.r)+'</small>';el.onclick=e=>{e.stopPropagation();talk(n)};$('#lootL').appendChild(el);n.el=el;NPCS.push(n);return n}
const znAc=()=>{NPC_OPEN=null;openSys('zindan')};
function znNpc(){const z=znRoot;znRoot=z||{};znNpcEkle({id:'zn_kael2',zn:1,guard:1,n:'Ağ Muhafızı Kael',r:'Zindan çıkışı',x:ZNO+6.3,z:40.5,f:-Math.PI/2-.3,open:znAc});znRoot=z}
{const _n=skNpcs;skNpcs=function(){_n();const n=znNpcEkle({id:'zn_kael',sk:true,guard:1,n:'Ağ Muhafızı Kael',r:'Karanlık Ağ Zindanı · Sv. 30–50',x:SKO-9,z:331,f:2.2,open:znAc});if(n)COL.push({x:n.x,z:n.z,r:.8,npc:n.id})}}
/* ---- kare ---- */
{const _u=update;update=function(dt){_u(dt);if(!started)return;if(!znHere()){if(znOn)znLeave();if(P.znLast&&!PAUSED_LD&&navRegion(P.x,P.z)&&!znLoading0())delete P.znLast;return}if(!znRoot||!znAnim.oda)return;if(!znOn)znEnter();
 ZN_U.uT.value=now%3600;ZN_U.zP.value.set(P.x,P.y+1.2,P.z);znAtmos(dt);znHavuzIsik();znHunt(dt);znSaveT-=dt;if(znSaveT<=0){znSaveT=1;P.znLast=1;for(const n of NPCS)if(n.zn)n.an.c.obj.visible=true}}}
const znLoading0=()=>znLoading&&!znRoot;
if(typeof kdGoPeer==='function'){const _g=kdGoPeer;kdGoPeer=async function(id){const s=kdPeerSpot(id);if(s?.x>3000&&!znRoot&&!dead&&!DGS.on){znBase.don=[P.x,P.z];await znLoad()}if(s?.x>3000&&!znHere())znArrive(...ZN_BAS);return _g(id)}}
window.__zn={zehir:()=>znZehirle(1),yet:ad=>{const e=znKralice();if(!e)return 'yok';znKullan(e,ad);return e.hp},krHp:f=>{const e=znKralice();e.hp=e.maxhp*f},liste:()=>JSON.stringify(ents.filter(znEnt).map(e=>[e.huntSlot.id,e.type.slice(3),e.state[0]+(e.dead?'x':''),Math.round(e.x-ZNO),Math.round(e.z),e.hp])),vur:(id,n)=>{const e=ents.find(q=>q.huntSlot?.id===id&&!q.dead);if(!e)return 'yok';hurtEnt(e,n||1);return e.hp},yer:()=>JSON.stringify([navRegion(P.x,P.z),Math.round(P.x),Math.round(P.z),znOn,skBase.on,zoneName(),inSafe(),P.hp]),gir:()=>znGir(),cik:()=>znCik(),go:async(x,z)=>{await znLoad();znArrive(x,z);return ZN_SLOTS.length},stat:()=>JSON.stringify([ZN_ISIK.length,renderer.info.render,ents.filter(znEnt).length,Object.keys(ZNM)]),walk:(x,z)=>znWalk(x,z),path:(a,b,c,d)=>findPath(a+ZNO,b,c+ZNO,d)?.length,cek:n=>{let k=0;for(const e of ents)if(znEnt(e)&&!e.dead&&d2(e)<n){e.state='chase';e.provoked=true;k++}return k},topla:(n,r)=>{const L=ents.filter(e=>znEnt(e)&&!e.dead).sort((a,b)=>d2(a)-d2(b)).slice(0,n);L.forEach((e,i)=>{const a=i*2.4,q=r+Math.sqrt(i)*.9;e.x=P.x+Math.cos(a)*q;e.z=P.z+Math.sin(a)*q;e.hx=e.x;e.hz=e.z;e.state='chase'});return L.length},cam:(x,y,z,tx,ty,tz)=>{camera.position.set(x+ZNO,y,z);camera.lookAt(tx+ZNO,ty,tz);camera.updateMatrixWorld();if(csm)csm.update();renderWorldFrame();renderWorldFrame();return cv.toDataURL('image/jpeg',.9)}};
