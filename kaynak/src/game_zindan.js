/* Karanlık Ağ Zindanı (Sv. 30–50) — oyuna bağlama: yükleme, geçiş, yürüme, kamera, ışık, örümcekler, harita, NPC.
   İlk aşama: görsel ve oynanış örneği. Aynı odadaki herkes aynı zindandadır; kişiye özel kopya yoktur. */
const ZN_MIN_LEVEL=0; // yayında 30 yapılabilir; test sürecinde herkese açık
const ZN_BAS=[0,57];
let znRoot=null,znLoading=null,znOn=false,znOdaNo=-1,znHuntT=0,znSaveT=0,znSepT=0;
const znHere=()=>navRegion(P.x,P.z)==='zindan',znL=()=>[P.x-ZNO,P.z];
{const _H=H;H=function(x,z){return x>3000?znYer(x-ZNO,z):_H(x,z)}}
{const _w=walkable;walkable=function(x,z){return x>3000?!!znRoot&&navRegion(x,z)==='zindan'&&znWalk(x-ZNO,z):_w(x,z)}}
{const _h=huntSafe;huntSafe=function(b,x,z){return x>3000?walkable(x,z)&&z<47:_h(b,x,z)}}
{const _s=inSafe;inSafe=function(){return znHere()?P.z>49.2:_s()}}
const znOdaAt=(x,z)=>znIc(x,z)||(z>47?ZN_ODA[0]:null);
{const _z=zoneName;zoneName=function(){if(!znHere())return _z();const o=znOdaAt(...znL());return 'Karanlık Ağ Zindanı'+(o?' · '+o.ad:'')}}
/* ---- örümcekler ---- */
// [kimlik, ad, seviye, model, boyut, hareketler, ağırlık, hız]
const ZN_MOBS=[
 ['magara','Genç Mağara Örümceği',30,'magara',.92,['isir','mizrak','pence','sicra'],0,5.6],
 ['kizil','Kızıl Bacaklı Örümcek',33,'kizil',1.0,['pence','isir','mizrak','sicra'],.1,5.4],
 ['zehir','Zehirli Örümcek',35,'zehir',.96,['isir','puskur','pence','puskur'],.2,4.6],
 ['zirhli','Zırhlı Örümcek',38,'zirhli',1.12,['pence','isir','ez'],.6,4.3],
 ['tarantula','Kadim Tarantula',42,'tarantula',1.22,['isir','pence','mizrak','ez'],.6,4.7],
 ['kraliyet','Kraliçe Muhafızı',46,'kraliyet',1.30,['mizrak','pence','agat','ez'],.8,5.0]];
const ZN_YUVA=[ // [tür, x, z] öbekleri
 ['a1',[['magara',-9,14],['magara',-6.2,16.4],['kizil',-8.6,18.4],['magara',-5.4,12.4]]],['a2',[['kizil',9.4,16.8],['magara',6.6,14.4],['zehir',7.6,20]]],
 ['a3',[['kizil',-14.6,28],['kizil',-12.4,31.2],['zehir',-10.6,26.6],['magara',-14.2,23.4]]],['a4',[['zehir',14.2,29.4],['kizil',12.2,26.6],['zehir',11.8,32.2],['magara',15,34]]],
 ['a5',[['magara',5,37.4],['kizil',7.6,39.8],['magara',3,41]]],['a6',[['kizil',-5.4,38.2],['zehir',-7.8,36],['magara',-3.6,35.6]]],
 ['b1',[['zirhli',-9,-18.4],['zirhli',-6,-20.8],['kizil',-10.4,-22.2],['zirhli',-5.4,-16.6]]],['b2',[['tarantula',9.6,-19],['zirhli',6.6,-17.4],['tarantula',7.4,-22.6]]],
 ['b3',[['tarantula',-11.4,-34],['zirhli',-9,-37.4],['zirhli',-9,-30.6]]],['b4',[['tarantula',11.4,-33],['zirhli',9.2,-36.8],['tarantula',10,-29.6]]],['b5',[['kraliyet',-3.6,-46.5],['kraliyet',4.4,-47.4],['tarantula',0,-50.4]]]];
