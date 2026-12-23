
/* =================== AYARLAR (oyuncu) =================== */
P.ctl=Object.assign({sens:1,zoom:1,smooth:1,clickMove:true,autoAtk:true,autoLoot:false,lootF:{gold:true,pot:true,equip:false,book:true,mat:true,rare:true,minRar:2},follow:40,dmgNums:true,names:true,aoeAim:true},P.ctl||{});

/* =================== YOL BULMA: önbellekli ızgara + A* =================== */
const NG=2,NN=Math.ceil(SIZE/NG);const WGRID=new Uint8Array(NN*NN);// 0 bilinmiyor, 1 yürünür, 2 engel
const gi=(x,z)=>[Math.floor((x+HALF)/NG),Math.floor((z+HALF)/NG)];
const gc=(i,j)=>[i*NG-HALF+NG/2,j*NG-HALF+NG/2];
function cellOk(i,j){if(i<0||j<0||i>=NN||j>=NN)return false;const k=j*NN+i;let v=WGRID[k];if(!v){const [x,z]=gc(i,j);v=WGRID[k]=walkable(x,z)?1:2}return v===1}
function losOk(ax,az,bx,bz){const d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/1);for(let k=1;k<=n;k++){const t=k/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;const [i,j]=gi(x,z);if(!cellOk(i,j))return false}return true}
function findPath(sx,sz,tx,tz){if(losOk(sx,sz,tx,tz))return[[tx,tz]];
 let [ti,tj]=gi(tx,tz);if(!cellOk(ti,tj)){let best=null;for(let r=1;r<6&&!best;r++)for(let a=-r;a<=r;a++)for(const [di,dj] of [[a,-r],[a,r],[-r,a],[r,a]])if(!best&&cellOk(ti+di,tj+dj))best=[ti+di,tj+dj];if(!best)return null;[ti,tj]=best}
 const [si,sj]=gi(sx,sz);const key=(i,j)=>j*NN+i;const open=[[0,si,sj]],g=new Map([[key(si,sj),0]]),from=new Map();let it=0;const hh=(i,j)=>Math.hypot(i-ti,j-tj);
 while(open.length&&it++<24000){let bi=0;for(let k=1;k<open.length;k++)if(open[k][0]<open[bi][0])bi=k;const [,ci,cj]=open.splice(bi,1)[0];if(ci===ti&&cj===tj){const pts=[];let k=key(ci,cj);while(k!==undefined&&k!==key(si,sj)){pts.push(gc(k%NN,Math.floor(k/NN)));k=from.get(k)}pts.reverse();pts[pts.length-1]=[tx,tz];
   const out=[];let ax=sx,az=sz,i0=0;while(i0<pts.length){let j=pts.length-1;while(j>i0&&!losOk(ax,az,pts[j][0],pts[j][1]))j--;out.push(pts[j]);[ax,az]=pts[j];i0=j+1}return out}
  const cg=g.get(key(ci,cj));for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){if(!di&&!dj)continue;const ni=ci+di,nj=cj+dj;if(!cellOk(ni,nj))continue;if(di&&dj&&(!cellOk(ci+di,cj)||!cellOk(ci,cj+dj)))continue;
   const ng=cg+(di&&dj?1.414:1),nk=key(ni,nj);if(ng<(g.get(nk)??1e9)){g.set(nk,ng);from.set(nk,key(ci,cj));open.push([ng+hh(ni,nj),ni,nj])}}}return null}

/* =================== KARAKTER KONTROLCÜSÜ: tek emir =================== */
let CMD=null;// {k:'move'|'attack'|'npc'|'pick'|'seal', ...}
function cancelCmd(){CMD=null;mark.visible=false}
function goTo(x,z,then){const p=findPath(P.x,P.z,x,z);if(!p){log('Oraya ulaşılamıyor.','#ff8a70');showMark(x,z,true);return false}CMD={k:'move',path:p,i:0,then};return true}
function cmdAttack(e){setTarget(e);CMD={k:'attack',e,path:null,rp:0,lx:e.x,lz:e.z}}
function cmdNpc(n){CMD={k:'npc',n,path:findPath(P.x,P.z,n.x,n.z)||[[n.x,n.z]],i:0}}
function cmdPick(o){CMD={k:'pick',o,path:findPath(P.x,P.z,o.x,o.z)||[[o.x,o.z]],i:0}}
function followPath(c,spd,dt,stopAt=.3){if(!c.path||c.i>=c.path.length)return true;const [tx,tz]=c.path[c.i];const dx=tx-P.x,dz=tz-P.z,d=Math.hypot(dx,dz);
 const last=c.i===c.path.length-1;if(d<(last?stopAt:.6)){c.i++;return c.i>=c.path.length}
 const s=Math.min(d,spd*dt);const nx=P.x+dx/d*s,nz=P.z+dz/d*s;let moved=false;if(walkable(nx,nz)){P.x=nx;P.z=nz;moved=true}else{if(walkable(nx,P.z)){P.x=nx;moved=true}if(walkable(P.x,nz)){P.z=nz;moved=true}}
 face=Math.atan2(dx,dz);c.stuck=moved?0:(c.stuck||0)+dt;if(c.stuck>.8){c.path=findPath(P.x,P.z,c.path[c.path.length-1][0],c.path[c.path.length-1][1]);c.i=0;c.stuck=0;if(!c.path)return true}return false}
