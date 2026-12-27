/* ===================== YETKİ SİSTEMİ: OYUNCU / GM / TL / ADMIN =====================
   Yerel (çevrimdışı) yönetim. Rol bilgisi tarayıcıdaki hesap kaydında tutulur; dosyalara tam erişimi olan biri
   bunu değiştirebilir. Bu bir çevrimiçi sunucu güvenliği değildir; amaç normal oyuncunun yönetim araçlarına
   oyun içinden erişememesi ve her yönetici işleminin rolüyle denetlenip kayda geçmesidir. */
const ROLES={player:{n:'Oyuncu',lv:0},gm:{n:'GM',lv:1},tl:{n:'TL',lv:2},admin:{n:'ADMIN',lv:3}};
const PERMS={
 gm:['panel','tp','spawn','spawnboss','inspect','test','invis','perf','coords','collision'],
 tl:['panel','tp','spawn','spawnboss','inspect','test','invis','perf','coords','collision','event','drop','exp','gmlog','map','boss','stone'],
 admin:['*']};
// yönetim paneli sekmesi → gereken yetki
TABS.push(['dukkan','Dükkânlar']);
const TABPERM={dukkan:'economy',gfx:'panel',mon:'spawn',stone:'stone',loot:'drop',boss:'boss',skill:'skills',efsun:'economy',up:'economy',mount:'economy',act:'tp',cfg:'config',roles:'roles',log:'gmlog',perf:'perf',model:'inspect',skilltest:'test'};
function myRole(){try{const u=ACC.user&&accDB().users[ACC.user];return (u&&ROLES[u.role])?u.role:'player'}catch(_){return 'player'}}
staffCan=function(perm){const r=myRole();if(r==='player')return false;const l=PERMS[r];return l.includes('*')||l.includes(perm)};
// sahipsiz kayıtlarda ilk hesap ADMIN olur (tek kişilik yerel oyun). Sonraki hesaplar Oyuncu başlar.
function ensureOwner(){const d=accDB();const us=Object.entries(d.users||{});if(!us.length)return;if(us.some(([,u])=>u.role==='admin'))return;
 us.sort((a,b)=>(a[1].created||0)-(b[1].created||0));us[0][1].role='admin';accSave(d)}
const ADMLOG_K='kut_admlog';function admLog(what){try{const L=JSON.parse(localStorage.getItem(ADMLOG_K)||'[]');L.unshift({t:Date.now(),u:ACC.user,r:myRole(),c:P&&P.name,w:String(what).slice(0,140)});localStorage.setItem(ADMLOG_K,JSON.stringify(L.slice(0,400)))}catch(_){}}
function admLogList(){try{return JSON.parse(localStorage.getItem(ADMLOG_K)||'[]')}catch(_){return[]}}
function applyRoleUI(){const r=myRole();document.body.dataset.role=r;if(r==='player'){const w=$('#wAdm');if(w)w.hidden=true;if(PERFUI)PERFUI.hidden=true}updStaffBadge()}

// panel açma denetimi (buton gizlemenin ötesinde)
{const _tw=toggleWin;toggleWin=function(id){if(id==='wAdm'&&!staffCan('panel')){$('#wAdm').hidden=true;return}return _tw(id)}}
// sekmeleri role göre süz; yeni sekmeler
TABS.push(['roles','Hesap ve Yetki'],['log','Yönetici Kayıtları'],['perf','Performans'],['model','3D Model Lab'],['skilltest','Yetenek Testi']);
{const _ra=renderAdm;renderAdm=function(){if(!staffCan('panel'))return;if(!staffCan(TABPERM[tab]||'*'))tab='gfx';
  const keep=TABS.slice();TABS.length=0;keep.forEach(t=>{if(staffCan(TABPERM[t[0]]||'*'))TABS.push(t)});
  try{if(tab==='dukkan'||tab==='roles'||tab==='log'||tab==='perf'||tab==='model'||tab==='skilltest'){$('#admTabs').innerHTML=TABS.map(([k,l])=>`<button class="mb ${k===tab?'on':''}" data-tab="${k}">${l}</button>`).join('');$('#admBd').innerHTML=admExtra(tab)}else _ra()}finally{TABS.length=0;keep.forEach(t=>TABS.push(t))}}}
