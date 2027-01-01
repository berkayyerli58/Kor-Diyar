/* =================== NİNJA: çift hançer ve yay ===================
   Tek beden, iki silah: hangi hareketin oynayacağını eldeki silah belirler (hançer d, yay b, boş e).
   Eller, bilekler ve parmaklar kliplere işlenir; karede ters kinematik çözülmez. */
const KD_NIN={hancer:{iv:.44,hit:.42,range:0,dmg:.717},yay:{iv:.75,hit:.62,range:18,dmg:1.30}};
const kdNinYay=it=>!!(it===undefined?P.eq?.silah:it)?.yay;
Object.defineProperty(WPN_ARCH,'nin',{enumerable:true,get:()=>kdNinYay()?KD_NIN.yay:KD_NIN.hancer});
{const o=isRanged;isRanged=()=>P.cls==='nin'?kdNinYay():o()}
// Kor Taşının katı sınırına silah payı ekle. Ekrandaki seçme kutusu fiziksel yarıçap değildir.
function kdNinTasMenzil(e){
 const r=e.obj?.userData?.r;
 return Number.isFinite(r)&&r>0?kdKorSolid(e)+.76:3.88+(mount?.9:0)
}
{const o=atkRange;atkRange=e=>P.cls!=='nin'?o(e):kdNinYay()?KD_NIN.yay.range+(mount?.9:0):e?.kind==='stone'?kdNinTasMenzil(e):1.05+(e?kdBodyRadius(e):.82)+(mount?.9:0);pReach=atkRange}

/* ---- hareket tablosu ----
   Kare: zaman | sağ el (dışa, yukarı, ileri) | sağ ağız yönü | sol el | sol ağız yönü | eğilme dönme çökme yatma sıçrama adım | gövde dönüşü | takla
   Eller omza göre metre; yaylı karelerde sol "ağız" yayın alt ucunu gösterir. */
/* ---- savaş duruşu ----
   Ölçüler santimetre ve derece. Yönetici "Ninja pozu" panelinden değiştirilir; bütün Ninja klipleri bu tablodan üretilir. */
const KD_NIN_ORTAK={bas:0,cene:0,bilR:0,bilL:0,rxR:0,ryR:0,rzR:0,rxL:0,ryL:0,rzL:0,pxR:0,pyR:0,pzR:0,pxL:0,pyL:0,pzL:0,boy:100,nefes:100,kalca:0,yan:0,yatik:0};
// u: silahsız dik duruş · r: hançerler elde, rahat bekleme · d: hançerli savaş duruşu · b: yay
const KD_NIN_DURUS=Object.freeze({
 u:{...KD_NIN_ORTAK,acik:33,onArka:10,onAyak:11,arkaAyak:20,diz:10,agirlik:52,egim:5,don:-6,yan:1.2,yatik:1.4,yanR:19,onR:-2,dirR:24,yanL:19,onL:1,dirL:25},
 r:{...KD_NIN_ORTAK,acik:42,onArka:28,onAyak:10,arkaAyak:38,diz:23,agirlik:51,egim:6,don:-24,cene:2,yan:1.0,yatik:1.0,yanR:27,onR:-30,dirR:22,yanL:24,onL:16,dirL:20},
 d:{...KD_NIN_ORTAK,acik:50,onArka:38,onAyak:8,arkaAyak:44,diz:35,agirlik:53,egim:9,don:-28,cene:4,yan:1.0,yatik:1.0,yanR:31,onR:-32,dirR:28,yanL:28,onL:22,dirL:26,ryR:50,ryL:-50},
 b:{...KD_NIN_ORTAK,acik:36,onArka:18,onAyak:8,arkaAyak:28,diz:15,agirlik:52,egim:6,don:-16,cene:2,yan:1.0,yatik:1.2,yanR:20,onR:-6,dirR:22,yanL:9,onL:19,dirL:31}});
// Natural Ninja torso lean: avoid a 46-degree forward fold when sprinting with daggers.
// Keep the idle, arm, wrist and dagger grip paths independent of this correction.
function kdNinLocomotionLean(run,dagger){return dagger?(run?.355:.215):run?.345:.150}
const KD_NIN_SINIR={yan:[-8,8],yatik:[-8,8],acik:[18,80],onArka:[0,70],onAyak:[-20,50],arkaAyak:[-10,70],diz:[5,75],kalca:[-12,12],agirlik:[30,70],egim:[-8,30],don:[-60,60],bas:[-45,45],cene:[-15,20],yanR:[5,70],onR:[-60,60],dirR:[4,110],bilR:[-40,40],yanL:[5,70],onL:[-60,60],dirL:[4,110],bilL:[-40,40],boy:[70,130],nefes:[0,250]};
for(const k of ['rx','ry','rz'])for(const s of 'RL')KD_NIN_SINIR[k+s]=[-90,90];for(const k of ['px','py','pz'])for(const s of 'RL')KD_NIN_SINIR[k+s]=[-8,8];
function kdNinDurusOku(kay){const o={};for(const t in KD_NIN_DURUS){const d=kay?.[t],z=o[t]={...KD_NIN_DURUS[t]};for(const k in z){const v=Number(d?.[k]),[a,b]=KD_NIN_SINIR[k];if(d&&d[k]!=null&&Number.isFinite(v))z[k]=Math.max(a,Math.min(b,v))}}return o}
let KD_NIN_C=kdNinDurusOku(typeof ls==='function'?ls('kut_nin_poz4'):null);// 221: bıçak tutuşu ve duruşu yenilendi, eski kayıt okunmaz
// Ters tutuş (dışa, yukarı, ileri): iki uç da arkaya bakar. Sağ el kalçanın gerisinde, sol el önde; bekleme ve savaş aynı çizgide.
const KD_NIN_AGIZ={R:[.20,-.28,-.94],L:[.24,-.54,-.81]},KD_NIN_AGIZ_R={R:[.18,-.30,-.94],L:[.22,-.55,-.805]};
// Sap avuçta çapraz durur: ağız, parmak köklerine dik çizgiden parmak uçlarına doğru bu kadar yatar.
const KD_NIN_SAP=.62,KD_NIN_SAP_T=.30;// düz ve ters tutuş
// Başparmağın üç boğumu (parmak yönü, avuç içi, serçeye doğru): kiriş eli ve sap kavrayan el
const KD_NIN_BAS=[[[.80,.62,.30],[.55,.62,.35],[-.12,.45,.90]],[[.80,.62,.30],[.55,.62,.35],[-.12,.45,.90]]];
// Hançer sapının avuçtaki yeri (parmak köklerine uzaklık, avuç içine derinlik): sap, kapanan parmakların içinde kalır
const KD_NIN_KAV=[.74,.28];
const KD_NIN_YAYON=[.87,-.48,-.10];// yayın alt ucu: bel altında, önde ve doğal çapraz taşıma
const KD_NIN_MOVES={
 // Yay: kalkar, ok alınır, kirişe oturur, yüzün yanına çekilir, bırakılır.
 // Dört atış: ölçülü, seri, yana açılarak ve tam çekişle. Kiriş eli çene hizasına gelir.
 b_atk1:{d:.92,hit:.57,yay:1,ok:[[.22,.57]],k:[
  [.13,.12,.18,-.20,.3,.5,.4, .06,-.16,.42,-.20,-.94,.10,.02,-.52,.05,0,0,.20,0,0],
  [.24,-.12,.10,.20,.1,-.9,.1, .04,-.02,.49,-.10,-.99,.04,.02,-.74,.055,0,0,.24,0,0],
  [.32,-.24,.08,.38,0,-1,0, .04,.08,.51,-.04,-1,0,.02,-.84,.06,0,0,.27,0,0],
  [.50,.14,.14,.14,0,-1,0, .05,.11,.515,0,-1,0,.0,-1.06,.07,0,0,.29,0,0],
  [.57,.15,.14,.12,0,-1,0, .05,.11,.515,0,-1,0,-.01,-1.08,.07,0,0,.29,0,0],
  [.64,.30,.10,-.04,.1,-.9,.1, .05,.10,.52,-.05,-.98,.10,.01,-1.04,.06,0,0,.28,0,0],
  [.76,.22,-.20,.02,.2,-.8,.3, .06,-.06,.46,-.25,-.90,.25,.02,-.66,.05,0,0,.22,0,0]]},
 b_atk2:{d:.80,hit:.48,yay:1,ok:[[.18,.48]],cek:[[.20,0],[.26,.04],[.42,.94],[.48,.96],[.50,0]],k:[
  [.11,.12,.16,-.18,.3,.5,.4, .06,-.08,.44,-.18,-.95,.08,.05,-.60,.09,.02,0,.24,0,0],
  [.19,-.14,.08,.24,.1,-.9,.1, .05,.03,.50,-.08,-.99,.03,.05,-.80,.10,.02,0,.27,0,0],
  [.26,-.24,.07,.38,0,-1,0, .04,.08,.515,-.03,-1,0,.05,-.88,.11,.02,0,.29,0,0],
  [.42,.13,.13,.15,0,-1,0, .05,.10,.52,0,-1,0,.04,-1.02,.12,.03,0,.31,0,0],
  [.48,.14,.13,.13,0,-1,0, .05,.10,.52,0,-1,0,.03,-1.04,.12,.03,0,.31,0,0],
  [.55,.32,.08,-.05,.1,-.9,.1, .05,.09,.525,-.05,-.98,.10,.05,-1.0,.10,.02,0,.30,0,0],
  [.66,.22,-.18,.04,.2,-.8,.3, .06,-.05,.47,-.22,-.92,.22,.05,-.66,.08,0,0,.25,0,0]]},
 b_atk3:{d:.90,hit:.55,yay:1,ok:[[.22,.55]],cek:[[.24,0],[.31,.04],[.49,1],[.55,1.02],[.57,0]],k:[
  [.13,.14,.16,-.22,.3,.5,.4, .10,-.14,.40,-.18,-.95,.12,-.04,-.40,.07,-.07,.012,.04,0,0],
  [.23,-.10,.10,.18,.1,-.9,.1, .07,.0,.48,-.10,-.99,.05,-.03,-.70,.11,-.10,0,-.10,0,0],
  [.31,-.23,.08,.37,0,-1,0, .05,.08,.51,-.04,-1,0,-.01,-.86,.13,-.11,0,-.18,0,0],
  [.49,.14,.14,.14,0,-1,0, .05,.11,.515,0,-1,0,.01,-1.02,.14,-.11,0,-.20,0,0],
  [.55,.15,.14,.12,0,-1,0, .05,.11,.515,0,-1,0,.0,-1.04,.14,-.11,0,-.20,0,0],
  [.62,.32,.08,-.06,.1,-.9,.1, .05,.10,.52,-.05,-.98,.10,.02,-1.0,.12,-.09,0,-.17,0,0],
  [.75,.22,-.20,.02,.2,-.8,.3, .06,-.07,.46,-.25,-.90,.25,.02,-.60,.09,-.03,.010,.06,0,0]]},
 b_atk4:{d:1.10,hit:.72,yay:1,ok:[[.24,.72]],cek:[[.26,0],[.34,.04],[.56,1.04],[.72,1.13],[.74,0]],k:[
  [.14,.12,.20,-.22,.3,.5,.4, .06,-.18,.42,-.20,-.94,.10,.05,-.46,.09,0,0,.24,0,0],
  [.25,-.12,.10,.20,.1,-.9,.1, .04,-.02,.49,-.10,-.99,.04,.03,-.74,.12,0,0,.32,0,0],
  [.34,-.24,.08,.38,0,-1,0, .04,.08,.515,-.04,-1,0,.0,-.90,.14,0,0,.38,0,0],
  [.56,.17,.14,.11,0,-1,0, .05,.12,.525,0,-1,0,-.05,-1.12,.16,0,0,.42,0,0],
  [.72,.19,.14,.07,0,-1,0, .05,.12,.53,0,-1,0,-.07,-1.15,.17,0,0,.43,0,0],
  [.80,.40,.08,-.14,.3,-.8,.0, .05,.10,.54,-.05,-.98,.12,.06,-1.06,.13,0,0,.40,0,0],
  [.95,.26,-.18,-.02,.2,-.8,.3, .06,-.04,.48,-.25,-.90,.25,.04,-.70,.09,0,0,.30,0,0]]}
};
const KD_NIN_CEK=[[.24,.0],[.32,.04],[.50,1],[.57,1],[.595,0]];// kiriş: zaman, çekiş
function kdNinKare(m,t,rest){
 const K=[[0,...rest],...m.k,[m.d,...rest]];const son=m.k[m.k.length-1];K[K.length-1][19]=Math.abs(son[19])>3?Math.sign(son[19])*Math.round(Math.abs(son[19])/6.2832)*6.2832:rest[18];K[K.length-1][20]=Math.abs(son[20])>3?Math.sign(son[20])*6.2832:0;
 let i=1;while(i<K.length-1&&K[i][0]<t)i++;const a=K[i-1],b=K[i],h=b[0]-a[0],u=Math.max(0,Math.min(1,(t-a[0])/h)),p=K[i-2]||a,n=K[i+1]||b,o=[];
 for(let j=1;j<21;j++){ // tekdüze Hermite: kareler arasında durmadan akar, taşma yapmaz
  const s=(b[j]-a[j])/h,s0=i>1?(a[j]-p[j])/(a[0]-p[0]):0,s1=i<K.length-1?(n[j]-b[j])/(n[0]-b[0]):0,m0=i>1&&s*s0>0?2*s*s0/(s+s0):0,m1=i<K.length-1&&s*s1>0?2*s*s1/(s+s1):0,u2=u*u,u3=u2*u;
  o.push((2*u3-3*u2+1)*a[j]+(u3-2*u2+u)*h*m0+(3*u2-2*u3)*b[j]+(u3-u2)*h*m1)}
 return o;
}
// El çerçevesi: parmak kökleri çizgisi (serçeye doğru), parmak yönü ve avuç içi. Sağ ve sol ayna simetriktir.
function kdNinEl(root,side){
 const b=n=>kdRigBone(root,side+n),hand=b('Hand'),ix=b('HandIndex1'),pk=b('HandPinky1');if(!hand||!ix||!pk)return null;
 const along=new THREE.Vector3(0,1,0),across=pk.position.clone().sub(ix.position);across.addScaledVector(along,-across.dot(along)).normalize();
 const s=side==='Left'?1:-1,palm=across.clone().cross(along).multiplyScalar(s).normalize(),fr=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across,along,across.clone().cross(along))).invert(),fingers=[];
 for(const f of ['Index','Middle','Ring','Pinky'])for(let i=1;i<=3;i++)fingers.push({b:b('Hand'+f+i),i,f});
 return {side,s,upper:b('Arm'),elbow:b('ForeArm'),hand,clav:b('Shoulder'),along,across,palm,fr,fingers:fingers.filter(f=>f.b),thumb:[1,2,3].map(i=>b('HandThumb'+i)).filter(Boolean),grip:(()=>{const m=b('HandMiddle1')?.position||ix.position,L=m.length();return along.clone().multiplyScalar(m.dot(along)*1.02).addScaledVector(across,(ix.position.dot(across)+pk.position.dot(across))/2).addScaledVector(palm,L*.27)})()};
}
let KD_NIN_SON=null;// son üretimin girdisi: poz paneli klipleri yeniden üretir
/* Silahı tutan el. Bilek anatomik sınırda kalır: ön kol en çok ±80° döner, bilek en çok 29° yana kırılır;
   silahın yönü bu sınırlar içinde istenene yaklaşır. Dönüş önceki kareye göre açılır, ±180°'de ters dönmez. */
