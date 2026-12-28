/* Yetki ve yönetici işlemleri.
   ADMIN yalnız yönetici başlatıcısındaki gizli anahtarla açılır. Yöneticinin her işlemi imzalanır;
   oyuncunun bilgisayarı imzayı doğrulamadan hiçbir şeyi uygulamaz. */
const KD_ADMIN_PUB={kty:'EC',crv:'P-256',x:'xN8hb-RbGAQRX4XoX56XeSP5X6kd-ZVdrgNOWXaQLTY',y:'f42ic2t1aR1OvE-aZWPEYSlTRnreIKUTiE0Kw1YlV-Y'};
const kdAuth={managed:false,key:null,pub:null,role:null,ready:null};
function kdMyId(){let v='';try{v=localStorage.getItem('kd_kimlik')||'';if(!/^[0-9a-f-]{36}$/.test(v)){v=crypto.randomUUID();localStorage.setItem('kd_kimlik',v)}}catch(_){}return v}
const kdB64=u=>btoa(String.fromCharCode(...new Uint8Array(u))),kdUn64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),KD_EC={name:'ECDSA',namedCurve:'P-256'},KD_SG={name:'ECDSA',hash:'SHA-256'};
async function kdSign(o){const b=JSON.stringify(o);return {b,s:kdB64(await crypto.subtle.sign(KD_SG,kdAuth.key,new TextEncoder().encode(b)))}}
async function kdVerify(m){try{if(typeof m?.b!=='string'||m.b.length>4000||typeof m.s!=='string')return null;kdAuth.pub??=await crypto.subtle.importKey('jwk',KD_ADMIN_PUB,KD_EC,false,['verify']);
 return await crypto.subtle.verify(KD_SG,kdAuth.pub,kdUn64(m.s),new TextEncoder().encode(m.b))?JSON.parse(m.b):null}catch(_){return null}}
kdAuth.ready=(async()=>{
 try{const r=await fetch('/__kor_status__',{cache:'no-store'});kdAuth.managed=r.ok&&!!(await r.json()).updater}catch(_){}
 if(!kdAuth.managed)return;
 try{const c=await(await fetch('/__kor_oda__',{cache:'no-store'})).json();if(typeof c.admin==='string'&&c.admin){const k=await crypto.subtle.importKey('jwk',{...KD_ADMIN_PUB,d:c.admin},KD_EC,false,['sign']);const old=kdAuth.key;kdAuth.key=k;if(!await kdVerify(await kdSign({t:'deneme'})))kdAuth.key=old}}catch(_){}
 try{const m=JSON.parse(localStorage.getItem('kut_yetki')||'null'),o=m&&await kdVerify(m);if(o?.op==='role'&&o.to===kdMyId())kdAuth.role=o.v}catch(_){}
 try{applyRoleUI()}catch(_){}
})();
{const old=myRole;myRole=function(){if(!kdAuth.managed)return old();if(kdAuth.key)return 'admin';return ['gm','tl'].includes(kdAuth.role)?kdAuth.role:'player'}}
TABPERM.players='players';TABPERM.sky='players';TABS.unshift(['players','Oyuncular'],['sky','Hava']);

