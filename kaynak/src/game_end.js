
/* ---------- BAŞLAT ---------- */
let TIME=0,fpsAcc=0,fpsN=0,fpsV=0,lastG=0,last=performance.now();
const GP=new THREE.Vector3();const sunOff=new THREE.Vector3(110,124,-112);
function frame(t){const dt=Math.min((t-last)/1000,.05);last=t;const T=TIME=t/1000;
 if(started){try{update(dt)}catch(err){console.error(err);if(!window.__errShown){window.__errShown=1;log('Beklenmeyen hata yakalandı, oyun devam ediyor: '+err.message,'#ff8a70')}}}else{yaw+=dt*.04;const cx=SPAWN.x+30*Math.sin(yaw),cz=SPAWN.z+30*Math.cos(yaw);camera.position.set(cx,gY(cx,cz)+11,cz);camera.lookAt(SPAWN.x,gY(SPAWN.x,SPAWN.z)+3,SPAWN.z);if(me){me.obj.position.set(P.x,P.y,P.z);me.an.update(dt)}}
 PM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);FR.setFromProjectionMatrix(PM);
 if(t-lastG>180){lastG=t;LODGROUPS.forEach(g=>g.update(camera.position))}
 if(grass){gUni.uT.value=T;gUni.uC.value.copy(camera.position);GP.set(P.x,P.y,P.z);if(grass.userData.at.distanceTo(GP)>Q.grassR*.4)refillGrass(GP)}
 tUni.uT.value=T;
 waterMats.forEach(m=>{if(m.userData.flow){m.userData.flow.offset.y=T*1.3}else{m.normalMap.offset.set(T*.01,-T*.09)}});
 if(WF.mist)WF.mist.children.forEach(s=>{s.position.y+=s.userData.v*dt;s.material.opacity=.22*(1-((s.position.y-1)/8));if(s.position.y>9){s.position.y=1}});
 tickFire(dt);
 if(csm)csm.update();else if(sun&&sun.castShadow){sun.target.position.set(P.x,0,P.z);sun.position.copy(sun.target.position).add(sunOff)}
 renderer.info.reset();try{composer.render(dt)}catch(err){console.error(err)}
 fpsAcc+=dt;fpsN++;if(fpsAcc>.5){fpsV=Math.round(fpsN/fpsAcc);fpsAcc=0;fpsN=0;window.__fps=fpsV}
 requestAnimationFrame(frame)}
