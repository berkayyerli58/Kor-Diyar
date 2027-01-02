/* =================== KOR KULESİ: katlar, görevler, geçiş, ışık, harita ===================
   Zindan Bekçisi Kaya'nın kulesi. Dokuz kat; her katın işi, yaratığı ve patronu ayrıdır. Yalnız bulunulan kat bellektedir.
   Aynı kattaki herkes aynı kattadır: yaratık ve patron canı ortak odadan, görev durumu küçük bildirimlerle eşitlenir. */
let kuOn=false,kuKat=0,kuYukleniyor=false,KUG=null,kuSaveT=0,kuHuntT=0,kuSimsekT=4,kuSonMsj=null;
const KU_SLOT={},kuHere=()=>P.x>5500&&navRegion(P.x,P.z)==='kule',kuL=()=>[P.x-kuX(kuKat),P.z],kuOf=x=>Math.round((x-KUO)/KU_ARA)+1;
const KU_BAS=KU_R-4.5,kuPZ=k=>k===9?-25:-20,kuG=()=>{const L=KU_GOREV[kuKat].asama;return L[KUG.ev]||L[0]},kuSinir=(e,o)=>{e.kuTavan=Math.ceil(e.maxhp*o)}; // giriş yeri, patronun yeri, süren aşama, tek vuruş sınırı
const kuP=()=>P.kule||={fetih:0};
{const _r=navRegion;navRegion=function(x,z){if(x>5500){const k=kuOf(x);return k>=1&&k<=KU_KAT_SAYI&&Math.abs(z)<=KU_R+3&&Math.abs(x-kuX(k))<=KU_R+3?'kule':''}return _r(x,z)}}
{const _h=H;H=function(x,z){return x>5500?0:_h(x,z)}}
{const _w=walkable;walkable=function(x,z){if(!(x>5500))return _w(x,z);if(!kuKat||kuOf(x)!==kuKat||!KU_KAT[kuKat])return false;return kuWalk(kuKat,x-kuX(kuKat),z)&&!kuTasEngel(x,z)}}
{const _h=huntSafe;huntSafe=function(b,x,z){return x>5500?walkable(x,z):_h(b,x,z)}}
{const _s=inSafe;inSafe=function(){return kuHere()?false:_s()}}
{const _z=zoneName;zoneName=function(){return kuHere()?'Kor Kulesi · '+kuKat+'. Kat · '+KU_KATLAR[kuKat][0]:_z()}}
const kuTaslar=()=>KU_SLOT[kuKat]?.filter(s=>s.type==='ku_tas')||[],kuTasEngel=(x,z)=>{for(const s of kuTaslar())if(s.ent&&!s.ent.dead&&Math.hypot(x-s.pos[0],z-s.pos[1])<1.5)return true;return false};
// Mühür Taşı yürünmez bir yerdir; vuruşun yolu taşın yüzünde biter, yoksa yakın dövüş ve beceriler taşa hiç işlemez.
function kuTasUc(ax,az,bx,bz){if(!(bx>5500)||!kuOn)return null;for(const s of kuTaslar())if(s.ent&&Math.hypot(bx-s.pos[0],bz-s.pos[1])<.3){const d=Math.hypot(ax-bx,az-bz);return d<=1.65?[ax,az]:[bx+(ax-bx)/d*1.65,bz+(az-bz)/d*1.65]}return null}
{const m=moveOk;moveOk=function(ax,az,bx,bz){const u=kuTasUc(ax,az,bx,bz);return u?m(ax,az,...u):m(ax,az,bx,bz)};const l=losOk;losOk=function(ax,az,bx,bz){const u=kuTasUc(ax,az,bx,bz);return u?l(ax,az,...u):l(ax,az,bx,bz)}}
/* ---------------- yaratıkların kaydı ---------------- */
// Uzak görünüm seviyeleri model dosyasındadır (tools/kule/model.py · uzak): her seviyenin kendi köşeleri vardır
async function kuUzak(g,ek){let o=null;g.scene.traverse(q=>{if(q.isSkinnedMesh)o=q});if(!o||!ek.uzak)return;const G=o.geometry,al=i=>g.parser.getDependency('accessor',i);if(!G.boundingSphere)G.computeBoundingSphere();LODG.set(G,[G,...await Promise.all(ek.uzak.map(async q=>{const y=new THREE.BufferGeometry(),A=await Promise.all(q.map(al));['position','normal','uv','skinIndex','skinWeight'].forEach((k,i)=>y.setAttribute(k,A[i]));y.setIndex(A[5]);y.boundingBox=G.boundingBox;y.boundingSphere=G.boundingSphere;y.userData={...G.userData,kdLOD:true};return y}))])}
// Bırakılan resim hemen silinir: yükleyicinin önbelleği resmi elinde tuttuğundan çöp toplayıcı bunu yapamaz.
const kuDokuSil=m=>{for(const q of['map','normalMap','roughnessMap','aoMap','metalnessMap','emissiveMap']){const t=m[q];if(t){t.dispose();t.image?.close?.()}}};
async function kuModel(t){const tip='ku_'+t;if(STARTER_MODELS.has(tip))return;const tas=t==='tas',T=KU_TUR[t],k=tas||!T[2]?kuKat:T[1],K=KU_KATLAR[k],pat=!!T?.[2],lvl=pat?K[2]:K[1];
 const g0=await kdLoadAsset('assets/kule/'+t+'.glb',{profile:'native',fresh:true});let ek={};g0.scene.traverse(o=>{if(o.userData?.kule)ek=o.userData.kule});ek=g0.userData?.kule||g0.scene.userData?.kule||ek;
 g0.scene.updateMatrixWorld(true);let boy=ek.boy||2;const hedef=tas?4.1:T[3],size=tas?1.5:T[4],olc=hedef/boy/size,sar=new THREE.Group();g0.scene.scale.multiplyScalar(olc);sar.add(g0.scene);
 const klip=g0.animations;for(const c of klip){const kl=ek.klip?.[c.name];c.userData={kdAnimal:true,kdMove:kl,...(/^atk|^ozel/.test(c.name)?{kdHit:c.duration*(/^yer/.test(kl)?.52:kl==='dalis'?.64:.43)}:{})}}
 if(tas)for(const a of['walk','run'])klip.push(Object.assign(klip.find(c=>c.name==='idle').clone(),{name:a}));
 sar.traverse(o=>{if(o.isMesh&&!tas)o.material.color?.setScalar(.80);if(o.isMesh)for(const q of['map','normalMap','roughnessMap','aoMap','metalnessMap','emissiveMap'])znBoy(o.material[q])});await kuUzak(g0,ek);
 const gd=q=>(ek.gait?.[q]||(q==='walk'?1:2.5))*olc/2.4;
 STARTER_MODELS.set(tip,{scene:sar,animations:klip,userData:{kdMeshyAnimal:true,kdSpider:true,kdKule:true,kdH:hedef/size,kdSpan:Math.max(.5,(ek.en||.7)*olc),kdHareket:{},kdGait:{walk:gd('walk'),run:gd('run')}}});
 const hp=tas?Math.round(kdMobHp(lvl)*KU_TAS_CAN):Math.round(kdMobHp(lvl)*(pat?K[3]:K[4]));
 const d={name:tas?'Mühür Taşı':T[0],model:tip,lvl,band:6,quad:tas||/tazi|cehennem|gezgin|gargoyl|demirdiken|akrep|bocek|kese/.test(t),hp,atk:kdMobAtk(lvl),def:tas?Math.round(kdMobDef(lvl)*.8):kdMobDef(lvl),spd:tas?0:T[5],exp:Math.round((10+5*lvl+.55*lvl*lvl)*(tas?6:pat?k===9?34:12:1.35)),gold:Math.round((3+lvl*3.1)*(tas?4:pat?k===9?40:14:1.2)),size,aggro:pat?90:13,...(pat?{menzil:2.2+size*1.25}:{}),count:0,zx:kuX(k),zz:0,zr:20,skill:'Kor Darbesi',sMult:1.5,sCd:8,respawn:pat||tas?150:30,color:'#8c6a5a',passive:false};
 YELKOR_STARTERS[tip]=d;DEF.monsters[tip]={...d,starterId:tip};CFG.monsters[tip]={...d,starterId:tip};ZMAT[tip]='shade'}
