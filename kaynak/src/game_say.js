/* Yetkili duyurusu: şerit açılır, yazı harf harf yazılır, bekler ve kapanır.
   Baş üstü yazı: genel sohbette yazılan söz, yazanın başında beyaz görünür. */
const kdDuyQ=[],kdDuySeen=new Set();let kdDuyOn=false,kdDuyLast=0;
const kdStaffSay=()=>['admin','gm','tl'].includes(myRole());
function kdDuyShow(body,name,role){
 body=String(body||'').replace(/\s+/g,' ').trim().slice(0,160);if(!body)return;
 log(name+' ('+(ROLES[role]?.n||'GM')+') duyurdu: '+body,'#ffd27a');
 if(kdDuyQ.length<5)kdDuyQ.push({body,name:String(name||'').slice(0,20),role});kdDuyNext()}
function kdDuyNext(){
 if(kdDuyOn||!kdDuyQ.length)return;kdDuyOn=true;const d=kdDuyQ.shift(),el=document.createElement('div');
 el.id='kd-duyuru';el.setAttribute('role','status');el.innerHTML='<i class="kd-dy-l"></i><i class="kd-dy-r"></i><div class="kd-dy-in"><small></small><p><span></span><em></em></p></div>';
 if(d.kule)el.dataset.kule='1';el.querySelector('small').textContent=d.ust||(ROLES[d.role]?.n||'GM')+' · '+d.name;const on=el.querySelector('span'),off=el.querySelector('em');off.textContent=d.body;document.body.append(el);
 try{playSnd('ui',undefined,undefined,.4)}catch(_){}
 // Yazının tamamı baştan yer kaplar; böylece harfler gelirken satırlar kaymaz.
 const step=Math.max(16,Math.min(42,2600/d.body.length)),t0=performance.now()+420;
 const iv=setInterval(()=>{const n=Math.min(d.body.length,Math.max(0,Math.floor((performance.now()-t0)/step)));on.textContent=d.body.slice(0,n);off.textContent=d.body.slice(n);
  if(n<d.body.length)return;clearInterval(iv);
  setTimeout(()=>{el.classList.add('git');setTimeout(()=>{el.remove();kdDuyOn=false;kdDuyNext()},620)},Math.min(9000,3600+d.body.length*38))},16)}
async function kdDuyur(body){
 body=String(body||'').replace(/\s+/g,' ').trim().slice(0,160);if(!body||!kdStaffSay())return false;
 if(Date.now()-kdDuyLast<2500){log('Yeni duyuru için birkaç saniye bekle.','#ffbd84');return false}kdDuyLast=Date.now();
 const o={to:'*',op:'duyuru',v:body,n:P.name,ts:Date.now(),id:crypto.randomUUID()};
 if(kdAuth.key)kdNet.send(null,{t:'dy',g:await kdSign(o)});
 else if(kdAuth.managed){let c=null;try{c=JSON.parse(localStorage.getItem('kut_yetki')||'null')}catch(_){}if(c)kdNet.send(null,{t:'dy',o,c})}
 kdDuyShow(body,P.name,myRole());return true}
kdNet.on.dy=async(m,p)=>{
 let o=null,role='admin';
 if(m.g)o=await kdVerify(m.g);
 else{ // GM ve TL: yöneticinin imzaladığı yetki belgesi gönderenin kimliğiyle eşleşmeli
  const c=await kdVerify(m.c),who=[...kdFast.values()].find(f=>f.netId===p.id)?.look;if(c?.op!=='role'||!['gm','tl'].includes(c.v)||!who?.pid||c.to!==who.pid)return;role=c.v;o=m.o}
 if(o?.op!=='duyuru'||typeof o.v!=='string'||typeof o.id!=='string'||kdDuySeen.has(o.id)||!Number.isFinite(o.ts)||Math.abs(Date.now()-o.ts)>6e5)return;
 if(!m.g){const l=p.kdDuyT||0;if(Date.now()-l<2000)return;p.kdDuyT=Date.now()}
 kdDuySeen.add(o.id);if(started)kdDuyShow(o.v,p.name||o.n,role)};
