const NPRO=new ResizeObserver(es=>{for(const e of es){e.target._w=e.target.offsetWidth;e.target._h=e.target.offsetHeight}});
function npSz(el){if(!el._ro){el._ro=1;NPRO.observe(el);el._w=el.offsetWidth;el._h=el.offsetHeight}}
const pxr=v=>{const d=devicePixelRatio||1;return Math.round(v*d)/d};

/* =================== YENİ HUD (sıfırdan) =================== */
const ICN={cols:8,size:64,idx:{}};fetch('assets/ui/skills.json').then(r=>r.json()).then(j=>Object.assign(ICN,j)).catch(()=>{});
// Her yeteneğin dört resmi var: öğrenilen, Master, Grand Master, Perfect Master.
const KD_ICO={size:128,idx:{}};fetch('assets/ui/yetenekler.json').then(r=>r.json()).then(j=>{Object.assign(KD_ICO,j);try{renderHot()}catch(_){}}).catch(()=>{});
// Kayıtlar becerinin yerini sayıyla tutar; yalnız listedeki sıra değişir: Hava Kılıcı, Öfke, Kılıç Çevirme, Hamle, Üç Yönlü Kesme.
const KD_ACT_SIRA={war_yikim:[4,3,1,0,2],mag_element:[2,3,1,0,5,4]},kdActSira=sp=>{const k=Object.keys(KD_ACT_SIRA).find(k=>SPECS[k]===sp),L=k&&KD_ACT_SIRA[k];return L&&L.length===sp.act.length?L:sp.act.map((_,i)=>i)};
const kdIcoStage=l=>l>=34?3:l>=25?2:l>=16?1:0;
function icoPos(k,sz=46,lv=0){const n=KD_ICO.idx[k];if(n!==undefined)return`background-image:url(assets/ui/yetenekler.webp);background-position:${-kdIcoStage(lv)*sz}px ${-n*sz}px;background-size:${4*sz}px auto`;const i=ICN.idx[k];if(i===undefined)return'';const sc=sz/ICN.size;return`background-position:${-(i%ICN.cols)*sz}px ${-Math.floor(i/ICN.cols)*sz}px;background-size:${ICN.cols*sz}px auto`}
const fmtTR=n=>Math.round(n).toLocaleString('tr-TR');
const HUD=document.createElement('div');HUD.id='khud';HUD.innerHTML=`
<div id="kpl" class="k-unit"><div class="k-por" data-w="wChar" title="Karakter bilgileri (C)"><canvas id="kpor" width="224" height="224"></canvas><i class="k-porf"></i>
 <svg class="kd-coals" viewBox="0 0 112 112" aria-hidden="true">
  <defs><linearGradient id="kdHeat" x2="0" y2="1"><stop stop-color="#a42309"/><stop offset=".48" stop-color="#ff882f"/><stop offset=".73" stop-color="#fff3ae"/><stop offset="1" stop-color="#fe6012"/></linearGradient>
  <path id="kdFlame" d="M6 69 Q1 58 8 41 L8 48 Q11 30 29 19 Q16 30 15 39 L19 35 Q9 49 10 57 L8 54 Z"/></defs>
  <g fill="url(#kdHeat)"><use href="#kdFlame"/><use href="#kdFlame" transform="rotate(180 56 56)"/><use href="#kdFlame" transform="rotate(-68 56 56)"/></g>
 </svg><div class="k-medal"><b id="klv">1</b></div></div>
 <div class="k-bars"><div class="k-name"><span id="kname"></span><small id="kspec"></small></div>
  <div class="k-bar hp"><i id="khp"></i><em id="khpd"></em><span id="khpt"></span></div><div class="k-bar mp"><i id="kmp"></i><span id="kmpt"></span></div>
  <div class="k-fx" id="kfx"></div></div></div>
<div id="ktf" class="k-tf" hidden><div class="k-tn"><span class="k-tlv" id="ktlv"></span><b id="ktn"></b><small id="kts"></small></div><div class="k-bar t"><i id="ktb"></i><em id="ktd"></em><span id="kth"></span></div><div class="k-tfx" id="ktfx"></div></div>
<div id="kboss" class="k-boss" hidden><div class="k-bcrest"></div><b id="kbn"></b><div class="k-bar b"><i id="kbb"></i><em id="kbd"></em><span id="kbh"></span></div></div>
<div id="kbar" class="k-actionbar"><div class="k-slots" id="kslots"></div>
 <button id="kdKure" type="button" aria-label="Tecrübe" data-w="wChar"><canvas aria-hidden="true"></canvas></button>
 <div id="kdKureTip" role="tooltip" hidden></div></div>
<nav id="kmicro" class="k-micro"></nav>
<div id="kgold" class="k-gold"></div>`;
document.body.appendChild(HUD);HUD.hidden=true;
const MICRO=[['wChar','person','Karakter','C'],['wInv','bag','Envanter','I'],['wSk','book','Yetenekler','L'],['wPet','paw','Pet','P'],['quest','scroll','Görevler','J'],['guide','map','Rehber','G'],['esc','gear','Menü','Esc']];
const MIC={paw:'<ellipse cx="12" cy="16" rx="5" ry="4"/><circle cx="6" cy="10" r="1.9"/><circle cx="10" cy="6.5" r="1.9"/><circle cx="14.5" cy="6.5" r="1.9"/><circle cx="18.3" cy="10" r="1.9"/>',person:'<circle cx="12" cy="7" r="3"/><path d="M4 20v-2a8 8 0 0116 0v2z"/>',bag:'<path d="M6 9h12l-1 11H7z"/><path d="M9 9V7a3 3 0 016 0v2"/>',rune:'<path d="M12 3l7 9-7 9-7-9z"/><path d="M12 7v10"/>',book:'<path d="M5 4h9a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h9"/>',scroll:'<path d="M7 4h11v13a3 3 0 01-3 3H6a2 2 0 01-2-2v-1h11"/><path d="M7 4a2 2 0 00-2 2v1h2M10 8h5M10 11h5"/>',map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'};
$('#kmicro').innerHTML=MICRO.map(([w,i,t,k])=>`<button class="k-mic" data-mw="${w}" title="${t} (${k})"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${MIC[i]}</svg></button>`).join('');
$('#kmicro').addEventListener('click',e=>{const b=e.target.closest('[data-mw]');if(!b)return;const w=b.dataset.mw;if(w==='esc')escOpen();else if(w==='quest'||w==='guide')openSys(w);else toggleWin(w)});
// eski HUD parçalarını gizle (veri kaynakları korunur)
for(const id of ['menu','st','tf','xp','hot'])$('#'+id).classList.add('k-hide');
$('#hud').appendChild(HUD);HUD.hidden=false;

/* ---- eylem çubuğu: Boşluk normal saldırı · 1-5 aktif · Q iksir ---- */
renderHot=function(){kdRenderQuick()};
$('#kslots').addEventListener('click',e=>{const s=e.target.closest('[data-sk],[data-qslot]');if(!s)return;if(s.dataset.sk==='b'){if(P.cls==='nin'&&isRanged()&&!kdNinOkHazir(target))return;const t=target&&!target.dead&&d2(target)<30?target:P.cls==='nin'&&isRanged()?null:nearestAuto(isRanged()?atkRange(null)+1:6);if(t)cmdAttack(t);else basicAttack()}else if(s.dataset.qslot!==undefined)kdQuickUse(+s.dataset.qslot)});
addEventListener('keydown',e=>{if(!started||typing(e))return;if(e.code==='KeyU'){e.stopImmediatePropagation();log('Ekipman geliştirme yalnızca demircide yapılır.','#b9a98a')}},true);

/* ---- yetenek penceresi (L) ---- */
// Beceri bilgisi: önce ne yaptığı, sonra sayıları, sonra bir üst kademede değişenler. '!' ile başlayan satır bedeldir, kırmızı yazılır.
const kdBecSay=n=>String(Math.round(n*10)/10).replace('.',',');
function kdBecSatir(s){const L=[],e=(k,t)=>{if(k)L.push(t)};
 e(s.mult&&s.t!=='ates',`Hasar ${kdBecSay(s.mult?kdBeceriDuz(s):0)} düz vuruş`);e(s.t==='ates','4 saniyede bir kendiliğinden ateş');
 e(s.zh==='irade',`Savunma +%${s.v}`);e(s.zh==='irade',`!Hareket hızı -%${s.yavas}`);e(s.direnc,`Düşme direnci %${s.direnc}`);
 e(s.t==='blessing',`Hasar azaltma +%${kdBecSay(s.v)}`);e(s.t==='guardRing',`Savunma +${s.def}`);e(s.t==='guardRing',`SP bedeli %${s.v} daha az`);e(s.t==='weaponAura',`Saldırı +%${kdBecSay(s.v)}`);
 e(s.t==='fury',`Saldırı hızı +%${s.attack}`);e(s.t==='fury',`Hareket hızı +%${s.speed}`);e(s.t==='fury',`!Alınan normal hasar +%${s.risk}`);
 if(s.nin==='gizlen')L.push(`Suikast hasarı +%${kdBecSay(s.v)}`);if(s.nin==='ruzgar')L.push(`Saldırı hızı +%${kdBecSay(s.v)}`);
 e(s.stun&&s.t!=='zihin',`Sersemletme ${kdBecSay(s.stun)} sn`);e(s.zh&&s.sans,`Sersemletme ihtimali %${s.sans}`);e(s.t==='hayalet',`Yavaşlatma ihtimali %${s.sans}`);e(s.nin&&s.sans,`Zehirleme ihtimali %${Math.round(s.sans)}`);
 e(s.burn&&s.t!=='ates','Yakar');e(s.hits>1,`${s.hits} vuruş`);return L}
function kdBecSon(b,s){const L=[],m=s.menzil||({slam:KD_SAVAS_AYAR.hamle.menzil,karatas:15,hayalet:14,karavur:13})[s.t]||0,sure=s.dur&&(b.buff||['fury','weaponAura','guardRing','ates','blessing'].includes(s.t));
 if(s.en)L.push('En çok '+s.en+' hedef');if(s.radius&&s.t!=='spin')L.push('Alan '+kdBecSay(s.radius)+' m');if(m&&!s.alan&&!b.buff)L.push('Menzil '+kdBecSay(m)+' m');if(sure)L.push('Süre '+Math.round(s.dur)+' sn');
 L.push('SP '+s.mp+(s.sps?' + saniyede '+kdBecSay(s.sps):''),'Bekleme '+kdBecSay(s.cd)+' sn');return L}
function kdBecBilgi(i,duz=false){
 const b=SKILLS()[i],l=Math.max(1,skLv(i)),s=skStat(i),A=kdBecSatir(s),st=P.ss?.[P.spec]?.a;let N=[];
 if(st&&skLv(i)>0&&l<ACT_MAX){const once=st[i];st[i]=once+1;try{const x=skStat(i);N=[...kdBecSatir(x),...(b.buff||['fury','weaponAura','guardRing','ates'].includes(s.t)?['Süre '+Math.round(x.dur)+' sn']:[])].filter(q=>!A.includes(q)&&q!=='Süre '+Math.round(s.dur)+' sn');if(N.length)N.push('SP '+x.mp)}finally{st[i]=once}}
 const L=[...A,...kdBecSon(b,s)],y=q=>q.replace(/^!/,''),h=q=>q[0]==='!'?'<span class="kd-bedel">'+esc(q.slice(1))+'</span>':esc(q);
 if(duz)return b.n+' · '+kdRankLabel(l)+'\n'+(b.d||'')+'\n'+L.map(y).join(' · ')+(N.length?'\nSonraki kademe ('+kdRankLabel(l+1)+'): '+N.map(y).join(' · '):'');
 return (b.d?esc(b.d)+'<br>':'')+L.map(h).join(' · ')+(N.length?'<br><span class="kd-ay-sonra">Sonraki kademe ('+kdRankLabel(l+1)+'): '+N.map(h).join(' · ')+'</span>':'')}
renderSk=function(){const B=$('#skBd');const sp=spec();
 if(!sp){B.innerHTML=`<div class="k-empty"><h3>Sınıf yetenekleri kilitli</h3><p>5. seviyeden itibaren Yelkor’da Yetenek Ustası Doruk ile konuş.</p><p class="k-note">Şu anki seviye: ${P.lvl} / ${SPEC_LV}</p></div>`;return}
 B.innerHTML=`<div class="k-skh"><div><h3>${esc(sp.n)}</h3><p>${esc(sp.d)}</p></div><div class="k-sp">Beceri puanı<b>${P.sp}</b></div></div><div class="k-div"></div><h4 class="k-sub">Aktif yetenekler</h4>`+
 kdActSira(sp).map(i=>{const b=sp.act[i],l=skLv(i),s=skStat(i),stg=STAGES[stageOf(Math.max(1,l))],bk=P.mats[bookId(i)]||0,stone=P.mats[KD_GRAND_STONE]||0,mode=kdRankUpgrade(l);
  const eff=s.t==='ay'?kdAyBilgi(i):s.t==='bs'?kdBsBilgi(i):kdBecBilgi(i);
  return`<div class="k-skr ${l?'':'off'}"><div class="kd-skill-rank-icon${kdRankClass(l)}"><i class="sk-ic kd-skill-drag" draggable="${l>0}" data-kd-skill="${i}" title="${l>0?'Kısayol çubuğuna sürükle':'Önce öğren'}" style="${icoPos(b.ic,46,l)}"></i>${kdRankBadge(l)}</div><div><b>${esc(b.n)}</b><small style="color:${l?stg.c:'#8a8070'}">${l?`${stg.n} · ${kdRankLabel(l)}`:'Öğrenilmedi'}</small><p>${eff}</p></div>
  <button class="k-btn" data-sku="${i}" ${l>=ACT_MAX?'disabled':''}>${l===0?'Öğren (1 puan)':mode==='max'?'Azami':mode==='book'?`Kitap oku (${bk})`:mode==='stone'?`Taş kullan (${stone})`:'Geliştir (1 puan)'}</button></div>`}).join('')+
 `<p class="k-note">1–15: beceri puanı · Sonraki puanla M1 · M1 sonrası kitap · G1 sonrası Yüce Ruh Taşı · G9 sonrası Perfect Master.</p>`};

/* ---- canlı güncelleme ---- */
let hpShow=1,tShow=1,bShow=1,lastLv=-1,porDone='';
// Bilgi paneli gerçek ganimet satırlarını okur (kdGanimetSatir, kdSandikSatir). Zar atmaz, eşya üretmez.
function kdLootGroups(e){
 const out=[],mat=id=>[MATDEF[id].n,kdMatIcon(id),MATDEF[id].d],lv=cfgOf(e).lvl,sn=kdSandikKimlik(e);
 const ekle=(label,rows,meta='')=>{if(rows.length)out.push({label,rows,meta})};
 if(e.kind==='stone'&&CFG.monsters[cfgOf(e).guard])ekle('Koruyucuları',[[CFG.monsters[cfgOf(e).guard].name+' · Sv. '+CFG.monsters[cfgOf(e).guard].lvl,'<svg viewBox="0 0 24 24" fill="#d9b06a" aria-hidden="true"><path d="M4 3l5 5l-1 2l5 5l2-1l5 5l-2 2l-5-5l1-2l-5-5l-2 1l-5-5zM20 3l-5 5l1 2l-3 3l2 2l3-3l2 1l4-4z"/></svg>']]);
 for(const r of kdGanimetSatir(e)){if(!(r.ch>0)||r.k==='mat'&&!MATDEF[r.id])continue;const say=r.max>1?' ×'+(r.min||1)+'–'+r.max:'';
  ekle('',[[kdSatirAd(r)+(r.gorev?' (görev)':''),kdSatirSimge(r,lv),r.k==='mat'?MATDEF[r.id].d:'']],kdYuzde(r.ch)+say)}
 if(sn)ekle(MATDEF['chest_'+sn].n+' içeriği',[['Akçe',KD_AKCE_SIM,'','%100'],...kdSandikSatir(sn).filter(r=>r.ch>0&&!(r.k==='mat'&&KD_YASAK.includes(r.id))).map(r=>[kdSatirAd(r),kdSatirSimge(r,KD_SANDIK[sn][2],KD_SANDIK[sn][1]),'',kdYuzde(r.ch)+(r.max>1?' ×'+(r.min||1)+'–'+r.max:'')])]);
 const extra=kdOzDusen(e,()=>0).map(([id])=>mat(id)); // alt sınır, olası bütün özel malzemeleri sayar
 if(e.korKey){const w=KD_GEM_DROP.find(([cap])=>lv<=cap)?.[1]||[],max=w.findLastIndex(v=>v>0);if(max>=0)ekle('Silah ve zırh ruh taşları',Object.keys(KD_GEM).map(k=>[KD_GEM[k].n+' +0–'+max,kdMatIcon('gem_'+k+'_0')]))}
 ekle('Özel üretim malzemesi',extra);
 if(e.chief&&KD_HYD_TIP.get(e.type)==='daigo'&&KD_OS_SANS>0)ekle('Özel silah',[...new Set([...KD_PLAYABLE_CLASSES.slice(0,3),P.cls])].filter(c=>KD_PLAYABLE_CLASSES.includes(c)).map(c=>{const it={type:'silah',gearClass:c,tier:kdTierOf(KD_OS_LV),plus:0};return [kdGearName(it),kdItemArt(it)]}),kdYuzde(KD_OS_SANS));
 return out;
}
function kdLootMarkup(e){
 const list=kdLootGroups(e);
 return list.map(({label,rows,meta})=>{
  const line=([name,art,hint,oran])=>'<div class="kd-loot-row"'+(hint?' title="'+esc(hint)+'"':'')+'><span>'+art+'</span><span>'+esc(name)+'</span>'+(oran?'<small>'+esc(oran)+'</small>':label?'':'<small>'+esc(meta)+'</small>')+'</div>';
  return label?'<details open><summary>'+esc(label)+'<small>'+esc(meta)+'</small></summary>'+rows.map(line).join('')+'</details>':rows.map(line).join('');
 }).join('')||'<p>Listelenecek eşya yok.</p>';
}
const kdKaynakBolge=e=>{const r=navRegion(e.x,e.z);return r==='kule'?'Kor Kulesi':r==='zindan'?'Karanlık Ağ Zindanı':r==='sakura'?'Gülçan':r==='ayaz'?'Ayaz Dağları':e.kind==='mob'&&YELKOR_STARTERS[e.type]?'Yelkor · '+(HUNT_BANDS[YELKOR_STARTERS[e.type].band]?.name||''):'Yelkor'};
function kdTargetStats(e){
 const c=cfgOf(e),ek=kdElitMi(e)?kdDn().elit:null;
 const fields=[['Can',fmtTR(Math.max(0,Math.round(e.hp)))+' / '+fmtTR(e.maxhp)],['Saldırı',c.atk&&fmtTR(Math.round(c.atk*(ek?ek.atk/100:1)))],['Savunma',Number.isFinite(c.def)&&fmtTR(c.def)],['Tecrübe',c.exp&&fmtTR(Math.round(c.exp*(ek?ek.exp/100:1)*kdExpKat(c.lvl)))],['Bölge',kdKaynakBolge(e)]];
 return '<div class="kd-loot-stats"><strong>'+(ek?'Elit ':'')+esc(c.name)+' · Sv. '+esc(String(c.lvl))+'</strong>'+
  fields.filter(([,v])=>v).map(([k,v])=>'<span>'+k+'<b>'+esc(String(v))+'</b></span>').join('')+
  (c.skill?'<strong>Özel saldırı: '+esc(c.skill)+'</strong>':'')+'</div>'
}
const kdTargetLoot=(()=>{
 const panel=document.createElement('section');
 panel.id='kd-target-loot';panel.hidden=true;
 panel.innerHTML='<header>Düşebilecek Eşyalar<button type="button" aria-label="Ganimet listesini kapat">×</button></header><div class="kd-loot-list" tabindex="0"></div><footer>Yüzdeler gerçek düşme oranıdır.<br>Ekipman satırları tek çekiliştir: en çok biri düşer.</footer>';
 const list=panel.querySelector('.kd-loot-list');
 let current=null,active=null,next=0,key='';
 function close(){
  panel.hidden=true;active?.setAttribute('aria-expanded','false');active=null;
 }
 function refresh(e){
  const c=cfgOf(e),sn=kdSandikKimlik(e),stamp=JSON.stringify([c.name,Math.round(e.hp),e.maxhp,c.exp,c.atk,c.def,c.skill,P.lvl,kdGanimetSatir(e),sn&&kdSandikSatir(sn),CFG.ozel]);
  if(stamp===key)return;
  const y=list.scrollTop,fold=[...list.querySelectorAll('details:not([open]) summary')].map(a=>a.firstChild.textContent);
  list.innerHTML=kdTargetStats(e)+kdLootMarkup(e);
  for(const d of list.querySelectorAll('details'))if(fold.includes(d.querySelector('summary').firstChild.textContent))d.open=false;
  list.scrollTop=y;key=stamp;
 }
 const buttons=['ktf','kboss'].map(id=>{
  const parent=document.getElementById(id),b=document.createElement('button');
  b.type='button';b.className='kd-loot-toggle';b.textContent='?';b.hidden=true;
  b.title='Düşebilecek eşyalar';b.setAttribute('aria-label',b.title);b.setAttribute('aria-controls',panel.id);b.setAttribute('aria-expanded','false');
  b.onclick=ev=>{
   ev.stopPropagation();
   if(active||!current||current!==target||current.dead){close();return}
   parent.append(panel);active=b;b.setAttribute('aria-expanded','true');
   list.replaceChildren();key='';refresh(current);panel.hidden=false;
  };
  parent.append(b);return b;
 });
 panel.querySelector('button').onclick=close;
 for(const el of [...buttons,panel])for(const name of ['pointerdown','mousedown','touchstart','wheel','click'])el.addEventListener(name,ev=>ev.stopPropagation());
 window.addEventListener('keydown',ev=>{
  if(active&&ev.key==='Escape'&&!ev.target.closest?.('input,textarea,select')){
   ev.preventDefault();ev.stopImmediatePropagation();close();
  }
 },true);
 return (e,dt)=>{
  if(current!==e){
   close();current=e;
   const ok=!!e&&!e.kdDuel&&!e.kdPvp&&['mob','stone','boss'].includes(e.kind);
   for(const b of buttons)b.hidden=!ok;
  }
  if(active&&(next-=dt)<=0){next=.3;refresh(e)}
 };
})();

function tickHud(dt){if(!started||!S)return;const hpF=clamp(P.hp/S.hp,0,1),mpF=clamp(P.mp/S.mp,0,1);
 $('#khp').style.width=hpF*100+'%';hpShow=hpShow>hpF?Math.max(hpF,hpShow-dt*.45):hpF;$('#khpd').style.width=hpShow*100+'%';
 $('#khpt').textContent=`${fmtTR(P.hp)} / ${fmtTR(S.hp)}`;$('#kmp').style.width=mpF*100+'%';$('#kmpt').textContent=`${fmtTR(P.mp)} / ${fmtTR(S.mp)}`;
 if(P.lvl!==lastLv||$('#kname').textContent!==P.name){lastLv=P.lvl;$('#klv').textContent=P.lvl;$('#kname').textContent=P.name;renderHot()}$('#kspec').textContent=spec()?spec().n:cls().n;
 kdTickExperience(dt);kdRenderCharacter();kdTickInventoryMoney();
 $('#kgold').innerHTML=`<b>${fmtTR(P.gold)}</b> akçe`;kdTickQuick();
 // güçlendirmeler ve etkiler
 const fx=[];for(const k in (P.fx||{})){const f=P.fx[k];if(k==='zehir'||k==='yanik')continue;const ay=typeof kdAyBuffHtml==='function'&&kdAyBuffHtml(k,f);if(ay){fx.push(ay);continue}if(k==='runHalka'||k==='atesHayalet'){fx.push(`<i class="k-buff" style="${icoPos(k==='runHalka'?'koruma':'ateshayalet',26,f.lv)}" title="${esc(FXN[k])}"><span>${Math.ceil(f.t)}</span></i>`);continue}if(k==='irade'){const q=kdIradeStats(f.lv);fx.push(`<i class="k-buff" style="${icoPos('zirade',26,f.lv)}" title="Demir İrade: savunma +%${q.v} · hareket -%${q.yavas}${q.direnc?' · düşme direnci %'+q.direnc:''}"><span>${Math.ceil(f.t)}</span></i>`);continue}if(k==='fury'){fx.push(`<i class="k-buff" style="${icoPos('warFury',26,f.lv)}" title="${esc(kdFuryInfo(kdFuryStats(f.lv)))}"><span>${Math.ceil(f.t)}</span></i>`);continue}if(k==='yemek'||k==='balikSans'){const y=BLK_YEMEK[f.id];fx.push(`<i class="k-buff blk-buff" style="background-image:url(assets/balik/i_${k==='yemek'?f.id:'balik_tilsim'}.webp)" title="${esc(y?y.n+': '+y.d:'Şans Tılsımı: nadir balık ağırlığı +%25')}"><span>${f.t>99?Math.ceil(f.t/60)+' dk':Math.ceil(f.t)}</span></i>`);continue}fx.push(`<i class="k-buff ${k==='weaponAura'?'kd-aura':k==='ayBlessing'?'sh':''}" title="${esc(k==='weaponAura'?(KD_AURA[P.cls]?.n||FXN[k]):((FXN&&FXN[k])||k))}"><span>${Math.ceil(f.t)}</span></i>`)}if(shield>0)fx.push(`<i class="k-buff sh" title="Koruma"><span>${Math.ceil(shield)}</span></i>`);if(protT>0)fx.push(`<i class="k-buff pr" title="Diriliş koruması"><span>${Math.ceil(protT)}</span></i>`);if(RAGE.v>0)fx.push(`<i class="k-buff rg" title="Öfke"><span>${RAGE.v|0}</span></i>`);
 const fh=fx.join('');if($('#kfx').innerHTML!==fh)$('#kfx').innerHTML=fh;
 // hedef ve patron çerçeveleri
 const t=target&&!target.dead?target:null;const isB=!!t&&t.kind==='boss';const hideTarget=!t||isB||!!t.kdDuel&&!t.kdPvp,hideBoss=!isB;if($('#ktf').hidden!==hideTarget)$('#ktf').hidden=hideTarget;if($('#kboss').hidden!==hideBoss)$('#kboss').hidden=hideBoss;
 kdTargetLoot(t,dt);
 if(t){const c=cfgOf(t);const f=clamp(t.hp/t.maxhp,0,1);if(isB){$('#kbn').textContent=c.name+` · Sv. ${c.lvl}`;$('#kbb').style.width=f*100+'%';bShow=bShow>f?Math.max(f,bShow-dt*.3):f;$('#kbd').style.width=bShow*100+'%';$('#kbh').textContent=`${fmtTR(Math.max(0,t.hp))} / ${fmtTR(t.maxhp)}`}
  else{$('#ktlv').textContent=c.lvl;$('#ktn').textContent=(t.elite?'Elit ':'')+c.name;$('#kts').textContent=t.kind==='stone'?(t.korKey?'Kor Taşı':'Kadim Mühür'):t.elite?'Elit':t.passive?'Sakin':'Saldırgan';$('#ktf').className='k-tf '+(t.kind==='stone'?'seal':t.elite?'elite':t.passive?'pas':'aggr');
   $('#ktb').style.width=f*100+'%';tShow=tShow>f?Math.max(f,tShow-dt*.4):f;$('#ktd').style.width=tShow*100+'%';$('#kth').textContent=`${fmtTR(Math.max(0,t.hp))} / ${fmtTR(t.maxhp)}`;
   const tf=[t.stun>0?'<i class="k-st stun">Sersem</i>':'',t.slow?'<i class="k-st slow">Yavaş</i>':'',t.root>0?'<i class="k-st root">Kök</i>':'',t.dots&&t.dots.length?'<i class="k-st dot">Süreli hasar</i>':''].join('');if($('#ktfx').innerHTML!==tf)$('#ktfx').innerHTML=tf}}
 if(porDone!==P.cls+(me?me.obj.uuid:''))drawPortrait()}
{const _u=update;let hudElapsed=0;update=function(dt){_u(dt);hudElapsed+=dt;if(hudElapsed>=.05){const elapsed=hudElapsed;hudElapsed=0;tickHud(elapsed)}}}
// Render a class bust once, without weather, weapons or other world objects.
const kdHudFaces=new Map();
function drawPortrait(){
 if(!me)return;
 const c=P.cls,g=CLSG[c],cv=$('#kpor'),size=cv.width,cx=cv.getContext('2d');
 if(!g)return;
 const cached=kdHudFaces.get(c);
 if(cached)cx.putImageData(cached,0,0);
 else{
  const stage=new THREE.Scene(),cam=new THREE.PerspectiveCamera(23,1,.05,4);
  const ch=makeChar(g,CLASSES[c].h,m=>{
   const portrait=playerModelMaterial(c,g,m,true);
   // Keep blink weight at zero for the cached still.
   if(g.userData?.kdFaceWeight)portrait.onBeforeRender=THREE.Material.prototype.onBeforeRender;
   return portrait;
  });
  const previous=renderer.getRenderTarget(),rt=new THREE.WebGLRenderTarget(size,size,{samples:2});
  rt.texture.colorSpace=THREE.SRGBColorSpace;
  try{
   stage.add(ch.obj);ch.obj.updateMatrixWorld(true);
   const head=kdRigBone(ch.obj,'Head'),focus=head?kdRigPoint(head):new THREE.Vector3(0,CLASSES[c].h*.90,0);
   focus.y+=.015;
   cam.position.copy(focus).add(new THREE.Vector3(-.135,.035,1.03));cam.lookAt(focus);
   stage.background=new THREE.Color(0x211819);
   const key=new THREE.DirectionalLight(0xffe2c3,2.35),rim=new THREE.DirectionalLight(0xffac52,3.2);
   key.position.set(-2,3,4);rim.position.set(3,2,-2);
   stage.add(key,rim,new THREE.HemisphereLight(0xfff5ed,0x9daacc,1.45));
   renderer.setRenderTarget(rt);renderer.render(stage,cam);
   const px=new Uint8Array(size*size*4),im=cx.createImageData(size,size),stride=size*4;
   renderer.readRenderTargetPixels(rt,0,0,size,size,px);
   for(let y=0;y<size;y++)im.data.set(px.subarray((size-y-1)*stride,(size-y)*stride),y*stride);
   cx.putImageData(im,0,0);kdHudFaces.set(c,im);
  }finally{
   renderer.setRenderTarget(previous);rt.dispose();
   for(const m of ch.mats)m.dispose();
   const rigs=new Set();ch.obj.traverse(o=>{if(o.skeleton)rigs.add(o.skeleton)});for(const rig of rigs)rig.dispose();
  }
 }
 porDone=c+me.obj.uuid;kdCopyPortraits();
}
/* ---- isim plakaları: seviye arması + tür rengi; oyuncunun kendi plakası ---- */
const MYNP=document.createElement('div');MYNP.className='k-np me';MYNP.innerHTML='<small class="k-title"></small><div class="k-nl"><span class="k-lv2"></span><b></b></div>';$('#hud').appendChild(MYNP);
tickNames=function(){const w=innerWidth,h=innerHeight,hunt=starterVisible()?starterNext():null;let k=0;
 if(P.ctl.names){const l=ents.filter(e=>!e.dead&&e.obj.visible&&d2(e)<(e.kind==='boss'?60:32));if(target&&!target.dead&&!l.includes(target))l.push(target);l.sort((a,b)=>d2(a)-d2(b));
  for(const e of l){if(k>=NP.length)break;const c=cfgOf(e);const s=sizeOf(e),hy=e.kind==='stone'?5.6:e.kind==='boss'?2.75*s:2.65*s;tv.set(e.x,H(e.x,e.z)+hy,e.z).project(camera);if(tv.z>1)continue;
   const p=NP[k++];const typ=e.kind==='boss'?'boss':e.kind==='stone'?'seal':e.elite?'elite':e.passive&&e.state!=='chase'?'pas':'aggr';const cls_='np k-np '+typ+(e===target?' sel':'')+(starterTarget(hunt,e)?' kd-hunt-target':'');if(p.el.className!==cls_)p.el.className=cls_;
   const txt=`${c.lvl}|${e.elite&&e.kind!=='boss'?'Elit ':''}${c.name}`;if(p.txt!==txt){p.n.innerHTML=`<span class="k-lvb">${c.lvl}</span>${esc(txt.split('|')[1])}`;p.txt=txt}const f=e.hp/e.maxhp;p.i.style.display=(f<1||e===target)?'':'none';p.b.style.width=(f*100).toFixed(1)+'%';
   p.el.style.display='';npSz(p.el);p.el.style.transform=`translate(${pxr((tv.x*.5+.5)*w-p.el._w/2)}px,${pxr((-tv.y*.5+.5)*h-p.el._h)}px)`}}
 for(;k<NP.length;k++)if(NP[k].el.style.display!=='none')NP[k].el.style.display='none';
 if(me&&started&&!dead){const y=me.obj.position.y+(mount?1.9:(me.obj.userData.kdPickBounds?.[4]??2.05)+.13);tv.set(P.x,y,P.z).project(camera);MYNP.style.display=tv.z>1?'none':'';npSz(MYNP);MYNP.style.transform=`translate(${pxr((tv.x*.5+.5)*w-MYNP._w/2)}px,${pxr((-tv.y*.5+.5)*h-MYNP._h-4)}px)`;
  const t=`${P.lvl}|${P.name}|${P.title||''}`;if(MYNP.dataset.t!==t){MYNP.dataset.t=t;MYNP.querySelector('.k-lv2').textContent='Lv '+P.lvl;MYNP.querySelector('b').textContent=P.name;MYNP.querySelector('.k-title').textContent=P.title||''}}else MYNP.style.display='none'};
// hedef çerçevesi eski yerine yeni
setTarget=(_s=>function(e){_s(e);$('#tf').hidden=true})(setTarget);
// isim etiketleri: projeksiyondan önce kamera matrisi bu karenin konumuna güncellenir (yoksa bir kare geriden gelip kayıyordu)
{const _tn=tickNames;tickNames=function(){camera.updateMatrixWorld();return _tn()}}
{const _tp=tickNpcs;tickNpcs=function(dt){camera.updateMatrixWorld();return _tp(dt)}}

// Only format the rendered inventory card. RPG values, sockets and prices stay in kdItemTip.
function kdBellTipLayout(it,tip){
 if(it.type!=='silah'||it.tier!==0||it.rod||it.yay||(it.gearClass||P.cls)!=='spi')return;
 const card=tip.querySelector('.kd-tip');if(!card)return;
 const rows=[...card.querySelectorAll(':scope > .ti')];
 const need=rows.find(r=>r.textContent.startsWith('Seviye: '));
 const status=rows.find(r=>r.textContent==='[ Giyilebilir ]');
 if(!need||!status)return;
 card.classList.add('kd-bell');
 const cls=status.nextElementSibling,low=need.classList.contains('kir'),wrong=cls?.classList.contains('kir');
 need.textContent='Ay Işığı · '+need.textContent.replace(': ',' ')+(low?' · Seviye yetersiz':wrong?' · Sınıf uyumsuz':'');
 need.classList.add(low||wrong?'kir':'sol');
 cls?.remove();status.remove();
 for(const row of rows){
  if(row===status||row===cls||row===need||row.children.length)continue;
  const label=row.textContent,comparison=label.startsWith('Kuşanılana göre '),stat=label.startsWith('Büyülü saldırı değeri ');
  if(!stat&&!comparison&&!row.classList.contains('efs'))continue;
  const split=label.lastIndexOf(' ');if(split<1)continue;
  const value=label.slice(split+1),num=document.createElement('b');
  num.textContent=(comparison?(Number(value)>0?'↑ ':Number(value)<0?'↓ ':''):'')+value;
  row.classList.add(stat?'kd-line':'kd-pair');row.replaceChildren(label.slice(0,split)+' ',num)
 }
 status.textContent=P.eq?.silah===it?'Kuşanıldı':wrong||low?'Kuşanılamaz':'Kuşanılabilir';
 if(wrong||low)status.className='ti kir';
 const sockets=card.querySelector('.ti-tas');
 (sockets||need).after(status);
 const compare=rows.find(r=>r.textContent.startsWith('Kuşanılana göre '));
 if(compare)compare.after(status)
}
