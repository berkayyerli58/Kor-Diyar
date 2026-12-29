/* =================== BÜYÜLÜ SİLAH USTASI · HAREKET (250) ===================
   Kara Büyücü'nün kılıçlı bütün klipleri: bekleme, nöbet, yürüyüş, koşu, dört vuruş, altı beceri, darbe alma.
   Kareler game_vurus.js çözücüsünden geçer: ayak ve kalça önce, bel, göğüs, omuz, kılıç sonra.
   Kare: oran | sağ el [dışa, yukarı, ileri] | ağız yönü (+x sol) | sol el | [eğilme, dönme, çökme, yatma, ağırlık] | [yükselme, tur] | [sol avucun açılması]
   Süre ve temas anı tek kaynaktır: hasar, efekt ve ses bu tabloyu okur. */
const KD_BS_DUR={L:[.15,.20,.14],R:[.19,-.19,.60]};
const kdBsE=(u,R_,D,L_,B,H_,e=0)=>[u,R_,D,L_,B,H_||[0,0],[e,0,0]];
// Nöbet: diz kırık, sol omuz ve büyülü el önde, kılıç gövdenin dışında ve alçakta.
const kdBsG=u=>kdBsE(u,[.27,-.33,.03],[-.40,-.26,.88],[.06,-.20,.35],[.08,-.27,.10,-.01,.46],0,.42);
const kdBsG2=u=>{const g=kdBsG(u);g[5]=[0,2*Math.PI];return g};
// Asalı hazır duruş: asa yanda dik, sol el önde.
const kdBsA=u=>kdBsE(u,[.24,-.30,.14],[-.10,.95,.30],[.12,-.28,.22],[.05,-.10,.07,.0,.48],0,.4);
const kdBsS1=u=>kdBsE(u,[-.18,-.31,.30],[.80,-.46,.38],[.33,-.24,-.04],[.12,.50,.13,.04,.72]);
const kdBsS2=u=>kdBsE(u,[.38,-.33,.0],[-.62,-.52,-.58],[.16,-.18,.31],[.10,-.58,.17,-.04,.34],0,.2);
const kdBsS3=u=>kdBsE(u,[-.05,.20,.29],[.42,.88,.22],[.30,-.20,.02],[.0,.36,.06,.05,.62]);
const KD_BS_VURUS=[
 // 1 · sağ omuzdan sola inen kısa çapraz
 {d:.48,hit:.46,k:[kdBsG(0),
  kdBsE(.24,[.36,.10,-.03],[-.64,.74,-.02],[.12,-.16,.36],[.0,-.60,.11,-.05,.30],0,.3),
  kdBsE(.36,[.24,.08,.30],[-.46,.52,.72],[.24,-.22,.16],[.10,-.20,.12,-.01,.56]),
  kdBsE(.46,[.04,-.06,.50],[-.02,.04,1],[.31,-.26,.0],[.17,.16,.15,.03,.76]),
  kdBsE(.60,[-.21,-.24,.41],[.74,-.32,.60],[.38,-.27,-.12],[.17,.54,.15,.05,.84]),kdBsS1(1)],
  L:[[.12,.42,.16,.34,.06]],R:[[.48,.78,.19,-.14,.56]]},
 // 2 · alçak duruşta soldan sağa yatay dönüş
 {d:.46,hit:.44,k:[kdBsS1(0),
  kdBsE(.18,[-.27,-.20,.24],[.92,-.10,-.28],[.28,-.22,.06],[.14,.76,.20,.06,.60]),
  kdBsE(.33,[-.08,-.13,.44],[.62,-.02,.78],[.28,-.25,.02],[.15,.38,.22,.03,.54]),
  kdBsE(.44,[.12,-.12,.50],[-.04,.0,1],[.27,-.24,.08],[.14,.02,.21,.0,.48]),
  kdBsE(.60,[.42,-.14,.24],[-.88,.0,.42],[.21,-.21,.24],[.09,-.50,.18,-.05,.36]),kdBsS2(1)],
  R:[[.10,.42,.20,.20,.20]],L:[[.44,.76,.18,-.06,.40]]},
 // 3 · kalçadan yükselen çapraz; dar büyü izi
 {d:.51,hit:.48,k:[kdBsS2(0),
  kdBsE(.20,[.34,-.42,-.16],[-.44,-.66,-.60],[.12,-.14,.35],[.15,-.78,.22,-.06,.24],0,.3),
  kdBsE(.36,[.24,-.32,.26],[-.44,-.40,.80],[.22,-.18,.20],[.15,-.34,.18,-.02,.50]),
  kdBsE(.48,[.05,-.04,.51],[-.06,.22,.97],[.32,-.22,.02],[.08,.10,.10,.03,.70]),
  kdBsE(.64,[-.12,.22,.38],[.48,.82,.30],[.37,-.22,-.12],[-.02,.48,.04,.06,.78],[.012,0]),kdBsS3(1)],
  L:[[.14,.45,.16,.36,.06]],R:[[.50,.80,.19,-.10,.55]]},
 // 4 · tepeden ağır bitiriş, geniş takip
 {d:.68,hit:.50,bit:1,k:[kdBsS3(0),
  kdBsE(.18,[.12,.40,.10],[-.08,.88,-.46],[.18,.02,.34],[-.12,-.16,.05,-.02,.34],[.015,0],.3),
  kdBsE(.34,[.27,.42,-.13],[-.34,.40,-.85],[.10,.06,.40],[-.17,-.66,.05,-.08,.20],[.03,0],.5),
  kdBsE(.43,[.18,.28,.26],[-.26,.84,.40],[.22,-.04,.26],[.04,-.26,.10,-.03,.52],[.01,0]),
  kdBsE(.50,[.04,-.07,.51],[-.05,-.06,.99],[.33,-.16,.04],[.28,.14,.22,.03,.84]),
  kdBsE(.60,[-.18,-.36,.36],[.58,-.62,.52],[.42,-.20,-.20],[.40,.58,.29,.08,.92]),
  kdBsE(.76,[-.22,-.38,.26],[.78,-.60,.16],[.38,-.22,-.16],[.32,.64,.26,.07,.84]),kdBsG(1)],
  L:[[.20,.48,.17,.44,.04],[.78,.98,...KD_BS_DUR.L]],R:[[.46,.70,.20,-.18,.56],[.82,1,...KD_BS_DUR.R]]}
];
const KD_BS_BECERI={
 // Parmak Darbesi: kılıç geriye açılır, büyü sol parmak uçlarında toplanır, kol mızrak gibi uzanır, güç geri teper.
 parmak:{d:1.10,hit:.4545,bit:1,k:[kdBsG(0),
  kdBsE(.15,[.36,-.22,-.08],[-.82,.16,-.10],[.10,-.12,.28],[.0,.10,.13,.02,.34],0,.2),
  kdBsE(.31,[.43,-.12,-.20],[-.86,.30,-.40],[.05,-.10,.09],[-.05,.52,.17,.06,.14]),
  kdBsE(.39,[.42,-.14,-.20],[-.86,.26,-.44],[.05,-.09,.16],[.0,.34,.17,.03,.30]),
  kdBsE(.4545,[.40,-.22,-.20],[-.84,.04,-.54],[-.01,-.02,.57],[.24,-.50,.17,-.05,.88]),
  kdBsE(.53,[.40,-.23,-.19],[-.84,.02,-.54],[-.01,-.01,.56],[.23,-.53,.18,-.05,.88]),
  kdBsE(.61,[.41,-.20,-.10],[-.84,.12,-.50],[.06,.05,.42],[.08,-.34,.14,-.03,.60],0,.3),
  kdBsE(.80,[.34,-.28,.0],[-.60,-.12,.60],[.07,-.14,.36],[.08,-.28,.11,-.01,.50],0,.4),kdBsG(1)],
  L:[[.30,.45,.15,.42,.02],[.74,.95,...KD_BS_DUR.L]],R:[[.08,.26,.19,-.24,.62],[.80,.99,...KD_BS_DUR.R]]},
 // Ejderha Dönüşü: alçalır, yükselen tam tur atar, dizleri kırık iner.
 donus:{d:1.30,hit:.51,bit:1,k:[kdBsG(0),
  kdBsE(.15,[.30,-.40,-.14],[-.52,-.42,-.70],[.02,-.32,.32],[.24,-.62,.30,-.05,.36],[0,-.30]),
  kdBsE(.28,[.36,-.36,-.10],[-.72,-.40,-.50],[.10,-.30,.30],[.26,-.54,.32,-.04,.46],[0,.05]),
  kdBsE(.40,[.44,-.12,.12],[-.94,.02,.30],[.34,-.02,.20],[.08,-.24,.10,-.02,.50],[.20,1.65]),
  kdBsE(.51,[.44,.02,.18],[-.93,.18,.34],[.42,.14,.10],[.0,-.06,.04,.02,.50],[.37,3.45]),
  kdBsE(.60,[.42,-.02,.24],[-.88,.10,.46],[.40,.06,.10],[.05,.10,.06,.03,.50],[.27,4.90]),
  kdBsE(.70,[.34,-.20,.30],[-.70,-.30,.64],[.36,-.16,.14],[.22,.12,.30,.02,.56],[.0,6.05]),
  kdBsE(.80,[.33,-.30,.22],[-.62,-.36,.70],[.30,-.24,.20],[.24,.0,.31,.01,.54],[0,2*Math.PI],.3),kdBsG2(1)],
  L:[[.26,.69,.20,.12,.16],[.82,.99,...KD_BS_DUR.L]],R:[[.24,.71,.22,-.14,.50],[.80,.97,...KD_BS_DUR.R]]},
 // Büyü Çözme: kılıç diklenir, sol avuç halkaları kurar, küre itilir.
 cozme:{d:1.18,hit:.593,bit:1,k:[kdBsG(0),
  kdBsE(.17,[.28,-.20,.10],[-.34,.92,.18],[.18,-.32,.28],[.08,.08,.13,.02,.38],0,.5),
  kdBsE(.32,[.27,-.18,.10],[-.32,.94,.12],[.32,-.06,.28],[.0,.34,.11,.04,.28],0,.9),
  kdBsE(.46,[.28,-.18,.06],[-.36,.93,.06],[.12,.20,.34],[-.07,.40,.10,.03,.20],0,1),
  kdBsE(.54,[.30,-.20,.02],[-.42,.90,-.02],[.10,.06,.24],[-.02,.30,.13,.02,.34],0,1),
  kdBsE(.593,[.34,-.26,-.08],[-.56,.80,-.20],[.02,-.02,.56],[.18,-.38,.16,-.03,.84],0,1),
  kdBsE(.70,[.34,-.27,-.08],[-.56,.78,-.20],[.03,-.02,.54],[.16,-.40,.16,-.03,.82],0,1),
  kdBsE(.86,[.30,-.30,.0],[-.46,.20,.70],[.06,-.14,.42],[.10,-.32,.12,-.02,.60],0,.6),kdBsG(1)],
  L:[[.44,.585,.15,.36,.04],[.80,.97,...KD_BS_DUR.L]],R:[[.10,.28,.20,-.24,.62],[.84,1,...KD_BS_DUR.R]]},
 /* Üç kuşanma büyüsü asayla yapılır: asa avuçta bileğe dik durur, sol el işi görür. Süre ve etki anı aynıdır. */
 // Büyülü Keskinlik: diz kırılır, asa öne yatar; avuçta toplanan karanlık asaya geçer, sol el kabzadan başa sıvazlar.
 keskin:{d:1.25,hit:.66,bit:1,asa:1,k:[kdBsA(0),
  kdBsE(.12,[.12,-.22,.30],[.30,.88,.30],[.10,-.20,.30],[.10,.02,.12,.0,.48],0,.7),
  kdBsE(.21,[.03,-.24,.35],[.86,.42,.20],[-.02,-.26,.34],[.17,.06,.18,.01,.52],0,.8),
  kdBsE(.36,[.03,-.23,.34],[.93,.34,.12],[-.06,-.21,.35],[.19,.08,.20,.01,.52],0,.35),
  kdBsE(.48,[.04,-.22,.34],[.94,.31,.10],[-.03,-.20,.36],[.17,.05,.19,.01,.50],0,.1),
  kdBsE(.57,[.05,-.21,.33],[.94,.31,.08],[.17,-.12,.36],[.12,.0,.16,.0,.50],0,.1),
  kdBsE(.66,[.06,-.19,.32],[.93,.35,.08],[.36,-.03,.29],[.05,-.07,.12,-.01,.50],0,.2),
  kdBsE(.74,[.12,-.12,.33],[.60,.76,.22],[.42,.06,.18],[-.05,-.16,.11,-.02,.46],0,.9),
  kdBsE(.86,[.22,-.22,.20],[-.02,.96,.28],[.28,-.18,.22],[.02,-.12,.08,-.01,.47],0,.5),kdBsA(1)]},
 // Dehşet: başı öne düşer, omuzları kapanır, yumruğu sıkılır; karanlık bedeni tırmanır ve göğüs bir anda açılır.
 dehset:{d:1.55,hit:.55,bit:1,asa:1,k:[kdBsA(0),
  kdBsE(.10,[.20,-.36,.10],[-.42,.62,.60],[.08,-.32,.24],[.18,-.05,.16,.0,.48]),
  kdBsE(.20,[.18,-.42,.06],[-.70,.30,.62],[-.03,-.33,.25],[.36,-.06,.28,.0,.48]),
  kdBsE(.32,[.18,-.41,.06],[-.72,.32,.60],[-.05,-.27,.24],[.38,-.02,.31,.0,.50]),
  kdBsE(.44,[.27,-.34,.05],[-.76,.44,.44],[.04,-.12,.26],[.18,-.04,.24,.01,.50]),
  kdBsE(.55,[.42,-.20,.02],[-.80,.55,.16],[.37,.20,.14],[-.17,-.06,.20,.04,.52],0,.9),
  kdBsE(.68,[.43,-.18,.0],[-.80,.56,.14],[.39,.24,.10],[-.21,-.07,.21,.04,.52],0,1),
  kdBsE(.84,[.32,-.28,.08],[-.40,.82,.36],[.26,-.14,.18],[.0,-.06,.13,.0,.48],0,.5),kdBsA(1)]},
 // Büyülü Zırh: asa önde diklenir, sol el göğüste güç toplar; el dışa savrulunca kalkan merkezden açılır.
 zirh:{d:1.30,hit:.555,bit:1,asa:1,k:[kdBsA(0),
  kdBsE(.10,[.12,-.24,.28],[-.02,.98,.18],[.04,-.24,.28],[.10,.02,.12,.0,.47],0,.3),
  kdBsE(.20,[.05,-.22,.35],[.08,.98,.12],[-.08,-.17,.24],[.17,.05,.21,.0,.47],0,.2),
  kdBsE(.42,[.03,-.21,.33],[.10,.98,.08],[-.13,-.14,.20],[.23,.10,.25,.0,.47],0,.05),
  kdBsE(.50,[.05,-.20,.34],[.06,.99,.08],[.02,-.10,.32],[.12,.02,.20,.0,.49],0,.8),
  kdBsE(.555,[.09,-.16,.37],[-.02,.99,.10],[.30,-.05,.34],[-.02,-.16,.14,.01,.52],0,1),
  kdBsE(.69,[.13,-.13,.37],[-.08,.98,.12],[.46,-.02,.14],[-.10,-.24,.12,.02,.52],0,1),
  kdBsE(.85,[.21,-.23,.24],[-.08,.96,.24],[.28,-.18,.18],[.02,-.10,.09,.0,.48],0,.5),kdBsA(1)]}
};
const KD_BS_AD=Object.keys(KD_BS_BECERI);
const kdBsKlip=ad=>'kd_magic_bs'+ad;
const kdBsHit=ad=>{const m=KD_BS_BECERI[ad];return m.d*m.hit};
/* Kılıç tutuşu: kabza avuçta çapraz durur (KD_BS_SAP), kalan yön bileğin doğal sınırında açılır. Asa tutuşu değişmez.
   Aynı çerçeve hem klipte hem elde kullanılır; bu yüzden ağız hiçbir karede elden bağımsız dönmez. */
