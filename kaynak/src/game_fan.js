/* Ay Işığı • çan. Legacy animation keys preserve saved bindings. */
const KD_FAN_REST=[.18,-.43,.06,.115,-.43,.06,-.18,-.10,.98,0,0,0,0];
const KD_FAN_MOVES=Object.freeze({
 // Each clip has one contact. The first two finish in the next guard
 // instead of returning to idle; third is a full-body turning finisher.
// Hazırlık kısa tutulur: vuruş, tuşa basıldıktan yaklaşık 0,2 sn sonra değer (savaşçının temposu).
 atk1:{d:.61,hit:.2,end:[-.12,-.14,.33,.22,-.32,.02,.56,-.14,.82,.05,.25,.025,.015],k:[
  [.07,.32,-.07,-.23,.24,-.23,.12,-.70,.20,-.69,-.04,-.38,.025,-.04],
  [.2,.10,-.10,.49,.34,-.25,-.10,-.38,.02,.92,.13,.28,.045,.04],
  [.38,-.24,-.13,.36,.28,-.27,-.12,.80,-.06,.59,.10,.50,.035,.04]]},
 atk2:{d:.62,hit:.21,start:[-.12,-.14,.33,.22,-.32,.02,.56,-.14,.82,.05,.25,.025,.015],end:[.31,-.04,-.22,.23,-.16,.25,-.75,.16,-.64,-.05,-.48,.035,-.035],k:[
  [.075,-.20,.01,.26,.32,-.16,.15,.78,.24,.58,-.04,.39,.025,.04],
  [.21,.12,-.07,.46,.29,-.20,.21,-.31,.14,.94,.13,-.24,.045,-.04],
  [.4,.43,-.12,.12,.31,-.16,.22,-.93,-.12,.35,.065,-.51,.040,-.05]]},
 atk3:{d:.8,hit:.41,start:[.31,-.04,-.22,.23,-.16,.25,-.75,.16,-.64,-.05,-.48,.035,-.035],k:[
  [.07,.27,.06,-.18,.18,-.15,.28,-.63,.25,-.72,-.05,-.30,.04,-.04],
  [.18,.44,-.03,.08,.38,-.14,.10,-.94,.16,.28,.06,.12,.07,.045],
  [.31,.44,-.05,.18,.35,-.19,.12,-.92,.07,.39,.10,.20,.065,.04],
  [.41,.18,-.12,.48,.30,-.25,-.10,-.22,-.08,.97,.20,.32,.075,.04],
  [.58,-.12,-.20,.32,.24,-.35,.04,.55,-.18,.82,.10,.35,.045,.02]]},
 // Üçüncü vuruş: ikinci savuruşun bittiği yerden öne dürtme, bitirici oradan başlar.
 atk4:{d:.58,hit:.19,start:[.31,-.04,-.22,.23,-.16,.25,-.75,.16,-.64,-.05,-.48,.035,-.035],end:[.31,-.04,-.22,.23,-.16,.25,-.75,.16,-.64,-.05,-.48,.035,-.035],k:[
  [.07,.30,-.02,-.16,.26,-.18,.20,-.80,.22,-.40,-.04,-.42,.03,-.04],
  [.19,.02,-.06,.52,.34,-.26,-.08,-.12,.04,.98,.17,.34,.055,.03],
  [.35,.16,-.14,.34,.28,-.20,.10,-.44,.10,.62,.06,-.10,.04,-.01]]},
 ilahidarbe:{d:.94,hit:.35,k:[ // sıçrayıp çanı iki elle indirir
  [.17,.10,.47,-.14,.12,.42,-.04,.05,.97,-.24,-.20,-.10,.0,0],
  [.35,.13,-.20,.50,.20,-.14,.36,.05,-.62,.78,.36,.06,.17,0],
  [.58,.24,-.24,.36,.24,-.26,.18,.10,-.50,.86,.16,.04,.09,0]]},
 ruhmizrak:{d:1.02,hit:.35,k:[ // geri çekilir, uzun adımla ileri saplar
  [.18,.34,.05,-.34,.06,.10,.44,.10,.10,-.99,-.10,-.72,.05,.04],
  [.35,.02,.07,.62,.42,-.06,-.34,.0,.08,1,.16,.60,.10,-.02],
  [.62,.10,-.04,.48,.38,-.14,-.22,.0,-.05,1,.08,.34,.06,0]]},
 kutsal:{d:1.12,hit:.35,k:[
  [.16,.18,.24,.19,.19,.19,.24,-.30,.89,.34,-.10,-.10,.018,-.02],
  [.35,.43,.12,.03,.44,.06,.04,-.86,.43,.27,-.06,.08,.045,.01],
  [.72,.34,-.09,.21,.32,-.08,.21,-.71,-.03,.70,.045,-.05,.018,-.02]]},
 yargi:{d:1.48,hit:1.20,k:[
  [.28,.28,.35,-.08,.15,.27,.17,-.43,.89,.13,-.12,-.27,.02,-.04],
  [.70,.29,.40,.12,.31,.27,.16,-.33,.94,.05,-.10,.12,.026,.04],
  [1.20,.38,.04,.37,.39,-.12,.12,-.55,-.16,.82,.14,.31,.055,.04]]},
 ejderalev:{d:1.30,hit:.25,k:[
  [.12,.24,.12,-.13,.22,-.08,.18,-.71,.47,-.53,-.05,-.28,.02,-.035],
  [.25,.26,-.04,.47,.31,-.15,.23,-.30,.03,.95,.19,.32,.06,.05],
  [.58,.38,.03,.32,.35,-.04,.23,-.72,.22,.66,.13,-.20,.045,-.035],
  [.99,.26,-.10,.32,.29,-.18,.19,-.36,-.07,.93,.06,.08,.02,.01]]},
 ruhpence:{d:1.04,hit:.25,k:[
  [.12,.34,.08,-.16,.19,-.19,.11,-.85,.09,-.51,-.035,-.32,.025,-.04],
  [.25,-.13,-.09,.48,.31,-.22,-.12,.35,.08,.93,.14,.43,.06,.045],
  [.48,.39,.06,.34,.36,-.11,.21,-.92,.21,.31,.06,-.42,.04,-.045],
  [.72,.25,-.20,.26,.19,-.27,.09,-.5,-.28,.82,.04,-.12,.02,-.01]]},
 kadimnefes:{d:1.16,hit:.35,k:[
  [.18,.26,.29,-.03,.19,.04,.33,-.40,.87,-.28,-.10,-.23,.02,-.03],
  [.35,-.10,-.01,.47,.36,-.14,.20,.10,-.06,.99,.20,.40,.065,.04],
  [.74,.20,-.08,.40,.25,-.16,.30,-.46,.16,.87,.10,.10,.035,.018]]},
 ejderfirt:{d:1.28,hit:.40,k:[
  [.21,.22,.27,-.10,.24,.18,.22,-.50,.79,-.34,-.09,-.38,.026,-.04],
  [.40,.44,.13,.14,.42,.06,.11,-.94,.27,.18,.05,.38,.045,.06],
  [.67,.26,.19,.34,.33,.23,.27,-.28,.72,.63,.03,-.24,.024,-.03],
  [.94,.23,-.19,.27,.23,-.25,.12,-.40,-.24,.88,.05,.10,.02,.012]]},
 aykutsama:{d:1.16,hit:.62,k:[ // yükselir, ellerini göğe açar, yavaşça döner
  [.22,.10,-.12,.36,.10,-.12,.36,-.10,.55,.82,.10,0,.05,0],
  [.46,.20,.40,.16,.20,.40,.16,-.10,.96,.20,-.10,0,0,0],
  [.66,.28,.45,.02,.28,.45,.02,0,1,0,-.16,0,0,0],
  [.92,.46,.05,.10,.46,.05,.10,-.60,.60,.40,-.03,0,0,0]]},
 ejderyankisi:{d:1.36,hit:.68,k:[ // kendi ekseninde tam tur, sonra yere çöküp vurur
  [.16,.46,.02,-.08,-.10,.05,.36,-.98,.10,-.10,.02,-.55,.04,.03],
  [.46,.52,.12,.06,.50,.10,.04,-.98,.15,.05,-.04,.10,.0,0],
  [.68,.10,-.36,.44,.42,.16,-.14,.0,-.85,.52,.42,.12,.24,.02],
  [.98,.20,-.32,.32,.34,-.10,-.02,.0,-.6,.8,.20,.06,.13,.01]]},
 goldspirit:{d:1.14,hit:.42,k:[ // tek dize iner, çanı alnına götürür, kalkarken göğe tutar
  [.24,.02,.14,.28,.04,.10,.28,.0,.98,.16,.20,0,.26,0],
  [.42,.04,.22,.24,.06,.16,.26,.0,1,.05,.10,0,.24,0],
  [.66,.08,.50,.06,.36,-.34,.02,.05,1,.0,-.12,-.18,.0,-.05],
  [.88,.12,.40,.14,.32,-.36,.04,.0,.9,.4,-.05,-.08,.0,-.02]]}
});
function kdFanDefinition(name){return KD_FAN_MOVES[name]}
function kdFanMotion(name,time){
 const m=kdFanDefinition(name);if(!m)return KD_FAN_REST;
 const frames=[[0,...(m.start||KD_FAN_REST)],...m.k,[m.d,...(m.end||KD_FAN_REST)]],t=THREE.MathUtils.clamp(time,0,m.d);
 let i=1;while(i<frames.length-1&&frames[i][0]<t)i++;
 const a=frames[i-1],b=frames[i],v=(t-a[0])/(b[0]-a[0]),u=v*v*(3-2*v);
 if(!name.startsWith('atk'))return a.slice(1).map((x,j)=>x+(b[j+1]-x)*u);
 const prev=frames[Math.max(0,i-2)],next=frames[Math.min(frames.length-1,i+1)],v2=v*v,v3=v2*v,span=b[0]-a[0];
 const values=a.slice(1).map((x,j)=>{
  const y=b[j+1],slope=(y-x)/span,limit=m=>slope===0||m*slope<=0?0:Math.sign(m)*Math.min(Math.abs(m),2*Math.abs(slope));
  const d0=i===1?slope:limit((y-prev[j+1])/(b[0]-prev[0])),d1=i===frames.length-1?0:limit((next[j+1]-x)/(next[0]-a[0]));
  return (2*v3-3*v2+1)*x+(v3-2*v2+v)*span*d0+(-2*v3+3*v2)*y+(v3-v2)*span*d1
 });
 const from=new THREE.Vector3(...a.slice(7,10)).normalize(),to=new THREE.Vector3(...b.slice(7,10)).normalize();
 const direction=from.applyQuaternion(new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(from,to),v));values.splice(6,3,...direction.toArray());return values;
}
// Yeteneğin bütün beden hareketi: [yükselme, ileri kayma, dönüş (tur), adım açıklığı]. Her yetenek ayrı bir gövde dili taşır.
const KD_FAN_BODY=Object.freeze({
 ilahidarbe:(t,S)=>({up:.46*Math.sin(Math.PI*Math.max(0,Math.min(1,(t-.04)/.30))),z:.16*S(t,.05,.35)*(1-S(t,.62,.94)),yaw:0,open:.10*S(t,.28,.36)*(1-S(t,.60,.94)),tuck:.17*Math.sin(Math.PI*Math.max(0,Math.min(1,(t-.06)/.27)))}),
 ruhmizrak:(t,S)=>({up:0,z:(-.12*S(t,.02,.18)+.46*S(t,.19,.35))*(1-S(t,.60,1.0)),yaw:0,lunge:.52*S(t,.17,.34)*(1-S(t,.62,1.0))}),
 aykutsama:(t,S)=>({up:.26*S(t,.16,.55)*(1-S(t,.80,1.12)),z:0,yaw:-S(t,.14,1.02),hang:S(t,.18,.5)*(1-S(t,.80,1.10))}),
 ejderyankisi:(t,S)=>({up:.16*Math.sin(Math.PI*Math.max(0,Math.min(1,(t-.30)/.34))),z:0,yaw:-S(t,.10,.58),open:.20*S(t,.50,.68)*(1-S(t,.98,1.34))}),
 goldspirit:(t,S)=>({up:0,z:0,yaw:0,kneel:S(t,.04,.24)*(1-S(t,.46,.68))})
});
function kdFanSpin(t){
 // A 360-degree step-turn; accelerated through the cut, ending forward.
 const f=THREE.MathUtils.smoothstep(t,.10,.73);return -Math.PI*2*f;
}

