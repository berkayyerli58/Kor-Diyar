/* =================== KARA BÜYÜLER ===================
   Karanlık Küre, Rün Halkası ve Ruh Kılıçları. Hasar skHit'ten geçer; çizim ayrı işlevlerdedir ve karşı oyuncuya da gider. */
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
function kdKureFx(s,x,y,z,fx,fz,len,sp,wait){
 KD_KURE_GEO??=new THREE.PlaneGeometry(2,2);const boy=KD_KURE_RENK[kdSkillRank(s.lv||1).index][3],total=wait+len/sp+.22,actor=me,holder=wHold,start=new THREE.Vector3(x,y,z),pos=new THREE.Vector3();
 for(let g=0;g<4;g++){const late=g*.035,m=new THREE.Mesh(KD_KURE_GEO,kdKureMat(s.lv));m.frustumCulled=false;m.renderOrder=8-g;m.name='kd_kure';
  kdFxAdd(m,total,false,(o,k)=>{const t=k*total-late,u=o.material.uniforms;
   if(t<=0||g&&t<wait){o.visible=false;return}
   if(t<wait){const q=kdMagicFocus(actor,holder);pos.copy(q||start);pos.y+=.34;start.copy(pos)}
   else{const d=Math.min(len,(t-wait)*sp),q=Math.min(1,(t-wait)/Math.max(.08,len/sp)),ex=x+fx*d,ez=z+fz*d;pos.set(start.x+(ex-start.x)*(d?1:0),0,start.z+(ez-start.z)*(d?1:0));pos.x=start.x+fx*d;pos.z=start.z+fz*d;pos.y=start.y+(gY(pos.x,pos.z)+1.25-start.y)*q}
   o.position.copy(pos);o.quaternion.copy(camera.quaternion);const grow=t<wait?.35+.65*smoothstepMagic(t/wait):1,end=smoothstepMagic((total-late-t)/.26);
   o.scale.setScalar((1-.12*g)*boy*grow*(1+.05*Math.sin(now*17))*(.6+.4*end));u.uT.value=now+g*.4;u.uA.value=end*(g?.42-.10*g:1)},{priority:2});
 }
}
// Seçili hedefe atılır; menzildeyken çıkar, hedef kımıldasa da ona çarpar ve çevresine sıçrar.
function kdKaraKure(s,t){
 if(!t)return;const wait=kdMagicRelease(s,.25),sp=27,dx=t.x-P.x,dz=t.z-P.z,d=Math.hypot(dx,dz)||1,fx=dx/d,fz=dz/d,x=P.x+fx*.6,z=P.z+fz*.6,len=Math.max(.8,d-.6),renk=kdCasterTone(s,'mag')?.hex||s.col;
 kdKureFx(s,x,P.y+2.1,z,fx,fz,len,sp,wait);later(wait,()=>{playSnd('magic',undefined,undefined,.6,.8);lightBurst(P.x+fx*1.5,P.y+1.6,P.z+fz*1.5,renk,18,.3)});
 later(wait+len/sp,()=>{if(t.dead||Math.hypot(t.x-P.x,t.z-P.z)>26){return}const r=s.radius;kdSkillImpactVfx(s,t.x,t.z,r,1.25);lightBurst(t.x,gY(t.x,t.z)+1.4,t.z,renk,22,.3);playSnd('shatter',t.x,t.z,.42,.85);kdImpactKick(kdSkillRank(s.lv||1).shake);
  for(const e of inR(t.x,t.z,r))if(e!==t&&kdAttackable(e))skHit.call(s,e,s.mult*.55,{slow:.3,slowT:1.5});skHit.call(s,t,s.mult,{slow:.3,slowT:2})});
}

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
 P.mp-=s.mp;cds[i]=s.cd;P.fx=P.fx||{};P.fx.runHalka={v:s.v,t:s.dur,cls:P.cls,lv:s.lv,col:s.col,mult:s.mult,r:s.radius,k:.6};calc();
 ATK.on=false;kdSkillCastVfx(s);if(me)castT=me.an.lock;kdCastVoice(s);playSnd('magic',undefined,undefined,.42);
 log(s.n+': alınan hasar -%'+s.v.toFixed(1)+' · '+Math.round(s.dur)+' sn','#9fd0ff');renderHot();refreshWins();save()
}
function kdTickRunHalka(dt){
 const f=P.fx?.runHalka,on=f?.t>0&&P.cls==='mag'&&!dead&&!!me?.obj;let g=me?.kdRunHalka;
 if(!on){if(g){scene.remove(g);g.geometry.dispose();g.material.dispose();me.kdRunHalka=null;const j=KD_RUN_HALKA.indexOf(g);if(j>=0)KD_RUN_HALKA.splice(j,1)}return}
 if(!g){g=me.kdRunHalka=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({vertexShader:KD_KURE_VS,fragmentShader:KD_HALE_FS,uniforms:{uT:{value:0},uA:{value:0},uTop:{value:new THREE.Color(0x74e6ff)},uBot:{value:new THREE.Color(0x7a6cff)}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false}));g.frustumCulled=false;g.renderOrder=7;g.userData.age=0;scene.add(g);KD_RUN_HALKA.push(g)}
 g.userData.age+=dt;g.userData.at=now;const t=g.userData.age,q=smoothstepMagic(t/.45);
 me.obj.getWorldPosition(g.position);g.position.y+=1.02+(mount?.9:0);g.rotation.set(0,Math.atan2(camera.position.x-g.position.x,camera.position.z-g.position.z),0);
 g.scale.set(1.02*(1.5-.5*q),1.24*(1.5-.5*q),1);g.material.uniforms.uT.value=t;g.material.uniforms.uA.value=q*Math.min(1,f.t/.6);
}
{const prev=update;update=function(dt){prev(dt);if(PAUSED)return;kdTickRunHalka(dt);
 for(let i=KD_RUN_HALKA.length-1;i>=0;i--){const g=KD_RUN_HALKA[i];if(now-g.userData.at>1){scene.remove(g);KD_RUN_HALKA.splice(i,1)}}
 const f=P.fx?.runHalka;if(!(f?.t>0)||dead||P.cls!=='mag'||!f.mult)return;
 f.k-=dt;if(f.k>0)return;f.k=1;const s={n:'Rün Halkası',id:'runhalka',t:'guardRing',lv:f.lv,col:f.col,mult:f.mult,radius:f.r};
 const L=inR(P.x,P.z,f.r).filter(e=>kdAttackable(e)&&moveOk(P.x,P.z,e.x,e.z));if(!L.length)return;
 for(const e of L){skHit.call(s,e,f.mult);kdSkillParticles(s,e.x,gY(e.x,e.z)+1,e.z,12,.5,.35,'burst')}}}