function runCmd(dt){if(!CMD||dead||dash)return false;const spd=CFG.player.walk*(1+S.mspd/100);const atking=me&&me.an.lock>0&&me.an.cur&&/atk|kick|power|cast|kd_magic_|kd_wsk_/.test(me.an.cur.getClip().name)&&!kdFlowFree();
 if(CMD.k==='move'){if(atking)return false;const done=followPath(CMD,spd,dt);if(done){const t=CMD.then;cancelCmd();if(t)t()}return !done}
 if(CMD.k==='attack'){const e=CMD.e;if(!e||e.dead){cancelCmd();return false}const d=d2(e),r=reach(e);if(d>P.ctl.follow+20){cancelCmd();log('Hedef çok uzaklaştı.','#b9a98a');return false}
  if(d>r+.2){if(atking)return false;CMD.rp-=dt;if(!CMD.path||CMD.rp<=0||Math.hypot(e.x-CMD.lx,e.z-CMD.lz)>2.5){CMD.path=findPath(P.x,P.z,e.x,e.z)||[[e.x,e.z]];CMD.i=0;CMD.rp=.7;CMD.lx=e.x;CMD.lz=e.z}followPath(CMD,spd,dt,r*.6);return true}
  faceTo(e);if(P.ctl.autoAtk||keys.Space)basicAttack();return false}
 if(CMD.k==='npc'){const n=CMD.n;if(Math.hypot(P.x-n.x,P.z-n.z)<3.2){face=Math.atan2(n.x-P.x,n.z-P.z);cancelCmd();NPC_OPEN=n;n.open();return false}if(atking)return false;followPath(CMD,spd,dt,2.5);return true}
 if(CMD.k==='pick'){const o=CMD.o;if(!o.d){cancelCmd();return false}if(Math.hypot(P.x-o.x,P.z-o.z)<loot().pickRange*.8){pickDrop(o);cancelCmd();return false}if(atking)return false;followPath(CMD,spd,dt,1);return true}
 return false}
let NPC_OPEN=null;// NPC'den uzaklaşınca menüleri kapat
function npcWatch(){if(!NPC_OPEN)return;if(Math.hypot(P.x-NPC_OPEN.x,P.z-NPC_OPEN.z)>9){const id=NPC_OPEN.id;NPC_OPEN=null;if(id==='demirci'){$('#wUp').hidden=true}else $('#wSys').hidden=true}}
// NPC menüleri yalnızca yanındayken
talk=function(n){CMD=null;cmdNpc(n)};
talkNear=function(){const n=NPCS.slice().sort((a,b)=>Math.hypot(P.x-a.x,P.z-a.z)-Math.hypot(P.x-b.x,P.z-b.z))[0];if(n&&Math.hypot(P.x-n.x,P.z-n.z)<8)cmdNpc(n);else log('Yakında konuşulacak kimse yok.','#b9a98a')};

/* =================== İŞARETLER: tıklama noktası, hedef halkası, alan önizleme =================== */
const mark=new THREE.Mesh(new THREE.RingGeometry(.55,.75,40),fxMat(0xf3d36a,.9));mark.rotation.x=-Math.PI/2;mark.visible=false;scene.add(mark);let markT=0;
function showMark(x,z,bad){mark.position.set(x,gY(x,z)+.08,z);mark.material.color.set(bad?0xff5040:0xf3d36a);mark.visible=true;markT=bad?.6:1}
const tRing=new THREE.Mesh(new THREE.RingGeometry(.92,1,64),new THREE.MeshBasicMaterial({color:0xff4a3a,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));tRing.rotation.x=-Math.PI/2;tRing.visible=false;scene.add(tRing);
const aoe=new THREE.Group();{const a=new THREE.Mesh(new THREE.RingGeometry(.96,1,64),fxMat(0x9fd0ff,.9));const b=new THREE.Mesh(new THREE.CircleGeometry(1,48),fxMat(0x6ab8ff,.12));a.rotation.x=b.rotation.x=-Math.PI/2;aoe.add(a,b)}aoe.visible=false;scene.add(aoe);
let AIM=null;// {i, x, z}
function tickMarks(dt){if(mark.visible){markT-=dt;const k=Math.max(0,markT);mark.scale.setScalar(.6+k*.6);mark.material.opacity=k;if(markT<=0)mark.visible=false}
 if(target&&!target.dead){const s=target.kind==='stone'?2.8:target.kind==='boss'?1.6*sizeOf(target):.9*sizeOf(target)+.2;tRing.visible=true;tRing.position.set(target.x,H(target.x,target.z)+.07,target.z);tRing.scale.setScalar(s);
  tRing.material.color.set(target.kind==='boss'?0xc040ff:target.kind==='stone'?0x6ad8ff:target.elite?0xffa030:0xff4a3a);tRing.rotation.z+=dt*.6}else tRing.visible=false}

/* =================== GİRDİ YÖNETİCİSİ =================== */
const RC=new THREE.Raycaster(),NDC=new THREE.Vector2();
function groundAt(cx,cy){NDC.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);RC.setFromCamera(NDC,camera);const o=RC.ray.origin,d=RC.ray.direction;let prev=0;
 for(let t=1;t<320;t+=1.5){const x=o.x+d.x*t,z=o.z+d.z*t,y=o.y+d.y*t;if(y<gY(x,z)){let a=prev,b=t;for(let k=0;k<10;k++){const m=(a+b)/2;const xm=o.x+d.x*m,zm=o.z+d.z*m;if(o.y+d.y*m<gY(xm,zm))b=m;else a=m}return[o.x+d.x*b,o.z+d.z*b]}prev=t}return null}