// Bırakılan katın modelleri ekran kartından silinir
function kuModelBirak(t){const tip='ku_'+t,g=STARTER_MODELS.get(tip);if(!g)return;for(const c of HUNT_POOL.get(tip)||[]){c.mixer.stopAllAction();c.mixer.uncacheRoot(c.mixer.getRoot());for(const m of c.mats){const i=csmMats.indexOf(m);if(i>=0)csmMats.splice(i,1);m.dispose()}c.obj.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()})}HUNT_POOL.delete(tip);STARTER_MODELS.delete(tip);g.scene.traverse(o=>{if(!o.isMesh)return;for(const l of LODG.get(o.geometry)||[])l?.dispose?.();o.geometry.dispose();kuDokuSil(o.material);o.material.dispose()})}
const kuKatTur=k=>[...KU_KAT_TUR(k),...(kuPatronlu(k)?[Object.keys(KU_TUR).find(t=>KU_TUR[t][1]===k&&KU_TUR[t][2])]:[]),...(KU_TASN[k]?['tas']:[])];// yalnız bu katta görünecek modeller yüklenir
// Slotlar: beşli gruplar kata eşit dağılır; gruptakiler birbirine 2–3 m yakın durur
function kuSlotlar(k){const ek=kuEk();const L=[],X=kuX(k),pat=Object.keys(KU_TUR).find(t=>KU_TUR[t][1]===k&&KU_TUR[t][2]),P_=[],O=[],nok=(KU_NOKTA[k]||[]).concat(KU_TASY[k]),bos=(x,z,u)=>!(z>KU_R-15&&Math.abs(x)<12)&&kuWalk(k,x,z)&&kuWalk(k,x+u,z)&&kuWalk(k,x-u,z)&&kuWalk(k,x,z+u)&&kuWalk(k,x,z-u)&&!nok.some(p=>Math.hypot(p[0]-x,p[1]-z)<3.0),G=Math.ceil(KU_ADET[k]/KU_SLOT_BOY),yv=v=>Math.round(v*10)/10;
 // grubun beş yeri; sığmazsa grup yer değiştirir
 const bes_=(x,z,a)=>{const B=[];for(let j=0;j<16&&B.length<KU_SLOT_BOY;j++){const b=a+j*2.39996,r=j?1.5+.42*Math.sqrt(j)*1.5:0,q=[yv(x+Math.sin(b)*r),yv(z+Math.cos(b)*r)];if(bos(q[0],q[1],1)&&!B.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<2.15))B.push(q)}return B};
 for(let ara=17;O.length<G&&ara>6;ara-=1.5)for(let i=0;i<420&&O.length<G;i++){const a=i*2.39996+k*1.7,r=9+(KU_R-17)*Math.sqrt((i%53+.5)/53),x=Math.sin(a)*r,z=Math.cos(a)*r;if(O.some(p=>Math.hypot(p[0]-x,p[1]-z)<ara))continue;const B=bes_(x,z,a);if(B.length===KU_SLOT_BOY){O.push([x,z]);P_.push(...B)}}
 // oda yalnız bu sayıyı tanır
 P_.slice(0,KU_ADET[k]).forEach(([x,z],i)=>L.push({id:'ku'+k+'_'+i+ek,type:'ku_'+kuSlotTur(k,i),pos:[x+X,z],ent:null,readyAt:0,pack:'ku'+k+'p'+Math.floor(i/KU_SLOT_BOY),no:i,kat:k}));
 KU_TASY[k].forEach(([x,z],i)=>L.push({id:'kut'+k+'_'+i+ek,type:'ku_tas',pos:[x+X,z],ent:null,readyAt:0,pack:'kut'+k,no:i,kat:k}));
 if(kuPatronlu(k))L.push({id:'kup'+k+ek,type:'ku_'+pat,pos:[X,kuPZ(k)],ent:null,readyAt:0,pack:'kup',pat:1,kat:k});return KU_SLOT[k]=L}
/* ---------------- görev durumu ----------------
   tur: katın kaçıncı oyunu, ev: süren aşama, n: bu aşamada ölen yaratık, b: bu aşamada bitirilen taş ya da nokta bitleri,
   as: 0 görev · 1 patron geliyor · 2 patron · 3 açık */
function kuYeni(k){return {k,tur:kuTurOf(k),ev:0,n:0,b:0,as:0,t:now,cag:0}}// tur: tırmanışın kimliğinden çıkar, gruptaki herkeste aynıdır
function kuBitti(){const G=kuG(),g=KUG;switch(G.tur){case'patron':return false;case'av':return kuBit(g.b)>=G.n;case'gercek':return !!(g.b>>kuSecim(4,g.tur,KU_GERCEK)&1);case'anahtar':return !!(g.b>>kuSecim(7,g.tur,5)&1);default:return kuBit(g.b)>=G.n}}
// Geçmiş aşamada yakılan mangal, yerleşen mühür ve açılan sandık yerinde kalır
function kuNokB(){const L=KU_GOREV[kuKat].asama,i=L.findIndex(q=>['muhur','ates','anahtar'].includes(q.tur));if(i<0||!KUG||KUG.ev<i)return 0;return KUG.ev===i&&!KUG.as?KUG.b:L[i].tur==='anahtar'?1<<kuSecim(7,KUG.tur,5):(1<<L[i].n)-1}
// Sıradaki aşama: sayaçlar sıfırlanır, yönlendirme yazısı açılır
function kuAsama(ev,n=0,b=0,cag=0){const g=KUG;Object.assign(g,{ev,n,b,cag,as:0});kuSonMsj=null;for(const s of KU_SLOT[kuKat]){if(s.type==='ku_tas'){if(s.ent&&!s.ent.dead&&!kuAcik(s)){kuDagil(s.ent);releaseHuntSlot(s)}s.readyAt=0;s.say=0}else if(!s.ent)s.readyAt=Math.min(s.readyAt,now+1.5)}navReset();if(kuG().tur!=='patron')kuYaz(kuG().yaz);kuSes(kuG().tur==='tas'||kuG().tur==='gercek'?'ku_titre':'ku_kor',0,0,.8);if(kuG().tur==='tas')kdImpactKick('boss');kuNesneGuncel()}
// Hangi yuva şu an açık: av, pusu, patron ve çağrı burada belirlenir. Av aşamasında ölen yaratık yeniden gelmez (b: ölenlerin bitleri)
function kuAcik(s){const g=KUG,G=KU_GOREV[s.kat].asama[g.ev];if(s.pat)return g.as===2;if(s.type==='ku_tas')return g.as===0&&!(g.b>>s.no&1)&&(G.tur==='tas'?s.no>=G.bas&&s.no<G.bas+G.n:G.tur==='gercek'&&s.no<KU_GERCEK);if(g.as>=2)return s.no<g.cag;if(g.as===1||G.tur==='patron')return false;
 if(G.tur==='muhur'){const m=kuMu();return !g.as&&m.w<=m.plan[4][0]&&!(m.mask>>s.no&1)&&now>=(g.nextWave||0)}
 if(G.tur==='av')return s.no<G.n&&!(g.b>>s.no&1);
 if(G.tur==='tas'||G.tur==='gercek')return s.no<10+Math.min(10,g.cag);if(G.tur==='ates')return s.no<10+2*kuBit(g.b);return true}
function kuAkis(dt){const g=KUG;if(!g)return;const L=KU_SLOT[kuKat];
 for(const s of L){const e=s.ent;if(!e)continue;if(!e.dead){s.say=0;continue}if(s.say)continue;s.say=1;
  if(s.pat){kuKatAc(e);continue}
  if(s.type==='ku_tas'){if(g.as===0){g.b|=1<<s.no;kuTasKirildi(s,e)}continue}
  if(g.as===0){const T=kuG().tur;if(T==='av'){if(s.no<kuG().n)g.b|=1<<s.no;continue}if(T==='muhur'){kuMuKill(s,e);continue}g.n++}}
 if(kuKat===5&&!g.as)kuMuTick();
 if(g.as===0&&kuBitti()){if(g.ev<KU_GOREV[kuKat].asama.length-1)kuAsama(g.ev+1);else kuKatAc(null)}
 if(g.as===0&&kuG().tur==='patron'){g.as=1;g.t=now;kuPatronGeliyor()}
 // Arkadaşın katı bitirmiş: kendi gözümle görmediysem kısa bir beklemeden sonra bende de açılır
 if(g.as<3&&g.ac&&now>g.ac)kuKatAc(null)
 if(g.as===1&&now-g.t>4.2){g.as=2;g.t=now;g.cag=0;kuSes('ku_kapi',0,kuPZ(kuKat),.9)}
 if((g.as===0||g.as===3)&&now-kuYazT>80)kuYaz(g.as?kuYukari():kuHatir())
 // yuvalar
 kuHuntT-=dt;if(kuHuntT<=0){kuHuntT=.10;let n=0;for(const s of L){const a=kuAcik(s);if(s.ent&&!a&&!s.ent.dead&&!s.pat){if(s.type!=='ku_tas'&&!g.as&&kuKat!==5)continue;if(s.type!=='ku_tas')kuDagil(s.ent);releaseHuntSlot(s)}else if(s.ent?.dead&&!(s.ent.dyingT>0)&&!(s.pat&&g.as===3))releaseHuntSlot(s);else if(!s.ent&&a&&n<3&&s.readyAt<=now&&STARTER_MODELS.has(s.type)&&spawnHuntSlot(s)){n++;kuDogdu(s)}}}}
