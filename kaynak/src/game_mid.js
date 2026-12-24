
/* =================== OYUN: DÜNYA BAĞLANTISI =================== */
const BR={z:31,cx:riverX(31),half:22,w:3.1};
function deckY(x,z){if(Math.abs(z-BR.z)>BR.w||Math.abs(x-BR.cx)>BR.half)return -1e9;const u=(x-BR.cx)/BR.half;return 5.1+2.75*(1-u*u)}
const gY=(x,z)=>Math.max(H(x,z),deckY(x,z));
const isWater=(x,z,h=H(x,z))=>Math.abs(x-riverX(z))<30&&h<waterY(z)+.25;
const COL=[];
function walkable(x,z){if(Math.abs(x)>HALF-28||Math.abs(z)>HALF-28)return false;
 if(deckY(x,z)<-1e8){const h=H(x,z);if(isWater(x,z,h))return false;if(Math.abs(H(x+1,z)-H(x-1,z))+Math.abs(H(x,z+1)-H(x,z-1))>3.4)return false}
 for(const c of COL){const dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz<c.r*c.r)return false}return true}
const SAFE={x:VILLAGE.x,z:VILLAGE.z,r:50};
const SPAWN={x:VILLAGE.x+7,z:VILLAGE.z+8};
{const V=VILLAGE;for(const [x,z,r] of [[V.x-6,V.z-26,8.4],[V.x-30,V.z-8,6.2],[V.x+22,V.z-6,6.6],[V.x-24,V.z+22,5.8],[V.x+18,V.z+24,6.2],[V.x+4,V.z+36,5.2],[V.x-40,V.z+40,6.6],[V.x,V.z,1.6]])COL.push({x,z,r})}

/* ---------- karakter modelleri (Mixamo, iskelet animasyonlu) ---------- */
let WAR=null,MUT=null,ROCK=null;
async function loadChar(id){const r=await cachedFetch('assets/chars/'+id+'.json');const txt=await r.text();return await new Promise((res,rej)=>gltfL.parse(toGLB(txt),'',res,rej))}
function makeChar(g,h,matFn){const root=SkeletonUtils.clone(g.scene);root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(root,true);const s=h/Math.max(.01,bb.max.y-bb.min.y);
 root.scale.multiplyScalar(s);root.position.y=-bb.min.y*s;const mats=[];
 root.traverse(m=>{if(m.isMesh){m.castShadow=Q.shadow!=='none';m.receiveShadow=true;m.frustumCulled=false;m.material=matFn(m.material);mats.push(m.material)}});
 const obj=new THREE.Group();obj.add(root);const mixer=new THREE.AnimationMixer(root);const acts={};for(const c of g.animations)acts[c.name]=mixer.clipAction(c);return {obj,mixer,acts,mats}}
class Anim{constructor(c){this.c=c;this.cur=null;this.lock=0}
 _go(a,once,fade,ts){a.reset();a.enabled=true;a.setEffectiveTimeScale(ts);a.setEffectiveWeight(1);a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,once?1:Infinity);a.clampWhenFinished=once;
  if(this.cur&&this.cur!==a)a.crossFadeFrom(this.cur,fade,true);a.play();this.cur=a}
 loop(n,ts=1){if(this.lock>0)return;const a=this.c.acts[n];if(!a)return;if(this.cur===a){a.setEffectiveTimeScale(ts);return}this._go(a,false,.25,ts)}
 once(n,ts=1,fade=.1){const a=this.c.acts[n];if(!a)return 0;this._go(a,true,fade,ts);const d=a.getClip().duration/ts;this.lock=d*.9;return d}
 reset(){this.lock=0;this.cur=null;this.c.mixer.stopAllAction()}
 update(dt){this.lock-=dt;this.c.mixer.update(dt)}}
function tintMat(src,col,em,rough=.74){const m=src.clone();m.metalness=0;m.roughness=rough;m.envMapIntensity=.85;m.color=new THREE.Color(1,1,1).lerp(new THREE.Color(col),.42);
 m.emissive=new THREE.Color(em||0);m.emissiveIntensity=1;m.userData.baseEm=m.emissive.clone();return reg(m)}

/* ---------- Kut Çekirdeği: yosunlu kaya + ışıyan kristal kümesi ---------- */
const crystalGeo=(()=>{const parts=[];const mk=(r,h)=>{const a=new THREE.CylinderGeometry(r*.82,r,h,6,1,false);a.translate(0,h/2,0);const b=new THREE.ConeGeometry(r*.82,r*1.9,6);b.translate(0,h+r*.95,0);
  const m=mergeGeometries([a.toNonIndexed(),b.toNonIndexed()]);m.computeVertexNormals();return m};
 const spec=[[.55,3.4,0,0,0,0],[.36,2.3,.55,.2,.42,.3],[.32,2,-.5,-.15,-.38,.5],[.28,1.6,.1,-.55,.2,-.45],[.24,1.3,-.25,.5,-.3,-.35],[.2,1.1,.62,-.35,.5,.1]];
 for(const [r,h,x,z,tx,tz] of spec){const g=mk(r,h);g.rotateX(tz);g.rotateZ(-tx);g.translate(x,0,z);parts.push(g)}return mergeGeometries(parts)})();
