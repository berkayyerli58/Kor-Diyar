
/* =================== SINIFLAR (veri tabanlı) =================== */
// tür: nova (çevre alanı), dash (atılma), buff (güçlendirme), ground (fareyle alan), line (mermi hattı), heal (iyileştirme), multi (çoklu hedef)
const CLASSES={
 war:{n:'Savaşçı',model:'cls_warrior',h:1.84,range:0,col:0xffd8a0,mods:{hp:1.25,mp:.8,atk:1.1,def:1.35},weapon:true,mat:{metalness:.12,roughness:.68},
  d:'Ağır metal zırh ve iki elli kılıç. Yüksek can ve savunma; yakından ağır, etkili darbeler.',
  skills:[{n:'Kılıç Hilali',t:'nova',mult:1.7,radius:7,mp:15,cd:4,anim:'atk3',lvl:1,col:0xffe0a0},{n:'Hücum',t:'dash',mult:2.2,radius:4,mp:20,cd:7,dist:13,lvl:1,col:0xff9a50},
   {n:'Hava Kılıcı',t:'buff',fx:'atkp',v:25,dur:45,mp:30,cd:50,lvl:1,col:0x9edfff,anim:'power'},{n:'Yere Ağır Darbe',t:'ground',mult:3.6,radius:9,mp:45,cd:14,lvl:1,style:'quake',col:0xffb060,anim:'jumpatk'},
   {n:'Döner Saldırı',t:'nova',mult:2.4,radius:6,mp:30,cd:9,anim:'kick',lvl:10,col:0xfff0c0},{n:'Şok Dalgası',t:'line',mult:2.8,mp:35,cd:10,range:18,lvl:20,col:0xffc070,anim:'atk2'},
   {n:'Savunma Kalkanı',t:'buff',fx:'guard',v:45,dur:9,mp:40,cd:26,lvl:30,col:0x9fd0ff,anim:'block'},{n:'Savaş Öfkesi',t:'buff',fx:'atkp',v:35,dur:15,mp:60,cd:60,lvl:40,col:0xff3a2a,anim:'power'}],
  passives:[{n:'Çelik Deri',d:'Savunma +%10',st:'defp',v:10},{n:'Ağır Kol',d:'Saldırı +%6',st:'atkp',v:6},{n:'Dayanıklılık',d:'Maks. HP +%8',st:'hpp',v:8},{n:'Savaş Ustalığı',d:'Kritik +%4',st:'crit',v:4}]},
 asn:{n:'Suikastçı',model:'cls_assassin',h:1.72,range:15,col:0xb0ffb0,mods:{hp:.92,mp:1,atk:1.05,def:.85,crit:10,aspd:10},mat:{metalness:.15,roughness:.7},proj:'arrow',
  d:'Hafif deri zırh ve yay. Çevik, uzaktan hızlı ve kritik saldırılar.',
  skills:[{n:'Ok Yağmuru',t:'multi',mult:1.5,radius:14,n_:5,mp:14,cd:4,lvl:1,col:0xc8ffb0,anim:'atk3'},{n:'Gölge Atılma',t:'dash',mult:1.8,radius:3,mp:18,cd:6,dist:12,lvl:1,col:0x8a6aff},
   {n:'Gölge İzi',t:'buff',fx:'crit',v:25,dur:10,mp:25,cd:20,lvl:1,col:0x6a4aff,anim:'cast'},{n:'Ok Yağmuru',t:'ground',mult:3.2,radius:8,mp:40,cd:13,lvl:1,style:'arrows',col:0xd0ffc0,anim:'atk3'},
   {n:'Zehirli Ok',t:'line',mult:3,mp:22,cd:7,range:22,lvl:10,col:0x7aff5a,anim:'atk1'},{n:'Kritik Atış',t:'line',mult:4.2,mp:35,cd:12,range:24,lvl:20,col:0xffe060,anim:'atk3'},
   {n:'Görünmezlik',t:'buff',fx:'mspd',v:40,dur:8,mp:30,cd:30,lvl:30,col:0x404060,anim:'cast'},{n:'Gölge Patlaması',t:'nova',mult:3.5,radius:7,mp:55,cd:40,lvl:40,col:0x8a5aff,anim:'kick'}],
  passives:[{n:'Keskin Göz',d:'Kritik +%6',st:'crit',v:6},{n:'Çeviklik',d:'Saldırı hızı +%8',st:'aspd',v:8},{n:'Hafif Adım',d:'Hareket hızı +%8',st:'mspd',v:8},{n:'Avcı',d:'Canavarlara karşı +%8',st:'vsmon',v:8}]},
 mag:{n:'Kara Büyücü',model:'cls_mage',h:1.78,range:17,col:0xff8a40,mods:{hp:.8,mp:1.7,atk:1.25,def:.75},mat:{metalness:.05,roughness:.75},proj:'fire',
  d:'Karanlık kıyafet ve büyü. Ateş, buz, yıldırım ve gölgeyle uzaktan yüksek alan hasarı.',
  skills:[{n:'Alev Çemberi',t:'nova',mult:1.9,radius:7,mp:18,cd:5,lvl:1,col:0xff7a2a,anim:'atk3',style:'fire'},{n:'Buz Mızrağı',t:'line',mult:2.6,mp:20,cd:5,range:22,lvl:1,col:0x9fe0ff,anim:'atk1'},
   {n:'Element Kalkanı',t:'buff',fx:'guard',v:35,dur:10,mp:35,cd:22,lvl:1,col:0xb080ff,anim:'cast'},{n:'Meteor',t:'ground',mult:4.4,radius:9,mp:55,cd:15,lvl:1,style:'meteor',col:0xff6020,anim:'atk3'},
   {n:'Yıldırım',t:'multi',mult:2.2,radius:16,n_:4,mp:28,cd:8,lvl:10,col:0xbfe0ff,anim:'atk1'},{n:'Buz Alanı',t:'ground',mult:2.6,radius:10,mp:40,cd:14,lvl:20,style:'ice',col:0x9fe0ff,anim:'atk3'},
   {n:'Gölge Küresi',t:'line',mult:3.8,mp:38,cd:9,range:24,lvl:30,col:0x8a4aff,anim:'atk1'},{n:'Element Fırtınası',t:'ground',mult:6,radius:12,mp:80,cd:45,lvl:40,style:'storm',col:0xffffff,anim:'atk3'}],
  passives:[{n:'Büyü Gücü',d:'Saldırı +%10',st:'atkp',v:10},{n:'Derin Mana',d:'Maks. MP +%15',st:'mpp',v:15},{n:'Odak',d:'Kritik +%4',st:'crit',v:4},{n:'Element Ustası',d:'Mühürlere karşı +%10',st:'vsstone',v:10}]},
 spi:{n:'Ay Işığı',model:'cls_spirit',h:1.74,range:0,col:0x9fe8ff,mods:{hp:1.1,mp:1.35,atk:.95,def:1.15},mat:{metalness:.08,roughness:.65},proj:'spirit',
  d:'Zarif savaş çanı, yakın dövüş komboları ve ışıkla güçlenen ruh büyüleri.',
  skills:[{n:'Ruh Dalgası',t:'nova',mult:1.6,radius:8,mp:16,cd:5,lvl:1,col:0x9fe8ff,anim:'atk3'},{n:'Ruh Zinciri',t:'line',mult:2.3,mp:18,cd:5,range:20,lvl:1,col:0xc0f0ff,anim:'atk1'},
   {n:'İyileştirme',t:'heal',v:.4,mp:30,cd:12,lvl:1,col:0x7aff9a,anim:'cast'},{n:'Kadim Ruh',t:'nova',mult:3.8,radius:10,mp:50,cd:15,lvl:1,style:'spirit',col:0xc0f0ff,anim:'atk3'},
   {n:'Koruyucu Aura',t:'buff',fx:'guard',v:40,dur:12,mp:35,cd:24,lvl:10,col:0xfff0a0,anim:'cast'},{n:'Güçlendirme',t:'buff',fx:'atkp',v:25,dur:15,mp:30,cd:30,lvl:20,col:0xffd060,anim:'cast'},
   {n:'Arındırma',t:'heal',v:.7,mp:50,cd:35,lvl:30,col:0xffffff,anim:'cast'},{n:'Savunma Alanı',t:'nova',mult:2.5,radius:12,mp:60,cd:40,lvl:40,style:'spirit',col:0xfff0a0,anim:'atk3',guard:30}],
  passives:[{n:'Ruh Bağı',d:'Maks. HP +%10',st:'hpp',v:10},{n:'Kutsal Zırh',d:'Savunma +%10',st:'defp',v:10},{n:'Berrak Zihin',d:'Maks. MP +%12',st:'mpp',v:12},{n:'Arınmış',d:'Hasar azaltma +%4',st:'reduce',v:4}]}};
// Ninja: kullanıcının kadın modeli; hançer ve yay hareketleri game_ninja.js içindedir.
CLASSES.nin={n:'Ninja',model:'cls_spirit',h:1.745,range:0,col:0xb99aff,mods:{hp:1,mp:1.05,atk:1.02,def:.95,crit:4,aspd:0},mat:{metalness:.1,roughness:.7},weapon:true,proj:'arrow',
 d:'Çevik ve sessiz. Çift hançerle hızlı kombo, yayla uzaktan isabetli atış yapar.',skills:[],passives:[]};
// The assassin is retired from play. Keep its definitions and saves for a possible future redesign.
const KD_PLAYABLE_CLASSES=Object.freeze(['war','mag','spi','nin']);
const kdClassAvailable=c=>KD_PLAYABLE_CLASSES.includes(c);
const cls=()=>CLASSES[P.cls]||CLASSES.war;
for(const [c,ids] of Object.entries({war:[0,4,1,5,2,6],asn:[0,1,3,4,2,6],mag:[0,1,3,4,2,7],spi:[0,1,3,7,2,4]})){const old=CLASSES[c].skills;CLASSES[c].skills=ids.map(i=>({...old[i],lvl:1}));CLASSES[c].passives=[];}Object.assign(CLASSES.war.skills[0],{n:'Üç Yönlü Kesme'});Object.assign(CLASSES.war.skills[1],{n:'Kılıç Çevirme'});Object.assign(CLASSES.war.skills[2],{n:'Hamle'});Object.assign(CLASSES.war.skills[3],{n:'Kılıç Dalgası'});Object.assign(CLASSES.war.skills[5],{n:'Çelik Beden'});CLASSES.mag.skills[5]={n:'Büyü Gücü',t:'buff',fx:'atkp',v:25,dur:40,mp:30,cd:45,lvl:1,col:0xb080ff,anim:'cast'};
let SKN=6;
let SKILLS=()=>cls().skills;
// yeteneklerin kademeli hali
skStat=function(i){const s=SKILLS()[i]||SKILLS()[0],l=skLv(i)-1;return{...s,name:s.n,mult:s.mult?s.mult*(1+.06*l):0,radius:s.radius?s.radius*(1+.012*l):0,cd:s.cd*Math.max(.6,1-.012*l),mp:Math.round(s.mp*Math.max(.7,1-.01*l)),v:s.v?(s.t==='heal'?Math.min(.95,s.v*(1+.02*l)):s.v+l):0,dur:s.dur?s.dur+l*.2:0,reduce:s.fx==='guard'?Math.min(70,s.v+l):0}};
let skOpen=i=>P.lvl>=(SKILLS()[i]||{lvl:999}).lvl;
cds.length=SKN;cds.fill(0);
function refreshBooks(){SKILLS().forEach((s,i)=>MATDEF['book'+i]={n:'Kitap: '+s.n,c:'#f3c240',d:`${cls().n}. ${s.n} yeteneğini 1 kademe geliştirir.`,book:i,cls:P.cls})}

