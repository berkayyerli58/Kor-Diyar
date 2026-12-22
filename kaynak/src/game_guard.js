/* Yürüme koruması: kaybolan tuş bırakma olayı ve engele takılan otomatik yürüyüş. */
function kdKeyGuard(last,t){return !!(last&&last.repeat&&t-last.at>900)}
let kdLastKey=null;
function kdFreeKeys(){for(const k in keys)keys[k]=false;kdLastKey=null}
addEventListener('keydown',e=>{const same=kdLastKey?.code===e.code;kdLastKey={code:e.code,at:performance.now(),repeat:e.repeat||same&&kdLastKey.repeat};if(e.code==='MetaLeft'||e.code==='MetaRight')kdFreeKeys()},true);
// Kaydırma/sürükleme, sağ tık menüsü ve iletişim kutuları tuş bırakma olayını yutar.
addEventListener('keyup',e=>{keys[e.code]=false;if(kdLastKey?.code===e.code)kdLastKey=null},true);
document.addEventListener('dragstart',kdFreeKeys,true);
for(const n of ['prompt','confirm','alert']){const old=window[n]?.bind(window);if(old)window[n]=(...a)=>{kdFreeKeys();try{return old(...a)}finally{kdFreeKeys()}}}
// Otomatik yürüyüş ilerlemiyorsa bir kez yeni yol arar, yine olmazsa durur.
function kdProgress(g,x,z,dt){
 if(!g||Math.hypot(x-g.x,z-g.z)>.6)return {x,z,t:0,n:0};
 g.t+=dt;return g;
}
{let g=null,cmd=null;const old=runCmd;runCmd=function(dt){
 const r=old(dt);if(!r||!CMD){g=null;cmd=null;return r}
 if(cmd!==CMD){cmd=CMD;g=null}const n=g?.n||0;g=kdProgress(g,P.x,P.z,dt);if(!g.t)g.n=0;else g.n=n;
 if(g.t>1.3){g.t=.001;if(++g.n>1){cancelCmd();g=cmd=null;log('Yol kapalı. Başka bir noktayı seç.','#b9a98a');return false}CMD.path=null;CMD.rp=0;
  if(CMD.k!=='attack'){const last=CMD.k==='move'?cmd.goal:CMD.n||CMD.o;const p=last&&findPath(P.x,P.z,last.x,last.z);if(!p){cancelCmd();g=cmd=null;return false}CMD.path=p;CMD.i=0}}
 return r}}
{const old=goTo;goTo=function(x,z,then){const r=old(x,z,then);if(r&&CMD)CMD.goal={x,z};return r}}
{const old=update;update=function(dt){
 if(kdLastKey&&keys[kdLastKey.code]&&kdKeyGuard(kdLastKey,performance.now()))kdFreeKeys();
 old(dt);kdTickFit(dt)}}
// Sınama yardımcıları: kademe kuşan, klip ve açı seç.
window.__eq=t=>{P.lvl=Math.max(P.lvl,40);P.eq.silah=makeItem('silah',t*7,0,0);P.eq.zirh=makeItem('zirh',t*7,0,0);P.eq.silah.tier=P.eq.zirh.tier=t;P.eq.silah.gearClass=P.eq.zirh.gearClass=P.cls;calc();updWeapon();return t};
window.__pose=(clip,a,t)=>{face=0;me.obj.rotation.y=0;if(clip!=='idle'){me.an.reset();me.an.once(clip,1)}const n=Math.max(1,Math.round((t||.3)*30));yaw=a;pitch=.18;distT=dist=3.4;__step(n);yaw=a;pitch=.18;distT=dist=3.4;__step(1)};
window.__wear=()=>JSON.stringify([me.kdArmor?.model||null,!!wHold,me.an.cur?.getClip().name,kdTierKey(P.cls,P.eq.silah)]);