function buildStone(c){const g=new THREE.Group();
 if(ROCK){const r=ROCK.scene.clone(true);r.scale.setScalar(1.25);r.position.y=-.5;r.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;reg(m.material)}});g.add(r)}
 const col=new THREE.Color(c.color);const mat=reg(new THREE.MeshPhysicalMaterial({color:col.clone().lerp(new THREE.Color(0xffffff),.25),emissive:col,emissiveIntensity:.9,roughness:.12,metalness:0,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.4,transparent:true,opacity:.93}));
 const cr=new THREE.Mesh(crystalGeo,mat);cr.position.y=1.1;cr.castShadow=true;g.add(cr);
 const rune=new THREE.Mesh(new THREE.RingGeometry(2.6,2.85,64),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
 rune.rotation.x=-Math.PI/2;rune.position.y=.12;g.add(rune);g.userData={cr,rune,mat,mats:[mat]};return g}

/* ---------- VARLIKLAR ---------- */
const ents=[];
const cfgOf=e=>e.kind==='mob'?CFG.monsters[e.type]:e.kind==='stone'?CFG.stones[e.type]:CFG.bosses[e.type];
const sizeOf=e=>e.kind==='stone'?2.2:(cfgOf(e).size||1);
function zonePoint(c){for(let t=0;t<80;t++){const a=R(0,6.283),r=Math.sqrt(Math.random())*c.zr,x=c.zx+Math.cos(a)*r,z=c.zz+Math.sin(a)*r;if(walkable(x,z)&&Math.hypot(x-SAFE.x,z-SAFE.z)>SAFE.r+8)return[x,z]}return[c.zx,c.zz]}
function charFor(kind,c){const ch=makeChar(MUT,2.4,m=>tintMat(m,c.color,kind==='boss'?0x200404:0));ch.obj.scale.setScalar(c.size||1);return ch}
function addEnt(e){e.obj.userData.ent=e;scene.add(e.obj);ents.push(e);return e}
function spawnMob(type,guard,x,z){const c=CFG.monsters[type];const ch=charFor('mob',c);
 const e=addEnt({kind:'mob',type,obj:ch.obj,ch,an:new Anim(ch),mats:ch.mats,guard:!!guard,hp:c.hp,maxhp:c.hp,x:0,z:0,hx:0,hz:0,state:'idle',atkT:0,sT:R(1,c.sCd),wait:R(0,3),wp:null,dead:false,rT:0,face:R(0,6),flash:0,ac:R(0,1)});
 if(x===undefined)[x,z]=zonePoint(c);e.x=e.hx=x;e.z=e.hz=z;e.an.loop('idle');return e}
function spawnStone(type){const c=CFG.stones[type];const obj=buildStone(c);const e=addEnt({kind:'stone',type,obj,mats:obj.userData.mats,hp:c.hp,maxhp:c.hp,x:0,z:0,dead:false,rT:0,waveDone:0,sT:c.sCd,flash:0,face:0});
 [e.x,e.z]=zonePoint(c);return e}
function spawnBoss(type){const c=CFG.bosses[type];const ch=charFor('boss',c);
 const e=addEnt({kind:'boss',type,obj:ch.obj,ch,an:new Anim(ch),mats:ch.mats,hp:c.hp,maxhp:c.hp,x:c.x,z:c.z,hx:c.x,hz:c.z,state:'idle',atkT:0,slT:4,chT:6,dead:false,rT:0,face:0,flash:0,sum1:false,sum2:false,enr:false,charge:null,ac:0});
 e.an.loop('idle');return e}
function removeEnt(e){scene.remove(e.obj);const i=ents.indexOf(e);if(i>=0)ents.splice(i,1);if(target===e)setTarget(null)}
function syncCounts(){for(const [t,c] of Object.entries(CFG.monsters)){const l=ents.filter(e=>e.kind==='mob'&&e.type===t&&!e.guard);for(let i=l.length;i<c.count;i++)spawnMob(t);for(let i=c.count;i<l.length;i++)removeEnt(l[i])}
 for(const [t,c] of Object.entries(CFG.stones)){const l=ents.filter(e=>e.kind==='stone'&&e.type===t);for(let i=l.length;i<c.count;i++)spawnStone(t);for(let i=c.count;i<l.length;i++)removeEnt(l[i])}}
const setEm=(e,r,g,b)=>{for(const m of e.mats)m.emissive.setRGB(r,g,b)};
const resetEm=e=>{for(const m of e.mats){if(e.kind==='stone')m.emissive.set(cfgOf(e).color);else if(e.enr)m.emissive.setRGB(.3,0,0);else m.emissive.copy(m.userData.baseEm||new THREE.Color(0))}};

