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
window.__eq=t=>{P.lvl=Math.max(P.lvl,50);P.eq.silah=makeItem('silah',KD_TIER_LV[t],0,0);P.eq.zirh=makeItem('zirh',KD_TIER_LV[t],0,0);P.eq.silah.tier=P.eq.zirh.tier=t;P.eq.silah.gearClass=P.eq.zirh.gearClass=P.cls;P.eq.silah.plus=P.eq.zirh.plus=window.__plus||0;calc();updWeapon();return t};
window.__pose=(clip,a,t)=>{face=0;me.obj.rotation.y=0;if(clip!=='idle'){me.an.reset();me.an.once(clip,1)}const n=Math.max(1,Math.round((t||.3)*30));yaw=a;pitch=.18;distT=dist=3.4;__step(n);yaw=a;pitch=.18;distT=dist=3.4;__step(1)};
window.__wear=()=>JSON.stringify([me.kdArmor?.model||null,!!wHold,me.an.cur?.getClip().name,kdTierKey(P.cls,P.eq.silah)]);
// Geliştirme: bir hareket klibini istenen anda dondurur.
window.__anim=(n,u)=>{const a=me?.an.c.acts[n];if(!a)return 'yok';me.an.lock=9;for(const k in me.an.c.acts)if(k!==n)me.an.c.acts[k].stop();me.an.cur=a;a.reset();a.enabled=true;a.setEffectiveWeight(1);a.setEffectiveTimeScale(1e-6);a.play();a.time=a.getClip().duration*Math.min(.999,u);return a.time.toFixed(2)};
// Geliştirme: yeteneği tuşa basılmış gibi başlatır, isabetleri zamanıyla kaydeder.
window.__akis={log:[],sal:[],basla(){this.log=[];this.sal=[];if(!this.on){this.on=1;const b=basicAttack;basicAttack=function(){const t=ATK.start;b();if(ATK.start!==t)window.__akis.sal.push([+now.toFixed(2),ATK.clip,+ATK.hitAt.toFixed(2)])};const h=hurtEnt;hurtEnt=function(e,m,k){window.__akis.log.push([+now.toFixed(2),k,kdFlowClip()]);return h.apply(this,arguments)}}return now},bas(i){cds[i]=0;P.mp=S.mp;skill(i);return kdFlowClip()+' '+now.toFixed(2)},isim(){return SKILLS().map(s=>s.id)},hazirla(){P.lvl=Math.max(P.lvl,40);kdEnsureSpec(P,true);for(const i in SKILLS())specState().a[i]=20;calc();P.mp=S.mp;return SKILLS().map((s,i)=>skOpen(i))},fx(){return KD_SPELL_FX.filter(f=>f.obj.name?.startsWith('kd_hit')).length},cd(){for(let i=0;i<8;i++)cds[i]=0;P.mp=S.mp}};
window.__ahir=()=>[...yelkorStablePoint(0,-21),YELKOR_STABLE.angle+Math.PI];
window.__ahirDurum=()=>kdVillageAnimals.filter(a=>a.stable).map(a=>{const o=a.ch.obj,p=o.position,old=a.kdLast||[p.x,p.z],dx=p.x-old[0],dz=p.z-old[1];a.kdLast=[p.x,p.z];return [a.stable,+p.x.toFixed(1),+p.z.toFixed(1),a.goal?1:0,Math.hypot(dx,dz).toFixed(1),(dx*Math.sin(o.rotation.y)+dz*Math.cos(o.rotation.y)).toFixed(1)]});
window.__kutsa=lv=>{P.fx=P.fx||{};P.fx.ayBlessing={v:25,t:30,cls:'spi',lv,col:kdSkillRank(lv).hi};calc();return lv};
window.__ahirBak=id=>{const a=kdVillageAnimals.find(a=>a.stable===id);if(!a)return 'yok';const o=a.ch.obj,p=o.position,s=o.rotation.y;a.goal=[p.x+Math.sin(s)*2,p.z+Math.cos(s)*2];const b=s+Math.PI/2,h=MOUNTS[id].h;P.x=p.x+Math.sin(b)*-4.5;P.z=p.z+Math.cos(b)*-4.5;P.y=gY(P.x,P.z);yaw=s-Math.PI/2+.35;pitch=.12;distT=dist=3+h*1.2;return a.an.cur.getClip().name};
window.__esya=()=>{const it=makeItem('zirh',20,0,0);it.gearClass=P.cls;P.inv=[it];const n=NPCS.find(n=>n.id==='demirci');P.x=n.x+1;P.z=n.z+1;P.gold=1e8;for(const k in MATDEF)P.mats[k]=999;const out=[itemName(it)],lim=kdForgeLimit();for(let i=0;i<200&&it.plus<9;i++){sel={src:'inv',i:0};$('#wUp').hidden=false;refreshWins();const c=$('#upProt');if(c)c.checked=true;doUp()}out.push(itemName(it),lim);$('#wUp').hidden=true;$('#wInv').hidden=false;refreshWins();const t={eq:{silah:makeItem('silah',1,0,2),kemer:{type:'kemer',tier:3,plus:1},kanat:{type:'kanat',tier:1}},inv:[{type:'kask',tier:2,plus:0},{type:'zirh',tier:4,plus:3}],gold:0};out.push(kdPruneGear(t),Object.keys(t.eq),t.inv.map(i=>i.type+i.tier));return JSON.stringify(out)};
window.__prog=()=>[renderer.info.programs.length,KD_SPELL_FX.length,kdFlowClip()];
window.__fxdene=(k)=>{const s={...skStat(0),lv:20},x=P.x+Math.sin(face)*3,z=P.z+Math.cos(face)*3;if(k===0)kdHitFx('kiyamet',20,x,P.y+1,z);if(k===1)kdSkillImpactVfx(s,x,z,3,1.4);if(k===2)kdWarWave(face,5,.1,3,.5,false,s);if(k===3)kdRankCastAccent(s);return KD_SPELL_FX.length};
window.__anahtar=()=>{const L=renderer.info.programs,by={};for(const p of L){const h=p.cacheKey.split(',');const n=p.name+'|'+(p.vertexShader?1:0);(by[p.name]??=[]).push(h)}return Object.entries(by).map(([n,l])=>{const a=l.at(-1),b=l.at(-5),d=l.at(-2),e=l.at(-6);if(!n)return ' x'+l.length+' A '+a.map((v,i)=>v!==b[i]?i+':'+String(b[i]).slice(0,40)+'→'+String(v).slice(0,40):'').filter(Boolean).slice(0,8).join(' ; ')+' B '+d.map((v,i)=>v!==e[i]?i+':'+String(e[i]).slice(0,40)+'→'+String(v).slice(0,40):'').filter(Boolean).slice(0,8).join(' ; ')+' || '+a.slice(0,60).join(',').slice(0,400);return n+' x'+l.length+' '+(b?a.map((v,i)=>v!==b[i]?i+':'+String(b[i]).slice(0,40)+'→'+String(v).slice(0,40):'').filter(Boolean).slice(0,6).join(' ; '):'')})};
window.__yol=(...a)=>findPath(...a);
window.__olcu=()=>({geo:renderer.info.memory.geometries,tex:renderer.info.memory.textures,prog:renderer.info.programs.length,fx:KD_SPELL_FX.length,fx2:typeof fx!=='undefined'?fx.length:0,pj:PJ.length,ch:CH.length,q:hitQ.length,out:kdOut.length,sahne:scene.children.length,iz:kdTracks.size,isik:kdGlows.length,yigin:Math.round((performance.memory?.usedJSHeapSize||0)/1e6),kayip:renderer.getContext().isContextLost(),hata:kdErrs.length});
window.__dukkan=(id,lvl)=>{const n=NPCS.find(n=>n.id===id);if(!n)return 'yok';P.x=n.x+1.5;P.z=n.z+1.5;if(lvl){P.lvl=lvl;P.gold=30000;calc()}NPC_OPEN=n;n.open();return $('#sysT').textContent};
// Geliştirme: bir klipte kalça, göğüs, omuz ve kolların kaç derece/santim oynadığını ölçer.
window.__beden=(n,N=32)=>{const R0={},g=k=>R0[k]??=me.obj.getObjectByName('mixamorig'+k)||me.obj.getObjectByName(k),v=k=>g(k).getWorldPosition(new THREE.Vector3()),D=[],o=face;face=0;for(let i=0;i<N;i++){if(window.__anim(n,i/N)==='yok')return n+' yok';window.__fast(2,40);me.obj.updateMatrixWorld(true);const ls=v('LeftArm'),rs=v('RightArm'),lh=v('LeftUpLeg'),rh=v('RightUpLeg'),H=v('Hips'),N1=v('Neck'),b=me.obj.position,yw=(a,c)=>Math.atan2(-(a.z-c.z),a.x-c.x)*57.3,rl=(a,c)=>Math.atan2(a.y-c.y,Math.hypot(a.x-c.x,a.z-c.z))*57.3,arm=(s)=>{const a=v(s+'Arm'),e=v(s+'ForeArm'),h=v(s+'Hand');return [Math.atan2(e.z-a.z,a.y-e.y)*57.3,180-e.clone().sub(a).angleTo(e.clone().sub(h).negate())*0-a.clone().sub(e).angleTo(h.clone().sub(e))*57.3]};const L=arm('Left'),R=arm('Right');D.push({kalcaDon:yw(lh,rh),gogusDon:yw(ls,rs),kalcaYat:rl(lh,rh),omuzYat:rl(ls,rs),govdeEg:Math.atan2(N1.z-H.z,N1.y-H.y)*57.3,yanSal:(H.x-b.x)*100,ziplama:(H.y-b.y)*100,solKol:L[0],sagKol:R[0],solDirsek:L[1],sagDirsek:R[1]})}face=o;const out={sn:+me.an.c.acts[n].getClip().duration.toFixed(2)};for(const k in D[0]){const a=D.map(d=>d[k]),mn=Math.min(...a),mx=Math.max(...a);out[k]=+(mx-mn).toFixed(1)+' ('+Math.round(mn)+'..'+Math.round(mx)+')@'+(a.indexOf(mx)/N).toFixed(2)}return JSON.stringify(out)};
window.__klip=()=>Object.keys(me.an.c.acts).join(' ');
// Geliştirme: zırhı giydirir; binekte pelerin/etek köşelerini sayar.
window.__zirh=async t=>{P.lvl=99;const it=makeItem('zirh',KD_TIER_LV[t],0,0);it.tier=t;it.gearClass=P.cls;P.eq.zirh=it;calc();me.kdArmorRequest=null;await kdSyncArmor(me,P.cls,it);return me.kdArmor?.model?.split('/').pop()};
