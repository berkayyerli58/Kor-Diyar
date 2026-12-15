const NPRO=new ResizeObserver(es=>{for(const e of es){e.target._w=e.target.offsetWidth;e.target._h=e.target.offsetHeight}});
function npSz(el){if(!el._ro){el._ro=1;NPRO.observe(el);el._w=el.offsetWidth;el._h=el.offsetHeight}}
const pxr=v=>{const d=devicePixelRatio||1;return Math.round(v*d)/d};

/* =================== YENİ HUD (sıfırdan) =================== */
const ICN={cols:8,size:64,idx:{}};fetch('assets/ui/skills.json').then(r=>r.json()).then(j=>Object.assign(ICN,j)).catch(()=>{});
function icoPos(k,sz=46){const i=ICN.idx[k];if(i===undefined)return'';const sc=sz/ICN.size;return`background-position:${-(i%ICN.cols)*sz}px ${-Math.floor(i/ICN.cols)*sz}px;background-size:${ICN.cols*sz}px auto`}
const fmtTR=n=>Math.round(n).toLocaleString('tr-TR');
const HUD=document.createElement('div');HUD.id='khud';HUD.innerHTML=`
<div id="kpl" class="k-unit"><div class="k-por"><canvas id="kpor" width="96" height="96"></canvas><i class="k-porf"></i><div class="k-medal"><b id="klv">1</b></div></div>
 <div class="k-bars"><div class="k-name"><span id="kname"></span><small id="kspec"></small></div>
  <div class="k-bar hp"><i id="khp"></i><em id="khpd"></em><span id="khpt"></span></div><div class="k-bar mp"><i id="kmp"></i><span id="kmpt"></span></div>
  <div class="k-fx" id="kfx"></div></div></div>
<div id="ktf" class="k-tf" hidden><div class="k-tn"><span class="k-tlv" id="ktlv"></span><b id="ktn"></b><small id="kts"></small></div><div class="k-bar t"><i id="ktb"></i><em id="ktd"></em><span id="kth"></span></div><div class="k-tfx" id="ktfx"></div></div>
<div id="kboss" class="k-boss" hidden><div class="k-bcrest"></div><b id="kbn"></b><div class="k-bar b"><i id="kbb"></i><em id="kbd"></em><span id="kbh"></span></div></div>
<div id="kbar" class="k-actionbar"><div class="k-slots" id="kslots"></div><div class="k-pas" id="kpas"></div></div>
<div id="kxp" class="k-xp"><i id="kxpi"></i><span id="kxpt"></span></div>
<nav id="kmicro" class="k-micro"></nav>
<div id="kgold" class="k-gold"></div>`;
document.body.appendChild(HUD);HUD.hidden=true;
const MICRO=[['wInv','bag','Envanter','I'],['wEf','rune','Efsun','K'],['wSk','book','Yetenekler','L'],['quest','scroll','Görevler','J'],['guide','map','Rehber','G'],['esc','gear','Menü','Esc']];
const MIC={bag:'<path d="M6 9h12l-1 11H7z"/><path d="M9 9V7a3 3 0 016 0v2"/>',rune:'<path d="M12 3l7 9-7 9-7-9z"/><path d="M12 7v10"/>',book:'<path d="M5 4h9a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h9"/>',scroll:'<path d="M7 4h11v13a3 3 0 01-3 3H6a2 2 0 01-2-2v-1h11"/><path d="M7 4a2 2 0 00-2 2v1h2M10 8h5M10 11h5"/>',map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'};
$('#kmicro').innerHTML=MICRO.map(([w,i,t,k])=>`<button class="k-mic" data-mw="${w}" title="${t} (${k})"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${MIC[i]}</svg></button>`).join('');
$('#kmicro').addEventListener('click',e=>{const b=e.target.closest('[data-mw]');if(!b)return;const w=b.dataset.mw;if(w==='esc')escOpen();else if(w==='quest'||w==='guide')openSys(w);else toggleWin(w)});
// eski HUD parçalarını gizle (veri kaynakları korunur)
for(const id of ['menu','st','tf','xp','hot'])$('#'+id).classList.add('k-hide');
$('#hud').appendChild(HUD);HUD.hidden=false;

/* ---- eylem çubuğu: Boşluk normal saldırı · 1-4 aktif · Q iksir · pasif göstergeleri ---- */
renderHot=function(){const sk=SKILLS();const slots=[['Boşluk','basic','Normal saldırı',null]];for(let i=0;i<4;i++){const s=sk[i];slots.push([String(i+1),s?s.ic:null,s?s.n:(P.lvl<SPEC_LV?`Sv. ${SPEC_LV}'da uzmanlıkla açılır`:'Boş'),i])}
 $('#kslots').innerHTML=slots.map(([k,ic,n,i])=>{const lock=i!==null&&(!sk[i]||!skOpen(i));return`<div class="k-slot ${lock?'lock':''} ${i===null?'basic':''}" data-sk="${i===null?'b':i}" title="${esc(n)}">${ic?`<i class="sk-ic" style="${icoPos(ic)}"></i>`:''}<b class="k-key">${k}</b><s class="k-cd"></s><u class="k-cdt"></u></div>`}).join('')+
  `<div class="k-slot pot" data-sk="q" title="Can iksiri"><i class="sk-ic" style="${icoPos('heart')}"></i><b class="k-key">Q</b><u class="k-cnt" id="kpot"></u><s class="k-cd"></s></div>`;
 const sp=spec();$('#kpas').innerHTML=sp?sp.pas.map((p,i)=>`<i class="sk-ic pas ${pasLv(i)?'':'lock'}" style="${icoPos(p.ic,30)}" title="${esc(p.n)}: ${esc(p.d)}${pasLv(i)?' · Kademe '+pasLv(i):' · Öğrenilmedi'}"></i>`).join(''):''};
$('#kslots').addEventListener('click',e=>{const s=e.target.closest('[data-sk]');if(!s)return;const k=s.dataset.sk;if(k==='b'){const t=target&&!target.dead&&d2(target)<30?target:nearestAuto(isRanged()?atkRange(null)+1:6);if(t)cmdAttack(t)}else if(k==='q')potion();else skill(+k)});
addEventListener('keydown',e=>{if(!started||typing(e))return;if(/^Digit[5-8]$/.test(e.code))e.stopImmediatePropagation();if(e.code==='KeyU'){e.stopImmediatePropagation();log('Ekipman geliştirme yalnızca demircide yapılır.','#b9a98a')}},true);

/* ---- yetenek penceresi (L) ---- */
renderSk=function(){const B=$('#skBd');const sp=spec();
 if(!sp){B.innerHTML=`<div class="k-empty"><h3>Sınıf yetenekleri kilitli</h3><p>Seviye ${SPEC_LV}'a ulaştığında iki uzmanlıktan birini seçeceksin. O zamana kadar normal saldırıyla savaş, ekipman topla ve görevleri tamamla.</p><p class="k-note">Şu anki seviye: ${P.lvl} / ${SPEC_LV}</p></div>`;return}
 B.innerHTML=`<div class="k-skh"><div><h3>${esc(sp.n)}</h3><p>${esc(sp.d)}</p></div><div class="k-sp">Beceri puanı<b>${P.sp}</b></div></div><div class="k-div"></div><h4 class="k-sub">Aktif yetenekler</h4>`+
 sp.act.map((b,i)=>{const l=skLv(i),s=skStat(i),stg=STAGES[stageOf(Math.max(1,l))],bk=P.mats[bookId(i)]||0,needBook=l>=STAGES[0].to;
  const eff=[s.mult?`Hasar ×${s.mult.toFixed(2)}`:'',s.radius?`Alan ${s.radius.toFixed(1)} m`:'',s.stun?`Sersemletme ${s.stun} sn`:'',s.burn?'Yakar':'',s.dot?'Zehirler':'',s.slow?'Yavaşlatır':'',s.root?'Köklendirir':'',s.leech?`Can emme %${s.leech*100}`:'',s.heal?`İyileştirme %${Math.round(s.heal*100)}`:'',`MP ${s.mp}`,`Bekleme ${s.cd.toFixed(1)} sn`].filter(Boolean).join(' · ');
  return`<div class="k-skr ${l?'':'off'}"><i class="sk-ic" style="${icoPos(b.ic)}"></i><div><b>${esc(b.n)}</b><small style="color:${l?stg.c:'#8a8070'}">${l?`${stg.n} · Kademe ${l}/${ACT_MAX}`:'Öğrenilmedi'}</small><p>${eff}</p></div>
  <button class="k-btn" data-sku="${i}" ${l>=ACT_MAX?'disabled':''}>${l===0?'Öğren (1 puan)':l>=ACT_MAX?'Azami':needBook?`Kitap oku (${bk})`:'Geliştir (1 puan)'}</button></div>`}).join('')+
 `<h4 class="k-sub">Pasif yetenekler</h4>`+sp.pas.map((p,i)=>{const l=pasLv(i);return`<div class="k-skr pas ${l?'':'off'}"><i class="sk-ic pas" style="${icoPos(p.ic)}"></i><div><b>${esc(p.n)}</b><small>${l?`Kademe ${l}/${PAS_MAX}`:'Öğrenilmedi'}</small><p>${esc(p.d)}</p></div><button class="k-btn" data-pas="${i}" ${l>=PAS_MAX?'disabled':''}>${l>=PAS_MAX?'Azami':l?'Geliştir (1 puan)':'Öğren (1 puan)'}</button></div>`}).join('')+
 `<p class="k-note">Kademe 1-10 beceri puanıyla; Uzman ve üstü kademeler ${esc(sp.n)} beceri kitaplarıyla geliştirilir. Uzmanlığı Yetenek Ustası Doruk'tan değiştirebilirsin.</p>`};

/* ---- canlı güncelleme ---- */
let hpShow=1,tShow=1,bShow=1,lastLv=-1,porDone='';
function tickHud(dt){if(!started||!S)return;const hpF=clamp(P.hp/S.hp,0,1),mpF=clamp(P.mp/S.mp,0,1);
 $('#khp').style.width=hpF*100+'%';hpShow=hpShow>hpF?Math.max(hpF,hpShow-dt*.45):hpF;$('#khpd').style.width=hpShow*100+'%';
 $('#khpt').textContent=`${fmtTR(P.hp)} / ${fmtTR(S.hp)}`;$('#kmp').style.width=mpF*100+'%';$('#kmpt').textContent=`${fmtTR(P.mp)} / ${fmtTR(S.mp)}`;
 if(P.lvl!==lastLv){lastLv=P.lvl;$('#klv').textContent=P.lvl;$('#kname').textContent=P.name;renderHot()}$('#kspec').textContent=spec()?spec().n:cls().n;
 const n=need(P.lvl),xf=P.exp/n;$('#kxpi').style.width=xf*100+'%';$('#kxpt').textContent=`Seviye ${P.lvl} · %${(xf*100).toLocaleString('tr-TR',{minimumFractionDigits:1,maximumFractionDigits:1})}`;
 $('#kgold').innerHTML=`<b>${fmtTR(P.gold)}</b> akçe`;const pc=$('#kpot');if(pc)pc.textContent=P.pot;
 const els=$('#kslots').children;for(let i=0;i<4;i++){const el=els[i+1];if(!el)continue;const s=SKILLS()[i];const cd=cds[i]>0&&s?cds[i]:0;const f=cd?cd/skStat(i).cd:0;el.style.setProperty('--cd',(f*100).toFixed(1));el.querySelector('.k-cdt').textContent=cd?(cd>=1?Math.ceil(cd):cd.toFixed(1)):'';el.classList.toggle('nomp',!!s&&skOpen(i)&&P.mp<skStat(i).mp)}
 if(els[0])els[0].style.setProperty('--cd',atkCd>0?(atkCd/atkInterval()*100).toFixed(1):0);
 // güçlendirmeler ve etkiler
 const fx=[];for(const k in (P.fx||{})){const f=P.fx[k];fx.push(`<i class="k-buff" title="${esc((FXN&&FXN[k])||k)}"><span>${Math.ceil(f.t)}</span></i>`)}if(shield>0)fx.push(`<i class="k-buff sh" title="Koruma"><span>${Math.ceil(shield)}</span></i>`);if(protT>0)fx.push(`<i class="k-buff pr" title="Diriliş koruması"><span>${Math.ceil(protT)}</span></i>`);if(RAGE.v>0)fx.push(`<i class="k-buff rg" title="Öfke"><span>${RAGE.v|0}</span></i>`);
 const fh=fx.join('');if($('#kfx').innerHTML!==fh)$('#kfx').innerHTML=fh;
 // hedef ve patron çerçeveleri
 const t=target&&!target.dead?target:null;const isB=t&&t.kind==='boss';$('#ktf').hidden=!t||isB;$('#kboss').hidden=!isB;
 if(t){const c=cfgOf(t);const f=clamp(t.hp/t.maxhp,0,1);if(isB){$('#kbn').textContent=c.name+` · Sv. ${c.lvl}`;$('#kbb').style.width=f*100+'%';bShow=bShow>f?Math.max(f,bShow-dt*.3):f;$('#kbd').style.width=bShow*100+'%';$('#kbh').textContent=`${fmtTR(Math.max(0,t.hp))} / ${fmtTR(t.maxhp)}`}
  else{$('#ktlv').textContent=c.lvl;$('#ktn').textContent=(t.elite?'Elit ':'')+c.name;$('#kts').textContent=t.kind==='stone'?'Kadim Mühür':t.elite?'Elit':t.passive?'Sakin':'Saldırgan';$('#ktf').className='k-tf '+(t.kind==='stone'?'seal':t.elite?'elite':t.passive?'pas':'aggr');
   $('#ktb').style.width=f*100+'%';tShow=tShow>f?Math.max(f,tShow-dt*.4):f;$('#ktd').style.width=tShow*100+'%';$('#kth').textContent=`${fmtTR(Math.max(0,t.hp))} / ${fmtTR(t.maxhp)}`;
   const tf=[t.stun>0?'<i class="k-st stun">Sersem</i>':'',t.slow?'<i class="k-st slow">Yavaş</i>':'',t.root>0?'<i class="k-st root">Kök</i>':'',t.dots&&t.dots.length?'<i class="k-st dot">Süreli hasar</i>':''].join('');if($('#ktfx').innerHTML!==tf)$('#ktfx').innerHTML=tf}}
 if(porDone!==P.cls+(me?me.obj.uuid:''))drawPortrait()}
{const _u=update;update=function(dt){_u(dt);tickHud(dt)}}
// portre: oyuncunun yüzünü sahneden ayrı bir kamerayla çiz
const porCam=new THREE.PerspectiveCamera(22,1,.05,20);let porRT=null;
function drawPortrait(){if(!me)return;let head=null;me.obj.traverse(o=>{if(!head&&o.isBone&&/Head$/.test(o.name))head=o});if(!head)return;me.obj.updateMatrixWorld(true);
 const hp=head.getWorldPosition(new THREE.Vector3());const f=new THREE.Vector3(Math.sin(me.obj.rotation.y),0,Math.cos(me.obj.rotation.y));porCam.position.copy(hp).addScaledVector(f,.85).add(new THREE.Vector3(0,.06,0));porCam.lookAt(hp.x,hp.y+.02,hp.z);
 if(!porRT)porRT=new THREE.WebGLRenderTarget(96,96);const prev=renderer.getRenderTarget();const nf=scene.fog;scene.fog=null;renderer.setRenderTarget(porRT);renderer.render(scene,porCam);renderer.setRenderTarget(prev);scene.fog=nf;
 const px=new Uint8Array(96*96*4);renderer.readRenderTargetPixels(porRT,0,0,96,96,px);const cv=$('#kpor'),cx=cv.getContext('2d'),im=cx.createImageData(96,96);for(let y=0;y<96;y++)im.data.set(px.subarray((95-y)*384,(96-y)*384),y*384);cx.putImageData(im,0,0);porDone=P.cls+me.obj.uuid}

/* ---- isim plakaları: seviye arması + tür rengi; oyuncunun kendi plakası ---- */
const MYNP=document.createElement('div');MYNP.className='k-np me';MYNP.innerHTML='<small class="k-title"></small><div class="k-nl"><span class="k-lv2"></span><b></b></div>';$('#hud').appendChild(MYNP);
tickNames=function(){const w=innerWidth,h=innerHeight;let k=0;
 if(P.ctl.names){const l=ents.filter(e=>!e.dead&&e.obj.visible&&d2(e)<(e.kind==='boss'?60:32));if(target&&!target.dead&&!l.includes(target))l.push(target);l.sort((a,b)=>d2(a)-d2(b));
  for(const e of l){if(k>=NP.length)break;const c=cfgOf(e);const s=sizeOf(e),hy=e.kind==='stone'?5.6:e.kind==='boss'?2.75*s:2.65*s;tv.set(e.x,H(e.x,e.z)+hy,e.z).project(camera);if(tv.z>1)continue;
   const p=NP[k++];const typ=e.kind==='boss'?'boss':e.kind==='stone'?'seal':e.elite?'elite':e.passive&&e.state!=='chase'?'pas':'aggr';const cls_='np k-np '+typ+(e===target?' sel':'');if(p.el.className!==cls_)p.el.className=cls_;
   const txt=`${c.lvl}|${e.elite&&e.kind!=='boss'?'Elit ':''}${c.name}`;if(p.txt!==txt){p.n.innerHTML=`<span class="k-lvb">${c.lvl}</span>${esc(txt.split('|')[1])}`;p.txt=txt}const f=e.hp/e.maxhp;p.i.style.display=(f<1||e===target)?'':'none';p.b.style.width=(f*100).toFixed(1)+'%';
   p.el.style.display='';npSz(p.el);p.el.style.transform=`translate(${pxr((tv.x*.5+.5)*w-p.el._w/2)}px,${pxr((-tv.y*.5+.5)*h-p.el._h)}px)`}}
 for(;k<NP.length;k++)if(NP[k].el.style.display!=='none')NP[k].el.style.display='none';
 if(me&&started&&!dead){const y=me.obj.position.y+(mount?1.9:2.05);tv.set(P.x,y,P.z).project(camera);MYNP.style.display=tv.z>1?'none':'';npSz(MYNP);MYNP.style.transform=`translate(${pxr((tv.x*.5+.5)*w-MYNP._w/2)}px,${pxr((-tv.y*.5+.5)*h-MYNP._h)}px)`;
  const t=`${P.lvl}|${P.name}|${P.title||''}`;if(MYNP.dataset.t!==t){MYNP.dataset.t=t;MYNP.querySelector('.k-lv2').textContent=P.lvl+'. Seviye';MYNP.querySelector('b').textContent=P.name;MYNP.querySelector('.k-title').textContent=P.title||''}}else MYNP.style.display='none'};
// hedef çerçevesi eski yerine yeni
setTarget=(_s=>function(e){_s(e);$('#tf').hidden=true})(setTarget);
// isim etiketleri: projeksiyondan önce kamera matrisi bu karenin konumuna güncellenir (yoksa bir kare geriden gelip kayıyordu)
{const _tn=tickNames;tickNames=function(){camera.updateMatrixWorld();return _tn()}}
{const _tp=tickNpcs;tickNpcs=function(dt){camera.updateMatrixWorld();return _tp(dt)}}
