/* KOR DIYAR — original elemental/ritual visual language. Two caster classes
   share the bounded VFX pool, but every spell has a different silhouette.
   No VFX routine applies damage, moves enemies, consumes MP or queues attacks. */
const KD_MAGIC_MODES=Object.freeze({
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
const KD_MAGIC_IDS=new Set(['atesfirt','buzmizrak','yildirim','meteor','ruhpatl','golgezincir','karakure','bosluk','ilahidarbe','ruhmizrak','kutsal','yargi','ejderalev','ruhpence','kadimnefes','ejderfirt','aykutsama','ejderyankisi','golgepence','alevdarbe','runhalka']);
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
function kdMagicAnimate(s,actor){
 let name=kdMagicClipName(s),a=actor?.an?.c?.acts?.[name];
 if(!a){name=kdMagicClipName({...s,id:null});a=actor?.an?.c?.acts?.[name]}
 if(!a)return false;
 const old=actor.an.lock,clip=a.getClip(),authored=Number.isFinite(clip.userData?.hit),duration=(authored?clip.duration:Math.max(.76,Math.min(1.18,old>0?old/.9:clip.duration)))*kdMagicTempo();
 actor.an.once(name,clip.duration/duration,.10);
 actor.an.lock=duration*.98;return true;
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
  float wave=sin(a*(5.+mod(uStyle,4.))+r*16.-t*9.+uStyle)*.5+.5;
  float wisps=pow(abs(sin(a*(7.+uStyle)-r*13.+t*8.)),8.)*exp(-pow((r-.53)/.34,2.));
  float shell=exp(-pow((r-.82-.035*sin(a*6.+t*10.))/.075,2.))*(.48+.52*wave);
  float haze=exp(-r*r*3.5)*.16,heart=exp(-r*r*17.)*.30;
  float orbit=exp(-pow((r-.58-.11*sin(a*(2.+mod(uStyle,3.))+t*7.))/.055,2.))*.18;
  float energy=haze+heart+shell*.58+wisps*.25+orbit;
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
function kdMoonImpact(s,p,x,y,z){
 const sun=s.id==='ilahidarbe',petals=VQ()<.6?5:8,o=new THREE.Vector3(x,y+.1,z);
 if(sun){
  // Split the descending shaft just above the target, then open lotus petals.
  kdMoonSilk(p,'darbe',o,.48,3,(j,t,w)=>{
   const a=j*2.0944+t*3.9,r=.09+Math.sin(t*Math.PI)*.68+w*.19;
   return [Math.cos(a)*r,6*(1-t),Math.sin(a)*r]
  },(m,k)=>{m.rotation.y=-k*1.8;m.scale.y=1-.87*smoothstepMagic(k)});
  kdSkillField(s,x,z,1.95,.65,false,{priority:1,power:.55})
 }
 kdMoonSilk(p,sun?'nilüfer':'yel',o,sun?.67:.42,sun?petals:2,(j,t,w)=>{
  const a=sun?2*Math.PI*j/petals+t*.56:j*Math.PI+t*3.05;
  const r=sun?.32+1.38*t+w*.16:1.05+w*.22;
  return [Math.cos(a)*r,sun?.1+1.2*t*t+w*.19:.12+t*1.54+w*.13,Math.sin(a)*r]
 },(m,k)=>{const q=.42+.68*smoothstepMagic(k/.53);m.scale.set(q,.52+.62*k,q);m.rotation.y=k*(sun?.45:2.75)},{priority:1});
 kdSkillParticles(s,x,y+.38,z,sun?16:9,sun?1.35:.85,.48,'burst',0,{priority:1,size:.78})
}
function kdMoonWind(p,m,d){
 const yaw=Math.atan2(d.x,d.z);
 kdMoonSilk(m,'yel_ucus',p.pos,p.to.distanceTo(p.pos)/p.spd,2,(j,t,w)=>{
  const u=2*t-1;
  return [1.12*u,(j?-.32:.32)*u+w*.12,-1.26*u*u-j*.54+w*.21]
 },o=>{o.rotation.y=yaw;o.position.copy(p.pos)},{priority:2,alive:()=>p.kdMagic===m&&!!p.g.parent})
}
// Only created after the buff is accepted. Blessing opens from the feet,
// the weapon aura closes around its moving grip. Neither persists on cancel.
function kdMoonRite(p,caster,focus,alive,ward){
 if(!caster?.obj||VQ()<=0)return;
 const anchor=()=>ward?caster.obj.getWorldPosition(new THREE.Vector3()):focus();
 const point=anchor();if(!point)return;
 kdMoonSilk(p,ward?'sedef':'hale',point,ward?.82:.56,2,(j,t,w)=>{
  const a=j*Math.PI+t*2.89,r=1+w*.10;
  return [r*Math.cos(a),.18*Math.sin(a*2)+w*.075,Math.sin(a)*r]
 },(o,k)=>{
  const q=anchor();if(q)o.position.copy(q);
  const f=smoothstepMagic(k),r=ward?.36+.88*f:.62-.53*f;
  o.position.y+=ward?.18+1.4*f:0;o.scale.setScalar(r);o.rotation.y=k*3;
  o.rotation.x=ward?0:.92
 },{priority:2,alive})
}

function kdFanCastVfx(s,caster,focus){
 const p=kdMagicProfile(s),l=KD_FAN_LIGHTS[s.id]||KD_FAN_LIGHTS.ilahidarbe,profile={...p,shape:l[3]},glow=p.hi.getHex();
 const point=focus()||new THREE.Vector3(P.x,P.y+1.25,P.z),action=caster?.an.cur,holder=caster?.kdFan?.holder,release=kdMagicRelease(s,.38);
 const life=Math.min(2.35,Math.max(.76,release+.32)),r=Math.min(2.15,l[4]*.43*p.scale);
 const alive=()=>(caster?.kdPeer||!dead&&caster===me)&&caster?.an.cur===action&&(!holder||holder.parent&&caster.kdFan?.holder===holder);
 // Ay Halesi is a timed weapon buff. Its actual socket halo takes
 // over immediately, rather than drawing a second large cast orb.
 if(s.t==='weaponAura'&&holder?.kdFanLight&&typeof tickWeaponAura==='function'){
  tickWeaponAura(0);kdMoonRite(p,caster,focus,alive,false);
  kdSkillParticles({...s,col:glow},point.x,point.y,point.z,16,.25,.65,'rise',0,{priority:2,size:.78,alive});
  return
 }
 if(s.id==='aykutsama'&&s.t==='blessing'&&caster?.kdFan?.raised){kdBellPearlStart(caster);kdMoonRite(p,caster,focus,alive,true);return}
 if(typeof kdFanSetCastGlow==='function')kdFanSetCastGlow(caster,glow);
 const faint=s.t==='blessing'&&p.basic;
 const orb=new THREE.Mesh(KD_MAGIC_ORB_GEO,kdMagicMat(profile,KD_FAN_LIGHT_FS,.94*p.power*(faint?.45:1)));orb.name='kd_fan_light_'+(s.id||'light');orb.position.copy(point);orb.renderOrder=8;
 kdFxAdd(orb,life,false,(o,t)=>{const g=focus();if(g)o.position.copy(g);if(typeof camera!=='undefined')o.quaternion.copy(camera.quaternion);const size=r*(.52+.48*smoothstepMagic(t/.32))*(1+.045*Math.sin(t*19));o.scale.setScalar(size);}, {priority:2,alive});
 // Cropped, thin orbit on rituals and high tiers, always at the same palm.
 if(!faint&&([2,3,7,8,9,10].includes(l[3])||p.rank>=2))kdMagicCrown(s,point,r*.39,life*.93,focus,{priority:2,power:.55,alive});
 kdSkillParticles({...s,col:glow},point.x,point.y,point.z,faint?5:10+3*(l[3]%3)+p.rank*8,.22,Math.min(life,.62),'rise',0,{priority:2,size:.72,alive});
 if(typeof later==='function')later(release,()=>{if(!alive())return;const g=focus();if(!g)return;kdSkillParticles({...s,col:glow},g.x,g.y,g.z,18,.42,.47,'burst',0,{priority:2,size:.82});lightBurst(g.x,g.y,g.z,glow,(7+4*p.rank)*(p.basic?.6:1),.16);if(s.t!=='blessing')kdImpactKick('hit')});
}
function kdMagicCast(s){
 const p=kdMagicProfile(s),caster=typeof me!=='undefined'?me:null,holder=typeof wHold!=='undefined'?wHold:null,palm=P.cls==='mag'&&['karakure','golgepence','alevdarbe','runhalka'].includes(s.id),focus=()=>palm&&typeof kdRigBone==='function'?(kdKaraPalm(caster)||kdMagicFocus(caster,holder)):kdMagicFocus(caster,holder,P.cls==='spi'&&s.t==='weaponAura');
 if(caster)kdMagicAnimate(s,caster);kdRankCastAccent(s);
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
 // İlahi Darbe draws the descending strands in the impact pass.
 if(P.cls==='spi'&&s.id==='ilahidarbe')return;
 const p=kdMagicProfile(s),result=old(s,a,b,life,Math.max(thick,p.mode==='holy'?.16:.105)*p.scale);
 if(p.mode==='storm'||p.mode==='void'||p.mode==='holy'){
  const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),dist=A.distanceTo(B);
  if(dist>1.2&&VQ()>.48){const n=p.rank>=2?2:1;for(let i=0;i<n;i++){const f=.35+i*.23,m=A.clone().lerp(B,f),side=new THREE.Vector3(B.z-A.z,0,A.x-B.x).normalize().multiplyScalar((i%2?-1:1)*Math.min(.9,dist*.12));m.add(side);old({...s,col:p.hi.getHex()},A.clone().lerp(B,f-.17).toArray(),m.toArray(),life*.72,thick*.57)}}
  kdMagicOrb(s,B,1.75*p.scale,.58,null,{priority:1});
 }
 return result;
}}

// Kutsama halesi: yerden dışa doğru yükselen ışık mızrakları, altın ışık sütunu,
// dönen kuyruklu yer halkası ve süzülen kıvılcımlar. Dört çizim, oyuncuyu izler.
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
const KD_BLESSING_FS=`
 varying vec2 vUv;uniform float uTime,uFade;uniform vec3 uTint;
 void main(){float a=vUv.x*6.28318,y=vUv.y;
 float v=.5+.5*sin(a*5.+y*4.-uTime*1.1);float w=.5+.5*sin(a*11.-y*7.+uTime*1.7);
 float mist=pow(1.-y,1.7)*smoothstep(0.,.05,y)*(.45+.35*v+.20*w);
 vec3 gold=vec3(1.,.90,.46),green=vec3(.72,.95,.50);
 gl_FragColor=vec4(mix(gold,green,y*.8+.2*v),mist*uFade*.30);}
`;
const KD_BLESS_FLOOR_FS=`
 varying vec2 vUv;uniform float uFade,uTime;uniform vec3 uTint;
 void main(){vec2 p=vUv*2.-1.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x);
 float s=0.;for(int i=0;i<2;i++){float k=fract((a+uTime*(i==0?1.5:-.9))/6.28318+float(i)*.5);float rr=(i==0?.80:.62)+.05*(1.-k);float tail=pow(k,2.2);s+=exp(-pow((r-rr)/(.012+.040*tail),2.))*tail;}
 float rim=exp(-pow((r-.72)/.012,2.))*.35;
 float rays=pow(max(0.,cos(a*9.)),10.)*exp(-pow((r-.86)/.13,2.))*.5;
 float glow=exp(-r*r*3.2)*.34;
 vec3 gold=vec3(1.,.86,.44);vec3 c=mix(gold,uTint,rays/(rays+s+glow+.01)*.9);
 gl_FragColor=vec4(mix(c,vec3(1.),clamp(s*.5,0.,.6)),min(.85,(s*.85+rim+rays+glow)*uFade));}
`;
const KD_BLESS_DOT_VS='attribute vec3 aP;varying float vA;uniform float uTime;void main(){float k=fract(uTime*aP.z+aP.x);float a=aP.x*51.+uTime*(aP.y-.5)*1.6,r=.55+.62*aP.y+.10*sin(uTime*1.7+aP.x*30.);vA=smoothstep(0.,.15,k)*(1.-smoothstep(.6,1.,k));vec4 m=modelViewMatrix*vec4(cos(a)*r,.12+k*2.55,sin(a)*r,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp((26.+34.*aP.y)/max(1.,-m.z)*2.6,2.,26.);}';
const KD_BLESS_DOT_FS='varying float vA;uniform float uFade;uniform vec3 uTint;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);float s=exp(-r*r*7.)+.75*exp(-abs(p.x)*13.-abs(p.y)*3.2)+.75*exp(-abs(p.y)*13.-abs(p.x)*3.2);if(r>1.)discard;gl_FragColor=vec4(mix(uTint,vec3(1.),exp(-r*r*12.)),s*vA*uFade);}';
let kdBlessingAura=null;
// Kutsama kademe kademe açılır: [ışık mızrakları, sis, yer halkası, kıvılcım]. 1. seviyede yalnızca hafif bir halka görünür.
function kdBlessLook(lv){
 const l=Math.max(1,Math.min(34,Number(lv)||1));
 if(l<16){const u=(l-1)/14;return [0,.05+.13*u,.10+.16*u,.10+.22*u]}
 if(l<25){const u=(l-16)/8;return [.26+.14*u,.40+.12*u,.46+.10*u,.55+.10*u]}
 if(l<34){const u=(l-25)/8;return [.58+.14*u,.68+.08*u,.72+.08*u,.80+.08*u]}
 return [1,1,1,1];
}
function kdBlessRays(n=18){
 const pos=[],uv=[],seed=[],idx=[];
 for(let i=0;i<n;i++){const s=(Math.sin(i*78.233)*43758.5453)%1,q=Math.abs(s),a=i/n*Math.PI*2+q*.10,dx=Math.cos(a),dz=Math.sin(a),r0=.90,out=.46+.16*q,h=(i%2?1.55:2.15)+.30*q,w=(i%2?.060:.085)+.02*q;
  for(const cross of [0,1]){const sx=cross?dx:-dz,sz=cross?dz:dx,b=pos.length/3;
   for(let j=0;j<=6;j++){const y=j/6,r=r0+out*y*(.55+.45*y);for(const e of [-1,1]){pos.push(dx*r+sx*w*e,.35+h*y,dz*r+sz*w*e);uv.push((e+1)/2,y);seed.push(q)}if(j<6){const k=b+j*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('aSeed',new THREE.Float32BufferAttribute(seed,1));g.setIndex(idx);return g}
function kdCreateBlessingAura(){
 const group=new THREE.Group();group.name='kd_lunar_blessing';group.userData.age=0;
 const mat=(fs,vs=KD_FX_VS)=>new THREE.ShaderMaterial({uniforms:{uTime:{value:0},uFade:{value:0},uTint:{value:new THREE.Color(0x83caff)}},vertexShader:vs,fragmentShader:fs,side:THREE.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending});
 const rays=new THREE.Mesh(kdBlessRays(),mat(KD_BLESS_RAY_FS,KD_BLESS_RAY_VS));rays.renderOrder=6;
 const shell=new THREE.Mesh(new THREE.CylinderGeometry(1.06,.86,1.9,40,1,true),mat(KD_BLESSING_FS));shell.position.y=.97;shell.renderOrder=5;
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(3.3,3.3),mat(KD_BLESS_FLOOR_FS));ground.rotation.x=-Math.PI/2;ground.position.y=.12;ground.renderOrder=4;
 const g=new THREE.BufferGeometry(),n=26,p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(i*.61803)%1;p[i*3+1]=(i*.41421)%1;p[i*3+2]=.16+.17*((i*.73205)%1)}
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
 const g=kdBlessingAura;g.userData.age+=Math.max(0,dt);const t=g.userData.age,fade=Math.min(1,t/.5,b.t/.6),look=kdBlessLook(b.lv);
 me.obj.getWorldPosition(g.position);if(typeof kdGroundTilt==='function')kdGroundTilt(g.children[2],g.position.x,g.position.z);
 for(const o of g.children){const u=o.material.uniforms;u.uTime.value=t;u.uFade.value=fade*look[g.children.indexOf(o)];u.uTint.value.setHex(b.col??0x83caff);o.visible=look[g.children.indexOf(o)]>.01}
}

// A gold-and-jade spectral dragon motif rises in an expanding spiral.
// A tapered body and two crest ribbons are one bounded transient mesh.
function kdDragonRoarVfx(s,x,z,r){
 const p=kdMagicProfile(s),q=VQ(),steps=q<.6?32:64,pos=[],uv=[],idx=[],y=gY(x,z);
 const profile=p;
 function strip(n,point){const start=pos.length/3;for(let i=0;i<=n;i++){const t=i/n;for(const side of [-1,1]){pos.push(...point(t,side));uv.push(t,(side+1)/2)}if(i<n){const a=start+i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}}
 const radius=Math.min(4.0,r*.54)*(p.basic?.72:1);
 strip(steps,(t,side)=>{const a=-Math.PI*.60+t*Math.PI*2.55,rad=radius*(.22+.78*t),w=(.05+.38*Math.sin(Math.PI*t)+.23*Math.pow(t,7));return [Math.cos(a)*(rad+side*w),.20+2.9*t+side*w*.60,Math.sin(a)*(rad+side*w)]});
 // Twin stylized crest ribbons at the rising head, distinct from a
 // generic circle. No borrowed meshes or art.
 for(const sign of [-1,1])strip(14,(t,side)=>{const a=Math.PI*1.95+sign*t*.38,rad=radius*(1+.18*t),w=.19*(1-t);return [Math.cos(a)*(rad+side*w),3.10+t*.79+side*w*.48,Math.sin(a)*(rad+side*w)]});
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);
 const m=new THREE.Mesh(geo,kdMagicMat(profile,KD_MOON_SILK_FS,1));m.name='kd_dragon_roar_crest';m.position.set(x,y,z);m.renderOrder=6;
 kdFxAdd(m,1.38*p.life,true,(o,t)=>{o.rotation.y=t*1.20;const k=.52+.56*smoothstepMagic(t/.40);o.scale.set(k,(.70+.30*smoothstepMagic(t/.32))*(p.basic?.74:1),k)},{priority:2});
 const gold={...s,col:p.hi.getHex()},jade={...s,col:p.base.getHex()};
 kdSkillField(gold,x,z,r,1.05,true,{priority:2,power:.66});
 // A second, shorter wake follows the crest. Keep the ground marker at the real radius.
 for(const sign of [-1,1])kdMoonSilk(p,'ejder',m.position,sign>0?.86:1.02,1,(_,t,w)=>{
  const a=sign*1.57+t*3.85,rad=radius*(.38+t*.54)+w*.21;
  return [Math.cos(a)*rad,.14+t*t*1.95+w*.28,Math.sin(a)*rad]
 },(o,k)=>{o.rotation.y=k*1.8;o.scale.setScalar(.54+.52*smoothstepMagic(k/.56))},{priority:1});
 kdSkillParticles(jade,x,y+.65,z,22,r*.42,.68,'burst',0,{priority:1,size:.87});
 kdImpactKick(kdSkillRank(s.lv||1).shake);
}