const pv=new THREE.Vector3();
function hoverAt(cx,cy){let best=null,bd=46,kind='';const scr=(x,y,z)=>{pv.set(x,y,z).project(camera);if(pv.z>1)return 1e9;return Math.hypot((pv.x*.5+.5)*innerWidth-cx,(-pv.y*.5+.5)*innerHeight-cy)};
 for(const e of ents){if(e.dead||!e.obj.visible||d2(e)>90)continue;const s=sizeOf(e),hy=e.kind==='stone'?2.4:1.2*s;const d=Math.min(scr(e.x,H(e.x,e.z)+hy,e.z),scr(e.x,H(e.x,e.z)+hy*.4,e.z))-(e.kind==='boss'?34:e.kind==='stone'?22:6*s);if(d<bd){bd=d;best=e;kind=e.kind}}
 for(const n of NPCS){const d=Math.min(scr(n.x,gY(n.x,n.z)+1.2,n.z),scr(n.x,gY(n.x,n.z)+.5,n.z))-10;if(d<bd){bd=d;best=n;kind='npc'}}
 for(const o of DROPS){if(!o.d)continue;const d=scr(o.x,gY(o.x,o.z)+.2,o.z)+4;if(d<bd){bd=d;best=o;kind='drop'}}return best?{o:best,kind}:null}
const CUR=k=>`url(assets/ui/cur_${k}.png) 3 3, ${k==='no'?'not-allowed':k==='move'?'default':'pointer'}`;
let curK='';function setCur(k){if(k!==curK){curK=k;cv.style.cursor=CUR(k)}}
let drag=null,hovT=0,hov=null,lastMove=null;
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{if(drag)return;drag={x:e.clientX,y:e.clientY,moved:0,b:e.button,id:e.pointerId};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{lastMove=e;if(drag&&drag.id===e.pointerId){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;
 if(drag.moved>5&&(drag.b===2||drag.b===0)){yaw-=dx*.006*P.ctl.sens;pitch=clamp(pitch+dy*.005*P.ctl.sens,.05,1.3)}}});
cv.addEventListener('pointerup',e=>{const d=drag;drag=null;try{cv.releasePointerCapture(e.pointerId)}catch(_){}if(!d||d.moved>5||!started)return;
 if(d.b===2){if(AIM){AIM=null;aoe.visible=false}return}
 if(d.b===0)worldClick(e.clientX,e.clientY)});
cv.addEventListener('wheel',e=>{distT=clamp(distT+Math.sign(e.deltaY)*1.5*P.ctl.zoom,3.5,32)},{passive:true});
function worldClick(cx,cy){if(dead)return;
 if(AIM){const g=groundAt(cx,cy);if(g){castAim(AIM.i,g[0],g[1])}return}
 const h=hoverAt(cx,cy);
 if(h){if(h.kind==='npc'){talk(h.o);return}if(h.kind==='drop'){cmdPick(h.o);return}cmdAttack(h.o);return}
 if(!P.ctl.clickMove)return;const g=groundAt(cx,cy);if(!g)return;if(goTo(g[0],g[1]))showMark(g[0],g[1]);setTarget(null)}
function tickHover(dt){hovT-=dt;if(hovT>0||!lastMove||drag)return;hovT=.07;
 if(AIM){const g=groundAt(lastMove.clientX,lastMove.clientY);if(g){AIM.x=g[0];AIM.z=g[1];const s=skStat(AIM.i);aoe.visible=true;aoe.position.set(g[0],gY(g[0],g[1])+.1,g[1]);aoe.scale.setScalar(s.radius);const far=Math.hypot(g[0]-P.x,g[1]-P.z)>AIM_RANGE;aoe.children[0].material.color.set(far?0xffb060:0x9fd0ff)}setCur('aim');return}
 hov=hoverAt(lastMove.clientX,lastMove.clientY);if(!hov){setCur('move');return}
 setCur(hov.kind==='npc'?(hov.o.id==='tuccar'?'shop':'talk'):hov.kind==='drop'?'grab':hov.kind==='boss'?'boss':hov.kind==='stone'?'seal':'atk')}