/* ---- işlemler: hem kendime hem başka oyuncuya aynı kural ---- */
const kdInt=(v,a,b)=>{v=Math.floor(Number(v));return Number.isFinite(v)?Math.min(b,Math.max(a,v)):a};
const KD_GIVE={
 gold:v=>{P.gold+=v=kdInt(v,1,1e9);return fmtTR(v)+' akçe'},
 lvl:v=>{v=kdInt(v,1,100);P.lvl=v;P.exp=0;calc();P.hp=S.hp;P.mp=S.mp;const j=kdJournal(P);if(j.stats.reduce((a,b)=>a+b,0)>(v-1)*KD_STAT_PER)j.stats=[0,0,0,0,0,0];return 'Seviye '+v},
 sp:v=>{P.sp=(P.sp||0)+(v=kdInt(v,1,1000));return v+' beceri puanı'},
 books:v=>{const s=kdDalOf(P);if(!s)return 'Önce Doruk’tan bir sanat seç.';v=kdInt(v,1,1000);SPECS[s].act.forEach((_,i)=>{const id='book_'+s+'_'+i;P.mats[id]=(P.mats[id]||0)+v});return 'Her yetenekten '+v+' beceri kitabı'},
 stones:v=>{P.mats[KD_GRAND_STONE]=(P.mats[KD_GRAND_STONE]||0)+(v=kdInt(v,1,1000));return v+' Yüce Ruh Taşı'},
 mat:v=>{const n=kdInt(v?.n,1,10000);if(v?.id==='hp'){P.pot+=n;return n+' '+kdHp.name}if(!Object.hasOwn(MATDEF,v?.id))return '';P.mats[v.id]=(P.mats[v.id]||0)+n;return n+' '+MATDEF[v.id].n},
 item:v=>{if(!v||!TYPES[v.type]?.tiers?.[v.tier]||invFree()<1)return '';const it=makeItem(v.type,KD_TIER_LV[v.tier]||1,kdInt(v.r,0,6),kdInt(v.plus,0,10));it.tier=v.tier;delete it.yay;if(v.yay&&(P.cls==='nin'||P.cls==='war'||P.cls==='mag')&&v.type==='silah')it.yay=1;kdOzKur(it);if(kdOzMu(it)&&Array.isArray(v.os)&&v.os.length===2&&v.os.every(Number.isFinite))it.os=kdOzDuz(v.os);P.inv.push(it);kdTagClassGear(P);return itemName(it)},
 title:v=>{P.title=P.titleBy=String(v||'').replace(/[<>]/g,'').trim().slice(0,28);return P.title?'“'+P.title+'” unvanı':'Unvan kaldırıldı'},
 say:v=>{v=String(v||'').trim().slice(0,160);banner(v);return v},
 heal:()=>{if(!dead){P.hp=S.hp;P.mp=S.mp}return 'Can ve mana'},
 role:()=>'Yetki: '+({gm:'GM',tl:'TL'}[kdAuth.role]||'Oyuncu')
};
function kdGiveSelf(op,v){
 if(!started||!P||!KD_GIVE[op])return '';P.mats??={};const t=KD_GIVE[op](v);if(!t)return '';
 calc();refreshWins();renderHot();updHud();save();return t;
}
/* ---- gönderim ve alım ---- */
const kdSeenAdm=new Set(),kdWaitAdm=new Map();let kdSkyMsg=null,kdAdmLast=0;
async function kdAdminDo(to,op,v,name){
 if(!staffCan('players'))return false;
 if(op==='sky'){kdSetSky(v.w,v.h);if(kdAuth.key){kdSkyMsg=await kdSign({to:'*',op,v,ts:Date.now(),id:crypto.randomUUID()});kdNet.send(null,{t:'g',g:kdSkyMsg})}admLog('Hava: '+(KD_WEATHER[v.w]?.[0]||'Doğal')+' · '+(KD_HOURS[v.h]?.[0]||'Doğal saat'));return true}
 if(to==='ben'){const t=kdGiveSelf(op,v);if(t)log((op==='say'?'':'Eklendi: ')+t,'#9fd0ff');else log('Uygulanamadı. Envanterde yer olduğundan emin ol.','#ff8a70');admLog('Kendime · '+op+' '+t);return !!t}
 const f=kdFast.get(to);if(!kdAuth.key||!f?.look?.pid){log('Oyuncuya şu an ulaşılamıyor.','#ff8a70');return false}
 kdAdmLast=Math.max(Date.now(),kdAdmLast+1);const o={to:f.look.pid,op,v,ts:kdAdmLast,id:crypto.randomUUID()},g=await kdSign(o),peer=f.netId;let n=0;
 const go=()=>{if(!kdWaitAdm.has(o.id))return;if(++n>5){kdWaitAdm.delete(o.id);log(name+' yanıt vermedi. İşlem ulaşmamış olabilir.','#ff8a70');return}kdNet.send(peer,{t:'g',g});setTimeout(go,2500)};
 kdWaitAdm.set(o.id,name);admLog(name+' · '+op+' '+JSON.stringify(v??'').slice(0,80));go();return true;
}
kdNet.on.g=async(m,p)=>{
 const o=await kdVerify(m.g);if(!o||typeof o.id!=='string')return;
 if(o.op==='sky'){const old=kdSkyMsg&&JSON.parse(kdSkyMsg.b).ts;if(old&&o.ts<=old)return;kdSkyMsg=m.g;kdSetSky(o.v?.w,o.v?.h);return}
 if(o.to!==kdMyId())return;const again=kdSeenAdm.has(o.id);let t='';
 if(!again){let last=[];try{last=JSON.parse(localStorage.getItem('kd_islem')||'[]')}catch(_){}
  if(last.includes(o.id)||!started)return;if(Date.now()-o.ts>864e5)return;
  kdSeenAdm.add(o.id);try{localStorage.setItem('kd_islem',JSON.stringify([o.id,...last].slice(0,300)))}catch(_){}
  if(o.op==='role'){let was=0;try{const q=JSON.parse(localStorage.getItem('kut_yetki')||'null');was=q?JSON.parse(q.b).ts:0}catch(_){}if(o.ts<=was)return;kdAuth.role=o.v;try{localStorage.setItem('kut_yetki',JSON.stringify(m.g))}catch(_){}applyRoleUI()}
  t=kdGiveSelf(o.op,o.v);if(t)log(o.op==='say'?'Yönetici: '+t:'Yönetici verdi: '+t,'#ffd27a');kdSeenAdm[o.id]=t}
 else t=kdSeenAdm[o.id]||'';
 kdNet.send(p.id,{t:'ga',id:o.id,r:t.slice(0,90)})};
