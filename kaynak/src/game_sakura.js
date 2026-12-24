/* Sakura İmparatorluğu — Tanyeli. İkinci harita: yükleme, geçiş, yürüme, atmosfer, arayüz, NPC ve av akışı.
   Dünya ilk ziyarette yüklenir; Yelkor'dayken çizilmez. */
const SK_MIN_LEVEL=0; // ileride 20 yapılabilir
const SK_START={x:0,z:345};
let skRoot=null,skLoading=null,skWay=null,skMapImg=null,skSky=null,skHidden=null,skTick=0,skSlowT=0,skBellT=20,skYaw=9;
const skHere=()=>navRegion(P.x,P.z)==='sakura',skL=()=>[P.x-SKO,P.z];
const skInCity=(x,z)=>Math.hypot(x*.96,(z-238)*1.02)<214;
function sakuraWalk(x,z){
 if(!skHgt||Math.max(Math.abs(x),Math.abs(z))>SKW.walk)return false;
 for(const b of SK_BRIDGES){const dx=x-b.x,dz=z-b.z;if(Math.abs(dx)>24||Math.abs(dz)>24)continue;const u=Math.abs(dx*b.dx+dz*b.dz),v=Math.abs(dx*b.dz-dz*b.dx);if(u<=b.half&&v<=b.w+.55)return v<b.w-.32;if(u<=b.half+3&&v<b.w-.1)return true}
 for(const d of BLK_YER){const X=x+SKO;if(X>=d.x0&&X<=d.x1&&z>=d.z0&&z<=d.z1)return X>d.x0+.2&&X<d.x1-.2&&z>d.z0+.2&&z<d.z1-.2}
 if(skDeck(x,z)>-1e8)return Math.abs(x-SK_PIER.x)<SK_PIER.w-.15;
 const y=skGround(x,z);if(y<skWaterAt(x,z)-.22||skSlope(x,z)>1.12)return false;
 const l=SK_COLT.get(Math.floor(x/8)*1024+Math.floor(z/8));if(l)for(let i=0;i<l.length;i+=3){const a=x-l[i],b=z-l[i+1],r=l[i+2]+.18;if(a*a+b*b<r*r)return false}
 const L=colGrid().get(Math.floor((x+SKO)/16)*4096+Math.floor(z/16));if(L)for(const c of L){const dx=x+SKO-c.x,dz=z-c.z;if(c.hw!=null){const co=Math.cos(c.ry||0),si=Math.sin(c.ry||0);if(Math.abs(co*dx-si*dz)<c.hw+.22&&Math.abs(si*dx+co*dz)<c.hd+.22)return false}else if(dx*dx+dz*dz<c.r*c.r)return false}
 return true}
{const _H=H;H=function(x,z){return x>1150?skHeight(x-SKO,z):_H(x,z)}}
{const _s=inSafe;inSafe=function(){if(!skHere())return _s();const [x,z]=skL();return skInCity(x,z)}}
{const _z=zoneName;zoneName=function(){if(!skHere())return _z();const [x,z]=skL(),q=skZoneAt(x,z);return 'Sakura · '+(q?q.name+(q.min?' (Sv. '+q.lvl+')':''):Math.hypot(x+150,z+152)<90?'Turna Gölü':z>400?'Güney Ovaları':'Yüksek Yaylalar')}}
/* ---------------- yükleme ---------------- */
const skWait=()=>new Promise(r=>setTimeout(r,0));
async function skBuild(step){
 const root=new THREE.Group();root.position.x=SKO;root.userData.sakura=true;
 step(.04,'Tanyeli vadisi açılıyor');await skLoadData();
 step(.12,'Taş, ahşap ve kiremit hazırlanıyor');await skBuildMaterial();await skWait();
 step(.20,'Dağlar ve geçitler yükseliyor');skTerrain(root);await skWait();
 step(.27,'Gülçay akıtılıyor');skAnim.falls=await skWater(root);await skWait();
 step(.33,'Saray ve mahalleler kuruluyor');skBuildings();await skWait();skTownProps();await skWait();skBridgesBuild(root);skSteps(root);skPlaza(root);skWheel(root);await skWait();
 step(.45,'Av bölgeleri belirleniyor');skCamps();skKampKur();await skWait();let k=0;
 step(.50,'Kiraz ormanları büyüyor');await skFlora(root,async()=>{step(.50+.02*++k);await skWait()});await skWait();
 step(.80,'Kayalar ve orman tabanı');await skRocks();await skWait();
 for(const f of SK_FIELDS)if(f.cells&&f.n)f.done(root);
 step(.88,'Rüzgâr ve sis');skParticles(root);for(const l of SK_LAMPS)LSRC.push(l);await skWait();
 step(.92,'Gökyüzü');await skSkyLoad();skMapImg=await new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='assets/maps/sakura_map.webp'});
 step(.95,'Köylüler uyanıyor');await skMobs();skStones();skNpcs();navReset();scene.add(root);root.updateMatrixWorld(true);root.traverse(o=>{if(!o.matrixAutoUpdate)o.matrixWorldNeedsUpdate=true});
 return root}
async function skLoad(){
 if(skRoot)return skRoot;if(skLoading)return skLoading;
 return skLoading=(async()=>{PAUSED_LD=true;KLD.hidden=false;KLD.classList.remove('out');KLD.innerHTML='<div class="kl-in"><div class="kl-crest">KOR DİYAR</div><h2>Sakura İmparatorluğu</h2><p class="skl-t"></p><div class="kl-bar"><i></i></div><small>Harita M · Yelkor’a dönüş T</small></div>';
  const bar=KLD.querySelector('.kl-bar i'),tx=KLD.querySelector('.skl-t');const t0=performance.now();
  try{skRoot=await skBuild((v,t)=>{bar.style.width=v*100+'%';if(t)tx.textContent=t});skRoot.visible=false;skData.loadMs=Math.round(performance.now()-t0);return skRoot}
  catch(e){console.error(e);skLoading=null;for(const f of SK_FIELDS)f.list=null;throw e}
  finally{PAUSED_LD=false;setTimeout(()=>{KLD.classList.add('out');setTimeout(()=>KLD.hidden=true,420)},300)}})()}
