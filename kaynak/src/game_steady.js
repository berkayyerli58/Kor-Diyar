/* Kararlılık: karşı oyuncu kaybolmaz, efektler ekranı dondurmaz. */
// Tek bir bozuk mermi ya da gecikmiş iş bütün döngüyü durdurmasın: hatada geçici nesneler temizlenir.
const kdErrs=[],kdProjDrop=p=>{scene.remove(p.g);PJP.push(p)};let kdErrAt=0,kdErrN=0;
function kdRecover(err){
 kdErrs.push(String(err?.stack||err).slice(0,400));if(kdErrs.length>12)kdErrs.shift();
 if(now-kdErrAt>2)kdErrN=0;kdErrAt=now;if(++kdErrN<2)return;kdErrN=0;
 while(PJ.length)kdProjDrop(PJ.pop());CH.length=0;kdWarSequence=null;kdDevRush=null;dash=null;ATK.on=false;kdAfter.length=0;
 if(me?.an&&!dead){me.an.kdDown=null;me.an.lock=0}kdHold=0;
}
window.__hatalar=()=>kdErrs.slice();
/* ---- görünürlük oda yanıtına değil, oyuncunun kendi akışına bağlı ---- */
const kdNearFlow=(f,r)=>f?.last&&Math.hypot(f.last.x-P.x,f.last.z-P.z)<r;
kdKeepPeer=id=>{const f=kdFast.get(id);return kdNet.live&&kdInField()&&!!f&&kdNet.peers.has(f.netId)&&kdMs()-f.at<12000&&kdNearFlow(f,175)};
const kdAddWait=new Map();let kdKeepT=0;
function kdKeepTick(dt){
 kdKeepT-=dt;if(kdKeepT>0)return;kdKeepT=.4;if(!kdNet.live||!kdInField())return;const t=kdMs();
 for(const [id,a] of [...kdPeers]){
  if(!a.net)continue;a.born??=t;
  // Kurulumu yarım kalan ya da sahneden düşen oyuncu yeniden kurulur.
  if(!a.ch&&t-a.born>12000||a.ch&&!a.ch.obj.parent){kdRemovePeer(id);continue}
  if(!kdKeepPeer(id)&&t-(a.polled||a.born)>5000){kdRemovePeer(id);continue}
  if(a.ch&&!a.kdHidden&&!a.ch.obj.visible)a.ch.obj.visible=true;
  const f=kdFast.get(id);if(f?.last&&t-(a.polled||0)>1500){a.v.x=f.last.x;a.v.z=f.last.z;a.v.dead=!!f.buf[f.buf.length-1]?.d;if(f.look){a.v.lvl=f.look.lvl;a.v.title=f.look.title}}
 }
 for(const [id,f] of kdFast){
  const l=f.look;if(kdPeers.has(id)||!l||t-f.at>3000||!kdNearFlow(f,150)||!kdClassAvailable(l.cls)||(kdAddWait.get(id)||0)>t)continue;
  kdAddWait.set(id,t+4000);kdAddPeer({id,name:String(l.name||f.last.name||'Oyuncu').slice(0,16),cls:l.cls,lvl:l.lvl,title:l.title||'',x:f.last.x,z:f.last.z,face:0,hp:1,dead:false,gear:[]})}
 if(kdAddWait.size>40)kdAddWait.clear()}

/* ---- derlenen gölgelendiriciler bellekte kalır: her yetenekte yeniden derlenip oyunu durdurmaz ---- */
// Her özel gölgelendiricinin ilk malzemesi saklanır; three.js son malzeme silinince programı da atıyordu.
const kdAnchors=new Map();
{const old=THREE.Material.prototype.dispose;THREE.Material.prototype.dispose=function(){
 if(this.isShaderMaterial){const k=this.vertexShader+'|'+this.fragmentShader+'|'+this.side+'|'+this.toneMapped,q=kdAnchors.get(k);if(q===this)return;if(!q&&kdAnchors.size<160&&renderer.properties.get(this)?.programs?.size){kdAnchors.set(k,this);return}}
 return old.call(this)}}