/* ---------- EFEKTLER ---------- */
const G={b:new THREE.BoxGeometry(1,1,1),s:new THREE.SphereGeometry(1,12,10),cy:new THREE.CylinderGeometry(1,1,1,16,1,true),ring:new THREE.RingGeometry(.86,1,64),disc:new THREE.CircleGeometry(1,48)};
const MPOOL=new Map();
function poolMat(map,color,op){const k=map?map.uuid:'_';let L=MPOOL.get(k);if(!L)MPOOL.set(k,L=[]);let m=L.pop();if(!m){m=new THREE.MeshBasicMaterial({map:map||null,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});m.userData.pk=k}m.color.set(color);m.opacity=op;m.visible=true;return m}
function releaseMats(o){o.traverse(c=>{const m=c.material;if(m&&m.userData&&m.userData.pk){const L=MPOOL.get(m.userData.pk);if(L&&L.length<400&&!L.includes(m))L.push(m)}})}
const fxMat=(color,op=1)=>poolMat(null,color,op);
const fx=[];
function addFx(mesh,life,upd){scene.add(mesh);fx.push({mesh,life,t:0,upd})}
function ringFx(x,y,z,r,color,life=.5){const m=new THREE.Mesh(G.ring,fxMat(color));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);addFx(m,life,(f,k)=>{const s=r*(.25+.75*k);m.scale.set(s,s,s);m.material.opacity=1-k})}
function pillarFx(x,z,color){const y=H(x,z);const m=new THREE.Mesh(G.cy,fxMat(color));m.position.set(x,y+12,z);addFx(m,.5,(f,k)=>{m.scale.set(.5*(1-k)+.08,24,.5*(1-k)+.08);m.material.opacity=1-k})}
function sparkFx(x,y,z,color,n=6){for(let i=0;i<n;i++){const m=new THREE.Mesh(G.s,fxMat(color));m.scale.setScalar(.07);m.position.set(x,y,z);const v=new THREE.Vector3(R(-1,1),R(.4,1.5),R(-1,1)).multiplyScalar(5);
 addFx(m,.45,(f,k)=>{m.position.addScaledVector(v,1/60);v.y-=.25;m.material.opacity=1-k})}}
const tele=[];
function teleFx(x,z,r,t,dmg){const g=new THREE.Group();const y=H(x,z)+.15;const a=new THREE.Mesh(G.ring,fxMat(0xff3322,.9));const b=new THREE.Mesh(G.disc,fxMat(0xff2211,.22));
 a.rotation.x=b.rotation.x=-Math.PI/2;g.add(a,b);g.position.set(x,y,z);g.scale.setScalar(r);scene.add(g);tele.push({g,b,x,z,r,t,T:t,dmg})}
const shieldFx=new THREE.Mesh(new THREE.SphereGeometry(1.25,32,16),fxMat(0x6ab8ff,.16));shieldFx.scale.set(1,1.5,1);shieldFx.visible=false;scene.add(shieldFx);
const hitQ=[];const later=(t,fn)=>hitQ.push({t,fn});

/* ---------- HASAR YAZILARI ---------- */
const dmgs=[];const DL=$('#dmgs');
function pop(x,y,z,txt,cls=''){const el=document.createElement('div');el.className='dmg '+cls;el.textContent=txt;DL.appendChild(el);dmgs.push({el,p:new THREE.Vector3(x+R(-.6,.6),y,z+R(-.6,.6)),t:0});if(dmgs.length>60){const d=dmgs.shift();d.el.remove()}}

/* ---------- OYUN DURUMU ---------- */
const keys={};let target=null,started=false,god=false;
let atkCd=0,potCd=0,dead=false,deadT=0,lastHurt=0,shield=0,now=0,face=0,moving=false,combo=0,comboT=0,dash=null;
const cds=[0,0,0,0];
let yaw=Math.PI*.15,pitch=.38,dist=9,distT=9;
let me=null;
function setTarget(e){target=e;$('#tf').hidden=!e;updTF()}
function updTF(){if(!target)return;const c=cfgOf(target);if(!c){setTarget(null);return}
 $('#tfn').textContent=c.name;$('#tfl').textContent=`Sv. ${c.lvl}`+(target.kind==='boss'?' · PATRON':target.kind==='stone'?' · Kut Çekirdeği':'');
 $('#tfb').style.width=clamp(target.hp/target.maxhp*100,0,100)+'%';$('#tfh').textContent=`${fmt(Math.max(0,target.hp))} / ${fmt(target.maxhp)}`;
 $('#tfs').textContent=target.kind==='stone'?`Koruyucu dalgası: ${target.waveDone}/${c.waves} · Yetenek: ${c.skill}`:target.kind==='boss'?(target.enr?'ÖFKELİ! Saldırılar hızlandı':`Yetenekler: Yer Darbesi, Hücum, Çağırma`):`Yetenek: ${c.skill}`}
const canBeHit=()=>!dead;
const inSafe=()=>Math.hypot(P.x-SAFE.x,P.z-SAFE.z)<SAFE.r;
const d2=e=>Math.hypot(e.x-P.x,e.z-P.z);
const reach=e=>1.9+sizeOf(e)*.9;
function nearest(r){let b=null,bd=r;for(const e of ents){if(e.dead)continue;const d=d2(e);if(d<bd){bd=d;b=e}}return b}

