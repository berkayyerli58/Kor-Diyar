/* Kor Diyar — emberglass experience orb and live character sheet.
   Display animation is cosmetic; gainExp remains the sole progression authority. */
function kdExperienceFrame(previous, level, exp, required, dt, identity){
 const max=level>=100, ratio=max?1:Math.min(1,Math.max(0,(Number(exp)||0)/Math.max(1,required||1)));
 const step=Math.min(.15,Math.max(0,Number(dt)||0));
 if(!previous||previous.identity!==identity||level<previous.level)return {identity,level,fill:ratio,phase:0,flash:0};
 let {fill,phase,flash}=previous;
 if(level>previous.level){phase=.43;flash=.85;}
 if(phase>0){
  if(phase>.12){const advance=Math.min(1,step/Math.max(.001,phase-.12));fill+=(1-fill)*advance}else fill=1;
  phase=Math.max(0,phase-step);
  if(phase===0)fill=max?1:0;
 }else fill+=(ratio-fill)*Math.min(1,step*8);
 if(Math.abs(fill-ratio)<.001&&phase===0)fill=ratio;
 return {identity,level,fill:Math.max(0,Math.min(1,fill)),phase,flash:Math.max(0,flash-step)};
}
let kdExpView=null;
function kdTickExperience(dt){
 const n=need(P.lvl),max=P.lvl>=100;
 kdExpView=kdExperienceFrame(kdExpView,P.lvl,P.exp,n,dt,P);
 const orb=$('#kxp'),lv=$('#kxpLevel'),pct=$('#kxpt');
 orb.style.setProperty('--fill',(kdExpView.fill*100).toFixed(2)+'%');
 orb.classList.toggle('kd-level-flash',kdExpView.flash>0);
 orb.classList.toggle('kd-orb-empty',kdExpView.fill<=.001);
 orb.classList.toggle('kd-orb-full',kdExpView.fill>=.999);
 const f=max?100:Math.max(0,Math.min(100,P.exp/n*100));
 const percent='%'+f.toLocaleString('tr-TR',{minimumFractionDigits:1,maximumFractionDigits:1});
 const label=max?'Azami seviye':fmtTR(P.exp)+' / '+fmtTR(n)+' TP · '+percent+' · Kalan '+fmtTR(Math.max(0,n-P.exp))+' TP';
 if(lv.textContent!==String(P.lvl))lv.textContent=P.lvl;
 if(pct.textContent!==(max?'Azami':percent))pct.textContent=max?'Azami':percent;
 if(orb.title!==label+' · Karakter (C)'){orb.title=label+' · Karakter (C)';orb.setAttribute('aria-label','Seviye '+P.lvl+' · '+label+' · Karakter bilgileri')}
}
function kdCopyPortraits(){
 const source=$('#kpor');
 if(!source||!source.getContext)return;
 for(const id of ['kdCharPortrait']){const canvas=$('#'+id);if(!canvas||!canvas.getContext)continue;const c=canvas.getContext('2d');if(c){c.clearRect(0,0,96,96);c.drawImage(source,0,0,96,96)}}
}
function kdCharacterValues(p,s,required){
 const number=k=>Math.round(Number(s[k])||0);
 const plus=k=>'%'+(Number(s[k])||0).toLocaleString('tr-TR',{maximumFractionDigits:2});
 const ratio=p.lvl>=100?1:Math.max(0,Math.min(1,p.exp/Math.max(1,required)));
 return {ratio,rows:[
 ['Temel değerler', [['Can',fmtTR(p.hp)+' / '+fmtTR(s.hp)],['SP',fmtTR(p.mp)+' / '+fmtTR(s.mp)],['Saldırı',fmtTR(number('atk'))],['Savunma',fmtTR(number('def'))],['Beceri puanı',fmtTR(p.sp||0)]]],
 ['Savaş özellikleri', [['Kritik vuruş',plus('crit')],['Delici vuruş',plus('pierce')],['Saldırı hızı',plus('aspd')],['Hareket hızı',plus('mspd')],['Hasar azaltma',plus('reduce')],['Can emme',plus('leech')],['Yetenek hasarı',plus('skillp')],['Kaçınma',plus('dodge')]]],
 ['Av ve gelişim', [['Canavara karşı',plus('vsmon')],['Kor Taşına karşı',plus('vsstone')],['Patrona karşı',plus('vsboss')],['Deneyim',plus('expb')]]]
 ]};
}
let kdCharKey='',kdCharTab='status';
function kdCharDevelopment(hub){
 const j=kdJournal(P),commit=()=>{calc();save();refreshWins();updHud();kdRenderCharacter(true)};
 function row(txt,tag='div'){const d=document.createElement(tag);d.textContent=txt;hub.append(d);return d}
 function button(txt,fn,parent=hub,disabled=false){const b=document.createElement('button');b.type='button';b.className='mb';b.textContent=txt;b.disabled=disabled;b.onclick=fn;parent.append(b);return b}
   row('Aynı kademeden iki nadir parça (silah ve zırh) • +4 saldırı ve savunma '+(kdRareSet(P)?'✓':''),'small');
   row('Kor Ruhu • Kademe '+j.rank+'/5','h4');
   for(const [i,r] of kdSpirits.entries())button((j.spirit===i?'◆ ':'')+r[0]+' · '+r[3]+' +'+r[2]*j.rank,()=>{j.spirit=i;commit()});
   const cost=2*j.rank;button(j.rank===5?'En yüksek kademe':'Geliştir · '+cost+' taş',()=>{if(P.mats.upstone>=cost&&j.rank<5){P.mats.upstone-=cost;j.rank++;commit()}},hub,j.spirit<0||j.rank===5||!(P.mats.upstone>=cost));
   row('Ruh değiştirmek ücretsizdir. Kademe korunur.','small');
   row('Unvan • '+(P.title||'Yok'),'h4');row('Unvanı yalnızca yetkililer verebilir.','small');

}
const KD_PAGES=[['status','Karakter','person','C'],['skills','Yetenekler','book','L'],['quest','Görevler','scroll','J'],['growth','Gelişim','rune','']];
let kdQuestPage=0;
function kdCharToggle(tab){
 const w=$('#wChar');
 if(!w.hidden&&kdCharTab===tab){w.hidden=true;$('#wSk').hidden=true;return}
 kdCharSwitch(tab)
}
function kdCharSwitch(tab){
 const win=$('#wChar');win.hidden=false;
 if(tab==='quest')kdQuestPage=0;
 kdCharTab=tab;$('#kdCharBody').scrollTop=$('#wSk').scrollTop=0;
 kdRenderCharacter(true);kdRaiseWindow(win)
}
function kdQuestSheets(body){
 const next=starterNext(),active=q=>P.q.act[q.id]!==undefined;
 const score=q=>P.q.done.includes(q.id)?5:active(q)?0:q===next?1:yelkorQuestPaused(q)?4:P.lvl<q.lvl?3:2;
 const quests=QUEST_DEF.slice().sort((a,b)=>score(a)-score(b)||a.lvl-b.lvl);
 const pages=Math.max(1,Math.ceil(quests.length/3));
 kdQuestPage=Math.min(pages-1,Math.max(0,kdQuestPage));
 body.innerHTML='<div class="kd-pager"><button data-shift="-1" aria-label="Önceki sayfa" '+(!kdQuestPage?'disabled':'')+'>‹</button><b>Görevler · '+(kdQuestPage+1)+' / '+pages+'</b><button data-shift="1" aria-label="Sonraki sayfa" '+(kdQuestPage===pages-1?'disabled':'')+'>›</button></div>'+
 quests.slice(kdQuestPage*3,kdQuestPage*3+3).map(q=>{
  const a=P.q.act[q.id],done=P.q.done.includes(q.id);
  const lock=yelkorQuestPaused(q)?'Beklemede':P.lvl<q.lvl?'Seviye '+q.lvl+' gerekli':((q.yelkorStarter&&!starterPrereq(P,q.id))||(q.ev==='visit'&&!atlasPrerequisite(P,q.id)))?'Önceki görev gerekli':'';
  const action=done?'Tamamlandı':active(q)?a>=q.n?'<button class="mb" data-qt="'+q.id+'">Teslim et</button>':a+' / '+q.n:lock||'<button class="mb" data-qa="'+q.id+'">Görevi al</button>';
  return '<article class="kd-mission"><b>Sv. '+q.lvl+' · '+esc(q.name)+'</b><p>'+esc(q.d)+'</p><small>'+fmtTR(q.rw.gold)+' akçe · '+fmtTR(q.rw.exp)+' TP'+Object.entries(q.rw.mats||{}).map(([k,n])=>' · '+esc(MATDEF[k]?.n||k)+' ×'+n).join('')+'</small><footer>'+action+'</footer></article>'
 }).join('')+'<small>Görevleri Muhtar Tolun’a teslim edebilirsin.</small>';
}
// Sıra kayıtta sabittir: ilk üçü eski kayıtlardaki puanların yeridir. Görünüm sırası ayrıdır.
const kdStatNames=['Güç','Dayanıklılık','Şans','Can','Ruh','Çeviklik'],kdStatShort=['STR','VIT','LUK','HP','SP','DEX'],kdStatOrder=[3,4,0,5,1,2];
const kdStatHints=['Saldırı +1 · Delici vuruş +%0,03','Savunma +1 · Hasar azaltma +%0,05','Kritik +%0,15 · Eşya düşürme +%0,10','Maks. HP +14','Maks. SP +7 · Yetenek hasarı +%0,20','Saldırı hızı +%0,20 · Kaçınma +%0,10'];
const KD_STAT_PER=3,KD_STAT_MAX=90;
function kdStatLeft(p,j){return Math.max(0,(p.lvl-1)*KD_STAT_PER-j.stats.reduce((a,b)=>a+b,0))}
function kdRenderCharacter(force=false){
 const win=$('#wChar');if(!win||win.hidden||!started)return;
 const j=kdJournal(P),tab=kdCharTab,skill=tab==='skills',body=$('#kdCharBody'),skills=$('#wSk');
 const key=JSON.stringify([tab,P.name,P.lvl,P.spec,P.sp,tab==='quest'?[P.q,kdQuestPage]:skill?[P.ss,P.mats]:tab==='growth'?[j,P.title,P.gold,P.mats.upstone,kdRareSet(P),P.exp,S]:[P.exp,j.stats,S]]);
 // Regeneration must not replace a pressed button between pointerdown and click.
 if(!force&&key===kdCharKey){
  if(!skill&&tab!=='quest')for(const id of ['hp','mp']){
   const node=body.querySelector?.('[data-vital="'+id+'"]'),current=Math.round(P[id]);
   if(node&&node.dataset.value!==String(current)){node.dataset.value=current;node.textContent=fmtTR(current)+' / '+fmtTR(S[id])}
  }
  return
 }
 kdCharKey=key;
 const scroll=skill?skills.scrollTop:body.scrollTop;
 skills.hidden=!skill;body.hidden=skill;
 const nav=$('#kdCharTabs');
 if(nav.dataset.current!==tab){
  nav.dataset.current=tab;
  nav.innerHTML=KD_PAGES.map(([id,title,icon,k])=>{
   const label=title+(k?' ('+k+')':'');
   return '<button type="button" data-panel="'+id+'" aria-label="'+label+'" title="'+label+'" aria-pressed="'+(id===tab)+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">'+(MIC[icon]||'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 6v2"/>')+'</svg></button>'
  }).join('');
  nav.onclick=e=>{const b=e.target.closest('[data-panel]');if(b)kdCharSwitch(b.dataset.panel)};
  $('#kdCharTitle').textContent=KD_PAGES.find(p=>p[0]===tab)[1];
 }
 body.onclick=null;
 if(skill){renderSk();skills.scrollTop=scroll;return}
 body.onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.shift){kdQuestPage+=Number(b.dataset.shift);body.scrollTop=0;kdRenderCharacter(true)}
  if(/^[0-5]$/.test(b.dataset.stat)&&kdStatLeft(P,j)>0&&j.stats[b.dataset.stat]<KD_STAT_MAX){
   const i=Number(b.dataset.stat);
   j.stats[i]+=e.shiftKey?Math.min(10,kdStatLeft(P,j),KD_STAT_MAX-j.stats[i]):1;calc();save();kdRenderCharacter();updHud();
   const line=body.querySelector?.('[data-stat="'+i+'"]')?.parentElement;
   line?.classList.add('kd-stat-raised');
   const note=body.querySelector?.('.kd-stat-note');if(note)note.textContent=kdStatHints[i]+(kdStatLeft(P,j)?'':' · Puan bitti');

  }
 };
 if(tab==='quest')kdQuestSheets(body);
 else{
  const n=need(P.lvl),v=kdCharacterValues(P,S,n),max=P.lvl>=100;
  const rows=list=>list.map(([k,val])=>'<div><dt>'+k+'</dt><dd'+(k==='Can'||k==='SP'?' data-vital="'+(k==='Can'?'hp':'mp')+'"':'')+'>'+esc(String(val))+'</dd></div>').join('');
  const section=(title,list)=>'<h4>'+title+'</h4><dl>'+rows(list)+'</dl>';
  const left=kdStatLeft(P,j);
  const head='<div class="kd-identity"><canvas id="kdCharPortrait" width="96" height="96"></canvas><div><b>'+esc(P.name||'Karakter')+'</b><span>'+esc(spec()?.n||cls().n)+(P.title?' · '+esc(P.title):'')+'</span></div><i>Sv. '+P.lvl+'</i></div>'+
  '<div class="kd-char-track" title="'+(max?'Azami seviye':fmtTR(n-P.exp)+' TP kaldı')+'"><i style="width:'+v.ratio*100+'%"></i><span>'+(max?'Azami seviye':fmtTR(P.exp)+' / '+fmtTR(n)+' TP')+'</span></div>';
  if(tab==='growth')body.innerHTML='<div class="kd-sheet">'+head+'</div>';
  else{
   const points=kdStatOrder.map(i=>{const name=kdStatNames[i];return '<div title="'+kdStatHints[i]+'"><dt>'+name+' <em>'+kdStatShort[i]+'</em></dt><dd>'+j.stats[i]+'</dd><button type="button" data-stat="'+i+'" title="'+(left?kdStatHints[i]:'Kullanılabilir puan yok')+'" aria-label="'+name+' artır" '+(left&&j.stats[i]<KD_STAT_MAX?'':'disabled')+'>+</button></div>'}).join('');
   const [base,war,hunt]=v.rows.map(r=>r[1]);
   body.innerHTML='<div class="kd-sheet">'+head+
   '<h4>Statü puanı <span>Kalan '+left+'<button type="button" class="kd-stat-sil" data-stat-reset title="Bütün puanları geri al">Sıfırla</button></span></h4><dl class="kd-plus">'+points+'</dl><div role="status" class="kd-stat-note">'+(left?'Artı: 1 puan · Shift ile 10 puan':max?'Tüm puanlar dağıtıldı':'Sonraki puan '+(P.lvl+1)+'. seviyede')+'</div>'+
   '<h4>Özellikler</h4><dl class="kd-all">'+rows([...base,...war,...hunt])+'</dl></div>';
  }
  if(tab==='growth'){const hub=document.createElement('div');hub.className='kd-growth';body.append(hub);kdCharDevelopment(hub)}
  kdCopyPortraits();
 }
 body.scrollTop=scroll;
}
// Gold changes update immediately even if the character only earns currency.
function kdTickInventoryMoney(){
 const money=$('#kdBagMoney');if(!money||$('#wInv').hidden)return;
 const label=money.querySelector('b');const value=fmtTR(P.gold);if(label&&label.textContent!==value)label.textContent=value;
}

