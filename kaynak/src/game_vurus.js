/* =================== DÜZ VURUŞLAR: ortak tam vücut çözücüsü ===================
   Her sınıfın kombosu tek bir hareket tablosudur; bir vuruşun son duruşu sonrakinin ilk duruşudur.
   Sıra anatomiktir: ayak ve kalça önce başlar, bel, göğüs, omuz ve silah onu izler. Ayaklar
   tabloda basıp kalktıkları yerle verilir; oyunda gövde ilerlerken basan taban yere kilitli kalır.
   Kare: oran | sağ el [dışa, yukarı, ileri] | silah yönü | sol el | [eğilme, dönme, çökme, yatma, ağırlık] | [sıçrama, tur]
   Ayak: [başlangıç, bitiş, dışa, ileri, parmak yönü] — ağırlık 0 arka (sağ), 1 ön (sol) ayak. */
const KD_VR={war:{ad:i=>'kd_wsk_k'+(i+1),agirlik:[.88,.82,1.0,1.30],dur:{L:[.19,.16,.10],R:[.19,-.15,.52]},v:[
 // 1 · yatay kesiş, sağdan sola; sol ayak öne çıkar
 {d:.52,hit:.44,k:[
  [0,[.20,-.20,.28],[-.12,.60,.78],[.12,-.26,.28],[.07,-.14,.09,0,.50]],
  [.16,[.36,-.08,.02],[-.56,.50,-.10],[.16,-.20,.34],[.03,-.42,.11,-.04,.36]],
  [.28,[.44,-.02,-.22],[-.80,.16,-.58],[.24,-.14,.34],[-.03,-.78,.16,-.07,.20]],
  [.44,[.08,-.05,.50],[-.26,.02,.96],[.36,-.22,.0],[.13,.14,.18,.03,.72]],
  [.52,[-.24,-.10,.43],[.74,-.04,.67],[.43,-.25,-.19],[.14,.58,.18,.06,.86]],
  [.74,[-.35,-.16,.24],[.96,-.10,-.08],[.42,-.28,-.24],[.10,.82,.16,.06,.88]],
  [1,[-.34,-.22,.18],[.88,-.36,-.24],[.35,-.28,-.14],[.10,.76,.17,.05,.80]]],
  L:[[.16,.42,.20,.33,.06]],R:[[.46,.72,.18,-.22,.62]]},
 // 2 · ters kesiş, sol alttan sağ üste; sağ ayak adım alır
 {d:.49,hit:.43,k:[
  [0,[-.34,-.22,.18],[.88,-.36,-.24],[.35,-.28,-.14],[.10,.76,.17,.05,.80]],
  [.20,[-.36,-.36,.12],[.78,-.56,-.28],[.27,-.22,.06],[.17,.94,.23,.10,.72]],
  [.43,[.10,-.02,.52],[.10,.30,.95],[.30,-.27,.08],[.12,-.04,.16,-.03,.44]],
  [.55,[.40,.22,.28],[-.64,.66,.40],[.24,-.30,.24],[.04,-.52,.11,-.10,.30]],
  [.76,[.47,.29,.03],[-.74,.65,-.18],[.21,-.26,.31],[.0,-.70,.09,-.11,.26]],
  [1,[.43,.26,-.03],[-.62,.72,-.30],[.20,-.22,.32],[-.01,-.63,.11,-.08,.28]]],
  R:[[.14,.40,.19,.28,.14]],L:[[.38,.66,.20,-.16,.50]]},
 // 3 · çapraz darbe, sağ omuz üstünden sol alta
 {d:.60,hit:.50,k:[
  [0,[.43,.26,-.03],[-.62,.72,-.30],[.20,-.22,.32],[-.01,-.63,.11,-.08,.28]],
  [.20,[.38,.34,-.12],[-.44,.62,-.64],[.17,-.06,.40],[-.08,-.76,.15,-.10,.16]],
  [.36,[.34,.41,-.10],[-.34,.48,-.81],[.15,.0,.42],[-.12,-.82,.21,-.11,.18]],
  [.50,[.0,-.06,.52],[.12,-.10,.99],[.34,-.20,.0],[.22,.16,.25,.05,.76]],
  [.60,[-.25,-.36,.34],[.62,-.66,.42],[.42,-.24,-.21],[.33,.64,.29,.10,.90]],
  [.78,[-.33,-.42,.17],[.82,-.56,-.12],[.42,-.26,-.22],[.30,.82,.28,.10,.88]],
  [1,[-.29,-.36,.20],[.82,-.50,-.28],[.36,-.26,-.10],[.22,.68,.22,.08,.76]]],
  L:[[.18,.47,.20,.32,.08]],R:[[.42,.70,.19,-.22,.58]]},
 // 4 · bitirici, iki elle tepeden
 {d:.82,hit:.49,bit:1,k:[
  [0,[-.29,-.36,.20],[.82,-.50,-.28],[.36,-.26,-.10],[.22,.68,.22,.08,.76]],
  [.20,[.0,-.04,.28],[.30,.92,.20],[.16,-.06,.26],[.04,.20,.14,.02,.58]],
  [.35,[.10,.46,-.03],[-.03,.34,-.94],[.05,.44,-.02],[-.24,-.12,.07,-.02,.20],[.03,0]],
  [.49,[.03,-.20,.49],[.02,-.26,.96],[.02,-.22,.47],[.42,.10,.32,.02,.82]],
  [.57,[.03,-.41,.41],[.02,-.62,.78],[.03,-.40,.39],[.52,.10,.39,.02,.88]],
  [.72,[.04,-.40,.39],[.0,-.58,.81],[.06,-.38,.36],[.47,.08,.37,.02,.84]],
  [1,[.20,-.20,.28],[-.12,.60,.78],[.12,-.26,.28],[.07,-.14,.09,0,.50]]],
  L:[[.20,.47,.20,.40,.06],[.74,.96,.19,.16,.10]],R:[[.44,.66,.20,-.24,.50],[.80,1,.19,-.15,.52]]}]}
};
/* ---- Kara Büyücü ve Ay Işığı ---- 7. sütun: [sol avucun geriye kırılması, 0, 0] */
{const E=(u,R_,D,L_,B,H_,e=0)=>[u,R_,D,L_,B,H_||[0,0],[e,0,0]],
  G=u=>E(u,[.20,-.36,.16],[-.10,.97,.22],[.14,-.30,.24],[.04,-.08,.05,0,.5]),
  M1=u=>E(u,[.24,-.14,.30],[-.42,.46,.78],[.24,-.28,.04],[.08,.0,.10,0,.62]),
  M2=u=>E(u,[-.12,-.18,.34],[.50,.62,.60],[.26,-.26,.04],[.08,.38,.12,.03,.62]),
  M3=u=>E(u,[.26,-.22,.14],[-.16,.96,.20],[.14,-.16,.34],[.07,-.20,.10,0,.58],0,.35);
 KD_VR.mag={ad:i=>'kd_magic_volley'+(i+1),veri:i=>({kdMagicPose:'volley'+(i+1)}),bilek:kdAsaBilek,dur:{L:[.15,.10,.06],R:[.16,-.10,.42]},v:[
 // 1 · asanın ucuyla ileri dürtme
 {d:.62,hit:.46,ol:[0,1,2],k:[G(0),E(.28,[.20,-.27,-.15],[-.06,.40,.91],[.15,-.10,.36],[-.03,-.56,.10,-.03,.22]),E(.46,[-.13,-.13,.40],[-.04,.06,1],[.27,-.28,-.08],[.20,.42,.17,.02,.86]),E(.60,[-.14,-.15,.41],[-.04,.04,1],[.29,-.30,-.12],[.21,.48,.18,.02,.88]),M1(1)],L:[[.15,.44,.16,.36,.06]]},
 // 2 · sağdan sola yatay savuruş
 {d:.64,hit:.46,k:[M1(0),E(.23,[.44,-.04,-.08],[-.90,.26,-.32],[.20,-.16,.30],[.02,-.66,.13,-.05,.34]),E(.46,[.10,-.08,.50],[-.12,.10,.98],[.32,-.26,.0],[.12,.10,.16,.03,.70]),E(.58,[-.17,-.13,.43],[.72,.06,.68],[.38,-.28,-.12],[.12,.50,.16,.05,.82]),M2(1)],L:[[.10,.30,.17,.24,.10]],R:[[.44,.72,.17,-.10,.50]]},
 // 3 · sol avuçla karanlık enerjiyi iter
 {d:.62,hit:.48,ol:[3,4,5],k:[M2(0),E(.24,[.08,-.24,.24],[.12,.94,.30],[.28,-.10,-.12],[.0,.56,.13,.03,.34],0,.6),E(.48,[.27,-.30,.04],[-.22,.94,.14],[.04,-.02,.54],[.16,-.30,.16,-.03,.74],0,1),E(.64,[.28,-.30,.02],[-.22,.94,.12],[.04,-.02,.55],[.17,-.36,.16,-.03,.78],0,1),M3(1)],L:[[.14,.46,.16,.36,.06]]},
 // 4 · asayı kaldırır, dibini yere vurur
 {d:.90,hit:.52,bit:1,k:[M3(0),E(.24,[.22,.10,.26],[-.08,.97,.20],[.18,.04,.32],[-.08,-.12,.04,0,.36],0,.4),E(.38,[.22,.24,.24],[-.06,.98,.12],[.20,.18,.26],[-.16,-.12,.02,0,.28],[.01,0],.5),E(.52,[.17,-.38,.32],[-.03,1,.05],[.32,-.12,.12],[.22,.10,.28,.0,.70],0,.6),E(.68,[.17,-.39,.31],[-.03,1,.05],[.33,-.18,.08],[.25,.12,.30,.0,.72],0,.5),G(1)],L:[[.20,.49,.17,.30,.08],[.76,.96,.15,.10,.06]],R:[[.44,.66,.17,-.16,.46],[.82,1,.16,-.10,.42]]}]};
}
{const E=(u,R_,D,L_,B,H_)=>[u,R_,D,L_,B,H_||[0,0]],
  G=u=>E(u,[.20,-.36,.14],[-.20,-.42,.88],[.14,-.28,.22],[.04,-.10,.05,0,.5]),
  S1=u=>E(u,[-.22,-.28,.26],[.60,-.55,.55],[.30,-.24,-.06],[.08,.56,.14,.04,.74]),
  S2=u=>E(u,[.38,.16,.06],[-.62,.72,-.30],[.18,-.20,.30],[.0,-.54,.07,-.06,.36]),
  S3=u=>E(u,[.28,-.04,.22],[-.50,.50,.70],[.24,-.20,.16],[.04,-.16,.08,0,.56],[0,-6.2832]),S3b=u=>E(u,[.28,-.04,.22],[-.50,.50,.70],[.24,-.20,.16],[.04,-.16,.08,0,.56]);
 KD_VR.spi={ad:i=>'kd_fan_atk'+[1,2,4,3][i],veri:(i,m)=>({kdFanStrike:true,kdFanWrist:true,kdSpin:i===2}),bilek:kdCanBilek,dur:{L:[.15,.12,.06],R:[.16,-.12,.40]},v:[
 // 1 · yatay
 {d:.54,hit:.44,k:[G(0),E(.25,[.40,-.08,-.06],[-.90,.0,-.12],[.16,-.18,.32],[.0,-.62,.10,-.04,.30]),E(.44,[.08,-.06,.50],[-.15,.02,.99],[.30,-.24,.02],[.10,.10,.13,.02,.74]),E(.57,[-.20,-.10,.42],[.75,-.02,.66],[.36,-.26,-.14],[.10,.52,.13,.04,.84]),S1(1)],L:[[.12,.42,.17,.32,.06]]},
 // 2 · sol alttan sağ üste
 {d:.54,hit:.44,k:[S1(0),E(.20,[-.24,-.38,.20],[.62,-.76,.20],[.26,-.20,.04],[.14,.72,.19,.06,.62]),E(.44,[.10,-.02,.50],[.0,.30,.95],[.30,-.24,.04],[.08,.0,.10,-.01,.50]),E(.58,[.34,.26,.26],[-.40,.85,.34],[.24,-.26,.20],[-.02,-.42,.05,-.07,.36]),S2(1)],R:[[.12,.42,.17,.28,.14]],L:[[.42,.68,.17,-.14,.45]]},
 // 3 · sırtını dönüp geçen dönüş vuruşu
 {d:.70,hit:.58,tur:1,k:[S2(0),E(.18,[.32,.02,.06],[-.80,.30,.30],[.22,-.16,.28],[.06,-.66,.12,-.03,.62],[0,-.25]),E(.38,[.34,-.06,.16],[-.80,.05,.55],[.24,-.14,.26],[.06,-.40,.10,0,.80],[.015,-2.2]),E(.58,[.22,-.06,.44],[-.45,.0,.89],[.36,-.16,.10],[.12,-.10,.13,.02,.80],[.015,-5.3]),E(.72,[.12,-.08,.49],[-.15,-.02,.98],[.36,-.18,.02],[.12,.0,.14,.02,.74],[0,-6.18]),S3(1)],L:[[.06,.22,.07,.03,.10],[.74,.94,.16,.16,.10]],R:[[.20,.74,.17,-.14,.44]]},
 // 4 · tepeden ay ışığı
 {d:.80,hit:.50,bit:1,k:[S3b(0),E(.22,[.20,.34,.06],[-.10,.92,-.38],[.18,.28,.18],[-.12,-.18,.05,-.02,.28],[.02,0]),E(.36,[.15,.44,.0],[-.04,.62,-.78],[.12,.36,.12],[-.20,-.20,.05,-.03,.22],[.05,0]),E(.50,[.06,-.06,.51],[.02,.10,.99],[.28,-.10,.16],[.24,.10,.20,.02,.76]),E(.60,[.02,-.30,.45],[.04,-.50,.86],[.34,-.16,.0],[.33,.14,.26,.02,.84]),E(.76,[.04,-.31,.42],[.02,-.54,.84],[.32,-.18,.02],[.28,.12,.24,.02,.78]),G(1)],L:[[.20,.48,.17,.34,.06],[.76,.96,.15,.12,.06]],R:[[.44,.68,.17,-.18,.48],[.82,1,.16,-.12,.40]]}]};
}
/* Asa ve çan bileği klibe pişirilir: ön kol döner, bilek en çok 29° kırılır. */
function kdAsaBilek({q,p,set,root}){
 const b=n=>kdRigBone(root,'RightHand'+n),mid=b('Middle1'),thumb=b('Thumb1');if(!mid||!thumb)return null;
 const along=mid.position.clone().normalize(),across=thumb.position.clone().sub(mid.position);across.addScaledVector(along,-across.dot(along)).normalize();
 const e={hand:b(''),elbow:kdRigBone(root,'RightForeArm'),across,fr:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across,along,across.clone().cross(along))).invert()},a=new THREE.Vector3(),M={q,p,set},up=new THREE.Vector3(0,1,0);
 const f=(l,k)=>{if(l.sign<0){e.rel??=l.hqBag;kdNinTut(e,a.set(k[6],k[7],k[8]),M)}else if(k[16]>.01){const Q=q(l.hand),el=up.clone().applyQuaternion(Q),yon=new THREE.Vector3(0,.93,.36);set(l.hand,new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(el,yon),Math.min(1,k[16])*.72).multiply(Q))}};f.bas=()=>{e.tw=undefined};return f;
}
// Çan avuçtan parmaklar yönünde uzanır; yönü tutucunun gerçek eğiminden hesaplanır.
function kdCanBilek({q,set}){
 const V=(x,y,z)=>new THREE.Vector3(x,y,z),al=V(0,1,0),ac=V(-.73,0,.68).normalize(),h=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(al,ac,al.clone().cross(ac)));
 for(const [x,y,z,a] of [[0,0,1,-1.48],[1,0,0,.40],[0,1,0,.55]])h.multiply(new THREE.Quaternion().setFromAxisAngle(V(x,y,z),a));const can=V(0,1,0).applyQuaternion(h);
 return (l,k)=>{if(l.sign>0)return;const Q=q(l.elbow).multiply(l.hqBag),d=new THREE.Quaternion().setFromUnitVectors(can.clone().applyQuaternion(Q),V(k[6],k[7],k[8]).normalize()),aci=d.angleTo(new THREE.Quaternion());set(l.hand,new THREE.Quaternion().slerp(d,Math.min(1,.5/Math.max(.001,aci))).multiply(Q))};
}
const KD_VR_AD=new Map();// klip adı → {cls, i, m}
function kdVrSatir(a){const [t,R_,D,L_,B,H_,E_]=a;return [t,...R_,...L_,...D,B[0],B[1],B[2],B[3],H_?.[0]||0,B[4],H_?.[1]||0,...(E_||[])]}
// 187 · Yalnız üç sınıfın yeni düz vuruşları. Ninja ayrı bir hareket tablosu kullanır.
// Darbe ve sonraki komut aynı zamanda kalır. Her iki yarıda hız 0,86–1,14 arasında değişir.
function kdVrFaz(u,hit){
 if(u===0||u===hit||u===1)return u;
 const start=u<hit?0:hit,span=u<hit?hit:1-hit;
 return u+.14*span*Math.sin(2*Math.PI*(u-start)/span)/(2*Math.PI)
}
for(const [cls,o] of Object.entries(KD_VR))o.v.forEach((m,i)=>{
 m.akici=true;KD_VR_AD.set(o.ad(i),{cls,i,m})
});
// Tekdüze Hermite: kareler arasında durmadan akar, taşma yapmaz. Vuruş karesinin hızı silahın hızıdır.
function kdVrOku(m,u,o=[]){
 const K=m.K||(m.K=m.k.map(kdVrSatir));u=Math.max(0,Math.min(1,u));if(m.akici)u=kdVrFaz(u,m.hit);let i=1;while(i<K.length-1&&K[i][0]<u)i++;const a=K[i-1],b=K[i],h=b[0]-a[0],v=(u-a[0])/h,p=K[i-2],n=K[i+1],v2=v*v,v3=v2*v,A=2*v3-3*v2+1,B=v3-2*v2+v,C=3*v2-2*v3,D=v3-v2;
 for(let j=1;j<a.length;j++){const s=(b[j]-a[j])/h,s0=p?(a[j]-p[j])/(a[0]-p[0]):0,s1=n?(n[j]-b[j])/(n[0]-b[0]):0,m0=s*s0>0?Math.sign(s)*Math.min(Math.abs(s+s0)/2,2.6*Math.min(Math.abs(s),Math.abs(s0))):0,m1=s*s1>0?Math.sign(s)*Math.min(Math.abs(s+s1)/2,2.6*Math.min(Math.abs(s),Math.abs(s1))):0;o[j-1]=A*a[j]+B*h*m0+C*b[j]+D*h*m1}
 o.length=a.length-1;return o;
}
// Eski silah katmanları elin yönünü aynı tablodan okur: 0-2 sağ el, 3-5 sol el, 6-8 yön, 9 eğilme, 10 dönme, 11 çökme, 12 yatma, 13 sıçrama, 14 ağırlık, 15 tur
const kdVrMotion=(ad,t)=>{const r=KD_KOMBO_ESKI?null:KD_VR_AD.get(ad);return r?kdVrOku(r.m,t/r.m.d):null};
{const o=kdWskMotion;kdWskMotion=function(name,sec){return kdVrMotion('kd_wsk_'+name,sec)||o(name,sec)}}
function kdVurusClips(g,height,cls){
 const T=typeof cls==='string'?KD_VR[cls]:cls;if(!T)return true;
 const root=SkeletonUtils.clone(g.scene);root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(root,true),sc=height/(bb.max.y-bb.min.y);root.scale.multiplyScalar(sc);root.position.y=-bb.min.y*sc;root.updateMatrixWorld(true);
 const mix=new THREE.AnimationMixer(root),bek=g.animations.find(c=>c.name===(T.bekle||'kd_guard_idle'))||g.animations.find(c=>c.name==='idle');if(!bek)return false;
 const {V,q,p,rot,bone,set,pos,ik}=kdMageMath(root),H=bone('Hips'),S=bone('Spine'),M=bone('Spine1'),C=bone('Spine2'),N=bone('Neck'),F=bone('Head');
 const legs=['Left','Right'].map((n,i)=>({sign:i?-1:1,ad:i?'R':'L',a:bone(n+'UpLeg'),b:bone(n+'Leg'),c:bone(n+'Foot'),clav:bone(n+'Shoulder'),arm:bone(n+'Arm'),elbow:bone(n+'ForeArm'),hand:bone(n+'Hand')}));
 if(!H||!S||!M||!C||!N||!F||legs.some(l=>!l.a||!l.b||!l.c||!l.arm||!l.elbow||!l.hand))return false;
 const bones=[];root.traverse(b=>{if(b.isBone)bones.push(b)});
 // Taban ve gövde yönü bağlama duruşundan, parmak ve bilek hâli silahlı beklemeden gelir.
 const bq=new Map([H,S,M,C,N,F].map(b=>[b,q(b)])),bh=p(H);for(const l of legs){l.hqBag=q(l.elbow).invert().multiply(q(l.hand));l.footQ=q(l.c);l.foot=p(l.c);l.L=p(l.a).distanceTo(p(l.b))+p(l.b).distanceTo(p(l.c))}
 mix.clipAction(bek).play();mix.update(0);root.updateMatrixWorld(true);const rest=bones.map(b=>({b,p:b.position.clone(),q:b.quaternion.clone()}));for(const l of legs)l.hq=q(l.elbow).invert().multiply(q(l.hand));
 const olc=height/1.84,yum=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 const wrist=T.bilek?.({V,q,p,rot,set,root,legs,H});
 let ay={L:T.dur.L.slice(),R:T.dur.R.slice()};
 // Ayağın u anındaki yeri: basıyorsa sabit, adım aralığında kalkıp yeni yerine gider.
 const ayak=(m,k,u,bas)=>{let c=bas.slice(),kalk=0;for(const [a,b,x,z,y] of m[k]||[]){if(u<=a)break;const w=yum((u-a)/(b-a));c=[c[0]+(x-c[0])*w,c[1]+(z-c[1])*w,c[2]+(y-c[2])*w];kalk=u<b?Math.sin(Math.PI*Math.min(1,(u-a)/(b-a))):0}return [...c,kalk]};
 const coz=(m,u,bas,wrist)=>{
  for(const a of rest){a.b.position.copy(a.p);a.b.quaternion.copy(a.q)}root.updateMatrixWorld(true);
  // İlk karede önceki vuruşun bitişini aynen devral, ardından kalçadan omuza doğru dön.
  const d=m.d,lead=T.son==='kd_vr_nd'?.45*yum(u/.16):m.akici?.74*yum(u/.16):1;
  const f=kdVrOku(m,u),fh=kdVrOku(m,u+.070*lead/d),fs=kdVrOku(m,u+.045*lead/d),fm=kdVrOku(m,u+.022*lead/d),L_=ayak(m,'L',u,bas.L),R_=ayak(m,'R',u,bas.R),ag=fh[14],hop=f[13],yaw=f[15],
   gx=(L_[0]*ag-R_[0]*(1-ag))*.62*olc,gz=(L_[1]*ag+R_[1]*(1-ag))*.62*olc;
  // Ağırlık basan ayağa geçer; kalça iki ayağın arasından o yana kayar.
  // Çöküşü sınıfın kendi bekleme yüksekliğine yaklaştır. Sıçrama ve ayak izi korunur.
  const baseDrop=T.v[0].k[0][4][2],drop=baseDrop+(fs[11]-baseDrop)*(m.akici?.82:1);
  pos(H,V(bh.x+gx,bh.y+(hop-drop)*olc,bh.z+gz+Math.max(0,f[9])*.05));
  const t=(b,x,y,z)=>set(b,rot(x,y,z).multiply(bq.get(b))),kt=fh[10]*(T.son==='kd_vr_nd'?.68:.56),la=(L_[1]-R_[1])*.10;
  t(H,fh[9]*.30,kt,fh[12]*.35+(ag-.5)*-.07);t(S,fs[9]*.55,kt*.55+fs[10]*.32,fs[12]*.55);t(M,fm[9]*.80,kt*.2+fm[10]*.70,fm[12]*.8);t(C,f[9],f[10],f[12]);t(N,f[9]*.42,f[10]*.40,f[12]*.25);t(F,f[9]*.10+.03,f[10]*.13,f[12]*.05);
  for(const l of legs){const a=l.sign>0?L_:R_,yer=l.sign>0?ag:1-ag,ac=l.sign*a[2],top=(1-a[3])*yum((.42-yer)/.42)*(a[1]<0?1:.25),ft=V(bh.x+l.sign*a[0]*olc,l.foot.y+(a[3]*(T.son==='kd_vr_nd'?.062:.075)+top*.052+hop*(l.sign<0?1.25:1))*olc,l.foot.z+a[1]*olc+top*.02);
   ik(l.a,l.b,l.c,ft,V(l.sign*.12+Math.sin(ac),0,Math.cos(ac)));set(l.c,rot(0,ac,0).multiply(rot(top*.42+a[3]*(T.son==='kd_vr_nd'?.115:.24),0,0)).multiply(l.footQ));
   const h=l.sign<0?[f[0],f[1],f[2]]:[f[3],f[4],f[5]];const compact=T.son==='kd_vr_nd';kdOmuzKat(l,l.clav,h,compact?.8:1,{rot,set,q});const hd=p(l.arm).add(V(l.sign*h[0],h[1],h[2]).multiplyScalar(olc)),yuk=yum((h[1]-.05)/.35);
   // Move the elbow behind the cutting edge while the wrist sweeps across.
   const sweep=compact?yum((f[l.sign<0?8:18]+.49)/.78):0;
   ik(l.arm,l.elbow,l.hand,hd,compact?V(l.sign*(.48+.27*sweep),.14-.58*sweep,.62-1.12*sweep):V(l.sign*(.72+.25*yuk),-.42+.30*yuk,-.42-.15*yuk));set(l.hand,q(l.elbow).multiply(l.hq));if(wrist)wrist(l,f)}
  if(yaw)set(H,rot(0,yaw,0).multiply(q(H)));
 };
 const previousArm=new Map();
 const yaz=(ad,dur,n,fn,data)=>{wrist?.bas?.();const times=Array.from({length:n+1},(_,i)=>dur*i/n),D=bones.map(()=>[]),hp=[];for(let i=0;i<=n;i++){fn(i/n);hp.push(...H.position.toArray());for(let j=0;j<bones.length;j++){const x=bones[j].quaternion.toArray(),v=D[j],k=v.length;if(k&&x[0]*v[k-4]+x[1]*v[k-3]+x[2]*v[k-2]+x[3]*v[k-1]<0)for(let r=0;r<4;r++)x[r]*=-1;v.push(...x)}}
  if(T.son==='kd_vr_nd'&&Number.isInteger(data.kdVurus)){
   // Bake continuous local arm rotations. Keep blade sockets, feet and hit markers untouched.
   for(const l of legs)for(const bone of [l.clav,l.arm,l.elbow,l.hand]){
    if(!bone)continue;
    const j=bones.indexOf(bone),values=D[j],pose=i=>new THREE.Quaternion().fromArray(values,4*i);
    const step=data.kdVurus,neutral=rest[j].q;
    if(step===0){
     const end=Math.round(.18*n),up=pose(end);
     for(let i=0;i<end;i++)neutral.clone().slerp(up,yum(i/end)).toArray(values,4*i);
    }else{
     const start=previousArm.get(bone),end=Math.round(.16*n);
     for(let i=0;i<end;i++)start.clone().slerp(pose(i),yum(i/end)).toArray(values,4*i);
    }
    if(T.v[step].bit){
     const from=Math.round(.75*n),low=pose(from);
     for(let i=from+1;i<=n;i++)low.clone().slerp(neutral,yum((i-from)/(n-from))).toArray(values,4*i);
    }
    // Symmetric smoothing avoids phase lag at contact. Keep both shared endpoints exact.
    const keys=Array.from({length:n+1},(_,i)=>pose(i));
    for(let i=1;i<n;i++){
     const smoothed=keys[i].clone();
     for(let r=1;r<=Math.min(3,i,n-i);r++){
      const mid=keys[i-r].clone().slerp(keys[i+r],.5);
      smoothed.slerp(mid,[0,.42,.16,.06][r]);
     }
     smoothed.toArray(values,4*i);
    }
    previousArm.set(bone,pose(n));
   }
  }
  const tr=bones.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,D[i]));tr.push(new THREE.VectorKeyframeTrack(H.name+'.position',times,hp));const c=new THREE.AnimationClip(ad,dur,tr);c.userData=data;const at=g.animations.findIndex(a=>a.name===ad);if(at>=0){if(!T.son)Object.defineProperty(c,'kdEski',{value:g.animations[at].kdEski||g.animations[at]});g.animations[at]=c}else g.animations.push(c)};
 // Toparlanma: vuruşun bittiği duruştan silahlı beklemeye; ayaklar sırayla kalkıp basar.
 const al=()=>({q:bones.map(b=>b.quaternion.clone()),h:p(H),l:legs.map(l=>({f:p(l.c),q:q(l.c),d:p(l.b).sub(p(l.a).add(p(l.c)).multiplyScalar(.5)).normalize()}))});
 for(const a of rest){a.b.position.copy(a.p);a.b.quaternion.copy(a.q)}root.updateMatrixWorld(true);const B=al();
 T.v.forEach((m,i)=>{const bas={L:ay.L.slice(),R:ay.R.slice()},ad=T.ad(i),pen=k=>{const e=m[k]||[];let a=0;const o=[];for(const s of e){o.push([a*m.d,s[0]*m.d]);a=s[1]}o.push([a*m.d,m.d]);return o};
  yaz(ad,m.d,Math.ceil(m.d*(T.hz||60)),u=>coz(m,u,bas,wrist),{...(T.son?{kdSonAd:T.son}:{}),...T.veri?.(i,m),hit:m.hit*m.d,kdContact:m.hit*m.d,kdVurus:i,kdAyak:{L:pen('L'),R:pen('R')}});
  ay={L:ayak(m,'L',1,bas.L).slice(0,3),R:ayak(m,'R',1,bas.R).slice(0,3)};
  if(m.bit)ay={L:T.dur.L.slice(),R:T.dur.R.slice()};
  if(previousArm.size){for(const [bone,rotation] of previousArm)bone.quaternion.copy(rotation);root.updateMatrixWorld(true)}
  else coz(m,1,bas,wrist);
  const A=al();yaz((T.son||'kd_vr_son')+i,m.akici?.34:.42,26,u=>{const w=yum(u);bones.forEach((b,j)=>b.quaternion.copy(A.q[j]).slerp(B.q[j],w));root.updateMatrixWorld(true);pos(H,A.h.clone().lerp(B.h,w));legs.forEach((l,j)=>{const z=j?yum((u-.42)/.52):yum((u-.04)/.52),a=A.l[j],b=B.l[j],ft=a.f.clone().lerp(b.f,z);ft.y+=(T.son==='kd_vr_nd'?.012:.05)*Math.sin(Math.PI*z);ik(l.a,l.b,l.c,ft,a.d.clone().lerp(b.d,z));set(l.c,a.q.clone().slerp(b.q,z))})},{kdSon:true,kdGaitVersion:2});
 });
 mix.stopAllAction();return true;
}
/* Ninja · Sağ, sol, geniş sağ, sıçrayan çift iniş. 283: savaşçı gibi savurur. Sağ omuz üstünden çapraz iniş, soldan yükselen kesiş, sağdan geniş biçme,
   sıçrayıp iki hançerle indirme. Her darbede bel tam kurulur, kol geniş yay çizer ve devamı gelir. Makas ve tam tur yoktur.
   Yönler karakter uzayında (sol +x), el konumları ilgili omuzdan dışa doğru ölçülür. */