function kuDogdu(s){const e=s.ent;e.kuNo=s.no;if(s.pat)kuSinir(e,KU_TAVAN.patron);if(s.type==='ku_tas'){kuSinir(e,KU_TAVAN.tas);navReset();znHalka(e.x,e.z,6,1,1,1);znSac(e.x,.3,e.z,34,1,6,{r:1.2,yuk:1.3})}for(const m of e.mats)if(m.emissiveMap&&m.userData.baseEm){m.userData.baseEm.setScalar(1);m.emissive.copy(m.userData.baseEm)}if(s.pat){e.kuPat=1;e.elite=false;e.state='idle';e.face=0;e.kuGir=1.9;e.obj.visible=true;const d=e.an.once('roar',1);e.an.lock=Math.min(2.2,d);kuPatronGirdi(e)}else if(s.type!=='ku_tas'){znSac(e.x,.3,e.z,10,1,3);if(KUG.as>=2||['tas','gercek'].includes(kuG().tur)&&Math.hypot(e.x-P.x,e.z-P.z)<26){e.state='chase';e.atkT=R(.2,.9);e.kuGel=.5}}}
function kuDagil(e){znSac(e.x,1,e.z,16,1,3,{g:-1});kuAlevPus(e.x,.8,e.z,6,1)}
function kuPatronGeliyor(){const t=KU_SLOT[kuKat].find(s=>s.pat).type.slice(3);kuYaz(KU_TUR[t][0]+' uyandı! '+(kuKat===9?'Onu yen ve kuleyi fethet.':'Onu yenince üst kata çıkarsın.'));kdImpactKick('boss');kuSes('ku_titre',0,-8,1);for(let i=0;i<4;i++)later(.5+i*.85,()=>{if(!kuOn)return;const z=kuPZ(kuKat);znHalka(kuX(kuKat),z,4+i*2,.9,1,1);znSac(kuX(kuKat),.2,z,26,1,6,{r:2.5});if(i===3)kdImpactKick('boss')})}
function kuPatronGirdi(e){const t=e.type.slice(3);banner(KU_TUR[t][0],true);kuMobSes(e,'kuk',1);znHalka(e.x,e.z,13,1.1,1,1);znSac(e.x,.4,e.z,60,1,8,{r:2,yuk:1.4});kuAlevPus(e.x,.6,e.z,26,2.4);later(.55,()=>{if(!e.dead&&kuOn)kdImpactKick('boss')})}
function kuKatAc(e){const g=KUG;if(!g||g.as===3)return;g.as=3;g.t=now;g.ac=0;kuKatBitti(e)}
// e: yenilen patron; patronsuz katta ve arkadaşın bitirdiği katta boştur
function kuKatBitti(e){const q=kuP(),r=kuRun(),k=kuKat,son=k===KU_KAT_SAYI;kuSes('ku_kapi',0,2-KU_R,1);kdImpactKick('boss');if(e){playSnd('shatter',e.x,e.z,.8,.6);later(.1,()=>{znHalka(e.x,e.z,16,1.4,1,1);znSac(e.x,1.4,e.z,120,1,10,{r:2.5,yuk:1.6,sure:1.7});kuAlevPus(e.x,1,e.z,40,3)})}else znHalka(kuX(k),4-KU_R,9,1.3,1,1);for(const s of KU_SLOT[k])if(!s.pat&&s.ent&&!s.ent.dead){kuDagil(s.ent);releaseHuntSlot(s)}KUG.cag=0;
 if(son){if(r&&!r.bitti){r.bitti=1;q.fetih=(q.fetih||0)+1}const sn=kuTirmanis();later(1.6,()=>{kuDuyuru('KULE FETHEDİLDİ',q.fetih+'. fetih'+(sn?' · '+sn:''),1);kuYaz(kuYukari())});if(!P.title||P.titleBy===P.title)P.title=P.titleBy='Kule Fatihi';log('“Kule Fatihi” unvanını taşıyorsun.','#ffd27a')}
 else later(1.6,()=>{if(kuOn&&kuKat===k)kuYaz(kuYukari())});
 if(k===6)later(2.4,kuDemirciGel);kuNesneGuncel();kuSakla(1)}
function kuTasKirildi(s,e){playSnd('shatter',e.x,e.z,1,.55);kuSes('ku_tas',e.x-kuX(kuKat),e.z,1);kdImpactKick('boss');znHalka(e.x,e.z,12,1,1,1);znSac(e.x,1.5,e.z,90,1,9,{r:1,yuk:1.5});kuAlevPus(e.x,1,e.z,24,2.4);
 navReset();const G=kuG();KUG.cag+=2;if(G.tur==='gercek'){if(s.no!==kuSecim(4,KUG.tur,KU_GERCEK)){KUG.cag+=2;kuYaz('Bu taş sahteydi! Muhafızlar uyandı. Kıvılcım saçan taşı ara.')}}else{const k=G.n-kuBit(KUG.b);if(k>0)kuYaz('Mühür Taşı kırıldı! '+k+' taş kaldı.')}
 for(const q of KU_SLOT[kuKat])if(!q.pat&&q.type!=='ku_tas'&&q.no<10+KUG.cag&&!q.ent)q.readyAt=Math.min(q.readyAt,now+1)}
/* ---------------- yönlendirme yazısı: yetkili duyurusunun şeridi; yalnız bu katta bulunan oyuncunun ekranında açılır ---------------- */
let kuYazT=0;
function kuYaz(y){if(!y||!kuOn)return;kuYazT=now;for(let i=kdDuyQ.length-1;i>=0;i--)if(kdDuyQ[i].kule)kdDuyQ.splice(i,1);kdDuyQ.unshift({body:y,ust:'Kor Kulesi · '+kuKat+'. Kat',kule:1});log('Kule: '+y,'#ffcf92');kdDuyNext()}
function kuYazSil(){for(let i=kdDuyQ.length-1;i>=0;i--)if(kdDuyQ[i].kule)kdDuyQ.splice(i,1);const e=$('#kd-duyuru');if(e?.dataset.kule)e.hidden=true}
function kuHatir(){const G=kuG(),g=KUG,k=G.n-kuBit(g.b);return G.tur==='av'?k<G.n?k+' '+'yaratık kaldı. Hepsini yen!':G.yaz:G.tur==='tas'?(G.n-kuBit(g.b))+' Mühür Taşı kaldı. Haritadaki sarı noktalara git ve kes!':G.tur==='ates'?(G.n-kuBit(g.b))+' mangal kaldı. Yanında bekleyip yak!':G.yaz}
const kuYukari=()=>kuKat===9?'Kule fethedildi! Ödülünü topla, inmek için Kule Bekçisi’yle konuş.':'Kat temizlendi! '+KU_BEKLE(kuKat)+' saniye sonra '+(kuKat+1)+'. kata çıkıyorsun.'+(kuKat===6?' Kule Demircisi geldi, bir eşyanı dövdürebilirsin.':'');
function kuTirmanis(){const q=kuRun();if(!q?.bas)return '';const n=Math.max(0,Math.floor((Date.now()-q.bas)/1000));return 'Tırmanış '+Math.floor(n/60)+' dk '+String(n%60).padStart(2,'0')+' sn'}
/* ---------------- ortak durum ---------------- */
// Grubun durumu kule_kosu.js'ten gelir. Bitler birleşir, aşama yalnız ilerler: aynı bildirimin iki kez gelmesi bir şeyi değiştirmez.
function kuBirles([ev,n,b,as,cag]){const g=KUG,k=kuKat;if(!g||![ev,n,b,as,cag].every(Number.isInteger)||!KU_GOREV[k].asama[ev]||n<0||n>999||as<0||as>3||cag<0||cag>40)return;
 if(as===3){if(g.as<3&&!g.ac)g.ac=now+3;return}if(g.as===3||ev<g.ev)return;
 if(ev>g.ev)kuAsama(ev,n,b,cag);else{if((b|g.b)!==g.b){g.b|=b;kuNesneGuncel()}if(cag>g.cag)g.cag=cag}
 if(as>g.as){if(as===1)kuPatronGeliyor();g.as=as;g.t=now}
 // Aynı ölümü iki kez saymamak için fark iki bildirim boyunca sürerse alınır
 const m=kuSonMsj;if(n>g.n&&m&&m.n===n&&m.g===g.n)g.n=n;kuSonMsj={n,g:g.n}}
