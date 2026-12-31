/* =================== ÇİFT EL SİLAH (229) ===================
   Zihinsel Savaşçı'nın ağır silahı: tutuş, duruş, yürüyüş, dört vuruş ve altı becerinin hareketi.
   Silahın sapı tek bir doğrudur: iki el de o doğrunun üstünde çözülür. Sağ el (ağıza yakın) silahı taşır,
   sol el sapın arkasını tutar; oyunda gövde düzeltmelerinden sonra sol el sapa yeniden oturtulur.
   Kayıtta çift el silah, sınıfın ikinci silah ailesidir: gearClass 'war' + yay:1 (Ninja'da aynı alan yaydır). */
const kdCiftEl=(it=P.eq?.silah,c=P.cls)=>!!it?.yay&&!it.rod&&(it.gearClass||c)==='war';
const KD_CE={iv:.62,hit:.46,range:0,dmg:1.06,aralik:.34,boy:1.60,pay:[.84,.90,1.0,1.26]};
// Sağ avucun ölçülmüş kabza çerçevesi game_iron_sword.js'tedir; sol avuç onun aynasıdır (el kemiği kayması ölçüldü).
const kdCeAyna=v=>new THREE.Vector3(-v.x,v.y,v.z);
const KD_CE_SOL={axis:kdCeAyna(KD_GRIP_AXIS),across:kdCeAyna(KD_GRIP_ACROSS),normal:kdCeAyna(KD_GRIP_NORMAL),origin:kdCeAyna(KD_GRIP_ORIGIN).add(new THREE.Vector3(.55,0,0))};
KD_CE_SOL.pos=KD_CE_SOL.origin.clone().addScaledVector(KD_CE_SOL.across,KD_GRIP_T).addScaledVector(KD_CE_SOL.normal,-KD_GRIP_R);
const KD_CE_EL=[{axis:KD_CE_SOL.axis,pos:KD_CE_SOL.pos},{axis:KD_GRIP_AXIS,pos:KD_GRIP_POS}].map(e=>{
 const al=new THREE.Vector3(0,1,0).addScaledVector(e.axis,-e.axis.y).normalize();
 return {...e,ters:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(e.axis,al,e.axis.clone().cross(al))).invert()}});
/* Kare: oran | sağ elin yeri [sağ(-)/sol(+), yukarı, ileri] — omuz ortasına göre, göğsün baktığı yönde |
   ağız yönü [açı, eğim] derece: 0 ileri, eksi sağ, artı sol; eğim artı yukarı, 90 üstü arkaya devrilir |
   [eğilme, dönme, çökme, yatma, ağırlık] | [sıçrama, tur] | iki el arası */
const KD_CE_DUR={L:[.22,.32,.24],R:[.26,-.38,.88]};
const kdCeG=t=>[t,[-.086,-.485,.225],[-109,-20],[.17,-.67,.17,0,.45],[0,0],.36];
const KD_CE_M={
 atk1:{d:.52,hit:.47,k:[
  kdCeG(0),
  [.2,[-.169,-.381,.191],[-139,-3],[.08,-.85,.18,-.04,.28],[0,0],.31],
  [.34,[-.088,-.309,.338],[-87,1],[.11,-.59,.2,-.01,.44],[0,0],.31],
  [.47,[.028,-.252,.428],[-5,-2],[.16,.26,.2,.03,.7],[0,0],.3],
  [.6,[.051,-.292,.462],[67,5],[.15,.72,.18,.05,.82],[0,0],.34],
  [.8,[.034,-.273,.388],[87,-1],[.13,1.01,.17,.05,.86],[0,0],.34],
  [1,[.124,-.407,.398],[100,0],[.12,1.04,.17,.05,.8],[0,0],.31]],
  L:[[.14,.42,.21,.40,.06]],R:[[.44,.74,.21,-.24,.66]]},
 atk2:{d:.56,hit:.46,k:[
  [0,[.124,-.407,.398],[100,0],[.12,1.04,.17,.05,.8],[0,0],.31],
  [.19,[.091,-.457,.342],[102,-9],[.2,1.12,.23,.09,.72],[0,0],.33],
  [.33,[.036,-.382,.432],[61,-4],[.18,.63,.21,.04,.58],[0,0],.33],
  [.46,[.033,-.2,.462],[3,7],[.12,.35,.16,-.02,.46],[0,0],.34],
  [.59,[-.09,-.098,.362],[-66,28],[.05,-.37,.12,-.08,.34],[0,0],.31],
  [.8,[-.154,-.059,.303],[-99,44],[.01,-.66,.1,-.1,.28],[0,0],.31],
  [1,[-.166,-.082,.293],[-104,44],[.02,-.7,.12,-.08,.3],[0,0],.34]],
  R:[[.12,.42,.22,.24,.16]],L:[[.40,.70,.21,-.24,.62]]},
 atk3:{d:.62,hit:.51,k:[
  [0,[-.166,-.082,.293],[-104,44],[.02,-.7,.12,-.08,.3],[0,0],.34],
  [.22,[-.186,-.051,.24],[-134,48],[-.05,-.92,.16,-.1,.18],[0,0],.31],
  [.38,[-.125,-.099,.303],[-92,31],[.04,-.63,.2,-.05,.38],[0,0],.32],
  [.51,[.041,-.266,.44],[-5,-2],[.22,.23,.25,.04,.74],[0,0],.32],
  [.63,[.066,-.374,.462],[63,-1],[.27,.67,.26,.08,.88],[0,0],.3],
  [.82,[.21,-.354,.356],[61,-15],[.24,1.12,.25,.09,.88],[0,0],.35],
  [1,[.029,-.315,.343],[94,-8],[.19,1.1,.21,.07,.8],[0,0],.3]],
  L:[[.16,.49,.22,.42,.08]],R:[[.44,.74,.21,-.26,.70]]},
 atk4:{d:.78,hit:.52,bit:1,k:[
  [0,[.029,-.315,.343],[94,-8],[.19,1.1,.21,.07,.8],[0,0],.3],
  [.18,[.085,-.164,.365],[73,31],[.04,.55,.1,.03,.6],[0,0],.32],
  [.36,[-.004,.382,.057],[5,130],[-.22,.05,.05,-.01,.22],[.02,0],.33],
  [.45,[.034,.037,.45],[2,57],[.14,-.04,.18,0,.62],[0,0],.3],
  [.52,[-.116,-.322,.344],[1,-28],[.4,-.16,.33,0,.84],[0,0],.35],
  [.6,[.037,-.398,.37],[-12,-30],[.5,.17,.4,0,.88],[0,0],.3],
  [.74,[-.107,-.366,.358],[4,-28],[.44,-.11,.37,0,.82],[0,0],.36],
  kdCeG(1)],
  L:[[.18,.49,.23,.44,.12],[.76,.97,...KD_CE_DUR.L]],R:[[.46,.70,.24,-.24,.60],[.80,1,...KD_CE_DUR.R]]}
};
/* Beceriler (232). Tabloya ek kanallar:
   B: oran | baş (artı aşağı) | kalça eğimi | kalçayı öne alma (m) | omuz kaldırma
   T: tek ayağın kendi yolu: oran | yan | ileri | dönme | yükseklik | burun | hızlanma üssü
   S: destek eli. w bırakma ağırlığı (0 sapta, 1 serbest), k serbest avucun omuz ortasına göre yeri */