const KD_FAN_RADIUS=.535;
function kdMakeFan(tier=0){
 const g=new THREE.Group(),V=(x,y,z)=>new THREE.Vector3(x,y,z),tips=[];
 const metal=(color,m=.6)=>new THREE.MeshStandardMaterial({color,metalness:m,roughness:.32,side:THREE.DoubleSide});
 const gold=metal(0xe8b563),blue=metal([0x344969,0x387475,0x899bba,0x622d59,0x822823][tier]||0x344969,.38),jade=metal(0x88edff,.21),steel=metal(0xc9e4f8,.52);
 const fine=typeof kdTierWeapon==='function'?kdTierWeapon('spi',tier):null;
 function part(geo,mat,y=0){const o=new THREE.Mesh(geo,mat);o.position.y=y;g.add(o);return o}
 function lathe(path,mat){return part(new THREE.LatheGeometry(path.map(p=>new THREE.Vector2(...p)),24),mat)}
 if(fine){fine.traverse(o=>{if(!o.isMesh)return;const c=new THREE.Mesh(o.geometry.clone(),o.material.clone());c.material.customProgramCacheKey=o.material.customProgramCacheKey;c.castShadow=true;g.add(c)});
  g.kdFanTipMesh=part(new THREE.OctahedronGeometry(.036),new THREE.MeshStandardMaterial({color:[0,0x88ffd8,0xb48cff,0xff8a5a,0xff9cc0,0x9cacff,0xff5a4a,0x8ad4ff,0x5affb0,0xffc04a][tier]||0xffffff,metalness:.2,roughness:.2}),.455);g.kdFanTipMesh.scale.y=1.4;g.kdFanTipMesh.userData.kdFanMetalTips=true;
 }else{
 lathe([[0,-.147],[.021,-.126],[.021,-.10],[.016,-.085],[.017,.119],[.025,.135],[.018,.15],[.022,.238],[0,.26]],blue);
 lathe([[0,-.146],[.024,-.13],[.031,-.107],[.023,-.091],[.018,-.09],[.017,-.084],[.016,-.084]],gold);
 for(const y of [.095,.126,.209])part(new THREE.CylinderGeometry(.029,.026,.013,16),gold,y);
 part(new THREE.OctahedronGeometry(.024),jade,-.144);
 lathe([[0,.208],[.051,.24],[.082,.278],[.096,.38],[.114,.427],[.139,.46],[.132,.475],[.102,.445],[.076,.382],[.062,.285],[0,.259]],blue);
 for(const [r,y] of [[.079,.275],[.09,.323],[.114,.428],[.135,.466]])part(new THREE.TorusGeometry(r,.006,6,28),gold,y).rotation.x=Math.PI/2;
 // A dark rolled bell lip and shallow stamped medallions, all within the
 // measured blade/tip envelope. The geometry is genuinely dimensional.
 lathe([[.119,.446],[.137,.453],[.143,.465],[.139,.475],[.131,.472]],blue);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,m=part(new THREE.OctahedronGeometry(.015),gold,.409);
  m.position.set(Math.cos(a)*.109,.407,Math.sin(a)*.109);m.rotation.y=-a;m.scale.set(.50,1.6,.50);}

 part(new THREE.CylinderGeometry(.009,.009,.22,8),gold,.36);
 g.kdFanTipMesh=part(new THREE.OctahedronGeometry(.043),jade.clone(),.472);g.kdFanTipMesh.scale.y=1.46;g.kdFanTipMesh.userData.kdFanMetalTips=true;
 // Four forged crescent flanges with a silver bevel and a gold inner ridge.
 const crescent=new THREE.Shape();crescent.moveTo(.036,.234);crescent.quadraticCurveTo(.11,.267,.163,.216);
 crescent.quadraticCurveTo(.121,.322,.193,.518);crescent.lineTo(.101,.426);crescent.lineTo(.064,.296);crescent.closePath();
 const wing=new THREE.ExtrudeGeometry(crescent,{depth:.013,bevelThickness:.005,bevelSize:.005,bevelSegments:1,curveSegments:9}).translate(0,0,-.0065);
 const colors=new Float32Array(wing.attributes.position.count*3);
 for(const group of wing.groups)for(let i=group.start;i<group.start+group.count;i++)(group.materialIndex?steel:gold).color.toArray(colors,3*i);
 wing.setAttribute('color',new THREE.BufferAttribute(colors,3));wing.clearGroups();steel.vertexColors=true;steel.color.setHex(0xffffff);
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2;
  part(wing,steel).rotation.y=-a;
  const gem=part(new THREE.OctahedronGeometry(.022),jade,.362);
  gem.position.set(.092*Math.cos(a+.7854),.362,.092*Math.sin(a+.7854));gem.scale.y=1.9;
 }}
 for(let i=0;i<4;i++){const a=i*Math.PI/2,x=Math.cos(a),z=Math.sin(a);
  tips.push(.193*x,.518,.193*z,.135*Math.cos(a+.52),.466,.135*Math.sin(a+.52),.135*Math.cos(a+1.05),.466,.135*Math.sin(a+1.05));
 }
 tips.push(0,.53,0);
 g.name='Ay Çanı';g.userData={axis:V(0,1,0),bladeStart:.225,bladeEnd:KD_FAN_RADIUS,len:.703,kdBell:true,kdFan:true,kdTipPositions:tips};return g;
}
function kdFanMount(actor,it){
 const root=actor.obj,{V,bone}=kdMageMath(root),hand=bone('RightHand');if(!hand)return null;
 const along=V(0,1,0),across=V(-.73,0,.68).normalize(),normal=across.clone().cross(along).normalize();
 const ws=Math.max(.00001,hand.getWorldScale(V()).x);
 if(ws<.06){kdPrepareSpiritGrip(root,hand,across,along,normal);kdSpiritGrip(root,true)}
 const grip=ws<.06?V(0,8.9,-.65).addScaledVector(along,1.4).addScaledVector(normal,2.8):along.clone().multiplyScalar(.098/ws).addScaledVector(normal,.024/ws);
 const holder=new THREE.Group(),inner=kdMakeFan(it.tier||0);
 holder.name='kd_fan_equipped';holder.position.copy(grip);holder.scale.setScalar(1/ws);
 // Handle axis is across the fingers. Its broad face rests along the palm.
 const binormal=along.clone().cross(across).normalize();
 holder.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(along,across,binormal));
 // The compact pivot grip is grasped diagonally through the palm, so
 // gravity points the open blade toward the ground instead of standing
 // sideways like a shield. The handle centre remains inside the fist.
 holder.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),-1.48));
 holder.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),.40));
 holder.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),.55));
 const strikeFrame=holder.quaternion.clone();
 // Ay Çanı +Y ekseni. Avuç merkezi ve elin doğal hareketi sabit.
 // 54° kamera ve 6,4 m uzaklıkta önden ölçülen taşıma açısı yaklaşık 25°.
 if((it.tier||0)===0)holder.quaternion.set(.72711317,.40474663,.13436790,.53798872).normalize();
 holder.add(inner);holder.userData={kdFan:true,bladeAxis:V(0,1,0),bladeStart:.225,bladeEnd:KD_FAN_RADIUS,kdWeaponScale:1};
 kdFanConfigureLight(holder,inner,it.plus||0);
 kdBindWeaponSocket(actor,holder,'Right','fan');actor.kdFan={hand,grip,holder,inner,saved:null,localFrame:strikeFrame,carryFrame:holder.quaternion.clone(),raised:!it.tier};return holder;
}
// One small light per metal tip. The cloth, hinges, ribs and grip retain
// their actual PBR materials even when the persistent class aura is active.
function kdFanConfigureLight(holder,inner,plus=0){
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(inner.userData.kdTipPositions,3));
 const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending,toneMapped:false,
  uniforms:{uColor:{value:new THREE.Color(0xffd28a)},uStrength:{value:0},uTime:{value:0}},
  vertexShader:'uniform float uTime; varying float vPulse; void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(108.0/max(1.0,-p.z),3.0,16.0);vPulse=.78+.22*sin(uTime*5.+position.x*36.);}',
  fragmentShader:'uniform vec3 uColor;uniform float uStrength;varying float vPulse;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float halo=exp(-r*r*4.5),core=exp(-r*r*23.);gl_FragColor=vec4(mix(uColor,vec3(1.,.95,.83),core*.65),(halo*.45+core*.48)*uStrength*vPulse*(1.-smoothstep(.8,1.,r)));}'});
 const points=new THREE.Points(geo,material);points.name='kd_fan_tip_sparks';points.renderOrder=8;points.frustumCulled=false;points.visible=false;inner.add(points);
 // The permanent halo lives at the fan pivot inside the right fist, not
 // at the free palm, blade tip or world position. Billboard in view space
 // so a wrist turn cannot flatten the round light into a thin line.
 const halo=new THREE.Mesh(new THREE.PlaneGeometry(.01,.01),new THREE.ShaderMaterial({
  transparent:true,depthTest:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,
  uniforms:{uColor:{value:new THREE.Color(0xffbc58)},uStrength:{value:0},uTime:{value:0},uSize:{value:1}},
  vertexShader:'uniform float uSize;varying vec2 vUv; void main(){vUv=uv;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=(uv-.5)*.73*uSize;gl_Position=projectionMatrix*p;}',
  fragmentShader:`
   varying vec2 vUv;uniform vec3 uColor;uniform float uStrength,uTime;
   void main(){
    vec2 p=(vUv-.5)*2.;float r=length(p),a=atan(p.y,p.x),t=uTime;
    if(r>1.)discard;
    float ring=exp(-pow((r-.67-.027*sin(a*5.+t*3.))/.085,2.));
    float wave=.62+.38*cos(a*6.-t*4.+r*12.);
    float filaments=pow(.5+.5*sin(a*9.+r*18.-t*5.),7.)*exp(-pow((r-.54)/.23,2.));
    float rim=exp(-pow((r-.83)/.045,2.))*(.25+.75*pow(.5+.5*cos(a*3.+t*2.),4.));
    float centre=exp(-r*r*16.),haze=exp(-r*r*4.);
    vec3 gold=mix(uColor,vec3(1.,.93,.68),clamp(centre*.75+ring*.36,0.,1.));
    vec3 rgb=mix(gold,vec3(.55,.37,.94),rim*.65);
    float alpha=(ring*.72*wave+filaments*.25+rim*.38+centre*.30+haze*.20)*uStrength*(1.-smoothstep(.91,1.,r));
    gl_FragColor=vec4(rgb,min(.84,alpha));
   }`}));
 halo.name='kd_fan_right_hand_halo';halo.userData.kdFanAuraEffect=true;halo.renderOrder=9;halo.frustumCulled=false;halo.visible=false;inner.add(halo);
 const base=plus>=9?{col:0xffb64a,power:.40}:plus>=7?{col:0xffe095,power:.28}:plus>=4?{col:0x8bc7ff,power:.16}:null;
 holder.kdFanLight={tips:inner.kdFanTipMesh.material,points,halo,base,aura:null,cast:null,clock:0};kdFanRefreshTipLight(holder);
}
function kdFanRefreshTipLight(holder){
 const l=holder?.kdFanLight;if(!l)return;
 const v=l.cast?.power>.015?l.cast:l.aura?.power>.015?l.aura:l.base,col=v?.col??0,power=THREE.MathUtils.clamp(v?.power||0,0,1);
 l.tips.emissive.setHex(col);l.tips.emissiveIntensity=power*1.15;
 l.points.material.uniforms.uColor.value.setHex(col);l.points.material.uniforms.uStrength.value=power;l.points.material.uniforms.uTime.value=l.clock;l.points.visible=power>.035;
 const auraPower=THREE.MathUtils.clamp(l.aura?.power||0,0,1),u=l.halo.material.uniforms;
 u.uColor.value.setHex(l.aura?.col??0xffbc58);u.uStrength.value=auraPower;u.uTime.value=l.clock;u.uSize.value=l.aura?.size||1;l.halo.visible=auraPower>.035;
}
function kdFanSetTipAura(holder,col,power,size=1){
 const l=holder?.kdFanLight;if(!l)return;l.aura=power>0?{col,power,size}:null;kdFanRefreshTipLight(holder);
}
function kdFanSetCastGlow(actor,col){
 const holder=actor?.kdFan?.holder,l=holder?.kdFanLight;if(!l)return;
 l.cast={action:actor.an.cur,col,power:.18};kdFanRefreshTipLight(holder);
}
// Ay Çanı • Kutsama. Sadece kabul edilen kullanımda yarat, sonraki atışlarda yeniden kullan.
function kdBellPearlStart(actor,power=VQ()){
 const r=actor?.kdFan;if(!r?.raised)return;
 if(r.pearl)r.pearl.group.visible=false;
 if(!(power>0))return;
 if(!r.pearl){
  const group=new THREE.Group();group.name='ay_sedef';r.inner.add(group);
  function arc(radius,tube,length,color){
   const geometry=new THREE.TorusGeometry(radius,tube,5,40,length).rotateX(Math.PI/2);
   const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color,transparent:true,depthWrite:false,toneMapped:false}));
   group.add(mesh);return mesh
  }
  const lip=arc(.147,.008,2.55,0xd9fff2),wrist=arc(.047,.006,3.9,0x47c8c4),wave=arc(.15,.005,5.82,0x90f3eb);
  lip.position.y=wave.position.y=.468;
  r.pearl={group,lip,wrist,wave};
 }
 Object.assign(r.pearl,{age:0,power:Math.min(1,power),action:actor.an.cur});
 r.pearl.group.visible=true;kdBellPearlTick(actor,0)
}
function kdBellPearlTick(actor,dt){
 const r=actor.kdFan,p=r.pearl;if(!p?.group.visible)return;
 const t=p.age+=Math.max(0,dt),{group,lip,wrist,wave,power}=p;
 if(t>=.72||!r.holder.parent||actor.an.cur!==p.action||(dead||mount)){
  group.visible=false;return
 }
 const fade=1-THREE.MathUtils.smoothstep(t,.31,.72);
 lip.rotation.y=6.28*t/.72;lip.material.opacity=power*fade;
 wrist.visible=t<.36&&power>.45;
 if(wrist.visible){
  r.inner.worldToLocal(r.hand.getWorldPosition(wrist.position));
  wrist.quaternion.copy(r.holder.quaternion).invert();
  wrist.material.opacity=.94*power*Math.sin(Math.PI*t/.36)
 }
 wave.position.y=.468+.18*t;wave.rotation.y=-t*2;wave.scale.setScalar(1+1.32*(1-(1-t/.72)**2));
 wave.material.opacity=.8*power*fade
}
function kdFanTipTick(actor,dt){
 if(actor?.kdFan?.pearl)kdBellPearlTick(actor,dt);
 const holder=actor?.kdFan?.holder,l=holder?.kdFanLight;if(!l)return;l.clock+=Math.max(0,dt);
 if(l.cast){const a=actor.an.cur,c=a?.getClip();if(dead||!holder.parent||!a||a!==l.cast.action||!c?.name.startsWith('kd_magic_'))l.cast=null;
  else{const t=Math.max(0,a.time||0),d=c.duration,hit=c.userData?.hit??d*.43,fade=THREE.MathUtils.smoothstep(t,0,Math.max(.08,hit*.72))*(1-THREE.MathUtils.smoothstep(t,Math.min(d-.04,hit+.095),d));
   l.cast.power=Math.min(.96,(.23+.73*fade)*Math.min(1,Math.max(0,(d-t)/.065)));if(t>=d)l.cast=null}}
 kdFanRefreshTipLight(holder);
}
function kdFanRestore(actor){const r=actor?.kdFan;if(r?.saved){r.hand.quaternion.copy(r.saved);r.saved=null}}
function kdFanDetach(actor){const r=actor?.kdFan;if(!r)return;kdWeaponRigRestore(actor);kdFanRestore(actor);kdSpiritGrip(actor.obj,false);kdUnbindWeaponSocket(actor,r.holder);const geo=new Set(),mat=new Set();r.inner.traverse(o=>{if(o.isMesh||o.isPoints){geo.add(o.geometry);for(const m of [].concat(o.material))mat.add(m)}});geo.forEach(g=>g.dispose());mat.forEach(m=>m.dispose());actor.kdFan=null}
function kdFanPose(actor){
 const r=actor?.kdFan;if(!r)return;const a=actor.an.cur,name=a?.getClip()?.name||'idle';
 // Temasta kdCanBilek ile aynı yerel eksene dön. Kavrama merkezi yerinde kalır.
 if(r.raised){
  const clip=a?.getClip(),t=a?.time||0,d=clip?.duration||1;
  const active=/^kd_(fan_atk|magic_)/.test(name);
  const k=active?THREE.MathUtils.smoothstep(t,0,.11)*(1-THREE.MathUtils.smoothstep(t,d-.13,d)):0;
  r.holder.quaternion.copy(r.carryFrame).slerp(r.localFrame,k);
 }
 if(['death','hit','ride'].includes(name))return;
 const {V,q,set}=kdMageMath(actor.obj),facing=q(actor.obj),run=name==='run',moving=run||name==='walk',time=a?.time||0,phase=time/(a?.getClip()?.duration||1);
 const mode=name.startsWith('kd_fan_')?name.slice(7):name.startsWith('kd_magic_')?name.slice(9):'',f=kdFanMotion(mode,time);
 // Retain the animated forearm/hand relation while carrying the fan. A
 // full world-space alignment was twisting the wrist sharply backwards.
 if(name.startsWith('kd_fan_atk')&&a?.getClip()?.userData?.kdFanWrist){r.holder.updateWorldMatrix(true,true);return}
 if(!mode||!kdFanDefinition(mode)){
  // New carry clips already place the palm and forearm anatomically.
  // Never rotate the wrist a second time in idle, walk or run.
  if(a?.getClip()?.userData?.kdGaitVersion===2){r.holder.updateWorldMatrix(true,true);return}
  const wrist=q(r.hand),from=V(0,1,0).applyQuaternion(r.localFrame).applyQuaternion(wrist).normalize();
  const to=V(-.48,-.85,.18+(moving?.14*Math.cos(phase*2*Math.PI):0)).normalize().applyQuaternion(facing);
  const delta=new THREE.Quaternion().setFromUnitVectors(from,to),angle=delta.angleTo(new THREE.Quaternion());
  const limited=new THREE.Quaternion().slerp(delta,Math.min(1,.78/Math.max(.001,angle)));
  if(!r.saved)r.saved=r.hand.quaternion.clone();set(r.hand,limited.multiply(wrist));r.holder.updateWorldMatrix(true,true);return;
 }
 const radial=V(f[6],f[7],f[8]);
 radial.normalize();
 // Side-on carry in a relaxed hand; during strikes the fan face follows its
 // own radial motion. The orthogonal frame avoids rotating the model off-axis.
 const desiredNormal=V(-.52,.16,.84);
 desiredNormal.addScaledVector(radial,-desiredNormal.dot(radial));
 if(desiredNormal.lengthSq()<.01)desiredNormal.set(-1,0,0).addScaledVector(radial,radial.x);
 desiredNormal.normalize();
 const side=radial.clone().cross(desiredNormal).normalize();
 const dest=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,radial,desiredNormal)).premultiply(facing).multiply(r.localFrame.clone().invert());
 const current=q(r.hand),angle=current.angleTo(dest),definition=kdFanDefinition(mode),fade=THREE.MathUtils.smoothstep(time,0,.14)*(1-THREE.MathUtils.smoothstep(time,definition.d-.16,definition.d));if(!r.saved)r.saved=r.hand.quaternion.clone();set(r.hand,current.slerp(dest,fade*Math.min(1,.93/Math.max(.001,angle))));r.holder.updateWorldMatrix(true,true);
}
function kdFanClips(g,height){
 const root=SkeletonUtils.clone(g.scene);root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(root,true),scale=height/(bb.max.y-bb.min.y);root.scale.multiplyScalar(scale);root.position.y=-bb.min.y*scale;
 const idle=g.animations.find(c=>c.name==='idle');if(!idle)return false;
 const mix=new THREE.AnimationMixer(root);mix.clipAction(idle).play();mix.update(0);root.updateMatrixWorld(true);
 const {V,q,p,rot,bone,set,pos,ik}=kdMageMath(root),H=bone('Hips'),S=bone('Spine'),M=bone('Spine1'),C=bone('Spine2'),N=bone('Neck'),F=bone('Head');
 const legs=['Left','Right'].map((name,i)=>({sign:i===0?1:-1,a:bone(name+'UpLeg'),b:bone(name+'Leg'),c:bone(name+'Foot'),clav:bone(name+'Shoulder'),arm:bone(name+'Arm'),elbow:bone(name+'ForeArm'),hand:bone(name+'Hand')}));
 if(!H||!S||!M||!C||!N||!F||legs.some(l=>!l.a||!l.b||!l.c||!l.arm||!l.elbow||!l.hand))return false;
 const bones=[];root.traverse(b=>{if(b.isBone)bones.push(b)});const rest=bones.map(b=>({b,p:b.position.clone(),q:b.quaternion.clone()})),base=p(H),baseQ=new Map([H,S,M,C,N,F].map(b=>[b,q(b)]));
 for(const l of legs){l.foot=p(l.c);l.footQ=q(l.c);l.wrist=p(l.hand);l.wristQ=q(l.hand);l.foreQ=q(l.elbow)}
 for(const [name,m] of Object.entries(KD_FAN_MOVES)){
  const melee=name.startsWith('atk'),n=Math.ceil(m.d*48),times=Array.from({length:n+1},(_,i)=>m.d*i/n),data=bones.map(()=>[]),hips=[];
  for(const time of times){
   for(const a of rest){a.b.position.copy(a.p);a.b.quaternion.copy(a.q)}root.updateMatrixWorld(true);
   const f=kdFanMotion(name,time),[rx,ry,rz,lx,ly,lz,,,,lean,turn,drop,roll]=f,w=Math.sin(Math.PI*time/m.d),effort=melee?Math.max(Math.abs(turn),Math.abs(lean)*2,Math.abs(roll)*2):w,step=melee?Math.sin(Math.PI*time/m.d)**2:0,[fh,fs,fm]=kdSira(t=>kdFanMotion(name,t),time),yuk=kdAgirlik(time,m.hit||m.d*.4,m.d),on=name==='atk2'?-1:1;
   const B=melee?null:KD_FAN_BODY[name]?.(time,THREE.MathUtils.smoothstep);pos(H,base.clone().add(V(-.022*effort+.022*on*yuk,-drop+(B?B.up-(B.lunge||0)*.16:0),Math.max(0,lean)*(melee?.22:.13)+(melee?.045:.018)*yuk+(B?.z||0))));set(H,rot(fh[9]*.35,fh[10]*.44,fh[12]*.42).multiply(baseQ.get(H)));
   set(S,rot(fs[9]*.6,fs[10]*.57,fs[12]*.3).multiply(baseQ.get(S)));set(M,rot(fm[9]*.82,fm[10]*.80,fm[12]*.65).multiply(baseQ.get(M)));set(C,rot(lean,turn,roll).multiply(baseQ.get(C)));set(N,rot(-lean*.28,-turn*.35,-roll*.23).multiply(baseQ.get(N)));set(F,rot(-lean*.42,-turn*.26,-roll*.35).multiply(baseQ.get(F)));
   for(const l of legs){
    const lead=(name==='atk2'?l.sign<0:l.sign>0);let foot;
    if(melee){
     // Alternate the leading foot; boundary offsets derived from shared
     // guard pose so transitions never insert a neutral standing frame.
     const spin=name==='atk3',u=time/m.d,shift=THREE.MathUtils.clamp(turn*.32,-.15,.15);
     const lift=spin?(l.sign<0?.07*Math.sin(Math.PI*THREE.MathUtils.clamp((time-.14)/.30,0,1)):.065*Math.sin(Math.PI*THREE.MathUtils.clamp((time-.42)/.34,0,1))):lead?.075*Math.sin(Math.PI*u)**3:.032*Math.sin(Math.PI*THREE.MathUtils.clamp((u-.48)/.52,0,1))**2;
     foot=l.foot.clone().add(V(l.sign*.025*effort,lift,l.sign*shift+(lead?(spin?.15:.23):-.12)*step));
    }else {foot=l.foot.clone().add(V(l.sign*.025*w,0,l.sign*.045*w));if(B){foot.add(V(l.sign*(B.open||0),B.up+(B.tuck||0)*(l.sign>0?1:.55),B.z*(l.sign>0?1:.15)+(l.sign>0?B.lunge||0:-(B.lunge||0)*.42)));if(B.hang)foot.add(V(-l.sign*.05*B.hang,(l.sign<0?.10:.0)*B.hang,-(l.sign<0?.12:.03)*B.hang));if(B.kneel&&l.sign<0)foot.add(V(0,.05*B.kneel,-.34*B.kneel));if(B.kneel&&l.sign>0)foot.add(V(.02*B.kneel,0,.16*B.kneel))}}
    ik(l.a,l.b,l.c,foot,V(l.sign*.12,0,1));set(l.c,l.footQ);
    const a=l.sign<0?[rx,ry,rz]:[lx,ly,lz];kdOmuzKat(l,l.clav,a,Math.min(1,(melee?effort:w)*4)*(melee?1:.45),{rot,set,q});const shoulder=p(l.arm),target=shoulder.clone().add(V(l.sign*a[0],a[1],a[2]));
    ik(l.arm,l.elbow,l.hand,l.wrist.clone().lerp(target,melee?Math.min(1,effort*4):Math.min(1,w*4)),V(l.sign*.60,-.42,-.48));set(l.hand,q(l.elbow).multiply(l.foreQ.clone().invert()).multiply(l.wristQ));
    if(melee&&l.sign<0){
     // Set the wrist from forearm anatomy. Pronation is split with the
     // elbow; do not bend the hand sideways to chase a weapon vector.
     const down=p(l.hand).sub(p(l.elbow)).normalize(),axis=V(-.73,0,.68).normalize(),local=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(axis,V(0,1,0),axis.clone().cross(V(0,1,0))));
     const inward=p(H).sub(p(l.hand)).setY(0).normalize(),carryNormal=inward.clone().addScaledVector(down,-inward.dot(down)).normalize(),carryAcross=down.clone().cross(carryNormal).normalize(),wanted=carryAcross.lerp(V(f[6],f[7],f[8]),Math.min(1,effort*4)),across=wanted.clone().addScaledVector(down,-wanted.dot(down));
     if(across.lengthSq()>.007){across.normalize();const from=axis.clone().applyQuaternion(q(l.hand));from.addScaledVector(down,-from.dot(down)).normalize();const angle=Math.atan2(down.dot(from.clone().cross(across)),THREE.MathUtils.clamp(from.dot(across),-1,1));
      set(l.elbow,new THREE.Quaternion().setFromAxisAngle(down,angle*.70).multiply(q(l.elbow)));
      set(l.hand,new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across,down,across.clone().cross(down))).multiply(local.invert()));
     }
    }
   }
   if(name==='atk3'){const yaw=kdFanSpin(time<m.hit?time*.72/m.hit:.72+(time-m.hit)*.30/(m.d-m.hit));set(H,rot(0,yaw,0).multiply(q(H)))}
   if(B?.yaw)set(H,rot(0,Math.PI*2*B.yaw,0).multiply(q(H)));
   hips.push(...H.position.toArray());for(let j=0;j<bones.length;j++){const x=bones[j].quaternion.toArray(),v=data[j],k=v.length;if(k&&x.reduce((a,b,i)=>a+b*v[k-4+i],0)<0)for(let i=0;i<4;i++)x[i]*=-1;v.push(...x)}
  }
  const tracks=bones.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,data[i]));tracks.push(new THREE.VectorKeyframeTrack(H.name+'.position',times,hips));
  const id=(melee?'kd_fan_':'kd_magic_')+name,clip=new THREE.AnimationClip(id,m.d,tracks);clip.userData=melee?{kdFanStrike:true,kdFanWrist:true,kdContact:m.hit,kdSpin:name==='atk3'}:{kdMagicPose:name,hit:m.hit,kdFanCast:true};
  const at=g.animations.findIndex(a=>a.name===id);if(at<0)g.animations.push(clip);else g.animations[at]=clip;
 }
 mix.stopAllAction();return true;
}

