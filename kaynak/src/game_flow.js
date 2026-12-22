/* =================== AKIŞ: yetenek, vuruş ve yürüyüş birbirine boşluksuz bağlanır ===================
   Darbe çıktıktan hemen sonra karakter serbesttir: yeni yetenek, vuruş ya da adım
   hareketin geri kalanını yumuşakça keser. Erken basılan tuş unutulmaz, sıraya girer. */
const KD_FLOW={i:-1,until:0,after:.13};
function kdFlowClip(){return me?.an?.cur?.getClip?.()?.name||''}
function kdFlowFree(){
 const an=me?.an;if(!an||!(an.lock>0))return true;
 if(kdWarSequence||kdDevRush||dash||an.kdDown)return false;
 const n=kdFlowClip(),clip=an.cur.getClip();
 if(/^kd_(magic|wsk)_/.test(n)&&!n.includes('volley')){const h=clip.userData?.hit;return an.cur.time>=(Number.isFinite(h)?h:clip.duration*.4)+KD_FLOW.after}
 if(/atk|volley/.test(n))return !ATK.on;
 return !/^(cast|power|kick|block|death|draw|jumpatk)$/.test(n);
}
function kdFlowReady(i){
 const an=me?.an;if(!an)return true;
 const wait=()=>{KD_FLOW.i=i;KD_FLOW.until=now+.85;return false};
 if(cds[i]>0){if(cds[i]<.6&&skOpen(i))wait();return true}
 if(kdWarSequence||kdDevRush)return wait();
 if(an.lock>0){
  if(ATK.on){if(!ATK.done&&ATK.hitAt-now<.22)return wait();ATK.on=false;ATK.chain=null}
  else if(!kdFlowFree()&&/^(kd_(magic|wsk)_|cast$|power$|kick$|jumpatk$)/.test(kdFlowClip()))return wait();
  if(!an.kdDown)an.lock=0;
 }
 KD_FLOW.i=-1;return true;
}
{const old=update;update=function(dt){old(dt);
 if(KD_FLOW.i<0||PAUSED)return;
 if(dead||now>KD_FLOW.until){KD_FLOW.i=-1;return}
 const i=KD_FLOW.i;if(cds[i]>0||kdWarSequence||kdDevRush||(me?.an.lock>0&&!kdFlowFree())||(ATK.on&&!ATK.done))return;
 KD_FLOW.i=-1;skill(i)}}

/* Savaşçının yeteneklerine özel gövde hareketleri: sıçrayıp indirme, dönerken açık kılıç,
   hamle ve göğe kaldırılan kılıç. Alanlar: zaman, sağ el, sol el, kılıç yönü, eğilme, dönme, çökme, yatma, sıçrama, adım. */
