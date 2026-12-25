/* User-supplied Meshy creatures. Small shared meshes are auto-rigged once;
   every spawned instance has its own skeleton and bounded animation mixer. */
const KD_MESHY_ANIMALS=Object.freeze({
 cat_real:{yaw:0},
 rabbit:{yaw:0,sit:true},pig:{profile:'beast',yaw:0,head:[.44,.66],neck:[.26,.60],jaw:.32},fox:{profile:'beast',yaw:0,head:[.56,.78],neck:[.36,.62],tail:.60},forest_ox:{yaw:0},forest_bison:{yaw:0,skull:[.29,.425,.57]},forest_bear:{profile:'beast',yaw:0,head:[.42,.72],neck:[.24,.66],jaw:.38,heavy:.5,diz:.12,kalin:.17},forest_tiger:{yaw:0},ram_curly:{yaw:0},saber:{yaw:0,profile:'saber'},
 // 23 Aralık modelleri: kdRigBeast (game_beast_rig.js) ile iskeletlenir. head/neck modelin yan görünüşünden okunur.
 white_hound:{profile:'beast',yaw:0,head:[0.44,0.8],neck:[0.24,0.6]},
 ibex:{profile:'beast',yaw:0,head:[0.3,0.72],neck:[0.15,0.55],horn:1},
 grey_wolf:{profile:'beast',yaw:0,head:[0.54,0.78],neck:[0.34,0.64]},
 curl_ram:{profile:'beast',yaw:0,head:[0.36,0.8],neck:[0.2,0.66],horn:1},
 lynx:{profile:'beast',yaw:0,head:[0.42,0.72],neck:[0.26,0.55]},
 mastiff:{profile:'beast',yaw:0,head:[0.44,0.8],neck:[0.26,0.62]},
 red_stag:{profile:'beast',yaw:0,head:[0.34,0.72],neck:[0.2,0.52],horn:1},
 aurochs:{profile:'beast',yaw:1.5708,head:[0.48,0.7],neck:[0.28,0.6],horn:1,heavy:1},
 longhorn:{profile:'beast',yaw:0,head:[0.5,0.8],neck:[0.3,0.66],horn:1,heavy:1},
 buffalo:{profile:'beast',yaw:0,head:[0.5,0.7],neck:[0.28,0.58],horn:1,heavy:1},
 lioness:{profile:'beast',yaw:0,head:[0.54,0.86],neck:[0.34,0.64]},
 mane_stag:{profile:'beast',yaw:0,head:[0.3,0.72],neck:[0.16,0.54],horn:1},
 black_goat:{profile:'beast',yaw:0,head:[0.32,0.68],neck:[0.16,0.5],horn:1},
 spotted_leopard:{profile:'beast',yaw:0,jaw:.30,low:.115,head:[0.85,0.8],neck:[0.62,0.72]},
 white_stag:{profile:'beast',yaw:0,head:[0.3,0.7],neck:[0.16,0.5],horn:1},
 snow_leopard:{profile:'beast',yaw:0,head:[0.42,0.84],neck:[0.24,0.64],hoof:1},
 tiger:{profile:'beast',yaw:0,head:[0.62,0.82],neck:[0.4,0.66]},
 rhino:{profile:'beast',yaw:0,low:.115,head:[0.7,0.72],neck:[0.46,0.66],horn:1,heavy:1,jaw:0.4},
 fawn:{profile:'beast',yaw:0,head:[0.38,0.82],neck:[0.24,0.6],hoof:1},
 black_sheep:{profile:'beast',yaw:0,head:[0.38,0.82],neck:[0.22,0.66],hoof:1},
 red_bull:{profile:'beast',yaw:0,head:[0.52,0.8],neck:[0.3,0.64],horn:1,heavy:1}
});
const KD_MESHY_ASSETS=new Map(),KD_MESHY_RIGS=new Map();
async function kdLoadMeshy(id){
 if(!/^[a-z_]+$/.test(id))throw Error('Invalid model name');
 if(!KD_MESHY_ASSETS.has(id)){
  const promise=(async()=>{if(typeof kdLoadAsset==='function')return kdLoadAsset('assets/meshy/'+(id==='fox'?'red_fox':id)+'.glb',{profile:KD_MESHY_ANIMALS[id]?'quadruped':'native'});const r=await cachedFetch('assets/meshy/'+(id==='fox'?'red_fox':id)+'.glb');if(!r.ok)throw Error('Model '+id+': '+r.status);const b=await r.arrayBuffer();return await new Promise((ok,fail)=>gltfL.parse(b,'',ok,fail))})();
  KD_MESHY_ASSETS.set(id,promise);promise.catch(()=>KD_MESHY_ASSETS.delete(id));
 }
 return KD_MESHY_ASSETS.get(id)
}
function kdMeshyGeometry(g,yaw=0){
 const meshes=[];g.scene.traverse(o=>{if(o.isMesh)meshes.push(o)});const src=meshes[0];if(meshes.length!==1||src.isSkinnedMesh||Object.values(src.geometry.morphAttributes||{}).some(a=>a.length))throw Error('Anatomik işlem yalnızca tek, rig içermeyen ve morph hedefi olmayan model için uygundur.');
 g.scene.updateMatrixWorld(true);const geo=src.geometry.clone();geo.applyMatrix4(src.matrixWorld);geo.rotateY(yaw);geo.computeBoundingBox();
 const box=geo.boundingBox,center=box.getCenter(new THREE.Vector3());geo.translate(-center.x,-box.min.y,-center.z);geo.scale(1/Math.max(.01,box.max.y-box.min.y),1/Math.max(.01,box.max.y-box.min.y),1/Math.max(.01,box.max.y-box.min.y));geo.computeBoundingBox();return {geo,mat:src.material,box:geo.boundingBox};
}
// Kılıç dişli kaplan: measured anatomical landmarks for the supplied saber mesh.
// A protected rigid face, independent chest/pelvis and articulated paws replace
// the generic animal rig. Animation is baked once; agents share the clips.
const KD_SABER_ATTACKS=Object.freeze({
 atk1:{duration:1.10,contact:.46,reach:1.10,side:.48,release:.30},
 atk2:{duration:1.20,contact:.53,reach:1.15,side:.32,release:.37},
 atk3:{duration:1.53,contact:.69,reach:1.28,side:.48,release:.50,land:.91}
});
function kdRigSaber(g){
 const {geo,mat}=kdMeshyGeometry(g,0),P=geo.attributes.position,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),clamp=THREE.MathUtils.clamp;
 const smooth=(a,b,x)=>THREE.MathUtils.smoothstep(x,a,b),bones=[],rest=new Map(),idx=new Map();
 function bone(n,parent,point){const b=new THREE.Bone();b.name='KDSaber_'+n;b.position.copy(point).sub(parent?rest.get(parent):V());if(parent)parent.add(b);idx.set(b,bones.length);bones.push(b);rest.set(b,point);return b}
 const root=bone('Root',null,V(0,.53,0)),pelvis=bone('Pelvis',root,V(0,.58,-.43)),spine=bone('Spine',root,V(0,.59,-.15)),chest=bone('Chest',spine,V(0,.64,.24)),neck=bone('Neck',chest,V(0,.73,.47)),head=bone('Head',neck,V(0,.83,.65)),tail=bone('Tail',pelvis,V(0,.61,-.69)),tailTip=bone('TailTip',tail,V(0,.62,-.83));
 const legs=[];
 for(const front of [true,false])for(const sign of [-1,1]){
  const tag=(front?'Fore':'Hind')+(sign<0?'L':'R');
  // Each pivot is on the corresponding actual joint, rather than a quadrant average.
  const hip=front?V(sign*.165,.56,.28):V(sign*.14,.55,-.54),
   knee=front?V(sign*.18,.26,.23):V(sign*.13,.19,-.625),
   paw=front?V(sign*.198,.055,.375):V(sign*.15,.047,-.50);
  const upper=bone(tag+'_Upper',front?chest:pelvis,hip),lower=bone(tag+'_Lower',upper,knee),foot=bone(tag+'_Paw',lower,paw);
  legs.push({front,sign,upper,lower,foot,hip,knee,paw,u:knee.clone().sub(hip),l:paw.clone().sub(knee)});
 }
 const ids=new Uint16Array(P.count*4),weights=new Float32Array(P.count*4);
 for(let i=0;i<P.count;i++){
  const x=P.getX(i),y=P.getY(i),z=P.getZ(i),w=new Map(),push=(b,v)=>{if(v>1e-7)w.set(b,(w.get(b)||0)+v)};
  // Eyes, muzzle, fangs and ears move as one rigid skull. No influence from legs.
  const h=smooth(.50,.65,z),n=smooth(.30,.52,z)*(1-h)*smooth(.47,.69,y),
   t=(1-smooth(-.82,-.70,z))*smooth(.39,.55,y);
  const isFront=z>-.10,leg=legs[(isFront?0:2)+(x<0?0:1)];
  const span=isFront?smooth(.08,.20,z)*(1-smooth(.43,.52,z)):1-smooth(-.45,-.27,z);
  const limb=span*(1-smooth(.31,.56,y))*smooth(.015,.105,Math.abs(x))*(1-h)*(1-t);
  const body=Math.max(0,1-h-n-t-limb);
  push(head,h);push(neck,n);push(tail,t*(1-(1-smooth(-.88,-.76,z))));push(tailTip,t*(1-smooth(-.88,-.76,z)));
  const front=smooth(-.17,.23,z),hind=1-smooth(-.43,-.15,z);
  push(pelvis,body*hind);push(chest,body*front);push(spine,body*Math.max(0,1-front-hind));
  const shin=1-smooth(isFront?.18:.13,isFront?.36:.29,y),foot=1-smooth(.055,.145,y);
  push(leg.upper,limb*(1-shin));push(leg.lower,limb*shin*(1-foot));push(leg.foot,limb*shin*foot);
  const a=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=a.reduce((s,e)=>s+e[1],0)||1;
  a.forEach(([b,v],j)=>{ids[i*4+j]=idx.get(b);weights[i*4+j]=v/sum});
 }
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(ids,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
 const mesh=new THREE.SkinnedMesh(geo,mat);mesh.name='KDSaberMesh';mesh.add(root);mesh.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));mesh.frustumCulled=false;
 const scene=new THREE.Group();scene.add(mesh);
 const base=root.position.clone(),rot=(b,x=0,y=0,z=0)=>b.quaternion.setFromEuler(new THREE.Euler(x,y,z));
 // Two-link IK keeps support paws on the ground even when the shoulders or hips move.
 function solve(l,target,pitch=0){
  const {upper,lower,foot,u,l:v}=l;upper.updateWorldMatrix(true,false);
  const hip=upper.getWorldPosition(V()),parentQ=upper.parent.getWorldQuaternion(Q()),toward=target.clone().sub(hip),raw=toward.length(),a=u.length(),b=v.length();
  if(raw<1e-5)toward.set(0,-1,0);else toward.divideScalar(raw);
  const d=clamp(raw,Math.abs(a-b)+.008,a+b-.003),along=(a*a-b*b+d*d)/(2*d);
  const bend=u.clone().applyQuaternion(parentQ);bend.addScaledVector(toward,-bend.dot(toward));
  if(bend.lengthSq()<1e-6)bend.set(0,0,l.front?-1:1).addScaledVector(toward,-toward.z*(l.front?-1:1));
  bend.normalize();
  const upperWorld=toward.clone().multiplyScalar(along).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-along*along))),lowerWorld=toward.clone().multiplyScalar(d).sub(upperWorld);
  upper.quaternion.setFromUnitVectors(u.clone().normalize(),upperWorld.clone().applyQuaternion(parentQ.clone().invert()).normalize());
  const uq=parentQ.multiply(upper.quaternion);
  lower.quaternion.setFromUnitVectors(v.clone().normalize(),lowerWorld.clone().applyQuaternion(uq.clone().invert()).normalize());
  const lq=uq.multiply(lower.quaternion);
  foot.quaternion.copy(lq.invert()).multiply(Q().setFromAxisAngle(V(1,0,0),pitch));
 }
 // Pose values: root fore/aft, root height, body pitch/roll, pelvis, chest,
 // neck, skull, tail; then independent fore/hind paw xyz offsets (normalised).
 const neutral=()=>[0,0,0,0,0,0,0,0,0,...Array(15).fill(0)];
 const k=(t,body={},limbs={})=>{const a=neutral();for(const [i,v] of Object.entries(body))a[+i]=v;for(const [i,v] of Object.entries(limbs))a.splice(9+(+i)*3,3,...v);return[t,a]};
 const lerpPose=(frames,t)=>{for(let i=1;i<frames.length;i++)if(t<=frames[i][0]){const [a,x]=frames[i-1],[b,y]=frames[i],u=clamp((t-a)/(b-a),0,1),f=u*u*(3-2*u);return x.map((v,j)=>v+(y[j]-v)*f)}return frames.at(-1)[1]};
 const clips=[],groundVerts=[];
 for(let i=0;i<P.count;i++)if(P.getY(i)<.18)groundVerts.push(i);
 const allVerts=Array.from({length:P.count},(_,i)=>i),tmp=V();
 function bake(name,d,pose,death=false){
  const steps=Math.ceil(d*36),times=Array.from({length:steps+1},(_,i)=>d*i/steps),pos=[],qs=bones.map(()=>[]),attack=KD_SABER_ATTACKS[name],trace=attack?(name==='atk3'?[[],[]]:[[]]):null;
  for(const t of times){
   const a=pose(t);for(const b of bones)rot(b);
   root.position.copy(base).add(V(0,a[1],a[0]));rot(root,a[2],0,a[3]);rot(pelvis,a[4],-a[21]*.18);rot(chest,a[5],a[21]);rot(spine,a[5]*.30,a[21]*.20);rot(neck,a[6],a[22]*.35);rot(head,a[7],a[22],-a[3]*.15);rot(tail,-a[4]*.45,a[8],a[8]*.12);rot(tailTip,.06*Math.sin(t/d*Math.PI*2),a[8]*.8);
   scene.updateMatrixWorld(true);
   if(death&&t>d*.39){const f=smooth(d*.39,d*.88,t);for(let i=0;i<legs.length;i++){const l=legs[i];rot(l.upper,(i<2?-.55:.48)*f,0,l.sign*.18*f);rot(l.lower,(i<2?.85:-.60)*f);rot(l.foot,-.23*f)}}
   else for(let i=0;i<legs.length;i++){const l=legs[i],x=a[9+i*3],y=a[10+i*3],z=a[11+i*3];solve(l,l.paw.clone().add(V(x,y,z)),y>.02?-Math.min(.36,y*1.35):0)}
   scene.updateMatrixWorld(true);mesh.skeleton.update();let floor=Infinity;
   for(const i of (death?allVerts:groundVerts))floor=Math.min(floor,mesh.getVertexPosition(i,tmp).y);
   if(floor<-.008||(death&&t>d*.85))root.position.y+=-.008-floor;
   if(attack&&t>=attack.release-.035&&t<=attack.contact+.07){
    scene.updateMatrixWorld(true);
    if(name==='atk2')trace[0].push({t,p:head.localToWorld(V(0,-.07,.22)).toArray()});
    else for(let i=0;i<trace.length;i++)trace[i].push({t,p:legs[i].foot.localToWorld(V(0,-.02,.075)).toArray()});
   }
   pos.push(...root.position.toArray());bones.forEach((b,i)=>qs[i].push(...b.quaternion.toArray()));
  }
  const c=new THREE.AnimationClip(name,d,[new THREE.VectorKeyframeTrack(root.name+'.position',times,pos),...bones.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,qs[i]))]);
  c.userData={kdAnimal:true,kdSaber:true,...(['walk','run'].includes(name)?{kdBodyGait:true}:{}),...(KD_SABER_ATTACKS[name]?{contact:attack.contact,strikeTrace:trace}:{})};clips.push(c);
 }
 bake('idle',3.2,t=>{const p=t/3.2*Math.PI*2,a=neutral();a[1]=.008*Math.sin(p);a[5]=.014*Math.sin(p);a[6]=-.018*Math.sin(p);a[7]=.012*Math.sin(p);a[8]=.11*Math.sin(p);return a});
 bake('idle_bak',6,t=>{const u=t/6,a=neutral(),s=smooth(0,.15,u)*(1-smooth(.85,1,u)),l=smooth(.06,.18,u)*(1-smooth(.38,.5,u)),r=smooth(.52,.64,u)*(1-smooth(.82,.94,u));a[1]=.006*Math.sin(u*Math.PI*6);a[6]=-.05*s;a[8]=.16*Math.sin(u*Math.PI*6);a[21]=.10*l-.11*r;a[22]=.42*l-.46*r;return a});
 for(const [name,d,stride,clearance,stance,phase] of [['walk',.92,.40,.075,.60,[0,.5,.75,.25]],['run',.68,.49,.125,.32,[.13,.24,.67,.78]]]){
  bake(name,d,t=>{const p=t/d,a=neutral(),w=p*2*Math.PI;
   a[1]=name==='run'?.022+.027*Math.cos(w):.010*Math.cos(w*2);a[2]=name==='run'?.065*Math.sin(w):.018*Math.sin(w*2);a[3]=.013*Math.sin(w);a[4]=-.035*Math.sin(w);a[5]=.04*Math.sin(w);a[6]=-a[2]*.65;a[7]=-a[2]*.35;a[8]=Math.sin(w)*.16;
   legs.forEach((l,i)=>{const u=(p+phase[i])%1,step=u<stance?u/stance:(u-stance)/(1-stance);a[10+i*3]=u<stance?0:clearance*Math.sin(Math.PI*step)**1.4;a[11+i*3]=u<stance?stride*(.5-step):stride*(-.5+step*step*(3-2*step))});return a;
  });
 }
 // Palpable three-stage action: load, contact, recovery. The stance leg stays
 // down while the other foreleg sweeps out and lands; the bite uses the neck.
 const claw=[k(0),k(.23,{0:-.15,1:-.04,2:-.09,3:.09,5:-.13,6:.10,8:-.24,21:-.24,22:.12},{0:[-.085,.38,-.06]}),
  k(.46,{0:.23,1:.025,2:-.12,3:-.12,5:.11,6:.14,7:-.10,8:.27,21:.26,22:-.16},{0:[.21,.25,.49],1:[0,0,.17],2:[0,0,.02],3:[0,0,.02]}),
  k(.58,{0:.20,1:-.015,2:.06,3:-.07,21:.18,22:-.08},{0:[.23,.10,.37],1:[0,0,.15]}),k(.77,{0:.10,1:-.02,2:.025,3:-.025},{0:[.01,0,.20],1:[0,0,.08]}),k(1.10)];
 const bite=[k(0),k(.26,{0:-.17,1:-.045,2:-.035,5:-.09,6:-.29,7:-.21,8:.18},{1:[.015,.05,-.05]}),
  k(.53,{0:.32,1:-.025,2:.18,5:.09,6:.23,7:.19,8:-.21},{0:[0,0,.24],1:[0,0,.30],2:[0,0,.05],3:[0,0,.05]}),
  k(.64,{0:.27,1:-.02,2:.08,6:-.05,7:-.09},{0:[0,0,.23],1:[0,0,.25]}),k(.85,{0:.13,1:-.025,2:.045,6:.04,7:.03},{0:[0,0,.15],1:[0,0,.15]}),k(1.20)];
 const pounce=[k(0),k(.32,{0:-.16,1:-.12,2:-.14,4:.17,5:-.08,6:.18,8:-.27},{0:[0,0,-.09],1:[0,0,-.09]}),
  k(.50,{0:.13,1:.31,2:-.18,4:-.18,5:.12,6:.02,8:.23},{0:[-.035,.42,.34],1:[.035,.41,.35],2:[0,.09,.02],3:[0,.08,.03]}),
  k(.69,{0:.35,1:.16,2:.15,4:-.03,5:.12,6:.15,7:-.10,8:.12},{0:[-.025,.17,.52],1:[.025,.17,.52],2:[0,.07,.14],3:[0,.07,.15]}),
  k(.91,{0:.35,1:-.10,2:.11,4:.15,5:.06,8:-.08},{0:[0,0,.52],1:[0,0,.51],2:[0,0,.24],3:[0,0,.23]}),
  k(1.16,{0:.15,1:-.025,2:.02},{0:[0,0,.22],1:[0,0,.22],2:[0,0,.10],3:[0,0,.10]}),k(1.53)];
 for(const [name,frames] of [['atk1',claw],['atk2',bite],['atk3',pounce]])bake(name,KD_SABER_ATTACKS[name].duration,t=>lerpPose(frames,t));
 const hit=[k(0),k(.11,{0:-.10,1:-.035,2:-.08,3:.065,6:-.10,7:.10,8:.19}),k(.27,{0:-.03,1:0,2:.02,3:-.025,8:-.07}),k(.44)];
 bake('hit',.44,t=>lerpPose(hit,t));
 const roar=[k(0),k(.29,{1:.035,2:-.07,5:-.06,6:-.22,7:-.17,8:.15}),k(.67,{1:.025,2:-.035,6:-.16,7:-.10,8:-.12}),k(1.05)];
 bake('roar',1.05,t=>lerpPose(roar,t));
 const death=[k(0),k(.25,{0:-.06,1:-.06,2:-.10,3:.16,6:.07}),k(.63,{0:-.10,1:-.19,2:-.11,3:.66,4:-.12,6:.10}),k(1.15,{0:-.12,1:-.27,2:.02,3:1.42,4:.12,5:-.09,6:.13,7:.10,8:.12}),k(1.6,{0:-.12,1:-.27,2:.02,3:1.42,4:.12,5:-.09,6:.13,7:.10,8:.12})];
 bake('death',1.6,t=>lerpPose(death,t),true);
 // The bind pose must be restored before cloning, bounds calculation or export.
 root.position.copy(base);for(const b of bones)b.quaternion.identity();scene.updateMatrixWorld(true);
 return {scene,animations:clips,userData:{kdMeshyAnimal:true,kdSaber:true}};
}