// klavye: hareket tuşu tüm otomatik emirleri iptal eder
addEventListener('keydown',e=>{if(typing(e)||!started)return;if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))cancelCmd();if(e.code==='Escape'){cancelCmd();if(AIM){AIM=null;aoe.visible=false}}});
// Tab: yakındaki düşmanlar arasında dolaş
let tabI=0;function tabTarget(){const l=ents.filter(e=>!e.dead&&e.obj.visible&&d2(e)<35).sort((a,b)=>d2(a)-d2(b));if(!l.length)return;tabI=(tabI+1)%l.length;if(target&&l[tabI]===target)tabI=(tabI+1)%l.length;setTarget(l[tabI])}

/* =================== İSİM VE CAN GÖSTERGELERİ (havuzlu) =================== */
const NP=[];for(let i=0;i<22;i++){const el=document.createElement('div');el.className='np';el.innerHTML='<span></span><i><b></b></i>';$('#lootL').appendChild(el);NP.push({el,n:el.firstChild,b:el.querySelector('b'),i:el.querySelector('i'),e:null,txt:''})}
function tickNames(){if(frameN%2)return;const w=innerWidth,h=innerHeight;let k=0;
 if(P.ctl.names){const l=ents.filter(e=>!e.dead&&e.obj.visible&&d2(e)<38);if(target&&!target.dead&&!l.includes(target))l.push(target);l.sort((a,b)=>d2(a)-d2(b));
  for(const e of l){if(k>=NP.length)break;const c=cfgOf(e);const s=sizeOf(e),hy=e.kind==='stone'?5.6:e.kind==='boss'?2.75*s:2.65*s;tv.set(e.x,H(e.x,e.z)+hy,e.z).project(camera);if(tv.z>1)continue;
   const p=NP[k++];const cls='np '+(e.kind==='boss'?'boss':e.kind==='stone'?'seal':e.elite?'elite':e.state==='chase'?'aggr':'')+(e===target?' sel':'');if(p.el.className!==cls)p.el.className=cls;
   const txt=`Sv.${c.lvl} ${e.elite?'Elit ':''}${c.name}`;if(p.txt!==txt){p.n.textContent=txt;p.txt=txt}const f=e.hp/e.maxhp;p.i.style.display=(f<1||e===target)?'':'none';p.b.style.width=(f*100).toFixed(1)+'%';
   p.el.style.display='';p.el.style.transform=`translate(${((tv.x*.5+.5)*w)|0}px,${((-tv.y*.5+.5)*h)|0}px) translate(-50%,-100%)`}}
 for(;k<NP.length;k++)if(NP[k].el.style.display!=='none')NP[k].el.style.display='none'}

/* =================== VFX MOTORU =================== */
const VQ=()=>Q.name==='Düşük'?.45:Q.name==='Orta'?.7:1;// kaliteye göre yoğunluk
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const TX={
 soft:canvasTex(64,64,(x,w)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}),
 arc:canvasTex(256,32,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.7,'rgba(255,255,255,.65)');g.addColorStop(1,'#fff');x.fillStyle=g;x.fillRect(0,0,w,h);const v=x.createLinearGradient(0,0,0,h);v.addColorStop(0,'rgba(0,0,0,1)');v.addColorStop(.5,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,1)');x.globalCompositeOperation='destination-out';x.fillStyle=v;x.fillRect(0,0,w,h)}),
 crack:canvasTex(256,256,(x)=>{x.strokeStyle='#fff';x.lineCap='round';const br=(px,py,a,l,wd,d)=>{if(d>5||l<6)return;const nx=px+Math.cos(a)*l,ny=py+Math.sin(a)*l;x.lineWidth=wd;x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();br(nx,ny,a+R(-.5,.5),l*.72,wd*.7,d+1);if(Math.random()<.5)br(nx,ny,a+R(-1.2,1.2),l*.55,wd*.6,d+1)};for(let i=0;i<9;i++)br(128,128,i/9*6.283+R(-.2,.2),R(26,40),5,0)}),
 glyph:canvasTex(256,256,(x)=>{x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.arc(128,128,118,0,7);x.stroke();x.lineWidth=2;x.beginPath();x.arc(128,128,100,0,7);x.stroke();for(let i=0;i<12;i++){const a=i/12*6.283;x.save();x.translate(128+Math.cos(a)*109,128+Math.sin(a)*109);x.rotate(a);x.beginPath();x.moveTo(-5,-5);x.lineTo(5,0);x.lineTo(-5,5);x.moveTo(0,-6);x.lineTo(0,6);x.stroke();x.restore()}
  x.lineWidth=3;for(let i=0;i<6;i++){const a=i/6*6.283;x.beginPath();x.moveTo(128+Math.cos(a)*60,128+Math.sin(a)*60);x.lineTo(128+Math.cos(a+2.094)*60,128+Math.sin(a+2.094)*60);x.stroke()}})};