/* ---- baş üstü yazı ---- */
const kdSays=new Map();
kdSpeech=function(id,body){
 body=String(body||'').trim();if(!body||!started)return;const old=kdSays.get(id);old?.el.remove();
 const el=document.createElement('div');el.className='kd-say';el.textContent=body.length>120?body.slice(0,118)+'…':body;kdSays.set(id,{el,end:performance.now()+Math.min(11000,5000+body.length*70)})};
{const old=update;update=function(dt){old(dt);if(!kdSays.size)return;const t=performance.now();
 for(const [id,s] of kdSays){if(t>s.end){s.el.remove();kdSays.delete(id);continue}
  if(t>s.end-450)s.el.classList.add('git');const host=id==='ben'?MYNP:kdPeers.get(id)?.label;if(host&&s.el.parentNode!==host)host.append(s.el)}}}
/* ---- kutsamayı başka oyuncuya verme ---- */
kdBlessTarget=function(){const id=kdPicked.id;if(!id||performance.now()-kdPicked.at>45000)return null;const a=kdPeers.get(id),f=kdFast.get(id);if(!a?.ch||!f||a.v.dead||!kdNet.live)return null;const o=a.ch.obj.position;return Math.hypot(o.x-P.x,o.z-P.z)<=16?{id,name:a.v.name,x:o.x,z:o.z,net:f.netId}:null};
kdBlessSend=function(t,s){kdNet.send(t.net,{t:'kt',lv:s.lv,col:s.col});log(t.name+' kutsandı: '+s.dur+' sn','#9fd0ff')};
kdNet.on.kt=(m,p)=>{
 if(!started||dead||!P)return;const f=[...kdFast.values()].find(q=>q.netId===p.id);if(f?.look?.cls!=='spi'||!f.last||Math.hypot(f.last.x-P.x,f.last.z-P.z)>22)return;
 if(p.kdKt&&performance.now()-p.kdKt<20000)return;p.kdKt=performance.now();
 const lv=clamp(Math.floor(+m.lv)||1,1,ACT_MAX),b=kdBlessingStats(lv),was=P.fx?.ayBlessing;P.fx??={};
 P.fx.ayBlessing={v:Math.max(b.v,was?.t>0?was.v:0),t:Math.max(b.dur,was?.t>0?was.t:0),cls:'spi',lv,col:Number.isInteger(m.col)?m.col&0xffffff:0x83caff};calc();updHud();
 log(p.name+' seni kutsadı: alınan hasar -%'+b.v.toFixed(1)+' · '+b.dur+' sn','#9fd0ff');playSnd('magic',undefined,undefined,.38)};
window.__say={duyur:kdDuyur,show:kdDuyShow,speech:kdSpeech,bless:()=>kdBlessTarget(),pick:id=>{kdPicked.id=id;kdPicked.at=performance.now()}};
/* Hoş geldin yazısı: oyuna giren herkes, kendi ekranı dahil bütün oyuncularda birkaç saniye görünür. */
const kdWelQ=[];let kdWelOn=false,kdWelIn=0,kdWelMe='';
function kdWelcome(name){
 name=String(name||'').slice(0,24);if(!name||typeof document==='undefined')return;
 if(kdWelQ.length<5&&!kdWelQ.includes(name))kdWelQ.push(name);if(!kdWelOn)kdWelNext();
}
function kdWelNext(){
 const name=kdWelQ.shift();if(!name){kdWelOn=false;return}kdWelOn=true;
 let el=document.getElementById('kd-hosgeldin');if(!el){el=document.createElement('div');el.id='kd-hosgeldin';el.setAttribute('role','status');el.innerHTML='<i></i><p><b></b><span> oyuna katıldı</span></p><small>Hoş geldin!</small><i></i>';document.body.appendChild(el)}
 el.querySelector('b').textContent=name;el.className='';void el.offsetWidth;el.className='on';
 setTimeout(()=>{el.className='off';setTimeout(kdWelNext,500)},4200);
}
{const old=update;update=function(dt){old(dt);
 if(kdReplay)return;
 if(started&&window.__ready&&P?.name&&kdWelMe!==P.name){kdWelMe=P.name;kdWelIn=Date.now();kdWelcome(P.name)}}}
{const old=backToSelect;backToSelect=function(){kdWelMe='';return old()}}
// Ben girerken zaten içeride olanlar için yazı çıkmaz; yalnızca sonradan gelen karşılanır.
{const old=kdNet.on.join;kdNet.on.join=p=>{old(p);if(started&&kdWelIn&&Date.now()-kdWelIn>7000)kdWelcome(p.name)}}