// Gün batımı gökyüzü; parlak nokta oyun güneşiyle hizalanır.
const SK_SUN=new THREE.Vector3(-.80,.44,.36).normalize();
async function skSkyLoad(){
 const r=await cachedFetch('assets/hdri/evening_road_01_puresky_2k.json'),j=await r.json(),b=Uint8Array.from(atob(j.b64),c=>c.charCodeAt(0)),h=new RGBELoader().parse(b.buffer),W=h.width,Ht=h.height,D=h.data,F=THREE.DataUtils.fromHalfFloat;let best=-1,bx=0;
 for(let y=0;y<Ht/2;y+=2)for(let x=0;x<W;x+=2){const p=(y*W+x)*4,v=D[p]+D[p+1];if(v>best){best=v;bx=x}}
 const want=Math.floor((Math.atan2(SK_SUN.z,SK_SUN.x)*.15915494+.5)*W),sh=((want-bx)%W+W)%W,O=new D.constructor(D.length);for(let y=0;y<Ht;y++){const src=y*W*4,dst=(Ht-1-y)*W*4;O.set(D.subarray(src,src+(W-sh)*4),dst+sh*4);O.set(D.subarray(src+(W-sh)*4,src+W*4),dst)}
 skGrade(O,W,Ht);const t=new THREE.DataTexture(O,W,Ht,THREE.RGBAFormat,h.type);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.LinearSRGBColorSpace;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=THREE.RepeatWrapping;t.needsUpdate=true;const pm=new THREE.PMREMGenerator(renderer);skSky={bg:t,env:pm.fromEquirectangular(t).texture};pm.dispose();
 skRootWater(t)}
// Gün batımı renk düzeni: altın ufuk → pembe → eflatun tepe; kuzeyde pusun içinde alçak güneş.
function skGrade(O,W,Hh){const F=THREE.DataUtils.fromHalfFloat,T=THREE.DataUtils.toHalfFloat,S=new THREE.Vector3(.15,.30,-1).normalize();for(let y=0;y<Hh;y++){const el=((y+.5)/Hh-.5)*Math.PI,sy=Math.sin(el),cy=Math.cos(el),a=sm(el/.42),b=sm((el-.35)/.8),u=[(1.55*(1-a)+1.18*a)*(1-b)+.56*b,(.80*(1-a)+.62*a)*(1-b)+.60*b,(.62*(1-a)+.80*a)*(1-b)+1.02*b];
 for(let x=0;x<W;x++){const p=(y*W+x)*4,q=((x+.5)/W-.5)*6.283185,r=F(O[p]),g=F(O[p+1]),bl=F(O[p+2]),l=Math.min(6,(.25*r+.6*g+.15*bl)),c=Math.max(0,cy*Math.cos(q)*S.x+sy*S.y+cy*Math.sin(q)*S.z),gl=Math.pow(c,14)*.30+Math.pow(c,120)*.55,k=sm((c-.99885)/.00016)*(.75+.25*Math.min(1,l));const L=.10+Math.pow(l,1.25)*.66;O[p]=T(L*u[0]*.86+r*.10+gl*1.25+k*2.2);O[p+1]=T(L*u[1]*.86+g*.10+gl*.56+k*1.0);O[p+2]=T(L*u[2]*.86+bl*.10+gl*.34+k*.42)}}}
function skRootWater(t){skData.skyTex=t}
/* ---------------- geçiş ---------------- */
const skBase={};
function skEnter(){
 if(skBase.on||!skRoot)return;skBase.on=true;skRoot.visible=true;Object.assign(skBase,{bg:scene.background,env:scene.environment,off:sunOff.clone(),dir:csm?csm.lightDirection.clone():null,far:camera.far});
 skRoot.traverse(o=>{if(o.material?.uniforms?.sky)o.material.uniforms.sky.value=skSky.bg});scene.background=skSky.bg;scene.environment=skSky.env;sunOff.copy(SK_SUN).multiplyScalar(200);if(csm)csm.lightDirection.copy(SK_SUN).negate();skU.uSun.value.copy(SK_SUN);
 camera.far=Math.max(Q.far,qk==='low'?700:1300);camera.updateProjectionMatrix();if(csm)csm.updateFrustums();
 // Yelkor'un büyük durağan nesneleri bu haritada GPU'ya gönderilmez.
 const B=new THREE.Box3(),s=new THREE.Vector3();skHidden=[];for(const o of scene.children){if(o===skRoot||o.isLight||!o.visible||o===me?.obj||o.userData.ent||o.userData.cell||o===grass||NPCS.some(n=>n.an?.c.obj===o))continue;if(o.isMesh||o.isGroup){B.setFromObject(o);if(B.isEmpty())continue;B.getSize(s);if(Math.max(s.x,s.z)>9&&B.max.x<1100&&B.max.x>-1e6){o.visible=false;skHidden.push(o)}}}
}
function skLeave(){if(!skBase.on)return;skBase.on=false;if(skRoot)skRoot.visible=false;scene.background=skBase.bg;scene.environment=skBase.env;sunOff.copy(skBase.off);if(csm)csm.lightDirection.copy(skBase.dir);camera.far=skBase.far;camera.updateProjectionMatrix();if(csm)csm.updateFrustums();for(const o of skHidden||[])o.visible=true;skHidden=null;yelkorLightT=9;for(const s of SK_SLOTS)if(s.ent)releaseHuntSlot(s);for(const n of NPCS)if(n.sk)n.an.c.obj.visible=false}
function skArrive(x,z,name){cancelCmd();setTarget(null);dash=null;NPC_OPEN=null;closeAll();P.x=x;P.z=z;P.y=gY(x,z);me.obj.position.set(x,P.y,z);SAFEP.ok=false;if(typeof cambT!=='undefined')cambT=0;
 if(skHere()){skEnter();yaw=0;face=Math.PI;me.obj.rotation.y=face;pitch=.16;if(typeof camPT!=='undefined')camPT=null;skTerrainLOD(x-SKO,z);skYaw=9}else skLeave();
 ringFx(x,P.y+.2,z,4,0xffb4ca,.9);log(name+(skHere()?' · Harita M · dönüş T':''),'#ffd7aa')}
function sakuraTravel(x,z,name){
 if(!started||dead||DGS.on||PAUSED_LD)return false;const to=navRegion(x,z)==='sakura';if(to&&P.lvl<SK_MIN_LEVEL){log('Sakura için en az Sv. '+SK_MIN_LEVEL+' gerekir.','#ffbd84');return false}
 if(!to&&!walkable(x,z))return false;if(to&&!skRoot){cancelCmd();skLoad().then(()=>{skArrive(x,z,name);save()}).catch(()=>log('Sakura yüklenemedi. Bağlantını kontrol edip tekrar dene.','#ff8a70'));return true}
 skArrive(x,z,name);return true}