/* ---- mermiler (oklar, ateş, ruh): havuzlu ---- */
const PJ=[],PJP=[];const pjGeo=new THREE.PlaneGeometry(1,1),KD_PJ_FORWARD=new THREE.Vector3(0,0,1);
function kdAimProjectile(p,d){
 if(p.ice?.visible)p.ice.quaternion.setFromUnitVectors(KD_PJ_FORWARD,d);
 if(p.arrow?.visible){
  const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),d);
  p.arrow.quaternion.copy(q);
  // p.pos is the actual tip/impact point, not the nock. No visual overshoot.
  p.arrow.position.copy(d).multiplyScalar(-KD_ARROW_LENGTH);
 }
 p.m.quaternion.copy(camera.quaternion);p.tail.quaternion.copy(camera.quaternion);
 const a=p.pos.clone().project(camera),b=p.pos.clone().sub(d).project(camera),dx=a.x-b.x,dy=a.y-b.y;
 p.tail.rotateZ(Math.atan2(dy,dx));
 if(p.kind==='arrow'){
  p.tail.position.copy(d).multiplyScalar(-1.42);
  // Preserve a directional streak under changing camera angles; don't display
  // a huge horizontal billboard when the arrow is travelling straight at us.
  const view=camera.position.clone().sub(p.pos).normalize(),visible=Math.sqrt(Math.max(0,1-d.dot(view)**2));
  p.tail.scale.set(.45+2.30*visible,.22,1);
 }else if(p.kdMagic){const m=p.kdMagic,view=camera.position.clone().sub(p.pos).normalize(),v=Math.sqrt(Math.max(0,1-d.dot(view)**2));p.tail.position.copy(d).multiplyScalar(-1.0);p.tail.scale.set((1.1+2.4*v)*m.scale,(m.mode==='frost'?.39:.64)*m.scale,1);}
 else p.tail.position.set(0,0,0);
}
function shoot(fx,fy,fz,tx,ty,tz,kind,col,spd,onHit,target){let p=PJP.pop();if(!p){const m=new THREE.Mesh(pjGeo,poolMat(TX.soft,0xffffff,1));const tail=new THREE.Mesh(pjGeo,poolMat(TX.arc,0xffffff,.8));const g=new THREE.Group();g.add(m,tail);p={g,m,tail}}
 const arrow=kind==='arrow';if(arrow&&!p.arrow){p.arrow=kdMakeArrow();p.g.add(p.arrow)}if(p.arrow)p.arrow.visible=arrow;if(p.ice)p.ice.visible=false;
 p.m.visible=true;p.tail.material.color.set(col);p.m.material.color.set(col);if(arrow)p.m.material.color.lerp(new THREE.Color(0xfff2c8),.65);
 const tailMap=arrow?TX.soft:TX.arc;if(p.tail.material.map!==tailMap){p.tail.material.map=tailMap;p.tail.material.needsUpdate=true}
 p.tail.material.opacity=arrow?.85:.8;p.m.material.opacity=arrow?.72:1;
 const big=kind==='fire'||kind==='orb';p.m.scale.setScalar(arrow?.46:big?.9:.6);p.tail.scale.set(arrow?2.75:1.8,arrow?.22:.4,1);
 p.pos=new THREE.Vector3(fx,fy,fz);p.to=new THREE.Vector3(tx,ty,tz);p.spd=spd;p.onHit=onHit;p.target=target;p.kind=kind;p.kdMagic=null;p.col=col;p.life=3;p.g.position.copy(p.pos);
 const d=p.to.clone().sub(p.pos);if(d.lengthSq()>1e-8)kdAimProjectile(p,d.normalize());scene.add(p.g);PJ.push(p)
}
function tickProj(dt){for(let i=PJ.length-1;i>=0;i--){const p=PJ[i];if(!p)continue;p.life-=dt;if(p.target&&!p.target.dead)p.to.set(p.target.x,H(p.target.x,p.target.z)+(p.target.kind==='stone'?2:1.2*sizeOf(p.target)),p.target.z);
 const d=p.to.clone().sub(p.pos);const L=d.length();const st=p.spd*dt;if(L<=st||p.life<=0){p.pos.copy(p.to);scene.remove(p.g);PJ.splice(i,1);PJP.push(p);flash(p.pos.x,p.pos.y,p.pos.z,p.col,p.kind==='arrow'?1.12:2,p.kind==='arrow'?.16:.2);sparkFx(p.pos.x,p.pos.y,p.pos.z,p.col,p.kind==='arrow'?4:6);p.onHit&&p.onHit();continue}
 d.multiplyScalar(1/L);p.pos.addScaledVector(d,st);p.g.position.copy(p.pos);kdAimProjectile(p,d)}}
let handPos=()=>{
 const nin=typeof kdNinYayUcu==='function'?kdNinYayUcu():null;if(nin)return nin;
 const bow=kdBowSource();if(bow)return bow;
 const magic=typeof kdMagicSource==='function'?kdMagicSource():null;if(magic)return magic;
 const b=me?.meshy&&(P.cls==='asn'?(me.leftHand||HAND):HAND);
 if(b){const v=b.getWorldPosition(new THREE.Vector3());if(Number.isFinite(v.x+v.y+v.z)&&Math.hypot(v.x-P.x,v.z-P.z)<4)return[v.x,v.y,v.z]}
 return[P.x+Math.sin(face)*.5,P.y+1.45+(mount&&me?me.obj.position.y-P.y:0),P.z+Math.cos(face)*.5];
};

/* ---- normal saldırı: yakın veya menzilli ---- */
let pReach=e=>cls().range||(1.9+sizeOf(e)*.9);let SHIELD_R=40;idbLoad=function(){};
const _meleeBasic=basicAttack;
basicAttack=function(){const C=cls();if(!C.range)return _meleeBasic();if(atkCd>0||dead||dash)return;let t=target&&!target.dead?target:null;if(!t){const n=nearest(C.range);if(n){t=n;setTarget(n)}else return}if(d2(t)>C.range+.5)return;faceTo(t);
 const sp=1+S.aspd/100;atkCd=CFG.player.atkSpeed/sp*1.5;if(now-comboT>1.6)combo=0;combo++;comboT=now;const heavy=combo%3===0;if(me)me.an.once(heavy?'atk3':'atk1',1.4*sp);
 later(.32/sp,()=>{if(t.dead)return;const [x,y,z]=handPos();shoot(x,y,z,t.x,H(t.x,t.z)+1.2,t.z,C.proj,C.col,C.proj==='arrow'?42:26,()=>{if(!t.dead)hurtEnt(t,heavy?1.3:1)},t);playSnd(C.proj==='arrow'?'swing':'magic',undefined,undefined,.45)})};

/* ---- veri tabanlı yetenek yürütücüsü ---- */
skill=function(i){if(dead||i>=SKN)return;const base=SKILLS()[i];if(!base)return;if(!skOpen(i)){log(`${base.n} Sv. ${base.lvl}'de açılır.`,'#b9a98a');return}
 const s=skStat(i);if(cds[i]>0)return;if(P.mp<s.mp){log('Yeterli MP yok','#9fd0ff');return}
 if(s.t==='ground'&&P.ctl.aoeAim&&(!AIM||AIM.i!==i)){AIM={i,x:P.x,z:P.z};aoe.visible=true;log('Hedef alanı seç: sol tık uygula, sağ tık veya Esc iptal.','#9fd0ff');return}
 if(s.t==='ground'){castAim(i,P.x+Math.sin(face)*6,P.z+Math.cos(face)*6,false);return}
 if((s.t==='line'||s.t==='multi')&&!(target&&!target.dead)){const n=nearest(s.range||s.radius||16);if(n)setTarget(n);else{log('Önce bir hedef seç.','#b9a98a');return}}
 if(s.t==='dash')cancelCmd();P.mp-=s.mp;cds[i]=s.cd;const st=stageOf(skLv(i)),col=s.col||STG_COL[st],q=VQ();pop(P.x,P.y+3,P.z,s.n,'sk');if(me&&s.anim)me.an.once(s.anim,1.4);
 if(s.t==='nova'){later(.3,()=>{const n=Math.round((2+st)*q);if(s.style==='fire'){for(let k=0;k<n+2;k++){const a=k/(n+2)*6.283;flash(P.x+Math.cos(a)*s.radius*.7,P.y+.6,P.z+Math.sin(a)*s.radius*.7,col,2.4,.5)}decal(P.x,P.z,TX.glyph,col,s.radius*2,1.2,.8,3)}
   else for(let k=0;k<n;k++)later(k*.05,()=>slashArc(P.x,P.y+.7+k*.18,P.z,face+k*2.1,s.radius*(.55+k*.08),k%2?col:0xffffff,.35,R(-.25,.25),3.6));
   ringFx(P.x,P.y+.3,P.z,s.radius,col,.4);if(st>=2)decal(P.x,P.z,TX.crack,col,s.radius*1.6,1.6,.7);lightBurst(P.x,P.y+1.5,P.z,col,24,.3);inR(P.x,P.z,s.radius).forEach(e=>hurtEnt(e,s.mult));sfxSkill(0,st)})}
 if(s.t==='dash'){const fx_=Math.sin(face),fz=Math.cos(face);dash={dx:fx_,dz:fz,left:s.dist,hit:new Set(),s,st};sfxSkill(1,st)}
 if(s.t==='buff'){if(s.fx==='guard'){shield=s.dur;SHIELD_R=s.reduce||s.v;shieldFx.material.color.set(col)}else{P.fx[s.fx]={v:s.v,t:s.dur};calc()}decal(P.x,P.z,TX.glyph,col,4.5,1.4,.9,2.5);flash(P.x,P.y+1.2,P.z,col,3.5,.35);lightBurst(P.x,P.y+1.5,P.z,col,18,.4);sfxSkill(2,st);log(`${s.n} etkin (${s.dur.toFixed(0)} sn)`,'#9fd0ff')}
 if(s.t==='heal'){const h=Math.round(S.hp*s.v);P.hp=Math.min(S.hp,P.hp+h);pop(P.x,P.y+2.6,P.z,'+'+fmt(h),'hl');pillarFx(P.x,P.z,col);decal(P.x,P.z,TX.glyph,col,5,1.2,.8,-2);lightBurst(P.x,P.y+1.5,P.z,col,20,.4);sfxSkill(2,st)}
 if(s.t==='line'){const t=target;const [x,y,z]=handPos();later(.3,()=>{if(!t||t.dead)return;shoot(x,y,z,t.x,H(t.x,t.z)+1.2,t.z,cls().proj==='arrow'?'arrow':'orb',col,34,()=>{if(t.dead)return;hurtEnt(t,s.mult);inR(t.x,t.z,2.5).forEach(e=>{if(e!==t)hurtEnt(e,s.mult*.5)});ringFx(t.x,H(t.x,t.z)+.3,t.z,3,col,.35)},t)});sfxSkill(1,st)}
 if(s.t==='multi'){const L=ents.filter(e=>!e.dead&&d2(e)<s.radius).sort((a,b)=>d2(a)-d2(b)).slice(0,s.n_||4);const [x,y,z]=handPos();L.forEach((e,k)=>later(.25+k*.07,()=>{if(e.dead)return;if(cls().proj==='fire'||s.n==='Yıldırım'){bolt(e.x,e.z,14,col);hurtEnt(e,s.mult)}else shoot(x,y,z,e.x,H(e.x,e.z)+1.2,e.z,'arrow',col,44,()=>{if(!e.dead)hurtEnt(e,s.mult)},e)}));sfxSkill(0,st)}};
// alan yetenekleri: üsluba göre görsel
castAim=function(i,x,z,direct){const s=skStat(i);if(!direct){if(cds[i]>0||P.mp<s.mp){AIM=null;aoe.visible=false;return}const d=Math.hypot(x-P.x,z-P.z);
  if(d>AIM_RANGE){const tx=x,tz=z;goTo(x-(x-P.x)/d*(AIM_RANGE-2),z-(z-P.z)/d*(AIM_RANGE-2),()=>castAim(i,tx,tz));AIM=null;aoe.visible=false;return}
  AIM=null;aoe.visible=false;P.mp-=s.mp;cds[i]=s.cd}
 const st=stageOf(skLv(i)),col=s.col||0x9fd0ff,q=VQ(),sty=s.style||'quake';face=Math.atan2(x-P.x,z-P.z);if(me)me.an.once(s.anim||'power',1.2);pop(P.x,P.y+3,P.z,s.n,'sk');
 decal(x,z,TX.glyph,col,s.radius*2.1,1.3,.8,-1.5);ringFx(x,gY(x,z)+.3,z,s.radius,col,.9);sfxSkill(3,st);
 const hit=()=>{inR(x,z,s.radius).forEach(e=>hurtEnt(e,s.mult));ringFx(x,gY(x,z)+.4,z,s.radius,0xffffff,.5);if(st>=1||sty==='quake'||sty==='meteor')decal(x,z,TX.crack,col,s.radius*1.9,2.2,.75);lightBurst(x,gY(x,z)+4,z,col,55,.45);if(s.guard){shield=6}};
 later(sty==='quake'?.55:.85,()=>{const n=Math.round((4+st*2)*q);
  if(sty==='storm'||sty==='spirit'||s.n==='Gök Yarığı')for(let k=0;k<n;k++)later(k*.045,()=>{const a=R(0,6.283),r=Math.sqrt(Math.random())*s.radius;bolt(x+Math.cos(a)*r,z+Math.sin(a)*r,R(14,22),k%3?col:0xffffff)});
  if(sty==='meteor'){shoot(x+8,gY(x,z)+30,z-8,x,gY(x,z),z,'fire',col,48,()=>{hit();for(let k=0;k<8;k++)flash(x+R(-3,3),gY(x,z)+R(.5,2),z+R(-3,3),0xffa040,3,.5)});return}
  if(sty==='arrows'){for(let k=0;k<n*2;k++)later(k*.03,()=>{const a=R(0,6.283),r=Math.sqrt(Math.random())*s.radius;const tx=x+Math.cos(a)*r,tz=z+Math.sin(a)*r;shoot(tx+2,gY(tx,tz)+18,tz-2,tx,gY(tx,tz),tz,'arrow',col,50)})}
  if(sty==='ice'){for(let k=0;k<n;k++){const a=R(0,6.283),r=Math.sqrt(Math.random())*s.radius;flash(x+Math.cos(a)*r,gY(x,z)+.5,z+Math.sin(a)*r,0xbfefff,2.5,.8)}}
  if(sty==='quake'){slashArc(x,gY(x,z)+.4,z,0,s.radius*.8,col,.5,Math.PI/2-.05,6.2);sparkFx(x,gY(x,z)+.5,z,col,14)}
  hit()})};

/* ---- pasifler: sınıf ve seviye ile açılır (Sv. 5, 15, 25, 35) ---- */
const PASLV=[5,15,25,35];
{const _c=calc;calc=function(){_c();if(!S||!P.cls)return;const C=cls(),m=C.mods;S.hp=Math.round(S.hp*m.hp);S.mp=Math.round(S.mp*m.mp);S.atk=Math.round(S.atk*m.atk);S.def=Math.round(S.def*m.def);S.crit+=m.crit||0;S.aspd+=m.aspd||0;
 C.passives.forEach((p,k)=>{if(P.lvl<PASLV[k])return;if(p.st==='defp')S.def=Math.round(S.def*(1+p.v/100));else if(p.st==='atkp')S.atk=Math.round(S.atk*(1+p.v/100));else if(p.st==='hpp')S.hp=Math.round(S.hp*(1+p.v/100));else if(p.st==='mpp')S.mp=Math.round(S.mp*(1+p.v/100));else S[p.st]=(S[p.st]||0)+p.v});
 if(P.fx&&P.fx.atkp)S.atk=Math.round(S.atk*(1+P.fx.atkp.v/100));S.crit=Math.min(S.crit,80);P.hp=Math.min(P.hp,S.hp);P.mp=Math.min(P.mp,S.mp)}}