function kdNinTut(e,yon,{q,p,set},bilek=0){
 const on=p(e.hand).sub(p(e.elbow)).normalize(),dog=q(e.elbow).multiply(e.rel),a0=e.across.clone().applyQuaternion(dog);a0.addScaledVector(on,-a0.dot(on)).normalize();
 const y=yon.clone().normalize(),d=Math.max(-.48,Math.min(.48,y.dot(on))),w=y.addScaledVector(on,-y.dot(on));let tw=e.tw||0;
 if(w.lengthSq()>.02){w.normalize();tw=Math.atan2(on.dot(a0.clone().cross(w)),a0.dot(w));if(e.tw!==undefined){while(tw-e.tw>Math.PI)tw-=2*Math.PI;while(tw-e.tw<-Math.PI)tw+=2*Math.PI}}
 tw=Math.max(-1.4,Math.min(1.4,tw));if(e.tw!==undefined)tw=e.tw+Math.max(-.20,Math.min(.20,tw-e.tw));e.tw=tw;const Q=new THREE.Quaternion().setFromAxisAngle(on,tw),a=a0.applyQuaternion(Q),k=Math.asin(d),A=a.clone().multiplyScalar(Math.cos(k)).addScaledVector(on,Math.sin(k)),al=on.clone().multiplyScalar(Math.cos(k)).addScaledVector(a,-Math.sin(k));
 const h=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(A,al,A.clone().cross(al))).multiply(e.fr);if(bilek)h.premultiply(new THREE.Quaternion().setFromAxisAngle(A,bilek));
 set(e.elbow,new THREE.Quaternion().setFromAxisAngle(on,tw*.62).multiply(q(e.elbow)));set(e.hand,h);
}
/* Hançer tutuşu. Ön kol en çok ±80° döner, bilek düz tutuşta en çok 29°, ters tutuşta en çok 14° kırılır;
   kalan yön sapın avuçtaki çapraz duruşundan gelir. Ters tutuşta bilek payı yalnız geniş savuruşta açılır (ist), duruşta dar kalır. */