let kdPinN=0;
function kdPinPrograms(){const L=renderer.info.programs;if(!L||L.length===kdPinN)return;for(const p of L)if(!p.kdPin){p.kdPin=1;p.usedTimes++}kdPinN=L.length}
{const old=update;update=function(dt){kdPinPrograms();old(dt);if(!kdReplay)kdKeepTick(dt)}}
let kdWarmed=false,kdNinWarmed=false;
function kdWarmEffects(){
 if(!me||!started)return;
 const nin=P.cls==='nin'&&!kdNinWarmed&&!me.kdGizli&&!me.kdGizMat;
 if(kdWarmed&&!nin)return;
 const onlyNinja=kdWarmed;kdWarmed=true;
 const ps=playSnd,lt=later,f=[Math.sin(face),Math.cos(face)],x=P.x+f[0]*2,z=P.z+f[1]*2,y=P.y+1,extra=[],at=new THREE.Vector3(x,y,z);
 const mesh=m=>{const o=new THREE.Mesh(KD_MAGIC_ORB_GEO,m);o.position.copy(at);o.frustumCulled=false;scene.add(o);extra.push(o)};
 const show=o=>o.traverse(q=>{q.visible=true;q.frustumCulled=false}),flush=()=>{for(const q of KD_SPELL_FX)show(q.obj);for(const g of kdGlows)show(g.G);renderWorldFrame();kdPinPrograms();kdClearSkillVfx()};
 playSnd=()=>{};later=()=>{};kdDepth++;
 try{
  // Başka sınıftan Ninja'ya geçilince genel hazırlığı tekrarlama.
  if(nin){
   try{kdNinSaydam(me,true,.38);kdNinPuf(KD_NIN_MOR,x,y,z,.16,.65,.56,0,.64,0,.62);flush();kdNinWarmed=true}
   catch(e){console.warn('Kamuflaj hazırlığı',e.message)}
   finally{kdNinSaydam(me,false)}
  }
  if(onlyNinja)return;
  for(const id of ['kiyamet','meteor'])for(const s of [{id,t:id==='meteor'?'meteor':'slam',col:0xffa040,lv:20,mp:30,radius:5}])for(const go of [
   ()=>kdHitFx(id,20,x,y,z),()=>kdSkillField(s,x,z,3,.6,true),()=>kdSkillVeil(s,x,z,1,3,.6),()=>kdSkillParticles(s,x,y,z),()=>kdSkillArc(x,y,z,0,3,s.col),()=>kdSkillLink(s,[x,y,z],[x+2,y,z]),
   ()=>kdSkillImpactVfx(s,x,z,3,1.4),()=>kdWarWave(face,5,.1,3,.5,false,s),()=>kdRankGlow(s),()=>kdMagicColumns(s,x,z,2,.6,2),()=>kdMagicOrb(s,at,2,.6),()=>kdMagicCrown(s,at,1,.6),()=>kdDragonRoarVfx(s,x,z,5),()=>kdFanContactVfx(0,face,true),
   ()=>mesh(kdMagicMat(kdMagicProfile(s),KD_FAN_LIGHT_FS,.5)),()=>mesh(kdMagicMat(kdMagicProfile(s),KD_MOON_FS,.5))])try{go();if(KD_SPELL_FX.length>26)flush()}catch(e){console.warn('Efekt hazırlığı',e.message)}
  if(me.kdArmor&&typeof kdArmorStarMake==='function'&&!me.kdArmor.stars)try{kdArmorStarMake(me.kdArmor,9)}catch(e){console.warn('Zırh yıldızı',e.message)}
  if(typeof kdKorGround==='function'){const q={x:P.x,z:P.z,obj:new THREE.Group()};q.obj.position.y=gY(P.x,P.z);kdKorGround(q,{color:'#ffffff'});for(const m of [q.obj.userData.korGround,q.obj.userData.korBeam]){q.obj.remove(m);m.frustumCulled=false;m.position.copy(at);scene.add(m);extra.push(m)}mesh(kdKorMat('#ffffff'))}
  const b=kdCreateBlessingAura();b.position.copy(at);extra.push(...b.children);const arena=kdArena;if(!arena)kdArenaMake(P.x,P.z);
  if(kdArena)kdArena.m.frustumCulled=false;show(b);flush();
  scene.remove(b);if(!arena)kdArenaDrop();
 }catch(e){console.warn('Efekt hazırlığı',e)}finally{
  for(const o of extra){o.removeFromParent();if(o.geometry!==KD_MAGIC_ORB_GEO)o.geometry.dispose();o.material.dispose()}
  while(kdGlows.length)kdGlowEnd(kdGlows.pop());kdClearSkillVfx();kdDepth--;playSnd=ps;later=lt}
}
{const old=enterWorld;enterWorld=async function(...a){const r=await old.apply(this,a);if(started)try{kdWarmEffects()}catch(e){console.warn(e)}return r}}
// Ekran kartı bağlantısı koparsa siyah ekranda kalma: kayıt alınır, oyun aynı yerden açılır.
{let gone=0;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(gone++)return;console.warn('Ekran kartı bağlantısı koptu');
 let last=0;try{last=+sessionStorage.getItem('kd_kopus')||0;sessionStorage.setItem('kd_kopus',Date.now())}catch(_){}
 if(Date.now()-last<20000){try{log('Ekran kartı yanıt vermiyor. Ayarlardan grafik kalitesini düşür.','#ff8a70')}catch(_){}return}
 setTimeout(kdReloadHere,900)})}
