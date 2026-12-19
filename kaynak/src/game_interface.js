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
 ['Temel değerler', [['Can',fmtTR(p.hp)+' / '+fmtTR(s.hp)],['Mana',fmtTR(p.mp)+' / '+fmtTR(s.mp)],['Saldırı',fmtTR(number('atk'))],['Savunma',fmtTR(number('def'))],['Beceri puanı',fmtTR(p.sp||0)]]],
 ['Savaş özellikleri', [['Kritik vuruş',plus('crit')],['Delici vuruş',plus('pierce')],['Saldırı hızı bonusu',plus('aspd')],['Hareket hızı bonusu',plus('mspd')],['Hasar azaltma',plus('reduce')],['Can emme',plus('leech')]]],
 ['Av ve gelişim', [['Canavarlara karşı',plus('vsmon')],['Mühürlere karşı',plus('vsstone')],['Patronlara karşı',plus('vsboss')],['Deneyim bonusu',plus('expb')]]]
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
   row('Unvan • '+j.kills+' av','h4');
   if(j.hero)button('Yelkor Kahramanı',()=>{P.title='Yelkor Kahramanı';commit()});
   kdTitles.forEach((n,i)=>button(n+' · '+kdGoals[i],()=>{P.title=P.title===n?'':n;commit()},hub,j.kills<kdGoals[i]).classList.toggle('active',P.title===n));
   row('Akçe kasası • '+(j.bank||0)+' akçe','h4');
   for(const put of [true,false])button(put?'Yatır':'Çek',()=>{
    const n=Number(prompt('Akçe miktarı'));
    if(!kdBank(P,n,put)){log('Geçersiz tutar veya yetersiz bakiye.');return}
    commit();
   });

}
const KD_PAGES=[['status','Karakter','person','C'],['skills','Yetenekler','book','L'],['quest','Görevler','scroll','J'],['growth','Gelişim','rune',''],['detail','Nitelikler','info','']];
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
const kdStatHints=['Saldırı +1 · Atak hızı +%0,20','Savunma +1 · Hasar azaltma +%0,10','Kritik +%0,25 · Delici vuruş +%0,15'];
function kdStatLeft(p,j){return Math.max(0,p.lvl-1-j.stats.reduce((a,b)=>a+b,0))}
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
  if(/^[012]$/.test(b.dataset.stat)&&kdStatLeft(P,j)>0){
   const i=Number(b.dataset.stat);
   j.stats[i]++;calc();save();kdRenderCharacter();updHud();
   const line=body.querySelector?.('[data-stat="'+i+'"]')?.parentElement;
   line?.classList.add('kd-stat-raised');
   const note=body.querySelector?.('.kd-stat-note');if(note)note.textContent=kdStatHints[i]+(kdStatLeft(P,j)?'':' · Puan bitti');

  }
 };
 if(tab==='quest')kdQuestSheets(body);
 else{
  const n=need(P.lvl),v=kdCharacterValues(P,S,n),max=P.lvl>=100;
  const rows=list=>list.map(([k,val])=>'<div><dt>'+k+'</dt><dd'+(k==='Can'||k==='Mana'?' data-vital="'+(k==='Can'?'hp':'mp')+'"':'')+'>'+esc(String(val))+'</dd></div>').join('');
  const section=(title,list)=>'<h4>'+title+'</h4><dl>'+rows(list)+'</dl>';
  const left=kdStatLeft(P,j);
  const points=['Saldırı','Savunma','Kritik'].map((name,i)=>'<div><dt>'+name+'</dt><dd>'+j.stats[i]+'</dd><button type="button" data-stat="'+i+'" title="'+(left?kdStatHints[i]:'Kullanılabilir puan yok')+'" aria-label="'+name+' artır" '+(left?'':'disabled')+'>+</button></div>').join('');
  body.innerHTML='<div class="kd-sheet"><div class="kd-identity"><canvas id="kdCharPortrait" width="96" height="96"></canvas><b>'+esc(P.name||'Karakter')+'</b><span>'+esc(spec()?.n||cls().n)+'</span></div>'+
  (tab==='detail'?v.rows.map(([title,list])=>section(title,list)).join(''):
  '<div class="kd-xp-table"><span>Sv.</span><span>Deneyim</span><span>Gereken TP</span><b>'+P.lvl+'</b><b>'+fmtTR(P.exp)+'</b><b>'+(max?'Azami':fmtTR(n))+'</b></div><div class="kd-char-track" title="'+(max?'Azami seviye':fmtTR(n-P.exp)+' TP kaldı')+'"><i style="width:'+v.ratio*100+'%"></i></div>'+
  '<h4>Statü <span>Kalan puan ['+left+']</span></h4><div class="kd-stat-grid"><dl class="kd-plus">'+points+'<div><dt>Beceri</dt><dd>'+fmtTR(P.sp||0)+'</dd></div></dl><dl>'+rows(v.rows[0][1].slice(0,4))+'</dl></div><div role="status" class="kd-stat-note">'+(left?'Artı ile puan ver · Her seviyede 1 puan':max?'Tüm statü puanlarını dağıttın.':'Sonraki statü puanı '+(P.lvl+1)+'. seviyede')+'</div>'+
  (tab==='growth'?'':'<h4>Nitelikler</h4><div class="kd-stat-grid"><dl>'+rows([['Hareket',v.rows[1][1][3][1]],['Atak hızı',v.rows[1][1][2][1]],['Kritik',v.rows[1][1][0][1]]])+'</dl><dl>'+rows([v.rows[1][1][1],v.rows[1][1][4],v.rows[1][1][5]])+'</dl></div>'))+'</div>';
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
function kdPlaceWindow(w,x,y){
 const r=w.getBoundingClientRect(),edge=w.id==='wChar'?44:5;
 const left=Math.max(5,Math.min(x,innerWidth-r.width-edge)),top=Math.max(5,Math.min(y,innerHeight-r.height-6));
 w.dataset.kdMoved='1';
 for(const [k,v] of Object.entries({position:'fixed',transform:'none',right:'auto',bottom:'auto',left:left+'px',top:top+'px'}))w.style.setProperty(k,v,'important')
}
function kdBindWindows(){
 let drag=null;
 const fit=w=>{if(!w.hidden&&w.dataset.kdMoved){const r=w.getBoundingClientRect();if(r.width)kdPlaceWindow(w,r.left,r.top)}};
 // Newly opened windows must be reachable above previously dragged panels.
 const opened=new MutationObserver(changes=>{for(const {target} of changes)if(!target.hidden)kdRaiseWindow(target)});
 document.querySelectorAll('.win').forEach(w=>opened.observe(w,{attributes:true,attributeFilter:['hidden']}));
 const observer=new ResizeObserver(entries=>{for(const e of entries)fit(e.target)});
 document.addEventListener('pointerdown',e=>{
  const w=e.target.closest(kdWindows);if(!w||drag||e.button!==0)return;
  kdRaiseWindow(w);
  if(e.target.closest('button,input,select,textarea,a,[draggable=true]')||!e.target.closest('.win>h3,.k-perf-h,.kc-panel>header,.kd-journal>header'))return;
  const r=w.getBoundingClientRect();
  drag={w,id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top};
  w.setPointerCapture(e.pointerId);observer.observe(w);e.preventDefault()
 },true);
 document.addEventListener('pointermove',e=>{
  if(drag?.id===e.pointerId)kdPlaceWindow(drag.w,e.clientX-drag.x,e.clientY-drag.y)
 },true);
 const release=e=>{if(drag&&(!e||drag.id===e.pointerId))drag=null};
 for(const event of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(event,release,true);
 window.addEventListener('blur',()=>release());
 window.addEventListener('resize',()=>document.querySelectorAll(kdWindows).forEach(fit));
}
if(typeof document!=='undefined'&&typeof ResizeObserver!=='undefined')kdBindWindows();
