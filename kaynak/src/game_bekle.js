/* Hayvanların bekleyişi ve eğimli zemine uyumu. Yalnız görüntüdür: hareket, saldırı ve hedef mantığına dokunmaz. */
function kdBekleSec(an,ot){
 // Klip bitmeden değişmez; her hayvan kendi rastgele sırasını izler.
 const b=an.kdBk??={n:'idle',t:Math.random()*3.5},A=an.c.acts;
 if(b.t>0)return b.n;const z=Math.random();
 b.n=b.n!=='idle'?'idle':z<(ot?.62:.34)&&A.idle_ot?'idle_ot':A.idle_bak?'idle_bak':'idle';
 b.t=b.n==='idle'?1.5+Math.random()*(ot?2.5:5):A[b.n].getClip().duration;return b.n}
{const o=Anim.prototype.loop;Anim.prototype.loop=function(n,ts,dt){
 if(this.lock<=0&&this.c?.acts?.idle_bak){
  if(n==='idle'&&this.kdSakin){const k=kdBekleSec(this,this.kdOt);if(k!=='idle')return o.call(this,k,1,dt)}else if(this.kdBk){this.kdBk.n='idle';this.kdBk.t=1+Math.random()*3}}
 return o.call(this,n,ts,dt)}
 const u=Anim.prototype.update;Anim.prototype.update=function(dt){if(this.kdBk&&this.kdSakin)this.kdBk.t-=dt;return u.call(this,dt)}}
const KD_OTCUL=/rabbit|sheep|pig|stag|ibex|goat|buffalo|aurochs|rhino|longhorn|fawn|ram|bull|deer|bison|_ox|goat/;
/* Dört ayaklı hayvan yamaca paralel durur. Zemin saniyede birkaç kez okunur, açı yumuşak izlenir. */
function kdEgim(e,dt,d){
 const an=e.an,A=an?.c?.acts?.idle?.getClip?.().userData;if(!A?.kdAnimal)return;
 an.kdSakin=e.state==='idle'&&!e.guard;if(an.kdOt===undefined)an.kdOt=KD_OTCUL.test(cfgOf(e).model||'');
 if(d>90)return;const r=e.obj.rotation;if(r.order!=='YXZ')r.order='YXZ';
 e.egT=(e.egT||0)-dt;if(e.egT<=0){e.egT=d<30?.08:.3;const s=Math.max(.5,sizeOf(e)*1.2),a=Math.sin(r.y),b=Math.cos(r.y),h=(x,z)=>H(e.x+x,e.z+z);
  e.egX=clamp(-Math.atan2(h(a*s,b*s)-h(-a*s,-b*s),2*s)*.92,-.55,.55);e.egZ=clamp(Math.atan2(h(b*s*.4,-a*s*.4)-h(-b*s*.4,a*s*.4),.8*s)*.8,-.4,.4)}
 const k=Math.min(1,dt*7);r.x+=(e.egX-r.x)*k;r.z+=(e.egZ-r.z)*k}