kdNet.on.ga=m=>{const n=kdWaitAdm.get(m.id);if(!n)return;kdWaitAdm.delete(m.id);log(m.r?n+' aldı: '+m.r:n+' alamadı. Envanteri dolu olabilir.',m.r?'#9fe0a8':'#ff8a70')};
{const old=kdNet.on.join;kdNet.on.join=p=>{old(p);if(kdSkyMsg)setTimeout(()=>kdNet.send(p.id,{t:'g',g:kdSkyMsg}),1500)}}

/* ---- panel ---- */
let kdPick='ben',kdDraft={type:'silah',tier:0,plus:0,r:0,osel:'rast',ort:20,bec:-6,mat:'hp',matn:10,gold:100000,lvl:30,sp:10,books:10,stones:10,title:'',say:''};
const kdOnline=()=>[['ben',P?.name||'Ben',P?.lvl,P?.cls,'Sen'],...[...kdFast].filter(([,f])=>f.look?.pid).map(([k,f])=>[k,f.look.name,f.look.lvl,f.look.cls,ROLES[f.look.role]?.n||'Oyuncu'])];
function kdPlayersTab(){
 const L=kdOnline();if(!L.some(x=>x[0]===kdPick))kdPick='ben';const cur=L.find(x=>x[0]===kdPick),D=kdDraft,cl=cur[3],o=(list,v)=>list.map(([k,n])=>'<option value="'+k+'" '+(String(k)===String(v)?'selected':'')+'>'+esc(n)+'</option>').join('');
 const row=(l,b)=>'<div class="kd-ar"><span>'+l+'</span>'+b+'</div>',num=(k,max)=>'<input type="number" min="1" max="'+max+'" value="'+D[k]+'" data-pd="'+k+'"><button class="k-btn" data-pg-do="'+k+'">Ver</button>';
 return '<div class="kd-pl"><nav>'+L.map(([k,n,l,c,r])=>'<button class="k-btn '+(k===kdPick?'on':'')+'" data-pp="'+k+'"><b>'+esc(n)+'</b><small>Sv. '+l+' · '+esc(CLASSES[c]?.n||'')+' · '+r+'</small></button>').join('')+(L.length<2?'<p class="note">Odada başka oyuncu yok.</p>':'')+'</nav><div>'+
 '<h4>'+esc(cur[1])+'</h4>'+
 row('Seviye',num('lvl',100))+row('Akçe',num('gold',1e9))+row('Beceri puanı',num('sp',1000))+row('Beceri kitabı',num('books',1000))+row('Yüce Ruh Taşı',num('stones',1000))+
 row('Ekipman','<select data-pd="type">'+o(SLOTS.map(t=>[t,TYPES[t].n]),D.type)+'</select>'+((cl==='nin'||cl==='war'||cl==='mag')&&D.type==='silah'?'<select data-pd="yay">'+o(cl==='war'?[[0,'Tek el kılıç'],[1,'Çift el silah']]:cl==='mag'?[[0,'Asa'],[1,'Tek el kılıç']]:[[0,'Hançer'],[1,'Yay']],D.yay||0)+'</select>':'')+'<select data-pd="tier">'+o(TYPES[D.type].tiers.map((n,t)=>[t,(kdGearDefinition({type:D.type,tier:t,yay:(cl==='nin'||cl==='war'||cl==='mag')&&D.type==='silah'&&+D.yay},cl)?.name||n)+(D.type==='kanat'?'':' · Sv. '+KD_TIER_LV[t])]),D.tier)+'</select><select data-pd="plus">'+o([...Array(11)].map((_,i)=>[i,'+'+i]),D.plus)+'</select><select data-pd="r">'+o(RAR.map((r,i)=>[i,r.n]),D.r)+'</select><button class="k-btn" data-pg-do="item">Ver</button>')+
 (D.type==='silah'&&D.tier===KD_OZ_TIER?row('Özel değer','<select data-pd="osel">'+o([['rast','Rastgele'],['sec','Elle gir']],D.osel)+'</select><label>Ortalama <input type="number" min="-30" max="60" value="'+D.ort+'" data-pd="ort"></label><label>Beceri <input type="number" min="-30" max="30" value="'+D.bec+'" data-pd="bec"></label>'):'')+
 row('Malzeme','<select data-pd="mat">'+o([['hp',kdHp.name],...Object.entries(MATDEF).filter(([k,m])=>m.book===undefined).map(([k,m])=>[k,m.n])],D.mat)+'</select><input type="number" min="1" max="10000" value="'+D.matn+'" data-pd="matn"><button class="k-btn" data-pg-do="mat">Ver</button>')+
 row('Unvan','<input type="text" maxlength="28" placeholder="İsminin üstünde görünür" value="'+esc(D.title)+'" data-pd="title"><button class="k-btn" data-pg-do="title">Ver</button><button class="k-btn" data-pg-do="notitle">Kaldır</button>')+
 row('Yazı gönder','<input type="text" maxlength="160" placeholder="Ekranının ortasında görünür" value="'+esc(D.say)+'" data-pd="say"><button class="k-btn" data-pg-do="say">Gönder</button>')+
 row('Diğer','<button class="k-btn" data-pg-do="heal">Can ve manayı doldur</button>'+(kdPick==='ben'?'':'<button class="k-btn" data-pg-do="go">Yanına git</button>'))+
 row('Duyuru','<input type="text" maxlength="160" placeholder="Herkesin ekranında görünür" value="'+esc(D.duyuru||'')+'" data-pd="duyuru"><button class="k-btn" data-pg-do="duyuru">Duyur</button>')+
 (kdPick==='ben'||!kdAuth.key?'':row('Yetki',[['player','Oyuncu'],['gm','GM'],['tl','TL']].map(([k,n])=>'<button class="k-btn '+(cur[4]===n?'on':'')+'" data-pg-role="'+k+'">'+n+'</button>').join('')))+'</div></div>'}