/* ---- kısayol çubuğu: 8 yetenek + iksir ---- */
HOT.length=0;['1','2','3','4','5','6','7','8'].forEach((k,i)=>HOT.push({k,c:['#c08a2a','#c0552a','#2a7ac0','#6a4ad0','#3a8a5a','#8a6a2a','#5a6ab0','#a03a3a'][i]}));HOT.push({k:'Q',c:'#b02a2a'});
renderHot=function(){$('#hot').innerHTML=HOT.map((h,i)=>{const s=i<SKN?SKILLS()[i]:null;const n=s?s.n:'İksir';const lock=s&&!skOpen(i);return`<div class="hk ${lock?'lock':''}" data-h="${i}" style="--c:${h.c}" title="${s?esc(s.n)+(lock?' (Sv. '+s.lvl+')':''):'İksir'}"><b>${h.k}</b>${esc(n)}${lock?`<small>Sv.${s.lvl}</small>`:''}</div>`}).join('')};
$('#hot').addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(!b)return;e.stopImmediatePropagation();const i=+b.dataset.h;if(i<SKN)skill(i);else potion()},true);
// Numeric keys are routed through the saved quick slots by the main input handler.
renderSk=function(){const B=$('#skBd');const C=cls();B.innerHTML=`<p class="note">${esc(C.n)} · Beceri puanı: <b>${P.sp}</b> · Normal kademe puanla, üst kademeler beceri kitabıyla geliştirilir.</p>`+
 SKILLS().map((b,i)=>{const s=skStat(i),l=skLv(i),st=STAGES[stageOf(l)],bk=P.mats['book'+i]||0,needBook=l>=STAGES[0].to,open=skOpen(i);
  const eff=[s.mult?`Hasar x${s.mult.toFixed(2)}`:'',s.radius?`Alan ${s.radius.toFixed(1)} m`:'',s.range?`Menzil ${s.range} m`:'',s.t==='heal'?`İyileştirme %${Math.round(s.v*100)}`:'',s.t==='buff'?`Etki ${s.v} · ${s.dur.toFixed(0)} sn`:'',`MP ${s.mp}`,`Bekleme ${s.cd.toFixed(1)} sn`].filter(Boolean).join(' · ');
  return`<div class="skr ${open?'':'dn'}"><div class="skn" style="border-color:${st.c}"><b>${i+1}. ${esc(b.n)}</b><small style="color:${st.c}">${open?st.n+' · Sv. '+l+'/'+SKMAX:'Sv. '+b.lvl+"'de açılır"}</small></div><div class="ske">${eff}</div>
  <button class="mb" data-sku="${i}" ${l>=SKMAX||!open?'disabled':''}>${l>=SKMAX?'En üst kademe':needBook?`Kitap oku (${bk})`:'Geliştir (1 puan)'}</button></div>`}).join('')+
 ''};

/* =================== OYUNCU MODELİ (sınıfa göre) =================== */
// The four original Meshy exports are loaded on demand; retain legacy models as a recovery path.
const MESHY_MODELS={nin:'ninja',war:'warrior',asn:'assassin',mag:'mage',spi:'spirit'};
const CLSG={},CLSP={};
// Meshy savaşçısının uzun çoklu saldırı dizilerinden ölçülmüş tek darbe klipleri.
// Orijinal atk1/2/3 yeteneklerde kalır; normal komboda doğal tempoda tek kılıç geçişi oynar.
const KD_WAR_STRIKES={atk1:[.58,1.35,.95],atk2:[.68,1.46,1.05],atk3:[1.88,2.64,2.25]};
function kdWarriorStrikeClips(g){
 for(const [name,[start,end,contact]] of Object.entries(KD_WAR_STRIKES)){
  const src=g.animations.find(a=>a.name===name),id='kd_'+name;
  if(!src||src.duration<end||g.animations.some(a=>a.name===id))continue;
  const duration=end-start,count=Math.ceil(duration*60),times=Array.from({length:count+1},(_,i)=>duration*i/count);
  const tracks=src.tracks.map(track=>{
   // Tüm kemikleri örnekle: alt klipte anahtar karesi olmayan sabit kemikler de korunur.
   const sample=track.createInterpolant(),values=[];
   for(const t of times)values.push(...sample.evaluate(start+t));
   const C=track.ValueTypeName==='quaternion'?THREE.QuaternionKeyframeTrack:track.ValueTypeName==='vector'?THREE.VectorKeyframeTrack:THREE.NumberKeyframeTrack;
   return new C(track.name,times,values)
  });
  const clip=new THREE.AnimationClip(id,duration,tracks);
  clip.userData={kdContact:contact-start};g.animations.push(clip);
 }
}
async function clsModel(c){
 if(!kdClassAvailable(c))throw Error('Bu sınıf şu an kullanılamıyor.');
 if(CLSG[c])return CLSG[c];
 if(CLSP[c])return CLSP[c];
 return CLSP[c]=(async()=>{
  try{const g=await kdLoadAsset('assets/chars/meshy_'+MESHY_MODELS[c]+'.glb',{profile:'humanoid',fresh:true});
   if(!['idle','walk','run','atk1','cast','death','ride'].every(n=>g.animations.some(a=>a.name===n)))throw new Error('Eksik hareket klibi');
   g.userData={...(g.userData||{}),meshy:true};kdFitPhysique(g,c);kdFaceWeight(g,c);if(c==='war'){kdWarriorStrikeClips(g);kdWarriorSkillClips(g,CLASSES.war.h)}if(kdClassAvailable(c)&&!kdNaturalGait(g,c,CLASSES[c].h))throw Error('Karakter kemik sistemi eksik');if(c==='mag'||c==='spi')kdMagicPoseClips(g,CLASSES[c].h);if(c==='mag'&&!kdBsClips(g,CLASSES[c].h))throw Error('Büyülü Silah hareketleri üretilemedi');if(c==='spi')kdFanClips(g,CLASSES[c].h);if(typeof KD_VR!=='undefined'&&KD_VR[c]&&!kdVurusClips(g,CLASSES[c].h,c))throw Error('Vuruş hareketleri üretilemedi');if(c==='war'&&typeof kdCiftClips==='function'&&!kdCiftClips(g,CLASSES.war.h))console.warn('Çift el hareketleri kurulamadı');if(c==='nin'&&!kdNinClips(g,CLASSES.nin.h))throw Error('Ninja hareketleri kurulamadı');if(c==='asn'){kdAssassinLocomotion(g);kdDualDaggerClips(g);const idle=g.animations.find(a=>a.name==='idle');if(idle){const bow=idle.clone();bow.name='kd_bow_atk';g.animations.push(bow)}}return CLSG[c]=g;
  }catch(e){console.warn('Yeni karakter yüklenemedi; güvenli eski model:',c,e);return CLSG[c]=await loadChar(CLASSES[c].model)}
 })().finally(()=>delete CLSP[c]);
}
// Attribute based on the actual bind rig: only head and neck may receive the
// skin polish. This also works for the Ninja, which has a different UV atlas.
// Eye centres measured against each supplied textured bind mesh (metres).
const KD_FACE_EYES={war:[-.027,.031,1.511,.0686],mag:[-.030,.031,1.767,.075],spi:[-.027,.030,1.529,.070],nin:[-.031,.031,1.611,.095]};
function kdBlinkDelta(x,y,z,eye){
 if(!eye)return 0;
 const [left,right,cy,cz]=eye,dx=Math.min(Math.abs(x-left),Math.abs(x-right)),dy=y-cy,dz=z-cz;
 const r=Math.hypot(dx/.024,dy/.020,dz/.028),w=1-THREE.MathUtils.smoothstep(r,.43,1);
 return w*(-dy*.88-.0022);
}
function kdBlinkAmount(t,phase){
 const cycle=4.5+(phase%1)*1.4,at=((t+phase*cycle)%cycle+cycle)%cycle;
 // Fast closure, brief contact, softer reopening; occasional secondary blink.
 const pulse=u=>u<0||u>.235?0:u<.085?THREE.MathUtils.smoothstep(u,0,.085):u<.113?1:1-THREE.MathUtils.smoothstep(u,.113,.235);
 return Math.max(pulse(at),phase>.72?pulse(at-.31)*.85:0);
}
function kdFaceWeight(g,cls){
 const eye=KD_FACE_EYES[cls];
 let count=0;g.scene.traverse(o=>{if(!o.isSkinnedMesh)return;const a=o.geometry.attributes,si=a.skinIndex,sw=a.skinWeight;if(!si||!sw)return;
  const masks=o.skeleton.bones.map(b=>/Head$/.test(b.name)?1:/Neck$/.test(b.name)?.62:0),out=new Float32Array(si.count),delta=new Float32Array(si.count),p=a.position;
  for(let i=0;i<out.length;i++){let w=0;for(let j=0;j<4;j++)w+=sw.getComponent(i,j)*(masks[si.getComponent(i,j)]||0);out[i]=Math.min(1,w);if(w>.5){count++;if(p)delta[i]=kdBlinkDelta(p.getX(i),p.getY(i),p.getZ(i),eye)*out[i];}}
  o.geometry.setAttribute('kdFaceWeight',new THREE.BufferAttribute(out,1));o.geometry.setAttribute('kdBlinkDelta',new THREE.BufferAttribute(delta,1));
 });if(count)g.userData.kdFaceWeight=true;return count;
}
function kdNaturalFaceMaterial(material){
 const previous=material.onBeforeCompile,key=material.customProgramCacheKey.call(material),clock={value:0},render=material.onBeforeRender;
 material.onBeforeRender=function(renderer,scene,camera,geometry,object,...a){render?.call(this,renderer,scene,camera,geometry,object,...a);const phase=((object?.id||0)*.61803398875)%1;clock.value=kdBlinkAmount(performance.now()*.001,phase)};

 material.onBeforeCompile=(sh,r)=>{
  previous?.call(material,sh,r);sh.uniforms.kdBlinkClock=clock;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float kdFaceWeight,kdBlinkDelta;\nuniform float kdBlinkClock;\nvarying float vKdFaceWeight;').replace('#include <begin_vertex>','#include <begin_vertex>\nvKdFaceWeight=kdFaceWeight;transformed.y+=kdBlinkDelta*kdBlinkClock;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vKdFaceWeight;')
   .replace('#include <map_fragment>',`#include <map_fragment>
    vec3 kdFC=diffuseColor.rgb;
    float kdFL=dot(kdFC,vec3(.299,.587,.114)),kdFR=kdFC.r/max(.001,kdFC.g);
    float kdFaceSkin=vKdFaceWeight*smoothstep(.09,.20,kdFL)*smoothstep(1.08,1.22,kdFR)*(1.-smoothstep(2.1,2.6,kdFR))*smoothstep(.91,1.03,kdFC.g/max(.001,kdFC.b));
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.012,.993,.974),kdFaceSkin*.60);`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,max(roughnessFactor,.64),kdFaceSkin*.90);')
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.-kdFaceSkin*.85;')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,kdFaceSkin*.38));');
 };
 material.customProgramCacheKey=()=>key+'|naturalFace2';
 material.defaultAttributeValues={...(material.defaultAttributeValues||{}),kdFaceWeight:[0],kdBlinkDelta:[0]};return material;
}
// Keep face shading soft while preserving the armor's metal/normal PBR detail.
function kdAssassinFaceMaterial(material){
 const previous=material.onBeforeCompile;
 material.onBeforeCompile=(sh,r)=>{
  previous?.call(material,sh,r);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float kdFaceMask;\nvarying float vKdFaceMask;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvKdFaceMask=kdFaceMask;');
  // The original 2048px atlas has the painted gaze a few texels off-center.
  // Recenter only the eye detail with a tapered local UV correction. No extra
  // texture lookup or blur of the remaining face/armor.
  const map=THREE.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )','texture2D( map, kdEyeUv )');
  const eyes=`#ifdef USE_MAP
  vec2 kdPx=vMapUv*2048.0;
  vec2 kdA=kdPx-vec2(1575.0,1197.0),kdB=kdPx-vec2(1506.0,1233.0);
  vec2 kdAxis=vec2(-.906,.423),kdAcross=vec2(-.423,-.906);
  vec2 kdEa=vec2(dot(kdA,kdAxis)/7.0,dot(kdA,kdAcross)/4.2);
  vec2 kdEb=vec2(dot(kdB,kdAxis)/7.0,dot(kdB,kdAcross)/4.2);
  float kdWa=max(0.0,1.0-dot(kdEa,kdEa)*.34),kdWb=max(0.0,1.0-dot(kdEb,kdEb)*.34);
  vec2 kdEyeUv=vMapUv+(vec2(2.6,-.6)*kdWa*kdWa+vec2(3.5,-1.0)*kdWb*kdWb)*vKdFaceMask/2048.0;
  #endif
  `;
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vKdFaceMask;')
   .replace('#include <map_fragment>',eyes+map+`
// Select beige skin texels instead of dark leather, hair or metal.
 float kdLum=dot(diffuseColor.rgb,vec3(.299,.587,.114));
 float kdWarm=smoothstep(.012,.055,diffuseColor.r-diffuseColor.b);
 float kdSkin=smoothstep(.09,.25,kdLum)*kdWarm;
 // A single color grade for face, neck and visible arms avoids the pale mask.
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.78,.68,.62),kdSkin);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.92,.87,.84),vKdFaceMask*.45);
 `)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,max(roughnessFactor,.72),vKdFaceMask*.85);')
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,metalnessFactor*.15,vKdFaceMask*.88);')
   .replace('#include <normal_fragment_maps>','vec3 kdSkinNormal=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,kdSkinNormal,vKdFaceMask*.68));');
 };
 material.customProgramCacheKey=()=> 'kd-assassin-soft-skin-v3';
 material.defaultAttributeValues={...(material.defaultAttributeValues||{}),kdFaceMask:[0]};
 return material;
}
function playerModelMaterial(c,g,m,preview=false){const n=m.clone();
 if(!g.userData?.meshy)Object.assign(n,CLASSES[c].mat);
 // Preserve GLTF material factors, normal scale and all authored texture channels.
 if(g.userData?.meshy){n.envMapIntensity=preview?.8:1;kdPbrMaterial(n)}
 else n.envMapIntensity=preview?.8:1;
 if(c==='asn'&&g.userData?.kdFaceRefined)kdAssassinFaceMaterial(n);else if(g.userData?.kdFaceWeight)kdNaturalFaceMaterial(n);
 return preview?n:reg(n);
}
function playerModelAnim(ch,g){const an=new Anim(ch);if(g.userData?.meshy){an.kdBlend=true;const once=an.once.bind(an);
 an.once=(n,ts=1,fade=.1)=>{if(!ch.acts[n])n=({dodge:'run',block:'cast',draw:'cast'})[n]||n;const a=ch.acts[n];if(a&&n!=='death'&&!a.getClip().userData?.kdBsCast&&!a.getClip().userData?.kdFanCast&&!a.getClip().userData?.kdFanStrike&&!a.getClip().userData?.kdShowcase)ts=Math.max(ts,a.getClip().duration/(n==='hit'?.45:1.25));return once(n,ts,fade)}
 }return an;}
