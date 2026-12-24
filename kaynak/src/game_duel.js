/* Yere düşürme ve gerçek düello.
   Düşme: karakterin kendi düşüş klibi ileri oynar, yerde bekler, tersine sarılıp kalkar.
   Düello: rakip, savaş sistemine hedef olarak eklenir; normal vuruş ve bütün yetenekler çalışır.
   Hasarı vurulan taraf kendi zırhıyla hesaplar ve sonucu geri bildirir: iki ekran aynı canı görür. */
function kdDownStart(an,dur=1.3){
 const a=an?.c?.acts?.death;if(!a)return false;const len=a.getClip().duration;an.lock=0;an.kdDown=null;
 Anim.prototype.once.call(an,'death',len/(dur*.34),.07);an.kdDown={t:0,dur,a,up:false};an.lock=dur+.05;return true}
{const old=Anim.prototype.once;Anim.prototype.once=function(n,ts,fade){if(n!=='death')this.kdDown=null;else if(this.kdDown)this.kdDown=null;return old.call(this,n,ts,fade)}}
{const old=Anim.prototype.update;Anim.prototype.update=function(dt){
 const d=this.kdDown;if(d){d.t+=dt;if(this.cur!==d.a)this.kdDown=null;
  else if(!d.up&&d.t>=d.dur*.62){d.up=true;const len=d.a.getClip().duration;d.a.paused=false;d.a.enabled=true;d.a.time=Math.min(d.a.time,len*.98);d.a.setEffectiveTimeScale(-len/(d.dur*.42))}
  else if(d.t>=d.dur){this.kdDown=null;this.lock=0}}
 return old.call(this,dt)}}
function kdKnockDown(e,dir){
 if(!e||e.dead||e.kdDuel||e.kind!=='mob'||e.chief||e.elite||now<(e.kdUpAt||0))return false;
 e.kdSaberAtk=null;const dur=1.35;if(!kdDownStart(e.an,dur))return false;e.kdUpAt=now+dur+.5;e.atkT=Math.max(e.atkT||0,dur*.4);
 if(kdTogether()&&kdPeers.size&&!kdReplay){const k=kdEntKey(e);if(k)kdEmit(['kd',k,dur])}
 later(dur*.30,()=>{if(!e.dead)kdDust(e.x,e.z)});return true}
function kdDust(x,z){const y=gY(x,z);ringFx(x,y+.12,z,1.5,0xb9a688,.42);sparkFx(x,y+.25,z,0x9c8a70,5)}
{const old=kdEvent;kdEvent=function(a,e,age){
 if(e[0]==='kd'){if(age<900){const m=ents.find(q=>!q.dead&&kdEntKey(q)===e[1]);if(m?.an)kdDownStart(m.an,clamp(+e[2]||1.3,.5,2.5))}return}
 if(e[0]==='kp'){if(age<900)kdDownStart(me.an,clamp(+e[1]||1.3,.5,2.5));return}
 return old(a,e,age)}}

/* ---- bana etki eden tutma, yavaşlatma, itilme ---- */
const kdPush={x:0,z:0,t:0,T:1};let kdUpSafe=0;
function kdMePush(dx,dz,dist,t){const l=Math.hypot(dx,dz)||1;kdPush.x=dx/l*dist;kdPush.z=dz/l*dist;kdPush.t=kdPush.T=t}
function kdMeDown(dur=1.3){
 if(!me||dead||mount||now<kdUpSafe)return false;clearMoveState();if(!kdDownStart(me.an,dur))return false;kdHold=Math.max(kdHold,dur);kdUpSafe=now+dur+3.2;castT=0;
 if(kdSharing())kdEmit(['kp',dur]);later(dur*.30,()=>kdDust(P.x,P.z));return true}
{const old=skill;skill=function(i){if(kdHold>0)return;return old(i)}}
{const old=basicAttack;basicAttack=function(){if(kdHold>0)return;return old()}}
{const old=update;update=function(dt){
 kdHold=Math.max(0,kdHold-dt);if(kdSlowT>0){kdSlowT-=dt;if(kdSlowT<=0)kdSlowK=1}
 if(kdPush.t>0&&!dead){const s=Math.min(dt,kdPush.t),k=s*(2*kdPush.t-s)/(kdPush.T*kdPush.T),n=Math.max(1,Math.ceil(Math.hypot(kdPush.x,kdPush.z)*k/.1));kdPush.t-=s;
  for(let i=0;i<n;i++){const x=P.x+kdPush.x*k/n,z=P.z+kdPush.z*k/n;if(!moveOk(P.x,P.z,x,z)){kdPush.t=0;break}P.x=x;P.z=z}P.y=gY(P.x,P.z)}
 kdDuelTick(dt);kdArenaTick(dt);old(dt)}}