function kdNinTutDuz(e,yon,{q,p,set},ters=false){
 const on=p(e.hand).sub(p(e.elbow)).normalize(),dog=q(e.elbow).multiply(e.rel),a0=e.across.clone().multiplyScalar(ters?1:-1).applyQuaternion(dog),bk=d=>ters?.34+.215*Math.max(0,Math.min(1,(Math.abs(Math.asin(d)-KD_NIN_SAP_T)-.56)/.05)):.50;a0.addScaledVector(on,-a0.dot(on)).normalize();
 const y=yon.clone().normalize(),d=Math.max(-.30,Math.min(ters?.86:.90,y.dot(on))),w=y.addScaledVector(on,-y.dot(on));let tw=e.tw||0;
 if(w.lengthSq()>.02){w.normalize();tw=Math.atan2(on.dot(a0.clone().cross(w)),a0.dot(w));if(e.tw!==undefined){while(tw-e.tw>Math.PI)tw-=2*Math.PI;while(tw-e.tw<-Math.PI)tw+=2*Math.PI}}
 tw=Math.max(-1.4,Math.min(1.4,tw));if(e.tw!==undefined)tw=e.tw+Math.max(-.20,Math.min(.20,tw-e.tw));e.tw=tw;
 const a=a0.applyQuaternion(new THREE.Quaternion().setFromAxisAngle(on,tw)),k=Math.max(-bk(d),Math.min(bk(d),Math.asin(d)-(ters?KD_NIN_SAP_T:KD_NIN_SAP))),B=a.clone().multiplyScalar(Math.cos(k)).addScaledVector(on,Math.sin(k)),al=on.clone().multiplyScalar(Math.cos(k)).addScaledVector(a,-Math.sin(k)),A=ters?B:B.negate();
 set(e.elbow,new THREE.Quaternion().setFromAxisAngle(on,tw*.62).multiply(q(e.elbow)));set(e.hand,new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(A,al,A.clone().cross(al))).multiply(e.fr));
}
// Son temasın ardından pozu bir an tut. Klip süresi ve olay saatleri sabit kalır.
function kdNinSkillTime(m,t){
 if(!m.skill||m.devir)return t;
 const end=(m.hits?.at(-1)??m.hit)+(m.yay?.08:.02);
 if(t<=end||end>=m.d)return t;
 const u=(t-end)/(m.d-end);
 return t-(m.d-end)*.56*u*(1-u)*(1-u)
}
function kdNinClips(g,height,yalniz=false){
 KD_NIN_SON={g,height};
 const root=SkeletonUtils.clone(g.scene);root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(root,true),sc=height/(bb.max.y-bb.min.y);root.scale.multiplyScalar(sc);root.position.y=-bb.min.y*sc;root.updateMatrixWorld(true);
 const {V,q,p,rot,bone,set,pos,ik}=kdMageMath(root),H=bone('Hips'),S=bone('Spine'),M=bone('Spine1'),C=bone('Spine2'),N=bone('Neck'),F=bone('Head'),E=['Right','Left'].map(s=>kdNinEl(root,s));if(E.some(e=>!e)||!H||!C)return false;
 const legs=['Left','Right'].map((n,i)=>({sign:i?-1:1,a:bone(n+'UpLeg'),b:bone(n+'Leg'),c:bone(n+'Foot')}));
 const bones=[];root.traverse(b=>{if(b.isBone)bones.push(b)});const bind=bones.map(b=>({b,p:b.position.clone(),q:b.quaternion.clone()})),dizil=()=>{for(const r of bind){r.b.position.copy(r.p);r.b.quaternion.copy(r.q)}root.updateMatrixWorld(true)};
 for(const l of legs){l.foot=p(l.c);l.footQ=q(l.c)}const base=p(H),Bq=new Map([H,S,M,C,N,F].map(b=>[b,q(b)]));for(const e of E){e.wq=q(e.hand).multiply(q(e.elbow).invert());e.rel=q(e.elbow).invert().multiply(q(e.hand))}
 const mix=new THREE.AnimationMixer(root),find=n=>g.animations.find(a=>a.name===n);
 // Parmaklar: kapalı yumruk ya da kiriş çeken üç parmak.
 function parmak(e,k,kiris){
  const ax=e.across.clone().multiplyScalar(e.s);
  for(const f of e.fingers){const w=kiris?(f.f==='Pinky'?1:[0,.35,1.25,.75][f.i]/[0,1.32,1.50,.80][f.i]):1;set(f.b,new THREE.Quaternion().setFromAxisAngle(ax.clone().applyQuaternion(q(e.hand)),[0,1.32,1.50,.80][f.i]*k*w).multiply(q(f.b)))}
  if(e.thumb.length===3){const hq=q(e.hand);for(let i=0;i<3;i++){const b=e.thumb[i],from=V(0,1,0).applyQuaternion(q(b)),Z=KD_NIN_BAS[kiris?0:1],to=e.along.clone().multiplyScalar(Z[0][i]).addScaledVector(e.palm,Z[1][i]).addScaledVector(e.across,Z[2][i]).normalize().applyQuaternion(hq),d=new THREE.Quaternion().setFromUnitVectors(from,to).multiply(q(b));set(b,q(b).slerp(d,.85*k))}}
 }
 // Elin duruşu: silah ekseni parmak köklerinden geçer, bilek ön kolun devamında kalır; dönüşün yarısını ön kol taşır.
 function kavra(e,yon,k=1,kiris=false,ileri=null,bilek=0){kdNinTut(e,yon,{q,p,set},bilek);parmak(e,k,kiris)}
 const hancer=(e,yon,ters)=>{kdNinTutDuz(e,yon,{q,p,set},ters);parmak(e,1)};
 const el=(e,o)=>p(e.upper).add(V(e.s*o[0],o[1],o[2]).multiplyScalar(height/1.778)),yonu=(e,o)=>V(e.s*o[0],o[1],o[2]);
 function omuz(e,h){const c=(x,a,b)=>Math.max(a,Math.min(b,x));if(e.clav)set(e.clav,rot(0,-e.s*c((h[2]-.10)*.36,-.16,.18),e.s*c((h[1]+.24)*.30,-.04,.22)).multiply(q(e.clav)))}
 function kollar(k,yay,cek=false,bos=false,atis=false,ters=false){for(const e of E){if(atis&&e.s<0)continue;const i=e.s<0?0:6,h=k.slice(i,i+3),y=k.slice(i+3,i+6);omuz(e,h);const yuksek=h[1]>-.05;ik(e.upper,e.elbow,e.hand,el(e,h),V(e.s*(yay&&e.s<0?.9:.50),yuksek?-.25:-.22,-.80));
  if(bos){set(e.hand,q(e.elbow).multiply(e.rel));parmak(e,.17)}else if(yay&&e.s<0){if(cek)kavra(e,yonu(e,y),1,true);else{set(e.hand,q(e.elbow).multiply(e.rel));parmak(e,.30)}}else if(yay)kavra(e,yonu(e,y));else hancer(e,yonu(e,y),ters)}}
 function kaydet(name,dur,n,fn,data){
  const times=Array.from({length:n+1},(_,i)=>dur*i/n),D=bones.map(()=>[]),hp=[];for(const e of E)e.tw=undefined;for(let i=0;i<=n;i++){fn(times[i],i/n);hp.push(...H.position.toArray());for(let j=0;j<bones.length;j++){const x=bones[j].quaternion.toArray(),v=D[j],k=v.length;if(k&&x[0]*v[k-4]+x[1]*v[k-3]+x[2]*v[k-2]+x[3]*v[k-1]<0)for(let r=0;r<4;r++)x[r]*=-1;v.push(...x)}}
  // Döngü dikişinde kalça ve bilekler ilk örneğe tam dönsün.
  if(data?.kdBodyGait){for(const v of D)v.splice(-4,4,...v.slice(0,4));hp.splice(-3,3,...hp.slice(0,3))}
  const tracks=bones.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,D[i]));tracks.push(new THREE.VectorKeyframeTrack(H.name+'.position',times,hp));const c=new THREE.AnimationClip(name,dur,tracks);c.userData=data;const at=g.animations.findIndex(a=>a.name===name);if(at>=0)g.animations[at]=c;else g.animations.push(c);
 }
 // Ayaklar yerde sabit; çapraz ve geniş basar, dizler ayak ucunu izler, ağırlık merkezi dizleri kırarak iner.
 const DG=Math.PI/180,orta=(legs[0].foot.z+legs[1].foot.z)/2,olc=height/1.778;
 for(const l of legs){l.l1=p(l.a).distanceTo(p(l.b));l.l2=p(l.b).distanceTo(p(l.c));l.hip=p(l.a)}
 for(const e of E){e.U=p(e.upper).distanceTo(p(e.elbow))/olc;e.F=p(e.elbow).distanceTo(p(e.hand))/olc}
 const kolD=(e,c,k)=>{const a=c['yan'+k]*DG,b=c['on'+k]*DG,d=c['dir'+k]*DG,u=V(Math.sin(a)*Math.cos(b),-Math.cos(a)*Math.cos(b),Math.sin(b)),m=V(-.35,.15,1),n=m.addScaledVector(u,-m.dot(u)).normalize(),h=u.clone().multiplyScalar(e.U+e.F*Math.cos(d)).addScaledVector(n,e.F*Math.sin(d));return [h.x,h.y,h.z]};
 // Her duruşun ölçüleri bir kez çözülür: ayak yerleri, ön dizin açısından kalça alçalması, ellerin yeri.
 const durus=(tur,ucR,ucL)=>{const c=KD_NIN_C[tur],S0=c.onArka/114,yari=c.acik/200,l=legs[0],a=c.diz*DG,d2=l.l1*l.l1+l.l2*l.l2+2*l.l1*l.l2*Math.cos(a),dx=yari-Math.abs(l.hip.x-base.x),dz=.62*S0-.02,inis=Math.max(0,l.hip.y-l.foot.y-Math.sqrt(Math.max(.01,d2-dx*dx-dz*dz)))-c.kalca/100;
  return {tur,c,S0,yari,o:[...kolD(E[0],c,'R'),...ucR,...kolD(E[1],c,'L'),...ucL,c.egim*DG,c.don*DG,inis,0,0,S0,0,0]}};
 const SU=durus('u',[0,0,0],[0,0,0]),SD=durus('d',KD_NIN_AGIZ.R,KD_NIN_AGIZ.L),SR=durus('r',KD_NIN_AGIZ_R.R,KD_NIN_AGIZ_R.L),SY=durus('b',[0,0,0],KD_NIN_YAYON),Y0=SY.o;const guard=SD;let St=SD;
 function basis(o,yan=.0,w=1){
  const [lean,turn,drop,roll,hop,step,yaw,takla]=o.slice(12),c0=St.c,S0=St.S0,yt=c0.yatik*DG;
  pos(H,base.clone().add(V(yan+c0.yan/100,hop-drop,Math.max(0,lean)*.06+.05*step+(c0.agirlik-50)/100*S0*.7)));const t=(b,x,y,z)=>set(b,rot(x,y,z).multiply(Bq.get(b)));
  t(H,lean*.30,turn*.42,roll*.4+yt);t(S,lean*.55,turn*.60,roll*.6+yt*.2);t(M,lean*.80,turn*.82,roll*.8-yt*.4);t(C,lean,turn,roll-yt*.55);t(N,lean*.40,turn*.34+c0.bas*DG*.45,roll*.2);t(F,lean*.10+c0.cene*DG,turn*.06+c0.bas*DG,0);
  for(const l of legs){const on=l.sign>0?1:-1,f=l.foot.clone(),k=THREE.MathUtils.smoothstep(step*on,-Math.max(.03,S0*.65),Math.max(.03,S0*.65)),ac=(c0.arkaAyak+(c0.onAyak-c0.arkaAyak)*k)*DG;f.x=base.x+l.sign*(St.yari+(Math.abs(step)-S0)*.10);f.z=orta+on*step*(step*on>0?.62:.52);f.y+=hop*(l.sign<0?1.5:1.15);
   ik(l.a,l.b,l.c,f,V(l.sign*(Math.sin(ac)+.10),0,Math.cos(ac)));set(l.c,rot(0,l.sign*ac,0).multiply(l.footQ))}
  if(yaw||takla){const d=rot(0,yaw,0).multiply(rot(takla||0,0,0));set(H,d.multiply(q(H)))}
 }
 // Nefes göğüs ve omurgadan gelir; ağırlık iki ayak arasında yavaşça kayar, dizler buna uyar, tabanlar kıpırdamaz.
 const dur=(ad,S_,sure,derin,kadraj,show=false)=>kaydet(ad,sure,Math.ceil(sure*15),t=>{dizil();St=S_;const o=S_.o,yay=S_===SY,bos=S_===SU,A=S_.c.nefes/100*(bos?1.25:1),k=t/sure*Math.PI*2,nf=Math.sin(2*k),dn=Math.sin(k-.5)+.28*Math.sin(3*k+.8),y=o.slice();y[12]+=derin*.03;y[13]+=.022*dn*A;y[14]+=derin*.022+.004*A*Math.sin(k+1.1);if(kadraj)y[13]*=.75;
  for(const i of [1,7]){const g=i>6?.6:0;y[i]+=.006*A*Math.sin(2*k-.5-g);y[i-1]+=.004*A*Math.sin(2*k-.3);y[i+1]+=.008*A*Math.sin(k+.4+g)}
  if(show){
   const v=t/sure,beat=(start,peak,end)=>THREE.MathUtils.smoothstep(v,start,peak)*(1-THREE.MathUtils.smoothstep(v,peak,end));
   const e=yay?beat(.04,.53,.78):beat(.03,.32,.54),second=beat(.27,.53,.81);
   y[13]+=(yay?.12*e:.21*(e-second));
   if(bos){y[0]+=.04*e;y[1]+=.34*e;y[2]+=.21*e;y[7]+=.26*second;y[8]+=.21*second}
   else if(yay){y[7]+=.23*e;y[8]+=.16*e;y[1]+=.19*e;y[2]-=.07*e}
   else{y[1]+=.18*e;y[2]+=.20*e;y[7]+=.20*second;y[8]+=.16*second;y[3]+=.12*e;y[9]+=.12*second}

  }basis(y,(bos?.011:.016)*dn*A);
  set(M,rot(-.010*nf*A,0,0).multiply(q(M)));set(C,rot(-.020*nf*A,.010*dn*A,.006*dn*A).multiply(q(C)));set(N,rot(.018*nf*A,-.008*dn*A,0).multiply(q(N)));set(F,rot(.012*nf*A,.030*Math.sin(k+.6)*A,-.006*dn*A).multiply(q(F)));kollar(y,yay,false,bos,false,true)},{kdNaturalIdle:!show,kdShowcase:show,kdGaitVersion:2,kdFootContacts:find('idle')?.userData?.kdFootContacts,kdSoleEdges:find('idle')?.userData?.kdSoleEdges});
 for(const [m,S_] of [['unarmed',SU],['d',SD],['b',SY]]){if(yalniz&&yalniz!==S_.tur)continue;const B_=m==='d'&&!yalniz?SR:S_;dur('kd_nin_'+m+'_idle',B_,5.4,0);if(!yalniz){dur('kd_nin_'+m+'_guard',m==='d'?guard:S_,3.7,m==='unarmed'?0:1);dur('kd_nin_'+m+'_select',B_,5.8,0,true);dur('kd_nin_'+m+'_showcase',S_,2.8,0,true,true)}}
 if(yalniz){mix.stopAllAction();return true}
 // ---- kuşanma ve bırakma: iki duruş arasında; ayaklar sırayla kalkıp yeni yerine basar, sürünmez
 const al=S_=>{dizil();St=S_;basis(S_.o);kollar(S_.o,S_===SY,false,S_===SU,false,true);return {q:bones.map(b=>b.quaternion.clone()),h:p(H),l:legs.map(l=>({f:p(l.c),q:q(l.c),d:p(l.b).sub(p(l.a).add(p(l.c)).multiplyScalar(.5)).normalize()}))}};
 const kol=new Set();for(const e of E)e.clav.traverse(b=>kol.add(b));const yum=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};
 const gecis=(ad,S1,S2)=>{const A=al(S1),B=al(S2),T=.42;kaydet(ad,T,26,t=>{dizil();const u=t/T,g=yum(0,.92,u),e=yum(.08,1,u);bones.forEach((b,i)=>b.quaternion.copy(A.q[i]).slerp(B.q[i],kol.has(b)?e:g));root.updateMatrixWorld(true);pos(H,A.h.clone().lerp(B.h,g).add(V(0,-.012*Math.sin(Math.PI*g),0)));
  for(const x of E)set(x.elbow,new THREE.Quaternion().setFromAxisAngle(V(-1,0,0),.42*Math.sin(Math.PI*e)).multiply(q(x.elbow)));
  legs.forEach((l,i)=>{const w=i?yum(.42,.95,u):yum(.04,.58,u),a=A.l[i],b=B.l[i],f=a.f.clone().lerp(b.f,w);f.y+=.055*Math.sin(Math.PI*w);ik(l.a,l.b,l.c,f,a.d.clone().lerp(b.d,w));set(l.c,a.q.clone().slerp(b.q,w))})},{kdNinGecis:true})};
 gecis('kd_nin_d_equip',SU,SR);gecis('kd_nin_d_unequip',SR,SU);gecis('kd_nin_b_equip',SU,SY);gecis('kd_nin_b_unequip',SY,SU);gecis('kd_nin_b_d',SY,SR);gecis('kd_nin_d_b',SR,SY);
 // Taşıma pozu bir kere çözülür. Parmakları her kare tekrar kıvırma:
 // mixer sabit kanallara yeniden yazmadığında dönüşler birikiyordu.
 for(const m of ['walk','run'])for(const y of ['u','d','b']){
  const src=find(m);if(!src)return false;
  const run=m==='run',dagger=y==='d',T=src.duration,n=Math.ceil(T*90);
  dizil();
  const arms=E.map(e=>{
   const bow=y==='b'&&e.s>0,right=e.s<0;
   // Yay önde. Sol dirsek önde, sol uç geriye bakar. Sağ el kalçanın arkasında, uç daha yatay.
   const h=bow?[.036,run?-.32:-.36,.32]:
    dagger?[run?.19:.165,0,right?(run?-.145:-.16):(run?.18:.15)]:
    run?[.112,-.408,.235]:[.113,-.466,.064];
   // Ön kolu bilekten çekme. İki kemiğin uzunluğundan doğal dirsek açısını çöz.
   if(!bow){
    const U=e.U,F=e.F,angle=(dagger?(run?47:30):run?76:18)*DG;
    h[1]=-Math.sqrt(Math.max(.01,U*U+F*F+2*U*F*Math.cos(angle)-h[0]**2-h[2]**2))
   }
   ik(e.upper,e.elbow,e.hand,el(e,h),dagger?V(e.s*.34,-.20,-.92):V(e.s*.19,-.18,-.95));
   e.tw=undefined;
   if(bow)kavra(e,V(...KD_NIN_YAYON));
   else if(dagger)hancer(e,yonu(e,right?[.19,-.26,-.95]:[.28,-.52,-.81]),true);
   else{set(e.hand,q(e.elbow).multiply(e.rel));parmak(e,run?.35:.18)}
   const grip=[];e.hand.traverse(b=>{if(b.isBone)grip.push([b,b.quaternion.clone()])});
   return {e,bow,grip,upper:q(e.upper),fore:e.elbow.quaternion.clone(),clav:q(e.clav),hinge:p(e.elbow).sub(p(e.upper)).cross(p(e.hand).sub(p(e.elbow))).normalize().applyQuaternion(q(e.elbow).invert())}
  });
  dizil();
  const act=mix.clipAction(src);act.play();
  const HZ=t=>{mix.setTime(t);root.updateMatrixWorld(true)};
  let fa=0,fb=0;for(let i=0;i<48;i++){HZ(T*i/48);const z=p(legs[0].c).z-p(legs[1].c).z,a=i/48*2*Math.PI;fa+=z*Math.cos(a);fb+=z*Math.sin(a)}
  const evre=Math.atan2(fb,fa);
  kaydet('kd_nin_'+(y==='u'?'unarmed':y)+'_'+m,T,n,t=>{
   HZ(t);const k=t/T*Math.PI*2,phase=k-evre-.12,sol=Math.cos(phase);
   const ay=legs.map(l=>({f:p(l.c),q:q(l.c),d:p(l.b).sub(p(l.a).add(p(l.c)).multiplyScalar(.5))}));
   const hip=p(H);hip.x=base.x+(hip.x-base.x)*(dagger?.65:.86);
   hip.y-=dagger?(run?.003:.003):y==='b'?.012:0;pos(H,hip);
   // Belden omza gecikmeli dönüş. Başın yönü adımla savrulmaz.
   const yaw=(dagger?-.036:y==='b'?-.12:0);
   const twist=(dagger?(run?.165:.135):y==='b'?.14:run?.205:.163);
   const breath=Math.sin(2*k-.85)*(run?.028:.018);
   // Bu iskeletin dinlenme duruşu geriye yaslanır; yürüyüş önce onu dikleştirir, koşu öne atılır.
   const lean=kdNinLocomotionLean(run,dagger)+.009*Math.sin(2*k-.3);
   const roll=(run?.041:.052)*Math.sin(phase-.35);
   for(const [b,w] of [[S,.40],[M,.72],[C,1],[N,.36],[F,.10]])
    set(b,rot((lean+breath)*w,yaw*w+twist*w*Math.cos(phase+.24*(1-w)),-roll*w).multiply(Bq.get(b)));
   legs.forEach((l,i)=>{const a=ay[i];a.f.x+=l.sign*(dagger?-.004:-.009);
    const yon=a.d.lengthSq()>1e-5?a.d.normalize():V(0,0,1);yon.x+=l.sign*(dagger?.055:.04);
    ik(l.a,l.b,l.c,a.f,yon);set(l.c,rot(0,l.sign*(dagger?.042:.02),0).multiply(a.q))});
   for(const {e,bow,grip,upper,fore,clav,hinge} of arms){
    const o=e.s<0?sol:-sol,lag=-e.s*Math.cos(phase-.17);
    const swing=bow?.083:dagger?(run?.22:.155):run?.60:.315;
    const bend=bow?.018:dagger?(run?.08:.045):run?.14:.066;
    // Köprücük göğüsle birlikte ilerler, omuz adımın yükünü alır.
    const reach=(bow?.095:twist+.035)*Math.cos(phase-.08);
    set(e.clav,rot(breath,reach,-roll+e.s*.019*Math.sin(2*k-.42)).multiply(clav));
    set(e.upper,rot(-swing*o,reach*.25,-roll*.23-e.s*(bow?0:.022)*o).multiply(upper));
    e.elbow.quaternion.copy(fore).multiply(new THREE.Quaternion().setFromAxisAngle(hinge,-bend*lag));e.elbow.updateMatrixWorld(true);
    for(const [b,v] of grip)b.quaternion.copy(v);
   }
  },{...src.userData,kdUnarmed:y==='u'});act.stop();
 }
 // Kirişi tutan el: ok yatağının gerçek yeri yay elinden hesaplanır, parmak uçları oraya getirilir.
 const kir=1/(typeof KCH_S==='number'?KCH_S:1),cekT=(m,t)=>{const K=m.cek||KD_NIN_CEK;if(t<=K[0][0]||t>=K[K.length-1][0])return 0;let i=1;while(i<K.length-1&&K[i][0]<t)i++;const u=Math.max(0,Math.min(1,(t-K[i-1][0])/(K[i][0]-K[i-1][0])));return K[i-1][1]+(K[i][1]-K[i-1][1])*u*u*(3-2*u)};
 const tut=(m,t)=>{const K=m.cek||KD_NIN_CEK;let w=0;for(let i=1;i<K.length;i++){const a=K[i-1],b=K[i];if(b[1]>.02&&t>=a[0]-.07&&t<=b[0]+.001)w=Math.max(w,Math.min(1,(t-a[0]+.07)/.07))}if(w<=0)return;const e=E[0],y=E[1],yq=q(y.hand),X=y.along.clone().negate().applyQuaternion(yq),Yy=y.across.clone().negate().applyQuaternion(yq),n=y.hand.localToWorld(y.grip.clone()).addScaledVector(X,(.123+KD_NIN_CEKBOY*cekT(m,t))*kir).addScaledVector(Yy,.012*kir),uc=kdRigBone(root,'RightHandMiddle2')||e.hand,h0=p(e.hand);
  for(let i=0;i<3;i++){const d=n.clone().sub(p(uc)).multiplyScalar(w),hq=q(e.hand);ik(e.upper,e.elbow,e.hand,p(e.hand).add(d),V(-.62,.12,-.62));set(e.hand,hq);if(w<1)break}};
 const yumB=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
 // Yay kaldırılırken çekiş eli omuzun içinden geçmez. Bırakıştan sonra
 // eli fırlayan kirişe bağlamadan çeneden aşağı doğru indir.
 function kirisEli(m,t){
  const e=E[0],y=E[1],start=m.ok[0][0],u=yumB(t/start),v=yumB((t-m.hit)/(m.d-m.hit)),w=u*(1-v);
  const h=SY.o.slice(0,3);h[0]+=.09*w;h[1]+=.50*w;omuz(e,h);
  const Y=q(y.hand),tip=y.hand.localToWorld(y.grip.clone())
   .addScaledVector(y.along.clone().applyQuaternion(Y),-(.123+KD_NIN_CEKBOY*cekT(m,Math.min(t,m.hit)))*kir)
   .addScaledVector(y.across.clone().applyQuaternion(Y),-.012*kir);
  const hedef=tip.clone().add(V(-.035-.09*v,-.005,-.075-.16*v));
  const nock=tip.clone();
  const dest=el(e,SY.o).lerp(hedef,w);
  dest.x-=.13*Math.sin(w*Math.PI);
  ik(e.upper,e.elbow,e.hand,dest,V(-.58,-.22,-.82));
  set(e.hand,q(e.elbow).multiply(e.rel));parmak(e,.3+.7*w,true)
  const finger=bone('RightHandMiddle2');
  if(finger&&w>0)for(let j=0;j<3;j++){
   const adjust=nock.clone().sub(p(finger)).clampLength(0,.075).multiplyScalar(w*w);
   ik(e.upper,e.elbow,e.hand,p(e.hand).add(adjust),V(-.58,-.22,-.82));
   set(e.hand,q(e.elbow).multiply(e.rel))
  }
 }
 // ---- saldırı ve yetenek hareketleri
 for(const [ad,m] of Object.entries(KD_NIN_MOVES)){const S_=m.yay?SY:SD,r2=S_.o;
  kaydet((m.skill?'kd_wsk_nin_':'kd_nin_')+ad,m.d,Math.ceil(m.d*60),t=>{dizil();St=S_;const o=kdNinKare(m,kdNinSkillTime(m,t),r2);
   if(m.skill&&!m.devir){
    const peak=Math.sin(Math.PI*Math.min(1,t/m.hit))**2;
    if(!m.yay){o[0]+=.055*peak;o[6]+=.052*peak;o[13]-=.11*peak;o[14]+=.036*peak}
    else if(ad==='b_guclen'){o[1]+=.11*peak;o[7]+=.065*peak;o[15]-=.05*peak}
   }
   o[14]+=(m.yay?.035:.05)*Math.min(1,Math.min(t,m.d-t)/.12)*(1-Math.min(1,Math.max(0,o[16])/.05));if(m.yay&&m.skill){
    // Omuz çekişe karşı koyar. Her okta gövde kısa süre geri yaylanır.
    const pull=cekT(m,t),strong=ad==='b_ejder',rain=ad==='b_yagmur',series=ad==='b_seri';
    let kick=0;
    for(const h of m.hits||[m.hit]){
     const u=(t-h)/(series?.125:.23);
     if(u>0&&u<1)kick=Math.sin(Math.PI*u)*(1-u)*1.6
    }
    const b=kick*(strong?1.4:series?.56:1);
    o[12]-=(m.skill?.135:.105)*b+(rain?.08:.024)*pull;o[13]+=.16*b-.057*pull;
    o[14]+=(strong?.05:.018)*pull-.032*b;o[15]+=.069*b-.032*pull;
    o[2]-=.12*b;o[0]+=.09*b;o[7]+=.046*b;o[17]+=.08*pull;
   }
   basis(o);const normal=m.yay&&!m.skill&&m.ok;kollar(o,!!m.yay,m.yay&&t>.05&&t<m.d-.08,false,normal,!m.yay);
   // Dönüşü kol ve ayak çözüldükten sonra uygula, eller de bedenle aynı eksende dönsün.
   if(m.devir){
    const u=Math.max(0,Math.min(1,(t-.12)/1.08)),ac=u*6*Math.PI;
    const egim=.32*Math.sin(Math.PI*u);
    const don=rot(0,0,egim).multiply(rot(ac,0,0)).multiply(rot(0,0,-egim));
    set(H,don.multiply(q(H)))
   }
   if(m.yay){const bak=yumB(Math.min(t,m.d-t)/.16);
   // Nişanda yüz hedefe bakar: gövde yan döner, boyun yarı yolu, baş kalanını tamamlar.
   set(N,q(N).slerp(rot(o[12]*.4,o[13]*.30,0).multiply(Bq.get(N)),bak));set(F,q(F).slerp(rot(o[12]*.10+.05,0,-.05).multiply(Bq.get(F)),bak));if(normal)kirisEli(m,t);else tut(m,t);}},{kdContact:m.hit,hit:m.hit,kdNin:ad,...(m.yay?{}:{kdReverse:true})});
 }
 mix.stopAllAction();return kdVurusClips(g,height,kdNinTablo(guard.o,SD.c));
}