const ZN_SLOTS=[];
async function znMobs(){
 for(const [id,name,lvl,model,size,moves,heavy,spd] of ZN_MOBS){const t='zn_'+id,elit=id==='kraliyet',d={name,model:'zn_'+model,lvl,band:6,quad:true,hp:Math.round(kdMobHp(lvl)*(elit?3.2:1)),atk:Math.round((10+5*lvl+.2*lvl*lvl)*(elit?1.25:1)),def:Math.round(lvl*.85),spd,exp:Math.round((10+5*lvl+.55*lvl*lvl)*(elit?3:1)),gold:Math.round((3+lvl*3.1)*(elit?2.6:1)),size,aggro:elit?10:8.5,count:0,zx:ZNO,zz:20,zr:20,skill:'Zehirli Isırık',sMult:1.6,sCd:8,respawn:elit?45:12+lvl%5,color:'#8c7a6a',passive:false};
  try{const g=kdRigSpider(await kdLoadAsset('assets/zindan/orumcek_'+model+'.glb',{profile:'native',fresh:true}),{moves,heavy});g.scene.traverse(o=>{if(o.isMesh)for(const k of ['map','normalMap','roughnessMap','aoMap'])znBoy(o.material[k])});g.userData.kdGait.walk/=2.4;g.userData.kdGait.run/=2.4;await buildCharLOD(g.scene);YELKOR_STARTERS[t]=d;DEF.monsters[t]={...d,starterId:t};CFG.monsters[t]={...d,...(CFG.monsters[t]||{}),starterId:t};ZMAT[t]='shade';STARTER_MODELS.set(t,g)}catch(e){console.warn('Zindan yaratığı',name,e)}}
 if(!ZN_SLOTS.length)for(const [k,L] of ZN_YUVA)L.forEach(([id,x,z],i)=>ZN_SLOTS.push({id:'zn'+k+'_'+i,type:'zn_'+id,pos:[x+ZNO,z],ent:null,readyAt:0,pack:k}))}
{const _c=charFor;charFor=function(kind,c,type){const g=kind==='mob'&&STARTER_MODELS.get(type);if(!g?.userData?.kdSpider)return _c(kind,c,type);
 const cached=HUNT_POOL.get(type)?.pop();if(cached){cached.obj.scale.setScalar(c.size);cached.obj.visible=true;return cached}
 const root=SkeletonUtils.clone(g.scene),mats=[],acts={},obj=new THREE.Group(),s=g.userData.kdSpan,h=g.userData.kdH;root.traverse(m=>{if(!m.isMesh)return;const n=m.material.clone();n.userData.baseEm=new THREE.Color(0);n.envMapIntensity=.5;m.material=znLit(reg(n),{canli:1});m.castShadow=Q.shadow!=='none';m.receiveShadow=true;m.frustumCulled=false;mats.push(m.material)});
 obj.add(root);obj.userData.kdPickBounds=[-s*.7,0,-s*.8,s*.7,h,s*.8];const mixer=new THREE.AnimationMixer(root);for(const a of g.animations)acts[a.name]=mixer.clipAction(a);obj.scale.setScalar(c.size);return {obj,mixer,acts,mats}}}
const znEnt=e=>e.huntSlot?.pack&&e.type.startsWith('zn_');
{const _u=updMob;updMob=function(e,dt){if(!znEnt(e))return _u(e,dt);const was=e.state;
  // duvarın arkasındaki oyuncu fark edilmez
  if(was==='idle'&&d2(e)<14&&!losOk(e.x,e.z,P.x,P.z)){const c=cfgOf(e),a=c.aggro;c.aggro=0;_u(e,dt);c.aggro=a}else _u(e,dt);
  if(was!=='chase'&&e.state==='chase'){playSnd('chain',e.x,e.z,.10,.5);for(const o of ents)if(o!==e&&o.huntSlot?.pack===e.huntSlot.pack&&!o.dead&&o.state==='idle'&&Math.hypot(o.x-e.x,o.z-e.z)<11){o.state='chase';o.wp=null;o.blocked=0}}}}
