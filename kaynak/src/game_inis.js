/* =================== YUMUŞAK İNİŞ (285) ===================
   Binekten inince oyuncu bir karede yana ve yere ışınlanıyor, kamera da onunla sıçrıyordu.
   Oyun konumu yine anında değişir (kural aynı); yalnız görünen gövde eyerden yere kısa bir yayla iner, kamera arkasından yumuşakça gelir. */
const KD_INIS={t:1,sure:.42,g:[0,0,0],k:null,kt:1,ksure:.62};
const kdInisYum=u=>{u=Math.max(0,Math.min(1,u));return u*u*u*(u*(u*6-15)+10)};
// Binekten ayrılmadan hemen önce ve hemen sonra çağrılır: görünen yer farkı saklanır.
function kdInisBasla(x,y,z,ox=x,oz=z){
 const d=[x-P.x,y-P.y,z-P.z];if(!d.every(Number.isFinite)||Math.hypot(d[0],d[2])>4||Math.abs(d[1])>4)return;
 KD_INIS.t=0;KD_INIS.g=d;KD_INIS.kt=0;KD_INIS.k=[ox-P.x,0,oz-P.z]}// kamera binekteyken oyuncu noktasını izliyordu, kalçayı değil
function kdInisKay(dt){// gövde: yatayda eyerden yana kayar, dikeyde önce hafif kalkar sonra yere basar
 const I=KD_INIS;if(I.t>=1||!me)return;I.t=Math.min(1,I.t+dt/I.sure);const u=I.t,y=1-kdInisYum(u*1.12),dus=1-u*u,p=me.obj.position;
 p.x+=I.g[0]*y;p.z+=I.g[2]*y;p.y+=Math.max(0,I.g[1]*dus+.16*Math.sin(Math.PI*u))}
function kdInisKam(dt){const I=KD_INIS;if(I.kt>=1||!I.k)return [0,0,0];I.kt=Math.min(1,I.kt+dt/I.ksure);const y=1-kdInisYum(I.kt);return [I.k[0]*y,0,I.k[2]*y]}
/* Eyerdeki görünen yer: kalça kemiği binekliyken yükselir, ayakta duruş yüksekliği çıkarılır. */
function kdInisYer(){if(!me||!mount)return null;const h=kdRigBone(me.obj,'Hips');if(!h)return null;me.obj.updateWorldMatrix(true,true);const v=h.getWorldPosition(new THREE.Vector3());return [v.x,v.y-(CLASSES[P.cls]?.h||1.8)*.53,v.z,P.x,P.z]}
{const o=kdAtInis;kdAtInis=function(){const y=kdInisYer(),v=mount,r=o.apply(this,arguments);if(y&&v&&!mount)kdInisBasla(...y);return r}}
{const o=rideMount;rideMount=async function(id){const y=!id?kdInisYer():null,v=mount,r=o.apply(this,arguments);if(y&&v&&!mount&&!dead&&!DGS.on)kdInisBasla(...y);return r}}
