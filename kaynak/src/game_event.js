/* =================== ETKİNLİK ===================
   Yönetici tecrübe, eşya ve akçe oranını yüzde olarak artırır. Bildirim yönetici anahtarıyla imzalıdır,
   herkeste saklanır ve odaya sonradan giren oyuncuya da iletilir. Süre bitince kendiliğinden kapanır. */
const kdEv={exp:0,drop:0,gold:0,until:0,ts:0,g:null},KD_EV_MAX=500,KD_EV_SURE=[[30,'30 dakika'],[60,'1 saat'],[180,'3 saat'],[720,'12 saat'],[1440,'24 saat']];
const kdEvOn=()=>kdEv.until>Date.now()&&(kdEv.exp||kdEv.drop||kdEv.gold)>0;
const kdEvRows=()=>[['Tecrübe',kdEv.exp],['Eşya düşme',kdEv.drop],['Akçe',kdEv.gold]].filter(r=>r[1]>0);
const kdEvLeft=()=>{const s=Math.max(0,Math.round((kdEv.until-Date.now())/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+' sa '+m+' dk':m?m+' dk':s+' sn'};
function kdEvSet(v,ts,g){
 if(!v||typeof v!=='object'||!Number.isFinite(ts)||ts<=kdEv.ts)return false;const was=kdEvOn(),n=k=>Math.max(0,Math.min(KD_EV_MAX,Math.round(Number(v[k])||0)));
 Object.assign(kdEv,{exp:n('exp'),drop:n('drop'),gold:n('gold'),ts,until:Math.min(Number(v.until)||0,ts+864e5),g});
 try{localStorage.setItem('kd_etkinlik',JSON.stringify(g?{g}:{v:{exp:kdEv.exp,drop:kdEv.drop,gold:kdEv.gold,until:kdEv.until},ts}))}catch(_){}
 if(started){if(kdEvOn())kdEvSay('Etkinlik aktif');else if(was)kdEvEnd();calc();kdEvBadge();refreshWins()}return true}
function kdEvCard(title,rows,foot){const c=document.createElement('div');c.className='kd-ev-kart';c.innerHTML='<b>'+esc(title)+'</b>'+rows.map(([n,v])=>'<div><span>'+n+'</span><em>+%'+v+'</em></div>').join('')+(foot?'<small>'+esc(foot)+'</small>':'');return c}
function kdEvSay(title){if(!kdEvOn())return;const rows=kdEvRows(),end=new Date(kdEv.until).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});kdChatCard?.(()=>kdEvCard(title,rows,'Bitiş '+end))}
function kdEvEnd(){kdChatCard?.(()=>kdEvCard('Etkinlik sona erdi',[],'Oranlar normale döndü'))}
const kdEvSandik=r=>{const x=kdEvOn()?kdEv.drop/100:0;return Math.floor(x)+(r()<x%1?1:0)};
let kdEvEl=null,kdEvT=0,kdEvWas=false,kdEvNext=0;
function kdEvBadge(){const on=started&&kdEvOn();if(!on){if(kdEvEl)kdEvEl.hidden=true;return}if(!kdEvEl){kdEvEl=document.createElement('div');kdEvEl.id='kd-ev';$('#hud').appendChild(kdEvEl)}kdEvEl.hidden=false;const h='<b>Etkinlik</b>'+kdEvRows().map(([n,v])=>'<span>'+(n==='Tecrübe'?'TP':n==='Akçe'?'Akçe':'Eşya')+' <em>+%'+v+'</em></span>').join('')+'<i>'+kdEvLeft()+'</i>';if(kdEvEl.innerHTML!==h)kdEvEl.innerHTML=h}
{const old=update;update=function(dt){old(dt);if((kdEvT-=dt)>0)return;kdEvT=1;const on=kdEvOn();if(kdEvWas&&!on){calc();if(kdEv.until&&kdEv.until<=Date.now())kdEvEnd()}if(on&&kdEvNext&&Date.now()>kdEvNext){kdEvNext=Date.now()+9e5;kdEvSay('Etkinlik sürüyor')}kdEvWas=on;kdEvBadge()}}
{const old=calc;calc=function(){old();if(!S||kdReplay||!kdEvOn())return;S.expb=(S.expb||0)+kdEv.exp;S.dropb=(S.dropb||0)+kdEv.drop;S.goldb=(S.goldb||0)+kdEv.gold}}
{const old=enterWorld;enterWorld=async function(...a){const r=await old.apply(this,a);if(started){kdEvWas=kdEvOn();kdEvNext=Date.now()+9e5;calc();kdEvBadge();setTimeout(()=>{if(started)kdEvSay('Etkinlik aktif')},1200)}return r}}
/* ---- imzalı bildirim ---- */
async function kdEvSend(v){if(!staffCan('event'))return false;const ts=Math.max(Date.now(),kdEv.ts+1),o={to:'*',op:'event',v:{...v},ts,id:crypto.randomUUID()},g=kdAuth.key?await kdSign(o):null;kdEvSet(o.v,ts,g);if(g)kdNet.send(null,{t:'g',g});admLog('Etkinlik: TP %'+v.exp+' · eşya %'+v.drop+' · akçe %'+v.gold);if(!g)log('Etkinlik yalnızca sende açıldı. Herkese duyurmak için yönetici başlatıcısını kullan.','#ffbd84');return true}
{const old=kdNet.on.g;kdNet.on.g=async(m,p)=>{let o=null;try{o=JSON.parse(m?.g?.b)}catch(_){}if(o?.op!=='event')return old(m,p);o=await kdVerify(m.g);if(o?.op==='event'&&o.to==='*')kdEvSet(o.v,o.ts,m.g)}}
{const old=kdNet.on.join;kdNet.on.join=p=>{old(p);if(kdEv.g&&kdEvOn())setTimeout(()=>kdNet.send(p.id,{t:'g',g:kdEv.g}),1800)}}
(async()=>{try{const s=JSON.parse(localStorage.getItem('kd_etkinlik')||'null');if(!s)return;if(s.g){const o=await kdVerify(s.g);if(o?.op==='event')kdEvSet(o.v,o.ts,s.g)}else if(s.v)kdEvSet(s.v,s.ts,null)}catch(_){}})();
/* ---- panel sekmesi ---- */
const kdEvDraft={exp:100,drop:100,gold:100,dk:60},KD_EV_HAZIR=[['Hafif',50,50,50],['Bol',100,100,100],['Coşkun',200,200,200],['Büyük etkinlik',400,300,300]];
function kdEventTab(){const row=(k,n,d)=>'<div class="kd-ev-satir"><div><b>'+n+'</b><small>'+d+'</small></div><input type="range" min="0" max="'+KD_EV_MAX+'" step="5" value="'+kdEvDraft[k]+'" data-ev="'+k+'"><label><input type="number" min="0" max="'+KD_EV_MAX+'" value="'+kdEvDraft[k]+'" data-ev="'+k+'">%</label></div>';
 return '<div class="kd-ev-panel">'+(kdEvOn()?'<div class="kd-ev-durum"><b>Etkinlik aktif</b>'+kdEvRows().map(([n,v])=>'<span>'+n+' +%'+v+'</span>').join('')+'<i>'+kdEvLeft()+' kaldı</i><button class="k-btn k-danger" data-ev-dur>Bitir</button></div>':'<div class="kd-ev-durum kapali"><b>Şu an etkinlik yok</b></div>')+
 '<div class="kd-ev-satir"><div><b>Hazır oranlar</b><small>Seçince aşağıya yazılır, sonra başlat</small></div><div class="k-seg">'+KD_EV_HAZIR.map(([n,a,b,c],i)=>'<button class="k-btn '+(kdEvDraft.exp===a&&kdEvDraft.drop===b&&kdEvDraft.gold===c?'on':'')+'" data-ev-hazir="'+i+'">'+n+'</button>').join('')+'</div></div>'+
 row('exp','Tecrübe','Canavar, Kor Taşı ve patrondan gelen TP')+row('drop','Eşya düşme','Ekipman, iksir ve malzeme şansı; Kor Taşı ve patronda fazladan sandık')+row('gold','Akçe','Canavarlardan düşen para')+
 '<div class="kd-ev-satir"><div><b>Süre</b><small>Süre bitince kendiliğinden kapanır</small></div><div class="k-seg">'+KD_EV_SURE.map(([m,n])=>'<button class="k-btn '+(kdEvDraft.dk===m?'on':'')+'" data-ev-sure="'+m+'">'+n+'</button>').join('')+'</div></div>'+
 '<button class="k-btn k-gold kd-ev-bas" data-ev-bas>'+(kdEvOn()?'Etkinliği güncelle':'Etkinliği başlat')+'</button><p class="note">Başlatınca herkesin sohbetine yazılır. Sonradan giren oyuncu da görür ve aynı oranı alır.</p></div>'}