// Coordinates are viewport pixels, even for panels originally centred with translate().
const kdWindows='.win,#kperf,#kd-chat,.kd-journal';
function kdRaiseWindow(win){
 if(!win||win.dataset.kdFront!==undefined)return;
 document.querySelectorAll('[data-kd-front]').forEach(o=>o.removeAttribute('data-kd-front'));
 win.setAttribute('data-kd-front','')
}
const kdZoom=w=>Number(w.style.zoom)||1;
function kdPlaceWindow(w,x,y){
 const r=w.getBoundingClientRect(),edge=w.id==='wChar'?44:5,z=kdZoom(w);
 const left=Math.max(5,Math.min(x,innerWidth-r.width-edge)),top=Math.max(5,Math.min(y,innerHeight-r.height-6));
 w.dataset.kdMoved='1';
 for(const [k,v] of Object.entries({position:'fixed',transform:'none',right:'auto',bottom:'auto',left:left/z+'px',top:top/z+'px'}))w.style.setProperty(k,v,'important')
}
// Pencere içeriği kaydırma çubuğu olmadan ekrana sığar: önce doğal boy, yetmezse küçültme.
const kdFitSel='.win,.k-esc,.k-specp,.kd-journal';
function kdFitWindow(w){
 if(w.hidden||!w.offsetWidth)return;
 const z=kdZoom(w),r=w.getBoundingClientRect(),h=r.height/z,wd=r.width/z;if(!h)return;
 const next=Math.max(.55,Math.min(1,(innerHeight-(w.id==='wInv'?92:14))/h,(innerWidth-12)/wd));
 if(Math.abs(next-z)>.008)w.style.zoom=next>.995?'':next.toFixed(3);
 if(w.matches('.win,.kd-journal')){const q=w.getBoundingClientRect();if(q.bottom>innerHeight-3||q.top<2||q.left<2||q.right>innerWidth-2)kdPlaceWindow(w,q.left,q.top)}
}
// Uzun listeler kaydırma yerine sayfalanır.
function kdAutoPage(el){
 const items=[...el.children].filter(c=>!c.classList.contains('kd-auto-pager'));let bar=el.querySelector(':scope>.kd-auto-pager');
 if(!bar&&el.scrollHeight<=el.clientHeight+3)return;
 const key=items.length+'|'+el.clientHeight;if(bar&&el.dataset.pkey===key)return;
 if(!bar){bar=document.createElement('div');bar.className='kd-pager kd-auto-pager';bar.innerHTML='<button data-pg="-1" aria-label="Önceki sayfa">‹</button><b></b><button data-pg="1" aria-label="Sonraki sayfa">›</button>';bar.onclick=e=>{const b=e.target.closest('[data-pg]');if(!b)return;e.stopPropagation();el.dataset.page=Number(el.dataset.page||0)+Number(b.dataset.pg);show()}}
 items.forEach(c=>c.style.display='');const h=Math.max(...items.map(c=>c.offsetHeight))+5,per=Math.max(1,Math.floor((el.clientHeight-44)/h)),pages=Math.ceil(items.length/per);el.dataset.pkey=key;
 const show=()=>{const n=Math.max(0,Math.min(pages-1,Number(el.dataset.page||0)));el.dataset.page=n;items.forEach((c,i)=>c.style.display=i>=n*per&&i<(n+1)*per?'':'none');bar.querySelector('b').textContent=(n+1)+' / '+pages;bar.children[0].disabled=!n;bar.children[2].disabled=n===pages-1;el.scrollTop=0};
 el.append(bar);show();
}
let kdFitT=0;function kdTickFit(dt){if((kdFitT-=dt)>0)return;kdFitT=.2;for(const e of document.querySelectorAll('.win:not([hidden]) .ka-place-list'))kdAutoPage(e);for(const w of document.querySelectorAll(kdFitSel))kdFitWindow(w)}
function kdBindWindows(){
 let drag=null;
 const fit=w=>{if(!w.hidden&&w.dataset.kdMoved&&drag?.w!==w){const r=w.getBoundingClientRect();if(r.width)kdPlaceWindow(w,r.left,r.top)}};
 // Newly opened windows must be reachable above previously dragged panels.
 const opened=new MutationObserver(changes=>{for(const {target} of changes)if(!target.hidden)kdRaiseWindow(target)});
 document.querySelectorAll('.win').forEach(w=>opened.observe(w,{attributes:true,attributeFilter:['hidden']}));
 const observer=new ResizeObserver(entries=>{for(const e of entries)fit(e.target)});
 document.addEventListener('pointerdown',e=>{
  const w=e.target.closest(kdWindows);if(!w||drag||e.button!==0)return;
  kdRaiseWindow(w);
  if(e.target.closest('button,input,select,textarea,a,[draggable=true]')||!e.target.closest('.win>h3,.k-perf-h,.kc-panel>header,.kd-journal>header'))return;
  const r=w.getBoundingClientRect(),edge=w.id==='wChar'?44:5;
  kdPlaceWindow(w,r.left,r.top);const q=w.getBoundingClientRect();
  // Sürüklerken yalnız ekran kartı katmanı kayar; yerleşim ve boyama yeniden hesaplanmaz.
  drag={w,id:e.pointerId,sx:e.clientX,sy:e.clientY,x:q.left,y:q.top,dx:0,dy:0,z:kdZoom(w),lim:[5-q.left,innerWidth-q.width-edge-q.left,5-q.top,innerHeight-q.height-6-q.top],raf:0};
  w.style.willChange='transform';w.setPointerCapture(e.pointerId);observer.observe(w);e.preventDefault()
 },true);
 const paint=()=>{if(!drag)return;drag.raf=0;drag.w.style.setProperty('transform','translate3d('+drag.dx/drag.z+'px,'+drag.dy/drag.z+'px,0)','important')};
 document.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return;
  const [a,b,c,d]=drag.lim;drag.dx=Math.max(a,Math.min(b,e.clientX-drag.sx));drag.dy=Math.max(c,Math.min(d,e.clientY-drag.sy));
  if(!drag.raf)drag.raf=requestAnimationFrame(paint);e.stopPropagation()
 },true);
 const release=e=>{if(!drag||e&&drag.id!==e.pointerId)return;const d=drag;drag=null;if(d.raf)cancelAnimationFrame(d.raf);d.w.style.willChange='';kdPlaceWindow(d.w,d.x+d.dx,d.y+d.dy)};
 for(const event of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(event,release,true);
 window.addEventListener('blur',()=>release());
 window.addEventListener('resize',()=>document.querySelectorAll(kdWindows).forEach(fit));
}
if(typeof document!=='undefined'&&typeof ResizeObserver!=='undefined')kdBindWindows();
