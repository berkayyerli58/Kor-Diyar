/* KOR DIYAR — Original spell VFX. Terrain-conforming fields, translucent energy
   veils, GPU particles and curved cuts. Independent of combat damage. */
// Rank art direction: normal pearl, M ice-blue, G solar gold, P molten gold.
const KD_SKILL_RANK_ART=Object.freeze([
 {index:0,base:0xb0a7bf,hi:0xfff0ed,core:0xffffff,css:'#fff0ed',size:.66,power:.52,life:.84,shake:'rankNormal'},
 {index:1,base:0x586ddb,hi:0xa3caff,core:0xe7faff,css:'#a3caff',size:1.04,power:1.0,life:1.04,shake:'rankMaster'},
 {index:2,base:0xc48422,hi:0xffce58,core:0xfff4bf,css:'#ffce58',size:1.25,power:1.19,life:1.12,shake:'rankGrand'},
 {index:3,base:0xdb4824,hi:0xff976b,core:0xfff4b5,css:'#ff976b',size:1.70,power:1.58,life:1.30,shake:'rankPerfect'}
]);
function kdSkillRank(lv){return KD_SKILL_RANK_ART[lv>=34?3:lv>=25?2:lv>=16?1:0]}
// Unranked auxiliary VFX (e.g. props and NPCs) retain their existing treatment.
const KD_UNRANKED_ART=Object.freeze({...KD_SKILL_RANK_ART[0],size:.82,power:.76,life:.92});
function kdEffectRank(s){return Number.isFinite(s?.lv)?kdSkillRank(s.lv):KD_UNRANKED_ART}
function kdIsBasicSkillVfx(s){return Number.isFinite(s?.lv)&&kdSkillRank(s.lv).index===0}
const KD_FX_STYLES=Object.freeze({
 slam:'earth',fissure:'earth',rage:'ember',execute:'steel',cone:'steel',spin:'steel',dashline:'steel',flurry:'steel',
 step:'shadow',poison:'poison',massacre:'shadow',pierce:'arrow',rain:'arrow',blast:'ember',snipe:'shadow',
 zone:'ember',lance:'frost',chain:'storm',meteor:'ember',drain:'void',orb:'void',implode:'void',
 smite:'holy',holy:'holy',judge:'holy',breath:'dragon',weaponAura:'aura',blessing:'frost',dragonRoar:'dragon'
});
const KD_FX_PALETTES=Object.freeze({
 earth:[0x9c592b,0xffc47e],ember:[0xc54c19,0xffbe63],steel:[0x3b87b8,0xb4eaff],shadow:[0x542b99,0xb38aff],
 poison:[0x317b3e,0x9cf67b],arrow:[0x5f9b50,0xe4ffc0],frost:[0x297da9,0xc3f1ff],storm:[0x486ac6,0xb7dcff],
 void:[0x421778,0xc28aff],holy:[0xa87a23,0xffe5a0],dragon:[0xba311b,0xffb452],aura:[0x336782,0xc9eaff]
});
function kdSkillStyle(s,clsId=P.cls){
 if(s.t==='weaponAura')return 'aura';
 if(clsId==='mag'&&s.t==='chain'&&s.id==='golgezincir')return 'void';
 if(clsId==='spi'&&s.id==='ejderfirt')return 'dragon';
 if(clsId==='spi'&&s.id==='kadimnefes')return 'dragon';
 if(clsId==='spi'&&s.id==='ruhmizrak')return 'holy';
 if(clsId==='spi'&&s.id==='ruhpence')return 'dragon';
 if(clsId==='asn'&&s.id==='olumpence')return 'shadow';
 return KD_FX_STYLES[s.t]||'steel';
}
const KD_SPELL_FX=[],KD_FX_CAP=38,KD_VEIL_GEO=new THREE.CylinderGeometry(1,1,1,40,1,true);
const kdFxClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Only visual timing: original hit delays, cooldowns, damage and movement stay unchanged.
const KD_CAST_TIMING=Object.freeze({
 normal:{life:1.25,r:1.60,h:3.45,delay:.20,echoLife:1.03},
 heavy:{life:1.65,r:2.05,h:4.15,delay:.25,echoLife:1.34},
 aura:{life:2.12,r:2.20,h:4.35,delay:.30,echoLife:1.65}
});
function kdCastTiming(s){return s.t==='weaponAura'?KD_CAST_TIMING.aura:s.mp>=29?KD_CAST_TIMING.heavy:KD_CAST_TIMING.normal}
// Büyücü ile Ay Işığı ayrı dil konuşur. Büyücü: keskin rün yıldızı, köşeli kıvılcım, her büyünün kendi elementi.
// Ay Işığı: nilüfer, uçuşan taç yaprağı ve hilal; altın, yeşim ve pembe inci. Aşama yalnız parlaklığı artırır.
const KD_CASTER_TONE=Object.freeze({
 mag:{atesfirt:[0xb52f06,0xff8f2e,0xffe6a0],meteor:[0x9c2204,0xff6a24,0xffd78a],buzmizrak:[0x1c62b4,0x79dcff,0xeafcff],yildirim:[0x4a22c4,0xa586ff,0xf3edff],weapon_aura:[0x4b1fa8,0xa066ff,0xf0dcff],karakure:[[0x8c3206,0xff9a3c,0xfff0cc],[0x5c0a66,0xe24cf0,0xffdcff],[0x101f96,0x5a86ff,0xe2ecff],[0x8c0606,0xff2a1c,0xffd2c0]],runhalka:[0x3a48c8,0x74dcff,0xe8fbff],golgepence:[0x3a0f6e,0xb45cff,0xf0dcff],alevdarbe:[0x9c2204,0xff7a24,0xffe0a0],_:[0x4a22c4,0xa586ff,0xf3edff]},
 spi:{ilahidarbe:[0xb07a1e,0xffd976,0xfffbe8],ruhmizrak:[0x128a6c,0x7ff5c8,0xf0fff8],aykutsama:[0xb8597f,0xffbcd6,0xfff4f8],ejderyankisi:[0xb0521a,0xffb84e,0xfff0c8],weapon_aura:[0xa86f1c,0xffcf6a,0xfff6da],_:[0xb07a1e,0xffd976,0xfffbe8]}
});
const kdCasterForm=()=>P?.cls==='mag'?1:P?.cls==='spi'?2:0;
function kdCasterTone(s,c=P?.cls){const t=KD_CASTER_TONE[c];if(!t||!Number.isFinite(s?.lv))return null;const k=kdSkillRank(s.lv).index,q=t[s.id]||t._,v=Array.isArray(q[0])?q[k]:q,w=new THREE.Color(1,1,1);return {base:new THREE.Color(v[0]).lerp(new THREE.Color(v[1]),.10*k),hi:new THREE.Color(v[1]).lerp(w,.05*k),core:new THREE.Color(v[2]),hex:v[1]}}
const KD_SIGIL=`uniform float uForm;
float kdTri(vec2 p){p.y=-p.y;p.y+=.29;return max(abs(p.x)*.866+p.y*.5,-p.y+.0)-.0;}
float kdLine(float d,float w){return exp(-pow(d/w,2.));}
float kdSigil(vec2 p,float t){float r=length(p),a=atan(p.y,p.x);
 if(uForm<1.5){float c=cos(t),s=sin(t);vec2 q=vec2(c*p.x+s*p.y,-s*p.x+c*p.y);float v=0.;for(int i=0;i<2;i++){float g=float(i)*3.14159;float e=-9.;for(int k=0;k<3;k++){float b=g+float(k)*2.0944;e=max(e,dot(q,vec2(cos(b),sin(b))));}v+=kdLine(e-.36,.016)*step(r,.74);}
  v+=kdLine(r-.74,.014)+kdLine(r-.90,.012);float n=fract((a-t*1.4)*24./6.2832);v+=step(.74,r)*step(r,.90)*step(.3,n)*step(n,.52)*.75;v+=kdLine(r-.20,.014);return v;}
 float v=0.;for(int i=0;i<2;i++){float n=i==0?4.:4.;float b=a+t*(i==0?.5:-.35)+float(i)*.3927;float P_=pow(abs(cos(b*n)),.62);float R=(i==0?.86:.60)*(.30+.70*P_);v+=kdLine(r-R,.022)*(i==0?1.:.8)+(1.-smoothstep(R*.15,R,r))*step(r,R)*.13;v+=kdLine(abs(fract(b*n/3.14159+.0)-.5)-.5,.05)*step(r,R)*r*.55;}
 v+=exp(-r*r*70.)*.9;float d=max(length(p)-.985,0.);v+=kdLine(r-.95,.010)*(.4+.6*step(.5,fract(a*18./6.2832)));return v;}
`;
function kdFxPalette(s){const kdTone=kdCasterTone(s);if(kdTone)return {style:kdSkillStyle(s),base:kdTone.base,hi:kdTone.hi};const style=kdSkillStyle(s),p=KD_FX_PALETTES[style],c=new THREE.Color(s.col||p[1]);if(Number.isFinite(s.lv)){const r=kdSkillRank(s.lv);return {style,base:new THREE.Color(r.base),hi:new THREE.Color(r.hi)}}return style==='aura'?{style,base:c.clone().multiplyScalar(.64),hi:c.clone().lerp(new THREE.Color(0xffe7bf),.25)}:{style,base:new THREE.Color(p[0]).lerp(c,.45),hi:new THREE.Color(p[1]).lerp(c,.28)}}
function kdFxRemove(f){scene.remove(f.obj);if(f.own)f.obj.geometry.dispose();f.obj.material.dispose()}
function kdFxAdd(obj,life,own=true,update=null,opts={}){
 const priority=opts.priority||0,delay=opts.delay||0,entry={obj,life,age:-delay,own,update,priority,alive:opts.alive};
 // Sustained/area ticks cannot erase a new cast's long-lived signature aura.
 if(KD_SPELL_FX.length>=KD_FX_CAP){
  let at=0;for(let i=1;i<KD_SPELL_FX.length;i++)if(KD_SPELL_FX[i].priority<KD_SPELL_FX[at].priority)at=i;
  if(KD_SPELL_FX[at].priority>priority){kdFxRemove(entry);return null}
  kdFxRemove(KD_SPELL_FX.splice(at,1)[0]);
 }
 obj.visible=delay<=0;scene.add(obj);KD_SPELL_FX.push(entry);return obj;
}
function kdFxMaterial(p,vs,fs,extra={}){
 return new THREE.ShaderMaterial({uniforms:{uAge:{value:0},uBase:{value:p.base},uHi:{value:p.hi},uForm:{value:kdCasterForm()},...extra},
 vertexShader:vs,fragmentShader:fs,transparent:true,depthTest:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false});
}
const KD_FX_VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const KD_FIELD_FS=KD_SIGIL+`
 varying vec2 vUv;uniform float uAge;uniform vec3 uBase,uHi;uniform float uMode,uPower;
 void main(){vec2 p=(vUv-.5)*2.;float r=length(p),a=atan(p.y,p.x);if(r>1.)discard;
 float k=uAge,fade=smoothstep(0.,.13,k)*(1.-smoothstep(.72,1.,k));
 float front=.18+.72*smoothstep(.04,.82,k);float wave=exp(-pow((r-front)/.072,2.));float echo=exp(-pow((r-max(.06,front-.16))/.055,2.))*.35*smoothstep(.12,.32,k);
 float edge=exp(-pow((r-.83)/.044,2.));float inner=exp(-pow((r-.52)/.035,2.));
 float teeth=smoothstep(.68,.96,sin(a*12.+k*4.)*.5+.5);float runes=edge*(.28+.7*teeth)+inner*(.25+.5*pow(abs(sin(a*6.-k*3.)),8.));
 float core=pow(max(0.,1.-r),1.65)*(.30+.12*sin(k*14.));float v=wave*.82+echo+core+runes*mix(.42,.93,uMode);
 vec3 c=mix(uBase,uHi,clamp(wave*.85+runes*.6,0.,1.));
 if(uForm>.5){float sg=kdSigil(p/(.62+.38*smoothstep(0.,.3,k)),k*(uForm<1.5?1.7:.8));v=wave*.38+core*.8+sg*(.62+.3*uMode);c=mix(uBase,uHi,clamp(sg*.8+wave*.6,0.,1.));}
 gl_FragColor=vec4(c,clamp(v*fade*uPower,0.,.88));}
`;
function kdSkillField(s,x,z,r,life=.75,persistent=false,opts={}){
 if(![x,z,r,life].every(Number.isFinite)||r<=0||life<=0)return;
 r=kdFxClamp(r,.65,12);const p=kdFxPalette(s),seg=VQ()<.6?12:opts.delay?16:22,positions=[],uv=[],idx=[];
 // Resample the actual walkable surface; the sigil stays on hills, not a flat floating disk.
 for(let j=0;j<=seg;j++)for(let i=0;i<=seg;i++){const u=i/seg,v=j/seg,px=x+(u*2-1)*r,pz=z+(v*2-1)*r;positions.push(px-x,gY(px,pz)+.085,pz-z);uv.push(u,v)}
 for(let j=0;j<seg;j++)for(let i=0;i<seg;i++){const k=j*(seg+1)+i;idx.push(k,k+seg+1,k+1,k+1,k+seg+1,k+seg+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const mat=kdFxMaterial(p,KD_FX_VS,KD_FIELD_FS,{uMode:{value:persistent?1:.62},uPower:{value:(persistent?.88:1.0)*(opts.power||1)*(kdIsBasicSkillVfx(s)?.78:1)}});
 const m=new THREE.Mesh(g,mat);m.position.set(x,0,z);m.renderOrder=4;return kdFxAdd(m,life,true,null,opts);
}
const KD_VEIL_FS=`
 varying vec2 vUv;uniform float uAge;uniform vec3 uBase,uHi;uniform float uPower;
 float hash(float x){return fract(sin(x*127.1)*43758.5453);}
 void main(){float k=uAge,y=vUv.y,x=vUv.x;
 float fade=smoothstep(0.,.16,k)*(1.-smoothstep(.74,1.,k));
 float ribbons=pow(max(0.,sin(x*6.283*9.+sin(y*7.-k*6.)*.9+k*5.)),4.5);
 float fine=pow(max(0.,sin(x*6.283*19.-y*4.+k*9.)),13.);
 float wisps=sin(y*18.-k*10.+sin(x*6.283*5.)*2.)*.5+.5;
 float taper=smoothstep(0.,.085,y)*pow(1.-y,1.17);
 float glow=(ribbons*(.30+.64*wisps)+fine*.23+.085)*taper*fade*uPower;
 gl_FragColor=vec4(mix(uBase,uHi,clamp(ribbons*.72+fine*.4,0.,1.)),clamp(glow,0.,.78));}
`;
function kdSkillVeil(s,x,z,r,height,life=.72,power=1,opts={}){
 if(![x,z,r,height,life].every(Number.isFinite)||life<=0)return;
 const p=kdFxPalette(s),mat=kdFxMaterial(p,KD_FX_VS,KD_VEIL_FS,{uPower:{value:power*(kdIsBasicSkillVfx(s)?.78:1)}});
 const m=new THREE.Mesh(KD_VEIL_GEO,mat),y=gY(x,z);m.position.set(x,y+height*.5,z);m.scale.set(r,height,r);m.renderOrder=5;
 return kdFxAdd(m,life,false,(m,k)=>{const open=kdFxClamp(k/.26,0,1),ease=open*open*(3-2*open),grow=.62+.45*ease;m.scale.set(r*grow,height*(.53+.47*ease),r*grow);m.position.y=y+m.scale.y*.5;m.rotation.y=k*.85},opts);
}
const KD_PARTICLE_VS=`
 uniform float uForm;attribute vec3 aVel;attribute float aSeed,aSize;uniform float uAge,uLife,uPixels,uGravity,uSwirl;varying float vFade,vSeed;
 void main(){float t=uAge*min(uLife,1.15);vec3 p=position+aVel*t;p.y-=uGravity*t*t*.5;
 p.x+=sin(aSeed*19.+t*7.)*uSwirl*t;p.z+=cos(aSeed*16.+t*6.)*uSwirl*t;
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
 float burst=smoothstep(0.,.12,uAge)*(1.-smoothstep(.68,1.,uAge));
 gl_PointSize=clamp(aSize*uPixels/max(1.,-mv.z)*(1.-uAge*.28)*(uForm>1.5?1.75:uForm>.5?1.3:1.),1.,54.);vFade=burst;vSeed=aSeed;}
`;
const KD_PARTICLE_FS=`
 uniform float uForm;uniform vec3 uBase,uHi;varying float vFade,vSeed;
 void main(){vec2 p=gl_PointCoord-.5;float sd=length(p*vec2(1.05,1.0));float core=exp(-sd*sd*40.),halo=exp(-sd*sd*12.);
 if(uForm>.5){float g=vSeed*31.+(1.-vFade)*2.;vec2 q=vec2(cos(g)*p.x+sin(g)*p.y,-sin(g)*p.x+cos(g)*p.y);if(uForm<1.5){float d=abs(q.x)*2.6+abs(q.y)*1.05;core=1.-smoothstep(.10,.34,d);halo*=.55;}else{float w=.17*(1.-pow(abs(q.y+.05)*2.4,2.));core=(1.-smoothstep(w*.75,w,abs(q.x+q.y*q.y*.6)))*step(abs(q.y+.05),.41)*(.55+.45*smoothstep(-.4,.4,q.y));halo*=.35;}}
 float a=(core*.76+halo*.24)*vFade*(1.-smoothstep(.26,.51,sd));vec3 c=mix(uBase,uHi,core*(.6+vSeed*.4));gl_FragColor=vec4(c,a);}
`;
// One cast batch, distributed along three claw marks, a pair of inward
// spirals or five rising arrow lanes. Positions are local to the cast origin.
function kdNinjaCastTrail(id,i,n,r,ps,vs){
 const lanes=id==='olumpence'?3:id==='katliam'?2:5;
 const lane=i%lanes,u=(Math.floor(i/lanes)+.5)/Math.ceil((n-lane)/lanes);
 const scale=Math.min(r,1.65),yaw=typeof face==='number'?face:0;
 let x,y,z,vx,vy,vz;
 if(id==='olumpence'){
  x=(u-.5)*1.5+(lane-1)*.31;y=.32+u*1.26;z=.68+.28*Math.sin(u*Math.PI);
  vx=.55;vy=.55+.22*u;vz=.62+.16*lane;
 }else if(id==='katliam'){
  const a=lane*Math.PI+u*4.6,d=.62+.39*u;
  x=Math.sin(a)*d;y=.08+u*.73;z=Math.cos(a)*d;
  vx=-.78*x+.52*z;vy=1.14+.61*u;vz=-.78*z-.52*x;
 }else{
  const spread=lane-2;
  x=spread*(.17+.09*u);y=.12+u*.9;z=.24+.37*u;
  vx=spread*.26;vy=2.46+u*1.24;vz=.98+.48*u;
 }
 const c=Math.cos(yaw),s=Math.sin(yaw);
 ps.push((x*c+z*s)*scale,y,(z*c-x*s)*scale);
 vs.push(vx*c+vz*s,vy,vz*c-vx*s);
}
function kdSkillParticles(s,x,y,z,count=36,r=1,life=.75,mode='burst',dir=0,opts={}){
 if(![x,y,z,count,r,life].every(Number.isFinite)||life<=0)return;
 const q=VQ(),p=kdFxPalette(s),n=Math.max(6,Math.min(85,Math.round(count*q*(kdIsBasicSkillVfx(s)?.65:1)))),ps=[],vs=[],seed=[],size=[];
 const signature=mode==='rise'&&P.cls==='asn'&&['olumpence','katliam','okyagmur'].includes(s.id);
 for(let i=0;i<n;i++){
  if(signature){
   kdNinjaCastTrail(s.id,i,n,r,ps,vs);
   seed.push(Math.random());size.push((.108+Math.random()*.085)*(opts.size||1)*(kdIsBasicSkillVfx(s)?.82:1));
   continue
  }
  const a=mode==='forward'?dir+(Math.random()-.5)*1.05:Math.random()*Math.PI*2;
  const d=mode==='rise'||mode==='inward'?r*(.45+Math.random()*.55):r*Math.random()*.23;
  ps.push(Math.sin(a)*d,Math.random()*.2,Math.cos(a)*d);
  const speed=(.8+Math.random()*2.6)*(mode==='forward'?1.8:1)*(mode==='inward'?-1:1);
  vs.push(Math.sin(a)*speed,mode==='rise'?2.1+Math.random()*3.6:mode==='forward'?.3+Math.random()*1.3:1+Math.random()*3.4,Math.cos(a)*speed);
  seed.push(Math.random());size.push((.08+Math.random()*.17)*(mode==='rise'?1.28:1.0)*(opts.size||1)*(kdIsBasicSkillVfx(s)?.82:1));
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('aVel',new THREE.Float32BufferAttribute(vs,3));g.setAttribute('aSeed',new THREE.Float32BufferAttribute(seed,1));g.setAttribute('aSize',new THREE.Float32BufferAttribute(size,1));
 const m=kdFxMaterial(p,KD_PARTICLE_VS,KD_PARTICLE_FS,{uLife:{value:life},uPixels:{value:innerHeight*.8*(renderer.getPixelRatio?.()||1)},uGravity:{value:mode==='rise'||mode==='inward'?-.4:5.0},uSwirl:{value:signature?.045:mode==='rise'||mode==='inward'?.95:.24}});
 const obj=new THREE.Points(g,m);obj.position.set(x,y,z);obj.frustumCulled=false;obj.renderOrder=6;return kdFxAdd(obj,life,true,null,opts);
}
const KD_ARC_FS=`
 varying vec2 vUv;uniform vec3 uBase,uHi;uniform float uAge;
 void main(){float head=smoothstep(0.,.65,uAge);float tip=exp(-pow((vUv.x-head)/.24,2.));
 float edge=pow(max(0.,1.-abs(vUv.y*2.-1.)),2.);float cut=smoothstep(0.,.18,vUv.x)*(1.-smoothstep(.78,1.,vUv.x));
 float fade=smoothstep(0.,.07,uAge)*(1.-smoothstep(.62,1.,uAge));float stripe=exp(-pow((vUv.y-.72)/.09,2.));
 gl_FragColor=vec4(mix(uBase,uHi,clamp(stripe*.85+tip*.35,0.,1.)),(edge*.55+stripe*.35)*cut*(.30+tip*.70)*fade);}
`;
function kdSkillArc(x,y,z,dir,r,col,life=.34,tilt=0,sweep=2.4){
 if(![x,y,z,dir,r,life,tilt,sweep].every(Number.isFinite)||r<=0)return;
 r*=KD_WEAPON_LENGTH_SCALE;const p=kdFxPalette({t:'cone',col}),positions=[],uv=[],idx=[],n=32;
 for(let i=0;i<=n;i++){const t=i/n,a=dir-sweep/2+t*sweep,thick=(.06+.17*Math.sin(Math.PI*t))*r;
  for(let k=0;k<2;k++){const rad=r-(k?0:thick);positions.push(Math.sin(a)*rad,Math.sin(a-dir)*tilt*rad,Math.cos(a)*rad);uv.push(t,k)}
  if(i<n)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const m=new THREE.Mesh(g,kdFxMaterial(p,KD_FX_VS,KD_ARC_FS));m.position.set(x,y,z);m.renderOrder=5;return kdFxAdd(m,kdFxClamp(life*1.9,.48,.88),true,(m,k)=>m.scale.setScalar(.86+.23*k));
}
function kdSkillLink(s,a,b,life=.38,thick=.065){
 if(!a.every(Number.isFinite)||!b.every(Number.isFinite))return;const p=kdFxPalette(s),start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),d=start.distanceTo(end);if(d<.1)return;
 const basic=kdIsBasicSkillVfx(s),pts=[];for(let i=0;i<=8;i++){const k=i/8,v=start.clone().lerp(end,k),j=Math.sin(Math.PI*k)*Math.min(.45,d*.055);v.x+=(Math.random()-.5)*j;v.y+=(Math.random()-.5)*j;v.z+=(Math.random()-.5)*j;pts.push(v)}
 const geom=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,thick*(basic?.76:1),5,false),mat=new THREE.MeshBasicMaterial({color:p.hi,transparent:true,opacity:basic?.58:.9,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
 const m=new THREE.Mesh(geom,mat);m.renderOrder=6;return kdFxAdd(m,kdFxClamp(life*1.6,.62,1.22),true,(m,k)=>{m.material.opacity=(basic?.58:.88)*(1-Math.pow(k,2.1))});
}
function kdRankCastAccent(s,x=P.x,z=P.z){
 const rank=kdSkillRank(s.lv||1);kdImpactKick(rank.shake);
 if(rank.index<2)return;
 const r=rank.index===3?3.0:1.9,y=gY(x,z);
 kdSkillField(s,x,z,r,rank.index===3?1.5:.95,false,{priority:2,power:rank.power});
 if(rank.index===3){
  kdSkillField(s,x,z,r*1.65,1.35,false,{priority:2,delay:.12,power:1.3});
  kdSkillVeil(s,x,z,r*.73,4.3,1.42,1.35,{priority:2});
  kdSkillParticles(s,x,y+.15,z,72,r*.97,1.25,'burst',0,{priority:2,size:1.55});
 }
}
function kdSkillCastVfx(s){
 const p=kdFxPalette(s),x=P.x,z=P.z,y=P.y,tier=kdEffectRank(s),rank=tier.index/3,big=(s.mp>=29||s.t==='weaponAura'),timing=kdCastTiming(s),r=timing.r*tier.size*KD_WEAPON_LENGTH_SCALE,life=timing.life*tier.life;
 // Phase 1: energy rises and gathers. Phase 2: a larger radius pulse opens.
 // The delayed echo is purely VFX; no skill, attack, animation or damage event is queued.
 kdRankCastAccent(s,x,z);
 kdSkillField(s,x,z,r,life,true,{priority:2,power:1.12*tier.power});
 kdSkillVeil(s,x,z,r*.79,(timing.h+rank*.45)*tier.size,life,(big?1.15:.94)*tier.power,{priority:2});
 kdSkillParticles(s,x,y+.12,z,Math.round((big?60:40)*(1+rank*.55)),r*.72,life,'rise',0,{priority:2,size:1.23});
 kdSkillField(s,x,z,r*1.42,timing.echoLife,false,{delay:timing.delay,priority:2,power:.82*(kdIsBasicSkillVfx(s)?.62:1)});
 lightBurst(x,y+1.1,z,p.hi.getHex(),(big?25:15)*(kdIsBasicSkillVfx(s)?.55:1),life*.52);
}
function kdSkillImpactVfx(s,x,z,r=2.2,power=1){
 const p=kdFxPalette(s),y=gY(x,z),tier=kdEffectRank(s),rad=kdFxClamp(r*tier.size,.8,10),heavy=power>=1.2,life=(heavy?1.42:1.02)*tier.life;
 kdSkillField(s,x,z,rad,life,false,{priority:1,power:1.10*tier.power});
 kdSkillParticles(s,x,y+.25,z,Math.round((heavy?76:48)*(1+tier.index*.18)),Math.min(rad,3),life,p.style==='void'?'inward':'burst',0,{priority:1,size:1.12});
 if(['earth','ember','void','holy','dragon','frost','storm'].includes(p.style))
  kdSkillVeil(s,x,z,Math.min(rad*.52,2.9),(heavy?6.5:4.1)*(kdIsBasicSkillVfx(s)?.70:1),heavy?1.25:.94,(heavy?1.06:.86)*(kdIsBasicSkillVfx(s)?.70:1),{priority:1});
 lightBurst(x,y+1.2,z,p.hi.getHex(),(heavy?37:21)*(kdIsBasicSkillVfx(s)?.55:1),heavy?.44:.30);
}
function kdClearSkillVfx(){while(KD_SPELL_FX.length)kdFxRemove(KD_SPELL_FX.pop())}
function tickKdSkillVfx(dt){
 for(let i=KD_SPELL_FX.length-1;i>=0;i--){const f=KD_SPELL_FX[i];f.age+=dt;const k=f.age/f.life;
  if(k>=1||(f.alive&&!f.alive())){KD_SPELL_FX.splice(i,1);kdFxRemove(f);continue}
  if(k<0)continue;f.obj.visible=true;
  if(f.obj.material.uniforms?.uAge)f.obj.material.uniforms.uAge.value=k;f.update?.(f.obj,k);
 }
}
{const _kdVfxUpdate=update;update=function(dt){_kdVfxUpdate(dt);if(!PAUSED)tickKdSkillVfx(dt)}}