/* ---- silah modelleri ---- */
const KD_NIN_SILAH=new Map();
/* 291 · Yaylar daha heybetli: bütün yay k kat büyür, kollar yüzeyden dışa doğru kalınlaşır. Kabza (avucun kavradığı yer) eski kalınlığında kalır.
   Kademe ve kostüm yayları, kiriş, ok yatağı ve bükülme aynı ölçüden okunur; menzil ve hasar değişmez. */
const KD_YAY_BOY={k:1.17,kalin:.0085,kabza:[.075,.17]},kdYayK=t=>t>=100?1.28:KD_YAY_BOY.k;
// Tüy ve kurdeleden yapılan yayların kolu çok incedir; ölçüden değil buradan genişler.
const KD_YAY_INCE={gunes_yay:2.0,kar_yay:2.3,goksel_yay:2.4};
/* Kostüm silahları heybetli durur (298). Ölçü modelin kendisinden okunur: dar olan çok, zaten geniş olan az genişler; kabza ele göre kalır.
   Hançerde ağız enine ve kalınlığına büyür, boyu biraz kısalır; yayda kollar kendi orta çizgisi çevresinde genişler, kirişin bağlandığı uç ve ok yolu yerinde durur. */
function kdHeybet(inner,tier,yay){
 inner.updateMatrixWorld(true);const S=(x,l,u)=>{const t=Math.max(0,Math.min(1,(x-l)/(u-l)));return t*t*(3-2*t)},kel=(x,a,b)=>Math.max(a,Math.min(b,x)),L=[];
 inner.traverse(o=>{if(!o.isMesh)return;const g=o.geometry=o.geometry.clone(),p=g.attributes.position,nr=g.attributes.normal,M=o.matrixWorld.clone(),I=M.clone().invert(),V=[],N3=new THREE.Matrix3().getNormalMatrix(M),N3i=new THREE.Matrix3().getNormalMatrix(I);for(let i=0;i<p.count;i++)V.push(new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(M));L.push({g,p,nr,I,V,N3,N3i})});
 for(const q of L){
  const B=new Map(),d=.03;for(const v of q.V){const k=Math.round(v.y/d),b=B.get(k);if(b)b.push(v.x);else B.set(k,[v.x])}
  // sarkan kurdele ve tek tük çıkıntı ölçüyü şaşırtmasın: yayda köşelerin orta bölümüne bakılır
  for(const [k,w] of B){w.sort((m,n)=>m-n);const r=yay?.12:0;B.set(k,[w[Math.floor(w.length*r)],w[Math.ceil(w.length*(1-r))-1],w[w.length>>1]])}
  const en=(a,b)=>{const W=[];for(const [k,w] of B){const u=Math.abs(k*d);if(u>=a&&u<=b&&(yay||k>0))W.push(w[1]-w[0])}W.sort((m,n)=>m-n);return W.length?W[W.length>>1]:.15},m=new THREE.Vector3(),n=new THREE.Vector3(),pos=new Float32Array(q.p.count*3),nor=q.nr&&new Float32Array(q.p.count*3);
  let F;if(yay){const K=kdYayK(tier)/KD_YAY_BOY.k,Y=(KD_NIN_UC[tier]?.[1]||.6)*KD_YAY_BOY.k,D=KD_KOSTUM_NO.get(tier),fw=KD_YAY_INCE[D?.kay||D?.id]||kel(.235/en(.2,.62),1.10,1.9),fz=1.45,orta=new Map();for(const [k,w] of B)orta.set(k,w[2]);const cx=y=>{const u=y/d,a=Math.floor(u),x=orta.get(a)??orta.get(a+1)??0,z=orta.get(a+1)??x;return x+(z-x)*(u-a)};
   F=v=>{const u=Math.abs(v.y),c=S(u,.10,.24),s=c*(1-S(u,Y*.86,Y*1.0)*.8),a=1+(fw-1)*s,b=1+(fz-1)*c,k=1+(K-1)*c,o=cx(v.y),u_=v.x-o,uz=Math.abs(u_);return [(o+Math.sign(u_)*(Math.min(uz,.09)*a+Math.max(0,uz-.09)))*k,v.y*K,v.z*b,a*k,K,b]}}
  else{const bas=KD_KOSTUM_NO.get(tier)?.meta?.[1]??.16,fx=kel(.150/en(bas+.14,.56),1.18,1.95),fz=1.55;F=v=>{const g=S(v.y,bas*.35,bas*.9),t=S(v.y,bas+.02,bas+.16),s=g*(.30+.70*t),a=1+(fx-1)*s,b=1+(fz-1)*g,f=v.y>0?1-.09*S(v.y,bas*.5,bas+.2):1;return [v.x*a,v.y*f,v.z*b,a,f,b]}}
  for(let i=0;i<q.V.length;i++){const r=F(q.V[i]);m.set(r[0],r[1],r[2]).applyMatrix4(q.I).toArray(pos,i*3);if(nor){n.fromBufferAttribute(q.nr,i).applyMatrix3(q.N3);n.set(n.x/r[3],n.y/r[4],n.z/r[5]).normalize().applyMatrix3(q.N3i).normalize().toArray(nor,i*3)}}
  q.g.setAttribute('position',new THREE.BufferAttribute(pos,3));if(nor)q.g.setAttribute('normal',new THREE.BufferAttribute(nor,3));q.g.computeBoundingBox();q.g.computeBoundingSphere()}}