const vMat=(map,col,op=1)=>poolMat(map,col,op);
const GEO={plane:new THREE.PlaneGeometry(1,1),arc:new THREE.RingGeometry(.75,1,48,1,0,2.4),disc:new THREE.CircleGeometry(1,48)};
// yere yatırılmış doku (çatlak, glif, yanık)
function decal(x,z,tex,col,size,life,op=.9,spin=0){const m=new THREE.Mesh(GEO.plane,vMat(tex,col,op));m.rotation.x=-Math.PI/2;m.position.set(x,gY(x,z)+.06,z);m.scale.setScalar(size);addFx(m,life,(f,k)=>{m.material.opacity=op*(k<.15?k/.15:1-Math.max(0,(k-.5)/.5));m.rotation.z+=spin/60})}
// kavisli kılıç hilali
function slashArc(x,y,z,rotY,r,col,life=.28,tilt=0,sweep=2.4){const m=new THREE.Mesh(GEO.arc,vMat(TX.arc,col,1));m.position.set(x,y,z);m.rotation.set(-Math.PI/2+tilt,0,rotY);m.scale.setScalar(r);
 addFx(m,life,(f,k)=>{m.rotation.z=rotY-sweep*.5+k*sweep;m.material.opacity=1-k*k;m.scale.setScalar(r*(1+k*.15))})}
// parlak çakma noktası
function flash(x,y,z,col,size,life=.18){const m=new THREE.Mesh(GEO.plane,vMat(TX.soft,col,1));m.position.set(x,y,z);m.scale.setScalar(size);addFx(m,life,(f,k)=>{m.quaternion.copy(camera.quaternion);m.scale.setScalar(size*(1+k));m.material.opacity=1-k})}
// yıldırım: kırıklı yol boyunca ince silindirler
const boltGeo=new THREE.CylinderGeometry(.06,.06,1,5,1,true);boltGeo.translate(0,.5,0);
function bolt(x,z,h,col){const g=new THREE.Group();let px=x+R(-1.5,1.5),py=gY(x,z)+h,pz=z+R(-1.5,1.5);const n=8;const gy=gY(x,z);
 for(let i=1;i<=n;i++){const t=i/n;const nx=lerp(px,x,t)+(i<n?R(-.8,.8):0),ny=lerp(gy+h,gy,t),nz=lerp(pz,z,t)+(i<n?R(-.8,.8):0);const a=new THREE.Vector3(px,py,pz),b=new THREE.Vector3(nx,ny,nz);const m=new THREE.Mesh(boltGeo,vMat(null,col,1));m.position.copy(a);m.scale.set(1,a.distanceTo(b),1);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());g.add(m);px=nx;py=ny;pz=nz}
 scene.add(g);fx.push({mesh:g,life:.32,t:0,upd:(f,k)=>{g.children.forEach(c=>c.material.opacity=(1-k)*(Math.random()<.3?.4:1))}});flash(x,gY(x,z)+.4,z,col,4,.25)}
// tek, havuzlu dinamik ışık
const vLight=new THREE.PointLight(0xffffff,0,14,2);scene.add(vLight);let vLT=0;function lightBurst(x,y,z,col,i=30,t=.3){vLight.position.set(x,y,z);vLight.color.set(col);vLight.intensity=i;vLT=t}
function tickVLight(dt){if(vLT>0){vLT-=dt;vLight.intensity*=.86;if(vLT<=0)vLight.intensity=0}}

/* ---- silah izi (şerit) ---- */
const TRN=14;const trailGeo=new THREE.BufferGeometry();trailGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(TRN*2*3),3));trailGeo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(TRN*2*2),2));
{const idx=[];for(let i=0;i<TRN-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}trailGeo.setIndex(idx);const uv=trailGeo.attributes.uv;for(let i=0;i<TRN;i++){uv.setXY(i*2,i/(TRN-1),0);uv.setXY(i*2+1,i/(TRN-1),1)}}
const trailMat=vMat(canvasTex(64,16,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'#fff');x.fillStyle=g;x.fillRect(0,0,w,h)}),0xcfe6ff,.85);
const trail=new THREE.Mesh(trailGeo,trailMat);trail.frustumCulled=false;trail.visible=false;scene.add(trail);const TP=[];let trailOn=0;
const _a=new THREE.Vector3(),_b=new THREE.Vector3();
function bladePts(){if(!HAND||!FIT)return null;let len=FIT.len;if(wHold)len=wHold.children[0].userData.len;const base=FIT.grip.clone().addScaledVector(FIT.dir,len*.22),tip=FIT.grip.clone().addScaledVector(FIT.dir,len*.98);
 if(wHold){const ws=new THREE.Vector3();HAND.getWorldScale(ws);base.copy(FIT.grip).addScaledVector(FIT.dir,len*.22/ws.x);tip.copy(FIT.grip).addScaledVector(FIT.dir,len*.98/ws.x)}HAND.updateWorldMatrix(true,false);return[HAND.localToWorld(base),HAND.localToWorld(tip)]}