document.addEventListener('click',e=>{
 if(e.target.closest('[data-sakura-menu]'))return sakuraMenu();const w=e.target.closest('[data-sk-zone]');
 if(w&&sysKind==='sakura'){const q=SK_ZONES.find(v=>v.id===w.dataset.skZone);skWay={x:q.x,z:q.z,n:q.name};log(q.name+' haritada işaretlendi.','#ffd7aa');skDrawBig();return}
 if(e.target.closest('[data-sk-clear]')){skWay=null;skDrawBig();return}
 if(!e.target.closest('[data-sk-trip]')||sysKind!=='sakura')return;if(!inSafe()){log(skHere()?'Ücretsiz dönüş için Tanyeli şehrine gel.':'Ücretsiz geçiş için Yelkor köyüne dön.','#ffbd84');return}
 if(sakuraTravel(...(skHere()?[SPAWN.x,SPAWN.z,'Yelkor · Kızıl Hisar']:[SKO+SK_START.x,SK_START.z,'Sakura · Tanyeli Meydanı'])))save()});
/* ---------------- harita ---------------- */
const skZc=q=>q.min?`hsl(${Math.max(0,52-(q.min-20)*6)} 82% 66%)`:'#bfe8a4';
function skMapDraw(c,w,cx,cz,span,big){
 const s=w/span,pr=(x,z)=>[w/2+(x-cx)*s,w/2+(z-cz)*s];c.fillStyle='#2b2f2a';c.fillRect(0,0,w,w);if(skMapImg){const k=skMapImg.width/1600;c.imageSmoothingQuality='high';c.drawImage(skMapImg,(cx-span/2+800)*k,(cz-span/2+800)*k,span*k,span*k,0,0,w,w)}
 const dot=(x,z,r,f,st)=>{const [a,b]=pr(x,z);if(a<-9||b<-9||a>w+9||b>w+9)return;c.beginPath();c.arc(a,b,r,0,7);c.fillStyle=f;c.fill();if(st){c.strokeStyle=st;c.lineWidth=1;c.stroke()}};
 c.fillStyle='rgba(58,30,24,.9)';for(const b of SK_BLD){const f=SK_FP[b[0]],[a,d]=pr(b[1],b[2]);if(a<-20||d<-20||a>w+20||d>w+20)continue;c.save();c.translate(a,d);c.rotate(-b[3]);c.fillRect(-f[0]*s/2,-f[1]*s/2,f[0]*s,f[1]*s);c.restore()}
 c.strokeStyle='#c4412c';for(const b of SK_BRIDGES){const a=pr(b.x-b.dx*b.half,b.z-b.dz*b.half),d=pr(b.x+b.dx*b.half,b.z+b.dz*b.half);c.lineWidth=Math.max(2,b.w*2*s);c.beginPath();c.moveTo(...a);c.lineTo(...d);c.stroke()}
 for(const k of SK_CAMPS)if(!k.acik||!big)dot(k.x,k.z,big?3.2:k.acik?1.7:2.6,k.mob[3]?'#f07a5c':'rgba(240,190,120,.75)','rgba(30,16,10,.7)');for(const m of SK_METIN)dot(m.x,m.z,big?5:4,m.ent&&!m.ent.dead?m.renk||'#ff6a4a':'rgba(90,80,80,.8)','#1c1210');for(const n of NPCS)if(n.sk&&!n.walk)dot(n.x-SKO,n.z,big?2.4:2.2,n.guard?'#9fc0dd':'#e2f2b8');if(!big)for(const e of ents)if(!e.dead&&e.x>1150)dot(e.x-SKO,e.z,1.8,'#e5533d');
 if(typeof kdPeers!=='undefined')for(const a of kdPeers.values())if(a.v?.x>1150)dot(a.v.x-SKO,a.v.z,big?3:2.6,'#7fe0ff');
 if(big){c.textAlign='center';const T=(t,x,y,f,o)=>{c.font=f;c.lineWidth=5;c.strokeStyle='rgba(24,16,14,.85)';c.strokeText(t,x,y);c.fillStyle=o;c.fillText(t,x,y)};for(const q of SK_ZONES){const [a,b]=pr(q.x,q.z);T(q.name,a,b-5,'bold 23px Georgia','#fff1d6');T(q.min?'Sv. '+q.lvl:q.lvl,a,b+17,'19px Georgia',skZc(q))}for(const q of SK_ARENAS){const [a,b]=pr(q[3],q[4]);T('✦ '+q[0]+' · Sv. '+q[2],a,b+40,'bold 17px Georgia','#ff9a72')}for(const l of SK_LAKES.slice(0,3)){const [a,b]=pr(l.x,l.z);T(l.name,a,b+3,'italic 17px Georgia','#cdeef0')}}
 if(skWay){let [a,b]=pr(skWay.x,skWay.z);const d=Math.hypot(a-w/2,b-w/2),R=w/2-10;if(!big&&d>R){a=w/2+(a-w/2)*R/d;b=w/2+(b-w/2)*R/d}c.strokeStyle='#ffd071';c.lineWidth=2.4;c.beginPath();c.arc(a,b,big?10:5,0,7);c.stroke()}
 if(skHere()){const [a,b]=pr(...skL());atlasArrow(c,a,b,face,big?1.35:1)}}
function skDrawBig(){const c=$('#sysBd canvas[data-sk-map]');if(c)skMapDraw(c.getContext('2d'),c.width,0,0,1600,true)}
function sakuraPanel(){
 if(!skHere())return '<h4>Sakura İmparatorluğu · Sv. 25–45</h4><p>Kiraz çiçekleriyle örtülü dağların arasındaki Tanyeli’ne ışınlan. Nehrin iki yakasına kurulu şehir, on bölge ve gizli geçitler seni bekliyor.</p><p class="note">Güvenli köyden ücretsiz geçiş. İlk giriş haritayı yükler. Dönüş için T.</p><button class="mb" data-sk-trip>Tanyeli’ne ışınlan</button> <button class="mb" data-zn="gir">Karanlık Ağ Zindanı’na ışınlan · Sv. 30–50</button>';
 return '<div class="ka-layout"><div class="ka-mapwrap"><canvas width="860" height="860" data-sk-map style="width:100%;display:block;cursor:crosshair"></canvas></div><div class="ka-list"><button class="mb" data-sk-trip>Yelkor’a dön</button> <button class="mb" data-zn="gir">Karanlık Ağ Zindanı’na ışınlan · Sv. 30–50</button> <button class="mb sm" data-sk-clear>İşareti kaldır</button><p class="note">Haritaya tıkla: hedef işaretle. ● av noktası · büyük renkli nokta Kor Taşı (gri olanlar hazırlanıyor) · ✦ patron alanı (hazırlanıyor)</p><div class="ka-place-list">'+SK_ZONES.map(q=>'<button class="mb sm" data-sk-zone="'+q.id+'">'+esc(q.name)+' <small>'+(q.min?'Sv. ':'')+q.lvl+'</small></button>').join('')+'</div></div></div>'}
