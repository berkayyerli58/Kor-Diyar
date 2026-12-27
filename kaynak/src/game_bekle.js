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

// A removable upper-body layer. No root movement or weapon socket edits.
const kdRestMedia=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
function kdRestUndo(a){
 const q=a.kdRest;
 if(q?.active){for(const b of q.bones)b.node.quaternion.copy(b.base);q.active=false}
}
function kdRestTick(a,cls,dt,free){
 if(!free||kdRestMedia?.matches||a.an.lock>0||!/idle$/i.test(a.an.cur?.getClip()?.name||'')){
  if(a.kdRest)a.kdRest.t=0;
  return
 }
 let q=a.kdRest;
 if(!q){
  q=a.kdRest={t:0,phase:a.obj.id%17*.37,bones:[]};
  for(const name of ['Spine2','Head']){
   const node=kdRigBone(a.obj,name);
   if(node)q.bones.push({node,base:node.quaternion.clone(),head:name==='Head'})
  }
 }
 q.t+=dt;
 const t=q.t,p=(t+q.phase)%16,fade=Math.min(1,t/.6);
 const gesture=p>8&&p<11?Math.sin((p-8)*Math.PI/3)**2*fade:0;
 const breath=fade*Math.sin(t*1.85+q.phase)*.012;
 // Warrior checks his guard, Ninja glances sideways, Mage looks down, Moon lifts her chin.
 const yaw=cls==='nin'?-.23:cls==='war'?.13:cls==='mag'?-.09:.105;
 const nod=cls==='mag'?.16:cls==='spi'?-.105:cls==='war'?.09:.025;
 for(const b of q.bones){
  b.base.copy(b.node.quaternion);
  b.node.rotateY(yaw*gesture*(b.head?.76:.24));
  b.node.rotateX(b.head?nod*gesture-breath*.55:breath);
 }
 q.active=true
}
