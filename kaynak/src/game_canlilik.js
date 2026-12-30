/* =================== CANLILIK (273) ===================
   1) Yürürken ve koşarken baş, boyun ve göğüs adımla birlikte hafifçe oynar; dönüşte baş önce döner.
   2) At üstünde gövde, omuz, baş, dizgin eli ve silah atın adımına gecikmeli karşılık verir.
   3) Binili ölüm: at şaha kalkar, yana yıkılır; binici eyerde kalır ve atla birlikte düşer.
   Yalnız görüntüdür: konum, hasar ve çarpışma değişmez. Karşı oyuncularda da aynı işlevler çalışır. */
const KD_CN={v:new THREE.Vector3(),q:new THREE.Quaternion(),w:new THREE.Quaternion(),r:new THREE.Quaternion(),X:new THREE.Vector3(1,0,0),Y:new THREE.Vector3(0,1,0),Z:new THREE.Vector3(0,0,1)};
// Kemiği kökün eksenlerinde çevirir: öne (x), sağa bakış (y), yana yatış (z)
function kdCnDon(layer,b,rq,x,y,z){if(!b)return;if(layer)kdRigSave(layer,b);const {v,q,w,X,Y,Z}=KD_CN;b.getWorldQuaternion(w);
 w.premultiply(q.setFromAxisAngle(v.copy(Z).applyQuaternion(rq),z)).premultiply(q.setFromAxisAngle(v.copy(X).applyQuaternion(rq),x)).premultiply(q.setFromAxisAngle(v.copy(Y).applyQuaternion(rq),y));kdRigSetWorld(b,w)}

/* ---- yaya: adımın içinden okunur, ayrı saat yoktur ---- */
const KD_CN_ADIM={run:[.075,.085,.050,.035],walk:[.045,.055,.038,.022]};// başın öne, yana, yatış genliği · göğüs
function kdCnYaya(a,dt){
 const c=a.kdCn??={k:0,yon:null,d:0,b:null},cur=a.an?.cur,ad=cur?.getClip()?.name||'',tur=/(^|_)run$/.test(ad)?'run':/(^|_)walk$/.test(ad)?'walk':null,o=a.obj,yon=o.rotation.y;
 c.k+=((tur?1:0)-c.k)*(1-Math.exp(-dt*7));if(tur)c.tur=tur;
 // dönüş: gövdenin açısal hızı yumuşatılır, baş dönülen yöne önden bakar
 const f=c.yon===null?0:Math.atan2(Math.sin(yon-c.yon),Math.cos(yon-c.yon));c.yon=yon;c.d+=((dt>1e-4?Math.max(-4,Math.min(4,f/dt)):0)-c.d)*(1-Math.exp(-dt*8));
 if(c.k<.02||!c.tur||!(dt>0))return;if(tur)c.f=(cur.time/Math.max(.001,cur.getClip().duration)%1)*Math.PI*2;
 const B=c.b??=['Spine2','Neck','Head'].map(n=>kdRigBone(o,n)),[p,y,r,g]=KD_CN_ADIM[c.tur],k=c.k,t=c.f||0,rq=o.getWorldQuaternion(KD_CN.r),L=kdRigLayer(a,'kdWeaponLayer'),bak=Math.max(-.24,Math.min(.24,c.d*.075))*k;
 const on=k*p*Math.sin(t*2+.7),yan=k*y*Math.sin(t+.35)+bak,yat=k*r*Math.sin(t+1.1)-bak*.22;
 kdCnDon(L,B[0],rq,k*g*Math.sin(t*2-.2),-k*g*.9*Math.sin(t),k*g*.45*Math.sin(t+.5));kdCnDon(L,B[1],rq,on*.42,yan*.42,yat*.4);kdCnDon(L,B[2],rq,on*.58,yan*.58,yat*.6)}
{const o=kdWeaponRigAfterPose;kdWeaponRigAfterPose=function(a,dt,m){const r=o.apply(this,arguments);if(!m&&a?.obj&&!a.kdPortrait)kdCnYaya(a,Math.max(0,Math.min(.1,dt||0)));return r}}