function tickTrail(dt){const att=me&&me.an.lock>0&&me.an.cur&&/atk|kick|power/.test(me.an.cur.getClip().name);if(att)trailOn=.12;else trailOn-=dt;
 if(trailOn>0){const b=bladePts();if(b){TP.unshift([b[0].clone(),b[1].clone()]);if(TP.length>TRN)TP.length=TRN}}else{TP.length=Math.max(0,TP.length-2)}
 trail.visible=TP.length>2;if(!trail.visible)return;const p=trailGeo.attributes.position;for(let i=0;i<TRN;i++){const s=TP[Math.min(i,TP.length-1)];p.setXYZ(i*2,s[0].x,s[0].y,s[0].z);p.setXYZ(i*2+1,s[1].x,s[1].y,s[1].z)}p.needsUpdate=true;
 const it=P.eq.silah,pl=it?it.plus:0;trailMat.color.set(pl>=9?0xff8a3a:pl>=7?0xffd060:pl>=4?0x7fc0ff:0xd8e8ff)}

/* ---- yetenek kademesine göre efektler ---- */
const STG_COL=[0xd8e0ea,0x8fe08a,0x7fc0ff,0xe0c890,0xffd24a];
function chestPos(){return[P.x,P.y+1.2,P.z]}
basicAttack=function(){if(atkCd>0||dead||dash)return;let t=target&&!target.dead?target:null;if(!t||d2(t)>reach(t)+.5){const n=nearest(5.5);if(n&&d2(n)<=reach(n)+.5){t=n;setTarget(n)}}
 if(!t)return;if(d2(t)>reach(t)+.5)return;faceTo(t);const sp=1+S.aspd/100;atkCd=CFG.player.atkSpeed/sp*1.35;
 if(now-comboT>1.4)combo=0;const seq=[['atk1',.22,-.4],['atk2',.26,.5],['atk3',.3,0]];const s=seq[combo%3];combo++;comboT=now;const heavy=combo%3===0;if(me)me.an.once(s[0],1.45*sp);
 later(s[1]/sp,()=>{if(t.dead||d2(t)>reach(t)+1.2)return;hurtEnt(t,heavy?1.25:1);const hy=t.kind==='stone'?2:1.2*sizeOf(t);slashArc(t.x,H(t.x,t.z)+hy,t.z,face+Math.PI/2,1.1+sizeOf(t)*.3,0xffffff,.2,s[2]);
  if(heavy){flash(t.x,H(t.x,t.z)+hy,t.z,0xffe0b0,1.6);lightBurst(t.x,H(t.x,t.z)+hy,t.z,0xffd0a0,12,.15)}swing()})};
skill=function(i){if(dead||i>3)return;const s=skStat(i);if(cds[i]>0)return;if(P.mp<s.mp){log('Yeterli MP yok','#9fd0ff');return}
 if(i===3&&P.ctl.aoeAim&&!AIM){AIM={i,x:P.x,z:P.z};aoe.visible=true;log('Hedef alanı seç: sol tık uygula, sağ tık veya Esc iptal.','#9fd0ff');return}
 if(i===1)cancelCmd();P.mp-=s.mp;cds[i]=s.cd;const st=stageOf(skLv(i)),col=STG_COL[st],q=VQ();pop(P.x,P.y+3,P.z,s.name,'sk');
 if(i===0){if(me)me.an.once('atk3',1.6);const [x,y,z]=chestPos();lightBurst(x,y,z,col,6,.25);
  later(.32,()=>{const n=Math.round((2+st)*q);for(let k=0;k<n;k++)later(k*.05,()=>slashArc(P.x,P.y+.7+k*.18,P.z,face+k*2.1,s.radius*(.55+k*.08),k%2?col:0xffffff,.35,R(-.25,.25),3.6));
   ringFx(P.x,P.y+.3,P.z,s.radius,col,.4);if(st>=2)decal(P.x,P.z,TX.crack,0xffd8a0,s.radius*1.6,1.6,.7);if(st>=3){flash(P.x,P.y+1,P.z,col,s.radius*.9,.3);lightBurst(P.x,P.y+1.5,P.z,col,30,.3)}
   inR(P.x,P.z,s.radius).forEach(e=>hurtEnt(e,s.mult));sfxSkill(0,st)})}
 if(i===1){const fx_=Math.sin(face),fz=Math.cos(face);dash={dx:fx_,dz:fz,left:s.dist,hit:new Set(),s,st};if(me)me.an.once('run',2.2,.05);sfxSkill(1,st)}
 if(i===2){shield=s.dur;if(me)me.an.once('block',1);decal(P.x,P.z,TX.glyph,col,4.5,1.4,.9,2.5);shieldFx.material.color.set(col);flash(P.x,P.y+1.2,P.z,col,3.5,.35);lightBurst(P.x,P.y+1.5,P.z,col,18,.4);sfxSkill(2,st);log(`${s.name}: ${s.dur.toFixed(0)} sn boyunca %${s.reduce} hasar azaltma`,'#9fd0ff')}
 if(i===3)castAim(3,P.x+Math.sin(face)*6,P.z+Math.cos(face)*6,true)};