function kuBitKoy(i){if(kuKat===5||KUG.b>>i&1)return;KUG.b|=1<<i;if(kdSharing())kdEmit(['v','kuNokta',[kuKat,KUG.tur,i,KUG.ev]]);kuNoktaFx(i);kuNesneGuncel()}
kdFX.kuNokta=(k,tur,i,ev)=>{if(k===5||!kuOn||k!==kuKat||tur!==KUG?.tur||ev!==KUG.ev||!(i>=0&&i<8)||KUG.b>>i&1)return;KUG.b|=1<<i;kuNoktaFx(i);kuNesneGuncel()};
function kuNoktaFx(i){const q=KU_NOKTA[kuKat]?.[i];if(!q)return;const X=kuX(kuKat)+q[0];znHalka(X,q[1],5,.8,1,1);znSac(X,1.7,q[1],40,1,5,{r:.5});kuAlevPus(X,1.6,q[1],14,1.3);
 if(kuKat===8){kuSes('ku_kor',...q,1);kuAydinlat();for(const s of KU_SLOT[8])if(/^ku8_/.test(s.id)&&!s.ent)s.readyAt=Math.min(s.readyAt,now+1)}else if(kuKat===5){kuSes('ku_can',0,0,.9)}else if(kuKat===7){playSnd('chest',X,q[1],.9,.8);if(i===kuSecim(7,KUG.tur,5))kuDuyuru('Doğru sandık','Yol açıldı');else{kuDuyuru('Boş sandık','Pusu kuruldu');for(const s of KU_SLOT[7])if(/^ku7_/.test(s.id)&&!s.ent)s.readyAt=0;for(const e of ents)if(e.type==='ku_surungen'&&!e.dead){e.state='chase';e.provoked=true}}}}
/* ---------------- kattaki nesneler ve bekleyerek yapılan işler ---------------- */
let kuTut={i:-1,t:0};const KU_TUT_SN=1.5;
function kuNesneKur(K){const k=K.k,N=K.nesne={};if(k===5){const F=kuFx();N.m=KU_NOKTA[5].map(([x,z])=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,.14,28),[kuMat('bronz',5),kuMat('muhur',5),kuMat('muhur',5)]);m.geometry.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(m.geometry.attributes.position.count*3).fill(1),3));m.position.set(x,2.02,z);m.visible=false;K.root.add(m);return m})}
 if(k===7)N.s=KU_NOKTA[7].map(([x,z])=>[0,.95].map(ac=>{const q=new KuKit(9,7);kuSandik(q,0,0,0,ac);if(ac)for(let i=0;i<9;i++)q.torna('bronz',q.r(-.5,.5),q.r(-.3,.3),[[0,.60],[.07,.62],[.07,.66],[0,.67]],8);const g=new THREE.Group();q.bitir(g);g.position.set(x,0,z);g.rotation.y=Math.atan2(-x,-z);g.scale.setScalar(1.25);g.visible=!ac;K.root.add(g);return g}));
 if(k===8){const g=new THREE.PlaneGeometry(1,1.5);g.translate(0,.62,0);const m=new THREE.InstancedMesh(g,znFx().alev,18),s=new Float32Array(18);for(let i=0;i<18;i++){s[i]=(i*.618)%1;m.setMatrixAt(i,new THREE.Matrix4().makeScale(0,0,0))}g.setAttribute('s',new THREE.InstancedBufferAttribute(s,1));m.frustumCulled=false;m.renderOrder=6;K.root.add(m);N.a=m;N.L0=K.isik.slice();N.ek=KU_NOKTA[8].map(([x,z])=>{const p=new THREE.PointLight(new THREE.Color(1,.5,.2),52,16,1.7);p.position.set(x+kuX(8),2.2,z);return p})}}
function kuNesneGuncel(){const K=KU_KAT[kuKat],N=K?.nesne;if(!N||!KUG)return;const B=kuNokB();if(N.m)N.m.forEach((m,i)=>m.visible=!!(B>>i&1));if(N.s)N.s.forEach(([a,b],i)=>{b.visible=!!(B>>i&1);a.visible=!b.visible});
 if(N.a){const M=new THREE.Matrix4();KU_NOKTA[8].forEach(([x,z],i)=>{for(let j=0;j<3;j++){const s=B>>i&1?[1.6,1.15,1.05][j]:0;M.makeScale(s,s,s).setPosition(x+[0,.18,-.2][j],1.42,z+[0,-.12,.1][j]);N.a.setMatrixAt(i*3+j,M)}});N.a.instanceMatrix.needsUpdate=true;kuAydinlat()}
 const acik=KUG.as===3;
 if(kuKat===6&&kuDemirci)kuDemirci.an.c.obj.visible=acik}
// Yanan her mangal hacim ışığına eklenir (kat 8)
function kuAydinlat(){const K=KU_KAT[8];const B=kuNokB();if(!K||K.yanan===B)return;K.yanan=B;const ek=KU_NOKTA[8].filter((_,i)=>B>>i&1).map(([x,z])=>({x,y:2.1,z,c:[1,.46,.17],i:11,R:30,f:1})),es={A:ZN_U.zA.value,B:ZN_U.zB.value,O:ZN_U.zO.value.clone(),S:ZN_U.zS.value.clone()};
 {const a=KU_R+1,b=KU_R+3;znBake([[-a,a,-a,a]],[...K.I,...ek],[-b,b,-b,b,12.5])}const h=K.hacim;for(const t of[h.A,h.B])t.dispose();h.A=ZN_U.zA.value;h.B=ZN_U.zB.value;if(kuOn&&kuKat===8){ZN_U.zO.value.copy(h.O);ZN_U.zS.value.copy(h.S)}else{ZN_U.zA.value=es.A;ZN_U.zB.value=es.B;ZN_U.zO.value.copy(es.O);ZN_U.zS.value.copy(es.S)}
 K.isik=[...K.nesne.L0,...K.nesne.ek.filter((_,i)=>B>>i&1)];if(kuOn)kuIsikTak()}
function kuTutus(dt){const G=kuG().tur,N=KU_NOKTA[kuKat],g=KUG;let i=-1;const el=kuTutEl();if(N&&g.as===0&&!dead&&['anahtar','ates'].includes(G)){const [x,z]=kuL();let b=2.6;N.forEach((q,j)=>{const d=Math.hypot(q[0]-x,q[1]-z);if(d<b&&!(g.b>>j&1)){b=d;i=j}});}
 if(i!==kuTut.i){kuTut={i,t:0};if(i>=0)playSnd(G==='ates'?'fire':'metal',undefined,undefined,.3,.8)}
 if(i<0){if(!el.hidden)el.hidden=true;return}kuTut.t+=dt;const u=clamp(kuTut.t/KU_TUT_SN,0,1);el.hidden=false;const y=G==='anahtar'?'Kilit açılıyor':'Mangal tutuşuyor';if(el.firstChild.textContent!==y)el.firstChild.textContent=y;el.querySelector('i').style.transform='scaleX('+u.toFixed(3)+')';if(u>=1){kuTut={i:-1,t:0};kuBitKoy(i)}}
/* ---------------- yükleme ve geçiş ---------------- */
const kuBase={};
async function kuYukle(k){const ilk=!kuOn;PAUSED_LD=true;kuYukleniyor=true;KLD.hidden=false;KLD.classList.remove('out');KLD.innerHTML='<div class="kl-in"><div class="kl-crest">KOR KULESİ</div><h2>'+k+'. Kat · '+esc(KU_KATLAR[k][0])+'</h2><p class="skl-t"></p><div class="kl-bar"><i></i></div><small>'+esc(KU_GOREV[k].ad)+'</small></div>';const bar=KLD.querySelector('.kl-bar i'),tx=KLD.querySelector('.skl-t'),step=(v,t)=>{bar.style.width=v*100+'%';if(t)tx.textContent=t};
 try{step(.05,'Merdivenler çıkılıyor');for(const q of Object.keys(KU_KAT))if(+q!==k)kuKatSil(+q);await new Promise(r=>setTimeout(r,30));const K=await kuKatKur(k,step);if(!K.nesne)kuNesneKur(K);kuKat=k;for(const s of KU_SLOT[k]||[])if(s.ent)releaseHuntSlot(s);kuSlotlar(k);step(.78,'Yaratıklar uyanıyor');const T=kuKatTur(k);for(const t of Object.keys(KU_TUR).concat('tas'))if(!T.includes(t)||t==='tas')kuModelBirak(t);await Promise.all(T.map(kuModel));
  for(let i=0;i<240&&Object.entries(zndT).some(([a,t])=>a.startsWith('ku_k')&&!t.userData.ok);i++)await new Promise(r=>setTimeout(r,50));step(.95,'Kata giriliyor');znEfekt();kuEfekt();navReset();return K}
 finally{kuYukleniyor=false;PAUSED_LD=false;setTimeout(()=>{KLD.classList.add('out');setTimeout(()=>KLD.hidden=true,420)},500)}}