Object.assign(KD_CE_M,{
 // Demir İrade: yere otur, yumrukları bele çek, bütün bedenle doğrulup kolları V biçiminde aç.
 irade:{d:1.10,hit:.60,k:[
  kdCeG(0),
  [.18,[-.17,-.40,.25],[-88,-8],[.32,-.34,.24,0,.5],[0,0],.33],
  [.40,[-.25,-.33,.17],[-16,34],[.40,-.06,.33,0,.5],[0,0],.33],
  [.50,[-.38,.02,.17],[-34,62],[.10,-.03,.17,0,.5],[0,0],.33],
  [.60,[-.50,.40,.03],[-80,80],[-.27,0,.03,0,.5],[0,0],.33],
  [.79,[-.51,.42,.01],[-80,82],[-.29,0,.025,0,.5],[0,0],.33],
  [.90,[-.32,-.14,.27],[-92,30],[.02,-.34,.10,0,.48],[0,0],.33],
  kdCeG(1)],
  B:[[0,0,0,0,0],[.18,.30,.05,-.02,.02],[.40,.44,.08,-.04,.10],[.60,-.52,-.10,.08,.22],[.80,-.48,-.09,.08,.20],[.95,0,0,0,0],[1,0,0,0,0]],
  S:{w:[[0,0],[.14,0],[.30,1],[.85,1],[1,0]],k:[[0,.20,-.42,.24],[.28,.27,-.34,.22],[.40,.25,-.33,.17],[.50,.38,.02,.17],[.60,.50,.41,.03],[.79,.51,.43,.01],[.90,.30,-.22,.26],[1,.16,-.48,.24]]},
  L:[[.03,.16,.36,.12,.42],[.83,.93,...KD_CE_DUR.L]],R:[[.10,.23,.36,-.12,.58],[.90,1,...KD_CE_DUR.R]]},
 // Yer Sarsıntısı: ağırlık arka ayakta, diz karna çekilir, ayak bütün bedenle yere iner. Silah yanda taşınır, dengeyi boştaki kol kurar.
 sarsinti:{d:1.05,hit:.50,k:[
  kdCeG(0),
  [.18,[-.30,-.36,.16],[-122,8],[-.04,-.42,.12,-.03,.12],[0,0],.33],
  [.36,[-.42,-.18,.10],[-112,30],[-.20,-.34,.0,-.07,.03],[0,0],.33],
  [.42,[-.43,-.14,.09],[-110,36],[-.22,-.32,-.01,-.07,.03],[0,0],.33],
  [.50,[-.38,-.30,.18],[-102,14],[.20,-.16,.15,.02,.58],[0,0],.33],
  [.58,[-.35,-.42,.20],[-100,0],[.50,-.08,.37,.03,.74],[0,0],.33],
  [.66,[-.34,-.42,.20],[-100,-4],[.52,-.08,.39,.03,.74],[0,0],.33],
  [.76,[-.28,-.42,.21],[-104,-10],[.34,-.28,.28,.01,.62],[0,0],.33],
  kdCeG(1)],
  B:[[0,0,0,0,0],[.18,.06,0,-.02,0],[.40,-.12,-.05,-.03,.10],[.50,-.12,.08,.05,0],[.62,-.16,.08,.05,0],[.88,0,0,0,0],[1,0,0,0,0]],
  S:{w:[[0,0],[.10,0],[.25,1],[.72,1],[.92,0],[1,0]],k:[[0,.12,-.46,.26],[.24,.42,-.12,.18],[.40,.52,.17,.06],[.50,.38,-.30,.20],[.62,.36,-.36,.16],[.92,.12,-.46,.26],[1,.12,-.46,.26]]},
  T:{L:[[0,.22,.32,.24,0,0],[.12,.22,.32,.24,0,0],[.26,.17,.24,.16,.36,.40],[.35,.15,.32,.10,.50,.30],[.41,.15,.35,.10,.52,.12],[.50,.21,.48,.10,0,0,2.2],[.82,.21,.48,.10,0,0],[.89,.215,.40,.17,.05,.10],[.97,.22,.32,.24,0,0],[1,.22,.32,.24,0,0]]},
  L:[[.12,.50,.21,.48,.10],[.82,.97,...KD_CE_DUR.L]]},
 // Dağ Yaran: sağ omuzdan başın üstüne, oradan derin hamleyle toprağa. Bitişte ağız yerdedir.
 yaran:{d:1.15,hit:.54,k:[
  kdCeG(0),
  [.17,[-.19,-.12,.27],[-112,38],[.02,-.62,.15,-.04,.22],[0,0],.33],
  [.35,[-.03,.32,.12],[-20,122],[-.24,-.36,.05,-.04,.13],[.01,0],.32],
  [.43,[-.02,.35,.07],[-18,134],[-.30,-.32,.06,-.04,.10],[.01,0],.32],
  [.49,[.03,.04,.46],[-8,50],[.18,.02,.24,0,.64],[0,0],.31],
  [.54,[.05,-.30,.42],[0,-16],[.80,.22,.45,.03,.86],[0,0],.31],
  [.64,[.05,-.32,.41],[0,-18],[.88,.24,.49,.03,.88],[0,0],.32],
  [.76,[.04,-.33,.40],[-2,-18],[.82,.20,.46,.03,.86],[0,0],.33],
  [.88,[-.07,-.40,.30],[-58,-16],[.40,-.30,.29,0,.62],[0,0],.35],
  kdCeG(1)],
  B:[[0,0,0,0,0],[.35,-.10,-.04,.02,.12],[.43,-.12,-.05,.02,.14],[.54,-.42,.10,.06,0],[.76,-.40,.10,.05,0],[.90,-.10,0,0,0],[1,0,0,0,0]],
  L:[[.24,.52,.22,.58,.08],[.79,.93,...KD_CE_DUR.L]],R:[[.05,.20,.26,-.50,.72],[.88,1,...KD_CE_DUR.R]]},
 // Ruh Parçalayan: silah sol kalçanın ardına kurulur; kalça, göğüs ve kol sırayla açılır, silah sağ yukarıda kalır.
 ruh:{d:1.25,hit:.52,k:[
  kdCeG(0),
  [.14,[-.04,-.44,.36],[-24,-14],[.18,.10,.22,0,.42],[0,0],.32],
  [.27,[.03,-.42,.35],[62,-12],[.22,.80,.31,.03,.26],[0,0],.31],
  [.40,[.05,-.40,.31],[104,-8],[.24,1.10,.37,.05,.15],[0,0],.31],
  [.46,[.05,-.40,.31],[107,-7],[.24,1.13,.38,.05,.14],[0,0],.31],
  [.52,[.00,-.27,.47],[20,2],[.22,.26,.26,.02,.66],[0,0],.31],
  [.57,[-.14,-.11,.46],[-46,18],[.05,-.28,.16,-.02,.84],[0,0],.31],
  [.65,[-.38,.05,.28],[-100,34],[-.14,-.70,.11,-.05,.88],[0,0],.32],
  [.77,[-.42,.09,.22],[-112,42],[-.17,-.80,.10,-.06,.88],[0,0],.33],
  [.89,[-.24,-.22,.25],[-112,12],[.04,-.74,.14,-.03,.64],[0,0],.35],
  kdCeG(1)],
  B:[[0,0,0,0,0],[.27,.12,.03,-.02,.02],[.46,.14,.04,-.04,.04],[.52,0,0,.02,0],[.64,-.14,-.05,.06,.10],[.77,-.16,-.05,.06,.10],[.95,0,0,0,0],[1,0,0,0,0]],
  S:{w:[[0,0],[.50,0],[.66,1],[.79,1],[1,0]],k:[[0,.20,-.2,.3],[.52,.28,-.24,.36],[.60,.42,-.14,.24],[.68,.50,-.08,.04],[.78,.51,-.08,.0],[.89,.32,-.24,.24],[1,.16,-.48,.24]]},
  L:[[.30,.52,.24,.54,.02],[.82,.96,...KD_CE_DUR.L]],R:[[.10,.24,.27,-.40,.70],[.52,.66,.27,-.36,.95],[.88,1,...KD_CE_DUR.R]]},
 // Kıyamet Mührü: geniş at duruşu, silah iki elle başın üstünde gerilir, bütün ağırlıkla yere gömülür.
 muhur:{d:1.60,hit:.62,k:[
  kdCeG(0),
  [.12,[-.13,-.20,.35],[-90,4],[.15,-.12,.22,0,.5],[0,0],.35],
  [.24,[-.12,-.17,.35],[-86,6],[.18,-.08,.27,0,.5],[0,0],.36],
  [.41,[-.03,.35,.12],[-14,112],[-.24,-.12,.06,0,.46],[.01,0],.33],
  [.53,[-.02,.39,.05],[-10,130],[-.33,-.10,.04,0,.42],[.03,0],.32],
  [.58,[.02,.08,.46],[-4,56],[.14,0,.18,0,.55],[.05,0],.32],
  [.62,[.03,-.26,.40],[0,-14],[.74,.04,.47,0,.60],[0,0],.32],
  [.72,[.03,-.28,.39],[0,-16],[.84,.04,.52,0,.62],[0,0],.33],
  [.80,[.02,-.31,.38],[-6,-17],[.70,-.02,.45,0,.60],[0,0],.34],
  [.90,[-.07,-.40,.30],[-60,-17],[.36,-.36,.27,0,.52],[0,0],.35],
  kdCeG(1)],
  B:[[0,0,0,0,0],[.12,.30,.04,0,.02],[.24,.40,.05,-.02,.06],[.41,-.14,-.06,.05,.18],[.53,-.20,-.08,.06,.22],[.62,-.30,.10,.03,0],[.74,-.22,.10,.03,0],[.90,-.05,0,0,0],[1,0,0,0,0]],
  L:[[.02,.12,.37,.24,.42],[.86,.96,...KD_CE_DUR.L]],R:[[.08,.19,.37,-.22,.66],[.90,1,...KD_CE_DUR.R]]}
});
const KD_CE_AD={};// oyundaki klip adı → tablo
function kdCeSatir(a){const [t,p,d,b,h,ar]=a;return [t,...p,...d,...b,h?.[0]||0,h?.[1]||0,ar||KD_CE.aralik]}
const kdCeYon=(az,el)=>{const a=az*Math.PI/180,e=el*Math.PI/180;return new THREE.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e))};
// Kanal okuma: komşu anahtarlar arasında yumuşak; son değer hızlanma üssü ise düşüş hızlanarak biter.
function kdCeKanal(K,u,n=K[0].length){let i=0;while(i<K.length-2&&u>=K[i+1][0])i++;const a=K[i],b=K[i+1],x=Math.max(0,Math.min(1,(u-a[0])/(b[0]-a[0]||1))),w=b.length>n?x**b[n]:kdCeYum(x),o=[];for(let j=1;j<n;j++)o.push(a[j]+(b[j]-a[j])*w);return o}
const KD_CE_YUMRUK=new THREE.Vector3(-.62,.36,-.52).normalize();
const kdCeYum=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
/* Bir kolun sapı tutuşu. Bilek önce avuçta çapraz duruşla, sonra kendi eklemiyle açı alır; ikisinin de sınırı vardır.
   e: {i:0 sol / 1 sağ, arm, elbow, hand, rel, tw}; nokta: avucun saptaki yeri; y: sapın ağıza giden yönü. */
