/* Yere düşürme ve gerçek düello.
   Düşme: karakterin kendi düşüş klibi ileri oynar, yerde bekler, tersine sarılıp kalkar.
   Düello: rakip, savaş sistemine hedef olarak eklenir; normal vuruş ve bütün yetenekler çalışır.
   Hasarı vurulan taraf kendi zırhıyla hesaplar ve sonucu geri bildirir: iki ekran aynı canı görür. */
// Purely visual arc. Never write height back into collision or network coordinates.
function kdDownLift(an){
 const d=an?.kdDown;if(!d?.launch||an.cur!==d.a)return 0;
 const u=Math.min(1,d.t/(d.dur*.32));
 return .24*4*u*(1-u)
}
function kdDownStart(an,dur=1.3,launch=false){
 const a=an?.c?.acts?.death;if(!a)return false;const len=a.getClip().duration;an.lock=0;an.kdDown=null;
 Anim.prototype.once.call(an,'death',len/(dur*.34),.07);an.kdDown={t:0,dur,a,up:false,launch};an.lock=dur+.05;return true}
{const old=Anim.prototype.once;Anim.prototype.once=function(n,ts,fade){if(n!=='death')this.kdDown=null;else if(this.kdDown)this.kdDown=null;return old.call(this,n,ts,fade)}}
{const old=Anim.prototype.update;Anim.prototype.update=function(dt){
 const d=this.kdDown;if(d){d.t+=dt;if(this.cur!==d.a)this.kdDown=null;
  else if(!d.up&&d.t>=d.dur*.62){d.up=true;const len=d.a.getClip().duration;d.a.paused=false;d.a.enabled=true;d.a.time=Math.min(d.a.time,len*.98);d.a.setEffectiveTimeScale(-len/(d.dur*.42))}
  else if(d.t>=d.dur){this.kdDown=null;this.lock=0}}
 return old.call(this,dt)}}
function kdKnockDown(e,dir,launch=false){
 if(!e||e.dead||e.kdDuel||e.kind!=='mob'||e.chief||e.elite||now<(e.kdUpAt||0))return false;
 e.kdSaberAtk=null;const dur=1.35;if(!kdDownStart(e.an,dur,launch))return false;e.kdUpAt=now+dur+.5;e.atkT=Math.max(e.atkT||0,dur*.4);
 if(kdTogether()&&kdPeers.size&&!kdReplay){const k=kdEntKey(e);if(k)kdEmit(['kd',k,dur,+launch])}
 later(dur*.30,()=>{if(!e.dead)kdDust(e.x,e.z)});return true}
function kdDust(x,z){const y=gY(x,z);ringFx(x,y+.12,z,1.5,0xb9a688,.42);sparkFx(x,y+.25,z,0x9c8a70,5)}
{const old=kdEvent;kdEvent=function(a,e,age){
 if(e[0]==='kd'){if(age<900){const m=ents.find(q=>!q.dead&&kdEntKey(q)===e[1]);if(m?.an)kdDownStart(m.an,clamp(+e[2]||1.3,.5,2.5),e[3]===1)}return}
 if(e[0]==='kp'){if(age<900)kdDownStart(me.an,clamp(+e[1]||1.3,.5,2.5),e[2]===1);return}
 return old(a,e,age)}}

/* ---- bana etki eden tutma, yavaşlatma, itilme ---- */
const kdPush={x:0,z:0,t:0,T:1};let kdUpSafe=0;
function kdMePush(dx,dz,dist,t){const l=Math.hypot(dx,dz)||1;kdPush.x=dx/l*dist;kdPush.z=dz/l*dist;kdPush.t=kdPush.T=t}
function kdMeDown(dur=1.3,launch=false){
 if(!me||dead||mount||now<kdUpSafe)return false;clearMoveState();if(!kdDownStart(me.an,dur,launch))return false;kdHold=Math.max(kdHold,dur);kdUpSafe=now+dur+3.2;castT=0;
 if(kdSharing())kdEmit(['kp',dur,+launch]);later(dur*.30,()=>kdDust(P.x,P.z));return true}
{const old=skill;skill=function(i){if(kdHold>0)return;return old(i)}}
{const old=basicAttack;basicAttack=function(){if(kdHold>0)return;return old()}}
{const old=update;update=function(dt){
 kdHold=Math.max(0,kdHold-dt);if(kdSlowT>0){kdSlowT-=dt;if(kdSlowT<=0)kdSlowK=1}
 if(kdPush.t>0&&!dead){const s=Math.min(dt,kdPush.t),k=s*(2*kdPush.t-s)/(kdPush.T*kdPush.T),n=Math.max(1,Math.ceil(Math.hypot(kdPush.x,kdPush.z)*k/.1));kdPush.t-=s;
  for(let i=0;i<n;i++){const x=P.x+kdPush.x*k/n,z=P.z+kdPush.z*k/n;if(!moveOk(P.x,P.z,x,z)||kdDuelBlocks(P.x,P.z,x,z)||(kdDuel.on&&kdSafeDuel(x,z)&&!kdSafeDuel(P.x,P.z))){kdPush.t=0;break}P.x=x;P.z=z}P.y=gY(P.x,P.z)}
 kdDuelTick(dt);const x=P.x,z=P.z;old(dt);kdDuelMotion(x,z);
 if(kdDuel.on||kdRematch||kdDuel.done)kdDuelHUD()}}