let FITM=null;// Paladin kılıcından ölçülen tutuş (metre cinsinden), kılıçsız modellere uygulanır
function measureFit(){const ch=makeChar(WAR,1.86,m=>m);me={obj:ch.obj,an:new Anim(ch)};ch.obj.updateMatrixWorld(true);const f=weaponFit();if(f){const ws=new THREE.Vector3();HAND.getWorldScale(ws);FITM={dir:f.dir.clone(),grip:f.grip.clone().multiplyScalar(ws.x),len:f.len*ws.x}}me=null;HAND=null;SWORD0=null}
async function setPlayerClass(c){const g=await clsModel(c);const C=CLASSES[c];if(me&&me.obj){kdReleasePlayerWeapons(me);scene.remove(me.obj)}
 const ch=makeChar(g,C.h,m=>playerModelMaterial(c,g,m));scene.add(ch.obj);ch.obj.userData.kdGaitScale=KCH_S;me={obj:ch.obj,an:playerModelAnim(ch,g),meshy:!!g.userData?.meshy};me.an.kdMeasuredMotion=true;if(c==='nin')me.an.kdSahip=me;me.an.loop('idle');
 HAND=null;SWORD0=null;wHold=null;wKey='';FIT=null;
 if(FITM){ch.obj.updateMatrixWorld(true);ch.obj.traverse(o=>{if(o.isBone&&/RightHand$/.test(o.name))HAND=o;if(o.isBone&&/LeftHand$/.test(o.name))me.leftHand=o});if(HAND){const ws=new THREE.Vector3();HAND.getWorldScale(ws);FIT={dir:FITM.dir.clone(),grip:FITM.grip.clone().divideScalar(ws.x),len:FITM.len/ws.x}}}
 if(c==='war'&&me.meshy&&HAND)me.kdIronGrip=kdPrepareWarriorGrip(me.obj,HAND);
 updWeapon()}
// Kılıç: level 1 özel model; diğer kademeler mevcut silahlarını korur.
updWeapon=function(){if(!me||!HAND||!FIT)return;const it=P.eq.silah;const key=it?it.tier+'_'+it.plus+'_'+(it.r||0)+kdTierKey('war',it):'none';if(key===wKey)return;wKey=key;if(wHold){kdUnbindWeaponSocket(me,wHold);wHold=null}if(me.kdIronGrip)kdSetWarriorGrip(me.obj,false);
 if(!it)return;const iron=it.tier===0?KD_IRON_SWORD:kdTierWeapon('war',it.tier);const W_=iron||WPN[Math.max(0,it.tier-1)];if(!W_)return;const ws=new THREE.Vector3();HAND.getWorldScale(ws);const h=new THREE.Group();const inner=W_.clone(true);inner.userData=W_.userData;h.add(inner);h.position.copy(FIT.grip);h.scale.setScalar(1/ws.x);const gripDir=FIT.dir.clone().normalize();if(me.meshy){const finger=HAND.children.find(b=>b.isBone&&/middle|index/i.test(b.name));if(finger&&finger.position.lengthSq()>1e-8){const along=finger.position.clone().normalize();const thumb=HAND.children.find(b=>b.isBone&&/thumb/i.test(b.name));if(thumb){const across=thumb.position.clone().addScaledVector(along,-thumb.position.dot(along));if(across.lengthSq()>1e-8){across.normalize();if(across.dot(gripDir)<0)across.negate();gripDir.copy(across);}}h.position.copy(finger.position).multiplyScalar(.45);}}if(P.cls==='war'&&me.meshy&&!iron&&!me.kdIronGrip){HAND.updateWorldMatrix(true,false);const q=HAND.getWorldQuaternion(new THREE.Quaternion()).invert();const facing=me.obj.getWorldQuaternion(new THREE.Quaternion());gripDir.set(.15,.48,.86).applyQuaternion(facing).applyQuaternion(q).normalize();}h.quaternion.setFromUnitVectors(inner.userData.axis,gripDir);kdScaleHeldWeapon(inner,h);if(P.cls==='war'&&me.meshy&&me.kdIronGrip){kdFitWarriorWeapon(h,h.userData.bladeAxis);kdSetWarriorGrip(me.obj,true)}kdBindWeaponSocket(me,h,'Right','sword');wHold=h;h.userData.gripRest=h.quaternion.clone();
 const p=it.plus;const col=p>=9?0xff7a2a:p>=7?0xffc840:p>=4?0x6ab8ff:0;const k=p>=9?1.2:p>=7?.7:p>=4?.35:0;h.traverse(o=>{if(o.isMesh&&o.material.emissive){if(!o.userData.mc){o.material=o.material.clone();o.userData.mc=1}o.material.emissive.setHex(k?col:0);o.material.emissiveIntensity=k||1}})};

/* =================== YEREL HESAP, KARAKTER SEÇİMİ, OLUŞTURMA =================== */
const ACC={user:null,slot:-1,t0:0};
const accDB=()=>ls('kut_accounts')||{users:{},last:null,remember:null};
const accSave=d=>ls('kut_accounts',d);
const b2h=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function pwHash(pw,salt,iter=150000){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);
 return b2h(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:iter},k,256))}
const charKey=(u,s)=>`kut_char_${u}_${s}`;
function newChar(name,c){if(!kdClassAvailable(c))return null;const p=newPlayer();p.name=name;p.cls=c;p.created=Date.now();p.play=0;if(typeof kdTagClassGear==='function')kdTagClassGear(p);return p}
function migrateP(){kdRetireCapes(P);P.sk=P.sk||[];while(P.sk.length<SKN)P.sk.push(1);P.sp=P.sp||0;P.pity=P.pity||{};P.mats=Object.assign({change:0,add:0,protect:0},P.mats);P.fx=P.fx||{};
 P.opt=Object.assign({autoPot:false,autoPct:35},P.opt||{});P.cry=P.cry||{};P.cs=P.cs||[null,null,null,null,null,null];P.q=P.q||{act:{},done:[]};
 P.ctl=Object.assign({sens:1,zoom:1,smooth:1,clickMove:true,autoAtk:true,autoLoot:false,lootF:{gold:true,pot:true,equip:false,book:true,mat:true,rare:true,minRar:2},follow:40,dmgNums:true,names:true,aoeAim:true,impactShake:true},P.ctl||{});
 if(!P.cls)P.cls='war';if(!P.name)P.name='Kahraman';kdTagClassGear(P)}
// Kaldığın yer: Yelkor'daki son konum P.yer içinde durur (Sakura skLast, Ayaz ayLast, Örümcek Zindanı znLast kullanır).
// Ölüyken ya da eski zindandayken konum tutulmaz; karakter o zaman köyde açılır.
let kdGiris=false;
function kdYerYaz(){if(!started||kdGiris)return;const r=navRegion(P.x,P.z);if(dead||DGS.on||r!=='yelkor')P.yer=null;else if(walkable(P.x,P.z))P.yer=[Math.round(P.x*10)/10,Math.round(P.z*10)/10]}
const kdUzakta=()=>!!(P&&(P.skLast||P.ayLast||P.znLast));// başka haritada kaldı: varana kadar yükleme ekranı durur, şehir görünmez
function kdYerOku(p){let y=p.yer;
 if(y===undefined&&p.play>5&&Math.hypot(p.x-DG.x,p.z-DG.z)>DG.r+4)y=[p.x,p.z];// 268 öncesi kayıt
 return Array.isArray(y)&&y.length===2&&y.every(Number.isFinite)&&navRegion(...y)==='yelkor'&&walkable(...y)?y:null}
save=()=>{if(!ACC.user||ACC.slot<0)return;kdYerYaz();P.play=(P.play||0)+Math.max(0,(performance.now()-ACC.t0)/1000);ACC.t0=performance.now();P.zone=started?zoneName():P.zone;ls(charKey(ACC.user,ACC.slot),P);idbSave()};
idbSave=function(){if(!IDB||!ACC.user)return;try{P.ts=Date.now();IDB.transaction('kayit','readwrite').objectStore('kayit').put(JSON.parse(JSON.stringify(P)),ACC.user+'_'+ACC.slot)}catch(e){}};