const KD_CE_CAPRAZ=[.52,.46];// sol, sağ: sapın avuçta alabileceği en büyük eğiklik (radyan)
function kdCeEl(i,on,y,Q=new THREE.Quaternion()){
 const d=Math.max(-1,Math.min(1,y.dot(on))),a=on.clone().addScaledVector(y,-d);if(a.lengthSq()<1e-6)a.set(0,1,0).addScaledVector(y,-y.y);a.normalize();
 const t=Math.asin(d),c=Math.sign(t)*Math.min(KD_CE_CAPRAZ[i],Math.abs(t)*.62),x=y.clone().multiplyScalar(Math.cos(c)).addScaledVector(a,-Math.sin(c)),al=a.multiplyScalar(Math.cos(c)).addScaledVector(y,Math.sin(c));
 return Q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,al,x.clone().cross(al))).multiply(KD_CE_EL[i].ters);
}
// Yalnız sayı: omuz A, avuç noktası n ve dirsek yönü verilince ön kolun yönünü bulur.
function kdCeKol(i,A,n,y,pole,l1,l2,s){
 let on=n.clone().sub(A).normalize(),W=null,K=null;const Q=new THREE.Quaternion();
 for(let k=0;k<4;k++){kdCeEl(i,on,y,Q);W=n.clone().sub(KD_CE_EL[i].pos.clone().multiplyScalar(s).applyQuaternion(Q));
  const d=W.clone().sub(A),L=Math.min(l1+l2-.004,Math.max(.12,d.length()));d.normalize();const u=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),t=(l1*l1+L*L-l2*l2)/(2*L);
  K=A.clone().addScaledVector(d,t).addScaledVector(u,Math.sqrt(Math.max(0,l1*l1-t*t)));W=A.clone().addScaledVector(d,L);on=W.clone().sub(K).normalize()}
 return {on,K,W,aci:Math.asin(Math.max(-1,Math.min(1,on.dot(y)))),Q};
}
function kdCeKavra(e,nokta,y,pole,M,pay=1){
 const {q,p,set}=M,s=e.hand.getWorldScale(new THREE.Vector3()).x,A=p(e.arm),l1=A.distanceTo(p(e.elbow)),l2=p(e.elbow).distanceTo(p(e.hand)),r=kdCeKol(e.i,A,nokta,y,pole,l1,l2,s);
 if(!kdSolveTwoBone(e.arm,e.elbow,e.hand,r.W,pole,set))return Infinity;
 // Ön kol, bileğin dönüşünün bir bölümünü taşır; böylece bilek burulmaz.
 const on=p(e.hand).sub(p(e.elbow)).normalize(),dog=q(e.elbow).multiply(e.rel),fark=r.Q.clone().multiply(dog.invert());
 let tw=2*Math.atan2(fark.x*on.x+fark.y*on.y+fark.z*on.z,fark.w);while(tw>Math.PI)tw-=2*Math.PI;while(tw<-Math.PI)tw+=2*Math.PI;
 if(e.tw!==undefined){while(tw-e.tw>Math.PI)tw-=2*Math.PI;while(tw-e.tw<-Math.PI)tw+=2*Math.PI}e.tw=tw;
 set(e.elbow,new THREE.Quaternion().setFromAxisAngle(on,tw*.55*pay).multiply(q(e.elbow)));set(e.hand,r.Q);
 return p(e.hand).add(KD_CE_EL[e.i].pos.clone().multiplyScalar(s).applyQuaternion(r.Q)).distanceTo(nokta);
}
// Dirseğin omuz-el ekseni çevresindeki yönü: bileği en az zorlayan, gövdeye girmeyen ve kareler arasında akan yol.
const KD_CE_DIRSEK=Array.from({length:15},(_,i)=>(i-7)*14*Math.PI/180);
function kdCeDirsek(L){
 const n=KD_CE_DIRSEK.length,top=[],iz=[];
 L.forEach((c,k)=>{const m=c.map((v,j)=>{if(!k)return [v,-1];let b=1e9,bi=j;for(let r=Math.max(0,j-2);r<=Math.min(n-1,j+2);r++){const x=top[k-1][r]+(j-r)*(j-r)*.16;if(x<b){b=x;bi=r}}return [b+v,bi]});top.push(m.map(x=>x[0]));iz.push(m.map(x=>x[1]))});
 const o=[];let j=top.at(-1).indexOf(Math.min(...top.at(-1)));for(let k=L.length-1;k>=0;k--){o[k]=KD_CE_DIRSEK[j];j=iz[k][j]}
 for(let r=0;r<3;r++){const z=o.slice();for(let k=1;k<o.length-1;k++)o[k]=(z[k-1]+2*z[k]+z[k+1])/4;for(let k=2;k<o.length-2;k++)o[k]=(z[k-2]+z[k-1]+2*z[k]+z[k+1]+z[k+2])/6}
 return o;
}
// Ağzın baktığı yön: hızlı savuruşta keskin kenar gidilen yöne, dururken aşağı bakar. Sap yuvarlaktır; bu dönüş ellerde görünmez.
function kdCeAgiz(L,d,olc){
 const n=L.length,E=L.map((x,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(n-1,i+1)],v=b.u.clone().sub(a.u).multiplyScalar((n-1)/(d*Math.max(1,Math.min(n-1,i+1)-Math.max(0,i-1)))/olc),w=kdCeYum((v.length()-2)/4),e=new THREE.Vector3(0,-1,0);
  e.addScaledVector(x.y,-e.dot(x.y)).normalize();v.addScaledVector(x.y,-v.dot(x.y));if(v.lengthSq()>1e-6)e.multiplyScalar(1-w).addScaledVector(v.normalize(),w);return e});
 for(let r=0;r<7;r++){const z=E.map(e=>e.clone());for(let i=1;i<n-1;i++)E[i].copy(z[i-1]).add(z[i+1]).multiplyScalar(.5).add(z[i])}
 const o=new Float32Array(n*4);E.forEach((e,i)=>{e.addScaledVector(L[i].y,-e.dot(L[i].y));if(e.lengthSq()<1e-6)e.set(1,0,0);e.normalize().toArray(o,i*4);o[i*4+3]=L[i].k});return o;
}
function kdCeKollar(root){return ['Left','Right'].map((n,i)=>{const b=x=>kdRigBone(root,n+x),e={i,sign:i?-1:1,clav:b('Shoulder'),arm:b('Arm'),elbow:b('ForeArm'),hand:b('Hand')};return e.arm&&e.elbow&&e.hand?e:null})}
function kdCiftClips(g,height,dis=null){
 const root=SkeletonUtils.clone(g.scene);root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(root,true),sc=height/(bb.max.y-bb.min.y);root.scale.multiplyScalar(sc);root.position.y=-bb.min.y*sc;root.updateMatrixWorld(true);
 const M=kdMageMath(root),{V,q,p,rot,bone,set,pos,ik}=M,H=bone('Hips'),S=bone('Spine'),S1=bone('Spine1'),C=bone('Spine2'),N=bone('Neck'),F=bone('Head'),E=kdCeKollar(root);
 const legs=['Left','Right'].map((n,i)=>({sign:i?-1:1,a:bone(n+'UpLeg'),b:bone(n+'Leg'),c:bone(n+'Foot')}));
 if([H,S,S1,C,N,F].some(b=>!b)||E.some(e=>!e)||legs.some(l=>!l.a||!l.b||!l.c))return false;
 const bones=[];root.traverse(b=>{if(b.isBone)bones.push(b)});const rest=bones.map(b=>({b,p:b.position.clone(),q:b.quaternion.clone()}));
 const bq=new Map([H,S,S1,C,N,F].map(b=>[b,q(b)])),bh=p(H),olc=height/1.84;for(const l of legs){l.foot=p(l.c);l.footQ=q(l.c)}for(const e of E)e.rel=q(e.elbow).invert().multiply(q(e.hand));
 const dizil=()=>{for(const r of rest){r.b.position.copy(r.p);r.b.quaternion.copy(r.q)}root.updateMatrixWorld(true)};
 const mix=new THREE.AnimationMixer(root),bul=n=>g.animations.find(a=>a.name===n);
 let kip=0,kare=0,topla=[[],[]],yol=[[],[]],yer=[],iz=[];
 const kaydet=(ad,d,n,fn,data)=>{topla=[[],[]];yer=[];kip=0;for(let i=0;i<=n;i++)fn(i/n,d*i/n);for(let r=0;r<3;r++){const z=yer.map(v=>v.clone());for(let i=1;i<n;i++)yer[i].copy(z[i-1]).add(z[i+1]).multiplyScalar(.25).addScaledVector(z[i],.5)}
  kip=1;for(let i=0;i<=n;i++){kare=i;fn(i/n,d*i/n)}yol=topla.map(kdCeDirsek);kip=2;iz=[];
  for(const e of E)e.tw=undefined;const T=[],D=bones.map(()=>[]),hp=[];let hata=0;
  for(let i=0;i<=n;i++){kare=i;T.push(d*i/n);hata=Math.max(hata,fn(i/n,d*i/n)||0);hp.push(...H.position.toArray());bones.forEach((b,j)=>{const x=b.quaternion.toArray(),v=D[j],k=v.length;if(k&&x.reduce((s,y,r)=>s+y*v[k-4+r],0)<0)for(let r=0;r<4;r++)x[r]*=-1;v.push(...x)})}
  const tr=bones.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',T,D[i]));tr.push(new THREE.VectorKeyframeTrack(H.name+'.position',T,hp));
  const c=new THREE.AnimationClip(ad,d,tr);c.userData={kdCift:true,...data,kdSap:kdCeAgiz(iz,d,olc),kdSol:iz.some(v=>v.sw)?new Float32Array(iz.flatMap(v=>[v.sw,...v.yl.toArray()])):undefined,kdTutusHata:hata};const at=g.animations.findIndex(a=>a.name===ad);if(at>=0)g.animations[at]=c;else g.animations.push(c);return c};
 // Sapı omuzlara göre yerleştir; iki kol da yetişemiyorsa sap gövdeye yaklaşır.
 const sap=(o,yon,ek,ser=null)=>{const don=o[7],sw=ser?ser[0]:0,A=p(E[0].arm),B=p(E[1].arm),orta=A.clone().add(B).multiplyScalar(.5),ar=o[13]*olc;
  let P_=orta.clone().add(V(o[1],o[2],o[3]).multiplyScalar(olc).applyAxisAngle(V(0,1,0),don));if(ek)P_.add(ek);
  const uz=e=>(p(e.arm).distanceTo(p(e.elbow))+p(e.elbow).distanceTo(p(e.hand)))*.985+.055*olc;
  if(!E[0].uz)for(const e of E)e.uz=uz(e);
  // Sapın arkası karına girmez: girdiği kadar dışarı itilir.
  const G_=[[H,S1,.150],[S1,C,.140]].map(([a,b,r])=>[p(a),p(b),r*olc]);
  const it=()=>{const T=V();let mx=0;for(let t=-.44;t<=.1;t+=.09){const w=P_.clone().addScaledVector(yon,t*olc);for(const [a,b,r] of G_){const v=b.clone().sub(a),k=Math.max(-.2,Math.min(1.1,w.clone().sub(a).dot(v)/v.lengthSq())),d=w.clone().sub(a.clone().addScaledVector(v,k)),L=d.length(),g=r-L;if(g>mx){mx=g;T.copy(d.multiplyScalar(g/Math.max(.02,L)))}}}T.addScaledVector(yon,-T.dot(yon));if(T.length()<mx*.4)T.copy(yan0(0,.1,1).multiplyScalar(mx));P_.add(T)},yan0=(x,y,z)=>V(x,y,z).applyAxisAngle(V(0,1,0),don);
  for(let n=0;n<8;n++){it();for(const e of E){const om=e.i?B:A,w=e.i?P_.clone():P_.clone().addScaledVector(yon,-ar),f=w.clone().sub(om),L=f.length();if(L>e.uz)P_.addScaledVector(f,-(1-e.uz/L)*.85*(e.i?1:1-sw))}}
  if(!kip){yer.push(P_.clone().sub(orta));return 0}P_.copy(orta).add(yer[kare]);
  let h=0;const yan=(x,y,z)=>V(x,y,z).applyAxisAngle(V(0,1,0),don);
  for(const e of [E[1],E[0]]){const n=e.i?P_.clone():P_.clone().addScaledVector(yon,-ar),yn=yon.clone();if(!e.i&&sw){const h_=ser[1].map(v=>v*olc),w_=orta.clone().add(yan(...h_)),f_=w_.sub(A),L_=f_.length();if(L_>e.uz)f_.multiplyScalar(e.uz/L_);n.lerp(f_.add(A),sw);yn.lerp(yan(KD_CE_YUMRUK.x,KD_CE_YUMRUK.y,KD_CE_YUMRUK.z),sw).normalize()}
   const yuk=kdCeYum((n.y-orta.y+.10)/.40);
   if(e.clav){const r=n.clone().sub(orta).applyAxisAngle(V(0,1,0),-don).divideScalar(olc),c=(x,a,b)=>Math.max(a,Math.min(b,x));set(e.clav,rot(0,-e.sign*c((r.z-.24)*.55,-.12,.20),e.sign*(c((r.y+.30)*.34,-.05,.24)+(ser?.[2]||0))).multiply(q(e.clav)))}
   const s=e.hand.getWorldScale(V()).x,A_=p(e.arm),eks=n.clone().sub(A_).normalize(),taban=yan(e.sign*(.80+.08*yuk),-.35+.20*yuk,-.75+.70*yuk);taban.addScaledVector(eks,-taban.dot(eks)).normalize();
   if(kip===1){const l1=A_.distanceTo(p(e.elbow)),l2=p(e.elbow).distanceTo(p(e.hand)),gov=p(C),hv=p(S);topla[e.i].push(KD_CE_DIRSEK.map(f=>{const r=kdCeKol(e.i,A_,n,yn,taban.clone().applyAxisAngle(eks,f),l1,l2,s),a=Math.max(0,Math.abs(r.aci)-.30),
     dg=Math.min(...[r.K,r.K.clone().lerp(r.W,.5)].map(w=>{const k=Math.max(0,Math.min(1,(w.y-hv.y)/(gov.y-hv.y)));const m=hv.clone().lerp(gov,k);return Math.hypot(w.x-m.x,w.z-m.z)})),yk=Math.max(0,r.K.y-A_.y-.06);return a*a*4+Math.max(0,.165*olc-dg)*22+yk*9+f*f*.06+Math.max(0,r.K.y-n.y-.02)*.5}));continue}
   h=Math.max(h,kdCeKavra(e,n,yn,taban.clone().applyAxisAngle(eks,yol[e.i][kare]),M))}
  const gz=yan(0,0,1);iz.push({sw,yl:yon.clone().applyQuaternion(q(E[1].hand).invert()),y:yon.clone(),u:P_.clone().addScaledVector(yon,1.15*olc),k:.16*kdCeYum((yon.dot(gz)-.15)/.75)});return h};
 const ayak=(m,k,u,bas)=>{if(m.T?.[k]){const a=kdCeKanal(m.T[k],u,6);return [a[0],a[1],a[2],0,a[3],a[4]]}let c=bas.slice(),kalk=0;for(const [a,b,x,z,y,yk=1] of m[k]||[]){if(u<=a)break;const w=kdCeYum((u-a)/(b-a));c=[c[0]+(x-c[0])*w,c[1]+(z-c[1])*w,c[2]+(y-c[2])*w];kalk=u<b?yk*Math.sin(Math.PI*Math.min(1,(u-a)/(b-a))):0}return [...c,kalk]};
 // Gövde: kalça önce, bel ve göğüs sonra; silahın başı en son gelir.
 const coz=(m,u,bas,nefes=0)=>{dizil();const oku=du=>[0,...kdVrOku(m,Math.max(0,Math.min(1,u+du*kdCeYum(u/.14)/m.d)))],f=oku(0),fh=m.k.length>1?oku(.085):f,fs=m.k.length>1?oku(.055):f,fm=m.k.length>1?oku(.028):f;
  const L_=ayak(m,'L',u,bas.L),R_=ayak(m,'R',u,bas.R),ag=fh[10],hop=f[11],yaw=f[12],gx=(L_[0]*ag-R_[0]*(1-ag))*.60*olc,gz=(L_[1]*ag+R_[1]*(1-ag))*.60*olc;
  pos(H,V(bh.x+gx,bh.y+(hop-fs[8]+nefes*.004)*olc,bh.z+gz+Math.max(0,f[6])*.03));
  const t=(b,x,y,z)=>set(b,rot(x,y,z).multiply(bq.get(b))),kt=fh[7]*.60,ek=m.B?kdCeKanal(m.B,u):[0,0,0,0],kalcaDon=V(0,0,ek[2]*olc).applyAxisAngle(V(0,1,0),kt);if(ek[2])pos(H,p(H).add(kalcaDon));
  t(H,fh[6]*.32+ek[1],kt,fh[9]*.35+(ag-.5)*-.07);t(S,fs[6]*.58,kt*.55+fs[7]*.34,fs[9]*.55);t(S1,fm[6]*.82,kt*.2+fm[7]*.74,fm[9]*.8);t(C,f[6]-nefes*.012,f[7],f[9]);t(N,f[6]*.42+ek[0]*.48,f[7]*.30,f[9]*.25);t(F,f[6]*.12+.03-nefes*.006+ek[0]*.62,f[7]*.08,f[9]*.05);
  for(const l of legs){const a=l.sign>0?L_:R_,yer=l.sign>0?ag:1-ag,ac=l.sign*a[2],top=(a[4]?0:1-a[3])*kdCeYum((.42-yer)/.42)*(a[1]<0?.8:.15),ft=V(bh.x+l.sign*a[0]*olc,l.foot.y+((a[4]||0)+a[3]*.07+top*.05+hop*(l.sign<0?1.2:1))*olc,l.foot.z+a[1]*olc+top*.02);
   ik(l.a,l.b,l.c,ft,V(l.sign*.16+Math.sin(ac),0,Math.cos(ac)));set(l.c,rot(0,ac,0).multiply(rot(top*.40+a[3]*.22+(a[5]||0),0,0)).multiply(l.footQ))}
  // Ağız toprağa gömülmez: en uzun silahın ucu yer çizgisinin üstünde kalır.
  let el=f[5];const yon=()=>kdCeYon(f[4],el),orta=p(E[0].arm).add(p(E[1].arm)).multiplyScalar(.5),y0=orta.y+(f[2]+nefes*.004)*olc,alt=(y0-.07*olc)/(KD_CE.boy*olc);
  if(el<90)el=Math.max(el,-Math.asin(Math.min(1,Math.max(0,alt)))*180/Math.PI);
  const ser=m.S||m.B?[m.S?kdCeKanal(m.S.w,u)[0]:0,m.S?kdCeKanal(m.S.k,u):[0,0,0],ek[3]]:null,h=sap(f,yon(),V(0,nefes*.004,0),ser);if(yaw)set(H,rot(0,yaw,0).multiply(q(H)));return h};
 if(dis)return dis({g,root,bones,p,q,bone,kaydet,coz,E,M,olc});
 const bek=bul('kd_guard_idle')||bul('idle'),ek=bek?.userData||{};
 // Bekleme: ağır soluk, küçük ağırlık kayması, silahın hafif oturması.
 const durus=(ad,k,sure)=>{const m={d:sure,K:[kdCeSatir(k(0)),kdCeSatir(k(1))],k:[0]},K0=m.K[0].slice();
  kaydet(ad,sure,Math.round(sure*24),u=>{const n=Math.sin(u*2*Math.PI),z=Math.sin(u*2*Math.PI+.9),r=K0.slice();r[6]+=.010*n;r[8]+=.006*z;r[10]+=.018*z;r[5]+=.7*Math.sin(u*2*Math.PI-.7);r[7]+=.010*z;m.K=[r,[1,...r.slice(1)]];const h=coz(m,0,KD_CE_DUR,n);set(F,rot(.012*n,.05*Math.sin(u*2*Math.PI+2),0).multiply(q(F)));return h},{...ek,kdNaturalIdle:true})};
 durus('kd_ce_guard',kdCeG,3.2);
 durus('kd_ce_idle',t=>[t,[-.165,-.42,.225],[-108,-19],[.08,-.42,.085,0,.47]],4.0);
 durus('kd_ce_select',t=>[t,[-.165,-.41,.235],[-102,-18],[.05,-.28,.06,0,.48]],4.0);
 // Portrait only. Let the two-hand solver carry both grips through the lift and stop.
 const salute={d:2.8,k:[0,1],K:[
  [0,[-.165,-.41,.235],[-102,-18],[.05,-.28,.06,0,.48]],
  [.18,[-.19,-.42,.23],[-112,-20],[.12,-.42,.10,0,.37]],
  [.38,[-.10,-.23,.32],[-82,29],[.01,-.20,.05,-.02,.52]],
  [.53,[-.09,-.43,.32],[-62,-25],[.23,.16,.15,.02,.70]],
  [.64,[-.10,-.40,.30],[-66,-22],[.19,.12,.12,.01,.67]],
  [1,[-.165,-.41,.235],[-102,-18],[.05,-.28,.06,0,.48]]
 ].map(kdCeSatir)};
 kaydet('kd_ce_salute',salute.d,84,u=>coz(salute,u,KD_CE_DUR),{kdShowcase:true,kdCift:true});
 // Yürüyüş ve koşu: bacaklar oyunun ölçülmüş adımından, gövde ve kollar ağır silahtan gelir.
 for(const [ad,src,B_,D_,P_] of [['kd_ce_walk','walk',[.10,-.32],[-112,-16],[-.165,-.40,.23]],['kd_ce_run','run',[.24,-.34],[-118,-10],[-.17,-.36,.235]]]){
  const kos=bul(src);if(!kos)return false;const act=mix.clipAction(kos);mix.stopAllAction();act.reset().play();const n=Math.max(16,Math.ceil(kos.duration*48)),k=src==='run'?1:.55;
  kaydet(ad,kos.duration,n,(u,t)=>{dizil();mix.setTime(Math.min(t,kos.duration*.9999));root.updateMatrixWorld(true);const w=u*2*Math.PI,s1=Math.sin(w),s2=Math.sin(w*2+.5);
   const t_=(b,x,y,z)=>set(b,rot(x,y,z).multiply(bq.get(b)));t_(S,B_[0]*.5,B_[1]*.35+.05*k*s1,0);t_(S1,B_[0]*.8,B_[1]*.72+.04*k*s1,.012*k*s1);t_(C,B_[0],B_[1]+.03*k*s1,.015*k*s1);t_(N,B_[0]*.35,B_[1]*.3,0);t_(F,B_[0]*.02+.02,B_[1]*.05,0);
   const o=[0,...P_,0,0,0,B_[1]+.03*k*s1,0,0,0,0,0,KD_CE.aralik];o[2]+=.012*k*s2;return sap(o,kdCeYon(D_[0]+3.5*k*s1,D_[1]+2.2*k*Math.sin(w*2-.5)))},{...kos.userData});
  mix.stopAllAction();
 }
 // Vuruşlar ve beceriler
 dizil();let ay={L:KD_CE_DUR.L.slice(),R:KD_CE_DUR.R.slice()},no=0;
 const al=()=>({q:bones.map(b=>b.quaternion.clone()),h:p(H),l:legs.map(l=>({f:p(l.c),q:q(l.c),d:p(l.b).sub(p(l.a).add(p(l.c)).multiplyScalar(.5)).normalize()}))});
 const G={d:1,K:[kdCeSatir(kdCeG(0)),kdCeSatir(kdCeG(1))],k:[0]};
 for(const [k,m] of Object.entries(KD_CE_M)){const vur=/^atk\d$/.test(k);m.K=m.k.map(kdCeSatir);if(!vur)ay={L:KD_CE_DUR.L.slice(),R:KD_CE_DUR.R.slice()};
  const bas={L:ay.L.slice(),R:ay.R.slice()},ad=(vur?'kd_ce_':'kd_wsk_ce_')+k,pen=x=>{let a=0;const o=[];for(const s of m[x]||[]){o.push([a*m.d,s[0]*m.d]);a=s[1]}o.push([a*m.d,m.d]);return o};KD_CE_AD[ad]=m;
  kaydet(ad,m.d,Math.ceil(m.d*60),u=>coz(m,u,bas),{hit:m.hit*m.d,...(vur?{kdContact:m.hit*m.d,kdVurus:no,kdSonAd:'kd_ce_son'}:{kdContact:m.hit*m.d,kdFanCast:true}),kdAyak:m.L||m.R?{L:pen('L'),R:pen('R')}:undefined});
  if(!vur)continue;ay=m.bit?{L:KD_CE_DUR.L.slice(),R:KD_CE_DUR.R.slice()}:{L:ayak(m,'L',1,bas.L).slice(0,3),R:ayak(m,'R',1,bas.R).slice(0,3)};
  // Toparlanma: son duruştan alçak taşıma duruşuna, eller saptan ayrılmadan.
  const s=m.K.at(-1).slice(),son={d:.60,K:[[0,...s.slice(1)],[1,...kdCeSatir(kdCeG(1)).slice(1)]],k:[0,1]},sb={L:ay.L.slice(),R:ay.R.slice()};son.L=[[.04,.56,...KD_CE_DUR.L]];son.R=[[.42,.94,...KD_CE_DUR.R]];
  kaydet('kd_ce_son'+no,.60,36,u=>{const y=kdCeYum(u);son.K=[0,1].map(i=>[i,...s.slice(1).map((v,j)=>v+(kdCeSatir(kdCeG(1))[j+1]-v)*y)]);return coz(son,u,sb)},{kdSon:true,kdGaitVersion:2});no++;
 }
 kaydet('kd_ce_hit',.42,20,u=>{const z=Math.sin(Math.PI*Math.min(1,u*1.25))**.8*(1-kdCeYum((u-.55)/.45)),r=kdCeSatir(kdCeG(0));r[6]-=.20*z;r[7]-=.14*z;r[8]+=.03*z;r[9]+=.06*z;r[3]-=.05*z;r[5]+=5*z;G.K=[r,[1,...r.slice(1)]];return coz(G,0,KD_CE_DUR)},{});
 mix.stopAllAction();return true;
}
/* ---- OYUN ---- */
Object.defineProperty(WPN_ARCH,'war',{enumerable:true,configurable:true,value:WPN_ARCH.war});
{const kilic=WPN_ARCH.war;Object.defineProperty(WPN_ARCH,'war',{enumerable:true,get:()=>kdCiftEl()?KD_CE:kilic})}
KD_KOMBO.warcift={pay:KD_CE.pay,dur:[.034,.050]};
// Ağzın başladığı ve bittiği yer (tools/ekipman/silah_cift.py): [başlangıç, uç, arka uç]
const KD_CE_META=[[0.5,1.38,-0.479],[0.52,1.38,-0.497],[0.52,1.484,-0.522],[0.52,1.472,-0.504],[0.52,1.488,-0.537],[0.52,1.432,-0.544],[0.52,1.536,-0.54],[0.52,1.54,-0.558],[0.52,1.58,-0.572],[0.52,1.552,-0.564],[0.52,1.56,-0.564],[0.52,1.6,-0.579],[0.72,1.58,-0.587],[0.52,1.652,-0.603]];
const KD_CE_W=new Map();
function kdCiftModel(tier){
 const t=kdKosYol(tier)?tier:Math.max(0,Math.min(KD_GEAR_TIERS-1,tier|0));if(KD_CE_W.has(t))return KD_CE_W.get(t);KD_CE_W.set(t,null);
 kdLoadAsset(kdKosYol(t)||'assets/silah/war_c'+t+'.glb',{profile:'static'}).then(g=>{const inner=new THREE.Group(),m=KD_CE_META[t]||KD_CE_META[0];inner.name='kd_silah_cift'+t;inner.add(g.scene);
  inner.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.material=reg(o.material.clone());o.material.side=THREE.DoubleSide}});
  inner.userData={axis:new THREE.Vector3(0,1,0),len:m[1]-m[2],bladeStart:m[0],bladeEnd:m[1],arka:m[2]};KD_CE_W.set(t,inner);if(me)updWeapon();
  if(typeof preview!=='undefined'&&preview?.kdCiftBekle){preview.kdPortraitKey='';kdSyncPortraitWeapon(preview,'war');previewDirty=true}
 }).catch(e=>{KD_CE_W.delete(t);console.warn('Çift el silah',t,e)});return null;
}
const kdCiftKey=it=>'cift_'+(it.tier|0)+'_'+(it.plus|0)+(kdCiftModel(it.tier)?'':'~');
function kdCiftBirak(a){const r=a?.kdCe;if(!r)return;kdRigUndo(a.kdCiftLayer);if(typeof kdForgeGlowDrop==='function')kdForgeGlowDrop(r.h);kdUnbindWeaponSocket(a,r.h);r.h.traverse(o=>{if(o.userData.kdCeOwn)o.material.dispose()});a.kdCe=null;if(a.an)a.an.kdCift=false;kdCiftYumruk(a.obj,false);if(a.kdIronGrip)kdSetWarriorGrip(a.obj,false)}
function kdCiftTak(a,it){
 kdCiftBirak(a);const model=it&&kdCiftModel(it.tier),hand=kdRigBone(a.obj,'RightHand');if(!model||!hand||!a.an?.c?.acts?.kd_ce_idle)return null;
 const h=new THREE.Group(),inner=model.clone(true),u=model.userData;inner.userData={...u};h.name='kd_cift_el';h.add(inner);
 for(const [ad,y] of [['GripRight',0],['GripLeft',-KD_CE.aralik],['BladeBase',u.bladeStart],['BladeTip',u.bladeEnd],['WeaponHead',(u.bladeStart+u.bladeEnd)/2],['RearCap',u.arka]]){const n=new THREE.Object3D();n.name=ad;n.position.y=y;h.add(n)}
 h.scale.setScalar(KCH_S/Math.max(1e-5,hand.getWorldScale(new THREE.Vector3()).x));h.position.copy(KD_GRIP_POS);h.quaternion.copy(KD_GRIP_ROT);
 h.userData={bladeAxis:new THREE.Vector3(0,1,0),bladeStart:u.bladeStart,bladeEnd:u.bladeEnd,kdWeaponScale:1,kdCalibratedGrip:true,kdCiftEl:true,gripRest:h.quaternion.clone()};
 inner.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.userData.kdCeOwn=true;if(typeof kdPlusMalzeme==='function')kdPlusMalzeme(o.material,it.plus|0)}});
 kdBindWeaponSocket(a,h,'Right','sword');const E=kdCeKollar(a.obj);a.kdCe={h,E,w:0,e:null,k:0,yuk:0,it};a.an.kdCift=true;
 if(a.kdIronGrip)kdSetWarriorGrip(a.obj,true);kdCiftYumruk(a.obj,true);return h;
}
// Sol yumruk: parmak kemiği olmayan elin kapanışı, sağ elin ölçülmüş kıvrımının aynasıdır; ikinci biçim hedefi olarak eklenir.
function kdCiftYumrukKur(root){
 if(root.userData.kdSolYumruk)return;const hand=kdRigBone(root,'LeftHand');if(!hand||hand.children.some(b=>b.isBone))return;root.userData.kdSolYumruk=true;const S=KD_CE_SOL;
 root.traverse(o=>{
  if(!o.isSkinnedMesh||!o.userData.kdIronGrip||o.userData.kdSolGrip)return;const bi=o.skeleton.bones.indexOf(hand),g=o.geometry,m=g.morphAttributes.position;if(bi<0||m?.length!==1)return;
  const p=g.attributes.position,n=g.attributes.normal,js=g.attributes.skinIndex,ws=g.attributes.skinWeight,T=o.skeleton.boneInverses[bi].clone().multiply(o.bindMatrix),G_=T.clone().invert(),hn=new THREE.Matrix3().getNormalMatrix(T),bn=new THREE.Matrix3().getNormalMatrix(G_),dp=new Float32Array(p.count*3),dn=g.morphAttributes.normal?new Float32Array(p.count*3):null,v0=new THREE.Vector3(),l=new THREE.Vector3(),v=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3();
  for(let i=0;i<p.count;i++){let w=0;for(let k=0;k<4;k++)if(js.getComponent(i,k)===bi)w+=ws.getComponent(i,k);if(w<=.55)continue;
   v0.fromBufferAttribute(p,i);l.copy(v0).applyMatrix4(T).sub(S.origin);const s=l.dot(S.axis),t=l.dot(S.across),z=l.dot(S.normal),ac=Math.max(0,Math.min(2.65,(t-KD_GRIP_T)/KD_GRIP_R)),f=Math.max(0,Math.min(1,(3.9-s)/1.5))*Math.max(0,Math.min(1,(w-.55)/.35));if(ac<1e-6||f<1e-6)continue;
   const r=Math.max(.65,KD_GRIP_R+z);v.copy(l).addScaledVector(S.across,(KD_GRIP_T+r*Math.sin(ac)-t)*f).addScaledVector(S.normal,(-KD_GRIP_R+r*Math.cos(ac)-z)*f).add(S.origin).applyMatrix4(G_).sub(v0).toArray(dp,i*3);
   if(dn){a.fromBufferAttribute(n,i);b.copy(a).applyMatrix3(hn).normalize().applyAxisAngle(S.axis,-ac*f).applyMatrix3(bn).normalize().sub(a).toArray(dn,i*3)}}
  const y=g.clone();y.morphTargetsRelative=true;y.morphAttributes.position=[...m,new THREE.BufferAttribute(dp,3)];if(dn)y.morphAttributes.normal=[...g.morphAttributes.normal,new THREE.BufferAttribute(dn,3)];const once=o.morphTargetInfluences?.slice()||[0];o.geometry=y;o.updateMorphTargets();o.morphTargetInfluences[0]=once[0]||0;o.morphTargetInfluences[1]=0;o.userData.kdSolGrip=true});
}
function kdCiftYumruk(root,ac){if(ac)kdCiftYumrukKur(root);root.traverse(o=>{if(o.morphTargetInfluences?.length>1&&(o.userData.kdIronGrip||o.userData.kdSolGrip))o.morphTargetInfluences[1]=ac?1:0})}
{const o=updWeapon;updWeapon=function(){
 const it=P.eq?.silah;if(P.cls!=='war'||!me?.meshy||!kdCiftEl(it)){if(me?.kdCe){kdCiftBirak(me);wHold=null;wKey='';if(ATK.actor===me)ATK.on=false}return o()}
 const key=kdCiftKey(it);if(wKey===key)return;wKey=key;if(typeof auraWeapon!=='undefined'&&auraWeapon&&auraWeapon===wHold)kdClearWeaponAura();if(ATK.actor===me)ATK.on=false;
 if(me.kdOlta)kdOltaSok(me);if(wHold&&!me.kdCe){kdUnbindWeaponSocket(me,wHold);if(me.kdIronGrip)kdSetWarriorGrip(me.obj,false)}wHold=kdCiftTak(me,it)}}
{const o=kdReleasePlayerWeapons;kdReleasePlayerWeapons=function(a){kdCiftBirak(a);return o(a)}}
// Motor "idle", "run", "hit" demeye devam eder; silah çift else klibin çift el hâli oynar.
const KD_CE_CEVIR={idle:'kd_ce_idle',kd_guard_idle:'kd_ce_guard',kd_select_idle:'kd_ce_select',walk:'kd_ce_walk',run:'kd_ce_run'};
{const o=playerModelAnim;playerModelAnim=function(ch,g){const an=o(ch,g);if(!ch.acts.kd_ce_idle)return an;an.kdCift=false;
 const eski=an.kdResolveLoop,cev=n=>an.kdCift&&KD_CE_CEVIR[n]||eski?.(n)||n,lp=an.loop.bind(an),on=an.once.bind(an);an.kdResolveLoop=cev;
 an.loop=(n,ts,dt)=>{const y=cev(n);if(an.kdCift&&an.lock<=0&&/^kd_ce_(idle|guard)$/.test(y)){const c=an.cur?.getClip(),u=c?.userData;if(u?.kdSon&&u.kdCift&&an.cur.time<c.duration-.02)return;if(u?.kdCift&&Number.isInteger(u.kdVurus)){an._go(an.c.acts['kd_ce_son'+u.kdVurus],true,.09,1);return}}return lp(y,ts,dt)};
 an.once=(n,ts,f)=>on(an.kdCift&&n==='hit'?'kd_ce_hit':n,ts,f);return an}}
