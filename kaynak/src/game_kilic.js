/* =================== KILIÇ İZİ VE HAVA KILICI ===================
   İz, gerçek kılıcın yolundan örneklenir; kılıç yavaşken görünmez.
   Hava Kılıcı: kılıcı saran uzun enerji ve dönüş sırasında açılan halkalar. */
const KD_BLADE_TRAILS=[],KD_BLADE_ROWS=16,KD_BLADE_SUB=4;
const KD_BLADE_VS='attribute float aP;varying vec2 v;varying float p;void main(){v=uv;p=aP;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const KD_BLADE_FS=`varying vec2 v;varying float p;uniform vec3 uCol,uHi;uniform float uPow;
 float h(float x){return fract(sin(x*91.7)*4375.5);}
 float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
 void main(){float age=v.x,s=v.y;
  float tail=pow(max(0.,1.-age),1.5),edge=exp(-pow((s-.93)*13.,2.)),body=smoothstep(0.,.75,s)*(1.-smoothstep(.95,1.,s));
  float streak=.55+.45*n(s*26.)*n(s*9.+3.);
  float a=(body*.62*streak+edge*.55)*tail*p*uPow;
  gl_FragColor=vec4(mix(uCol,uHi,edge*(1.-age)*.9),clamp(a,0.,.9));}`;
function kdBladeTrailMake(){
 const n=(KD_BLADE_ROWS-1)*KD_BLADE_SUB+1,g=new THREE.BufferGeometry(),idx=[];
 for(const [k,c] of [['position',3],['uv',2],['aP',1]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*2*c),c).setUsage(THREE.DynamicDrawUsage));
 for(let i=0;i<n-1;i++){const j=i*2;idx.push(j,j+1,j+2,j+1,j+3,j+2)}g.setIndex(idx);g.setDrawRange(0,0);
 const m=new THREE.ShaderMaterial({vertexShader:KD_BLADE_VS,fragmentShader:KD_BLADE_FS,uniforms:{uCol:{value:new THREE.Color(0xb9c8d8)},uHi:{value:new THREE.Color(0xffffff)},uPow:{value:1}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false});
 const mesh=new THREE.Mesh(g,m);mesh.name='kd_blade_trail';mesh.frustumCulled=false;mesh.renderOrder=7;mesh.visible=false;return{mesh,rows:[],t:0,seen:0,last:null}
}
// Kılıç ucu bu hızın altındayken iz yoktur (m/sn).
const kdBladeShow=v=>Math.max(0,Math.min(1,(v-5)/9));
function kdBladeTrail(dt,actor){
 if(P.cls!=='war'||!actor?.an||!wHold||typeof scene==='undefined')return;
 const u=wHold.userData,name=actor.an.cur?.getClip()?.name||'',on=!dead&&u.bladeAxis&&Number.isFinite(u.bladeEnd)&&/^kd_wsk_|^kd_atk|^atk/.test(name)&&actor.an.lock>0;
 let tr=actor.kdBladeTrail;if(!tr){if(!on)return;tr=actor.kdBladeTrail=kdBladeTrailMake();KD_BLADE_TRAILS.push(tr)}
 tr.t+=dt;tr.seen=now;const rows=tr.rows,hava=P.fx?.weaponAura?.t>0,life=hava?.27:.20;
 while(rows.length&&tr.t-rows.at(-1).t>life)rows.pop();
 if(on&&dt>0){
  const len=u.bladeEnd-(u.bladeStart||0),end=u.bladeEnd+(hava?len*.35:0);
  const a=wHold.localToWorld(u.bladeAxis.clone().multiplyScalar(end*.36)),b=wHold.localToWorld(u.bladeAxis.clone().multiplyScalar(end));
  const v=tr.last?b.distanceTo(tr.last)/dt:0;tr.last=b.clone();
  if(v>70)rows.length=0;else{rows.unshift({a,b,t:tr.t,p:kdBladeShow(v)});if(rows.length>KD_BLADE_ROWS)rows.length=KD_BLADE_ROWS}
 }else tr.last=null;
 kdBladeTrailDraw(tr,life);
 const m=tr.mesh.material.uniforms,heavy=/k4|slam|exec/.test(name);
 if(hava){m.uCol.value.setHex(0x35c9e8);m.uHi.value.setHex(0xd6fff6)}else{m.uCol.value.setHex(0x9fb2c6);m.uHi.value.setHex(0xffffff)}
 m.uPow.value=hava?1.1:heavy?1:.82;
}
const kdCat=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
function kdBladeTrailDraw(tr,life){
 const R=tr.rows,n=R.length,g=tr.mesh.geometry;if(n<3||!R.some(r=>r.p>0)){tr.mesh.visible=false;tr.mesh.removeFromParent();return}
 if(!tr.mesh.parent)scene.add(tr.mesh);tr.mesh.visible=true;
 const P0=g.attributes.position,U=g.attributes.uv,A=g.attributes.aP;let k=0;
 for(let i=0;i<n;i++)for(let j=0;j<(i<n-1?KD_BLADE_SUB:1);j++){
  const f=j/KD_BLADE_SUB,q0=R[Math.max(0,i-1)],q1=R[i],q2=R[Math.min(n-1,i+1)],q3=R[Math.min(n-1,i+2)],age=Math.min(1,(tr.t-(q1.t+(q2.t-q1.t)*f))/life),w=q1.p+(q2.p-q1.p)*f;
  for(const [s,e] of [['a',0],['b',1]]){P0.setXYZ(k,kdCat(q0[s].x,q1[s].x,q2[s].x,q3[s].x,f),kdCat(q0[s].y,q1[s].y,q2[s].y,q3[s].y,f),kdCat(q0[s].z,q1[s].z,q2[s].z,q3[s].z,f));U.setXY(k,age,e);A.setX(k++,w)}
 }
 g.setDrawRange(0,Math.max(0,(k/2-1)*6));P0.needsUpdate=U.needsUpdate=A.needsUpdate=true;
}
{const prev=update;update=function(dt){prev(dt);if(PAUSED)return;if(me)kdBladeTrail(dt,me);
 for(let i=KD_BLADE_TRAILS.length-1;i>=0;i--){const t=KD_BLADE_TRAILS[i];if(now-t.seen>1.5){t.mesh.removeFromParent();t.mesh.geometry.dispose();t.mesh.material.dispose();KD_BLADE_TRAILS.splice(i,1);t.rows.length=0;t.dead=true}}
 if(me?.kdBladeTrail?.dead)me.kdBladeTrail=null}}

/* ---- Hava Kılıcı ---- */
const KD_HAVA_FS=`varying vec2 vUv;uniform float uTime,uFade,uPower,uLen;uniform vec3 uColor;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
 void main(){float y=vUv.y/uLen,x=abs(vUv.x*2.-1.);if(y>1.)discard;
  float n=noise(vec2(vUv.x*7.,y*9.-uTime*7.)),m=noise(vec2(vUv.x*17.+4.,y*24.-uTime*12.));
  float leaf=pow(sin(3.14159*pow(clamp(y,0.,1.),.62)),.75)*.80;
  float d=x-leaf*(.80+.26*n);
  float body=1.-smoothstep(-.16,.03,d),core=1.-smoothstep(leaf*.18,leaf*.62,x+.08*m),rim=exp(-pow(d*9.,2.));
  vec3 c=mix(vec3(.04,.62,.86),vec3(.55,.98,1.),core*.8);
  c=mix(c,vec3(.36,1.,.42),rim*.75);c=mix(vec3(.62,.50,1.),c,smoothstep(.02,.20,y));
  float a=(body*(.17+.20*n)+core*(.10+.16*m)+rim*.26)*smoothstep(0.,.05,y);
  gl_FragColor=vec4(c,clamp(a*uFade*uPower,0.,.92));}`;
// Çağrılırken enerji sonuna kadar uzar, sonra güçlendirme boyunca kısa kalır.
function kdHavaLen(t){const g=Math.min(1,t/.34),s=Math.max(0,Math.min(1,(t-1.45)/.5));return Math.max(.05,(1-(1-g)*(1-g))*(1-.40*s*s*(3-2*s)))}
function kdHavaBlade(holder,axis,start,end){
 start=Math.min(start,end*.24);const len=end-start,dir=axis.clone().normalize(),side=new THREE.Vector3(Math.abs(dir.y)<.9?0:1,Math.abs(dir.y)<.9?1:0,0).cross(dir).normalize(),other=dir.clone().cross(side),pos=[],uv=[],idx=[],W=Math.min(.30,len*.24),L=len*2.05;
 for(let a=0;a<3;a++){const r=side.clone().multiplyScalar(Math.cos(a*Math.PI/3)).addScaledVector(other,Math.sin(a*Math.PI/3)),b=pos.length/3;
  for(let j=0;j<=20;j++){const t=j/20;for(const s of [-1,1]){pos.push(...dir.clone().multiplyScalar(start-len*.06+t*L).addScaledVector(r,s*W).toArray());uv.push(s<0?0:1,t)}if(j<20){const k=b+j*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const m=new THREE.ShaderMaterial({uniforms:{uTime:{value:0},uFade:{value:0},uPower:{value:1},uLen:{value:.05},uColor:{value:new THREE.Color(0x60c7ff)}},vertexShader:KD_AURA_VS,fragmentShader:KD_HAVA_FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false});
 const o=new THREE.Mesh(g,m);o.userData.kdWeaponFlame=true;o.renderOrder=6;o.frustumCulled=false;holder.add(o);auraFlames.push(o);
}
const KD_HALKA_FS=`varying vec2 vUv;uniform float uAge,uSeed;uniform vec3 uA,uB;
 float h(float x){return fract(sin(x*127.1)*43758.5);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h(i.x+i.y*57.),b=h(i.x+1.+i.y*57.),c=h(i.x+(i.y+1.)*57.),d=h(i.x+1.+(i.y+1.)*57.);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
 void main(){float r=vUv.y,t=vUv.x;
  float head=uAge*1.75,gap=head-t;float sweep=smoothstep(0.,.03,gap)*exp(-max(0.,gap)*2.4);
  float line=pow(n(vec2(t*5.+uSeed,r*30.+uSeed*7.)),2.2)*1.7+.18*n(vec2(t*90.,r*70.));
  float band=smoothstep(0.,.25,r)*(1.-smoothstep(.55,1.,r));
  float fade=1.-smoothstep(.55,1.,uAge);
  gl_FragColor=vec4(mix(uA,uB,n(vec2(t*3.,r*6.+uSeed))),clamp(line*band*sweep*fade*.85,0.,.8));}`;
// Dönüş sırasında kılıcın çizdiği üç katmanlı halka: mor, altın, camgöbeği.
function kdHavaSpin(x,z,dir){
 const y=gY(x,z),wait=.66*KD_WAR_SKILL_TEMPO;
 for(const [r0,r1,h,a,b,seed,tilt,late] of [[1.0,3.1,.95,0x6a6cff,0xb6a4ff,1.3,.05,0],[1.3,2.5,1.25,0xffb23c,0xffe6a0,5.1,-.07,.05],[1.5,3.5,.55,0x2fc4e6,0xb8fff0,9.7,-.03,.09]]){
  const N=72,pos=[],uv=[],idx=[];for(let i=0;i<=N;i++){const t=i/N,q=t*Math.PI*2-Math.PI/2;for(const s of [0,1]){const r=r0+(r1-r0)*s;pos.push(Math.sin(q)*r,-.16*s*s+.10*Math.sin(q*2+seed),Math.cos(q)*r);uv.push(t,s)}if(i<N){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
  const m=new THREE.ShaderMaterial({uniforms:{uAge:{value:0},uSeed:{value:seed},uA:{value:new THREE.Color(a)},uB:{value:new THREE.Color(b)}},vertexShader:KD_FX_VS,fragmentShader:KD_HALKA_FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false});
  const o=new THREE.Mesh(g,m);o.position.set(x,y+h,z);o.rotation.set(tilt,dir,tilt*.8,'YXZ');o.frustumCulled=false;o.renderOrder=5;kdFxAdd(o,.95,true,null,{priority:2,delay:wait+late});
 }
}

{const attach=kdAttachWeaponAura;kdAttachWeaponAura=function(holder,col){attach(holder,col);const u=holder.userData;if(P.cls==='war'&&P.fx?.weaponAura?.t>0&&u.bladeAxis&&Number.isFinite(u.bladeEnd))kdHavaBlade(holder,u.bladeAxis,u.bladeStart||0,u.bladeEnd)}
 const tick=tickWeaponAura;tickWeaponAura=function(dt){tick(dt);for(const f of auraFlames)if(f.material.uniforms.uLen){f.material.uniforms.uLen.value=kdHavaLen(auraPhase);if(auraPhase>1.5)f.material.uniforms.uFade.value*=.8;for(const a of auraMaterials)for(const m of a.materials)if(m.emissive)m.emissiveIntensity*=.30}}
 // Savaşçıda yerdeki büyük parlak daire yerine kılıç halkaları öne çıkar.
 const cast=kdSkillCastVfx;kdSkillCastVfx=function(s){if(P.cls!=='war'||s.t!=='weaponAura')return cast(s);const t=kdEffectRank(s),x=P.x,z=P.z;
  kdHavaSpin(x,z,face);kdRankCastAccent(s,x,z);kdSkillField(s,x,z,1.9*t.size,1.5,true,{priority:2,power:.42*t.power});kdSkillParticles(s,x,P.y+.12,z,34,1.5,1.6,'rise',0,{priority:2,size:1.05});lightBurst(x,P.y+1.4,z,0x59d8ff,14,.8)}}