function kdNinTablo(o,c){
 const k=1.84/1.778,w=c.acik/200*k,oa=c.onArka/114*k,D_=Math.PI/180;
 const L=[w,.62*oa,c.onAyak*D_],R=[w,-.52*oa,c.arkaAyak*D_];
 const F=(t,rh,rd,lh,ld,[egim,don,cok,yat,ag],hop=0)=>[t,rh,rd,lh,[egim,don,o[14]*k+cok,yat,ag],[hop,0],ld];
 const G=t=>F(t,o.slice(0,3).map(x=>x*k),o.slice(3,6),o.slice(6,9).map(x=>x*k),o.slice(9,12),[o[12],o[13],0,0,.52]);
 const E1=t=>F(t,[-.27,-.37,.19],[.80,-.55,-.24],[.40,-.24,-.20],[.34,-.34,-.88],[.19,.76,.07,.06,.74]);
 const E2=t=>F(t,[.41,-.16,-.22],[-.40,-.30,-.86],[-.28,.20,.21],[-.84,.46,-.28],[-.02,-.80,.03,-.08,.28]);
 const E3=t=>F(t,[-.28,-.14,.24],[.92,-.22,-.32],[.44,-.02,-.16],[.42,-.16,-.89],[.09,.82,.08,.05,.74]);
 return {son:'kd_vr_nd',ad:i=>'kd_nin_d_atk'+(i+1),bekle:'kd_nin_d_guard',hz:96,dur:{L,R},veri:i=>({kdNin:'d_atk'+(i+1),kdReverse:true,kdEl:[1,2,1,3][i],kdIz:[[.27,.66],[.25,.66],[.32,.74],[.35,.70]][i]}),bilek:kdNinBilek,v:[
  // 1 · sağ, omuz üstünden sol kalçaya
  {d:.38,hit:.42,k:[G(0),
   F(.15,[.38,.10,-.02],[-.50,.10,-.86],[.12,-.16,.36],[.50,-.80,.10],[-.01,-.52,.03,-.05,.32]),
   F(.27,[.33,.41,-.13],[-.30,.40,-.86],[.10,-.05,.42],[.45,-.85,.20],[-.11,-.88,.02,-.10,.16]),
   F(.42,[.02,.0,.52],[.04,-.34,.94],[.35,-.20,.0],[.40,-.50,-.76],[.20,.10,.09,.04,.74]),
   F(.54,[-.26,-.36,.34],[.62,-.66,.42],[.42,-.22,-.21],[.34,-.36,-.86],[.31,.64,.14,.09,.90]),
   F(.74,[-.33,-.43,.15],[.82,-.56,-.12],[.42,-.24,-.25],[.32,-.32,-.89],[.27,.88,.12,.09,.88]),E1(1)],
   L:[[.12,.42,w+.03,L[1]+.18,L[2]]],R:[[.46,.76,w,R[1]-.05,R[2]]]},
  // 2 · sol, kalçadan sağ omuz üstüne
  {d:.36,hit:.42,k:[E1(0),
   F(.17,[-.22,-.30,.24],[.70,-.66,.10],[.40,-.40,-.18],[.44,-.52,-.72],[.23,.98,.15,.11,.70]),
   F(.29,[.05,-.28,.24],[.10,-.70,-.40],[.46,-.24,.10],[.82,-.42,.38],[.18,.56,.14,.06,.62]),
   F(.42,[.29,-.24,.04],[-.30,-.40,-.86],[.03,.04,.52],[-.04,.06,1],[.08,-.10,.08,-.03,.46]),
   F(.54,[.38,-.20,-.14],[-.36,-.34,-.87],[-.24,.27,.36],[-.70,.55,.46],[-.03,-.66,.03,-.10,.32]),
   F(.74,[.42,-.18,-.24],[-.40,-.30,-.86],[-.33,.30,.17],[-.86,.48,-.16],[-.05,-.93,.02,-.11,.24]),E2(1)],
   R:[[.12,.42,w+.02,L[1]+.12,.20]],L:[[.40,.72,w,R[1]+.02,.40]]},
  // 3 · sağ, iyice geriden geniş yatay biçme
  {d:.46,hit:.52,k:[E2(0),
   F(.22,[.45,.06,-.25],[-.72,.06,-.69],[-.24,.04,.30],[-.80,-.20,.55],[.04,-1.02,.14,-.07,.18]),
   F(.37,[.50,.0,.06],[-.96,-.08,.26],[.02,-.10,.42],[.0,-.50,.86],[.10,-.62,.17,-.03,.36]),
   F(.52,[.06,-.06,.53],[-.06,-.12,.99],[.36,-.12,.16],[.80,-.36,.20],[.17,.12,.17,.04,.72]),
   F(.64,[-.23,-.10,.43],[.74,-.12,.66],[.47,-.02,-.06],[.70,-.20,-.68],[.16,.68,.15,.08,.88]),
   F(.80,[-.35,-.13,.22],[.97,-.18,-.14],[.46,.02,-.20],[.44,-.12,-.89],[.12,.97,.12,.09,.90]),E3(1)],
   L:[[.16,.50,w+.05,L[1]+.26,L[2]]],R:[[.46,.78,w,R[1]-.06,R[2]]]},
  // 4 · sıçrar, iki hançeri omuz genişliğinde tepeden indirir
  {d:.60,hit:.50,bit:1,k:[E3(0),
   F(.18,[.16,-.10,.24],[-.10,-.30,.95],[.30,-.10,.10],[.30,-.20,.93],[.16,.36,.22,.02,.56]),
   F(.35,[.17,.45,-.08],[-.10,.34,-.93],[.17,.45,-.08],[.10,.34,-.93],[-.30,.0,-.02,0,.34],.17),
   F(.50,[.12,-.05,.50],[-.06,-.34,.94],[.12,-.05,.50],[.06,-.34,.94],[.36,.02,.18,0,.72]),
   F(.59,[.14,-.38,.38],[-.12,-.88,.46],[.14,-.38,.38],[.12,-.88,.46],[.56,.0,.29,0,.82]),
   F(.75,[.28,-.40,.18],[-.44,-.80,-.40],[.28,-.40,.18],[.44,-.80,-.40],[.44,-.04,.24,0,.74]),G(1)],
   L:[[.20,.49,w+.04,L[1]+.28,L[2]],[.78,.98,...L]],R:[[.24,.53,w+.02,R[1]-.02,R[2]],[.82,1,...R]]}]};
}
function kdNinBilek({q,p,set,root}){
 const E={R:kdNinEl(root,'Right'),L:kdNinEl(root,'Left')},a=new THREE.Vector3(),M={q,p,set};
 const f=(l,k)=>{const e=E[l.ad];if(!e.rel)e.rel=l.hqBag;const i=l.sign<0?6:16;kdNinTutDuz(e,a.set(k[i],k[i+1],k[i+2]),M,true)};f.bas=()=>{E.R.tw=E.L.tw=undefined};return f;
}
/* ---- oyunda ayak kilidi ----
   Klipte basan ayak, gövde ilerlese de dünyadaki yerinde kalır; kalkınca yeni yerine yumuşak gider. */