TABPERM.event='event';TABS.push(['event','Etkinlik']);kdAdmTabs.push('event');
{const old=admExtra;admExtra=t=>t==='event'?kdEventTab():old(t)}
document.addEventListener('input',e=>{const k=e.target.dataset?.ev;if(!k||!(k in kdEvDraft))return;kdEvDraft[k]=Math.max(0,Math.min(KD_EV_MAX,Math.round(+e.target.value||0)));for(const q of document.querySelectorAll('#admBd [data-ev="'+k+'"]'))if(q!==e.target)q.value=kdEvDraft[k]});
document.addEventListener('click',e=>{const b=e.target.closest?.('#admBd [data-ev-hazir],#admBd [data-ev-sure],#admBd [data-ev-bas],#admBd [data-ev-dur]');if(!b||!staffCan('event'))return;const d=b.dataset;
 if(d.evHazir!==undefined){[,kdEvDraft.exp,kdEvDraft.drop,kdEvDraft.gold]=KD_EV_HAZIR[+d.evHazir];renderAdm();return}
 if(d.evSure){kdEvDraft.dk=+d.evSure;renderAdm();return}
 if(d.evDur!==undefined)kdEvSend({exp:0,drop:0,gold:0,until:0}).then(renderAdm);
 else if(!(kdEvDraft.exp||kdEvDraft.drop||kdEvDraft.gold))log('En az bir oranı yükselt.','#ffbd84');else kdEvSend({exp:kdEvDraft.exp,drop:kdEvDraft.drop,gold:kdEvDraft.gold,until:Date.now()+kdEvDraft.dk*6e4}).then(renderAdm)});
window.__ev={set:v=>kdEvSend({exp:0,drop:0,gold:0,until:Date.now()+36e5,...v}),get:()=>({...kdEv,g:!!kdEv.g,on:kdEvOn(),S:[S.expb,S.dropb,S.goldb]})};
