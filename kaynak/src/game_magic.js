/* KOR DIYAR — original elemental/ritual visual language. Two caster classes
   share the bounded VFX pool, but every spell has a different silhouette.
   No VFX routine applies damage, moves enemies, consumes MP or queues attacks. */
const KD_MAGIC_MODES=Object.freeze({
 karatas:'void',hayalet:'void',karavur:'void',cevre:'ember',ates:'ember',
 zone:'ember',lance:'frost',chain:'storm',meteor:'ember',drain:'void',orb:'void',implode:'void',
 smite:'holy',holy:'holy',judge:'holy',breath:'dragon',pierce:'holy',cone:'dragon',weaponAura:'aura',blessing:'frost',dragonRoar:'dragon',
 nova:'ember',line:'frost',multi:'storm',ground:'ember',heal:'holy',buff:'aura'
});
const KD_MAGIC_COLS=Object.freeze({
 ember:[0xa42a09,0xffa53e,0xfff1bb],frost:[0x2268af,0x8ce8ff,0xe9fcff],storm:[0x344fc8,0x82d6ff,0xf8ffff],
 void:[0x5525aa,0xc179ff,0xf5c9ff],holy:[0xb77d24,0xffd577,0xfff6d0],dragon:[0xa72e1b,0xff853d,0xffd583],aura:[0x6243b4,0xb898ff,0xffdec3]
});
function kdMagicClass(c){return c==='mag'||c==='spi'}
// Hazırlık süresi kliplerin kendi temposunda: darbe .25-.45 sn içinde gelir.
const KD_MAGIC_TEMPO=.96;
function kdMagicTempo(c=P.cls){return c==='spi'?1:KD_MAGIC_TEMPO}
const KD_MAGIC_IDS=new Set(['atesfirt','buzmizrak','yildirim','meteor','ruhpatl','golgezincir','karakure','bosluk','ilahidarbe','ruhmizrak','kutsal','yargi','ejderalev','ruhpence','kadimnefes','ejderfirt','aykutsama','ejderyankisi','golgepence','alevdarbe','runhalka','ateshayalet']);
function kdMagicClipName(s,c=P.cls){
 if(s.t==='weaponAura'&&s.id==='weapon_aura')return 'kd_magic_'+(c==='spi'?'goldspirit':'nightfire');
 if(KD_MAGIC_IDS.has(s.id))return 'kd_magic_'+s.id;
 return 'kd_magic_'+(['weaponAura','buff','heal'].includes(s.t)?'guard':['zone','meteor','implode','holy','judge','nova','ground','drain'].includes(s.t)?'area':['breath','orb'].includes(s.t)?'channel':'bolt');
}
function kdMagicRelease(s,fallback,c=P.cls){
 if(s.t==='dragonRoar')return 0;
 if(!kdMagicClass(c))return fallback*(c==='war'?KD_WAR_SKILL_TEMPO:1);
 const id=kdMagicClipName(s,c).slice(9),m=c==='spi'&&typeof KD_FAN_MOVES!=='undefined'?KD_FAN_MOVES[id]:typeof KD_MAGIC_MOVES!=='undefined'?KD_MAGIC_MOVES[id]:null;
 return (m?.hit??fallback)*kdMagicTempo(c);
}
function kdMagicProfile(s,c=P.cls){
 let mode=KD_MAGIC_MODES[s.t]||'holy';
 if(s.id==='golgezincir'||s.id==='karakure'||s.id==='golgepence'||s.style==='void')mode='void';
 if(s.id==='kadimnefes'||s.id==='ejderfirt'||s.id==='ruhpence'||s.id==='ejderalev')mode='dragon';
 if(s.id==='alevdarbe')mode='ember';
 if(s.style==='ice'||s.id==='buzmizrak')mode='frost';
 if(s.style==='storm'||s.id==='yildirim')mode='storm';
 if(c==='spi'&&mode==='ember'&&s.t!=='meteor')mode='holy';
 if(mode==='aura'&&c==='spi')mode='holy';
 const tier=kdEffectRank(s),rank=tier.index;
 const colors=KD_MAGIC_COLS[mode],base=new THREE.Color(Number.isFinite(s.lv)?tier.base:colors[0]),hi=new THREE.Color(Number.isFinite(s.lv)?tier.hi:colors[1]),core=new THREE.Color(Number.isFinite(s.lv)?tier.core:colors[2]);
 const kdTone=kdCasterTone(s,c);if(kdTone){base.copy(kdTone.base);hi.copy(kdTone.hi);core.copy(kdTone.core)}
 return {mode,rank,base,hi,core,scale:tier.size,life:tier.life,power:tier.power,basic:kdIsBasicSkillVfx(s),shape:['ember','frost','storm','void','holy','dragon','aura'].indexOf(mode)};
}
const KD_MAGIC_PLANE_FS=`
 varying vec2 vUv;uniform float uAge,uStyle,uPower;uniform vec3 uBase,uHi,uCore;
 void main(){float t=uAge,y=vUv.y,x=vUv.x*2.-1.;
 float fade=smoothstep(0.,.09,t)*(1.-smoothstep(.64,1.,t));
 float lift=smoothstep(0.,.18,t);float tip=clamp((1.-y)*1.12,.04,1.0);
 float warp=sin(y*11.-t*15.+uStyle)*.14+sin(y*23.+t*19.)*.07;
 float w=tip*(.56+.27*sin(y*8.+t*9.));
 float f=exp(-pow((x+warp)/max(.045,w),2.)*3.);
 float tongue=smoothstep(.2,.92,sin(y*15.-t*13.+abs(x)*5.)*.5+.5);
 if(uStyle>.5&&uStyle<1.5){f=exp(-pow(x/max(.035,tip*.40),2.)*2.6);tongue=.62+.38*step(.5,fract(y*7.));}
 if(uStyle>1.5&&uStyle<2.5){f=exp(-abs(x+sin(y*24.+t*18.)*.19)*18.);tongue=.8;}
 if(uStyle>2.5&&uStyle<3.5){f=exp(-pow((abs(x)-tip*.38)/.16,2.));tongue=.5+.5*sin(y*10.+t*18.);}
 if(uStyle>3.5&&uStyle<4.5){f=exp(-pow(x/max(.02,tip*.30),2.)*2.);tongue=.86;}
 float body=f*(.34+.56*tongue)*smoothstep(0.,.075,y)*pow(1.-y,.62);
 float core=exp(-pow(x/.15,2.))*pow(1.-y,2.)*.58;
 vec3 col=mix(uBase,uHi,clamp(body*.92,0.,1.));col=mix(col,uCore,core*.85);
 gl_FragColor=vec4(col,min(.86,(body+core)*fade*lift*uPower));}
`;
const KD_MAGIC_CROWN_FS=`
 varying vec2 vUv;uniform float uAge,uPower;uniform vec3 uBase,uHi,uCore;
 void main(){float t=uAge,edge=pow(max(0.,1.-abs(vUv.y-.5)*2.),1.55);
 float waves=.48+.52*pow(abs(sin(vUv.x*19.-t*10.)),2.0);
 float fade=smoothstep(0.,.1,t)*(1.-smoothstep(.55,1.,t));
 float stripe=exp(-pow((vUv.y-.63)/.10,2.));
 gl_FragColor=vec4(mix(mix(uBase,uHi,edge),uCore,stripe*.78),(edge*waves*.65+stripe*.28)*fade*uPower);}
`;
const KD_MAGIC_ORB_FS=`
 varying vec2 vUv;uniform float uAge,uPower,uStyle;uniform vec3 uBase,uHi,uCore;
 void main(){vec2 p=(vUv-.5)*2.;float r=length(p),a=atan(p.y,p.x),t=uAge;if(r>1.)discard;
 float fade=smoothstep(0.,.09,t)*(1.-smoothstep(.68,1.,t));
 float center=exp(-r*r*12.);float halo=exp(-r*r*3.8);
 float rim=exp(-pow((r-.64)/.07,2.))*(.45+.55*pow(abs(sin(a*5.+t*12.)),4.));
 float spokes=pow(abs(sin(a*7.-r*9.+t*7.)),15.)*exp(-pow((r-.55)/.24,2.));
 if(uStyle>2.5&&uStyle<3.5)center*=.28;
 float strength=center*.8+halo*.23+rim*.38+spokes*.20;
 gl_FragColor=vec4(mix(mix(uBase,uHi,clamp(halo+rim,0.,1.)),uCore,center*.65),min(.94,strength*fade*uPower));}
`;
function kdMagicMat(p,fs,power=1){return kdFxMaterial(p,KD_FX_VS,fs,{uPower:{value:power*(p.basic?.76:1)},uStyle:{value:p.shape},uCore:{value:p.core}})}
// Three crossed tapered light sheets per column; all columns share one mesh.
// Each impact anchors to the actual terrain height. No bitmap copy.
function kdMagicColumns(s,x,z,r,life=1.1,count=4,power=1,opts={}){
 const p=kdMagicProfile(s),q=VQ(),n=Math.max(1,Math.min(7,Math.ceil(count*q))),positions=[],uv=[],idx=[];
 const wide=p.mode==='holy'?1.0:p.mode==='frost'?.60:p.mode==='storm'?.55:1.2,scale=p.scale;
 for(let i=0;i<n;i++){
  const a=i*2.399963,dist=i===0?0:Math.min(r*.80,1.05+Math.sqrt(i)*r*.28),cx=x+Math.cos(a)*dist,cz=z+Math.sin(a)*dist,y=gY(cx,cz)+.03;
  const h=(i===0?3.5:2.4+((i*19)%7)*.17)*scale*(p.mode==='holy'?1.23:p.mode==='storm'?1.4:1),w=wide*scale*(i===0?1.12:.72);
  for(let k=0;k<3;k++){const d=a+k*Math.PI/3,dx=Math.cos(d)*w,dz=Math.sin(d)*w,at=positions.length/3;
   positions.push(cx-x-dx,y,cz-z-dz,cx-x+dx,y,cz-z+dz,cx-x-dx*.42,y+h,cz-z-dz*.42,cx-x+dx*.42,y+h,cz-z+dz*.42);
   uv.push(0,0,1,0,0,1,1,1);idx.push(at,at+1,at+2,at+1,at+3,at+2);
  }
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);
 const m=new THREE.Mesh(geo,kdMagicMat(p,KD_MAGIC_PLANE_FS,power));m.name='kd_magic_columns_'+p.mode;m.position.set(x,0,z);m.renderOrder=6;
 return kdFxAdd(m,life*p.life,true,null,opts);
}
const KD_MAGIC_ORB_GEO=new THREE.PlaneGeometry(1,1);
function kdMagicOrb(s,point,r,life=1,follow=null,opts={}){
 const p=kdMagicProfile(s),m=new THREE.Mesh(KD_MAGIC_ORB_GEO,kdMagicMat(p,KD_MAGIC_ORB_FS,1.1*(opts.power??1)));m.name='kd_magic_orb_'+p.mode;m.position.copy(point);m.scale.setScalar(r*p.scale);m.renderOrder=7;
 return kdFxAdd(m,life*p.life,false,(m,t)=>{
  if(follow){const pt=follow();if(pt)m.position.copy(pt)}
  if(typeof camera!=='undefined')m.quaternion.copy(camera.quaternion);
  const grow=.60+.58*smoothstepMagic(t/.30),pulse=1+.10*Math.sin(t*19);m.scale.setScalar(r*p.scale*grow*pulse);
 },opts);
}
function smoothstepMagic(x){x=kdFxClamp(x,0,1);return x*x*(3-2*x)}
// Thin, broad original ribbons, curling from the crystal / spearhead. High
// ranks acquire a second helix rather than merely recolouring the same ring.
// Ay Işığı kurdele yerine arkasında açılan hilal ve dönen yapraklar taşır.
const KD_MOON_FS=`varying vec2 vUv;uniform float uAge,uPower;uniform vec3 uBase,uHi,uCore;
void main(){vec2 p=vUv*2.-1.;float t=uAge,o=smoothstep(0.,.28,t),f=smoothstep(0.,.10,t)*(1.-smoothstep(.62,1.,t));float g=-.55+.5*t;p=vec2(cos(g)*p.x+sin(g)*p.y,-sin(g)*p.x+cos(g)*p.y);float r=length(p);
 float A=.62*o,d1=r-A,d2=length(p-vec2(.27*o,.10*o))-A*.86;float m=(1.-smoothstep(-.02,.02,d1))*smoothstep(-.03,.03,d2);float e=exp(-pow(d1/.02,2.))*smoothstep(-.02,.05,d2);float v=m*(.42+.5*smoothstep(-.5,.5,-p.x))+e*.9+exp(-pow(d1/.13,2.))*.22;
 float k=0.;for(int i=0;i<7;i++){float a=float(i)*.8976+t*2.6;vec2 c=vec2(cos(a),sin(a))*(.80+.06*sin(a*3.));vec2 q=p-c;float b=a+1.2;q=vec2(cos(b)*q.x+sin(b)*q.y,-sin(b)*q.x+cos(b)*q.y);k+=(1.-smoothstep(.55,1.,length(q/vec2(.095,.042))))*.8;}
 gl_FragColor=vec4(mix(mix(uBase,uHi,clamp(v+k,0.,1.)),uCore,clamp(e+m*.35,0.,1.)*.8),min(.9,(v+k*o)*f*uPower*.85));}`;