/* ---- düello ---- */
const kdDuel={id:'',name:'',on:false,lost:false,ent:null,wait:-1,done:'',seq:0};
const KD_DUEL_SCALE=.28,KD_DUEL_CAP=.14;
const kdDuelNet=()=>kdFast.get(kdDuel.id)?.netId;
function kdDuelEnt(a){
 const o=new THREE.Object3D();o.userData.kdPickBounds=a.ch.obj.userData.kdPickBounds||[-.4,0,-.4,.4,1.9,.4];scene.add(o);
 const idle={lock:0,once(){return 0},loop(){},update(){},reset(){}},e={kind:'mob',type:'duel',kdDuel:true,passive:true,guard:true,kdCfg:{name:a.v.name,lvl:a.v.lvl||1,def:0,size:1,hp:100,atk:0,spd:0,aggro:0,sMult:1,sCd:99,skill:'Düello'},
  obj:o,ch:{acts:{},obj:o,mats:[]},an:idle,mats:[],hp:100,maxhp:100,x:0,z:0,hx:0,hz:0,state:'idle',atkT:9,sT:99,wait:9,wp:null,dead:false,rT:1e9,face:0,flash:0,ac:0};
 o.userData.ent=e;ents.push(e);return e}
const KD_PLAZA_R=15.15;
const kdSafeDuel=(x,z)=>Math.hypot(x-VILLAGE.x,z-VILLAGE.z)<=KD_PLAZA_R;
const kdNoPot=()=>!!kdDuel.id&&!kdDuel.done&&kdDuel.mode==='nohp';
const kdFuryRisk=()=>P.cls==='war'&&P.fx?.fury?.t>0?1+kdFuryStats(P.fx.fury.lv||1).risk/100:1;
let kdDuelDeath=false,kdRematch=null;
function kdRoundStats(p){return p.duelStats??={played:0,wins:0,losses:0,streak:0,best:0,history:[]}}
function kdDuelRecord(d){
 const s=kdRoundStats(P);if(s.history.some(r=>r.key===d.key))return;
 const win=d.winId===kdRoomUI.me(),op=kdDuel.name;
 s.played++;if(win){s.wins++;s.best=Math.max(s.best,++s.streak)}
 else{s.streak=0;if(!d.draw)s.losses++}
 const label=d.draw?'Beraberlik':win?'Zafer':'Mağlubiyet';
 s.history.unshift({key:d.key,op,mode:d.mode,at:Date.now(),label});s.history.length=Math.min(10,s.history.length);
 banner(label.toLocaleUpperCase('tr-TR'));log(d.draw?'Düello berabere bitti.':win?P.name+' düelloyu kazandı.':op+' tarafından yenildin.',win?'#ffd177':'#ffad86');
 if(win&&!dead)sparkFx(P.x,P.y+1.7,P.z,0xffc35c,9);
 kdRematch={id:kdDuel.id,mode:d.mode,at:now+5,until:now+65};save()
}
function kdDuelSheet(){
 const s=kdRoundStats(P);
 return '<h4>PvP İstatistikleri</h4><p>Toplam '+s.played+' · Zafer '+s.wins+' · Mağlubiyet '+s.losses+' · %'+Math.round(100*s.wins/Math.max(1,s.played))+'</p><p>Seri '+s.streak+' · En iyi '+s.best+'</p><details><summary>Son 10 düello</summary>'+s.history.map(r=>'<p>'+esc(r.op)+' · '+esc(r.label)+'</p>').join('')+'</details>'
}
function kdDuelHUD(){
 let ui=document.getElementById('kd-versus');
 const d=kdDuel,v=kdPeers.get(d.id)?.v,r=kdRematch;
 const again=!d.id&&r&&now>=r.at&&now<r.until&&!dead&&kdPeers.get(r.id)?.v&&!kdPeers.get(r.id).v.dead&&!kdFast.get(r.id)?.duelDead;
 if(r&&now>=r.until)kdRematch=null;
 if(!again&&!d.on){ui?.remove();return}
 if(!ui){ui=document.createElement('div');ui.id='kd-versus';ui.style.cssText='position:fixed;top:10px;left:50%;transform:translateX(-50%);background:#170f0de6;border:1px solid #987445;padding:5px 12px;color:#ffda8e;text-align:center;font:14px sans-serif;z-index:30;pointer-events:none';document.body.append(ui)}
 if(again){
  if(!ui.firstElementChild?.matches('button')){
   const b=document.createElement('button');b.className='k-btn';b.textContent='Rövanş iste';b.style.pointerEvents='auto';
   b.onclick=()=>{if(!dead&&!kdDuel.id&&now>=r.at){kdRoomUI.act({op:'invite',to:r.id,kind:'duel',mode:r.mode});r.at=now+10;ui.remove()}};
   ui.replaceChildren(b)
  }return
 }
 const hp=Math.round(100*clamp(d.hp??1,0,1)),sec=Math.floor(now-d.since);
 const label='⚔ '+d.name+' · Sv. '+(v?.lvl||'–')+' '+(CLASSES[v?.cls]?.n||'')+' · %'+hp+' · '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
 if(ui.dataset.label!==label){ui.dataset.label=label;ui.textContent=label;ui.style.background='linear-gradient(90deg,#af392d '+hp+'%,#46342b '+hp+'%) bottom/100% 3px no-repeat,#170f0de6'}
}
// Sweep against the rendered torso and the newest network position, independently of weapon bounds.
function kdSweep(ax,az,bx,bz,cx,cz,r=.89){
 const x=ax-cx,z=az-cz,u=bx-ax,v=bz-az,b=x*u+z*v,a=u*u+v*v;
 if(!a||b>=0)return 1;
 const c=x*x+z*z-r*r;if(c<=0)return 0;
 const disc=b*b-a*c;
 return disc<=0?1:Math.min(1,Math.max(0,(-b-Math.sqrt(disc))/a))
}
function kdDuelLimit(ax,az,bx,bz){
 const e=kdDuel.ent;if(!kdDuel.on||!e||e.dead)return 1;
 const a=kdSweep(ax,az,bx,bz,e.x,e.z),p=kdFast.get(kdDuel.id)?.last;
 return p?Math.min(a,kdSweep(ax,az,bx,bz,p.x,p.z)):a
}
function kdDuelBlocks(ax,az,bx,bz){return kdDuelLimit(ax,az,bx,bz)<1}
function kdDuelMotion(x,z){
 const e=kdDuel.ent;if(!kdDuel.on||!e||dead||!me)return;
 const k=kdDuelLimit(x,z,P.x,P.z);
 if(k<1){
  const dx=P.x-x,dz=P.z-z;P.x=x+dx*k;P.z=z+dz*k;
  const nx=P.x-e.x,nz=P.z-e.z,l=nx*nx+nz*nz||1,d=(dx*nx+dz*nz)/l;
  const u=P.x+(dx-d*nx)*(1-k),v=P.z+(dz-d*nz)*(1-k);
  if(!kdDuelBlocks(P.x,P.z,u,v)&&moveOk(P.x,P.z,u,v)){P.x=u;P.z=v}
  P.y=gY(P.x,P.z);me.obj.position.set(P.x,P.y,P.z)
 }
}
function kdDuelDrop(){const e=kdDuel.ent;if(!e)return;kdDuel.ent=null;e.dead=true;const i=ents.indexOf(e);if(i>=0)ents.splice(i,1);scene.remove(e.obj);if(target===e)setTarget(null);if(CMD?.e===e)cancelCmd()}
kdDuelState=function(d,name){
 if(!d||!d.key){if(kdDuel.id)kdDuelEnd();return}
 const q=kdDuel;
 if(q.key!==d.key){
  kdDuelEnd();kdRematch=null;
  Object.assign(q,{key:d.key,id:d.id,name:name||'Rakip',mode:d.mode,wait:-1,aimed:false,queue:[],received:0,hp:1,warning:false,win:[],forced:0});
  log((d.mode==='nohp'?'Potsuz düello':'Normal düello')+' · Meydana girersen çekilmiş sayılırsın.','#ffd280')
 }
 if(d.winner||d.draw){
  if(!q.done){q.done=d.winId||'draw';kdDuelRecord(d)}
  q.on=false;kdDuelDrop();kdDuelHUD();return
 }
 if(d.wait>0){if(q.wait!==d.wait){q.wait=d.wait;banner(String(d.wait));tone(390+80*(3-d.wait),.1,'sine',.05)}return}
 if(!q.on&&!q.lost){q.on=true;q.since=now-d.elapsed/1000;banner('SAVAŞ!');tone(780,.17,'sine',.05)}
 if(d.foeHp!=null)q.hp=d.foeHp;
 for(const h of d.hits||[])kdDuelReceive(h,{id:kdDuelNet()});
};
function kdDuelEnd(){kdDuelDrop();Object.assign(kdDuel,{id:'',key:'',name:'',on:false,lost:false,wait:-1,done:'',queue:[],forced:0});document.getElementById('kd-versus')?.remove()}
function kdDuelTick(dt){
 if(!kdDuel.on)return;const a=kdPeers.get(kdDuel.id);
 if(dead){kdDuel.lost=true;kdDuelDrop();return}
 const radius=Math.hypot(P.x-VILLAGE.x,P.z-VILLAGE.z);
 if(radius>KD_PLAZA_R+3)kdDuel.warning=false;
 else if(!kdDuel.warning){kdDuel.warning=true;log('Meydana girersen düellodan çekilirsin.','#ffad75')}

 if(kdDuel.lost){kdDuelDrop();return}
 if(!a?.ch){kdDuelDrop();return} // bağlantı kısa süre koptuysa hedef korunur
 if(a.kdHidden||kdFast.get(kdDuel.id)?.hide){
  if(kdDuel.ent){kdDuel.ent.obj.visible=false;if(target===kdDuel.ent){cancelCmd();setTarget(null)}}
  kdDuel.aimed=true;return
 }
 const e=kdDuel.ent??=kdDuelEnt(a);e.obj.visible=true;e.hp=Math.max(.01,kdDuel.hp)*e.maxhp;
 const p=a.ch.obj.position;e.x=p.x;e.z=p.z;e.hx=e.x;e.hz=e.z;e.face=a.ch.obj.rotation.y;e.kt=0;e.state='idle';e.moving=false;e.kdCfg.lvl=a.v.lvl||e.kdCfg.lvl;
 e.obj.position.copy(p);
 if(!kdDuel.aimed){kdDuel.aimed=true;if(d2(e)<=atkRange(e))setTarget(e)}
 // Yeteneklerin sersemletme, tutma ve yavaşlatması rakibin ekranına gider.
 if(kdDuelNet()&&(e.stun>0||e.root>0||e.slowT>0)){kdNet.send(kdDuelNet(),{t:'ds',round:kdDuel.key,s:kdR(Math.min(1.2,e.stun||0)),r:kdR(Math.min(1.5,e.root||0)),w:kdR(Math.min(3,e.slowT||0)),k:kdR(clamp(e.slow||0,0,.6))});e.stun=e.root=e.slowT=e.slow=0}}
{const old=kdFollowHunt;kdFollowHunt=function(e,dt){return e.kdDuel?true:old(e,dt)}}
{const old=hurtEnt;hurtEnt=function(e,mult,kind){
 if(!e?.kdDuel)return old(e,mult,kind);if(!kdDuel.on||e.dead||e!==kdDuel.ent)return;
 const crit=Math.random()*100<S.crit,pierce=Math.random()*100<S.pierce;e.kdCritical=crit;
 let d=S.atk*kdZar(kind)*mult;if(crit)d*=2+(S.critDmg||0)/100;
 kdWaitImpact(e,++kdDuel.seq,kind);
 const basic=['normal','finisher','secondary'].includes(kind),spin=!!(kdDuel.key&&kind==='skill'&&kdWarSequence?.spin);
 const hit={...(e.kdBsEk||{}),basic,spin,range:kdDuel.key?(basic?atkRange(e)+.35:spin?3:34):0,t:'dh',n:kdDuel.seq,d:Math.round(d),q:kdR(Math.min(1,mult)),c:crit?1:0,p:pierce?1:0,k:e.kdSektir?3:kind==='finisher'?2:kind==='dot'?0:mult>=2.4?2:1,x:kdR(P.x),z:kdR(P.z)};
 if(!kdDuel.key)return kdNet.send(kdDuelNet(),hit);
 if(!kdSafeDuel(P.x,P.z)&&!kdSafeDuel(e.x,e.z)&&kdDuel.queue.length<24&&d2(e)<=hit.range+.25)kdDuel.queue.push(hit);
}}
const kdFoe=p=>kdDuel.on&&!kdDuel.lost&&kdDuelNet()===p.id&&started&&!dead;
function kdDuelReceive(m,p){
 if(m.round!==kdDuel.key||m.n<=kdDuel.received||kdSafeDuel(P.x,P.z)||kdSafeDuel(m.x,m.z))return;kdDuel.received=m.n;
 if(!kdFoe(p)||!kdNum(m.d,m.x,m.z)||m.d<=0)return;const f=kdFast.get(kdDuel.id)?.last||{x:m.x,z:m.z};if(kdSafeDuel(f.x,f.z)||Math.hypot(f.x-P.x,f.z-P.z)>34)return;
 // Saniyede en fazla 24 vuruş kabul edilir.
 const t=performance.now();kdDuel.win=(kdDuel.win||[]).filter(q=>t-q<1000);if(kdDuel.win.length>=24)return;kdDuel.win.push(t);
 let d=Math.min(m.d,1e6);if(!m.p)d=kdDengeOyuncu(kdDn(),d,S.def,m.q);d*=1-Math.min(75,S.reduce||0)/100;if(shield>0)d*=1-SHIELD_R/100;
 d=Math.min(d*(m.basic?kdFuryRisk():1)*KD_DUEL_SCALE,S.hp*KD_DUEL_CAP);if(typeof kdAyAlinan==='function')d=kdAyAlinan(d,f,!!m.basic,{duel:1});if(typeof kdKorumaPay==='function')d=kdKorumaPay(d,f);d=Math.max(1,Math.round(d));P.hp=Math.max(0,P.hp-d);lastHurt=now;kdImpactKick(m.k===2?'elite':'hurt');pop(P.x,P.y+2.6,P.z,'-'+fmt(d),'me');
 const dx=P.x-f.x,dz=P.z-f.z;
 if(p.id)kdNet.send(p.id,{t:'dr',round:m.round,n:m.n,d,c:m.c,h:Math.round(P.hp),m:S.hp});
 if(P.hp<=0){kdDuelDeath=true;kdDuel.lost=true;kdDuelDrop();die();return}
 if(m.k)kdDuel.forced=now+.3;
 if(m.k===3&&Math.hypot(dx,dz)<5&&now>=(kdDuel.sekAt||0)){
  kdDuel.sekAt=now+.28;kdMePush(dx,dz,1.82,.22);hitReact('mob')
 }else if(m.k===2){kdMePush(dx,dz,1.9,.30);if(!kdMeDown(1.25,!!m.basic&&f.c==='kd_nin_d_atk4'))hitReact('boss')}else if(m.k===1){kdMePush(dx,dz,.22,.12);hitReact('mob')}};