// Yükseltme ışığı ağzın kendi oymalarını izler: enerji haritası parlar, +5'ten sonra dalga akar, +6'dan sonra kenar ışır.
const KD_CE_ENER=[0xcfd6da,0xd8c8a8,0xffc070,0x6fb8ff,0x58d8d0,0xff4a30,0x6a8cff,0x48e0ff,0xffc850,0xff7a28,0xa8e4ff,0x58f0c8,0xff3020,0xffa030];
{const o=kdGearLook;kdGearLook=function(root,plus,armor=false){let t=-1;root?.traverse?.(q=>{const m=/^kd_silah_cift(\d+)$/.exec(q.name);if(m)t=+m[1]});if(t<0)return o(root,plus,armor);
 const p=Math.max(0,Math.min(9,plus|0)),L=[];root.traverse(q=>{if(q.isMesh&&q.material?.isMeshStandardMaterial&&!q.material.transparent){kdNinSetMalz(q.material,t,'cift');q.material.userData.kdSet.kdSe.value.setHex(KD_CE_ENER[t]);L.push(q.material)}});
 o(root,plus,armor);for(const m of L){const g=m.userData.kdGear,u=m.userData.kdSet;if(g){g.kdSat.value=.96+.018*p;g.kdGain.value=.94+.014*p;g.kdRough.value=1.10-.028*p;g.kdRim.value=0;g.kdFlow.value=0;g.kdVein.value=0;g.kdMetal.value=0}
  m.envMapIntensity=(m.userData.kdEnv??1)*(1.12+.05*p);u.kdSb.value=Math.max(KD_NIN_ISIK.baz[p],t>=9?.56:t>=5?.42:0);u.kdSd.value=KD_NIN_ISIK.dal[p];u.kdSk.value=KD_NIN_ISIK.kenar[p];if(m.emissiveMap){m.emissive.setHex(0xffffff);m.emissiveIntensity=1}}}}