function kuKatSil(k){const K=KU_KAT[k];if(!K)return;for(const s of KU_SLOT[k]||[])if(s.ent)releaseHuntSlot(s);scene.remove(K.root);K.root.traverse(o=>{if(o.geometry)o.geometry.dispose()});K.hacim.A.dispose();K.hacim.B.dispose();for(const id of Object.keys(kuMatK))if(id.endsWith(String(k))){const m=kuMatK[id],i=csmMats.indexOf(m);if(i>=0)csmMats.splice(i,1);if(id.startsWith('esya_'))kuDokuSil(m);m.dispose();delete kuMatK[id]}delete KU_KAT[k];delete KU_SLOT[k]}
function kuIsikTak(){for(let i=LSRC.length-1;i>=0;i--)if(LSRC[i].position.x>5500)LSRC.splice(i,1);LSRC.push(...KU_KAT[kuKat].isik)}
function kuSahne(ac){ // dünya gizlenir, hacim ışığı ve kamera kuleye göre ayarlanır
 if(ac){if(znOn)znLeave();if(skBase.on)skLeave();if(typeof ayBase!=='undefined'&&ayBase.on)ayLeave();if(!kuOn){Object.assign(kuBase,{bg:scene.background,off:sunOff.clone(),dir:csm?csm.lightDirection.clone():null,far:camera.far,exp:renderer.toneMappingExposure,bgi:scene.backgroundIntensity,env:scene.environmentIntensity,A:ZN_U.zA.value,B:ZN_U.zB.value,O:ZN_U.zO.value.clone(),S:ZN_U.zS.value.clone(),gizli:[]});
   const B=new THREE.Box3(),s=new THREE.Vector3();for(const o of scene.children){if(o.isLight||!o.visible||o===me?.obj||o.userData.ent||/^kule_|^zn_efekt|^ku_/.test(o.name)||NPCS.some(n=>n.an?.c.obj===o))continue;if(o.isMesh||o.isGroup||o.isPoints||o.isLineSegments){B.setFromObject(o);if(B.isEmpty())continue;B.getSize(s);if(Math.max(s.x,s.z)>9&&(B.max.x<5500||Math.max(s.x,s.z)>300)){o.visible=false;kuBase.gizli.push(o)}}}
   scene.background=new THREE.Color(0x030303)}
  kuOn=true;const d=kuKat===9?[40,90,-55]:[26,120,34];sunOff.set(...d);if(csm)csm.lightDirection.copy(sunOff).normalize().negate();camera.far=kuKat===9?240:135;camera.updateProjectionMatrix();if(csm)csm.updateFrustums();const h=KU_KAT[kuKat].hacim;ZN_U.zA.value=h.A;ZN_U.zB.value=h.B;ZN_U.zO.value.copy(h.O);ZN_U.zS.value.copy(h.S);for(const q of Object.values(KU_KAT))q.root.visible=q.k===kuKat;kuIsikTak();kuRenk=null;ZNF.fog.uKor.value=1}
 else{if(!kuOn)return;kuSakla();kuOn=false;ZNF.fog.uKor.value=0;for(const q of Object.values(KU_KAT))q.root.visible=false;scene.background=kuBase.bg;scene.backgroundIntensity=kuBase.bgi;scene.environmentIntensity=kuBase.env;sunOff.copy(kuBase.off);if(csm)csm.lightDirection.copy(kuBase.dir);camera.far=kuBase.far;camera.updateProjectionMatrix();if(csm)csm.updateFrustums();renderer.toneMappingExposure=kuBase.exp;ZN_U.zA.value=kuBase.A;ZN_U.zB.value=kuBase.B;ZN_U.zO.value.copy(kuBase.O);ZN_U.zS.value.copy(kuBase.S);for(const o of kuBase.gizli)o.visible=true;kuBase.gizli=[];
  for(let i=LSRC.length-1;i>=0;i--)if(LSRC[i].position.x>5500)LSRC.splice(i,1);yelkorLightT=9;skBase.fresh=true;for(const s of KU_SLOT[kuKat]||[])if(s.ent)releaseHuntSlot(s);KUG=null;kuCek=null;kuYazSil();if(P.fx)delete P.fx.yanik;for(const id of['kuG','kuTut','kuYan'])$('#'+id)?.setAttribute('hidden','');const b=$('#znBos');if(b)b.hidden=true;for(const n of[kuDemirci,kuBekci])if(n)n.an.c.obj.visible=false;if(KUE.kok)KUE.kok.visible=false;kuUgultu(0)}}
// Binek ve pet her katta serbesttir: binili çıkan binili kalır, yerdeki at ve pet oyuncunun yanında belirir
function kuYoldas(){if(mount===null&&AT?.m&&AT.durum!=='gidiyor'&&AT.durum!=='olu'){const p=walkable(P.x+2.2,P.z+.6)?[P.x+2.2,P.z+.6]:[P.x,P.z];Object.assign(AT,{x:p[0],z:p[1],yaw:Math.PI,hiz:0,yol:null,ey:null,uzakT:0,takil:0,durum:'takip'})}else if(mount&&mount===AT?.m){AT.x=P.x;AT.z=P.z;AT.yaw=Math.PI}
 if(pet?.inner){const [a,c]=kdPetYer();Object.assign(pet,{x:walkable(a,c)?a:P.x,z:walkable(a,c)?c:P.z,go:false,hiz:0,born:0})}}
function kuVar(k,x=0,z=KU_BAS){kuMuSil();cancelCmd();setTarget(null);dash=null;NPC_OPEN=null;closeAll();P.x=lastPX=kuX(k)+x;P.z=lastPZ=z;P.y=0;me.obj.position.set(P.x,0,z);kuYoldas();SAFEP.ok=false;cambT=0;kuSahne(true);yaw=0;face=Math.PI;me.obj.rotation.y=face;pitch=.30;camPT=null;protT=Math.max(protT,3.5);KUG=kuYeni(k);kuSonMsj=null;
 for(const s of KU_SLOT[k]){if(s.ent)releaseHuntSlot(s);s.readyAt=0;s.say=0}P.kuLast=k;kuKayittan(k);kuBekciKoy();kuNesneGuncel();kuBaslik(k);kuYazT=now;const g=KUG;later(4.2,()=>{if(KUG===g&&kuOn)kuYaz(g.as===3?kuYukari():g.as?'Patronu yen!':g.ev||g.n||g.b?kuHatir():kuG().yaz)});save()}
const kuYetki=()=>staffCan('teleport');
function kuGit(k){if(!started||dead||DGS.on||PAUSED_LD||kuYukleniyor)return false;k=clamp(k|0,1,KU_KAT_SAYI);if(P.lvl<KU_GIRIS&&!kuYetki()){log('Kor Kulesi için en az Sv. '+KU_GIRIS+' gerekir.','#ffbd84');return false}if(!kuRun())kuRunYeni('tek');
 if(!kuHere())kuBase.don=[P.x,P.z];kuSakla();cancelCmd();kuIlanEt(k);kuYukle(k).then(()=>kuVar(k)).catch(e=>{console.error(e);log('Kat yüklenemedi. Bağlantını kontrol edip tekrar dene.','#ff8a70');if(kuOn)kuCik()});return true}