kdNet.on.dr=(m,p)=>{const e=kdDuel.ent;if(m.round!==kdDuel.key||!e||kdDuelNet()!==p.id||!kdNum(m.d,m.h,m.m))return;if(!kdConfirmImpact(e,m))return;e.maxhp=Math.max(1,m.m);e.hp=clamp(m.h,0,e.maxhp);e.kdCfg.hp=e.maxhp;pop(e.x,gY(e.x,e.z)+2.9,e.z,fmt(m.d),m.c?'cr':'');if(target===e)updTF()};
kdNet.on.ds=(m,p)=>{if(m.round!==kdDuel.key||kdSafeDuel(P.x,P.z)||!kdFoe(p)||!kdNum(m.s,m.r,m.w,m.k))return;const h=clamp(Math.max(m.s,m.r),0,1.5);if(h>0&&now>(kdDuel.held||0)){kdHold=Math.max(kdHold,h);kdDuel.held=now+h+2.5;clearMoveState();log(m.s>0?'Sersemledin!':'Yerinde tutuldun!','#ff9a70')}if(m.w>0){kdSlowT=clamp(m.w,0,3);kdSlowK=1-clamp(m.k,0,.6)}};
window.__duel={s:kdDuel,act:a=>kdRoomAct?.(a),down:kdMeDown,knock:kdKnockDown,push:kdMePush,hold:()=>kdHold};
