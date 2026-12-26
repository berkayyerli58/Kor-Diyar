/* =================== AKIŞ: yetenek, vuruş ve yürüyüş birbirine boşluksuz bağlanır ===================
   Darbe çıktıktan hemen sonra karakter serbesttir: yeni yetenek, vuruş ya da adım
   hareketin geri kalanını yumuşakça keser. Erken basılan tuş unutulmaz, sıraya girer. */
const KD_FLOW={i:-1,until:0,after:.13};
function kdFlowClip(){return me?.an?.cur?.getClip?.()?.name||''}
function kdFlowFree(){
 const an=me?.an;if(!an||!(an.lock>0))return true;
 if(kdWarSequence||kdDevRush||dash||an.kdDown)return false;
 const n=kdFlowClip(),clip=an.cur.getClip();
 if(n==='kd_wsk_nin_d_gizlen')return true;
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
const KD_WSK_REST=[.13,-.44,.12, .13,-.44,.10, -.10,-.35,.93, 0,0,.02,0, 0,0, 0];
const KD_WSK_MOVES=({
 slam:{d:.98,hit:.44,k:[
  [.15,.16,-.26,-.22,.18,-.32,.16,-.05,.62,-.78,.26,-.18,.15,-.03,0,.10],
  [.30,.05,.44,-.04,.02,.42,.06,0,.40,-.92,-.24,.05,.0,.02,.44,.16],
  [.44,-.02,-.30,.43,.02,-.28,.40,.02,-.42,.91,.58,.04,.30,.02,0,.30],
  [.60,.00,-.33,.40,.06,-.30,.34,.02,-.40,.92,.52,.03,.27,.01,0,.30]]},
 // Kılıç Çevirme: kabza iki elde (iki), kollar önde gergin; kılıcı kol değil bütün gövde döndürür. Son sayı dönüş açısıdır.
 spin:{d:1.15,hit:.55,iki:.115,k:[
  [.15,.08,-.27,.15,0,0,0,-.80,.04,-.58,.22,-.60,.17,-.04,0,-.14,-.14],
  [.35,-.10,-.20,.37,0,0,0,-.82,-.02,.56,.17,-.34,.13,0,.02,.32,0],
  [.50,-.16,-.16,.43,0,0,0,-.56,-.02,.82,.05,-.10,.10,.03,.03,.18,1.70],
  [.65,-.17,-.15,.43,0,0,0,-.50,.02,.86,.04,.04,.12,.04,.04,-.24,4.08],
  [.85,-.20,-.21,.40,0,0,0,-.10,-.08,.99,.22,.30,.17,.02,0,.31,6.2831853],
  [1.01,-.08,-.31,.30,0,0,0,.18,-.25,.94,.14,.16,.06,0,0,.16,6.2831853]]},
 // Öfke (fury, fury1–3) ve Hamle hareketleri game_savasci.js içinde, kademeye göre kurulur.
 exec:{d:.62,hit:.25,k:[
  [.10,.26,.26,-.22,.20,-.10,.34,-.25,.55,-.80,-.06,-.52,.04,-.05,.12,.10],
  [.25,-.08,-.10,.54,.34,-.30,-.18,.06,-.18,.98,.46,.46,.20,.05,0,.40],
  [.38,-.04,-.18,.50,.30,-.32,-.14,.06,-.24,.97,.42,.40,.18,.04,0,.38]]},
 // Hava Kılıcı: iki elle göğe kaldırılan kılıç enerjiyi toplar, sonra önünde yere saplanır.
 aura:{d:1.74,hit:.90,k:[
  [.16,.30,-.10,.22,.10,-.26,.32,-.45,.80,.20,-.02,-.30,.10,0,0,.14],
  [.42,.02,.46,.10,.02,.43,.12,0,1,-.06,-.12,0,.0,0,.03,.18],
  [.70,.02,.48,.06,.02,.45,.08,0,1,-.03,-.15,0,-.01,0,.05,.18],
  [.90,-.06,-.27,.34,-.02,-.23,.37,0,-1,.10,.24,0,.20,0,0,.26],
  [1.02,-.06,-.25,.34,-.02,-.21,.37,0,-1,.08,.20,0,.17,0,0,.26],
  [1.44,-.06,-.25,.33,-.02,-.21,.36,0,-1,.08,.17,0,.15,0,0,.26]]},
 // Yeryüzü Kırılması: kılıç geriden yere sürtünerek gelir, göğe doğru söküp çıkarır.
 ground:{d:.98,hit:.40,k:[
  [.16,.34,-.34,-.22,.20,-.20,.30,-.35,-.45,-.82,.34,-.66,.22,.05,0,.16],
  [.30,.30,-.46,.08,.28,-.22,.05,-.35,-.55,.55,.42,-.15,.26,.02,0,.40],
  [.40,.04,-.10,.50,.32,-.24,-.16,-.06,.30,.95,.22,.30,.16,0,0,.52],
  [.54,-.10,.40,.24,.34,-.28,-.26,.10,.95,-.10,-.10,.42,.05,-.03,0,.50],
  [.72,-.10,.36,.24,.33,-.28,-.24,.10,.93,-.14,-.07,.38,.06,-.03,0,.46]]},
 // Üç Yönlü Kesme: çapraz inen, ters çapraz çıkan ve geniş adımla biten üç darbe tek nefeste.
 triple:{d:1.30,hit:.95,hits:[.19,.56,.95],k:[
  [.08,.28,.34,-.20,.12,-.04,.32,-.40,.72,-.62,-.05,-.64,.11,-.06,0,.22],
  [.19,-.16,-.06,.47,.24,-.22,-.10,-.10,-.12,1,.30,.36,.17,.05,0,.44],
  [.30,-.34,-.34,.28,.28,-.26,-.22,.80,-.50,.35,.34,.68,.19,.08,0,.46],
  [.43,-.36,-.38,.10,.22,-.24,-.10,.90,-.24,-.36,.26,.82,.22,.06,0,.10],
  [.56,.06,.02,.50,.30,-.20,-.20,.10,.25,.97,.14,-.06,.13,-.02,0,-.38],
  [.68,.42,.30,.16,.26,-.22,-.02,-.80,.58,.05,.02,-.58,.09,-.08,0,-.42],
  [.80,.43,.06,-.22,.16,-.12,.34,-.60,.15,-.78,.06,-.86,.24,-.04,.05,-.10],
  [.95,-.04,-.08,.52,.30,-.14,-.24,-.10,.0,1,.30,.34,.30,0,0,.66],
  [1.08,-.37,-.05,.30,.34,-.10,-.30,.96,.03,-.10,.26,.92,.30,.04,0,.68]]},
 // Hilal Kesimi: bel tamamen kurulur, kılıç önünde yarım ay çizer.
 crescent:{d:.80,hit:.25,k:[
  [.11,.44,.04,-.14,.14,-.10,.34,-.78,.12,-.60,.04,-.92,.20,-.05,0,.06],
  [.25,.02,-.10,.52,.32,-.14,-.20,-.12,.02,.99,.22,.28,.24,0,0,.56],
  [.36,-.36,-.08,.28,.36,-.06,-.32,.95,.05,-.05,.20,1.02,.24,.05,0,.60],
  [.52,-.34,-.04,.16,.36,-.04,-.30,.86,.16,-.42,.14,.98,.20,.05,0,.54]]},
 // Ruh Kesen: kılıç arkada, gövde alçak hamle; geçerken tek yatay kesik.
 dash:{d:.80,hit:.407,k:[
  [.09,.36,-.16,-.30,.10,-.18,.36,-.30,-.10,-.95,.46,-.60,.24,0,0,.50],
  [.29,.34,-.14,-.26,.12,-.16,.38,-.34,-.06,-.94,.50,-.56,.26,0,.03,.66],
  [.407,-.10,-.06,.48,.30,-.20,-.28,.30,.0,.95,.34,.50,.26,.04,0,.70],
  [.54,-.38,-.04,.16,.34,-.12,-.34,.92,.14,-.36,.24,.86,.20,.05,0,.60]]},
 // Ölüm Dansı: iki çapraz, bir düz, dönerek bir ve tepeden bir darbe. Zamanlar flurry isabetleriyle eştir.
 dance:{d:1.24,hit:.93,hits:[.14,.337,.535,.733,.93],k:[
  [.05,.28,.30,-.16,.14,-.06,.32,-.42,.70,-.58,0,-.56,.10,-.05,0,.16,0],
  [.14,-.14,-.04,.48,.26,-.20,-.12,-.08,-.06,1,.26,.34,.15,.04,0,.36,0],
  [.23,-.36,-.28,.20,.28,-.22,-.22,.90,-.36,.05,.26,.74,.18,.06,0,.36,0],
  [.337,.06,.02,.50,.30,-.20,-.20,.10,.20,.97,.14,-.04,.12,-.02,0,.02,0],
  [.43,.42,.22,.10,.26,-.18,-.02,-.86,.46,-.10,.04,-.60,.10,-.06,0,-.30,0],
  [.535,-.02,-.10,.52,.32,-.14,-.22,-.10,.0,1,.20,.34,.20,0,0,.40,0],
  [.63,.40,-.04,.20,.40,-.04,-.10,-.92,.04,.30,.10,.10,.16,0,.04,.36,3.0],
  [.733,.28,-.06,.42,.40,-.06,-.14,-.60,.02,.80,.12,.20,.16,0,.03,.34,6.0],
  [.81,.10,.34,.02,.06,.32,.08,-.06,.85,-.50,-.16,-.10,.04,0,.08,.26,6.2832],
  [.93,-.02,-.30,.44,.02,-.28,.40,.02,-.40,.92,.52,.06,.32,0,0,.56,6.2832],
  [1.04,-.01,-.31,.42,.03,-.29,.37,.02,-.40,.92,.48,.05,.30,0,0,.56,6.2832]]},
 // Düz saldırı serisi. Her darbe öncekinin bittiği duruştan başlar; aralarda dik duruşa dönülmez.
 k1:{d:.80,hit:.42,chain:1,a:[.18,-.18,.28,.10,-.26,.30,-.12,.60,.78,.08,-.12,.09,0,0,.18],k:[
  [.24,.28,.34,-.20,.12,-.04,.32,-.40,.72,-.62,-.05,-.64,.11,-.06,0,.22],
  [.42,-.16,-.06,.47,.24,-.22,-.10,-.10,-.12,1,.30,.36,.17,.05,0,.44],
  [.54,-.34,-.34,.28,.28,-.26,-.22,.80,-.50,.35,.34,.68,.19,.08,0,.46]],
  z:[-.33,-.32,.26,.26,-.26,-.18,.86,-.36,.30,.28,.60,.17,.06,0,.42]},
 k2:{d:.80,hit:.42,chain:1,a:[-.33,-.32,.26,.26,-.26,-.18,.86,-.36,.30,.28,.60,.17,.06,0,.42],k:[
  [.22,-.36,-.38,.10,.22,-.24,-.10,.90,-.24,-.36,.26,.82,.22,.06,0,.24],
  [.42,.06,.02,.50,.30,-.20,-.20,.10,.25,.97,.14,-.06,.13,-.02,0,-.34],
  [.54,.42,.30,.16,.26,-.22,-.02,-.80,.58,.05,.02,-.58,.09,-.08,0,-.38]],
  z:[.40,.26,.08,.24,-.24,.04,-.80,.55,-.22,.04,-.52,.09,-.06,0,-.34]},
 k3:{d:.80,hit:.42,chain:1,a:[.40,.26,.08,.24,-.24,.04,-.80,.55,-.22,.04,-.52,.09,-.06,0,-.34],k:[
  [.22,.43,.06,-.22,.16,-.12,.34,-.60,.15,-.78,.06,-.82,.19,-.04,0,-.08],
  [.42,-.04,-.08,.52,.30,-.14,-.24,-.10,.0,1,.26,.34,.25,0,0,.58],
  [.54,-.37,-.05,.30,.34,-.10,-.30,.96,.03,-.10,.22,.88,.25,.04,0,.60]],
  z:[-.35,-.05,.26,.32,-.12,-.26,.96,.08,-.20,.20,.80,.23,.04,0,.54]},
 k4:{d:1.02,hit:.52,chain:1,a:[-.35,-.05,.26,.32,-.12,-.26,.96,.08,-.20,.20,.80,.23,.04,0,.54],k:[
  [.18,.08,.12,.14,.10,.04,.16,.30,.92,-.20,0,.16,.12,.02,.03,.16],
  [.36,.04,.44,-.06,.02,.42,.04,0,.34,-.94,-.28,-.04,.0,0,.24,.12],
  [.52,-.02,-.28,.44,.02,-.26,.42,.02,-.36,.93,.58,.04,.36,0,0,.62],
  [.72,0,-.31,.41,.06,-.28,.36,.02,-.38,.92,.55,.03,.35,0,0,.64]],
  z:[.05,-.28,.34,.10,-.26,.32,-.02,-.10,.98,.30,0,.20,0,0,.40]}
});
function kdWskMotion(name,sec){
 const m=KD_WSK_MOVES[name];if(!m)return null;
 const end=m.z||[...KD_WSK_REST.slice(0,15),m.k.at(-1)[16]||0],f=[[0,...(m.a||KD_WSK_REST)],...m.k,[m.d,...end]],t=Math.max(0,Math.min(m.d,sec));
 let k=1;while(k<f.length-1&&f[k][0]<t)k++;
 const a=f[k-1],b=f[k],v=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))),strike=(m.hits||[m.hit]).some(h=>Math.abs(b[0]-h)<1e-6),u=strike?v*v*(1.6-.6*v):v*v*(3-2*v);
 return KD_WSK_REST.map((_,j)=>{const x=a[j+1]||0;return x+((b[j+1]||0)-x)*u});
}
// Baş eğimi, omuz kaldırma ve omzu öne alma: yalnız istenen harekette tanımlıdır.
function kdWskBas(m,t){const L=m.bas;if(!L)return [0,0,0];let k=1;while(k<L.length-1&&L[k][0]<t)k++;const a=L[k-1],b=L[k],v=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))),u=Math.abs(b[0]-m.hit)<.02?v*v*(1.6-.6*v):v*v*(3-2*v);return [1,2,3].map(i=>a[i]+(b[i]-a[i])*u)}
function kdWarriorSkillClips(g,height){
 const root=SkeletonUtils.clone(g.scene);root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(root,true),sc=height/(bb.max.y-bb.min.y);root.scale.multiplyScalar(sc);root.position.y=-bb.min.y*sc;
 const idle=g.animations.find(c=>c.name==='idle');if(!idle)return false;const mix=new THREE.AnimationMixer(root);mix.clipAction(idle).play();mix.update(0);root.updateMatrixWorld(true);
 const {V,q,p,rot,bone,set,pos,ik}=kdMageMath(root),H=bone('Hips'),S=bone('Spine'),M=bone('Spine1'),C=bone('Spine2'),N=bone('Neck'),F=bone('Head');
 const legs=['Left','Right'].map((name,i)=>({sign:i===0?1:-1,a:bone(name+'UpLeg'),b:bone(name+'Leg'),c:bone(name+'Foot'),clav:bone(name+'Shoulder'),arm:bone(name+'Arm'),elbow:bone(name+'ForeArm'),hand:bone(name+'Hand')}));
 if(!H||!S||!C||!N||!F||legs.some(l=>!l.a||!l.b||!l.c||!l.arm||!l.elbow||!l.hand))return false;
 const bones=[];root.traverse(b=>{if(b.isBone)bones.push(b)});const rest=bones.map(b=>({b,p:b.position.clone(),q:b.quaternion.clone()})),base=p(H),bq=new Map([H,S,M,C,N,F].filter(Boolean).map(b=>[b,q(b)]));
 const turnTo=(b,x,y,z)=>{if(b)set(b,rot(x,y,z).multiply(bq.get(b)))};
 for(const l of legs){l.foot=p(l.c);l.footQ=q(l.c);l.wrist=p(l.hand);l.wristQ=q(l.hand);l.foreQ=q(l.elbow)}
 // Oyuncuya açık olmayan yeteneklerin klibi üretilmez; yetenek açılınca kendiliğinden gelir.
 const acik=n=>{if(typeof KD_WSK_KLIP==='undefined')return true;const t=Object.keys(KD_WSK_KLIP).find(k=>KD_WSK_KLIP[k][0]===n);return !t||SPECS[KD_FIXED_SPEC.war].act.some(s=>s.t===t)};
 for(const [name,m] of Object.entries(KD_WSK_MOVES)){
  if(m.yalniz||!acik(name))continue;
  const n=Math.ceil(m.d*48),times=Array.from({length:n+1},(_,i)=>m.d*i/n),data=bones.map(()=>[]),hips=[];
  for(const time of times){
   for(const a of rest){a.b.position.copy(a.p);a.b.quaternion.copy(a.q)}root.updateMatrixWorld(true);
   let kabza=null;const [rx,ry,rz,lx,ly,lz,bx,by,bz,lean,turn,drop,roll,hop,step,yaw]=kdWskMotion(name,time),w=m.chain?1:Math.min(1,Math.min(time,m.d-time)/.11),e=w*w*(3-2*w),[fh,fs,fm]=kdSira(t=>kdWskMotion(name,t),time),yuk=kdAgirlik(time,m.hit,m.d)*Math.min(1,Math.abs(step)/.2),on=Math.max(-1,Math.min(1,step/.2));
   pos(H,base.clone().add(V(.045*on*yuk*e,(hop-drop)*e,(Math.max(0,lean)*.16+.070*yuk)*e)));
   turnTo(H,fh[9]*.34,fh[10]*.52,fh[12]*.4);turnTo(S,fs[9]*.62,fs[10]*.64,fs[12]*.6);turnTo(M,fm[9]*.82,fm[10]*.84,fm[12]*.8);turnTo(C,lean,turn,roll);const [bas,omuz,one]=kdWskBas(m,time);turnTo(N,lean*.40+bas*.45,turn*.30,roll*.2);turnTo(F,lean*.20+bas,turn*.12,0);
   for(const l of m.iki?[legs[1],legs[0]]:legs){
    const foot=l.foot.clone().add(V(l.sign*Math.abs(step)*.22*e,hop*.86*e+(l.sign<0?hop*.52:hop*.12)*e,(l.sign>0?1:-.8)*step*.62*e-(l.sign<0?hop*.25:0)*e));
    ik(l.a,l.b,l.c,foot,V(l.sign*.16,0,1));set(l.c,l.footQ);
    const h=l.sign<0?[rx,ry,rz]:[lx,ly,lz];kdOmuzKat(l,l.clav,h,e,{rot,set,q});if(l.clav&&(omuz||one))set(l.clav,rot(0,-l.sign*one*e,l.sign*omuz*e).multiply(q(l.clav)));const shoulder=p(l.arm),target=shoulder.clone().add(V(l.sign*h[0],h[1],h[2]));
    // İki elle tutuş: sol el, sağ elin hemen altında kabzayı kavrar.
    if(m.iki){if(l.sign<0)kabza=target.clone().addScaledVector(V(bx,by,bz).normalize(),-m.iki);else target.lerp(kabza,e)}
    ik(l.arm,l.elbow,l.hand,l.wrist.clone().lerp(target,e),V(l.sign*.75,-.40,-.35));set(l.hand,q(l.elbow).multiply(l.foreQ.clone().invert()).multiply(l.wristQ));
   }
   if(yaw)set(H,rot(0,yaw,0).multiply(q(H)));
   hips.push(...H.position.toArray());for(let j=0;j<bones.length;j++){const x=bones[j].quaternion.toArray(),v=data[j],k=v.length;if(k&&x.reduce((s,y,i)=>s+y*v[k-4+i],0)<0)for(let i=0;i<4;i++)x[i]*=-1;v.push(...x)}
  }
  const tracks=bones.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,data[i]));tracks.push(new THREE.VectorKeyframeTrack(H.name+'.position',times,hips));
  const clip=new THREE.AnimationClip('kd_wsk_'+name,m.d,tracks);clip.userData=m.chain?{hit:m.hit,kdContact:m.hit}:{hit:m.hit};g.animations.push(clip);
 }
 mix.stopAllAction();return true;
}
// Kılıcın yönü elin içinde hesaplanır; bilek en çok doğal sınırına kadar bükülür.
function kdWskBlade(actor,r,name,set,q){
 const a=actor.an.cur,f=kdWskMotion(name.slice(7),a.time);if(!f||!r.holder.userData.bladeAxis)return;
 const d=a.getClip().duration,chain=!!(a.getClip().userData.kdContact||a.getClip().userData.kdSurekli),w=chain&&now-(actor.kdWskAt??-9)<.15?1:(chain?1:Math.max(0,Math.min(1,Math.min(a.time,d-a.time)/.12)))*a.getEffectiveWeight(),old=kdRigQuat(r.hand);if(chain&&w>.98)actor.kdWskAt=now;
 const aim=new THREE.Vector3(f[6],f[7],f[8]).normalize().applyAxisAngle(new THREE.Vector3(0,1,0),f[15]).applyQuaternion(q),blade=r.holder.userData.bladeAxis.clone().applyQuaternion(r.rot).applyQuaternion(old).normalize();
 const want=new THREE.Quaternion().setFromUnitVectors(blade,aim).multiply(old),arm=kdRigPoint(r.hand).sub(kdRigPoint(r.elbow)).normalize(),long=new THREE.Vector3(0,1,0).applyQuaternion(want);
 const lat=arm.clone().addScaledVector(aim,-arm.dot(aim));
 if(lat.lengthSq()>1e-4){lat.normalize();want.premultiply(new THREE.Quaternion().setFromAxisAngle(aim,Math.atan2(aim.dot(long.clone().cross(lat)),long.dot(lat))));long.set(0,1,0).applyQuaternion(want)}
 want.premultiply(new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(long,arm),Math.max(0,1-.85/Math.max(.001,long.angleTo(arm)))));
 set(r.hand,old.slerp(want,w));
}
