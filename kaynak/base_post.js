


/* ---------- BAŞLAT ---------- */
let TIME=0,fpsAcc=0,fpsN=0,fpsV=0,lastG=0,last=performance.now();
const GP=new THREE.Vector3();const sunOff=new THREE.Vector3(110,124,-112);
function frame(t){const dt=Math.min((t-last)/1000,.05);last=t;const T=TIME=t/1000;
 if(!started){menuCam(dt);requestAnimationFrame(frame);return}if(started){try{update(dt)}catch(err){console.error(err);if(!window.__errShown){window.__errShown=1;log('Beklenmeyen hata yakalandı, oyun devam ediyor: '+err.message,'#ff8a70')}}}
 PM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);FR.setFromProjectionMatrix(PM);
 if(t-lastG>180){lastG=t;LODGROUPS.forEach(g=>g.update(camera.position))}
 if(grass){gUni.uT.value=T;gUni.uC.value.copy(camera.position);GP.set(P.x,P.y,P.z);if(grass.userData.at.distanceTo(GP)>Q.grassR*.4)refillGrass(GP)}
 tUni.uT.value=T;
 waterMats.forEach(m=>{if(m.userData.flow){m.userData.flow.offset.set(m.userData.fall?0:T*.009,T*(m.userData.fall?.55:-.065))}});
 if(WF.mist)WF.mist.children.forEach(s=>{s.position.y+=s.userData.v*dt;s.material.opacity=.22*(1-((s.position.y-1)/8));if(s.position.y>9){s.position.y=1}});
 tickFire(dt);
 if(csm)csm.update();else if(sun&&sun.castShadow){sun.target.position.set(P.x,0,P.z);sun.position.copy(sun.target.position).add(sunOff)}
 renderer.info.reset();try{composer.render(dt)}catch(err){console.error(err)}
 fpsAcc+=dt;fpsN++;if(fpsAcc>.5){fpsV=Math.round(fpsN/fpsAcc);fpsAcc=0;fpsN=0;window.__fps=fpsV}
 requestAnimationFrame(frame)}
