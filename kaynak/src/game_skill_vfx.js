/* KOR DIYAR — Original spell VFX. Terrain-conforming fields, translucent energy
   veils, GPU particles and curved cuts. Independent of combat damage. */
const KD_FX_STYLES=Object.freeze({
 slam:'earth',fissure:'earth',rage:'ember',execute:'steel',cone:'steel',spin:'steel',dashline:'steel',flurry:'steel',
 step:'shadow',poison:'poison',massacre:'shadow',pierce:'arrow',rain:'arrow',blast:'ember',snipe:'shadow',
 zone:'ember',lance:'frost',chain:'storm',meteor:'ember',drain:'void',orb:'void',implode:'void',
 smite:'holy',holy:'holy',judge:'holy',breath:'dragon',weaponAura:'aura'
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
function kdFxPalette(s){const style=kdSkillStyle(s),p=KD_FX_PALETTES[style],c=new THREE.Color(s.col||p[1]);return style==='aura'?{style,base:c.clone().multiplyScalar(.64),hi:c.clone().lerp(new THREE.Color(0xffe7bf),.25)}:{style,base:new THREE.Color(p[0]).lerp(c,.45),hi:new THREE.Color(p[1]).lerp(c,.28)}}
function kdFxRemove(f){scene.remove(f.obj);if(f.own)f.obj.geometry.dispose();f.obj.material.dispose()}
function kdFxAdd(obj,life,own=true,update=null){
 while(KD_SPELL_FX.length>=KD_FX_CAP)kdFxRemove(KD_SPELL_FX.shift());
 scene.add(obj);KD_SPELL_FX.push({obj,life,age:0,own,update});return obj;
}
function kdFxMaterial(p,vs,fs,extra={}){
 return new THREE.ShaderMaterial({uniforms:{uAge:{value:0},uBase:{value:p.base},uHi:{value:p.hi},...extra},
 vertexShader:vs,fragmentShader:fs,transparent:true,depthTest:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false});
}
const KD_FX_VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const KD_FIELD_FS=`
 varying vec2 vUv;uniform float uAge;uniform vec3 uBase,uHi;uniform float uMode,uPower;
 void main(){vec2 p=(vUv-.5)*2.;float r=length(p),a=atan(p.y,p.x);if(r>1.)discard;
 float k=uAge,fade=smoothstep(0.,.10,k)*(1.-smoothstep(.55,1.,k));
 float front=.16+.77*smoothstep(0.,.80,k);float wave=exp(-pow((r-front)/.055,2.));
 float edge=exp(-pow((r-.83)/.032,2.));float inner=exp(-pow((r-.52)/.025,2.));
 float teeth=smoothstep(.68,.96,sin(a*12.+k*4.)*.5+.5);float runes=edge*(.28+.7*teeth)+inner*(.25+.5*pow(abs(sin(a*6.-k*3.)),8.));
 float core=pow(max(0.,1.-r),2.)*(.22+.1*sin(k*16.));float v=wave*.72+core+runes*mix(.28,.85,uMode);
 vec3 c=mix(uBase,uHi,clamp(wave*.8+runes*.5,0.,1.));gl_FragColor=vec4(c,clamp(v*fade*uPower,0.,.82));}
`;
function kdSkillField(s,x,z,r,life=.75,persistent=false){
 if(![x,z,r,life].every(Number.isFinite)||r<=0||life<=0)return;
 r=kdFxClamp(r,.65,12);const p=kdFxPalette(s),seg=VQ()<.6?12:22,positions=[],uv=[],idx=[];
 // Resample the actual walkable surface; the sigil stays on hills, not a flat floating disk.
 for(let j=0;j<=seg;j++)for(let i=0;i<=seg;i++){const u=i/seg,v=j/seg,px=x+(u*2-1)*r,pz=z+(v*2-1)*r;positions.push(px-x,gY(px,pz)+.085,pz-z);uv.push(u,v)}
 for(let j=0;j<seg;j++)for(let i=0;i<seg;i++){const k=j*(seg+1)+i;idx.push(k,k+seg+1,k+1,k+1,k+seg+1,k+seg+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const mat=kdFxMaterial(p,KD_FX_VS,KD_FIELD_FS,{uMode:{value:persistent?1:.62},uPower:{value:persistent?.74:1.0}});
 const m=new THREE.Mesh(g,mat);m.position.set(x,0,z);m.renderOrder=4;return kdFxAdd(m,life);
}
const KD_VEIL_FS=`
 varying vec2 vUv;uniform float uAge;uniform vec3 uBase,uHi;uniform float uPower;
 float hash(float x){return fract(sin(x*127.1)*43758.5453);}
 void main(){float k=uAge,y=vUv.y,x=vUv.x;
 float fade=smoothstep(0.,.14,k)*(1.-smoothstep(.52,1.,k));
 float ribbons=pow(max(0.,sin(x*6.283*9.+sin(y*8.-k*5.)*.8+k*5.)),7.);
 float fine=pow(max(0.,sin(x*6.283*19.-y*4.+k*9.)),13.);
 float wisps=sin(y*18.-k*10.+sin(x*6.283*5.)*2.)*.5+.5;
 float taper=smoothstep(0.,.12,y)*pow(1.-y,1.45);
 float glow=(ribbons*(.28+.55*wisps)+fine*.18+.055)*taper*fade*uPower;
 gl_FragColor=vec4(mix(uBase,uHi,clamp(ribbons*.62+fine*.4,0.,1.)),glow);}
`;
function kdSkillVeil(s,x,z,r,height,life=.72,power=1){
 if(![x,z,r,height,life].every(Number.isFinite)||life<=0)return;
 const p=kdFxPalette(s),mat=kdFxMaterial(p,KD_FX_VS,KD_VEIL_FS,{uPower:{value:power}});
 const m=new THREE.Mesh(KD_VEIL_GEO,mat),y=gY(x,z);m.position.set(x,y+height*.5,z);m.scale.set(r,height,r);m.renderOrder=5;
 return kdFxAdd(m,life,false,(m,k)=>{const grow=.79+.23*Math.sin(Math.PI*k*.82);m.scale.set(r*grow,height*(.7+.3*Math.min(1,k*4)),r*grow);m.position.y=y+m.scale.y*.5;m.rotation.y=k*.65});
}
const KD_PARTICLE_VS=`
 attribute vec3 aVel;attribute float aSeed,aSize;uniform float uAge,uLife,uPixels,uGravity,uSwirl;varying float vFade,vSeed;
 void main(){float t=uAge*uLife;vec3 p=position+aVel*t;p.y-=uGravity*t*t*.5;
 p.x+=sin(aSeed*19.+t*7.)*uSwirl*t;p.z+=cos(aSeed*16.+t*6.)*uSwirl*t;
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
 float burst=smoothstep(0.,.08,uAge)*(1.-smoothstep(.38,1.,uAge));
 gl_PointSize=clamp(aSize*uPixels/max(1.,-mv.z)*(1.-uAge*.45),1.,34.);vFade=burst;vSeed=aSeed;}
`;
const KD_PARTICLE_FS=`
 uniform vec3 uBase,uHi;varying float vFade,vSeed;
 void main(){vec2 p=gl_PointCoord-.5;float sd=length(p*vec2(1.05,1.0));float core=exp(-sd*sd*40.),halo=exp(-sd*sd*12.);
 float a=(core*.76+halo*.24)*vFade*(1.-smoothstep(.26,.51,sd));vec3 c=mix(uBase,uHi,core*(.6+vSeed*.4));gl_FragColor=vec4(c,a);}
`;
function kdSkillParticles(s,x,y,z,count=36,r=1,life=.75,mode='burst',dir=0){
 if(![x,y,z,count,r,life].every(Number.isFinite)||life<=0)return;
 const q=VQ(),p=kdFxPalette(s),n=Math.max(6,Math.min(85,Math.round(count*q))),ps=[],vs=[],seed=[],size=[];
 for(let i=0;i<n;i++){const a=mode==='forward'?dir+(Math.random()-.5)*1.05:Math.random()*Math.PI*2;
  const d=mode==='rise'||mode==='inward'?r*(.45+Math.random()*.55):r*Math.random()*.23;
  ps.push(Math.sin(a)*d,Math.random()*.2,Math.cos(a)*d);
  const speed=(.8+Math.random()*2.6)*(mode==='forward'?1.8:1)*(mode==='inward'?-1:1);
  vs.push(Math.sin(a)*speed,mode==='rise'?2.1+Math.random()*3.6:mode==='forward'?.3+Math.random()*1.3:1+Math.random()*3.4,Math.cos(a)*speed);
  seed.push(Math.random());size.push((.07+Math.random()*.15)*(mode==='rise'?1.22:1.0));
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('aVel',new THREE.Float32BufferAttribute(vs,3));g.setAttribute('aSeed',new THREE.Float32BufferAttribute(seed,1));g.setAttribute('aSize',new THREE.Float32BufferAttribute(size,1));
 const m=kdFxMaterial(p,KD_PARTICLE_VS,KD_PARTICLE_FS,{uLife:{value:life},uPixels:{value:innerHeight*.8*(renderer.getPixelRatio?.()||1)},uGravity:{value:mode==='rise'||mode==='inward'?-.4:5.0},uSwirl:{value:mode==='rise'||mode==='inward'?.95:.24}});
 const obj=new THREE.Points(g,m);obj.position.set(x,y,z);obj.frustumCulled=false;obj.renderOrder=6;return kdFxAdd(obj,life);
}
const KD_ARC_FS=`
 varying vec2 vUv;uniform vec3 uBase,uHi;uniform float uAge;
 void main(){float head=smoothstep(0.,.65,uAge);float tip=exp(-pow((vUv.x-head)/.24,2.));
 float edge=pow(max(0.,1.-abs(vUv.y*2.-1.)),2.);float cut=smoothstep(0.,.18,vUv.x)*(1.-smoothstep(.78,1.,vUv.x));
 float fade=(1.-smoothstep(.32,1.,uAge));float stripe=exp(-pow((vUv.y-.72)/.09,2.));
 gl_FragColor=vec4(mix(uBase,uHi,clamp(stripe*.85+tip*.35,0.,1.)),(edge*.55+stripe*.35)*cut*(.30+tip*.70)*fade);}
`;
function kdSkillArc(x,y,z,dir,r,col,life=.34,tilt=0,sweep=2.4){
 if(![x,y,z,dir,r,life,tilt,sweep].every(Number.isFinite)||r<=0)return;
 const p=kdFxPalette({t:'cone',col}),positions=[],uv=[],idx=[],n=32;
 for(let i=0;i<=n;i++){const t=i/n,a=dir-sweep/2+t*sweep,thick=(.06+.17*Math.sin(Math.PI*t))*r;
  for(let k=0;k<2;k++){const rad=r-(k?0:thick);positions.push(Math.sin(a)*rad,Math.sin(a-dir)*tilt*rad,Math.cos(a)*rad);uv.push(t,k)}
  if(i<n)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const m=new THREE.Mesh(g,kdFxMaterial(p,KD_FX_VS,KD_ARC_FS));m.position.set(x,y,z);m.renderOrder=5;return kdFxAdd(m,life,true,(m,k)=>m.scale.setScalar(.90+.16*k));
}
function kdSkillLink(s,a,b,life=.38,thick=.065){
 if(!a.every(Number.isFinite)||!b.every(Number.isFinite))return;const p=kdFxPalette(s),start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),d=start.distanceTo(end);if(d<.1)return;
 const pts=[];for(let i=0;i<=8;i++){const k=i/8,v=start.clone().lerp(end,k),j=Math.sin(Math.PI*k)*Math.min(.45,d*.055);v.x+=(Math.random()-.5)*j;v.y+=(Math.random()-.5)*j;v.z+=(Math.random()-.5)*j;pts.push(v)}
 const geom=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,thick,5,false),mat=new THREE.MeshBasicMaterial({color:p.hi,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
 const m=new THREE.Mesh(geom,mat);m.renderOrder=6;return kdFxAdd(m,life,true,(m,k)=>{m.material.opacity=.88*Math.pow(1-k,1.4)});
}
function kdSkillCastVfx(s){
 const p=kdFxPalette(s),x=P.x,z=P.z,y=P.y,rank=kdFxClamp((s.lv||1)/26,0,1),big=(s.mp>=29||s.t==='weaponAura'),r=big?1.75:1.20,life=s.t==='weaponAura'?.95:big?.70:.46;
 // A short activation kick even without an enemy; invalid casts never reach this point.
 kdImpactKick(s.t==='weaponAura'?'invoke':big?'castHeavy':'cast');
 kdSkillField(s,x,z,r,life,true);
 kdSkillVeil(s,x,z,r*.75,2.65+rank*.5,life,big?.95:.65);
 kdSkillParticles(s,x,y+.12,z,big?48:29,r*.7,life,'rise');
 lightBurst(x,y+1.1,z,p.hi.getHex(),big?22:12,life*.6);
}
function kdSkillImpactVfx(s,x,z,r=2.2,power=1){
 const p=kdFxPalette(s),y=gY(x,z),rad=kdFxClamp(r,.8,10),heavy=power>=1.2;
 kdSkillField(s,x,z,rad,heavy?.9:.58,false);
 kdSkillParticles(s,x,y+.25,z,heavy?68:42,Math.min(rad,3),heavy?.9:.62,p.style==='void'?'inward':'burst');
 if(['earth','ember','void','holy','dragon','frost','storm'].includes(p.style))
  kdSkillVeil(s,x,z,Math.min(rad*.4,2.1),heavy?4.8:2.7,heavy?.7:.48,heavy?1:.75);
 lightBurst(x,y+1.2,z,p.hi.getHex(),heavy?37:21,heavy?.38:.23);
}
function kdClearSkillVfx(){while(KD_SPELL_FX.length)kdFxRemove(KD_SPELL_FX.pop())}
function tickKdSkillVfx(dt){
 for(let i=KD_SPELL_FX.length-1;i>=0;i--){const f=KD_SPELL_FX[i];f.age+=dt;const k=f.age/f.life;
  if(k>=1){KD_SPELL_FX.splice(i,1);kdFxRemove(f);continue}
  if(f.obj.material.uniforms?.uAge)f.obj.material.uniforms.uAge.value=k;f.update?.(f.obj,k);
 }
}
{const _kdVfxUpdate=update;update=function(dt){_kdVfxUpdate(dt);if(!PAUSED)tickKdSkillVfx(dt)}}