// Four separated footfalls at a walk, diagonal trot at speed and paired
// fore/hind contact for sitting/hopping species. Knees/hocks articulate in
// their anatomically opposite directions.
function kdAnimalLegPhase(j,gait,sit,original){
 if(sit)return [0,0,Math.PI,Math.PI][j];
 if(gait==='walk')return [0,Math.PI,Math.PI*.5,Math.PI*1.5][j];
 return original;
}
function kdRigAnimal(g,opts={}){
 if(opts.profile==='saber')return kdRigSaber(g);
 if(opts.profile==='beast')return kdRigBeast(g,opts.id?opts:{...opts,id:Object.keys(KD_MESHY_ANIMALS).find(k=>KD_MESHY_ANIMALS[k]===opts)});
 const {geo,mat,box}=kdMeshyGeometry(g,opts.yaw||0),P=geo.attributes.position,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=THREE.MathUtils.clamp;
 const halfX=Math.max(.06,box.max.x),halfZ=Math.max(.10,box.max.z),bones=[];
 function bone(name,parent,point){const b=new THREE.Bone();b.name=name;b.position.copy(point);if(parent)parent.add(b);bones.push(b);return b}
 const root=bone('KDAnimalRoot',null,V(0,.42,0)),body=bone('KDAnimalBody',root,V(0,.17,0)),head=bone('KDAnimalHead',body,opts.skull?V(0,opts.skull[2]-.59,opts.skull[0]):V(0,.13,halfZ*.42)),tail=bone('KDAnimalTail',body,V(0,-.03,-halfZ*.64));
 const legs=[];
 for(let zsign of [1,-1])for(let xsign of [1,-1]){
  // Average actual low vertices in each quadrant. Use model proportions
  // rather than stretching the same four-legged skeleton over every animal.
  let sx=0,sz=0,n=0;
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(y<(opts.sit?.20:.24)&&x*xsign>halfX*.10&&z*zsign>halfZ*.08){sx+=x;sz+=z;n++}}
  const x=n?sx/n:xsign*halfX*.59,z=n?sz/n:zsign*halfZ*.49,hy=opts.sit?.38:.52,ky=opts.sit?.18:.25;
  const upper=bone('KDLeg_'+legs.length,body,V(x,hy-.59,z)),lower=bone('KDKnee_'+legs.length,upper,V(0,ky-hy,zsign*.025));
  legs.push({upper,lower,x,z,hy,ky,ix:bones.indexOf(upper),il:bones.indexOf(lower),phase:(xsign*zsign>0?0:Math.PI)})
 }
 const ids=new Uint16Array(P.count*4),weights=new Float32Array(P.count*4),smooth=(a,b,v)=>THREE.MathUtils.smoothstep(v,a,b);
 for(let i=0;i<P.count;i++){
  const x=P.getX(i),y=P.getY(i),z=P.getZ(i);let leg=legs[0],dist=Infinity;
  for(const l of legs){const d=((x-l.x)/Math.max(.065,halfX))**2+((z-l.z)/Math.max(.12,halfZ))**2;if(d<dist){dist=d;leg=l}}
  let limb=(1-smooth(leg.hy-.13,leg.hy+.10,y))*(1-smooth(.35,2.8,dist)),knee=1-smooth(leg.ky-.10,leg.ky+.14,y);
  // Full skull including the low bison jaw follows one bone. Blend only at the neck.
  const h=opts.skull?smooth(opts.skull[0],opts.skull[1],z)*smooth(.22,.33,y):smooth(halfZ*.26,halfZ*.82,z)*smooth(.40,.77,y),t=(1-smooth(-halfZ*.98,-halfZ*.63,z))*smooth(.22,.58,y);
  if(opts.skull)limb*=1-smooth(.34,.53,y);
  limb*=1-Math.max(h,t);const tip=Math.max(h,t)*(1-limb),off=4*i;ids.set([1,leg.ix,leg.il,h>t?2:3],off);weights.set([Math.max(0,1-limb-tip),limb*(1-knee),limb*knee,tip],off)
 }
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(ids,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
 const mesh=new THREE.SkinnedMesh(geo,mat);mesh.name='KDAnimalMesh';mesh.add(root);mesh.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));mesh.frustumCulled=false;
 const scene=new THREE.Group();scene.add(mesh);const clips=[];
 const baseBody=body.position.clone(),baseRoot=root.position.clone(),quat=(x,y=0,z=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z)).toArray();
 function make(name,d,fn,loop=false){
  const steps=Math.ceil(d*24),times=Array.from({length:steps+1},(_,i)=>d*i/steps),bodyPos=[],rootPos=[],trackBones=[root,body,head,tail,...legs.flatMap(l=>[l.upper,l.lower])],qs=trackBones.map(()=>[]);
  for(const tm of times){const u=tm/d,k=fn(u),{lift=0,headYaw=0,forward=0,rootPitch=0,fall=0,lean=0,headPitch=0,tailSwing=0,phase=0,stride=0,kick=0,gait=''}=k;
   bodyPos.push(baseBody.x,baseBody.y+lift,baseBody.z+forward);rootPos.push(baseRoot.x,baseRoot.y-(Math.abs(fall)*.15),baseRoot.z);
   qs[0].push(...quat(rootPitch,0,fall));qs[1].push(...quat(lean,0,Math.sin(phase)*stride*.035));qs[2].push(...quat(headPitch,headYaw,0));qs[3].push(...quat(0,tailSwing,.07*tailSwing));
   legs.forEach((l,j)=>{const a=Math.sin(phase+kdAnimalLegPhase(j,gait,opts.sit,l.phase)),upper=a*stride+(j<2?kick:0),bend=Math.max(0,-a)*stride*.60*(j<2?1:-1);qs[4+j*2].push(...quat(upper));qs[5+j*2].push(...quat(bend));})
  }
  const tracks=[new THREE.VectorKeyframeTrack(body.name+'.position',times,bodyPos),new THREE.VectorKeyframeTrack(root.name+'.position',times,rootPos),...trackBones.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,qs[i]))];
  const clip=new THREE.AnimationClip(name,d,tracks);clip.userData={kdAnimal:true};clips.push(clip)
 }
 make('idle',2.8,u=>({lift:.008*Math.sin(u*Math.PI*2),headPitch:.045*Math.sin(u*2*Math.PI),tailSwing:.07*Math.sin(u*2*Math.PI)}),true);
 const rampa=(u,a)=>THREE.MathUtils.smoothstep(u,0,a)*(1-THREE.MathUtils.smoothstep(u,1-a,1));
 make('idle_ot',5.6,u=>{const s=rampa(u,.16);return{lift:-.006*s,headPitch:(opts.sit?.24:.34)*s+.035*s*Math.sin(u*Math.PI*2*(opts.sit?17:9)),headYaw:.12*s*Math.sin(u*Math.PI*3),tailSwing:.10*Math.sin(u*Math.PI*6)}});
 make('idle_bak',5,u=>{const s=rampa(u,.14);return{lift:.006*Math.sin(u*Math.PI*6),headPitch:-.07*s,headYaw:.34*s*Math.sin(u*Math.PI*2),tailSwing:.09*Math.sin(u*Math.PI*6)}});
 for(const [name,d,amp] of [['walk',.72,.27],['run',.49,.53]])make(name,d,u=>{const p=u*Math.PI*2;return{gait:name,phase:p,stride:opts.sit?amp*.47:amp,lift:opts.sit?Math.max(0,Math.sin(p))*.065:name==='walk'?(1-Math.cos(p*4))*.007:(1-Math.cos(p*2))*.018,lean:opts.sit?Math.sin(p)*.09:Math.sin(p*2)*.035,headPitch:-Math.sin(p*2)*.035,tailSwing:Math.sin(p)*.17}},true);
 for(const [name,d,amp] of [['atk1',.82,1],['atk2',.92,1.1],['atk3',1.16,1.4]])make(name,d,u=>{const w=Math.sin(Math.PI*u),hit=Math.sin(Math.PI*Math.min(1,Math.max(0,(u-.26)/.50)));return{forward:Math.max(0,hit)*.14*amp,lift:Math.max(0,hit)*.045,lean:Math.sin(Math.PI*2*u)*.13*amp,headPitch:-Math.sin(Math.PI*2*u)*.24*amp,kick:w*.26,tailSwing:w*.22}});
 make('hit',.38,u=>({lean:-.16*Math.sin(Math.PI*u),forward:-.055*Math.sin(Math.PI*u),headPitch:.13*Math.sin(Math.PI*u)}));
 make('roar',.9,u=>({headPitch:-.34*Math.sin(Math.PI*u),lift:.025*Math.sin(Math.PI*u),tailSwing:.15*Math.sin(Math.PI*u)}));
 make('death',1.1,u=>({fall:Math.PI*.49*THREE.MathUtils.smoothstep(u,0,1),headPitch:.08*u}));
 return {scene,animations:clips,userData:{kdMeshyAnimal:true}};
}
function kdNaturalCreatureMaterial(m){
 if(!m?.isMeshStandardMaterial)return m;
 const n=m.clone();n.metalness=0;n.roughness=Math.max(.82,n.roughness);n.envMapIntensity=.52;n.emissiveIntensity=0;
 if(n.normalScale)n.normalScale.multiplyScalar(.76);return n;
}
async function kdLoadAnimal(id){if(!KD_MESHY_RIGS.has(id)){const p=kdLoadMeshy(id).then(async g=>{if(!KD_MESHY_ANIMALS[id])throw Error('Tanımlanmamış anatomi: '+id);const rig=kdRigAnimal(g,KD_MESHY_ANIMALS[id]);rig.scene.traverse(o=>{if(o.isMesh)o.material=kdNaturalCreatureMaterial(o.material)});if(typeof buildCharLOD==='function')await buildCharLOD(rig.scene);return rig});KD_MESHY_RIGS.set(id,p);p.catch(()=>KD_MESHY_RIGS.delete(id))}return KD_MESHY_RIGS.get(id)}
// Retired horses are no longer offered or loaded. Refund ownership once, before the normal character save.
{const old=loadChar;loadChar=function(id){if(id.startsWith('kd_')&&KD_MESHY_ANIMALS[id.slice(3)])return kdLoadAnimal(id.slice(3));return old(id)}}
function kdRetireHorses(p){
 const prices={ivory:18000,warhorse:32000},retired=id=>Object.hasOwnProperty.call(prices,id),owned=Array.isArray(p.mounts)?p.mounts:[];
 const refund=[...new Set(owned)].reduce((sum,id)=>sum+(retired(id)?prices[id]:0),0);
 p.mounts=owned.filter(id=>!retired(id));if(retired(p.mnt))p.mnt=p.mounts.find(id=>MOUNTS[id])||null;if(retired(p.ride))p.ride=null;
 if(refund)p.gold=(Number(p.gold)||0)+refund;
 return refund;
}
{const old=migrateP;migrateP=function(){old();kdRetireHorses(P)}}
// The supplied workshop is a sheet of disconnected props, not a building.
 // Extract discrete objects from the sheet so nothing floats in front of the forge.
