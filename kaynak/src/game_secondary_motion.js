// Only explicitly identifiable secondary bones: never rotate the head or spine.
// Offsets are removed before the mixer runs so unanimated bones cannot accumulate drift.
class KDSecondaryMotion {
 constructor(root){
  this.root=root;this.bones=[];this.phase=0;this.speed=0;
  root.traverse(b=>{
   if(!b.isBone)return;
   const name=b.name.toLowerCase();
   const hair=/(hair|ponytail|pigtail|braid|bangs|fringe|saç|sac_)/i.test(name);
   const cloth=/(cape|cloak|skirt|cloth|coat_tail|robe_tail)/i.test(name);
   if(!hair&&!cloth)return;
   if(/head|spine|pelvis|hips|neck|jaw|hand|foot/.test(name)&&!/(hair|ponytail|braid|cape|cloak|skirt)/.test(name))return;
   this.bones.push({b,hair,q:new THREE.Quaternion(),inv:new THREE.Quaternion(),angle:0,vel:0,applied:false});
  });
  this.back=new THREE.Vector3();this.down=new THREE.Vector3(0,-1,0);
  this.axis=new THREE.Vector3();this.local=new THREE.Vector3();
  this.worldQ=new THREE.Quaternion();
 }
 restore(){
  for(const v of this.bones)if(v.applied){v.b.quaternion.multiply(v.inv).normalize();v.applied=false}
 }
 apply(dt,dx,dz,riding=false){
  if(!this.bones.length||!Number.isFinite(dt)||dt<=0)return;
  this.restore();
  const frame=Math.min(dt,.1),v=Math.hypot(dx,dz)/dt;
  // Reject position jumps, respawns and invalid coordinates instead of whipping hair.
  const speed=Number.isFinite(v)&&v<120?v:0;
  this.speed+=(speed-this.speed)*(1-Math.exp(-frame*9));
  this.phase+=frame*(3+Math.min(this.speed,25)*.23);
  this.back.set(-dx,0,-dz);
  if(this.back.lengthSq()<1e-10)this.back.set(0,0,-1).applyQuaternion(this.root.quaternion);
  this.back.normalize();
  this.axis.crossVectors(this.down,this.back).normalize();
  const strength=Math.min(1,this.speed/(riding?24:10));
  this.root.updateMatrixWorld(true);
  for(let i=0;i<this.bones.length;i++){
   const a=this.bones[i],wave=Math.sin(this.phase+i*.62);
   if(riding&&a.hair&&/ponytail/i.test(a.b.name)){a.angle=a.vel=0;continue}// binekte at kuyruğunu game_binek_savas.js sürer; iki dönüş üst üste binmez
   const goal=(a.hair?.36:.16)*strength+(a.hair?.065:.035)*wave*strength;
   // Fixed bounded substeps keep a stable damped spring even on slow frames.
   const slices=Math.max(1,Math.ceil(frame/.0125)),step=frame/slices;
   for(let n=0;n<slices;n++){
    a.vel+=(110*(goal-a.angle)-19*a.vel)*step;a.angle+=a.vel*step;
   }
   a.angle=Math.max(-.12,Math.min(.48,a.angle));
   if(Math.abs(a.angle)<.0001&&strength<.001)continue;
   a.b.getWorldQuaternion(this.worldQ);this.local.copy(this.axis).applyQuaternion(this.worldQ.invert()).normalize();
   a.q.setFromAxisAngle(this.local,a.angle);a.inv.copy(a.q).invert();
   a.b.quaternion.multiply(a.q).normalize();a.applied=true;
  }
 }
}