/* ---- düello ---- */
const kdDuel={id:'',name:'',on:false,lost:false,ent:null,wait:-1,done:'',seq:0};
const KD_DUEL_SCALE=.28,KD_DUEL_CAP=.14;
const kdDuelNet=()=>kdFast.get(kdDuel.id)?.netId;
function kdDuelEnt(a){
 const o=new THREE.Object3D();o.userData.kdPickBounds=a.ch.obj.userData.kdPickBounds||[-.4,0,-.4,.4,1.9,.4];scene.add(o);
 const idle={lock:0,once(){return 0},loop(){},update(){},reset(){}},e={kind:'mob',type:'duel',kdDuel:true,passive:true,guard:true,kdCfg:{name:a.v.name,lvl:a.v.lvl||1,def:0,size:1,hp:100,atk:0,spd:0,aggro:0,sMult:1,sCd:99,skill:'Düello'},
  obj:o,ch:{acts:{},obj:o,mats:[]},an:idle,mats:[],hp:100,maxhp:100,x:0,z:0,hx:0,hz:0,state:'idle',atkT:9,sT:99,wait:9,wp:null,dead:false,rT:1e9,face:0,flash:0,ac:0};
 o.userData.ent=e;ents.push(e);return e}
// Düello çemberi: araziye oturan ışık halkası. Dışarıda 4 saniye kalan kaybeder.
const KD_ARENA_R=15;let kdArena=null,kdOutT=0,kdOutSay=0;
function kdArenaMake(x,z){
 kdArenaDrop();const n=120,pos=[],uv=[],idx=[];
 for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),q=Math.sin(a);for(const [w,h] of [[-.16,.06],[.16,.06],[0,.05],[0,1.15]]){const X=x+c*(KD_ARENA_R+w),Z=z+q*(KD_ARENA_R+w);pos.push(X,gY(X,Z)+h,Z);uv.push(i/n*40,h>1?1:w?0:.02)}if(i<n){const k=i*4;idx.push(k,k+1,k+4,k+1,k+5,k+4,k+2,k+3,k+6,k+3,k+7,k+6)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{t:{value:0},f:{value:0},w:{value:0}},vertexShader:KD_FX_VS,fragmentShader:'varying vec2 vUv;uniform float t,f,w;void main(){float y=vUv.y;float s=.6+.4*sin(vUv.x*6.283-t*2.2);float a=y<.015?.95:pow(1.-y,2.4)*.42*s;vec3 c=mix(vec3(1.,.74,.30),vec3(1.,.20,.12),w);gl_FragColor=vec4(c*(.8+.4*s),a*f);}',transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false}));
 m.frustumCulled=false;m.renderOrder=4;m.name='kd_duello_cemberi';scene.add(m);kdArena={x,z,m};kdOutT=0}
function kdArenaDrop(){if(!kdArena)return;scene.remove(kdArena.m);kdArena.m.geometry.dispose();kdArena.m.material.dispose();kdArena=null}
function kdArenaTick(dt){
 if(!kdArena)return;const u=kdArena.m.material.uniforms,d=Math.hypot(P.x-kdArena.x,P.z-kdArena.z),out=d>KD_ARENA_R+.4;u.t.value+=dt;u.f.value=Math.min(1,u.f.value+dt*2);u.w.value+=((out?1:0)-u.w.value)*Math.min(1,dt*6);
 if(!kdDuel.on||kdDuel.lost){kdOutT=0;return}
 if(!out){kdOutT=0;kdOutSay=0;return}kdOutT+=dt;const left=Math.ceil(4-kdOutT);if(left>0&&left!==kdOutSay){kdOutSay=left;banner('Çembere dön · '+left,true)}if(kdOutT>=4){log('Çemberin dışında kaldın.','#ff9a70');kdDuelLose()}}
