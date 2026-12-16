/* Yelkor trades: authored 3D props and short, distance-limited work gestures.
   Existing service positions, callbacks, economy and saved data stay intact. */
const TOWN_JOBS={demirci:'forge',ocak_ciragi:'forge',tuccar:'trade',simyaci:'mix',silahci:'display',zirhci:'display',depocu:'sort',seyis0:'groom',muhtar:'greet',ustasi:'teach',isinlayici1:'cast',isinlayici2:'cast'};
const TOWN_STATIONS=[],TOWN_ANIMALS=[];
const townOffset=(n,x,z)=>[n.x+Math.cos(n.f)*x+Math.sin(n.f)*z,n.z-Math.sin(n.f)*x+Math.cos(n.f)*z];
function townStation(n,x,z,w,d,kind){
 const [px,pz]=townOffset(n,x,z),pad=.28;
 if(![-1,0,1].every(i=>[-1,0,1].every(j=>{const [a,b]=townOffset(n,x+i*(w/2+pad),z+j*(d/2+pad));return walkable(a,b)})))return null;
 if(NPCS.some(m=>m!==n&&Math.hypot(m.x-px,m.z-pz)<Math.max(w,d)/2+1.1))return null;
 const g=new THREE.Group();g.name='TradeStation:'+n.id;g.position.set(px,gY(px,pz),pz);g.rotation.y=n.f;scene.add(g);
 COL.push({x:px,z:pz,hw:w/2+.12,hd:d/2+.12,ry:n.f});const s={id:n.id,kind,g,x:px,z:pz,local:[x,z]};TOWN_STATIONS.push(s);return s
}
function townWoodBox(g,w,h,d,x,y,z,m){return mesh(uvBox(w,h,d,.7),m,x,y,z,0,g)}
function townAnvil(s){
 const M=aMats(),g=s.g;const b=townWoodBox;
 b(g,.63,.69,.55,0,.345,0,M.wood);b(g,.69,.08,.59,0,.68,0,M.iron);
 // Forged anvil: broad face, tapered waist, heel and conical horn.
 b(g,.61,.12,.42,0,.79,0,M.iron);b(g,.35,.23,.27,0,.91,0,M.iron);b(g,.75,.13,.43,0,1.08,0,M.iron);
 const horn=mesh(new THREE.CylinderGeometry(.035,.19,.38,12),M.iron,.53,1.075,0,0,g);horn.rotation.z=-Math.PI/2;
 b(g,.35,.035,.13,-.06,1.165,0,M.iron);s.hit=new THREE.Vector3(s.x,g.position.y+1.19,s.z);
}
function townVial(g,x,y,z,col,h=.31){
 const glass=reg(new THREE.MeshStandardMaterial({color:col,roughness:.25,metalness:.13}));
 const profile=[[0,0],[.25,0],[.39,.13],[.4,.44],[.25,.64],[.12,.73],[.12,.93],[.19,.95],[.19,1]].map(([r,t])=>new THREE.Vector2(r*h,t*h));
 mesh(new THREE.LatheGeometry(profile,12),glass,x,y,z,0,g);
 mesh(new THREE.CylinderGeometry(h*.13,h*.15,h*.085,10),aMats().wood,x,y+h*1.035,z,0,g)
}
function townDisplay(g,id,models){
 const M=aMats(),b=townWoodBox;
 b(g,2.05,.12,.87,0,.95,0,M.plank);for(const x of [-.82,.82])for(const z of [-.28,.28])b(g,.13,.89,.13,x,.445,z,M.wood);
 b(g,1.85,.12,.12,0,.34,-.28,M.dark);
 const prop=(key,x,y,z,len,rot=0)=>{
  const src=models[key];if(!src)return;const o=src.scene.clone(true);const bb=new THREE.Box3().setFromObject(o),v=bb.getSize(new THREE.Vector3()),c=bb.getCenter(new THREE.Vector3());const f=len/Math.max(v.x,v.y,v.z);
  const holder=new THREE.Group();holder.position.set(x,y,z);holder.rotation.y=rot;g.add(holder);o.scale.multiplyScalar(f);o.position.addScaledVector(c,-f);holder.add(o);o.traverse(m=>{if(m.isMesh){m.userData.st=true;m.castShadow=m.receiveShadow=true;reg(m.material)}});return holder
 };
 if(id==='simyaci'){for(let i=0;i<6;i++)townVial(g,-.73+i*.29,1.01,i%2?.13:-.16,[0x8e3239,0x2c776b,0x355b8b,0xb5853b][i%4],.29+(i%3)*.055)}
 else if(id==='silahci'){
  for(const [k,x,ry] of [['antique_estoc',-.6,.1],['antique_katana_01',.36,.25]]){const o=prop(k,x,1.13,0,.93,ry);if(o){
   const v=new THREE.Box3().setFromObject(o.children[0]).getSize(new THREE.Vector3());if(v.y>=v.x&&v.y>=v.z)o.rotateZ(Math.PI/2);else if(v.z>=v.x)o.rotateY(Math.PI/2);
  }}
 }else if(id==='zirhci'){const shield=prop('kite_shield',-.42,1.32,-.07,.73,.18);if(shield)shield.rotateX(-.15);b(g,.56,.08,.44,.52,1.06,.02,M.cloth);b(g,.48,.07,.4,.5,1.14,.03,M.plank)}
 else if(id==='depocu'){prop('wooden_crate_02',-.47,1.24,0,.55);prop('treasure_chest',.52,1.24,0,.64)}
 else{prop('wooden_bucket_01',-.65,1.2,0,.42);prop('treasure_chest',.45,1.21,0,.62);townVial(g,-.14,1.01,.12,0x98453b)}
}
{const old=buildVillage;buildVillage=async function(){
 await old();
 const models={};await Promise.all(['antique_estoc','antique_katana_01','kite_shield','wooden_crate_02','treasure_chest','wooden_bucket_01'].map(async id=>{try{models[id]=await loadModel(id+'_lod0')}catch(e){console.warn('Town display',id,e)}}));
 for(const id of ['demirci','tuccar','simyaci','silahci','zirhci','depocu']){
  const n=NPCS.find(n=>n.id===id);if(!n)continue;
  if(id==='demirci'){for(const xy of [[-.86,.72],[.86,.72],[-1.15,.45],[1.15,.45]]){const s=townStation(n,...xy,.94,.66,'forge');if(s){townAnvil(s);break}}}
  else for(const xy of [[0,-2.4],[-2.35,-.4],[2.35,-.4]]){const s=townStation(n,...xy,2.05,.87,'display');if(s){townDisplay(s.g,id,models);break}}
 }
 // A licensed, fully rigged pack animal, never a fake horse or combat entity.
 const groom=NPCS.find(n=>n.id==='seyis0');if(groom){
  try{const model=await loadChar('mnt_donkey');for(const uv of [[-9.65,-7],[-10,-5],[-10,-9],[-6,-5]]){
   const [x,z]=yelkorStablePoint(...uv);if(!walkable(x,z)||!walkable(x+.8,z)||!walkable(x-.8,z))continue;
   const ch=makeChar(model,1.48,m=>{const a=m.clone();a.roughness=Math.max(.67,a.roughness);return reg(a)});
   ch.obj.position.set(x,gY(x,z),z);ch.obj.rotation.y=YELKOR_STABLE.angle+Math.PI/2;scene.add(ch.obj);
   const an=new Anim(ch);an.loop('idle',.78);TOWN_ANIMALS.push({x,z,an});COL.push({x,z,hw:.75,hd:.45,ry:YELKOR_STABLE.angle});break
  }}catch(e){console.warn('Stable animal',e)}
 }
}}
function townArm(n,side){
 const root=n.an.c.obj,a=npcBone(root,side+'Arm'),b=npcBone(root,side+'ForeArm'),c=npcBone(root,side+'Hand');
 return a&&b&&c?{a,b,c,base:[a.quaternion.clone(),b.quaternion.clone(),c.quaternion.clone()]}:null
}
// Analytic two-joint reach, with outward elbow pole; works for different arm lengths.
function townAim(bone,child,to){
 const p=bone.getWorldPosition(new THREE.Vector3()),q=bone.getWorldQuaternion(new THREE.Quaternion()),from=child.getWorldPosition(new THREE.Vector3()).sub(p).normalize(),dir=to.clone().sub(p).normalize();
 q.premultiply(new THREE.Quaternion().setFromUnitVectors(from,dir));const inv=bone.parent.getWorldQuaternion(new THREE.Quaternion()).invert();bone.quaternion.copy(inv.multiply(q));bone.updateWorldMatrix(false,true)
}
function townReach(n,r,target,weight){
 if(!r||weight<.001)return;
 const root=n.an.c.obj,A=r.a.getWorldPosition(new THREE.Vector3()),B=r.b.getWorldPosition(new THREE.Vector3()),C=r.c.getWorldPosition(new THREE.Vector3()),L=A.distanceTo(B),M=B.distanceTo(C);
 const dest=C.clone().lerp(root.localToWorld(target.clone()),weight),dir=dest.clone().sub(A),d=clamp(dir.length(),Math.abs(L-M)+.001,L+M-.002);dir.normalize();
 const local=root.worldToLocal(A.clone()),pole=new THREE.Vector3(Math.sign(local.x||1),-.65,-.18).applyQuaternion(root.quaternion);pole.addScaledVector(dir,-pole.dot(dir)).normalize();
 const along=(L*L-M*M+d*d)/(2*d),bend=Math.sqrt(Math.max(0,L*L-along*along)),elbow=A.clone().addScaledVector(dir,along).addScaledVector(pole,bend);
 townAim(r.a,r.b,elbow);townAim(r.b,r.c,A.clone().addScaledVector(dir,d))
}
function townJobPhase(t,kind){
 // Three short hammer strokes separated by a natural rest; softer cycles for trades.
 if(kind==='forge'){const p=t%6;if(p>4.5)return {weight:0,lift:0,hit:false};const q=p%1.5;return{weight:Math.min(1,q*6,(1.5-q)*7),lift:q<.82?Math.sin(q/.82*Math.PI/2):Math.max(0,1-(q-.82)/.25),hit:q>=1.07&&q<1.23}}
 const p=t%7;return{weight:Math.max(0,Math.sin(Math.PI*Math.min(1,p/3.8))),lift:.5+.5*Math.sin(p*3),hit:false}
}
function townWork(n,dt){
 const j=n.townJob,k=j.kind,root=n.an.c.obj;
 j.t+=dt;const p=townJobPhase(j.t,k),r=j.right;if(!r)return;
 const h=n.lookHeight-.18,A=root.worldToLocal(r.a.getWorldPosition(new THREE.Vector3())),side=Math.sign(A.x||-1);
 const target=new THREE.Vector3(side*.30*h,.62*h,.28*h);
 if(k==='forge'&&j.station){
  const hit=root.worldToLocal(j.station.hit.clone());target.set(hit.x,hit.y+.13+p.lift*.60,hit.z-.27-p.lift*.08);
 }else if(k==='groom'&&TOWN_ANIMALS.length){
  const animal=TOWN_ANIMALS[0];const yaw=Math.atan2(animal.x-n.x,animal.z-n.z);root.rotation.y=n.f+Math.atan2(Math.sin(yaw-n.f),Math.cos(yaw-n.f))*p.weight*.8;root.updateMatrixWorld(true);const v=root.worldToLocal(new THREE.Vector3(animal.x,gY(animal.x,animal.z)+1.25,animal.z));target.set(clamp(v.x,-.55,.55),.60*h+p.lift*.09,clamp(v.z,-.35,.45));
 }else{
  target.x*=.8;target.y+=(p.lift-.5)*.17;target.z+=.07;
  if(k==='mix'||k==='sort'){target.x*=.40;target.y-=.12}
 }
 townReach(n,r,target,p.weight);
 if(j.left&&['mix','sort','teach','cast'].includes(k)){const l=target.clone();l.x=-l.x;l.y-=.08;townReach(n,j.left,l,p.weight*.85)}
 if(k==='forge'&&j.hammer&&j.station&&p.weight>0){
  const grip=r.c.getWorldPosition(new THREE.Vector3()),aim=j.station.hit.clone().sub(grip).normalize();
  aim.lerp(new THREE.Vector3(0,1,0),p.lift*.83).normalize();const q=new THREE.Quaternion().setFromUnitVectors(WPN[2].userData.axis,aim);
  j.hammer.quaternion.copy(j.hammer.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q));
  if(p.hit&&!j.lastHit&&Math.hypot(P.x-n.x,P.z-n.z)<24){const v=j.station.hit;playSnd('metal',v.x,v.z,.63,1);sparkFx(v.x,v.y,v.z,0xffb85a,Q.shadow==='none'?3:6);j.strikes++}
 }
 j.lastHit=p.hit;
}
{const old=buildNpcs;buildNpcs=function(){
 old();for(const n of NPCS){if(!n.an||!TOWN_JOBS[n.id]||n.patrol)continue;const s=TOWN_STATIONS.find(s=>s.id===n.id);
 let kind=TOWN_JOBS[n.id];if(kind==='forge'&&!s)kind='sort';
 const hammer=n.an.c.obj.getObjectByName('ForgeHammer');
 n.townJob={kind,station:s,right:townArm(n,'Right'),left:townArm(n,'Left'),hammer,hammerQ:hammer?.quaternion.clone(),t:hash(n.x,n.z)*2,strikes:0,lastHit:false}}
}}
{const old=tickNpcs;tickNpcs=function(dt){
 // Restore the untouched animation pose before mixer evaluation, avoiding accumulating offsets.
 for(const n of NPCS){const j=n.townJob;if(!j)continue;for(const r of [j.right,j.left])if(r){r.a.quaternion.copy(r.base[0]);r.b.quaternion.copy(r.base[1]);r.c.quaternion.copy(r.base[2])}if(j.hammer)j.hammer.quaternion.copy(j.hammerQ);if(j.kind==='groom')n.an.c.obj.rotation.y=n.f}
 old(dt);
 for(const n of NPCS){const j=n.townJob;if(!j||Math.hypot(n.x-camera.position.x,n.z-camera.position.z)>26)continue;
  for(const r of [j.right,j.left])if(r){r.base[0].copy(r.a.quaternion);r.base[1].copy(r.b.quaternion);r.base[2].copy(r.c.quaternion)}
  n.an.c.obj.updateMatrixWorld(true);townWork(n,dt)
 }
 for(const a of TOWN_ANIMALS)if(Math.hypot(a.x-camera.position.x,a.z-camera.position.z)<45)a.an.update(dt);
}}
window.__townAudit=()=>({stations:TOWN_STATIONS.map(s=>({id:s.id,kind:s.kind,x:s.x,z:s.z,blocked:!walkable(s.x,s.z)})),animals:TOWN_ANIMALS.map(a=>({x:a.x,z:a.z,clip:a.an.cur?.getClip().name})),jobs:NPCS.filter(n=>n.townJob).map(n=>({id:n.id,kind:n.townJob.kind,strikes:n.townJob.strikes,arms:!!(n.townJob.left&&n.townJob.right),phase:n.townJob.t})),patrol:NPCS.filter(n=>n.guard&&n.patrol).map(n=>({id:n.id,x:n.x,z:n.z,points:n.patrol.length,clip:n.an?.cur?.getClip().name}))});