const MENU=$('#acct');let menuMode='login',selSlot=0,newCls='war',preview=null,prevYaw=0,prevDist=1;
function showMenu(mode){menuMode=mode;document.body.dataset.kmenu=mode;MENU.hidden=false;$('#hud').hidden=true;$('#intro').hidden=true;if(mode!=='select'&&mode!=='create')hidePreview();renderMenu()}
function slotsOf(u){return [0,1,2,3,4].map(s=>{const p=ls(charKey(u,s));return p&&kdClassAvailable(p.cls||'war')?p:null})}
// Disabled characters disappear from the playable list. Before reusing their
// slot, preserve the complete old record in an account-specific archive; fail
// safely if local storage is full or inaccessible.
function kdPutNewCharacter(u,s,name,c){
 if(!u||!Number.isInteger(s)||s<0||s>4||!kdClassAvailable(c))return false;
 const key=charKey(u,s),old=ls(key);
 if(old){
  if(kdClassAvailable(old.cls||'war'))return false;
  const k='kut_retired_'+u+'_'+s,archive=ls(k)||[];
  const json=JSON.stringify(old);if(!archive.some(p=>JSON.stringify(p)===json)){archive.push(old);ls(k,archive)}
  if(!(ls(k)||[]).some(p=>JSON.stringify(p)===json))return false;
 }
 const next=newChar(name,c);ls(key,next);const saved=ls(key);return !!saved&&saved.created===next.created&&saved.cls===c&&saved.name===name;
}
const fmtTime=s=>{s=Math.round(s||0);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h} sa ${m} dk`:`${m} dk`};
const kdViews=[
 ['yelkor','Yelkor','Hisar vadisi',0xffca8a],
 ['sakura','Sakura','Çiçek geçidi',0xffd6b2],
 ['ayaz','Ayaz','Buz zirveleri',0xd7e4ed]
];
let kdViewIndex=0;
function kdViewStrip(){
 return `<div class="kdViews" role="group" aria-label="Arka plan bölgesi">${kdViews.map(([key,name,desc],i)=>`<button type="button" data-view="${i}" aria-pressed="${i===kdViewIndex}" title="${desc}"><svg viewBox="0 0 40 40" aria-hidden="true"><use href="#kd-${key}"/></svg>${name}</button>`).join('')}</div>`;
}
function kdSetView(i){
 if(!Number.isInteger(i)||!kdViews[i])return;
 kdViewIndex=i;
 const [key,,,color]=kdViews[i];
 document.body.dataset.kdview=key;
 MENU.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.view===i)));
 previewLights[2].color.setHex(color);
 previewPlinth.userData.inlay.color.setHex(color);
 previewPlinth.userData.relief?.metal.value.setHex([0xc69a58,0xc09c72,0xa7abb0][i]);
 previewDirty=true;
}
function kdPassword(id,title,reg){
 return `<div class="kdField"><label for="${id}">${title}</label><div><input id="${id}" type="password" required minlength="4" maxlength="64" autocomplete="new-password" aria-describedby="aMsg"><button type="button" data-reveal="${id}" aria-controls="${id}" aria-pressed="false" aria-label="${title} göster"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12Q12 -1 22 12Q12 25 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M4 4L20 20"/></svg></button></div></div>`;
}
function renderMenu(){const db=accDB();let h='';
 if(menuMode==='login'||menuMode==='register'){const reg=menuMode==='register';
  h=`<div class="kdBanner"><div class="kdTitle">KOR DİYAR</div><small>Yedi Kat Göğün Altında</small></div>
  <form class="mbox" id="accF" aria-labelledby="kdAuthTitle">
   <div class="kdSeal" aria-hidden="true"><svg viewBox="0 0 100 100"><use href="#kd-seal"/></svg></div>
   <h3 id="kdAuthTitle">${reg?'Hesap oluştur':'Giriş yap'}</h3>
   <label for="aU">Kullanıcı adı<input id="aU" required minlength="3" autocomplete="off" maxlength="20" autocapitalize="none" spellcheck="false" value="" aria-describedby="aMsg"></label>
   ${kdPassword('aP','Şifre',reg)}
   ${reg?kdPassword('aP2','Şifre tekrarı',true)+'<small>Şifren en az 4 karakter olmalı.</small>':''}
   <div id="aMsg" class="amsg" role="status" aria-live="polite"></div>
   <button class="mb big" type="submit">${reg?'Hesap oluştur':'Giriş yap'}</button>
   <button class="kdSwitch" type="button" data-m="${reg?'login':'register'}">${reg?'Zaten hesabın var mı? <b>Giriş yap</b>':'Hesabın yok mu? <b>Kayıt ol</b>'}</button>
   <div class="mrow"><button type="button" class="mb" data-m="gfx">Ayarlar</button><button type="button" class="mb" data-m="quit">Oyundan çık</button></div>
   <p class="note local-note">Kayıtlar bu bilgisayarda saklanır.</p></form>`}
 if(menuMode==='gfx')h=`<div class="mbox"><h3>Grafik ayarları</h3><div class="mrow">${Object.entries(PRESETS).map(([k,p])=>`<button class="mb ${k===qk?'on':''}" data-gq="${k}">${esc(p.name)}</button>`).join('')}</div><p class="note">Seçim kaydedilir ve oyun yeniden yüklenir.</p><button class="mb" data-m="login">Geri</button></div>`;
 if(menuMode==='quit')h=`<div class="mbox"><h3>Görüşmek üzere</h3><p class="note">Oyun kaydedildi. Bu sekmeyi kapatabilirsin.</p><button class="mb" data-m="login">Giriş ekranına dön</button></div>`;
 if(menuMode==='select'){const sl=slotsOf(ACC.user);const c=sl[selSlot];
  h=`<div class="msel"><div class="mlist"><h3>${esc(ACC.user)} · Karakterler</h3>${sl.map((p,i)=>p?`<button class="cslot ${i===selSlot?'on':''}" data-slot="${i}"><b>${esc(p.name)}</b><small>Sv. ${p.lvl} ${esc(CLASSES[p.cls||'war'].n)} · ${esc(p.zone||'Yelkor')}</small></button>`:`<button class="cslot empty ${i===selSlot?'on':''}" data-slot="${i}"><b>Boş yuva</b><small>Yeni karakter oluştur</small></button>`).join('')}
  <div class="mrow"><button class="mb" data-m="logout">Çıkış yap</button></div></div>
  <div class="minfo">${c?`<h2>${esc(c.name)}</h2><p>${esc(CLASSES[c.cls||'war'].n)} · Seviye ${c.lvl}</p><p class="note">Silah: ${c.eq&&c.eq.silah?esc(itemName(c.eq.silah,c.cls)):'Yok'} · Zırh: ${c.eq&&c.eq.zirh?esc(itemName(c.eq.zirh,c.cls)):'Yok'}<br>Son yer: ${esc(c.zone||'Yelkor')} · Oynama süresi: ${fmtTime(c.play)}</p>
   <button class="mb big" data-m="enter" >Oyuna gir</button><button class="mb" data-m="del">Karakteri sil</button>`:`<h2>Boş yuva</h2><button class="mb big" data-m="create">Yeni karakter oluştur</button>`}</div></div>`}
 if(menuMode==='create'){if(!kdClassAvailable(newCls))newCls='war';const C=CLASSES[newCls];
  h=`<div class="msel"><div class="mlist"><h3>Yeni karakter</h3><label>Karakter adı<input id="cN" maxlength="16" placeholder="Ad"></label><h4>Sınıf</h4>${Object.entries(CLASSES).filter(([k])=>kdClassAvailable(k)).map(([k,c])=>`<button class="cslot ${k===newCls?'on':''}" data-cls="${k}"><b>${esc(c.n)}</b><small>${esc(c.d)}</small></button>`).join('')}
  <div class="mrow"><button class="mb" data-m="select">Geri</button><button class="mb big" data-m="make">Oluştur</button></div><div id="cMsg" class="amsg"></div></div>
  <div class="minfo"><h2>${esc(C.n)}</h2><p class="note">${esc(C.d)}</p><p class="note">Can x${C.mods.hp} · Mana x${C.mods.mp} · Saldırı x${C.mods.atk} · Savunma x${C.mods.def}${C.range?' · Menzil '+C.range+' m':' · Yakın dövüş'}</p>
  <h4>Yetenekler</h4><div class="skprev">${C.skills.map((s,i)=>`<button class="mb sm" data-prev="${i}">${esc(s.n)}</button>`).join('')}</div><p class="note" id="prevInfo">Bir yeteneğe tıklayarak önizle.</p>
  <p class="note">Bu modelde yüz, saç ve ten seçeneği yok; her sınıfın kendi gerçekçi modeli var.</p></div></div>`}
 if(menuMode==='del'){const c=slotsOf(ACC.user)[selSlot];if(!c){showMenu('select');return}h=`<div class="mbox"><h3>Karakteri sil</h3><p class="note">${esc(c.name)} kalıcı olarak silinecek. Onaylamak için adını yaz.</p><input id="dN"><div id="dMsg" class="amsg"></div><div class="mrow"><button class="mb" data-m="select">Vazgeç</button><button class="mb" data-m="delok">Sil</button></div></div>`}
 if(['login','register','select','create'].includes(menuMode))h+=kdViewStrip();
 MENU.innerHTML=h+'<small class="menu-version">Sürüm '+GAME_BUILD+'</small>';const f=$('#accF');if(f)f.onsubmit=async e=>{
  e.preventDefault();if(f.getAttribute('aria-busy')==='true')return;
  const msg=f.querySelector('#aMsg');
  if(!f.querySelector('#aU').value.trim()){msg.textContent='Kullanıcı adını yaz.';return}
  if(menuMode==='register'&&f.querySelector('#aP').value!==f.querySelector('#aP2').value){msg.textContent='Şifreler eşleşmiyor.';f.querySelector('#aP2').focus();return}
  f.setAttribute('aria-busy','true');
  const buttons=f.querySelectorAll('button');buttons.forEach(b=>b.disabled=true);
  try{await accSubmit()}catch{msg.textContent='İşlem tamamlanamadı. Tekrar dene.'}
  finally{f.removeAttribute('aria-busy');buttons.forEach(b=>b.disabled=false)}
 };
 if(menuMode==='select'||menuMode==='create')showPreview()}
async function accSubmit(){const u=($('#aU').value||'').trim(),pw=$('#aP').value||'',msg=$('#aMsg');const db=accDB();
 if(!/^[\wçğıöşüÇĞİÖŞÜ.\-]{3,20}$/.test(u)){msg.textContent='Kullanıcı adı 3-20 harf veya rakam olmalı.';return}if(pw.length<4){msg.textContent='Şifre en az 4 karakter olmalı.';return}
 if(menuMode==='register'){if(db.users[u]){msg.textContent='Bu kullanıcı adı zaten var.';return}if(pw!==$('#aP2').value){msg.textContent='Şifreler aynı değil.';return}
  msg.textContent='Hesap oluşturuluyor…';const salt=b2h(crypto.getRandomValues(new Uint8Array(16)));db.users[u]={salt,hash:await pwHash(pw,salt),iter:150000,created:Date.now()};
  const old=ls('kut_save_v1');if(old&&!db.migrated){old.name=old.name||'Kahraman';old.cls=old.cls||'war';ls(charKey(u,0),old);db.migrated=u}
  db.last=u;accSave(db);ACC.user=u;selSlot=0;showMenu('select');return}
 const a=db.users[u];if(!a){msg.textContent='Kullanıcı bulunamadı.';return}msg.textContent='Kontrol ediliyor…';if(await pwHash(pw,a.salt,a.iter)!==a.hash){msg.textContent='Şifre hatalı.';return}
 db.last=u;db.remember=null;accSave(db);ACC.user=u;selSlot=Math.max(0,slotsOf(u).findIndex(x=>x));showMenu('select')}
MENU.addEventListener('click',e=>{
 const b=e.target.closest('[data-view],[data-reveal]');if(!b)return;
 if(b.dataset.view!==undefined){kdSetView(Number(b.dataset.view));return}
 const input=document.getElementById(b.dataset.reveal),show=input.type==='password';
 input.type=show?'text':'password';b.setAttribute('aria-pressed',String(show));
 b.setAttribute('aria-label',(input.id==='aP'?'Şifre':'Şifre tekrarı')+(show?' gizle':' göster'));
});
MENU.addEventListener('click',async e=>{const b=e.target.closest('[data-m],[data-slot],[data-cls],[data-gq],[data-prev]');if(!b)return;const d=b.dataset;
 if(d.slot!==undefined){selSlot=+d.slot;if(preview)preview.nextGesture=.35;renderMenu();return}if(d.cls){if(!kdClassAvailable(d.cls))return;if(preview)preview.nextGesture=.35;newCls=d.cls;const n=$('#cN')?$('#cN').value:'';renderMenu();if($('#cN'))$('#cN').value=n;return}
 if(d.gq){kdGfxWrite(d.gq,KD_GFX_BASE[d.gq]);location.reload();return}
 if(d.prev!==undefined){previewSkill(+d.prev);return}
 const m=d.m;if(m==='login'||m==='register'||m==='gfx'||m==='quit'||m==='select'||m==='create'||m==='del'){if(m==='quit'){if(started)save();if(window.korPencere){kdWin('kapat');return}}showMenu(m);return}
 if(m==='logout'){const db=accDB();db.remember=null;accSave(db);ACC.user=null;hidePreview();showMenu('login');return}
 if(m==='delok'){const c=slotsOf(ACC.user)[selSlot];if(!c){showMenu('select');return}if(($('#dN').value||'').trim()!==c.name){$('#dMsg').textContent='Ad eşleşmedi.';return}lsDel(charKey(ACC.user,selSlot));showMenu('select');return}
 if(m==='make'){const n=($('#cN').value||'').trim();if(n.length<3){$('#cMsg').textContent='Ad en az 3 harf olmalı.';return}if(!kdPutNewCharacter(ACC.user,selSlot,n,newCls)){$('#cMsg').textContent='Karakter oluşturulamadı. Kayıt alanını kontrol edip tekrar dene.';return}showMenu('select');return}
 if(m==='enter'&&!enterBusy){try{await enterWorld()}catch(err){console.error(err);showMenu('select');const info=$('#acct .minfo');if(info){const note=document.createElement('p');note.className='amsg';note.textContent=window.__ready?'Karakter açılamadı. Tekrar deneyebilirsin.':'Dünya yüklenemedi. Yeniden denemek için sayfayı yenile.';info.append(note)}}}});