function hurtEnt(e,mult){if(e.dead)return;const c=cfgOf(e);let base=S.atk*R(.9,1.1)*mult;let def=c.def,cls='';
 if(Math.random()*100<S.pierce){def=0}
 let d=Math.max(1,base-def);d*=1+(e.kind==='mob'?S.vsmon:e.kind==='stone'?S.vsstone:S.vsboss)/100;
 const crit=Math.random()*100<S.crit;if(crit){d*=2;cls='cr'}
 if(c.lvl>P.lvl+6)d*=.7;d=Math.round(d);e.hp-=d;e.flash=.12;
 const s=sizeOf(e),hy=e.kind==='stone'?4.5:2.6*s;pop(e.x,H(e.x,e.z)+hy+.6,e.z,fmt(d),cls);crit?sfx.crit():sfx.hit();sparkFx(e.x,H(e.x,e.z)+hy*.55,e.z,crit?0xffc84a:0xffe8c8,crit?10:5);
 if(S.leech>0){const h=d*S.leech/100;P.hp=Math.min(S.hp,P.hp+h)}
 if(e.kind!=='stone'&&e.state!=='return')e.state='chase';
 if(e.kind==='stone'){const th=Math.floor((1-e.hp/e.maxhp)*(c.waves+1));while(e.waveDone<Math.min(th,c.waves)){e.waveDone++;
  for(let i=0;i<c.gCount;i++){const a=R(0,6.28);const m=spawnMob(c.guard,true,e.x+Math.cos(a)*5,e.z+Math.sin(a)*5);m.state='chase';m.an.once('roar',1.3)}log(`${c.name} koruyucularını çağırdı! (${e.waveDone}/${c.waves})`,'#d8a8ff');ringFx(e.x,H(e.x,e.z)+.3,e.z,10,new THREE.Color(c.color).getHex(),.7)}}
 if(e.hp<=0)kill(e);if(e===target)updTF()}

function kill(e){const c=cfgOf(e);e.dead=true;if(e.an){e.an.once('death',1,.15);e.an.lock=99;e.dyingT=2.6}else e.obj.visible=false;
 const lf=P.lvl>c.lvl+8?.25:1;const ex=Math.round(c.exp*(1+S.expb/100)*lf);gainExp(ex);P.gold+=c.gold;pop(e.x,H(e.x,e.z)+3,e.z,`+${fmt(ex)} TP`,'xp');
 const mult=e.kind==='boss'?8:e.kind==='stone'?3:1,D=CFG.drops;
 for(let i=0;i<mult;i++){
  if(Math.random()*100<D.item*(e.kind==='mob'?1:3)){const it=newItem(SLOTS[RI(0,4)],c.lvl);if(P.inv.length<40){P.inv.push(it);log(`Ganimet: ${itemName(it)}`,TC[it.tier]);sfx.drop()}else log('Envanter dolu!','#ff8a70')}
  if(Math.random()*100<D.change*(e.kind==='mob'?1:2)){P.mats.change++;log('Ganimet: Efsun Değiştirme','#9fd0ff')}
  if(Math.random()*100<D.add*(e.kind==='mob'?1:2)){P.mats.add++;log('Ganimet: Efsun Ekleme','#9fd0ff')}
  if(Math.random()*100<D.protect*(e.kind==='mob'?1:2)){P.mats.protect++;log('Ganimet: Koruma Tılsımı','#f3d36a')}
  if(Math.random()*100<D.potion){P.pot++}}
 if(e.kind==='boss'){banner(`${c.name} yenildi!`);log(`${c.name} yenildi! +${fmt(c.gold)} akçe`,'#f3d36a');ringFx(e.x,H(e.x,e.z)+.5,e.z,25,0xffd24a,1.2)}
 if(e.kind==='stone'){log(`${c.name} kırıldı! +${fmt(c.gold)} akçe`,'#d8a8ff');ringFx(e.x,H(e.x,e.z)+.5,e.z,14,new THREE.Color(c.color).getHex(),.9);for(let i=0;i<5;i++)pillarFx(e.x+R(-3,3),e.z+R(-3,3),new THREE.Color(c.color).getHex());e.obj.visible=false}
 if(e.guard){e.rT=1e9;e.removeAfter=true}else e.rT=e.kind==='mob'?14:c.respawn;
 if(target===e)setTarget(null);refreshWins()}
function gainExp(x){P.exp+=x;while(P.exp>=need(P.lvl)){P.exp-=need(P.lvl);P.lvl++;calc();P.hp=S.hp;P.mp=S.mp;banner(`Seviye ${P.lvl}!`);sfx.lvl();log(`Seviye atladın: ${P.lvl}`,'#f3d36a');ringFx(P.x,P.y+.3,P.z,6,0xffd24a,1);pillarFx(P.x,P.z,0xffd24a)}}
function hurtMe(d,raw){if(god||dead)return;if(!raw)d=Math.max(1,d-S.def*.6);d*=1-S.reduce/100;if(shield>0)d*=1-CFG.skills[2].reduce/100;d=Math.round(d);
 P.hp-=d;lastHurt=now;pop(P.x,P.y+2.6,P.z,'-'+fmt(d),'me');if(P.hp<=0){P.hp=0;die()}else if(me&&me.an.lock<=0&&Math.random()<.3)me.an.once('hit',1.3)}