function kuCik(neden){if(!kuOn&&!kuHere())return;const r=kuRun();kuMuSil();kuSahne(false);delete P.kuLast;if(r?.bitti)delete P.kule.run;closeAll();kuKapiya('Yelkor · Kor Kulesi kapısı');if(neden)log(neden,'#ffbd84');for(const q of Object.keys(KU_KAT))kuKatSil(+q);for(const t of Object.keys(KU_TUR).concat('tas'))kuModelBirak(t);kuKat=0;save()}
function kuKapiya(ad){const n=NPCS.find(q=>q.id==='bekci'),x=n?n.x+2.6:SPAWN.x,z=n?n.z+1.2:SPAWN.z;skArrive(...(walkable(x,z)?[x,z]:[SPAWN.x,SPAWN.z]),ad)}
{const _a=skArrive;skArrive=function(x,z,n){if(kuOn&&!(x>5500))kuSahne(false);return _a(x,z,n)}}
// Kuleden doğrudan başka bir bölgeye geçilirse önce kulenin sahnesi kapanır
{const z=znEnter;znEnter=function(){if(kuOn)kuSahne(false);return z()};const s=skEnter;skEnter=function(){if(kuOn)kuSahne(false);return s.apply(this,arguments)};const a=ayEnter;ayEnter=function(){if(kuOn)kuSahne(false);return a.apply(this,arguments)}}
{const _e=enterWorld;enterWorld=async function(...a){const k=P?.kuLast;const r=await _e.apply(this,a),q=P.kuLast||k;if(!started||!(q>=1&&q<=KU_KAT_SAYI))return r;const t=kuRun();// kopma ve güncellemede doğrudan kata, uzun aradan sonra Kaya'nın yanına dönülür
  if(!t||t.bitti||Date.now()-(t.at||0)>6e5){delete P.kuLast;if(t?.bitti)delete P.kule.run;kuKapiya('Yelkor · Kor Kulesi kapısı');if(t&&!t.bitti)log('Kuledeki yerin duruyor. Kaya ile konuşup kaldığın yerden devam et.','#ffd27a');return r}
  try{await kuYukle(q);kuVar(q)}catch(e){console.warn('kule',e);delete P.kuLast;kuSahne(false);kuKapiya('Yelkor · Kor Kulesi kapısı')}return r}}
{const _b=backToSelect;backToSelect=function(){if(kuOn){const k=kuKat;kuSahne(false);P.kuLast=k}return _b.apply(this,arguments)}}
// ölüm: hak sınırı yoktur; katın girişinde yeniden başlanır ya da kuleden inilir, tırmanış kayıtlı kalır
{const _d=die;die=function(){const k=kuOn&&!dead;const r=_d.apply(this,arguments);if(k&&dead){const h=DEAD.querySelector('[data-rv=here] span'),t=DEAD.querySelector('[data-rv=town] span');if(h)h.textContent='Bu Katta Başla';if(t)t.textContent='Kuleden İn'}return r}}
{const _r=revive;revive=function(mode){const k=kuOn?kuKat:0;if(k&&mode==='here'){P.x=kuX(k);P.z=KU_BAS;P.hp=S.hp}const r=_r.apply(this,arguments);if(k){P.hp=S.hp;if(mode==='town')kuCik('Tırmanışın kayıtlı. Kaya’dan kaldığın yerden devam edersin.');else{me.obj.position.set(P.x,0,P.z);kuCek=null;yaw=0;save()}}return r}}
/* ---------------- ışık, sis, fırtına ---------------- */
const KU_SIS={1:[.026,.028,.033,.0115],2:[.040,.021,.013,.0119],3:[.038,.019,.016,.0115],4:[.031,.031,.033,.0098],5:[.024,.030,.046,.0098],6:[.052,.022,.010,.0112],7:[.036,.031,.022,.0108],8:[.010,.012,.022,.0161],9:[.042,.024,.022,.0060]},KU_GUN={1:[.80,.88,1.05,.85],2:[1.05,.78,.62,.85],3:[1,.76,.70,.9],4:[.95,.95,1,1.05],5:[.72,.85,1.2,1.05],6:[1.1,.72,.50,.9],7:[1.05,.92,.72,.95],8:[.62,.70,1.05,.30],9:[1.0,.72,.62,1.3]};
let kuRenk=null,kuDen=.016;const kuC=new THREE.Color();
function kuAtmos(dt){const s=KU_SIS[kuKat],g=KU_GUN[kuKat],k=kuRenk?1-Math.exp(-dt*2.5):1;if(!kuRenk)kuRenk=new THREE.Color(s[0],s[1],s[2]);kuC.setRGB(s[0],s[1],s[2]);let den=s[3],gun=g[3];if(kuKat===8){const y=kuBit(kuNokB())/6;den=lerp(.0165,.0100,y);gun=lerp(.30,.85,y);kuC.lerp(new THREE.Color(.040,.024,.016),y)}kuRenk.lerp(kuC,k);kuDen+=(den-kuDen)*k;
 scene.fog.color.copy(kuRenk);scene.fog.density=kuDen;scene.background.copy(kuRenk).multiplyScalar(.35);ZNF.fog.fC.value.copy(kuRenk);ZNF.fog.fD.value=kuDen;scene.environmentIntensity=kuKat===8?.20:.32;scene.backgroundIntensity=1;renderer.toneMappingExposure=1.05;ZNF.toz.uniforms.uPx.value=innerHeight*renderer.getPixelRatio()*.9;
 // şimşek: çan kulesi ve çatı
 const u=KUF.u;if(kuKat===5||kuKat===9){kuSimsekT-=dt;if(kuSimsekT<=0){kuSimsekT=R(5,13);u.uS.value=1;kuSimN=2;later(R(.5,1.6),()=>{if(kuOn)playSnd('ku_gok',P.x+R(-20,20),P.z+R(-20,20),kuKat===9?.8:.5,R(.85,1.1))})}if(u.uS.value>0){u.uS.value=Math.max(0,u.uS.value-dt*(kuSimN>1?6:2.4));if(u.uS.value<=0&&kuSimN>1){kuSimN=1;u.uS.value=.8}}}else u.uS.value=0;
 const S_=u.uS.value*1.5;for(const L of csm?csm.lights:[sun]){L.intensity=gun+S_;L.color.setRGB(g[0]+S_*.1,g[1]+S_*.3,g[2]+S_*.6)}if(kdRainLines)kdRainLines.visible=false;}
let kuSimN=1;
/* ---------------- kamera: dairesel odanın içinde ---------------- */
{const _c=camFit;camFit=function(tx,ty,tz,cx,cy,cz){if(!(tx>5500))return _c(tx,ty,tz,cx,cy,cz);const ox=tx-kuX(kuKat),r=KU_R-1.7,dx=cx-tx,dz=cz-tz,dy=cy-ty,d=Math.hypot(dx,dy,dz)||1,a=dx*dx+dz*dz;let k=1;if(a>1e-6){const b=ox*dx+tz*dz,c=ox*ox+tz*tz-r*r,D=b*b-a*c;if(c<0&&D>0)k=Math.min(k,(-b+Math.sqrt(D))/a);else if(c>=0)k=Math.min(k,b<0?1:.35)}
  const ust=kuKat===9?60:KU_H-1.4;if(dy>1e-4)k=Math.min(k,(ust-ty)/dy);else if(dy<-1e-4)k=Math.min(k,(.4-ty)/dy);
  // kalın sütunun içine girmez
  for(const [sx,sz] of KU_SUT[kuKat]||[]){const u=clamp(((sx-ox)*dx+(sz-tz)*dz)/(a||1),0,1);if(u>.15&&Math.hypot(ox+dx*k-sx,tz+dz*k-sz)<1.25)k=Math.min(k,Math.max(.3,u-1.5/Math.sqrt(a||1)))}
  k=clamp(k,Math.min(1,3.0/d),1);camK+=(k-camK)*(k<camK?.35:.07);return camK}}