/* ---- at üstü ---- */
// Atla düşen binici: gövde atın yatışını izler, kalça eyerde kalır; yere değince bel, boyun ve baş yere doğru bırakır.
function kdCnDusen(a,m){
 const b=a.obj,o=m.kdOlum,p=kdAtOlumPay(o.t,o.yan),hip=kdRigBone(b,'Hips'),L=kdRigLayer(a,'kdSeatLayer');if(!hip)return;
 b.rotation.order='YXZ';b.rotation.x-=p.saha*.62;b.rotation.z+=p.yat*.97;b.updateMatrixWorld(true);
 const h=m.obj.localToWorld(KD_CN.v.copy(m.seat.p).add(KD_CN.X.clone().set(0,.15,0))).clone();b.position.add(h.sub(hip.getWorldPosition(new THREE.Vector3())));
 const alt=gY(P.x,P.z)+.02;b.updateMatrixWorld(true);
 const rq=b.getWorldQuaternion(KD_CN.r),e=Math.min(1,p.s*3.2),k=p.kalk*(1-p.d),c=p.d*o.yan;
 for(const [n,x,z] of [['Spine',.10,.10],['Spine1',.10,.08],['Spine2',.08,.06],['Neck',.16,.16],['Head',.14,.20]])kdCnDon(L,kdRigBone(b,n),rq,k*.10+x*(p.d*.5+e),c*.05*e,z*c*(.4+.6*e));
 for(const y of ['Left','Right']){const A=kdRigBone(b,y+'Arm'),K=kdRigBone(b,y+'ForeArm'),E=kdRigBone(b,y+'Hand');if(!A||!K||!E)continue;
  if(k>.02)kdCnDon(L,A,rq,-.55*k,0,0);const g=p.d*p.d*(.55+.45*e);if(g<.02)continue;// kollar gövdenin önüne, yere bırakılır
  const h0=kdRigPoint(E),h=kdRigPoint(A).add(new THREE.Vector3(y==='Left'?.10:-.10,-.10,.36).applyQuaternion(rq));h.y=gY(h.x,h.z)+.08;h0.lerp(h,g);kdSolveTwoBone(A,K,E,h0,new THREE.Vector3(0,-.6,.5).applyQuaternion(rq),(n,q)=>{kdRigSave(L,n);kdRigSetWorld(n,q)})}
 b.updateMatrixWorld(true);const kafa=kdRigBone(b,'Head')?.getWorldPosition(KD_CN.v);if(kafa&&kafa.y<alt+.10)b.position.y+=alt+.10-kafa.y;b.updateMatrixWorld(true)}
// kos: 0 yürüyüş, 1 dörtnal · w: hareket ağırlığı · f: adım evresi (adım başına bir tur)
function kdCnAt(m,dt){const s=m.kdCn??={kos:0,w:0},kos=m.an?.cur?.getClip()?.name==='run'?1:0,k=1-Math.exp(-Math.max(0,Math.min(.1,dt))*6);s.kos+=(kos-s.kos)*k;s.w=m.motion||0;s.f=(m.phase||0)*Math.PI*4;s.y=(m.phase||0)*Math.PI*2;return s}
{const o=kdMountApplyRider;kdMountApplyRider=function(a,m,dt){
 const s=m?.seat?kdCnAt(m,dt||0):null;if(a)a.kdCnAt=s;const r=o.apply(this,arguments);if(!s||!a?.obj||s.w<.01&&!m.kdOlum)return r;
 const w=s.w,k=s.kos,b=a.obj;
 // eyerde yükselip alçalma; kalça eyerden en çok 2 cm ayrılır, dörtnalda hafif öne eğilir
 b.position.y+=w*(.006+.016*k)*Math.max(0,Math.sin(s.f+.5));b.rotation.x+=w*((.008+.045*k)+(.008+.010*k)*Math.sin(s.f-.3));b.rotation.z+=w*(.010-.003*k)*Math.sin(s.y);
 if(m.kdOlum){kdCnDusen(a,m);return r}b.updateMatrixWorld(true);
 // kılıçsız binicide (asa, yay) omurga burada canlanır; kılıçlıda kdBvDur üstlenir
 if(typeof kdBvTur!=='function'||!kdBvTur(a)){const L=kdRigLayer(a,'kdSeatLayer'),rq=b.getWorldQuaternion(KD_CN.r),g=w*(.016+.016*k);[['Spine',.9,-.4],['Spine1',.8,-.1],['Spine2',.7,.2],['Neck',-.7,.5],['Head',-.8,.8]].forEach(([n,c,d])=>kdCnDon(L,kdRigBone(b,n),rq,g*c*Math.sin(s.f+d),w*.012*c*Math.sin(s.y+d),w*.010*c*Math.sin(s.y+.6+d)))}
 return r}}
