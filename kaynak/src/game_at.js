/* =================== AT SİSTEMİ (270) ===================
   Sahiplik ve gelişim: P.at {lv, exp, ad, egit, gorev, say}. At Çağırma Madalyonu çantada mnt_at, Kostümler penceresindeki Binek yuvasında P.binek='at' olur (288); seviye madalyonda değil kayıttadır.
   Çağrılan at gerçek bir yoldaştır: koşarak gelir, takip eder, dinlenir. Binince aynı model kullanılır, inince kaybolmaz.
   Durumlar: ahir · geliyor · takip · binili · gidiyor. Biniş ve iniş anındadır, ara hareket oynatılmaz.
   Model kullanıcının Meshy dosyasıdır; eyer, dizgin ve zırhlar tools/at ile üretildi (assets/at). */
const KD_AT={seviye:10,enCok:25,h:1.92};
// Yönetim panelinden değişen değerler CFG.denge.at içindedir.
const kdAtA=()=>kdDn().at??={hiz:42,pay:20,payBinili:25,gerek:30,bedel:5000,yem:150};
const KD_AT_KADEME=[[1,'Acemi At','k1',100],[5,'Eğitimli At','k2',105],[10,'Savaş Atı','k3',110],[15,'Zırhlı Savaş Atı','k4',115],[20,'Kadim Savaş Atı','k5',120],[25,'Efsanevi Savaş Atı','k6',125]];
// Eğitim: at bu seviyeye ancak eğitimle geçer. [seviye, av, taş, patron, malzeme listesi, akçe]
const KD_AT_EGITIM=[[5,20,0,0,{at_yemi:10},10000],[10,0,3,0,{mz_geyik:5},25000],[15,50,0,0,{mz_kurt:5},50000],[20,0,5,1,{at_yemi:20},100000],[25,0,10,3,{at_yemi:30,upstone:10},250000]];
const kdAtKademe=lv=>{let k=0;KD_AT_KADEME.forEach((q,i)=>{if(lv>=q[0])k=i});return k};
const kdAtHizYuzde=lv=>Math.round((1+kdAtA().hiz/100)*KD_AT_KADEME[kdAtKademe(lv)][3]-100);
const kdAtGerek=l=>Math.round(need(Math.min(60,9+Math.round(l*1.7)))*kdAtA().gerek/100);
const kdAtVar=(p=P)=>!!p?.at&&p.at.lv>0;
const kdAtAdTemiz=s=>String(s||'').normalize('NFKC').replace(/[^\p{L}\p{N} '\-]/gu,'').replace(/\s+/g,' ').trim().slice(0,14);
let kdAtLider=()=>false;// lonca sistemi doldurur
const kdAtTakim=(p=P)=>p.at?.k||(kdAtLider()?'kl':KD_AT_KADEME[kdAtKademe(p.at?.lv||1)][2]);// k yalnız ağdaki oyuncuda dolu
MOUNTS.at={n:'Bozkır Atı',model:'at',h:KD_AT.h,lvl:KD_AT.seviye,price:0,seat:1.4,ry:0,get spd(){return kdAtHizYuzde(P?.at?.lv||1)}};
KD_NAL.at=[1,[.105,.125,.235]];
MATDEF.mnt_at={n:'At Çağırma Madalyonu',c:'#ffd27a',d:'Kostümler penceresindeki Binek yuvasına takılır. Yuvada sol tık atını çağırır ya da geri gönderir. Beceri çubuğuna sürükleyebilirsin. Tükenmez, karakterine bağlıdır.',mount:'at',img:'ic_mnt_at.webp',act:'Kuşan',group:'beast'};
MATDEF.at_yemi={n:'At Yemi',c:'#d8b46a',d:'Atının eğitiminde kullanılır. Ahır Ustası Gül satar; otçul hayvanlardan da düşer.',img:'at_yemi.webp'};

/* ---- model ve koşum ---- */
let kdAtModel=null;const kdAtKosum=new Map();let kdAtKoyu=null;
{const old=loadChar;loadChar=function(id){if(id!=='at')return old(id);
 if(!kdAtModel){kdAtModel=(async()=>{const g=await kdLoadAsset('assets/at/at.glb');
   // Dörtnal klibi gerçek adım hızına çekilir; oyunun hız aralığında ayak kaymasın.
   for(const c of g.animations){const k=c.name==='run'?.80:1;if(k!==1){for(const t of c.tracks)t.times=t.times.map(v=>v*k);c.duration*=k}}
   if(typeof buildCharLOD==='function')await buildCharLOD(g.scene);return g})();kdAtModel.catch(()=>{kdAtModel=null})}
 return kdAtModel}}
function kdAtKosumYukle(k){
 if(!kdAtKosum.has(k)){const p=(async()=>{const [g,koyu]=await Promise.all([kdLoadAsset('assets/at/'+k+'.glb'),k==='kl'?kdAtKoyuDoku():null]);if(typeof buildCharLOD==='function')await buildCharLOD(g.scene);return {g,koyu}})();kdAtKosum.set(k,p);p.catch(()=>kdAtKosum.delete(k))}
 return kdAtKosum.get(k)}
function kdAtKoyuDoku(){return kdAtKoyu??=texL.loadAsync('assets/at/koyu.webp').then(t=>{t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(ANISO,8);return t}).catch(e=>{kdAtKoyu=null;throw e})}
// Koşum, atın kendi iskeletine kemik adıyla bağlanır; atın ters bağ matrisleri kullanılır.
async function kdAtGiydir(m,k){
 if(!m||m.kdTakim===k)return;m.kdTakim=k;let y;try{y=await kdAtKosumYukle(k)}catch(e){console.warn('At koşumu',k,e);if(m.kdTakim===k)m.kdTakim=null;return}
 if(m.kdTakim!==k||m.kdBitti)return;let at=null;m.obj.traverse(o=>{if(!at&&o.isSkinnedMesh&&!o.userData.kdKosum)at=o});if(!at)return;
 kdAtSoy(m);const ad=new Map(at.skeleton.bones.map((b,i)=>[b.name,i])),hips=ad.get('hips')??0;
 y.g.scene.traverse(o=>{if(!o.isSkinnedMesh)return;const L=o.skeleton.bones.map(b=>ad.get(b.name)??hips),mat=reg(o.material.clone()),n=new THREE.SkinnedMesh(o.geometry,mat);mat.envMapIntensity=1.15;
  n.name='kd_kosum';n.userData.kdKosum=true;n.userData.lod=o.userData.lod;n.castShadow=Q.shadow!=='none';n.receiveShadow=true;n.frustumCulled=false;n.position.copy(at.position);n.quaternion.copy(at.quaternion);n.scale.copy(at.scale);
  at.parent.add(n);n.bind(new THREE.Skeleton(L.map(i=>at.skeleton.bones[i]),L.map(i=>at.skeleton.boneInverses[i].clone())),at.bindMatrix);n.normalizeSkinWeights?.();(m.kdKosum??=[]).push(n)});
 const A=Array.isArray(at.material)?at.material[0]:at.material;m.kdRenk??=A.map;A.map=y.koyu||m.kdRenk}
function kdAtSoy(m){for(const n of m.kdKosum||[]){n.removeFromParent();n.skeleton.dispose();const i=typeof csmMats!=='undefined'?csmMats.indexOf(n.material):-1;if(i>=0)csmMats.splice(i,1);if(typeof csm!=='undefined')csm?.shaders?.delete(n.material);n.material.dispose()}m.kdKosum=[]}
const KD_MOUNT_PROFILES_AT={bone:'spine2',dz:-.12,side:.42,drop:.82,fore:.05,probe:.09};
{const o=kdMountBuild;kdMountBuild=function(ch,id,D){if(id!=='at')return o(ch,id,D);const m=o(ch,'at',{...D,rig:undefined});m.profile={...m.profile,...KD_MOUNT_PROFILES_AT,height:m.profile.height};m.kdEyer=.062;m.egim=0;kdAtGiydir(m,kdAtTakim());return m}}
{const o=kdMountDispose;kdMountDispose=function(m){if(m){m.kdBitti=true;if(m.id==='at')kdAtSoy(m)}return o(m)}}
// Eyer kalınlığı kadar yukarı oturt; yokuşta gövde eğilir; uzak atta düşük ayrıntı.
const kdAtY=(x,z)=>gY(x,z);
{const o=kdMountTick;kdMountTick=function(m,dt,x,y,z,yaw,speed,fast,time,D){
 if(m.id!=='at')return o.apply(this,arguments);if(m.kdOlum)kdAtPozGeri(m);m.obj.rotation.order='YXZ';if(m.kdOlum){dt*=Math.max(.02,1-m.kdOlum.t*.6);yaw=m.kdOlum.yaw}else if(!(speed>.16)&&m.motion<.06)dt*=.45;// dururken yavaş nefes
 o(m,dt,x,y,z,yaw,speed,fast,time,D);kdAtEgim(m,x,z,yaw,dt);if(m.kdOlum)kdAtOlumPoz(m,m.kdOlum,x,z,yaw)}}
{const o=kdMountReadSeat;kdMountReadSeat=function(m){const r=o(m);if(m.kdEyer)r.p.y+=m.kdEyer;return r}}
function kdAtEgim(m,x,z,yaw,dt){const f=1.15,a=kdAtY(x+Math.sin(yaw)*f,z+Math.cos(yaw)*f),b=kdAtY(x-Math.sin(yaw)*f,z-Math.cos(yaw)*f),h=Math.abs(a-b)<2.2?-Math.atan2(a-b,2*f):0;m.egim+=(Math.max(-.34,Math.min(.34,h))-m.egim)*(1-Math.exp(-Math.min(.1,dt)*6));m.obj.rotation.x=m.egim;m.obj.position.y+=Math.max(-.35,Math.min(.35,((a+b)/2-kdAtY(x,z))*.35))-kdAtSus(m)}
// Dörtnal klibinde havada kalma süresi abartılıdır; yarısı geri alınır.
const kdAtSus=m=>{const a=m.an.cur;if(m.kdBk||!a||a.getClip().name!=='run')return 0;const u=a.time/a.getClip().duration*2%1;return .13*a.getEffectiveWeight()*Math.sin(Math.PI*u)**1.4};


/* ---- yoldaş: yerdeki atın hareketi. Sahip kendi oyuncun ya da ağdaki başka biri olabilir. ---- */
class KdAt{
 constructor(sahip,takim){this.s=sahip;this.takim=takim;this.m=null;this.x=0;this.z=0;this.yaw=0;this.hiz=0;this.durum='geliyor';this.t=0;this.yol=null;this.yolT=0;this.takil=0;this.ey=null;this.eyT=R(16,28);this.nal=0;this.bas=0;this.basH=0;this.solma=1}
 async kur(x,z,yaw){this.x=x;this.z=z;this.yaw=yaw;const g=await loadChar('at');if(this.bitti)return false;const c=makeChar(g,KD_AT.h,m=>reg(m.clone()));this.m=kdMountBuild(c,'at',MOUNTS.at);if(this.takim())kdAtGiydir(this.m,this.takim());scene.add(this.m.obj);this.ciz(0);return true}
 birak(){this.bitti=true;if(this.m&&this.m!==mount){kdMountDispose(this.m);this.m=null}}
 // hedefe kademeli hız ve hıza bağlı dönüş yarıçapıyla yürür; dönünce yer değiştirmeden ayak hareketi oynar
 git(tx,tz,hizH,dt,dur=.35){
  let gx=tx,gz=tz;const d=Math.hypot(tx-this.x,tz-this.z);if(d<dur){this.hiz=Math.max(0,this.hiz-dt*12);return this.ilerle(dt,true)}
  this.yolT-=dt;if(this.yolT<=0){this.yolT=.8;this.yol=losOk(this.x,this.z,tx,tz)?null:findPath(this.x,this.z,tx,tz)}
  if(this.yol?.length){while(this.yol.length>1&&Math.hypot(this.yol[0][0]-this.x,this.yol[0][1]-this.z)<1.1)this.yol.shift();[gx,gz]=this.yol[0]}
  const w=Math.atan2(gx-this.x,gz-this.z),f=Math.atan2(Math.sin(w-this.yaw),Math.cos(w-this.yaw)),k=Math.abs(f);
  if(k>1.15&&this.hiz<1.6){this.hiz=Math.max(0,this.hiz-dt*8);this.don=Math.sign(f);this.yaw+=Math.sign(f)*Math.min(k,2.5*dt);return this.ilerle(dt)}
  this.don=0;const h=Math.min(hizH*(k>.8?.45:1),Math.max(1.3,d*2.2));this.hiz+=Math.max(-14*dt,Math.min(9*dt,h-this.hiz));this.yaw+=Math.sign(f)*Math.min(k,(this.hiz>5?2.6:3.4)*dt);this.ilerle(dt)}
 ilerle(dt,durdu){
  if(durdu)this.don=0;const v=this.hiz*dt;if(v>1e-4){const nx=this.x+Math.sin(this.yaw)*v,nz=this.z+Math.cos(this.yaw)*v;if(walkable(nx,nz)||!walkable(this.x,this.z)){this.x=nx;this.z=nz;this.takil=0}else if(walkable(nx,this.z)){this.x=nx;this.takil+=dt*.5}else if(walkable(this.x,nz)){this.z=nz;this.takil+=dt*.5}else{this.takil+=dt;this.hiz*=.5;this.yolT=0}}}
 bakin(x,z,dt,hiz=1.7){const w=Math.atan2(x-this.x,z-this.z),f=Math.atan2(Math.sin(w-this.yaw),Math.cos(w-this.yaw));if(Math.abs(f)<.12){this.don=0;return true}this.don=Math.sign(f);this.yaw+=Math.sign(f)*Math.min(Math.abs(f),hiz*dt);return false}
 // sakin bekleme: 24-48 saniyede bir küçük bir davranış; arada yalnız yavaş nefes
 dinlen(dt){
  const s=this.s,d=Math.hypot(s.x-this.x,s.z-this.z);this.eyT-=dt;
  if(this.eyT<=0&&!this.ey){const L=['bas','bas','idle1','bak','homur'].filter(k=>k!==this.sonEy),k_=L[RI(0,L.length-1)];this.sonEy=k_;this.ey={k:k_,t:0};// aynı davranış art arda gelmez
  if(this.ey.k==='adim'){const f=s.face,yan=R(1.6,3.2),ge=R(-.6,2.6),x=s.x-Math.sin(f)*ge-Math.cos(f)*yan,z=s.z-Math.cos(f)*ge+Math.sin(f)*yan;if(walkable(x,z)&&losOk(this.x,this.z,x,z)){this.ey.x=x;this.ey.z=z}else this.ey.k='bas'}if(this.ey.k==='homur')playSnd('at_homur',this.x,this.z,.30,R(.95,1.06),s.ben?null:P)}
  const e=this.ey;this.basH=0;if(!e){this.hiz=Math.max(0,this.hiz-dt*10);this.don=0;return}
  e.t+=dt;let bitti=false;
  if(e.k==='adim'){this.git(e.x,e.z,1.7,dt,.4);bitti=e.t>4||Math.hypot(e.x-this.x,e.z-this.z)<.5}
  else{this.hiz=Math.max(0,this.hiz-dt*10);this.don=0;if(e.k==='bak')bitti=this.bakin(s.x,s.z,dt)||e.t>4;else if(e.k==='bas'){this.basH=1;bitti=e.t>4.6}else bitti=e.t>4.1}
  if(bitti){this.ey=null;this.eyT=R(24,48)}}
 takipEt(dt){
  const s=this.s,d=Math.hypot(s.x-this.x,s.z-this.z),fx=Math.sin(s.face),fz=Math.cos(s.face),savas=s.savas?.();
  if(savas){const a=Math.atan2(this.x-savas.x,this.z-savas.z),x=savas.x+Math.sin(a)*9,z=savas.z+Math.cos(a)*9;if(Math.hypot(this.x-savas.x,this.z-savas.z)<7.5&&walkable(x,z)){this.ey=null;this.git(x,z,6,dt,.6);return}if(d<16){this.gid=false;this.hiz=Math.max(0,this.hiz-dt*10);const w=Math.atan2(s.x-this.x,s.z-this.z)-this.yaw;if(this.don||Math.abs(Math.atan2(Math.sin(w),Math.cos(w)))>1.2)this.bakin(s.x,s.z,dt);return}}// savaşta her adıma dönmez
  // oyuncunun sağ arkası; pet solda durur
  const ge=this.m?.kdBk?.d.ara||1,tx=s.x-fx*1.9*ge-fz*1.75*ge,tz=s.z-fz*1.9*ge+fx*1.75*ge,uz=s.moving?this.gid?Math.hypot(tx-this.x,tz-this.z)>1.2:d>6.5:d>(this.gid?5.5:9);// sahibi durunca yakındaysa olduğu yerde kalır
  if(uz){this.gid=true;this.ey=null;const v=d<6&&!s.hizli?2.3:d<15?Math.max(6.5,(s.hiz||0)*1.15):Math.max(10.5,(s.hiz||0)*1.45);this.git(tx,tz,v,dt,.7)}else{if(this.gid){this.gid=false;this.eyT=Math.max(this.eyT,R(14,24))}this.dinlen(dt)}
  this.uzakT=d>25?(this.uzakT||0)+dt:0}
 ciz(dt){
  const m=this.m;if(!m)return;const uzak=Math.hypot(camera.position.x-this.x,camera.position.z-this.z);m.obj.visible=uzak<150;if(!m.obj.visible)return;
  const A=m.an.c.acts,kos=this.hiz>4.1,yuru=this.hiz>.22,ad=kos?'run':yuru?'walk':this.don?(this.don>0?'turnL':'turnR'):this.ey?.k==='idle1'?'idle1':'idle',hz=kos?Math.max(.74,Math.min(1.36,this.hiz/8.4)):yuru?Math.max(.62,Math.min(1.5,this.hiz/2.15)):ad==='idle'?.45:ad==='idle1'?.7:1;
  const b=m.kdBoyun??=['neck_02','neck1','neck2','head'].map(n=>m.obj.getObjectByName(n)).filter(Boolean).map(b=>({b,q:b.quaternion.clone()}));if(m.kdEgik){for(const v of b)v.b.quaternion.copy(v.q);m.kdEgik=false}
  m.an.loop(A[ad]?ad:'idle',hz,dt);this.birik=(this.birik||0)+dt;const adim=uzak<45?1:uzak<90?2:4;if(frameN%adim===0||!dt){m.an.update(this.birik);this.birik=0}
  this.bas+=((this.basH&&!yuru?1:0)-this.bas)*(1-Math.exp(-dt*1.9));
  if(this.bas>.01){const e=this.bas*(.9+.1*Math.sin(now*1.3)),X=KD_AT_V.set(1,0,0);for(const [i,v] of b.entries()){v.q.copy(v.b.quaternion);v.b.quaternion.multiply(KD_AT_Q.setFromAxisAngle(X,e*[.34,.34,.30,-.10][i]))}m.kdEgik=true}
  m.obj.rotation.order='YXZ';m.obj.position.set(this.x,kdAtY(this.x,this.z),this.z);m.obj.rotation.set(m.egim,this.yaw,0);kdAtEgim(m,this.x,this.z,this.yaw,dt||.1);
  if(yuru&&uzak<55){this.nal-=dt;if(this.nal<=0){this.n=(this.n||0)+1;this.nal=kos?[.105,.125,.215][this.n%3]:.29;playSnd(navRegion(this.x,this.z)==='kule'||navRegion(this.x,this.z)==='yelkor'&&inSafe()?'nal_tas':'nal_ot',this.x,this.z,kos?.30:.17,R(.95,1.05));if(kos&&this.n%3===0&&uzak<30&&typeof kdTozFx==='function')kdTozFx(this.x-Math.sin(this.yaw),kdAtY(this.x,this.z)+.05,this.z-Math.cos(this.yaw),4,.55,.30)}}}
}
const KD_AT_V=new THREE.Vector3(),KD_AT_Q=new THREE.Quaternion();
// Kameranın arkasında, yürünebilir ve oyuncuya yolu açık bir nokta
function kdAtDogus(x,z,r0=9,r1=13,gizli=true){
 const a0=gizli?Math.atan2(camera.position.x-x,camera.position.z-z):R(0,6.28);
 for(const r of [r0,r1,r0*.8,6,4.5])for(let i=0;i<14;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*.45,px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r;if(walkable(px,pz)&&(losOk(px,pz,x,z)||r>5&&findPath(px,pz,x,z)))return [px,pz]}
 const q=navNearest(x+2,z,8);return q||[x,z]}

/* ---- kendi atın ---- */
let AT=null,kdAtIslik=0,kdAtNo=0;
const kdAtSahip={ben:true,get x(){return P.x},get z(){return P.z},get face(){return face},get moving(){return moving},get hiz(){return CFG.player.walk*(1+(S?.mspd||0)/100)},get hizli(){return moving&&!(keys.ShiftLeft||keys.ShiftRight)},
 savas(){let y=null,q=11;for(const e of ents)if(!e.dead&&e.state==='chase'){const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<q){q=d;y=e}}if(!y&&target&&!target.dead&&target.kind!=='npc'&&now-(kdAtVurus||-99)<4)y=target;return y}};
let kdAtVurus=-99;
const kdAtYasak=()=>DGS.on?'Zindanda at çağrılamaz.':typeof znOn!=='undefined'&&znOn||navRegion(P.x,P.z)==='zindan'?'Zindanda at çağrılamaz.':'';
function kdAtUyar(t){if(throttle('at'+t,1.4))log(t,'#ffbd84')}
async function kdAtCagir(){
 if(!started||dead||!kdAtVar())return false;if(AT){if(AT.durum!=='gidiyor'||!AT.m)return false;AT.durum='geliyor';AT.t=0;AT.yol=null;AT.yolT=0;AT.cagri=now;kdAtTazele();return true}const y=kdAtYasak();if(y){kdAtUyar(y);return false}if(mount){kdAtUyar('Önce bineğinden in.');return false}
 const no=++kdAtNo,a=AT=new KdAt(kdAtSahip,()=>kdAtTakim());a.cagri=now;kdAtIslik=.95;playSnd('at_islik',undefined,undefined,.55,R(.97,1.03));later(.75,()=>{if(AT===a)playSnd('at_kisne',P.x+Math.sin(yaw)*9,P.z+Math.cos(yaw)*9,.42,R(.97,1.04))});
 const [x,z]=kdAtDogus(P.x,P.z);try{if(!await a.kur(x,z,Math.atan2(P.x-x,P.z-z)))return false}catch(e){console.warn('At',e);if(AT===a)AT=null;log('At modeli yüklenemedi. Bağlantını kontrol edip tekrar dene.','#ff8a70');return false}
 if(no!==kdAtNo||AT!==a){a.birak();return false}a.durum='geliyor';a.t=0;kdAtTazele();return true}
function kdAtGonder(sessiz){
 const a=AT;if(!a)return false;if(mount&&mount===a.m){kdAtUyar('Önce atından in. Ctrl+G');return false}if(a.durum==='gidiyor')return false;
 if(!a.m||sessiz){AT=null;kdAtNo++;a.birak();kdAtTazele();return true}
 a.durum='gidiyor';a.t=0;const q=Math.atan2(a.x-P.x,a.z-P.z);a.hedef=null;for(const d of [0,.6,-.6,1.2,-1.2,2.2,-2.2]){const x=a.x+Math.sin(q+d)*11,z=a.z+Math.cos(q+d)*11;if(walkable(x,z)&&losOk(a.x,a.z,x,z)){a.hedef=[x,z];break}}
 log(kdAtAd()+' ahıra dönüyor.','#c9b48a');kdAtTazele();return true}
const kdAtAd=()=>P.at?.ad||'Atın';
// Madalyon: çağır ya da geri gönder. Kullanınca tükenmez.
function kdAtMadalyon(){if(!started||dead||PAUSED)return;if(!kdAtVar()){kdAtUyar('Henüz bir atın yok. Ahır Ustası Gül ile konuş.');return}if(!AT||AT.durum==='gidiyor')kdAtCagir();else if(now-(AT.cagri??-99)>(AT.durum==='geliyor'?12:3))kdAtGonder()}// çift ya da erken tıklama yeni çağrılan atı geri göndermez
// Ctrl+G
function kdAtTus(){
 if(!started||dead||PAUSED)return;if(mount&&mount===AT?.m){kdAtInis();return}
 if(!AT||AT.durum==='gidiyor'){if(P.binek==='at')kdAtCagir();else kdAtUyar('Önce At Çağırma Madalyonunu Kostümler penceresindeki Binek yuvasına tak.');return}
 if(!AT.m)return;kdAtBin()}
{const o=kdBinekTusu,son=function(){if(mount&&mount===AT?.m||!mount&&kdAtVar()&&(AT||!MOUNTS[P.binek]||P.binek==='at')){kdAtTus();return}return o()};kdBinekTusu=son;mountSoon=son}
{const o=kdMountCall;kdMountCall=function(id){if(id==='at'&&P.binek==='at'){kdAtMadalyon();return}return o(id)}}// yuvadaysa çağırır, çantadaysa kuşanır
// Anında biner: at oyuncunun olduğu yere geçer.
function kdAtBin(){
 const a=AT;if(!a?.m||mount||dead)return;a.x=P.x;a.z=P.z;a.yaw=face;a.hiz=0;a.ey=null;a.basH=a.bas=0;a.durum='binili';kdPetPuff(P.x,P.y,P.z,0xffc56a,1,1.5);
 mSeq++;mount=a.m;P.ride='at';lastPX=P.x;lastPZ=P.z;me.an.lock=0;calc();playSnd('at_homur',undefined,undefined,.26,1.02);kdAtTazele();save()}
// Anında iner: at olduğu yerde kalır, oyuncu hemen yanında durur.
function kdAtInis(){
 const a=AT;if(!a?.m||mount!==a.m)return;const yw=me.obj.rotation.y,x=P.x,z=P.z;clearMoveState();cancelCmd();a.x=x;a.z=z;a.yaw=yw;
 const kb=a.m.kdBk?.d,g=kb?kb.bocek?1.9:Math.max(1.05,kb.yan+.72):1;for(const r of [g,-g,g*1.5,-g*1.5]){const px=x+Math.cos(yw)*r,pz=z-Math.sin(yw)*r;if(walkable(px,pz)){P.x=px;P.z=pz;P.y=gY(px,pz);break}}
 kdAtAyril(true)}
function kdAtAyril(yerde){// binekten ayır, at yaşamaya devam eder
 const a=AT;mSeq++;mount=null;P.ride=null;if(me){kdMountResetRider(me);me.an.lock=0;me.an.loop('idle');me.obj.position.set(P.x,P.y,P.z)}calc();if(a){a.durum='takip';a.hiz=0;a.ey=null;a.eyT=R(14,24);a.yolT=0}if(yerde)save();kdAtTazele()}
// Oyunun başka yerleri bineği indirirse (zindan, ölüm, silme) at yok edilmez
{const o=rideMount;rideMount=async function(id){if(kdAtSahne&&!id)return;if(mount&&mount===AT?.m){if(id==='at')return;AT.x=P.x;AT.z=P.z;AT.yaw=me?.obj.rotation.y||0;kdAtAyril();if(!id)return}if(id==='at'){kdAtTus();return}if(id&&AT)kdAtGonder(true);return o(id)}}
let kdAtSahne=null;// binili ölüm: at şaha kalkar, yıkılır (game_canlilik.js)
{const o=die;die=function(){if(dead)return o.apply(this,arguments);if(AT?.m&&mount===AT.m&&typeof kdAtOlumBasla==='function')kdAtSahne={t:0};const r=o.apply(this,arguments);if(kdAtSahne&&dead)kdAtOlumBasla();else{kdAtSahne=null;if(AT){if(mount===AT.m)kdAtAyril();kdAtGonder(true)}}return r}}
{const o=backToSelect;backToSelect=function(){kdAtSahne=null;if(AT){if(mount===AT.m){mount=null;P.ride=null;if(me)kdMountResetRider(me)}const a=AT;AT=null;kdAtNo++;a.birak()}return o.apply(this,arguments)}}
{const o=basicAttack;basicAttack=function(){kdAtVurus=now;return o.apply(this,arguments)}}

// Islık: sağ el ağza gider, baş hafif kalkar
function kdAtIslikPoz(k){
 if(!me?.obj||mount)return;const o=me.obj,layer=kdRigLayer(me,'kdSeatLayer'),set=(b,q)=>{kdRigSave(layer,b);kdRigSetWorld(b,q)},bas=kdRigBone(o,'Head'),a=kdRigBone(o,'LeftArm'),b=kdRigBone(o,'LeftForeArm'),c=kdRigBone(o,'LeftHand');if(!bas||!a||!b||!c)return;
 o.updateMatrixWorld(true);const q=o.getWorldQuaternion(new THREE.Quaternion()),ag=kdRigPoint(bas).add(new THREE.Vector3(.05,.055,.135).applyQuaternion(q)),w=Math.sin(Math.PI*Math.max(0,Math.min(1,k)))**.55;kdSolveTwoBone(a,b,c,kdRigPoint(c).lerp(ag,w),new THREE.Vector3(.75,-.85,.35).applyQuaternion(q),set)}

/* ---- her kare ---- */
let kdAtBolge='';
function kdAtTik(dt){
 if(!started||!P)return;if(P.lvl>=KD_AT.seviye&&!P.at&&!P.atHaber){P.atHaber=1;log('Artık bir at edinebilirsin. Yelkor’daki Ahır Ustası Gül ile konuş.','#ffd27a')}if(kdAtIslik>0){kdAtIslik-=dt;kdAtIslikPoz(1-Math.max(0,kdAtIslik)/.95)}
 const a=AT;if(a?.durum==='olu'){kdAtOlumTik(a,dt);return}if(!a){kdAtBolge='';return}const br=navRegion(P.x,P.z);if(kdAtYasak()){if(mount===a.m)kdAtAyril();kdAtGonder(true);log(kdAtAd()+' zindana giremez, ahıra döndü.','#c9b48a');return}
 if(!a.m)return;if(a.m.kdTakim!==kdAtTakim())kdAtGiydir(a.m,kdAtTakim());
 if(mount===a.m){a.x=P.x;a.z=P.z;a.yaw=me.obj.rotation.y;a.durum='binili';return}
 a.t+=dt;const d=Math.hypot(P.x-a.x,P.z-a.z);
 if(navRegion(a.x,a.z)!==br){const [x,z]=kdAtDogus(P.x,P.z);a.x=x;a.z=z;a.yaw=Math.atan2(P.x-x,P.z-z);a.hiz=0;a.yol=null;if(a.durum!=='gidiyor')a.durum='geliyor'}
 if(a.durum==='gidiyor'){if(a.hedef)a.git(...a.hedef,a.t>.9?6.2:2.4,dt,.5);if(a.t>2.6||!a.hedef||Math.hypot(a.hedef[0]-a.x,a.hedef[1]-a.z)<.9){const g=a;AT=null;kdAtNo++;g.birak();kdAtTazele();return}}
 else if(a.durum==='geliyor'){a.git(P.x-Math.sin(face)*.6-Math.cos(face)*1.9,P.z-Math.cos(face)*.6+Math.sin(face)*1.9,d>3.6?Math.max(8.6,d*1.1):2.4,dt,.6);if(d<2.6||a.t>7){a.durum='takip';a.eyT=R(12,22);a.ey={k:'bak',t:0}}}
 else{a.durum='takip';a.takipEt(dt);if((a.uzakT>3.5||d>46||a.takil>2.5&&d>8)){const g=KD_AT_V.set(a.x,kdAtY(a.x,a.z)+1,a.z).project(camera),gor=g.z<1&&Math.abs(g.x)<1.1&&Math.abs(g.y)<1.1;if(!gor||d>60){const [x,z]=kdAtDogus(P.x,P.z,12,15);a.x=x;a.z=z;a.yaw=Math.atan2(P.x-x,P.z-z);a.hiz=6;a.uzakT=0;a.takil=0;a.yol=null}}}
 if(a.durum!==kdAtSonDurum){kdAtSonDurum=a.durum;kdAtTazele()}
 a.ciz(dt)}
let kdAtSonDurum='';
{const o=update;update=function(dt){
 const r=o.apply(this,arguments);try{kdAtTik(dt)}catch(x){if(throttle('athata',20))console.warn('At',x)}return r}}

/* ---- gelişim ---- */
function kdAtTavan(p=P){const d=p.at;for(const e of KD_AT_EGITIM)if(d.lv<e[0]&&!d.egit?.[e[0]])return e[0]-1;return KD_AT.enCok}
function kdAtKazan(x){
 const d=P.at;if(!kdAtVar()||dead||!(x>0)||d.lv>=KD_AT.enCok)return;const bin=mount&&mount===AT?.m;if(!bin&&!(AT?.m&&Math.hypot(AT.x-P.x,AT.z-P.z)<30))return;
 d.exp+=Math.round(x*(bin?kdAtA().payBinili:kdAtA().pay)/100);let art=0;const tv=kdAtTavan();while(d.lv<tv&&d.exp>=kdAtGerek(d.lv)){d.exp-=kdAtGerek(d.lv);d.lv++;art++}
 if(d.lv>=tv&&d.exp>=kdAtGerek(d.lv)){d.exp=kdAtGerek(d.lv);if(!d.haber){d.haber=1;log(kdAtAd()+' yeni eğitime hazır. Ahır Ustası Gül ile konuş.','#ffd27a')}}
 if(art){log(kdAtAd()+' seviye '+d.lv+' oldu.','#ffd27a');playSnd('at_kisne',AT?.x,AT?.z,.34,1.03);calc();save();kdAtTazele()}}
{const o=kill;kill=function(e){const g0=P.exp,l0=P.lvl;const r=o.apply(this,arguments);if(!kdReplay){let x=P.lvl===l0?P.exp-g0:P.exp+need(l0)-g0;kdAtKazan(x);kdAtSay(e)}return r}}
// Görev sürerken aranan diş daha sık düşer.
{const o=kdGanimetSatir;kdGanimetSatir=function(e){const L=o(e),g=P.at?.gorev;if(g&&!g.bitti&&(P.mats.mz_domuz||0)<3)for(const r of L)if(r.id==='mz_domuz')r.ch=Math.max(r.ch,30);return L}}
// Görev ve eğitim sayaçları
const kdAtDuser=(t,id)=>kdMalzOf(t).some(q=>q[0]===id);
function kdAtSay(e){
 const d=P.at;if(!d)return;const g=d.gorev;let de=false;
 if(g&&!g.bitti&&e.kind==='mob'){if(kdAtDuser(e.type,'mz_domuz')&&g.domuz<10){g.domuz++;de=true}if(kdAtDuser(e.type,'mz_tilki')&&g.tilki<5){g.tilki++;de=true}if(de)log('Bozkırın Yol Arkadaşı · '+(g.domuz<10?'Yaban domuzu '+g.domuz+'/10':'')+(g.domuz<10&&g.tilki<5?' · ':'')+(g.tilki<5?'Kızıl tilki '+g.tilki+'/5':g.domuz<10?'':'Avlar tamam, Ahır Ustası Gül’e dön.'),'#f1cf91')}
 const E=kdAtEgitim();if(E&&d.say){if(e.kind==='stone')d.say.tas=Math.min(E[2],(d.say.tas||0)+1);else if(e.kind==='boss'||e.chief)d.say.patron=Math.min(E[3],(d.say.patron||0)+1);else if(Math.abs(P.lvl-cfgOf(e).lvl)<=10)d.say.av=Math.min(E[1],(d.say.av||0)+1)}
 // At yemi otçullardan düşer; yalnız işine yarayacaksa
 if(e.kind==='mob'&&(g&&!g.bitti&&(P.mats.at_yemi||0)<5||E)&&/geyik|manda|koc|okuz|tavsan/i.test(e.type+' '+(cfgOf(e).name||''))&&Math.random()<.22)spawnDrop({kind:'mat',id:'at_yemi',q:1},e.x+R(-1,1),e.z+R(-1,1));
 if(de&&!$('#wSys').hidden&&sysKind==='stable')renderSysBody()}
const kdAtEgitim=(p=P)=>kdAtVar(p)?KD_AT_EGITIM.find(e=>p.at.lv<e[0])||null:null;
const kdAtEgitimAcik=()=>{const e=kdAtEgitim();return !!e&&P.at.lv===e[0]-1&&P.at.exp>=kdAtGerek(P.at.lv)};
function kdAtGorevBasla(){if(P.lvl<KD_AT.seviye||kdAtVar()||P.at?.gorev)return;P.at={lv:0,exp:0,ad:'',gorev:{domuz:0,tilki:0}};log('Görev alındı: Bozkırın Yol Arkadaşı','#f3d36a');save();renderSysBody()}
const kdAtGorevTamam=()=>{const g=P.at?.gorev;return !!g&&g.domuz>=10&&g.tilki>=5&&(P.mats.mz_domuz||0)>=3&&(P.mats.at_yemi||0)>=5&&P.gold>=kdAtA().bedel};
function kdAtVer(lv=1){// sahiplik: karakter başına bir kez, madalyon bir tane
 const g=P.at?.gorev;P.at={lv,exp:0,ad:P.at?.ad||'',egit:Object.fromEntries(KD_AT_EGITIM.filter(e=>lv>=e[0]).map(e=>[e[0],1])),say:{},gorev:{...(g||{}),bitti:1}};kdAtMadalyonVer();calc();save()}
const kdAtMadalyonVar=()=>P.binek==='at'||(P.mats?.mnt_at||0)>0||(P.depotStacks?.mats?.mnt_at||0)>0;
function kdAtMadalyonVer(){if(!kdAtVar()||kdAtMadalyonVar())return false;P.mats.mnt_at=1;refreshWins();return true}
// Yeni madalyon: ne olduğu ve nasıl kullanıldığı bir kez pencerede gösterilir.
function kdAtMadalyonTanit(){kdBilgi('<div class="kd-sonuc iyi"><div class="slot big shine">'+kdMatIcon('mnt_at')+'</div><p class="kd-sor-iyi">At Çağırma Madalyonu çantanda.</p><p>Sağ tıkla, Kostümler penceresindeki Binek yuvasına takılsın; atın hemen gelir. Yuvada sol tık atını çağırır ya da geri gönderir. Çubuğa sürükleyip tuşla da çağırabilirsin.</p><p>Ctrl+G ile bin ve in.</p></div>','Yeni eşya','dar iyi')}
function kdAtGorevBitir(){
 if(!kdAtGorevTamam()||kdAtVar())return;P.mats.mz_domuz-=3;P.mats.at_yemi-=5;P.gold-=kdAtA().bedel;kdAtVer(1);banner('Bozkırın Yol Arkadaşı');sfx.lvl();log('Artık bir atın var! Madalyonu Kostümler penceresindeki Binek yuvasına tak. Ctrl+G ile bin.','#ffd27a');closeAll();kdAtMadalyonTanit();later(.8,()=>kdAtCagir())}
function kdAtEgit(){
 const E=kdAtEgitim(),d=P.at,s=d?.say||{};if(!E||!kdAtEgitimAcik()||(s.av||0)<E[1]||(s.tas||0)<E[2]||(s.patron||0)<E[3]||P.gold<E[5]||Object.entries(E[4]).some(([k,n])=>(P.mats[k]||0)<n))return;
 for(const [k,n] of Object.entries(E[4]))P.mats[k]-=n;P.gold-=E[5];d.egit={...d.egit,[E[0]]:1};d.say={};d.haber=0;d.exp=0;d.lv=E[0];banner(KD_AT_KADEME[kdAtKademe(d.lv)][1]);sfx.lvl();log(kdAtAd()+' eğitimini tamamladı: '+KD_AT_KADEME[kdAtKademe(d.lv)][1],'#ffd27a');calc();save();kdAtTazele();renderSysBody()}
{const o=migrateP;migrateP=function(){const r=o.apply(this,arguments);const d=P.at;if(d){d.lv=Math.max(0,Math.min(KD_AT.enCok,d.lv|0));d.exp=Math.max(0,+d.exp||0);d.ad=kdAtAdTemiz(d.ad);d.egit??={};d.say??={};for(const e of KD_AT_EGITIM)if(d.lv>=e[0])d.egit[e[0]]=1;
  if(d.lv>0&&!P.atYuva){P.atYuva=1;if(!P.binek&&P.mats.mnt_at>0)P.binek='at'}if(P.binek==='at')delete P.mats.mnt_at;else if((P.mats.mnt_at|0)>1)P.mats.mnt_at=1;if(!(d.lv>0)){delete P.mats.mnt_at;if(P.binek==='at')P.binek=null}}else{delete P.mats.mnt_at;if(P.binek==='at')P.binek=null}P.ride=null;return r}}
/* Madalyon karaktere bağlıdır: satılmaz, verilmez, atılmaz, silinmez. */
const kdAtBagli=t=>t?.id==='mnt_at';
{const o=kdTasiTeklif;kdTasiTeklif=function(t,q){if(kdAtBagli(t)){log('At Çağırma Madalyonu karakterine bağlıdır, verilemez.','#ffbd84');return false}return o(t,q)}}
{const o=kdTasiDus;kdTasiDus=function(t,q){if(kdAtBagli(t)){log('At Çağırma Madalyonu yere bırakılamaz.','#ffbd84');return false}return o(t,q)}}
{const o=kdTasiSil;kdTasiSil=function(t,q){if(kdAtBagli(t)){log('At Çağırma Madalyonu silinemez.','#ffbd84');return false}return o(t,q)}}
{const o=kdBinekBirak;kdBinekBirak=function(t){if(kdAtBagli(t)){log('At Çağırma Madalyonu karakterine bağlıdır, atılamaz.','#ffbd84');return}return o(t)}}
// Madalyon Binek yuvasına takılır. Çıkarılınca oyuncu iner, at ahıra döner; çanta doluysa hiçbir şey değişmez.
{const o=kdBinekKusan;kdBinekKusan=function(id){const r=o(id);if(r&&id!=='at'&&AT){if(mount&&mount===AT.m)kdAtInis();kdAtGonder(true)}if(r&&id==='at'){kdAtTazele();kdAtCagir()}return r}}
{const o=kdBinekCikar;kdBinekCikar=function(h){if(P.binek!=='at')return o(h);if(dead)return false;if(!kdMountOwn('at')&&!kdCantaBos())return o(h);if(mount&&mount===AT?.m)kdAtInis();const r=o(h);if(r&&AT)kdAtGonder();return r}}
{const o=enterWorld;enterWorld=async function(){const r=await o.apply(this,arguments);if(started&&P?.atTanit&&kdAtVar()){delete P.atTanit;kdAtMadalyonTanit();save()}return r}}
document.addEventListener('dblclick',e=>{const b=e.target.closest?.('#wInv [data-binek="at"]');if(b)e.stopImmediatePropagation()},true);
/* Eski binekler dükkânda satılmaz; sahip olunanlar çantada kullanılmaya devam eder. */
{const o=kdCatalog;kdCatalog=function(...a){const g=o.apply(this,a);g.mounts=[];return g}}
{const o=kdMountBuy;kdMountBuy=function(){log('Binek satışı kapandı. Ahır Ustası Gül’den kendi atını kazanabilirsin.','#ffbd84');return false}}

/* ---- pencereler ---- */
const kdAtCubuk=(v,n)=>'<div class="kd-at-cubuk"><i style="width:'+Math.min(100,v/Math.max(1,n)*100).toFixed(1)+'%"></i><span>'+fmt(Math.floor(v))+' / '+fmt(n)+'</span></div>';
const kdAtKosul=(ad,v,n,ikon='')=>'<li class="'+(v>=n?'tamam':'')+'">'+(ikon?'<i>'+ikon+'</i>':'')+'<span>'+ad+'</span><b>'+fmt(Math.min(v,n))+' / '+fmt(n)+'</b></li>';
const kdAtDurumAd=()=>!AT?'Ahırda':mount===AT.m?'Üzerindesin':{geliyor:'Geliyor',gidiyor:'Ahıra dönüyor'}[AT.durum]||'Yanında';
function kdAtOzet(){
 const d=P.at,k=kdAtKademe(d.lv),L=kdAtLider(),E=kdAtEgitim(),bin=mount&&mount===AT?.m;
 const y=[['Eyer',d.lv>=25||L?'İşlemeli savaş eyeri':d.lv>=5?'Yüksek kaşlı eyer':'Sade deri eyer'],['Dizgin',L||d.lv>=25?'Altın gemli dizgin':'Deri dizgin'],['Zırh',L?'Lider zırhı':['Yok','Deri göğüslük','Alınlık ve göğüslük','Çelik tam zırh','Çelik zırh ve kadim örtü','Altın işlemeli zırh'][k]],['Nal',d.lv>=15?'Çelik nal':'Demir nal']];
 return '<div class="kd-at-ust"><canvas id="kdAtCv" width="760" height="360" aria-label="At önizlemesi"></canvas><div class="kd-at-ad"><label>Adı <input id="kdAtAdi" maxlength="14" value="'+esc(d.ad||'')+'" placeholder="Ad ver"></label><b>'+(L?'Lonca Liderinin Atı':KD_AT_KADEME[k][1])+'</b><span>Seviye '+d.lv+' / '+KD_AT.enCok+'</span></div></div>'+
 (d.lv<KD_AT.enCok?kdAtCubuk(d.exp,kdAtGerek(d.lv)):'<div class="kd-at-cubuk"><i style="width:100%"></i><span>En yüksek seviye</span></div>')+
 '<div class="kd-at-bilgi"><span>Hareket hızı <b>+%'+kdAtHizYuzde(d.lv)+'</b></span><span>Durum <b>'+kdAtDurumAd()+'</b></span></div><div class="kd-at-yuva">'+y.map(([a,b])=>'<div><small>'+a+'</small><b>'+b+'</b></div>').join('')+'</div>'+
 '<p class="note">'+(E?kdAtEgitimAcik()?'Yeni eğitime hazır: Ahır Ustası Gül ile konuş.':'Sıradaki eğitim: Sv. '+E[0]+' · '+KD_AT_KADEME[kdAtKademe(E[0])][1]:'Atın bütün eğitimlerini tamamladı.')+'</p>'+
 '<div class="mrow"><button class="mb" data-atim="cagir" '+(AT?'disabled':'')+'>Çağır</button><button class="mb" data-atim="bin" '+(!AT||bin||AT.durum==='gidiyor'?'disabled':'')+'>Ata bin</button><button class="mb" data-atim="in" '+(!bin?'disabled':'')+'>Attan in</button><button class="mb" data-atim="gonder" '+(!AT||bin||AT.durum==='gidiyor'?'disabled':'')+'>Geri gönder</button></div><p class="note">Binek yuvasına sol tık: çağır, geri gönder · Ctrl+G: çağır, bin, in</p>'}
let kdAtSekme='at';
{const o=renderSysBody;renderSysBody=function(){
 if(sysKind!=='stable'&&sysKind!=='atim')return o.apply(this,arguments);if($('#wSys').hidden)return;const B=$('#sysBd'),seyis=sysKind==='stable';$('#sysT').textContent=seyis?'Ahır Ustası Gül':'Atım';let h='';
 if(!kdAtVar()){const g=P.at?.gorev;h='<div class="kd-at-gorev"><h4>Bozkırın Yol Arkadaşı</h4><p>Yelkor’un yolları uzun, savaşları çetindir. Bir savaşçının en sadık dostu atıdır. Önce onun güvenini kazanmayı öğrenmelisin.</p>'+
  (!seyis?'<p class="note">Atını Yelkor’daki Ahır Ustası Gül’den kazanabilirsin.</p>':P.lvl<KD_AT.seviye?'<p class="note">Bu görev '+KD_AT.seviye+'. seviyede açılır.</p>':!g?'<button class="mb big" data-atim="gorev">Görevi al</button>':'<ul class="kd-at-liste">'+kdAtKosul('Yaban domuzu avla',g.domuz,10)+kdAtKosul('Kızıl tilki avla',g.tilki,5)+kdAtKosul('Yaban Domuzu Dişi',P.mats.mz_domuz||0,3,kdMatIcon('mz_domuz'))+kdAtKosul('At Yemi',P.mats.at_yemi||0,5,kdMatIcon('at_yemi'))+kdAtKosul('Eğitim bedeli (akçe)',P.gold,kdAtA().bedel,KD_AKCE_SIM)+'</ul><div class="mrow"><button class="mb" data-atim="harita">Domuzları haritada göster</button><button class="mb" data-atim="yem" '+(P.gold<kdAtA().yem?'disabled':'')+'>At Yemi al · '+kdAtA().yem+' akçe</button></div><button class="mb big" data-atim="bitir" '+(kdAtGorevTamam()?'':'disabled')+'>Atını al</button>')+'</div>'}
 else{
  if(seyis)h='<div class="k-seg kd-at-sek">'+[['at','Atım'],['egitim','Eğitim']].map(([k,n])=>'<button class="k-btn '+(kdAtSekme===k?'on':'')+'" data-at-sek="'+k+'">'+n+'</button>').join('')+'</div>';
  if(seyis&&kdAtSekme==='egitim'){const E=kdAtEgitim(),s=P.at.say||{};
   h+='<div class="kd-at-gorev">'+(E?'<h4>Sıradaki kademe: '+KD_AT_KADEME[kdAtKademe(E[0])][1]+'</h4>'+(kdAtEgitimAcik()?'':'<p class="note">Önce atın Sv. '+(E[0]-1)+' olup tecrübesini doldurmalı. Aşağıdakileri şimdiden biriktirebilirsin.</p>')+'<ul class="kd-at-liste">'+kdAtKosul('At tecrübesi',P.at.lv<E[0]-1?0:P.at.exp,kdAtGerek(E[0]-1))+(E[1]?kdAtKosul('Seviyene uygun yaratık avla',s.av||0,E[1]):'')+(E[2]?kdAtKosul('Kor Taşı kır',s.tas||0,E[2]):'')+(E[3]?kdAtKosul('Patron yen',s.patron||0,E[3]):'')+Object.entries(E[4]).map(([k,n])=>kdAtKosul(MATDEF[k].n,P.mats[k]||0,n,kdMatIcon(k))).join('')+kdAtKosul('Akçe',P.gold,E[5],KD_AKCE_SIM)+'</ul><div class="mrow"><button class="mb" data-atim="yem" '+(P.gold<kdAtA().yem?'disabled':'')+'>At Yemi al · '+kdAtA().yem+' akçe</button></div><button class="mb big" data-atim="egit" '+(kdAtEgitimHazir()?'':'disabled')+'>Eğitimi tamamla</button>':'<h4>Eğitim tamam</h4><p>Atın bütün eğitimlerini bitirdi.</p>')+'</div>'}
  else h+=kdAtOzet();
  if(seyis&&!kdAtMadalyonVar())h+='<button class="mb big" data-atim="madalyon">At Çağırma Madalyonunu geri al</button>'}
 const sy=B.scrollTop;B.innerHTML='<div class="kd-at">'+h+'</div>';B.scrollTop=sy;kdAtOnizle()}}
const kdAtEgitimHazir=()=>{const E=kdAtEgitim(),s=P.at?.say||{};return !!E&&kdAtEgitimAcik()&&(s.av||0)>=E[1]&&(s.tas||0)>=E[2]&&(s.patron||0)>=E[3]&&P.gold>=E[5]&&Object.entries(E[4]).every(([k,n])=>(P.mats[k]||0)>=n)};
function kdAtTazele(){if($('#wSys').hidden||!['stable','atim'].includes(sysKind))return;if(document.activeElement?.id==='kdAtAdi')return;renderSysBody()}
document.addEventListener('click',e=>{const b=e.target.closest?.('#wSys [data-atim],#wSys [data-at-sek]');if(!b||b.disabled||!started||dead)return;const k=b.dataset.atim;
 if(b.dataset.atSek){kdAtSekme=b.dataset.atSek;renderSysBody();return}
 if(k==='cagir')kdAtCagir();else if(k==='bin'||k==='in'){closeAll();kdAtTus()}else if(k==='gonder')kdAtGonder();
 else if(sysKind==='stable'){if(k==='gorev')kdAtGorevBasla();else if(k==='bitir')kdAtGorevBitir();else if(k==='egit')kdAtEgit();else if(k==='madalyon'){if(kdAtMadalyonVer()){log('At Çağırma Madalyonun yeniden sende.','#ffd27a');save();renderSysBody()}}
  else if(k==='harita')kdMalzHarita('mz_domuz');else if(k==='yem'&&P.gold>=kdAtA().yem){P.gold-=kdAtA().yem;P.mats.at_yemi=(P.mats.at_yemi||0)+1;tone(880,.05,'sine',.03);save();renderSysBody();updHud()}}});
document.addEventListener('change',e=>{if(e.target.id!=='kdAtAdi'||!kdAtVar())return;const a=kdAtAdTemiz(e.target.value);P.at.ad=a;e.target.value=a;save();log(a?'Atının adı artık '+a+'.':'Atının adı kaldırıldı.','#ffd27a')});
document.addEventListener('keydown',e=>{if(e.target.id==='kdAtAdi'){e.stopPropagation();if(e.key==='Enter')e.target.blur()}},true);
{const o=kdStackTip;kdStackTip=function(st){
 if(st.id!=='mnt_at')return o(st);const d=P.at||{lv:1,exp:0},k=kdAtKademe(d.lv);
 return '<div class="kd-tip"><div class="ti-ad" style="color:#ffd27a">At Çağırma Madalyonu</div>'+kdTipRow(esc(d.ad||'Adsız at'),'acik')+kdTipRow('Seviye '+d.lv+' · '+KD_AT_KADEME[k][1],'efs')+kdTipRow('Tecrübe: '+fmt(Math.floor(d.exp))+' / '+fmt(kdAtGerek(d.lv)),'gri')+kdTipRow('Hareket Hızı: +%'+kdAtHizYuzde(d.lv),'efs')+kdTipRow('Durum: '+kdAtDurumAd(),'gri')+(st.kusanili?kdTipRow(AT?'Sol tık: Atı geri gönder':'Sol tık: Atını çağır','sol')+kdTipRow('Sağ tık: Madalyonu çıkar','sol'):kdTipRow('Sağ tık: Binek yuvasına tak','sol'))+kdTipRow('Ctrl+G: Ata bin / Attan in','sol')+kdTipRow('Karaktere bağlı · satılamaz, verilemez','kir')+'</div>'}}

/* ---- 3B önizleme ---- */
const KD_AT_TON=Uint8Array.from({length:256},(_,i)=>Math.round(255*Math.pow(i/255,1.4)));
let kdAtOn=null;
async function kdAtOnizle(){
 const cv2=document.getElementById('kdAtCv');if(!cv2){kdAtOnBirak();return}const k=kdAtTakim();if(kdAtOn){kdAtOn.cv=cv2;if(kdAtOn.k!==k){kdAtOn.k=k;kdAtGiydir(kdAtOn.m,k)}return}
 const o=kdAtOn={cv:cv2,k,yaw:.75};try{const g=await loadChar('at');if(kdAtOn!==o)return;const c=makeChar(g,KD_AT.h,m=>m.clone());o.sc=new THREE.Scene();o.sc.environment=scene.environment;o.sc.environmentIntensity=.95;const a=new THREE.DirectionalLight(0xfff0d8,3.6),b=new THREE.DirectionalLight(0xb8c8e8,1.5);a.position.set(3,4,4);b.position.set(-4,3,-3);o.sc.add(a,b);o.m=kdMountBuild(c,'at',MOUNTS.at);o.sc.add(o.m.obj);o.m.obj.traverse(q=>{q.castShadow=false});o.cam=new THREE.PerspectiveCamera(22,760/360,.1,50);o.rt=new THREE.WebGLRenderTarget(760,360,{samples:4});o.rt.texture.colorSpace=THREE.SRGBColorSpace;o.t=0}catch(e){console.warn('At önizleme',e);if(kdAtOn===o)kdAtOn=null}}
function kdAtOnBirak(){const o=kdAtOn;if(!o)return;kdAtOn=null;if(o.m)kdMountDispose(o.m);o.rt?.dispose()}
{let don=null;document.addEventListener('pointerdown',e=>{if(e.target.id==='kdAtCv')don=e.clientX});addEventListener('pointerup',()=>don=null);addEventListener('pointermove',e=>{if(don!==null&&kdAtOn){kdAtOn.yaw+=(e.clientX-don)*.011;don=e.clientX;kdAtOn.el=1}})}
{let bek=0;const o=update;update=function(dt){const r=o.apply(this,arguments),q=kdAtOn;if(!q)return r;if($('#wSys').hidden||!q.cv?.isConnected){kdAtOnBirak();return r}
 if(!q.m)return r;bek+=dt;if(bek<1/30)return r;const d=bek;bek=0;if(!q.el)q.yaw+=d*.22;q.m.an.loop('idle',1,d);q.m.an.update(d);q.m.obj.rotation.set(0,q.yaw,0);q.cam.position.set(0,1.9,7.3);q.cam.lookAt(0,1.24,0);
 const eski=renderer.getRenderTarget(),cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha(),sh=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(q.rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(q.sc,q.cam);const W=760,H=360,F=q.buf??=new Uint8Array(W*H*4);renderer.readRenderTargetPixels(q.rt,0,0,W,H,F);renderer.setRenderTarget(eski);renderer.setClearColor(cc,ca);renderer.shadowMap.autoUpdate=sh;
 const x=q.cv.getContext('2d'),I=q.im??=x.createImageData(W,H);for(let j=0;j<H;j++)I.data.set(F.subarray((H-1-j)*W*4,(H-j)*W*4),j*W*4);for(let i=0;i<I.data.length;i++)if((i&3)!==3)I.data[i]=KD_AT_TON[I.data[i]];x.putImageData(I,0,0);return r}}

/* ---- ağ: binilen ya da yanında gezen at karşı oyuncuda da görünür ---- */
{const o=kdLook;kdLook=function(){const l=o.apply(this,arguments);if(kdAtVar()&&(AT||mount===AT?.m))l.at={k:kdAtTakim(),y:AT&&mount!==AT.m&&AT.m&&AT.durum!=='gidiyor'?1:0};return l}}
{const o=kdSetLook;kdSetLook=function(p,l){o(p,l);const a=l.at;p.at=a&&typeof a==='object'&&/^k[1-6l]$/.test(a.k)?{lv:1,k:a.k,y:a.y?1:0}:null}}
{const o=kdPeerMove;kdPeerMove=function(a,dt){const r=o.apply(this,arguments);if(r&&a.p)try{kdAtPeer(a,dt)}catch(e){if(throttle('atpeer',20))console.warn('Karşı at',e)}return r}}
function kdAtPeer(a,dt){
 const k=a.p.at,m=a.ctx?.[7];if(m?.id==='at'&&k&&m.kdTakim!==k.k)kdAtGiydir(m,k.k);
 if(!k?.y||m){if(a.atY){a.atY.birak();a.atY=null}return}
 if(!a.atY){const s=a.atS={get x(){return a.p.x},get z(){return a.p.z},get face(){return a.ctx[20]},get moving(){return a.ctx[19]},hiz:9,get hizli(){return a.ctx[19]}},f=s.face,y=a.atY=new KdAt(s,()=>a.p.at?.k||'k1');y.durum='takip';const q=navNearest(a.p.x-Math.cos(f)*1.6,a.p.z+Math.sin(f)*1.6,6)||[a.p.x,a.p.z];y.kur(q[0],q[1],f).catch(()=>{a.atY=null});return}
 const y=a.atY;if(!y.m)return;if(y.m.kdTakim!==k.k)kdAtGiydir(y.m,k.k);const d=Math.hypot(y.x-a.p.x,y.z-a.p.z);if(d>40){y.x=a.p.x+2;y.z=a.p.z+2;y.yol=null}y.takipEt(dt);y.ciz(dt)}
{const o=kdRemovePeer;kdRemovePeer=function(id){const a=kdPeers.get(id);if(a?.atY){a.atY.birak();a.atY=null}return o.apply(this,arguments)}}

/* ---- ahır, tuş ve yönetim ---- */
KD_DP_SEKME.push(['at','At Sistemi']);
KD_DP_B.at=()=>{const a=kdAtA();return '<p class="note">At seviyesi yalnız hareket hızını ve koşumu değiştirir; saldırı hızına etkisi yoktur.</p>'+kdDpSat([['Temel hareket hızı %','denge.at.hiz',a.hiz],['At yanındayken tecrübe payı %','denge.at.pay',a.pay,1],['Binerken tecrübe payı %','denge.at.payBinili',a.payBinili,1],['Gereken tecrübe %','denge.at.gerek',a.gerek],['Görev bedeli (akçe)','denge.at.bedel',a.bedel],['At Yemi fiyatı (akçe)','denge.at.yem',a.yem]])+
 kdDpTab(['Kademe','At seviyesi','Hareket hızı'],KD_AT_KADEME.map(k=>[k[1],k[0],'+%'+kdAtHizYuzde(k[0])]))+'<h4>Kendi atım</h4><p class="note">'+(kdAtVar()?'Seviye '+P.at.lv+' · '+KD_AT_KADEME[kdAtKademe(P.at.lv)][1]:'Bu karakterin atı yok.')+'</p><div class="ag">'+KD_AT_KADEME.map(k=>'<button class="mb sm" data-at-adm="'+k[0]+'">Sv. '+k[0]+' yap</button>').join('')+'</div>'};
document.addEventListener('click',e=>{const b=e.target.closest?.('#admBd [data-at-adm]');if(!b||!kdDpHak()||!started)return;const ad=P.at?.ad;kdAtVer(+b.dataset.atAdm);P.at.ad=ad||'';admLog('At seviyesi: '+P.at.lv);log('Atın Sv. '+P.at.lv+' yapıldı.','#9fd0ff');renderAdm()});
KD_STABLE_SPOTS.at=[0,3];
addEventListener('keydown',e=>{if(e.code!=='KeyH'||e.ctrlKey||e.altKey||e.metaKey||e.repeat||typing(e)||!started||PAUSED)return;e.preventDefault();if(!$('#wSys').hidden&&sysKind==='atim')$('#wSys').hidden=true;else openSys('atim')});
/* Yönetim paneli > Oyuncular: atın seviyesi. İşlem öteki verme işlemleri gibi imzalıdır ve oyuncunun kendi bilgisayarında uygulanır.
   Sayı: atı o seviyeye getirir · {art:n}: üstüne ekler. Atı olmayana at ve madalyon da verilir; atın adı korunur. */
KD_GIVE.at=v=>{const c=kdAtVar()?P.at.lv:0,art=v&&typeof v==='object';if(art&&c>=KD_AT.enCok)return 'At zaten en yüksek seviyede: '+c;const lv=art?Math.min(KD_AT.enCok,c+kdInt(v.art,1,KD_AT.enCok)):kdInt(v,1,KD_AT.enCok);
 kdAtVer(lv);kdAtTazele();return (c?'At seviyesi '+lv:'At ve madalyon, at seviyesi '+lv)+' · '+KD_AT_KADEME[kdAtKademe(lv)][1]};
kdDraft.at=10;
{const o=kdLook;kdLook=function(){const l=o.apply(this,arguments);l.atLv=kdAtVar()?P.at.lv:0;return l}}
const kdAtAdmLv=k=>{if(k==='ben')return kdAtVar()?P.at.lv:0;const v=kdFast.get(k)?.look?.atLv;return Number.isInteger(v)&&v>=0&&v<=KD_AT.enCok?v:null};
{const o=kdPlayersTab;kdPlayersTab=function(){const h=o.apply(this,arguments),i=h.indexOf('<div class="kd-ar"><span>Akçe</span>');if(i<0)return h;const lv=kdAtAdmLv(kdPick);
 return h.slice(0,i)+'<div class="kd-ar"><span>At seviyesi</span><input type="number" min="1" max="'+KD_AT.enCok+'" value="'+kdDraft.at+'" data-pd="at"><button class="k-btn" data-at-pl="yap">Yap</button><button class="k-btn" data-at-pl="art"'+(lv===KD_AT.enCok?' disabled':'')+'>+1 Seviye</button><small>'+(lv===null?'':lv?'Şu an: '+lv+' · '+KD_AT_KADEME[kdAtKademe(lv)][1]:'Atı yok; verince atı da olur')+'</small></div>'+h.slice(i)}}
// Yeni seviye karşıdan gelince satır tazelenir; yazı yazılan kutu bozulmaz.
const kdAtAdmTazele=()=>{if(tab==='players'&&!$('#wAdm').hidden&&!typing({target:document.activeElement}))renderAdm()};
document.addEventListener('click',e=>{const b=e.target.closest?.('#admBd [data-at-pl]');if(!b||b.disabled||!staffCan('players')||!started)return;const n=kdOnline().find(x=>x[0]===kdPick)?.[1]||'Oyuncu';
 kdAdminDo(kdPick,'at',b.dataset.atPl==='art'?{art:1}:kdInt(kdDraft.at,1,KD_AT.enCok),n).then(()=>kdAtAdmTazele())});
{const o=kdNet.on.ga;kdNet.on.ga=function(m){const r=o.apply(this,arguments);setTimeout(kdAtAdmTazele,900);setTimeout(kdAtAdmTazele,2600);return r}}
window.__at={ver:lv=>{kdAtVer(lv||1);return P.at},cagir:kdAtCagir,gonder:kdAtGonder,tus:kdAtTus,dur:()=>AT?{d:AT.durum,x:+AT.x.toFixed(2),z:+AT.z.toFixed(2),yaw:+AT.yaw.toFixed(2),hiz:+AT.hiz.toFixed(2),ey:AT.ey?.k,klip:AT.m?.an.cur?.getClip().name,takim:AT.m?.kdTakim,parca:AT.m?.kdKosum?.length,binili:!!mount&&mount===AT.m}:null,lider:v=>{kdAtLider=()=>v},takim:lv=>{P.at.lv=lv;calc()},kazan:kdAtKazan,at:()=>AT,P:()=>P};