kdNet.on.da=(m,p)=>{if(kdDuel.id&&kdDuelNet()===p.id&&kdNum(m.x,m.z)&&Math.hypot(m.x-P.x,m.z-P.z)<14)kdArenaMake(m.x,m.z)};
function kdDuelDrop(){const e=kdDuel.ent;if(!e)return;kdDuel.ent=null;e.dead=true;const i=ents.indexOf(e);if(i>=0)ents.splice(i,1);scene.remove(e.obj);if(target===e)setTarget(null);if(CMD?.e===e)cancelCmd()}
kdDuelState=function(d,name){
 if(!d){if(kdDuel.id){if(kdDuel.on&&!kdDuel.done){banner('Düello berabere bitti');log('Düello süresi doldu. Kazanan yok.','#ffd27a')}kdDuelEnd()}return}
 if(kdDuel.id!==d.id||kdDuel.done&&!d.winner){kdDuelDrop();Object.assign(kdDuel,{id:d.id,name:name||'Rakip',on:false,lost:false,wait:-1,done:'',aimed:false});kdArenaDrop();log('Düello: '+kdDuel.name+'. Vuruşlar ve yetenekler gerçek, kimse ölmez. Çemberin dışında 4 saniye kalan kaybeder.','#ffd27a')}
 if(d.winner){if(!kdDuel.done){kdDuel.done=d.winner;banner(d.winner+' düelloyu kazandı');log('Düelloyu kazanan: '+d.winner,'#ffd27a')}kdDuel.on=false;kdDuelDrop();kdArenaDrop();if(!dead&&P.hp<S.hp){P.hp=S.hp;P.mp=S.mp;kdHold=0}return}
 if(d.wait>0){if(!kdArena&&kdDuel.id>kdRoomId){const f=kdPeerSpot(kdDuel.id);if(f){const x=(f.x+P.x)/2,z=(f.z+P.z)/2;kdArenaMake(x,z);kdNet.send(kdDuelNet(),{t:'da',x:kdR(x),z:kdR(z)})}}if(kdDuel.wait!==d.wait){kdDuel.wait=d.wait;banner(String(d.wait))}return}
 if(!kdDuel.on&&!kdDuel.lost){kdDuel.on=true;P.hp=S.hp;P.mp=S.mp;updHud();banner('Dövüş!')}
 if(kdDuel.lost)kdRoomAct?.({op:'lose'})};
function kdDuelEnd(){kdDuelDrop();kdArenaDrop();if(kdDuel.id&&!dead){P.hp=S.hp;P.mp=S.mp;kdHold=0;kdSlowK=1;kdSlowT=0;updHud()}Object.assign(kdDuel,{id:'',name:'',on:false,lost:false,wait:-1,done:''})}
function kdDuelTick(dt){
 if(!kdDuel.on)return;const a=kdPeers.get(kdDuel.id);
 if(dead&&!kdDuel.lost){kdDuelLose();return}
 if(kdDuel.lost){kdDuelDrop();return}
 if(!a?.ch)return; // bağlantı kısa süre koptuysa hedef korunur
 if(a.kdHidden||kdFast.get(kdDuel.id)?.hide){
  if(kdDuel.ent){kdDuel.ent.obj.visible=false;if(target===kdDuel.ent){cancelCmd();setTarget(null)}}
  kdDuel.aimed=true;return
 }
 const e=kdDuel.ent??=kdDuelEnt(a);e.obj.visible=true;if(e&&!kdDuel.aimed){kdDuel.aimed=true;setTarget(e)}
 const p=a.ch.obj.position;e.x=p.x;e.z=p.z;e.hx=e.x;e.hz=e.z;e.face=a.ch.obj.rotation.y;e.kt=0;e.state='idle';e.moving=false;e.kdCfg.lvl=a.v.lvl||e.kdCfg.lvl;
 // Yeteneklerin sersemletme, tutma ve yavaşlatması rakibin ekranına gider.
 if(e.stun>0||e.root>0||e.slowT>0){kdNet.send(kdDuelNet(),{t:'ds',s:kdR(Math.min(1.2,e.stun||0)),r:kdR(Math.min(1.5,e.root||0)),w:kdR(Math.min(3,e.slowT||0)),k:kdR(clamp(e.slow||0,0,.6))});e.stun=e.root=e.slowT=e.slow=0}}
{const old=kdFollowHunt;kdFollowHunt=function(e,dt){return e.kdDuel?true:old(e,dt)}}
{const old=hurtEnt;hurtEnt=function(e,mult,kind){
 if(!e?.kdDuel)return old(e,mult,kind);if(!kdDuel.on||e.dead||e!==kdDuel.ent)return;
 const crit=Math.random()*100<S.crit,pierce=Math.random()*100<S.pierce;e.kdCritical=crit;
 let d=S.atk*kdZar(kind)*mult;if(crit)d*=2+(S.critDmg||0)/100;
 kdNet.send(kdDuelNet(),{t:'dh',n:++kdDuel.seq,d:Math.round(d),c:crit?1:0,p:pierce?1:0,k:e.kdSektir?3:kind==='finisher'?2:kind==='dot'?0:mult>=2.4?2:1,x:kdR(P.x),z:kdR(P.z)});
 kdImpactKick(crit?'critical':kind==='finisher'?'finisher':'hit');crit?sfx.crit():sfx.hit();if(kind!=='dot')sparkFx(e.x,gY(e.x,e.z)+1.2,e.z,crit?0xe5b15e:0xc4a17b,crit?5:3)}}