function die(){dead=true;deadT=4;$('#dead').hidden=false;setTarget(null);if(me){me.an.once('death',1,.15);me.an.lock=99}for(const e of ents)if(e.state==='chase')e.state='return'}

/* ---------- SALDIRI VE YETENEKLER ---------- */
function faceTo(e){face=Math.atan2(e.x-P.x,e.z-P.z)}
function basicAttack(){if(atkCd>0||dead||dash)return;let t=target&&!target.dead?target:null;if(!t||d2(t)>reach(t)+.5){const n=nearest(5.5);if(n&&d2(n)<=reach(n)+.5){t=n;setTarget(n)}}
 if(!t)return;if(d2(t)>reach(t)+.5)return;faceTo(t);const sp=1+S.aspd/100;atkCd=CFG.player.atkSpeed/sp*1.35;
 if(now-comboT>1.4)combo=0;const seq=[['atk1',.22],['atk2',.26],['atk3',.3]];const s=seq[combo%3];combo++;comboT=now;if(me)me.an.once(s[0],1.45*sp);
 later(s[1]/sp,()=>{if(!t.dead&&d2(t)<=reach(t)+1.2)hurtEnt(t,combo%3===0?1.25:1)})}
function inR(x,z,r){return ents.filter(e=>!e.dead&&Math.hypot(e.x-x,e.z-z)<r+sizeOf(e)*.6)}
function skill(i){if(dead||i>3)return;const s=CFG.skills[i];if(cds[i]>0)return;if(P.mp<s.mp){log('Yeterli MP yok','#9fd0ff');return}
 P.mp-=s.mp;cds[i]=s.cd;pop(P.x,P.y+3,P.z,s.name,'sk');
 if(i===0){if(me)me.an.once('atk3',1.6);later(.35,()=>{ringFx(P.x,P.y+.4,P.z,s.radius,0xffe9a8,.45);ringFx(P.x,P.y+1.2,P.z,s.radius*.8,0xffffff,.35);inR(P.x,P.z,s.radius).forEach(e=>hurtEnt(e,s.mult))})}
 if(i===1){const fx_=Math.sin(face),fz=Math.cos(face);dash={dx:fx_,dz:fz,left:s.dist,hit:new Set(),s};if(me)me.an.once('run',2.2,.05)}
 if(i===2){shield=s.dur;if(me)me.an.once('block',1);log(`${s.name}: ${s.dur} sn boyunca %${s.reduce} hasar azaltma`,'#9fd0ff')}
 if(i===3){const x=P.x,z=P.z;if(me)me.an.once('power',1.2);ringFx(x,P.y+.4,z,s.radius,0x9fd0ff,.6);later(.9,()=>{for(let k=0;k<8;k++){const a=R(0,6.28),r=R(0,s.radius);pillarFx(x+Math.cos(a)*r,z+Math.sin(a)*r,0xbfe0ff)}ringFx(x,H(x,z)+.4,z,s.radius,0xffffff,.5);inR(x,z,s.radius).forEach(e=>hurtEnt(e,s.mult))})}}
function potion(){if(potCd>0||dead)return;if(P.pot<=0){log('HP iksiri kalmadı','#ff8a70');return}P.pot--;potCd=1;const h=Math.round(S.hp*.35);P.hp=Math.min(S.hp,P.hp+h);pop(P.x,P.y+2.6,P.z,'+'+fmt(h),'hl');tone(660,.15,'sine',.04)}
const mountSoon=()=>log('Binekler yeni grafik sistemine taşınıyor; bir sonraki güncellemede geliyor.','#f3d36a');

/* ---------- GİRDİ ---------- */
const typing=e=>e.target&&e.target.matches&&e.target.matches('input,textarea,select');
addEventListener('keydown',e=>{if(typing(e))return;const k=e.code;
 if(k==='F10'||k==='KeyP'){e.preventDefault();toggleWin('wAdm');return}
 if(k==='Escape'){closeAll();return}
 if(!started||PAUSED||PAUSED_LD||dead)return;keys[k]=true;
 if(k==='Space'||k==='Tab'||MOVE_KEYS.has(k))e.preventDefault();
 if(e.repeat)return;
 ({Digit1:()=>skill(0),Digit2:()=>skill(1),Digit3:()=>skill(2),Digit4:()=>skill(3),KeyQ:potion,KeyR:mountSoon,KeyF:mountSoon,
   Tab:()=>{const n=nearest(35);if(n)setTarget(n)},KeyI:()=>toggleWin('wInv'),KeyU:()=>toggleWin('wUp'),KeyK:()=>toggleWin('wEf'),KeyH:()=>{$('#intro').hidden=!$('#intro').hidden}}[k]||(()=>{}))()});