function kdVurusAyak(actor,dt){
 const act=actor?.an?.cur,c=act?.getClip(),A=c?.userData?.kdAyak;if(!A||actor.kdMounted||act.getEffectiveWeight()<.2){if(actor?.kdVA){actor.kdVA=null}return}
 const nin=!!c.userData.kdNin;

 let S_=actor.kdVA;if(!S_)S_=actor.kdVA={L:{},R:{}};
 // Çift el becerisi yeni bir yöne dönerek başlar; önceki klipten kalan basış noktası taşınmaz.
 if(c.userData.kdCift&&c.userData.kdFanCast&&(S_.act!==act||act.time<(S_.t||0)))for(const k of 'LR'){S_[k].a=null;S_[k].o?.set(0,0,0)}S_.act=act;S_.t=act.time;
const root=actor.obj,layer=kdRigLayer(actor,'kdVurusLayer'),set=(b,q)=>{kdRigSave(layer,b);kdRigSetWorld(b,q)},sc=root.userData.kdGaitScale||1;
 for(const k of 'LR'){const s=S_[k],side=k==='L'?'Left':'Right',hip=kdRigBone(root,side+'UpLeg'),knee=kdRigBone(root,side+'Leg'),foot=kdRigBone(root,side+'Foot');if(!foot)continue;
  const pt=kdRigPoint(foot),t=act.time,bas=A[k].some(([a,b])=>t>=a-1e-4&&t<=b+1e-4);if(!s.o)s.o=new THREE.Vector3();
  if(bas){if(!s.a){s.a=pt.clone().add(s.o)}s.o.copy(s.a).sub(pt);s.o.y=0;const L=s.o.length();const cap=(nin?.13:.62)*sc;if(L>cap){s.o.multiplyScalar(cap/L);s.a.copy(pt).add(s.o)}}else{s.a=null;s.o.multiplyScalar(Math.exp(-dt*(nin?32:13)))}
  const e=s.o.clone();if(typeof gY==='function'){const r=root.position,fark=gY(pt.x+e.x,pt.z+e.z)-gY(r.x,r.z);if(Number.isFinite(fark))s.y=(s.y||0)+(Math.max(-.22,Math.min(.22,fark))-(s.y||0))*(1-Math.exp(-dt*18));e.y=s.y||0}
  if(e.lengthSq()<1e-6)continue;const fq=kdRigQuat(foot),mid=kdRigPoint(hip).add(pt).multiplyScalar(.5),pole=kdRigPoint(knee).sub(mid);if(pole.lengthSq()<1e-6)pole.set(0,0,1).applyQuaternion(kdRigQuat(root));kdSolveTwoBone(hip,knee,foot,pt.add(e),pole.normalize(),set);set(foot,fq)}
}
const kdVurusAyakBirak=a=>kdRigUndo(a?.kdVurusLayer);
{const o=kdWarriorFeetRestore;kdWarriorFeetRestore=function(a){kdVurusAyakBirak(a);return o(a)}}
{const o=kdWarriorPlantFeet;kdWarriorPlantFeet=function(a,dt,travel,terrain){o(a,dt,travel,terrain);if(!dead)kdVurusAyak(a,dt)}}