const KD_BS_SAP=.52;
function kdBsAvuc(root,sap=KD_BS_SAP){
 const b=n=>kdRigBone(root,'RightHand'+n),mid=b('Middle1'),thumb=b('Thumb1'),hand=b('');if(!mid||!thumb||!hand)return null;
 const along=mid.position.clone().normalize(),across=thumb.position.clone().sub(mid.position);across.addScaledVector(along,-across.dot(along)).normalize();const normal=across.clone().cross(along).normalize(),c=Math.cos(sap),s=Math.sin(sap);
 const Y=across.clone().multiplyScalar(c).addScaledVector(along,s),X=along.clone().multiplyScalar(c).addScaledVector(across,-s);
 return {hand,mid,thumb,along,across,normal,agiz:Y,rot:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,X.clone().cross(Y))),pos:mid.position.clone().multiplyScalar(.95).addScaledVector(normal,.030)};
}
function kdBsBilek({q,p,set,root},sap=KD_BS_SAP){
 const A_=kdBsAvuc(root,sap);if(!A_)return null;const e={hand:A_.hand,elbow:kdRigBone(root,'RightForeArm'),fr:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(A_.across,A_.along,A_.normal)).invert()},el0=new THREE.Vector3(0,1,0);
 const f=(l,k)=>{
  if(l.sign>0){if(k[16]>.01){const Q=q(l.hand);set(l.hand,new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(el0.clone().applyQuaternion(Q),new THREE.Vector3(0,.93,.36)),Math.min(1,k[16])*.72).multiply(Q))}return}
  const on=p(e.hand).sub(p(e.elbow)).normalize(),dog=q(e.elbow).multiply(l.hqBag),a0=A_.across.clone().applyQuaternion(dog);a0.addScaledVector(on,-a0.dot(on)).normalize();
  const y=new THREE.Vector3(k[6],k[7],k[8]).normalize(),d=Math.max(-.20,Math.min(.88,y.dot(on))),w=y.clone().addScaledVector(on,-y.dot(on));let tw=e.tw||0;
  if(w.lengthSq()>.02){w.normalize();tw=Math.atan2(on.dot(a0.clone().cross(w)),a0.dot(w));if(e.tw!==undefined){while(tw-e.tw>Math.PI)tw-=2*Math.PI;while(tw-e.tw<-Math.PI)tw+=2*Math.PI}}
  tw=Math.max(-1.75,Math.min(1.75,tw));if(e.tw!==undefined)tw=e.tw+Math.max(-.22,Math.min(.22,tw-e.tw));e.tw=tw;
  const a=a0.applyQuaternion(new THREE.Quaternion().setFromAxisAngle(on,tw)),b=Math.max(-.50,Math.min(.50,Math.asin(d)-sap)),A=a.clone().multiplyScalar(Math.cos(b)).addScaledVector(on,Math.sin(b)),al=on.clone().multiplyScalar(Math.cos(b)).addScaledVector(a,-Math.sin(b));
  set(e.elbow,new THREE.Quaternion().setFromAxisAngle(on,tw*.62).multiply(q(e.elbow)));set(e.hand,new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(A,al,A.clone().cross(al))).multiply(e.fr))};
 f.bas=()=>{e.tw=undefined};return f;
}
/* Bütün klipler oyuncu modelinde bir kez üretilir; asalı klipler olduğu gibi kalır. */
function kdBsClips(g,height){
 const bul=n=>g.animations.find(c=>c.name===n),ek=(bul('kd_guard_idle')||bul('idle'))?.userData||{},T0={dur:KD_BS_DUR,bilek:kdBsBilek};
 if(!bul('idle')||!bul('walk')||!bul('run'))return false;
 // Bekleme: soluk, ağırlık kayması ve sol parmaklarda küçük, sabırsız bir hareket.
 const soluk=(d,k0)=>{const k=[];for(let i=0;i<=8;i++){const u=i/8,a=2*Math.PI*u,s=Math.sin(a),c=Math.sin(a+.9),q=k0(u),m=q.map(v=>Array.isArray(v)?v.slice():v);m[1][1]+=.006*s;m[2][0]+=.02*c;m[2][1]+=.015*s;m[3][1]+=.012*c;m[3][2]+=.008*s;m[4][0]+=.010*s;m[4][1]+=.018*c;m[4][2]+=.007*c;m[4][4]+=.03*c;m[6][0]+=.10*c;k.push(m)}return {d,hit:.5,bit:1,k}};
 const dur=u=>kdBsE(u,[.25,-.38,.02],[-.34,-.44,.83],[.10,-.28,.26],[.05,-.20,.07,-.01,.47],0,.30);
 const sec=u=>kdBsE(u,[.30,-.34,.06],[-.52,-.34,.78],[.10,-.08,.34],[.04,-.24,.07,-.01,.47],0,.70);
 const BEK=['kd_bs_guard','kd_bs_idle','kd_bs_select'];
 if(!kdVurusClips(g,height,{...T0,ad:i=>BEK[i],bekle:'idle',son:'kd_bs_x',hz:20,v:[soluk(3.2,kdBsG),soluk(4.2,dur),soluk(4.4,sec)]}))return false;
 for(const n of BEK){const c=bul(n);c.userData={...ek,kdNaturalIdle:true,kdGaitVersion:2,kdBs:true}}
 if(!kdVurusClips(g,height,{...T0,ad:i=>'kd_bs_atk'+(i+1),bekle:'kd_bs_guard',son:'kd_bs_son',veri:()=>({kdBs:true}),v:KD_BS_VURUS.map(m=>(m.akici=true,m))}))return false;
 if(!kdVurusClips(g,height,{...T0,ad:i=>kdBsKlip(KD_BS_AD[i]),bekle:'kd_bs_guard',son:'kd_bs_x',veri:()=>({kdBs:true,kdBsCast:true}),v:KD_BS_AD.filter(k=>!KD_BS_BECERI[k].asa).map(k=>(KD_BS_BECERI[k].akici=true,KD_BS_BECERI[k]))}))return false;
 const AS=KD_BS_AD.filter(k=>KD_BS_BECERI[k].asa);
 if(!kdVurusClips(g,height,{...T0,bilek:o=>kdBsBilek(o,0),ad:i=>kdBsKlip(AS[i]),bekle:'kd_bs_guard',son:'kd_bs_x',veri:()=>({kdBs:true,kdBsCast:true,kdAsa:true}),v:AS.map(k=>(KD_BS_BECERI[k].akici=true,KD_BS_BECERI[k]))}))return false;
 for(const n of KD_BS_AD){const u=bul(kdBsKlip(n)).userData;delete u.kdVurus;delete u.kdSonAd;if(n==='donus')u.hit=.92}// dönüş yere inmeden yarıda kesilmez
 g.animations=g.animations.filter(c=>!c.name.startsWith('kd_bs_x'));
 for(let i=0;i<4;i++){const c=bul('kd_bs_son'+i);if(c)c.userData.kdBs=true}
 kdBsYuru(g,height);return true;
}
// Yürüyüş ve koşu: bacaklar oyunun ölçülmüş adımı; kılıç dışta alçak taşınır, büyülü kol dirsekten hafif kırıktır.
function kdBsYuru(g,height){
 const root=SkeletonUtils.clone(g.scene);root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(root,true),sc=height/(bb.max.y-bb.min.y);root.scale.multiplyScalar(sc);root.position.y=-bb.min.y*sc;root.updateMatrixWorld(true);
 const M=kdMageMath(root),{V,q,p,rot,bone,set,ik}=M,olc=height/1.84,bones=[];root.traverse(b=>{if(b.isBone)bones.push(b)});
 const kol=['Left','Right'].map((n,i)=>{const e={sign:i?-1:1,clav:bone(n+'Shoulder'),arm:bone(n+'Arm'),elbow:bone(n+'ForeArm'),hand:bone(n+'Hand')};e.hqBag=q(e.elbow).invert().multiply(q(e.hand));return e}),bilek=kdBsBilek({q,p,set,root});if(!bilek)return false;
 const mix=new THREE.AnimationMixer(root),C=bone('Spine2'),S=bone('Spine1');
 for(const [ad,src,R_,D,L_,sal,tw] of [['kd_bs_walk','walk',[.25,-.41,.0],[-.38,-.50,.78],[.10,-.36,.15],.07,-.08],['kd_bs_run','run',[.29,-.36,-.06],[-.52,-.40,.10],[.10,-.22,.20],.13,-.12]]){
  const kos=g.animations.find(a=>a.name===src),act=mix.clipAction(kos);mix.stopAllAction();act.reset().play();const n=Math.max(16,Math.ceil(kos.duration*40)),T=[],D_=bones.map(()=>[]),hp=[],H=bone('Hips');bilek.bas();
  for(let i=0;i<=n;i++){const u=i/n,t=Math.min(u*kos.duration,kos.duration*.9999),w=u*2*Math.PI,s1=Math.sin(w),s2=Math.sin(2*w+.5);mix.setTime(t);root.updateMatrixWorld(true);
   set(S,rot(.02,tw*.6,0).multiply(q(S)));set(C,rot(.02,tw*.6,0).multiply(q(C)));
   for(const l of kol){const h=(l.sign<0?R_:L_).slice(),f=Math.cos(w+(l.sign>0?Math.PI:0));h[2]+=sal*(l.sign<0?.35:1)*f;h[1]+=.012*s2+(l.sign>0?.35*sal*Math.max(0,f):0);kdOmuzKat(l,l.clav,h,.6,{rot,set,q});
    ik(l.arm,l.elbow,l.hand,p(l.arm).add(V(l.sign*h[0],h[1],h[2]).multiplyScalar(olc)),V(l.sign*.72,-.30,-.62));set(l.hand,q(l.elbow).multiply(l.hqBag));
    const k=Array(17).fill(0);k[6]=D[0]+.05*s1;k[7]=D[1]+.04*s2;k[8]=D[2]+.05*s1;k[16]=.25;bilek(l,k)}
   T.push(kos.duration*u);hp.push(...H.position.toArray());bones.forEach((b,j)=>{const x=b.quaternion.toArray(),v=D_[j],k=v.length;if(k&&x[0]*v[k-4]+x[1]*v[k-3]+x[2]*v[k-2]+x[3]*v[k-1]<0)for(let r=0;r<4;r++)x[r]*=-1;v.push(...x)})}
  const tr=bones.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',T,D_[i]));tr.push(new THREE.VectorKeyframeTrack(H.name+'.position',T,hp));const c=new THREE.AnimationClip(ad,kos.duration,tr);c.userData={...kos.userData,kdBs:true};g.animations.push(c)}
 mix.stopAllAction();return true;
}