addEventListener('error',e=>{if(!window.__ready)say('Hata: '+(e.message||'bilinmeyen'))});
// gerçek dosya ilerlemesi: kaç dosya istendi, kaçı geldi
const LD={n:0,d:0,stage:''};{const _cf=cachedFetch;cachedFetch=async u=>{LD.n++;showLD();try{return await _cf(u)}finally{LD.d++;showLD()}}}
function showLD(){if(window.__ready)return;const bar=$('#menuProgress');if(bar)bar.style.setProperty('--progress',(LD.n?Math.round(LD.d/LD.n*100):0)+'%')}
say=t=>{LD.stage=t;console.debug('[Kor Diyar]',t);showLD()};
(async()=>{try{
 say('Işık ve gökyüzü yükleniyor…');await buildLighting();
 await buildTerrain();buildWater();await buildVillage();mergeStatic();buildFire();await scatter();await buildTrees();buildGrass();
 say('Savaşçı ve canavarlar yükleniyor…');[WAR,MUT,ROCK]=await Promise.all([loadChar('warrior'),loadChar('mutant'),loadModel('boulder_01_lod0')]);
 for(const id of ['rock_moss_set_01','boulder_01','rock_face_01'])SEALBASE[id]=(await loadModel(id+'_lod0')).scene;
 for(const id of WIDS)WPN.push(prepWeapon(await loadModel(id+'_lod0'),id));
 {const b=(await loadModel('treasure_chest_lod0')).scene.clone(true);b.scale.setScalar(.32);b.traverse(o=>{if(o.isMesh){o.castShadow=true;reg(o.material)}});BAG=b}
 measureFit();WROK=await loadChar('warrok');
 P.x=SPAWN.x;P.z=SPAWN.z;P.y=gY(P.x,P.z);
 say('Yelkor yerleşimi hazırlanıyor…');syncCounts();buildNpcs();renderQT();
 GP.set(P.x,P.y,P.z);refillGrass(GP);buildPost();warmFx();renderHot();updHud();
 $('#load').hidden=true;$('#menuProgress').hidden=true;window.__ready=true;const enter=$('#acct [data-m=enter]');if(enter)enter.disabled=false;showPreview();requestAnimationFrame(frame);preloadClasses();
}catch(err){console.error(err);$('#load').hidden=false;$('#load').classList.add('boot-error');$('#load').innerHTML='<div class="boot-error-box"><b>Oyun açılamadı.</b><p>Tekrar dene. Sorun sürerse başlatıcıyı güncelle.</p><button class="mb" onclick="location.reload()">Tekrar dene</button></div>'}})();
$('#startB').onclick=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}$('#intro').hidden=true;warmAudio();if(!started){started=true;$('#hud').hidden=false;yaw=face+Math.PI;log('Yelkor’a hoş geldin. Güney kapısından vadiye inip yeni yolları keşfet!','#f3d36a');log('Köy güvenli bölgedir, canavarlar buraya giremez.','#b9a98a')}};
addEventListener('beforeunload',()=>save());
{const db=accDB();if(db.remember&&db.users[db.remember]){ACC.user=db.remember;selSlot=Math.max(0,slotsOf(ACC.user).findIndex(x=>x));showMenu('select')}else showMenu('login');$('#load').hidden=true}
window.__dbg=()=>({ready:window.__ready,ents:ents.length,alive:ents.filter(e=>!e.dead).length,calls:renderer.info.render.calls,tris:renderer.info.render.triangles,P:[Math.round(P.x),Math.round(P.z)],hp:Math.round(P.hp)});
window.__start=()=>$('#startB').click();
window.__keys=keys;window.__cam=(y,p,d)=>{yaw=y;pitch=p;distT=dist=d};
window.__tp=(x,z)=>{P.x=x;P.z=z;P.y=gY(x,z)};window.__face=f=>{face=f};window.__atk=()=>basicAttack();window.__ents=()=>ents.filter(e=>!e.dead).map(e=>[e.kind,Math.round(e.x),Math.round(e.z)]).slice(0,8);
window.__camp=()=>[camera.position.toArray().map(v=>+v.toFixed(1)),scene.background?1:0,scene.environment?1:0,renderer.toneMappingExposure,Q.name];
window.__raw=()=>{renderer.setRenderTarget(null);renderer.render(scene,camera);return cv.toDataURL('image/jpeg',.7)};
window.__S={scene,renderer,camera,THREE,get sun(){return sun}};
window.__near=k=>{const e=ents.filter(x=>x.kind===k&&!x.dead).sort((a,b)=>d2(a)-d2(b))[0];if(!e)return 'none';P.x=e.x+5;P.z=e.z+1;P.y=gY(P.x,P.z);face=Math.atan2(e.x-P.x,e.z-P.z);yaw=face+Math.PI;return [Math.round(e.x),Math.round(e.z)]};
window.__hit=k=>{const e=ents.filter(x=>x.kind===k&&!x.dead).sort((a,b)=>d2(a)-d2(b))[0];if(!e)return 'none';e.hp=3;hurtEnt(e,1);return DROPS.map(o=>ddesc(o.d))};
window.__eqw=(t,p)=>{P.eq.silah=makeItem('silah',t*7,3,p);calc();updWeapon();return wKey};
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

document.addEventListener('click',e=>{if(!e.target.closest('[data-sim]'))return;const [kind,type]=$('#simSrc').value.split(':');const fake={kind,type,x:0,z:0};const sv=JSON.stringify(P.pity);const cnt={};let gold=0;
 for(let i=0;i<1000;i++){const s_=srcOf(fake);const tab=loot().tables[s_.tab];const out=rollTable(tab,s_,lvlMult(s_.lvl),s_.key);gold+=Math.round(s_.gold*(tab.gold||1));for(const d of out){const k=d.kind==='item'?'Ekipman · '+rarOf(d.it).n+(d.it.plus?' +'+d.it.plus:''):d.kind==='pot'?'HP İksiri':MATDEF[d.id].n;cnt[k]=(cnt[k]||0)+(d.kind==='item'?1:d.q)}}
 P.pity=JSON.parse(sv);$('#simOut').innerHTML=`<div class="scroll"><table><tr><th>Ödül</th><th>1000 öldürmede</th></tr><tr><td>Akçe (ortalama)</td><td>${fmt(gold)}</td></tr>${Object.entries(cnt).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<tr><td>${esc(k)}</td><td>${fmt(v)}</td></tr>`).join('')}</table></div><p class="note">Oyuncu seviyesi ${P.lvl} için hesaplandı (seviye farkı kuralı dahil).</p>`});