function sakuraMenu(){if(!started||dead||DGS.on||PAUSED_LD)return;if(!$('#wSys').hidden&&sysKind==='sakura'){$('#wSys').hidden=true;return}NPC_OPEN=null;if(navRegion(P.x,P.z)==='zindan')return openSys('zindan');openSys('sakura');skDrawBig();
 const c=$('#sysBd canvas[data-sk-map]');if(c)c.onclick=e=>{const r=c.getBoundingClientRect(),x=((e.clientX-r.left)/r.width-.5)*1600,z=((e.clientY-r.top)/r.height-.5)*1600,q=skZoneAt(x,z);skWay={x,z,n:q?q.name:'İşaret'};skDrawBig()}}
{const _m=drawMini;drawMini=function(){if(!skHere()||!skRoot)return _m();const c=mm;c.clearRect(0,0,180,180);c.save();c.beginPath();c.arc(90,90,90,0,7);c.clip();const [x,z]=skL();skMapDraw(c,180,x,z,230,false);c.fillStyle='#fff1d6';c.font='bold 11px Georgia';c.textAlign='center';c.fillText('K',90,12);c.restore()}}
{const _h=updHud;updHud=function(){_h();if(skWay&&skHere()){const [x,z]=skL();$('#pos').textContent+=' · '+skWay.n+' '+Math.round(Math.hypot(skWay.x-x,skWay.z-z))+' m'}}}
/* ---------------- NPC'ler ---------------- */
const SK_NPC=()=>{const F=(id,k,u,v)=>{const b=SK_BLD.filter(q=>q[0]===id)[k],[x,z]=skOff(b,u,v);return{x:x+SKO,z,f:b[3]}},say=(n,t)=>()=>log(n+' · '+t,'#ffd1b2');return[
 {id:'sk_mina',n:'Işınlayıcı Mina',r:'Yelkor’a dönüş',x:SKO+9,z:329,f:-2.2,like:'seyis0',cloth:'#993e54',open:sakuraMenu},
 {id:'sk_demirci',svc:'demirci',n:'Demirci Kagen',r:'Silah ve zırh geliştirme',...F('demirci',0,-.4,6)},
 {id:'sk_tuccar',svc:'tuccar',n:'Tüccar Hanae',r:'İksir ve parşömen',x:SKO+58,z:328,f:.2,cloth:'#7c3d5a'},
 {id:'sk_silahci',svc:'silahci',n:'Silahçı Tetsu',r:'Silah satıcısı',...F('machiyaA',1,0,5.6)},
 {id:'sk_zirhci',svc:'zirhci',n:'Zırhçı Yori',r:'Zırh satıcısı',...F('machiyaB',0,0,5.6)},
 {id:'sk_depocu',svc:'depocu',n:'Depocu Goro',r:'Eşya deposu',...F('kura',0,0,6.2)},
 {id:'sk_seyis',svc:'seyis0',n:'Seyis Emi',r:'Ahır ve binekler',...F('ahir',0,-2,5)},
 {id:'sk_simya',svc:'simyaci',n:'Simyacı Suzu',r:'Kristal ve üretim',...F('machiyaC',2,0,6)},
 {id:'sk_usta',svc:'ustasi',n:'Yetenek Ustası Jin',r:'Beceri eğitimi',x:SKO-11,z:330,f:1.6},
 {id:'sk_vekil',svc:'muhtar',n:'Saray Vekili Ren',r:'Görevler ve lonca',x:SKO+66,z:112,f:0,cloth:'#31405a'},
 {id:'sk_aki',n:'Çaycı Aki',r:'Çay bahçesi',...F('cayevi',0,0,5.6),like:'cayci',cloth:'#47786f',open:say('Aki','Işınlanma meydanından kuzeye bak: şelalenin sol yanından çıkan patika Turna Gölü’ne varır.')},
 {id:'sk_kesis',n:'Başrahip Doan',r:'Çan Tapınağı',x:SKO+131,z:142,f:0,like:'muhtar',cloth:'#8a5a2c',open:say('Doan','Kuzeyde çanlar artık susmuyor. Sisli Vadi’nin ötesindeki tapınağa hazırlıksız gitme.')},
 {id:'sk_balik',n:'Balıkçı Haru',r:'Ay Gölü',x:SKO+528,z:384,f:0,like:'depocu',cloth:'#4b6a78',open:say('Haru','Gün batımında göl kızıla döner. Kappalar da o saatte kıyıya çıkar.')},
 {id:'sk_g1',n:'Köprü Muhafızı',r:'Nöbetçi',x:SKO-4.6,z:292,f:0,guard:1,open:say('Muhafız','Köprünün ötesi üst mahalle ve saraya çıkar.')},{id:'sk_g2',n:'Köprü Muhafızı',r:'Nöbetçi',x:SKO+4.6,z:292,f:0,guard:1,open:say('Muhafız','Şehrin dışında Sv. 25 altındaysan dikkatli ol.')},
 {id:'sk_g3',n:'Saray Muhafızı',r:'İmparatorluk',x:SKO+48.7,z:139,f:-.464,guard:1,open:say('Muhafız','Saraya hoş geldin.')},{id:'sk_g4',n:'Saray Muhafızı',r:'İmparatorluk',x:SKO+55.6,z:142,f:-.464,guard:1,open:say('Muhafız','Vekil Ren içeride.')},
 {id:'sk_d1',n:'Devriye Muhafızı',r:'Devriye',guard:1,walk:['carsi',0,.95],open:say('Muhafız','Devriyedeyim.')},{id:'sk_d2',n:'Devriye Muhafızı',r:'Devriye',guard:1,walk:['ust',.1,.9],open:say('Muhafız','Yamaç sakin.')},
 ...[['Köylü Sora','woman','#7a4a5c','carsi',.2,.7],['Oduncu Taro','man','#5b4d3a','dogu_mah',.05,.42],['Dokumacı Yui','woman','#4e6a86','carsi',.5,.98],['Hamal Kenta','man','#6d5638','ust',.35,.75],['Gezgin Rin','woman','#8a6a3c','meydan',0,.2],['Bahçıvan Koji','man','#4d6b48','bati_mah',.55,.95]].map(([n,m,c,r,a,b],i)=>({id:'sk_k'+i,n,r:'Tanyeli halkı',like:m==='woman'?'terbiye':'depocu',cloth:c,walk:[r,a,b],open:say(n,['Kirazlar bu yıl erken açtı.','Doğudaki akçaağaçlar kızarınca kış yakındır.','Bambu Ormanı’nda rüzgâr konuşur derler.','Saray merdiveni benim dizlerimi bitirdi.','Şelalenin ardını gören oldu mu acaba?','Çay tarlası batıda, nehrin güney yakasında.'][i])}))]};