// Kılıçlı binicinin bekleme duruşuna adım eklenir; saldırı başlayınca kendi yolu geçerlidir.
let kdCnBinen=null;
{const o=kdBvUygula;kdBvUygula=function(a){const e=kdCnBinen;kdCnBinen=a;try{return o.apply(this,arguments)}finally{kdCnBinen=e}}}
{const o=kdBvDur;kdBvDur=function(tur,T,v,sol){o(tur,T,v,sol);const s=kdCnBinen?.kdCnAt;if(!s||s.w<.01)return;
 const w=s.w,k=s.kos,S=(d,h=1)=>Math.sin(h===1?s.f+d:s.y+d),g=.016+.018*k;
 for(let i=0;i<3;i++){v[9+i*3]+=w*.018*S(.3-i*.35,0);v[10+i*3]+=w*(.025*k+g*S(-.4-i*.45));v[11+i*3]+=w*.014*S(.9-i*.3,0)}
 v[18]-=w*.014*S(.2,0);v[19]-=w*(.030*k+g*.62*S(-1.2));v[20]-=w*.011*S(.7,0);
 // el gövdeden sonra gelir, ağız elden sonra: silahın ağırlığı duyulur
 v[0]+=w*.008*S(.4,0);v[1]+=w*(.012+.016*k)*S(-1.25);v[2]+=w*(.008+.012*k)*Math.cos(s.f-1.0);v[3]+=w*(.020+.020*k)*S(.1,0);v[4]+=w*(.022+.026*k)*S(-1.75);v[22]+=w*(.6+.8*k)*S(-.9);
 if(sol){sol[1]+=w*(.012+.015*k)*S(-1.05);sol[2]+=w*(.008+.012*k)*Math.cos(s.f-.8);sol[3]-=w*(.018+.018*k)*S(.3,0);sol[4]+=w*(.022+.024*k)*S(-1.55)}}}

/* ---- binili ölüm ---- */
const KD_OLUM={saha:.55,tut:.80,dus:1.48},kdCnYum=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const KD_OLUM_KEMIK={neck_02:['on','b1'],neck1:['on','b2'],head:['on','bas'],frontUprL:['on','oU',1],frontUprR:['on','oU',-1],frontLwrL:['on','oL',1],frontLwrR:['on','oL',-1],rearUprL:['arka','aU',1],rearUprR:['arka','aU',-1],rearLwrL:['arka','aL',1],rearLwrR:['arka','aL',-1]};
// Zamanın fonksiyonu: aynı an her bilgisayarda aynı poz
function kdAtOlumPay(t,yan){
 const kalk=kdCnYum(0,KD_OLUM.saha,t),in_=Math.max(0,Math.min(1,(t-KD_OLUM.tut)/(KD_OLUM.dus-KD_OLUM.tut))),d=in_*in_,s=Math.max(0,t-KD_OLUM.dus),sek=s>0?Math.exp(-s*7)*Math.sin(s*17)*.075:0;
 return {saha:.88*kalk*(1-d),yat:yan*(1.53*d-sek),kalk,d,s,cirp:kalk*(1-in_)*Math.sin(t*15),y:-.03*d+Math.max(0,sek)*.5}}
