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
 for(const id of ['kdInvPortrait','kdCharPortrait']){const canvas=$('#'+id);if(!canvas||!canvas.getContext)continue;const c=canvas.getContext('2d');if(c){c.clearRect(0,0,96,96);c.drawImage(source,0,0,96,96)}}
}
function kdCharacterValues(p,s,required){
 const number=k=>Math.round(Number(s[k])||0);
 const plus=k=>'%'+number(k).toLocaleString('tr-TR');
 const ratio=p.lvl>=100?1:Math.max(0,Math.min(1,p.exp/Math.max(1,required)));
 return {ratio,rows:[
 ['Temel değerler', [['Can',fmtTR(p.hp)+' / '+fmtTR(s.hp)],['Mana',fmtTR(p.mp)+' / '+fmtTR(s.mp)],['Saldırı',fmtTR(number('atk'))],['Savunma',fmtTR(number('def'))],['Beceri puanı',fmtTR(p.sp||0)]]],
 ['Savaş özellikleri', [['Kritik vuruş',plus('crit')],['Delici vuruş',plus('pierce')],['Saldırı hızı bonusu',plus('aspd')],['Hareket hızı bonusu',plus('mspd')],['Hasar azaltma',plus('reduce')],['Can emme',plus('leech')]]],
 ['Av ve gelişim', [['Canavarlara karşı',plus('vsmon')],['Mühürlere karşı',plus('vsstone')],['Patronlara karşı',plus('vsboss')],['Deneyim bonusu',plus('expb')]]]
 ]};
}
let kdCharKey='';
function kdRenderCharacter(force=false){
 const win=$('#wChar');if(!win||win.hidden||!started)return;
 const n=need(P.lvl),v=kdCharacterValues(P,S,n),className=cls().n,expert=spec()?.n||className,max=P.lvl>=100;
 const key=JSON.stringify([P.name,P.lvl,P.exp,P.gold,className,expert,v]);if(!force&&key===kdCharKey)return;kdCharKey=key;
 const body=$('#kdCharBody'),scroll=body.scrollTop;
 body.innerHTML=`<div class="kd-char-profile"><canvas id="kdCharPortrait" width="96" height="96"></canvas><div><b>${esc(P.name||'Karakter')}</b><span>${esc(className)}${expert!==className?' · '+esc(expert):''}</span><strong>Seviye ${P.lvl}</strong></div></div>
 <section class="kd-char-exp"><header><b>Deneyim</b><strong>${max?'Azami':(v.ratio*100).toLocaleString('tr-TR',{maximumFractionDigits:1})+'%'}</strong></header><div class="kd-char-track"><i style="width:${v.ratio*100}%"></i></div><div class="kd-char-exp-label"><span>${max?'Azami seviye':fmtTR(P.exp)+' / '+fmtTR(n)+' TP'}</span><span>${max?'':fmtTR(Math.max(0,n-P.exp))+' TP kaldı'}</span></div></section>
 ${v.rows.map(([title,rows])=>'<section class="kd-char-section"><h4>'+title+'</h4><dl>'+rows.map(([k,val])=>'<div><dt>'+k+'</dt><dd>'+esc(val)+'</dd></div>').join('')+'</dl></section>').join('')}
 <button class="mb kd-char-skill" data-w="wSk">Yetenekler (L)</button>`;
 body.scrollTop=scroll;kdCopyPortraits();
}
// Gold changes update immediately even if the character only earns currency.
function kdTickInventoryMoney(){
 const money=$('#kdBagMoney');if(!money||$('#wInv').hidden)return;
 const label=money.querySelector('b');const value=fmtTR(P.gold);if(label&&label.textContent!==value)label.textContent=value;
}