function admExtra(t){const r=myRole();
 if(t==='dukkan')return kdVendorSettings();
 if(t==='roles'){const d=accDB();return `<p class="note">Rolün: <b>${ROLES[r].n}</b>. Yetkiler yerel hesap kaydında tutulur; bu çevrimdışı bir yönetim sistemidir, sunucu güvenliği değildir.</p>
  <table class="k-tbl"><tr><th>Hesap</th><th>Rol</th></tr>${Object.keys(d.users).map(u=>`<tr><td>${esc(u)}${u===ACC.user?' (sen)':''}</td><td><select data-role="${esc(u)}" ${staffCan('roles')&&u!==ACC.user?'':'disabled'}>${Object.entries(ROLES).map(([k,v])=>`<option value="${k}" ${(d.users[u].role||'player')===k?'selected':''}>${v.n}</option>`).join('')}</select></td></tr>`).join('')}</table>
  <p class="note">Kendi rolünü düşüremezsin; son ADMIN hesabı korunur.</p>`}
 if(t==='log')return `<table class="k-tbl"><tr><th>Zaman</th><th>Hesap</th><th>Rol</th><th>İşlem</th></tr>${admLogList().slice(0,120).map(x=>`<tr><td>${new Date(x.t).toLocaleString('tr-TR')}</td><td>${esc(x.u||'')}</td><td>${esc(ROLES[x.r]?ROLES[x.r].n:x.r)}</td><td>${esc(x.w)}</td></tr>`).join('')||'<tr><td colspan=4>Kayıt yok</td></tr>'}</table>`;
 if(t==='skilltest')return `<p class="note">Aktif karaktere test malzemesi ekle. Normal oyuncular bu araçlara erişemez.</p><button class="mb" data-adm2="skill-test-points">+100 beceri puanı</button> <button class="mb" data-adm2="skill-test-books">Her yetenekten +50 beceri kitabı</button> <button class="mb" data-adm2="skill-test-stones">+50 Yüce Ruh Taşı</button><p class="note">Puanlar normal kademede, kitaplar Master, taşlar Grand Master kademesinde kullanılır.</p>`;
 if(t==='model')return '<p>Model, rig, doku ve LOD karşılaştırması.</p><button class="mb" data-adm2="model">3D Model Laboratuvarını aç</button>'+(P.cls==='nin'?' <button class="mb" data-nin-poz>Ninja poz düzenleyicisi</button>':'<p class="note">Ninja poz düzenleyicisi yalnızca Ninja karakteriyle açılır.</p>');
 if(t==='perf')return `<p class="note">Anlık ölçüm paneli (F10). Kamera testi sağ fare sürüklemesini gerçek olay yoluyla 360° taklit eder.</p><button class="mb" data-adm2="perf">Performans panelini aç/kapat</button> <button class="mb" data-adm2="col">Çarpışma görünümü</button> <button class="mb" data-adm2="coord">Koordinatları göster</button>`;return ''}
