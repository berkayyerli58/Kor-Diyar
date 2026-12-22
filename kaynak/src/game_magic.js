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
const KD_MAGIC_TEMPO=1.30;
function kdMagicTempo(c=P.cls){return c==='spi'?1.68:KD_MAGIC_TEMPO}
const KD_MAGIC_IDS=new Set(['atesfirt','buzmizrak','yildirim','meteor','ruhpatl','golgezincir','karakure','bosluk','ilahidarbe','ruhmizrak','kutsal','yargi','ejderalev','ruhpence','kadimnefes','ejderfirt','aykutsama','ejderyankisi']);
function kdMagicClipName(s,c=P.cls){
 if(s.t==='weaponAura'&&s.id==='weapon_aura')return 'kd_magic_'+(c==='spi'?'goldspirit':'nightfire');
 if(KD_MAGIC_IDS.has(s.id))return 'kd_magic_'+s.id;
 return 'kd_magic_'+(['weaponAura','buff','heal'].includes(s.t)?'guard':['zone','meteor','implode','holy','judge','nova','ground','drain'].includes(s.t)?'area':['breath','orb'].includes(s.t)?'channel':'bolt');
}
function kdMagicRelease(s,fallback,c=P.cls){
 if(s.t==='dragonRoar')return 0;
 if(!kdMagicClass(c))return fallback*(c==='war'?1.16:1);
 const id=kdMagicClipName(s,c).slice(9),m=c==='spi'&&typeof KD_FAN_MOVES!=='undefined'?KD_FAN_MOVES[id]:typeof KD_MAGIC_MOVES!=='undefined'?KD_MAGIC_MOVES[id]:null;
 return (m?.hit??fallback)*kdMagicTempo(c);
}
function kdMagicProfile(s,c=P.cls){
 let mode=KD_MAGIC_MODES[s.t]||'holy';
 if(s.id==='golgezincir'||s.id==='karakure'||s.style==='void')mode='void';
 if(s.id==='kadimnefes'||s.id==='ejderfirt'||s.id==='ruhpence'||s.id==='ejderalev')mode='dragon';
 if(s.style==='ice'||s.id==='buzmizrak')mode='frost';
 if(s.style==='storm'||s.id==='yildirim')mode='storm';
 if(c==='spi'&&mode==='ember'&&s.t!=='meteor')mode='holy';
 if(mode==='aura'&&c==='spi')mode='holy';
 const tier=kdEffectRank(s),rank=tier.index;
 const colors=KD_MAGIC_COLS[mode],base=new THREE.Color(Number.isFinite(s.lv)?tier.base:colors[0]),hi=new THREE.Color(Number.isFinite(s.lv)?tier.hi:colors[1]),core=new THREE.Color(Number.isFinite(s.lv)?tier.core:colors[2]);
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
function kdMagicCrown(s,point,r,life=1.0,follow=null,opts={}){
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
 actor.an.once(name,clip.duration/duration,.16);
 actor.an.lock=duration*.98;return true;
}
// Dry, short CC0 human attack recordings. One grunt per accepted cast,
// timed to the physical effort instead of playing again on every damage tick.
function kdCastVoice(s){
 if(!['war','mag','spi'].includes(P.cls)||typeof playSnd!=='function'||typeof later!=='function')return;
 const c=P.cls,actor=me;
 const hit=kdMagicRelease(s,s.t==='weaponAura'?.36:s.t==='execute'?.34:.30,c),delay=Math.max(.08,hit-.14);
 // Only dry exertion/breath, no shout or cartoonish pitch shifting.
 const cat=c==='spi'?'effort_high':'effort_low',rate=c==='war'?.97:1,vol=s.t==='weaponAura'?.30:.38;
 later(delay,()=>{if(dead||P.cls!==c||me!==actor)return;playSnd(cat,undefined,undefined,vol,rate)});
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
function kdFanCastVfx(s,caster,focus){
 const p=kdMagicProfile(s),l=KD_FAN_LIGHTS[s.id]||KD_FAN_LIGHTS.ilahidarbe,profile={...p,shape:l[3]},glow=p.hi.getHex();
 const point=focus()||new THREE.Vector3(P.x,P.y+1.25,P.z),action=caster?.an.cur,holder=caster?.kdFan?.holder,release=kdMagicRelease(s,.38);
 const life=Math.min(2.35,Math.max(.76,release+.32)),r=Math.min(2.15,l[4]*.43*p.scale);
 const alive=()=>(caster?.kdPeer||!dead&&caster===me)&&caster?.an.cur===action&&(!holder||holder.parent&&caster.kdFan?.holder===holder);
 // Ay Halesi is a timed weapon buff. Its actual socket halo takes
 // over immediately, rather than drawing a second large cast orb.
 if(s.t==='weaponAura'&&holder?.kdFanLight&&typeof tickWeaponAura==='function'){
  tickWeaponAura(0);
  kdSkillParticles({...s,col:glow},point.x,point.y,point.z,16,.25,.65,'rise',0,{priority:2,size:.78,alive});
  return
 }
 if(typeof kdFanSetCastGlow==='function')kdFanSetCastGlow(caster,glow);
 const orb=new THREE.Mesh(KD_MAGIC_ORB_GEO,kdMagicMat(profile,KD_FAN_LIGHT_FS,.94*p.power));orb.name='kd_fan_light_'+(s.id||'light');orb.position.copy(point);orb.renderOrder=8;
 kdFxAdd(orb,life,false,(o,t)=>{const g=focus();if(g)o.position.copy(g);if(typeof camera!=='undefined')o.quaternion.copy(camera.quaternion);const size=r*(.52+.48*smoothstepMagic(t/.32))*(1+.045*Math.sin(t*19));o.scale.setScalar(size);}, {priority:2,alive});
 // Cropped, thin orbit on rituals and high tiers, always at the same palm.
 if([2,3,7,8,9,10].includes(l[3])||p.rank>=2)kdMagicCrown(s,point,r*.39,life*.93,focus,{priority:2,power:.55,alive});
 kdSkillParticles({...s,col:glow},point.x,point.y,point.z,10+3*(l[3]%3)+p.rank*8,.22,Math.min(life,.62),'rise',0,{priority:2,size:.72,alive});
 if(typeof later==='function')later(release,()=>{if(!alive())return;const g=focus();if(!g)return;kdSkillParticles({...s,col:glow},g.x,g.y,g.z,18,.42,.47,'burst',0,{priority:2,size:.82});lightBurst(g.x,g.y,g.z,glow,(7+4*p.rank)*(p.basic?.6:1),.16);if(s.t!=='blessing')kdImpactKick('hit')});
}
function kdMagicCast(s){
 const p=kdMagicProfile(s),caster=typeof me!=='undefined'?me:null,holder=typeof wHold!=='undefined'?wHold:null,focus=()=>kdMagicFocus(caster,holder,P.cls==='spi'&&s.t==='weaponAura');
 if(caster)kdMagicAnimate(s,caster);kdRankCastAccent(s);
 if(P.cls==='spi'){kdFanCastVfx(s,caster,focus);return}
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
function kdMagicImpact(s,x,z,r=2.2,power=1){
 const p=kdMagicProfile(s),rad=kdFxClamp(r*p.scale,.9,10),heavy=power>=1.2,life=(heavy?1.24:.94)*p.life,y=gY(x,z),high=p.mode==='holy'||p.mode==='storm';
 kdSkillField(s,x,z,rad,life,false,{priority:1,power:.92});
 kdMagicColumns(s,x,z,Math.min(rad,5),life,heavy?5+p.rank*.5:3,heavy?1.16:.92,{priority:1});
 kdSkillParticles(s,x,y+.12,z,heavy?58:36,Math.min(rad,2.8),life,p.mode==='void'?'inward':'burst',0,{priority:1,size:1.25});
 kdMagicOrb(s,new THREE.Vector3(x,y+(high?1.65:.8),z),(heavy?3.45:2.25)*Math.min(1.45,rad*.70),life*.82,null,{priority:1});
 if(heavy||p.rank>=2)kdMagicCrown(s,new THREE.Vector3(x,y+.65,z),Math.min(rad*.85,3.4),life,null,{delay:.08,priority:1});
 lightBurst(x,y+.9,z,p.hi.getHex(),(heavy?24:15)*(p.basic?.6:1),.25);
}
{const old=kdSkillCastVfx;kdSkillCastVfx=function(s){return kdMagicClass(P.cls)?kdMagicCast(s):old(s)}}
{const old=kdSkillImpactVfx;kdSkillImpactVfx=function(s,x,z,r,power){return kdMagicClass(P.cls)?kdMagicImpact(s,x,z,r,power):old(s,x,z,r,power)}}
function kdMagicShoot(s,...args){
 shoot(...args);if(!kdMagicClass(P.cls))return;
 const p=PJ[PJ.length-1];if(!p)return;const m=kdMagicProfile(s);p.kdMagic=m;
 p.m.scale.setScalar((m.mode==='frost'?1.20:1.55)*m.scale);p.m.material.color.copy(m.hi);p.tail.material.color.copy(m.base);p.tail.material.opacity=.88;
 const d=p.to.clone().sub(p.pos);if(d.lengthSq()>1e-8)kdAimProjectile(p,d.normalize());
}
// Give lightning/judgement a visible charged core and two short branches,
// retaining the existing hit detection and link targets.
{const old=kdSkillLink;kdSkillLink=function(s,a,b,life=.38,thick=.065){
 if(!kdMagicClass(P.cls)||!a.every(Number.isFinite)||!b.every(Number.isFinite))return old(s,a,b,life,thick);
 const p=kdMagicProfile(s),result=old(s,a,b,life,Math.max(thick,p.mode==='holy'?.16:.105)*p.scale);
 if(p.mode==='storm'||p.mode==='void'||p.mode==='holy'){
  const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),dist=A.distanceTo(B);
  if(dist>1.2&&VQ()>.48){const n=p.rank>=2?2:1;for(let i=0;i<n;i++){const f=.35+i*.23,m=A.clone().lerp(B,f),side=new THREE.Vector3(B.z-A.z,0,A.x-B.x).normalize().multiplyScalar((i%2?-1:1)*Math.min(.9,dist*.12));m.add(side);old({...s,col:p.hi.getHex()},A.clone().lerp(B,f-.17).toArray(),m.toArray(),life*.72,thick*.57)}}
  kdMagicOrb(s,B,1.75*p.scale,.58,null,{priority:1});
 }
 return result;
}}

// An original lunar ward: narrow animated blue rays, two fine curved
// bands and a soft ground glow. Persistent, follows the actor, never
// respawns particles every frame or covers the character in an opaque shell.
const KD_BLESSING_FS=`
 varying vec2 vUv;uniform float uTime,uFade;uniform vec3 uTint;
 void main(){float a=vUv.x*6.28318,y=vUv.y;
 float lean=.27*sin(y*3.14159)+uTime*.27;
 float stripe=pow(max(0.,cos(a*9.+lean*3.)),23.);
 float fine=pow(max(0.,cos(a*15.-y*5.-uTime*.7)),27.);
 float envelope=sin(y*3.14159)*(.62+.38*sin(y*16.-uTime*3.+a*2.));
 float halo=sin(y*3.14159)*.025;
 float alpha=(stripe*.54+fine*.19)*envelope+halo;
 vec3 c=mix(uTint*.54,mix(uTint,vec3(1.),.35),stripe);
 gl_FragColor=vec4(c,alpha*uFade);}
`;
const KD_BLESS_FLOOR_FS=`
 varying vec2 vUv;uniform float uFade,uTime;uniform vec3 uTint;
 void main(){vec2 p=vUv*2.-1.;float r=length(p);if(r>1.)discard;
 float a=atan(p.y,p.x);float rim=exp(-pow((r-.70)/.035,2.));
 float rays=pow(max(0.,cos(a*9.+uTime*.55)),16.)*exp(-pow((r-.75)/.23,2.));
 float glow=exp(-pow((r-.66)/.21,2.))*.15;
 gl_FragColor=vec4(mix(uTint*.5,mix(uTint,vec3(1.),.3),rim),min(.56,(rim*.47+rays*.19+glow)*uFade));}
`;
let kdBlessingAura=null;
function kdCreateBlessingAura(){
 const group=new THREE.Group();group.name='kd_lunar_blessing';group.userData.age=0;
 const mat=fs=>new THREE.ShaderMaterial({uniforms:{uTime:{value:0},uFade:{value:0},uTint:{value:new THREE.Color(0x83caff)}},vertexShader:KD_FX_VS,fragmentShader:fs,side:THREE.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending});
 const shell=new THREE.Mesh(new THREE.CylinderGeometry(.99,.99,2.32,48,1,true),mat(KD_BLESSING_FS));shell.position.y=1.16;shell.renderOrder=5;group.add(shell);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(2.85,2.85),mat(KD_BLESS_FLOOR_FS));ground.rotation.x=-Math.PI/2;ground.position.y=.09;ground.renderOrder=4;group.add(ground);
 for(let i=0;i<2;i++){
  const m=new THREE.Mesh(new THREE.TorusGeometry(1.02-i*.10,.009,5,64),new THREE.MeshBasicMaterial({color:i?0x70b6ff:0x4399ff,transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
  m.position.y=i?.39:.13;m.rotation.x=Math.PI/2+(i?.18:-.07);m.renderOrder=5;group.add(m);
 }
 scene.add(group);return group;
}
function kdTickBlessing(dt){
 const b=P.fx?.ayBlessing,valid=b?.t>0&&b.cls==='spi'&&P.cls==='spi'&&!dead;
 if(!valid||!me?.obj){
  if(kdBlessingAura){scene.remove(kdBlessingAura);kdBlessingAura.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});kdBlessingAura=null}
  if(b&&(dead||P.cls!=='spi'||b.cls!=='spi')){delete P.fx.ayBlessing;calc()}
  return
 }
 if(!kdBlessingAura)kdBlessingAura=kdCreateBlessingAura();
 const g=kdBlessingAura;g.userData.age+=Math.max(0,dt);const t=g.userData.age,fade=Math.min(1,t/.5,b.t/.6)*(kdIsBasicSkillVfx(b)?.65:1);
 me.obj.getWorldPosition(g.position);
 for(const o of g.children){if(o.material.uniforms){o.material.uniforms.uTime.value=t;o.material.uniforms.uFade.value=fade;o.material.uniforms.uTint.value.setHex(b.col??0x83caff)}else{o.material.color.setHex(b.col??0x83caff);o.material.opacity=fade*(.29+.10*Math.sin(t*2));o.rotation.z+=dt*.18}}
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
 const m=new THREE.Mesh(geo,kdMagicMat(profile,KD_MAGIC_CROWN_FS,1.18));m.name='kd_dragon_roar_crest';m.position.set(x,y,z);m.renderOrder=6;
 kdFxAdd(m,1.38*p.life,true,(o,t)=>{o.rotation.y=t*1.20;const k=.52+.56*smoothstepMagic(t/.40);o.scale.set(k,(.70+.30*smoothstepMagic(t/.32))*(p.basic?.74:1),k)},{priority:2});
 const gold={...s,col:p.hi.getHex()},jade={...s,col:p.base.getHex()};
 kdSkillField(gold,x,z,r*(p.basic?.72:1),1.22,true,{priority:2,power:1.08});
 kdMagicColumns(gold,x,z,r*(p.basic?.72:1),1.16,5,1.04,{priority:2});
 kdSkillVeil(jade,x,z,r*.75*(p.basic?.72:1),2.9*(p.basic?.74:1),1.18,.75,{priority:1});
 kdSkillParticles(jade,x,y+.65,z,56,r*.66,.86,'burst',0,{priority:2,size:1.22});
 kdImpactKick(kdSkillRank(s.lv||1).shake);
}