function skNpcs(){
 if(NPCS.some(n=>n.sk))return;
 for(const n of SK_NPC()){n.sk=true;const o=n.svc&&NPCS.find(q=>q.id===n.svc);
  if(n.walk){const L=SK_ROAD_LINES.find(r=>r.id===n.walk[0]).line,a=Math.floor(n.walk[1]*(L.length-1)),b=Math.floor(n.walk[2]*(L.length-1)),pts=[],k=n.id.charCodeAt(4)%2?1.3:-1.3;for(let i=a;i<=b;i+=4){const p=L[i],q=L[Math.min(L.length-1,i+1)],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;pts.push([p[0]+SKO-(q[1]-p[1])/l*k,p[1]+(q[0]-p[0])/l*k])}const ok=pts.filter(p=>walkable(...p));if(ok.length<2)continue;n.patrol=[...ok,...ok.slice(1,-1).reverse()];n.pi=1;[n.x,n.z]=ok[0];n.f=0}
  else if(!walkable(n.x,n.z)){const p=navNearest(n.x,n.z,9);if(p)[n.x,n.z]=p;else{console.warn('NPC yeri',n.id);continue}}
  if(o){n.role=n.r;n.open=()=>{NPC_OPEN={...n,id:n.svc};o.open()}}
  const base=n.svc||n.like||(n.guard?'guard':'fallback');NPC_ROLES[n.id]={...(NPC_ROLES[base]||NPC_ROLES.fallback),...(n.cloth?{cloth:n.cloth}:{})};
  const ch=npcAppearance({...n,id:n.guard?n.id:n.svc||n.like||n.id});ch.obj.position.set(n.x,gY(n.x,n.z),n.z);ch.obj.rotation.y=n.f;scene.add(ch.obj);n.an=new Anim(ch);n.an.loop('idle',n.idleRate||1);n.an.c.mixer.update(Math.random()*3);n.o3=ch.obj;n.identity=ch.identity;
  const el=document.createElement('div');el.className='lt npc';el.innerHTML='<b>'+esc(n.n)+'</b><small>'+esc(n.r)+'</small>';el.onclick=e=>{e.stopPropagation();talk(n)};$('#lootL').appendChild(el);n.el=el;if(!n.patrol)COL.push({x:n.x,z:n.z,r:.8,npc:n.id});NPCS.push(n)}}
{const _n=nearNpc;nearNpc=function(id){return _n(id)||NPCS.some(n=>n.svc===id&&Math.hypot(P.x-n.x,P.z-n.z)<6)}}
if(typeof kdVendorNear==='function'){const _v=kdVendorNear;kdVendorNear=function(){return _v()||skHere()&&NPCS.some(n=>/tuccar|silahci|zirhci/.test(n.svc||'')&&Math.hypot(P.x-n.x,P.z-n.z)<9)}}
/* ---------------- av akışı ---------------- */
async function skMobs(){const ekle=(id,tip,lvl,name,q={})=>{const T=KD_HYD[tip],d={name,model:'hyd_'+tip,lvl,band:6,quad:false,hp:Math.round(kdMobHp(lvl)*(q.hp||1)),atk:Math.round(kdMobAtk(lvl)*(q.atk||1)),def:Math.round(lvl*.85),spd:T.hiz*(q.hiz||1),exp:Math.round((10+5*lvl+.55*lvl*lvl)*(q.exp||1)),gold:Math.round((3+lvl*3.1)*(q.gold||1)),size:T.boy*(q.boy||1)/2.4,aggro:T.yay?13:T.patron?14:10,count:0,zx:SKO,zz:SK_START.z,zr:20,skill:T.yetenek,sMult:T.carp,sCd:T.yay?9:8,respawn:14,color:q.renk||'#ffffff',passive:!T.patron};
  KD_HYD_TIP.set(id,tip);YELKOR_STARTERS[id]=d;DEF.monsters[id]={...d,starterId:id};CFG.monsters[id]={...d,starterId:id};ZMAT[id]='frost'};
 for(const [no,name,,model] of SK_MOBS){if(!model)continue;const lvl=skSv(no),tip=model.slice(4),k=SK_ROL[no]||1,reis=k>=1.8,x=1+(k-1)*.95;ekle('sk_'+no,tip,lvl,name,{hp:k,atk:reis?1.2:k<1?.95:1,exp:x,gold:x});if(KD_HYD_OFKE.includes(tip))ekle('sk_'+no+'f',tip,lvl,'Öfkeli '+name,{hp:2*k,atk:1.35,hiz:1.12,exp:2.2*x,gold:2.2*x,boy:1.17,renk:'#ff6a4a'})}
 for(const [tip,lvl] of SK_PATRON)ekle('sk_'+tip,tip,lvl,KD_HYD[tip].ad,{hp:6,atk:1.5,exp:26,gold:40});kdPatronYer()}
{const _h=huntSafe;huntSafe=function(b,x,z){return x>1150?walkable(x,z)&&!skInCity(x-SKO,z):_h(b,x,z)}}
// Kor Taşları: koruyucusunun gerçek modeli olan taşlar açılır (25 ve 30). Diğer üç alan haritada hazır, taş konmaz.
function skStones(){const shapes=['s1','s3','s2','s2','s4'],hp=[14200,17600,28000,35000,42000],guard=['sk_26','sk_30','sk_32','sk_40','sk_42'];SK_STONES.forEach(([no,name,zone,color],i)=>{const lvl=skSv(no),cs=SK_CAMPS.filter(c=>c.zone===zone),c=cs[Math.floor(cs.length/2)];if(!c)return;let p=null;for(let k=0;k<160&&!p;k++){const a=k*2.4,r=12+Math.floor(k/12)*1.7,x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;if(skClearAt(x,z,1)&&SK_SLOTS.every(s=>Math.hypot(s.pos[0]-SKO-x,s.pos[1]-z)>4))p=[x,z]}if(!p)return;SK_STONES[i].pos=p;if(!guard[i])return;
  const type='kor'+(i<2?6+i:10+i),sh=shapes[i];if(ents.some(e=>e.korKey===type))return;SEALDEF[type]={...SEALDEF[sh],name,lvl};CFG.stones[type]={...CFG.stones[sh],name,lvl,hp:hp[i],guard:guard[i],color,respawn:150,count:1,gCount:3,waves:3,zx:p[0]+SKO,zz:p[1],zr:0,skill:'Kor Dalgası',sDmg:lvl*3,def:lvl,exp:lvl*52,gold:lvl*20};const e=spawnStone(type);e.korKey=type;e.x=p[0]+SKO;e.z=p[1];e.obj.position.set(e.x,gY(e.x,e.z),e.z);SK_STONES[i].on=true})}