// Test grants are role-gated here as well as in the panel.
function kdGrantSkillTest(kind){
 if(!staffCan('test'))return false;
 const canonical=started&&P&&kdDalOf(P);
 if(!canonical||!SPECS[canonical]){log('Önce geçerli bir karakterle oyuna gir.','#ff8a70');return false}
 if(!['points','books','stones'].includes(kind))return false;
 const count=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0;
 let msg='';
 if(kind==='points'){P.sp=count(P.sp)+100;msg='100 beceri puanı eklendi.'}
 else{
  P.mats=P.mats||{};
  const ids=kind==='books'?SPECS[canonical].act.map((_,i)=>'book_'+canonical+'_'+i):[KD_GRAND_STONE];
  for(const id of ids)P.mats[id]=count(P.mats[id])+50;
  msg=kind==='books'?`${ids.length} yeteneğin her biri için 50 beceri kitabı eklendi.`:'50 Yüce Ruh Taşı eklendi.';
 }
 save();refreshWins();renderHot();log(msg,'#f3d36a');admLog('Yetenek testi: '+msg);return true;
}
// her yönetici işleminde rol denetimi + kayıt (yakalama aşaması: temel işleyiciden önce çalışır)
const admGuard=e=>{const w=e.target.closest&&e.target.closest('#wAdm');if(!w)return;
 if(!staffCan('panel')){e.stopImmediatePropagation();e.preventDefault();w.hidden=true;return}
 const tb=e.target.closest('[data-tab]');if(tb&&e.type==='click'){if(!staffCan(TABPERM[tb.dataset.tab]||'*')){e.stopImmediatePropagation();e.preventDefault()}return}
 const need=TABPERM[tab]||'*';if(!staffCan(need)){e.stopImmediatePropagation();e.preventDefault();log('Bu işlem için yetkin yok.','#ff8a70');return}
 const a=e.target.closest('[data-act],[data-tp],[data-q],[data-k],[data-role],[data-adm2],input,select');if(a&&(e.type!=='click'||!/INPUT|SELECT/.test(a.tagName)))admLog(`${tab}: ${a.dataset.act||a.dataset.tp||a.dataset.q||a.dataset.k||a.dataset.role||a.dataset.adm2||a.name||''}${a.value!==undefined&&a.tagName!=='BUTTON'?' = '+a.value:''}`)};
['click','change','input'].forEach(t=>document.addEventListener(t,admGuard,true));
document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('[data-role]');if(!s)return;if(!staffCan('roles'))return;
 const d=accDB();const u=s.dataset.role;if(!d.users[u]||u===ACC.user)return;const nr=s.value;
 if(d.users[u].role==='admin'&&nr!=='admin'&&Object.values(d.users).filter(x=>x.role==='admin').length<=1){log('Son ADMIN hesabı düşürülemez.','#ff8a70');renderAdm();return}
 d.users[u].role=nr;accSave(d);log(`${u} hesabının rolü: ${ROLES[nr].n}`,'#9fd0ff');renderAdm()});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-adm2]');if(!b||!staffCan('panel'))return;const k=b.dataset.adm2;
 if(k.startsWith('skill-test-')){kdGrantSkillTest(k.slice(11));return}
 if(k==='model'&&staffCan('inspect'))openModelLab();if(k==='perf'&&staffCan('perf'))openPerf();if(k==='col'&&staffCan('collision'))toggleColView();if(k==='coord'&&staffCan('coords'))COORDS=!COORDS});

/* ---- çarpışma görünümü ---- */
let COLV=null;function toggleColView(){if(COLV){scene.remove(COLV);COLV.traverse(o=>{if(o.geometry)o.geometry.dispose()});COLV=null;return}
 COLV=new THREE.Group();const m1=new THREE.MeshBasicMaterial({color:0xff3030,wireframe:true,transparent:true,opacity:.7,depthTest:false});const m2=new THREE.LineBasicMaterial({color:0x30a0ff,depthTest:false});
 for(const c of COL){if(Math.hypot(c.x-P.x,c.z-P.z)>140)continue;const y=gY(c.x,c.z);let g;if(c.r!=null){g=new THREE.CylinderGeometry(c.r,c.r,3,14,1,true);const me=new THREE.Mesh(g,m1);me.position.set(c.x,y+1.5,c.z);COLV.add(me)}
  else if(c.hw!=null){g=new THREE.BoxGeometry(c.hw*2,3,c.hd*2);const me=new THREE.Mesh(g,m1);me.position.set(c.x,y+1.5,c.z);me.rotation.y=c.ry||0;COLV.add(me)}}
 COLV.renderOrder=999;scene.add(COLV);log(`Çarpışma görünümü: ${COLV.children.length} engel (140 m içinde)`,'#9fd0ff')}
let COORDS=false;

/* ---- yönetici arması (isim satırının üstünde) ---- */
function updStaffBadge(){if(typeof MYNP==='undefined')return;let b=MYNP.querySelector('.k-staff');const r=myRole();const on=r!=='player'&&P&&P.ctl&&P.ctl.staffFx!==false;
 if(!on){if(b)b.remove();return}if(!b){b=document.createElement('div');MYNP.prepend(b)}
 if(b.dataset.role===r)return;
 b.dataset.role=r;
 if(r==='admin'||r==='gm'){
  b.className='k-staff kd-gm';
  b.innerHTML='<i aria-hidden="true"></i><span>GM</span><i aria-hidden="true"></i>';
  return;
 }
 b.className='k-staff k-staff-'+r;
 b.innerHTML=`<i class="k-crest-ico"></i><span>${ROLES[r].n}</span>`}