/* ---------------- arayüz ---------------- */
{const s=document.createElement('style');s.textContent=`#kuBas{position:fixed;left:50%;top:21%;transform:translateX(-50%);text-align:center;pointer-events:none;opacity:0;z-index:22;color:#f3dcb4;text-shadow:0 2px 6px #000,0 0 22px #000}#kuBas.on{animation:kuBas 4.6s ease both}#kuBas b{display:block;font:600 31px KCinzel,Georgia,serif;letter-spacing:.12em;color:#ffcf92}#kuBas span{display:block;font:17px KSans,Georgia,serif;margin-top:5px;color:#e9d9bd}#kuBas i{display:block;width:280px;height:1px;margin:9px auto 0;background:linear-gradient(90deg,transparent,#e07a2e,transparent)}@keyframes kuBas{0%{opacity:0;letter-spacing:.05em}12%{opacity:1}78%{opacity:1}100%{opacity:0}}
#kuDuy{position:fixed;left:50%;top:25%;transform:translateX(-50%);text-align:center;pointer-events:none;opacity:0;z-index:22;color:#ffe2b6;text-shadow:0 2px 5px #000,0 0 16px #000}#kuDuy.on{animation:kuBas 3.2s ease both}#kuDuy b{display:block;font:600 23px KCinzel,Georgia,serif;letter-spacing:.06em}#kuDuy.kz b{color:#ff8a4a;font-size:28px}#kuDuy span{display:block;font:15px KSans,Georgia,serif;color:#e8d8ba;margin-top:3px}
#kuG{position:fixed;right:14px;top:250px;width:236px;z-index:12;padding:9px 12px;background:#0d0a08d9;border:1px solid #6d4a2a;color:#e9dcc4;font:13px/1.35 KSans,Georgia,serif}#kuG[hidden],#kuTut[hidden],#kuYan[hidden]{display:none}#kuG .k-tt{font:600 13px KCinzel,Georgia,serif;color:#ffc585;margin-bottom:4px}#kuG b{display:block;font-weight:600;color:#fff0d4}#kuG small{display:block;color:#bda98a;margin-top:3px}#kuG u{display:block;height:5px;margin:6px 0 2px;background:#1c120b;border:1px solid #553a22;text-decoration:none;overflow:hidden}#kuG u i{display:block;height:100%;background:linear-gradient(90deg,#b4481a,#ffb357);transform-origin:left}#kuG .hak{margin-top:5px;color:#cbb592}
#kuTut{position:fixed;left:50%;bottom:210px;transform:translateX(-50%);width:230px;text-align:center;z-index:20;color:#ffe2b6;font:14px KSans,Georgia,serif;text-shadow:0 1px 3px #000;pointer-events:none}#kuTut u{display:block;height:9px;margin-top:5px;background:#120a06d9;border:1px solid #a8662f;overflow:hidden}#kuTut i{display:block;height:100%;background:linear-gradient(90deg,#c2501a,#ffc46a);transform-origin:left;transform:scaleX(0)}
#kuYan{position:fixed;left:50%;bottom:176px;transform:translateX(-50%);z-index:20;padding:5px 14px;color:#ffc79a;background:linear-gradient(90deg,transparent,#3a1206d9 18%,#3a1206d9 82%,transparent);font:600 13px KSans,Georgia,serif;text-shadow:0 1px 3px #000;pointer-events:none}
.ku-kat{display:grid;grid-template-columns:34px 1fr auto;gap:4px 10px;align-items:center;padding:5px 8px;border-bottom:1px solid #5b442c66}.ku-kat b{font:600 16px KCinzel,Georgia,serif;color:#ffc585;text-align:center}.ku-kat span small{display:block;color:#a8957a}.ku-kat.kapali{opacity:.5}.ku-tk{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:4px 2px}.ku-tk i img{width:30px;height:30px;vertical-align:middle;margin-right:6px}`;document.head.appendChild(s)}
function kuBaslik(k){let e=$('#kuBas');if(!e){e=document.createElement('div');e.id='kuBas';document.body.appendChild(e)}e.innerHTML='<b>'+k+'. KAT</b><span>'+esc(KU_KATLAR[k][0])+' · '+esc(KU_GOREV[k].ad)+'</span><i></i>';e.className='';void e.offsetWidth;e.className='on'}
function kuDuyuru(b,s,kz){let e=$('#kuDuy');if(!e){e=document.createElement('div');e.id='kuDuy';document.body.appendChild(e)}e.innerHTML='<b>'+esc(b)+'</b><span>'+esc(s||'')+'</span>';e.className='';void e.offsetWidth;e.className=kz?'on kz':'on'}
const kuTutEl=()=>{let e=$('#kuTut');if(!e){e=document.createElement('div');e.id='kuTut';e.hidden=true;e.innerHTML='<span></span><u><i></i></u>';document.body.appendChild(e)}return e};
let kuPanK='';function kuPanel(){let e=$('#kuG');if(!e){e=document.createElement('div');e.id='kuG';e.className='k-track';document.body.appendChild(e)}e.hidden=false;const g=KUG,L=KU_GOREV[kuKat].asama,G=kuG(),ps=KU_SLOT[kuKat].find(s=>s.pat),pat=ps?KU_TUR[ps.type.slice(3)][0]:'';let b=G.ad,a=G.alt,o=-1,y='';
 if(g.as===0){const B=kuBit(g.b);if(G.tur==='av'){o=B/G.n;y=B+' / '+G.n}if(G.tur==='muhur'){o=B/5;y='Dalga '+Math.min(kuMu().w+1,kuMu().plan[4][0]+1)+' · Kaide '+B+'/5 · Çanta '+kuMuSay()}if(G.tur==='ates'){o=B/G.n;y=B+' / '+G.n}if(G.tur==='anahtar')y=B?B+' sandık boş çıktı':'Bir sandık seç';if(G.tur==='tas'||G.tur==='gercek'){const e=ents.filter(e=>e.type==='ku_tas'&&!e.dead&&e.hp<e.maxhp).sort((a,b)=>d2(a)-d2(b))[0],c=e?1-e.hp/e.maxhp:0;if(G.tur==='tas'){o=(B+c)/G.n;y=B+' / '+G.n+(e?' · Çatlak %'+Math.round(c*100):'')}else if(e){o=c;y='Çatlak %'+Math.round(c*100)}}}
 else if(g.as<3){b=pat+(g.as===1?' geliyor':'');a='Kızıl halkaların dışına çık.'}else{b=kuKat===9?'Kule fethedildi':'Kat temizlendi';a=kuKat===9?'Ödülünü topla, Kule Bekçisi’yle in.':Math.max(0,Math.ceil(g.cik??KU_BEKLE(kuKat)))+' saniye sonra '+(kuKat+1)+'. kata çıkıyorsun.'+(kuKat===6?' Demirci ile konuşabilirsin.':'')}
 const h='<div class="k-tt">Kor Kulesi · '+kuKat+'. Kat'+(g.as===0&&L.length>1?' · Görev '+(g.ev+1)+' / '+L.length:'')+'</div><b>'+esc(b)+'</b>'+(o>=0?'<u><i style="transform:scaleX('+clamp(o,0,1).toFixed(3)+')"></i></u>':'')+(y?'<span>'+y+'</span>':'')+'<small>'+esc(a)+'</small><div class="hak">'+kuEkip()+kuTirmanis()+'</div>';if(h!==kuPanK){kuPanK=h;e.innerHTML=h}}
function kuMap(c,w,span){const s=w/span,[px,pz]=kuL(),pr=(x,z)=>[w/2+(x-px)*s,w/2+(z-pz)*s];c.fillStyle='#090706';c.fillRect(0,0,w,w);const top=(x,z,r,f,st,lw)=>{const [a,b]=pr(x,z);c.beginPath();c.arc(a,b,r,0,7);if(f){c.fillStyle=f;c.fill()}if(st){c.strokeStyle=st;c.lineWidth=lw||1.2;c.stroke()}};top(0,0,KU_R*s,'#3f3630','#a07a4c',2.2);top(0,0,7.7*s,'rgba(0,0,0,.25)','rgba(230,190,130,.35)');
 for(const h of KU_LAVK[kuKat]||[]){const [a,b]=pr(h[0],h[2]);c.fillStyle='#c8501a';c.fillRect(a,b,(h[1]-h[0])*s,(h[3]-h[2])*s)}for(const [x,z] of KU_SUT[kuKat])top(x,z,1.5*s,'#1d1713','#7d684d');top(...KU_BEKCI,3.2,'#8fd3ff');// Kule Bekçisi

 (KU_NOKTA[kuKat]||[]).forEach(([x,z],i)=>top(x,z,4,KUG&&kuNokB()>>i&1?'#ffb347':'#57483a','#d8b483'));for(const e of ents)if(/^ku_/.test(e.type)&&!e.dead)top(e.x-kuX(kuKat),e.z,e.kuPat?5.5:e.type==='ku_tas'?5:2.1,e.kuPat?'#ff5a2a':e.type==='ku_tas'?'#ffce6a':'#e08a5a');if(typeof kdPeers!=='undefined')for(const a of kdPeers.values())if(a.v?.x>5500)top(a.v.x-kuX(kuKat),a.v.z,3.2,'#7fe0ff');const [a,b]=pr(px,pz);atlasArrow(c,a,b,face,w>300?1.3:1)}
{const _m=drawMini;drawMini=function(){if(!kuOn)return _m();const c=mm;c.clearRect(0,0,180,180);c.save();c.beginPath();c.arc(90,90,90,0,7);c.clip();kuMap(c,180,74*KDMZ);c.restore()}}
{const _a=atlasOpen;atlasOpen=function(){if(!started||dead||!kuOn)return _a();if(!$('#wSys').hidden&&sysKind==='kuleh'){$('#wSys').hidden=true;return}NPC_OPEN=null;openSys('kuleh');const c=$('#sysBd canvas');if(c)kuMap(c.getContext('2d'),c.width,KU_R*2+12)}}
/* ---- Kaya'nın penceresi, demirci ve takas ---- */
const kuOz=()=>P.mats.kule_ozu||0,kuSimge=id=>'<i>'+kdMatIcon(id)+'</i>';
const kuDemSans=p=>Math.min(95,Math.round(kdForgeChance(p,false)*1.5+12));
function kuDemirciPencere(){const q=kuRun()||{};let h='<p class="note">“Örsümü kırdılar ama elimi kıramadılar. Bir eşyanı ver; bu kattaki ateş aşağıdakine benzemez. Tutmazsa eşyan yanmaz.”</p>';if(q.dem)return h+'<p>Bu tırmanışta hakkını kullandın.</p>';
 const L=SLOTS.map(s=>[s,P.eq?.[s]]).filter(([,it])=>it&&!it.rod&&!kdArtisiz(it)&&it.plus<kdForgeLimit());if(!L.length)return h+'<p>Üzerinde geliştirilebilecek eşya yok.</p>';
 return h+L.map(([s,it])=>{const u=kdForgeUcret(it,it.plus);return '<div class="ku-tk"><span>'+esc(itemName(it))+' → +'+(it.plus+1)+'</span><span>%'+kuDemSans(it.plus)+' · '+fmt(u)+' akçe</span><button class="mb sm" data-ku="dem:'+s+'" '+(P.gold>=u?'':'disabled')+'>Dövdür</button></div>'}).join('')}
