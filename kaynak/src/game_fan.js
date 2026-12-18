/* Ay Işığı — original folding war fan. Metre-sized geometry, hand-centred
   pivot, real pleated leaf, metal ribs, and individually posed spells. */
const KD_FAN_REST=[.18,-.43,.06,.115,-.43,.06,-.64,-.15,-.76,0,0,0,0];
const KD_FAN_MOVES=Object.freeze({
 atk1:{d:.86,hit:.39,k:[
  [.17,.31,-.06,-.28,.18,-.32,.03,-.48,.10,-.87,-.03,-.36,.015,-.04],
  [.39,-.20,-.12,.47,.28,-.32,-.14,.40,-.04,.91,.12,.49,.035,.04],
  [.60,-.10,-.24,.34,.20,-.35,.03,.20,-.54,.82,.06,.22,.02,.02]]},
 atk2:{d:.94,hit:.43,k:[
  [.20,-.22,-.03,.38,.22,-.26,-.12,.65,.12,.75,-.02,.42,.018,.04],
  [.43,.43,-.10,.30,.29,-.28,.11,-.89,.04,.46,.12,-.49,.04,-.06],
  [.65,.32,-.25,.20,.22,-.38,.06,-.68,-.50,.49,.055,-.18,.02,-.02]]},
 atk3:{d:1.05,hit:.51,k:[
  [.24,.19,.37,-.08,.30,-.14,.24,-.13,.94,-.30,-.08,-.26,.02,-.05],
  [.51,.05,-.19,.51,.33,-.30,-.15,-.14,-.69,.71,.20,.30,.065,.035],
  [.74,.20,-.27,.25,.22,-.38,.02,-.28,-.79,.54,.08,.12,.025,.01]]},
 ilahidarbe:{d:.94,hit:.35,k:[
  [.18,.23,.08,-.12,.12,-.07,.25,-.65,.20,.73,-.05,-.27,.02,-.04],
  [.35,.37,.04,.36,.39,.01,-.16,-.91,.12,.39,.08,.32,.045,.02],
  [.63,.28,-.13,.29,.26,-.24,.18,-.55,-.12,.82,.05,.07,.02,.01]]},
 ruhmizrak:{d:1.02,hit:.35,k:[
  [.19,-.14,.10,.34,.15,-.17,.27,.38,.31,.86,-.02,.30,.03,.03],
  [.35,.28,-.03,.49,.30,-.23,-.10,-.18,.05,.98,.16,-.31,.05,-.03],
  [.65,.24,-.21,.24,.22,-.32,.11,-.42,-.15,.90,.05,-.08,.02,.01]]},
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
 aykutsama:{d:1.16,hit:.62,k:[
  [.21,.21,.02,.21,.18,.04,.26,-.46,.50,.73,-.04,-.08,.015,-.02],
  [.44,.37,.27,.08,.37,.25,.10,-.72,.68,.12,-.07,.04,.025,.02],
  [.62,.31,.37,.02,.30,.36,.06,-.36,.91,.20,-.09,.02,.035,0],
  [.90,.27,.03,.21,.25,.02,.24,-.60,.22,.77,.02,.04,.02,0]]},
 ejderyankisi:{d:1.36,hit:.68,k:[
  [.20,.18,-.14,.33,.19,-.13,.31,-.34,.27,.90,.04,-.12,.04,0],
  [.47,.25,.38,.12,.28,.37,.12,-.28,.91,.23,-.14,-.16,.025,-.025],
  [.68,.43,.12,.32,.43,.06,.29,-.83,.09,.55,.15,.14,.070,.02],
  [.92,.37,-.08,.22,.37,-.08,.20,-.73,-.22,.65,.08,.06,.04,.01]]},
 goldspirit:{d:1.14,hit:.42,k:[
  [.22,-.14,.05,.31,-.12,.02,.31,.43,.41,.80,-.03,.12,.02,.02],
  [.42,.34,.35,.11,.35,.33,.15,-.60,.79,.12,-.11,-.10,.035,-.025],
  [.74,.31,-.12,.24,.28,-.07,.21,-.66,.05,.75,.04,.05,.02,.01]]}
});
// One authored chain: two alternating cuts and a forward finishing cut.
// The intermediate keyframes are follow-through and wind-up, never idle.
const KD_FAN_CHAIN={d:2.06,hits:[.34,.98,1.65],swings:[0,.66,1.34],k:[
 [.13,...KD_FAN_MOVES.atk1.k[0].slice(1)],
 [.34,...KD_FAN_MOVES.atk1.k[1].slice(1)],
 [.53,...KD_FAN_MOVES.atk1.k[2].slice(1)],
 [.72,...KD_FAN_MOVES.atk2.k[0].slice(1)],
 [.98,...KD_FAN_MOVES.atk2.k[1].slice(1)],
 [1.17,...KD_FAN_MOVES.atk2.k[2].slice(1)],
 [1.42,...KD_FAN_MOVES.atk3.k[0].slice(1)],
 [1.65,...KD_FAN_MOVES.atk3.k[1].slice(1)],
 [1.86,...KD_FAN_MOVES.atk3.k[2].slice(1)]
]};
function kdFanDefinition(name){return name==='atk_chain'?KD_FAN_CHAIN:KD_FAN_MOVES[name]}
function kdFanMotion(name,time){
 const m=kdFanDefinition(name);if(!m)return KD_FAN_REST;
 const frames=[[0,...KD_FAN_REST],...m.k,[m.d,...KD_FAN_REST]],t=THREE.MathUtils.clamp(time,0,m.d);
 let i=1;while(i<frames.length-1&&frames[i][0]<t)i++;
 const a=frames[i-1],b=frames[i],v=(t-a[0])/(b[0]-a[0]),u=v*v*(3-2*v);
 if(name!=='atk_chain')return a.slice(1).map((x,j)=>x+(b[j+1]-x)*u);
 // Bounded Hermite interpolation: the swing keeps its momentum through
 // contact keyframes rather than easing to a stop at every hit.
 const prev=frames[Math.max(0,i-2)],next=frames[Math.min(frames.length-1,i+1)],v2=v*v,v3=v2*v,span=b[0]-a[0];
 const values=a.slice(1).map((x,j)=>{
  const y=b[j+1],slope=(y-x)/span;
  const limit=m=>slope===0||m*slope<=0?0:Math.sign(m)*Math.min(Math.abs(m),2.2*Math.abs(slope));
  const d0=i===1?0:limit((y-prev[j+1])/(b[0]-prev[0])),d1=i===frames.length-1?0:limit((next[j+1]-x)/(next[0]-a[0]));
  return (2*v3-3*v2+1)*x+(v3-2*v2+v)*span*d0+(-2*v3+3*v2)*y+(v3-v2)*span*d1
 });
 const from=new THREE.Vector3(...a.slice(7,10)).normalize(),to=new THREE.Vector3(...b.slice(7,10)).normalize();
 const direction=from.applyQuaternion(new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(from,to),v));
 values.splice(6,3,...direction.toArray());return values;
}
const KD_FAN_RADIUS=.36,KD_FAN_ANGLE=1.06;
function kdMakeFan(tier=0){
 const g=new THREE.Group(),V=(x,y,z)=>new THREE.Vector3(x,y,z),radius=KD_FAN_RADIUS,angle=KD_FAN_ANGLE,pleats=12;
 const mat=(color,metalness,roughness)=>new THREE.MeshStandardMaterial({color,metalness,roughness,side:THREE.DoubleSide});
 const silk=mat([0x391b24,0x603143,0x343a48,0x722528,0x4b334d][Math.min(4,Math.max(0,tier))]||0x391b24,.13,.72);
 silk.vertexColors=true;const brass=mat(0x656366,.74,.34),steel=mat(0xb7b0b1,.84,.29),wood=mat(0x201b1e,.08,.79);
 const leaf=(lo,hi,zoff,material,shade)=>{
  const ps=[],colors=[],idx=[];
  for(let i=0;i<=pleats*4;i++){
   const a=-angle+2*angle*i/(pleats*4),fold=Math.cos(i*Math.PI/2),scallop=.006*Math.cos(i*Math.PI/2),z=.018*fold;
   for(const r of [lo,hi+scallop]){ps.push(r*Math.sin(a),r*Math.cos(a),z*(r/radius)+zoff);const c=.83+(fold+1)*.085;colors.push(c,c,c)}
   if(i<pleats*4){const n=2*i;idx.push(n,n+1,n+2,n+1,n+3,n+2)}
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));if(shade)geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(idx);geo.computeVertexNormals();const mesh=new THREE.Mesh(geo,material);mesh.castShadow=true;g.add(mesh);
 };
 leaf(.103,.347,0,silk,true);leaf(.333,.362,.0015,brass,false);leaf(.105,.123,.002,brass,false);
 const rods=[],guards=[];
 function rod(a,b,r1,r2,arr){const d=b.clone().sub(a),geo=new THREE.CylinderGeometry(r2,r1,d.length(),6,1);geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));geo.translate(...a.clone().add(b).multiplyScalar(.5).toArray());arr.push(geo)}
 for(let i=0;i<=pleats;i++){
  const a=-angle+2*angle*i/pleats,ext=i===0||i===pleats?.015:0,end=V((radius+ext)*Math.sin(a),(radius+ext)*Math.cos(a),.018);
  rod(V(0,0,.008),end,i===0||i===pleats?.013:.007,i===0||i===pleats?.008:.004,rods);
  rod(V(.331*Math.sin(a),.331*Math.cos(a),.018),V(.375*Math.sin(a),.375*Math.cos(a),.020),.007,.001,guards);
 }
 for(const [arr,m] of [[rods,steel],[guards,brass]]){const geo=mergeGeometries(arr,false);arr.forEach(x=>x.dispose());const ob=new THREE.Mesh(geo,m);ob.castShadow=true;g.add(ob)}
 const handle=new THREE.Mesh(new THREE.CylinderGeometry(.021,.018,.081,12),wood);handle.position.y=-.014;handle.castShadow=true;g.add(handle);
 const pivot=new THREE.Mesh(new THREE.CylinderGeometry(.033,.033,.04,16),brass);pivot.rotation.x=Math.PI/2;pivot.position.y=.015;g.add(pivot);
 const cap=new THREE.Mesh(new THREE.SphereGeometry(.019,12,8),brass);cap.position.y=-.053;g.add(cap);
 const ruby=mat(0x7f141f,.45,.25);for(const sign of [-1,1]){const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.020,0),ruby);gem.scale.z=.52;gem.position.set(0,.015,sign*.024);g.add(gem)}
 g.userData={axis:V(0,1,0),bladeStart:.11,bladeEnd:radius,len:.42,kdFan:true};return g;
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
 // Hold the fan's face at a sloped, nearly horizontal angle at the hip.
 // Roll about its handle, not the wrist: the grip point remains locked.
 holder.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),1.10));
 holder.add(inner);holder.userData={kdFan:true,bladeAxis:V(0,1,0),bladeStart:.11,bladeEnd:KD_FAN_RADIUS,kdWeaponScale:1};
 inner.traverse(o=>{if(o.isMesh){o.material.emissive.setHex(it.plus>=9?0xffb64a:it.plus>=7?0xffe095:it.plus>=4?0x8bc7ff:0);o.material.emissiveIntensity=it.plus>=9?.65:it.plus>=7?.42:it.plus>=4?.22:0;}});
 hand.add(holder);actor.kdFan={hand,grip,holder,inner,saved:null,localFrame:holder.quaternion.clone()};return holder;
}
function kdFanRestore(actor){const r=actor?.kdFan;if(r?.saved){r.hand.quaternion.copy(r.saved);r.saved=null}}
function kdFanDetach(actor){const r=actor?.kdFan;if(!r)return;kdFanRestore(actor);kdSpiritGrip(actor.obj,false);r.holder.removeFromParent();r.inner.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});actor.kdFan=null}
function kdFanPose(actor){
 const r=actor?.kdFan;if(!r)return;const a=actor.an.cur,name=a?.getClip()?.name||'idle';if(['death','hit','ride'].includes(name))return;
 const {V,q,set}=kdMageMath(actor.obj),facing=q(actor.obj),run=name==='run',moving=run||name==='walk',time=a?.time||0,phase=time/(a?.getClip()?.duration||1);
 const mode=name.startsWith('kd_fan_')?name.slice(7):name.startsWith('kd_magic_')?name.slice(9):'',f=kdFanMotion(mode,time);
 // Retain the animated forearm/hand relation while carrying the fan. A
 // full world-space alignment was twisting the wrist sharply backwards.
 if(!mode||!kdFanDefinition(mode)){
  // New carry clips already place the palm and forearm anatomically.
  // Never rotate the wrist a second time in idle, walk or run.
  if(a?.getClip()?.userData?.kdGaitVersion===2){r.holder.updateWorldMatrix(true,true);return}
  const wrist=q(r.hand),from=V(0,1,0).applyQuaternion(r.localFrame).applyQuaternion(wrist).normalize();
  const to=V(-.65,-.32,.69+(moving?.14*Math.cos(phase*2*Math.PI):0)).normalize().applyQuaternion(facing);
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
 const legs=['Left','Right'].map((name,i)=>({sign:i===0?1:-1,a:bone(name+'UpLeg'),b:bone(name+'Leg'),c:bone(name+'Foot'),arm:bone(name+'Arm'),elbow:bone(name+'ForeArm'),hand:bone(name+'Hand')}));
 if(!H||!S||!M||!C||!N||!F||legs.some(l=>!l.a||!l.b||!l.c||!l.arm||!l.elbow||!l.hand))return false;
 const bones=[];root.traverse(b=>{if(b.isBone)bones.push(b)});const rest=bones.map(b=>({b,p:b.position.clone(),q:b.quaternion.clone()})),base=p(H),baseQ=new Map([H,S,M,C,N,F].map(b=>[b,q(b)]));
 for(const l of legs){l.foot=p(l.c);l.footQ=q(l.c);l.wrist=p(l.hand);l.wristQ=q(l.hand);l.foreQ=q(l.elbow)}
 for(const [name,m] of [...Object.entries(KD_FAN_MOVES),['atk_chain',KD_FAN_CHAIN]]){
  const melee=name.startsWith('atk'),chain=name==='atk_chain',n=Math.ceil(m.d*48),times=Array.from({length:n+1},(_,i)=>m.d*i/n),data=bones.map(()=>[]),hips=[];
  for(const time of times){
   for(const a of rest){a.b.position.copy(a.p);a.b.quaternion.copy(a.q)}root.updateMatrixWorld(true);
   const f=kdFanMotion(name,time),[rx,ry,rz,lx,ly,lz,,,,lean,turn,drop,roll]=f,w=Math.sin(Math.PI*time/m.d),step=melee?Math.sin(Math.PI*time/m.d)**2:0;
   pos(H,base.clone().add(V(-.022*w,-drop,Math.max(0,lean)*.13)));set(H,rot(lean*.35,turn*.34,roll*.42).multiply(baseQ.get(H)));
   set(S,rot(lean*.6,turn*.48,roll*.3).multiply(baseQ.get(S)));set(M,rot(lean*.82,turn*.76,roll*.65).multiply(baseQ.get(M)));set(C,rot(lean,turn,roll).multiply(baseQ.get(C)));set(N,rot(-lean*.28,-turn*.35,-roll*.23).multiply(baseQ.get(N)));set(F,rot(-lean*.42,-turn*.26,-roll*.35).multiply(baseQ.get(F)));
   for(const l of legs){
    const lead=(name==='atk2'?l.sign<0:l.sign>0);let foot;
    if(chain){
     const frames=[[0,0,0,0,0],[.17,.08,-.06,.04,0],[.34,.17,-.10,0,0],[.53,.04,.05,0,.045],[.72,-.08,.14,0,.035],[.98,-.14,.19,0,0],[1.17,.01,.06,.045,0],[1.42,.14,-.08,.035,0],[1.65,.20,-.13,0,0],[1.86,.08,-.07,0,.035],[m.d,0,0,0,0]];
     let f=1;while(f<frames.length-1&&frames[f][0]<time)f++;const a=frames[f-1],b=frames[f],u=THREE.MathUtils.smoothstep(time,a[0],b[0]),col=l.sign>0?1:2;
     foot=l.foot.clone().add(V(l.sign*.015*w,THREE.MathUtils.lerp(a[col+2],b[col+2],u),THREE.MathUtils.lerp(a[col],b[col],u)));
    }else foot=l.foot.clone().add(V(l.sign*.025*w,melee&&lead?.034*Math.sin(Math.PI*time/m.d)**4:0,melee?(lead?.16:-.13)*step:l.sign*.045*w));
    ik(l.a,l.b,l.c,foot,V(l.sign*.12,0,1));set(l.c,l.footQ);
    const a=l.sign<0?[rx,ry,rz]:[lx,ly,lz],shoulder=p(l.arm),target=shoulder.clone().add(V(l.sign*a[0],a[1],a[2]));
    ik(l.arm,l.elbow,l.hand,l.wrist.clone().lerp(target,Math.min(1,w*4)),V(l.sign*.60,-.42,-.48));set(l.hand,q(l.elbow).multiply(l.foreQ.clone().invert()).multiply(l.wristQ));
   }
   hips.push(...H.position.toArray());for(let j=0;j<bones.length;j++){const x=bones[j].quaternion.toArray(),v=data[j],k=v.length;if(k&&x.reduce((a,b,i)=>a+b*v[k-4+i],0)<0)for(let i=0;i<4;i++)x[i]*=-1;v.push(...x)}
  }
  const tracks=bones.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,data[i]));tracks.push(new THREE.VectorKeyframeTrack(H.name+'.position',times,hips));
  const id=(melee?'kd_fan_':'kd_magic_')+name,clip=new THREE.AnimationClip(id,m.d,tracks);clip.userData=chain?{kdFanStrike:true,kdFanChain:true,kdContacts:m.hits.slice(),kdSwings:m.swings.slice()}:(melee?{kdFanStrike:true,kdContact:m.hit}:{kdMagicPose:name,hit:m.hit,kdFanCast:true});
  const at=g.animations.findIndex(a=>a.name===id);if(at<0)g.animations.push(clip);else g.animations[at]=clip;
 }
 mix.stopAllAction();return true;
}