addEventListener('error',e=>{if(!window.__ready)say('Hata: '+(e.message||'bilinmeyen'))});
// gerçek dosya ilerlemesi: kaç dosya istendi, kaçı geldi
const LD={n:0,d:0,stage:''};{const _cf=cachedFetch;cachedFetch=async u=>{LD.n++;showLD();try{return await _cf(u)}finally{LD.d++;showLD()}}}
function showLD(){if(window.__ready)return;const el=$('#load');if(!el||el.querySelector('button'))return;const pct=LD.n?Math.round(LD.d/LD.n*100):0;el.innerHTML=`<div style="text-align:center"><b>${esc(LD.stage||'Yükleniyor')}</b><div class="ldbar"><i style="width:${pct}%"></i></div><small>${LD.d} / ${LD.n} dosya</small></div>`}
const _say=say;say=t=>{LD.stage=t;showLD()};
(async()=>{try{
 say('Işık ve gökyüzü yükleniyor…');await buildLighting();
 await buildTerrain();buildWater();await buildVillage();mergeStatic();await buildBattle();buildFire();await scatter();await buildTrees();buildGrass();
 say('Savaşçı ve canavarlar yükleniyor…');[WAR,MUT,ROCK]=await Promise.all([loadChar('warrior'),loadChar('mutant'),loadModel('boulder_01_lod0')]);
 {const ch=makeChar(WAR,1.86,m=>{const n=m.clone();n.metalness=.62;n.roughness=.44;n.envMapIntensity=1.1;return reg(n)});scene.add(ch.obj);me={obj:ch.obj,an:new Anim(ch)};me.an.loop('idle')}
 P.x=SPAWN.x;P.z=SPAWN.z;P.y=gY(P.x,P.z);face=Math.PI*.8;me.obj.rotation.y=face;
 say('Dünya canlanıyor…');syncCounts();for(const t in CFG.bosses)spawnBoss(t);
 GP.set(P.x,P.y,P.z);refillGrass(GP);buildPost();warmFx();renderHot();updHud();
 $('#load').hidden=true;$('#intro').hidden=false;window.__ready=true;requestAnimationFrame(frame);
}catch(err){console.error(err);$('#load').innerHTML='<div style="max-width:520px;text-align:center"><b>Yükleme başarısız oldu</b><br><small>'+esc(err.message)+'</small><br><br><button class="mb" onclick="location.reload()">Tekrar dene</button></div>'}})();
$('#startB').onclick=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}$('#intro').hidden=true;warmAudio();if(!started){started=true;$('#hud').hidden=false;yaw=face+Math.PI;log('Kut Köyü\'ne hoş geldin. Çevredeki Kut Çekirdeklerini kır!','#f3d36a');log('Köy güvenli bölgedir, canavarlar buraya giremez.','#b9a98a')}};
addEventListener('beforeunload',save);
window.__dbg=()=>({ready:window.__ready,ents:ents.length,alive:ents.filter(e=>!e.dead).length,calls:renderer.info.render.calls,tris:renderer.info.render.triangles,P:[Math.round(P.x),Math.round(P.z)],hp:Math.round(P.hp)});
window.__start=()=>$('#startB').click();
window.__keys=keys;window.__cam=(y,p,d)=>{yaw=y;pitch=p;distT=dist=d};
window.__tp=(x,z)=>{P.x=x;P.z=z;P.y=gY(x,z)};window.__face=f=>{face=f};window.__atk=()=>basicAttack();window.__ents=()=>ents.filter(e=>!e.dead).map(e=>[e.kind,Math.round(e.x),Math.round(e.z)]).slice(0,8);
window.__camp=()=>[camera.position.toArray().map(v=>+v.toFixed(1)),scene.background?1:0,scene.environment?1:0,renderer.toneMappingExposure,Q.name];
window.__raw=()=>{renderer.setRenderTarget(null);renderer.render(scene,camera);return cv.toDataURL('image/jpeg',.7)};
window.__S={scene,renderer,camera,THREE,get sun(){return sun}};
window.__near=k=>{const e=ents.filter(x=>x.kind===k&&!x.dead).sort((a,b)=>d2(a)-d2(b))[0];if(!e)return 'none';P.x=e.x+5;P.z=e.z+1;P.y=gY(P.x,P.z);face=Math.atan2(e.x-P.x,e.z-P.z);yaw=face+Math.PI;return [Math.round(e.x),Math.round(e.z)]};
window.__hit=k=>{const e=ents.filter(x=>x.kind===k&&!x.dead).sort((a,b)=>d2(a)-d2(b))[0];if(!e)return 'none';e.hp=3;hurtEnt(e,1);return DROPS.map(o=>ddesc(o.d))};
window.__eqw=(t,p)=>{P.eq.silah=makeItem('silah',KD_TIER_LV[t],3,p);calc();updWeapon();return wKey};
window.__inv=()=>({gold:P.gold,inv:P.inv.length,mats:P.mats,sp:P.sp,sk:P.sk,drops:DROPS.length});
window.__pick=()=>{pickNear();return DROPS.length};window.__win=id=>toggleWin(id);
window.__open=k=>openSys(k);
window.__npc=()=>NPCS.map(n=>{let v=[];n.an&&n.an.c.obj.traverse(o=>{if(o.isMesh)v.push(o.name.slice(-8)+':'+o.visible)});return v.join(',')});
window.__npc2=()=>{const n=NPCS[1];const r=[];const v=new THREE.Vector3();n.an.c.obj.traverse(o=>{if(o.isSkinnedMesh){o.skeleton.bones[0].getWorldPosition(v);r.push(o.name.slice(-6)+' vis'+o.visible+' bone0 '+v.toArray().map(x=>x.toFixed(1)).join(',')+' sc '+o.getWorldScale(new THREE.Vector3()).x.toFixed(3))}});n.an.c.obj.getWorldPosition(v);r.push('obj '+v.toArray().map(x=>x.toFixed(1)));const m=[];me.obj.traverse(o=>{if(o.isSkinnedMesh){o.skeleton.bones[0].getWorldPosition(v);m.push(o.name.slice(-6)+' '+v.toArray().map(x=>x.toFixed(1)))}});return r.concat(['ME'],m)};
window.__parts=()=>{const p=partsByShape(me.obj);return Object.fromEntries(Object.entries(p).map(([k,o])=>[k,o&&o.name+':'+o.geometry.attributes.position.count]))};
window.__fit=()=>FIT&&{dir:FIT.dir.toArray().map(v=>+v.toFixed(2)),grip:FIT.grip.toArray().map(v=>+v.toFixed(2)),len:+FIT.len.toFixed(2),ws:HAND.getWorldScale(new THREE.Vector3()).x.toFixed(4),ax:WPN[1].userData.axis.toArray(),wl:WPN[1].userData.len.toFixed(2)};
window.__wc=(x,y)=>worldClick(x,y);window.__st=()=>({cmd:CMD&&CMD.k,P:[Math.round(P.x),Math.round(P.z)],up:!$('#wUp').hidden,sys:!$('#wSys').hidden,t:target&&[target.kind,Math.round(target.hp)],gold:P.gold});
window.__talkId=id=>talk(NPCS.find(n=>n.id===id));window.__atkNear=()=>{const e=ents.filter(x=>x.kind==='mob'&&!x.dead).sort((a,b)=>d2(a)-d2(b))[0];cmdAttack(e);return d2(e)|0};
window.__sk=i=>{cds[i]=0;P.mp=S.mp;skill(i)};window.__aim=(dx,dz)=>castAim(3,P.x+dx,P.z+dz);window.__god=()=>{god=true};