const KD_WSK_REST=[.13,-.44,.12, .13,-.44,.10, -.10,-.35,.93, 0,0,.02,0, 0,0];
const KD_WSK_MOVES=Object.freeze({
 slam:{d:.98,hit:.44,k:[
  [.15,.16,-.26,-.22,.18,-.32,.16,-.05,.62,-.78,.26,-.18,.15,-.03,0,.10],
  [.30,.05,.44,-.04,.02,.42,.06,0,.40,-.92,-.24,.05,.0,.02,.44,.16],
  [.44,-.02,-.30,.43,.02,-.28,.40,.02,-.42,.91,.58,.04,.30,.02,0,.30],
  [.60,.00,-.33,.40,.06,-.30,.34,.02,-.40,.92,.52,.03,.27,.01,0,.30]]},
 spin:{d:1.10,hit:.94,k:[
  [.14,.50,-.12,.12,.40,-.02,-.14,-.95,.02,.30,.12,-.30,.12,-.05,0,.26],
  [.40,.52,-.02,.18,.42,-.08,-.18,-.95,.10,.28,.10,-.36,.14,-.09,0,.28],
  [.70,.52,-.16,.16,.42,.04,-.16,-.95,-.08,.28,.14,-.30,.13,.04,0,.28],
  [.95,.46,-.08,.24,.34,-.10,-.06,-.80,.02,.60,.12,-.10,.10,-.03,0,.22]]},
 exec:{d:.62,hit:.25,k:[
  [.10,.26,.26,-.22,.20,-.10,.34,-.25,.55,-.80,-.06,-.52,.04,-.05,.12,.10],
  [.25,-.08,-.10,.54,.34,-.30,-.18,.06,-.18,.98,.46,.46,.20,.05,0,.40],
  [.38,-.04,-.18,.50,.30,-.32,-.14,.06,-.24,.97,.42,.40,.18,.04,0,.38]]},
 aura:{d:.90,hit:.36,k:[
  [.16,.10,-.24,.34,.06,-.24,.34,0,.96,.28,.12,-.06,.10,0,0,.08],
  [.36,.05,.47,.12,.34,-.30,-.06,.02,1,.05,-.12,.06,0,-.02,0,.14],
  [.60,.05,.45,.12,.32,-.32,-.04,.02,1,.08,-.10,.05,.01,-.01,0,.14]]}
});
function kdWskMotion(name,sec){
 const m=KD_WSK_MOVES[name];if(!m)return null;
 const f=[[0,...KD_WSK_REST],...m.k,[m.d,...KD_WSK_REST]],t=Math.max(0,Math.min(m.d,sec));
 let k=1;while(k<f.length-1&&f[k][0]<t)k++;
 const a=f[k-1],b=f[k],v=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))),strike=Math.abs(b[0]-m.hit)<1e-6,u=strike?v*v*(1.6-.6*v):v*v*(3-2*v);
 return a.slice(1).map((x,j)=>x+(b[j+1]-x)*u);
}
function kdWarriorSkillClips(g,height){
 const root=SkeletonUtils.clone(g.scene);root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(root,true),sc=height/(bb.max.y-bb.min.y);root.scale.multiplyScalar(sc);root.position.y=-bb.min.y*sc;
 const idle=g.animations.find(c=>c.name==='idle');if(!idle)return false;const mix=new THREE.AnimationMixer(root);mix.clipAction(idle).play();mix.update(0);root.updateMatrixWorld(true);
 const {V,q,p,rot,bone,set,pos,ik}=kdMageMath(root),H=bone('Hips'),S=bone('Spine'),M=bone('Spine1'),C=bone('Spine2'),N=bone('Neck'),F=bone('Head');
 const legs=['Left','Right'].map((name,i)=>({sign:i===0?1:-1,a:bone(name+'UpLeg'),b:bone(name+'Leg'),c:bone(name+'Foot'),arm:bone(name+'Arm'),elbow:bone(name+'ForeArm'),hand:bone(name+'Hand')}));
 if(!H||!S||!C||!N||!F||legs.some(l=>!l.a||!l.b||!l.c||!l.arm||!l.elbow||!l.hand))return false;
 const bones=[];root.traverse(b=>{if(b.isBone)bones.push(b)});const rest=bones.map(b=>({b,p:b.position.clone(),q:b.quaternion.clone()})),base=p(H),bq=new Map([H,S,M,C,N,F].filter(Boolean).map(b=>[b,q(b)]));
 const turnTo=(b,x,y,z)=>{if(b)set(b,rot(x,y,z).multiply(bq.get(b)))};
 for(const l of legs){l.foot=p(l.c);l.footQ=q(l.c);l.wrist=p(l.hand);l.wristQ=q(l.hand);l.foreQ=q(l.elbow)}
 for(const [name,m] of Object.entries(KD_WSK_MOVES)){
  const n=Math.ceil(m.d*48),times=Array.from({length:n+1},(_,i)=>m.d*i/n),data=bones.map(()=>[]),hips=[];
  for(const time of times){
   for(const a of rest){a.b.position.copy(a.p);a.b.quaternion.copy(a.q)}root.updateMatrixWorld(true);
   const [rx,ry,rz,lx,ly,lz,,,,lean,turn,drop,roll,hop,step]=kdWskMotion(name,time),w=Math.min(1,Math.min(time,m.d-time)/.11),e=w*w*(3-2*w);
   pos(H,base.clone().add(V(0,(hop-drop)*e,Math.max(0,lean)*.16*e)));
   turnTo(H,lean*.34,turn*.40,roll*.4);turnTo(S,lean*.62,turn*.55,roll*.6);turnTo(M,lean*.82,turn*.80,roll*.8);turnTo(C,lean,turn,roll);turnTo(N,lean*.40,turn*.30,roll*.2);turnTo(F,lean*.20,turn*.12,0);
   for(const l of legs){
    const foot=l.foot.clone().add(V(l.sign*step*.22*e,hop*.86*e+(l.sign<0?hop*.52:hop*.12)*e,(l.sign>0?1:-.8)*step*.62*e-(l.sign<0?hop*.25:0)*e));
    ik(l.a,l.b,l.c,foot,V(l.sign*.16,0,1));set(l.c,l.footQ);
    const h=l.sign<0?[rx,ry,rz]:[lx,ly,lz],shoulder=p(l.arm),target=shoulder.clone().add(V(l.sign*h[0],h[1],h[2]));
    ik(l.arm,l.elbow,l.hand,l.wrist.clone().lerp(target,e),V(l.sign*.75,-.40,-.35));set(l.hand,q(l.elbow).multiply(l.foreQ.clone().invert()).multiply(l.wristQ));
   }
   hips.push(...H.position.toArray());for(let j=0;j<bones.length;j++){const x=bones[j].quaternion.toArray(),v=data[j],k=v.length;if(k&&x.reduce((s,y,i)=>s+y*v[k-4+i],0)<0)for(let i=0;i<4;i++)x[i]*=-1;v.push(...x)}
  }
  const tracks=bones.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,data[i]));tracks.push(new THREE.VectorKeyframeTrack(H.name+'.position',times,hips));
  const clip=new THREE.AnimationClip('kd_wsk_'+name,m.d,tracks);clip.userData={hit:m.hit};g.animations.push(clip);
 }
 mix.stopAllAction();return true;
}
// Kılıcın yönü elin içinde hesaplanır; bilek en çok doğal sınırına kadar bükülür.
function kdWskBlade(actor,r,name,set,q){
 const a=actor.an.cur,f=kdWskMotion(name.slice(7),a.time);if(!f||!r.holder.userData.bladeAxis)return;
 const d=a.getClip().duration,w=Math.max(0,Math.min(1,Math.min(a.time,d-a.time)/.12))*a.getEffectiveWeight(),old=kdRigQuat(r.hand);
 const aim=new THREE.Vector3(f[6],f[7],f[8]).normalize().applyQuaternion(q),blade=r.holder.userData.bladeAxis.clone().applyQuaternion(r.rot).applyQuaternion(old).normalize();
 const want=new THREE.Quaternion().setFromUnitVectors(blade,aim).multiply(old),arm=kdRigPoint(r.hand).sub(kdRigPoint(r.elbow)).normalize(),long=new THREE.Vector3(0,1,0).applyQuaternion(want);
 const lat=arm.clone().addScaledVector(aim,-arm.dot(aim));
 if(lat.lengthSq()>1e-4){lat.normalize();want.premultiply(new THREE.Quaternion().setFromAxisAngle(aim,Math.atan2(aim.dot(long.clone().cross(lat)),long.dot(lat))));long.set(0,1,0).applyQuaternion(want)}
 want.premultiply(new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(long,arm),Math.max(0,1-.85/Math.max(.001,long.angleTo(arm)))));
 set(r.hand,old.slerp(want,w));
}