function kuDov(s){const q=kuRun()||{},it=P.eq?.[s];if(q.dem||!it||it.rod||kdArtisiz(it)||it.plus>=kdForgeLimit()||!kuDemirci||d2(kuDemirci)>9||kuKat!==6)return;const u=kdForgeUcret(it,it.plus);if(P.gold<u)return;P.gold-=u;q.dem=1;playSnd('metal',undefined,undefined,.9,.7);later(.35,()=>playSnd('metal',undefined,undefined,.9,.8));const ok=Math.random()*100<kuDemSans(it.plus);if(ok){it.plus++;calc();banner(itemName(it));log('Kule Demircisi dövdü: '+itemName(it),'#9fe8b0');sfx.lvl?.();znHalka(P.x,P.z,5,.9,1,1);znSac(P.x,1,P.z,50,1,6)}else log('Çelik bu kez tutmadı. Eşyan olduğu gibi duruyor.','#ffbd84');if(typeof kdEquipRefresh==='function')kdEquipRefresh();refreshWins();save();renderSysBody()}
{const _r=renderSysBody;renderSysBody=function(){if(!['kule','kuleh','kuledem','kuleic'].includes(sysKind))return _r.apply(this,arguments);if($('#wSys').hidden)return;const B=$('#sysBd'),y=B.scrollTop;if(sysKind==='kuleh'){$('#sysT').textContent='Kor Kulesi · '+kuKat+'. Kat';B.innerHTML='<canvas width="700" height="700" style="width:min(100%,68vh);display:block;margin:auto"></canvas>';return}$('#sysT').textContent={kule:'Zindan Bekçisi Kaya · Kor Kulesi',kuleic:'Kule Bekçisi'}[sysKind]||'Kule Demircisi';B.innerHTML=sysKind==='kule'?kuPencere():sysKind==='kuleic'?kuIcPencere():kuDemirciPencere()+kuSat('Yukarı Çık','İşin bittiyse sayımı bekleme.','ust:1','7. Kata Çık',1);B.scrollTop=y}}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-ku]');if(!b||b.disabled)return;const [k,v]=b.dataset.ku.split(':');if(['tek','grup','devam','katil','in','kat','ust'].includes(k))return kuSecenek(k,v);
 if(k==='tak'){const t=KU_TAKAS[+v];if(!t||kuOz()<t[1])return;P.mats.kule_ozu-=t[1];P.mats[t[0]]=(P.mats[t[0]]||0)+t[2];log(t[1]+' Kule Özü → '+MATDEF[t[0]].n,'#ffd27a');sfx.ef?.();refreshWins();save();renderSysBody()}if(k==='dem')kuDov(v)});
let kuDemirci=null;function kuDemirciGel(){if(!kuOn||kuKat!==6)return;const X=kuX(6)+7,Z=3;if(!kuDemirci){kuDemirci=znNpcEkle({id:'kule_demirci',ku:1,guard:1,n:'Kule Demircisi',r:'Tek bir eşyanı döver',x:X,z:Z,f:-Math.PI/2,open:()=>{NPC_OPEN=null;openSys('kuledem')}})}if(!kuDemirci)return;kuDemirci.an.c.obj.visible=true;znHalka(X,Z,5,1,1,1);znSac(X,1,Z,40,1,5);kuSes('ku_kor',7,3,.8)}
NPC_ROLES.kule_demirci={...(NPC_ROLES.demirci||NPC_ROLES.guard||NPC_ROLES.fallback)};
{const _e=escItems;escItems=function(){const L=_e();if(kuOn)L.splice(Math.max(1,L.findIndex(q=>q[0]==='char')),0,['kulecik','cave','Kuleden Ayrıl']);return L}}
ESC.addEventListener('click',e=>{if(e.target.closest('[data-esc]')?.dataset.esc==='kulecik')escConfirm('Kuleden Ayrıl','Tırmanışın kayıtlı kalır. Kaya ile konuşup kaldığın yerden devam edersin.','Ayrıl',()=>kuCik())});
/* ---- malzeme, sandık içeriği ---- */
MATDEF.kule_ozu={n:'Kule Özü',c:'#ff9a4a',d:'Kor Kulesi patronlarının yüreğinden çıkar. Zindan Bekçisi Kaya bununla takas yapar.',malzK:1};
{const _i=kdMatIcon;kdMatIcon=function(id){return id==='kule_ozu'?kdSimResim('mz_kule_ozu'):_i(id)}}
/* ---- kare ---- */
{const _u=update;update=function(dt){_u(dt);if(!started)return;if(!kuHere()){if(kuOn&&!kuYukleniyor)kuSahne(false);return}if(!KU_KAT[kuKat]||!KU_SLOT[kuKat]||!kuOn||!KUG)return;
 ZN_U.uT.value=now%3600;ZN_U.zP.value.set(P.x,P.y+1.2,P.z);kuAtmos(dt);znHavuzIsik();if(!PAUSED_LD){kuAkis(dt);if(!KUG||!kuOn)return;kuGrupTick(dt);if(!kuOn||kuYukleniyor||!KUG)return;kuTutus(dt);kuYuksel(dt)}if(!kuOn||kuYukleniyor||!KU_SLOT[kuKat])return;kuSavasTick(dt);kuSaveT-=dt;if(kuSaveT<=0){kuSaveT=.25;kuPanel();kuSakla(0,1)}}}

// Tırmanışa bağlı görev yığını. Satış, takas, depo ve normal eşya atma olaylarına girmez.
function kuMuIcon(){
 return '<svg aria-hidden="true" style="width:92%;height:92%;pointer-events:none" viewBox="0 0 48 48"><path fill="#211520" stroke="#ba7c3c" stroke-width="2" d="M24 3 40 12 43 28 32 42 16 42 5 28 8 12Z"/><path fill="#6f2521" stroke="#ffcf70" d="M24 6 38 14 39 27 31 38 17 38 9 27 10 14Z"/><path fill="#f9c46b" stroke="#502211" d="M22 21 3 10 7 20 15 24 6 22 12 30 22 32ZM26 21 45 10 41 20 33 24 42 22 36 30 26 32Z"/><path fill="#391126" stroke="#ffdf91" stroke-width="2" d="M24 9 33 23 24 37 15 23Z"/><path fill="#ff531c" d="M24 13 30 23 24 33 18 23Z"/><path fill="#fff6ba" d="M24 13 24 25 18 23Z"/><path fill="#ffbd41" d="M24 25 30 23 24 33Z"/></svg>'
}
function kuMuButton(n,yer){
 return '<button class="kd-bag-cell kd-tile" style="'+yer+'" draggable="true" data-ku-mu title="Kanatlı Mührü · 5. kat — Boş kaideye yaklaş ve üzerine sürükle.">'+kuMuIcon()+'<span class="kd-count">'+n+'</span></button>'
}
let kuMuDrag=null;
function kuMuHedef(e){
 if(!kuMuDrag||kuMuDrag!==KUG||!kuMuSay()||!kdTasiBos(e))return -1;
 const box=renderer.domElement.getBoundingClientRect();
 let i=-1,best=Infinity;
 KU_NOKTA[5].forEach(([x,z],j)=>{
  x+=kuX(5);if(KUG.b>>j&1||Math.hypot(P.x-x,P.z-z)>4)return;
  const v=new THREE.Vector3(x,1.3,z).project(camera);if(Math.abs(v.z)>1)return;
  const r=Math.max(25,box.height*camera.projectionMatrix.elements[5]*.58/Math.max(1,camera.position.distanceTo(new THREE.Vector3(x,1.3,z))));
  const d=Math.hypot(box.left+(v.x+1)*box.width/2-e.clientX,(box.top+(1-v.y)*box.height/2-e.clientY)*.76);
  if(d<r&&d<best){best=d;i=j}
 });
 return i
}
document.addEventListener('dragstart',e=>{
 if(!e.target.closest?.('#wInv [data-ku-mu]'))return;
 e.stopImmediatePropagation();if(dead||!kuMuSay()){e.preventDefault();return}
 kuMuDrag=KUG;e.dataTransfer.setData('text/plain','Kanatlı Mührü');e.dataTransfer.effectAllowed='move'
},true);
document.addEventListener('dragover',e=>{
 if(!kuMuDrag)return;
 e.preventDefault();e.stopImmediatePropagation();e.dataTransfer.dropEffect=kuMuHedef(e)>=0?'move':'none'
},true);
document.addEventListener('drop',e=>{
 if(!kuMuDrag)return;
 e.preventDefault();e.stopImmediatePropagation();const i=kuMuHedef(e);kuMuDrag=null;
 if(!kuMuKoy(i))log('Boş bir kaideye yaklaş ve mührü üzerine bırak.','#ffca79')
},true);
document.addEventListener('dragend',()=>{kuMuDrag=null},true);