/* ---- toparlanma: kombo sürmüyorsa son duruştan adımlayarak silahlı beklemeye ---- */
{const o=Anim.prototype.loop;Anim.prototype.loop=function(n,ts,dt){
 const c=this.cur?.getClip(),u=c?.userData;
 if(this.lock<=0&&u&&(n==='idle'||n==='kd_guard_idle'||/^kd_nin_[db]_(idle|guard)$/.test(n))){
  if(u.kdSon&&this.cur.time<c.duration-.02)return;
  if(Number.isInteger(u.kdVurus)){const k=(u.kdSonAd||'kd_vr_son')+u.kdVurus;if(this.c.acts[k]){this._go(this.c.acts[k],true,.09,1);return}}}
 return o.call(this,n,ts,dt)}}

/* ---- Eski / yeni kombo seçimi (Ayarlar) ----
   Eski klipler silinmez, yenisinin üstünde saklanır; ayar değişince oyuncunun ve diğerlerinin klipleri anında değişir. */
let KD_KOMBO_ESKI=false;
function kdKomboKip(c){
 if(!c?.acts||!c.mixer||!!c.kdEskiKip===KD_KOMBO_ESKI)return;c.kdEskiKip=KD_KOMBO_ESKI;c.kdYeniAct??={};
 for(const n in c.acts){const yeni=c.kdYeniAct[n]||c.acts[n],e=yeni?.getClip?.().kdEski;if(!e)continue;c.kdYeniAct[n]=yeni;c.acts[n]=KD_KOMBO_ESKI?c.mixer.clipAction(e):yeni}
}
{const o=Anim.prototype.once;Anim.prototype.once=function(n,ts,f){kdKomboKip(this.c);return o.call(this,n,ts,f)}}
{const o=Anim.prototype.loop;Anim.prototype.loop=function(n,ts,dt){kdKomboKip(this.c);return o.call(this,n,ts,dt)}}
if(typeof update==='function'){const u=update;update=function(dt){KD_KOMBO_ESKI=!!P.ctl?.eskiKombo;u(dt)}}
/* ---- vuruş anı süsleri: yalnız yeni kombo, küçük ve kısa ---- */
const kdVrSol=()=>{const b=me?.obj&&kdRigBone(me.obj,'LeftHand');return b?b.getWorldPosition(new THREE.Vector3()):null};
if(typeof handPos==='function'){const o=handPos;handPos=function(){if(ATK.on&&ATK.vr&&ATK.clip==='kd_magic_volley3'){const p=kdVrSol();if(p)return[p.x+Math.sin(ATK.dir)*.12,p.y+.05,p.z+Math.cos(ATK.dir)*.12]}return o()}}
if(typeof atkLand==='function'){const o=atkLand;atkLand=function(){
 if(ATK.vr&&me&&typeof ringFx==='function'){const s=Math.sin(ATK.dir),c=Math.cos(ATK.dir);
  if(ATK.clip==='kd_magic_volley3'){const p=kdVrSol();if(p){flash(p.x+s*.15,p.y+.04,p.z+c*.15,0x7a35d0,.55,.16)}}
  else if(ATK.clip==='kd_magic_volley4'){const x=P.x+s*.45,z=P.z+c*.45,y=gY(x,z)+.05;ringFx(x,y,z,1.05,0x5b2399,.36);ringFx(x,y,z,.6,0x9a62e0,.26)}
  else if(ATK.clip==='kd_fan_atk3'){const x=P.x+s*1.1,z=P.z+c*1.1,y=gY(x,z)+.05;ringFx(x,y,z,1.2,0xfff1cf,.38);flash(x,y+.7,z,0xfff6e2,.6,.16)}}
 return o()}}