function kdMoonCrown(s,point,r,life,follow,opts){const p=kdMagicProfile(s),m=new THREE.Mesh(KD_MAGIC_ORB_GEO,kdMagicMat(p,KD_MOON_FS,opts.power??1));m.name='kd_magic_crown_moon';m.position.copy(point);m.renderOrder=6;const z=Math.max(1.5,r*1.9)*p.scale;m.scale.setScalar(z);return kdFxAdd(m,life*p.life,false,(m,t)=>{if(follow){const q=follow();if(q)m.position.copy(q)}m.quaternion.copy(camera.quaternion);m.scale.setScalar(z*(.8+.2*smoothstepMagic(t/.3)))},opts)}
function kdMagicCrown(s,point,r,life=1.0,follow=null,opts={}){
 if(kdCasterForm()===2&&typeof camera!=='undefined')return kdMoonCrown(s,point,r,life,follow,opts);
 const p=kdMagicProfile(s),pos=[],uv=[],idx=[],strands=p.rank>=2?3:2,steps=VQ()<.6?24:42;
 for(let j=0;j<strands;j++)for(let i=0;i<=steps;i++){
  const t=i/steps,a=t*Math.PI*2.35+j*2*Math.PI/strands,rad=r*p.scale*(.26+.72*Math.sin(Math.PI*t)),h=(t-.48)*r*.70+(j-(strands-1)/2)*.10;
  for(let k=0;k<2;k++){const rr=rad+(k?1:-1)*(.07+.08*Math.sin(t*Math.PI))*r;pos.push(Math.cos(a)*rr,h+(k?1:-1)*r*.065,Math.sin(a)*rr);uv.push(t,k)}
  if(i<steps){const n=(j*(steps+1)+i)*2;idx.push(n,n+1,n+2,n+1,n+3,n+2)}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);
 const m=new THREE.Mesh(geo,kdMagicMat(p,KD_MAGIC_CROWN_FS,1.03*(opts.power??1)));m.name='kd_magic_crown_'+p.mode;m.position.copy(point);m.renderOrder=6;
 return kdFxAdd(m,life*p.life,true,(m,t)=>{if(follow){const pt=follow();if(pt)m.position.copy(pt)}m.rotation.y=t*Math.PI*1.3;m.rotation.x=(p.mode==='holy'?.20:.36)*Math.sin(t*3.1);m.scale.setScalar(.60+.52*smoothstepMagic(t/.30))},opts);
}
function kdMagicFocus(actor,holder,weaponHand=false){
 if(!actor?.obj)return null;
 const w=holder||actor.kdFan?.holder||actor.kdMageStaff?.holder;
 if(w?.parent&&w.userData.kdFan){
  if(weaponHand)return w.getWorldPosition(new THREE.Vector3());
  // Cast from the free palm, not from the fabric or the outer fan blade.
  const palm=actor.obj.getObjectByName('mixamorigLeftHand');
  if(palm){const scale=Math.max(.00001,palm.getWorldScale(new THREE.Vector3()).y);return palm.localToWorld(new THREE.Vector3(0,.054/scale,0))}
  return w.getWorldPosition(new THREE.Vector3());
 }
 if(w?.parent&&w.userData.bladeAxis&&Number.isFinite(w.userData.bladeEnd)){
  return w.localToWorld(w.userData.bladeAxis.clone().normalize().multiplyScalar(w.userData.bladeEnd*.94));
 }
 const b=actor.obj.getObjectByName('mixamorigRightHand');return b?b.getWorldPosition(new THREE.Vector3()):actor.obj.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,1.25,0));
}
function kdKaraPalm(actor){
 const palm=actor?.obj&&kdRigBone(actor.obj,'LeftHand');if(!palm)return null;
 const sc=Math.max(.00001,palm.getWorldScale(new THREE.Vector3()).y);
 return palm.localToWorld(new THREE.Vector3(0,.065/sc,0));
}
function kdMagicSource(){
 if(!kdMagicClass(P.cls)||!me)return null;
 const p=kdMagicFocus(me,typeof wHold!=='undefined'?wHold:null);
 return p&&[p.x,p.y,p.z].every(Number.isFinite)&&Math.hypot(p.x-P.x,p.z-P.z)<4?p.toArray():null;
}
// Keep the contact key and damage event on their original clocks. Ease only
// the recovery of the five authored moon casts. A new action resets its rate.
const KD_AY_RECOVERY=1.36;
function kdAyRecovery(actor,a,clip){
 const hit=clip.userData?.hit;
 if(P.cls!=='spi'||!clip.userData?.kdFanCast||!Number.isFinite(hit)||hit<=0||hit>=clip.duration||
    !['ilahidarbe','ruhmizrak','ejderyankisi','aykutsama','goldspirit'].includes(clip.userData.kdMagicPose)||
    typeof later!=='function'||typeof a.warp!=='function')return 0;
 const ramp=Math.min(.12,clip.duration-hit),token={};
 actor.an.kdAyCast=token;
 later(hit,()=>{
  if(actor.an.kdAyCast!==token||actor.an.cur!==a||!a.isRunning())return;
  a.warp(1,1/KD_AY_RECOVERY,ramp)
 });
 return (clip.duration-hit-ramp*.5)*(KD_AY_RECOVERY-1)
}
function kdMagicAnimate(s,actor){
 let name=kdMagicClipName(s),a=actor?.an?.c?.acts?.[name];
 if(!a){name=kdMagicClipName({...s,id:null});a=actor?.an?.c?.acts?.[name]}
 if(!a)return false;
 const old=actor.an.lock,clip=a.getClip(),authored=Number.isFinite(clip.userData?.hit),duration=(authored?clip.duration:Math.max(.76,Math.min(1.18,old>0?old/.9:clip.duration)))*kdMagicTempo();
 actor.an.once(name,clip.duration/duration,.10);
 actor.an.lock=(duration+kdAyRecovery(actor,a,clip))*.98;return true;
}
// Dry, short CC0 human attack recordings. One grunt per accepted cast,
// timed to the physical effort instead of playing again on every damage tick.
function kdCastVoice(s){
 if(!KD_PLAYABLE_CLASSES.includes(P.cls)||typeof playSnd!=='function'||typeof later!=='function')return;
 const c=P.cls,actor=me;
 const hit=kdMagicRelease(s,s.t==='weaponAura'?.36:s.t==='execute'?.34:.30,c),delay=Math.max(.08,hit-.14);
 if(P.opt?.nida===false||s.nin==='sicra')return;
 const soft=!!s.buff||s.nin==='gizlen'||s.nin==='ruzgar';
 later(soft?.075:delay,()=>{if(dead||P.cls!==c||me!==actor||P.opt?.nida===false)return;const vol=s.nin==='gizlen'?.085:soft?.145:s.yay?.24:.315;
  if(typeof kdNida==='function')kdNida(!soft,vol,soft?'sessiz':'skill');
  else playSnd(c==='spi'||c==='nin'?'nida_kb':'nida_eb',undefined,undefined,vol,c==='war'?.97:1);});
}
// Round, translucent fan light: filaments and a spherical rim, not a
// white solid disk. Each ability has an original colour/filament signature.
const KD_FAN_LIGHTS=Object.freeze({
 ilahidarbe:[0xa4b7ff,0xe5efff,0xffffff,0,2.15],
 ruhmizrak:[0x2d90a5,0x8ef8e0,0xe4fffa,1,2.0],
 kutsal:[0x7961c4,0xe3a6ff,0xfff1ff,2,2.48],
 yargi:[0xc38426,0xffd378,0xffffdb,3,2.65],
 ejderalev:[0x8b331e,0xff8a42,0xffe7b5,4,2.23],
 ruhpence:[0x8b3755,0xff7a9f,0xffd6de,5,2.12],
 kadimnefes:[0x465eb7,0x82b8ff,0xe9feff,6,2.38],
 ejderfirt:[0xad5120,0xffb05b,0xfff2bd,7,2.65],
 aykutsama:[0x2f70cb,0x88d7ff,0xd6f6ff,9,2.24],
 ejderyankisi:[0x26836f,0xffcc68,0xfff1b4,10,2.60],
 weapon_aura:[0xb68b38,0xffdfa0,0xfff7dd,8,2.35]
});
const KD_FAN_LIGHT_FS=`
 varying vec2 vUv;uniform float uAge,uPower,uStyle;uniform vec3 uBase,uHi,uCore;
 void main(){
  vec2 p=(vUv-.5)*2.;float r=length(p),a=atan(p.y,p.x),t=uAge;if(r>1.)discard;
  float fade=smoothstep(0.,.12,t)*(1.-smoothstep(.72,1.,t));
  float haze=exp(-r*r*9.)*.41,heart=exp(-r*r*48.)*.61;
  float shell=0.,wisps=.13*exp(-abs(p.x+.04*sin(t*11.+p.y*6.+uStyle))*28.-r*3.);
  float energy=haze+heart+wisps;
  vec3 col=mix(uBase,uHi,clamp(haze*1.9+shell+wisps*.65,0.,1.));col=mix(col,uCore,heart*.95);
  gl_FragColor=vec4(col,min(.72,energy*fade*uPower)*(1.-smoothstep(.94,1.,r)));
 }`;