// A short gold/crimson ribbon sampled from the actual moving fan, not a
// detached circle. One bounded mesh is reused for all melee attacks.
let KD_FAN_TRAIL=null;
function kdFanTrailUpdate(dt,actor){
 const action=actor?.an?.cur,clip=action?.getClip(),holder=actor?.kdFan?.holder,d=clip?.duration||1,t=action?.time||0;
 const active=!!holder&&clip?.userData?.kdFanStrike&&!dead&&t>.10&&t<d-.065&&(actor.kdPeer||ATK.on&&ATK.actor===actor);
 if(!active&&!KD_FAN_TRAIL)return;
 if(!KD_FAN_TRAIL){
  const geo=new THREE.BufferGeometry(),idx=[],n=18;
  geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*4),2).setUsage(THREE.DynamicDrawUsage));
  for(let i=0;i<n-1;i++){const j=2*i;idx.push(j,j+1,j+2,j+1,j+3,j+2)}geo.setIndex(idx);geo.setDrawRange(0,0);
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{power:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying vec2 v;uniform float power;void main(){float f=pow(max(0.,1.-v.x),1.7);float edge=exp(-pow((v.y-.83)*12.,2.));vec3 c=mix(vec3(.78,.24,.07),vec3(1.,.86,.57),edge);gl_FragColor=vec4(c,(sin(v.y*3.14159)*.47+edge*.50)*f*power);}'});
  const mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=8;mesh.visible=false;scene.add(mesh);KD_FAN_TRAIL={mesh,rows:[],age:0,actor:null};
 }
 const tr=KD_FAN_TRAIL,rows=tr.rows;tr.age+=dt;const life=.17;
 if(tr.actor!==actor){rows.length=0;tr.actor=actor}
 while(rows.length&&tr.age-rows.at(-1).t>life)rows.pop();
 if(active){
  const a=holder.localToWorld(new THREE.Vector3(0,.225,0)),b=holder.localToWorld(new THREE.Vector3(0,KD_FAN_RADIUS,0)),old=rows[0];
  if(old&&b.distanceToSquared(old.b)>2)rows.length=0;
  if(!old||b.distanceToSquared(old.b)>.0004){rows.unshift({a,b,t:tr.age});rows.length=Math.min(18,rows.length)}
 }
 const geo=tr.mesh.geometry;tr.mesh.visible=rows.length>1;geo.setDrawRange(0,Math.max(0,(rows.length-1)*6));if(!tr.mesh.visible)return;
 tr.mesh.material.uniforms.power.value=clip?.userData?.kdSpin?1.10:.73;
 const pos=geo.attributes.position,uv=geo.attributes.uv;
 for(let i=0;i<rows.length;i++){const r=rows[i],age=Math.min(1,(tr.age-r.t)/life);pos.setXYZ(i*2,r.a.x,r.a.y,r.a.z);pos.setXYZ(i*2+1,r.b.x,r.b.y,r.b.z);uv.setXY(i*2,age,0);uv.setXY(i*2+1,age,1)}
 pos.needsUpdate=uv.needsUpdate=true;
}
function kdFanContactVfx(step,dir,hit){
 // Real impact already invokes the shared warrior camera pulse. Add a
 // restrained contact spark at the fan tip; no magic burst in empty air.
 if(!hit||!me?.kdFan?.holder)return;
 const p=me.kdFan.holder.localToWorld(new THREE.Vector3(0,KD_FAN_RADIUS,0));
 flash(p.x,p.y,p.z,0xffce8d,step===2?.65:.34,.12);
 lightBurst(p.x,p.y,p.z,0xffbd78,step===2?7:3,.14);
}