const SK_CANLI=64;let skNobetSon=skNobet();let skHuntT=0;function skHunt(dt){kdHydAkis(dt);skHuntT-=dt;if(skHuntT>0)return;kdPatronKoy();skHuntT=.25;if(skNobet()!==skNobetSon){skNobetSon=skNobet();for(const x of SK_SLOTS)if(!x.ent)skSlotTazele(x);if(skHere())log('Gülçan’da kamplar el değiştirdi. Yeni düşmanlar geldi.','#f0c27a')}const yak=[];let act=0;for(const s of SK_SLOTS){const d=Math.hypot(s.pos[0]-P.x,s.pos[1]-P.z);if(s.ent){if(d>150&&(s.ent.state!=='chase'||d2(s.ent)>100))releaseHuntSlot(s);else act++}if(d<118)yak.push([d,s])}
  // En yakın slotlar önce doldurulur; sınır dolunca uzaktaki boştaki yaratık yerini yakındakine bırakır.
  yak.sort((a,b)=>a[0]-b[0]);let n=0;for(const [d,s] of yak){if(n>=2)break;if(s.ent||s.readyAt>now)continue;skSlotTazele(s);if(!STARTER_MODELS.has(s.type))continue;if(act>=SK_CANLI){let u=null;for(let i=yak.length-1;i>=0;i--){const q=yak[i];if(q[0]<d+22||q[0]<62)break;const e=q[1].ent;if(e&&!e.dead&&e.state==='idle'&&e!==target){u=q[1];break}}if(!u)break;releaseHuntSlot(u);act--}if(spawnHuntSlot(s)){n++;act++}}}
/* ---------------- çimen ---------------- */
let skTuft=null;function skTuftGeo(){const p=[],c=[],n=[],ix=[];let s=77;const r=(a,b)=>{s=s*16807%2147483647;return a+s/2147483647*(b-a)};for(let k=0;k<10;k++){const a=r(0,6.28),R=Math.sqrt(r(0,1))*.46,ox=Math.cos(a)*R,oz=Math.sin(a)*R,h=r(.24,.62)*(1.1-R*.5),w=r(.012,.021),b=r(0,6.28),be=r(.06,.26),v=p.length/3;for(let j=0;j<=2;j++){const t=j/2,q=w*(1-t*.96);for(const e of [-1,1]){p.push(ox+Math.cos(b)*q*e+Math.sin(b)*be*t*t,h*t,oz+Math.sin(b)*q*e-Math.cos(b)*be*t*t);n.push(Math.sin(b)*.25,.95,-Math.cos(b)*.25);c.push(t,t,t)}if(j<2)ix.push(v+j*2,v+j*2+1,v+j*2+2,v+j*2+1,v+j*2+3,v+j*2+2)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('kt',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);
 const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,side:THREE.DoubleSide,envMapIntensity:.8});m.customProgramCacheKey=()=>'skTuft';m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uT:gUni.uT,uC:gUni.uC,uR:gUni.uR,uSun:skU.uSun,uDay:skU.uDay});sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 kt;uniform float uT,uR;uniform vec3 uC;varying float vT;varying vec3 vWl;').replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 ip=instanceMatrix[3].xyz;float t=kt.x;vT=t;float g=.6+.4*sin(uT*.35+ip.x*.03+ip.z*.02);transformed.x+=(sin(uT*1.5+ip.x*.22+ip.z*.17)*.11+sin(uT*3.3+ip.z*.9)*.025)*t*t*g;transformed.z+=sin(uT*1.2+ip.z*.25)*.07*t*t*g;float d=distance(ip.xz,uC.xz);transformed*=1.-smoothstep(uR*.70,uR*1.04,d);}').replace('#include <project_vertex>','#include <project_vertex>\nvWl=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vT;varying vec3 vWl;uniform vec3 uSun;uniform float uDay;').replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal*=faceDirection;').replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=mix(.40,1.22,vT);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vT*(.10+.55*pow(max(0.,dot(normalize(vWl-cameraPosition),uSun)),3.))*uDay;')};return{g,m:reg(m)}}
{const _b=buildGrassCell;buildGrassCell=function(c){if(c.ix*GCELL<1150)return _b(c);if(!skHgt){c.mesh=false;return}skTuft=skTuft||skTuftGeo();const N=Math.round(Q.grass*3.4),M=[],C=[],m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),s=new THREE.Vector3();let sd=(c.ix*73856093^c.iz*19349663)>>>0;const r=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296};
  for(let t=0;t<N*1.35&&M.length<N;t++){const x=(c.ix+r())*GCELL-SKO,z=(c.iz+r())*GCELL,a=skM(1,x,z),b=skM(2,x,z);if(a[0]>.34||a[1]>.22||a[2]>.42)continue;const y=skGround(x,z),sl=skSlope(x,z);if(sl>.7||y>135||y<skWaterAt(x,z)+.1||skFoot(x,z,.1))continue;const n=fbm(x*.05+13,z*.05-7,2),d=(1-b[0]*.55)*(1-b[1]*.72)*(.45+.9*sm((n-.25)/.4));if(r()>d)continue;e.set((r()-.5)*.2,r()*6.283,(r()-.5)*.2);q.setFromEuler(e);const k=(1.05+r()*.75)*(1-.25*b[1]);m.compose(v.set(x+SKO,y-.03,z),q,s.set(k,k*(.7+n*.8),k));M.push(m.clone());const w=.85+r()*.35,h=fbm(x*.02+3,z*.02,2);C.push(b[1]>.45?[.26*w,.20*w,.10*w]:[(.13+.11*h)*w,(.215+.05*h)*w,(.055+.015*h)*w])}
  if(!M.length){c.mesh=false;return}const im=new THREE.InstancedMesh(skTuft.g,skTuft.m,M.length),col=new THREE.Color();M.forEach((mm,i)=>{im.setMatrixAt(i,mm);im.setColorAt(i,col.setRGB(...C[i]))});im.receiveShadow=true;im.matrixAutoUpdate=false;im.computeBoundingSphere();scene.add(im);c.mesh=im}}