/* ---- Ruh Kılıçları: hedefin üstünde beliren, sırayla inen ışık kılıçları ---- */
// Toplamalı çizilir: üç düzlem üst üste geldiğinde beyaza doymaması için renkler kısıktır.
const KD_RUH_VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const KD_RUH_FS=`varying vec2 vUv;uniform float uA,uT;
 void main(){float y=vUv.y,x=abs(vUv.x*2.-1.);
  float w=y<.70?.30*pow(smoothstep(-.02,.20,y),.8)*(1.-.18*smoothstep(.2,.7,y)):0.,in_=1.-smoothstep(w-.03,w,x),blade=in_*step(y,.70);
  float edge=blade*smoothstep(w-.11,w-.035,x),ridge=exp(-pow(x/.035,2.))*step(y,.68)*smoothstep(.04,.14,y);
  float ry=fract(y*13.),rune=blade*step(.17,y)*step(y,.64)*(1.-smoothstep(.02,.05,abs(x-.10-.05*sin(floor(y*13.)*2.4))))*step(.25,ry)*step(ry,.75);
  float gy=y-.715-.05*x*x,guard=(1.-smoothstep(.60,.72,x))*(1.-smoothstep(.008,.017,abs(gy))),grip=(1.-smoothstep(.05,.085,x))*step(.72,y)*step(y,.92)*(.65+.35*step(.5,fract(y*60.))),pom=1.-smoothstep(.09,.13,length(vec2(x,(y-.94)*5.2)));
  float aura=exp(-max(0.,x-w)*8.)*smoothstep(0.,.12,y)*(1.-smoothstep(.66,.95,y))*(.55+.45*sin(y*34.-uT*24.+x*5.));
  vec3 deep=vec3(.16,.13,.80),ice=vec3(.45,.72,1.);
  vec3 c=deep*(blade*.34+aura*.42)+ice*(edge*.62+guard*.55+grip*.35+pom*.6)+vec3(.80,.90,1.)*(ridge*.30+rune*.55*(.6+.4*sin(uT*9.+y*20.)));
  gl_FragColor=vec4(c*uA*.62,1.);}`;