// Ay Işığı • Aynı hareketteki kavisler tek geometriye yazılır.
// UV.x akış yönü, UV.y kenar mesafesi. Ortadaki boşluk hedefi açık tutar.
const KD_MOON_SILK_FS=`
 varying vec2 vUv;
 uniform float uAge;
 uniform vec3 uBase,uHi,uCore;
 void main(){
  float x=vUv.x,d=abs(vUv.y*2.-1.);
  float fade=(1.-smoothstep(.39,1.,uAge))*smoothstep(0.,.08,x)*(1.-smoothstep(.90,1.,x));
  float pulse=1.-smoothstep(.0,.22,abs(x-uAge*1.45));
  float line=1.-smoothstep(.03,.24,d);
  float glint=1.-smoothstep(.015,.10,abs(d-.55));
  vec3 dye=mix(uBase,uHi,.28+.72*line);
  gl_FragColor=vec4(mix(dye,uCore,line*(.22+.78*pulse)),
   fade*(.29*(1.-d)+line*.55+glint*.26)*(.83+.34*pulse));
 }`;
function kdMoonSilk(p,name,origin,life,count,curve,motion,opts={}){
 const pos=[],uv=[],idx=[],steps=VQ()<.6?16:32;
 for(let j=0;j<count;j++){
  for(let i=0;i<=steps;i++){
   const t=i/steps,a=pos.length/3;
   for(const side of [-1,1]){
    pos.push(...curve(j,t,side*Math.sin(Math.PI*t)));
    uv.push(t,(side+1)/2)
   }
   if(i<steps)idx.push(a,a+1,a+2,a+1,a+3,a+2)
  }
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const mesh=new THREE.Mesh(g,kdMagicMat(p,KD_MOON_SILK_FS,1));
 mesh.name='ay_'+name;mesh.position.copy(origin);mesh.renderOrder=6;
 motion(mesh,0);
 return kdFxAdd(mesh,life,true,motion,opts)
}
// Ay Işığı • Tek atımlık alev. Üç boyutlu yüzeyler tek çizimde birleşir.
// Doku koordinatı yukarı taşınır. Kök önce parlar, tepe incelirken taban söner.
const KD_AY_FIRE_VS=`
 varying vec2 vUv;varying float vNear;
 void main(){
  vUv=uv;
  vec3 delta=mat3(modelViewMatrix)*vec3(position.x,0.,position.z);
  vNear=smoothstep(.1,1.1,delta.z);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;
const KD_AY_NOISE=`
float hash21(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float noise2(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),
 mix(hash21(i+vec2(0.,1.)),hash21(i+1.),f.x),f.y);
}
`;
const KD_AY_FIRE=KD_AY_NOISE+`
varying float vNear;varying vec2 vUv;uniform float uAge;uniform vec3 uBase,uHi,uCore;
void main(){
 float t=uAge,y=vUv.y,x=fract(vUv.x)*2.-1.;
 float seed=floor(vUv.x)*13.1;
 vec2 q=vec2(x*3.65+seed,y*4.2-t*6.2);
 float warp=noise2(q*.68+4.)-.5;
 q.x+=warp*2.05;
 float n=noise2(q)*.62+noise2(q*2.18+vec2(8.,-t*2.))*.27+noise2(q*4.7)*.11;
 float edge=abs(x+warp*(.18+y*.66));
 float heat=.94-edge*1.26-y*1.03+(n-.53)*1.74;
 float body=smoothstep(.05,.35,heat);
 float a=(body*.58+.17*smoothstep(-.26,.22,heat))*smoothstep(0.,.08,y)*(1.-smoothstep(.72,1.,y))*(1.-smoothstep(.69,1.,abs(x)));
 float fade=smoothstep(0.,.065,t)*(1.-smoothstep(.36,1.,t));
 vec3 c=mix(uBase,uHi,smoothstep(-.10,.64,heat));
 c=mix(c,uCore,smoothstep(.47,.97,heat)*.96);
 c=sqrt(max(vec3(0.),c));
 a*=1.-.64*vNear;
 gl_FragColor=vec4(c,a*fade);
}`;
// spread = distance to the first tongues, width and height are world units.
function kdAyFire(p,name,point,spread,width,height,life,count,opts={}){
 const pos=[],uv=[],idx=[],n=VQ()<.6?Math.max(3,Math.ceil(count*.6)):count;
 for(let i=0;i<n;i++){
  const a=i*6.283185/n,dx=Math.cos(a),dz=Math.sin(a),q=(i*.618+.3)%1;
  const h=height*(.68+q*.48),w=width*(.8+q*.32);
  for(let j=0;j<=4;j++){
   const t=j*.25,r=spread*(.83+.24*q)+width*t*(q-.28),k=pos.length/3;
   for(const e of [-1,1]){
    pos.push(dx*r-dz*w*e,h*t,dz*r+dx*w*e);
    uv.push(i+(e<0?.001:.999),t)
   }
   if(j<4)idx.push(k,k+1,k+2,k+1,k+3,k+2)
  }
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const o=new THREE.Mesh(g,kdFxMaterial(p,KD_AY_FIRE_VS,KD_AY_FIRE,{uCore:{value:p.core}}));o.name=name;o.position.copy(point);o.renderOrder=6;
 o.material.blending=THREE.NormalBlending;o.material.forceSinglePass=true;
 const move=(m,k)=>{
  const f=smoothstepMagic(k/.29),r=.48+.52*f+.22*k;
  m.scale.set(r,(.3+.7*f)*(1-.52*k*k),r);
  const at=opts.follow?.();if(at)m.position.copy(at);
  m.position.y=(at||point).y+(opts.follow?0:.11*height*k*k)
 };
 move(o,0);return kdFxAdd(o,life*KD_AY_RECOVERY,true,move,opts)
}
// Tek parçacık grubunda farklı anlarda parlayan küçük dört uçlu simler.
const KD_AY_GLINT_FS=`
 varying float vFade,vSeed;
 uniform vec3 uHi,uBase;
 uniform float uAge;
 void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float a=.46*sin(vSeed*31.+uAge*4.);
  p=abs(mat2(cos(a),sin(a),-sin(a),cos(a))*p);
  float d=length(p);
  float blink=pow(max(0.,sin(vSeed*27.+uAge*10.)),4.);
  float core=exp(-dot(p,p)*33.);
  float rays=exp(-min(p.x,p.y)*19.)*(1.-smoothstep(.08,.93,d));
  float light=core+.33*exp(-d*d*5.)+rays*(.2+blink);
  vec3 c=mix(uHi,vec3(1.),.63*core);
  gl_FragColor=vec4(c,vFade*min(1.,light)*(.36+.64*blink));
 }`;
function kdAySparks(s,p,at,n,r,life,opts={}){
 const sparks=kdSkillParticles(s,at.x,at.y+.12,at.z,n,r,life*1.18,opts.rise?'rise':'burst',0,{size:1.46,...opts});
 if(!sparks)return;
 sparks.name='ay_sim';sparks.material.fragmentShader=KD_AY_GLINT_FS;
 const u=sparks.material.uniforms;u.uForm.value=0;u.uBase.value.copy(p.base);u.uHi.value.copy(p.hi)
}
// Ay Işığı • Oyuna özgü iki geçici ruh. Her model tek geometride çizilir.
// Halkalar [x,y,z,en,yükseklik] kesitleridir. Yerel +Z yüzün baktığı yöndür.
function kdAySpiritGeometry(dragon,low){
 const pos=[],ink=[],jaw=[],idx=[],sides=low?6:10;
 function loft(rows,tone,lower=0,n=sides){
  let last=-1;
  for(const [x,y,z,w,h] of rows){
   const b=pos.length/3;
   for(let i=0;i<n;i++){
    const a=i*Math.PI*2/n;
    pos.push(x+w*Math.cos(a),y+h*Math.sin(a),z);
    ink.push(tone);jaw.push(lower);
    if(last>=0){const j=(i+1)%n;idx.push(last+i,last+j,b+i,b+i,last+j,b+j)}
   }
   last=b
  }
 }
 const nose=dragon?1.31:.75;
 // Tapered neck, brow, upper muzzle and independent lower jaw.
 loft([[0,-1.94,-1.32,.11,.09],[0,-1.36,-1.23,.44,.6],[0,-.68,-1,.52,.79],[0,-.18,-.69,.59,.64],[0,.04,-.33,.67,.58],[0,0,.17,.62,.53],[0,-.08,.49,.42,.31],[0,-.09,nose-.12,.33,.21],[0,-.11,nose,.29,.13],[0,-.14,nose+.04,0,0]],.25);
 loft([[0,-.31,-.14,.32,.17],[0,-.43,.31,.4,.15],[0,-.48,nose-.08,.29,.11],[0,-.43,nose,0,0]],.42,1);
 loft([[0,-.31,.18,.26,.04],[0,-.31,nose-.21,.22,.035],[0,-.32,nose-.12,0,0]],1.12,1);
 for(const s of [-1,1]){
  const side=(rows,c,j=0)=>loft(rows.map(([x,...r])=>[s*x,...r]),c,j,6);
  side([[.4,.32,.02,.23,.24],[.58,.61,-.32,.16,.17],[.72,.79,-.75,.1,.12],[dragon?.91:.58,dragon?.91:1.28,-1.12,0,0]],.68);
  side([[.29,.14,.52,.09,.06],[.49,.25,.25,.18,.11],[.76,.42,-.28,0,0]],.73);
  side([[.29,.018,.55,0,0],[.465,.061,.423,.111,.058],[.614,.141,.15,.036,.04],[.69,.18,.09,0,0]],1.5);
  side([[.39,-.28,.42,.08,.09],[.59,-.25,.1,.145,.22],[.92,.08,-.52,0,0]],.48);
  side([[.25,-.19,nose-.15,.075,.08],[.245,-.44,nose-.11,.045,.045],[.21,dragon?-.56:-.71,nose-.04,0,0]],1.02);
  side([[.22,-.02,nose+.01,.048,.035],[.24,.078,nose-.17,.079,.048],[.24,.04,nose-.27,0,0]],.06);
  if(dragon){
   for(let k=0;k<3;k++)side([[.5,-.07-k*.16,-.2,.14,.18],[.84,.04-k*.16,-.53,.1,.16],[1.15-k*.12,.33-k*.27,-1.14,0,0]],.49+k*.09);
   side([[.27,-.13,1.04,.035,.036],[.66,-.25,.81,.026,.031],[.96,-.13,.48,.021,.021],[1.19,.18,.13,0,0]],1);
  }else side([[.39,.21,-.07,.24,.16],[.68,.54,-.21,.17,.13],[.99,.88,-.22,0,0]],.44);
 }
 for(let i=0;i<(dragon?5:2);i++){
  const z=.29-i*.31,y=.34-.075*i*i;
  loft([[0,y,z,.13,.16],[0,y+.19,z-.2,.1,.18],[0,y+.42,z-.56,0,0]],.76,0,6)
 }
 const g=new THREE.BufferGeometry();
 for(const [k,a,d] of [['position',pos,3],['aInk',ink,1],['aJaw',jaw,1]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,d));
 g.setIndex(idx);g.computeVertexNormals();return g
}
const KD_AY_SPIRIT_VS=`
 attribute float aInk,aJaw;uniform float uAge;
 varying vec3 vP,vN,vEye;varying float vInk;
 void main(){
  vec3 q=position;
  float vapor=(.036+.18*smoothstep(.54,1.,uAge))*(1.-smoothstep(.96,1.32,aInk));
  q.x+=vapor*sin(q.y*6.+q.z*3.-uAge*10.);
  q.y+=vapor*(.5+sin(q.x*8.+q.z*6.+uAge*8.));
  q.y-=aJaw*max(q.z,0.)*.34*smoothstep(.09,.35,uAge)*(1.-smoothstep(.57,.89,uAge));
  vP=q;vN=normalMatrix*normal;vInk=aInk;
  vec4 eye=modelViewMatrix*vec4(q,1.);vEye=-eye.xyz;gl_Position=projectionMatrix*eye;
 }`;
const KD_AY_SPIRIT_FS=KD_AY_NOISE+`
 varying vec3 vP,vN,vEye;varying float vInk;
 uniform vec3 uBase,uHi,uCore;uniform float uAge;
 void main(){
  float t=uAge;
  vec2 q=vec2(vP.x*2.9+vP.z*1.48,vP.y*1.72-t*3.4);
  float drift=noise2(q+vec2(3.,-t*1.7));
  float n=.52*drift+.34*noise2(q*2.1+drift*2.)+.14*noise2(q*5.3+drift);
  float rim=pow(1.-min(1.,abs(dot(normalize(vN),normalize(vEye)))),1.55);
  float eye=smoothstep(1.27,1.45,vInk);
  float lines=sin(vP.y*31.+abs(vP.x)*17.+vP.z*13.+n*21.-t*14.);
  float filaments=smoothstep(.76,1.,lines)*smoothstep(.32,.72,n);
  float density=smoothstep(.18,.75,n+.17*rim);
  float fade=smoothstep(.03,.23,t)*(1.-smoothstep(.48,1.,t+.34*(.5-n)));
  float mask=fade*smoothstep(-1.65,-.22,vP.y+n*.34);
  float glow=clamp(.38*vInk+rim*.74+filaments*.49,0.,1.);
  vec3 c=mix(uBase*.68,uHi,glow);
  c=mix(c,uCore,clamp(rim*.30+filaments*.22+eye*.97,0.,1.));
  float alpha=.095+.36*density+.23*rim+.13*filaments;
  gl_FragColor=vec4(c,mask*mix(alpha,.93,eye));
 }`;
function kdAySpirit(at,dragon,yaw,firePalette){
 const p=dragon?firePalette:
 {base:new THREE.Color(0x400d7e),hi:new THREE.Color(0xbc71ff),core:new THREE.Color(0xe4cfff)};
 const o=new THREE.Mesh(kdAySpiritGeometry(dragon,VQ()<.6),kdFxMaterial(p,KD_AY_SPIRIT_VS,KD_AY_SPIRIT_FS,{uCore:{value:p.core}}));
 o.name=dragon?'ay_gok_ejderi':'ay_mor_bekci';o.renderOrder=7;
 o.material.blending=THREE.NormalBlending;o.material.side=THREE.FrontSide;
 const life=(dragon?1.14:.84)*KD_AY_RECOVERY;let jet=null;
 const move=(m,k)=>{
  const rise=smoothstepMagic(k/.29),reach=smoothstepMagic((k-.22)/.32),out=smoothstepMagic((k-.64)/.36);
  const d=dragon?-1.28+.64*reach:-.48+.62*reach;
  m.position.set(at.x+Math.sin(yaw)*d,at.y+.14+rise*(dragon?2.82:2.32)-reach*.22+out*.44,at.z+Math.cos(yaw)*d);
  m.rotation.set(-.32+.45*rise+(dragon?.18:.03)*reach,yaw-.21*(1-rise),0,'YXZ');
  m.scale.setScalar((dragon?.94:.77)*(.47+.53*rise-.18*out));
  if(jet?.parent)jet.position.set(0,-.4,1.19).applyQuaternion(m.quaternion).multiplyScalar(m.scale.x).add(m.position)
 };
 move(o,0);kdFxAdd(o,life,true,move,{priority:2});
 if(!dragon)return;
 // Breath follows the open mouth. Its tip stays inside the existing area.
 // The effect queue ticks newest first. Resolve the nozzle after the head pose.
 jet=kdAyFire(p,'ay_nefes',at,.16,.71,3.15,.63,VQ()<.6?5:8,{priority:2,delay:.29*KD_AY_RECOVERY,alive:()=>!!o.parent});
 if(jet)jet.rotation.set(2.24,yaw,0,'YXZ')
}
// Çanın üzerindeki buhar hareketli soketi izler. Dış çeper dağılırken tutuş açık kalır.
const KD_AY_CLOUD_FS=KD_AY_NOISE+`
varying vec2 vUv;uniform float uAge;uniform vec3 uBase,uHi,uCore;
 void main(){
  vec2 p=vUv*2.-1.;float t=uAge;
  float d=length(p);if(d>1.)discard;
  vec2 q=mat2(cos(t*3.),sin(t*3.),-sin(t*3.),cos(t*3.))*p;
  float smoke=noise2(q*3.+vec2(t,-t*1.6));
  float f=smoke*.55+noise2(p*6.+smoke*2.6-t*2.)*.3+noise2(q*13.+smoke*3.)*.15;
  float a=smoothstep(.23,.75,f+.19-d*.37)*(1.-smoothstep(.55,1.,d))*smoothstep(.04,.26,d);
  float fade=smoothstep(.0,.14,t)*(1.-smoothstep(.49,1.,t));
  vec3 c=mix(uBase*.48+uHi*.24,uCore,smoothstep(.47,.83,f));
  gl_FragColor=vec4(c,a*fade*.88);
 }`;
function kdAyCloud(p,point,focus,alive,spirit=false){
 const m=new THREE.Mesh(KD_MAGIC_ORB_GEO,kdMagicMat(p,KD_AY_CLOUD_FS,1));
 m.name=spirit?'ay_sis':'ay_bulut';m.position.copy(point);m.renderOrder=7;
 kdFxAdd(m,(spirit?.82:1.04)*KD_AY_RECOVERY,false,(o,t)=>{
  const a=focus();if(a)o.position.copy(a);
  o.position.y+=.18+.25*t;if(typeof camera!=='undefined')o.quaternion.copy(camera.quaternion);
  o.scale.setScalar(1.46+1.89*smoothstepMagic(t/.42)+.41*t)
 },{priority:2,alive})
}
function kdMoonImpact(s,p,x,y,z){
 const sun=s.id==='ilahidarbe',at=new THREE.Vector3(x,y+.04,z);
 kdAyFire(p,sun?'ay_ilahi':'ay_yel',at,sun?.79:.55,sun?.87:.78,sun?4.26:3.38,sun?.79:.62,sun?10:8,{priority:2});
 if(sun){
  const smoke=at.clone();smoke.y+=1.48;
  kdAyCloud(p,smoke,()=>smoke,null,true);
  kdAySpirit(at,false,Math.atan2(x-P.x,z-P.z))
 }
 kdAySparks(s,p,at,sun?28:18,sun?1.54:1.15,.64,{priority:1})
}
function kdMoonWind(p,m,d){
 const yaw=Math.atan2(d.x,d.z);
 kdMoonSilk(m,'yel_ucus',p.pos,p.to.distanceTo(p.pos)/p.spd,2,(j,t,w)=>{
  const u=2*t-1;
  return [1.12*u,(j?-.32:.32)*u+w*.12,-1.26*u*u-j*.54+w*.21]
 },o=>{o.rotation.y=yaw;o.position.copy(p.pos)},{priority:2,alive:()=>p.kdMagic===m&&!!p.g.parent})
}
function kdFanCastVfx(s,caster,focus){
 const p=kdMagicProfile(s),l=KD_FAN_LIGHTS[s.id]||KD_FAN_LIGHTS.ilahidarbe,profile={...p,shape:l[3]},glow=p.hi.getHex();
 const point=focus()||new THREE.Vector3(P.x,P.y+1.25,P.z),action=caster?.an.cur,holder=caster?.kdFan?.holder,release=kdMagicRelease(s,.38);
 const life=Math.min(2.35,Math.max(.76,release+.32)),r=Math.min(2.15,l[4]*.43*p.scale);
 const alive=()=>(caster?.kdPeer||!dead&&caster===me)&&caster?.an.cur===action&&(!holder||holder.parent&&caster.kdFan?.holder===holder);
 // Ay Halesi is a timed weapon buff. Its actual socket halo takes
 // over immediately, rather than drawing a second large cast orb.
 if(s.t==='weaponAura'&&holder?.kdFanLight&&typeof tickWeaponAura==='function'){
  tickWeaponAura(0);
  kdAyCloud(p,point,focus,alive);
  kdAySparks(s,p,point,15,.64,.68,{priority:1,rise:true,alive});
  kdAyFire(p,'ay_hale',point,.21,.32,1.12,.74,6,{priority:2,alive,follow:focus});
  return
 }
 if(s.id==='aykutsama'&&s.t==='blessing'&&caster?.kdFan?.raised){
  kdBellPearlStart(caster);
  kdAySparks(s,p,caster.obj.getWorldPosition(new THREE.Vector3()),20,.92,.74,{priority:1,rise:true,alive});
  return
 }
 if(typeof kdFanSetCastGlow==='function')kdFanSetCastGlow(caster,glow);
 const faint=s.t==='blessing'&&p.basic;
 const orb=new THREE.Mesh(KD_MAGIC_ORB_GEO,kdMagicMat(profile,KD_FAN_LIGHT_FS,.94*p.power*(faint?.45:1)));orb.name='kd_fan_light_'+(s.id||'light');orb.position.copy(point);orb.renderOrder=8;
 kdFxAdd(orb,life,false,(o,t)=>{const g=focus();if(g)o.position.copy(g);if(typeof camera!=='undefined')o.quaternion.copy(camera.quaternion);const size=r*(.52+.48*smoothstepMagic(t/.32))*(1+.045*Math.sin(t*19));o.scale.setScalar(size);}, {priority:2,alive});
 if(typeof later==='function')later(release,()=>{
  if(!alive())return;const g=focus();if(!g)return;
  if(s.t!=='dragonRoar')kdAySparks(s,p,g,7,.19,.26,{priority:1,alive});
  if(s.t!=='blessing')kdImpactKick('hit')
 });
}
function kdMagicCast(s){
 const p=kdMagicProfile(s),caster=typeof me!=='undefined'?me:null,holder=typeof wHold!=='undefined'?wHold:null,palm=P.cls==='mag'&&['karakure','golgepence','alevdarbe','runhalka'].includes(s.id),focus=()=>palm&&typeof kdRigBone==='function'?(kdKaraPalm(caster)||kdMagicFocus(caster,holder)):kdMagicFocus(caster,holder,P.cls==='spi'&&s.t==='weaponAura');
 if(caster)kdMagicAnimate(s,caster);
 if(typeof kdKaraMi==='function'&&kdKaraMi(s)){kdKaraTopla(s);return} // Kara Büyücü: kendi hazırlığı
 // The shared rank effect adds the old floral floor and a second column.
 if(P.cls==='spi')kdImpactKick(kdSkillRank(s.lv||1).shake);else kdRankCastAccent(s);
 if(P.cls==='spi'){kdFanCastVfx(s,caster,focus);return}
 // The Karanlık Küre has its own shader and release; no duplicate orb.
 if(s.id==='karakure')return;
 if(palm){
  const pt=focus()||new THREE.Vector3(P.x,P.y+1.35,P.z),life=Math.max(.22,kdMagicRelease(s,.33)+.12);
  kdMagicOrb(s,pt,s.id==='runhalka'?.76:.94,life,focus,{priority:2,power:.72});
  if(s.id==='runhalka')kdSkillField(s,P.x,P.z,1.2,.62,true,{priority:2,power:.66});
  else kdSkillParticles(s,pt.x,pt.y,pt.z,12,.36,life,'rise',0,{priority:2,size:.85});
  return
 }
 const night=P.cls==='mag'&&s.t==='weaponAura',x=P.x,z=P.z,y=P.y,point=focus()||new THREE.Vector3(x,y+1.4,z),heavy=['meteor','implode','judge','holy','weaponAura'].includes(s.t)||s.mp>=35,guard=['weaponAura','buff','heal'].includes(s.t),life=night?.95:(heavy?1.28:1.0)*1.15,r=(guard?1.86:1.25)*p.scale;
 // Charge is concentrated at the real weapon and the open left palm. The
 // ground sigil/columns are reserved for rituals and final impacts.
 
 kdMagicOrb(s,point,night?1.12*(.88+.18*p.rank)*(p.basic?.80:1)/p.scale:heavy?1.95:1.42,life,focus,{priority:2,power:night?.68*(1+.22*p.rank):p.power});
 kdMagicCrown(s,point,night?.68*(p.basic?.80:1)/p.scale:heavy?1.60:1.12,life,focus,{priority:2,power:night?.66:1});
 kdSkillParticles(s,point.x,point.y,point.z,night?11:heavy?45:29,night?.27:.65,life,'rise',0,{priority:2,size:night?.65:1.15});
 if(!night&&(guard||heavy||['zone','meteor','implode','holy','judge','nova','ground','drain'].includes(s.t))){
  kdSkillField(s,x,z,r,life*p.life,true,{priority:2,power:.93});
  kdMagicColumns(s,x,z,r,life,guard?3:2,.93,{delay:.10,priority:2});
 }
 lightBurst(point.x,point.y,point.z,p.hi.getHex(),(night?5:heavy?15:10)*(p.basic?.6:1),night?.12:.26);
 const mode=kdMagicClipName(s).slice(9),move=typeof KD_MAGIC_MOVES!=='undefined'?KD_MAGIC_MOVES[mode]:null;
 if(move?.plant&&typeof later==='function'){
  const action=caster?.an?.cur;
  later(kdMagicRelease(s,move.hit),()=>{if(!caster||caster.an.cur!==action||dead)return;
   const h=caster.kdMageStaff?.holder,rig=caster.kdMageStaff;
   const at=h&&rig?h.localToWorld(rig.inner.userData.axis.clone().normalize().multiplyScalar(-(rig.inner.userData.len-rig.inner.userData.bladeEnd))):new THREE.Vector3(P.x-.3,P.y,P.z+.4);
   const gy=gY(at.x,at.z);
   if(!night)kdMagicColumns(s,at.x,at.z,.85,.55,1,.88,{priority:2});
   kdSkillParticles(s,at.x,gy+.08,at.z,night?8:18,night?.35:.75,.50,'burst',0,{priority:2});
   kdImpactKick(night?'hit':'cast');if(typeof playSnd==='function')playSnd('stonehit',at.x,at.z,night?.15:.30,1.03);
  });
 }
}
let KD_ICE_SHARD_GEO=null;
function kdIceShatter(s,x,z,p){
 KD_ICE_SHARD_GEO??=new THREE.ConeGeometry(.105,.48,5);
 const y=gY(x,z)+.55,n=VQ()<.6?4:7;
 for(let i=0;i<n;i++){const a=i*2.399963,dx=Math.cos(a),dz=Math.sin(a),v=.65+(i%3)*.17,m=new THREE.Mesh(KD_ICE_SHARD_GEO,new THREE.MeshBasicMaterial({color:i%2?p.hi:p.core,transparent:true,opacity:.9,depthWrite:false,toneMapped:false}));m.name='kd_ice_fragment';
  m.position.set(x,y,z);m.rotation.set(.65,a,.40);kdFxAdd(m,.48,false,(o,t)=>{o.position.set(x+dx*v*t,y+.80*t-.66*t*t,z+dz*v*t);o.rotation.x=.65+t*1.4;o.scale.setScalar((.8+.10*(i%3))*Math.min(1,p.scale)*(1-.68*t));o.material.opacity=.90*(1-t*t)}, {priority:1})}
}
function kdMagicImpact(s,x,z,r=2.2,power=1){
 const p=kdMagicProfile(s),rad=kdFxClamp(r*p.scale,.9,10),heavy=power>=1.2,life=(heavy?1.24:.94)*p.life,y=gY(x,z),high=p.mode==='holy'||p.mode==='storm';
 if(P.cls==='spi'&&(s.id==='ilahidarbe'||s.id==='ruhmizrak'))return kdMoonImpact(s,p,x,y,z);
 kdSkillField(s,x,z,rad,life,false,{priority:1,power:.92});
 kdMagicColumns(s,x,z,Math.min(rad,5),life,heavy?5+p.rank*.5:3,heavy?1.16:.92,{priority:1});
 kdSkillParticles(s,x,y+.12,z,heavy?58:36,Math.min(rad,2.8),life,p.mode==='void'?'inward':'burst',0,{priority:1,size:1.25});
 kdMagicOrb(s,new THREE.Vector3(x,y+(high?1.65:.8),z),(heavy?3.45:2.25)*Math.min(1.45,rad*.70),life*.82,null,{priority:1});
 if(heavy||p.rank>=2)kdMagicCrown(s,new THREE.Vector3(x,y+.65,z),Math.min(rad*.85,3.4),life,null,{delay:.08,priority:1});
 if(s.id==='buzmizrak'&&P.cls==='mag')kdIceShatter(s,x,z,p);
 lightBurst(x,y+.9,z,p.hi.getHex(),(heavy?24:15)*(p.basic?.6:1),.25);
}
{const old=kdSkillCastVfx;kdSkillCastVfx=function(s){return kdMagicClass(P.cls)?kdMagicCast(s):old(s)}}
{const old=kdSkillImpactVfx;kdSkillImpactVfx=function(s,x,z,r,power){return kdMagicClass(P.cls)?kdMagicImpact(s,x,z,r,power):old(s,x,z,r,power)}}
// Faceted lance: model is behind the collision tip. The projectile pool owns
// the mesh and reuses it; no growing geometry per cast.
let KD_ICE_LANCE_GEO=null,KD_ICE_LANCE_SHELL=null;
function kdIceLance(p,m){
 if(!KD_ICE_LANCE_GEO){KD_ICE_LANCE_GEO=new THREE.ConeGeometry(.135,1.24,6);KD_ICE_LANCE_GEO.rotateX(Math.PI/2);KD_ICE_LANCE_GEO.translate(0,0,-.62);
  KD_ICE_LANCE_SHELL=new THREE.ConeGeometry(.24,.91,5);KD_ICE_LANCE_SHELL.rotateX(Math.PI/2);KD_ICE_LANCE_SHELL.translate(0,0,-.82)}
 if(!p.ice){p.ice=new THREE.Group();p.ice.name='kd_ice_lance';
  const core=new THREE.Mesh(KD_ICE_LANCE_GEO,new THREE.MeshBasicMaterial({color:0xe8faff,toneMapped:false}));
  const shell=new THREE.Mesh(KD_ICE_LANCE_SHELL,new THREE.MeshBasicMaterial({color:0x79c9ff,transparent:true,opacity:.48,depthWrite:false,toneMapped:false}));p.ice.add(core,shell);p.g.add(p.ice)}
 p.ice.children[0].material.color.copy(m.core);p.ice.children[1].material.color.copy(m.hi);
 p.ice.scale.setScalar(Math.min(1.45,m.scale));p.ice.visible=true;p.m.visible=false;p.tail.material.opacity=.62;
}
function kdMagicShoot(s,...args){
 shoot(...args);if(!kdMagicClass(P.cls))return;
 const p=PJ[PJ.length-1];if(!p)return;const m=kdMagicProfile(s);p.kdMagic=m;
 p.m.scale.setScalar((m.mode==='frost'?1.20:1.55)*m.scale);p.m.material.color.copy(m.hi);p.tail.material.color.copy(m.base);p.tail.material.opacity=.88;
 if(s.id==='buzmizrak')kdIceLance(p,m);
 if(P.cls==='spi'&&s.id==='ruhmizrak'&&p.spd>0&&p.pos.distanceToSquared(p.to)>1e-8){
  p.m.scale.setScalar(.65*m.scale);p.tail.material.opacity=.33;
  kdMoonWind(p,m,p.to.clone().sub(p.pos))
 }
 const d=p.to.clone().sub(p.pos);if(d.lengthSq()>1e-8)kdAimProjectile(p,d.normalize());
}
// Give lightning/judgement a visible charged core and two short branches,
// retaining the existing hit detection and link targets.
{const old=kdSkillLink;kdSkillLink=function(s,a,b,life=.38,thick=.065){
 if(!kdMagicClass(P.cls)||!a.every(Number.isFinite)||!b.every(Number.isFinite))return old(s,a,b,life,thick);
 // İlahi Darbe uses only the target fire burst.
 if(P.cls==='spi'&&s.id==='ilahidarbe')return;
 const p=kdMagicProfile(s),result=old(s,a,b,life,Math.max(thick,p.mode==='holy'?.16:.105)*p.scale);
 if(p.mode==='storm'||p.mode==='void'||p.mode==='holy'){
  const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),dist=A.distanceTo(B);
  if(dist>1.2&&VQ()>.48){const n=p.rank>=2?2:1;for(let i=0;i<n;i++){const f=.35+i*.23,m=A.clone().lerp(B,f),side=new THREE.Vector3(B.z-A.z,0,A.x-B.x).normalize().multiplyScalar((i%2?-1:1)*Math.min(.9,dist*.12));m.add(side);old({...s,col:p.hi.getHex()},A.clone().lerp(B,f-.17).toArray(),m.toArray(),life*.72,thick*.57)}}
  kdMagicOrb(s,B,1.75*p.scale,.58,null,{priority:1});
 }
 return result;
}}

// Kutsama halesi: gövdeyi saran mavi kabuk, kısa mavi ışıklar,
// ayak çevresindeki ışık ve süzülen kıvılcımlar. Dört çizim, oyuncuyu izler.
const KD_BLESS_RAY_VS='attribute float aSeed;varying vec2 vUv;varying float vS;uniform float uTime;void main(){vUv=uv;vS=aSeed;vec3 p=position;float g=.80+.20*sin(uTime*2.3+aSeed*37.);p.y=.35+(p.y-.35)*mix(1.,g,uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}';
const KD_BLESS_RAY_FS=`
 varying vec2 vUv;varying float vS;uniform float uTime,uFade;uniform vec3 uTint;
 void main(){float x=abs(vUv.x*2.-1.),y=vUv.y;float w=mix(.95,.08,y);
 float body=1.-smoothstep(w*.25,w,x),core=1.-smoothstep(0.,w*.34,x);
 float ends=smoothstep(0.,.16,y)*(1.-smoothstep(.55,1.,y));
 float tw=.55+.45*sin(uTime*(2.1+vS*1.7)+vS*41.);float run=exp(-pow((y-fract(uTime*.55+vS*3.))/.16,2.));
 vec3 deep=uTint*vec3(.42,.58,1.15);
 vec3 c=mix(deep,mix(uTint,vec3(1.),.62),core*(.55+.45*run));
 gl_FragColor=vec4(c,(body*.55+core*.45)*ends*(.45+.55*tw+.35*run)*uFade*.92);}