/* ---------------- atmosfer ve kare güncellemesi ---------------- */
const skC=[0,1,2,3,4].map(()=>new THREE.Color()),skFogC=new THREE.Color(0xb7a5b1);let skFogD=.0013;
function skDay(){if(skData.day!=null)return skData.day;const p=kdDayPhase();return sm((Math.sin(p*Math.PI*2)+.18)/1.05)}
function skAtmos(dt){const day=skDay(),[x,z]=skL(),w=id=>skZW(id,x,z),A=skC[0].setRGB(.055,.07,.13),B=skC[1].setRGB(.60,.45,.53),t=skC[2].copy(A).lerp(B,day);const s=w('sis'),l=Math.max(w('tapinak'),w('mezar')*.6),k=w('kale'),bm=w('bambu');
 t.lerp(skC[3].setRGB(.62,.57,.63).multiplyScalar(.15+.85*day),s*.8).lerp(skC[3].setRGB(.27,.21,.36).multiplyScalar(.25+.75*day),l*.75).lerp(skC[3].setRGB(.36,.13,.12).multiplyScalar(.35+.65*day),k*.8).lerp(skC[3].setRGB(.44,.52,.40).multiplyScalar(.15+.85*day),bm*.5);
 const f=Math.min(1,dt*1.6);skFogC.lerp(t,skBase.fresh?1:f);const D=(qk==='low'?.0036:.0029)*(1+s*9+l*3+k*1.6+bm*1.6);skFogD+=(D-skFogD)*(skBase.fresh?1:f);skBase.fresh=false;const W=kdSky.now;scene.fog.color.copy(skFogC).lerp(kdSky.grey.setRGB(.50,.54,.58).multiplyScalar(.22+.78*day),Math.min(.8,W.c*.5+W.f*.6));scene.fog.density=skFogD+.0095*W.f+.0008*W.c;
 const I=2.12*1.95*(.24+.76*day)*(1-.35*l-.35*k-.25*s)*(1-.72*W.c),sc=skC[4].setRGB(1,.755,.53).lerp(skC[3].setRGB(.52,.62,1),1-day);for(const L of csm?csm.lights:[sun]){L.intensity=I;L.color.copy(sc)}skU.uSunC.value.copy(sc);
 scene.backgroundIntensity=(.20+.80*day)*(1-.3*l)*(1-.42*W.c);scene.environmentIntensity=(.44+.36*day)*(1-.2*l)*(1-.16*W.c);renderer.toneMappingExposure=.98;skU.uDay.value=day*.94+.06;skU.uNight.value=.42+1.75*(1-day);
 if(skAnim.petal){const u=skAnim.petal.uniforms,pc=u.uCol.value,kz=w('kizil');pc.setRGB(1,.70,.78).lerp(skC[3].setRGB(.80,.22,.07),kz).lerp(skC[3].setRGB(1,.34,.08),k).lerp(skC[3].setRGB(.62,.72,.24),bm);u.uA.value+=(Math.max(.16,w('gulcan')*.75,w('cayir'),kz*.65,k*.5,bm*.35)-u.uA.value)*f}}
function skSounds(dt){if(!AC)return;const [x,z]=skL();skBellT-=dt;if(skBellT<=0){skBellT=48+Math.random()*25;const b=SK_BLD.find(q=>q[0]==='can'),d=Math.hypot(x-b[1],z-b[2]),v=.16*VOL.sfx*VOL.master*clamp(1-d/520,0,1);if(v>.002)try{const t=AC.currentTime,g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+7);g.connect(AC.destination);for(const [f,a] of [[98,1],[196.8,.55],[271,.34],[392,.2],[533,.12]]){const o=AC.createOscillator(),q=AC.createGain();o.frequency.value=f;q.gain.value=a*.4;o.connect(q);q.connect(g);o.start(t);o.stop(t+7.2)}}catch(_){}}
 if(skAnim.forge){skAnim.ht=(skAnim.ht||2)-dt;const [a,b]=skAnim.anvil,d=Math.hypot(a-x,b-z);if(skAnim.ht<=0&&d<48){skAnim.ht=R(1.6,3);playSnd('metal',a+SKO,b,.7,R(.9,1.05));sparkFx(a+SKO,skGround(a,b)+1.05,b,0xffb050,6)}}}
{const _t=tickAmb;tickAmb=function(dt){if(!skHere()||!AMB.on||!AC)return _t(dt);const [x,z]=skL(),c=skInCity(x,z),r=skRiverNear(x,z),l=skLakeAt(x,z);let w=r?clamp(1-Math.max(0,r.d-r.w)/30,0,1)*.42:0;if(l)w=Math.max(w,.22);for(const F of skAnim.falls||[])w=Math.max(w,clamp(1-Math.hypot(F.x-x,F.z-z)/(F.y0-F.y1>10?150:45),0,1)*(F.y0-F.y1>10?.95:.6));const t={town:c?.30:.10,forest:c?.08:.32,water:w,music:c?.13*VOL.music/.7:0};for(const k in AMB.g){const g=AMB.g[k].gain;g.value+=(t[k]*VOL.master*(k==='music'?1:VOL.sfx)-g.value)*Math.min(1,dt*.8)}}}
{const _p=playSnd;playSnd=function(cat,x,z,v,r){if(/^step_/.test(cat)&&started&&skHere()&&skData.m1){const [a,b]=skL();if(skDeck(a,b)>-1e8)return _p('wood',x,z,(v||1)*.55,1.15);const m=skM(1,a,b);cat=m[1]>.45?'step_stone':'step_grass'}return _p(cat,x,z,v,r)}}
{const _u=update;update=function(dt){_u(dt);if(!started)return;const here=skHere();if(!here){if(skBase.on)skLeave();return}if(!skRoot)return;if(!skBase.on){skEnter();skBase.fresh=true}
  skU.uT.value=now;skU.uCam.value.copy(camera.position);skU.uP.value.set(P.x,P.y+1.3,P.z);skAtmos(dt);skHunt(dt);skSounds(dt);if(skAnim.wheel)skAnim.wheel.rotateX(dt*.42);
  if(skAnim.birds){const o=skTick0;for(let i=0;i<26;i++){const g=i%3,a=now*(.055+.012*g)+i*.23+g*2.1,R=[150,210,120][g]+i*3;o.position.set([0,-150,300][g]+Math.cos(a)*R,[88,130,75][g]+Math.sin(now*.3+i)*4,[230,-60,420][g]+Math.sin(a)*R);o.rotation.set(0,-a,-.25);o.updateMatrix();skAnim.birds.setMatrixAt(i,o.matrix)}skAnim.birds.instanceMatrix.needsUpdate=true}
  for(const l of SK_LAMPS)l.intensity=l.userData.b*(.05+.8*(skU.uNight.value-.42));
  skTick-=dt;const cx=camera.position.x-SKO,cz=camera.position.z,m=Math.hypot(cx-(skAnim.cx??1e9),cz-(skAnim.cz??1e9)),dy=Math.abs(Math.atan2(Math.sin(yaw-skYaw),Math.cos(yaw-skYaw)))+Math.abs(pitch-(skAnim.pt??9))*.7;
  if(skTick<=0||m>5||dy>.10){skTick=.5;skAnim.cx=cx;skAnim.cz=cz;skYaw=yaw;skAnim.pt=pitch;skCull(cx,cz)}
  skSlowT-=dt;if(skSlowT<=0){skSlowT=1;P.skLast=[Math.round(P.x*10)/10,Math.round(P.z*10)/10];for(const n of NPCS)if(n.sk)n.an.c.obj.visible=d2(n)<140;if(sysKind==='sakura'&&!$('#wSys').hidden)skDrawBig()}}}