// Separate character stage: never render the village behind the account screens.
const previewScene=new THREE.Scene(),previewCamera=new THREE.PerspectiveCamera(30,innerWidth/innerHeight,.05,40);
const previewHemi=new THREE.HemisphereLight(0xe5efff,0x58473c,.75),previewLights=[];
previewScene.add(previewHemi);
for(const [color,intensity,x,y,z] of [[0xffebda,1.25,-3,4,5],[0xcbdfff,.65,4,2.5,4],[0xffca8a,1.4,1,3,-4]]){const l=new THREE.DirectionalLight(color,intensity);l.position.set(x,y,z);previewScene.add(l);previewLights.push(l)}
function kdPreviewGrade(assassin){
 // Soft portrait light for the pale skin. Other classes retain their settings.
 previewHemi.intensity=assassin?.58:.75;
 const levels=assassin?[.86,.46,.96]:[1.25,.65,1.4];
 previewLights.forEach((l,i)=>l.intensity=levels[i]);
 previewScene.environmentIntensity=assassin?.47:.65;
 renderer.toneMappingExposure=assassin?.88:1;
}
let previewEnvTarget=null,previewEnvAttempted=false;
function ensurePreviewEnvironment(){
 if(previewEnvAttempted)return;previewEnvAttempted=true;
 const pm=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();
 try{previewEnvTarget=pm.fromScene(room,.04);previewScene.environment=previewEnvTarget.texture;previewScene.environmentIntensity=.65}
 catch(e){console.warn("Önizleme yansıma haritası üretilemedi",e)}
 finally{room.dispose();pm.dispose()}
}
// Lightweight contact shadow: no costly realtime shadow-map or world render.
const previewShadow=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const g=x.createRadialGradient(64,64,2,64,64,62);g.addColorStop(0,'rgba(0,0,0,.65)');g.addColorStop(.45,'rgba(0,0,0,.27)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);const m=new THREE.Mesh(new THREE.PlaneGeometry(1.15,.83),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));m.rotation.x=-Math.PI/2;m.position.y=-.004;previewScene.add(m);return m})();
// Original ceremonial plinth: a grounded, restrained selection stage.
// The relief is fixed to the stone. Only the reflected highlight changes.
function kdDragonBand(mask){
 const geo=new THREE.CylinderGeometry(.846,.942,.121,96,1,true);
 const material=new THREE.ShaderMaterial({
  uniforms:{inkMap:{value:mask},metal:{value:new THREE.Color(0xc69a58)},phase:{value:0}},
  vertexShader:`
  varying vec2 bandUV;
  varying vec3 viewN;
  void main(){
   bandUV=vec2(uv.x*7.+.5,uv.y);
   viewN=normalMatrix*normal;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`
  uniform sampler2D inkMap;
  uniform float phase;
  uniform vec3 metal;
  varying vec2 bandUV;
  varying vec3 viewN;
  void main(){
   vec2 p=bandUV;
   float y=p.y;
   vec2 st=vec2(p.x,clamp((y-.08)/.84,0.,1.));
   float field=texture2D(inkMap,st).r;
   float edge=texture2D(inkMap,st+vec2(-.002,.012)).r-texture2D(inkMap,st-vec2(-.002,.012)).r;
   vec3 n=normalize(viewN);
   float key=.43+.57*max(0.,dot(n,normalize(vec3(-.42,.8,.58))));
   float groove=min(y,1.-y);
   float bevel=smoothstep(.01,.06,groove)*(1.-smoothstep(.06,.095,groove));
   float grain=.96+.025*sin(137.*p.x+29.*y)+.015*cos(91.*y-42.*p.x);
   float streak=sin(phase)*.78;
   float spec=exp(-32.*(n.x-streak)*(n.x-streak));
   vec3 bronze=metal*(.58+.19*y+.10*sin(6.28318*p.x))*grain;
   vec3 relief=mix(vec3(.009,.008,.007),bronze,smoothstep(.06,.96,field));
   relief+=metal*(.34*edge+.55*bevel);
   relief*=mix(.36,1.,smoothstep(.0,.035,groove));
   relief+=metal*spec*(.24*field+.42*bevel+.32*abs(edge));
   gl_FragColor=vec4(max(vec3(.003),relief*key),1.);
   #include <colorspace_fragment>
  }`
 });
 const band=new THREE.Mesh(geo,material);
 band.position.y=-.101;band.name='kd_twin_dragon_relief';
 return band;
}
const previewPlinth=(()=>{
 const g=new THREE.Group(),stone=pbr('japanese_stone_wall',1,{size:1,mat:{color:0x77746c,roughness:.94}}),trim=new THREE.MeshStandardMaterial({color:0x8a7049,roughness:.72,metalness:.48}),dark=pbr('japanese_stone_wall',1,{size:1,mat:{color:0x41413b,roughness:.96}});
 const ring=(r1,r2,h,y,mat)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,48),mat);m.position.y=y;g.add(m)};
 ring(.89,.96,.065,-.15,dark);ring(.83,.89,.065,-.085,stone);ring(.84,.84,.013,-.046,trim);ring(.82,.84,.038,-.027,stone);
 // A single engraved annulus with alternating spearheads around the stone.
 const vertices=[];
 const mark=(a,r,t)=>vertices.push(Math.cos(a)*r-Math.sin(a)*t,Math.sin(a)*r+Math.cos(a)*t,0);
 for(let j=0;j<64;j++){
  const a=j*Math.PI/32,b=(j+1)*Math.PI/32;
  for(const r of [.612,.766]){
   mark(a,r,0);mark(a,r+.008,0);mark(b,r+.008,0);
   mark(b,r+.008,0);mark(b,r,0);mark(a,r,0)
  }
  const w=j%4===0?.033:.016;
  mark(a,.69-w*2,0);mark(a,.69,w*-1);mark(a,.69+w*2,0);
  mark(a,.69+w*2,0);mark(a,.69,w);mark(a,.69-w*2,0);
 }
 const engraving=new THREE.BufferGeometry();engraving.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 g.userData.inlay=new THREE.MeshBasicMaterial({color:kdViews[0][3],side:THREE.DoubleSide});
 const inlay=new THREE.Mesh(engraving,g.userData.inlay);inlay.rotation.x=-Math.PI/2;inlay.position.y=-.005;g.add(inlay);
 const mask=new THREE.TextureLoader().load('assets/ui/twin-ink.webp',()=>{
  mask.wrapS=THREE.RepeatWrapping;mask.anisotropy=2;mask.needsUpdate=true;
  band.visible=true;
 });
 const band=kdDragonBand(mask);band.visible=false;g.add(band);
 g.userData.relief=band.material.uniforms;
 g.userData.still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 previewScene.add(g);return g;
})();
let previewView={yaw:.25,dist:1};
function kdPreviewShowcase(actor,c){
 if(c==='war'&&actor.kdCe&&actor.an.c.acts.kd_ce_salute)return 'kd_ce_salute';
 if(c==='nin')return 'kd_nin_'+(actor.kdNinMod||'unarmed')+'_showcase';
 return 'kd_showcase_'+(actor.kdSockets?.size?'armed':'unarmed');
}
// Menu-only ribbons. One reusable dynamic mesh, no world effects or combat events.
let kdCeremony;
function kdCeremonyMesh(){
 const geometry=new THREE.BufferGeometry(),n=2600;
 for(const [key,size] of [['position',3],['color',4]])geometry.setAttribute(key,new THREE.BufferAttribute(new Float32Array(size*n),size).setUsage(THREE.DynamicDrawUsage));
 const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
 mesh.frustumCulled=false;mesh.renderOrder=5;mesh.visible=false;previewScene.add(mesh);
 const colors={war:[0xff6021,0xffdc77],mag:[0x7330f5,0xe1baff],nin:[0x00b9ad,0xbaffee],spi:[0x41d6ff,0xfff1be]};
 for(const c in colors)colors[c]=colors[c].map(v=>new THREE.Color(v));
 return {mesh,colors,hand:new THREE.Vector3()};
}
function kdCeremonyTick(actor,c){
 const a=actor.an.cur,clip=a?.getClip(),t=clip?a.time/clip.duration:0;
 if(kdCeremony)kdCeremony.mesh.visible=false;
 if(!clip?.userData?.kdShowcase||!['war','mag','nin','spi'].includes(c)||t<=.06||t>=.94||prevFX)return 0;
 const {mesh,colors,hand}=kdCeremony??=kdCeremonyMesh(),g=mesh.geometry,p=g.attributes.position,col=g.attributes.color;
 const [edge,core]=colors[c],still=previewPlinth.userData.still,scale=still?.35:1;
 const smooth=THREE.MathUtils.smoothstep,beat=(s,m,e)=>smooth(t,s,m)*(1-smooth(t,m,e));
 const hit=actor.kdCe?.53:c==='war'?.47:c==='nin'?.32:c==='mag'?.58:.45;
 const power=beat(.08,hit,.91),tau=Math.PI*2;
 let count=0;
 function vertex(x,y,z,color,v){
  p.setXYZ(count,x,y,z);col.setXYZW(count++,color.r,color.g,color.b,v*scale);
 }
 // Each arc has a tapered luminous edge and a soft falloff on both sides.
 function ribbon(alpha,width,curve){
  if(alpha<.001)return;
  let X,Y,Z,W,A;
  for(let i=0;i<=32;i++){
   const u=i/32,[x,y,z]=curve(u),v=Math.sin(Math.PI*u),w=width*Math.sqrt(v),b=v*alpha;
   if(i)for(const d of [-1,1]){
    const k=d<0?.28:1;
    const mid=.32*d*k;
    vertex(X,Y,Z,core,A);vertex(X,Y+W*mid,Z,edge,A*.82);vertex(x,y,z,core,b);
    vertex(x,y,z,core,b);vertex(X,Y+W*mid,Z,edge,A*.82);vertex(x,y+w*mid,z,edge,b*.82);
    vertex(X,Y+W*mid,Z,edge,A*.82);vertex(X,Y+W*d*k,Z,edge,0);vertex(x,y+w*mid,z,edge,b*.82);
    vertex(x,y+w*mid,z,edge,b*.82);vertex(X,Y+W*d*k,Z,edge,0);vertex(x,y+w*d*k,z,edge,0);
   }
   X=x;Y=y;Z=z;A=b;W=w;
  }
 }
 const bone=kdRigBone(actor.obj,c==='mag'?'LeftHand':'RightHand');
 if(!bone)return 0;
 bone.getWorldPosition(hand);
 if(c==='war'){
  const f=smooth(t,hit-.14,hit+.11);
  ribbon(beat(hit-.17,hit,hit+.15),.14,u=>{
   const ang=-2.1+f*3.9-u*2.4;
   return [Math.sin(ang)*.95,.88+.37*(u-f)+.29*Math.sin(u*3),Math.cos(ang)*.84];
  });
  const r=.18+smooth(t,hit,hit+.27)*.91;
  for(const d of [-1,1])ribbon(beat(hit,hit+.06,hit+.28),.075,u=>[d*r*Math.cos(u*2.94),.045,d*r*Math.sin(u*2.94)]);
 }else if(c==='nin'){
  const bow=actor.kdNinMod==='b';
  for(const d of [-1,1]){
   const peak=bow?.53:d===1?.32:.53,f=smooth(t,peak-.12,peak+.1);
   ribbon(beat(peak-.12,peak,peak+.14),.062,u=>bow?
    [d*(1-u)*.45,1.28-.15*(1-u),.4+u*.55+f*.45]:
    [d*(1.55*f-.86-u*.83),1.08+.48*(u-f),.6+.15*Math.sin(u*Math.PI)]);
  }
 }else if(c==='mag'){
  for(const d of [-1,1])ribbon(power,.08,u=>{
   const ang=9*u-9*t,r=(1-u)*.69+.052;
   return [hand.x*u+d*Math.cos(ang)*r,.07+hand.y*u,d*r*Math.sin(ang)+hand.z*u];
  });
  ribbon(beat(.48,.59,.8),.055,u=>[hand.x+.32*Math.cos(tau*u),hand.y+.075+.32*Math.sin(tau*u),hand.z-.05]);
 }else{
  // An open pearl crescent rises behind the shoulders. Ripples originate at the bell hand.
  ribbon(power,.19,u=>[.76*Math.cos(4.8*u+1.65),1.16+.76*Math.sin(4.8*u+1.65),-.46]);
  for(const start of [.26,.42]){
   const r=.05+.59*smooth(t,start,start+.42);
   ribbon(beat(start,start+.14,start+.43),.052,u=>[hand.x+r*Math.cos(tau*u),hand.y+.08+.17*r*Math.sin(tau*u),hand.z+r*Math.sin(tau*u)]);
  }
 }
 const n=qk==='low'?16:48;
 for(let i=0;i<n;i++){
  const u=(i*.618034)%1,v=(i*.3817)%1,ang=2.4*i+t*2;
  const f=(t*(c==='war'?2.7:1.38)+v)%1,r=.26+u*.67,w=.005+.009*v;
  let x=r*Math.cos(ang),y=.04+1.86*f,z=r*Math.sin(ang);
  if(c==='war'){const b=Math.max(0,(t-hit)*3.1);x*=1.6*b;y=.05+u*3*b*(1-b);z*=1.6*b;if(b<=0||b>=1)continue}
  if(c==='mag'){x+=hand.x*f;z+=hand.z*f;y*=.82}
  if(c==='nin'){x+=(i%2?1:-1)*.45*f;y=.52+.88*u}
  const b=Math.sin(f*Math.PI)*power;
  vertex(x-w,y,z,edge,b);vertex(x+w,y,z,core,b);vertex(x+.012,y+w*4,z,edge,0);
 }
 g.setDrawRange(0,count);p.needsUpdate=true;col.needsUpdate=true;mesh.visible=count>0;
 previewLights[2].intensity+=power*scale*.9;
 return still?0:power;
}

let previewSpell=null;
function kdPreviewSpell(actor,c){
 const a=actor.an.cur,clip=a?.getClip(),on=clip?.userData?.kdShowcase&&(c==='mag'||c==='spi');
 if(!on){if(previewSpell)previewSpell.visible=false;return}
 if(!previewSpell){previewSpell=new THREE.Mesh(new THREE.PlaneGeometry(2,2),kdKureMat(20));previewSpell.renderOrder=4;previewScene.add(previewSpell)}
 const hand=kdRigBone(actor.obj,c==='mag'?'LeftHand':'RightHand');if(!hand){previewSpell.visible=false;return}
 const t=a.time/clip.duration,w=THREE.MathUtils.smoothstep(t,.17,.43)*(1-THREE.MathUtils.smoothstep(t,.60,.82)),u=previewSpell.material.uniforms;
 previewSpell.visible=w>.02;if(!previewSpell.visible)return;
 hand.getWorldPosition(previewSpell.position);previewSpell.position.y+=.075;
 previewSpell.quaternion.copy(previewCamera.quaternion);previewSpell.scale.setScalar((c==='mag'?.16:.11)*(.6+.4*w));
 u.uT.value=a.time*2.7;u.uA.value=w*.8;
 u.uK.value.set(...(c==='mag'?[.09,.025,.19]:[.04,.14,.17]));u.uR.value.set(...(c==='mag'?[.5,.24,.8]:[.30,.65,.78]));u.uL.value.set(...(c==='mag'?[.85,.65,1]:[.70,.95,1]));u.uW.value=.3;
}
let pendingPreviewClass=null,prevCls=null,prevBusy=false,previewToken=0,previewDirty=true,prevFX=null,enterBusy=false;
function wantedPreview(){if(MENU.hidden||started)return null;if(menuMode==='create')return kdClassAvailable(newCls)?newCls:null;if(menuMode==='select'){const c=slotsOf(ACC.user)[selSlot];return c?(c.cls||'war'):null}return null}
// The portrait uses the same palm, shaft and finger frames as the world.
// Keep the portrait independent of the active player's global weapon slot.
function kdClearPortraitWeapon(actor){
 actor.kdPortraitKey=null;
 kdWeaponRigRestore(actor);kdMageDetach(actor);kdFanDetach(actor);if(actor.kdNin)kdNinBirak(actor);kdCiftBirak(actor);
 if(actor.kdPortraitSword){
  kdUnbindWeaponSocket(actor,actor.kdPortraitSword);actor.kdPortraitSword=null;
  kdSetWarriorGrip(actor.obj,false);
 }
}
const kdPortraitSwords=new Map();
async function kdPortraitSword(tier){
 const index=Math.max(0,tier-1);
 if(tier===0&&KD_IRON_SWORD)return KD_IRON_SWORD;
 {const w=kdTierWeapon('war',tier);if(w)return w}
 if(tier>0&&WPN[index])return WPN[index];
 if(!kdPortraitSwords.has(tier)){
  const id=WIDS[index];if(tier>0&&!id)return null;
  const task=tier===0?loadIronSword():loadModel(id+'_lod0').then(g=>prepWeapon(g,id));
  kdPortraitSwords.set(tier,task);
  task.then(w=>{if(!w)kdPortraitSwords.delete(tier)},()=>kdPortraitSwords.delete(tier));
 }
 return kdPortraitSwords.get(tier);
}
async function kdSyncPortraitWeapon(actor,c,trial=null){
 if(!actor.meshy||!KD_PLAYABLE_CLASSES.includes(c))return;
 let it=trial?trial.weapon:menuMode==='create'?{tier:0,plus:0}:slotsOf(ACC.user)[selSlot]?.eq?.silah;if(it?.rod)it=null;
 const key=it?[c,it.tier,it.plus||0,...(it.yay?['yay']:[])].join('/'):'empty';
 if(actor.kdPortraitKey===key)return;
 actor.gestureReady=false;kdClearPortraitWeapon(actor);actor.kdPortraitKey=key;
 const relaxed='kd_'+c+'_unarmed_select';
 actor.idleClip=actor.an.c.acts[relaxed]?relaxed:'kd_select_idle';
 actor.an.loop(actor.idleClip);
 if(c==='nin'){actor.an.kdSahip=actor;if(!trial&&menuMode==='create')it=null;actor.kdNinBekle=!!it&&!kdNinSilah(it.yay,it.tier);kdNinKur(actor,it);actor.idleClip='kd_select_idle';actor.an.loop(actor.idleClip);actor.gestureReady=true;previewDirty=true;return}
 actor.kdCiftBekle=false;if(c==='war'&&it&&kdCiftEl(it,c)){if(!kdCiftModel(it.tier)){actor.kdCiftBekle=true;return}if(kdCiftTak(actor,it)){actor.idleClip='kd_select_idle';actor.an.loop(actor.idleClip)}actor.gestureReady=true;previewDirty=true;return}
 if(!it){actor.gestureReady=true;return}
 try{
  const own=await kdTierWeaponReady(c,it.tier);const model=own||(c==='war'?await kdPortraitSword(it.tier):c==='mag'?await clsWeapon(c):null);
  if((trial?!trial.live():actor!==preview)||key!==actor.kdPortraitKey)return;
  const hand=kdRigBone(actor.obj,'RightHand');if(!hand)return;
  if(c==='war'&&model){
   const holder=new THREE.Group(),inner=model.clone(true);inner.userData={...model.userData};
   holder.add(inner);holder.scale.setScalar(1/Math.max(.00001,hand.getWorldScale(new THREE.Vector3()).x));
   kdScaleHeldWeapon(inner,holder);kdPrepareWarriorGrip(actor.obj,hand);
   kdFitWarriorWeapon(holder,holder.userData.bladeAxis);kdSetWarriorGrip(actor.obj,true);
   actor.kdPortraitSword=kdBindWeaponSocket(actor,holder,'Right','sword');
  }else if(c==='mag'&&model)kdMageMount(actor,model,it);
  else if(c==='spi')kdFanMount(actor,it);
  if(actor.kdSockets?.size){actor.idleClip='kd_select_idle';actor.an.loop(actor.idleClip);previewDirty=true}
 }catch(e){console.warn('Silah önizlemesi',c,e)}finally{if((trial?trial.live()&&actor.kdSockets?.size:actor===preview)&&key===actor.kdPortraitKey)actor.gestureReady=true}
}
async function showPreview(){const c=wantedPreview();if(!c||!CLASSES[c]){hidePreview();return}if(prevCls===c&&preview){kdSyncPortraitWeapon(preview,c);kdSyncPreviewArmor(preview,c);return}if(prevBusy&&pendingPreviewClass===c)return;
 const token=++previewToken;dropPreview();if(prevFX){previewScene.remove(prevFX.mesh);prevFX.mesh.geometry.dispose();prevFX.mesh.material.dispose();prevFX=null}prevBusy=true;pendingPreviewClass=c;
 try{const g=await clsModel(c);if(token!==previewToken||wantedPreview()!==c)return;
 const C=CLASSES[c],ch=makeChar(g,C.h,m=>playerModelMaterial(c,g,m,true));ch.obj.position.set(0,0,0);ch.obj.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});previewScene.add(ch.obj);preview={kdPortrait:true,obj:ch.obj,an:playerModelAnim(ch,g),mats:ch.mats,meshy:!!g.userData?.meshy,height:C.h,nextGesture:.55,gestureIndex:0,idleTime:0,gestureReady:false,arrive:0};
 preview.idleClip=ch.acts.kd_select_idle?'kd_select_idle':'idle';
 preview.obj.userData.idleBaseY=preview.obj.scale.y;preview.an.loop(preview.idleClip);preview.an.update(0);
 kdSyncPortraitWeapon(preview,c);
 kdSyncPreviewArmor(preview,c);prevCls=c;prevYaw=({war:.25,mag:.12,spi:.16,nin:.22,asn:.085})[c]||0;prevDist=1;previewDirty=true;
 previewView.yaw=prevYaw-.32;previewView.dist=1.12;
 }catch(e){console.warn('Karakter önizlemesi',e)}finally{if(token===previewToken){prevBusy=false;pendingPreviewClass=null}}}
function dropPreview(){if(kdCeremony)kdCeremony.mesh.visible=false;if(previewSpell)previewSpell.visible=false;previewAnimating=false;if(preview){kdClearPortraitWeapon(preview);kdArmorDetach(preview);preview.an.reset();previewScene.remove(preview.obj);for(const m of preview.mats)m.dispose();preview=null;prevCls=null}previewDirty=true}
function hidePreview(){previewToken++;prevBusy=false;pendingPreviewClass=null;dropPreview();if(prevFX){previewScene.remove(prevFX.mesh);prevFX.mesh.geometry.dispose();prevFX.mesh.material.dispose();prevFX=null}}
function previewSkill(i){const C=CLASSES[newCls],s=C.skills[i];if(!s)return;
 if(preview){previewDirty=true;preview.an.once(kdMagicClass(newCls)&&preview.an.c.acts[kdMagicClipName(s,newCls)]?kdMagicClipName(s,newCls):s.anim||'atk1',kdMagicClass(newCls)?.78:1.0);if(prevFX){previewScene.remove(prevFX.mesh);prevFX.mesh.geometry.dispose();prevFX.mesh.material.dispose()}const m=new THREE.Mesh(new THREE.RingGeometry(.23,.29,64),new THREE.MeshBasicMaterial({color:s.col||0xffc56b,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.04;previewScene.add(m);prevFX={mesh:m,t:0}}
 const el=$('#prevInfo');if(el)el.textContent=`${s.n} · MP ${s.mp} · Bekleme ${s.cd} sn${s.mult?' · Hasar x'+s.mult:''}`}
// Native-resolution menu with continuous idle and periodic class gestures.
let previewModeActive=false,previewScale=0,previewWidth=0,previewHeight=0,previewSavedExposure=.82,previewAnimating=false;
function setupPreviewRender(force=false){
 const scale=Math.min(Math.max(1,devicePixelRatio),1.5,2560/innerWidth,1440/innerHeight);
 if(!previewModeActive||force||previewWidth!==innerWidth||previewHeight!==innerHeight){
  if(!previewModeActive)previewSavedExposure=renderer.toneMappingExposure;
  previewModeActive=true;previewScale=scale;previewWidth=innerWidth;previewHeight=innerHeight;
  renderer.setPixelRatio(scale);renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=false;renderer.toneMappingExposure=1;
  previewCamera.aspect=innerWidth/innerHeight;previewCamera.updateProjectionMatrix();previewDirty=true;
 }
}
function restoreWorldRender(){if(!previewModeActive)return;previewModeActive=false;renderer.toneMappingExposure=previewSavedExposure;resetWorldFramebuffer();}
function menuCam(dt){
 if(document.hidden)return;
 if(!preview||!wantedPreview()){if(previewDirty){renderer.setRenderTarget(null);renderer.setClearColor(0x000000,0);renderer.clear();previewDirty=false}return}
 setupPreviewRender();ensurePreviewEnvironment();
 const playing=true;
 if(!previewDirty&&!playing&&!previewAnimating)return;
 previewAnimating=playing;renderer.setRenderTarget(null);renderer.setClearColor(0x000000,0);
 kdPreviewGrade(prevCls==='asn');
 const grade={war:0xffbc84,mag:0xb3a0e5,spi:0xb6d7ea,nin:0xb7c7ec};previewLights[2].color.setHex(grade[prevCls]||0xffca8a);
 kdWeaponRigRestore(preview);kdMageRestore(preview);kdFanRestore(preview);preview.an.update(dt);preview.an.loop(preview.idleClip||'idle');kdMageStaffPose(preview,dt);kdFanPose(preview);kdWeaponRigAfterPose(preview,dt);
 // The natural idle stays planted. A dedicated, non-combat class gesture
 // plays once when selected, and can be replayed by selecting again.
 preview.obj.scale.y=preview.obj.userData.idleBaseY;preview.obj.rotation.z=0;
 if(!prevFX&&preview.gestureReady&&preview.an.lock<=0){
  preview.nextGesture-=dt;
  if(preview.nextGesture<=0){
   const clip=kdPreviewShowcase(preview,prevCls);
   if(preview.an.c.acts[clip]){
    preview.an.once(clip,1,.22);preview.an.lock=preview.an.c.acts[clip].getClip().duration-.12;
    preview.gestureIndex++;preview.nextGesture=Infinity;
   }else preview.nextGesture=Infinity;
  }
 }
 preview.arrive=Math.min(1,preview.arrive+dt*2.4);const arrival=preview.arrive*preview.arrive*(3-2*preview.arrive);
 preview.obj.position.z=-.24*(1-arrival);
 // Orbit and zoom ease rather than snap.
 const orbitK=1-Math.exp(-dt*10);previewView.yaw+=Math.atan2(Math.sin(prevYaw-previewView.yaw),Math.cos(prevYaw-previewView.yaw))*orbitK;previewView.dist+=(prevDist-previewView.dist)*orbitK;
 if(prevFX){prevFX.t+=dt;const k=prevFX.t/.8;prevFX.mesh.scale.setScalar(1+k*5);prevFX.mesh.material.opacity=.8*Math.max(0,1-k);if(k>=1){previewScene.remove(prevFX.mesh);prevFX.mesh.geometry.dispose();prevFX.mesh.material.dispose();prevFX=null}}
 const emphasis=kdCeremonyTick(preview,prevCls);
 const mobile=innerWidth<=820,h=preview.height,span=h/(mobile?.37:.60);
 const dist_=span/(2*Math.tan(THREE.MathUtils.degToRad(previewCamera.fov/2)))*previewView.dist*(1-.052*emphasis);
 const centerY=mobile?h*.5-span*.22:h*.56;
 previewCamera.position.set(Math.sin(previewView.yaw)*dist_,centerY+(prevCls==='asn'?.48:.11),Math.cos(previewView.yaw)*dist_);previewCamera.lookAt(0,centerY,0);
 if(!previewPlinth.userData.still)previewPlinth.userData.relief.phase.value+=Math.min(dt,.05)*.68;
 kdPreviewSpell(preview,prevCls);renderer.info.reset();renderer.render(previewScene,previewCamera);previewDirty=false;
}
window.__previewAudit=()=>({active:previewModeActive,pixelRatio:renderer.getPixelRatio(),worldReady:window.__ready,shadow:renderer.shadowMap.enabled,preview:!!preview,gesture:preview?.an.cur?.getClip().name,gestureCount:preview?.gestureIndex||0,stage:previewPlinth.visible,meshy:preview?.meshy,environment:!!previewScene.environment,pbr:!!preview?.mats.some(m=>m.normalMap&&m.roughnessMap&&m.metalnessMap)});
MENU.addEventListener('wheel',e=>{if(!wantedPreview()||e.target.closest('.mlist,.minfo'))return;prevDist=clamp(prevDist+Math.sign(e.deltaY)*.07,.9,1.5);previewDirty=true},{passive:true});
{let dg=null;MENU.addEventListener('pointerdown',e=>{if(wantedPreview()&&!e.target.closest('.mlist,.minfo,button,input'))dg=e.clientX});addEventListener('pointerup',()=>dg=null);addEventListener('pointermove',e=>{if(dg!==null&&!started){prevYaw-=(e.clientX-dg)*.01;dg=e.clientX;previewDirty=true}})}
async function enterWorld(){const c=slotsOf(ACC.user)[selSlot];if(!c||!kdClassAvailable(c.cls||'war')||enterBusy)return;enterBusy=true;MENU.hidden=true;hidePreview();
 const L_=$('#load');L_.hidden=false;L_.classList.add('transition-load');$('#menuProgress').hidden=window.__ready;
 try{restoreWorldRender();await ensureWorld();P=c;migrateP();kdEnsureSpec(P);sel=null;kdSelected=null;kdBagPage=0;refreshBooks();calc();if(P.hp<=1){P.hp=S.hp;P.mp=S.mp}await setPlayerClass(P.cls);cds.fill(0);
 const yer=kdYerOku(P);[P.x,P.z]=yer||[SPAWN.x,SPAWN.z];P.y=gY(P.x,P.z);face=0;me.obj.rotation.y=face;yaw=face+Math.PI;ACC.slot=selSlot;ACC.t0=performance.now();
 syncCounts();renderHot();renderQT();updHud();warmFx();try{AC=AC||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}warmAudio();
 resetWorldFramebuffer();started=true;delete document.body.dataset.kmenu;renderer.setClearColor(0x000000,1);$('#hud').hidden=false;if(!kdUzakta())log(yer?`${P.name} kaldığı yerden devam ediyor.`:`${P.name} Yelkor'a girdi. Güney kapısından yeni vadiyi keşfet!`,'#f3d36a');save()
 }finally{enterBusy=false;if(!started||!kdUzakta())kdYukGizle()}}
function kdYukGizle(){const L_=$('#load');L_.hidden=true;$('#menuProgress').hidden=true;L_.classList.remove('transition-load')}
function backToSelect(){kdWard?.removeFromParent();kdBazWin?.close();kdBazClear();kdBazNext=0;save();kdClearSkillVfx();kdClearWeaponAura();started=false;$('#hud').hidden=true;closeAll();cancelCmd();if(me&&me.obj){kdReleasePlayerWeapons(me);scene.remove(me.obj)}me=null;showMenu('select')}

/* ---- canavar aileleri: farklı modeller ---- */
let WROK=null,ZOMB=null;const MOBMODEL={domuz:'wrok',kemik:'zomb'};const BOSSMODEL={tepegoz:'wrok'};
window.__testEnter=async(c)=>{if(!kdClassAvailable(c||'war'))return false;ACC.user='deneme';const db=accDB();db.users.deneme=db.users.deneme||{salt:'x',hash:'x',iter:1};accSave(db);ls(charKey('deneme',0),{...newChar('Deneme',c||'war'),safak:0});selSlot=0;await enterWorld()};
window.__back=backToSelect;

window.__pv=()=>[prevCls,prevBusy,!!preview,menuMode,newCls];
function preloadClasses(){if(menuMode==='select'||menuMode==='create')showPreview()}

// Timed, weapon-locked flame. Three intersecting tapered surfaces give a
// volumetric colored fire from any orbit angle, with no outline or white trail.
let auraWeapon=null,auraMaterials=[],auraFlames=[],auraPhase=0;
const KD_AURA_VS=`
 varying vec2 vUv;uniform float uTime;
 void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`;
const KD_AURA_FS=`
 varying vec2 vUv;uniform float uTime,uFade,uTip,uPower;uniform vec3 uColor;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
 void main(){float y=vUv.y,x=vUv.x*2.-1.;
 float n=noise(vec2(x*4.2,y*6.5-uTime*2.8));float m=noise(vec2(x*9.0,y*13.-uTime*4.5));
 float bend=(noise(vec2(y*5.3-uTime*2.,1.4))-.5)*.42;
 float radial=abs(x+bend*smoothstep(.06,.7,y));
 float shape=1.-smoothstep(.39+.12*n,.92+.06*m,radial);
 float tongue=smoothstep(.05,.82,n*.67+m*.33);
 float root=smoothstep(0.,.12,y),tip=1.-smoothstep(.82,1.,y);
 float heart=exp(-radial*radial*8.)*(.62+.38*n);
 // The core is luminous but still colored; the moving outer tongues are softer.
 vec3 core=mix(uColor,vec3(1.,.93,.65),.28+.18*heart);
 vec3 outer=uColor*(.70+.30*tongue);
 vec3 rgb=mix(outer,core,heart*.83);
 float afterTip=smoothstep(uTip-.09,uTip+.12,y);
 float a=shape*root*tip*(.25+.42*tongue+.20*heart)*(1.-afterTip*.16)*uFade*uPower;
 gl_FragColor=vec4(rgb,clamp(a,0.,.65));}
`;
function kdAuraFlameGeometry(axis,start,end,extension,width){
 const dir=axis.clone().normalize(),side=new THREE.Vector3(Math.abs(dir.y)<.9?0:1,Math.abs(dir.y)<.9?1:0,0).cross(dir).normalize(),other=dir.clone().cross(side),len=end-start,total=len+extension,tip=len/total;
 const pos=[],uv=[],idx=[],segments=24;
 for(let plane=0;plane<3;plane++){
  const a=plane*Math.PI/3,radial=side.clone().multiplyScalar(Math.cos(a)).addScaledVector(other,Math.sin(a)),base=pos.length/3;
  for(let j=0;j<=segments;j++){const t=j/segments,along=start+t*total;
   const root=Math.min(1,t/.10),tail=t<=tip?1:Math.pow(Math.max(0,(1-t)/(1-tip)),.72);
   const w=width*(.72+.28*Math.sin(Math.PI*Math.min(1,t/tip)))*root*tail;
   for(const sign of [-1,1]){const v=dir.clone().multiplyScalar(along).addScaledVector(radial,sign*w);pos.push(...v.toArray());uv.push(sign<0?0:1,t)}
   if(j<segments){const k=base+j*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.userData={start,end,extension,tip};return g;
}
// One instanced batch in weapon-local space. Buff flames keep their own colour.
let kdForgeBatch=null;
function kdDropGlints(){
 if(!kdForgeBatch)return;
 const {mesh}=kdForgeBatch;mesh.removeFromParent();mesh.dispose();mesh.geometry.dispose();mesh.material.dispose();kdForgeBatch=null;
}
function kdClearWeaponAura(){
 kdDropGlints();
 if(auraWeapon?.userData?.kdFan&&typeof kdFanSetTipAura==='function')kdFanSetTipAura(auraWeapon,0,0);
 for(const a of auraMaterials){if(a.o.material===a.active)a.o.material=a.original;for(const m of Array.isArray(a.active)?a.active:[a.active])m.dispose()}
 for(const f of auraFlames){f.removeFromParent();f.geometry.dispose();f.material.dispose()}
 auraWeapon=null;auraMaterials=[];auraFlames=[];
}
function kdCreateWeaponFlame(holder,col,axis,start,end,extension,width){
 if(!Number.isFinite(start+end+extension+width)||end<=start||extension<=0||width<=0)return;
 const geo=kdAuraFlameGeometry(axis,start,end,extension,width),mat=new THREE.ShaderMaterial({
 uniforms:{uTime:{value:0},uFade:{value:0},uTip:{value:geo.userData.tip},uPower:{value:1},uColor:{value:new THREE.Color(col)}},
 vertexShader:KD_AURA_VS,fragmentShader:KD_AURA_FS,transparent:true,depthTest:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false});
 const flame=new THREE.Mesh(geo,mat);flame.userData.kdWeaponFlame=true;flame.renderOrder=5;flame.frustumCulled=false;holder.add(flame);auraFlames.push(flame);
}
function kdAttachWeaponAura(holder,col){
 auraWeapon=holder;if(holder.userData.kdFan)return;const meshes=[];holder.traverse(o=>{if(o.isMesh&&!o.userData.kdWeaponFlame&&o.material)meshes.push(o)});
 for(const o of meshes){const original=o.material,materials=(Array.isArray(original)?original:[original]).map(m=>m.clone()),active=Array.isArray(original)?materials:materials[0];o.material=active;auraMaterials.push({o,original,active,materials})}
 const end=holder.userData.bladeEnd,start=holder.userData.bladeStart??0,axis=holder.userData.bladeAxis;
 if(Number.isFinite(end)&&end>start&&axis){
  const len=end-start,extension=Math.min(.60,Math.max(.16,len*.49)),width=Math.min(.29,Math.max(.105,len*.205));
  if(P.cls==='mag'){
   // Broad violet flame around the crystal, not the entire wooden shaft.
   const from=Math.max(0,end-.29);
   kdCreateWeaponFlame(holder,col,axis,from,end,.32,.19);
   kdCreateWeaponFlame(holder,new THREE.Color(col).lerp(new THREE.Color(0xffffff),.48).getHex(),axis,Math.max(0,end-.21),end,.20,.10);
  }else kdCreateWeaponFlame(holder,col,axis,Math.max(0,start-len*.08),end,extension,width);
 }else if(holder.userData.kdAuraBow){
  // Bow energy follows both limbs rather than drawing an imaginary blade.
  const b=holder.userData.kdAuraBow;for(const sign of [-1,1]){const len=sign<0?b.neg:b.pos;if(len>.06)kdCreateWeaponFlame(holder,col,b.axis.clone().multiplyScalar(sign),0,len,Math.min(.22,len*.25),Math.min(.13,Math.max(.06,len*.13)))}
 }
}
function tickWeaponAura(dt){
 let fx=P.fx?.weaponAura;if(dead&&fx){delete P.fx.weaponAura;calc()}
 const plus=Math.min(9,P.eq?.silah?.plus||0);
 const active=!dead&&fx?.t>0&&fx.cls===P.cls&&!!wHold;
 if(!active){if(auraWeapon)kdClearWeaponAura();return}
 const col=fx.col??KD_AURA[P.cls]?.col??0x60c7ff;if(auraWeapon!==wHold||wHold.userData.kdAuraColor!==col){kdClearWeaponAura();kdAttachWeaponAura(wHold,col);wHold.userData.kdAuraColor=col;auraPhase=0}
 auraPhase+=dt;const fade=(fx.forge||1)*Math.min(1,auraPhase/.24,fx.t/.65),pulse=(P.cls==='mag'?(.92+.04*Math.sin(auraPhase*2.6)):(.88+.12*Math.sin(auraPhase*4.5)))*fade;
 if(wHold.userData.kdFan&&typeof kdFanSetTipAura==='function'){
  // Start visibly on the first frame and keep the palm halo throughout
  // the buff. The effect is removed by the same equipment lifecycle.
  const fanPulse=(fx.forge||1)*(.91+.09*Math.sin(auraPhase*3.4))*Math.min(1,.52+auraPhase/.24,fx.t/.40);
  const rank=typeof kdSkillRank==='function'?kdSkillRank(fx.lv||1):null;kdFanSetTipAura(wHold,col,Math.min(1,.94*fanPulse*(rank?.power??1)),rank?.size??1);return
 }
 const tier=typeof kdSkillRank==='function'&&fx.lv?kdSkillRank(fx.lv):null;
 for(const a of auraMaterials)for(const m of a.materials){if(m.emissive){m.emissive.setHex(col);m.emissiveIntensity=(fx.forge?.24:1)*(.70+Math.min(.65,(fx.v||0)/50))*pulse*(P.cls==='mag'?.87:1)*(tier?.index===0?.68:1)}}
 for(const f of auraFlames){const u=f.material.uniforms;u.uTime.value=auraPhase;u.uFade.value=pulse;u.uPower.value=(.92+Math.min(.28,(fx.v||0)/100))*(P.cls==='mag'?.87:1)*(tier?.power??1)}
}
{const oldUpdate=update;update=function(dt){oldUpdate(dt);tickWeaponAura(dt)}}

function correctWarriorGrip(dt){if(!wHold||!HAND||!me||P.cls!=='war'||!wHold.userData.bladeAxis||wHold.userData.kdCalibratedGrip)return;const a=me.an;const idle=a&&(a.cur==='idle'||a.current==='idle'||(!a.lock&& !a.locked));HAND.updateWorldMatrix(true,false);const q=HAND.getWorldQuaternion(new THREE.Quaternion()).invert();const facing=me.obj.getWorldQuaternion(new THREE.Quaternion());const dir=new THREE.Vector3(.15,.48,.86).applyQuaternion(facing).applyQuaternion(q).normalize();const target=idle?new THREE.Quaternion().setFromUnitVectors(wHold.userData.bladeAxis,dir):wHold.userData.gripRest;wHold.quaternion.slerp(target,Math.min(1,dt*18));}

// Standalone mannequin, never replace the active character or write P.eq.
async function kdFitting(r){
 const c=r.gearClass||P.cls,item={type:r.type,tier:r.t,gearClass:c,plus:0,yay:r.yay||0};
 const d=kdSor({baslik:r.name,sinif:'kd-fit',html:'<div class="kd-stage">Model yükleniyor…</div><small>Çevirirken sürükle · Tekerlekle yakınlaş</small>',evet:'Fiyata bak',hayir:'Kapat',ok:()=>kdCounterAsk(r.sku,{})});
 const stage=d.querySelector('.kd-stage'),live=()=>d.isConnected;
 let a,gl,frame=0;
 const observer=new MutationObserver(()=>{
  if(live())return;
  observer.disconnect();cancelAnimationFrame(frame);
  if(a){kdClearPortraitWeapon(a);kdArmorDetach(a);a.an.reset();for(const m of a.mats)m.dispose()}
  if(gl){gl.dispose();gl.forceContextLoss()}
 });
 observer.observe(document.body,{childList:true});
 try{
  const g=await clsModel(c);if(!live())return;
  const h=CLASSES[c].h,ch=makeChar(g,h,m=>playerModelMaterial(c,g,m,true));
  a={obj:ch.obj,an:playerModelAnim(ch,g),mats:ch.mats,meshy:!!g.userData?.meshy,height:h,kdPortrait:true};
  a.obj.userData.idleBaseY=a.obj.scale.y;
  const weapon=r.type==='silah'?item:c===P.cls?P.eq.silah:null;
  const armor=r.type==='zirh'?item:c===P.cls?P.eq.zirh:null;
  if(armor){
   const def=kdGearDefinition(armor,c);
   if(def?.model){const src=await kdArmorAsset(def);if(!live())return;kdArmorAttach(a,src,def,true)}
   else if(r.type==='zirh')throw Error('model')
  }
  for(let i=0;i<90&&live();i++){
   await kdSyncPortraitWeapon(a,c,{weapon,live});
   if(!live())return;
   if(!a.kdNinBekle&&!a.kdCiftBekle)break;
   a.kdPortraitKey=null;await new Promise(ok=>setTimeout(ok,70))
  }
  if(!live())return;
  if(a.kdNinBekle||a.kdCiftBekle||!a.gestureReady)throw Error('model');
  a.an.update(.1);a.obj.updateMatrixWorld(true);
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(31,1,.035,25);
  const light=new THREE.DirectionalLight(0xffebcc,2.1),rim=new THREE.DirectionalLight(0x9dcaff,2.4);
  light.position.set(3,5,4);rim.position.set(-3,2,-3);sc.add(a.obj,light,rim,new THREE.HemisphereLight(0xfff7ed,0xbc9478,1.6));
  gl=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  gl.setSize(560,560,false);gl.toneMapping=THREE.ACESFilmicToneMapping;
  stage.replaceChildren(gl.domElement);
  let angle=.27,zoom=r.yay?1.27:1,drag;
  function draw(){frame=0;cam.position.set(Math.sin(angle)*h*2.3*zoom,h*.62,Math.cos(angle)*h*2.3*zoom);cam.lookAt(0,h*.51,0);gl.render(sc,cam)}
  const redraw=()=>{if(!frame)frame=requestAnimationFrame(draw)};
  stage.onpointerdown=e=>{drag=e.clientX;stage.setPointerCapture(e.pointerId)};
  stage.onlostpointercapture=()=>drag=null;
  stage.onpointermove=e=>{if(drag==null)return;angle-=(e.clientX-drag)*.012;drag=e.clientX;redraw()};
  stage.onwheel=e=>{e.preventDefault();e.stopPropagation();zoom=Math.min(1.85,Math.max(.46,zoom+Math.sign(e.deltaY)*.09));redraw()};
  draw()
 }catch(err){if(live()){stage.textContent='Model gösterilemedi. Tekrar dene.';console.warn('Dükkân önizlemesi',err)}}
}
