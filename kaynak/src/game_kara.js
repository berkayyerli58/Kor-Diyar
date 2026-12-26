/* =================== KARA BÜYÜLER ===================
   Karanlık Küre, Gölge Pençesi, Alev Darbesi ve Rün Halkası. Hasar skHit'ten geçer; çizim ayrı işlevlerdedir ve karşı oyuncuya da gider. */
const KD_KURE_VS='varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const KD_KURE_FS=`varying vec2 v;uniform float uT,uA,uW;uniform vec3 uK,uR,uL;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
 float ring(vec2 p,vec2 c,float r,float w){return exp(-pow((length(p-c)-r)/w,2.));}
 void main(){float r=length(v),a=atan(v.y,v.x);if(r>1.)discard;
  float sw=n(vec2(a*2.6+uT*3.+r*5.,r*6.-uT*2.4)),ray=n(vec2(a*9.,uT*2.))*n(vec2(a*21.,4.-uT));
  vec2 o=vec2(cos(uT*5.),sin(uT*5.))*.05;
  float r1=ring(v,o,.52,.050),r2=ring(v,-o*1.4,.55,.032),r3=ring(v*vec2(1.,1.22),o.yx,.50,.028);
  float halo=exp(-max(0.,r-.52)*6.5)*step(.45,r)*(.35+1.3*ray);
  float core=1.-smoothstep(.36,.54,r);
  float tendril=smoothstep(.56,.80,n(vec2(a*3.+r*7.-uT*3.4,r*8.+uT)))*core*smoothstep(.06,.32,r);
  float wisp=uW*smoothstep(.50,.82,n(vec2(a*2.+uT*1.6,r*4.-uT*2.1)))*smoothstep(1.,.62,r)*smoothstep(.46,.58,r);
  vec3 c=uK*(halo*(1.-smoothstep(.86,1.,r))+wisp*1.5)+uR*(r1*1.15+r3*.55+wisp*.35)+uL*r2*.75+uR*tendril*.7+uL*exp(-r*r*70.)*(.5+.5*sw);
  float al=max(core*.93,clamp(halo*.75*(1.-smoothstep(.86,1.,r))+r1+r2+r3*.6+wisp*.6,0.,1.));
  gl_FragColor=vec4(c,al*uA);}`;
// Kademe rengi: çırak közü, Usta eflatun, Büyük Usta mavi, Perfect kırmızı. [dış, halka, ışık, boy, duman]
const KD_KURE_RENK=[[[.60,.16,.02],[1.,.55,.20],[1.,.92,.72],1.05,0],[[.42,.03,.46],[.95,.28,.98],[1.,.82,1.],1.30,.35],[[.05,.10,.62],[.30,.50,1.],[.86,.93,1.],1.52,.75],[[.72,.02,.01],[1.,.13,.07],[1.,.76,.62],1.80,1.]];
let KD_KURE_GEO=null;
function kdKureMat(lv=1){const q=KD_KURE_RENK[kdSkillRank(lv).index],V=a=>({value:new THREE.Vector3(...a)});return new THREE.ShaderMaterial({vertexShader:KD_KURE_VS,fragmentShader:KD_KURE_FS,uniforms:{uT:{value:0},uA:{value:1},uK:V(q[0]),uR:V(q[1]),uL:V(q[2]),uW:{value:q[4]}},transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false})}
// Küre önce elin üstünde toplanır, sonra düz gider; arkasında sönen halkalar bırakır.
function kdKureFx(s,x,y,z,fx,fz,len,sp,wait,follow=null){
 KD_KURE_GEO??=new THREE.PlaneGeometry(2,2);const boy=KD_KURE_RENK[kdSkillRank(s.lv||1).index][3],flight=len/sp,total=wait+flight+.22,actor=me,holder=wHold,start=new THREE.Vector3(x,y,z),pos=new THREE.Vector3(),end=new THREE.Vector3(x+fx*len,gY(x+fx*len,z+fz*len)+1.25,z+fz*len);
 let launch=null;
 for(let g=0;g<4;g++){const late=g*.035,m=new THREE.Mesh(KD_KURE_GEO,kdKureMat(s.lv));m.frustumCulled=false;m.renderOrder=8-g;m.name='kd_kure';
  kdFxAdd(m,total,false,(o,k)=>{const t=k*total-late,u=o.material.uniforms;
   if(t<=0||g&&t<wait){o.visible=false;return}
   if(t<wait){const q=kdKaraPalm(actor)||kdMagicFocus(actor,holder);pos.copy(q||start);if(q)pos.y+=.14;start.copy(pos)}
   else{
    if(!launch){const q=kdKaraPalm(actor)||kdMagicFocus(actor,holder);launch=q?q.add(new THREE.Vector3(0,.14,0)):start.clone()}
    const q=follow?.();if(q?.isVector3&&Number.isFinite(q.x+q.y+q.z))end.copy(q);
    pos.copy(launch).lerp(end,Math.min(1,(t-wait)/Math.max(.001,flight)));
   }
   o.position.copy(pos);o.quaternion.copy(camera.quaternion);const grow=t<wait?.35+.65*smoothstepMagic(t/wait):1,fade=smoothstepMagic((total-late-t)/.22);
   o.scale.setScalar((1-.12*g)*boy*grow*(1+.05*Math.sin(now*17))*(.6+.4*fade));u.uT.value=now+g*.4;u.uA.value=fade*(g?.42-.10*g:1)},{priority:2});
 }
}
// Seçili hedefe atılır; menzildeyken çıkar, hedef kımıldasa da ona çarpar ve çevresine sıçrar.
function kdKaraKure(s,t){
 if(!t)return;const wait=kdMagicRelease(s,.25),sp=27,dx=t.x-P.x,dz=t.z-P.z,d=Math.hypot(dx,dz)||1,fx=dx/d,fz=dz/d,x=P.x+fx*.6,z=P.z+fz*.6,len=Math.max(.8,d-.6),renk=kdCasterTone(s,'mag')?.hex||s.col;
 kdKureFx(s,x,P.y+2.1,z,fx,fz,len,sp,wait,()=>new THREE.Vector3(t.x,gY(t.x,t.z)+(t.kind==='stone'?2:1.2*sizeOf(t)),t.z));later(wait,()=>{lightBurst(P.x+fx*1.5,P.y+1.6,P.z+fz*1.5,renk,18,.3)});
 later(wait+len/sp,()=>{if(t.dead||Math.hypot(t.x-P.x,t.z-P.z)>26){return}const r=s.radius;kdSkillImpactVfx(s,t.x,t.z,r,1.25);lightBurst(t.x,gY(t.x,t.z)+1.4,t.z,renk,22,.3);playSnd('sk_kure_v',t.x,t.z,.60);kdImpactKick(kdSkillRank(s.lv||1).shake);
  for(const e of inR(t.x,t.z,r))if(e!==t&&kdAttackable(e))skHit.call(s,e,s.mult*.55,{slow:.3,slowT:1.5});skHit.call(s,t,s.mult,{slow:.3,slowT:2})});
}

// Gölge Pençesi: hedefin üstünde art arda üç pençe izi. Alev Darbesi: tek hedefe inen ateş, ardından yanma.
function kdGolgePence(s,t){
 const wait=kdMagicRelease(s,.30),renk=kdCasterTone(s,'mag')?.hex||s.col;
 for(let h=0;h<s.hits;h++)later(wait+h*.12,()=>{if(t.dead||d2(t)>20)return;const y=gY(t.x,t.z)+1.05*sizeOf(t),son=h===s.hits-1,a=Math.atan2(P.x-t.x,P.z-t.z);
  kdSkillArc(t.x+Math.sin(a)*.5,y+(1-h)*.18,t.z+Math.cos(a)*.5,face+[-.5,.5,0][h],1.5+.35*h,renk,.26,[-.9,.9,-1.35][h],1.9);kdSkillParticles(s,t.x,y-.3,t.z,son?26:14,.7,.4,'burst',0,{priority:1});if(son){lightBurst(t.x,y,t.z,renk,16,.22);kdImpactKick(kdSkillRank(s.lv||1).shake)}
  skHit.call(s,t,s.mult*(son?1.3:1),son?{bleed:s.bleed}:{})})}
function kdAlevDarbe(s,t){
 later(kdMagicRelease(s,.33),()=>{if(t.dead)return;const [x,y,z]=(kdKaraPalm(me)?.toArray()||handPos());kdMagicShoot(s,x,y,z,t.x,gY(t.x,t.z)+1.1,t.z,'fire',s.col,46,()=>{if(t.dead||d2(t)>26)return;kdSkillImpactVfx(s,t.x,t.z,2.7,1.45);decal(t.x,t.z,TX.crack,0x4a200c,3.2,1.8,.6);kdMagicColumns(s,t.x,t.z,1.5,.7,3,1,{priority:1});kdImpactKick(kdSkillRank(s.lv||1).shake);skHit.call(s,t,s.mult,{burn:s.burn})},t)})}

/* ---- Rün Halkası: gövdenin iki yanında dönen ışıklı hilaller ---- */
const KD_HALE_FS=`varying vec2 v;uniform float uT,uA;uniform vec3 uTop,uBot;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 void main(){vec2 p=v*1.12;float r=length(p),a=atan(p.x,p.y);if(r>1.12)discard;
  float side=abs(sin(a)),m=smoothstep(.10,.72,side),w=.030+.055*m;
  float line=exp(-pow((r-.90)/(w*.36),2.)),glow=exp(-pow((r-.90)/(w*1.9),2.));
  float run=.55+.45*sin(a*3.-uT*2.6*sign(p.x));
  vec2 g=vec2(a*24.,(r-.70)*42.),i=floor(g),f=fract(g)-.5;float sd=h(i),tw=pow(.5+.5*sin(uT*(3.+sd*5.)+sd*40.),3.);
  float dots=step(.72,sd)*(1.-smoothstep(.05,.36,length(f)))*tw*step(.72,r)*step(r,1.04);
  vec2 q=vec2(sin(floor(a*4.)/4.+.12),cos(floor(a*4.)/4.+.12))*.90-p;float star=(exp(-abs(q.x)*90.)*exp(-abs(q.y)*14.)+exp(-abs(q.y)*90.)*exp(-abs(q.x)*14.))*(.4+.6*sin(uT*4.+floor(a*4.)*2.3));
  vec3 c=mix(uBot,uTop,smoothstep(-.8,.8,p.y));
  float al=(line*(.42+.40*run)+glow*.24+dots*.95)*m+max(0.,star)*m*.9;
  gl_FragColor=vec4(mix(c,vec3(1.),clamp(line*.45+dots*.5+star,0.,.9)),clamp(al*uA,0.,.95));}`;
const KD_RUN_HALKA=[];
function kdRunHalka(s,i){
 P.mp-=s.mp;cds[i]=s.cd;P.fx=P.fx||{};P.fx.runHalka={v:s.v,t:s.dur,cls:P.cls,lv:s.lv,col:s.col};calc();
 ATK.on=false;kdSkillCastVfx(s);if(me)castT=me.an.lock;kdCastVoice(s);kdYetenekSes(s);
 log(s.n+': alınan hasar -%'+s.v.toFixed(1)+' · '+Math.round(s.dur)+' sn','#9fd0ff');renderHot();refreshWins();save()
}
function kdTickRunHalka(dt){
 const f=P.fx?.runHalka,on=f?.t>0&&P.cls==='mag'&&!dead&&!!me?.obj;let g=me?.kdRunHalka;
 if(!on){if(g){scene.remove(g);g.geometry.dispose();g.material.dispose();me.kdRunHalka=null;const j=KD_RUN_HALKA.indexOf(g);if(j>=0)KD_RUN_HALKA.splice(j,1)}return}
 if(!g){g=me.kdRunHalka=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({vertexShader:KD_KURE_VS,fragmentShader:KD_HALE_FS,uniforms:{uT:{value:0},uA:{value:0},uTop:{value:new THREE.Color(0x74e6ff)},uBot:{value:new THREE.Color(0x7a6cff)}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false}));g.frustumCulled=false;g.renderOrder=7;g.userData.age=0;g.userData.warmup=me.an.cur?.getClip()?.name==='kd_magic_runhalka'?Math.max(0,kdMagicRelease({id:'runhalka',t:'guardRing'},.46)-(me.an.cur.time||0)*kdMagicTempo('mag')):0;scene.add(g);KD_RUN_HALKA.push(g)}
 g.userData.age+=dt;g.userData.at=now;const t=Math.max(0,g.userData.age-g.userData.warmup),q=smoothstepMagic(t/.45);
 me.obj.getWorldPosition(g.position);g.position.y+=1.02+(mount?.9:0);g.rotation.set(0,Math.atan2(camera.position.x-g.position.x,camera.position.z-g.position.z),0);
 g.scale.set(1.02*(1.5-.5*q),1.24*(1.5-.5*q),1);g.material.uniforms.uT.value=t;g.material.uniforms.uA.value=q*Math.min(1,f.t/.6);
}
{const prev=update;update=function(dt){prev(dt);if(PAUSED)return;kdTickRunHalka(dt); // çizim: game_karabuyu.js

 for(let i=KD_RUN_HALKA.length-1;i>=0;i--){const g=KD_RUN_HALKA[i];if(now-g.userData.at>1){scene.remove(g);KD_RUN_HALKA.splice(i,1)}}}}

// sınama: kademeyi seçer, hedefsiz ve hedefli atışı ölçer
window.__kure=(lv,hedef=true)=>{const st=kdEnsureSpec(P,true);st.a=[lv,lv,lv,lv,lv];cds.fill(0);P.mp=S.mp;const t=window.__tgt;setTarget(hedef?t:null);const h=t.hp;skill(0);return [cds[0],h]};
window.__P=()=>P;window.__bin=async id=>{P.lvl=99;P.mats['mnt_'+id]=1;await rideMount(id);return mount?.id};
// sınama: vurmadan, yalnız koruma yeteneğiyle 12 sn durunca çevreye hasar gidiyor mu?
window.__kendiHasar=(adim=360)=>{P.lvl=Math.max(30,P.lvl);kdEnsureSpec(P,true);calc();const L=[],h=hurtEnt;const mb=ents.filter(e=>e.kind==='mob'&&!e.dead).slice(0,5);let yakin=0;mb.forEach((e,i)=>{e.x=P.x+Math.sin(i*1.25)*1.8;e.z=P.z+Math.cos(i*1.25)*1.8;e.hp=e.maxhp});
 cancelCmd();setTarget(null);const st=kdEnsureSpec(P,true);st.a=st.a.map(()=>10);cds.fill(0);let alinan=0;const hm=hurtMe;
 hurtEnt=function(e,m,k){L.push(k||'?');return h.apply(this,arguments)};hurtMe=function(d,r){alinan++;P.hp=S.hp;return hm(1,r)};
 try{SKILLS().forEach((s,i)=>{if(['guardRing','blessing','weaponAura'].includes(s.t)){P.mp=S.mp;skill(i);__fast(50,33)}});L.length=0;for(let i=0;i<adim/30;i++){mb.forEach((e,k)=>{if(d2(e)>3){e.x=P.x+Math.sin(k*1.25)*1.8;e.z=P.z+Math.cos(k*1.25)*1.8}e.state='chase'});__fast(30,33);yakin+=mb.filter(e=>!e.dead&&d2(e)<3.4).length}}finally{hurtEnt=h;hurtMe=hm}
 return JSON.stringify({sinif:P.cls,fx:Object.keys(P.fx||{}),verilen:L.length,alinanVurus:alinan,yakinOrt:yakin/(adim/30)})};