function kdSkyTab(){const b=(a,list,on)=>'<div class="k-seg">'+[['','Doğal'],...Object.entries(list).map(([k,v])=>[k,v[0]])].map(([k,n])=>'<button class="k-btn '+(k===on?'on':'')+'" data-sky="'+a+'" data-v="'+k+'">'+n+'</button>').join('')+'</div>';
 return '<h4>Hava</h4>'+b('w',KD_WEATHER,kdSky.w)+'<h4>Saat</h4>'+b('h',KD_HOURS,kdSky.h)+'<p class="note">Seçim odadaki herkeste birkaç saniyede değişir. Doğal seçeneği kendi döngüsüne döner.</p>'}
{const old=admExtra;admExtra=function(t){return t==='players'?kdPlayersTab():t==='sky'?kdSkyTab():t==='roles'&&kdAuth.managed?'<p class="note">Rolün: <b>'+ROLES[myRole()].n+'</b>. Yönetici yetkisi yalnızca yönetici başlatıcısıyla açılır. Oyunculara GM ya da TL yetkisini Oyuncular sekmesinden ver.</p>':old(t)}}
const kdAdmTabs=['players','sky'];
{const old=renderAdm;renderAdm=function(){if(!kdAdmTabs.includes(tab)||!staffCan(TABPERM[tab]))return old();
  $('#admTabs').innerHTML=TABS.filter(t=>staffCan(TABPERM[t[0]]||'*')).map(([k,l])=>'<button class="mb '+(k===tab?'on':'')+'" data-tab="'+k+'">'+l+'</button>').join('');$('#admBd').innerHTML=admExtra(tab)}}