let KD_RUH_GEO=null;
function kdRuhGeo(){const pos=[],uv=[],idx=[],L=2.9,W=.46;for(let k=0;k<3;k++){const a=k*Math.PI/3,dx=Math.cos(a)*W,dz=Math.sin(a)*W,b=pos.length/3;pos.push(-dx,0,-dz,dx,0,dz,-dx,L,-dz,dx,L,dz);uv.push(0,0,1,0,0,1,1,1);idx.push(b,b+1,b+2,b+1,b+3,b+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g}
const KD_RUH_STEP=.13;
function kdKilicFx(s,x,z,r,n,wait){
 KD_RUH_GEO??=kdRuhGeo();const up=.30,fall=.13,stay=.75;
 for(let i=0;i<n;i++){const a=i*2.4+.6,d=i===n-1?0:r*.58,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d,py=gY(px,pz),hit=wait+i*KD_RUH_STEP,life=hit+stay,big=i===n-1?1.35:1;
  const m=new THREE.Mesh(KD_RUH_GEO,new THREE.ShaderMaterial({vertexShader:KD_RUH_VS,fragmentShader:KD_RUH_FS,uniforms:{uA:{value:0},uT:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false}));
  m.name='kd_ruh_kilic';m.frustumCulled=false;m.renderOrder=7;m.scale.setScalar(big);m.rotation.set(.10*Math.cos(a),a,.10*Math.sin(a));
  kdFxAdd(m,life,false,(o,k)=>{const t=k*life,u=o.material.uniforms;u.uT.value=t;const b=smoothstepMagic((t-(hit-fall-up))/up),f=Math.max(0,Math.min(1,(t-(hit-fall))/fall));
   o.position.set(px,py+4.6*(1-f*f)+.5*(1-b)-.50*f,pz);u.uA.value=b*(1-smoothstepMagic((t-hit-.35)/(stay-.35)))},{priority:2});
 }
}
function kdRuhKilic(s,t){
 const n=s.hits||5,wait=kdMagicRelease(s,.40)+.28,x=t.x,z=t.z,r=s.radius;kdKilicFx(s,x,z,r,n,wait);kdSkillField(s,x,z,r,wait+n*KD_RUH_STEP+.4,true,{priority:1,power:.6});
 for(let i=0;i<n;i++)later(wait+i*KD_RUH_STEP,()=>{const a=i*2.4+.6,last=i===n-1,d=last?0:r*.58,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;
  if(last)kdSkillImpactVfx(s,px,pz,r*.8,1.15);else kdSkillParticles(s,px,gY(px,pz)+.3,pz,20,.7,.45,'burst',0,{priority:1});decal(px,pz,TX.crack,0x3a2f78,last?3.4:1.8,1.6,.6);playSnd(last?'shatter':'swing',px,pz,last?.6:.45,last?.9:1.25);
  if(last)kdImpactKick(kdSkillRank(s.lv||1).shake);inR(x,z,r).forEach(e=>skHit.call(s,e,s.mult*(last?1.4:.9)))});
}
// sınama: kademeyi seçer, hedefsiz ve hedefli atışı ölçer
window.__kure=(lv,hedef=true)=>{const st=kdEnsureSpec(P,true);st.a=[lv,lv,lv,lv,lv];cds.fill(0);P.mp=S.mp;const t=window.__tgt;setTarget(hedef?t:null);const h=t.hp;skill(0);return [cds[0],h]};
window.__P=()=>P;