function kdAtKemikler(m){return m.kdOlumB??=Object.entries(KD_OLUM_KEMIK).map(([n,q])=>{const b=m.obj.getObjectByName(n)||m.obj.getObjectByName(n.replace(/([LR])$/,'.$1'));return b?{b,k:q[1],s:q[2]||0,q:b.quaternion.clone()}:null}).filter(Boolean)}
function kdAtPozGeri(m){if(m.kdOlumOn){for(const v of m.kdOlumB)v.b.quaternion.copy(v.q);m.kdOlumOn=false}}
const KD_OLUM_M=Array.from({length:3},()=>new THREE.Matrix4());
function kdAtOlumPoz(m,o,x,z,yaw){
 const p=kdAtOlumPay(o.t,o.yan),B=kdAtKemikler(m),[A,C,D]=KD_OLUM_M,h=m.obj;o.saha=p.saha;
 // yaw · yan yatış (toynak çizgisi çevresinde) · şaha kalkış (kalça çevresinde)
 const px=-o.yan*.24*Math.sign(1);A.makeRotationY(yaw).setPosition(x,kdAtY(x,z)+p.y,z);
 A.multiply(C.makeTranslation(px,0,0)).multiply(C.makeRotationZ(p.yat)).multiply(C.makeTranslation(-px,0,0));
 A.multiply(C.makeTranslation(0,.98,-.60)).multiply(D.makeRotationX(-p.saha)).multiply(C.makeTranslation(0,-.98,.60));
 h.rotation.order='YXZ';A.decompose(h.position,h.quaternion,h.scale);h.updateMatrixWorld(true);
 const rq=h.getWorldQuaternion(new THREE.Quaternion()),k=p.kalk*(1-p.d),d=p.d,e=Math.min(1,p.s*2.2),aci={b1:-.30*k+.16*d,b2:-.22*k+.20*d,bas:.42*k+.10*d-.16*e,
  oU:v=>-1.05*k-.34*p.cirp*v-(.30+.16*v)*d,oL:v=>1.45*k+.30*p.cirp*v+(.42-.18*v)*d,aU:v=>.80*p.saha+(.16+.14*v)*d,aL:v=>-.12*k+(.24-.12*v)*d};
 for(const v of B){v.q.copy(v.b.quaternion);const a=aci[v.k];kdCnDon(null,v.b,rq,typeof a==='function'?a(v.s):a,0,0)}m.kdOlumOn=true;h.updateMatrixWorld(true)}
function kdAtOlumSes(o,x,z,ben){
 if(o.t>=.10&&!o.s1){o.s1=1;playSnd('at_kisne',x,z,ben?.62:.4,.90)}
 if(o.t>=KD_OLUM.dus-.04&&!o.s2){o.s2=1;playSnd('hy_yer',x,z,ben?.7:.45,.82);if(typeof kdTozFx==='function'){const y=kdAtY(x,z)+.08;kdTozFx(x,y,z,12,1.15,.6);kdTozFx(x+Math.sin(o.yaw)*.9,y,z+Math.cos(o.yaw)*.9,8,.9,.5)}if(ben&&typeof kdImpactKick==='function')kdImpactKick('castHeavy')}}
// die() çağırır; at ve binici olduğu yerde kalır
function kdAtOlumBasla(){
 const a=AT,o={t:0,saha:0,yan:Math.random()<.5?1:-1,yaw:me.obj.rotation.y};kdAtSahne=o;a.m.kdOlum=o;a.durum='olu';a.x=P.x;a.z=P.z;a.yaw=o.yaw;a.hiz=0;a.ey=null;
 if(me){me.an.reset();me.an.loop('ride');me.an.lock=99}}
function kdAtOlumTik(a,dt){
 const o=a.m?.kdOlum;if(!dead||!o){// yeniden doğuş: binici ayağa kalkar, at ahıra döner
  kdAtSahne=null;if(a.m){a.m.kdOlum=null;kdAtPozGeri(a.m)}
  if(mount===a.m){mSeq++;mount=null;P.ride=null;if(me){kdMountResetRider(me);me.an.reset();me.an.lock=0;me.an.loop('idle');me.obj.rotation.set(0,face,0);me.obj.position.set(P.x,P.y,P.z)}calc()}
  kdPetPuff(a.x,kdAtY(a.x,a.z),a.z,0xffc56a,1,1.5);AT=null;kdAtNo++;a.birak();kdAtTazele();log(kdAtAd()+' ahırda toparlanıyor. Madalyonla yeniden çağırabilirsin.','#c9b48a');return}
 o.t+=dt;kdAtOlumSes(o,a.x,a.z,true)}
/* karşı oyuncu: öldüğünde kendi atında aynı sahne oynar */
{const o=kdAtPeer;kdAtPeer=function(a,dt){
 const m=a.ctx?.[7],b=a.ctx?.[1];if(m?.id==='at'){
  if(a.ctx[18]){const q=m.kdOlum??={t:0,saha:0,yan:1,yaw:m.obj.rotation.y};q.t+=dt;kdAtOlumSes(q,a.p.x,a.p.z,false);if(b?.an?.cur?.getClip()?.name==='death'){b.an.reset();b.an.loop('ride');b.an.lock=99}}
  else if(m.kdOlum){kdAtPozGeri(m);m.kdOlum=null}}
 return o(a,dt)}}
window.__cn={ol:()=>{god=false;protT=0;hurtMe(1e9,true);return !!kdAtSahne},t:()=>kdAtSahne?.t,git:v=>{if(kdAtSahne)kdAtSahne.t=v},poz:kdAtOlumPay};