function znAyir(){ // kalabalıkta üst üste binmesinler: çevreye yayılırlar
 const L=ents.filter(e=>znEnt(e)&&!e.dead&&e.state==='chase'&&!(kdTogether()&&!kdDrives(e)));for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||.01,m=(sizeOf(a)+sizeOf(b))*1.18;if(d>=m)continue;const k=(m-d)*.16,x=dx/d*k,z=dz/d*k;if(moveOk(a.x,a.z,a.x-x,a.z-z)){a.x-=x;a.z-=z}if(moveOk(b.x,b.z,b.x+x,b.z+z)){b.x+=x;b.z+=z}}
 for(const e of L){const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz)||.01,m=1+sizeOf(e)*.75;if(d<m){const x=e.x+dx/d*(m-d)*.3,z=e.z+dz/d*(m-d)*.3;if(moveOk(e.x,e.z,x,z)){e.x=x;e.z=z}}}}
function znHunt(dt){znHuntT-=dt;if(znHuntT>0)return;znHuntT=.25;let n=0;for(const s of ZN_SLOTS){const d=Math.hypot(s.pos[0]-P.x,s.pos[1]-P.z);if(!s.ent&&d<75&&n<2&&STARTER_MODELS.has(s.type)&&s.readyAt<=now&&spawnHuntSlot(s))n++}}
/* ---- yükleme ve geçiş ---- */
async function znLoad(){if(znRoot)return znRoot;if(znLoading)return znLoading;
 return znLoading=(async()=>{PAUSED_LD=true;KLD.hidden=false;KLD.classList.remove('out');KLD.innerHTML='<div class="kl-in"><div class="kl-crest">KOR DİYAR</div><h2>Karanlık Ağ Zindanı</h2><p class="skl-t"></p><div class="kl-bar"><i></i></div><small>Sv. 30–50 · Çıkış: giriş salonunda T</small></div>';const bar=KLD.querySelector('.kl-bar i'),tx=KLD.querySelector('.skl-t'),step=(v,t)=>{bar.style.width=v*100+'%';if(t)tx.textContent=t};
  try{const root=new THREE.Group();root.name='zindan';step(.05,'Taşlar yontuluyor');await znKur(root,step);step(.88,'Örümcekler uyanıyor');await znMobs();znNpc();
   for(let i=0;i<200&&Object.values(zndT).some(t=>!t.userData.ok);i++)await new Promise(r=>setTimeout(r,50));
   for(const l of ZN_ISIK){if(l.f<.3&&l.c[2]>.5)continue;const p=new THREE.PointLight(new THREE.Color(...l.c),l.i*6.5,Math.min(16,l.R),1.7);p.position.set(l.x+ZNO,l.y,l.z);LSRC.push(p)}
   scene.add(root);root.updateMatrixWorld(true);root.visible=false;navReset();step(1);znRoot=root;return root}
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
const znFog=[[.030,.032,.036,.016],[.026,.028,.026,.019],[.012,.032,.010,.030],[.026,.011,.010,.018]].map(a=>({c:new THREE.Color(a[0],a[1],a[2]),d:a[3]})),znCol=new THREE.Color(.03,.03,.034);let znDen=.018;
function znAtmos(dt){const o=znOdaAt(...znL()),i=o?ZN_ODA.indexOf(o):1,f=znFog[i],k=1-Math.exp(-dt*2.2);znCol.lerp(f.c,k);znDen+=(f.d-znDen)*k;scene.fog.color.copy(znCol);scene.fog.density=znDen;scene.background.copy(znCol).multiplyScalar(.35);ZNF.fog.fC.value.copy(znCol);ZNF.fog.fD.value=znDen;scene.environmentIntensity=.26;scene.backgroundIntensity=1;renderer.toneMappingExposure=1.05;ZNF.toz.uniforms.uPx.value=innerHeight*renderer.getPixelRatio()*.9;
 const I=.95;for(const L of csm?csm.lights:[sun]){L.intensity=I;L.color.setRGB(...(i===3?[1,.62,.56]:i===2?[.72,.95,.70]:[.86,.90,1]))}if(kdRainLines)kdRainLines.visible=false;
 if(o&&i!==znOdaNo){znOdaNo=i;znBaslik(o);const ac=new Set([i,...o.komsu]);znAnim.oda.forEach((g,q)=>g.visible=ac.has(q))}}
function znBaslik(o){let e=$('#znBas');if(!e){e=document.createElement('div');e.id='znBas';document.body.appendChild(e)}e.innerHTML='<b>KARANLIK AĞ ZİNDANI</b><span>I. Kat · '+esc(o.ad)+'</span><small>'+esc(o.alt)+'</small>';e.className='';void e.offsetWidth;e.className=o.kizil?'on kz':'on'}
/* ---- kamera: odanın içinde kalır, geçitte duvar arkası çizilmediği için oyuncu hep görünür ---- */
{const _c=camFit;camFit=function(tx,ty,tz,cx,cy,cz){if(!(tx>3000))return _c(tx,ty,tz,cx,cy,cz);const x=tx-ZNO,o=znOdaAt(x,tz)||ZN_ODA[1],r=o.r,dar=o.id==='koridor',m=dar?-.6:2.5,d=Math.hypot(cx-tx,cy-ty,cz-tz)||1;let k=1;
  const lim=(p,q,a,b)=>{const v=q-p;if(v<-1e-4)k=Math.min(k,(a-p)/v);else if(v>1e-4)k=Math.min(k,(b-p)/v)};
  // kapı ve geçit hizasında komşu odaya uzanabilir
  let x0=r[0]+m,x1=r[1]-m,z0=r[2]+m,z1=r[3]-m;if(Math.abs(x)<2.6&&Math.abs(cx-ZNO)<3.4){z0-=9;z1+=9}lim(tx,cx,x0+ZNO,x1+ZNO);lim(tz,cz,z0,z1);lim(ty,cy,.4,o.h-(dar?1.0:1.3));k=clamp(k,Math.min(1,3.1/d),1);camK+=(k-camK)*(k<camK?.35:.07);return camK}}
/* ---- mini harita ---- */
function znMap(c,w,cx,cz,span,big){const s=w/span,pr=(x,z)=>[w/2+(x-cx)*s,w/2+(z-cz)*s];c.fillStyle='#0b0a0a';c.fillRect(0,0,w,w);const kutu=(r,f,st)=>{const [a,b]=pr(r[0],r[2]);c.fillStyle=f;c.fillRect(a,b,(r[1]-r[0])*s,(r[3]-r[2])*s);if(st){c.strokeStyle=st;c.lineWidth=big?2:1.2;c.strokeRect(a,b,(r[1]-r[0])*s,(r[3]-r[2])*s)}};
 for(const o of ZN_ODA)kutu(o.r,o.kizil?'#5a1513':o.id==='koridor'?'#27331c':o.guv?'#3d4247':'#4b4842',o.kizil?'#c0392b':'#8d8371');kutu(ZN_GECIT,'#4b4842');for(const s of[-1,1])kutu([s>0?2.8:-4.5,s>0?4.5:-2.8,-12,8],'#3f8f22');for(const h of ZN_HAVUZ)kutu(h,'#3f8f22');for(const [a,b] of ZN_DAIS)kutu([a-4.8,a+4.8,b-4.8,b+4.8],'rgba(0,0,0,.28)','rgba(220,200,160,.35)');
 const dot=(x,z,r,f)=>{const [a,b]=pr(x,z);c.beginPath();c.arc(a,b,r,0,7);c.fillStyle=f;c.fill()};for(const e of ents)if(znEnt(e)&&!e.dead)dot(e.x-ZNO,e.z,e.type==='zn_kraliyet'?3.4:2.2,e.type==='zn_kraliyet'?'#ff6a4a':'#e0b070');for(const n of NPCS)if(n.zn)dot(n.x-ZNO,n.z,3,'#8fd3ff');if(typeof kdPeers!=='undefined')for(const a of kdPeers.values())if(a.v?.x>3000)dot(a.v.x-ZNO,a.v.z,3.2,'#7fe0ff');
 if(big){c.textAlign='center';c.fillStyle='#f2e3c4';for(const o of ZN_ODA){const [a,b]=pr((o.r[0]+o.r[1])/2,(o.r[2]+o.r[3])/2);c.font='bold '+(o.id==='koridor'?12:20)+'px Georgia';c.fillText(o.no||'G',a,b)}}
 const [a,b]=pr(...znL());atlasArrow(c,a,b,face,big?1.3:1)}
{const _m=drawMini;drawMini=function(){if(!znHere()||!znRoot)return _m();const c=mm;c.clearRect(0,0,180,180);c.save();c.beginPath();c.arc(90,90,90,0,7);c.clip();znMap(c,180,...znL(),74,false);c.restore()}}
{const _a=atlasOpen;atlasOpen=function(){if(!started||dead||!znHere())return _a();if(!$('#wSys').hidden&&sysKind==='zindanh'){$('#wSys').hidden=true;return}NPC_OPEN=null;openSys('zindanh');const c=$('#sysBd canvas[data-zn-map]');if(c)znMap(c.getContext('2d'),c.width,0,7,136,true)}}
/* ---- pencere ve muhafız ---- */
function zindanPanel(){if(sysKind==='zindanh')return '<canvas width="760" height="760" data-zn-map style="width:min(100%,72vh);display:block;margin:auto"></canvas><p class="note">Gri: av odası · Kızıl: mühür odası · Yeşil: zehir olukları · I. Kat örnek bölüm</p>';
 if(znHere())return '<h4>Ağ Muhafızı Kael</h4><p>“Ağ seni bırakıyorsa git. Bıraktığın yerde yeniden dokunur.”</p><button class="mb" data-zn="cik">Zindandan çık</button> <button class="mb sm" data-zn="kapat">Kal</button>';
 return '<h4>Karanlık Ağ Zindanı · Sv. 30–50</h4><p>“Dağın altındaki mahzenlerde ışık yanıyor ama yakan kimse yok. Kapıdan girersen yalnız yürüme; ağa dokunan her şeyi duyarlar.”</p><button class="mb" data-zn="gir">Zindana gir</button> <button class="mb sm" data-zn="bilgi">Zindan hakkında</button> <button class="mb sm" data-zn="kapat">Vazgeç</button><p class="note" data-zn-b hidden>Kalıcı av bölgesi: süre ve günlük sınır yok, yaratıklar yeniden doğar, birlikte girebilirsiniz. Şu an I. Kat’ın örnek bölümü açık: giriş salonu, bir av odası, zehir geçidi ve kızıl mühür odası. Diğer odalar, patronlar ve zindan görevleri hazırlanıyor.</p>'}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-zn]');if(!b)return;const k=b.dataset.zn;if((k==='gir'||k==='cik')&&!inSafe()&&!staffCan('teleport'))log(k==='gir'?'Işınlanmak için köyün güvenli alanına dön.':'Çıkmak için giriş salonuna dön.','#ffbd84');else if(k==='gir'){closeAll();znGir()}else if(k==='cik')znCik();else if(k==='bilgi')$('#sysBd [data-zn-b]').hidden=false;else $('#wSys').hidden=true});
function znNpcEkle(n){if(NPCS.some(q=>q.id===n.id))return;if(!walkable(n.x,n.z)){const p=navNearest(n.x,n.z,8);if(!p)return;[n.x,n.z]=p}NPC_ROLES[n.id]={...(NPC_ROLES.guard||NPC_ROLES.fallback)};const ch=npcAppearance({...n,id:n.id});ch.obj.position.set(n.x,gY(n.x,n.z),n.z);ch.obj.rotation.y=n.f;scene.add(ch.obj);n.an=new Anim(ch);n.an.loop('idle',1);n.o3=ch.obj;n.identity=ch.identity;const el=document.createElement('div');el.className='lt npc';el.innerHTML='<b>'+esc(n.n)+'</b><small>'+esc(n.r)+'</small>';el.onclick=e=>{e.stopPropagation();talk(n)};$('#lootL').appendChild(el);n.el=el;NPCS.push(n);return n}
const znAc=()=>{NPC_OPEN=null;openSys('zindan')};
function znNpc(){const z=znRoot;znRoot=z||{};znNpcEkle({id:'zn_kael2',zn:1,guard:1,n:'Ağ Muhafızı Kael',r:'Zindan çıkışı',x:ZNO+6.3,z:60.5,f:-Math.PI/2-.3,open:znAc});znRoot=z}
{const _n=skNpcs;skNpcs=function(){_n();const n=znNpcEkle({id:'zn_kael',sk:true,guard:1,n:'Ağ Muhafızı Kael',r:'Karanlık Ağ Zindanı · Sv. 30–50',x:SKO-9,z:331,f:2.2,open:znAc});if(n)COL.push({x:n.x,z:n.z,r:.8,npc:n.id})}}
/* ---- kare ---- */
{const _u=update;update=function(dt){_u(dt);if(!started)return;if(!znHere()){if(znOn)znLeave();if(P.znLast&&!PAUSED_LD&&navRegion(P.x,P.z)&&!znLoading0())delete P.znLast;return}if(!znRoot||!znAnim.oda)return;if(!znOn)znEnter();
 ZN_U.uT.value=now%3600;ZN_U.zP.value.set(P.x,P.y+1.2,P.z);znAtmos(dt);znHunt(dt);znSepT-=dt;if(znSepT<=0){znSepT=.03;znAyir()}znSaveT-=dt;if(znSaveT<=0){znSaveT=1;P.znLast=1;for(const n of NPCS)if(n.zn)n.an.c.obj.visible=true}}}
const znLoading0=()=>znLoading&&!znRoot;
if(typeof kdGoPeer==='function'){const _g=kdGoPeer;kdGoPeer=async function(id){const s=kdPeerSpot(id);if(s?.x>3000&&!znRoot&&!dead&&!DGS.on){znBase.don=[P.x,P.z];await znLoad()}if(s?.x>3000&&!znHere())znArrive(...ZN_BAS);return _g(id)}}
window.__zn={liste:()=>JSON.stringify(ents.filter(znEnt).map(e=>[e.huntSlot.id,e.type.slice(3),e.state[0]+(e.dead?'x':''),Math.round(e.x-ZNO),Math.round(e.z),e.hp])),vur:(id,n)=>{const e=ents.find(q=>q.huntSlot?.id===id&&!q.dead);if(!e)return 'yok';hurtEnt(e,n||1);return e.hp},yer:()=>JSON.stringify([navRegion(P.x,P.z),Math.round(P.x),Math.round(P.z),znOn,skBase.on,zoneName(),inSafe(),P.hp]),gir:()=>znGir(),cik:()=>znCik(),go:async(x,z)=>{await znLoad();znArrive(x,z);return ZN_SLOTS.length},stat:()=>JSON.stringify([ZN_ISIK.length,renderer.info.render,ents.filter(znEnt).length,Object.keys(ZNM)]),walk:(x,z)=>znWalk(x,z),path:(a,b,c,d)=>findPath(a+ZNO,b,c+ZNO,d)?.length,cek:n=>{let k=0;for(const e of ents)if(znEnt(e)&&!e.dead&&d2(e)<n){e.state='chase';e.provoked=true;k++}return k},topla:(n,r)=>{const L=ents.filter(e=>znEnt(e)&&!e.dead).sort((a,b)=>d2(a)-d2(b)).slice(0,n);L.forEach((e,i)=>{const a=i*2.4,q=r+Math.sqrt(i)*.9;e.x=P.x+Math.cos(a)*q;e.z=P.z+Math.sin(a)*q;e.hx=e.x;e.hz=e.z;e.state='chase'});return L.length},cam:(x,y,z,tx,ty,tz)=>{camera.position.set(x+ZNO,y,z);camera.lookAt(tx+ZNO,ty,tz);camera.updateMatrixWorld();if(csm)csm.update();renderWorldFrame();renderWorldFrame();return cv.toDataURL('image/jpeg',.9)}};