const AIM_RANGE=22;
function castAim(i,x,z,direct){const s=skStat(i);if(!direct){if(cds[i]>0||P.mp<s.mp){AIM=null;aoe.visible=false;return}const d=Math.hypot(x-P.x,z-P.z);
  if(d>AIM_RANGE){const tx=x,tz=z;goTo(x-(x-P.x)/d*(AIM_RANGE-2),z-(z-P.z)/d*(AIM_RANGE-2),()=>castAim(i,tx,tz));AIM=null;aoe.visible=false;return}
  AIM=null;aoe.visible=false;cancelCmd();P.mp-=s.mp;cds[i]=s.cd}
 const st=stageOf(skLv(i)),col=STG_COL[st],q=VQ();face=Math.atan2(x-P.x,z-P.z);if(me)me.an.once('power',1.2);pop(P.x,P.y+3,P.z,s.name,'sk');
 decal(x,z,TX.glyph,0x9fd0ff,s.radius*2.1,1.3,.8,-1.5);ringFx(x,gY(x,z)+.3,z,s.radius,0x9fd0ff,.9);sfxSkill(3,st);
 later(.85,()=>{const n=Math.round((4+st*2)*q);for(let k=0;k<n;k++)later(k*.045,()=>{const a=R(0,6.283),r=Math.sqrt(Math.random())*s.radius;bolt(x+Math.cos(a)*r,z+Math.sin(a)*r,R(14,22),k%3?0xbfe0ff:col)});
  lightBurst(x,gY(x,z)+4,z,0xbfe0ff,60,.45);ringFx(x,gY(x,z)+.4,z,s.radius,0xffffff,.5);if(st>=1)decal(x,z,TX.crack,0x9fd0ff,s.radius*1.9,2.2,.75);
  inR(x,z,s.radius).forEach(e=>hurtEnt(e,s.mult))})}
// Hücum bitişi: varolan dash mantığı sonunda çağrılır
function dashImpact(s,st){const col=STG_COL[st];ringFx(P.x,gY(P.x,P.z)+.4,P.z,s.radius*1.3,col,.45);flash(P.x,P.y+1,P.z,col,3,.25);sparkFx(P.x,P.y+.4,P.z,col,Math.round(10*VQ()));if(st>=2)decal(P.x,P.z,TX.crack,0xffc080,s.radius*2,1.4,.7);lightBurst(P.x,P.y+1,P.z,col,25,.25)}
let dashTrailT=0;function tickDashFx(dt){if(!dash)return;dashTrailT-=dt;if(dashTrailT<=0){dashTrailT=.03;flash(P.x,P.y+1,P.z,STG_COL[dash.st||0],1.2,.3)}}

/* =================== SESLER (kategori, önbellek, sınır, konum) =================== */
const SND={buf:{},list:{},live:0,max:14};
async function loadSnd(cat,files){SND.list[cat]=[];for(const f of files){try{const r=await cachedFetch('assets/sfx/'+f);if(!r.ok)continue;const ab=await r.arrayBuffer();SND.list[cat].push(ab)}catch(e){}}}
function playSnd(cat,x,z,vol=1,rate=1){if(!AC)return false;const L=SND.list[cat];if(!L||!L.length)return false;if(SND.live>=SND.max)return true;const k=RI(0,L.length-1);const go=b=>{try{const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=rate*R(.93,1.07);const g=AC.createGain();
  let v=vol;if(x!==undefined){const d=Math.hypot(x-P.x,z-P.z);v*=clamp(1-d/45,0,1);if(v<=.01)return}g.gain.value=v*.7;const pn=AC.createStereoPanner?AC.createStereoPanner():null;
  if(pn&&x!==undefined){const ang=Math.atan2(x-P.x,z-P.z)-(yaw+Math.PI);pn.pan.value=clamp(-Math.sin(ang),-1,1)*.7;s.connect(g);g.connect(pn);pn.connect(AC.destination)}else{s.connect(g);g.connect(AC.destination)}
  SND.live++;s.onended=()=>SND.live--;s.start()}catch(e){}};
 const key=cat+k;if(SND.buf[key])go(SND.buf[key]);else{const ab=L[k].slice(0);AC.decodeAudioData(ab,b=>{SND.buf[key]=b;go(b)},()=>{})}return true}