function kdSmithPiece(geo,x0,x1,y0,y1){
 const p=geo.attributes.position,index=geo.index,tri=[];
 for(let i=0;i<index.count;i+=3){const v=[index.getX(i),index.getX(i+1),index.getX(i+2)];if(v.every(j=>p.getX(j)>=x0&&p.getX(j)<=x1&&p.getY(j)>=y0&&p.getY(j)<=y1))tri.push(...v)}
 if(tri.length<30)return null;
 const out=new THREE.BufferGeometry(),map=new Map(),indices=[],attrs={position:[],normal:[],uv:[]};
 for(const j of tri){if(!map.has(j)){map.set(j,map.size);for(const [key,a] of Object.entries(attrs)){const v=geo.attributes[key];for(let k=0;k<v.itemSize;k++)a.push(v.array[j*v.itemSize+k])}}indices.push(map.get(j))}
 for(const [key,a] of Object.entries(attrs))out.setAttribute(key,new THREE.Float32BufferAttribute(a,geo.attributes[key].itemSize));out.setIndex(indices);out.computeBoundingBox();const b=out.boundingBox,c=b.getCenter(new THREE.Vector3());out.translate(-c.x,-b.min.y,-c.z);return out
}
{const old=buildVillage;buildVillage=async function(){await old();try{
 const b=CITY.b.demirci;if(!b)return;const g=await kdLoadMeshy('smith_tools'),{geo,mat}=kdMeshyGeometry(g);
 const pieces=[[-.50,-.265,.70,1.01,.82],[-.26,.015,.70,1.01,.78]];
 for(let i=0;i<pieces.length;i++){const [x0,x1,y0,y1,h]=pieces[i],part=kdSmithPiece(geo,x0,x1,y0,y1);if(!part)continue;part.computeBoundingBox();const height=part.boundingBox.max.y-part.boundingBox.min.y;if(height<.05)continue;const m=new THREE.Mesh(part,mat);m.name='kd_smith_tools_'+i;m.scale.setScalar(h/height);const off=3.6+i*1.35,x=b.door[0]+Math.cos(b.ry)*off,z=b.door[1]-Math.sin(b.ry)*off;m.position.set(x,gY(x,z)+.04,z);m.rotation.y=b.ry;m.castShadow=true;m.receiveShadow=true;scene.add(m)}geo.dispose();
 }catch(e){console.warn('Demirci atölye modeli yüklenemedi',e)}}}
