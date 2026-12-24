/* =================== DARBE TEPKİSİ: yaratık darbenin geldiği yönden geriye esner ===================
   Klip değişmez, saldırısı kesilmez; gövde kısa süre darbe yönünde yatar ve yaylanıp toparlanır.
   Hafif vuruş 7–8°, kritik ve ağır vuruş 14–19° ister, sönümle bir kısmı görünür. İri yaratık az, patron çok az oynar. */
const KD_SARS=new Set(),kdSarsY=new THREE.Vector3(),kdSarsQ=new THREE.Quaternion();
function kdSarsVur(e,guc){
 if(!e?.obj||e.dead||e.kind==='stone'||e.kdDuel||e.an?.kdDown)return;const T=typeof KD_HYD_TIP!=='undefined'?KD_HYD[KD_HYD_TIP.get(e.type)]:null;
 const k=(e.chief?.28:T?.agir||e.elite?.5:1)*(cfgOf(e)?.quad?.72:1),dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz)||1,yan=(Math.random()-.5)*.5,eski=e.kdSarsD;
 e.kdSarsD={t:0,x:dx/d-dz/d*yan,z:dz/d+dx/d*yan,a:Math.min(.34,.15*guc)*k,b:eski?kdSarsAci(eski)*.5:0};KD_SARS.add(e)}
// ani itiş, sonra sönen yaylanma
const kdSarsAci=s=>{const u=Math.min(1,s.t/.055);return (s.a*u+s.b*(1-u))*Math.exp(-5.2*Math.max(0,s.t-.055))*Math.cos(8.5*Math.max(0,s.t-.055))};
{const o=hurtEnt;hurtEnt=function(e,m,k){const r=o.apply(this,arguments);if(k!=='dot'&&e&&!e.dead)kdSarsVur(e,(k==='secondary'?.7:k==='finisher'||k==='skill'?1.9:1)*(e.kdCritical?1.35:1));return r}}
{const o=update;update=function(dt){
 for(const e of KD_SARS){const s=e.kdSarsD;if(s?.r&&e.obj)e.obj.rotation.set(s.r[0],s.r[1],s.r[2],s.r[3])}
 o(dt);
 for(const e of KD_SARS){const s=e.kdSarsD;if(!s||e.dead||!e.obj?.parent||(s.t+=dt)>.75){e.kdSarsD=null;KD_SARS.delete(e);continue}
  const r=e.obj.rotation;s.r=[r.x,r.y,r.z,r.order];kdSarsY.set(s.z,0,-s.x).normalize();e.obj.quaternion.premultiply(kdSarsQ.setFromAxisAngle(kdSarsY,kdSarsAci(s)))}}}
window.__sars=()=>[...KD_SARS].map(e=>[e.type,+(e.kdSarsD.a*57.3).toFixed(1),+(kdSarsAci(e.kdSarsD)*57.3).toFixed(1)].join(' '));
window.__sarsVur=(k='normal')=>{const e=ents.filter(q=>q.kind==='mob'&&!q.dead).sort((a,b)=>d2(a)-d2(b))[0];hurtEnt(e,.01,k);const o=[e.type];for(let i=0;i<26;i++){window.__fast(1,33);if(i%3===0)o.push(((new THREE.Vector3(0,1,0).applyQuaternion(e.obj.quaternion).angleTo(new THREE.Vector3(0,1,0)))*57.3).toFixed(1))}return o.join(' ')};