{const _ew=enterWorld;enterWorld=async function(){const r=await _ew.apply(this,arguments);if(!started)return r;try{ensureOwner();applyRoleUI();if(myRole()!=='player')log(`Yetki: ${ROLES[myRole()].n} · Yönetim paneli F9, performans F10`,'#f3d36a')}catch(e){console.warn(e)}return r}}
try{ensureOwner()}catch(_){}document.body.dataset.role='player';
// koordinat göstergesi (GM+)
{const el=document.createElement('div');el.id='kcoord';el.hidden=true;document.body.appendChild(el);let t=0;const _u=update;update=function(dt){_u(dt);t-=dt;if(t>0)return;t=.2;const on=COORDS&&staffCan('coords');el.hidden=!on;if(on)el.textContent=`X ${P.x.toFixed(1)}  Z ${P.z.toFixed(1)}  Y ${P.y.toFixed(1)}  · yön ${(((face%6.283)+6.283)%6.283*57.3).toFixed(0)}°`}}
window.__role=()=>myRole();
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.opt==='ctl.staffFx')setTimeout(updStaffBadge,0)});
window.__npcMat=()=>{const n=NPCS.find(q=>q.an);const out=[];n.an.c.mixer.getRoot().traverse(o=>{if(o.isMesh){const m=o.material;out.push([o.name,m.type,!!m.map,m.map&&m.map.image&&(m.map.image.width||m.map.image.data&&'data'),m.color.getHexString(),m.metalness,m.roughness,!!m.metalnessMap,m.emissive&&m.emissive.getHexString(),o.visible])}});return JSON.stringify(out)};

window.__tp2=(x,z)=>{P.x=x;P.z=z;P.y=gY(x,z);return 'ok'};

let kdAdmVendor='w';
function kdVendorSettings(){
 const rows=Object.values(kdCatalog(kdAdmVendor,true)).flat();
 return '<p class="note">Yerel NPC satış fiyatları · Boş bırakınca ilk fiyat geçerlidir. Han pazarı ayrı yönetilir.</p>'+
 '<select id="kdAdmVendor">'+[['w','Silahçı'],['a','Zırhçı'],['','Tüccar']].map(([v,n])=>'<option value="'+v+'" '+(kdAdmVendor===v?'selected':'')+'>'+n+'</option>').join('')+'</select>'+
 '<table class="k-tbl"><tr><th>Eşya</th><th>Akçe</th><th>Rafta</th></tr>'+rows.map(v=>{
  const rule=CFG.shop234?.[v.sku];
  return '<tr data-stock-key="'+esc(v.sku)+'"><td>'+esc(v.name)+'</td><td>'+(v.mount?fmt(v.price):'<input type="number" style="width:100px" min="1" max="1000000000" placeholder="'+v.price+'" value="'+(Number.isSafeInteger(rule?.price)?rule.price:'')+'">')+'</td><td><input type="checkbox" '+(rule?.hidden?'':'checked')+'></td></tr>'
 }).join('')+'</table>'
}
document.addEventListener('change',e=>{
 if(tab!=='dukkan'||!staffCan('economy'))return;
 if(e.target.id==='kdAdmVendor'){kdAdmVendor=e.target.value;renderAdm();return}
 const row=e.target.closest?.('#admBd [data-stock-key]');if(!row)return;
 const input=row.querySelector('[type=number]');if(input&&!input.reportValidity())return;
 const key=row.dataset.stockKey,hidden=!row.querySelector('[type=checkbox]').checked;
 CFG.shop234??={};
 if(!hidden&&!input?.value)delete CFG.shop234[key];
 else CFG.shop234[key]={hidden,price:input?.valueAsNumber||null};
 saveCfg();if(sysKind==='shop'&&!$('#wSys').hidden)kdRenderShop()
});