/* Karede: sap iki avucun arasından geçen doğrudur. Arazi yükselirse silah kalkar ve sol el yeniden çözülür. */
function kdCiftPoz(a,dt,binekte){
 const r=a.kdCe;if(!r?.h.parent)return;const c=a.an?.cur,cl=c?.getClip(),u=cl?.userData,ac=!binekte&&!dead&&u?.kdCift;r.w+=((ac?1:0)-r.w)*(1-Math.exp(-Math.max(.001,dt)*26));if(ac&&r.w>.985)r.w=1;if(!ac&&r.w<.01)r.w=0;
 r.h.position.copy(KD_GRIP_POS);r.h.quaternion.copy(KD_GRIP_ROT);if(!r.w){r.e=null;return}
 const layer=kdRigLayer(a,'kdCiftLayer'),q=kdRigQuat,p=kdRigPoint,set=(b,v)=>{kdRigSave(layer,b);kdRigSetWorld(b,v)},L=r.E[0],R_=r.E[1],s=L.hand.getWorldScale(new THREE.Vector3()).x;
 const avuc=e=>p(e.hand).add(KD_CE_EL[e.i].pos.clone().multiplyScalar(s).applyQuaternion(q(e.hand))),sag=avuc(R_),sol=avuc(L),yR=KD_GRIP_AXIS.clone().applyQuaternion(q(R_.hand)),y=sag.clone().sub(sol),ar=y.length();
 y.divideScalar(Math.max(1e-5,ar));if(ar<.12||!Number.isFinite(ar))y.copy(yR);if(r.w<1)y.lerp(yR,1-r.w).normalize();
 // Destek eli serbestken silahın yönünü yalnız sağ avuç taşır.
 const SL=ac?u.kdSol:null;let serb=0;if(SL){const f=Math.max(0,Math.min(1,c.time/cl.duration))*(SL.length/4-1),i=Math.min(SL.length/4-2,Math.floor(f)),v=f-i,yl=new THREE.Vector3().fromArray(SL,i*4+1).lerp(new THREE.Vector3().fromArray(SL,i*4+5),v).normalize().applyQuaternion(q(R_.hand));serb=SL[i*4]*(1-v)+SL[i*4+4]*v;if(serb>0){const g=kdCeYum(serb*6)*r.w;y.lerp(yl,g).normalize()}}
 // Kenar yönü ve sapın elde kayması klipten okunur, geçişlerde yumuşar.
 const rq=q(a.obj),rt=rq.clone().invert(),T=ac?u.kdSap:null,ye=y.clone().applyQuaternion(rt);let e=r.e||(r.e=new THREE.Vector3(0,-1,0)),k=0;
 if(T){const f=Math.max(0,Math.min(1,c.time/cl.duration))*(T.length/4-1),i=Math.min(T.length/4-2,Math.floor(f)),v=f-i,h=new THREE.Vector3().fromArray(T,i*4).lerp(new THREE.Vector3().fromArray(T,i*4+4),v);k=T[i*4+3]*(1-v)+T[i*4+7]*v;h.addScaledVector(ye,-h.dot(ye)).normalize();e.addScaledVector(ye,-e.dot(ye));if(e.lengthSq()<1e-4)e.copy(h);e.normalize();const aci=Math.atan2(ye.dot(e.clone().cross(h)),e.dot(h));e.applyAxisAngle(ye,aci*(1-Math.exp(-Math.max(.001,dt)*30)))}
 e.addScaledVector(ye,-e.dot(ye));if(e.lengthSq()<1e-4)e.set(1,0,0).addScaledVector(ye,-ye.x);e.normalize();r.k+=(k*r.w-r.k)*(1-Math.exp(-Math.max(.001,dt)*24));
 // Toprak payı: ağzın ucu ve ortası arazinin üstünde kalır.
 let kalk=0;const B=r.h.userData,yer=/_(atk4|yaran|muhur)$/.test(cl?.name||'')?-.10:.04;if(typeof gY==='function'&&!a.kdPortrait)for(const d of [B.bladeEnd,(B.bladeStart+B.bladeEnd)/2]){const D_=(d+r.k)*KCH_S,w=sag.clone().addScaledVector(y,D_),g=gY(w.x,w.z)+yer;if(Number.isFinite(g)&&g>w.y)kalk=Math.max(kalk,Math.asin(Math.min(.6,(g-w.y)/D_)))}
 r.yuk+=(Math.min(.42,kalk)-r.yuk)*(1-Math.exp(-Math.max(.001,dt)*(kalk>r.yuk?40:9)));
 if(r.yuk>.004){const x=y.clone().cross(new THREE.Vector3(0,1,0));if(x.lengthSq()>1e-4){y.applyAxisAngle(x.normalize(),r.yuk);const n=sag.clone().addScaledVector(y,-ar).lerp(sol,Math.min(1,serb*1.5)),pole=p(L.elbow).sub(p(L.arm).add(p(L.hand)).multiplyScalar(.5));if(pole.lengthSq()>1e-6){L.rel??=q(L.elbow).invert().multiply(q(L.hand));const hq=q(L.hand),fq=y.clone();kdSolveTwoBone(L.arm,L.elbow,L.hand,n.clone().sub(KD_CE_EL[0].pos.clone().multiplyScalar(s).applyQuaternion(hq)),pole.normalize(),set);set(L.hand,hq)}}}
 const X=e.clone().applyQuaternion(rq);X.addScaledVector(y,-X.dot(y)).normalize();const hq=q(R_.hand).invert();
 r.h.quaternion.copy(hq).multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,y,X.clone().cross(y))));
 r.h.position.copy(R_.hand.worldToLocal(sag.addScaledVector(y,r.k*KCH_S)));r.h.updateMatrixWorld(true);
}
{const o=kdWeaponRigAfterPose;kdWeaponRigAfterPose=function(a,dt,m){
 if(!a?.kdCe)return o(a,dt,m);const cl=a.an?.cur?.getClip();if(m||!cl?.userData?.kdCift){a.kdCe.h.position.copy(KD_GRIP_POS);a.kdCe.h.quaternion.copy(KD_GRIP_ROT);o(a,dt,m)}kdCiftPoz(a,dt,m)}}
{const o=kdWeaponRigRestore;kdWeaponRigRestore=function(a){kdRigUndo(a?.kdCiftLayer);return o(a)}}
// Geliştirme: çift el silahı kuşan.
window.__cift=(tier=0,plus=0)=>{const it=makeItem('silah',KD_TIER_LV[tier],0,0);Object.assign(it,{tier,plus,gearClass:'war',yay:1});P.lvl=Math.max(P.lvl,KD_TIER_LV[tier]);P.eq.silah=it;calc();updWeapon();return !!me.kdCe};
window.__ciftOlc=()=>{const r=me.kdCe;if(!r)return null;const s=r.E[0].hand.getWorldScale(new THREE.Vector3()).x,y=new THREE.Vector3(0,1,0).applyQuaternion(kdRigQuat(r.h)),o=kdRigPoint(r.h),f=i=>{const e=r.E[i],w=kdRigPoint(e.hand).add(KD_CE_EL[i].pos.clone().multiplyScalar(s).applyQuaternion(kdRigQuat(e.hand))).sub(o);return +(w.addScaledVector(y,-w.dot(y)).length()*100).toFixed(2)};const u=r.h.localToWorld(new THREE.Vector3(0,r.h.userData.bladeEnd,0));return {sol:f(0),sag:f(1),uc:+(u.y-gY(u.x,u.z)).toFixed(2),w:r.w,klip:me.an.cur?.getClip().name}};