const skTick0=new THREE.Object3D(),skFr=new THREE.Frustum(),skCamT=new THREE.PerspectiveCamera(),skPm=new THREE.Matrix4();
function skCull(cx,cz){camera.updateMatrixWorld();skCamT.copy(camera);skCamT.fov=Math.min(110,camera.fov+20);skCamT.updateProjectionMatrix();skPm.multiplyMatrices(skCamT.projectionMatrix,camera.matrixWorldInverse).multiply(skRoot.matrixWorld);skFr.setFromProjectionMatrix(skPm);for(const f of SK_FIELDS)f.update(cx,0,cz,skFr);skTerrainLOD(cx,cz)}
// Konum kaydı ve yeniden doğma
{const _e=enterWorld;enterWorld=async function(...a){skWay=null;const r=await _e.apply(this,a);try{const p=P.skLast;if(started&&Array.isArray(p)&&p.every(Number.isFinite)&&navRegion(...p)==='sakura'){await skLoad();const q=walkable(...p)?p:[SKO+SK_START.x,SK_START.z];skArrive(...q,'Sakura · kaldığın yer')}}catch(e){console.warn('Sakura konumu',e)}return r}}
{const _u=update;update=function(dt){_u(dt);if(started&&P.skLast&&navRegion(P.x,P.z)==='yelkor'&&!PAUSED_LD&&!skLoading0())delete P.skLast}}
const skLoading0=()=>skLoading&&!skRoot;
{const _r=revive;revive=function(mode){const s=skHere();const o=_r.apply(this,arguments);if(s&&mode==='town')skArrive(SKO+SK_START.x,SK_START.z,'Tanyeli Meydanı');return o}}
window.__gul={go:async(x,z)=>{skBase.fresh=true;if(!skRoot)await skLoad();skArrive(SKO+x,z,'test');return skHeight(x,z)},day:v=>{skData.day=v},stat:()=>({trees:skData.trees,camps:SK_CAMPS.length,slots:SK_SLOTS.length,load:skData.loadMs,fields:SK_FIELDS.length}),info:()=>JSON.stringify([renderer.info.render,renderer.info.memory]),cam:(x,y,z,tx,ty,tz)=>{camera.position.set(x+SKO,y,z);camera.lookAt(tx+SKO,ty,tz);camera.updateMatrixWorld();skU.uCam.value.copy(camera.position);skCull(x,z);if(csm){csm.update()}renderWorldFrame();renderWorldFrame();return cv.toDataURL('image/jpeg',.88)},h:(x,z)=>skHeight(x,z),npc:()=>NPCS.filter(n=>n.sk).map(n=>n.id+':'+Math.round(n.x-SKO)+','+Math.round(n.z)),reenter:async()=>{save();backToSelect();await enterWorld();return JSON.stringify([Math.round(P.x-SKO),Math.round(P.z),skBase.on,started])},test:()=>{const o={},at=(x,z)=>{P.x=x+SKO;P.z=z};o.sehirGuvenli=inSafe();o.bolge=zoneName();at(-255,545);o.cayirGuvenli=inSafe();o.cayir=zoneName();
 for(const n of NPCS)if(n.sk&&n.svc){P.x=n.x+1;P.z=n.z;o[n.svc]=nearNpc(n.svc);try{closeAll();n.open();o[n.svc]+=' '+($('#wSys').hidden?'kapalı':$('#sysBd').innerText.trim().slice(0,28).replace(/\n/g,' '))}catch(e){o[n.svc]='HATA '+e.message}}closeAll();
 at(-255,545);dead=true;P.gold=5000;revive('town');o.dogus=[Math.round(P.x-SKO),Math.round(P.z),navRegion(P.x,P.z)];const q=findPath(SKO,345,SKO+62,120);o.rota=q&&q.length;
 const hid=skHidden&&skHidden.length;o.gidis=sakuraTravel(SPAWN.x,SPAWN.z,'Yelkor');o.yelkor=[navRegion(P.x,P.z),skRoot.visible,skBase.on,skHidden,hid];o.donus=sakuraTravel(SKO,345,'Sakura');o.sakura=[navRegion(P.x,P.z),skRoot.visible];return JSON.stringify(o)},roads:()=>Object.fromEntries(SK_ROAD_LINES.map(r=>[r.id,r.line.filter(p=>!walkable(p[0]+SKO,p[1])).map(p=>[Math.round(p[0]),Math.round(p[1])])])),bridges:()=>SK_BRIDGES.map(b=>{const o={k:b.kind,r:b.road,x:Math.round(b.x),z:Math.round(b.z),dx:kdR(b.dx,100),dz:kdR(b.dz,100),half:kdR(b.half,10),w:kdR(b.w,10),bad:[]},px=-b.dz,pz=b.dx;for(const s of [-1,0,1]){let L=[];for(let t=-b.half-9;t<=b.half+9;t+=.3){const x=b.x+b.dx*t+px*s,z=b.z+b.dz*t+pz*s;if(!walkable(x+SKO,z))L.push(kdR(t,10))}if(L.length)o.bad.push([s,L.length,L[0],L.at(-1)])}const e=b.half+6,A=[b.x-b.dx*e+SKO,b.z-b.dz*e],B=[b.x+b.dx*e+SKO,b.z+b.dz*e],p=findPath(...A,...B);o.path=p?kdR(p.reduce((a,q)=>[a[0]+Math.hypot(q[0]-a[1],q[1]-a[2]),q[0],q[1]],[0,...A])[0],10)+'/'+kdR(2*e,10):null;o.ends=[-1,1].map(s=>[kdR(skGround(b.x+b.dx*(b.half+.3)*s,b.z+b.dz*(b.half+.3)*s),10),kdR(skDeck(b.x+b.dx*(b.half-.1)*s,b.z+b.dz*(b.half-.1)*s),10),kdR(skHeight(b.x+b.dx*(b.half+4)*s,b.z+b.dz*(b.half+4)*s),10)]);return o}),camps:()=>SK_CAMPS,stones:()=>SK_STONES.map(s=>[s[1],s.pos,!!s.on]),ents:()=>ents.filter(e=>e.x>1150).map(e=>[e.type,Math.round(e.x-SKO),Math.round(e.z),e.hp]),walk:(x,z)=>sakuraWalk(x,z)};