addEventListener('keyup',e=>{keys[e.code]=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
// Text input must not steer the avatar; clicking ordinary panel buttons does not reset keys.
addEventListener('focusin',e=>{if(typing(e))for(const k in keys)keys[k]=false});
/* fare girdisi game_ctl.js içinde (Girdi Yöneticisi) */

/* ---------- GÜNCELLEME ---------- */
function stepTo(e,tx,tz,spd,dt){const dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz);if(d<.05)return true;const s=Math.min(d,spd*dt);const nx=e.x+dx/d*s,nz=e.z+dz/d*s;
 if(!isWater(nx,nz)||deckY(nx,nz)>-1e8){e.x=nx;e.z=nz}e.face=Math.atan2(dx,dz);e.moving=true;return d<=s}
function mobAttack(e,c,m){e.atkT=1.6;const ua=e.an;const clip=m>1?'atk3':(Math.random()<.5?'atk1':'atk2');const d=ua.once(clip,1.25);
 if(m>1){pop(e.x,H(e.x,e.z)+sizeOf(e)*2.6+1.2,e.z,c.skill,'sk');ringFx(P.x,P.y+.3,P.z,2.5,0xff5040,.35)}
 later(Math.min(.55,d*.45),()=>{if(!e.dead&&d2(e)<reach(e)+1)hurtMe(c.atk*m*R(.9,1.1))})}
function updMob(e,dt){const c=cfgOf(e);const d=d2(e);const hd=Math.hypot(e.x-e.hx,e.z-e.hz);e.moving=false;
 if(e.state==='idle'){if(!e.guard){if(e.wait>0)e.wait-=dt;else{if(!e.wp){const a=R(0,6.28),r=R(2,12);e.wp=[e.hx+Math.cos(a)*r,e.hz+Math.sin(a)*r]}if(stepTo(e,e.wp[0],e.wp[1],c.spd*.3,dt)){e.wp=null;e.wait=R(3,8)}}}
  if(d<c.aggro*(typeof kdNinGizK==='function'?kdNinGizK():1)&&canBeHit()&&!inSafe()){e.state='chase';if(Math.random()<.5)e.an.once('roar',1.4)}}
 else if(e.state==='chase'){if(!canBeHit()||inSafe()||(!e.guard&&hd>45)){e.state='return';return}
  if(e.an.lock>0)return;
  if(d>reach(e)-.3+.6)stepTo(e,P.x,P.z,c.spd,dt);else{e.face=Math.atan2(P.x-e.x,P.z-e.z);e.atkT-=dt;e.sT-=dt;
   if(e.atkT<=0){let m=1;if(e.sT<=0){m=c.sMult;e.sT=c.sCd}mobAttack(e,c,m)}}}
 else if(e.state==='return'){if(e.guard){e.state='idle';return}if(stepTo(e,e.hx,e.hz,c.spd*1.4,dt)){e.state='idle';e.hp=e.maxhp}else e.hp=Math.min(e.maxhp,e.hp+e.maxhp*.2*dt)}}
function updBoss(e,dt){const c=cfgOf(e);const d=d2(e);const hd=Math.hypot(e.x-e.hx,e.z-e.hz);e.moving=false;const em=e.enr?.6:1,sp=c.spd*(e.enr?1.4:1);
 if(!e.enr&&e.hp/e.maxhp*100<c.enrage){e.enr=true;banner(`${c.name} öfkelendi!`,true);resetEm(e);e.an.once('roar',1.2)}
 if(!e.sum1&&e.hp/e.maxhp<.7||!e.sum2&&e.hp/e.maxhp<.4){if(e.hp/e.maxhp<.4)e.sum2=true;e.sum1=true;e.an.once('roar',1.3);for(let i=0;i<c.sumCount;i++){const a=R(0,6.28);const m=spawnMob(c.summon,true,e.x+Math.cos(a)*7,e.z+Math.sin(a)*7);m.state='chase'}log(`${c.name} yardımcılarını çağırdı!`,'#ff8a70');ringFx(e.x,H(e.x,e.z)+.4,e.z,14,0xff5040,.8)}
 if(e.state==='idle'){if(hd>1)stepTo(e,e.hx,e.hz,sp*.5,dt);if(d<24&&canBeHit()){e.state='chase';e.an.once('roar',1.1)}return}
 if(e.state==='return'){if(stepTo(e,e.hx,e.hz,sp*1.5,dt)){e.state='idle';e.hp=e.maxhp;e.sum1=e.sum2=e.enr=false;resetEm(e)}return}
 if(!canBeHit()||hd>75||inSafe()){e.state='return';e.charge=null;return}
 if(e.charge){e.charge.t-=dt;const done=stepTo(e,e.charge.x,e.charge.z,sp*4.5,dt);if(done||e.charge.t<=0){if(d2(e)<4+c.size*.6)hurtMe(c.chargeDmg,true);ringFx(e.x,H(e.x,e.z)+.3,e.z,5,0xff7a40,.4);e.charge=null}return}
 if(e.an.lock>0)return;
 e.slT-=dt;e.chT-=dt;
 if(e.slT<=0){e.slT=c.slamCd*em;e.an.once('atk3',1.2);teleFx(P.x,P.z,c.slamR,1.4,c.slamDmg*(e.enr?1.3:1));pop(e.x,H(e.x,e.z)+c.size*2.6+1.5,e.z,'Yer Darbesi','sk');return}
 else if(e.chT<=0&&d>7){e.chT=c.chargeCd*em;e.charge={x:P.x,z:P.z,t:1};pop(e.x,H(e.x,e.z)+c.size*2.6+1.5,e.z,'Hücum!','sk');return}
 if(d>reach(e)-.3)stepTo(e,P.x,P.z,sp,dt);else{e.face=Math.atan2(P.x-e.x,P.z-e.z);e.atkT-=dt;if(e.atkT<=0){e.atkT=1.8*em;const dd=e.an.once(Math.random()<.5?'atk1':'atk2',1.15);later(Math.min(.6,dd*.45),()=>{if(!e.dead&&d2(e)<reach(e)+1.5)hurtMe(c.atk*(e.enr?1.3:1)*R(.9,1.1))})}}}
function updStone(e,dt){const c=cfgOf(e);const u=e.obj.userData;u.cr.rotation.y+=dt*.25;u.rune.rotation.z+=dt*.6;const k=.75+.35*Math.sin(now*2.2+e.x);u.mat.emissiveIntensity=e.flash>0?2:k;u.rune.material.opacity=.35+.25*k;
 if(d2(e)<12&&canBeHit()){e.sT-=dt;if(e.sT<=0){e.sT=c.sCd;ringFx(e.x,H(e.x,e.z)+.4,e.z,8,new THREE.Color(c.color).getHex(),.6);pop(e.x,H(e.x,e.z)+5.5,e.z,c.skill,'sk');if(d2(e)<8)hurtMe(c.sDmg,true)}}}

let saveT=0,mmT=0,hudT=0,frameN=0;
const tv=new THREE.Vector3();
function update(dt){now+=dt;frameN++;
 if(dead){deadT-=dt;if(deadT<=0){dead=false;$('#dead').hidden=true;P.x=SPAWN.x;P.z=SPAWN.z;P.y=gY(P.x,P.z);P.hp=S.hp;P.mp=S.mp;if(me){me.an.reset();me.an.loop('idle')}log('Köyde dirildin','#9fd0ff')}}
 let ix=0,iz=0;if(keys.KeyW||keys.ArrowUp)iz+=1;if(keys.KeyS||keys.ArrowDown)iz-=1;if(keys.KeyA||keys.ArrowLeft)ix-=1;if(keys.KeyD||keys.ArrowRight)ix+=1;
 moving=false;
 if(!dead){
  if(dash){const st=Math.min(dash.left,40*dt);for(let k=0;k<st;k+=.5){const nx=P.x+dash.dx*.5,nz=P.z+dash.dz*.5;if(!walkable(nx,nz)){dash.left=0;break}P.x=nx;P.z=nz;inR(P.x,P.z,dash.s.radius).forEach(e=>dash.hit.add(e))}
   dash.left-=st;face=Math.atan2(dash.dx,dash.dz);if(dash.left<=0){dash.hit.forEach(e=>hurtEnt(e,dash.s.mult));ringFx(P.x,gY(P.x,P.z)+.4,P.z,dash.s.radius,0xff9a50,.4);if(me&&!/^kd_wsk_dash/.test(kdFlowClip()))me.an.once('atk2',1.5);dash=null}}
  else{const fx_=-Math.sin(yaw),fz=-Math.cos(yaw),rx=-fz,rz=fx_;let dx=fx_*iz+rx*ix,dz=fz*iz+rz*ix;
   if(!ix&&!iz&&keys.Space&&target&&!target.dead){const d=d2(target);if(d>reach(target)&&d<40){dx=target.x-P.x;dz=target.z-P.z}}
   const L=Math.hypot(dx,dz);const walk=keys.ShiftLeft||keys.ShiftRight;const spd=CFG.player.walk*(1+S.mspd/100)*(walk?.38:1);
   const atking=me&&me.an.lock>0&&me.an.cur&&/atk|kick|power/.test(me.an.cur.getClip().name);
   if(L>0&&!atking){dx/=L;dz/=L;const nx=P.x+dx*spd*dt,nz=P.z+dz*spd*dt;if(walkable(nx,P.z))P.x=nx;if(walkable(P.x,nz))P.z=nz;face=Math.atan2(dx,dz);moving=true}
   if(keys.Space)basicAttack()}
  P.y=gY(P.x,P.z)}
 atkCd-=dt;potCd-=dt;shield-=dt;for(let i=0;i<4;i++)cds[i]=Math.max(0,cds[i]-dt);
 for(let i=hitQ.length-1;i>=0;i--){const h=hitQ[i];h.t-=dt;if(h.t<=0){hitQ.splice(i,1);h.fn()}}
 if(!dead){P.mp=Math.min(S.mp,P.mp+S.mp*.02*dt);if(now-lastHurt>5)P.hp=Math.min(S.hp,P.hp+S.hp*.03*dt)}
 // oyuncu modeli
 if(me){me.obj.position.set(P.x,P.y,P.z);let df=face-me.obj.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));me.obj.rotation.y+=df*Math.min(1,dt*12);
  if(!dead){const walk=keys.ShiftLeft||keys.ShiftRight;if(moving)me.an.loop(walk?'walk':'run',walk?1:Math.min(1.5,CFG.player.walk*(1+S.mspd/100)/9*1.05));else me.an.loop('idle')}
  me.an.update(dt)}
 shieldFx.visible=shield>0;if(shield>0){shieldFx.position.set(P.x,P.y+1.2,P.z);shieldFx.material.opacity=.1+.06*Math.sin(now*6)}
 // varlıklar
 for(const e of ents.slice()){
  if(e.dead){if(e.dyingT>0){e.dyingT-=dt;if(e.an)e.an.update(dt);if(e.dyingT<=0){e.obj.visible=false;if(e.removeAfter){removeEnt(e);continue}}}
   e.rT-=dt;if(e.rT<=0){const c=cfgOf(e);e.dead=false;e.obj.visible=true;e.hp=e.maxhp=c.hp;e.flash=0;if(e.an){e.an.reset();e.an.loop('idle')}
    if(e.kind==='mob'){[e.x,e.z]=zonePoint(c);e.hx=e.x;e.hz=e.z;e.state='idle'}else if(e.kind==='stone'){[e.x,e.z]=zonePoint(c);e.waveDone=0}else{e.x=e.hx=c.x;e.z=e.hz=c.z;e.state='idle';e.sum1=e.sum2=e.enr=false;resetEm(e)}}continue}
  const d=d2(e);const far=d>230;e.obj.visible=!far;if(far&&e.state!=='chase')continue;
  if(e.kind==='mob')updMob(e,dt);else if(e.kind==='boss')updBoss(e,dt);else updStone(e,dt);
  if(e.dead)continue;
  e.obj.position.set(e.x,H(e.x,e.z),e.z);
  if(e.kind!=='stone'){let r=e.face-e.obj.rotation.y;r=Math.atan2(Math.sin(r),Math.cos(r));e.obj.rotation.y+=r*Math.min(1,dt*8);
   const c=cfgOf(e);e.an.loop(e.moving?(e.state==='idle'?'walk':'run'):'idle',e.moving?(e.state==='idle'?1:Math.min(1.4,c.spd/6)):1);
   // animasyon seviyesi: yakında her kare, uzakta seyrek
   const step=d<70?1:d<140?2:4;e.ac+=dt;if(frameN%step===0){e.an.update(e.ac);e.ac=0}}
  if(e.flash>0){e.flash-=dt;if(e.kind!=='stone')setEm(e,.45,.12,.06)}else if(e.flashOn!==false&&e.kind!=='stone'){resetEm(e)}}
 for(let i=tele.length-1;i>=0;i--){const t=tele[i];t.t-=dt;t.b.material.opacity=.15+.35*(1-t.t/t.T);if(t.t<=0){scene.remove(t.g);tele.splice(i,1);ringFx(t.x,H(t.x,t.z)+.4,t.z,t.r,0xff6030,.5);sparkFx(t.x,H(t.x,t.z)+.5,t.z,0xffa060,12);
  if(Math.hypot(P.x-t.x,P.z-t.z)<t.r&&canBeHit())hurtMe(t.dmg,true)}}
 for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.t+=dt;f.upd(f,clamp(f.t/f.life,0,1));if(f.t>=f.life){scene.remove(f.mesh);releaseMats(f.mesh);fx.splice(i,1)}}
 // kamera (yere ve nesnelere gömülmez)
 dist+=(distT-dist)*Math.min(1,dt*6);const tx=P.x,ty=P.y+1.7,tz=P.z;
 let cx=tx+dist*Math.cos(pitch)*Math.sin(yaw),cz=tz+dist*Math.cos(pitch)*Math.cos(yaw),cy=ty+dist*Math.sin(pitch);cy=Math.max(cy,gY(cx,cz)+1.2);
 camera.position.set(cx,cy,cz);camera.lookAt(tx,ty,tz);
 // yazılar
 const w=innerWidth,h=innerHeight;
 for(let i=dmgs.length-1;i>=0;i--){const d=dmgs[i];d.t+=dt;d.p.y+=dt*1.5;if(d.t>1.1){d.el.remove();dmgs.splice(i,1);continue}tv.copy(d.p).project(camera);
  if(tv.z>1){d.el.style.display='none';continue}d.el.style.display='';d.el.style.left=(tv.x*.5+.5)*w+'px';d.el.style.top=(-tv.y*.5+.5)*h+'px';d.el.style.opacity=d.t>.75?(1.1-d.t)/.35:1}
 hudT-=dt;if(hudT<=0){hudT=.1;updHud()}mmT-=dt;if(mmT<=0){mmT=.15;drawMini()}
 saveT-=dt;if(saveT<=0){saveT=8;save()}}