const kdKeep=e=>{const k=e.target.dataset?.pd;if(!k||!staffCan('players'))return;kdDraft[k]=['tier','plus','r'].includes(k)||e.target.type==='number'?Number(e.target.value):e.target.value;if(k==='type'&&e.type==='change'){kdDraft.tier=0;renderAdm()}else if(k==='tier'&&e.type==='change'&&kdDraft.type==='silah')renderAdm()};
document.addEventListener('input',kdKeep);document.addEventListener('change',kdKeep);
document.addEventListener('click',e=>{const b=e.target.closest?.('#admBd [data-pp],#admBd [data-pg-do],#admBd [data-pg-role],#admBd [data-sky]');if(!b||!staffCan('players'))return;const d=b.dataset;
 if(d.pp){kdPick=d.pp;renderAdm();return}
 if(d.sky){kdAdminDo('*','sky',{w:kdSky.w,h:kdSky.h,[d.sky]:d.v}).then(()=>renderAdm());return}
 const name=kdOnline().find(x=>x[0]===kdPick)?.[1]||'Oyuncu',D=kdDraft;if(d.pgRole){kdAdminDo(kdPick,'role',d.pgRole,name);return}
 const k=d.pgDo;if(k==='duyuru'){kdDuyur(D.duyuru);return}if(k==='go'){kdGoPeer(kdPick);return}
 kdAdminDo(kdPick,k==='notitle'?'title':k,k==='item'?{type:D.type,tier:D.tier,plus:D.plus,r:D.r,...(D.type==='silah'&&+D.yay?{yay:1}:{}),...(D.type==='silah'&&D.tier===KD_OZ_TIER&&D.osel==='sec'?{os:[D.ort,D.bec]}:{})}:k==='mat'?{id:D.mat,n:D.matn}:k==='notitle'?'':k==='heal'?0:D[k],name);
});
let kdListKey='';setInterval(()=>{if(tab!=='players'||$('#wAdm').hidden||!started)return;const k=JSON.stringify(kdOnline());if(k!==kdListKey&&!document.activeElement?.closest?.('#admBd')){kdListKey=k;renderAdm()}},1500);

/* ---- yağmur ve gök gürültüsü sesi (üretilmiş) ---- */
let kdRainS=null;
function kdNoise(){const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
function kdThunder(){if(!AC)return;try{const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=kdRainS?.b||kdNoise();s.loop=true;f.type='lowpass';f.frequency.setValueAtTime(420,t);f.frequency.exponentialRampToValueAtTime(48,t+3.2);const v=.75*VOL.sfx*VOL.master;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+.06);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v*.35),t+.6);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v*.5),t+1);g.gain.exponentialRampToValueAtTime(.0001,t+4);s.connect(f);f.connect(g);g.connect(AC.destination);s.start(t);s.stop(t+4.1)}catch(_){}}
function kdRainSound(dt){if(!AC)return;const want=Math.min(1,typeof ayBase!=='undefined'&&ayBase.on?0:kdSky.w?kdSky.now.r:kdRainLines?.visible?kdRainLines.material.opacity/.36:0)*.11*VOL.sfx*VOL.master;if(!kdRainS){if(want<.002)return;try{const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),b=kdNoise();s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=2600;f.Q.value=.35;g.gain.value=0;s.connect(f);f.connect(g);g.connect(AC.destination);s.start();kdRainS={g,b}}catch(_){return}}kdRainS.g.gain.value+=(want-kdRainS.g.gain.value)*Math.min(1,dt*1.2)}
{const old=update;update=function(dt){kdTickSky(dt);old(dt);kdRainSound(dt)}}
window.__rights={auth:kdAuth,sky:kdSky,set:kdSetSky,go:kdAdminDo,list:kdOnline,role:()=>myRole()};