function kdYayBuyut(inner){
 inner.updateMatrixWorld(true);inner.traverse(o=>{if(!o.isMesh)return;const g=o.geometry=o.geometry.clone(),p=g.attributes.position,M=o.matrixWorld,I=M.clone().invert(),n=p.count,V=[],N=new Map(),v=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),ix=g.index,key=q=>Math.round(q.x*4e3)+'_'+Math.round(q.y*4e3)+'_'+Math.round(q.z*4e3);
  for(let i=0;i<n;i++)V.push(new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(M));
  // Doku dikişinde açılma olmasın: aynı noktadaki köşeler ortak yönde dışarı itilir.
  for(let t=0,m=ix?ix.count:n;t<m;t+=3){const q=[0,1,2].map(j=>V[ix?ix.getX(t+j):t+j]);a.subVectors(q[1],q[0]).cross(b.subVectors(q[2],q[0]));for(const w of q){const k=key(w),e=N.get(k);if(e)e.add(a);else N.set(k,a.clone())}}
  for(const e of N.values())e.normalize();const S=(x,l,u)=>{const t=Math.max(0,Math.min(1,(x-l)/(u-l)));return t*t*(3-2*t)};
  const pos=new Float32Array(n*3);for(let i=0;i<n;i++){const w=V[i],e=N.get(key(w)),y=Math.abs(w.y)*KD_YAY_BOY.k,c=S(y,KD_YAY_BOY.kabza[0],KD_YAY_BOY.kabza[1]),u=S(Math.max(0,.72-y),0,.16),kk=1+(KD_YAY_BOY.k-1)*c;v.set(w.x*(w.x>.05?KD_YAY_BOY.k:kk),w.y*KD_YAY_BOY.k,w.z*kk);if(e)v.addScaledVector(e,KD_YAY_BOY.kalin*c*(.35+.65*u));v.applyMatrix4(I).toArray(pos,i*3)}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.computeBoundingBox();g.computeBoundingSphere()})}

