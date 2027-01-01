/* =================== TEMAS: silah hedefin gerçek boyuna ve yerine ulaşır ===================
   Vuruş tabloları göğüs hizasında çizildi; tavşan, tilki, domuz gibi alçak hedeflerde silah
   yaratığın üstünden geçiyordu. İki görsel düzeltme yapılır, hasar anı ve hasar değişmez:
   1) Gövde ve silah kolu temas anına doğru hedefin orta yüksekliğine eğilir, sonra geri gelir.
   2) Son adım, silahın ölçülmüş erimi hedefe tam hasar anında yetişecek kadar uzar.
   Erim, yükseklik ve tam eğilmişken kalan erim gerçek modelde, hasar karesinde ölçüldü (metre). */
const KD_TEMAS=Object.freeze({
 war:[[1.29,1.48,.98],[1.64,1.94,1.58],[1.63,1.60,1.53],[1.62,1.26,1.60]],
 spi:[[1.35,1.37,1.05],[1.23,1.72,1.02],[1.04,1.36,.69],[1.40,1.21,1.17]],
 // Point 34 cm along the blade on the Ninja rig at contact, upright and at full lean.
 dagger:[[1.115,1.091,0.904],[1.097,1.276,0.961],[1.139,0.925,0.859],[1.123,0.928,0.891]],
 nin:[[.67,1.39,.67],[.71,1.39,.59],[.64,.88,.51],[.57,1.50,.49],[.51,1.23,.51],[.55,1.44,.41]]});
const KD_TEMAS_ACI=.66,KD_TEMAS_ADIM=.62,KD_TEMAS_BATIS=.08;
function kdTemasOlcu(cls,adim,uzak,yaricap,orta,ilerleme){
 const o=KD_TEMAS[cls]?.[adim];if(!o||![uzak,yaricap,orta,ilerleme].every(Number.isFinite))return {aci:0,ek:0};
 const [erim,boy,egik]=o,kol=cls==='dagger'?.70:cls==='nin'?.95:1.35,aci=Math.max(0,Math.min(KD_TEMAS_ACI,Math.asin(Math.max(0,Math.min(.95,(boy-orta-.12)/kol)))));
 return {aci,ek:Math.max(0,Math.min(KD_TEMAS_ADIM,uzak-yaricap-(erim+(egik-erim)*aci/KD_TEMAS_ACI)+KD_TEMAS_BATIS-ilerleme))};
}
// Hedefin orta yüksekliği: ölçülmüş gövde kutusu, oyuncunun bastığı zemine göre.
function kdTemasOrta(e){
 const b=e.obj?.userData?.kdPickBounds,h=b?(b[4]-b[1])*Math.abs(e.obj.scale?.y||1):1.6*sizeOf(e);
 return Math.max(.18,Math.min(2.2,h*.55))+(H(e.x,e.z)-gY(P.x,P.z));
}
{const o=basicAttack;basicAttack=function(){
 const once=ATK.start;o.apply(this,arguments);if(ATK.start===once||!ATK.on)return;ATK.temas=null;
 const t=ATK.t;if(ATK.ranged||mount||ATK.actor!==me||!kdAttackable(t)||t.kind==='boss'&&sizeOf(t)>2.2)return;
 const p=Math.max(0,Math.min(1,(ATK.hitAt-ATK.start)/Math.max(.03,ATK.advanceEnd-ATK.start))),m=kdTemasOlcu(P.cls==='nin'&&/^kd_nin_d_atk[1-4]$/.test(ATK.clip)?'dagger':P.cls,ATK.adim,d2(t),kdBodyRadius(t),kdTemasOrta(t),ATK.advance*p*p*(3-2*p));
 ATK.temas={...m,gitti:0,clip:ATK.clip};
}}
{const o=tickAttackAdvance;tickAttackAdvance=function(){
 o();const m=ATK.temas;if(!ATK.on||!m||m.ek<=.005||dead||dash||mount||moving||ATK.actor!==me||!kdAttackable(ATK.t))return;
 const u=Math.max(0,Math.min(1,(now-ATK.start)/Math.max(.03,ATK.hitAt-ATK.start))),hedef=m.ek*u*u*(3-2*u);let kalan=hedef-m.gitti;m.gitti=hedef;
 const dx=ATK.t.x-P.x,dz=ATK.t.z-P.z,d=Math.hypot(dx,dz);if(d<.05)return;
 while(kalan>1e-6){const s=Math.min(.10,kalan),x=P.x+dx/d*s,z=P.z+dz/d*s;if(!kdAdvanceClear(P.x,P.z,x,z))break;P.x=x;P.z=z;kalan-=s}
}}
// Ağırlık temasta tamdır; hazırlıkta yavaş girer, devamında yumuşak çıkar.
function kdTemasAgirlik(t,temas,son){
 const s=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
 return t<=temas?s((t-temas*.30)/(temas*.62)):1-s((t-temas-(son-temas)*.22)/((son-temas)*.70));
}
function kdTemasPoz(actor){
 const m=ATK.temas;if(!m||!m.aci||!ATK.on||ATK.actor!==actor||actor.an?.cur?.getClip()?.name!==m.clip||actor.kdMounted)return;
 const w=kdTemasAgirlik(now-ATK.start,ATK.hitAt-ATK.start,ATK.end-ATK.start)*actor.an.cur.getEffectiveWeight();if(w<.004)return;
 const layer=kdRigLayer(actor,'kdTemasLayer'),eks=new THREE.Vector3(1,0,0).applyQuaternion(kdRigQuat(actor.obj)),cevir=(ad,k)=>{const b=kdRigBone(actor.obj,ad);if(!b)return;kdRigSave(layer,b);kdRigSetWorld(b,new THREE.Quaternion().setFromAxisAngle(eks,m.aci*w*k).multiply(kdRigQuat(b)))};
 for(const [n,k] of [['Spine',.13],['Spine1',.14],['Spine2',.15]])cevir(n,k);
 const cift=P.cls==='nin'||ATK.heavy&&P.cls==='war';cevir('RightArm',.62);if(cift)cevir('LeftArm',.62);cevir('Neck',-.10);
}
{const o=kdWeaponRigAfterPose;kdWeaponRigAfterPose=function(actor,dt,mounted){o(actor,dt,mounted);if(!mounted)kdTemasPoz(actor)}}
{const o=kdWeaponRigRestore;kdWeaponRigRestore=function(actor){kdRigUndo(actor?.kdTemasLayer);return o(actor)}}
// Hançer izi, eğilme uygulandıktan sonraki gerçek ağız yerinden çizilir.
if(typeof kdNinIz==='function'){const iz=kdNinIz;kdNinIz=a=>{if(dead)iz(a)};const o=kdWeaponRigAfterPose;kdWeaponRigAfterPose=function(actor,dt,mounted){o(actor,dt,mounted);if(actor?.kdNin)iz(actor)}}