`;
// Kutsama • Sabit mavi kabuk kenarlarda belirginleşir, yüzün önünde saydam kalır.
const KD_BLESS_VS=`
 varying vec3 vN,vEye;varying vec2 vUv;
 void main(){
  vec4 eye=modelViewMatrix*vec4(position,1.);
  vN=normalMatrix*normal;vEye=-eye.xyz;vUv=uv;
  gl_Position=projectionMatrix*eye;
 }`;
const KD_BLESSING_FS=`
 varying vec3 vN,vEye;varying vec2 vUv;uniform float uTime,uFade;
 void main(){
  float edge=1.-abs(dot(normalize(vN),normalize(vEye)));
  float a=vUv.x*6.283185,y=vUv.y,t=uTime;
  float w=sin(a*11.+y*9.-t*1.3+sin(y*21.+a*3.-t*2.));
  float ripples=.5+.5*sin(y*31.-t*3.5+w*1.4+a*4.);
  float rim=pow(max(0.,edge),2.1);
  float streak=pow(max(0.,w),6.)*smoothstep(.1,.68,edge)*smoothstep(.0,.21,min(y,1.-y));
  vec3 col=mix(vec3(.025,.14,.92),vec3(.13,.8,1.),streak*.68+rim*.26);
  gl_FragColor=vec4(col,uFade*(.028+rim*(.25+.27*ripples)+streak*.46));
 }`;
const KD_BLESS_FLOOR_FS=`
 varying vec2 vUv;uniform float uTime,uFade;
 void main(){
  vec2 p=vUv*2.-1.;float d=length(p),a=atan(p.y,p.x);
  float f=.6+.4*sin(3.*a-uTime*1.5);
  float glow=exp(-abs(d-.63)*7.)*.29;
  float line=exp(-abs(d-.69)*49.)*f;
  gl_FragColor=vec4(vec3(.08,.45,1.),uFade*(glow+line*.65)*(1.-smoothstep(.84,1.,d)));
 }`;
const KD_BLESS_DOT_VS='attribute vec3 aP;varying float vA;uniform float uTime;void main(){float k=fract(uTime*aP.z+aP.x);float a=aP.x*51.+uTime*(aP.y-.5)*1.6,r=.97*sqrt(max(.0,1.-pow(abs(k*2.-1.),2.)))+.05*sin(uTime*1.7+aP.x*30.);vA=smoothstep(0.,.15,k)*(1.-smoothstep(.6,1.,k));vec4 m=modelViewMatrix*vec4(cos(a)*r,.05+k*2.49,sin(a)*r,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp((14.+22.*aP.y)/max(1.,-m.z)*2.6,2.,26.);}';
const KD_BLESS_DOT_FS='varying float vA;uniform float uFade;uniform vec3 uTint;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);float s=exp(-r*r*7.)+.75*exp(-abs(p.x)*13.-abs(p.y)*3.2)+.75*exp(-abs(p.y)*13.-abs(p.x)*3.2);if(r>1.)discard;gl_FragColor=vec4(mix(uTint,vec3(1.),exp(-r*r*12.)),s*vA*uFade);}';
let kdBlessingAura=null;
// Kutsama kademe kademe açılır: [ışık mızrakları, sis, yer halkası, kıvılcım]. Koruyucu kabuk her seviyede okunur.
function kdBlessLook(lv){
 const l=Math.max(1,Math.min(34,Number(lv)||1));
 if(l<16){const u=(l-1)/14;return [0,.70+.08*u,.10+.16*u,.50+.10*u]}
 if(l<25){const u=(l-16)/8;return [.30+.12*u,.79+.07*u,.46+.10*u,.61+.10*u]}
 if(l<34){const u=(l-25)/8;return [.44+.13*u,.88+.10*u,.72+.08*u,.74+.16*u]}
 return [1,1,1,1];
}
function kdBlessRays(n=12){
 const pos=[],uv=[],seed=[],idx=[];
 for(let i=0;i<n;i++){const s=(Math.sin(i*78.233)*43758.5453)%1,q=Math.abs(s),a=i/n*Math.PI*2+q*.10,dx=Math.cos(a),dz=Math.sin(a),r0=.83,h=.32+.42*q,w=.04+.04*q;
  for(const cross of [0,1]){const sx=cross?dx:-dz,sz=cross?dz:dx,b=pos.length/3;
   for(let j=0;j<=6;j++){const y=j/6,r=r0+.11*y;for(const e of [-1,1]){pos.push(dx*r+sx*w*e,.35+h*y,dz*r+sz*w*e);uv.push((e+1)/2,y);seed.push(q)}if(j<6){const k=b+j*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('aSeed',new THREE.Float32BufferAttribute(seed,1));g.setIndex(idx);return g}
function kdCreateBlessingAura(){
 const group=new THREE.Group();group.name='kd_lunar_blessing';group.userData.age=0;
 const mat=(fs,vs=KD_FX_VS)=>new THREE.ShaderMaterial({uniforms:{uTime:{value:0},uFade:{value:0},uTint:{value:new THREE.Color(0x83caff)}},vertexShader:vs,fragmentShader:fs,side:THREE.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending});
 const rays=new THREE.Mesh(kdBlessRays(),mat(KD_BLESS_RAY_FS,KD_BLESS_RAY_VS));rays.renderOrder=6;
 const shell=new THREE.Mesh(new THREE.SphereGeometry(1,36,24),mat(KD_BLESSING_FS,KD_BLESS_VS));
 shell.material.side=THREE.FrontSide;shell.scale.set(1.01,1.36,1.01);shell.position.y=1.22;shell.renderOrder=5;
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(2.55,2.55),mat(KD_BLESS_FLOOR_FS));ground.rotation.x=-Math.PI/2;ground.position.y=.12;ground.renderOrder=4;
 const g=new THREE.BufferGeometry(),n=16,p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(i*.61803)%1;p[i*3+1]=(i*.41421)%1;p[i*3+2]=.16+.17*((i*.73205)%1)}
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('aP',new THREE.BufferAttribute(p,3));
 const dots=new THREE.Points(g,mat(KD_BLESS_DOT_FS,KD_BLESS_DOT_VS));dots.renderOrder=7;
 for(const o of [rays,shell,ground,dots]){o.frustumCulled=false;group.add(o)}
 scene.add(group);return group;
}
function kdTickBlessing(dt){
 const b=P.fx?.ayBlessing,valid=b?.t>0&&b.cls==='spi'&&!dead;
 if(!valid||!me?.obj){
  if(kdBlessingAura){scene.remove(kdBlessingAura);for(const o of kdBlessingAura.children){o.geometry.dispose();o.material.dispose()}kdBlessingAura=null}
  if(b&&(dead||b.cls!=='spi')){delete P.fx.ayBlessing;calc()}
  return
 }
 if(!kdBlessingAura)kdBlessingAura=kdCreateBlessingAura();
 const g=kdBlessingAura;g.userData.age+=Math.max(0,dt);const t=g.userData.age,fade=Math.min(1,t/.18,b.t/.4),look=kdBlessLook(b.lv);
 me.obj.getWorldPosition(g.position);if(typeof kdGroundTilt==='function')kdGroundTilt(g.children[2],g.position.x,g.position.z);
 for(const o of g.children){const u=o.material.uniforms;u.uTime.value=t;u.uFade.value=fade*look[g.children.indexOf(o)];u.uTint.value.setHex(0x42baff);o.visible=look[g.children.indexOf(o)]>.01}
}

// Tek kükreme. Eğime uyarlanmış dış çizgi gerçek yarıçapta kalır.
const KD_AY_SHOCK=`
 varying vec2 vUv;uniform float uAge;
 void main(){
  float d=length(vUv*2.-1.);
  float front=.04+.94*(1.-pow(1.-uAge,3.));
  float wave=exp(-abs(d-front)*56.)*(1.-uAge);
  float ring=1.-smoothstep(.008,.023,abs(d-.979));
  gl_FragColor=vec4(vec3(1.,.18,.07),(.58*ring+.74*wave)*(1.-smoothstep(.53,1.,uAge)));
 }`;
function kdDragonRoarVfx(s,x,z,r){
 const p=kdMagicProfile(s),at=new THREE.Vector3(x,gY(x,z)+.04,z);
 const field=kdSkillField(s,x,z,r,.68,true,{priority:2});
 if(field){field.name='ay_sinir';field.material.fragmentShader=KD_AY_SHOCK}
 kdAySpirit(at,true,typeof face==='number'?face:0,p);
 kdAyFire(p,'kd_dragon_roar_crest',at,1.76,.95,3.72,.86,14,{priority:2});
 kdAySparks(s,p,at,36,2.15,.82,{priority:1});
 kdImpactKick(kdSkillRank(s.lv||1).shake);
}