// 222: hançerler son ölçüsünde üretilir (tools/ekipman/silah_nin2.py). Kabza ele göre, ağız boyu .56-.65 m; savaş menziline dokunmaz.
function kdNinSilah(yay,tier){
 const t=kdKosYol(tier)?tier:Math.max(0,Math.min(KD_GEAR_TIERS-1,tier|0)),key=(yay?'nin_y':'nin_h')+t;if(KD_NIN_SILAH.has(key))return KD_NIN_SILAH.get(key);KD_NIN_SILAH.set(key,null);
 kdLoadAsset(kdKosYol(t)||'assets/silah/'+key+'.glb',{profile:'static'}).then(g=>{const inner=new THREE.Group();inner.name='kd_silah_'+(yay?'niny':'ninh')+t;inner.add(g.scene);if(yay)kdYayBuyut(inner);if(t>=100)kdHeybet(inner,t,yay);const solM=kdKosSolAyir(inner,t),box=new THREE.Box3().setFromObject(inner),gripLen=box.max.y-box.min.y;
  inner.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;o.material=reg(o.material.clone());o.material.side=THREE.DoubleSide;
   if(yay){ // çekilince bükülen kollar
    o.updateWorldMatrix(true,false);const p=o.geometry.attributes.position,d=new Float32Array(p.count*3),v=new THREE.Vector3(),L=KD_NIN_UC[t][1]*kdYayK(t),inv=new THREE.Matrix3().setFromMatrix4(o.matrixWorld).invert();
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);const u=Math.min(1.15,Math.max(0,Math.abs(v.y)/L-.14)/.86),dv=new THREE.Vector3(.105*u**1.8,-Math.sign(v.y)*.062*u**1.6,0).applyMatrix3(inv);d.set(dv.toArray(),i*3)}
    o.geometry=o.geometry.clone();o.geometry.morphTargetsRelative=true;const at=new THREE.BufferAttribute(d,3);at.name='kdCek';o.geometry.morphAttributes.position=[at];o.updateMorphTargets()}});
  inner.userData={axis:new THREE.Vector3(0,1,0),len:gripLen,bladeStart:.07,bladeEnd:box.max.y,box};
  if(solM)inner.userData.kdSol=()=>solM;if(yay)inner.userData.uc=kdNinUc(t);KD_NIN_SILAH.set(key,inner);if(typeof updWeapon==='function'&&me)updWeapon();if(typeof preview!=='undefined'&&preview?.kdNinBekle){preview.kdPortraitKey='';kdSyncPortraitWeapon(preview,'nin');previewDirty=true}
 }).catch(e=>console.warn('Ninja silahı',key,e));return null;
}
// Kirişin bağlandığı uçlar (tools/ekipman/silah_nin2.py): [x, y]; alt uç aynadır.
const KD_NIN_UC=[[0.12,0.6],[0.108,0.64],[0.148,0.672],[0.118,0.676],[0.12,0.705],[0.116,0.69],[0.116,0.664],[0.118,0.694],[0.118,0.69],[0.118,0.67],[0.12,0.7],[0.118,0.706],[0.118,0.566],[0.124,0.735]],kdNinUc=t=>{const [x,y]=(KD_NIN_UC[t]||KD_NIN_UC[0]).map(v=>v*kdYayK(t));return [[x,y],[x,-y]]};
const kdNinSilahKey=it=>it?(it.yay?'y':'h')+(it.tier|0)+'_'+(it.plus|0)+(kdNinSilah(it.yay,it.tier)?'':'~'):'bos';
function kdNinBirak(actor){const r=actor?.kdNin;if(!r)return;for(const h of r.holders){kdForgeGlowDrop(h);kdUnbindWeaponSocket(actor,h);h.traverse(o=>{if(o.userData.kdNinOwn)o.material.dispose()})}r.kiris?.removeFromParent();r.kiris?.geometry.dispose();r.kiris?.material.dispose();r.iz?.forEach(z=>{z.m.removeFromParent();z.m.geometry.dispose()});actor.kdNin=null}
function kdNinTak(actor,it){
 kdNinBirak(actor);if(!it)return null;const model=kdNinSilah(it.yay,it.tier);if(!model)return null;
 const E=['Right','Left'].map(s=>kdNinEl(actor.obj,s));if(E.some(e=>!e))return null;const r=actor.kdNin={yay:!!it.yay,holders:[],E,iz:null,it};
 for(const e of it.yay?[E[1]]:E){
  const h=new THREE.Group(),inner=(e.s>0&&model.userData.kdSol?.()||model).clone(true),w=e.hand.getWorldScale(new THREE.Vector3()).x;inner.userData={...model.userData};h.add(inner);h.name='kd_ninja_'+(it.yay?'yay':'hancer_'+e.side);h.scale.setScalar(1/Math.max(1e-5,w));
  h.position.copy(e.grip);if(!it.yay){const m=kdRigBone(actor.obj,e.side+'HandMiddle1')?.position,L=m?.length()||0;if(L)h.position.addScaledVector(e.along,(KD_NIN_KAV[0]-1.02)*m.dot(e.along)).addScaledVector(e.palm,(KD_NIN_KAV[1]-.27)*L)}const T=e.s<0?'R':'L',c=KD_NIN_C.d;
  const tut=(x,y)=>{x.addScaledVector(y,-x.dot(y)).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,x.clone().cross(y)))},sap=(c,a)=>tut(e.palm.clone().multiplyScalar(-1),e.across.clone().multiplyScalar(c*Math.cos(a)).addScaledVector(e.along,Math.sin(a)));
  if(it.yay)h.quaternion.copy(tut(e.along.clone().negate(),e.across.clone().negate()));else h.quaternion.copy(sap(1,KD_NIN_SAP_T));
  let k=1;if(!it.yay){
   k=c.boy/100;inner.scale.setScalar(k);h.position.add(new THREE.Vector3(c['px'+T],c['py'+T],c['pz'+T]).multiplyScalar(.01/Math.max(1e-5,w)));const ek=new THREE.Quaternion().setFromEuler(new THREE.Euler(c['rx'+T]*Math.PI/180,c['ry'+T]*Math.PI/180,c['rz'+T]*Math.PI/180));h.quaternion.multiply(ek);
   for(const [ad,y] of [['HandSocket',0],['DaggerGrip',0],['BladeBase',model.userData.bladeStart*k],['BladeTip',model.userData.bladeEnd*k]]){const n=new THREE.Object3D();n.name=e.side+ad;n.position.y=y;h.add(n)}
  }
  h.userData={bladeAxis:new THREE.Vector3(0,1,0),bladeStart:model.userData.bladeStart*k,bladeEnd:model.userData.bladeEnd*k,kdWeaponScale:1};if(it.yay)h.userData.kdAuraBow={axis:new THREE.Vector3(0,1,0),neg:-model.userData.box.min.y,pos:model.userData.box.max.y};
  const pl=it.plus|0;inner.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.userData.kdNinOwn=true;if(typeof kdPlusMalzeme==='function')kdPlusMalzeme(o.material,pl)}});
  kdBindWeaponSocket(actor,h,e.side,it.yay?'bow':'dagger');r.holders.push(h);
 }
 if(it.yay){r.uc=model.userData.uc;r.kiris=new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(),new THREE.Vector3(0,1,0)),1,.0022,5),new THREE.MeshStandardMaterial(it.tier>=100&&KD_NIN_AILE[it.tier]?{color:0xffffff,emissive:KD_NIN_AILE[it.tier].ener,emissiveIntensity:.9,roughness:.4}:{color:0xe8dcc0,roughness:.6}));r.kiris.geometry.dispose();r.kiris.geometry=kdNinKirisGeo();r.kiris.frustumCulled=false;r.holders[0].add(r.kiris);r.ok=kdMakeArrow();r.ok.visible=false;r.holders[0].add(r.ok);kdNinKiris(r,0)}
 return r.holders[0];
}
function kdNinKirisGeo(){const g=new THREE.BufferGeometry(),n=5,I=[];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(3*n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(3*n*3),3));for(let a=0;a<2;a++)for(let b=0;b<n;b++){const c=(b+1)%n;I.push(a*n+b,a*n+c,a*n+n+b,a*n+c,a*n+n+c,a*n+n+b)}g.setIndex(I);return g}
// Kiriş üç noktadan geçer: üst uç, ok yatağı, alt uç. Kollar büküldükçe uçlar geri gelir.
const KD_NIN_CEKBOY=.43;
function kdNinKiris(r,cek){
 const [u,a]=r.uc,b=(p,s)=>[p[0]+.105*cek,p[1]-s*.062*cek],U=b(u,1),A=b(a,-1),x0=(u[0]+a[0])/2,N=[x0+KD_NIN_CEKBOY*cek,.012];r.nock=N;const p=r.kiris.geometry.attributes.position,m=r.kiris.geometry.attributes.normal,L=[U,N,A];
 for(let i=0;i<3;i++)for(let k=0;k<5;k++){const h=k*1.2566,c=Math.cos(h),s=Math.sin(h);p.setXYZ(i*5+k,L[i][0]+c*.0021,L[i][1],s*.0021);m.setXYZ(i*5+k,c,0,s)}p.needsUpdate=m.needsUpdate=true;
}
// Bekleme/koşu adları eldeki silaha göre çevrilir; motorun geri kalanı "idle", "run" demeye devam eder.
function kdNinAnim(an,actor){
 const cev=n=>{const a=actor(),m=a.kdNinMod||'unarmed';
  // Ekipman değişirken bir önceki modun açık yürüyüş isteği kalabilir.
  n=n.replace(/^kd_nin_(unarmed|d|b)_(walk|run|idle)$/,'$2');
  const t={idle:'idle',walk:'walk',run:'run',kd_guard_idle:'guard',kd_select_idle:'select'}[n],k=t&&'kd_nin_'+m+'_'+t;return k&&an.c.acts[k]?k:n},lp=an.loop.bind(an);
 // Tek karelik hareket boşluğunda ayak evresini kaybetme. Gerçek duruşta
 // en fazla 55 ms sonra beklemeye geç. Saldırı veya kuşanmayı geciktirme.
 an.kdResolveLoop=cev;
 let grace=0;
 an.loop=(n,ts,dt=1/60)=>{
  const next=cev(n),cur=an.cur?.getClip(),step=Math.max(0,Math.min(.1,dt));
  if(an.c.acts[next]?.getClip().userData?.kdBodyGait)grace=.055;
  else if(cur?.userData?.kdBodyGait&&/^kd_nin_(unarmed|b|d)_(idle|guard)$/.test(next)){
   grace-=step;if(grace>0)return
  }else grace=0;
  return lp(next,ts,dt)
 };
 return an;
}
function kdNinKur(actor,it){const h=kdNinTak(actor,it?.rod?null:it);actor.kdNinMod=it&&!it.rod?(it.yay?'b':'d'):'unarmed';return h}
{const o=updWeapon;updWeapon=function(){
 if(P.cls!=='nin'||!me?.meshy){if(me?.kdNin)kdNinBirak(me);return o()}
 const it=P.eq?.silah?.rod?null:P.eq?.silah,key='kd_nin_'+kdNinSilahKey(it);if(wKey===key)return;wKey=key;if(typeof auraWeapon!=='undefined'&&auraWeapon===wHold&&auraWeapon)kdClearWeaponAura();if(ATK.actor===me)ATK.on=false;const once=me.kdNinMod;wHold=kdNinKur(me,it);
 // Duruş değişimi: dururken adımlı geçiş klibi, yürürken yumuşak karışım. İlk yüklemede oynamaz.
 const yeni=me.kdNinMod;if(!once||once===yeni||dead||mount||moving||me.kdMounted||me.an.lock>.05)return;const g=yeni==='unarmed'?'kd_nin_'+once+'_unequip':once==='unarmed'?'kd_nin_'+yeni+'_equip':'kd_nin_'+once+'_'+yeni;
 if(me.an.c.acts[g]){me.an.once(g,1,.10);me.an.lock=.40;if(me.kdNin){me.kdNin.gorun=now+.13;for(const h of me.kdNin.holders)h.visible=false;}}}}
{const o=kdReleasePlayerWeapons;kdReleasePlayerWeapons=function(a){kdNinBirak(a);return o(a)}}
{const o=playerModelAnim;playerModelAnim=function(ch,g){const an=o(ch,g);if(!ch.acts.kd_nin_d_idle)return an;let sahip=null;Object.defineProperty(an,'kdSahip',{set:v=>sahip=v,get:()=>sahip});return kdNinAnim(an,()=>sahip||{})}}