const kdFoe=p=>kdDuel.on&&!kdDuel.lost&&kdDuelNet()===p.id&&started&&!dead;
kdNet.on.dh=(m,p)=>{
 if(!kdFoe(p)||!kdNum(m.d,m.x,m.z)||m.d<=0)return;const f=kdFast.get(kdDuel.id)?.last;if(!f||Math.hypot(f.x-P.x,f.z-P.z)>34)return;
 // Saniyede en fazla 24 vuruş kabul edilir.
 const t=performance.now();kdDuel.win=(kdDuel.win||[]).filter(q=>t-q<1000);if(kdDuel.win.length>=24)return;kdDuel.win.push(t);
 let d=Math.min(m.d,1e6);if(!m.p)d=Math.max(1,d-S.def*.6);d*=1-Math.min(75,S.reduce||0)/100;if(shield>0)d*=1-SHIELD_R/100;
 d=Math.max(1,Math.round(Math.min(d*KD_DUEL_SCALE,S.hp*KD_DUEL_CAP)));P.hp=Math.max(0,P.hp-d);lastHurt=now;kdImpactKick(m.k===2?'elite':'hurt');pop(P.x,P.y+2.6,P.z,'-'+fmt(d),'me');
 const dx=P.x-f.x,dz=P.z-f.z;
 if(P.hp<=0){P.hp=1;kdNet.send(p.id,{t:'dr',d,c:m.c,h:0,m:S.hp});kdMePush(dx,dz,1.6,.3);kdUpSafe=0;kdMeDown(2);kdDuelLose();return}
 kdNet.send(p.id,{t:'dr',d,c:m.c,h:Math.round(P.hp),m:S.hp});
 if(m.k===3&&Math.hypot(dx,dz)<5&&now>=(kdDuel.sekAt||0)){
  kdDuel.sekAt=now+.28;kdMePush(dx,dz,1.82,.22);hitReact('mob')
 }else if(m.k===2){kdMePush(dx,dz,1.9,.30);if(!kdMeDown(1.25))hitReact('boss')}else if(m.k===1){kdMePush(dx,dz,.22,.12);hitReact('mob')}};
kdNet.on.dr=(m,p)=>{const e=kdDuel.ent;if(!e||kdDuelNet()!==p.id||!kdNum(m.d,m.h,m.m))return;e.maxhp=Math.max(1,m.m);e.hp=clamp(m.h,0,e.maxhp);e.kdCfg.hp=e.maxhp;pop(e.x,gY(e.x,e.z)+2.9,e.z,fmt(m.d),m.c?'cr':'');if(target===e)updTF()};
kdNet.on.ds=(m,p)=>{if(!kdFoe(p)||!kdNum(m.s,m.r,m.w,m.k))return;const h=clamp(Math.max(m.s,m.r),0,1.5);if(h>0&&now>(kdDuel.held||0)){kdHold=Math.max(kdHold,h);kdDuel.held=now+h+2.5;clearMoveState();log(m.s>0?'Sersemledin!':'Yerinde tutuldun!','#ff9a70')}if(m.w>0){kdSlowT=clamp(m.w,0,3);kdSlowK=1-clamp(m.k,0,.6)}};
function kdDuelLose(){kdDuel.lost=true;kdDuelDrop();kdRoomAct?.({op:'lose'})}
window.__duel={s:kdDuel,act:a=>kdRoomAct?.(a),arena:()=>kdArena&&[kdArena.x,kdArena.z],down:kdMeDown,knock:kdKnockDown,push:kdMePush,hold:()=>kdHold};