function swing(){playSnd('swing',undefined,undefined,.55)||tone(R(300,380),.07,'triangle',.02)}
function sfxSkill(i,st){const ok=playSnd(i===3?'shatter':i===2?'magic':'swing',undefined,undefined,.8);if(!ok){if(i===0)[220,330].forEach((f,k)=>tone(f,.18,'sawtooth',.03,k*.06));if(i===1)tone(160,.3,'sawtooth',.04);if(i===2)[523,784,1046].forEach((f,k)=>tone(f,.25,'sine',.03,k*.07));if(i===3)[90,70].forEach((f,k)=>tone(f,.6,'sawtooth',.05,.85+k*.1))}}
function optsHTML(){const c=P.ctl;const cb=(k,l,o=c,g='ctl')=>`<label class="chk"><input type="checkbox" data-opt="${g}.${k}" ${o[k]?'checked':''}> ${l}</label>`;
 const rg=(k,l,a,b,st,o=c,g='ctl')=>`<label class="chk">${l} <input type="range" min="${a}" max="${b}" step="${st}" value="${o[k]}" data-opt="${g}.${k}"> <b>${o[k]}</b></label>`;
 return`<h4>Fare ve kamera</h4>${rg('sens','Fare hassasiyeti',.3,2.5,.1)}${rg('zoom','Yakınlaştırma hızı',.3,3,.1)}${rg('follow','Hedef takip mesafesi (m)',15,80,5)}${cb('clickMove','Tıklayarak hareket')}${cb('autoAtk','Hedefe tıklayınca otomatik saldırı')}${cb('aoeAim','Alan yeteneklerinde fareyle hedef seç')}
 <h4>Savaş ve ekran</h4>${cb('dmgNums','Hasar rakamlarını göster')}${cb('names','Yaratık isimlerini göster')}${cb('autoPot','Otomatik HP iksiri',P.opt,'opt')}${rg('autoPct','Otomatik iksir eşiği %',15,70,5,P.opt,'opt')}
 <h4>Otomatik toplama</h4>${cb('autoLoot','Yakındaki eşyaları otomatik topla')}${[['gold','Akçe'],['pot','İksir'],['equip','Ekipman'],['book','Beceri kitabı'],['mat','Malzeme'],['rare','Nadir eşyalar']].map(([k,l])=>cb(k,l,c.lootF,'lf')).join('')}
 <p class="note">Kısayollar: W A S D hareket · sol tık yürü, saldır, konuş, topla · sağ tık sürükle kamera · 1-4 yetenek · Q iksir · Z topla · E konuş · Ctrl+G bineğe bin/in · Tab hedef değiştir · I U K L J G O pencereler · Esc iptal</p>`}
document.addEventListener('input',e=>{const p=e.target.dataset&&e.target.dataset.opt;if(!p)return;const [g,k]=p.split('.');const o=g==='ctl'?P.ctl:g==='opt'?P.opt:P.ctl.lootF;o[k]=e.target.type==='checkbox'?e.target.checked:parseFloat(e.target.value);const b=e.target.parentNode.querySelector('b');if(b)b.textContent=o[k];save()});
// otomatik toplama (filtreli)
let alT=0;function tickAutoLoot(dt){if(!P.ctl.autoLoot||dead)return;alT-=dt;if(alT>0)return;alT=.4;const f=P.ctl.lootF;
 for(const o of DROPS){if(!o.d||Math.hypot(o.x-P.x,o.z-P.z)>loot().pickRange)continue;const d=o.d;const ok=d.kind==='gold'?f.gold:d.kind==='pot'?f.pot:d.kind==='item'?(f.equip||(f.rare&&d.it.r>=f.minRar)):d.kind==='mat'?(MATDEF[d.id].book!==undefined?f.book:f.mat):f.mat;if(ok){pickDrop(o);break}}}

/* ---- shader ön derleme: bütün efekt materyalleri bir kez çizilir, sonra havuza döner ---- */
function warmFx(){const g=new THREE.Group();const add=m=>{const x=new THREE.Mesh(GEO.plane,m);x.position.copy(camera.position).add(new THREE.Vector3(0,-500,0));g.add(x)};
 for(const t of [null,TX.soft,TX.arc,TX.crack,TX.glyph,trailMat.map,RUNE||runeTex()])add(poolMat(t,0xffffff,0));add(new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,transparent:true}));
 scene.add(g);try{renderer.compile(scene,camera)}catch(e){}scene.remove(g);releaseMats(g)}
function warmAudio(){for(const cat in SND.list)SND.list[cat].forEach((ab,k)=>{const key=cat+k;if(!SND.buf[key]&&AC)AC.decodeAudioData(ab.slice(0),b=>SND.buf[key]=b,()=>{})})}
/* ---- son güvenli nokta: haritadan düşme / sıkışma koruması ---- */
let safeT=0;const SAFEP={x:0,z:0,ok:false};
function tickSafe(dt){if(dead)return;safeT-=dt;const okHere=walkable(P.x,P.z)||deckY(P.x,P.z)>-1e8;
 if(okHere){if(safeT<=0){SAFEP.x=P.x;SAFEP.z=P.z;SAFEP.ok=true;safeT=1}}else if(SAFEP.ok&&!dash){P.x=SAFEP.x;P.z=SAFEP.z;P.y=gY(P.x,P.z)}
 if(!isFinite(P.x)||!isFinite(P.z)||Math.abs(P.x)>HALF||Math.abs(P.z)>HALF){P.x=SPAWN.x;P.z=SPAWN.z;P.y=gY(P.x,P.z);log('Güvenli noktaya geri getirildin.','#9fd0ff')}}