/* ---- her karede: kuşak, kiriş, ok ve bıçak izi ---- */
const kdNinZ=new THREE.Vector3(),kdNinQ=new THREE.Quaternion();
function kdNinKusak(actor){
 const root=actor.obj,L=actor.kdKusak||(actor.kdKusak=(()=>{const z=n=>{const o=[];for(let i=0;i<4;i++){const b=kdRigBone(root,'kusak_'+n+'_'+i);if(b)o.push(b)}return o},l=s=>[kdRigBone(root,s+'UpLeg'),kdRigBone(root,s+'Leg'),kdRigBone(root,s+'Foot')];const Z=[['uzun',l('Left'),1],['kisa',null,.6],['yan',l('Left'),.8]].map(([n,l,k])=>({b:z(n),l,k,a:0,v:0,y:0,w:0})).filter(c=>c.b.length);return {Z,t:now,x:root.position.x,z:root.position.z,hiz:0}})());
 if(!L.Z.length)return;let dt=Math.min(.05,Math.max(0,now-L.t));if(now-L.t>.4)dt=.016;L.t=now;const dx=root.position.x-L.x,dz=root.position.z-L.z;L.x=root.position.x;L.z=root.position.z;const f=root.rotation.y,sp=dt>0?(dx*Math.sin(f)+dz*Math.cos(f))/dt:0;L.hiz+=((Math.abs(sp)<40?sp:0)-L.hiz)*Math.min(1,dt*7);
 const layer=kdRigLayer(actor,'kdKusakLayer'),rq=kdRigQuat(root),inv=rq.clone().invert(),sag=new THREE.Vector3(1,0,0).applyQuaternion(rq),on=new THREE.Vector3(0,0,1).applyQuaternion(rq),aci=(a,b)=>{const v=kdRigPoint(b).sub(kdRigPoint(a)).applyQuaternion(inv);return Math.atan2(v.z,Math.max(.05,-v.y))};
 for(const c of L.Z){
  // Bacak öne geldiğinde kumaş önünde kalır; geriye giderken kendi ağırlığıyla düşer, hızda hafif savrulur.
  let hedef=-.05-Math.min(.30,Math.max(0,L.hiz)*.028)+.05*Math.sin(now*2.1+c.k*3)*(.35+Math.min(1,Math.abs(L.hiz)*.15)),alt=-9;
  if(c.l&&c.l[0]){const u=aci(c.l[0],c.l[1]),d=aci(c.l[1],c.l[2]);alt=u*.96-.02;c.diz=Math.max(-.2,d)}else{const a=kdRigBone(root,'LeftUpLeg'),b=kdRigBone(root,'RightUpLeg');alt=(Math.max(aci(a,kdRigBone(root,'LeftLeg')),aci(b,kdRigBone(root,'RightLeg'))))*.62-.05}
  if(actor.kdMounted)hedef=alt;const g=Math.max(hedef,alt);c.v+=((g-c.a)*150-c.v*17)*dt;c.a+=c.v*dt;if(c.a<alt){c.a=alt;c.v=Math.max(0,c.v)}
  const n=c.b.length;for(let i=0;i<n;i++){const b=c.b[i];kdRigSave(layer,b);let a=c.a;
   if(n>2&&i>=2){const d=c.diz??0;a=Math.max(Math.min(c.a,.0+hedef*.6+.03*Math.sin(now*3.1+i)),d<c.a?Math.max(d+.04,-.35):c.a)}else if(i)a=c.a*(actor.kdMounted?1:.82);
   const cur=new THREE.Vector3(0,1,0).applyQuaternion(kdRigQuat(b)),lc=cur.clone().applyQuaternion(inv),bind=c.r?.[i]??((c.r||(c.r=[]))[i]=Math.atan2(lc.z,Math.max(.05,-lc.y))*0);const istek=new THREE.Vector3(lc.x*.5,-Math.cos(a),Math.sin(a)+bind).applyQuaternion(rq).normalize();
   kdRigSetWorld(b,new THREE.Quaternion().setFromUnitVectors(cur.normalize(),istek).multiply(kdRigQuat(b)))}
 }
}
const KD_NIN_IZ={n:40,vs:`attribute float yas;varying float vY;varying float vK;attribute float ken;void main(){vY=yas;vK=ken;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fs:`varying float vY;varying float vK;uniform vec3 uA,uB;uniform float uG;void main(){float u=1.-vY;float g=pow(u,1.5)*smoothstep(0.,.62,vK)*(.30+.70*smoothstep(.70,1.,vK));gl_FragColor=vec4(mix(uA,uB,smoothstep(.78,1.,vK)*u)*g*uG,g*uG*.55);}`};
// Receives a confirmed primary hit only. The combat layer already handles camera impulse.
function kdNinBladeContact(actor,t,y,finish,critical,hand){
 if(kdAySakin()||actor.kdNin.yay)return;
 const h=actor.kdNin.holders[hand];
 if(!h?.parent||!Number.isFinite(h.userData.bladeEnd))return;
 const tip=h.localToWorld(new THREE.Vector3(0,h.userData.bladeEnd,0));
 flash(tip.x,tip.y,tip.z,0xd9efff,finish?.59:.30,finish?.13:.09);
 kdAyFx('echo',1,t.x,y,t.z,0,finish?1.04:critical?.76:.56)
}
function kdNinIz(actor){
 const r=actor.kdNin;if(!r||r.yay)return;const cl=actor.an?.cur?.getClip(),duzVur=/^kd_nin_d_atk/.test(cl?.name||''),vur=duzVur||/^kd_wsk_nin_d_/.test(cl?.name||'');
 if(!r.iz){if(!vur)return;r.iz=r.holders.map(h=>{const n=KD_NIN_IZ.n,g=new THREE.BufferGeometry(),I=[];for(const [k,s] of [['position',3],['yas',1],['ken',1]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*2*s),s));for(let i=0;i<n*2;i++)g.attributes.ken.array[i]=i%2;for(let i=0;i<n-1;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(I);const m=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:KD_NIN_IZ.vs,fragmentShader:KD_NIN_IZ.fs,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uA:{value:new THREE.Color(0x7a35e0)},uB:{value:new THREE.Color(0xe9dcff)},uG:{value:1}}}));m.frustumCulled=false;m.renderOrder=6;m.visible=false;scene.add(m);return {m,h,s:[]}})}
 for(let zi=0;zi<r.iz.length;zi++){
  const z=r.iz[zi],a=z.m.material.uniforms,ac=duzVur?kdNinIzAcik(actor.an.cur,zi):vur;
  // Normal vuruş: yalnız kesen bıçakta, yalnız kesiş anında, çelik iz. Beceriler kendi renginde kalır.
  if(ac){
   const art=duzVur?null:kdNinArt(actor.kdNinSkillLv),finish=cl.name==='kd_nin_d_atk4';
   const blade=duzVur&&!mount;
   a.uA.value.setHex(art?.base??(blade?0x8dbbdf:0x76859a));a.uB.value.setHex(art?.hi??0xf2f6fb);
   z.guc=art?.power??(blade?(finish?1.80:1.42):(finish?1.2:.8));
   z.life=blade?(finish?.235:.205):.17;
   z.start=blade?(finish?.24:.34):(duzVur&&!finish?.62:.42)
  }
  if(ac){z.h.updateWorldMatrix(true,false);const e=z.h.userData.bladeEnd,A=z.h.localToWorld(new THREE.Vector3(0,e*z.start,0)),B=z.h.localToWorld(new THREE.Vector3(0,e*1.02,0)),s=z.s[0];if(!s||s.B.distanceTo(B)>.004){if(s&&s.B.distanceTo(B)>3)z.s.length=0;z.s.unshift({A,B,t:now})}}
  while(z.s.length&&(now-z.s[z.s.length-1].t>z.life||z.s.length>KD_NIN_IZ.n))z.s.pop();
  z.m.visible=z.s.length>2||(duzVur&&z.s.length===2);if(!z.m.visible)continue;if(!z.m.parent)scene.add(z.m);const p=z.m.geometry.attributes.position,y=z.m.geometry.attributes.yas,n=z.s.length;let yol=0;for(let i=1;i<n;i++)yol+=z.s[i].B.distanceTo(z.s[i-1].B);a.uG.value=Math.min(1,yol/.55)*(z.guc||1);
  // Örnekler arası yumuşak eğriyle doldurulur: düşük karede de iz köşeli görünmez.
  const N=KD_NIN_IZ.n,al=(k,u,q)=>{const c=i=>z.s[Math.max(0,Math.min(n-1,i))][k],a=c(q-1),b=c(q),d=c(q+1),e=c(q+2),u2=u*u,u3=u2*u,h=j=>.5*(2*b[j]+(d[j]-a[j])*u+(2*a[j]-5*b[j]+4*d[j]-e[j])*u2+(3*b[j]-a[j]-3*d[j]+e[j])*u3);return [h('x'),h('y'),h('z')]};
  for(let i=0;i<N;i++){const f=i/(N-1)*(n-1),q=Math.min(n-2,Math.floor(f)),u=f-q,t=z.s[q].t+(z.s[q+1].t-z.s[q].t)*u,v=Math.min(1,Math.max((now-t)/z.life,f/(n-1)));p.setXYZ(i*2,...al('A',u,q));p.setXYZ(i*2+1,...al('B',u,q));y.array[i*2]=y.array[i*2+1]=v}p.needsUpdate=y.needsUpdate=true;
 }
}
function kdNinYayAn(actor){
 const r=actor.kdNin;if(!r?.yay)return;const a=actor.an?.cur,c=a?.getClip(),m=c?.userData?.kdNin&&KD_NIN_MOVES[c.userData.kdNin],t=a?.time||0;let cek=0,ok=false;
 if(m?.yay){const K=m.cek||KD_NIN_CEK;let i=1;if(t>K[0][0]&&t<K[K.length-1][0]){while(i<K.length-1&&K[i][0]<t)i++;const u=Math.max(0,Math.min(1,(t-K[i-1][0])/(K[i][0]-K[i-1][0])));cek=K[i-1][1]+(K[i][1]-K[i-1][1])*u*u*(3-2*u)}ok=(m.ok||[[.22,m.hit]]).some(([x,y])=>t>=x&&t<y)}
 if(cek!==r.cek){r.cek=cek;r.holders[0].userData.kdBowPull=cek;kdNinKiris(r,cek);r.holders[0].traverse(o=>{if(o.morphTargetInfluences?.length)o.morphTargetInfluences[0]=cek})}
 r.ok.visible=ok;if(ok){r.ok.position.set(r.nock[0],.012,0);r.ok.rotation.set(0,-Math.PI/2,0);r.cikis=r.holders[0].localToWorld(new THREE.Vector3(r.nock[0]-KD_ARROW_LENGTH,.012,0)).toArray()}
}
/* 222: bıçak bütün hançer hareketlerinde el kemiğine tek ve sabit açıyla bağlıdır; hiçbir geçişte avuçta dönmez. */
{const o=kdDualDaggerPose;kdDualDaggerPose=function(a){if(a?.kdNin||a?.an?.c?.acts?.kd_nin_d_idle){kdNinKusak(a);if(a.kdNin){const r=a.kdNin;if(r.gorun&&now>=r.gorun){r.gorun=0;for(const h of r.holders)h.visible=true;}if(r.yay){kdNinNisan(a)}kdNinYayAn(a);kdNinIz(a)}return}return o(a)}}
// Nişan yüksekliği: hedef yukarıda ya da aşağıdaysa gövde, kol ve baş birlikte eğilir.
function kdNinNisan(a){
 const c=a.an?.cur,cl=c?.getClip(),m=KD_NIN_MOVES[cl?.userData?.kdNin];let h=0;const focus=m?.skill?target:ATK.t;
 if(m?.yay&&(!m.skill?ATK.on&&ATK.actor===a:!['b_guclen','b_yagmur'].includes(cl.userData.kdNin))&&kdAttackable(focus)&&!a.kdPeer){const t=focus,d=Math.max(1,d2(t));h=Math.max(-.42,Math.min(.42,Math.atan2(H(t.x,t.z)+(t.kind==='stone'?2:1.2*sizeOf(t))-(P.y+1.62),d)))*Math.min(1,c.time/.3)*Math.min(1,(m.d-c.time)/.25)}
 a.kdNisY=(a.kdNisY||0)+(h-(a.kdNisY||0))*.22;if(Math.abs(a.kdNisY)<.004)return;const L=kdRigLayer(a,'kdNisanLayer'),x=new THREE.Vector3(1,0,0).applyQuaternion(kdRigQuat(a.obj));for(const [n,w] of [['Spine1',.5],['Spine2',.5]]){const b=kdRigBone(a.obj,n);if(!b)continue;kdRigSave(L,b);kdRigSetWorld(b,new THREE.Quaternion().setFromAxisAngle(x,-a.kdNisY*w).multiply(kdRigQuat(b)))}
}
{const o=kdDualDaggerRestore;kdDualDaggerRestore=function(a){kdRigUndo(a?.kdKusakLayer);kdRigUndo(a?.kdNisanLayer);return o(a)}}
function kdNinYayUcu(){const r=me?.kdNin;if(P.cls!=='nin'||!r?.yay)return null;const h=r.holders[0];if(r.cikis&&Math.hypot(r.cikis[0]-P.x,r.cikis[2]-P.z)<3)return r.cikis.slice();return h.localToWorld(new THREE.Vector3(-.10,.012,0)).toArray()}

// Düşen bedenin yere değme sesi. Kalkan rakip art arda her bitirişte yeniden düşmez: sürekli yerde tutulamaz.
if(typeof kdKnockDown==='function'){const o=kdKnockDown;kdKnockDown=function(e,dir,launch){const r=o(e,dir,launch);if(r&&P.cls==='nin'&&!kdReplay){e.kdUpAt+=1.7;later(.42,()=>{if(!e.dead)playSnd('hy_yer',e.x,e.z,.24,1.25)})}return r}}
/* ---- normal saldırı ---- */
function kdNinKombo(step){const a=me?.an?.c?.acts;if(!a)return null;const n=(kdNinYay()?'kd_nin_b_atk':'kd_nin_d_atk')+(step+1);return a[n]?n:null}
